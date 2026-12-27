/**
 * Date time picker look: `ToneDateTimePicker` (catalog "Date Time Picker"
 * 日期时间选择器, registry item `patterns`, source module
 * `patterns.tsx`, bucket B composite).
 *
 * Composes a `ToneCalendar` (embedded, no frame) with a tabular time panel
 * (preset capsules, wheel columns for hour / minute / optional second /
 * optional AMPM, and a footer with the formatted time, a "Now" ghost action
 * and an optional confirm) in a desktop popover beside a 1pt `tone-border-subtle`
 * vertical divider, or in a bottom `ToneSheet` with a pill tablist for date
 * and time on narrow windows. The trigger is Tone's opaque recessed field
 * (calendar icon, tabular value or placeholder, rotating chevron and an
 * optional clear button), with inline error / description framing.
 *
 * Pure helpers cover value parsing (`YYYY-MM-DD[T ]HH:MM[:SS]`), formatting
 * both the stored 24-hour value and the 12 / 24-hour display copy, second
 * conversion, stepped "now" parts, range clamping (`minTime` / `maxTime`),
 * preset normalization, date-disabling and month/weekday copy per locale.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS } from "../motion";
import {
  dangerFocusRing,
  focusRing,
  inputFocusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { isChineseLocale } from "./mobile-search-bar";

export type ToneDateTimePickerSize = "sm" | "md" | "lg";

/** A preset capsule: a label and a 24h time value (`HH:MM` or `HH:mm:ss`). */
export interface ToneDateTimePreset {
  label: string;
  value: string;
}

/** Hour / minute / second parts (24-hour). */
export interface TimePickerParts {
  hour: number;
  minute: number;
  second: number;
}

/** A parsed date-time value: the ISO date (or `""`) and its optional time parts. */
export interface ParsedDateTimePickerValue {
  date: string;
  time: TimePickerParts | null;
}

/** One option of a wheel column. */
export interface TimePickerWheelOption {
  value: number;
  label: string;
  disabled?: boolean;
}

/** Default preset values, in order. */
export const DEFAULT_TIME_PICKER_PRESETS: ReadonlyArray<string> = ["09:00", "12:00", "14:00", "18:00"];

/** Width under which the picker falls back to the bottom sheet (`md` breakpoint − 1). */
export const DATE_TIME_PICKER_MOBILE_BREAKPOINT = 768;
/** Desktop embedded calendar column width. */
export const DATE_TIME_PICKER_CALENDAR_WIDTH = 262;
/** Desktop time pane width without seconds or 12-hour clock. */
export const DATE_TIME_PICKER_TIME_WIDTH = 186;
/** Desktop time pane width with seconds or 12-hour clock. */
export const DATE_TIME_PICKER_TIME_WIDE_WIDTH = 214;
/** Default hour/minute/second when a value has no time part. */
export const DATE_TIME_PICKER_DEFAULT_TIME: TimePickerParts = { hour: 9, minute: 0, second: 0 };
/** Wheel option height on a pointer desktop. */
export const DATE_TIME_PICKER_OPTION_HEIGHT = 28;
/** Wheel option height on touch. */
export const DATE_TIME_PICKER_TOUCH_OPTION_HEIGHT = 44;
/** Wheel list height cap on a pointer desktop. */
export const DATE_TIME_PICKER_LIST_MAX_HEIGHT = 192;
/** Wheel list height cap on touch. */
export const DATE_TIME_PICKER_TOUCH_LIST_MAX_HEIGHT = 220;
/** Smallest step used for minute / second columns (30). */
export const DATE_TIME_PICKER_MAX_STEP = 30;
/** Clear button size on a pointer desktop. */
export const DATE_TIME_PICKER_CLEAR_SIZE = 20;
/** Clear button size on touch. */
export const DATE_TIME_PICKER_TOUCH_CLEAR_SIZE = 28;

function padUnit(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

/** Parses a strict 24-hour time (`H:MM` or `HH:MM[:SS]`, 24-hour) into parts; null when invalid. */
export function parseTimePickerValue(raw?: string | null): TimePickerParts | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  const second = Number(m[3] ?? 0);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59) return null;
  return { hour, minute, second };
}

/** Formats parts as the stored 24-hour value (`HH:MM` or `HH:MM:SS` when `showSeconds`). */
export function formatTimePickerValue(parts: TimePickerParts, showSeconds: boolean): string {
  const h = Math.max(0, Math.min(23, Math.floor(parts.hour)));
  const m = Math.max(0, Math.min(59, Math.floor(parts.minute)));
  const s = Math.max(0, Math.min(59, Math.floor(parts.second)));
  const base = `${padUnit(h)}:${padUnit(m)}`;
  return showSeconds ? `${base}:${padUnit(s)}` : base;
}

/** Display copy: 24-hour time, or 12-hour with locale AM/PM (`上午 02:30` / `02:30 PM`). */
export function formatTimePickerDisplay(
  parts: TimePickerParts,
  showSeconds: boolean,
  use12Hour: boolean,
  isZh: boolean
): string {
  if (!use12Hour) return formatTimePickerValue(parts, showSeconds);
  const hour = Math.max(0, Math.min(23, Math.floor(parts.hour)));
  const isPm = hour >= 12;
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  const period = isZh ? (isPm ? "下午" : "上午") : isPm ? "PM" : "AM";
  const body = `${padUnit(hour12)}:${padUnit(parts.minute)}${showSeconds ? `:${padUnit(parts.second)}` : ""}`;
  return isZh ? `${period} ${body}` : `${body} ${period}`;
}

/** Parts to seconds since midnight. */
export function timePickerToSeconds(parts: TimePickerParts): number {
  return parts.hour * 3600 + parts.minute * 60 + parts.second;
}

/** Current local time rounded down to `minuteStep` / `secondStep` (both clamped 1..30). */
export function getNowTimePickerParts(minuteStep: number, secondStep: number, now: Date = new Date()): TimePickerParts {
  const safeMinStep = Math.max(1, Math.min(DATE_TIME_PICKER_MAX_STEP, Math.floor(minuteStep) || 1));
  const safeSecStep = Math.max(1, Math.min(DATE_TIME_PICKER_MAX_STEP, Math.floor(secondStep) || 1));
  return {
    hour: now.getHours(),
    minute: Math.floor(now.getMinutes() / safeMinStep) * safeMinStep,
    second: Math.floor(now.getSeconds() / safeSecStep) * safeSecStep,
  };
}

/** Today's local date as `YYYY-MM-DD`. */
export function getTodayDateIso(now: Date = new Date()): string {
  return `${String(now.getFullYear()).padStart(4, "0")}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

/** Parses `YYYY-MM-DD[T ]HH:MM[:SS]` into the ISO date and optional time parts; invalid input is empty. */
export function parseDateTimePickerValue(raw?: string | null): ParsedDateTimePickerValue {
  if (!raw) return { date: "", time: null };
  const trimmed = raw.trim();
  const match = /^(\d{4}-\d{2}-\d{2})(?:[T\s](\d{1,2}:\d{2}(?::\d{2})?))?$/.exec(trimmed);
  if (!match) return { date: "", time: null };
  return { date: match[1] ?? "", time: parseTimePickerValue(match[2]) };
}

/** Builds a stepped range `[0, maxExclusive)` by `step` (minimum step 1). */
export function buildTimePickerRange(maxExclusive: number, step: number): number[] {
  const safeStep = Math.max(1, Math.floor(step) || 1);
  const list: number[] = [];
  for (let i = 0; i < maxExclusive; i += safeStep) list.push(i);
  return list;
}

/** Normalizes presets: invalid times are dropped; defaults to 09:00 / 12:00 / 14:00 / 18:00. */
export function normalizeTimePickerPresets(
  presets: ReadonlyArray<ToneDateTimePreset | string> | undefined,
  showSeconds: boolean
): ToneDateTimePreset[] {
  const source = presets ?? DEFAULT_TIME_PICKER_PRESETS;
  const out: ToneDateTimePreset[] = [];
  for (const item of source) {
    const raw = typeof item === "string" ? item : item.value;
    const parsed = parseTimePickerValue(raw);
    if (!parsed) continue;
    out.push({
      label: typeof item === "string" ? raw : item.label,
      value: formatTimePickerValue(parsed, showSeconds),
    });
  }
  return out;
}

/** Whether `candidate` is before `minTime` or after `maxTime` (as seconds since midnight). */
export function isTimePartsOutOfRange(
  candidate: TimePickerParts,
  minParts: TimePickerParts | null,
  maxParts: TimePickerParts | null
): boolean {
  const sec = timePickerToSeconds(candidate);
  if (minParts && sec < timePickerToSeconds(minParts)) return true;
  if (maxParts && sec > timePickerToSeconds(maxParts)) return true;
  return false;
}

/** Clamps parts into `[minTime, maxTime]`, respecting minute / second steps. */
export function clampPartsToRange(
  candidate: TimePickerParts,
  minParts: TimePickerParts | null,
  maxParts: TimePickerParts | null,
  minuteStep: number,
  secondStep: number,
  showSeconds: boolean
): TimePickerParts {
  const safeMinStep = Math.max(1, Math.min(DATE_TIME_PICKER_MAX_STEP, Math.floor(minuteStep) || 1));
  const safeSecStep = Math.max(1, Math.min(DATE_TIME_PICKER_MAX_STEP, Math.floor(secondStep) || 1));
  let next: TimePickerParts = { ...candidate };
  if (minParts && timePickerToSeconds(next) < timePickerToSeconds(minParts)) {
    let m = Math.ceil(minParts.minute / safeMinStep) * safeMinStep;
    let h = minParts.hour;
    if (m >= 60) {
      h = Math.min(23, h + 1);
      m = 0;
    }
    let s = showSeconds
      ? h === minParts.hour && m === minParts.minute
        ? Math.ceil(minParts.second / safeSecStep) * safeSecStep
        : 0
      : 0;
    if (s >= 60) {
      s = 0;
      m += safeMinStep;
      if (m >= 60) {
        h = Math.min(23, h + 1);
        m = 0;
      }
    }
    next = { hour: h, minute: m, second: s };
  }
  if (maxParts && timePickerToSeconds(next) > timePickerToSeconds(maxParts)) {
    const h = maxParts.hour;
    const m = Math.floor(maxParts.minute / safeMinStep) * safeMinStep;
    const s = showSeconds
      ? m === maxParts.minute
        ? Math.floor(maxParts.second / safeSecStep) * safeSecStep
        : Math.floor(59 / safeSecStep) * safeSecStep
      : 0;
    next = { hour: h, minute: m, second: s };
  }
  return next;
}

/** Whether an ISO date is disabled by `minDate` / `maxDate` / `isDateDisabled` (inclusive bounds). */
export function isDateTimeDisabled(
  iso: string,
  options: {
    minDate?: string | null;
    maxDate?: string | null;
    isDateDisabled?: ((isoDate: string) => boolean) | null;
  } = {}
): boolean {
  if (options.minDate && iso < options.minDate) return true;
  if (options.maxDate && iso > options.maxDate) return true;
  return options.isDateDisabled ? !!options.isDateDisabled(iso) : false;
}

/** Whether the bottom sheet is used: `forceMobileSheet`, or window width below 768pt while `mobileSheet` is on. */
export function shouldUseDateTimeSheet(options: {
  forceMobileSheet?: boolean | null;
  mobileSheet?: boolean | null;
  windowWidth?: number | null;
}): boolean {
  if (options.forceMobileSheet) return true;
  if (options.mobileSheet === false) return false;
  const w = options.windowWidth;
  return typeof w === "number" && Number.isFinite(w) && w < DATE_TIME_PICKER_MOBILE_BREAKPOINT;
}

/** Week `firstDayOfWeek` for a `weekStartsOn` prop: zh defaults to Monday (1), others Sunday (0). */
export function resolveDateTimeFirstDay(weekStartsOn: 0 | 1 | undefined, locale?: string): number {
  if (weekStartsOn === 0 || weekStartsOn === 1) return weekStartsOn;
  return isChineseLocale(locale) ? 1 : 0;
}

/** Weekday header labels starting Sunday for ToneCalendar. */
export function resolveDateTimeWeekdays(locale?: string): string[] {
  return isChineseLocale(locale)
    ? ["日", "一", "二", "三", "四", "五", "六"]
    : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
}

/** Month names 1–12 for ToneCalendar / the month view (`1 月`… / `January`…). */
export function resolveDateTimeMonths(locale?: string): string[] {
  if (isChineseLocale(locale)) {
    return Array.from({ length: 12 }, (_, i) => `${i + 1} 月`);
  }
  return [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
}

/** Copy for the picker, locale-resolved. */
export interface ToneDateTimePickerLabels {
  placeholder: string;
  sheetTitle: string;
  /** "Switch date or time" / `切换日期或时间`. */
  tablist: string;
  dateTab: string;
  /** "Clear date and time" / `清除日期时间`. */
  clear: string;
  /** "Now" (desktop footer) / `此刻`. */
  now: string;
  /** "Set to now" (sheet footer) / `设为此刻`. */
  setNow: string;
  done: string;
  confirm: string;
  hour: string;
  minute: string;
  second: string;
  period: string;
  am: string;
  pm: string;
  previousMonth: string;
  nextMonth: string;
  calendarLabel: string;
  dateGrid: string;
  close: string;
}

export function resolveDateTimeLabels(locale?: string, placeholder?: string, mobileTitle?: string): ToneDateTimePickerLabels {
  const zh = isChineseLocale(locale);
  const ph = zh ? "选择日期与时间" : "Select date & time";
  return {
    placeholder: placeholder ?? ph,
    sheetTitle: mobileTitle ?? ph,
    tablist: zh ? "切换日期或时间" : "Switch date or time",
    dateTab: zh ? "日期" : "Date",
    clear: zh ? "清除日期时间" : "Clear date and time",
    now: zh ? "此刻" : "Now",
    setNow: zh ? "设为此刻" : "Set to now",
    done: zh ? "完成" : "Done",
    confirm: zh ? "确定" : "Done",
    hour: zh ? "时" : "Hr",
    minute: zh ? "分" : "Min",
    second: zh ? "秒" : "Sec",
    period: zh ? "时段" : "AM/PM",
    am: zh ? "上午" : "AM",
    pm: zh ? "下午" : "PM",
    previousMonth: zh ? "上个月" : "Previous month",
    nextMonth: zh ? "下个月" : "Next month",
    calendarLabel: zh ? "日期选择" : "Choose date",
    dateGrid: zh ? "日期网格" : "Calendar dates",
    close: zh ? "关闭" : "Close",
  };
}

/** Options for one wheel column. */
export function buildDateTimeColumnOptions(options: {
  kind: "hour" | "minute" | "second" | "period";
  parts: TimePickerParts;
  showSeconds: boolean;
  minuteStep: number;
  secondStep: number;
  use12Hour: boolean;
  minParts: TimePickerParts | null;
  maxParts: TimePickerParts | null;
  labels: Pick<ToneDateTimePickerLabels, "am" | "pm">;
}): TimePickerWheelOption[] {
  const { parts, minParts, maxParts, showSeconds, minuteStep, secondStep, use12Hour, labels } = options;
  if (options.kind === "hour") {
    if (use12Hour) {
      const isPm = parts.hour >= 12;
      return [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((h12) => {
        const h24 = isPm ? (h12 === 12 ? 12 : h12 + 12) : h12 === 12 ? 0 : h12;
        const allBlocked =
          (minParts !== null && h24 * 3600 + 3599 < timePickerToSeconds(minParts)) ||
          (maxParts !== null && h24 * 3600 > timePickerToSeconds(maxParts));
        return { value: h24, label: padUnit(h12), disabled: allBlocked };
      });
    }
    return buildTimePickerRange(24, 1).map((h) => {
      const allBlocked =
        (minParts !== null && h * 3600 + 3599 < timePickerToSeconds(minParts)) ||
        (maxParts !== null && h * 3600 > timePickerToSeconds(maxParts));
      return { value: h, label: padUnit(h), disabled: allBlocked };
    });
  }
  if (options.kind === "minute") {
    return buildTimePickerRange(60, minuteStep).map((m) => ({
      value: m,
      label: padUnit(m),
      disabled: isTimePartsOutOfRange({ hour: parts.hour, minute: m, second: parts.second }, minParts, maxParts),
    }));
  }
  if (options.kind === "second") {
    return buildTimePickerRange(60, secondStep).map((s) => ({
      value: s,
      label: padUnit(s),
      disabled: isTimePartsOutOfRange({ hour: parts.hour, minute: parts.minute, second: s }, minParts, maxParts),
    }));
  }
  const amBlocked = minParts !== null && 11 * 3600 + 3599 < timePickerToSeconds(minParts);
  const pmBlocked = maxParts !== null && 12 * 3600 > timePickerToSeconds(maxParts);
  return [
    { value: 0, label: labels.am, disabled: amBlocked },
    { value: 1, label: labels.pm, disabled: pmBlocked },
  ];
}

/** Keyboard target among enabled options: wrapping arrows, first/last Home/End, ±5 PageUp/PageDown. */
export function resolveWheelOptionKeyTarget(
  options: ReadonlyArray<TimePickerWheelOption>,
  currentValue: number,
  key: string
): number | null {
  const enabled = options.filter((o) => !o.disabled);
  if (enabled.length === 0) return null;
  const pos = enabled.findIndex((o) => o.value === currentValue);
  let nextIdx: number | null = null;
  if (key === "ArrowDown") {
    nextIdx = pos < 0 ? 0 : (pos + 1) % enabled.length;
  } else if (key === "ArrowUp") {
    nextIdx = pos < 0 ? enabled.length - 1 : (pos - 1 + enabled.length) % enabled.length;
  } else if (key === "Home") {
    nextIdx = 0;
  } else if (key === "End") {
    nextIdx = enabled.length - 1;
  } else if (key === "PageDown") {
    nextIdx = Math.min(enabled.length - 1, (pos < 0 ? 0 : pos) + 5);
  } else if (key === "PageUp") {
    nextIdx = Math.max(0, (pos < 0 ? 0 : pos) - 5);
  }
  if (nextIdx === null) return null;
  return enabled[nextIdx]?.value ?? null;
}

export interface DateTimePickerLookOptions {
  size?: Live<ToneDateTimePickerSize | undefined>;
  open?: Live<boolean | undefined>;
  invalid?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  locale?: Live<string | undefined>;
  placeholder?: Live<string | undefined>;
  mobileTitle?: Live<string | undefined>;
  /** Touch sheet presentation (wider clear target, 44pt tabs / options). */
  sheet?: Live<boolean | undefined>;
}

/** Reactive date time picker look. */
export function dateTimePickerLook(options: DateTimePickerLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const size = () => (read(options.size, "md") ?? "md") as ToneDateTimePickerSize;
  const open = () => !!read(options.open);
  const invalid = () => !!read(options.invalid);
  const disabled = () => !!read(options.disabled);
  const sheet = () => !!read(options.sheet);
  const labels = () => resolveDateTimeLabels(read(options.locale), read(options.placeholder), read(options.mobileTitle));

  const controlHeight = () => {
    const metrics = m();
    switch (size()) {
      case "sm":
        return metrics.controlHSm;
      case "lg":
        return metrics.controlHLg;
      default:
        return metrics.controlHMd;
    }
  };
  const valueFont = () => {
    const metrics = m();
    switch (size()) {
      case "sm":
        return metrics.text.sm;
      case "lg":
        return metrics.text.base;
      default:
        return metrics.text.caption;
    }
  };

  const transition = () =>
    transitionStyle(axis, "background-color, border-color, color, box-shadow", {
      durationMs: TONE_DURATIONS.micro ?? 110,
      easing: "out",
    });
  const transitionInstant = () =>
    transitionStyle(axis, "background-color, border-color, color", {
      durationMs: TONE_DURATIONS.instant ?? 75,
      easing: "out",
    });

  return {
    axis,
    /** Localized copy (placeholder, sheet title, tabs, footer actions, column headers). */
    get labels(): ToneDateTimePickerLabels {
      return labels();
    },
    /** Whether the mobile bottom-sheet presentation is active. */
    get sheet(): boolean {
      return sheet();
    },
    /** Trigger height (sm 32 / md 36 / lg 42). */
    get triggerHeight(): number {
      return controlHeight();
    },
    /** Root wrapper: column, 4pt gap (error sits close under the trigger). */
    get rootStyle(): ViewStyle {
      return { flexDirection: "column", gap: 4, minWidth: 0 };
    },
    /** Trigger: Tone's opaque recessed field (accent edge focused, danger invalid, hover edge). */
    get triggerStyle(): ViewStyle {
      const height = controlHeight();
      const s = size();
      return {
        height,
        minWidth: 0,
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingStart: s === "sm" ? 12 : 14,
        paddingEnd: s === "sm" ? 10 : 12,
        borderRadius: m().radii.md,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor(
          invalid() || open() ? (invalid() ? "tone-danger" : "tone-control-accent") : "tone-border-control"
        ),
        backgroundColor: toneColor("tone-bg-input"),
        boxShadow: invalid()
          ? dangerFocusRing()
          : open()
            ? inputFocusRing()
            : toneFinishes().elevation.inputTrough,
        ...(disabled() ? { opacity: 0.5 } : {}),
        ...transition(),
      };
    },
    get triggerHoverStyle(): ViewStyle | undefined {
      if (disabled() || open() || invalid()) return undefined;
      return { borderColor: toneColor("tone-border-hover") };
    },
    get triggerFocusVisibleStyle(): ViewStyle {
      return {
        borderColor: toneColor(invalid() ? "tone-danger" : "tone-control-accent"),
        boxShadow: invalid() ? dangerFocusRing() : inputFocusRing(),
      };
    },
    /** Trigger leading row (icon + value), shrinks. */
    get triggerLeadingStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 8, flexGrow: 1, flexShrink: 1, minWidth: 0 };
    },
    /** Trigger icons (calendar, chevron): muted, or disabled when the field is off. */
    get triggerIconTint(): string {
      return disabled() ? toneColor("tone-ink-disabled") : toneColor("tone-ink-muted");
    },
    /** Trigger value copy: tabular, single line ellipsis; ink when a date is set, faint for the placeholder. */
    valueTextStyle(placeholder: boolean): TextStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        fontSize: valueFont(),
        fontWeight: 500,
        lineHeight: valueFont() + 7,
        color: toneColor(placeholder ? "tone-ink-faint" : "tone-ink"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
        fontVariant: ["tabular-nums"],
      } as TextStyle;
    },
    /** Trigger trailing row: clear button and the rotating chevron. */
    get triggerTrailingStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 2, flexShrink: 0 };
    },
    /** Clear button: `radii.sm`, faint `x`, hover wash; 20pt pointer / 28pt touch. */
    get clearButtonStyle(): ViewStyle {
      const side = sheet() ? DATE_TIME_PICKER_TOUCH_CLEAR_SIZE : DATE_TIME_PICKER_CLEAR_SIZE;
      return {
        width: side,
        height: side,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.sm,
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color"),
      };
    },
    get clearButtonClass(): string {
      return "transition-colors motion-reduce:transition-none enabled:hover:bg-tone-bg-hover active:bg-tone-bg-active disabled:opacity-45";
    },
    get clearHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get clearHitSlop(): number | undefined {
      return axis.pointer ? undefined : 6;
    },
    get clearFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get clearIconTint(): string {
      return toneColor("tone-ink-faint");
    },
    get clearIconTintHover(): string {
      return toneColor("tone-ink");
    },
    triggerChevronStyle(isOpen: boolean): ViewStyle {
      return {
        width: 13,
        height: 13,
        alignItems: "center",
        justifyContent: "center",
        transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform", { durationMs: TONE_DURATIONS.control ?? 160 }),
      };
    },
    /** Inline error row: 12pt alert icon + 13pt/500 danger copy, 6pt gap. */
    get errorRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6 };
    },
    /** Popover paper: popover fill, 1pt border, `radii.md`, shadowPopover, 12pt padding. */
    get popoverStyle(): ViewStyle {
      return {
        backgroundColor: toneColor("tone-bg-popover"),
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        borderRadius: m().radii.md ?? 10,
        borderCurve: "continuous",
        boxShadow: toneFinishes().elevation.shadowPopover,
        padding: 12,
        gap: 12,
      };
    },
    /** Desktop content row: calendar, divider and time pane. */
    get desktopRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "flex-start", gap: 12 };
    },
    /** Embedded calendar host width (262pt). */
    get calendarHostStyle(): ViewStyle {
      return { width: DATE_TIME_PICKER_CALENDAR_WIDTH, flexShrink: 0 };
    },
    /** 1pt `tone-border-subtle` vertical divider stretching to the row's height. */
    get dividerStyle(): ViewStyle {
      return { width: 1, alignSelf: "stretch", backgroundColor: toneColor("tone-border-subtle") };
    },
    /** Time pane width: 186pt, or 214pt with seconds / 12-hour period. */
    timePaneStyle(wide: boolean): ViewStyle {
      return { width: wide ? DATE_TIME_PICKER_TIME_WIDE_WIDTH : DATE_TIME_PICKER_TIME_WIDTH, minWidth: 0 };
    },
    /** Time panel body column: 10pt gap. */
    get panelBodyStyle(): ViewStyle {
      return { gap: 10 };
    },
    /** Preset row: wrapping, 4pt gaps. */
    get presetsRowStyle(): ViewStyle {
      return { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 4 };
    },
    /** Preset capsule: 1pt border, 10×2pt padding (touch 12×8 min 40pt), `radii.sm`, 13pt/500 tabular. */
    presetChipStyle(active: boolean, touch: boolean): ViewStyle {
      const r = m().radii.sm ?? 6;
      return {
        minHeight: touch ? 40 : undefined,
        paddingHorizontal: touch ? 12 : 10,
        paddingVertical: touch ? 8 : 2,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: r,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor(active ? "tone-border-strong" : "tone-border"),
        backgroundColor: toneColor(active ? "tone-bg-selected" : "tone-bg-surface"),
        ...(touch ? transition : transitionInstant),
      };
    },
    presetChipTextStyle(active: boolean): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: active ? 600 : 500,
        color: toneColor(active ? "tone-ink" : "tone-ink-secondary"),
        fontVariant: ["tabular-nums"],
      } as TextStyle;
    },
    get presetHoverStyle(): ViewStyle {
      return { borderColor: toneColor("tone-border-hover") };
    },
    get presetFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get presetDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    /** Wheel box: row, 1pt `tone-border`, `radii.md`, `surface` fill, clipped. */
    get wheelBoxStyle(): ViewStyle {
      return {
        flexDirection: "row",
        borderRadius: m().radii.md ?? 10,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        overflow: "hidden",
      };
    },
    /** One wheel column: equal width, 1pt leading rule on columns after the first. */
    wheelColumnStyle(first: boolean): ViewStyle {
      return {
        flexGrow: 1,
        flexBasis: 0,
        minWidth: 0,
        ...(first ? {} : { borderStartWidth: 1, borderStartColor: toneColor("tone-border") }),
      };
    },
    /** Column header: 13pt/500 muted centred, 1pt bottom rule, 1×4pt padding. */
    get columnHeaderStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink-muted"),
        textAlign: "center",
        paddingHorizontal: 4,
        paddingVertical: 4,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
      } as TextStyle;
    },
    /** Wheel list: vertical scroll cap (192pt pointer / 220pt touch), 1pt padding. */
    get wheelListStyle(): ViewStyle {
      return {
        padding: 4,
        maxHeight: sheet() ? DATE_TIME_PICKER_TOUCH_LIST_MAX_HEIGHT : DATE_TIME_PICKER_LIST_MAX_HEIGHT,
      };
    },
    get wheelListContentStyle(): ViewStyle {
      return { gap: 2 };
    },
    /** Wheel option: 28pt pointer / 44pt touch, `radii.sm`, 1pt border, tabular 13/15pt. */
    wheelOptionStyle(active: boolean, touch: boolean): ViewStyle {
      const r = m().radii.sm ?? 6;
      return {
        width: "100%",
        height: touch ? DATE_TIME_PICKER_TOUCH_OPTION_HEIGHT : DATE_TIME_PICKER_OPTION_HEIGHT,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: r,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: active ? toneColor("tone-border-subtle") : "transparent",
        backgroundColor: active ? toneColor("tone-bg-selected") : "transparent",
        ...transitionInstant(),
      };
    },
    wheelOptionTextStyle(active: boolean, touch: boolean): TextStyle {
      return {
        fontSize: touch ? m().text.base : m().text.sm,
        fontWeight: active ? 600 : 500,
        color: toneColor(active ? "tone-ink" : "tone-ink-secondary"),
        fontVariant: ["tabular-nums"],
      } as TextStyle;
    },
    get wheelOptionHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get wheelOptionFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get wheelOptionDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    /** Footer row: border-top subtle, 8pt top padding, space-between, 8pt gap. */
    get footerRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
        paddingTop: 8,
      };
    },
    /** Footer time readout: tabular 13pt/500 muted, single line. */
    get footerDisplayStyle(): TextStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        fontSize: m().text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        numberOfLines: 1,
        textOverflow: "ellipsis",
      } as TextStyle;
    },
    get footerActionsStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 0 };
    },
    /** "Now" text action: 13pt/500 accent ink on a quiet 6×4pt hit area. */
    get nowButtonStyle(): ViewStyle {
      return {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: m().radii.sm ?? 6,
        ...transitionInstant(),
      };
    },
    get nowHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-accent-soft") };
    },
    get nowFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get nowDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get nowTextStyle(): TextStyle {
      return { fontSize: m().text.sm, fontWeight: 500, color: toneColor("tone-accent-ink") } as TextStyle;
    },
    /** Spacer keeping the sheet's Done trailing when the now action is hidden. */
    get sheetFooterSpacerStyle(): ViewStyle {
      return { flexGrow: 1 };
    },
    /** Sheet footer row: full width, space-between, 8pt gap. */
    get sheetFooterStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        width: "100%",
      };
    },
    /** Sheet body column: 12pt gap. */
    get sheetBodyStyle(): ViewStyle {
      return { gap: 12, alignSelf: "stretch" };
    },
    /** Pill tablist: two equal columns, 4pt gap, 2pt vertical padding. */
    get tablistStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 4, paddingVertical: 2 };
    },
    /** One pill tab: 44pt tall, full pill corners, centred content; selected draws the paper capsule layer. */
    tabStyle(active: boolean): ViewStyle {
      return {
        position: "relative",
        flexGrow: 1,
        flexBasis: 0,
        height: 44,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 9999,
        borderCurve: "continuous",
        backgroundColor: "transparent",
        overflow: "hidden",
        ...transitionStyle(axis, "background-color, border-color, color", {
          durationMs: TONE_DURATIONS.micro ?? 110,
          easing: "out",
        }),
        ...(active ? {} : { opacity: 1 }),
      };
    },
    /** Active tab paper capsule layer (`tone-glass-pill-active` contract: paper surface, hairline, shadowXs). */
    get tabPillStyle(): ViewStyle {
      const finishes = toneFinishes();
      return {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        borderRadius: 9999,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor(finishes.polarity === "dark" ? "tone-border-strong" : "tone-border"),
        backgroundColor: toneColor(finishes.polarity === "dark" ? "tone-bg-elevated" : "tone-bg-surface"),
        boxShadow: finishes.elevation.shadowXs,
        pointerEvents: "none",
      };
    },
    get tabHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get tabFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Tab content row: above the capsule (zIndex 1), 6pt gap, 13pt tabular. */
    get tabContentStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        pointerEvents: "none",
      };
    },
    tabTextStyle(active: boolean): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: active ? 600 : 500,
        color: toneColor(active ? "tone-ink" : "tone-ink-secondary"),
        fontVariant: ["tabular-nums"],
      } as TextStyle;
    },
    tabIconTint(active: boolean): string {
      return toneColor(active ? "tone-ink" : "tone-ink-secondary");
    },
    /** Sheet panel body for a date/time tab. */
    get tabPanelStyle(): ViewStyle {
      return { gap: 12 };
    },
    /** Touch calendar host: centred, capped at 320pt. */
    get sheetCalendarHostStyle(): ViewStyle {
      return { alignSelf: "center", width: "100%", maxWidth: 320 };
    },
    /** Native-color chip hover helper (kept for parity with other looks). */
    get panelHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
  };
}

export type DateTimePickerLook = ReturnType<typeof dateTimePickerLook>;
