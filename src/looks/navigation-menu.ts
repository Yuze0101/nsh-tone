/**
 * Navigation-menu look and pure helpers for `ToneNavigationMenu`.
 *
 * Follows Tone's navigation menu: a horizontal list of 32pt-tall triggers and
 * links (12pt horizontal padding, 4pt gap, `md` 10pt corners, 14pt medium
 * secondary labels that turn ink on hover/open) with a shared hover pill
 * (`tone-bg-hover`, traveling with Tone's snappy spring 520/38/0.9)
 * and an open trigger filling with `tone-bg-selected`; panel
 * triggers append a 13pt `chevron-down` in `tone-ink-faint` that
 * turns 180° over the 160ms control duration. Panels are the floating glass
 * surface (`glassSurfaceLook("floating")`) at the `lg` 16pt radius with a
 * 1pt edge, 8pt content padding, capped to 360pt / viewport height less 96pt
 * with a scroll viewport. Link grids are 280pt wide in one column, or 460pt
 * (min with the viewport less 32pt) in two columns from the `sm` 640pt
 * breakpoint when `columns={2}` or more than three links; rows are 10pt
 * padded concentric 8pt cards with a 10pt gap, an optional 16pt muted icon
 * (2pt top margin), a 14pt medium ink title with an optional 6pt-gap badge
 * (12pt medium muted on `subtle` with a 1pt `tone-border` edge, 6/2pt
 * padding, `sm` corners), and a 14pt muted description at 1.625 leading.
 * Popups enter over 180ms on the out curve from a side-aware -4pt / 0.95–0.96
 * scale and exit over 110ms on the exit curve; content cross-fades in over
 * 180ms and 220ms from a ±14pt directional shift; reduced motion fades over
 * 120ms without shifts, instant mode cuts.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS, TONE_EASINGS } from "../motion";
import {
  focusRing,
  hitSlopFor,
  pressTransition,
  read,
  toneColor,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { isChineseLocale } from "./mobile-search-bar";
import { glassSurfaceLook } from "./surface";

export type ToneNavigationMenuSide = "top" | "bottom" | "left" | "right";
export type ToneNavigationMenuAlign = "start" | "center" | "end";

export interface NavigationMenuLookOptions {
  /** Extra style over the scroll root (NSH extension). */
  style?: Live<ViewStyle | undefined>;
}

export const NAVIGATION_MENU_OPEN_DELAY = 60;
export const NAVIGATION_MENU_CLOSE_DELAY = 160;
export const NAVIGATION_MENU_SIDE_OFFSET = 8;
export const NAVIGATION_MENU_COLLISION_PADDING = 12;
export const NAVIGATION_MENU_ITEM_GAP = 4;
export const NAVIGATION_MENU_ITEM_PX = 12;
export const NAVIGATION_MENU_CHEVRON_SIZE = 13;
export const NAVIGATION_MENU_CHEVRON_ROTATE_MS = TONE_DURATIONS.control ?? 160;
export const NAVIGATION_MENU_POPUP_OPACITY_MS = TONE_DURATIONS.control ?? 160;
export const NAVIGATION_MENU_POPUP_TRANSFORM_MS = TONE_DURATIONS.pageEnter ?? 180;
export const NAVIGATION_MENU_POPUP_EXIT_MS = TONE_DURATIONS.micro ?? 110;
export const NAVIGATION_MENU_REDUCED_MS = 120;
export const NAVIGATION_MENU_CONTENT_OPACITY_MS = TONE_DURATIONS.pageEnter ?? 180;
export const NAVIGATION_MENU_CONTENT_SHIFT_MS = TONE_DURATIONS.panel ?? 220;
export const NAVIGATION_MENU_CONTENT_OFFSET = 14;
export const NAVIGATION_MENU_PANEL_PADDING = 8;
export const NAVIGATION_MENU_NARROW_GRID_WIDTH = 280;
export const NAVIGATION_MENU_WIDE_GRID_WIDTH = 460;
export const NAVIGATION_MENU_GRID_GAP = 4;
export const NAVIGATION_MENU_TWO_COLUMN_BREAKPOINT = 640;
export const NAVIGATION_MENU_MAX_PANEL_HEIGHT = 360;
export const NAVIGATION_MENU_HEIGHT_MARGIN = 96;
export const NAVIGATION_MENU_VIEWPORT_LESS = 32;
export const NAVIGATION_MENU_POPUP_LESS = 16;
export const NAVIGATION_MENU_LINK_GAP = 10;
export const NAVIGATION_MENU_LINK_PAD = 10;
export const NAVIGATION_MENU_LINK_ICON = 16;
export const NAVIGATION_MENU_LINK_ICON_TOP = 2;
export const NAVIGATION_MENU_TITLE_GAP = 6;
export const NAVIGATION_MENU_BADGE_PAD_X = 6;
export const NAVIGATION_MENU_BADGE_PAD_Y = 2;
export const NAVIGATION_MENU_DESCRIPTION_LEADING = 1.625;
export const NAVIGATION_MENU_HOVER_SPRING = {
  type: "spring",
  stiffness: 520,
  damping: 38,
  mass: 0.9,
} as const;

/** Accessible name of the navigation landmark (`主导航` / `Main navigation`). */
export function resolveNavigationMenuLabel(locale?: string): string {
  return isChineseLocale(locale) ? "主导航" : "Main navigation";
}

/** A two-column / wide grid is requested by `columns={2}` or more than three links. */
export function isNavigationMenuWide(item: {
  columns?: 1 | 2;
  links?: ReadonlyArray<unknown>;
}): boolean {
  return item.columns === 2 || (item.links?.length ?? 0) > 3;
}

/** Grid width: `min(wide ? 460 : 280, viewportWidth - 32)`, floored at 0. */
export function resolveNavigationMenuGridWidth(wide: boolean, viewportWidth: number): number {
  const vw = Number.isFinite(viewportWidth) ? viewportWidth : 1024;
  const base = wide ? NAVIGATION_MENU_WIDE_GRID_WIDTH : NAVIGATION_MENU_NARROW_GRID_WIDTH;
  return Math.max(0, Math.min(base, vw - NAVIGATION_MENU_VIEWPORT_LESS));
}

/** Grid columns: two only for a wide item at or above the 640pt breakpoint. */
export function resolveNavigationMenuColumns(wide: boolean, viewportWidth: number): 1 | 2 {
  const vw = Number.isFinite(viewportWidth) ? viewportWidth : 1024;
  return wide && vw >= NAVIGATION_MENU_TWO_COLUMN_BREAKPOINT ? 2 : 1;
}

/** Total content width (grid + 8pt padding each side) for a links panel. */
export function resolveNavigationMenuPanelWidth(wide: boolean, viewportWidth: number): number {
  return resolveNavigationMenuGridWidth(wide, viewportWidth) + NAVIGATION_MENU_PANEL_PADDING * 2;
}

/** Popup max width: viewport width less 16pt. */
export function resolveNavigationMenuMaxWidth(viewportWidth: number): number {
  const vw = Number.isFinite(viewportWidth) ? viewportWidth : 1024;
  return Math.max(0, vw - NAVIGATION_MENU_POPUP_LESS);
}

/** Viewport/panel max height: `min(360, viewportHeight - 96)`, floored at 0. */
export function resolveNavigationMenuMaxHeight(viewportHeight: number): number {
  const vh = Number.isFinite(viewportHeight) ? viewportHeight : 800;
  return Math.max(
    0,
    Math.min(NAVIGATION_MENU_MAX_PANEL_HEIGHT, vh - NAVIGATION_MENU_HEIGHT_MARGIN)
  );
}

/** Start/end transform for the popup on a side (Tone's popup-motion offsets). */
export function resolveNavigationMenuPopupTransform(side: ToneNavigationMenuSide): string {
  if (side === "top") return "translateY(4px) scale(0.96)";
  if (side === "left") return "translateX(4px) scale(0.96)";
  if (side === "right") return "translateX(-4px) scale(0.96)";
  return "translateY(-4px) scale(0.95)";
}

/** Navigation-menu look: list, triggers, hover pill, glass popup, link grids and motion. */
export function navigationMenuLook(options: NavigationMenuLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();

  const concentricRadius = () => {
    const radii = m().radii;
    return Math.min(radii.lg, Math.max(radii.lg - 8, radii.sm));
  };

  const popupTransition = (exit: boolean): ViewStyle => {
    const state = axis.motion.state();
    const reduced = state.reduced;
    const instant = state.instant;
    if (instant) {
      return {
        transitionProperty: "opacity",
        transitionDuration: 0,
        transitionTimingFunction: "linear",
      };
    }
    if (reduced) {
      return {
        transitionProperty: "opacity",
        transitionDuration: NAVIGATION_MENU_REDUCED_MS,
        transitionTimingFunction: exit ? TONE_EASINGS.exit!.css : TONE_EASINGS.out!.css,
      };
    }
    return {
      transitionProperty: "opacity, transform",
      transitionDuration: exit ? NAVIGATION_MENU_POPUP_EXIT_MS : NAVIGATION_MENU_POPUP_TRANSFORM_MS,
      transitionTimingFunction: exit ? TONE_EASINGS.exit!.css : TONE_EASINGS.out!.css,
    };
  };

  return {
    axis,
    /** Horizontal `Scroll` host (role navigation), shrinking to content. */
    rootStyle: (): ViewStyle => ({
      position: "relative",
      maxWidth: "100%",
      minWidth: 0,
      alignSelf: "flex-start",
      ...(read(options.style) ?? {}),
    }),
    /** Row of top-level items inside the scroll host. */
    rowStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: NAVIGATION_MENU_ITEM_GAP,
      minWidth: 0,
    }),
    itemStyle: (): ViewStyle => ({
      position: "relative",
      flexShrink: 0,
    }),
    /** Wrapper HoverCard places listeners and the anchor ref on. */
    triggerWrapStyle: (): ViewStyle => ({
      position: "relative",
      flexShrink: 0,
    }),
    /** Collapsed panel is never laid out; marker keeps the hidden content wrapper explicit. */
    triggerStyle: (open: boolean): ViewStyle => ({
      position: "relative",
      height: m().controlHSm,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: NAVIGATION_MENU_ITEM_PX,
      borderRadius: m().radii.md,
      borderCurve: "continuous",
      backgroundColor: open ? toneColor("tone-bg-selected") : "transparent",
      cursor: "pointer",
      ...pressTransition(axis),
    }),
    triggerActiveStyle: (): ViewStyle => ({ scale: 0.98 }),
    focusVisibleStyle: (): ViewStyle => ({ boxShadow: focusRing() }),
    hitSlop: () => hitSlopFor(m().controlHSm, axis),
    /** Label + chevron row over the hover pill. */
    triggerContentStyle: (): ViewStyle => ({
      position: "relative",
      zIndex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: NAVIGATION_MENU_ITEM_GAP,
      pointerEvents: "none",
    }),
    labelStyle: (open: boolean, hovered: boolean): TextStyle => ({
      fontSize: m().text.caption,
      fontWeight: 500,
      numberOfLines: 1,
      color: toneColor(open || hovered ? "tone-ink" : "tone-ink-secondary"),
      ...transitionStyle(axis, "color"),
    }),
    chevronStyle: (open: boolean): ViewStyle => ({
      width: NAVIGATION_MENU_CHEVRON_SIZE,
      height: NAVIGATION_MENU_CHEVRON_SIZE,
      alignItems: "center",
      justifyContent: "center",
      transform: open ? "rotate(180deg)" : "rotate(0deg)",
      ...transitionStyle(axis, "transform", { durationMs: NAVIGATION_MENU_CHEVRON_ROTATE_MS }),
    }),
    chevronTint: (): string => toneColor("tone-ink-faint"),
    /** Shared-element hover pill behind the label; travels with the snappy spring. */
    hoverPillStyle: (): ViewStyle => ({
      position: "absolute",
      left: 0,
      top: 0,
      right: 0,
      bottom: 0,
      zIndex: 0,
      borderRadius: m().radii.md,
      borderCurve: "continuous",
      backgroundColor: toneColor("tone-bg-hover"),
      pointerEvents: "none",
    }),
    pillMotion: (): boolean => !axis.motion.state().reduced,
    sharedSpring: NAVIGATION_MENU_HOVER_SPRING,
    /** Floating glass popup surface with Tone's nav-popup transition. */
    popupStyle: (side: ToneNavigationMenuSide, viewportWidth: number): ViewStyle => ({
      ...glassSurfaceLook("floating"),
      borderRadius: m().radii.lg,
      borderCurve: "continuous",
      borderWidth: 1,
      maxWidth: resolveNavigationMenuMaxWidth(viewportWidth),
      ...popupTransition(false),
    }),
    popupStartingStyle: (side: ToneNavigationMenuSide): ViewStyle => {
      const state = axis.motion.state();
      return state.reduced
        ? { opacity: 0 }
        : { opacity: 0, transform: resolveNavigationMenuPopupTransform(side) };
    },
    popupEndingStyle: (side: ToneNavigationMenuSide): ViewStyle => {
      const state = axis.motion.state();
      return {
        opacity: 0,
        ...(state.reduced ? {} : { transform: resolveNavigationMenuPopupTransform(side) }),
        ...popupTransition(true),
      };
    },
    /** Scroll viewport inside the glass popup: capped height and panel width. */
    scrollStyle: (viewportHeight: number, panelWidth?: number): ViewStyle => ({
      maxHeight: resolveNavigationMenuMaxHeight(viewportHeight),
      ...(panelWidth !== undefined ? { width: panelWidth } : {}),
    }),
    /** Content column inside the scroll viewport (8pt padding). */
    contentStyle: (panelWidth?: number): ViewStyle => ({
      padding: NAVIGATION_MENU_PANEL_PADDING,
      ...(panelWidth !== undefined ? { width: panelWidth } : {}),
    }),
    /** Links grid: one or two equal columns with 4pt gaps. */
    gridStyle: (wide: boolean, viewportWidth: number): ViewStyle => ({
      display: "grid",
      gridTemplateColumns:
        resolveNavigationMenuColumns(wide, viewportWidth) === 2
          ? "repeat(2, minmax(0, 1fr))"
          : "minmax(0, 1fr)",
      gap: NAVIGATION_MENU_GRID_GAP,
      width: "100%",
    }),
    gridItemStyle: (): ViewStyle => ({
      minWidth: 0,
      display: "flex",
      alignItems: "flex-start",
    }),
    linkRowStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "flex-start",
      gap: NAVIGATION_MENU_LINK_GAP,
      width: "100%",
      padding: NAVIGATION_MENU_LINK_PAD,
      borderRadius: concentricRadius(),
      borderCurve: "continuous",
      backgroundColor: "transparent",
      cursor: "pointer",
      ...transitionStyle(axis, "background-color", { durationMs: TONE_DURATIONS.micro ?? 110 }),
    }),
    linkRowHoverStyle: (): ViewStyle => ({
      backgroundColor: toneColor("tone-bg-hover"),
    }),
    linkRowFocusVisibleStyle: (): ViewStyle => ({ boxShadow: focusRing() }),
    linkIconStyle: (): ViewStyle => ({
      marginTop: NAVIGATION_MENU_LINK_ICON_TOP,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }),
    linkIconTint: (): string => toneColor("tone-ink-muted"),
    linkBodyStyle: (): ViewStyle => ({
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
      gap: 2,
    }),
    linkTitleRowStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: NAVIGATION_MENU_TITLE_GAP,
      minWidth: 0,
    }),
    linkTitleStyle: (): TextStyle => ({
      fontSize: m().text.caption,
      fontWeight: 500,
      color: toneColor("tone-ink"),
      numberOfLines: 1,
      flexShrink: 1,
    }),
    linkBadgeStyle: (): ViewStyle => ({
      flexShrink: 0,
      flexDirection: "row",
      alignItems: "center",
      borderRadius: m().radii.sm,
      borderWidth: 1,
      borderColor: toneColor("tone-border"),
      backgroundColor: toneColor("tone-bg-subtle"),
      paddingHorizontal: NAVIGATION_MENU_BADGE_PAD_X,
      paddingVertical: NAVIGATION_MENU_BADGE_PAD_Y,
    }),
    linkBadgeTextStyle: (): TextStyle => ({
      fontSize: m().text.xs,
      fontWeight: 500,
      color: toneColor("tone-ink-muted"),
      lineHeight: m().text.xs * 1.35,
    }),
    linkDescriptionStyle: (): TextStyle => ({
      fontSize: m().text.caption,
      color: toneColor("tone-ink-muted"),
      lineHeight: m().text.caption * NAVIGATION_MENU_DESCRIPTION_LEADING,
    }),
    /** Motion values used by the directional content wrapper. */
    motion: {
      openDelay: NAVIGATION_MENU_OPEN_DELAY,
      closeDelay: NAVIGATION_MENU_CLOSE_DELAY,
      contentOpacityMs: NAVIGATION_MENU_CONTENT_OPACITY_MS,
      contentShiftMs: NAVIGATION_MENU_CONTENT_SHIFT_MS,
      contentOffset: NAVIGATION_MENU_CONTENT_OFFSET,
      reducedMs: NAVIGATION_MENU_REDUCED_MS,
      outEasingPoints: TONE_EASINGS.out!.points,
      exitEasingPoints: TONE_EASINGS.exit!.points,
    },
  };
}
