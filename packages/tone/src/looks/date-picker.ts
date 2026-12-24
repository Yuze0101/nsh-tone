/**
 * DatePicker look: popup surface, preset column, time field and clear button
 * for `ToneDatePicker` on `nsh/base` `DatePicker`.
 *
 * The trigger well comes from `pickerLook`; the embedded calendar reuses
 * `calendarLook` in `plain` mode. This module supplies the floating popup
 * paper, preset buttons, time row well/segments and the absolute clear
 * button placement, all from token classes/tokens with no colour literals.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";

export type ToneDatePickerSize = "sm" | "md" | "lg";

export interface DatePickerLookOptions {
  size?: Live<ToneDatePickerSize | undefined>;
  presets?: boolean;
  /** Extra popup style. */
  popupStyle?: Live<ViewStyle | undefined>;
}

function triggerHeight(size: ToneDatePickerSize): number {
  return size === "sm" ? 32 : size === "lg" ? 42 : 36;
}

/** Tone date-picker surface/preset/time/clear look for `ToneDatePicker`. */
export function datePickerLook(options: DatePickerLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => (read(options.size, "md") as ToneDatePickerSize);
  const m = () => axis.metrics();

  return {
    /** Trigger height by size (sm 32 / md 36 / lg 42). */
    get triggerHeight(): number {
      return triggerHeight(size());
    },
    /** Floating popup paper: 12pt padding, 10pt radius, hairline and popover shadow. */
    get popupStyle(): ViewStyle {
      return {
        backgroundColor: toneColor("tone-bg-popover"),
        borderColor: toneColor("tone-border"),
        borderWidth: 1,
        borderRadius: m().radii.md,
        borderCurve: "continuous",
        padding: 12,
        gap: 8,
        boxShadow: toneFinishes().elevation.shadowPopover,
        ...read(options.popupStyle),
      };
    },
    /** Content row: presets beside the calendar (and time). */
    get contentStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "flex-start", justifyContent: "center", gap: 12 };
    },
    get presetsStyle(): ViewStyle {
      return { width: 148, flexDirection: "column", gap: 2, paddingTop: 2 };
    },
    get presetClass(): string {
      return "items-start rounded-md text-tone-ink transition-colors motion-reduce:transition-none enabled:hover:bg-tone-bg-hover active:bg-tone-bg-active disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-tone-control-accent";
    },
    get presetStyle(): TextStyle {
      return {
        alignSelf: "stretch",
        gap: 2,
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderRadius: 8,
        fontSize: m().text.sm,
        fontWeight: 500,
        lineHeight: 18,
      };
    },
    get presetDescriptionClass(): string {
      return "text-tone-ink-muted";
    },
    get presetDescriptionStyle(): TextStyle {
      return { fontSize: m().text.xs, fontWeight: 400, lineHeight: 16 };
    },
    /** Time row under the calendar (the base row is flex-row items-center justify-between). */
    get timeStyle(): ViewStyle {
      return { marginTop: 4, gap: 8 };
    },
    get timeLabelClass(): string {
      return "text-xs font-medium text-tone-ink-muted";
    },
    /** Time field well around the segments. */
    get timeFieldStyle(): ViewStyle {
      return {
        height: 30,
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
        paddingHorizontal: 6,
        borderRadius: 8,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border-control"),
        backgroundColor: toneColor("tone-bg-input"),
        boxShadow: toneFinishes().elevation.inputTrough,
        ...transitionStyle(axis, "border-color, box-shadow, background-color"),
      };
    },
    /** Time segments: tabular 13pt, primary pill while the field edits them. */
    get segmentClass(): string {
      return "group items-center justify-center rounded-sm focus:bg-tone-primary disabled:opacity-45";
    },
    get segmentStyle(): TextStyle {
      return {
        minWidth: 20,
        height: 22,
        paddingHorizontal: 3,
      };
    },
    /** Segment label: ink normally, on-primary while its segment is the focused/selected one. */
    get segmentTextClass(): string {
      return "text-tone-ink group-focus:text-tone-ink-on-primary";
    },
    get segmentTextStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 500,
        lineHeight: 18,
        textAlign: "center",
        fontVariant: ["tabular-nums"],
      };
    },
    get separatorStyle(): TextStyle {
      return { fontSize: m().text.sm, fontWeight: 500, lineHeight: 18, color: toneColor("tone-ink-muted") };
    },
    /** Clear button placed over the trigger's trailing padding. */
    get clearButtonStyle(): ViewStyle {
      const h = triggerHeight(size());
      return {
        position: "absolute",
        end: 8,
        top: (h - 22) / 2,
        width: 22,
        height: 22,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 11,
      };
    },
    get clearButtonClass(): string {
      return "transition-colors motion-reduce:transition-none enabled:hover:bg-tone-bg-hover active:bg-tone-bg-active disabled:opacity-45";
    },
  };
}
