/**
 * Segmented-control look: Tone's pill switcher for mutually exclusive choices.
 *
 * Two variants: `floating` (default; transparent host with a solid-paper active
 * capsule that travels between segments) and `track` (`tone-control-track`
 * recessed trough with `inputTrough` shadow and 4pt inset). Sizes sm / md / lg
 * are 32 / 36 / 42pt tall with 13 / 14 / 15pt semibold labels (500 inactive,
 * 600 active; hover rises to ink). Pointer platforms pad 12 / 16 / 20pt at the
 * sides, touch 10 / 12 / 16pt with vertical hit slop to the 44pt floor. One
 * active segment is a `role="radio"` inside the `role="radiogroup"` host with
 * a double-ring focus halo; disabled segments and the disabled group dim to
 * 45%. Overflowing rows scroll horizontally with NSH's native 12pt fading
 * edges on whichever side has more content.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";

export type ToneSegmentedSize = "sm" | "md" | "lg";
export type ToneSegmentedVariant = "floating" | "track";

export interface SegmentedControlLookOptions {
  size?: Live<ToneSegmentedSize | undefined>;
  variant?: Live<ToneSegmentedVariant | undefined>;
  fullWidth?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  /** More style (margin, width), over the look's. */
  style?: Live<ViewStyle | undefined>;
}

export interface SegmentedItemState {
  /** This segment is the selected option. */
  active: boolean;
  /** Disabled by its own option or by the disabled group. */
  disabled: boolean;
  /** The whole group is disabled (the root dims once, not each segment). */
  rootDisabled?: boolean;
  /** The pointer is over this enabled, inactive segment (label rises to ink). */
  hovered?: boolean;
}

export interface SegmentedDimensions {
  height: number;
  pad: number;
  font: number;
  icon: number;
  gap: number;
}

function dimensions(axis: ReturnType<typeof useLookAxis>, size: ToneSegmentedSize): SegmentedDimensions {
  const m = axis.metrics();
  const pointer = axis.pointer;
  const base = size === "sm" ? m.controlHSm : size === "lg" ? m.controlHLg : m.controlHMd;
  return {
    height: base,
    pad: pointer ? (size === "sm" ? 12 : size === "lg" ? 20 : 16) : size === "sm" ? 10 : size === "lg" ? 16 : 12,
    font: size === "sm" ? m.text.sm : size === "lg" ? m.text.base : m.text.caption,
    icon: size === "sm" ? 14 : size === "lg" ? 16 : 15,
    gap: 6,
  };
}

/** The physical spring shared by the active capsule while it travels. */
export const SEGMENTED_PILL_SPRING = { type: "spring", stiffness: 380, damping: 39 } as const;

export function segmentedControlLook(options: SegmentedControlLookOptions = {}) {
  const axis = useLookAxis();
  const size = () => (read(options.size) ?? "sm") as ToneSegmentedSize;
  const variant = () => (read(options.variant) ?? "floating") as ToneSegmentedVariant;
  const fullWidth = () => !!read(options.fullWidth);
  const disabled = () => !!read(options.disabled);
  const dims = () => dimensions(axis, size());

  return {
    /** The host view (a horizontal `Scroll`): trough or floating, radius and disabled dim. */
    get rootStyle(): ViewStyle {
      const track = variant() === "track";
      const full = fullWidth();
      return {
        maxWidth: "100%",
        alignSelf: full ? "stretch" : "flex-start",
        flexGrow: full ? 1 : 0,
        ...(full ? { width: "100%" } : {}),
        borderRadius: 9999,
        borderCurve: "continuous" as const,
        backgroundColor: track ? toneColor("tone-control-track") : "transparent",
        ...(track ? { boxShadow: toneFinishes().elevation.inputTrough } : {}),
        ...(disabled() ? { opacity: 0.45 } : {}),
        ...read(options.style),
      };
    },
    /** The row inside the scroll host: 2pt (sm) or 4pt gaps and the variant inset. */
    get rowStyle(): ViewStyle {
      const track = variant() === "track";
      const full = fullWidth();
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: size() === "sm" ? 2 : 4,
        paddingVertical: track ? 4 : 2,
        ...(track ? { paddingHorizontal: 4 } : {}),
        ...(full ? { width: "100%" } : {}),
      };
    },
    /** One segment (`role="radio"`). */
    itemStyle(state: SegmentedItemState): ViewStyle {
      const d = dims();
      const full = fullWidth();
      return {
        position: "relative",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: d.gap,
        height: d.height,
        paddingHorizontal: d.pad,
        borderRadius: 9999,
        borderCurve: "continuous" as const,
        backgroundColor: "transparent",
        flexShrink: full ? 1 : 0,
        flexGrow: full ? 1 : 0,
        ...(full ? { flexBasis: 0, minWidth: 0 } : {}),
        ...(state.disabled && !state.rootDisabled ? { opacity: 0.45 } : {}),
        ...transitionStyle(axis, "background-color, opacity, box-shadow"),
      };
    },
    itemHoverStyle(state: SegmentedItemState): ViewStyle | undefined {
      if (state.disabled || state.active) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get itemFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** The active capsule: solid paper (`tone-bg-elevated`), hairline and `shadowXs`. */
    get pillStyle(): ViewStyle {
      const finishes = toneFinishes();
      return {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 0,
        borderRadius: 9999,
        borderCurve: "continuous" as const,
        borderWidth: 1,
        borderColor: toneColor(finishes.polarity === "dark" ? "tone-border-strong" : "tone-border"),
        backgroundColor: toneColor("tone-bg-elevated"),
        boxShadow: finishes.elevation.shadowXs,
        pointerEvents: "none",
      };
    },
    /** Whether the capsule travels with a shared-element spring (full motion only). */
    get pillMotion(): boolean {
      return !axis.motion.state().reduced;
    },
    iconWrapStyle: {
      alignItems: "center",
      justifyContent: "center",
      pointerEvents: "none",
    } as ViewStyle,
    /** Content row over the capsule. */
    get contentStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: dims().gap,
        pointerEvents: "none",
      };
    },
    /** One-column grid reserving the bold width of the label so weights never shift layout. */
    get labelStackStyle(): ViewStyle {
      return {
        display: "grid",
        gridTemplateColumns: "auto",
        gridTemplateRows: "auto",
        alignItems: "center",
      };
    },
    labelSizerStyle(): TextStyle {
      return {
        gridColumn: 1,
        gridRow: 1,
        fontSize: dims().font,
        fontWeight: 600,
        opacity: 0,
        numberOfLines: 1,
        textAlign: "center",
        userSelect: "none",
      };
    },
    labelStyle(state: SegmentedItemState): TextStyle {
      const ink = state.disabled ? false : state.active || state.hovered;
      return {
        gridColumn: 1,
        gridRow: 1,
        fontSize: dims().font,
        fontWeight: state.active ? 600 : 500,
        color: toneColor(ink ? "tone-ink" : "tone-ink-secondary"),
        numberOfLines: 1,
        textAlign: "center",
        ...transitionStyle(axis, "color"),
      };
    },
    iconSize(): number {
      return dims().icon;
    },
    iconTint(state: SegmentedItemState): string {
      const ink = state.disabled ? false : state.active || state.hovered;
      return toneColor(ink ? "tone-ink" : "tone-ink-secondary");
    },
    get hitSlop(): { top: number; bottom: number } | undefined {
      const d = dims();
      if (axis.pointer) return undefined;
      const slop = Math.max(0, (44 - d.height) / 2);
      return slop > 0 ? { top: slop, bottom: slop } : undefined;
    },
  };
}
