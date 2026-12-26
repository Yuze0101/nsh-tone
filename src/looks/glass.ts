/**
 * Glass look: Tone UI's solid-first overlay glass primitives (`ToneGlass`).
 *
 * Tone's contract (module 03 surfaces/glass):
 *  - `bar` (sticky / structural chrome): crisp solid `tone-bg` paper, 1pt
 *    `tone-rail` edge and the bar hairline shadow (`tone-glass-bar-shadow`);
 *    zero fake frost.
 *  - `floating` (dialogs, popovers, menus, docks, toasts — the default): solid
 *    `popover` paper, 1pt `tone-border` (dark: `tone-border-strong`) and the
 *    popover shadow.
 *  - `media` (opt-in, small controls directly over photos, maps or video):
 *    frosted `tone-glass-media-bg` fill, `tone-glass-media-border` edge,
 *    media shadow and `backdrop-filter: blur(16pt) saturate(145%)`; the
 *    `clear` / `frosted` / `tinted` clarity presets swap in the calibrated
 *    media tint / blur / saturate; where the platform draws no backdrop
 *    (Linux, terminals, GPUI) the surface falls back to the opaque popover
 *    paper, as Tone does without `@supports (backdrop-filter)`.
 *  - rounded ladder: `none` (0), `md` (10), `lg` (16), `xl` (22, default)
 *    and `pill` (9999) continuous corners, 1pt border, clipped.
 *
 * Interactive glass adds a neutral cursor specular glint: a radial gradient
 * layer (`tone-glass-glint`, 170pt radius fading at 68% while hovering;
 * `tone-glass-press-glow`, 180pt radius fading at 64% while pressed) at the
 * pointer's percentage inside the view (50% / 50% for keyboard Enter /
 * Space), opacity 0 at rest, 0.55 while hovering (when the mode allows
 * hover), 1 while pressed, fading over the surface duration. Pressing also
 * scales the surface by 0.98: 90ms `pressIn` ease-out on press, 230ms press
 * release curve back to 1. Reduced or instant motion disables both glint and
 * press scale, following Tone.
 */
import { colorScheme, platform } from "nsh";
import type { ViewStyle } from "nsh";
import { toneBackdropFilter, toneFinishes, toneGlassStyle } from "../finishes";
import type { ToneGlassClarity } from "../finishes";
import { TONE_DURATIONS, TONE_EASINGS } from "../motion";
import { read, toneColor, useLookAxis, type Live } from "./common";
import { toneDarkColor } from "../theme";

export type ToneGlassTier = "bar" | "floating";
export type ToneGlassRadius = "none" | "md" | "lg" | "xl" | "pill";
export type ToneGlassGlintMode = "press" | "hover" | "both";
export type ToneGlassAs = "div" | "section" | "aside" | "header" | "nav" | "footer" | "article" | "button";

export interface ToneGlassOptics {
  /** Normalized clarity calibration index (0 = clear crystal, 100 = dense tinted). */
  frost: number;
  clarity: "clear" | "regular" | "frosted" | "tinted";
  blurPx: number;
  saturate: number;
  tintPercent: number;
  darkTintPercent: number;
  rimOpacity: number;
  barBlurPx: number;
  barTintPercent: number;
  sheenPercent: number;
  refractionScale: number;
  dispersionPx: number;
}

export interface GlassGlintState {
  /** Pointer X as a percentage of the view width (0–100). */
  x: number;
  /** Pointer Y as a percentage of the view height (0–100). */
  y: number;
  /** Layer opacity: 0 at rest, 0.55 hovering, 1 pressed. */
  opacity: number;
  /** Press glow (`tone-glass-press-glow`) instead of the hover glint. */
  press: boolean;
}

export interface GlassLookOptions {
  tier?: Live<ToneGlassTier | undefined>;
  media?: Live<boolean | undefined>;
  rounded?: Live<ToneGlassRadius | undefined>;
  interactive?: Live<boolean | undefined>;
  glintMode?: Live<ToneGlassGlintMode | undefined>;
  clarity?: Live<ToneGlassClarity | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** Tier values. */
export const GLASS_TIERS: ReadonlyArray<ToneGlassTier> = ["bar", "floating"];
/** Radius ladder (`none` 0, `md` 10, `lg` 16, `xl` 22, `pill` 9999). */
export const GLASS_RADII: ReadonlyArray<ToneGlassRadius> = ["none", "md", "lg", "xl", "pill"];
/** Glint modes (`press` default). */
export const GLASS_GLINT_MODES: ReadonlyArray<ToneGlassGlintMode> = ["press", "hover", "both"];
/** Press scale applied while interactive glass is held (`--tone-press-scale` 0.98). */
export const GLASS_PRESS_SCALE = 0.98;
/** Hover glint opacity. */
export const GLASS_GLINT_HOVER_OPACITY = 0.55;
/** Press glint opacity. */
export const GLASS_GLINT_PRESS_OPACITY = 1;
/** Hover glint radial radius in points. */
export const GLASS_GLINT_HOVER_RADIUS = 170;
/** Press glow radial radius in points. */
export const GLASS_GLINT_PRESS_RADIUS = 180;
/** Hover glint fade stop percentage. */
export const GLASS_GLINT_HOVER_FADE = 68;
/** Press glow fade stop percentage. */
export const GLASS_GLINT_PRESS_FADE = 64;
/** Keyboard press glint centre (50% / 50%). */
export const GLASS_GLINT_CENTER = 50;
/** Tone's `@supports` backdrop-filter: blur(1px) probe in points. */
export const GLASS_BACKDROP_PROBE_BLUR = 1;
/** Media glass blur / saturate base (Tone `16px` / `145%`). */
export const GLASS_MEDIA_BLUR_PX = 16;
export const GLASS_MEDIA_SATURATE = "145%";

/** Demo media stop table (Tone `GLASS_MEDIA_STOP_BLUR`): clear 8 / regular 16 / frosted 22 / solid 0 points. */
export const GLASS_MEDIA_STOP_BLUR = { clear: 8, regular: 16, frosted: 22, solid: 0 } as const;
export type GlassMediaStop = keyof typeof GLASS_MEDIA_STOP_BLUR;

/** Media clarity stop table: clarity → blur points / saturate (calibrated media tints: clear / frosted / tinted). */
export const GLASS_MEDIA_STOPS: Record<ToneGlassClarity, { blurPx: number; saturate: string }> = {
  clear: { blurPx: 12, saturate: "135%" },
  frosted: { blurPx: 22, saturate: "155%" },
  tinted: { blurPx: 26, saturate: "140%" },
};

/** Single-source clarity optics (Tone `resolveToneGlassOptics`): frost 0–100 → calibration readouts. */
export function resolveToneGlassOptics(frostInput: number): ToneGlassOptics {
  const frost = Number.isFinite(frostInput) ? Math.max(0, Math.min(100, Math.round(frostInput))) : 0;
  const t = frost / 100;
  const clarity: "clear" | "regular" | "frosted" | "tinted" =
    frost < 22 ? "clear" : frost < 52 ? "regular" : frost < 80 ? "frosted" : "tinted";
  const blurPx = Math.round(4 + t * 24);
  const tintPercent = Math.round(14 + t * 72);
  return {
    frost,
    clarity,
    blurPx,
    saturate: Number((1.65 + Math.sin(t * Math.PI) * 0.45).toFixed(2)),
    tintPercent,
    darkTintPercent: Math.round(12 + t * 68),
    rimOpacity: Number((0.92 - t * 0.36).toFixed(2)),
    barBlurPx: blurPx + 4,
    barTintPercent: Math.min(94, tintPercent + 12),
    sheenPercent: Math.round(36 - t * 22),
    refractionScale: 0,
    dispersionPx: 0,
  };
}

/** Clarity stop table (`clear` 10, `regular` 35, `frosted` 68, `tinted` 92 frost). */
export const TONE_GLASS_CLARITY_STOPS: ReadonlyArray<
  ToneGlassOptics & { id: "clear" | "regular" | "frosted" | "tinted" }
> = (
  [
    ["clear", 10],
    ["regular", 35],
    ["frosted", 68],
    ["tinted", 92],
  ] as const
).map(([id, frost]) => ({ id, ...resolveToneGlassOptics(frost) }));

/** Tier resolution: anything but `bar` is `floating` (Tone's strict overlay-only tiers). */
export function resolveGlassTier(tier?: ToneGlassTier): ToneGlassTier {
  return tier === "bar" ? "bar" : "floating";
}

/** Radius preset in points: `none` 0, `md` / `lg` / `xl` from the radius axis, `pill` 9999. */
export function resolveGlassRadius(
  radii: { sm: number; md: number; lg: number; xl: number },
  rounded: ToneGlassRadius = "xl",
): number {
  switch (rounded) {
    case "none":
      return 0;
    case "md":
      return radii.md;
    case "lg":
      return radii.lg;
    case "pill":
      return 9999;
    default:
      return radii.xl;
  }
}

/** Whether a glint mode permits hover tracking (`hover` or `both`). */
export function glassGlintAllowsHover(mode: ToneGlassGlintMode): boolean {
  return mode === "hover" || mode === "both";
}

/** Whether a glint mode permits press feedback (`press` or `both`). */
export function glassGlintAllowsPress(mode: ToneGlassGlintMode): boolean {
  return mode === "press" || mode === "both";
}

/** Pointer position as padded percentage strings: 0–100 clamped, rounded to 0.1 (`50.0`). */
export function resolveGlassGlintPoint(
  position: { x: number; y: number } | null | undefined,
  width: number,
  height: number,
): { x: number; y: number } {
  if (!position || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { x: GLASS_GLINT_CENTER, y: GLASS_GLINT_CENTER };
  }
  const pct = (v: number, total: number): number =>
    Math.max(0, Math.min(100, Math.round((v / total) * 1000) / 10));
  return { x: pct(position.x, width), y: pct(position.y, height) };
}

/** Whether the current platform draws backdrop filters (Tone `@supports (backdrop-filter)`): Linux, terminals and GPUI draw none. */
export function glassBackdropSupported(): boolean {
  if (platform.idiom === "terminal") return false;
  if (platform.os === "linux") return false;
  if (platform.name === "gpui") return false;
  return true;
}

/** Media blur / saturate for a clarity preset (default regular 16pt / 145%). */
export function resolveGlassMediaOptics(clarity?: ToneGlassClarity): { blurPx: number; saturate: string } {
  if (!clarity) return { blurPx: GLASS_MEDIA_BLUR_PX, saturate: GLASS_MEDIA_SATURATE };
  return GLASS_MEDIA_STOPS[clarity] ?? { blurPx: GLASS_MEDIA_BLUR_PX, saturate: GLASS_MEDIA_SATURATE };
}

/** Accessible landmark role for Tone's `as` host (`div` none; `button` button). */
export function resolveGlassRole(
  as: ToneGlassAs | undefined,
  interactive: boolean,
): "header" | "navigation" | "region" | "group" | "button" | undefined {
  switch (as) {
    case "header":
      return "header";
    case "nav":
      return "navigation";
    case "section":
    case "article":
    case "aside":
    case "footer":
      return "region";
    case "button":
      return "button";
    default:
      return interactive ? "button" : undefined;
  }
}

/** Glint radial gradient: `radial-gradient(circle at X% Y%, glow 0%, transparent fade%)` (NSH parses circle/position/fade stops). */
export function glassGlintBackground(state: Pick<GlassGlintState, "x" | "y" | "press">): string {
  const color = toneColor(state.press ? "tone-glass-press-glow" : "tone-glass-glint");
  const fade = state.press ? GLASS_GLINT_PRESS_FADE : GLASS_GLINT_HOVER_FADE;
  return `radial-gradient(circle at ${state.x}% ${state.y}%, ${color} 0%, transparent ${fade}%)`;
}

export interface GlassSurfaceState {
  tier: ToneGlassTier;
  media: boolean;
  clarity?: ToneGlassClarity;
  dark: boolean;
  backdropSupported: boolean;
}

/** Pure surface tokens for a glass tier / media / clarity: fill, edge, shadow and optional backdrop filter. */
export function resolveGlassSurfaceStyle(state: GlassSurfaceState): {
  backgroundColor: string;
  borderColor: string;
  boxShadow: string;
  backdropFilter?: string;
} {
  const finishes = toneFinishes();
  const kind: "bar" | "floating" | "media" = state.media ? "media" : resolveGlassTier(state.tier);
  if (kind === "bar") {
    return {
      backgroundColor: toneColor("tone-bg"),
      borderColor: toneColor("tone-rail"),
      boxShadow: finishes.glass.barShadow,
    };
  }
  if (kind === "floating") {
    return {
      backgroundColor: toneColor("tone-bg-popover"),
      borderColor: state.dark ? toneDarkColor("tone-border-strong") : toneColor("tone-border"),
      boxShadow: finishes.elevation.shadowPopover,
    };
  }
  if (!state.backdropSupported) {
    return {
      backgroundColor: toneColor("tone-bg-popover"),
      borderColor: toneColor("tone-border"),
      boxShadow: finishes.elevation.shadowPopover,
    };
  }
  const g = toneGlassStyle("media", { clarity: state.clarity });
  return {
    backgroundColor: g.backgroundColor ?? toneColor("tone-bg-popover"),
    borderColor: g.borderColor ?? toneColor("tone-border"),
    boxShadow: g.boxShadow ?? finishes.elevation.shadowPopover,
    ...(g.backdropFilter ? { backdropFilter: g.backdropFilter } : {}),
  };
}

/** Reactive glass look. */
export function glassLook(options: GlassLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics;
  const state = axis.motion.state();
  const tier = () => resolveGlassTier(read(options.tier));
  const media = () => !!read(options.media, false);
  const rounded = () => read(options.rounded, "xl") ?? "xl";
  const interactive = () => !!read(options.interactive, false);
  const glintMode = () => read(options.glintMode, "press") ?? "press";
  const clarity = () => read(options.clarity);
  const extra = () => read(options.style) ?? {};
  const reduced = () => state.reduced;
  const dark = () => colorScheme() === "dark";

  return {
    get tier(): ToneGlassTier {
      return tier();
    },
    get media(): boolean {
      return media();
    },
    get rounded(): ToneGlassRadius {
      return rounded();
    },
    get interactive(): boolean {
      return interactive();
    },
    get glintMode(): ToneGlassGlintMode {
      return glintMode();
    },
    /** Whether glint and press scale are active (interactive and full motion). */
    get motionActive(): boolean {
      return interactive() && !reduced();
    },
    get backdropSupported(): boolean {
      return glassBackdropSupported();
    },
    /** Root surface: tier/ media paper or frosted glass, radius preset, 1pt border, clipping overflow. */
    rootStyle(pressed: boolean): ViewStyle {
      const finishes = toneFinishes();
      const radius = resolveGlassRadius(m().radii, rounded());
      const surface = resolveGlassSurfaceStyle({
        tier: tier(),
        media: media(),
        clarity: clarity(),
        dark: dark(),
        backdropSupported: glassBackdropSupported(),
      });
      const pressActive = interactive() && !reduced() && pressed;
      const base: ViewStyle = {
        position: "relative",
        borderWidth: 1,
        overflow: "hidden",
        ...(radius > 0 ? { borderRadius: radius, borderCurve: "continuous" as const } : {}),
        ...surface,
        ...(interactive()
          ? {
              transitionProperty: "transform, background-color, border-color, box-shadow",
              transitionDuration: state.instant
                ? 0
                : pressActive
                  ? TONE_DURATIONS.pressIn ?? 90
                  : TONE_DURATIONS.pressOut ?? 230,
              transitionTimingFunction: pressActive
                ? TONE_EASINGS.out!.css
                : TONE_EASINGS.pressReleaseFallback!.css,
            }
          : {}),
        ...(pressActive ? { scale: GLASS_PRESS_SCALE } : {}),
        ...extra(),
      };
      return base;
    },
    /** Neutral cursor glint layer: absolute fill under content, radial glow at the pointer, fades over the surface duration. */
    glintStyle(glint: GlassGlintState): ViewStyle {
      return {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        pointerEvents: "none",
        backgroundImage: glassGlintBackground(glint),
        opacity: Math.max(0, Math.min(1, glint.opacity)),
        transitionProperty: "opacity",
        transitionDuration: state.instant ? 0 : TONE_DURATIONS.surface ?? 220,
        transitionTimingFunction: TONE_EASINGS.out!.css,
      };
    },
    /** Page ink for content on the glass surface. */
    get ink(): string {
      return toneColor("tone-ink");
    },
    /** Backdrop filter string for supported media glass (exposed for tests and docs). */
    get mediaBackdropFilter(): string {
      const optics = resolveGlassMediaOptics(clarity());
      return toneBackdropFilter(optics.blurPx, optics.saturate);
    },
  };
}
