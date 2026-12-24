/**
 * ToneDatePicker — Tone UI's date, date-range and date-time picker on
 * `nsh/base` `DatePicker`, with the looks from `looks/date-picker.ts`,
 * `looks/calendar.ts` and `pickerLook`.
 *
 * The base owns the behavior: the popup at the trigger (or a sheet on touch
 * screens) with presets, the calendar (months, views, range starts/ends,
 * disabled dates, keyboard), the time field, Apply/Cancel footer slots, the
 * controlled value/open state, cleanable clear button, Delete/Backspace,
 * Return, Escape and the combobox trigger semantics. Tone adds:
 * the recessed field trigger (calendar icon, formatted value/placeholder,
 * chevron, sizes, hover/focus/disabled/invalid tokens), label/description/
 * error framing, Tone's calendar drawing/states (card-less inside the popup),
 * popover paper surface, preset buttons, time-field well/segments, clear
 * button placement and bilingual-friendly visible date formatting.
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import {
  DatePicker,
  type CalendarEntry,
  type DatePickerValue,
  type DateRangePreset,
  type DateMatcher,
  type HourCycle,
  type OpenChangeReason,
  type TimeFieldSegmentEntry,
  type TimePrecision,
} from "nsh/base";
import {
  calendarLook,
  datePickerLook,
  fieldDescriptionStyle,
  fieldErrorStyle,
  fieldLabelStyle,
  pickerLook,
  read,
  toneColor,
  type Live,
  type ToneDatePickerSize,
} from "../looks";
import { ToneIcon } from "../icons";
import { toneCalendarItem } from "./calendar";

export type { DatePickerValue };
export type ToneDatePickerValue = DatePickerValue;
export type ToneDatePreset = DateRangePreset;
export type { DateMatcher, HourCycle, OpenChangeReason, TimeFieldSegmentEntry, TimePrecision };
export type { ToneDatePickerSize };

export type ToneDatePickerPresentation = "auto" | "popover" | "sheet";
export type ToneDatePickerPlacement = "top" | "bottom" | "left" | "right";
export type ToneDatePickerAlign = "start" | "center" | "end";

export interface ToneDatePickerProps {
  /** Controlled value: ISO date, ISO date-time, `[start, end]` range, or `null`. */
  value?: DatePickerValue;
  /** Initial value when uncontrolled (default `null`). */
  defaultValue?: DatePickerValue;
  /** Pick a range: first press starts it (`onChangeStart`), second completes it (`onChange`). */
  range?: boolean;
  /** Controlled popup open state; without it the picker keeps its own. */
  open?: boolean | null;
  /** Open at first while uncontrolled. */
  defaultOpen?: boolean;
  /** The picker does not open, takes no presses or focus and dims. */
  disabled?: boolean;
  /** Visible label above the field; `required` appends ` *`. */
  label?: string;
  /** Help line under the field (replaced visually by the error when invalid). */
  description?: string;
  /** Error message (string) or invalid flag (true); marks the field invalid. */
  error?: string | boolean | null;
  /** Marks the field invalid independently of `error`. */
  invalid?: boolean;
  /** Shows a required star after `label`. */
  required?: boolean;
  /** sm 32pt / md 36pt (default) / lg 42pt. */
  size?: ToneDatePickerSize;
  /** Shown while there is no value (default "Pick a date", or "Pick a date range" with `range`, "Pick a date and time" with `timePrecision`). */
  placeholder?: string;
  /** Custom visible trigger text for the current value (defaults to "Oct 15, 2026" / "Oct 6, 2026 – Oct 14, 2026" / "Oct 15, 2026 09:30"). */
  formatValue?: (value: DatePickerValue) => string;
  /** Screen-reader value format (`chrono` format; base default `"%Y/%m/%d"`, with time at `timePrecision`). */
  dateFormat?: string | null;
  /** Edit the time of day too down to this precision (single date only); a time row appears under the calendar. */
  timePrecision?: TimePrecision | null;
  /** Hour cycle of the time field (default `"h23"`). */
  hourCycle?: HourCycle;
  /** Time a picked date gets before the user edits the time (default `"00:00"`). */
  defaultTime?: string | null;
  /** Month the calendar opens on while there is no value (any ISO date in it; default today's month). */
  defaultMonth?: string | null;
  /** Show a clear button while there is a value (also Delete/Backspace on the trigger). */
  cleanable?: boolean;
  /** Buttons beside the calendar that set the value and close the popup. */
  presets?: DateRangePreset[];
  /** Months side by side in the calendar (at least 1, default 1). */
  numberOfMonths?: number;
  /** First weekday: 0 Sunday (default) … 6 Saturday. */
  firstDayOfWeek?: number;
  /** Dates that cannot be picked (weekdays, before/after, from/to or predicate on an ISO date). */
  disabledMatcher?: DateMatcher | null;
  /** Years paged in the year view, `[start, end)`. */
  yearRange?: [number, number] | null;
  /** Weekday header labels starting Sunday (default `Su Mo Tu We Th Fr Sa`). */
  weekdays?: readonly string[];
  /** Month names 1–12 (default English full month names). */
  months?: readonly string[];
  /** Custom calendar item content; Tone calendar item cells/states still apply. */
  renderItem?: (entry: CalendarEntry) => JSX.Element;
  previousAccessibilityLabel?: string | null;
  nextAccessibilityLabel?: string | null;
  /** How the calendar presents: `"auto"` (desktop popup, touch sheet default), `"popover"` or `"sheet"`. */
  presentation?: ToneDatePickerPresentation;
  /** Popup side of the trigger (default `"bottom"`). */
  placement?: ToneDatePickerPlacement;
  /** Popup alignment along that side (default `"start"`). */
  align?: ToneDatePickerAlign;
  /** Gap between trigger and popup (default `4`). */
  offset?: number;
  /** Distance kept from safe-area edges (default `8`). */
  margin?: number;
  /** App content above presets/calendar in the popup (e.g. a heading or typed fields). */
  header?: JSX.Element;
  /** App content below presets/calendar/time in the popup (e.g. Cancel / Apply). */
  footer?: JSX.Element;
  /** Replace the default field trigger entirely (Tone's trigger look is not applied then; label/error frame remains). */
  trigger?: JSX.Element;
  /** Custom clear-button content (default an `x` ToneIcon). */
  clearButton?: JSX.Element;
  clearButtonAccessibilityLabel?: string | null;
  /** Time row label (default a muted "Time" Text). */
  timeLabel?: JSX.Element;
  /** Reader name for the time field (default `"Time"`). */
  timeAccessibilityLabel?: string | null;
  /** Custom time segment drawing; `focus:`/`disabled:` styling still comes from the segment classes. */
  renderSegment?: (segment: TimeFieldSegmentEntry) => JSX.Element;
  /** Reader name for the trigger (default `label`, then "Date"/"Date range"/"Date and time"). */
  accessibilityLabel?: string | null;
  /** The user changed the value (a day, a range's end, a preset, the time or the clear button). */
  onChange?: (event: { value: DatePickerValue }) => void;
  /** With `range`, the user started a range (`[start, null]`). */
  onChangeStart?: (event: { value: DatePickerValue }) => void;
  /** The popup opened or closed, with why; follow with `open` when controlled. */
  onOpenChange?: (event: { open: boolean; reason: OpenChangeReason }) => void;
  /** The popup is shown. */
  onOpen?: () => void;
  /** The popup is gone. */
  onClose?: () => void;
  /** The user tried to close without a choice (Escape, outside press, backdrop). */
  onCancel?: () => void;
  /** Root testID; default trigger `${testID}-trigger`, value `${testID}-value`, label `${testID}-label`, clear `${testID}-clear`, error `${testID}-error`, description `${testID}-description`. */
  testID?: string;
  /** Extra style on the outer label/field/help wrapper. */
  wrapperStyle?: Live<ViewStyle | undefined>;
  /** Extra style merged over the trigger frame (when using the default trigger). */
  style?: Live<ViewStyle | undefined>;
  /** Extra trigger style equivalent to `style` (merged before `style`). */
  triggerStyle?: Live<ViewStyle | undefined>;
  /** Extra style merged over the popup surface. */
  popupStyle?: Live<ViewStyle | undefined>;
  /** Extra style merged over the embedded calendar wrapper. */
  calendarStyle?: Live<ViewStyle | undefined>;
  /** Extra classes on the default trigger. */
  class?: string;
}

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?$/;

function partLabel(iso: string): string {
  const match = ISO_PATTERN.exec(iso);
  if (!match) return iso;
  const[, year, month, day, hour, minute, second] = match;
  const name = SHORT_MONTHS[Number(month) - 1] ?? month;
  let label = `${name} ${Number(day)}, ${year}`;
  if (hour !== undefined) {
    label += ` ${hour}:${minute}${second !== undefined ? `:${second}` : ""}`;
  }
  return label;
}

/**
 * Default visible trigger formatting for a DatePicker value: "Oct 15, 2026",
 * "Oct 15, 2026 09:30", "Oct 6, 2026 – Oct 14, 2026", a half range as
 * "Oct 6, 2026 –", or the placeholder while empty.
 */
export function formatToneDateValue(
  value: DatePickerValue,
  placeholder = "Pick a date",
): string {
  if (value == null) return placeholder;
  if (Array.isArray(value)) {
    const [start, end] = value;
    if (start == null && end == null) return placeholder;
    if (start != null && end == null) return `${partLabel(start)} –`;
    if (start == null && end != null) return `– ${partLabel(end)}`;
    return `${partLabel(start!)} – ${partLabel(end!)}`;
  }
  return partLabel(value);
}

/**
 * ToneDatePicker: Tone field + floating calendar/time popup wrapping
 * `nsh/base` `DatePicker`.
 */
export function ToneDatePicker(props: ToneDatePickerProps) {
  const internalValue = signal<DatePickerValue>(props.defaultValue ?? null);
  const internalOpen = signal(props.defaultOpen === true);
  const current = (): DatePickerValue => (props.value !== undefined ? props.value : internalValue());
  const open = () => (props.open !== undefined ? props.open === true : internalOpen());
  const disabled = () => !!props.disabled;
  const size = () => props.size ?? "md";
  const invalid = () => {
    if (props.invalid) return true;
    if (props.error === true) return true;
    return typeof props.error === "string" && props.error.length > 0;
  };
  const errorMessage = () => (typeof props.error === "string" && props.error.length > 0 ? props.error : undefined);
  const hasAny = () => {
    const v = current();
    return v != null && !(Array.isArray(v) && v[0] == null && v[1] == null);
  };
  const defaultPlaceholder = () =>
    props.range ? "Pick a date range" : props.timePrecision ? "Pick a date and time" : "Pick a date";
  const displayText = () => {
    const v = current();
    if (props.formatValue) return props.formatValue(v);
    return formatToneDateValue(v, props.placeholder ?? defaultPlaceholder());
  };
  const accessibleName = () => {
    if (props.accessibilityLabel != null) return props.accessibilityLabel;
    if (props.label !== undefined) return props.label;
    return props.range ? "Date range" : props.timePrecision ? "Date and time" : "Date";
  };

  const picker = pickerLook({
    open,
    invalid,
    disabled,
    size,
    style: () => ({
      paddingEnd: props.cleanable ? 48 : 12,
      ...(read(props.triggerStyle) ?? {}),
    }),
  });
  const dpLook = datePickerLook({
    size,
    presets: (props.presets?.length ?? 0) > 0,
    popupStyle: props.popupStyle,
  });
  // The popup supplies the paper padding around the calendar: size the plain
  // calendar to the same 278pt inner grid as a ToneCalendar card (38×36
  // cells; each extra month adds 278 + 8pt body gap). `calendarStyle` wins.
  const calendarWidth = () =>
    278 + 286 * (Math.max(1, Math.floor(Number(props.numberOfMonths ?? 1))) - 1);
  const calLook = calendarLook({
    variant: "plain",
    range: () => !!props.range,
    months: () => props.numberOfMonths,
    style: () => ({ width: calendarWidth(), ...(read(props.calendarStyle) ?? {}) }),
  });
  const multiMonth = (props.numberOfMonths ?? 1) > 1;
  const drawSegment = (segment: TimeFieldSegmentEntry): JSX.Element => (
    <Text
      testID={props.testID ? `${props.testID}-segment-${segment.segment}` : undefined}
      class={dpLook.segmentTextClass}
      style={dpLook.segmentTextStyle}
    >
      {segment.label}
    </Text>
  );

  const drawItem = (entry: CalendarEntry): JSX.Element =>
    toneCalendarItem(entry, {
      weekdays: props.weekdays,
      months: props.months,
      weekdayClass: calLook.weekdayClass,
      todayDotClass: calLook.todayDotClass,
      pairHeaderArrows: !multiMonth,
    });

  const iconSize = () => (size() === "sm" ? 14 : size() === "lg" ? 18 : 16);
  const valueFontSize = () => (size() === "sm" ? 13 : size() === "lg" ? 15 : 14);
  const trigger = props.trigger ?? (
    <View
      testID={props.testID ? `${props.testID}-trigger` : undefined}
      {...picker}
      class={[props.class, picker.class].filter(Boolean).join(" ")}
      style={{
        ...picker.style,
        width: "100%",
        justifyContent: "space-between",
        ...(read(props.style) ?? {}),
      }}
    >
      <ToneIcon
        name="calendar"
        size={iconSize()}
        tint={toneColor(disabled() ? "tone-ink-disabled" : "tone-ink-muted")}
      />
      <Text
        testID={props.testID ? `${props.testID}-value` : undefined}
        style={{
          flexGrow: 1,
          flexShrink: 1,
          fontSize: valueFontSize(),
          color: toneColor(hasAny() ? "tone-ink" : "tone-ink-faint"),
          numberOfLines: 1,
        }}
      >
        {displayText()}
      </Text>
      <ToneIcon
        name="chevron-down"
        size={iconSize()}
        tint={toneColor(disabled() ? "tone-ink-disabled" : "tone-ink-muted")}
        style={{
          transform: open() ? "rotate(180deg)" : "rotate(0deg)",
          transitionProperty: "transform",
          transitionDuration: 160,
        }}
      />
    </View>
  );

  const handleChange = (event: { value: DatePickerValue }) => {
    if (props.value === undefined) internalValue.set(event.value);
    props.onChange?.(event);
  };
  const handleChangeStart = (event: { value: DatePickerValue }) => {
    if (props.value === undefined) internalValue.set(event.value);
    props.onChangeStart?.(event);
  };

  return (
    <View
      testID={props.testID}
      style={{ gap: 6, ...(read(props.wrapperStyle) ?? {}) }}
    >
      {props.label !== undefined ? (
        <Text testID={props.testID ? `${props.testID}-label` : undefined} style={fieldLabelStyle()}>
          {props.required ? `${props.label} *` : props.label}
        </Text>
      ) : null}
      <DatePicker
        value={current()}
        range={!!props.range}
        open={props.open}
        defaultOpen={props.defaultOpen}
        onOpenChange={(event) => {
          if (props.open === undefined) internalOpen.set(event.open);
          props.onOpenChange?.(event);
        }}
        onOpen={props.onOpen}
        onClose={props.onClose}
        onCancel={props.onCancel}
        disabled={disabled()}
        accessibilityLabel={accessibleName()}
        dateFormat={props.dateFormat}
        timePrecision={props.timePrecision}
        hourCycle={props.hourCycle}
        defaultTime={props.defaultTime}
        defaultMonth={props.defaultMonth}
        cleanable={props.cleanable}
        presets={props.presets}
        numberOfMonths={props.numberOfMonths}
        firstDayOfWeek={props.firstDayOfWeek}
        disabledMatcher={props.disabledMatcher}
        yearRange={props.yearRange}
        presentation={props.presentation}
        placement={props.placement ?? "bottom"}
        align={props.align ?? "start"}
        offset={props.offset ?? 4}
        margin={props.margin ?? 8}
        popupStyle={dpLook.popupStyle}
        popupStartingStyle={{ opacity: 0 }}
        popupEndingStyle={{ opacity: 0 }}
        backdropStyle={{ backgroundColor: toneColor("tone-scrim") }}
        contentStyle={dpLook.contentStyle}
        presetsStyle={dpLook.presetsStyle}
        presetClass={dpLook.presetClass}
        presetStyle={dpLook.presetStyle}
        presetDescriptionClass={dpLook.presetDescriptionClass}
        presetDescriptionStyle={dpLook.presetDescriptionStyle}
        calendarStyle={calLook.style}
        headerStyle={calLook.headerStyle}
        bodyStyle={calLook.bodyStyle}
        monthStyle={calLook.monthStyle}
        rowStyle={calLook.rowStyle}
        itemStyle={calLook.itemStyle}
        itemClass={calLook.itemClass}
        previousAccessibilityLabel={props.previousAccessibilityLabel ?? "Previous month"}
        nextAccessibilityLabel={props.nextAccessibilityLabel ?? "Next month"}
        renderItem={props.renderItem ?? drawItem}
        timeStyle={{ ...dpLook.timeStyle, width: calendarWidth() }}
        timeLabel={props.timeLabel ?? <Text class={dpLook.timeLabelClass}>Time</Text>}
        timeFieldStyle={dpLook.timeFieldStyle}
        timeAccessibilityLabel={props.timeAccessibilityLabel ?? "Time"}
        segmentClass={dpLook.segmentClass}
        segmentStyle={dpLook.segmentStyle}
        separatorStyle={dpLook.separatorStyle}
        renderSegment={props.renderSegment ?? drawSegment}
        clearButtonClass={dpLook.clearButtonClass}
        clearButtonStyle={dpLook.clearButtonStyle}
        clearButton={
          props.clearButton ?? (
            <View testID={props.testID ? `${props.testID}-clear` : undefined}>
              <ToneIcon
                name="x"
                size={14}
                tint={toneColor(disabled() ? "tone-ink-disabled" : "tone-ink-faint")}
              />
            </View>
          )
        }
        clearButtonAccessibilityLabel={props.clearButtonAccessibilityLabel ?? "Clear date"}
        trigger={trigger}
        header={props.header}
        footer={props.footer}
        onChange={handleChange}
        onChangeStart={handleChangeStart}
      />
      {errorMessage() ? (
        <View
          testID={props.testID ? `${props.testID}-error` : undefined}
          role="alert"
          style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
        >
          <ToneIcon name="circle-alert" size={12} tint={toneColor("tone-danger-ink")} />
          <Text style={fieldErrorStyle()}>{errorMessage()}</Text>
        </View>
      ) : props.description ? (
        <Text testID={props.testID ? `${props.testID}-description` : undefined} style={fieldDescriptionStyle()}>
          {props.description}
        </Text>
      ) : null}
    </View>
  );
}

export default ToneDatePicker;
