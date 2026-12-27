/**
 * Swipe row look: `ToneSwipeRow` (catalog "Swipe Row" 滑动操作行,
 * registry item `mobile`, source module `mobile.tsx`).
 *
 * A list row that slides horizontally to reveal action buttons behind it.
 * The outer container is a relative, clipped `radii.xl` (22pt) continuous
 * card: 1pt `tone-border`, `surface` fill. It holds:
 *  - the foreground row (`-foreground`): `relative z 10`, full width,
 *    `surface` fill, translated by the drag/snap x value, `role="group"` and
 *    focusable when it has actions and is not disabled; `.tone-focus`
 *    double ring on keyboard focus. Pressing it while a side is open closes
 *    it;
 *  - an optional leading rail (`-leading`) at the start edge (`start: 1`,
 *    `top/bottom: 1`, z 0, width `leadingActions.length × actionWidth`,
 *    start-only corners at `radii.xl − 1` 21pt, clipped) for
 *    `leadingActions` revealed by swiping right (left in RTL);
 *  - an optional trailing rail (`-trailing`) at the end edge (`end: 1`,
 *    same insets/width/corners) for `actions` revealed by swiping left
 *    (right in RTL).
 *
 * Rails are `pointerEvents: auto` only while their side is open, else
 * `none`; each rail's opacity ramps behind the foreground: trailing is 1
 * once the physical drag passes 12pt toward the start (`logical <= −12`)
 * and 0 within 1pt (`logical >= −1`), linearly in between; leading mirrors
 * it (`logical >= 12` → 1, `<= 1` → 0); the open side is always 1. Rails
 * are hidden from assistive technologies while closed.
 *
 * Each action button is `actionWidth` wide (default 72pt), at least 44pt
 * tall, a column centred with 4pt gap and 8pt horizontal padding, 13pt
 * medium (`tone-text-sm` 500) truncating label, optional 16pt leading
 * icon. Tones: `neutral` = `tone-bg-muted` fill / `tone-ink` ink;
 * `accent` = `tone-primary` fill / on-primary ink; `destructive` =
 * `tone-danger-solid` fill / on-danger ink. Trailing actions default to
 * `neutral`, leading actions to `accent`. Hover dims to 0.9 over the 110ms
 * `out` opacity transition; keyboard focus draws the Tone halo.
 *
 * Drag: horizontal only past a 6pt slop; offset is constrained to
 * `[−rightWidth, +leftWidth]` with 0.1 elastic overshoot; releasing projects
 * `offset + velocity × 0.12`: closed opens trailing when
 * `projected < −rightWidth × 0.42` or `velocity < −280` (leading mirrored:
 * `> leftWidth × 0.42` or `> 280`); open trailing closes when
 * `projected > rightWidth × 0.25` or `velocity > 240`, switching straight to
 * leading when the drag carries past `leftWidth × 0.42`; open leading
 * mirrors it. Snapping uses the snappy spring (520/38/0.9, 240ms) on full
 * motion, a 120ms `out` tween under reduced motion, and an immediate set
 * under instant motion. The same swipe snap runs when `openedSide` changes
 * from outside. Opening one row closes sibling rows with actions.
 *
 * Keyboard on the focused row: the trailing key (`ArrowLeft` LTR /
 * `ArrowRight` RTL) opens trailing from closed, or closes leading; the
 * leading key (`ArrowRight` LTR / `ArrowLeft` RTL) opens leading from
 * closed, or closes trailing; Escape closes any open side. Closing from a
 * key returns the focus to the row. Disabled rows refuse drags, keys and
 * controlled opens.
 *
 * NSH deviations: drag motion uses NSH `PanResponder` + `AnimatedValue`
 * (native translate, interpolated rail opacity, spring/timing snap) rather
 * than Framer Motion; outside presses and Escape are watched through an NSH
 * `Overlay` anchored to the row while a side is open instead of document
 * listeners; pressing nested interactive children does not bubble to the
 * foreground close-on-press; `aria-roledescription="swipeable row"` has no
 * NSH counterpart (the foreground is a `group`); Tone's impact-medium haptic
 * on crossing thresholds is not played (no `nsh/mobile` import, TONE-024);
 * `locale` / `class` / `className` / `testID` / `style` are NSH additions.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS, TONE_EASINGS, TONE_SPRINGS, type ToneSpringSpec } from "../motion";
import { focusRing, read, toneColor, transitionStyle, useLookAxis, type Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";
import { resolveTransitionPanelDirection } from "./transition-panel";

export type SwipeRowSide = "left" | "right";
export type SwipeRowRail = "leading" | "trailing";
export type SwipeRowTone = "neutral" | "accent" | "destructive";

export interface SwipeRowActionInput {
  tone?: SwipeRowTone;
}

export interface SwipeRowMotionSpec {
  /** `spring` on full motion, `timing` (120ms out tween) under reduced motion, `instant` for a 0ms cut. */
  mode: "spring" | "timing" | "instant";
  reduced: boolean;
  instant: boolean;
  /** Snappy spring (only in `spring` mode). */
  spring?: ToneSpringSpec;
  /** Tween duration (120 reduced, 0 instant, 240 spring fallback). */
  durationMs: number;
  easingPoints: [number, number, number, number];
}

export interface SwipeRowKeyAction {
  handled: boolean;
  next?: SwipeRowSide | null;
  focusRow?: boolean;
}

export interface SwipeRowReleaseInput {
  openedSide: SwipeRowSide | null;
  /** Pointer offset from drag start, in logical points (negative toward trailing). */
  logicalOffset: number;
  /** Release velocity, in logical points per second. */
  logicalVelocity: number;
  leftWidth: number;
  rightWidth: number;
}

export interface SwipeRowLookOptions {
  locale?: Live<string | undefined>;
  actionWidth?: Live<number | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** Default width of one revealed action (`actionWidth`). */
export const SWIPE_ROW_DEFAULT_ACTION_WIDTH = 72;
/** Minimum height of an action button (`min-h-[44px]`). */
export const SWIPE_ROW_MIN_ACTION_HEIGHT = 44;
/** Action horizontal padding (`px-2`). */
export const SWIPE_ROW_ACTION_PAD_X = 8;
/** Gap between an action's icon and label (`gap-1`). */
export const SWIPE_ROW_ACTION_GAP = 4;
/** Leading icon box size (`h-4 w-4`). */
export const SWIPE_ROW_ICON_SIZE = 16;
/** Fallback action label size (`--tone-text-sm`). */
export const SWIPE_ROW_ACTION_FONT_SIZE = 13;
/** Action font weight (`font-medium`). */
export const SWIPE_ROW_ACTION_FONT_WEIGHT = 500;
/** Hover opacity of an action button (`hover:opacity-90`). */
export const SWIPE_ROW_ACTION_HOVER_OPACITY = 0.9;
/** Dead zone of the rail reveal ramp: 1pt. */
export const SWIPE_ROW_OPACITY_START = 1;
/** Full reveal at 12pt of logical travel. */
export const SWIPE_ROW_OPACITY_FULL = 12;
/** Fraction of the rail width a closed drag must project past to open. */
export const SWIPE_ROW_OPEN_RATIO = 0.42;
/** Fraction an open drawer must project back past to close. */
export const SWIPE_ROW_CLOSE_RATIO = 0.25;
/** Release velocity is projected this many seconds ahead. */
export const SWIPE_ROW_RELEASE_PROJECTION_S = 0.12;
/** Flick speed that opens a closed row (logical pt/s). */
export const SWIPE_ROW_OPEN_FLICK_VELOCITY = 280;
/** Flick speed that closes an open row (logical pt/s). */
export const SWIPE_ROW_CLOSE_FLICK_VELOCITY = 240;
/** Dragging resistance past either constraint (`dragElastic`). */
export const SWIPE_ROW_DRAG_ELASTIC = 0.1;
/** Horizontal movement before the drag claims the finger. */
export const SWIPE_ROW_DRAG_SLOP = 6;
/** Reduced-motion snap tween (`--tone-dur-micro`-scale 120ms out). */
export const SWIPE_ROW_REDUCED_MS = 120;
/** Hover colour transition (`--tone-dur-micro`). */
export const SWIPE_ROW_TRANSITION_MS = TONE_DURATIONS.micro ?? 110;
/** Rail corner radius inset from the card radius (1pt border). */
export const SWIPE_ROW_RAIL_RADIUS_INSET = 1;
/** Out easing points (`cubic-bezier(0.23, 1, 0.32, 1)`) for reduced snaps. */
export const SWIPE_ROW_OUT_EASING: [number, number, number, number] = [
  TONE_EASINGS.out!.points[0],
  TONE_EASINGS.out!.points[1],
  TONE_EASINGS.out!.points[2],
  TONE_EASINGS.out!.points[3],
];
/** Snappy spring (520/38/0.9) driving drag snaps. */
export const SWIPE_ROW_SPRING: ToneSpringSpec = (() => {
  const s = TONE_SPRINGS.snappy;
  return { stiffness: s?.stiffness ?? 520, damping: s?.damping ?? 38, mass: s?.mass ?? 0.9 };
})();

/** Accessible role description for the foreground group (可滑动行 / Swipeable row). */
export function resolveSwipeRowRoleDescription(locale?: string | null): string {
  return isChineseLocale(locale ?? undefined) ? "可滑动行" : "Swipeable row";
}

/** Writing direction from a locale tag (`ar`, `he`, `fa`, `ur`, … → `rtl`). */
export function resolveSwipeRowDirection(locale?: string | null): "ltr" | "rtl" {
  return resolveTransitionPanelDirection(locale) === "rtl" ? "rtl" : "ltr";
}

/** Logical sign of a physical drag: +1 in LTR, −1 in RTL. */
export function resolveSwipeRowDirSign(locale?: string | null): number {
  return resolveSwipeRowDirection(locale) === "rtl" ? -1 : 1;
}

/** Action width: finite non-negative value, else 72. */
export function resolveSwipeRowActionWidth(value?: number | null): number {
  if (typeof value === "number" && Number.isFinite(value) && value >= 0) return value;
  return SWIPE_ROW_DEFAULT_ACTION_WIDTH;
}

/** Rail width: `count × actionWidth` (never negative). */
export function resolveSwipeRowRailWidth(count: number, actionWidth: number): number {
  const n = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  const w = resolveSwipeRowActionWidth(actionWidth);
  return n * w;
}

/** Effective opened side: invalid sides and disabled rows resolve to null. */
export function resolveSwipeRowSide(
  openedSide: SwipeRowSide | null | undefined,
  disabled: boolean,
  leftWidth: number,
  rightWidth: number,
): SwipeRowSide | null {
  if (disabled) return null;
  if (openedSide === "right") return rightWidth > 0 ? "right" : null;
  if (openedSide === "left") return leftWidth > 0 ? "left" : null;
  return null;
}

/** Rail reveal ramp from the logical offset: trailing 0 at ≥ −1 → 1 at ≤ −12; leading mirrors (0 at ≤ 1 → 1 at ≥ 12). */
export function swipeRowRailOpacity(rail: SwipeRowRail, logicalOffset: number): number {
  const v = Number.isFinite(logicalOffset) ? logicalOffset : 0;
  if (rail === "trailing") {
    if (v >= -SWIPE_ROW_OPACITY_START) return 0;
    if (v <= -SWIPE_ROW_OPACITY_FULL) return 1;
    return (-v - SWIPE_ROW_OPACITY_START) / (SWIPE_ROW_OPACITY_FULL - SWIPE_ROW_OPACITY_START);
  }
  if (v <= SWIPE_ROW_OPACITY_START) return 0;
  if (v >= SWIPE_ROW_OPACITY_FULL) return 1;
  return (v - SWIPE_ROW_OPACITY_START) / (SWIPE_ROW_OPACITY_FULL - SWIPE_ROW_OPACITY_START);
}

/** Rail opacity with the open side pinned to 1. */
export function resolveSwipeRowRailOpacity(
  rail: SwipeRowRail,
  openedSide: SwipeRowSide | null,
  logicalOffset: number,
): number {
  if (rail === "trailing" && openedSide === "right") return 1;
  if (rail === "leading" && openedSide === "left") return 1;
  return swipeRowRailOpacity(rail, logicalOffset);
}

/** Logical target offset for a side: trailing −rightWidth, leading +leftWidth, closed 0. */
export function resolveSwipeRowTargetLogical(
  openedSide: SwipeRowSide | null,
  leftWidth: number,
  rightWidth: number,
): number {
  if (openedSide === "right") return -Math.max(0, rightWidth);
  if (openedSide === "left") return Math.max(0, leftWidth);
  return 0;
}

/** Physical foreground translate target (`logical × dirSign`). */
export function resolveSwipeRowTargetX(
  openedSide: SwipeRowSide | null,
  leftWidth: number,
  rightWidth: number,
  dirSign: number,
): number {
  return resolveSwipeRowTargetLogical(openedSide, leftWidth, rightWidth) * (dirSign < 0 ? -1 : 1);
}

/** Constrain a logical drag offset to `[−rightWidth, +leftWidth]` with elastic resistance past either end. */
export function clampSwipeRowDrag(
  logicalOffset: number,
  leftWidth: number,
  rightWidth: number,
  elastic = SWIPE_ROW_DRAG_ELASTIC,
): number {
  const raw = Number.isFinite(logicalOffset) ? logicalOffset : 0;
  const right = Math.max(0, Number.isFinite(rightWidth) ? rightWidth : 0);
  const left = Math.max(0, Number.isFinite(leftWidth) ? leftWidth : 0);
  const e = Number.isFinite(elastic) && elastic >= 0 ? elastic : SWIPE_ROW_DRAG_ELASTIC;
  if (raw < -right) return -right + (raw + right) * e;
  if (raw > left) return left + (raw - left) * e;
  return raw;
}

/** Which side a release snaps to, projecting `offset + velocity × 0.12`. */
export function resolveSwipeRowRelease(input: SwipeRowReleaseInput): SwipeRowSide | null {
  const leftWidth = Math.max(0, Number.isFinite(input.leftWidth) ? input.leftWidth : 0);
  const rightWidth = Math.max(0, Number.isFinite(input.rightWidth) ? input.rightWidth : 0);
  const offset = Number.isFinite(input.logicalOffset) ? input.logicalOffset : 0;
  const velocity = Number.isFinite(input.logicalVelocity) ? input.logicalVelocity : 0;
  const projected = offset + velocity * SWIPE_ROW_RELEASE_PROJECTION_S;
  if (input.openedSide === null) {
    if (
      rightWidth > 0 &&
      (projected < -rightWidth * SWIPE_ROW_OPEN_RATIO || velocity < -SWIPE_ROW_OPEN_FLICK_VELOCITY)
    ) {
      return "right";
    }
    if (
      leftWidth > 0 &&
      (projected > leftWidth * SWIPE_ROW_OPEN_RATIO || velocity > SWIPE_ROW_OPEN_FLICK_VELOCITY)
    ) {
      return "left";
    }
    return null;
  }
  if (input.openedSide === "right") {
    if (
      projected > rightWidth * SWIPE_ROW_CLOSE_RATIO ||
      velocity > SWIPE_ROW_CLOSE_FLICK_VELOCITY
    ) {
      return leftWidth > 0 && -rightWidth + projected > leftWidth * SWIPE_ROW_OPEN_RATIO
        ? "left"
        : null;
    }
    return "right";
  }
  if (
    projected < -leftWidth * SWIPE_ROW_CLOSE_RATIO ||
    velocity < -SWIPE_ROW_CLOSE_FLICK_VELOCITY
  ) {
    return rightWidth > 0 && leftWidth + projected < -rightWidth * SWIPE_ROW_OPEN_RATIO
      ? "right"
      : null;
  }
  return "left";
}

/** Row keyboard handling: trailing/leading arrow opens or closes, Escape closes; closing from a key refocuses the row. */
export function resolveSwipeRowKeyAction(
  key: string,
  input: {
    openedSide: SwipeRowSide | null;
    rtl: boolean;
    leftWidth: number;
    rightWidth: number;
  },
): SwipeRowKeyAction {
  const leftWidth = Math.max(0, Number.isFinite(input.leftWidth) ? input.leftWidth : 0);
  const rightWidth = Math.max(0, Number.isFinite(input.rightWidth) ? input.rightWidth : 0);
  const openTrailingKey = input.rtl ? "ArrowRight" : "ArrowLeft";
  const openLeadingKey = input.rtl ? "ArrowLeft" : "ArrowRight";
  if (key === openTrailingKey) {
    if (input.openedSide === "left") return { handled: true, next: null, focusRow: true };
    if (input.openedSide === null && rightWidth > 0) return { handled: true, next: "right" };
    return { handled: false };
  }
  if (key === openLeadingKey) {
    if (input.openedSide === "right") return { handled: true, next: null, focusRow: true };
    if (input.openedSide === null && leftWidth > 0) return { handled: true, next: "left" };
    return { handled: false };
  }
  if (key === "Escape" && input.openedSide !== null) {
    return { handled: true, next: null, focusRow: true };
  }
  return { handled: false };
}

/** Drag snap motion for the current motion state: snappy spring, 120ms out tween (reduced), or instant cut. */
export function resolveSwipeRowMotion(state: { reduced?: boolean; instant?: boolean } = {}): SwipeRowMotionSpec {
  if (state.instant) {
    return {
      mode: "instant",
      reduced: true,
      instant: true,
      durationMs: 0,
      easingPoints: [0, 0, 1, 1],
    };
  }
  if (state.reduced) {
    return {
      mode: "timing",
      reduced: true,
      instant: false,
      durationMs: SWIPE_ROW_REDUCED_MS,
      easingPoints: [...SWIPE_ROW_OUT_EASING] as [number, number, number, number],
    };
  }
  return {
    mode: "spring",
    reduced: false,
    instant: false,
    spring: { ...SWIPE_ROW_SPRING },
    durationMs: TONE_DURATIONS.springSnappy ?? 240,
    easingPoints: [...SWIPE_ROW_OUT_EASING] as [number, number, number, number],
  };
}

/** Reactive swipe row look. */
export function swipeRowLook(options: SwipeRowLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const state = () => axis.motion.state();
  const locale = () => read(options.locale);
  const rtl = () => resolveSwipeRowDirection(locale()) === "rtl";
  const actionWidth = () => resolveSwipeRowActionWidth(read(options.actionWidth));
  const fontSize = () => m().text.sm ?? SWIPE_ROW_ACTION_FONT_SIZE;
  const tone = (rail: SwipeRowRail, action?: SwipeRowActionInput): SwipeRowTone =>
    action?.tone ?? (rail === "leading" ? "accent" : "neutral");
  const colors = (rail: SwipeRowRail, action?: SwipeRowActionInput): { bg: string; fg: string } => {
    const t = tone(rail, action);
    if (t === "accent") {
      return { bg: toneColor("tone-primary"), fg: toneColor("tone-ink-on-primary") };
    }
    if (t === "destructive") {
      return { bg: toneColor("tone-danger-solid"), fg: toneColor("tone-ink-on-danger") };
    }
    return { bg: toneColor("tone-bg-muted"), fg: toneColor("tone-ink") };
  };
  const motionProps = () =>
    transitionStyle(axis, "opacity", {
      durationMs: SWIPE_ROW_TRANSITION_MS,
      easing: "out",
    });

  return {
    axis,
    get rtl(): boolean {
      return rtl();
    },
    get dirSign(): number {
      return rtl() ? -1 : 1;
    },
    get direction(): "ltr" | "rtl" {
      return rtl() ? "rtl" : "ltr";
    },
    /** Resolved per-action width (default 72pt). */
    get actionWidth(): number {
      return actionWidth();
    },
    /** Resolved drag snap motion. */
    get motion(): SwipeRowMotionSpec {
      return resolveSwipeRowMotion(state());
    },
    /** Accessible role description of the foreground group (可滑动行 / Swipeable row). */
    get roleDescription(): string {
      return resolveSwipeRowRoleDescription(locale());
    },
    /** Card: relative, clipped, `radii.xl` continuous corners, 1pt `tone-border`, `surface` fill, layout direction from the locale. */
    get containerStyle(): ViewStyle {
      return {
        position: "relative",
        overflow: "hidden",
        borderRadius: m().radii.xl,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        direction: rtl() ? "rtl" : "ltr",
        ...(read(options.style) ?? {}),
      };
    },
    /** Foreground row: relative at z 10, full width, `surface` fill. */
    get foregroundStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: 10,
        width: "100%",
        backgroundColor: toneColor("tone-bg-surface"),
      };
    },
    /** Keyboard focus halo on the foreground row and action buttons. */
    get focusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Invisible 0×0 child of the outside-press `Overlay` anchored to the row. */
    get dismissStyle(): ViewStyle {
      return { width: 0, height: 0 };
    },
    /**
     * Action rail at the start (`leading`) or end (`trailing`) edge: 1pt
     * insets, z 0, resolved width, row stretched, clipped, start/end-only
     * 21pt continuous corners; pointer events only while its side is open.
     */
    railStyle(rail: SwipeRowRail, width: number, opened: boolean): ViewStyle {
      const radius = Math.max(0, m().radii.xl - SWIPE_ROW_RAIL_RADIUS_INSET);
      const w = Math.max(0, Number.isFinite(width) ? width : 0);
      const edge: ViewStyle =
        rail === "leading"
          ? {
              start: SWIPE_ROW_RAIL_RADIUS_INSET,
              borderTopStartRadius: radius,
              borderBottomStartRadius: radius,
            }
          : {
              end: SWIPE_ROW_RAIL_RADIUS_INSET,
              borderTopEndRadius: radius,
              borderBottomEndRadius: radius,
            };
      return {
        position: "absolute",
        top: SWIPE_ROW_RAIL_RADIUS_INSET,
        bottom: SWIPE_ROW_RAIL_RADIUS_INSET,
        ...edge,
        zIndex: 0,
        width: w,
        flexDirection: "row",
        alignItems: "stretch",
        overflow: "hidden",
        borderCurve: "continuous",
        pointerEvents: opened ? "auto" : "none",
      };
    },
    /** Action button face: tone fill/ink, actionWidth wide, 44pt min, centred column, 8pt side padding, 110ms opacity transition. */
    actionStyle(rail: SwipeRowRail, action?: SwipeRowActionInput): ViewStyle {
      const c = colors(rail, action);
      return {
        width: actionWidth(),
        minHeight: SWIPE_ROW_MIN_ACTION_HEIGHT,
        flexShrink: 0,
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: SWIPE_ROW_ACTION_GAP,
        paddingHorizontal: SWIPE_ROW_ACTION_PAD_X,
        backgroundColor: c.bg,
        ...motionProps(),
      };
    },
    /** Action hover: `hover:opacity-90`. */
    get actionHoverStyle(): ViewStyle {
      return { opacity: SWIPE_ROW_ACTION_HOVER_OPACITY };
    },
    /** Action keyboard focus halo. */
    get actionFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Action content column: full-width centred with the 4pt icon/label gap. */
    get actionContentStyle(): ViewStyle {
      return {
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        gap: SWIPE_ROW_ACTION_GAP,
      };
    },
    /** 16×16 leading icon box (`shrink-0`). */
    get actionIconStyle(): ViewStyle {
      return {
        width: SWIPE_ROW_ICON_SIZE,
        height: SWIPE_ROW_ICON_SIZE,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
      };
    },
    /** Action label: 13pt / 500 in the tone ink, single line ellipsis, centred. */
    actionLabelStyle(rail: SwipeRowRail, action?: SwipeRowActionInput): TextStyle {
      return {
        fontSize: fontSize(),
        fontWeight: SWIPE_ROW_ACTION_FONT_WEIGHT,
        color: colors(rail, action).fg,
        numberOfLines: 1,
        textOverflow: "ellipsis",
        textAlign: "center",
        maxWidth: "100%",
      } as TextStyle;
    },
    /** Action glyph tint (tone ink). */
    actionTint(rail: SwipeRowRail, action?: SwipeRowActionInput): string {
      return colors(rail, action).fg;
    },
    /** Action background (tone fill). */
    actionBackground(rail: SwipeRowRail, action?: SwipeRowActionInput): string {
      return colors(rail, action).bg;
    },
  };
}

export type SwipeRowLook = ReturnType<typeof swipeRowLook>;
