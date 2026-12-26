/**
 * Mobile header look: `ToneMobileHeader` (catalog "Mobile Header" 移动端导航栏,
 * registry item `mobile`, source module `mobile.tsx`).
 *
 * An isolating top bar (`role="header"`) with the solid bar paper (`tone-bg`
 * fill, bar hairline shadow `barShadow`, 1pt `tone-rail` bottom rule when
 * `bordered`), minimum height `tone-mobile-header-h` (52pt), full width, row
 * centred, 8pt gap between its slots, and horizontal padding
 * `max(12, safe-area left / right)`; `sticky` (default) pins it to the top of
 * its scroll viewport at `zIndex: tone-z-header` (30), otherwise `relative`.
 * `safeTop` adds the top safe-area inset as padding. When the bar is not
 * inside a glass surface (the default), a top edge feather layer
 * (`-edge`) sits behind the content — Tone's `.tone-edge-blur-top`: a
 * `tone-bg` 82% → 42% at 52% → transparent wash with four stepped backdrop
 * slices (0.5 / 1.5 / 4+135% / 8+150%) and directional masks; on platforms
 * without backdrops (Linux, terminals, GPUI) just the wash.
 *
 * Slot layout: `align="center"` (the default when a back button or `left`
 * slot is present) gives a 44pt-min leading slot, a growing centred title
 * block, and a 44pt-min trailing slot (4pt gap inside); `align="left"` (the
 * default without a leading slot) puts the leading slot only when present,
 * the title block growing/start-aligned, and the trailing slot when given.
 *
 * Title block: 15pt/600 ink with the heading tracking (−0.015em), single line
 * ellipsis, and a 13pt muted single-line subtitle under it. With
 * `onTitleClick` the block becomes a 44pt-min press button (radius `radii.md`,
 * 6×2pt padding, hover fill, centred or start aligned with the alignment).
 * Back button (when `left` is omitted and `onBack` is given): 44pt tall,
 * 44pt minimum width, `radii.md` corners, 4pt horizontal padding, 2pt gap,
 * 18pt `chevron-left` in ink (mirrored in RTL), hover fill, focus ring, label
 * `Back` / `返回` (or `backLabel`).
 */
import { safeArea, type TextStyle, type ViewStyle } from "nsh";
import { toneFinishes } from "../finishes";
import { TONE_DURATIONS } from "../motion";
import { focusRing, read, toneColor, toneNum, transitionStyle, useLookAxis, type Live } from "./common";
import {
  PROGRESSIVE_BLUR_SLICES,
  progressiveBlurFallbackWash,
  progressiveBlurSliceFilter,
  progressiveBlurSliceMask,
} from "./progressive-blur";
import { glassBackdropSupported } from "./glass";
import { resolveTransitionPanelDirection } from "./transition-panel";

export type ToneMobileHeaderAlign = "center" | "left";

export interface MobileHeaderLookOptions {
  align?: Live<ToneMobileHeaderAlign | undefined>;
  hasLeft?: Live<boolean | undefined>;
  sticky?: Live<boolean | undefined>;
  bordered?: Live<boolean | undefined>;
  safeTop?: Live<boolean | undefined>;
  locale?: Live<string | undefined>;
  backLabel?: Live<string | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export const MOBILE_HEADER_DEFAULT_HEIGHT = 52;
export const MOBILE_HEADER_GAP = 8;
export const MOBILE_HEADER_SIDE_PAD = 12;
export const MOBILE_HEADER_ICON_BUTTON = 44;
export const MOBILE_HEADER_ICON_MIN_WIDTH = 44;
export const MOBILE_HEADER_BACK_ICON = 18;
export const MOBILE_HEADER_BACK_PAD_X = 4;
export const MOBILE_HEADER_BACK_GAP = 2;
export const MOBILE_HEADER_TITLE_GAP = 0;
export const MOBILE_HEADER_RIGHT_GAP = 4;
export const MOBILE_HEADER_TITLE_PAD_X = 6;
export const MOBILE_HEADER_TITLE_PAD_Y = 2;
export const MOBILE_HEADER_BORDER_WIDTH = 1;
export const MOBILE_HEADER_HEADING_TRACKING = -0.015;
export const MOBILE_HEADER_SLOTS_MIN = 44;

/** Resolves the alignment: explicit value, else centred when a leading slot (left/back) exists. */
export function resolveMobileHeaderAlign(align: ToneMobileHeaderAlign | undefined, hasLeft: boolean): ToneMobileHeaderAlign {
  if (align === "center" || align === "left") return align;
  return hasLeft ? "center" : "left";
}

/** Localized back label: explicit non-empty `backLabel` → 返回 / Back. */
export function resolveMobileHeaderBackLabel(backLabel: string | undefined, locale?: string): string {
  if (backLabel !== undefined && backLabel.length > 0) return backLabel;
  const isZh = (locale ?? "en").toLowerCase().startsWith("zh");
  return isZh ? "返回" : "Back";
}

/** Side padding: `max(12, safe-area inset)` per side. */
export function mobileHeaderSidePadding(inset: number | undefined): number {
  return Math.max(MOBILE_HEADER_SIDE_PAD, typeof inset === "number" && Number.isFinite(inset) ? inset : 0);
}

/** Reactive mobile header look. */
export function mobileHeaderLook(options: MobileHeaderLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const hasLeft = () => !!read(options.hasLeft, false);
  const align = (): ToneMobileHeaderAlign => resolveMobileHeaderAlign(read(options.align), hasLeft());
  const sticky = () => !!read(options.sticky, true);
  const bordered = () => !!read(options.bordered, true);
  const safeTop = () => !!read(options.safeTop, false);
  const locale = () => read(options.locale);
  const rtl = () => resolveTransitionPanelDirection(locale()) === "rtl";
  const supported = () => glassBackdropSupported();
  const insets = () => {
    const s = safeArea() as { top?: number; left?: number; right?: number; bottom?: number } | null | undefined;
    return { top: s?.top ?? 0, left: s?.left ?? 0, right: s?.right ?? 0 };
  };

  return {
    axis,
    get hasLeft(): boolean {
      return hasLeft();
    },
    get align(): ToneMobileHeaderAlign {
      return align();
    },
    get sticky(): boolean {
      return sticky();
    },
    get bordered(): boolean {
      return bordered();
    },
    get safeTop(): boolean {
      return safeTop();
    },
    get rtl(): boolean {
      return rtl();
    },
    /** Bar height floor: `tone-mobile-header-h` (52pt). */
    get minHeight(): number {
      const v = toneNum("tone-mobile-header-h");
      return v > 0 ? v : MOBILE_HEADER_DEFAULT_HEIGHT;
    },
    /** Back button label: Back / 返回 (or `backLabel`). */
    get backLabel(): string {
      return resolveMobileHeaderBackLabel(read(options.backLabel), locale());
    },
    /** Header bar: bar paper, isolating z header, row centred, safe side padding, sticky/relative, bottom rail rule, safe-top inset. */
    get rootStyle(): ViewStyle {
      const insetsNow = insets();
      const padL = mobileHeaderSidePadding(insetsNow.left);
      const padR = mobileHeaderSidePadding(insetsNow.right);
      const base: ViewStyle = {
        zIndex: toneNum("tone-z-header"),
        flexDirection: "row",
        alignItems: "center",
        width: "100%",
        flexShrink: 0,
        gap: MOBILE_HEADER_GAP,
        minHeight: this.minHeight,
        paddingLeft: padL,
        paddingRight: padR,
        ...(safeTop() ? { paddingTop: insetsNow.top } : {}),
        backgroundColor: toneColor("tone-bg"),
        boxShadow: toneFinishes().glass.barShadow,
        ...(bordered()
          ? { borderBottomWidth: MOBILE_HEADER_BORDER_WIDTH, borderBottomColor: toneColor("tone-rail") }
          : {}),
        ...(sticky() ? { position: "sticky" as const, top: 0 } : { position: "relative" as const }),
        ...(read(options.style) ?? {}),
      };
      return base;
    },
    /** Top edge feather layer: absolute fill above the bar paper and below the content; wash on backdrop-less platforms. */
    get edgeLayerStyle(): ViewStyle {
      return {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        zIndex: 0,
        pointerEvents: "none",
        overflow: "hidden",
        ...(supported() ? {} : { backgroundImage: progressiveBlurFallbackWash("top") }),
      };
    },
    /** One slice of the top edge feather (absolute fill, backdrop blur + directional mask). */
    edgeSliceStyle(index: number): ViewStyle {
      const slice = PROGRESSIVE_BLUR_SLICES[Math.max(0, Math.min(PROGRESSIVE_BLUR_SLICES.length - 1, index))]!;
      return {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        pointerEvents: "none",
        backdropFilter: progressiveBlurSliceFilter(slice),
        maskImage: progressiveBlurSliceMask("top", slice),
      };
    },
    /** Number of edge slices rendered (4 on backdrop platforms, else 0). */
    get edgeSliceCount(): number {
      return supported() ? PROGRESSIVE_BLUR_SLICES.length : 0;
    },
    /** Leading slot container: 44pt min width in centre align; shrink-wrapped in left align. */
    get leftSlotStyle(): ViewStyle {
      const centered = align() === "center";
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-start",
        flexShrink: 0,
        ...(centered ? { minWidth: MOBILE_HEADER_SLOTS_MIN } : {}),
      };
    },
    /** Title block: grows, shrinks, centred in centre align; end-aligned in left align. */
    get titleBlockStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        ...(align() === "center" ? { alignItems: "center" } : { alignItems: "flex-start" }),
      };
    },
    /** Title text: 15pt/600 ink with heading tracking, single line. */
    get titleStyle(): TextStyle {
      const size = m().text.base ?? 15;
      return {
        fontSize: size,
        fontWeight: 600,
        lineHeight: Math.round(size * 1.32),
        letterSpacing: MOBILE_HEADER_HEADING_TRACKING * size,
        color: toneColor("tone-ink"),
        ...({ numberOfLines: 1 } as object),
        ...(align() === "center" ? { textAlign: "center" as const } : {}),
      } as TextStyle;
    },
    /** Subtitle text: 13pt muted, single line. */
    get subtitleStyle(): TextStyle {
      const size = m().text.sm ?? 13;
      return {
        fontSize: size,
        lineHeight: Math.round(size * 1.35),
        color: toneColor("tone-ink-muted"),
        ...({ numberOfLines: 1 } as object),
        ...(align() === "center" ? { textAlign: "center" as const } : {}),
      } as TextStyle;
    },
    /** Title button (onTitleClick): 44pt min height, radii.md corners, 6×2pt padding, hover fill, centred or start aligned. */
    titleButtonStyle(hovered: boolean): ViewStyle {
      return {
        minHeight: MOBILE_HEADER_ICON_BUTTON,
        maxWidth: "100%",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: align() === "center" ? "center" : "flex-start",
        borderRadius: m().radii.md,
        paddingHorizontal: MOBILE_HEADER_TITLE_PAD_X,
        paddingVertical: MOBILE_HEADER_TITLE_PAD_Y,
        backgroundColor: toneColor(hovered ? "tone-bg-hover" : "transparent"),
        ...transitionStyle(axis, "background-color", { durationMs: TONE_DURATIONS.micro ?? 110, easing: "out" }),
      };
    },
    /** Back button: 44pt tall, 44pt min width, radii.md corners, 4pt horizontal padding, 2pt gap, ink glyph, hover fill. */
    backButtonStyle(hovered: boolean): ViewStyle {
      return {
        height: MOBILE_HEADER_ICON_BUTTON,
        minWidth: MOBILE_HEADER_ICON_MIN_WIDTH,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: MOBILE_HEADER_BACK_GAP,
        borderRadius: m().radii.md,
        paddingHorizontal: MOBILE_HEADER_BACK_PAD_X,
        backgroundColor: toneColor(hovered ? "tone-bg-hover" : "transparent"),
        ...transitionStyle(axis, "background-color", { durationMs: TONE_DURATIONS.micro ?? 110, easing: "out" }),
      };
    },
    /** Back glyph tint: ink. */
    get backIconTint(): string {
      return toneColor("tone-ink");
    },
    /** Trailing slot: 44pt min width in centre align, end aligned, 4pt gap. */
    get rightSlotStyle(): ViewStyle {
      const centered = align() === "center";
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        flexShrink: 0,
        gap: MOBILE_HEADER_RIGHT_GAP,
        ...(centered ? { minWidth: MOBILE_HEADER_SLOTS_MIN } : {}),
      };
    },
    /** Keyboard focus halo on buttons; back button has no outline in Tone beyond focus class. */
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
  };
}
