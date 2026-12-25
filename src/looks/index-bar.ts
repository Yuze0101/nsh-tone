/**
 * Index bar look: Tone's A–Z / city / contacts indexed list (`ToneIndexBar`)
 * with sticky section headers, an end-side scrubbable index rail and a
 * floating glass indicator bubble.
 *
 * Root: Tone `.tone-card` surface — `tone-bg-card` fill, 1pt `tone-border`,
 * 16pt (`radius.lg`) continuous corners, `shadowCard`, clipped, fixed
 * `height` (default 360pt). The list is an inner vertical `Scroll` filling
 * the card; its content reserves 32pt on the end side for the rail.
 *
 * Headers: 16pt horizontal / 6pt vertical padding, `tone-bg-subtle` fill,
 * 1pt `tone-border-subtle` bottom hairline, 13pt/600 muted text, sticky at
 * top 0 unless `stickyHeaders={false}`. Note Tone's `first:border-t-0`
 * applies to every header because each header is the first child of its
 * section, so no header draws a top border.
 *
 * Items: default rows are 46pt minimum, 16pt horizontal / 10pt vertical
 * padding, space-between row with 12pt gap, caption 14pt/500 ink label
 * (single line, ellipsis, shrinkable) and optional 13pt muted tabular meta,
 * 1pt `tone-border-subtle` dividers between rows, `tone-bg-hover` hover,
 * `focusRing()` focus-visible ring and micro background transition.
 *
 * Rail: 24pt wide pill column floating on the end side (6pt top/bottom,
 * 4pt right), zIndex 20; keys are 20pt wide flex-distributed pills of up to
 * 20pt height (shrinking so 26 letters fit within the default height), 12pt
 * semibold text; the current key is `tone-accent-solid` with on-accent text,
 * other keys `tone-text-secondary` turning ink on hover, micro transition,
 * focus ring.
 *
 * Indicator bubble: 56×56pt, 22pt (`radius.xl`) continuous corners on the
 * floating glass surface (`glassSurfaceLook("floating")` + 1pt edge), ink
 * text at `uiFontSize × 1.5` semibold, centered over the card with pointer
 * events off.
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  focusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { glassSurfaceLook } from "./surface";
import { isChineseLocale } from "./mobile-search-bar";

/** Default list height when `height` is omitted. */
export const INDEX_BAR_DEFAULT_HEIGHT = 360;

/** Localized default rail label: `"字母索引栏"` (zh) / `"Index rail"` (en). */
export function resolveIndexBarRailLabel(locale?: string, accessibilityLabel?: string | null): string {
  if (typeof accessibilityLabel === "string" && accessibilityLabel.length > 0) {
    return accessibilityLabel;
  }
  return isChineseLocale(locale) ? "字母索引栏" : "Index rail";
}

/**
 * Resolve the section index under a pointer at `pointerY` (rail-local points)
 * on a rail of `height` points holding `count` keys: the rail is divided into
 * `count` equal bands with the last band clamped to the bottom.
 */
export function resolveIndexBarRailIndex(pointerY: number, height: number, count: number): number {
  if (count <= 0 || !(height > 0) || !Number.isFinite(pointerY)) return -1;
  const ratio = Math.max(0, Math.min(0.9999, pointerY / height));
  return Math.min(count - 1, Math.floor(ratio * count));
}

/** Whether a scroll offset has reached the bottom of a taller-than-viewport scroll view. */
export function resolveIndexBarAtBottom(
  offsetY: number,
  viewportHeight: number,
  contentHeight: number,
): boolean {
  if (!(viewportHeight > 0) || !(contentHeight > viewportHeight)) return false;
  return offsetY + viewportHeight >= contentHeight - 1;
}

/**
 * Active section for a scroll offset: the last section whose measured top
 * offset is within `scrollY + 4` (Tone's 4pt lead), or the last section when
 * the scroll view is at its bottom end.
 */
export function resolveIndexBarActiveIndex(
  indices: ReadonlyArray<string>,
  offsets: ReadonlyArray<number | undefined>,
  scrollY: number,
  atBottom = false,
): string {
  const count = indices.length;
  if (count === 0) return "";
  if (atBottom) return indices[count - 1]!;
  const threshold = scrollY + 4;
  let current = indices[0]!;
  for (let i = 0; i < count; i += 1) {
    const offset = offsets[i];
    if (offset === undefined || !Number.isFinite(offset)) continue;
    if (offset <= threshold) current = indices[i]!;
    else break;
  }
  return current;
}

/**
 * Target key index for a rail keyboard event (clamped, no wrapping):
 * ArrowDown/ArrowUp move one key, Home/End jump to the ends; `null` for any
 * other key or an empty rail.
 */
export function resolveIndexBarKeyTarget(
  currentIndex: number,
  count: number,
  key: string,
): number | null {
  if (count <= 0) return null;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  if (key !== "ArrowDown" && key !== "ArrowUp") return null;
  const base = Math.max(0, Math.min(count - 1, currentIndex));
  return key === "ArrowDown" ? Math.min(count - 1, base + 1) : Math.max(0, base - 1);
}

export interface IndexBarLookOptions {
  height?: Live<number | string | undefined>;
  stickyHeaders?: Live<boolean | undefined>;
  /** Extra root style. */
  style?: Live<ViewStyle | undefined>;
}

export function indexBarLook(options: IndexBarLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const micro = 110;
  const round = (n: number) => Math.round(n * 100) / 100;
  const sticky = () => read(options.stickyHeaders) !== false;

  return {
    /** Root `.tone-card` surface with fixed height, clipped and relative. */
    get rootStyle(): ViewStyle {
      const height = read(options.height);
      return {
        position: "relative",
        width: "100%",
        minWidth: 0,
        overflow: "hidden",
        flexDirection: "column",
        backgroundColor: toneColor("tone-bg-card"),
        borderColor: toneColor("tone-border"),
        borderWidth: 1,
        borderRadius: m().radii.lg,
        borderCurve: "continuous",
        boxShadow: toneFinishes().elevation.shadowCard,
        height: (height === undefined ? INDEX_BAR_DEFAULT_HEIGHT : height) as ViewStyle["height"],
        ...(read(options.style) ?? {}),
      } as ViewStyle;
    },
    /** Inner vertical Scroll filling the card. */
    get scrollStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minHeight: 0,
        width: "100%",
      };
    },
    /** Scroll content reserving 32pt on the end side for the rail. */
    get contentStyle(): ViewStyle {
      return {
        flexDirection: "column",
        width: "100%",
        paddingEnd: 32,
      };
    },
    /** One grouped section column. */
    get sectionStyle(): ViewStyle {
      return { flexDirection: "column", width: "100%" };
    },
    /** Section header: 31pt tall subtle band with a bottom hairline, sticky by default. */
    headerStyle(): ViewStyle {
      return {
        width: "100%",
        paddingHorizontal: 16,
        paddingVertical: 6,
        backgroundColor: toneColor("tone-bg-subtle"),
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
        zIndex: 10,
        ...(sticky() ? { position: "sticky" as const, top: 0 } : {}),
      };
    },
    /** Section header type: 13pt/600 muted, single line. */
    get headerTextStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 600,
        lineHeight: 18,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
      };
    },
    /** Divider around a custom-rendered item row. */
    itemWrapStyle(index: number): ViewStyle {
      return {
        width: "100%",
        ...(index > 0
          ? { borderTopWidth: 1, borderTopColor: toneColor("tone-border-subtle") }
          : {}),
      };
    },
    /** Default item row: 46pt minimum, padded row with hover fill and micro transition. */
    itemStyle(index: number): ViewStyle {
      return {
        minHeight: 46,
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 10,
        ...(index > 0
          ? { borderTopWidth: 1, borderTopColor: toneColor("tone-border-subtle") }
          : {}),
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    get itemHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get itemFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Item label: 14pt/500 ink, single line ellipsis, shrinkable. */
    get itemLabelStyle(): TextStyle {
      return {
        fontSize: m().text.caption,
        fontWeight: 500,
        lineHeight: round(m().text.caption * m().leadingBody),
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
        flexShrink: 1,
        minWidth: 0,
      };
    },
    /** Optional item meta: 13pt muted tabular numerals, non-shrinking. */
    get itemMetaStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 400,
        lineHeight: round(m().text.sm * m().leadingBody),
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        numberOfLines: 1,
        flexShrink: 0,
      };
    },
    /** Rail column floating on the end side. */
    get railStyle(): ViewStyle {
      return {
        position: "absolute",
        top: 6,
        bottom: 6,
        right: 4,
        zIndex: 20,
        width: 24,
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 9999,
        paddingVertical: 2,
      };
    },
    /** One rail key pill: flex-distributed, up to 20pt tall, accent when current. */
    railKeyStyle(active: boolean): ViewStyle {
      return {
        width: 20,
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minHeight: 0,
        maxHeight: 20,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 9999,
        backgroundColor: active ? toneColor("tone-accent-solid") : "transparent",
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    /** Rail key glyph: 12pt/600; on-accent when current, secondary → ink on hover. */
    railKeyTextStyle(active: boolean, hovered: boolean): TextStyle {
      return {
        fontSize: m().text.xs,
        fontWeight: 600,
        lineHeight: round(m().text.xs),
        color: toneColor(
          active ? "tone-ink-on-accent" : hovered ? "tone-ink" : "tone-ink-secondary",
        ),
        ...transitionStyle(axis, "color", { durationMs: micro }),
      };
    },
    get railKeyFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Centering layer for the indicator bubble; never intercepts pointers. */
    get bubbleWrapStyle(): ViewStyle {
      return {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 30,
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      };
    },
    /** 56×56pt floating glass detent indicator with 22pt continuous corners. */
    get bubbleStyle(): ViewStyle {
      return {
        ...glassSurfaceLook("floating"),
        width: 56,
        height: 56,
        borderRadius: m().radii.xl,
        borderWidth: 1,
        borderCurve: "continuous",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      };
    },
    /** Indicator glyph: `uiFontSize × 1.5` semibold ink. */
    get bubbleTextStyle(): TextStyle {
      const fontSize = round(m().uiFontSize * 1.5);
      return {
        fontSize,
        fontWeight: 600,
        lineHeight: round(fontSize * 1.25),
        color: toneColor("tone-ink"),
        textAlign: "center",
      };
    },
  };
}
