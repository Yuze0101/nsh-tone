/**
 * Calendar look: Tone paper card + token-class grid for `nsh/base` `Calendar`.
 *
 * Base `Calendar` owns months, views, keyboard, selection, ranges and
 * disabled dates and styles only through classes/styles; `calendarLook`
 * supplies the card frame, spacing, typography, day/toggle item recipe with
 * selected / today / outside / disabled / focus / range states, and the
 * weekday text class. All colours come from tone token utility classes and
 * finishes, never literals.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, toneFinishes, useLookAxis, type Live } from "./common";

export type ToneCalendarVariant = "card" | "plain";

export interface CalendarLookOptions {
  /** `card` (default): paper surface with hairline, 16pt radius and card shadow; `plain`: no frame for popovers. */
  variant?: Live<ToneCalendarVariant | undefined>;
  /** Range mode recipe: soft middle band classes, square middle cells. */
  range?: Live<boolean | undefined>;
  /** Months side by side: widens the default frame to fit them (default 1). */
  months?: Live<number | undefined>;
  /** Extra root style. */
  style?: Live<ViewStyle | undefined>;
}

const ITEM_BASE =
  "group items-center justify-center rounded-md transition-colors motion-reduce:transition-none enabled:hover:bg-tone-bg-hover active:bg-tone-bg-active disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tone-control-accent text-tone-ink aria-selected:bg-tone-primary aria-selected:text-tone-ink-on-primary data-outside:text-tone-ink-faint";

const ITEM_RANGE =
  "data-range-middle:bg-tone-bg-selected data-range-middle:text-tone-ink data-range-middle:rounded-none data-range-preview-middle:bg-tone-bg-hover data-range-preview-middle:rounded-none data-range-preview-end:bg-tone-bg-hover";

/** Tone calendar look for `ToneCalendar` wrapping `nsh/base` `Calendar`. */
export function calendarLook(options: CalendarLookOptions = {}) {
  const axis = useLookAxis();
  const variant = () => (read(options.variant, "card") as ToneCalendarVariant);
  const range = () => !!read(options.range);
  const width = () => 304 + 286 * (Math.max(1, Math.floor(Number(read(options.months, 1) ?? 1))) - 1);
  const m = () => axis.metrics();

  return {
    get style(): ViewStyle {
      if (variant() === "plain") {
        return {
          width: width(),
          alignSelf: "flex-start",
          gap: 8,
          backgroundColor: "transparent",
          borderWidth: 0,
          borderRadius: 0,
          padding: 0,
          ...read(options.style),
        };
      }
      return {
        width: width(),
        alignSelf: "flex-start",
        gap: 8,
        padding: 12,
        backgroundColor: toneColor("tone-bg-card"),
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        borderRadius: m().radii.lg,
        borderCurve: "continuous",
        boxShadow: toneFinishes().elevation.shadowCard,
        ...read(options.style),
      };
    },
    get headerStyle(): ViewStyle {
      return { gap: 4 };
    },
    get bodyStyle(): ViewStyle {
      return { gap: 8 };
    },
    get monthStyle(): ViewStyle {
      return { flexGrow: 1, flexBasis: 0, gap: 2 };
    },
    get rowStyle(): ViewStyle {
      return { gap: 2 };
    },
    get itemStyle(): TextStyle {
      return {
        height: 36,
        minWidth: 32,
        paddingHorizontal: 4,
        fontSize: m().text.sm,
        fontWeight: 500,
        lineHeight: 18,
      };
    },
    get itemClass(): string {
      return range() ? `${ITEM_BASE} ${ITEM_RANGE}` : ITEM_BASE;
    },
    /** Weekday header labels: 12pt medium muted ink. */
    get weekdayClass(): string {
      return "text-xs font-medium text-tone-ink-muted";
    },
    /** Today's small accent dot under the date number. */
    get todayDotClass(): string {
      return "h-1 w-1 rounded-full bg-tone-accent";
    },
    /** Root controls hints (kept for parity with other looks). */
    get dayTextClass(): string {
      return "";
    },
  };
}
