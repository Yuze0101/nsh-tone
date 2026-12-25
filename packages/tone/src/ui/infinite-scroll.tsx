/**
 * ToneInfiniteScroll — Tone UI's viewport/container-aware infinite scroll
 * sentinel on NSH Views, `Scroll` offsets and `ToneButton` / `ToneSpinner`
 * (bucket B: List/Scroll onScroll).
 *
 * Renders a 48pt-minimum centered footer row for a feed with four states:
 * - loading: `role="status"` polite row with a `sm` ToneSpinner and the
 *   loading label ("Loading…"/"加载中…");
 * - error: `role="alert"` wrapper with a secondary `sm` ToneButton carrying
 *   a refresh glyph and the error text (a non-empty string error, else the
 *   retry label "Failed · Tap to retry"/"加载失败，点击重试"); pressing retries
 *   manually;
 * - end (`hasMore` false): `role="status"` polite rail with two 1pt
 *   `tone-border-subtle` hairlines around the end label ("No more
 *   items"/"已经到底了");
 * - idle (`hasMore` true): a ghost `sm` ToneButton "Load more"/"加载更多".
 *
 * Auto-loading: the feed's surrounding `Scroll` wires its content offset and
 * viewport height into `scrollOffset` / `viewportHeight` (NSH replaces
 * Tone's `scrollRootRef` + IntersectionObserver, which NSH does not have);
 * when the sentinel's top offset (from `onLayout` in the scroll content)
 * minus `scrollOffset` is within `viewportHeight + threshold` (default 180pt),
 * `onLoadMore` runs unless disabled, loading, in error or finished. Async
 * loaders are tracked internally (`loading` controls it when provided),
 * duplicate in-flight calls are blocked, rejected loaders latch an error
 * (cleared on manual retry or when `error` becomes false/null or `hasMore`
 * turns false), and an external `error` prop (boolean or string) overrides
 * the internal error.
 *
 * NSH deviations (documented in `docs-site/src/content/api/infinite-scroll.*.md`):
 * `scrollRootRef` is replaced by reactive `scrollOffset` / `viewportHeight`
 * numbers, the sentinel must be the last child of the scrolling content for
 * `onLayout` to measure its top, no IntersectionObserver fallback (manual
 * Load more still works without scroll wiring), no HTML rest attributes,
 * `refresh-cw` glyph instead of `RotateCw`, and the screen-reader-only alert
 * span becomes the `role="alert"` wrapper label.
 */
import {
  cleanup,
  effect,
  locale as nshLocale,
  signal,
  Text,
  View,
  untracked,
  windowSize,
  type JSX,
  type ViewStyle,
} from "nsh";
import { ToneButton } from "./button";
import { ToneSpinner } from "./spinner";
import {
  formatInfiniteScrollError,
  infiniteScrollLook,
  read,
  resolveInfiniteScrollCopy,
  resolveInfiniteScrollDisplayError,
  resolveInfiniteScrollThreshold,
  shouldTriggerInfiniteScroll,
  type ResolvedInfiniteScrollCopy,
} from "../looks";

export interface ToneInfiniteScrollProps {
  /** Whether additional pages can still be fetched. */
  hasMore: boolean;
  /** Async or sync loader invoked when the sentinel enters the trigger threshold. */
  onLoadMore: () => Promise<void> | void;
  /** Optional controlled loading state (falls back to internal promise tracking). */
  loading?: boolean;
  /** Error state or message that displays an inline retry control. */
  error?: boolean | string | null;
  /** Distance in points before the bottom edge at which loading pre-triggers (default `180`). */
  threshold?: number;
  /** Reactive vertical content scroll offset of the surrounding Scroll (`e.offset.y`; NSH addition replacing `scrollRootRef`). */
  scrollOffset?: number;
  /** Reactive viewport height of the surrounding Scroll (`e.size.height`; defaults to the window height; NSH addition). */
  viewportHeight?: number;
  loadingLabel?: string;
  endLabel?: string;
  retryLabel?: string;
  loadMoreLabel?: string;
  /** Pause automatic observer triggers (e.g. while a modal or parent refresh is active). */
  disabled?: boolean;
  /** Copy locale (`zh*` → Chinese); falls back to NSH `locale()`. */
  locale?: string | (() => string | undefined);
  /** Extra root classes. */
  class?: string;
  /** Extra root classes (alias of `class`). */
  className?: string;
  /** Reader label for the sentinel row (NSH addition). */
  accessibilityLabel?: string | null;
  /** Extra root style merged over the centered footer row (NSH addition). */
  style?: ViewStyle | (() => ViewStyle | undefined);
  /** Root testID; parts `${testID}-loading`, `-spinner`, `-loading-text`, `-error`, `-retry`, `-end`, `-end-line-start`, `-end-text`, `-end-line-end`, `-load-more`. */
  testID?: string;
}

/**
 * ToneInfiniteScroll: an infinite-scroll sentinel footer with automatic
 * threshold loading, in-flight dedup, error retry latch and end rail.
 */
export function ToneInfiniteScroll(props: ToneInfiniteScrollProps) {
  const internalLoading = signal(false);
  const internalError = signal<string | null>(null);
  const sentinelTop = signal<number | undefined>(undefined);
  let inFlight = false;
  let mounted = true;
  let autoFrame: number | undefined;
  cleanup(() => {
    mounted = false;
    if (autoFrame !== undefined) {
      cancelAnimationFrame(autoFrame);
      autoFrame = undefined;
    }
  });

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const look = infiniteScrollLook({ style: () => read(props.style) });
  const locale = () => String(read(props.locale) ?? nshLocale() ?? "en");

  const copy = (): ResolvedInfiniteScrollCopy =>
    resolveInfiniteScrollCopy(locale(), {
      loadingLabel: read(props.loadingLabel),
      endLabel: read(props.endLabel),
      retryLabel: read(props.retryLabel),
      loadMoreLabel: read(props.loadMoreLabel),
    });

  const controlledLoading = () => {
    const value = read(props.loading);
    return value !== undefined && value !== null;
  };
  const isLoading = (): boolean => {
    const value = read(props.loading);
    return value !== undefined && value !== null ? !!value : internalLoading();
  };
  const effectiveError = (): boolean | string | null => {
    const value = read(props.error);
    if (value !== undefined && value !== null && value !== false) return value;
    return internalError();
  };
  const hasError = (): boolean => Boolean(effectiveError());
  const hasMore = (): boolean => !!read(props.hasMore);
  const disabled = (): boolean => !!read(props.disabled);
  const threshold = (): number => resolveInfiniteScrollThreshold(read(props.threshold));
  const scrollOffset = (): number => {
    const value = read(props.scrollOffset);
    return typeof value === "number" && Number.isFinite(value) ? value : 0;
  };
  const viewportHeight = (): number => {
    const value = read(props.viewportHeight);
    return typeof value === "number" && Number.isFinite(value) && value > 0
      ? value
      : windowSize().height;
  };

  // A false/null controlled error clears any latched internal error. The
  // latch is read untracked so changing it to an error does not re-run this
  // effect and immediately clear it again.
  effect(() => {
    const value = read(props.error);
    if (
      (value === false || value === null) &&
      untracked(() => internalError()) !== null
    ) {
      internalError.set(null);
    }
  });

  // Reaching the end of the feed clears any latched internal error.
  effect(() => {
    if (!hasMore() && untracked(() => internalError()) !== null) {
      internalError.set(null);
    }
  });

  const triggerLoad = async (isManualRetry: boolean): Promise<void> => {
    if (disabled() || !hasMore() || isLoading() || inFlight) return;
    if (hasError() && !isManualRetry) return;
    inFlight = true;
    if (isManualRetry && internalError() !== null) internalError.set(null);
    const controlled = controlledLoading();
    if (!controlled) internalLoading.set(true);
    try {
      await props.onLoadMore();
    } catch (reason) {
      if (mounted) internalError.set(formatInfiniteScrollError(reason));
    } finally {
      inFlight = false;
      if (mounted && !controlled) internalLoading.set(false);
    }
  };

  // Automatic trigger when the sentinel enters the viewport plus threshold.
  // The check is deferred to the next frame so the sentinel's onLayout (and
  // the surrounding scroll metrics) reflect rows appended by the last page
  // before deciding whether the end is still near.
  const maybeAutoLoad = () => {
    if (disabled() || !hasMore() || isLoading() || hasError()) return;
    if (
      shouldTriggerInfiniteScroll(
        sentinelTop(),
        scrollOffset(),
        viewportHeight(),
        threshold(),
      )
    ) {
      void triggerLoad(false);
    }
  };
  const scheduleAutoCheck = () => {
    if (autoFrame !== undefined) return;
    autoFrame = requestAnimationFrame(() => {
      autoFrame = undefined;
      maybeAutoLoad();
    });
  };
  effect(() => {
    disabled();
    hasMore();
    isLoading();
    hasError();
    sentinelTop();
    scrollOffset();
    viewportHeight();
    threshold();
    scheduleAutoCheck();
  });

  const displayError = (): string => {
    const err = effectiveError();
    return resolveInfiniteScrollDisplayError(err ?? false, copy().retry) ?? copy().retry;
  };

  const renderContent = (): JSX.Element => {
    const labels = copy();
    if (isLoading()) {
      return (
        <View
          testID={base("loading")}
          role="status"
          accessibilityLiveRegion="polite"
          style={look.loadingRowStyle}
        >
          <ToneSpinner testID={base("spinner")} size="sm" />
          <Text testID={base("loading-text")} style={look.loadingTextStyle}>
            {labels.loading}
          </Text>
        </View>
      );
    }
    if (hasError()) {
      const message = displayError();
      return (
        <View
          testID={base("error")}
          role="alert"
          accessibilityLabel={message}
          style={look.errorWrapStyle}
        >
          <ToneButton
            testID={base("retry")}
            variant="secondary"
            size="sm"
            icon="refresh-cw"
            label={message}
            onPress={() => {
              void triggerLoad(true);
            }}
          />
        </View>
      );
    }
    if (!hasMore()) {
      return (
        <View
          testID={base("end")}
          role="status"
          accessibilityLiveRegion="polite"
          style={look.endRowStyle}
        >
          <View testID={base("end-line-start")} style={look.endLineStyle} />
          <Text testID={base("end-text")} style={look.endTextStyle}>
            {labels.end}
          </Text>
          <View testID={base("end-line-end")} style={look.endLineStyle} />
        </View>
      );
    }
    return (
      <ToneButton
        testID={base("load-more")}
        variant="ghost"
        size="sm"
        label={labels.loadMore}
        onPress={() => {
          void triggerLoad(true);
        }}
      />
    );
  };

  return (
    <View
      testID={props.testID}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      style={look.rootStyle}
      onLayout={(e) => {
        sentinelTop.set(e.bounds.origin.y);
      }}
    >
      {renderContent()}
    </View>
  );
}

export type InfiniteScrollProps = ToneInfiniteScrollProps;
export const InfiniteScroll = ToneInfiniteScroll;
export default ToneInfiniteScroll;
