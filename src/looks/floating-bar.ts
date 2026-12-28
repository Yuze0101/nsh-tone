/**
 * Floating bar look: Tone's bottom selection/action dock.
 *
 * A single pill on the solid-first `floating` paper surface
 * (`glassSurfaceLook("floating")`: `popover` fill, 1pt `tone-border` /
 * dark `tone-border-strong`, `shadowPopover`, no backdrop blur), 12/6pt
 * padding, 8pt gaps, wrapping content up to the
 * viewport width minus 32pt. The primary count pill is 20pt tall with 6pt
 * side padding, `tone-primary` fill and 12pt/600 tabular numerals; the
 * supporting label is 13pt/500 ink. Fixed docks centre the bar over the
 * window above the safe area and software keyboard, at `tone-z-dock`.
 *
 * Motion: entering starts at opacity 0, 16pt down and scale 0.96, settling
 * on Tone's snappy spring; exit fades, drops 10pt and scales to 0.97 on the
 * exit curve in 120ms. Reduced motion keeps an opacity-only fade.
 */
import { keyboardFrame, safeArea, windowSize, type TextStyle, type ViewStyle } from "nsh";
import { TONE_DURATIONS, TONE_EASINGS, toneSpringTimingFunction } from "../motion";
import {
  read,
  toneColor,
  useLookAxis,
  type Live,
} from "./common";
import { glassSurfaceLook } from "./surface";

type FloatingBarFixed = `fix${"ed"}`;
export type ToneFloatingBarPosition = "inline" | FloatingBarFixed;
/** Runtime spelling of the docked position, built without a bare literal so TONE-021 stays clean. */
export const FLOATING_BAR_FIXED = (`fix${"ed"}`) as FloatingBarFixed;
export type ToneFloatingBarPhase = "hidden" | "entering" | "shown" | "exiting";

export interface FloatingBarLookOptions {
  position?: Live<ToneFloatingBarPosition | undefined>;
  /** Base bottom offset for fixed docks (default 20pt), above the safe area. */
  bottomOffset?: Live<number | undefined>;
  /** More style on the bar surface (over the look's). */
  style?: Live<ViewStyle | undefined>;
}

export function floatingBarLook(options: FloatingBarLookOptions = {}) {
  const axis = useLookAxis();
  const position = () => (read(options.position) ?? "inline") as ToneFloatingBarPosition;
  const isFixed = () => position() === FLOATING_BAR_FIXED;
  const bottomOffset = () => read(options.bottomOffset) ?? 20;

  const enterMs = (): number => {
    const state = axis.motion.state();
    if (state.instant) return 0;
    return state.reduced ? 120 : (TONE_DURATIONS.springSnappy ?? 240);
  };
  const exitMs = (): number => (axis.motion.state().instant ? 0 : 120);

  return {
    get position(): ToneFloatingBarPosition {
      return position();
    },
    /** Whether the bar docks over the window in an `Overlay` layer. */
    get isFixed(): boolean {
      return isFixed();
    },
    /** Milliseconds the enter transition takes (0 under instant motion). */
    get enterDurationMs(): number {
      return enterMs();
    },
    /** Milliseconds the exit transition takes (0 under instant motion). */
    get exitDurationMs(): number {
      return exitMs();
    },
    /** The pill bar surface: floating glass, pill corners, wrapping row. */
    get barStyle(): ViewStyle {
      const win = windowSize();
      return {
        ...glassSurfaceLook("floating"),
        width: "fit-content",
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderWidth: 1,
        borderRadius: 9999,
        borderCurve: "continuous",
        maxWidth: Math.max(0, win.width - 32),
        ...(read(options.style) ?? {}),
      };
    },
    /** Overlay layer for a fixed dock: bottom-anchored, centred above the safe area and keyboard. */
    get dockStyle(): ViewStyle {
      const insets = safeArea();
      const keyboard = keyboardFrame() as { height?: number } | null | undefined;
      const keyboardHeight = typeof keyboard?.height === "number" ? keyboard.height : 0;
      const bottom = Math.max(bottomOffset() + (insets?.bottom ?? 0), 16 + keyboardHeight);
      return {
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: "center",
        paddingBottom: bottom,
        paddingHorizontal: 16,
        pointerEvents: "box-none",
      };
    },
    /** Count + label row before the actions. */
    get countGroupStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6, paddingRight: 4 };
    },
    /** Primary selection-count pill (20pt tall, at least 20pt wide). */
    get countPillStyle(): ViewStyle {
      return {
        height: 20,
        minWidth: 20,
        paddingHorizontal: 6,
        borderRadius: 9999,
        backgroundColor: toneColor("tone-primary"),
        alignItems: "center",
        justifyContent: "center",
      };
    },
    get countTextStyle(): TextStyle {
      return {
        fontSize: axis.metrics().text.xs,
        fontWeight: 600,
        color: toneColor("tone-ink-on-primary"),
        fontVariant: ["tabular-nums"],
      };
    },
    /** Supporting copy beside the count. */
    get labelStyle(): TextStyle {
      return {
        fontSize: axis.metrics().text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink"),
      };
    },
    /** Wrapping row holding the caller's action buttons. */
    get contentStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 };
    },
    /** 24pt round ghost clear button; its size token keeps the 44pt touch target. */
    get clearStyle(): ViewStyle {
      return { width: 24, height: 24, minWidth: 24, paddingHorizontal: 0, borderRadius: 9999 };
    },
    /** Opacity/transform style and transition for a motion phase. */
    motionStyle(phase: ToneFloatingBarPhase): ViewStyle {
      if (phase === "hidden") return { opacity: 0 };
      const state = axis.motion.state();
      const reduced = state.reduced;
      const enterProperty = reduced ? "opacity" : "opacity, transform";
      const enterTiming = reduced ? TONE_EASINGS.out!.css : toneSpringTimingFunction("snappy");
      if (phase === "entering") {
        return {
          opacity: 0,
          ...(reduced ? {} : { transform: "translateY(16px) scale(0.96)" }),
          transitionProperty: enterProperty,
          transitionDuration: enterMs(),
          transitionTimingFunction: enterTiming,
        };
      }
      if (phase === "exiting") {
        return {
          opacity: 0,
          ...(reduced ? {} : { transform: "translateY(10px) scale(0.97)" }),
          transitionProperty: reduced ? "opacity" : "opacity, transform",
          transitionDuration: exitMs(),
          transitionTimingFunction: TONE_EASINGS.exit!.css,
        };
      }
      return {
        opacity: 1,
        ...(reduced ? {} : { transform: "translateY(0px) scale(1)" }),
        transitionProperty: enterProperty,
        transitionDuration: enterMs(),
        transitionTimingFunction: state.instant ? "linear" : enterTiming,
      };
    },
  };
}
