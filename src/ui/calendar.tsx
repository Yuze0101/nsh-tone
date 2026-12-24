/**
 * ToneCalendar — Tone UI's date and range calendar on `nsh/base` `Calendar`,
 * with the look from `looks/calendar.ts`.
 *
 * The base owns the whole calendar behavior: the selected date or range,
 * shown month and views (day grid, month picker, year pager), Previous /
 * Next, weekday starts, `disabledMatcher`, hover/keyboard range preview,
 * roving focus keys, Home/End, Page Up/Down, Enter/Space picks and screen
 * reader roles/labels (ISO date labels on days). `ToneCalendar` supplies the
 * Tone paper frame (`variant="card"` / `"plain"`), default content drawing
 * (chevron arrows, weekday/month names, today dot, optional custom labels)
 * and the grid/sizing recipe.
 */
import { Text, View, type JSX, type ViewStyle } from "nsh";
import {
  Calendar,
  type CalendarEntry,
  type CalendarValue,
  type DateMatcher,
} from "nsh/base";
import {
  calendarLook,
  read,
  type Live,
  type ToneCalendarVariant,
} from "../looks";
import { ToneIcon } from "../icons";

export type { ToneCalendarVariant };
export type { CalendarEntry, CalendarValue, DateMatcher };

export const TONE_CALENDAR_WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;
export const TONE_CALENDAR_MONTHS = [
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
] as const;

export interface ToneCalendarProps {
  /** Controlled value: an ISO date `"YYYY-MM-DD"`, `[start, end]` in range mode, or `null` for none. */
  value?: CalendarValue;
  /** Initial value when uncontrolled (default none). */
  defaultValue?: CalendarValue;
  /** Month shown first when there is no value (any ISO date in it); default today's month. */
  defaultMonth?: string | null;
  /** Pick a range: first press starts it, second completes it. */
  range?: boolean;
  /** Months side by side (at least 1, default 1). */
  numberOfMonths?: number;
  /** First weekday: 0 Sunday (default) … 6 Saturday. */
  firstDayOfWeek?: number;
  /** Dates that cannot be picked (weekdays, before/after, from/to, or predicate on ISO date). */
  disabledMatcher?: DateMatcher | null;
  /** Years paged in the year view, `[start, end)` (default current year ± 50). */
  yearRange?: [number, number] | null;
  /** Frame: `card` (default paper card) or `plain` (for popovers/embeds). */
  variant?: ToneCalendarVariant;
  /** Weekday header labels starting Sunday (default `Su Mo Tu We Th Fr Sa`). */
  weekdays?: readonly string[];
  /** Month names 1–12 (default English full month names). */
  months?: readonly string[];
  /** Custom item content; Tone item cells/states still apply. */
  renderItem?: (entry: CalendarEntry) => JSX.Element;
  previousAccessibilityLabel?: string | null;
  nextAccessibilityLabel?: string | null;
  accessibilityLabel?: string;
  /** The user picked a complete value (a day, or a range's end). */
  onChange?: (event: { value: CalendarValue }) => void;
  /** Range mode: the user started a range (`[start, null]`). */
  onChangeStart?: (event: { value: CalendarValue }) => void;
  /** Extra root style merged over the look (e.g. `width`). */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  testID?: string;
}

export function toneCalendarLabel(
  list: readonly string[] | undefined,
  fallback: readonly string[],
  index: number,
): string {
  return list?.[index] ?? fallback[index] ?? String(index);
}

export interface ToneCalendarItemOptions {
  weekdays?: readonly string[];
  months?: readonly string[];
  weekdayClass: string;
  todayDotClass: string;
  /** Single-month header: wrap Previous/Next icons in a 68pt content area so the two toggles pair in the middle. */
  pairHeaderArrows: boolean;
}

/**
 * ToneCalendar / ToneDatePicker default item drawing shared by both
 * components: chevron arrows, short weekdays, day digits with today's dot and
 * month/year names. Item state colours come from the item's classes; content
 * does not set ink colour so selected/range states show through.
 */
export function toneCalendarItem(entry: CalendarEntry, options: ToneCalendarItemOptions): JSX.Element {
  const monthName = (value: number) => toneCalendarLabel(options.months, TONE_CALENDAR_MONTHS, value - 1);
  const weekdayName = (value: number) => toneCalendarLabel(options.weekdays, TONE_CALENDAR_WEEKDAYS, value);
  switch (entry.kind) {
    case "previous":
      return options.pairHeaderArrows ? (
        <View style={{ width: 68, justifyContent: "flex-start" }}>
          <ToneIcon name="chevron-right" size={16} style={{ transform: "rotate(180deg)" }} />
        </View>
      ) : (
        <ToneIcon name="chevron-right" size={16} style={{ transform: "rotate(180deg)" }} />
      );
    case "next":
      return options.pairHeaderArrows ? (
        <View style={{ width: 68, justifyContent: "flex-end" }}>
          <ToneIcon name="chevron-right" size={16} />
        </View>
      ) : (
        <ToneIcon name="chevron-right" size={16} />
      );
    case "weekday":
      return <Text class={options.weekdayClass}>{weekdayName(entry.value)}</Text>;
    case "day":
      return (
        <View style={{ alignItems: "center", justifyContent: "center", gap: 1 }}>
          <Text style={entry.today ? { fontWeight: 600 } : undefined}>{entry.value}</Text>
          {entry.today ? <View class={options.todayDotClass} /> : null}
        </View>
      );
    case "monthToggle":
    case "month":
      return <Text>{monthName(entry.value)}</Text>;
    case "yearToggle":
    case "year":
      return <Text>{entry.value}</Text>;
  }
}

/**
 * ToneCalendar: a Tone card (or plain) calendar on `nsh/base`'s `Calendar`.
 */
export function ToneCalendar(props: ToneCalendarProps) {
  const look = calendarLook({
    variant: () => props.variant ?? "card",
    range: () => !!props.range,
    months: () => props.numberOfMonths,
    style: props.style,
  });
  // The header spreads its children evenly. A single-month header pairs the
  // two toggles in the middle between two wide arrow hit areas (68pt of
  // content inside the 4pt item padding); multi-month headers keep their
  // natural arrows so each month's title stays nearer its own month.
  const multiMonth = (props.numberOfMonths ?? 1) > 1;

  const drawItem = (entry: CalendarEntry): JSX.Element =>
    toneCalendarItem(entry, {
      weekdays: props.weekdays,
      months: props.months,
      weekdayClass: look.weekdayClass,
      todayDotClass: look.todayDotClass,
      pairHeaderArrows: !multiMonth,
    });

  return (
    <Calendar
      testID={props.testID}
      class={props.class}
      style={look.style}
      headerStyle={look.headerStyle}
      bodyStyle={look.bodyStyle}
      monthStyle={look.monthStyle}
      rowStyle={look.rowStyle}
      itemStyle={look.itemStyle}
      itemClass={look.itemClass}
      value={props.value}
      defaultValue={props.defaultValue}
      defaultMonth={props.defaultMonth}
      range={!!props.range}
      numberOfMonths={props.numberOfMonths}
      firstDayOfWeek={props.firstDayOfWeek}
      disabledMatcher={props.disabledMatcher}
      yearRange={props.yearRange}
      previousAccessibilityLabel={props.previousAccessibilityLabel ?? "Previous month"}
      nextAccessibilityLabel={props.nextAccessibilityLabel ?? "Next month"}
      accessibilityLabel={props.accessibilityLabel}
      renderItem={props.renderItem ?? drawItem}
      onChange={props.onChange}
      onChangeStart={props.onChangeStart}
    />
  );
}

export default ToneCalendar;
