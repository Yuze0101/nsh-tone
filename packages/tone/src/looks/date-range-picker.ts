/**
 * Date range picker look: `ToneDateRangePicker` (catalog "Date Range Picker"
 * 日期范围选择, registry item `patterns`, source module `patterns.tsx`).
 *
 * A secondary trigger (`calendar` 14pt icon, tabular `from – to` copy in
 * `tone-ink`, and a neutral `ToneBadge` with the inclusive day count when a
 * complete range is set) opens either the desktop popover — a 10pt-radius
 * popover paper (`tone-bg-popover`, 1pt `tone-border`,
 * `shadowPopover`) holding a 128pt preset rail separated by a 1pt `tone-border`
 * end rule and a dual-month calendar (two 216pt months in an 16pt gap, 28×30pt
 * day buttons, 13pt/500 numbers) — or, on narrow windows (`< 768pt`, or with
 * `forceMobile`), a bottom `ToneSheet` with horizontally scrolling 44pt presets
 * and a single full-width month (44pt day rows, 14pt numbers).
 *
 * Presets default to `Last 7 days` / `Last 30 days` / `Last 90 days` /
 * `Month to date` anchored at `referenceDate` (or today) and localize to
 * 近 7 天 / 近 30 天 / 近 90 天 / 本月至今. Days before `minDate`, after
 * `maxDate`, listed in `disabledDates` or rejected by its predicate are
 * disabled. In the calendar a day is an endpoint (`tone-accent-solid` fill,
 * `on-accent` 600 copy, `radii.sm` corners on its outer ends), a range middle
 * (`tone-accent-soft` fill, `tone-accent-ink` 500 copy, square corners) while
 * a draft start previews the hovered or focused day, or an ordinary day
 * (transparent fill, `tone-ink` copy, `radii.sm`, hover `tone-bg-hover`);
 * today carries a 1pt `tone-border-strong` inset ring, disabled days are
 * `tone-ink-disabled` struck through.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS } from "../motion";
import { focusRing, read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";

/** A resolved range (`YYYY-MM-DD` strings; either may be empty while unset). */
export interface ToneDateRange {
  from: string;
  to: string;
}

export interface ToneDateRangePreset {
  id: string;
  label: string;
  range: ToneDateRange;
}

export type ToneDateRangeDisabled = ReadonlyArray<string> | ((iso: string) => boolean);

export interface ToneDateRangeCalendarCell {
  /** Day of the month (1–31). */
  day: number;
  /** ISO date `YYYY-MM-DD`. */
  iso: string;
  disabled: boolean;
  isStart: boolean;
  isEnd: boolean;
  inRange: boolean;
  today: boolean;
}

export interface ToneDateRangeMonth {
  year: number;
  /** 0-based month (Jan = 0). */
  month: number;
  label: string;
  /** Seven weekday labels starting Sunday. */
  weekdays: string[];
  /** Weeks of seven cells (`null` for padding before the first day and after the last). */
  weeks: Array<Array<ToneDateRangeCalendarCell | null>>;
}

export interface ToneDateRangeLabels {
  range: string;
  done: string;
  close: string;
  /** Hint while a draft start is picked. */
  startHint: string;
  /** Desktop idle hint (`点击起止日期` / `Click start & end dates`). */
  endHint: string;
  /** Sheet idle hint (`点选起止日期` / `Tap start & end dates`). */
  sheetHint: string;
  previousMonth: string;
  nextMonth: string;
  placeholder: string;
  /** Sheet footer status while drafting: `2026-12-01 起，请选择结束日期` / `From 2026-12-01, pick end`. */
  draft: (iso: string) => string;
  days: (count: number) => string;
}

/** Width under which the picker falls back to the bottom sheet (`md` breakpoint − 1). */
export const DATE_RANGE_MOBILE_BREAKPOINT = 768;
/** Preset rail width in the desktop popover (`sm:w-32`). */
export const DATE_RANGE_RAIL_WIDTH = 128;
/** Single month width in the desktop popover (`w-[216px]`). */
export const DATE_RANGE_MONTH_WIDTH = 216;
/** Gap between the two desktop months (`gap-4`). */
export const DATE_RANGE_MONTH_GAP = 16;
/** Desktop day button height (`h-7`). */
export const DATE_RANGE_DAY_HEIGHT = 30;
/** Sheet day button height (`h-11 min-h-[44px]`). */
export const DATE_RANGE_MOBILE_DAY_HEIGHT = 44;
/** Button size in the preset rail: `px-2.5 py-1.5` → 10pt × 6pt padding. */
export const DATE_RANGE_PRESET_PAD_X = 10;
export const DATE_RANGE_PRESET_PAD_Y = 6;
/** Desktop month label row height and bottom gap (`space-y-2`). */
export const DATE_RANGE_MONTH_LABEL_GAP = 8;
/** Sheet month label bottom gap (`space-y-2.5`). */
export const DATE_RANGE_MOBILE_MONTH_LABEL_GAP = 10;
/** Week row gap in desktop (`space-y-1`). */
export const DATE_RANGE_WEEK_GAP = 4;
/** Default built-in preset ids, in rail order. */
export const DATE_RANGE_PRESET_IDS = ["7d", "30d", "90d", "mtd"] as const;

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parses a strict `YYYY-MM-DD` date into a UTC-noon timestamp (null when invalid). */
export function parseDateRangeIso(iso: string | null | undefined): Date | null {
  if (typeof iso !== "string") return null;
  const m = ISO_RE.exec(iso);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const dt = new Date(Date.UTC(year, month - 1, day, 12));
  if (dt.getUTCFullYear() !== year || dt.getUTCMonth() !== month - 1 || dt.getUTCDate() !== day) return null;
  return dt;
}

/** Formats a date as `YYYY-MM-DD` (UTC fields, timezone independent). */
export function formatDateRangeIso(date: Date): string {
  const y = String(date.getUTCFullYear()).padStart(4, "0");
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Adds a whole number of days to an ISO date; invalid input returns the input. */
export function addDateRangeDays(iso: string, delta: number): string {
  const dt = parseDateRangeIso(iso);
  if (!dt) return iso;
  dt.setUTCDate(dt.getUTCDate() + Math.round(delta));
  return formatDateRangeIso(dt);
}

/** Inclusive day count between two ISO dates (`max(1, |diff| + 1)`; 0 when either is invalid). */
export function dateRangeDaySpan(fromIso: string | null | undefined, toIso: string | null | undefined): number {
  const a = parseDateRangeIso(fromIso);
  const b = parseDateRangeIso(toIso);
  if (!a || !b) return 0;
  return Math.max(1, Math.round(Math.abs(b.getTime() - a.getTime()) / 86_400_000) + 1);
}

/** Today's local date as `YYYY-MM-DD`. */
export function todayDateRangeIso(now: Date = new Date()): string {
  const y = String(now.getFullYear()).padStart(4, "0");
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Default preset ranges anchored at `anchor`: 7d / 30d / 90d / month-to-date, labelled by locale. */
export function createDateRangePresets(anchorIso: string, locale?: string): ToneDateRangePreset[] {
  const dt = parseDateRangeIso(anchorIso);
  if (!dt) return [];
  const zh = isChineseLocale(locale);
  const monthStart = formatDateRangeIso(new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), 1, 12)));
  return [
    { id: "7d", label: zh ? "近 7 天" : "Last 7 days", range: { from: addDateRangeDays(anchorIso, -6), to: anchorIso } },
    { id: "30d", label: zh ? "近 30 天" : "Last 30 days", range: { from: addDateRangeDays(anchorIso, -29), to: anchorIso } },
    { id: "90d", label: zh ? "近 90 天" : "Last 90 days", range: { from: addDateRangeDays(anchorIso, -89), to: anchorIso } },
    { id: "mtd", label: zh ? "本月至今" : "Month to date", range: { from: monthStart, to: anchorIso } },
  ];
}

/** Resolves the presets: custom presets win; otherwise the built-in four from the effective anchor. */
export function resolveDateRangePresets(
  custom?: ReadonlyArray<ToneDateRangePreset> | null,
  referenceDate?: string | null,
  locale?: string,
  now: Date = new Date()
): ToneDateRangePreset[] {
  if (custom && custom.length > 0) return custom.map((p) => ({ ...p, range: { ...p.range } }));
  const anchor = parseDateRangeIso(referenceDate) ? (referenceDate as string) : todayDateRangeIso(now);
  return createDateRangePresets(anchor, locale);
}

/**
 * Initial uncontrolled range: `defaultValue`, else the 7-day range anchored
 * at `referenceDate` when valid, otherwise ending today (Tone hydrates the
 * same range after mount when neither prop is given).
 */
export function resolveInitialDateRange(
  defaultValue?: ToneDateRange,
  referenceDate?: string | null,
  now: Date = new Date()
): ToneDateRange {
  if (defaultValue) return { from: defaultValue.from, to: defaultValue.to };
  const anchor = parseDateRangeIso(referenceDate) ? (referenceDate as string) : todayDateRangeIso(now);
  return { from: addDateRangeDays(anchor, -6), to: anchor };
}

/** Normalizes a draft range: endpoints ordered ascending (`from <= to`). */
export function normalizeDateRange(a: string | null | undefined, b: string | null | undefined): [string, string] {
  if (!a && !b) return ["", ""];
  if (!a) return [b as string, b as string];
  if (!b) return [a, a];
  return a <= b ? [a, b] : [b, a];
}

/** Whether `iso` cannot be picked: outside min/max, listed, or rejected by the predicate. */
export function isDateRangeDisabled(
  iso: string,
  options: {
    minDate?: string | null;
    maxDate?: string | null;
    disabledDates?: ToneDateRangeDisabled | null;
  } = {}
): boolean {
  if (options.minDate && iso < options.minDate) return true;
  if (options.maxDate && iso > options.maxDate) return true;
  const d = options.disabledDates;
  if (!d) return false;
  if (typeof d === "function") return !!d(iso);
  return d.includes(iso);
}

/** Whether a range equals a preset's range (both endpoints equal). */
export function dateRangeEquals(a: ToneDateRange | null | undefined, b: ToneDateRange | null | undefined): boolean {
  return !!a && !!b && a.from === b.from && a.to === b.to;
}

/** Next calendar month `(year, month)` by `delta` (wraps years). */
export function shiftDateRangeMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + month + Math.round(delta);
  return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 };
}

/** Shifts an ISO date by whole months, clamping the day to the target month's length. */
export function shiftDateRangeIsoMonth(iso: string, delta: number): string {
  const dt = parseDateRangeIso(iso);
  if (!dt) return iso;
  const total = dt.getUTCFullYear() * 12 + dt.getUTCMonth() + Math.round(delta);
  const year = Math.floor(total / 12);
  const month = ((total % 12) + 12) % 12;
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0, 12)).getUTCDate();
  const day = Math.min(dt.getUTCDate(), daysInMonth);
  return `${String(year).padStart(4, "0")}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Keyboard target for a focused day: ArrowLeft/Right step a day,
 * ArrowUp/Down a week, Home/End the week ends (Sunday/Saturday) and
 * PageUp/PageDown a month (day clamped). Any other key returns `null`.
 */
export function dateRangeKeyTarget(iso: string, key: string): string | null {
  const dt = parseDateRangeIso(iso);
  if (!dt) return null;
  switch (key) {
    case "ArrowLeft":
      return addDateRangeDays(iso, -1);
    case "ArrowRight":
      return addDateRangeDays(iso, 1);
    case "ArrowUp":
      return addDateRangeDays(iso, -7);
    case "ArrowDown":
      return addDateRangeDays(iso, 7);
    case "Home":
      return addDateRangeDays(iso, -dt.getUTCDay());
    case "End":
      return addDateRangeDays(iso, 6 - dt.getUTCDay());
    case "PageUp":
      return shiftDateRangeIsoMonth(iso, -1);
    case "PageDown":
      return shiftDateRangeIsoMonth(iso, 1);
    default:
      return null;
  }
}

/** Step direction for a day-move key: -1 back, 1 forward, null for other keys. */
export function dateRangeKeyDirection(key: string): -1 | 0 | 1 | null {
  switch (key) {
    case "ArrowLeft":
    case "ArrowUp":
    case "PageUp":
    case "Home":
      return -1;
    case "ArrowRight":
    case "ArrowDown":
    case "PageDown":
    case "End":
      return 1;
    default:
      return null;
  }
}

/**
 * Keyboard target that skips disabled days: the key's first target, else
 * the next enabled day in the key's direction (a day at a time for the
 * arrows/Home/End, a month for PageUp/PageDown, like `nsh/base`'s calendar).
 */
export function resolveDateRangeKeyTarget(
  iso: string,
  key: string,
  disabled?: (iso: string) => boolean
): string | null {
  const first = dateRangeKeyTarget(iso, key);
  if (!first || !disabled || !disabled(first)) return first;
  const dir = dateRangeKeyDirection(key);
  if (!dir) return null;
  const monthly = key === "PageUp" || key === "PageDown";
  const skipDays = (key === "ArrowUp" || key === "ArrowDown" ? 7 : 1) * dir;
  let target = first;
  for (let i = 0; i < 480; i += 1) {
    target = monthly ? shiftDateRangeIsoMonth(target, dir) : addDateRangeDays(target, skipDays);
    if (!disabled(target)) return target;
  }
  return first;
}

/** Localized weekday names (Sunday first). */
export function resolveDateRangeWeekdays(locale?: string): string[] {
  return isChineseLocale(locale)
    ? ["日", "一", "二", "三", "四", "五", "六"]
    : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
}

/** Month heading: `2026年 12月` (zh) or `Dec 2026` (en). */
export function formatDateRangeMonthLabel(year: number, month: number, locale?: string): string {
  if (isChineseLocale(locale)) return `${year}年 ${month + 1}月`;
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${names[((month % 12) + 12) % 12]} ${year}`;
}

/** Copy for the picker, locale-resolved. */
export function resolveDateRangeLabels(locale?: string, placeholder?: string): ToneDateRangeLabels {
  const zh = isChineseLocale(locale);
  return {
    range: zh ? "选择日期区间" : "Select Date Range",
    done: zh ? "完成" : "Done",
    close: zh ? "关闭" : "Close",
    startHint: zh ? "请选择结束日期" : "Select end date",
    endHint: zh ? "点击起止日期" : "Click start & end dates",
    sheetHint: zh ? "点选起止日期" : "Tap start & end dates",
    previousMonth: zh ? "上个月" : "Previous month",
    nextMonth: zh ? "下个月" : "Next month",
    placeholder: placeholder ?? (zh ? "选择日期区间" : "Pick date range"),
    draft: (iso) => (zh ? `${iso} 起，请选择结束日期` : `From ${iso}, pick end`),
    days: (count) => (zh ? `${count} 天` : `${count}d`),
  };
}

/** Trigger copy: `from – to` when both set, else the placeholder. */
export function formatDateRangeValue(range: ToneDateRange, placeholder: string): string {
  return range.from && range.to ? `${range.from} – ${range.to}` : placeholder;
}

/**
 * Builds one month grid: label, weekday headers and weeks of day cells.
 * `previewStart`/`previewEnd` are the highlighted bounds (a committed range
 * or a draft with its hovered/focused preview).
 */
export function buildDateRangeMonth(options: {
  year: number;
  month: number;
  range: ToneDateRange;
  draftStart?: string | null;
  hoverIso?: string | null;
  todayIso?: string | null;
  locale?: string;
  minDate?: string | null;
  maxDate?: string | null;
  disabledDates?: ToneDateRangeDisabled | null;
}): ToneDateRangeMonth {
  const { year, month } = options;
  const draft = options.draftStart ?? null;
  const activeStart = draft ?? options.range.from;
  const activeEnd = draft ? options.hoverIso ?? draft : options.range.to;
  const [lo, hi] = normalizeDateRange(activeStart, activeEnd);
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0, 12)).getUTCDate();
  const firstDow = new Date(Date.UTC(year, month, 1, 12)).getUTCDay();
  const cells: Array<ToneDateRangeCalendarCell | null> = [];
  for (let i = 0; i < firstDow; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    const iso = `${String(year).padStart(4, "0")}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const disabled = isDateRangeDisabled(iso, {
      minDate: options.minDate,
      maxDate: options.maxDate,
      disabledDates: options.disabledDates,
    });
    const hasBounds = lo !== "" && hi !== "";
    const isStart = !disabled && hasBounds && iso === lo;
    const isEnd = !disabled && hasBounds && iso === hi;
    const inRange = !disabled && hasBounds && iso > lo && iso < hi;
    cells.push({
      day,
      iso,
      disabled,
      isStart,
      isEnd,
      inRange,
      today: !!options.todayIso && options.todayIso === iso,
    });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: Array<Array<ToneDateRangeCalendarCell | null>> = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return {
    year,
    month,
    label: formatDateRangeMonthLabel(year, month, options.locale),
    weekdays: resolveDateRangeWeekdays(options.locale),
    weeks,
  };
}

/** Whether the bottom sheet is used: `forceMobile` or window width below 768pt, and `mobileSheet` is on. */
export function shouldUseDateRangeSheet(options: {
  forceMobile?: boolean | null;
  mobileSheet?: boolean | null;
  windowWidth?: number | null;
}): boolean {
  if (options.mobileSheet === false) return false;
  if (options.forceMobile) return true;
  const w = options.windowWidth;
  return typeof w === "number" && Number.isFinite(w) && w < DATE_RANGE_MOBILE_BREAKPOINT;
}

/** A day's visual role in the grid. */
export type DateRangeDayRole = "start" | "end" | "single" | "in-range" | "disabled" | "today" | "normal";

/** Resolves the day role from its cell flags. */
export function dateRangeDayRole(cell: Pick<ToneDateRangeCalendarCell, "disabled" | "isStart" | "isEnd" | "inRange" | "today">): DateRangeDayRole {
  if (cell.disabled) return "disabled";
  if (cell.isStart && cell.isEnd) return "single";
  if (cell.isStart) return "start";
  if (cell.isEnd) return "end";
  if (cell.inRange) return "in-range";
  if (cell.today) return "today";
  return "normal";
}

export interface DateRangePickerLookOptions {
  locale?: Live<string | undefined>;
  placeholder?: Live<string | undefined>;
  align?: Live<"start" | "center" | "end" | undefined>;
  sheet?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
  /** Row height of day buttons (`44` on the sheet, `30` on desktop; defaults follow `sheet`). */
  dayHeight?: Live<number | undefined>;
}

/** Reactive date range picker look. */
export function dateRangePickerLook(options: DateRangePickerLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const labels = () => resolveDateRangeLabels(read(options.locale), read(options.placeholder));
  const align = () => read(options.align) ?? "start";
  const sheet = () => !!read(options.sheet);
  const sm = () => m().radii.sm ?? 6;

  // Transitions follow the motion scope (reduced/instant collapse to 0ms).
  const transition = () =>
    transitionStyle(axis, "background-color, border-color, color", {
      durationMs: TONE_DURATIONS.control ?? 160,
      easing: "out",
    });
  const dayHeight = () => {
    const raw = read(options.dayHeight);
    if (typeof raw === "number" && Number.isFinite(raw) && raw > 0) return raw;
    return sheet() ? DATE_RANGE_MOBILE_DAY_HEIGHT : DATE_RANGE_DAY_HEIGHT;
  };
  const dayBaseStyle = (): ViewStyle => ({
    width: "100%",
    height: dayHeight(),
    alignItems: "center",
    justifyContent: "center",
    ...transition(),
  });
  const dayRoleStyle = (role: DateRangeDayRole): ViewStyle => {
    const r = sm();
    const base: ViewStyle = { ...transition() };
    if (role === "start" || role === "end") {
      return {
        ...base,
        backgroundColor: toneColor("tone-accent-solid"),
        borderTopLeftRadius: role === "start" ? r : 0,
        borderBottomLeftRadius: role === "start" ? r : 0,
        borderTopRightRadius: role === "end" ? r : 0,
        borderBottomRightRadius: role === "end" ? r : 0,
      };
    }
    if (role === "single") {
      return { ...base, backgroundColor: toneColor("tone-accent-solid"), borderRadius: r };
    }
    if (role === "in-range") {
      return { ...base, backgroundColor: toneColor("tone-accent-soft") };
    }
    if (role === "disabled") {
      return { ...base, borderRadius: r };
    }
    if (role === "today") {
      return { ...base, borderRadius: r, borderWidth: 1, borderColor: toneColor("tone-border-strong") };
    }
    return { ...base, borderRadius: r };
  };
  const dayRingStyle = (today: boolean, role: DateRangeDayRole): ViewStyle | undefined => {
    if (!today || (role !== "in-range" && role !== "disabled")) return undefined;
    return { borderWidth: 1, borderColor: toneColor("tone-border-strong") };
  };

  return {
    axis,
    /** Resolved copy (range title, hints, month arrows, placeholder, day-count label). */
    get labels(): ToneDateRangeLabels {
      return labels();
    },
    /** Whether the mobile bottom-sheet presentation is active. */
    get sheet(): boolean {
      return sheet();
    },
    /** Popover alignment along the trigger's bottom edge. */
    get align(): "start" | "center" | "end" {
      return align();
    },
    /** Popover trigger: secondary-tone field, stretchable, space-between with 10pt gap, secondary paper, 1pt border-strong, shadowXs. */
    get triggerStyle(): ViewStyle {
      const d = triggerDims(axis, m);
      return {
        height: d.height,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        paddingHorizontal: d.pad,
        borderRadius: sm(),
        borderWidth: 1,
        borderCurve: "continuous",
        borderColor: toneColor("tone-border-strong"),
        backgroundColor: toneColor("tone-bg-surface"),
        boxShadow: toneFinishes().elevation.shadowXs,
        ...transition(),
        ...(read(options.style) ?? {}),
      };
    },
    /** Trigger hover: `tone-bg-hover` wash. */
    get triggerHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    /** Trigger focus halo. */
    get triggerFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Trigger press: `tone-bg-active` wash and 0.98 tactile scale. */
    get triggerActiveStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-active"), scale: 0.98 };
    },
    /** Trigger leading row: min-width 0, row centred, 8pt gap, shrinks. */
    get triggerLeadingStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 8, minWidth: 0, flexShrink: 1 };
    },
    /** Trigger calendar icon tint: muted. */
    get triggerIconTint(): string {
      return toneColor("tone-ink-muted");
    },
    /** Trigger value copy: tabular 14pt/500 ink, single-line ellipsis. */
    get triggerTextStyle(): TextStyle {
      const d = triggerDims(axis, m);
      return {
        flexGrow: 1,
        flexShrink: 1,
        fontSize: d.font,
        fontWeight: 500,
        lineHeight: d.font + 7,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
        fontVariant: ["tabular-nums"],
      } as TextStyle;
    },
    /** Trigger day-count badge wrapper: no shrink. */
    get triggerBadgeStyle(): ViewStyle {
      return { flexShrink: 0 };
    },
    /** Popover paper: `tone-bg-popover`, 1pt `tone-border`, `radii.md` continuous corners, `shadowPopover`, zero padding (children pad themselves). */
    get popoverStyle(): ViewStyle {
      return {
        backgroundColor: toneColor("tone-bg-popover"),
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        borderRadius: m().radii.md ?? 10,
        borderCurve: "continuous",
        boxShadow: toneFinishes().elevation.shadowPopover,
        padding: 0,
        gap: 0,
      };
    },
    /** Desktop popover body: preset rail beside the dual calendar. */
    get popoverContentStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "stretch" };
    },
    /** Preset rail: 128pt wide, column, 4pt gap, 10pt padding, 1pt `tone-border` end rule. */
    get presetRailStyle(): ViewStyle {
      return {
        width: DATE_RANGE_RAIL_WIDTH,
        flexShrink: 0,
        flexDirection: "column",
        gap: 4,
        padding: 10,
        borderEndWidth: 1,
        borderEndColor: toneColor("tone-border"),
      };
    },
    /** One preset button in the rail: 10×6 padding, 6pt radius, row, no shrink, start aligned. */
    get presetButtonStyle(): ViewStyle {
      return {
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: DATE_RANGE_PRESET_PAD_X,
        paddingVertical: DATE_RANGE_PRESET_PAD_Y,
        borderRadius: sm(),
        borderCurve: "continuous",
        ...transition(),
      };
    },
    /** Preset copy: 13pt/500. */
    get presetTextStyle(): TextStyle {
      return { fontSize: m().text.sm, fontWeight: 500, lineHeight: 18 } as TextStyle;
    },
    /** Text colour for a preset: ink when active (or hovered), secondary otherwise. */
    presetTextColor(active: boolean, hovered = false): string {
      return toneColor(active || hovered ? "tone-ink" : "tone-ink-secondary");
    },
    /** Preset copy with its resolved colour (13pt/500, ink active/hovered, secondary idle). */
    presetTextStyleFor(active: boolean, hovered: boolean): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 500,
        lineHeight: 18,
        color: toneColor(active || hovered ? "tone-ink" : "tone-ink-secondary"),
      } as TextStyle;
    },
    /** Background for a preset: `tone-bg-selected` when active, transparent otherwise. */
    presetBackground(active: boolean): string {
      return active ? toneColor("tone-bg-selected") : "transparent";
    },
    /** Preset hover wash (inactive presets only). */
    get presetHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    /** Preset focus halo. */
    get presetFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Calendar host inside the popover: 12pt padding. */
    get popoverCalendarStyle(): ViewStyle {
      return { padding: 12 };
    },
    /** Desktop month navigation row: space-between, centred, 8pt bottom margin. */
    get navRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 8,
      };
    },
    /** Sheet month navigation row: space-between, centred (the body's 16pt gap spaces it). */
    get sheetNavRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      };
    },
    /** Nav hint copy: 13pt muted. */
    get navHintStyle(): TextStyle {
      return { fontSize: m().text.sm, color: toneColor("tone-ink-muted") } as TextStyle;
    },
    /** Desktop month arrow button: 24×24pt centred, 6pt radius. */
    get navButtonStyle(): ViewStyle {
      return {
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: sm(),
        ...transition(),
      };
    },
    /** Arrow icon tint: muted. */
    get navIconTint(): string {
      return toneColor("tone-ink-muted");
    },
    /** Arrow icon tint while hovered: ink. */
    get navIconTintHover(): string {
      return toneColor("tone-ink");
    },
    /** Nav button hover wash. */
    get navHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    /** Nav button focus halo. */
    get navFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Dual month row: row, 16pt gap. */
    get monthsRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "flex-start", gap: DATE_RANGE_MONTH_GAP };
    },
    /** One month: 216pt wide, 8pt gap when desktop; full width with 10pt gap on the sheet. */
    get monthStyle(): ViewStyle {
      return sheet()
        ? { gap: DATE_RANGE_MOBILE_MONTH_LABEL_GAP, alignSelf: "stretch" }
        : { width: DATE_RANGE_MONTH_WIDTH, gap: DATE_RANGE_MONTH_LABEL_GAP };
    },
    /** Month heading: centred 13pt/600 ink tabular (`tone-text-sm` in both presentations). */
    get monthLabelStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 600,
        color: toneColor("tone-ink"),
        textAlign: "center",
        fontVariant: ["tabular-nums"],
      } as TextStyle;
    },
    /** Weeks column: 4pt gap between weekday row and week rows (`space-y-1`). */
    get weeksStyle(): ViewStyle {
      return { gap: DATE_RANGE_WEEK_GAP };
    },
    /** One week row: seven equal columns. */
    get weekRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "stretch" };
    },
    /** Seven-column equal grid cell wrapper. */
    get dayCellStyle(): ViewStyle {
      return { flexGrow: 1, flexBasis: 0 };
    },
    /** Weekday header: 13pt/500 muted, centred, 4pt vertical padding. */
    get weekdayStyle(): TextStyle {
      return {
        flexGrow: 1,
        flexBasis: 0,
        textAlign: "center",
        paddingVertical: 4,
        fontSize: m().text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink-muted"),
      } as TextStyle;
    },
    /** Day button face: full width, centred, 30pt tall (44pt on the sheet), tabular, colour transition. */
    get dayButtonStyle(): ViewStyle {
      return dayBaseStyle();
    },
    /** Day button copy: 600 endpoints, 500 otherwise; colour by role. */
    dayTextStyle(role: DateRangeDayRole): TextStyle {
      const endpoint = role === "start" || role === "end" || role === "single";
      const inRange = role === "in-range";
      const color = role === "disabled"
        ? toneColor("tone-ink-disabled")
        : endpoint
          ? toneColor("tone-ink-on-accent")
          : inRange
            ? toneColor("tone-accent-ink")
            : toneColor("tone-ink");
      return {
        fontSize: sheet() ? m().text.caption : m().text.sm,
        fontWeight: endpoint ? 600 : 500,
        color,
        fontVariant: ["tabular-nums"],
        textDecorationLine: role === "disabled" ? "line-through" : "none",
        textAlign: "center",
      } as TextStyle;
    },
    /** Complete day face style for a cell: base size, role fill/corners and today's inset ring. */
    dayFaceStyle(role: DateRangeDayRole, today: boolean): ViewStyle {
      return {
        ...dayBaseStyle(),
        ...dayRoleStyle(role),
        ...(dayRingStyle(today, role) ?? {}),
      };
    },
    /** Day button face for a role: fill and corners. */
    dayButtonRoleStyle(role: DateRangeDayRole): ViewStyle {
      return dayRoleStyle(role);
    },
    /** Day hover wash: only ordinary (`normal`) and `today` days (Tone's `hover:bg-[--tone-hover]` branch). */
    dayHoverStyle(role: DateRangeDayRole): ViewStyle | undefined {
      if (role !== "normal" && role !== "today") return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    /** Today's 1pt `tone-border-strong` inset ring when the day is in range or disabled (endpoint and today roles carry their own). */
    dayTodayRingStyle(today: boolean, role: DateRangeDayRole): ViewStyle | undefined {
      return dayRingStyle(today, role);
    },
    /** Day focus halo. */
    get dayFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Sheet body column: 16pt gap. */
    get sheetBodyStyle(): ViewStyle {
      return { gap: 16, alignSelf: "stretch" };
    },
    /** Horizontal preset scroll viewport on the sheet. */
    get sheetPresetScrollStyle(): ViewStyle {
      return { alignSelf: "stretch", width: "100%" };
    },
    /** Sheet preset strip: row, 6pt gap, 2pt vertical padding. */
    get sheetPresetRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 2 };
    },
    /** Sheet preset button: min 44pt tall, 14×8 padding, `radii.md` corners, 1pt border. */
    get sheetPresetStyle(): ViewStyle {
      return {
        minHeight: 44,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: m().radii.md ?? 10,
        borderWidth: 1,
        borderCurve: "continuous",
        ...transition(),
      };
    },
    /** Active sheet preset surface: selected fill. */
    get sheetPresetActiveStyle(): ViewStyle {
      return {
        backgroundColor: toneColor("tone-bg-selected"),
        borderColor: toneColor("tone-border-strong"),
      };
    },
    /** Inactive sheet preset surface: subtle fill, `tone-border` edge. */
    get sheetPresetIdleStyle(): ViewStyle {
      return {
        backgroundColor: toneColor("tone-bg-subtle"),
        borderColor: toneColor("tone-border"),
      };
    },
    /** Sheet preset text: 14pt/500. */
    get sheetPresetTextStyle(): TextStyle {
      return { fontSize: m().text.caption, fontWeight: 500 } as TextStyle;
    },
    /** Sheet preset text colour: ink active, secondary idle. */
    sheetPresetTextColor(active: boolean): string {
      return toneColor(active ? "tone-ink" : "tone-ink-secondary");
    },
    /** Sheet preset hover wash. */
    get sheetPresetHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    /** Sheet preset focus halo. */
    get sheetPresetFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Sheet month nav button: 44×44pt centred, `radii.md` corners, 1pt `tone-border`. */
    get sheetNavStyle(): ViewStyle {
      return {
        width: 44,
        height: 44,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.md ?? 10,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        ...transition(),
      };
    },
    /** Sheet footer row: full-width, space-between, centred, 12pt gap. */
    get sheetFooterStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        width: "100%",
      };
    },
    /** Sheet footer status text: 13pt muted tabular. */
    get sheetFooterTextStyle(): TextStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        fontSize: m().text.sm,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        numberOfLines: 1,
        textOverflow: "ellipsis",
      } as TextStyle;
    },
  };
}

function triggerDims(axis: ReturnType<typeof useLookAxis>, m: () => ReturnType<ReturnType<typeof useLookAxis>["metrics"]>) {
  const dims = m();
  const pointer = axis.pointer;
  const height = (pointer ? dims.controlHMd - 4 : dims.controlHMd) || 36;
  return { height, pad: pointer ? 14 : 16, font: dims.text.caption };
}

export type DateRangePickerLook = ReturnType<typeof dateRangePickerLook>;
