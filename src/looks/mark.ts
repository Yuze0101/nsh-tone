/**
 * Brand mark + seal dot look: Tone UI's Brand House emblem (Monolith T /
 * 分体丁字) — an architectural Swiss T with a centered stem and a detached
 * right accent cap — in `surface` (borderless ink/accent on paper) and `mono`
 * (inverted squircle container, default 28pt), plus `ToneSealDot` status
 * indicator dots (seven semantic tones, sm 6 / md 8 / lg 10, optional ping
 * pulse and surface cutout ring). Colours are `tone-*` tokens only.
 */
import type { ViewStyle } from "nsh";
import { read, toneColor, useLookAxis, type Live } from "./common";

export type ToneMarkVariant = "surface" | "mono";

export type ToneSealDotTone =
  | "neutral"
  | "accent"
  | "info"
  | "success"
  | "warning"
  | "destructive"
  | "danger"
  | "ai";

export type ToneSealDotSize = "sm" | "md" | "lg";

export const MARK_DEFAULT_SIZE = 28;
export const MARK_VIEWBOX = 32;

/** Tone UI Brand House T body (32-unit viewBox, used surface and scaled in mono). */
export const MARK_T_BODY_PATH =
  "M4 7.5C4 6.67157 4.67157 6 5.5 6H17.5C18.3284 6 19 6.67157 19 7.5V24.5C19 25.3284 18.3284 26 17.5 26H14.5C13.6716 26 13 25.3284 13 24.5V12H5.5C4.67157 12 4 11.3284 4 10.5V7.5Z";

/** Tone UI squircle container drawn at 30 × 30 and translated (1, 1) in the mono variant. */
export const MARK_SQUIRCLE_PATH =
  "M 18.48 0 C 22.512 0 24.529 0 26.069 0.785 A 7.2 7.2 0 0 1 29.215 3.931 C 30 5.471 30 7.488 30 11.52 L 30 18.48 C 30 22.512 30 24.529 29.215 26.069 A 7.2 7.2 0 0 1 26.069 29.215 C 24.529 30 22.512 30 18.48 30 L 11.52 30 C 7.488 30 5.471 30 3.931 29.215 A 7.2 7.2 0 0 1 0.785 26.069 C 0 24.529 0 22.512 0 18.48 L 0 11.52 C 0 7.488 0 5.471 0.785 3.931 A 7.2 7.2 0 0 1 3.931 0.785 C 5.471 0 7.488 0 11.52 0 Z";

export const SEAL_DOT_SIZE_PX: Record<ToneSealDotSize, number> = { sm: 6, md: 8, lg: 10 };

export const SEAL_DOT_TONE_TOKEN: Record<Exclude<ToneSealDotTone, "danger">, string> = {
  neutral: "tone-ink-muted",
  accent: "tone-accent",
  info: "tone-info",
  success: "tone-success",
  warning: "tone-warning",
  destructive: "tone-danger",
  ai: "tone-ai",
};

/** Cutout ring thickness (Tone `ring-2`) in points. */
export const SEAL_RING_WIDTH = 2;

export function resolveMarkSize(size: number | undefined): number {
  return typeof size === "number" && Number.isFinite(size) && size > 0 ? size : MARK_DEFAULT_SIZE;
}

export function resolveSealDotSize(size: ToneSealDotSize | number | undefined): number {
  if (typeof size === "number") return Number.isFinite(size) && size > 0 ? size : SEAL_DOT_SIZE_PX.sm;
  return SEAL_DOT_SIZE_PX[(size ?? "sm") as ToneSealDotSize] ?? SEAL_DOT_SIZE_PX.sm;
}

export function resolveSealDotTone(tone: ToneSealDotTone | undefined): Exclude<ToneSealDotTone, "danger"> {
  const resolved = tone === "danger" ? "destructive" : tone ?? "accent";
  return (resolved in SEAL_DOT_TONE_TOKEN ? resolved : "neutral") as Exclude<ToneSealDotTone, "danger">;
}

export interface MarkLookOptions {
  variant?: Live<ToneMarkVariant | undefined>;
  size?: Live<number | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export function markLook(options: MarkLookOptions = {}) {
  const variant = (): ToneMarkVariant =>
    (read(options.variant, "surface") ?? "surface") === "mono" ? "mono" : "surface";
  const size = () => resolveMarkSize(read(options.size));
  return {
    get variant(): ToneMarkVariant {
      return variant();
    },
    get size(): number {
      return size();
    },
    get rootStyle(): ViewStyle {
      const s = size();
      return { width: s, height: s, flexShrink: 0, ...(read(options.style) ?? {}) };
    },
    get surfaceInk(): string {
      return toneColor("tone-ink");
    },
    get surfaceAccent(): string {
      return toneColor("tone-accent");
    },
    get monoShell(): string {
      return toneColor("tone-primary");
    },
    get monoInk(): string {
      return toneColor("tone-ink-on-primary");
    },
    get monoAccent(): string {
      return toneColor("tone-ink-on-primary");
    },
  };
}

export interface SealDotLookOptions {
  tone?: Live<ToneSealDotTone | undefined>;
  size?: Live<ToneSealDotSize | number | undefined>;
  pulse?: Live<boolean | undefined>;
  ring?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export function sealDotLook(options: SealDotLookOptions = {}) {
  useLookAxis();
  const diameter = () => resolveSealDotSize(read(options.size, "sm"));
  const tint = () => toneColor(SEAL_DOT_TONE_TOKEN[resolveSealDotTone(read(options.tone, "accent"))]);
  const ring = () => !!read(options.ring);
  const pulse = () => !!read(options.pulse);
  return {
    get diameter(): number {
      return diameter();
    },
    get tint(): string {
      return tint();
    },
    get pulseEnabled(): boolean {
      return pulse();
    },
    get rootStyle(): ViewStyle {
      const d = diameter();
      return {
        width: d,
        height: d,
        flexShrink: 0,
        position: "relative",
        alignItems: "center",
        justifyContent: "center",
        ...(read(options.style) ?? {}),
      };
    },
    get dotStyle(): ViewStyle {
      const d = diameter();
      const base: ViewStyle = {
        width: d,
        height: d,
        borderRadius: d / 2,
        backgroundColor: tint(),
      };
      if (ring()) {
        return { ...base, boxShadow: `0 0 0 ${SEAL_RING_WIDTH}px ${toneColor("tone-bg-surface")}` };
      }
      return base;
    },
    get pulseStyle(): ViewStyle {
      const d = diameter();
      return {
        position: "absolute",
        left: 0,
        top: 0,
        width: d,
        height: d,
        borderRadius: d / 2,
        backgroundColor: tint(),
        opacity: 0.55,
      };
    },
  };
}
