/**
 * ToneMotionRoot — Tone UI's three-state motion degradation boundary.
 *
 * Tone wraps its subtree in Framer Motion's `MotionConfig`: `instant` uses a
 * 0ms transition, `reduced` a 120ms ease-out fade and `normal` delegates to
 * the user's reduced-motion preference. NSH has no Framer Motion; its motion
 * config already travels through `ToneThemeScope` / `useLookAxis().motion`
 * and NSH's reactive `reduceMotion()`. This boundary resolves the requested
 * motion tier against the system preference (full → reduced when the OS asks,
 * reduced stays 120ms, instant stays 0ms) and re-provides it to the subtree
 * through a `ToneThemeScope`, so every look using `axis.motion` — and every
 * consumer of `useToneMotion()` / `resolveTransition()` — degrades together.
 * It renders no view of its own: layout is unchanged.
 */
import type { JSX } from "nsh";
import { read, type Live } from "../looks";
import { resolveMotion } from "../motion";
import { ToneThemeScope, useToneScope } from "../runtime";
import type { ToneMotionMode } from "../theme";

export interface ToneMotionRootProps {
  children?: JSX.Element | JSX.Element[];
  /**
   * NSH extension: request a motion tier for this subtree (`full`, `reduced`
   * or `instant`). When omitted, the nearest `ToneThemeScope` / global config
   * is inherited.
   */
  motion?: Live<ToneMotionMode | undefined>;
}

/**
 * Motion boundary: normalizes the requested tier with the system
 * reduced-motion setting and provides it to all descendants. Renders no
 * element, so it does not affect layout.
 */
export function ToneMotionRoot(props: ToneMotionRootProps) {
  const scope = useToneScope();
  const requested = () => read(props.motion) ?? scope.motion();
  const effective = () => resolveMotion(requested()).mode;
  return <ToneThemeScope motion={effective()}>{props.children}</ToneThemeScope>;
}

export type MotionRootProps = ToneMotionRootProps;
export const MotionRoot = ToneMotionRoot;
export default ToneMotionRoot;
