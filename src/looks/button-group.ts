/**
 * Button group look: Tone's `ToneButtonGroup` on NSH Views.
 *
 * Attached (default): one raised opaque paper host (`tone-bg-card`, 1pt
 * `tone-border`, `radii.md` 10pt continuous corners, 4pt padding,
 * `shadowXs`) holding buttons as compact pills with hairline
 * `tone-border-strong` dividers (vertical 1×16 with 2pt side margins,
 * horizontal 1pt with 8pt side and 2pt vertical margins, 110ms opacity
 * transition). Non-attached: a spaced row/column (`gap: 6`) with no host
 * chrome. Orientation horizontal (default) / vertical.
 */
import type { ViewStyle } from "nsh";
import { read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";

export type ToneButtonGroupOrientation = "horizontal" | "vertical";

export interface ButtonGroupLookOptions {
  attached?: Live<boolean | undefined>;
  orientation?: Live<ToneButtonGroupOrientation | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export function buttonGroupLook(options: ButtonGroupLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const attached = () => read(options.attached, true) !== false;
  const orientation = (): ToneButtonGroupOrientation => read(options.orientation, "horizontal");

  return {
    get groupStyle(): ViewStyle {
      const vertical = orientation() === "vertical";
      const base: ViewStyle = {
        position: "relative",
        alignSelf: "flex-start",
        flexDirection: vertical ? "column" : "row",
        alignItems: vertical ? "stretch" : "center",
        overflow: "visible",
        ...(attached()
          ? {
              padding: 4,
              borderWidth: 1,
              borderColor: toneColor("tone-border"),
              borderRadius: m().radii.md,
              borderCurve: "continuous",
              backgroundColor: toneColor("tone-bg-card"),
              boxShadow: toneFinishes().elevation.shadowXs,
            }
          : {
              gap: 6,
            }),
      };
      return { ...base, ...(read(options.style) ?? {}) };
    },
    dividerStyle(orientationValue: ToneButtonGroupOrientation, hidden: boolean): ViewStyle {
      const vertical = orientationValue === "vertical";
      return {
        ...(vertical
          ? { alignSelf: "stretch", height: 1, marginVertical: 2, marginHorizontal: 8 }
          : { width: 1, height: 16, marginHorizontal: 2 }),
        flexShrink: 0,
        backgroundColor: toneColor("tone-border-strong"),
        opacity: hidden ? 0 : 1,
        pointerEvents: "none",
        ...transitionStyle(axis, "opacity", { durationMs: 110 }),
      };
    },
  };
}
