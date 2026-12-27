/**
 * ToneDateTimePicker — Tone UI's combined date + time picker on NSH `View`,
 * `Text`, `Scroll`, `ToneCalendar`, `TonePopover`, `ToneSheet`, `ToneButton`
 * and `ToneIcon` (catalog "Date Time Picker" 日期时间选择器, registry item
 * `patterns`, source module `patterns.tsx`, bucket B composite).
 *
 * The trigger is a recessed field (calendar icon, tabular `YYYY-MM-DD
 * HH:mm[:ss]` value or placeholder, optional clear button and a rotating
 * chevron). On pointer desktops pressing it opens a `TonePopover` holding an
 * embedded `ToneCalendar` (262pt) beside a vertical `tone-border-subtle`
 * divider and the time pane (186pt, or 214pt with seconds / 12-hour clock):
 * preset capsules, a wheel box of `role="listbox"` columns (`hour`, `minute`,
 * optional `second`, optional `AM / PM`) with tabular `role="option"` rows
 * (28pt pointer / 44pt touch) and a footer with the formatted time, a `Now`
 * accent-text action and a primary `Done` button.
 *
 * On narrow windows (below 768pt, or with `forceMobileSheet`; `mobileSheet`
 * default true) the same picker opens a bottom `ToneSheet` titled with the
 * placeholder (or `mobileTitle`): a two-pill tablist (`Date` / `Time`,
 * ArrowLeft/Right + Home/End keyboard) with the active paper capsule, an
 * embedded calendar on the date tab (picking a day emits the value and
 * switches to time) and the touch-sized time panel on the time tab, plus the
 * sheet footer's `Set to now` ghost action (disabled when today is disallowed)
 * and primary `Done` button.
 *
 * Controlled or uncontrolled `value` (`YYYY-MM-DDTHH:mm[:ss]`) and open
 * state, step-limited minute / second columns, `minTime` / `maxTime` range
 * clamping (12-hour hour options disabled and presets dimmed outside the
 * range), `minDate` / `maxDate` / `isDateDisabled`, `weekStartsOn`, zh / en
 * copy, time-of-day presets, inline error / description framing and
 * `ToneField` / `ToneFieldset` / `ToneForm` context integration.
 *
 * NSH deviations are documented in `docs-site/src/content/api/date-time-picker.*.md`:
 * overlays use `TonePopover` / `ToneSheet` instead of a glass popover / sheet
 * pair; the calendar is `ToneCalendar` (`variant="plain"`, 36pt rows, locale
 * weekdays / months passed in) instead of Tone's custom embedded calendar; the
 * active tab pill is a paper capsule layer rather than a spring-shared
 * `layoutId` pill; the clear button sits inline before the chevron rather than
 * an absolutely positioned overlay with a scale fade; the touch time panel
 * applies `minTime` / `maxTime` (Tone's mobile panel omits them); `open` /
 * `defaultOpen` / `onOpenChange`, `label`, `description`, `invalid`, `class` /
 * `className`, `testID`, `style`, `wrapperStyle`, `id`, `accessibilityLabel`
 * and `accessibilityHint` are NSH additions; locale falls back to NSH
 * `locale()`; haptics and sound are not part of the library.
 */
import {
  effect,
  locale as nshLocale,
  Scroll,
  signal,
  Text,
  View,
  windowSize,
  type JSX,
  type KeyEvent,
  type ScrollRef,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import type { OpenChangeReason } from "nsh/base";
import {
  buildDateTimeColumnOptions,
  clampPartsToRange,
  DATE_TIME_PICKER_CALENDAR_WIDTH,
  DATE_TIME_PICKER_DEFAULT_TIME,
  DATE_TIME_PICKER_LIST_MAX_HEIGHT,
  DATE_TIME_PICKER_MAX_STEP,
  DATE_TIME_PICKER_OPTION_HEIGHT,
  DATE_TIME_PICKER_TOUCH_LIST_MAX_HEIGHT,
  DATE_TIME_PICKER_TOUCH_OPTION_HEIGHT,
  dateTimePickerLook,
  fieldDescriptionStyle,
  fieldErrorStyle,
  fieldLabelStyle,
  formatTimePickerDisplay,
  formatTimePickerValue,
  getNowTimePickerParts,
  getTodayDateIso,
  hitSlopFor,
  isChineseLocale,
  isDateTimeDisabled,
  isTimePartsOutOfRange,
  normalizeTimePickerPresets,
  parseDateTimePickerValue,
  parseTimePickerValue,
  read,
  resolveDateTimeFirstDay,
  resolveDateTimeMonths,
  resolveDateTimeWeekdays,
  resolveWheelOptionKeyTarget,
  shouldUseDateTimeSheet,
  toneColor,
  type Live,
  type TimePickerParts,
  type TimePickerWheelOption,
  type ToneDateTimePickerSize,
  type ToneDateTimePreset,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon, type ToneIconName } from "../icons";
import { ToneButton } from "./button";
import { ToneCalendar, type CalendarValue } from "./calendar";
import {
  ToneFieldContext,
  ToneFieldsetContext,
  ToneFormContext,
  useToneFormValue,
  type ToneFieldContextValue,
  type ToneFieldsetContextValue,
  type ToneFormContextValue,
} from "./form-context";
import { TonePopover } from "./popover";
import { ToneSheet } from "./sheet";

export {
  DATE_TIME_PICKER_CALENDAR_WIDTH,
  DATE_TIME_PICKER_CLEAR_SIZE,
  DATE_TIME_PICKER_DEFAULT_TIME,
  DATE_TIME_PICKER_LIST_MAX_HEIGHT,
  DATE_TIME_PICKER_MAX_STEP,
  DATE_TIME_PICKER_MOBILE_BREAKPOINT,
  DATE_TIME_PICKER_OPTION_HEIGHT,
  DATE_TIME_PICKER_TIME_WIDE_WIDTH,
  DATE_TIME_PICKER_TIME_WIDTH,
  DATE_TIME_PICKER_TOUCH_CLEAR_SIZE,
  DATE_TIME_PICKER_TOUCH_LIST_MAX_HEIGHT,
  DATE_TIME_PICKER_TOUCH_OPTION_HEIGHT,
  DEFAULT_TIME_PICKER_PRESETS,
  buildDateTimeColumnOptions,
  buildTimePickerRange,
  clampPartsToRange,
  dateTimePickerLook,
  formatTimePickerDisplay,
  formatTimePickerValue,
  getNowTimePickerParts,
  getTodayDateIso,
  isDateTimeDisabled,
  isTimePartsOutOfRange,
  normalizeTimePickerPresets,
  parseDateTimePickerValue,
  parseTimePickerValue,
  resolveDateTimeFirstDay,
  resolveDateTimeLabels,
  resolveDateTimeMonths,
  resolveDateTimeWeekdays,
  resolveWheelOptionKeyTarget,
  shouldUseDateTimeSheet,
  timePickerToSeconds,
} from "../looks";
export type {
  DateTimePickerLook,
  DateTimePickerLookOptions,
  ParsedDateTimePickerValue,
  TimePickerParts,
  TimePickerWheelOption,
  ToneDateTimePickerLabels,
  ToneDateTimePickerSize,
  ToneDateTimePreset,
} from "../looks";

export interface ToneDateTimePickerProps {
  /** Controlled value: `YYYY-MM-DDTHH:mm` (or `:ss` with `showSeconds`). */
  value?: string;
  /** Initial value when uncontrolled (default `""`). */
  defaultValue?: string;
  /** The value changed (a day, a wheel option, a preset, Now or the clear button); clear emits `""`. */
  onChange?: (dateTime: string) => void;
  /** Earliest selectable ISO date (`YYYY-MM-DD`, inclusive). */
  minDate?: string;
  /** Latest selectable ISO date (`YYYY-MM-DD`, inclusive). */
  maxDate?: string;
  /** Explicit disabled-day predicate on an ISO date. */
  isDateDisabled?: (isoDate: string) => boolean;
  /** 0 Sunday / 1 Monday; default 1 for zh locales, 0 otherwise. */
  weekStartsOn?: 0 | 1;
  /** Add the seconds column and `:ss` to the value. */
  showSeconds?: boolean;
  /** Minute column step (1..30, default 1). */
  minuteStep?: number;
  /** Second column step (1..30, default 1). */
  secondStep?: number;
  /** 12-hour hour column with an AM / PM period column and 12-hour display copy. */
  use12Hour?: boolean;
  /** Earliest time (`HH:mm` or `HH:mm:ss`); earlier options are disabled and values clamp up to it. */
  minTime?: string;
  /** Latest time (`HH:mm` or `HH:mm:ss`); later options are disabled and values clamp down to it. */
  maxTime?: string;
  /** Time presets replacing the default `09:00` / `12:00` / `14:00` / `18:00`; pass an empty array to hide them. */
  presets?: ReadonlyArray<ToneDateTimePreset | string>;
  /** Show the `Now` (desktop) / `Set to now` (sheet) action (default true). */
  showNowButton?: boolean;
  /** Show a clear button while a date is set (default false). */
  clearable?: boolean;
  /** sm 32pt / md 36pt (default) / lg 42pt trigger. */
  size?: ToneDateTimePickerSize;
  /** Shown while no date is set (default `选择日期与时间` / `Select date & time`). */
  placeholder?: string;
  /** Use the bottom `ToneSheet` on windows narrower than 768pt (default true; `false` keeps the popover). */
  mobileSheet?: boolean;
  /** Sheet title (default the placeholder). */
  mobileTitle?: string;
  /** Force the bottom sheet regardless of window width. */
  forceMobileSheet?: boolean;
  /** Copy locale (`zh*` Chinese, otherwise English); falls back to NSH `locale()`. */
  locale?: string;
  /** `nativeID` of the trigger. */
  id?: string;
  /** Form field name: registers the value with the nearest ToneForm and resolves its error. */
  name?: string;
  disabled?: boolean;
  /** Shows a required star after `label`. */
  required?: boolean;
  /** Error message (string) or invalid flag (true); `false` suppresses an inherited form error. */
  error?: string | boolean | null;
  /** Marks the field invalid independently of `error`. */
  invalid?: boolean;
  /** NSH extension: visible label above the field (hidden inside ToneField). */
  label?: string;
  /** NSH extension: help line under the field (hidden inside ToneField; replaced visually by the error). */
  description?: string;
  /** NSH extension: controlled overlay visibility; without it the component owns it. */
  open?: boolean | null;
  /** NSH extension: open at first while uncontrolled. */
  defaultOpen?: boolean;
  /** NSH extension: opened or closed (trigger, outside press, Escape, back, Done or a pick). */
  onOpenChange?: (event: { open: boolean; reason?: OpenChangeReason }) => void;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string | null;
  "aria-labelledby"?: string | null;
  "aria-required"?: boolean | "true" | "false";
  /** Reader name of the trigger. */
  accessibilityLabel?: string | null;
  accessibilityHint?: string | null;
  "aria-label"?: string | null;
  class?: string;
  className?: string;
  /** Extra style merged over the trigger. */
  style?: Live<ViewStyle | undefined>;
  /** Extra style merged over the root wrapper. */
  wrapperStyle?: Live<ViewStyle | undefined>;
  /**
   * Root test ID; trigger `-trigger`, value `-value`, clear `-clear`, chevron
   * `-chevron`, label `-label`, error `-error`, description `-description`,
   * desktop popover `-popover` with `-desktop`, `-calendar`, `-divider`,
   * `-time-pane`, `-time-panel`, `-presets`, `-preset-<digits>`, `-wheels`,
   * `-col-<kind>` / `-col-<kind>-opt-<value>`, `-time-footer`, `-display`,
   * `-now`, `-done`; sheet `-sheet` (`-sheet-content` / `-sheet-title` /
   * `-sheet-close` / `-sheet-footer` from ToneSheet), `-sheet-body`, `-tablist`,
   * `-tab-date` / `-tab-time` (with `-tab-date-pill` / `-tab-time-pill`),
   * `-panel-date` / `-panel-time`, `-sheet-calendar`, `-sheet-footer-row`,
   * `-sheet-now`, `-sheet-done`.
   */
  testID?: string;
}

type WheelKind = "hour" | "minute" | "second" | "period";
type MobileTab = "date" | "time";

function clampStep(value: number | undefined): number {
  const n = Math.floor(Number(value ?? 1));
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(DATE_TIME_PICKER_MAX_STEP, n);
}

function presetId(value: string): string {
  return value.replace(/[^0-9a-zA-Z]/g, "");
}

/**
 * ToneDateTimePicker: a recessed field opening a desktop popover (calendar +
 * wheel time pane) or a mobile bottom sheet (date / time tabs).
 */
export function ToneDateTimePicker(props: ToneDateTimePickerProps): JSX.Element {
  const form = ToneFormContext() as ToneFormContextValue | null;
  const field = ToneFieldContext() as ToneFieldContextValue | null;
  const fieldset = ToneFieldsetContext() as ToneFieldsetContextValue | null;

  const internalValue = signal<string>(props.defaultValue ?? "");
  const internalOpen = signal(props.defaultOpen === true);
  const mobileTab = signal<MobileTab>("date");
  const hoveredPreset = signal<string | null>(null);
  const clearHovered = signal(false);
  const tabRefs = new Map<MobileTab, ViewRef>();
  const wheelRefs = new Map<string, ViewRef>();
  const columnScrollRefs = new Map<WheelKind, ScrollRef>();

  const locale = (): string => props.locale ?? nshLocale();
  const isZh = (): boolean => isChineseLocale(locale());
  const showSec = (): boolean => !!props.showSeconds;
  const use12 = (): boolean => !!props.use12Hour;
  const minuteStep = (): number => clampStep(props.minuteStep);
  const secondStep = (): number => clampStep(props.secondStep);
  const showNow = (): boolean => props.showNowButton !== false;
  const useSheet = (): boolean =>
    shouldUseDateTimeSheet({
      forceMobileSheet: props.forceMobileSheet,
      mobileSheet: props.mobileSheet ?? true,
      windowWidth: windowSize().width,
    });

  const fieldsetDisabled = (): boolean => fieldset?.disabled() ?? false;
  const disabled = (): boolean => !!props.disabled || !!field?.disabled() || fieldsetDisabled();
  const required = (): boolean => Boolean(props.required ?? field?.required() ?? false);
  const resolvedName = (): string | undefined => props.name ?? field?.name;
  const controlId = (): string | undefined => props.id ?? field?.controlId;

  const activeValue = (): string => (props.value !== undefined ? props.value : internalValue());

  useToneFormValue(resolvedName(), () => activeValue());

  const parsed = () => parseDateTimePickerValue(activeValue());
  const currentDate = (): string => parsed().date;
  const currentTime = (): TimePickerParts => parsed().time ?? DATE_TIME_PICKER_DEFAULT_TIME;
  const currentCanonical = (): string => formatTimePickerValue(currentTime(), showSec());

  const open = (): boolean =>
    props.open !== undefined && props.open !== null ? props.open === true : internalOpen();
  const effectiveOpen = (): boolean => open() && !disabled();

  const ariaInvalid = (): boolean => props["aria-invalid"] === true || props["aria-invalid"] === "true";
  const formError = (): string | null => (resolvedName() ? (form?.errorFor(resolvedName()) ?? null) : null);
  const errorMessage = (): string | undefined => {
    const e = props.error;
    if (typeof e === "string" && e.length > 0) return e;
    if (e === false) return undefined;
    if (field) return field.errorMessage();
    return formError() ?? undefined;
  };
  const hasError = (): boolean => {
    const e = props.error;
    const explicit = typeof e === "string" ? e.length > 0 : Boolean(e);
    return (
      explicit ||
      Boolean(props.invalid) ||
      Boolean(field?.invalid()) ||
      Boolean(formError()) ||
      ariaInvalid()
    );
  };
  const showInlineError = (): boolean => Boolean(errorMessage() && !field?.errorMessage());

  const look = dateTimePickerLook({
    size: () => props.size ?? "md",
    open: effectiveOpen,
    invalid: hasError,
    disabled,
    locale,
    placeholder: () => props.placeholder,
    mobileTitle: () => props.mobileTitle,
    sheet: useSheet,
  });

  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;

  const minParts = (): TimePickerParts | null => parseTimePickerValue(props.minTime);
  const maxParts = (): TimePickerParts | null => parseTimePickerValue(props.maxTime);

  const presetsList = (): ToneDateTimePreset[] => normalizeTimePickerPresets(props.presets, showSec());

  const emitValue = (nextDate: string, nextTime: TimePickerParts): void => {
    const resolvedDate = nextDate || getTodayDateIso();
    const formatted = `${resolvedDate}T${formatTimePickerValue(nextTime, showSec())}`;
    if (props.value === undefined) internalValue.set(formatted);
    props.onChange?.(formatted);
  };

  const updateTime = (nextTime: TimePickerParts): void => {
    emitValue(currentDate(), nextTime);
  };

  const requestOpen = (next: boolean, reason: OpenChangeReason = "triggerPress"): void => {
    if (disabled() && next) return;
    if (next && useSheet()) mobileTab.set("date");
    if (props.open === undefined || props.open === null) internalOpen.set(next);
    props.onOpenChange?.({ open: next, reason });
  };

  const closeOverlay = (): void => requestOpen(false, "select");

  const toggleTrigger = (): void => {
    if (disabled()) return;
    requestOpen(!open(), "triggerPress");
  };

  const handleClear = (): void => {
    if (disabled()) return;
    if (props.value === undefined) internalValue.set("");
    props.onChange?.("");
  };

  const applyNow = (): void => {
    const nowParts = getNowTimePickerParts(minuteStep(), secondStep());
    if (isTimePartsOutOfRange(nowParts, minParts(), maxParts())) return;
    updateTime(nowParts);
  };

  const setTodayNow = (): void => {
    const todayIso = getTodayDateIso();
    const disallowed = isDateTimeDisabled(todayIso, {
      minDate: props.minDate,
      maxDate: props.maxDate,
      isDateDisabled: props.isDateDisabled,
    });
    if (disallowed) return;
    emitValue(todayIso, getNowTimePickerParts(minuteStep(), secondStep()));
  };

  const displayLabel = (): string =>
    currentDate()
      ? `${currentDate()} ${formatTimePickerDisplay(currentTime(), showSec(), use12(), isZh())}`
      : look.labels.placeholder;

  const showClear = (): boolean => Boolean(props.clearable && currentDate() && !disabled());

  // ---- Calendar ----
  const handleCalendarChange = (value: CalendarValue): void => {
    const iso = typeof value === "string" ? value : "";
    if (!iso) return;
    emitValue(iso, currentTime());
    if (useSheet()) mobileTab.set("time");
  };

  const calendarElement = (testID: string | undefined, width: number | undefined): JSX.Element => (
    <ToneCalendar
      testID={testID}
      variant="plain"
      accessibilityLabel={look.labels.calendarLabel}
      value={currentDate() || null}
      onChange={(e) => handleCalendarChange(e.value)}
      firstDayOfWeek={resolveDateTimeFirstDay(props.weekStartsOn, locale())}
      disabledMatcher={(iso: string) =>
        isDateTimeDisabled(iso, {
          minDate: props.minDate,
          maxDate: props.maxDate,
          isDateDisabled: props.isDateDisabled,
        })
      }
      weekdays={resolveDateTimeWeekdays(locale())}
      months={resolveDateTimeMonths(locale())}
      previousAccessibilityLabel={look.labels.previousMonth}
      nextAccessibilityLabel={look.labels.nextMonth}
      style={width !== undefined ? { width } : undefined}
    />
  );

  // ---- Wheel columns ----
  const columnLabelText = (kind: WheelKind): string => {
    const labels = look.labels;
    switch (kind) {
      case "hour":
        return labels.hour;
      case "minute":
        return labels.minute;
      case "second":
        return labels.second;
      default:
        return labels.period;
    }
  };

  const selectedFor = (kind: WheelKind): number => {
    const p = currentTime();
    switch (kind) {
      case "hour":
        return p.hour;
      case "minute":
        return p.minute;
      case "second":
        return p.second;
      default:
        return p.hour >= 12 ? 1 : 0;
    }
  };

  const columnOptions = (kind: WheelKind): TimePickerWheelOption[] =>
    buildDateTimeColumnOptions({
      kind,
      parts: currentTime(),
      showSeconds: showSec(),
      minuteStep: minuteStep(),
      secondStep: secondStep(),
      use12Hour: use12(),
      minParts: minParts(),
      maxParts: maxParts(),
      labels: { am: look.labels.am, pm: look.labels.pm },
    });

  const tabStopFor = (kind: WheelKind): number => {
    const options = columnOptions(kind);
    const selected = selectedFor(kind);
    const selectedOpt = options.find((o) => o.value === selected && !o.disabled);
    if (selectedOpt) return selectedOpt.value;
    return options.find((o) => !o.disabled)?.value ?? options[0]?.value ?? selected;
  };

  const selectColumn = (kind: WheelKind, value: number): void => {
    const p = currentTime();
    if (kind === "period") {
      const nextHour = value === 1 ? (p.hour % 12) + 12 : p.hour % 12;
      updateTime(clampPartsToRange({ ...p, hour: nextHour }, minParts(), maxParts(), minuteStep(), secondStep(), showSec()));
      return;
    }
    updateTime(clampPartsToRange({ ...p, [kind]: value }, minParts(), maxParts(), minuteStep(), secondStep(), showSec()));
  };

  const focusWheelOption = (kind: WheelKind, value: number): void => {
    const run = (): void => wheelRefs.get(`${kind}:${value}`)?.focus();
    run();
    setTimeout(run, 0);
    setTimeout(run, 24);
  };

  const onWheelKeyDown = (e: KeyEvent, kind: WheelKind, value: number): void => {
    if (e.isComposing) return;
    const target = resolveWheelOptionKeyTarget(columnOptions(kind), value, e.key);
    if (target === null) return;
    selectColumn(kind, target);
    focusWheelOption(kind, target);
  };

  const revealSelectedWheels = (): void => {
    const p = currentTime();
    const targets: Array<[WheelKind, number]> = [
      ["hour", p.hour],
      ["minute", p.minute],
    ];
    if (showSec()) targets.push(["second", p.second]);
    if (use12()) targets.push(["period", p.hour >= 12 ? 1 : 0]);
    const touch = useSheet();
    const optionH = touch ? DATE_TIME_PICKER_TOUCH_OPTION_HEIGHT : DATE_TIME_PICKER_OPTION_HEIGHT;
    const viewportH = touch ? DATE_TIME_PICKER_TOUCH_LIST_MAX_HEIGHT : DATE_TIME_PICKER_LIST_MAX_HEIGHT;
    const run = (): void => {
      for (const [kind, value] of targets) {
        const scroll = columnScrollRefs.get(kind);
        if (!scroll) continue;
        const options = columnOptions(kind);
        const idx = options.findIndex((o) => o.value === value);
        if (idx < 0) continue;
        const offset = 4 + idx * (optionH + 2);
        const maxScroll = Math.max(0, options.length * optionH + Math.max(0, options.length - 1) * 2 + 8 - viewportH);
        const y = Math.max(0, Math.min(maxScroll, offset + optionH / 2 - viewportH / 2));
        scroll.scrollTo({ y, animated: false });
      }
    };
    run();
    setTimeout(run, 0);
    setTimeout(run, 24);
  };

  // Follow the current time / open state to keep the selected rows centred.
  effect(() => {
    if (!effectiveOpen()) return;
    currentTime();
    showSec();
    use12();
    revealSelectedWheels();
  });

  const wheelOption = (
    kind: WheelKind,
    opt: () => TimePickerWheelOption,
    touch: boolean
  ): JSX.Element => {
    const value = opt().value;
    const key = `${kind}:${value}`;
    const active = (): boolean => selectedFor(kind) === opt().value;
    const isTabStop = (): boolean => !opt().disabled && opt().value === tabStopFor(kind);
    return (
      <View
        testID={base(`col-${kind}-opt-${value}`)}
        role="option"
        focusable={isTabStop()}
        disabled={opt().disabled}
        accessibilityLabel={opt().label}
        accessibilityState={{ selected: active(), disabled: opt().disabled }}
        ref={(nodeRef: unknown) => {
          if (nodeRef) wheelRefs.set(key, nodeRef as ViewRef);
          else wheelRefs.delete(key);
        }}
        onPress={() => {
          if (opt().disabled) return;
          selectColumn(kind, opt().value);
          focusWheelOption(kind, opt().value);
        }}
        onKeyDown={(e: KeyEvent) => onWheelKeyDown(e, kind, opt().value)}
        style={look.wheelOptionStyle(active(), touch)}
        hoverStyle={active() || opt().disabled ? undefined : look.wheelOptionHoverStyle}
        focusVisibleStyle={look.wheelOptionFocusStyle}
        disabledStyle={look.wheelOptionDisabledStyle}
      >
        <Text style={look.wheelOptionTextStyle(active(), touch)}>{opt().label}</Text>
      </View>
    );
  };

  const wheelColumn = (kind: WheelKind, touch: boolean, first: boolean): JSX.Element => (
    <View style={look.wheelColumnStyle(first)}>
      <Text style={look.columnHeaderStyle}>{columnLabelText(kind)}</Text>
      <Scroll
        testID={base(`col-${kind}`)}
        role="listbox"
        accessibilityLabel={columnLabelText(kind)}
        scrollbar={false}
        bounces={false}
        style={look.wheelListStyle}
        contentStyle={look.wheelListContentStyle}
        ref={(node: ScrollRef) => {
          if (node) columnScrollRefs.set(kind, node);
          else columnScrollRefs.delete(kind);
        }}
      >
        <Each of={columnOptions(kind)} key={(o) => o.value}>
          {(o) => wheelOption(kind, o, touch)}
        </Each>
      </Scroll>
    </View>
  );

  // ---- Presets ----
  const presetChip = (getPreset: () => ToneDateTimePreset, touch: boolean): JSX.Element => {
    const value = getPreset().value;
    const parsedPreset = (): TimePickerParts | null => parseTimePickerValue(getPreset().value);
    const disabledPreset = (): boolean => {
      const p = parsedPreset();
      return !p || isTimePartsOutOfRange(p, minParts(), maxParts());
    };
    const active = (): boolean => currentCanonical() === getPreset().value;
    const hovered = (): boolean => hoveredPreset() === getPreset().value;
    return (
      <View
        testID={base(`preset-${presetId(value)}`)}
        role="button"
        focusable={!disabledPreset()}
        disabled={disabledPreset()}
        accessibilityLabel={getPreset().label}
        accessibilityState={{ pressed: active(), disabled: disabledPreset() }}
        onMouseEnter={() => {
          if (!disabledPreset()) hoveredPreset.set(getPreset().value);
        }}
        onMouseLeave={() => {
          if (hoveredPreset() === getPreset().value) hoveredPreset.set(null);
        }}
        onPress={() => {
          const p = parsedPreset();
          if (!p || disabledPreset()) return;
          updateTime(clampPartsToRange(p, minParts(), maxParts(), minuteStep(), secondStep(), showSec()));
        }}
        style={look.presetChipStyle(active(), touch)}
        hoverStyle={active() || disabledPreset() ? undefined : look.presetHoverStyle}
        focusVisibleStyle={look.presetFocusStyle}
        disabledStyle={look.presetDisabledStyle}
      >
        <Text style={look.presetChipTextStyle(active() || (hovered() && !disabledPreset()))}>
          {getPreset().label}
        </Text>
      </View>
    );
  };

  // ---- Now action + footer ----
  const nowAction = (testID: string | undefined): JSX.Element => {
    const nowParts = getNowTimePickerParts(minuteStep(), secondStep());
    const nowDisabled = isTimePartsOutOfRange(nowParts, minParts(), maxParts());
    return (
      <View
        testID={testID}
        role="button"
        focusable={!nowDisabled}
        disabled={nowDisabled}
        accessibilityLabel={look.labels.now}
        onPress={() => {
          if (nowDisabled) return;
          applyNow();
        }}
        style={look.nowButtonStyle}
        hoverStyle={nowDisabled ? undefined : look.nowHoverStyle}
        focusVisibleStyle={look.nowFocusStyle}
        disabledStyle={look.nowDisabledStyle}
      >
        <Text style={look.nowTextStyle}>{look.labels.now}</Text>
      </View>
    );
  };

  const timePanel = (touch: boolean, onConfirm: () => void): JSX.Element => (
    <View testID={base("time-panel")} style={look.panelBodyStyle}>
      <If when={presetsList().length > 0}>
        {() => (
          <View testID={base("presets")} style={look.presetsRowStyle}>
            <Each of={presetsList()} key={(p) => p.value}>
              {(p) => presetChip(p, touch)}
            </Each>
          </View>
        )}
      </If>
      <View testID={base("wheels")} style={look.wheelBoxStyle}>
        {wheelColumn("hour", touch, true)}
        {wheelColumn("minute", touch, false)}
        <If when={showSec()}>{() => wheelColumn("second", touch, false)}</If>
        <If when={use12()}>{() => wheelColumn("period", touch, false)}</If>
      </View>
      <View testID={base("time-footer")} style={look.footerRowStyle}>
        <Text testID={base("display")} style={look.footerDisplayStyle}>
          {formatTimePickerDisplay(currentTime(), showSec(), use12(), isZh())}
        </Text>
        <View style={look.footerActionsStyle}>
          <If when={showNow()}>{() => nowAction(base("now"))}</If>
          <ToneButton
            testID={base("done")}
            variant="primary"
            size="sm"
            label={look.labels.confirm}
            onPress={onConfirm}
          />
        </View>
      </View>
    </View>
  );

  // ---- Trigger ----
  const triggerElement = (interactive: boolean): JSX.Element => (
    <View
      testID={base("trigger")}
      nativeID={controlId()}
      role="combobox"
      accessibilityLabel={
        props.accessibilityLabel ?? props["aria-label"] ?? props.label ?? undefined
      }
      accessibilityHint={props.accessibilityHint ?? undefined}
      accessibilityDescription={
        errorMessage() ??
        props.description ??
        field?.description() ??
        props["aria-describedby"] ??
        undefined
      }
      accessibilityValue={{ text: displayLabel() }}
      accessibilityState={{
        expanded: effectiveOpen(),
        disabled: disabled(),
        invalid: hasError(),
        hasPopup: true,
      }}
      focusable={!disabled()}
      disabled={disabled()}
      onPress={interactive ? toggleTrigger : undefined}
      onKeyDown={(e: KeyEvent) => {
        if (disabled() || e.isComposing) return;
        if (!effectiveOpen() && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
          requestOpen(true, "triggerPress");
        }
      }}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      hitSlop={hitSlopFor(look.triggerHeight, look.axis)}
      style={{ ...look.triggerStyle, ...(read(props.style) ?? {}) }}
      hoverStyle={look.triggerHoverStyle}
      focusVisibleStyle={look.triggerFocusVisibleStyle}
    >
      <View style={look.triggerLeadingStyle}>
        <ToneIcon
          name="calendar"
          size={14}
          strokeWidth={TONE_ICON_STROKE}
          absoluteStrokeWidth
          tint={look.triggerIconTint}
        />
        <Text testID={base("value")} style={look.valueTextStyle(!currentDate())}>
          {displayLabel()}
        </Text>
      </View>
      <View style={look.triggerTrailingStyle}>
        <If when={showClear()}>
          {() => (
            <View
              testID={base("clear")}
              role="button"
              accessibilityLabel={look.labels.clear}
              hitSlop={look.clearHitSlop}
              onMouseEnter={() => clearHovered.set(true)}
              onMouseLeave={() => clearHovered.set(false)}
              onPress={handleClear}
              style={look.clearButtonStyle}
              hoverStyle={look.clearHoverStyle}
              focusVisibleStyle={look.clearFocusVisibleStyle}
            >
              <ToneIcon
                name="x"
                size={11}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={clearHovered() ? look.clearIconTintHover : look.clearIconTint}
              />
            </View>
          )}
        </If>
        <View testID={base("chevron")} style={look.triggerChevronStyle(effectiveOpen())}>
          <ToneIcon
            name="chevron-down"
            size={13}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={look.triggerIconTint}
          />
        </View>
      </View>
    </View>
  );

  // ---- Desktop popover ----
  const desktopContent = (): JSX.Element => (
    <View testID={base("desktop")} style={look.desktopRowStyle}>
      <View style={look.calendarHostStyle}>{calendarElement(base("calendar"), DATE_TIME_PICKER_CALENDAR_WIDTH)}</View>
      <View testID={base("divider")} style={look.dividerStyle} />
      <View testID={base("time-pane")} style={look.timePaneStyle(showSec() || use12())}>
        {timePanel(false, closeOverlay)}
      </View>
    </View>
  );

  const desktopBranch = (): JSX.Element => (
    <TonePopover
      testID={base("popover")}
      trigger={triggerElement(false)}
      open={effectiveOpen()}
      onOpenChange={(e) => requestOpen(e.open, e.reason)}
      placement="bottom"
      align="start"
      offset={6}
      margin={8}
      style={() => look.popoverStyle}
    >
      {desktopContent()}
    </TonePopover>
  );

  // ---- Mobile sheet ----
  const focusTab = (tab: MobileTab): void => {
    const run = (): void => tabRefs.get(tab)?.focus();
    run();
    setTimeout(run, 0);
    setTimeout(run, 24);
  };

  const onTabKeyDown = (e: KeyEvent): void => {
    if (e.isComposing) return;
    let next: MobileTab | null = null;
    if (e.key === "Home") next = "date";
    else if (e.key === "End") next = "time";
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") next = mobileTab() === "date" ? "time" : "date";
    if (next === null) return;
    mobileTab.set(next);
    focusTab(next);
  };

  const tabElement = (which: MobileTab, icon: ToneIconName, getLabel: () => string): JSX.Element => {
    const active = (): boolean => mobileTab() === which;
    return (
      <View
        testID={base(`tab-${which}`)}
        role="tab"
        focusable={active()}
        accessibilityState={{ selected: active() }}
        ref={(nodeRef: unknown) => {
          if (nodeRef) tabRefs.set(which, nodeRef as ViewRef);
          else tabRefs.delete(which);
        }}
        onPress={() => {
          mobileTab.set(which);
          focusTab(which);
        }}
        onKeyDown={onTabKeyDown}
        style={look.tabStyle(active())}
        hoverStyle={active() ? undefined : look.tabHoverStyle}
        focusVisibleStyle={look.tabFocusStyle}
      >
        <If when={active()}>
          {() => (
            <View
              testID={base(`tab-${which}-pill`)}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={look.tabPillStyle}
            />
          )}
        </If>
        <View style={look.tabContentStyle}>
          <ToneIcon name={icon} size={13} strokeWidth={TONE_ICON_STROKE} absoluteStrokeWidth tint={look.tabIconTint(active())} />
          <Text style={look.tabTextStyle(active())}>{getLabel()}</Text>
        </View>
      </View>
    );
  };

  const sheetBody = (): JSX.Element => (
    <View testID={base("sheet-body")} style={look.sheetBodyStyle}>
      <View testID={base("tablist")} role="tablist" accessibilityLabel={look.labels.tablist} style={look.tablistStyle}>
        {tabElement("date", "calendar", () => currentDate() || look.labels.dateTab)}
        {tabElement("time", "clock", () => formatTimePickerDisplay(currentTime(), showSec(), use12(), isZh()))}
      </View>
      <If when={mobileTab() === "date"}>
        {() => (
          <View testID={base("panel-date")} role="tabpanel" style={look.tabPanelStyle}>
            <View style={look.sheetCalendarHostStyle}>{calendarElement(base("sheet-calendar"), undefined)}</View>
          </View>
        )}
      </If>
      <If when={mobileTab() === "time"}>
        {() => (
          <View testID={base("panel-time")} role="tabpanel" style={look.tabPanelStyle}>
            {timePanel(true, closeOverlay)}
          </View>
        )}
      </If>
    </View>
  );

  const sheetNowButton = (): JSX.Element => {
    const todayIso = getTodayDateIso();
    const disallowed = isDateTimeDisabled(todayIso, {
      minDate: props.minDate,
      maxDate: props.maxDate,
      isDateDisabled: props.isDateDisabled,
    });
    return (
      <ToneButton
        testID={base("sheet-now")}
        variant="ghost"
        size="md"
        label={look.labels.setNow}
        disabled={disallowed}
        onPress={() => {
          if (disallowed) return;
          emitValue(todayIso, getNowTimePickerParts(minuteStep(), secondStep()));
        }}
      />
    );
  };

  const sheetFooter = (): JSX.Element => (
    <View testID={base("sheet-footer-row")} style={look.sheetFooterStyle}>
      <If when={showNow()}>{() => sheetNowButton()}</If>
      <If when={!showNow()}>{() => <View style={look.sheetFooterSpacerStyle} />}</If>
      <ToneButton
        testID={base("sheet-done")}
        variant="primary"
        size="md"
        label={look.labels.done}
        onPress={closeOverlay}
      />
    </View>
  );

  const sheetBranch = (): JSX.Element => (
    <>
      {triggerElement(true)}
      <ToneSheet
        testID={base("sheet")}
        open={effectiveOpen()}
        onOpenChange={(e) => requestOpen(e.open, e.reason)}
        side="bottom"
        title={look.labels.sheetTitle}
        closeLabel={look.labels.close}
        footer={sheetFooter()}
      >
        {sheetBody()}
      </ToneSheet>
    </>
  );

  return (
    <View
      testID={props.testID}
      class={props.className ?? props.class}
      style={{ ...look.rootStyle, ...(read(props.wrapperStyle) ?? {}) }}
    >
      {props.label !== undefined && !field ? (
        <Text testID={base("label")} style={fieldLabelStyle()}>
          {required() ? `${props.label} *` : props.label}
        </Text>
      ) : null}
      <If when={useSheet()}>{() => sheetBranch()}</If>
      <If when={!useSheet()}>{() => desktopBranch()}</If>
      {showInlineError() ? (
        <View testID={base("error")} role="alert" style={look.errorRowStyle}>
          <ToneIcon name="circle-alert" size={12} tint={toneColor("tone-danger-ink")} />
          <Text style={fieldErrorStyle()}>{errorMessage()}</Text>
        </View>
      ) : props.description !== undefined && !field ? (
        <Text testID={base("description")} style={fieldDescriptionStyle()}>
          {props.description}
        </Text>
      ) : null}
    </View>
  );
}

export type DateTimePickerProps = ToneDateTimePickerProps;
export const DateTimePicker = ToneDateTimePicker;
export default ToneDateTimePicker;
