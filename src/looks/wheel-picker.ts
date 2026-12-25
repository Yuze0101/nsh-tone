/**
 * Wheel-picker look: Tone's iOS-style scroll-snap wheel picker (`ToneWheelPicker`
 * and its bottom-sheet wrapper) adapted to NSH.
 *
 * Values, geometry, visuals and helpers mirror Tone: each column is a
 * `windowSize`-wide vertical wheel viewport `itemHeight × visibleCount` tall
 * with `padSlots × itemHeight` spacers above and below so the active option
 * sits under the center band. The selected row is ink at the base size
 * (medium weight), rows one and two+ detents away shrink to 0.94 / 0.88 and
 * fade to 0.58 / 0.45 opacity (Tone uses 0.34; NSH's 45% contrast floor is
 * applied), disabled rows dim to 45%. The center band is an inset pill in
 * the `selected` fill with a hairline border and Tone's concentric radius.
 * Column labels (when any column has one) sit in a muted 13pt/500 header row
 * over a subtle hairline. A vertical gradient masks the column edges
 * (`transparent 0% → black 28% → black 72% → transparent 100%`).
 *
 * Pure helpers port Tone's enabled-index navigation, value resolution,
 * discrete-vs-continuous wheel arming, key targets (Arrow keys, Page keys,
 * Home/End) and row visuals, so every behavior is testable without a view.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS } from "../motion";
import {
  focusRing,
  read,
  toneColor,
  toneNum,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { isChineseLocale } from "./mobile-search-bar";

export interface ToneWheelPickerOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ToneWheelPickerColumn {
  id: string;
  label?: string;
  options: ReadonlyArray<ToneWheelPickerOption>;
  /** NSH extension: fixed column width in points (columns share the row equally when omitted). */
  width?: number;
  /** Accepted for Tone API parity; NSH ignores Tailwind width classes in favor of `width`. */
  widthClassName?: string;
}

export type ToneWheelPickerSurface = "card" | "transparent";
export type ToneWheelPickerVisibleCount = 3 | 5 | 7;

/** Default row height in points (`itemHeight`). */
export const WHEEL_PICKER_ITEM_HEIGHT = 44;
/** Default odd number of visible rows (`visibleCount`). */
export const WHEEL_PICKER_VISIBLE_COUNT: ToneWheelPickerVisibleCount = 5;
/** Pointer drag threshold before a drag takes over (Tone constant; NSH native scroll owns dragging). */
export const WHEEL_PICKER_DRAG_THRESHOLD_PX = 4;
/** Quiet time after continuous wheel input before snapping (ms). */
export const WHEEL_PICKER_WHEEL_SETTLE_MS = 100;
/** Minimum continuous wheel travel that nudges to the next detent (points). */
export const WHEEL_PICKER_WHEEL_NUDGE_THRESHOLD_PX = 4;
/** Quiet time after native touch scrolling before snapping to an enabled option (ms). */
export const WHEEL_PICKER_TOUCH_SETTLE_MS = 120;
/** Tone's vertical edge-fade mask for the wheel columns. */
export const WHEEL_PICKER_MASK =
  "linear-gradient(to bottom, transparent 0%, black 28%, black 72%, transparent 100%)";
/** Horizontal inset of the selection band and column row (Tone `px-2`). */
export const WHEEL_PICKER_INSET = 8;
/** Gap between columns (Tone `gap-1`). */
export const WHEEL_PICKER_COLUMN_GAP = 4;
/** Header row padding (Tone `px-2 py-1.5`). */
export const WHEEL_PICKER_HEADER_PADDING_X = 8;
export const WHEEL_PICKER_HEADER_PADDING_Y = 6;
/** Disabled opacity floor (Tone `--tone-opacity-disabled`, 0.45). */
export const WHEEL_PICKER_DISABLED_OPACITY = 0.45;

/** Row depth opacity by distance from the selected option (Tone: 1 / 0.58 / 0.34; 0.45 contrast floor in NSH). */
export const WHEEL_PICKER_ROW_OPACITY = {
  selected: 1,
  adjacent: 0.58,
  far: 0.45,
  disabled: WHEEL_PICKER_DISABLED_OPACITY,
} as const;

/** Row depth scale by distance from the selected option (disabled/instant use 1). */
export const WHEEL_PICKER_ROW_SCALE = {
  selected: 1,
  adjacent: 0.94,
  far: 0.88,
} as const;

/** Captured hardware keys (canonical lowercase names for NSH `captureKeys`). */
export const WHEEL_PICKER_CAPTURE_KEYS = [
  "up",
  "down",
  "pageup",
  "pagedown",
  "home",
  "end",
] as const;

/** Row height: a positive finite number, else 44. */
export function resolveWheelPickerItemHeight(value?: number): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : WHEEL_PICKER_ITEM_HEIGHT;
}

/** Visible rows: 3, 5 or 7 (default 5). */
export function resolveWheelPickerVisibleCount(value?: number): ToneWheelPickerVisibleCount {
  return value === 3 || value === 5 || value === 7 ? value : WHEEL_PICKER_VISIBLE_COUNT;
}

/** Surface: `"transparent"` stays transparent, anything else is Tone's card surface. */
export function resolveWheelPickerSurface(surface?: string): ToneWheelPickerSurface {
  return surface === "transparent" ? "transparent" : "card";
}

/** Localized picker group label: Chinese → 滚轮选择器, otherwise Wheel picker. */
export function resolveWheelPickerLabel(locale?: string): string {
  return isChineseLocale(locale) ? "滚轮选择器" : "Wheel picker";
}

/** Localized sheet cancel label (override wins). */
export function resolveWheelPickerCancelLabel(locale?: string, cancelLabel?: string): string {
  if (cancelLabel !== undefined && cancelLabel.length > 0) return cancelLabel;
  return isChineseLocale(locale) ? "取消" : "Cancel";
}

/** Localized sheet confirm label (override wins). */
export function resolveWheelPickerConfirmLabel(locale?: string, confirmLabel?: string): string {
  if (confirmLabel !== undefined && confirmLabel.length > 0) return confirmLabel;
  return isChineseLocale(locale) ? "确定" : "Done";
}

/** Selected option value per column: valid enabled value, else first enabled, else first option. */
export function resolveWheelPickerValues(
  columns: ReadonlyArray<ToneWheelPickerColumn>,
  rawValues?: ReadonlyArray<string>,
): string[] {
  return columns.map((col, idx) => {
    const candidate = rawValues?.[idx];
    if (candidate !== undefined && col.options.some((o) => o.value === candidate && !o.disabled)) {
      return candidate;
    }
    const firstEnabled = col.options.find((o) => !o.disabled);
    return firstEnabled?.value ?? col.options[0]?.value ?? "";
  });
}

/** Index of the selected value in a column (0 when absent, as Tone's `Math.max(0, findIndex)`). */
export function resolveWheelPickerActiveIndex(
  options: ReadonlyArray<ToneWheelPickerOption>,
  selectedValue: string,
): number {
  return Math.max(0, options.findIndex((o) => o.value === selectedValue));
}

/**
 * Nearest enabled index to `rawIdx`: the clamped index when enabled, else
 * the first enabled option by +offset, then −offset; −1 when none is enabled.
 */
export function resolveWheelPickerEnabledIndex(
  options: ReadonlyArray<ToneWheelPickerOption>,
  rawIdx: number,
): number {
  if (options.length === 0) return -1;
  const clamped = Math.max(0, Math.min(options.length - 1, rawIdx));
  if (!options[clamped]?.disabled) return clamped;
  for (let offset = 1; offset < options.length; offset += 1) {
    if (clamped + offset < options.length && !options[clamped + offset]?.disabled) {
      return clamped + offset;
    }
    if (clamped - offset >= 0 && !options[clamped - offset]?.disabled) {
      return clamped - offset;
    }
  }
  return -1;
}

/** Next enabled index in `direction` from `fromIdx` (stays put at the edges or when none is enabled). */
export function findWheelPickerNextEnabledIndex(
  options: ReadonlyArray<ToneWheelPickerOption>,
  fromIdx: number,
  direction: 1 | -1,
): number {
  for (let idx = fromIdx + direction; idx >= 0 && idx < options.length; idx += direction) {
    if (!options[idx]?.disabled) return idx;
  }
  return fromIdx;
}

/** Advances `steps` enabled detents in `direction` (stops at the edge). */
export function stepWheelPickerEnabledIndex(
  options: ReadonlyArray<ToneWheelPickerOption>,
  fromIdx: number,
  direction: 1 | -1,
  steps: number,
): number {
  let cursor = Math.max(0, Math.min(options.length - 1, fromIdx));
  for (let i = 0; i < steps; i += 1) {
    const next = findWheelPickerNextEnabledIndex(options, cursor, direction);
    if (next === cursor) break;
    cursor = next;
  }
  return cursor;
}

/** Raw wheel scroll distance in points: lines multiply by row height, points pass through. */
export function resolveWheelPickerWheelRawDelta(
  deltaMode: "points" | "lines",
  deltaY: number,
  itemHeight: number,
): number {
  return deltaMode === "lines" ? deltaY * itemHeight : deltaY;
}

/**
 * Whether a wheel event is a discrete mouse-wheel notch rather than a
 * continuous trackpad stream: line mode is always discrete; point mode with
 * an integer delta of at least 80 that is a multiple of 100 or 120.
 */
export function isWheelPickerDiscreteWheel(
  deltaMode: "points" | "lines",
  rawDelta: number,
): boolean {
  if (deltaMode === "lines") return true;
  const abs = Math.abs(rawDelta);
  return abs >= 80 && Number.isInteger(rawDelta) && (abs % 100 === 0 || abs % 120 === 0);
}

/** Detents a discrete wheel event steps: lines → round(|deltaY| / 3), points → round(|rawDelta| / 100), at least 1. */
export function resolveWheelPickerWheelSteps(
  deltaMode: "points" | "lines",
  deltaY: number,
  rawDelta: number,
): number {
  return deltaMode === "lines"
    ? Math.max(1, Math.round(Math.abs(deltaY) / 3))
    : Math.max(1, Math.round(Math.abs(rawDelta) / 100));
}

/**
 * Enabled index for a keyboard key on a wheel column: ArrowDown/ArrowUp move
 * one enabled detent; PageDown/PageUp move `max(1, visibleCount − 1)`;
 * Home/End resolve to the first/last enabled option. `null` for other keys
 * or an empty column.
 */
export function resolveWheelPickerKeyTarget(
  key: string,
  options: ReadonlyArray<ToneWheelPickerOption>,
  activeIndex: number,
  visibleCount: number = WHEEL_PICKER_VISIBLE_COUNT,
): number | null {
  if (options.length === 0) return null;
  const visible = resolveWheelPickerVisibleCount(visibleCount);
  if (key === "ArrowDown") return findWheelPickerNextEnabledIndex(options, activeIndex, 1);
  if (key === "ArrowUp") return findWheelPickerNextEnabledIndex(options, activeIndex, -1);
  if (key === "PageDown") {
    return stepWheelPickerEnabledIndex(options, activeIndex, 1, Math.max(1, visible - 1));
  }
  if (key === "PageUp") {
    return stepWheelPickerEnabledIndex(options, activeIndex, -1, Math.max(1, visible - 1));
  }
  if (key === "Home") return resolveWheelPickerEnabledIndex(options, 0);
  if (key === "End") return resolveWheelPickerEnabledIndex(options, options.length - 1);
  return null;
}

export interface WheelPickerRowVisual {
  /** 1 selected, 0.58 adjacent, 0.45 far or disabled. */
  opacity: number;
  /** 1 selected / disabled / non-scaled, 0.94 adjacent, 0.88 far. */
  scale: number;
  selected: boolean;
}

/**
 * Row depth visuals for an option `distance` detents from the selected one.
 * `disabled` dims to 45% at scale 1; `scaleMotion` false (reduced/instant)
 * keeps every row at scale 1 while keeping the opacity falloff.
 */
export function resolveWheelPickerRowVisual(
  distance: number,
  disabled = false,
  scaleMotion = true,
): WheelPickerRowVisual {
  const d = Math.abs(distance);
  const selected = d === 0;
  if (disabled) {
    return { opacity: WHEEL_PICKER_ROW_OPACITY.disabled, scale: 1, selected };
  }
  const opacity = selected
    ? WHEEL_PICKER_ROW_OPACITY.selected
    : d === 1
      ? WHEEL_PICKER_ROW_OPACITY.adjacent
      : WHEEL_PICKER_ROW_OPACITY.far;
  const scale = !scaleMotion
    ? 1
    : selected
      ? WHEEL_PICKER_ROW_SCALE.selected
      : d === 1
        ? WHEEL_PICKER_ROW_SCALE.adjacent
        : WHEEL_PICKER_ROW_SCALE.far;
  return { opacity, scale, selected };
}

export interface WheelPickerLookOptions {
  surface?: Live<ToneWheelPickerSurface | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Extra root style merged after the look's. */
  style?: Live<ViewStyle | undefined>;
}

export function wheelPickerLook(options: WheelPickerLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const surface = () => resolveWheelPickerSurface(read(options.surface));
  const isDisabled = () => !!read(options.disabled);
  const scaling = () => {
    const st = axis.motion.state();
    return !st.reduced && !st.instant;
  };

  return {
    axis,
    metrics: m,
    surface,
    isDisabled,
    /** Row visual under the current motion state (depth scale disabled under reduced/instant). */
    rowVisual: (distance: number, disabled = false): WheelPickerRowVisual =>
      resolveWheelPickerRowVisual(distance, disabled, scaling()),

    /** Root card: clipped rounded surface (xl radius), optional disabled dim; user style merged last. */
    get rootStyle(): ViewStyle {
      return {
        position: "relative",
        width: "100%",
        minWidth: 0,
        overflow: "hidden",
        borderRadius: m().radii.xl,
        ...(surface() === "card" ? { backgroundColor: toneColor("tone-bg-surface") } : {}),
        ...(isDisabled() ? { opacity: WHEEL_PICKER_DISABLED_OPACITY } : {}),
        ...(read(options.style) ?? {}),
      };
    },

    /** Header row over the picker when any column has a label. */
    get headerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        borderBottomWidth: 1,
        borderColor: toneColor("tone-border-subtle"),
        paddingHorizontal: WHEEL_PICKER_HEADER_PADDING_X,
        paddingVertical: WHEEL_PICKER_HEADER_PADDING_Y,
      };
    },

    /** Header cell text: muted 13pt/500 centered, truncating. */
    columnCellStyle(width?: number): ViewStyle {
      return {
        flexGrow: width === undefined ? 1 : 0,
        flexShrink: 1,
        flexBasis: width === undefined ? 0 : width,
        ...(width === undefined ? {} : { width }),
        minWidth: 0,
      };
    },

    get headerLabelStyle(): TextStyle {
      return {
        fontSize: toneNum("tone-text-sm"),
        fontWeight: 500,
        color: toneColor("tone-ink-muted"),
        textAlign: "center",
        numberOfLines: 1,
      };
    },

    /** Center region: relative, inset 8pt horizontally, full wheel height. */
    bodyStyle(containerHeight: number): ViewStyle {
      return {
        position: "relative",
        height: containerHeight,
        paddingHorizontal: WHEEL_PICKER_INSET,
      };
    },

    /** Center selection band: inset pill in `selected` fill with hairline border and concentric radius. */
    bandStyle(containerHeight: number, itemHeight: number): ViewStyle {
      return {
        position: "absolute",
        left: WHEEL_PICKER_INSET,
        right: WHEEL_PICKER_INSET,
        top: Math.max(0, (containerHeight - itemHeight) / 2),
        height: itemHeight,
        borderRadius: toneNum("tone-radius-concentric"),
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-selected"),
        pointerEvents: "none",
      };
    },

    /** Column row above the band, masked to fade its top and bottom edges. */
    get columnsStyle(): ViewStyle {
      return {
        position: "relative",
        flexDirection: "row",
        alignItems: "stretch",
        gap: WHEEL_PICKER_COLUMN_GAP,
        width: "100%",
        height: "100%",
        zIndex: 1,
        maskImage: WHEEL_PICKER_MASK,
      };
    },

    /** One column wheel viewport. */
    columnStyle(height: number, width?: number): ViewStyle {
      return {
        flexGrow: width === undefined ? 1 : 0,
        flexShrink: 1,
        flexBasis: width === undefined ? 0 : width,
        ...(width === undefined ? {} : { width }),
        minWidth: 0,
        height,
        borderRadius: m().radii.md,
        overflow: "hidden",
      };
    },

    /** Inner scroll content: full width so options span the column. */
    get contentStyle(): ViewStyle {
      return { width: "100%" };
    },

    spacerStyle(height: number): ViewStyle {
      return { height };
    },

    /** Option row: fixed height, centered label, depth opacity/scale with a micro colour/transform transition. */
    optionStyle(itemHeight: number, visual: WheelPickerRowVisual): ViewStyle {
      return {
        height: itemHeight,
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 8,
        opacity: visual.opacity,
        scale: visual.scale,
        ...transitionStyle(axis, "opacity, transform, color", { durationMs: TONE_DURATIONS.micro ?? 110 }),
      };
    },

    /** Option label: selected ink base/medium, otherwise secondary caption/regular; tabular figures. */
    optionTextStyle(selected: boolean): TextStyle {
      return {
        fontSize: selected ? toneNum("tone-text-base") : toneNum("tone-text-caption"),
        fontWeight: selected ? 500 : 400,
        color: toneColor(selected ? "tone-ink" : "tone-ink-secondary"),
        fontVariant: ["tabular-nums"],
        textAlign: "center",
        numberOfLines: 1,
      };
    },

    /** Sheet header row: cancel / title / confirm over a subtle hairline. */
    get sheetHeaderStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderColor: toneColor("tone-border-subtle"),
      };
    },

    get sheetTitleStyle(): TextStyle {
      return {
        flexShrink: 1,
        fontSize: toneNum("tone-text-caption"),
        fontWeight: 600,
        color: toneColor("tone-ink"),
        textAlign: "center",
        numberOfLines: 1,
      };
    },

    /** Sheet cancel/confirm buttons: 36pt tall, 8pt horizontal padding, medium radius. */
    sheetActionStyle(): ViewStyle {
      return {
        height: 36,
        paddingHorizontal: 8,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.md,
      };
    },

    sheetActionTextStyle(done: boolean): TextStyle {
      return {
        fontSize: toneNum("tone-text-caption"),
        fontWeight: done ? 600 : 500,
        color: toneColor(done ? "tone-accent-ink" : "tone-ink-muted"),
      };
    },

    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
  };
}
