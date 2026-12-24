/**
 * ToneToc — Tone UI's table of contents on NSH Views + Scroll.
 *
 * Explicit `items` render a `role="navigation"` landmark (named `On this page`
 * / `本页目录` or `ariaLabel`): an optional 12pt `menu` glyph + 13pt/500 muted
 * header, then a hidden-scrollbar `Scroll` holding the row list. Rows are base
 * `Button`s with `role="link"`, 13pt/400 labels (14pt touch), start indent
 * `10 + depth × 12` (depth clamped 0..3 from `depth` or `level − minLevel`),
 * a trailing badge pill, and the active row's `tone-bg-selected` overlay that
 * travels with an NSH `sharedElement` spring (`TOC_INDICATOR_SPRING`); active
 * rows expose `accessibilityState.current = "location"`. NSH has no DOM
 * headings or IntersectionObserver, so ScrollSpy is driven explicitly:
 * pass per-item content `offsets` plus a reactive `scrollY` (from the content
 * Scroll's `onScroll`) and the last section past `scrollY + scrollOffset`
 * becomes active; pass the content `scrollRef` and selecting a row scrolls it
 * to `offset − scrollOffset` (animated unless motion is reduced/instant).
 * On narrow windows (or `forceMobileTrigger`) the root becomes a sticky
 * floating-glass trigger showing the title and active section that opens a
 * bottom ToneSheet with the 44pt touch list.
 */
import {
  effect,
  signal,
  untracked,
  Scroll,
  Text,
  View,
  locale as nshLocale,
  windowSize,
  type ScrollRef,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Button } from "nsh/base";
import {
  read,
  TOC_INDICATOR_SPRING,
  tocLook,
  type Live,
} from "../looks";
import { ToneIcon } from "../icons";
import { ToneSheet } from "./sheet";

export interface ToneTocItem {
  id: string;
  title: string;
  /** Nesting depth starting at `0`. */
  depth?: number;
  /** Heading level (`1..6`) used when `depth` is omitted, relative to the minimum level in the list. */
  level?: number;
  badge?: string;
}

export interface ToneTocProps {
  /** Explicit outline items (NSH does not scan DOM headings). */
  items: ReadonlyArray<ToneTocItem>;
  /** Controlled active section id; omit for internal active state. */
  activeId?: string;
  /** Active section changed (click, ScrollSpy, or fallback reset). */
  onActiveChange?: (id: string) => void;
  /** A row was chosen (click or touch sheet); the item is passed as given. */
  onItemClick?: (item: ToneTocItem) => void;
  /** Header / landmark title; omit for `On this page` / `本页目录`, pass `null` to hide the desktop header. */
  title?: string | null;
  /** Per-item content Y offsets aligned with `items`; enables ScrollSpy (with `scrollY`) and jump scrolling (with `scrollRef`). */
  offsets?: ReadonlyArray<number>;
  /** Reactive content scroll offset (wire from the content Scroll's `onScroll`); with `offsets` drives ScrollSpy. */
  scrollY?: number;
  /** Content Scroll ref; with `offsets`, selecting an item scrolls it to `offset − scrollOffset`. */
  scrollRef?: ScrollRef | null;
  /** Activation threshold and sticky-header offset for jumping (default `80`). */
  scrollOffset?: number;
  /** Render the sticky mobile trigger + bottom sheet on narrow windows (default `true`). */
  mobileTrigger?: boolean;
  /** Use the mobile trigger layout regardless of window width. */
  forceMobileTrigger?: boolean;
  /** Copy and direction locale; defaults to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Accessible name of the navigation landmark (defaults to the resolved title or `Table of contents`). */
  ariaLabel?: string;
  /** NSH alias of `ariaLabel`. */
  accessibilityLabel?: string | null;
  /** Extra style on the root landmark (over the look's). */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
  /** Root id; header `${testID}-header`, title `-title`, scroll `-scroll`, list `-list`, rows `-item-${id}` (`-label`, `-badge`, `-badge-text`), indicator `-indicator`; mobile trigger `-trigger` (`-trigger-title`, `-trigger-separator`, `-trigger-active`, `-trigger-chevron`), sheet `-sheet` (with `-sheet-title`, `-sheet-close`, `-sheet-scroll`, `-sheet-list`). */
  testID?: string;
}

const RTL_BASE_LANGS = new Set(["ar", "he", "iw", "fa", "ur", "ps", "sd", "ug", "yi"]);

function isRtlLocale(value: string): boolean {
  const base = value.trim().toLowerCase().split(/[-_]/)[0] ?? "";
  return RTL_BASE_LANGS.has(base);
}

let tocSeq = 0;

function resolveItemDepth(item: ToneTocItem, minLevel: number): number {
  if (typeof item.depth === "number" && Number.isFinite(item.depth)) {
    return Math.max(0, Math.min(3, Math.floor(item.depth)));
  }
  if (typeof item.level === "number" && Number.isFinite(item.level)) {
    return Math.max(0, Math.min(3, Math.floor(item.level - minLevel)));
  }
  return 0;
}

function minItemLevel(items: ReadonlyArray<ToneTocItem>): number {
  const levels = items
    .map((item) => item.level)
    .filter((level): level is number => typeof level === "number" && Number.isFinite(level));
  return levels.length > 0 ? Math.min(...levels) : 2;
}

/** Last section whose content offset has reached `scrollY + scrollOffset`; the first item otherwise. */
function resolveActiveFromScroll(
  items: ReadonlyArray<ToneTocItem>,
  offsets: ReadonlyArray<number> | undefined,
  scrollY: number,
  scrollOffset: number
): string {
  if (items.length === 0) return "";
  let active = items[0]!.id;
  const threshold = scrollY + scrollOffset;
  for (let i = 0; i < items.length; i++) {
    const offset = offsets?.[i];
    if (typeof offset === "number" && Number.isFinite(offset) && offset <= threshold) {
      active = items[i]!.id;
    }
  }
  return active;
}

export function ToneToc(props: ToneTocProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const uiLocale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const isZh = () => uiLocale().toLowerCase().startsWith("zh");

  const look = tocLook({
    rtl: () => isRtlLocale(uiLocale()),
    style: props.style,
  });

  const tocInstance = ++tocSeq;
  const indicatorKey = (touch: boolean) => `toc-${tocInstance}-${touch ? "m" : "d"}-indicator`;

  const initialItems = props.items ?? [];
  const initialActive = props.activeId !== undefined ? props.activeId : (initialItems[0]?.id ?? "");
  const internalActiveId = signal(initialActive);
  const hoveredId = signal<string | null>(null);
  const mobileOpen = signal(false);
  let lastReported = initialActive;

  const currentActiveId = () =>
    props.activeId !== undefined ? props.activeId : internalActiveId();

  const isMobileViewport = () => {
    const width = windowSize().width;
    return width > 0 && width < 768;
  };
  const useMobileBar = () =>
    !!props.forceMobileTrigger || (props.mobileTrigger !== false && isMobileViewport());

  // Keep `lastReported` aligned with a controlled activeId.
  effect(() => {
    if (props.activeId !== undefined) lastReported = props.activeId;
  });

  // Keep the uncontrolled active id valid when the items list changes.
  effect(() => {
    if (props.activeId !== undefined) return;
    const list = props.items ?? [];
    if (list.length === 0) return;
    const current = internalActiveId();
    if (!list.some((item) => item.id === current)) {
      lastReported = list[0]!.id;
      internalActiveId.set(list[0]!.id);
    }
  });

  // ScrollSpy: explicit offsets + reactive content scroll offset.
  effect(() => {
    const list = props.items ?? [];
    const offsets = props.offsets;
    const y = props.scrollY;
    if (y === undefined || offsets === undefined || list.length === 0) return;
    const next = resolveActiveFromScroll(list, offsets, y, props.scrollOffset ?? 80);
    if (!next) return;
    const controlled = untracked(() => props.activeId !== undefined);
    const current = untracked(() => (controlled ? props.activeId! : internalActiveId()));
    if (next === current || next === lastReported) return;
    lastReported = next;
    if (!controlled) internalActiveId.set(next);
    props.onActiveChange?.(next);
  });

  // Close the mobile sheet when the layout switches back to desktop.
  effect(() => {
    if (!useMobileBar() && untracked(() => mobileOpen())) mobileOpen.set(false);
  });

  const setActive = (nextId: string) => {
    if (!nextId) return;
    if (nextId === lastReported) return;
    lastReported = nextId;
    if (props.activeId === undefined) internalActiveId.set(nextId);
    props.onActiveChange?.(nextId);
  };

  const scrollOffsetValue = () => props.scrollOffset ?? 80;

  const selectItem = (item: ToneTocItem, index: number, fromMobile: boolean) => {
    setActive(item.id);
    props.onItemClick?.(item);
    if (fromMobile) {
      hoveredId.set(null);
      mobileOpen.set(false);
    }
    const ref = props.scrollRef;
    const offset = props.offsets?.[index];
    if (ref && typeof offset === "number" && Number.isFinite(offset)) {
      ref.scrollTo({
        y: Math.max(0, offset - scrollOffsetValue()),
        animated: look.scrollAnimated,
      });
    }
  };

  const resolvedTitle = () =>
    props.title === null
      ? null
      : props.title !== undefined
        ? props.title
        : isZh()
          ? "本页目录"
          : "On this page";
  const navLabel = () =>
    props.ariaLabel ?? props.accessibilityLabel ?? resolvedTitle() ?? (isZh() ? "页内目录" : "Table of contents");
  const triggeringTitle = () => resolvedTitle() ?? (isZh() ? "目录" : "Contents");
  const sheetTitle = () => resolvedTitle() ?? (isZh() ? "本页目录" : "On this page");

  const activeItem = () => {
    const list = props.items ?? [];
    const active = currentActiveId();
    return list.find((item) => item.id === active) ?? list[0];
  };

  const renderOutline = (touch: boolean) => {
    const list = props.items ?? [];
    const minLevel = minItemLevel(list);
    const active = currentActiveId();
    return (
      <View testID={touch ? base("sheet-list") : base("list")} role="list" style={look.listStyle}>
        {list.map((item, index) => {
          const isActive = item.id === active;
          const isHovered = hoveredId() === item.id;
          const depth = resolveItemDepth(item, minLevel);
          const itemId = base(`item-${item.id}`);
          return (
            <Button
              testID={itemId}
              role="link"
              accessibilityState={{ current: isActive ? "location" : undefined }}
              style={look.rowStyle({ touch, active: isActive, hovered: isHovered, depth })}
              focusVisibleStyle={look.rowFocusVisibleStyle}
              onMouseEnter={() => hoveredId.set(item.id)}
              onMouseLeave={() => {
                if (hoveredId() === item.id) hoveredId.set(null);
              }}
              onPress={() => selectItem(item, index, touch)}
            >
              {isActive ? (
                <View
                  testID={base("indicator")}
                  sharedElement={look.indicatorMotion ? indicatorKey(touch) : undefined}
                  sharedTransition={look.indicatorMotion ? TOC_INDICATOR_SPRING : undefined}
                  accessible={false}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  style={look.indicatorStyle}
                />
              ) : null}
              <View style={look.labelWrapStyle}>
                <Text
                  testID={itemId ? `${itemId}-label` : undefined}
                  style={look.labelStyle({ touch, active: isActive, hovered: isHovered })}
                >
                  {item.title}
                </Text>
              </View>
              {item.badge ? (
                <View testID={itemId ? `${itemId}-badge` : undefined} style={look.badgeStyle}>
                  <Text
                    testID={itemId ? `${itemId}-badge-text` : undefined}
                    style={look.badgeTextStyle}
                  >
                    {item.badge}
                  </Text>
                </View>
              ) : null}
            </Button>
          );
        })}
      </View>
    );
  };

  const renderDesktop = () => (
    <View
      testID={props.testID}
      role="navigation"
      accessibilityLabel={navLabel()}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle(false)}
      onMouseLeave={() => hoveredId.set(null)}
    >
      {resolvedTitle() !== null ? (
        <View testID={base("header")} style={look.headerStyle}>
          <ToneIcon
            name="menu"
            size={look.headerIconSize}
            strokeWidth={1.5}
            absoluteStrokeWidth
            tint={look.headerIconTint}
          />
          <Text testID={base("title")} style={look.headerTextStyle}>
            {resolvedTitle()}
          </Text>
        </View>
      ) : null}
      <Scroll
        testID={base("scroll")}
        scrollbar={false}
        bounces={false}
        style={look.listScrollStyle}
      >
        {renderOutline(false)}
      </Scroll>
    </View>
  );

  const renderMobile = () => {
    const active = activeItem();
    return (
      <View
        testID={props.testID}
        role="navigation"
        accessibilityLabel={navLabel()}
        class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
        style={look.rootStyle(true)}
        onMouseLeave={() => hoveredId.set(null)}
      >
        <Button
          testID={base("trigger")}
          expanded={mobileOpen()}
          style={look.mobileTriggerStyle}
          focusVisibleStyle={look.mobileTriggerFocusVisibleStyle}
          onPress={() => {
            hoveredId.set(null);
            mobileOpen.set(true);
          }}
        >
          <View style={look.mobileLeadingStyle}>
            <ToneIcon
              name="menu"
              size={look.mobileIconSize}
              strokeWidth={1.5}
              absoluteStrokeWidth
              tint={look.mobileIconTint}
            />
            <Text testID={base("trigger-title")} style={look.mobileTitleStyle}>
              {triggeringTitle()}
            </Text>
            {active ? (
              <>
                <Text
                  testID={base("trigger-separator")}
                  accessible={false}
                  accessibilityElementsHidden
                  style={look.mobileSeparatorStyle}
                >
                  /
                </Text>
                <Text testID={base("trigger-active")} style={look.mobileActiveTitleStyle}>
                  {active.title}
                </Text>
              </>
            ) : null}
          </View>
          <View
            testID={base("trigger-chevron")}
            accessible={false}
            accessibilityElementsHidden
            style={look.mobileChevronWrapStyle(mobileOpen())}
          >
            <ToneIcon
              name="chevron-down"
              size={look.mobileChevronSize}
              strokeWidth={1.5}
              absoluteStrokeWidth
              tint={look.mobileChevronTint}
            />
          </View>
        </Button>
        <ToneSheet
          open={mobileOpen()}
          onOpenChange={(e) => {
            if (!e.open) {
              mobileOpen.set(false);
              hoveredId.set(null);
            }
          }}
          side="bottom"
          title={sheetTitle()}
          closeLabel={isZh() ? "关闭" : "Close"}
          testID={base("sheet")}
        >
          <Scroll
            testID={base("sheet-scroll")}
            scrollbar={false}
            bounces={false}
            style={look.sheetListScrollStyle}
          >
            {renderOutline(true)}
          </Scroll>
        </ToneSheet>
      </View>
    );
  };

  const renderRoot = () => {
    const list = props.items ?? [];
    if (list.length === 0) return null;
    return useMobileBar() ? renderMobile() : renderDesktop();
  };

  return <>{renderRoot()}</>;
}

export const Toc = ToneToc;
export type TocItem = ToneTocItem;
export type TocProps = ToneTocProps;
export default ToneToc;
