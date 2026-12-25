/**
 * Infinite scroll look: Tone's viewport/container-aware infinite scroll
 * sentinel (`ToneInfiniteScroll`) — a 48pt-minimum centered status row under
 * a feed with loading, retry, end and load-more states.
 *
 * Root: row, centered, full width, minHeight 48pt, 16pt horizontal and
 * 16pt vertical padding, muted 13pt text, optional merged `style`.
 * Loading row: centered row with 8pt gap, ToneSpinner `sm` (14pt) and a 13pt
 * muted label. Error wrapper: wrapping centered row with 8pt gap holding a
 * secondary `sm` ToneButton. End rail: full-width (max 260pt) centered row
 * with 12pt gap, two 1pt `tone-border-subtle` hairlines (flex 1) around a
 * non-shrinking 13pt muted end label. Idle: a ghost `sm` ToneButton labelled
 * "Load more"/"加载更多".
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, useLookAxis, type Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";

export interface InfiniteScrollLabels {
  loadingLabel?: string;
  endLabel?: string;
  retryLabel?: string;
  loadMoreLabel?: string;
}

export interface ResolvedInfiniteScrollCopy {
  loading: string;
  end: string;
  retry: string;
  loadMore: string;
}

/** Localized default copy with per-label overrides (`??` keeps empty overrides). */
export function resolveInfiniteScrollCopy(
  locale?: string,
  labels: InfiniteScrollLabels = {},
): ResolvedInfiniteScrollCopy {
  const zh = isChineseLocale(locale);
  return {
    loading: labels.loadingLabel ?? (zh ? "加载中…" : "Loading…"),
    end: labels.endLabel ?? (zh ? "已经到底了" : "No more items"),
    retry: labels.retryLabel ?? (zh ? "加载失败，点击重试" : "Failed · Tap to retry"),
    loadMore: labels.loadMoreLabel ?? (zh ? "加载更多" : "Load more"),
  };
}

/** Trigger distance in px before the end (default 180, rounded, never negative). */
export function resolveInfiniteScrollThreshold(threshold?: number): number {
  return typeof threshold === "number" && Number.isFinite(threshold)
    ? Math.max(0, Math.round(threshold))
    : 180;
}

/**
 * Whether a sentinel at `sentinelTop` (content points) enters the viewport
 * plus `threshold` points at `scrollOffset` (positive down) with the given
 * `viewportHeight`. Returns false until all inputs are finite and the
 * viewport has a positive height.
 */
export function shouldTriggerInfiniteScroll(
  sentinelTop: number | undefined,
  scrollOffset: number,
  viewportHeight: number,
  threshold: number,
): boolean {
  if (
    typeof sentinelTop !== "number" ||
    !Number.isFinite(sentinelTop) ||
    !Number.isFinite(scrollOffset) ||
    !Number.isFinite(viewportHeight) ||
    !Number.isFinite(threshold) ||
    viewportHeight <= 0
  ) {
    return false;
  }
  return sentinelTop - scrollOffset <= viewportHeight + threshold;
}

/** Error token stored for a rejected `onLoadMore`: an `Error` message or the sentinel `"__failed__"`. */
export function formatInfiniteScrollError(reason: unknown): string {
  return reason instanceof Error && reason.message.trim().length > 0
    ? reason.message
    : "__failed__";
}

/**
 * Visible error text: a non-empty string error other than the internal
 * `"__failed__"` token is shown as-is; any other truthy error uses
 * `retryLabel`. Returns `null` when there is no error.
 */
export function resolveInfiniteScrollDisplayError(
  error: boolean | string | null | undefined,
  retryLabel: string,
): string | null {
  if (error === undefined || error === null || error === false) return null;
  if (typeof error === "string" && error.trim().length > 0 && error !== "__failed__") {
    return error;
  }
  return retryLabel;
}

/** `data-state` equivalent: `"loading"` wins, then error, idle/end by `hasMore`. */
export function resolveInfiniteScrollState(
  loading: boolean,
  hasError: boolean,
  hasMore: boolean,
): "loading" | "error" | "idle" | "end" {
  return loading ? "loading" : hasError ? "error" : hasMore ? "idle" : "end";
}

export interface InfiniteScrollLookOptions {
  /** Extra root style. */
  style?: Live<ViewStyle | undefined>;
}

export function infiniteScrollLook(options: InfiniteScrollLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const round = (n: number) => Math.round(n * 100) / 100;

  return {
    /** Root sentinel row: 48pt minimum, centered, 16pt padding, full width. */
    get rootStyle(): ViewStyle {
      return {
        width: "100%",
        minHeight: 48,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 16,
        paddingVertical: 16,
        ...(read(options.style) ?? {}),
      };
    },
    /** Loading status row: spinner + label, 8pt gap. */
    get loadingRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
      };
    },
    /** Loading label: 13pt/400 muted. */
    get loadingTextStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 400,
        lineHeight: round(m().text.sm * m().leadingBody),
        color: toneColor("tone-ink-muted"),
      };
    },
    /** Error retry wrapper: wrapping centered row. */
    get errorWrapStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
      };
    },
    /** End-of-feed rail: full width up to 260pt, centered, 12pt gap. */
    get endRowStyle(): ViewStyle {
      return {
        width: "100%",
        maxWidth: 260,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
      };
    },
    /** Decorative hairline on either side of the end label. */
    get endLineStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        height: 1,
        backgroundColor: toneColor("tone-border-subtle"),
      };
    },
    /** End label: 13pt/400 muted, non-shrinking. */
    get endTextStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 400,
        lineHeight: round(m().text.sm * m().leadingBody),
        color: toneColor("tone-ink-muted"),
        flexShrink: 0,
      };
    },
  };
}
