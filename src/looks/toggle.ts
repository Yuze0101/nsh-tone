/**
 * Toggle look: Tone's on/off button for toolbars and view switches.
 *
 * Variants: `ghost` (bare while off, selected fill while on) and `outline`
 * (raised paper while off). Sizes: sm / md / lg — compact with a pointer
 * (28 / 32 / 38pt), roomier on touch (32 / 36 / 42pt with 44pt hit slop);
 * square when icon-only, padded at the sides when carrying a label. Off ink
 * is muted, on ink is primary; disabled dims to 45%; focus uses the double
 * ring halo and presses scale to 0.98.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, hitSlopFor, pressTransition, read, toneColor, toneFinishes, useLookAxis, type Live } from "./common";

export type ToneToggleVariant = "ghost" | "outline";
export type ToneToggleSize = "sm" | "md" | "lg";
export type ToneToggleGroupOrientation = "horizontal" | "vertical";

export interface ToggleLookOptions {
  size?: Live<ToneToggleSize | undefined>;
  variant?: Live<ToneToggleVariant | undefined>;
  /** Current pressed state (suppresses hover on the on-state). */
  pressed?: Live<boolean | undefined>;
  /** The toggle carries a text label (padded at its sides) instead of being square. */
  text?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  /** More style (margin, flex, width), over the look's. */
  style?: Live<ViewStyle | undefined>;
}

interface ToggleDimensions {
  height: number;
  pad: number;
  font: number;
  icon: number;
  radius: number;
  gap: number;
}

function dimensions(axis: ReturnType<typeof useLookAxis>, size: ToneToggleSize): ToggleDimensions {
  const m = axis.metrics();
  const pointer = axis.pointer;
  const base = size === "sm" ? m.controlHSm : size === "lg" ? m.controlHLg : m.controlHMd;
  return {
    height: pointer ? base - 4 : base,
    pad: pointer ? (size === "sm" ? 8 : size === "lg" ? 14 : 10) : size === "sm" ? 10 : size === "lg" ? 16 : 12,
    font: size === "sm" ? m.text.sm : size === "lg" ? m.text.base : m.text.caption,
    icon: size === "sm" ? 14 : size === "lg" ? 18 : 15,
    radius: size === "lg" ? m.radii.md : m.radii.sm,
    gap: pointer ? 6 : 8,
  };
}

/** Props spreadable on `nsh/base` `Toggle`. */
export function toggleLook(options: ToggleLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => (read(options.size) ?? "md") as ToneToggleSize;
  const variant = () => (read(options.variant) ?? "ghost") as ToneToggleVariant;
  const text = () => !!read(options.text);
  const disabled = () => !!read(options.disabled);
  const on = () => !!read(options.pressed);
  const dims = () => dimensions(axis, size());

  return {
    get class(): string {
      return "font-medium";
    },
    get style(): ViewStyle {
      const d = dims();
      const outline = variant() === "outline";
      return {
        height: d.height,
        minWidth: d.height,
        flexShrink: 0,
        paddingHorizontal: text() ? d.pad : 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: d.gap,
        borderRadius: d.radius,
        borderCurve: "continuous",
        borderWidth: 1,
        backgroundColor: outline ? toneColor("tone-bg-surface") : "transparent",
        borderColor: outline ? toneColor("tone-border-strong") : "transparent",
        ...(outline ? { boxShadow: toneFinishes().elevation.shadowXs } : {}),
        ...pressTransition(axis),
        ...read(options.style),
      };
    },
    get pressedStyle(): ViewStyle {
      const outline = variant() === "outline";
      return {
        backgroundColor: toneColor("tone-bg-selected"),
        borderColor: outline ? toneColor("tone-border-hover") : "transparent",
      };
    },
    get hoverStyle(): ViewStyle | undefined {
      if (disabled() || on()) return undefined;
      if (variant() === "outline") {
        return {
          backgroundColor: toneColor("tone-bg-hover"),
          borderColor: toneColor("tone-border-hover"),
        };
      }
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get activeStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return {
        backgroundColor: toneColor("tone-bg-active"),
        borderColor: variant() === "outline" ? toneColor("tone-border-hover") : "transparent",
        scale: 0.98,
      };
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get hitSlop(): number | undefined {
      return hitSlopFor(dims().height, axis);
    },
  };
}

/** Label style for a toggle: muted while off, ink while on. */
export function toggleLabel(pressed: Live<boolean | undefined>, options: ToggleLookOptions = {}): TextStyle {
  const axis = useLookAxis();
  return {
    get color() {
      return toneColor(!!read(pressed) ? "tone-ink" : "tone-ink-muted");
    },
    get fontSize() {
      return dimensions(axis, (read(options.size) ?? "md") as ToneToggleSize).font;
    },
    fontWeight: 500,
    numberOfLines: 1,
    textAlign: "center",
  };
}

/** Leading icon sizing/tint for a toggle: muted while off, ink while on. */
export function toggleGlyph(pressed: Live<boolean | undefined>, options: ToggleLookOptions = {}) {
  const axis = useLookAxis();
  return {
    get size() {
      return dimensions(axis, (read(options.size) ?? "md") as ToneToggleSize).icon;
    },
    get tint() {
      return toneColor(!!read(pressed) ? "tone-ink" : "tone-ink-muted");
    },
  };
}


export interface ToggleGroupLookOptions {
  variant?: Live<ToneToggleVariant | undefined>;
  orientation?: Live<ToneToggleGroupOrientation | undefined>;
  /** More style (margin, width), over the look's. */
  style?: Live<ViewStyle | undefined>;
}

/**
 * A toggle group's track: `ghost` (default) arranges the toggles in a recessed
 * `tone-bg-muted` pill with the `tone-border` edge, 3pt padding and 2pt gap;
 * `outline` drops the track and spaces the raised toggles 4pt apart.
 */
export function toggleGroupLook(options: ToggleGroupLookOptions = {}) {
  const axis = useLookAxis();
  return {
    get style(): ViewStyle {
      const outline = (read(options.variant) ?? "ghost") === "outline";
      const vertical = read(options.orientation) === "vertical";
      const m = axis.metrics();
      return {
        flexDirection: vertical ? "column" : "row",
        alignItems: vertical ? "stretch" : "center",
        alignSelf: "flex-start",
        gap: outline ? 4 : 2,
        ...(outline
          ? {}
          : {
              padding: 3,
              borderRadius: m.radii.md,
              borderCurve: "continuous" as const,
              borderWidth: 1,
              borderColor: toneColor("tone-border"),
              backgroundColor: toneColor("tone-bg-muted"),
            }),
        ...read(options.style),
      } as ViewStyle;
    },
  };
}
