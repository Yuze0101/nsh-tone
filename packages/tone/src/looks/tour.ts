/**
 * Tour look and pure helpers for `ToneTour`.
 *
 * Tone's feature tour is a modal spotlight coachmark: the window dims with
 * `tone-scrim` except a rounded cutout around the active step's target
 * (padding 8pt, ring 1pt `tone-accent` + the double focus halo), and a
 * floating glass card (340pt wide, clamped to the viewport less 32pt) sits
 * next to the target (right / left / bottom / top with automatic fallbacks,
 * 14pt gap and 16pt viewport gutter) or centered when a step has no target.
 * The card uses the floating glass surface at Tone's `xl` 22pt radius,
 * 16pt padding (safe-area bottom), 12pt gap, a 12pt medium muted tabular
 * counter ("2 / 4"), a 15pt semibold heading, a 14pt secondary description
 * with relaxed leading, and a footer row of step dots (6pt inactive dots on
 * `tone-border-strong`, 16pt active ink pill, 160ms ease-out width/background
 * transition, 20pt-tall hit rows) beside ghost Skip, secondary Back and
 * primary Next / Done ToneButtons. Entering fades the overlay over 220ms
 * ease-out while the card springs from scale 0.96 / +6pt on the Tone snappy
 * spring (520/38/0.9); exits fade over 110ms on the exit curve (card to
 * 0.97 / +4pt); reduced motion fades 120ms without scale/travel and instant
 * cuts.
 */
import { safeArea, type TextStyle, type ViewStyle } from "nsh";
import { TONE_DURATIONS, TONE_EASINGS, TONE_SPRINGS } from "../motion";
import {
  focusRing,
  read,
  toneColor,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { glassSurfaceLook } from "./surface";
import { isChineseLocale } from "./mobile-search-bar";

export type ToneTourPlacement = "top" | "bottom" | "left" | "right";

/** Target spotlight rectangle in root/window points. */
export interface ToneTourRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TourViewport {
  width: number;
  height: number;
}

export interface TourLayoutOptions {
  box: ToneTourRect | null;
  viewport: TourViewport;
  cardWidth: number;
  cardHeight: number;
  placement?: ToneTourPlacement;
}

export interface TourLayout {
  top: number;
  left: number;
  width: number;
}

export interface TourCopy {
  /** Generic dialog name used when the active step's title is not a string. */
  tourLabel: string;
  stepsLabel: string;
  closeLabel: string;
  skipLabel: string;
  backLabel: string;
  nextLabel: string;
  doneLabel: string;
}

export interface TourLookOptions {
  /** Extra style merged over the floating card (NSH addition). */
  style?: Live<ViewStyle | undefined>;
}

export const TOUR_CARD_WIDTH = 340;
export const TOUR_VIEWPORT_GUTTER = 16;
export const TOUR_CARD_PLACEMENT_GAP = 14;
export const TOUR_SPOTLIGHT_PADDING = 8;
export const TOUR_ESTIMATED_CARD_HEIGHT = 180;
export const TOUR_MIN_CARD_HEIGHT = 120;
export const TOUR_MAX_SPOTLIGHT_RADIUS = 12;
export const TOUR_ENTER_MS = TONE_DURATIONS.surface ?? 220;
export const TOUR_EXIT_MS = TONE_DURATIONS.micro ?? 110;
export const TOUR_REDUCED_MS = 120;
export const TOUR_CARD_ENTER_SCALE = 0.96;
export const TOUR_CARD_ENTER_Y = 6;
export const TOUR_CARD_EXIT_SCALE = 0.97;
export const TOUR_CARD_EXIT_Y = 4;
export const TOUR_SPRING_SNAPPY = TONE_SPRINGS.snappy ?? {
  stiffness: 520,
  damping: 38,
  mass: 0.9,
};
export const TOUR_CARD_PADDING = 16;
export const TOUR_CARD_INNER_GAP = 12;
export const TOUR_HEADER_GAP = 12;
export const TOUR_COUNTER_GAP = 4;
export const TOUR_FOOTER_GAP = 8;
export const TOUR_ACTIONS_GAP = 6;
export const TOUR_DOTS_GAP = 4;
export const TOUR_DOT_SIZE = 6;
export const TOUR_DOT_ACTIVE_WIDTH = 16;
export const TOUR_DOT_HEIGHT = 20;
export const TOUR_DOT_PAD_X = 2;
export const TOUR_DOT_TRANSITION_MS = TONE_DURATIONS.control ?? 160;
export const TOUR_DESCRIPTION_LEADING = 1.625;
export const TOUR_TITLE_TRACKING = -0.015;

/** Clamps a step index into `0..count-1` (`0` when there are no steps). */
export function clampTourStep(index: number, count: number): number {
  const max = Math.max(0, count - 1);
  const n = Number.isFinite(index) ? Math.floor(index) : 0;
  return Math.min(Math.max(0, n), max);
}

/** Card width: `min(340, viewportWidth - 32)`. */
export function resolveTourCardWidth(viewportWidth: number): number {
  const w = Number.isFinite(viewportWidth) ? viewportWidth : TOUR_CARD_WIDTH + 32;
  return Math.max(0, Math.min(TOUR_CARD_WIDTH, w - TOUR_VIEWPORT_GUTTER * 2));
}

/** Clips a target rectangle expanded by `padding` to the viewport (Tone's spotlight box). */
export function resolveTourBox(
  rect: ToneTourRect,
  padding: number = TOUR_SPOTLIGHT_PADDING,
  viewport: TourViewport = { width: 1280, height: 800 }
): ToneTourRect {
  const pad = Number.isFinite(padding) ? padding : TOUR_SPOTLIGHT_PADDING;
  const vw = Number.isFinite(viewport.width) ? Math.max(0, viewport.width) : 0;
  const vh = Number.isFinite(viewport.height) ? Math.max(0, viewport.height) : 0;
  const left = Math.max(0, rect.x - pad);
  const top = Math.max(0, rect.y - pad);
  const right = Math.min(vw, rect.x + rect.width + pad);
  const bottom = Math.min(vh, rect.y + rect.height + pad);
  return {
    x: left,
    y: top,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  };
}

/** Cutout corner radius: `max(0, min(12, width/2, height/2))`. */
export function resolveTourSpotlightRadius(box: Pick<ToneTourRect, "width" | "height"> | null): number {
  if (!box) return 0;
  return Math.max(0, Math.min(TOUR_MAX_SPOTLIGHT_RADIUS, box.width / 2, box.height / 2));
}

/**
 * Positions the floating card for the active target and viewport: right or
 * left of the cutout when the requested placement fits, otherwise below or
 * above (flipping to the side with room), clamped to the 16pt viewport
 * gutter; a step without a target centers the card. Mirrors Tone's tour
 * placement math.
 */
export function resolveTourLayout(options: TourLayoutOptions): TourLayout {
  const vw = Number.isFinite(options.viewport.width) ? Math.max(0, options.viewport.width) : 0;
  const vh = Number.isFinite(options.viewport.height) ? Math.max(0, options.viewport.height) : 0;
  const cardWidth = Math.max(0, options.cardWidth);
  const gutter = TOUR_VIEWPORT_GUTTER;
  const gap = TOUR_CARD_PLACEMENT_GAP;
  const measuredH =
    Number.isFinite(options.cardHeight) && options.cardHeight > 0
      ? options.cardHeight
      : TOUR_ESTIMATED_CARD_HEIGHT;
  const estimatedH = Math.max(TOUR_MIN_CARD_HEIGHT, measuredH);
  const box = options.box;
  const maxTop = Math.max(gutter, vh - estimatedH - gutter);
  const maxLeft = Math.max(gutter, vw - cardWidth - gutter);
  if (!box) {
    const left = Math.min(Math.max(gutter, (vw - cardWidth) / 2), maxLeft);
    const top = Math.min(Math.max(gutter, (vh - measuredH) / 2), maxTop);
    return { top, left, width: cardWidth };
  }
  const canPlaceRight = box.x + box.width + gap + cardWidth <= vw - gutter;
  const canPlaceLeft = box.x - gap - cardWidth >= gutter;
  const canPlaceBottom = box.y + box.height + gap + estimatedH <= vh - gutter;
  const placement = options.placement;
  if (placement === "right" && canPlaceRight) {
    const top = Math.min(
      Math.max(gutter, box.y + box.height / 2 - estimatedH / 2),
      maxTop
    );
    return { top, left: box.x + box.width + gap, width: cardWidth };
  }
  if (placement === "left" && canPlaceLeft) {
    const top = Math.min(
      Math.max(gutter, box.y + box.height / 2 - estimatedH / 2),
      maxTop
    );
    return { top, left: box.x - gap - cardWidth, width: cardWidth };
  }
  const preferBottom =
    placement === "bottom" || (placement !== "top" && canPlaceBottom);
  const left = Math.min(
    Math.max(gutter, box.x + box.width / 2 - cardWidth / 2),
    maxLeft
  );
  const rawTop = preferBottom
    ? box.y + box.height + gap
    : box.y - gap - estimatedH;
  const top = Math.min(Math.max(gutter, rawTop), maxTop);
  return { top, left, width: cardWidth };
}

/** "Step N" accessible name for a dot button: `Go to step N` / `跳转到第 N 步`. */
export function resolveTourStepLabel(index: number, locale?: string): string {
  const n = Math.max(1, Math.floor(Number.isFinite(index) ? index : 0) + 1);
  return isChineseLocale(locale) ? `跳转到第 ${n} 步` : `Go to step ${n}`;
}

/** Localized tour copy (dialog fallback name, group name, close/skip/back/next/done). */
export function resolveTourCopy(locale?: string, skipLabel?: string): TourCopy {
  const zh = isChineseLocale(locale);
  return {
    tourLabel: zh ? "功能导览" : "Feature tour",
    stepsLabel: zh ? "导览步骤" : "Tour steps",
    closeLabel: zh ? "关闭导览" : "Close tour",
    skipLabel: skipLabel ?? (zh ? "跳过" : "Skip"),
    backLabel: zh ? "上一步" : "Back",
    nextLabel: zh ? "下一步" : "Next",
    doneLabel: zh ? "完成" : "Done",
  };
}

/** Dialog accessible name: the active title when it is text, else the localized tour name. */
export function resolveTourDialogLabel(
  title: string | undefined,
  locale?: string
): string {
  if (typeof title === "string" && title.length > 0) return title;
  return isChineseLocale(locale) ? "功能导览" : "Feature tour";
}

/** Footer counter `"index + 1 / total"` (1-based). */
export function resolveTourCounter(index: number, total: number): string {
  const safeTotal = Math.max(0, Math.floor(Number.isFinite(total) ? total : 0));
  const safeIndex = Math.min(
    Math.max(0, Math.floor(Number.isFinite(index) ? index : 0)),
    Math.max(0, safeTotal - 1)
  );
  return `${safeIndex + 1} / ${safeTotal}`;
}

/** Tour look: layer, scrim slabs, press catcher, spotlight ring, glass card and controls. */
export function tourLook(options: TourLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();

  const absoluteFill: ViewStyle = {
    position: "absolute",
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
  };

  return {
    axis,
    /** Full-window absolute layer inside the modal Dialog. */
    rootStyle: (): ViewStyle => ({
      position: "relative",
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      width: "100%",
      height: "100%",
    }),
    layerStyle: (): ViewStyle => ({
      ...absoluteFill,
    }),
    /** Full-screen press catcher; visually transparent because the scrim is drawn separately. */
    catcherStyle: (hasSpotlight: boolean): ViewStyle => ({
      ...absoluteFill,
      backgroundColor: hasSpotlight ? "transparent" : toneColor("tone-scrim"),
    }),
    /** Full scrim when a step has no target. */
    scrimStyle: (): ViewStyle => ({
      ...absoluteFill,
      backgroundColor: toneColor("tone-scrim"),
      pointerEvents: "none",
    }),
    /** Four scrim slabs that dim everything outside the spotlight box. */
    scrimSlabs: (box: ToneTourRect | null): ViewStyle[] => {
      if (!box) return [];
      const bottom = box.y + box.height;
      const right = box.x + box.width;
      const base = { backgroundColor: toneColor("tone-scrim"), pointerEvents: "none" as const };
      return [
        { ...base, position: "absolute", left: 0, right: 0, top: 0, height: Math.max(0, box.y) },
        { ...base, position: "absolute", left: 0, right: 0, top: bottom, bottom: 0 },
        { ...base, position: "absolute", left: 0, top: box.y, width: Math.max(0, box.x), height: Math.max(0, box.height) },
        { ...base, position: "absolute", left: right, right: 0, top: box.y, height: Math.max(0, box.height) },
      ];
    },
    /** Spotlight ring around the target: 1pt accent edge, focus halo, no pointer events. */
    spotlightStyle: (box: ToneTourRect | null): ViewStyle => {
      if (!box) return {};
      return {
      position: "absolute",
      left: box.x,
      top: box.y,
      width: box.width,
      height: box.height,
      borderRadius: resolveTourSpotlightRadius(box),
      borderWidth: 1,
      borderColor: toneColor("tone-accent"),
      boxShadow: focusRing(),
      pointerEvents: "none",
      };
    },
    /** Floating glass coachmark card (floating glass surface at Tone's xl 22pt radius). */
    cardStyle: (layout: TourLayout): ViewStyle => ({
      ...glassSurfaceLook("floating"),
      position: "absolute",
      left: layout.left,
      top: layout.top,
      width: layout.width,
      borderWidth: 1,
      borderRadius: m().radii.xl,
      padding: TOUR_CARD_PADDING,
      paddingBottom: Math.max(TOUR_CARD_PADDING, safeArea().bottom),
      gap: TOUR_CARD_INNER_GAP,
      flexDirection: "column",
      ...(read(options.style) ?? {}),
    }),
    headerStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: TOUR_HEADER_GAP,
    }),
    headingStyle: (): ViewStyle => ({
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
      gap: TOUR_COUNTER_GAP,
    }),
    counterStyle: (): TextStyle => ({
      fontSize: m().text.xs,
      fontWeight: 500,
      color: toneColor("tone-ink-muted"),
      lineHeight: m().text.xs * 1.35,
      fontVariant: ["tabular-nums"],
    }),
    titleStyle: (): TextStyle => ({
      fontSize: m().text.base,
      fontWeight: 600,
      color: toneColor("tone-ink"),
      letterSpacing: TOUR_TITLE_TRACKING * m().text.base,
      lineHeight: m().text.base * 1.32,
    }),
    descriptionStyle: (): TextStyle => ({
      fontSize: m().text.caption,
      color: toneColor("tone-ink-secondary"),
      lineHeight: m().text.caption * TOUR_DESCRIPTION_LEADING,
    }),
    closeStyle: (): ViewStyle => ({ flexShrink: 0 }),
    footerStyle: (): ViewStyle => ({
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: TOUR_FOOTER_GAP,
      paddingTop: 4,
    }),
    dotsStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: TOUR_DOTS_GAP,
    }),
    dotButtonStyle: (): ViewStyle => ({
      height: TOUR_DOT_HEIGHT,
      paddingHorizontal: TOUR_DOT_PAD_X,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 9999,
      backgroundColor: "transparent",
      cursor: "pointer",
    }),
    dotMarkStyle: (active: boolean): ViewStyle => ({
      height: TOUR_DOT_SIZE,
      width: active ? TOUR_DOT_ACTIVE_WIDTH : TOUR_DOT_SIZE,
      borderRadius: 9999,
      backgroundColor: toneColor(active ? "tone-ink" : "tone-border-strong"),
      ...transitionStyle(axis, "background-color", {
        durationMs: TOUR_DOT_TRANSITION_MS,
        easing: "out",
      }),
    }),
    dotHitSlop: (active: boolean) => {
      if (axis.pointer) return undefined;
      const width = (active ? TOUR_DOT_ACTIVE_WIDTH : TOUR_DOT_SIZE) + TOUR_DOT_PAD_X * 2;
      const left = Math.max(0, (44 - width) / 2);
      const vertical = Math.max(0, (44 - TOUR_DOT_HEIGHT) / 2);
      return { left, right: left, top: vertical, bottom: vertical };
    },
    dotFocusStyle: (): ViewStyle => ({ boxShadow: focusRing() }),
    actionsStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: TOUR_ACTIONS_GAP,
      flexShrink: 0,
    }),
    actionContentStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: axis.pointer ? 6 : 8,
    }),
    /** Motion settings used by the overlay and card channels. */
    motion: {
      enterMs: TOUR_ENTER_MS,
      exitMs: TOUR_EXIT_MS,
      reducedMs: TOUR_REDUCED_MS,
      enterScale: TOUR_CARD_ENTER_SCALE,
      enterY: TOUR_CARD_ENTER_Y,
      exitScale: TOUR_CARD_EXIT_SCALE,
      exitY: TOUR_CARD_EXIT_Y,
      spring: TOUR_SPRING_SNAPPY,
      outEasingPoints: TONE_EASINGS.out!.points,
      exitEasingPoints: TONE_EASINGS.exit!.points,
    },
  };
}
