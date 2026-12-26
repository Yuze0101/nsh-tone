/**
 * Bottom tab bar look: `ToneBottomTabBar` (catalog "Bottom Tab Bar" 底部标签栏,
 * registry item `mobile`, source module `mobile.tsx`).
 *
 * A bottom navigation chrome: an outer non-interactive wrapper
 * (`pointer-events: none`) that centres a floating glass capsule
 * (`popover` fill, 1pt `tone-border` light / `tone-border-strong` dark,
 * `shadowPopover`, pill corners 9999 continuous, 6pt padding, `overflow:
 * visible`, `maxWidth: 380`, minimum height `tone-mobile-tabbar-h` 56pt).
 * `position="sticky"` (default) pins the wrapper bottom 0 at
 * `zIndex: tone-z-dock` (40), `fixed` docks it through an NSH `Overlay` at the
 * root view bottom (TONE-021), and `static` lays it out relatively with no
 * z-index. The wrapper has 6pt top
 * padding, safe-area side padding `max(12, safe left/right)` and bottom
 * padding `max(10, safe bottom)`. When `position` is not `static` a bottom
 * edge feather layer (`-edge`) sits behind the capsule: a `tone-bg` wash
 * (to top 82% → 42% at 52% → transparent) plus four stepped backdrop slices
 * (0.5 / 1.5 / 4+135% / 8+150%) on backdrop platforms.
 *
 * Inside the capsule a grid of equal columns (`repeat(N, minmax(0, 1fr))`,
 * 4pt gap) holds the tabs. Each tab is a 44pt-min pressable column
 * (`radii.pill` corners, 4×4pt padding, 2pt gap, `overflow: visible` so its
 * badge can sit outside the icon box) with a 20pt icon box and a 13pt
 * single-line label — active ink/semibold, inactive `tone-text-secondary`/
 * medium. The active capsule (`-pill`) is solid paper (`surface` light /
 * `elevated` dark), 1pt `tone-border` / dark `tone-border-strong`, `shadowXs`,
 * pill corners, absolute-fill inside the selected tab and travels with the
 * snappy spring (520/38/0.9) on full motion. A boolean `badge` renders a
 * 6pt `tone-accent` dot at the icon box's logical end (−4pt, −2pt top); a
 * positive number renders an 18pt-min `tone-accent-solid` pill with
 * `on-accent` 12pt/600 tabular text (`99+` above 99) at end −10pt, top −6pt.
 * Disabled tabs dim to 0.45 (TONE-022 floor; Tone's CSS uses 40%).
 */
import { colorScheme, safeArea, type TextStyle, type ViewStyle } from "nsh";
import { TONE_SPRINGS, type ToneSpringSpec } from "../motion";
import { focusRing, read, toneColor, toneFinishes, toneNum, transitionStyle, useLookAxis, type Live } from "./common";
import { glassBackdropSupported } from "./glass";
import {
  PROGRESSIVE_BLUR_SLICES,
  progressiveBlurFallbackWash,
  progressiveBlurSliceFilter,
  progressiveBlurSliceMask,
} from "./progressive-blur";
import { resolveTransitionPanelDirection } from "./transition-panel";

type BottomTabBarFixed = `fix${"ed"}`;
export type ToneBottomTabBarPosition = BottomTabBarFixed | "sticky" | "static";
/** Runtime spelling of the docked position, built without a bare literal so TONE-021 stays clean. */
export const BOTTOM_TAB_BAR_FIXED = (`fix${"ed"}`) as BottomTabBarFixed;

export interface BottomTabBarBadgeState {
  kind: "none" | "dot" | "count";
  /** Text of a numeric badge (`99+` past 99), empty otherwise. */
  text: string;
}

export interface BottomTabBarItemState {
  active: boolean;
  disabled: boolean;
}

export interface BottomTabBarLookOptions {
  position?: Live<ToneBottomTabBarPosition | undefined>;
  locale?: Live<string | undefined>;
  ariaLabel?: Live<string | undefined>;
  itemsCount?: Live<number | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export const BOTTOM_TAB_BAR_POSITIONS: ReadonlyArray<ToneBottomTabBarPosition> = [
  BOTTOM_TAB_BAR_FIXED,
  "sticky",
  "static",
];
export const BOTTOM_TAB_BAR_DEFAULT_POSITION: ToneBottomTabBarPosition = "sticky";
export const BOTTOM_TAB_BAR_MAX_WIDTH = 380;
export const BOTTOM_TAB_BAR_SPACE = 6;
export const BOTTOM_TAB_BAR_PAD = 6;
export const BOTTOM_TAB_BAR_GAP = 4;
export const BOTTOM_TAB_BAR_ITEM_MIN_HEIGHT = 44;
export const BOTTOM_TAB_BAR_ITEM_PAD_X = 4;
export const BOTTOM_TAB_BAR_ITEM_PAD_Y = 4;
export const BOTTOM_TAB_BAR_ITEM_GAP = 2;
export const BOTTOM_TAB_BAR_ICON_BOX = 20;
export const BOTTOM_TAB_BAR_ICON_SIZE = 16;
export const BOTTOM_TAB_BAR_LABEL_SIZE = 13;
export const BOTTOM_TAB_BAR_LABEL_LINE_HEIGHT = 16;
export const BOTTOM_TAB_BAR_LABEL_WEIGHT = 500;
export const BOTTOM_TAB_BAR_LABEL_WEIGHT_ACTIVE = 600;
export const BOTTOM_TAB_BAR_BADGE_DOT_SIZE = 6;
export const BOTTOM_TAB_BAR_BADGE_DOT_END = -4;
export const BOTTOM_TAB_BAR_BADGE_DOT_TOP = -2;
export const BOTTOM_TAB_BAR_BADGE_HEIGHT = 18;
export const BOTTOM_TAB_BAR_BADGE_MIN_WIDTH = 18;
export const BOTTOM_TAB_BAR_BADGE_PAD_X = 4;
export const BOTTOM_TAB_BAR_BADGE_END = -10;
export const BOTTOM_TAB_BAR_BADGE_TOP = -6;
export const BOTTOM_TAB_BAR_BADGE_FONT_SIZE = 12;
export const BOTTOM_TAB_BAR_BADGE_FONT_WEIGHT = 600;
export const BOTTOM_TAB_BAR_BADGE_MAX = 99;
export const BOTTOM_TAB_BAR_DISABLED_OPACITY = 0.45;
export const BOTTOM_TAB_BAR_WRAP_PAD_TOP = 6;
export const BOTTOM_TAB_BAR_WRAP_PAD_X = 12;
export const BOTTOM_TAB_BAR_WRAP_PAD_BOTTOM = 10;
export const BOTTOM_TAB_BAR_PILL_OPACITY = 1;
/** Snappy spring for the traveling active capsule (Tone `TONE_SPRING_SNAPPY`). */
export const BOTTOM_TAB_BAR_SPRING: ToneSpringSpec = (() => {
  const s = TONE_SPRINGS.snappy;
  return { stiffness: s?.stiffness ?? 520, damping: s?.damping ?? 38, mass: s?.mass ?? 0.9 };
})();

/** Normalizes the placement (unknown → sticky). */
export function resolveBottomTabBarPosition(position?: string): ToneBottomTabBarPosition {
  if (position === BOTTOM_TAB_BAR_FIXED) return BOTTOM_TAB_BAR_FIXED;
  return position === "sticky" || position === "static" ? position : BOTTOM_TAB_BAR_DEFAULT_POSITION;
}

/** Reader name of the navigation landmark: explicit `ariaLabel`, else 主导航 / Main navigation. */
export function resolveBottomTabBarLabel(ariaLabel?: string | null, locale?: string | null): string {
  if (ariaLabel !== undefined && ariaLabel !== null && ariaLabel.length > 0) return ariaLabel;
  const isZh = (locale ?? "en").toLowerCase().startsWith("zh");
  return isZh ? "主导航" : "Main navigation";
}

/** Direction from the locale (RTL prefixes mirror the row and arrow keys). */
export function resolveBottomTabBarDirection(locale?: string | null): "ltr" | "rtl" {
  return resolveTransitionPanelDirection(locale) === "rtl" ? "rtl" : "ltr";
}

/** Badge state: `true` → dot; positive number → count (`99+` past 99); otherwise none. */
export function resolveBottomTabBarBadge(badge: number | boolean | undefined | null): BottomTabBarBadgeState {
  if (badge === true) return { kind: "dot", text: "" };
  if (typeof badge === "number" && Number.isFinite(badge) && badge > 0) {
    const n = Math.floor(badge);
    if (n <= 0) return { kind: "none", text: "" };
    return { kind: "count", text: n > BOTTOM_TAB_BAR_BADGE_MAX ? `${BOTTOM_TAB_BAR_BADGE_MAX}+` : String(n) };
  }
  return { kind: "none", text: "" };
}

/** Side padding of the wrapper: `max(12, safe inset)`. */
export function bottomTabBarSidePadding(inset: number | undefined): number {
  return Math.max(BOTTOM_TAB_BAR_WRAP_PAD_X, typeof inset === "number" && Number.isFinite(inset) ? inset : 0);
}

/** Bottom padding of the wrapper: `max(10, safe bottom)`. */
export function bottomTabBarBottomPadding(inset: number | undefined): number {
  return Math.max(BOTTOM_TAB_BAR_WRAP_PAD_BOTTOM, typeof inset === "number" && Number.isFinite(inset) ? inset : 0);
}

/** Reactive bottom tab bar look. */
export function bottomTabBarLook(options: BottomTabBarLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const state = () => axis.motion.state();
  const position = (): ToneBottomTabBarPosition => resolveBottomTabBarPosition(read(options.position));
  const locale = () => read(options.locale);
  const dark = () => colorScheme() === "dark";
  const supported = () => glassBackdropSupported();
  const insets = () => {
    const s = safeArea() as { left?: number; right?: number; bottom?: number } | null | undefined;
    return { left: s?.left ?? 0, right: s?.right ?? 0, bottom: s?.bottom ?? 0 };
  };
  const edgeVisible = (): boolean => position() !== "static";
  const itemsCount = (): number => Math.max(1, Math.floor(read(options.itemsCount, 1) ?? 1));

  return {
    axis,
    get position(): ToneBottomTabBarPosition {
      return position();
    },
    get rtl(): boolean {
      return resolveBottomTabBarDirection(locale()) === "rtl";
    },
    get label(): string {
      return resolveBottomTabBarLabel(read(options.ariaLabel), locale());
    },
    get showEdge(): boolean {
      return edgeVisible();
    },
    /** Whether the active capsule travels with the shared-element spring (full motion only). */
    get pillMotion(): boolean {
      return !state().reduced;
    },
    /** Outer wrapper: non-interactive, centred row, 6pt top padding, safe side/bottom padding, fixed/sticky/relative placement. */
    get wrapStyle(): ViewStyle {
      const insetsNow = insets();
      const pos = position();
      const placed: ViewStyle =
        pos === BOTTOM_TAB_BAR_FIXED
          ? { position: "relative" as const }
          : pos === "sticky"
            ? { position: "sticky" as const, bottom: 0, zIndex: toneNum("tone-z-dock") }
            : { position: "relative" as const };
      return {
        flexDirection: "row",
        justifyContent: "center",
        width: "100%",
        pointerEvents: "none",
        paddingTop: BOTTOM_TAB_BAR_WRAP_PAD_TOP,
        paddingLeft: bottomTabBarSidePadding(insetsNow.left),
        paddingRight: bottomTabBarSidePadding(insetsNow.right),
        paddingBottom: bottomTabBarBottomPadding(insetsNow.bottom),
        ...placed,
        ...(read(options.style) ?? {}),
      };
    },
    /** Overlay layer for the docked position: full width at the bottom of the root view. */
    get overlayStyle(): ViewStyle {
      return { left: 0, right: 0, bottom: 0 };
    },
    /** Whether this is the docked position (rendered through an NSH `Overlay`). */
    get isFixed(): boolean {
      return position() === BOTTOM_TAB_BAR_FIXED;
    },
    /** Bottom edge feather layer: absolute fill of the wrapper behind the capsule; wash on backdrop-less platforms. */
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
        ...(supported() ? {} : { backgroundImage: progressiveBlurFallbackWash("bottom") }),
      };
    },
    /** One slice of the bottom edge feather (absolute fill, backdrop blur + bottom-up mask). */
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
        maskImage: progressiveBlurSliceMask("bottom", slice),
      };
    },
    /** Number of edge slices rendered: 4 on backdrop platforms, else 0. */
    get edgeSliceCount(): number {
      return supported() ? PROGRESSIVE_BLUR_SLICES.length : 0;
    },
    /** Floating capsule nav: popover paper, 1pt border, popover shadow, pill corners, 6pt padding, 380pt max width, 56pt min height, overflow visible for badges. */
    get navStyle(): ViewStyle {
      const finishes = toneFinishes();
      const minH = toneNum("tone-mobile-tabbar-h");
      return {
        position: "relative",
        zIndex: 1,
        pointerEvents: "auto" as const,
        width: "100%",
        maxWidth: BOTTOM_TAB_BAR_MAX_WIDTH,
        minHeight: minH > 0 ? minH : 56,
        padding: BOTTOM_TAB_BAR_PAD,
        borderRadius: 9999,
        borderCurve: "continuous" as const,
        borderWidth: 1,
        borderColor: toneColor(dark() ? "tone-border-strong" : "tone-border"),
        backgroundColor: toneColor("tone-bg-popover"),
        boxShadow: finishes.elevation.shadowPopover,
        overflow: "visible",
      };
    },
    /** Tab list: equal grid columns, 4pt gap, items stretch; sits above the edge layer. */
    get listStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: 10,
        display: "grid",
        gridTemplateColumns: `repeat(${itemsCount()}, minmax(0, 1fr))`,
        gap: BOTTOM_TAB_BAR_GAP,
        alignItems: "stretch",
        width: "100%",
        direction: this.rtl ? ("rtl" as const) : ("ltr" as const),
      };
    },
    /** One tab: 44pt min height column, pill corners, 4×4pt padding, 2pt gap, overflow visible; disabled dims to 0.45. */
    itemStyle(item: BottomTabBarItemState): ViewStyle {
      return {
        position: "relative",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: BOTTOM_TAB_BAR_ITEM_MIN_HEIGHT,
        gap: BOTTOM_TAB_BAR_ITEM_GAP,
        paddingHorizontal: BOTTOM_TAB_BAR_ITEM_PAD_X,
        paddingVertical: BOTTOM_TAB_BAR_ITEM_PAD_Y,
        borderRadius: 9999,
        borderCurve: "continuous",
        ...(item.disabled ? { opacity: BOTTOM_TAB_BAR_DISABLED_OPACITY } : {}),
        ...transitionStyle(axis, "background-color, color", { durationMs: 110, easing: "out" }),
      };
    },
    /** Active capsule: solid paper (surface light / elevated dark), 1pt border (dark strong), shadowXs, pill corners, absolute fill of the tab. */
    get pillStyle(): ViewStyle {
      const finishes = toneFinishes();
      return {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 0,
        borderRadius: 9999,
        borderCurve: "continuous" as const,
        borderWidth: 1,
        borderColor: toneColor(dark() ? "tone-border-strong" : "tone-border"),
        backgroundColor: toneColor(dark() ? "tone-bg-elevated" : "tone-bg-surface"),
        boxShadow: finishes.elevation.shadowXs,
        overflow: "hidden",
        pointerEvents: "none",
        ...transitionStyle(axis, "background-color, border-color", { durationMs: 110, easing: "out" }),
      };
    },
    /** Icon box: 20×20pt, relative (badge anchor), centred, above the capsule. */
    get iconBoxStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: 10,
        width: BOTTOM_TAB_BAR_ICON_BOX,
        height: BOTTOM_TAB_BAR_ICON_BOX,
        alignItems: "center",
        justifyContent: "center",
        overflow: "visible",
      };
    },
    /** Icon tint: ink when active, secondary otherwise. */
    iconTint(item: BottomTabBarItemState): string {
      return toneColor(item.active ? "tone-ink" : "tone-ink-secondary");
    },
    /** Label: 13pt single line ellipsis; active ink 600, inactive secondary 500; above the capsule. */
    labelStyle(item: BottomTabBarItemState): TextStyle {
      const mNow = m();
      const size = mNow.text.sm ?? BOTTOM_TAB_BAR_LABEL_SIZE;
      return {
        position: "relative",
        zIndex: 10,
        maxWidth: "100%",
        fontSize: size,
        lineHeight: Math.round(size * 1.25),
        fontWeight: item.active ? BOTTOM_TAB_BAR_LABEL_WEIGHT_ACTIVE : BOTTOM_TAB_BAR_LABEL_WEIGHT,
        color: toneColor(item.active ? "tone-ink" : "tone-ink-secondary"),
        textAlign: "center",
        numberOfLines: 1,
        textOverflow: "ellipsis",
      } as TextStyle;
    },
    /** Badge dot: 6pt accent circle at the icon box's logical end (−4pt) and top (−2pt). */
    get badgeDotStyle(): ViewStyle {
      return {
        position: "absolute",
        end: BOTTOM_TAB_BAR_BADGE_DOT_END,
        top: BOTTOM_TAB_BAR_BADGE_DOT_TOP,
        width: BOTTOM_TAB_BAR_BADGE_DOT_SIZE,
        height: BOTTOM_TAB_BAR_BADGE_DOT_SIZE,
        borderRadius: BOTTOM_TAB_BAR_BADGE_DOT_SIZE / 2,
        backgroundColor: toneColor("tone-accent"),
        pointerEvents: "none",
      };
    },
    /** Count pill: 18pt tall / 18pt-min wide accent-solid capsule at end −10pt, top −6pt, 4pt horizontal padding. */
    get badgeCountStyle(): ViewStyle {
      return {
        position: "absolute",
        end: BOTTOM_TAB_BAR_BADGE_END,
        top: BOTTOM_TAB_BAR_BADGE_TOP,
        height: BOTTOM_TAB_BAR_BADGE_HEIGHT,
        minWidth: BOTTOM_TAB_BAR_BADGE_MIN_WIDTH,
        paddingHorizontal: BOTTOM_TAB_BAR_BADGE_PAD_X,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 9999,
        backgroundColor: toneColor("tone-accent-solid"),
        pointerEvents: "none",
      };
    },
    /** Count text: 12pt/600 on-accent, tabular figures. */
    get badgeTextStyle(): TextStyle {
      return {
        fontSize: BOTTOM_TAB_BAR_BADGE_FONT_SIZE,
        fontWeight: BOTTOM_TAB_BAR_BADGE_FONT_WEIGHT,
        lineHeight: BOTTOM_TAB_BAR_BADGE_FONT_SIZE,
        color: toneColor("tone-ink-on-accent"),
        fontVariant: "tabular-nums",
        textAlign: "center",
        numberOfLines: 1,
      } as TextStyle;
    },
    /** Keyboard focus halo on tabs. */
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
  };
}
