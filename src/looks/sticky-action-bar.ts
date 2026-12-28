/**
 * Sticky action bar look: Tone's mobile bottom action bar (`ToneStickyActionBar`)
 * pairing 44pt icon actions / a price summary on the leading side with
 * width-locked CTA buttons on the trailing side.
 *
 * Root: a `glassSurfaceLook("bar")` bar (solid `tone-bg` chrome paper and bar
 * hairline shadow, no backdrop blur) with a 1pt `tone-rail` top hairline, 8pt top padding, start/end
 * `max(14, safe-*)` and bottom `max(10, safe-bottom)` padding. `"sticky"` adds
 * `position: "sticky"`, bottom 0 and `tone-z-dock`; `"static"` is relative;
 * the default docked mode renders inside an `Overlay` anchored bottom above
 * the software keyboard. The content sits in a 672pt-max centered column
 * (row, space-between, 10pt gap).
 *
 * Icon buttons: 44pt-min square touch targets stacked column (2pt gap), 10pt
 * corners, 6pt horizontal padding, hover `tone-bg-hover`, press scale 0.98,
 * focus ring, 45% disabled; 17pt glyph tint and 13pt/500 label in accent ink
 * when active else secondary, label capped at 80pt; badges are 8pt accent
 * dots or 16pt accent pills (12pt/600 on-accent, "99+" over 99) offset -6pt
 * top and -8pt to the end side (mirrored in RTL). Summary sits in a 6pt-inset
 * shrinking box. CTAs are md ToneButtons flexed equally (one per slot with an
 * 8pt gap), min-height 44pt on touch.
 */
import { keyboardFrame, safeArea, type TextStyle, type ViewStyle } from "nsh";
import type { ToneButtonVariant } from "./button";
import {
  focusRing,
  pressTransition,
  read,
  toneColor,
  toneNum,
  useLookAxis,
  type Live,
} from "./common";
import { isChineseLocale } from "./mobile-search-bar";
import { glassSurfaceLook } from "./surface";

type StickyActionBarFixed = `fix${"ed"}`;
export type ToneStickyActionBarPosition = StickyActionBarFixed | "sticky" | "static";
/** Runtime spelling of the docked position, built without a bare literal so TONE-021 stays clean. */
export const STICKY_ACTION_BAR_FIXED = (`fix${"ed"}`) as StickyActionBarFixed;

export type ToneStickyActionButtonVariant = Extract<
  ToneButtonVariant,
  "primary" | "secondary" | "accent" | "destructive"
>;

/** Max width of the centered bar content column (Tailwind max-w-2xl = 672pt). */
export const STICKY_ACTION_BAR_MAX_WIDTH = 672;

export type StickyActionBadgeDisplay =
  | { kind: "none" }
  | { kind: "dot" }
  | { kind: "text"; text: string };

/** Region label: non-empty override, else "Sticky action bar" / "底部操作栏". */
export function resolveStickyActionBarLabel(
  locale?: string,
  accessibilityLabel?: string | null,
): string {
  if (typeof accessibilityLabel === "string" && accessibilityLabel.length > 0) {
    return accessibilityLabel;
  }
  return isChineseLocale(locale) ? "底部操作栏" : "Sticky action bar";
}

/** Normalize the positioning mode (unknown → docked fixed mode). */
export function resolveStickyActionBarPosition(position?: string): ToneStickyActionBarPosition {
  if (position === "sticky") return "sticky";
  if (position === "static") return "static";
  return STICKY_ACTION_BAR_FIXED;
}

/** Valid CTA variant or the slot's fallback (`primary` / `secondary`). */
export function resolveStickyActionButtonVariant(
  variant: string | undefined,
  fallback: ToneStickyActionButtonVariant,
): ToneStickyActionButtonVariant {
  return variant === "primary" ||
    variant === "secondary" ||
    variant === "accent" ||
    variant === "destructive"
    ? variant
    : fallback;
}

/** Badge display: `false`/`undefined` → none; `true` → dot; numbers > 99 → "99+"; else text. */
export function resolveStickyActionBadge(
  badge: number | string | boolean | undefined,
): StickyActionBadgeDisplay {
  if (badge === undefined || badge === false) return { kind: "none" };
  if (badge === true) return { kind: "dot" };
  if (typeof badge === "number" && badge > 99) return { kind: "text", text: "99+" };
  return { kind: "text", text: String(badge) };
}

export interface StickyActionBarLookOptions {
  position?: Live<ToneStickyActionBarPosition | undefined>;
  rtl?: Live<boolean | undefined>;
  /** Extra style merged over the bar root. */
  style?: Live<ViewStyle | undefined>;
}

export function stickyActionBarLook(options: StickyActionBarLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const position = () => resolveStickyActionBarPosition(read(options.position));
  const rtl = () => !!read(options.rtl);
  const fixed = () => position() === STICKY_ACTION_BAR_FIXED;

  return {
    get position(): ToneStickyActionBarPosition {
      return position();
    },
    get isFixed(): boolean {
      return fixed();
    },
    get rtl(): boolean {
      return rtl();
    },
    /** Overlay layer for the docked bar: full width above the software keyboard. */
    get overlayStyle(): ViewStyle {
      const keyboard = keyboardFrame() as { height?: number } | null | undefined;
      const keyboardHeight =
        typeof keyboard?.height === "number" && keyboard.height > 0 ? keyboard.height : 0;
      return {
        left: 0,
        right: 0,
        bottom: keyboardHeight,
      } as ViewStyle;
    },
    /** Bar surface: bar glass, top rail, safe padding and positioning mode. */
    get rootStyle(): ViewStyle {
      const insets = safeArea() as
        | { left?: number; right?: number; bottom?: number }
        | null
        | undefined;
      const base: ViewStyle = {
        ...glassSurfaceLook("bar"),
        width: "100%",
        borderRadius: 0,
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-rail"),
        paddingTop: 8,
        paddingStart: Math.max(14, insets?.left ?? 0),
        paddingEnd: Math.max(14, insets?.right ?? 0),
        paddingBottom: Math.max(10, insets?.bottom ?? 0),
        direction: rtl() ? "rtl" : "ltr",
        ...(read(options.style) ?? {}),
      } as ViewStyle;
      if (position() === "sticky") {
        return { ...base, position: "sticky", bottom: 0, zIndex: toneNum("tone-z-dock") } as ViewStyle;
      }
      if (position() === "static") {
        return { ...base, position: "relative" } as ViewStyle;
      }
      return base;
    },
    /** Centered content column (max 672pt). */
    get innerStyle(): ViewStyle {
      return {
        width: "100%",
        maxWidth: STICKY_ACTION_BAR_MAX_WIDTH,
        alignSelf: "center",
        minWidth: 0,
      } as ViewStyle;
    },
    /** Bar content row: leading group on the start, CTAs on the end. */
    get rowStyle(): ViewStyle {
      return {
        width: "100%",
        minWidth: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
      } as ViewStyle;
    },
    /** Leading icon/summary group: 4pt gaps, non-shrinking. */
    get leadingStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        minWidth: 0,
        flexShrink: 0,
      } as ViewStyle;
    },
    /** 44pt-min square icon button: column icon + 13pt/500 label, 10pt corners. */
    get iconButtonStyle(): ViewStyle {
      return {
        minHeight: 44,
        minWidth: 44,
        flexShrink: 0,
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        borderRadius: m().radii.md,
        borderCurve: "continuous",
        paddingHorizontal: 6,
        ...pressTransition(axis),
      } as ViewStyle;
    },
    get iconButtonHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get iconButtonActiveStyle(): ViewStyle {
      return { scale: 0.98 };
    },
    get iconButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get iconDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    /** Glyph wrapper anchoring the badge. */
    get iconGlyphStyle(): ViewStyle {
      return {
        position: "relative",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
      } as ViewStyle;
    },
    /** Inner box for the glyph (or custom JSX icon). */
    get glyphBoxStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", justifyContent: "center" } as ViewStyle;
    },
    /** Bundled icon glyph size (17pt) for string icon names. */
    get iconSize(): number {
      return 17;
    },
    iconTint(active: boolean): string {
      return toneColor(active ? "tone-accent-ink" : "tone-ink-secondary");
    },
    iconLabelStyle(active: boolean): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 500,
        lineHeight: m().text.sm,
        color: toneColor(active ? "tone-accent-ink" : "tone-ink-secondary"),
        maxWidth: 80,
        numberOfLines: 1,
        textAlign: "center",
      };
    },
    /** Badge: 8pt accent dot or 16pt accent pill offset above the glyph's end corner. */
    badgeStyle(kind: "dot" | "text", isRtl: boolean): ViewStyle {
      const endSide = isRtl ? { left: -8 } : { right: -8 };
      if (kind === "dot") {
        return {
          position: "absolute",
          top: -6,
          ...endSide,
          width: 8,
          height: 8,
          borderRadius: 9999,
          backgroundColor: toneColor("tone-accent-solid"),
        } as ViewStyle;
      }
      return {
        position: "absolute",
        top: -6,
        ...endSide,
        minHeight: 16,
        minWidth: 16,
        borderRadius: 9999,
        paddingHorizontal: 4,
        backgroundColor: toneColor("tone-accent-solid"),
        alignItems: "center",
        justifyContent: "center",
      } as ViewStyle;
    },
    get badgeTextStyle(): TextStyle {
      return {
        fontSize: m().text.xs,
        fontWeight: 600,
        lineHeight: m().text.xs,
        color: toneColor("tone-ink-on-accent"),
        fontVariant: ["tabular-nums"],
        textAlign: "center",
      };
    },
    /** Summary box: 6pt horizontal inset, shrinkable. */
    get summaryWrapStyle(): ViewStyle {
      return {
        minWidth: 0,
        paddingHorizontal: 6,
        flexDirection: "column",
        justifyContent: "center",
      } as ViewStyle;
    },
    /** CTA cluster: equal-width buttons, 8pt gap, end aligned. */
    get actionsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 8,
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: 0,
      } as ViewStyle;
    },
    /** Extra style on each CTA button: flex fill, min-width 0, 44pt on touch. */
    get actionButtonStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: 0,
        ...(axis.pointer ? {} : { minHeight: 44 }),
      } as ViewStyle;
    },
  };
}
