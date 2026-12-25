/**
 * Presence look: Tone's `TonePresence` enter/exit wrapper and `ToneCollapse`
 * zero-reflow collapse primitive.
 *
 * Presence variants carry the initial/animate/exit opacity, vertical travel
 * and scale channels (fade-scale 0.96/10pt in, 0.97/-6pt out; slide-up 14pt
 * in, -10pt out; slide-down -14pt in, 10pt out; pop 0.9/0.92 scale) on the
 * gentle (320/34/1) or tactile (500/30/0.8) spring, with an 110ms exit tween
 * on Tone's exit curve. Reduced motion keeps only a 120ms opacity fade;
 * instant cuts. Collapse opens in 180ms / closes in 120ms with Tone's out
 * and exit curves; reduced motion drops the height animation for a 120ms
 * opacity fade and instant cuts at once. The UI drives channels with NSH
 * `createMotion` and animates collapse geometry with NSH layout animation.
 */
import type { ViewStyle } from "nsh";
import { TONE_DURATIONS, TONE_EASINGS, TONE_PAGE_TRAVEL_PX } from "../motion";
import { read, useLookAxis, type Live } from "./common";

export type TonePresenceVariant = "fade-scale" | "slide-up" | "slide-down" | "collapse" | "pop";

/** Opacity, vertical travel and scale at one end of a presence motion. */
export interface PresenceChannels {
  opacity: number;
  translateY: number;
  scale: number;
}

/** Spring physics for a presence variant (NSH spring config fields). */
export interface PresenceSpring {
  stiffness: number;
  damping: number;
  mass: number;
}

/** Resolved motion for one presence variant under one motion state. */
export interface PresenceMotion {
  variant: TonePresenceVariant;
  reduced: boolean;
  instant: boolean;
  enterFrom: PresenceChannels;
  animate: PresenceChannels;
  exitTo: PresenceChannels;
  spring?: PresenceSpring;
  /** Enter tween in milliseconds; 0 when a spring drives it or instant. */
  enterMs: number;
  /** Exit tween in milliseconds; 0 when instant. */
  exitMs: number;
}

export interface PresenceLookOptions {
  variant?: Live<TonePresenceVariant | undefined>;
  /** Extra style merged over the presence root. */
  style?: Live<ViewStyle | undefined>;
}

/** Collapse expand duration (Tone `--tone-dur-page-enter`). */
export const PRESENCE_COLLAPSE_ENTER_MS = TONE_DURATIONS.pageEnter ?? 180;
/** Collapse collapse duration (Tone `--tone-dur-page-exit`). */
export const PRESENCE_COLLAPSE_EXIT_MS = TONE_DURATIONS.pageExit ?? 120;
/** Reduced-motion opacity fade (120ms). */
export const PRESENCE_REDUCED_MS = 120;
/** Presence exit tween (Tone `--tone-dur-micro`). */
export const PRESENCE_EXIT_MS = TONE_DURATIONS.micro ?? 110;
/** Spatial travel budget for slide variants (`--tone-page-travel`). */
export const PRESENCE_PAGE_TRAVEL = TONE_PAGE_TRAVEL_PX;
/** Gentle spring (320/34/1) for fade-scale and slide presence. */
export const PRESENCE_GENTLE_SPRING: PresenceSpring = { stiffness: 320, damping: 34, mass: 1 };
/** Tactile spring (500/30/0.8) for pop presence. */
export const PRESENCE_TACTILE_SPRING: PresenceSpring = { stiffness: 500, damping: 30, mass: 0.8 };
/** One frame waited before a freshly mounted collapse child expands. */
export const PRESENCE_ENTER_FRAME_MS = 16;
/** Tone's out curve (`cubic-bezier(.23, 1, .32, 1)`). */
export const PRESENCE_EASE_OUT_CSS = TONE_EASINGS.out?.css ?? "cubic-bezier(0.23, 1, 0.32, 1)";
/** Tone's exit curve (`cubic-bezier(.4, 0, 1, 1)`). */
export const PRESENCE_EASE_EXIT_CSS = TONE_EASINGS.exit?.css ?? "cubic-bezier(0.4, 0, 1, 1)";

const VARIANTS: readonly TonePresenceVariant[] = ["fade-scale", "slide-up", "slide-down", "collapse", "pop"];

/** Variant: a known preset, falling back to `fade-scale`. */
export function resolvePresenceVariant(variant?: string): TonePresenceVariant {
  return variant && (VARIANTS as readonly string[]).includes(variant)
    ? (variant as TonePresenceVariant)
    : "fade-scale";
}

/**
 * Resolves the channel endpoints, spring and tween durations for a variant
 * under a motion state (`reduced`/`instant`). Instant collapses every channel
 * to the animate values; reduced keeps a 120ms opacity-only fade; full uses
 * the variant's spring for enter and the 110ms exit curve for exit.
 */
export function resolvePresenceMotion(
  variant: string | undefined,
  state: { reduced?: boolean; instant?: boolean } = {}
): PresenceMotion {
  const v = resolvePresenceVariant(variant);
  const animate: PresenceChannels = { opacity: 1, translateY: 0, scale: 1 };
  if (state.instant) {
    return {
      variant: v,
      reduced: true,
      instant: true,
      enterFrom: { ...animate },
      animate,
      exitTo: { ...animate },
      enterMs: 0,
      exitMs: 0,
    };
  }
  if (state.reduced) {
    return {
      variant: v,
      reduced: true,
      instant: false,
      enterFrom: { opacity: 0, translateY: 0, scale: 1 },
      animate,
      exitTo: { opacity: 0, translateY: 0, scale: 1 },
      enterMs: PRESENCE_REDUCED_MS,
      exitMs: PRESENCE_REDUCED_MS,
    };
  }
  switch (v) {
    case "slide-up":
      return {
        variant: v,
        reduced: false,
        instant: false,
        enterFrom: { opacity: 0, translateY: PRESENCE_PAGE_TRAVEL, scale: 1 },
        animate,
        exitTo: { opacity: 0, translateY: -10, scale: 1 },
        spring: { ...PRESENCE_GENTLE_SPRING },
        enterMs: 0,
        exitMs: PRESENCE_EXIT_MS,
      };
    case "slide-down":
      return {
        variant: v,
        reduced: false,
        instant: false,
        enterFrom: { opacity: 0, translateY: -PRESENCE_PAGE_TRAVEL, scale: 1 },
        animate,
        exitTo: { opacity: 0, translateY: 10, scale: 1 },
        spring: { ...PRESENCE_GENTLE_SPRING },
        enterMs: 0,
        exitMs: PRESENCE_EXIT_MS,
      };
    case "pop":
      return {
        variant: v,
        reduced: false,
        instant: false,
        enterFrom: { opacity: 0, translateY: 0, scale: 0.9 },
        animate,
        exitTo: { opacity: 0, translateY: 0, scale: 0.92 },
        spring: { ...PRESENCE_TACTILE_SPRING },
        enterMs: 0,
        exitMs: PRESENCE_EXIT_MS,
      };
    case "collapse":
    case "fade-scale":
    default:
      return {
        variant: v === "collapse" ? "fade-scale" : v,
        reduced: false,
        instant: false,
        enterFrom: { opacity: 0, translateY: 10, scale: 0.96 },
        animate,
        exitTo: { opacity: 0, translateY: -6, scale: 0.97 },
        spring: { ...PRESENCE_GENTLE_SPRING },
        enterMs: 0,
        exitMs: PRESENCE_EXIT_MS,
      };
  }
}

/** Presence and collapse look: variant/motion resolution plus root styles. */
export function presenceLook(options: PresenceLookOptions = {}) {
  const axis = useLookAxis();
  const state = () => axis.motion.state();
  const variant = () => resolvePresenceVariant(read(options.variant));
  const motion = () => resolvePresenceMotion(variant(), state());
  return {
    axis,
    state,
    variant,
    motion,
    /** Root style for the presence wrapper (caller style merged). */
    rootStyle: (): ViewStyle => ({ ...(read(options.style) ?? {}) }),
    /**
     * Collapse root: clips the measured content, carries the opacity
     * transition (180ms enter / 120ms exit with out/exit curves; reduced
     * 120ms opacity only; instant no transition), and switches height
     * between 0 and natural. `interactive` drives pointer events from the
     * requested open state so a collapsing region stops taking presses at once.
     */
    collapseRootStyle: (visualOpen: boolean, interactive: boolean = visualOpen): ViewStyle => {
      const st = state();
      const style: ViewStyle = {
        overflow: "hidden",
        height: visualOpen ? undefined : 0,
        opacity: visualOpen ? 1 : 0,
        pointerEvents: interactive ? "auto" : "none",
      };
      if (!st.instant) {
        style.transitionProperty = "opacity";
        style.transitionDuration = st.reduced
          ? PRESENCE_REDUCED_MS
          : visualOpen
            ? PRESENCE_COLLAPSE_ENTER_MS
            : PRESENCE_COLLAPSE_EXIT_MS;
        style.transitionTimingFunction =
          st.reduced || visualOpen ? PRESENCE_EASE_OUT_CSS : PRESENCE_EASE_EXIT_CSS;
      }
      return style;
    },
    /** Inner content wrapper of a collapse: keeps its natural height while clipped. */
    collapseInnerStyle: (): ViewStyle => ({ flexShrink: 0 }),
  };
}
