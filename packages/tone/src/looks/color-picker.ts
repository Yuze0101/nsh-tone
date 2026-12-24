/**
 * ColorPicker look: Tone's popover color panel around the `nsh/base`
 * `ColorPicker` parts — saturation/brightness area, hue and alpha sliders,
 * channel and whole-color text fields, preview, preset swatches and the
 * optional eyedropper. Colours come only from theme tokens/finishes.
 */
import type { InputStyle, TextStyle, ViewStyle } from "nsh";
import {
  inputFocusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export interface ColorPickerLookOptions {
  disabled?: Live<boolean | undefined>;
  /** Extra style merged over the popup card surface. */
  popupStyle?: Live<ViewStyle | undefined>;
}

/** Tone color-picker panel, trigger-swatch and popup look. */
export function colorPickerLook(options: ColorPickerLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const disabled = () => !!read(options.disabled);

  const thumb = (): ViewStyle => ({
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: toneColor("tone-bg"),
    boxShadow: toneFinishes().elevation.shadowSm,
  });

  const fieldBase = (height: number, fontSize: number): InputStyle => ({
    height,
    borderRadius: m().radii.sm,
    borderWidth: 1,
    borderColor: toneColor("tone-border-control"),
    backgroundColor: toneColor("tone-bg-input"),
    color: toneColor("tone-ink"),
    placeholderColor: toneColor("tone-ink-faint"),
    fontSize,
    fontWeight: 500,
    paddingHorizontal: 6,
    ...transitionStyle(axis, "border-color, box-shadow, background-color"),
  });

  return {
    /** Popup paper card (popover surface) sized for the 262pt inner column. */
    get popupStyle(): ViewStyle {
      return {
        backgroundColor: toneColor("tone-bg-popover"),
        borderColor: toneColor("tone-border"),
        borderWidth: 1,
        borderRadius: m().radii.md,
        borderCurve: "continuous",
        padding: 12,
        gap: 10,
        width: 288,
        boxShadow: toneFinishes().elevation.shadowPopover,
        ...read(options.popupStyle),
      };
    },
    /** Entrance/exit transition carried by the base popover wrapper. */
    get popupMotionStyle(): ViewStyle {
      return {
        transitionProperty: "opacity, transform",
        transitionDuration: 160,
        transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
      };
    },
    /** Inner column of the panel: area, sliders, color row, presets. */
    get panelStyle(): ViewStyle {
      return { gap: 10 };
    },
    /** Saturation × brightness area host. */
    get areaStyle(): ViewStyle {
      return { width: "100%", height: 160, borderRadius: 8 };
    },
    /** Area gradient panel: clipped corners with a hairline. */
    get areaPanelStyle(): ViewStyle {
      return {
        borderRadius: 8,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
      };
    },
    /** Rounded thumb shared by the area and both sliders. */
    get thumbStyle(): ViewStyle {
      return thumb();
    },
    get thumbClass(): string {
      return "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tone-control-accent motion-reduce:transition-none";
    },
    get sliderRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 8 };
    },
    get channelLabelStyle(): TextStyle {
      return {
        width: 10,
        fontSize: 11,
        fontWeight: 600,
        lineHeight: 14,
        textAlign: "center",
        color: toneColor("tone-ink-muted"),
      };
    },
    get sliderStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        height: 26,
        justifyContent: "center",
        paddingHorizontal: 10,
      };
    },
    get trackStyle(): ViewStyle {
      return { height: 8, borderRadius: 4 };
    },
    /** Numeric channel field beside a slider (hue, alpha). */
    get channelFieldStyle(): InputStyle {
      return {
        ...fieldBase(26, 12),
        width: 46,
        textAlign: "right",
        fontVariant: ["tabular-nums"],
      };
    },
    get colorRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 8 };
    },
    /** Preview swatch at the start of the color row (background set from the color). */
    get previewStyle(): ViewStyle {
      return {
        width: 32,
        height: 32,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: toneColor("tone-border-control"),
        overflow: "hidden",
      };
    },
    /** Whole-color text field (format prop says how it is written). */
    get colorFieldStyle(): InputStyle {
      return {
        ...fieldBase(32, 13),
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        paddingHorizontal: 8,
        borderRadius: 8,
        fontVariant: ["tabular-nums"],
      };
    },
    get fieldHoverStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { borderColor: toneColor("tone-border-hover") };
    },
    get fieldFocusStyle(): ViewStyle {
      return {
        borderColor: toneColor("tone-control-accent"),
        boxShadow: inputFocusRing(),
      };
    },
    get eyedropperStyle(): ViewStyle {
      return {
        width: 32,
        height: 32,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 8,
        borderWidth: 1,
        borderColor: toneColor("tone-border-control"),
        backgroundColor: toneColor("tone-bg-input"),
        ...transitionStyle(axis, "border-color, background-color"),
      };
    },
    get eyedropperClass(): string {
      return "hover:bg-tone-bg-hover active:bg-tone-bg-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tone-control-accent disabled:opacity-45 motion-reduce:transition-none";
    },
    get eyedropperTint(): string {
      return disabled() ? toneColor("tone-ink-disabled") : toneColor("tone-ink-muted");
    },
    get presetsStyle(): ViewStyle {
      return { flexDirection: "row", flexWrap: "wrap", gap: 6 };
    },
    get swatchClass(): string {
      return "group";
    },
    get swatchStyle(): ViewStyle {
      return {
        width: 24,
        height: 24,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: toneColor("tone-border-control"),
      };
    },
    get swatchSelectedStyle(): ViewStyle {
      return {
        borderWidth: 2,
        borderColor: toneColor("tone-control-accent"),
      };
    },
    get swatchCheckClass(): string {
      return "opacity-0 group-selected:opacity-100";
    },
    get swatchCheckStyle(): ViewStyle {
      return { width: "100%", height: "100%", alignItems: "center", justifyContent: "center" };
    },
    get swatchCheckTint(): string {
      return toneColor("tone-ink-on-primary");
    },
    /** Checkerboard mutual colour behind alpha tracks and transparent swatches. */
    get checkerboardColor(): string {
      return toneColor("tone-border");
    },
    /** Trigger preview swatch size by field size. */
    triggerSwatchSize(size: "sm" | "md" | "lg"): number {
      return size === "sm" ? 14 : size === "lg" ? 18 : 16;
    },
    triggerSwatchStyle(size: "sm" | "md" | "lg"): ViewStyle {
      const side = size === "sm" ? 14 : size === "lg" ? 18 : 16;
      return {
        width: side,
        height: side,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: toneColor("tone-border-control"),
        overflow: "hidden",
      };
    },
  };
}
