/**
 * Surface finishes for NSH Tone: elevations/shadows, solid-first surfaces and
 * media-only glass (from Tone's `elevation.ts` and `glass.ts` schemas).
 *
 * Tokens that NSH's theme cannot hold (shadows, gradients, blur radii) live
 * here as typed light/dark constants; colors stay theme tokens so runtime
 * canvas/accent switches reach shadows and glass automatically.
 */
import { colorScheme, token } from "nsh";
import { parseColor } from "./color";
import { TONE_FINISHES_DATA } from "./generated/finishes-data";

export type TonePolarity = "light" | "dark";

export interface ToneElevationTokens {
  shadowBorder: string;
  shadowXs: string;
  shadowSm: string;
  shadowMd: string;
  shadowLg: string;
  shadowSoft: string;
  shadowCard: string;
  shadowPopover: string;
  inputTrough: string;
  shadowInputFocus: string;
  shadowDangerFocus: string;
  shadowFocus: string;
  specularTop: string;
  bevelSheen: string;
  bevelPrimary: string;
  bevelSolid: string;
  bevelPressed: string;
  bevelHighlightNative: string;
  bevelShadowNative: string;
}

export interface ToneGlassClarityTokens {
  bg: string;
  bgClear: string;
  bgElevated: string;
  floatingBg: string;
  barBg: string;
  mediaBg: string;
  barBlur: string;
  blur: string;
  blurClear: string;
  floatingBlur: string;
  mediaBlur: string;
  saturate: string;
  mediaSaturate: string;
}

export interface ToneGlassTokens {
  bg: string;
  bgClear: string;
  bgElevated: string;
  barBg: string;
  barBlur: string;
  barSaturate: string;
  barBorder: string;
  barShadow: string;
  fill: string;
  fillClear: string;
  fillElevated: string;
  blur: string;
  blurClear: string;
  saturate: string;
  brightness: string;
  contrast: string;
  border: string;
  specular: string;
  specularMid: string;
  specularBottom: string;
  glint: string;
  pressGlow: string;
  pillBg: string;
  pillFill: string;
  pillBorder: string;
  pillShadow: string;
  pillActiveBg: string;
  pillActiveShadow: string;
  pillBlur: string;
  pillSaturate: string;
  dialogShadow: string;
  floating: {
    bg: string;
    fill: string;
    blur: string;
    saturate: string;
    border: string;
    shadow: string;
  };
  nested: { bg: string; fill: string; border: string; shadow: string };
  media: { bg: string; border: string; blur: string; saturate: string; shadow: string };
  clarity: Record<"clear" | "frosted" | "tinted", ToneGlassClarityTokens>;
}

export type ToneGlassClarity = "clear" | "frosted" | "tinted";

export interface ToneFinishes {
  polarity: TonePolarity;
  elevation: ToneElevationTokens;
  glass: ToneGlassTokens;
}

const DATA = TONE_FINISHES_DATA as unknown as {
  elevation: Record<TonePolarity, ToneElevationTokens>;
  glass: Record<TonePolarity, ToneGlassTokens>;
};

/** Current appearance as a Tone polarity (reactive: reads NSH `colorScheme()`). */
export function tonePolarity(): TonePolarity {
  return colorScheme() === "dark" ? "dark" : "light";
}

/** Elevation and glass tokens for the current appearance (or an explicit one). */
export function toneFinishes(polarity?: TonePolarity): ToneFinishes {
  const p = polarity ?? tonePolarity();
  return { polarity: p, elevation: DATA.elevation[p], glass: DATA.glass[p] };
}

/** Converts any `#rrggbb` / `#rrggbbaa` / `rgb()` / `rgba()` color to an `rgba(...)` string. */
export function toneAlpha(color: string, alpha: number): string {
  const c = parseColor(color);
  if (!c) return color;
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${Number(alpha.toFixed(3))})`;
}

export interface ToneFocusOptions {
  polarity?: TonePolarity;
  bg?: string;
  accent?: string;
}

/** Default `bg`/`accent` tokens resolved at call time (reactive under `token()`). */
function resolveColors(opts: ToneFocusOptions = {}): {
  polarity: TonePolarity;
  bg: string;
  accent: string;
  danger: string;
} {
  const polarity = opts.polarity ?? tonePolarity();
  const read = (name: string, fallback: string) => {
    const v = (token as unknown as (n: string) => string | number)(name);
    return typeof v === "string" && v ? v : fallback;
  };
  return {
    polarity,
    bg: opts.bg ?? read("tone-bg", "#ffffff"),
    accent: opts.accent ?? read("tone-accent", "#09090b"),
    danger: read("tone-danger", "#ce2d32"),
  };
}

/**
 * Tone's double-ring focus halo (`0 0 0 2px bg, 0 0 0 4px accent, 0 0 0 6px accent@18–22%`),
 * with the accent alpha resolved to a concrete `rgba()` so NSH paints it.
 */
export function toneFocusShadow(opts: ToneFocusOptions = {}): string {
  const { polarity, bg, accent } = resolveColors(opts);
  const glow = toneAlpha(accent, polarity === "dark" ? 0.22 : 0.18);
  return `0 0 0 2px ${bg}, 0 0 0 4px ${accent}, 0 0 0 6px ${glow}`;
}

export function toneInputFocusShadow(opts: ToneFocusOptions = {}): string {
  const { polarity, accent } = resolveColors(opts);
  return `0 0 0 3px ${toneAlpha(accent, polarity === "dark" ? 0.22 : 0.16)}`;
}

export function toneDangerFocusShadow(opts: ToneFocusOptions = {}): string {
  const { polarity, danger } = resolveColors(opts);
  return `0 0 0 3px ${toneAlpha(danger, polarity === "dark" ? 0.24 : 0.18)}`;
}

/** CSS `backdropFilter` value from blur points and a saturate percentage (e.g. `"150%"`). */
export function toneBackdropFilter(blurPx: number, saturatePercent: string | number = 100): string {
  const sat = typeof saturatePercent === "number" ? `${saturatePercent}%` : saturatePercent;
  return `blur(${blurPx}pt) saturate(${sat})`;
}

export interface ToneGlassStyle {
  backgroundColor?: string;
  borderColor?: string;
  backdropFilter?: string;
  boxShadow?: string;
  backgroundImage?: string;
}

export type ToneGlassKind =
  | "base"
  | "bar"
  | "floating"
  | "pill"
  | "pillActive"
  | "nested"
  | "media";

/**
 * Ready-to-spread style for a glass surface. Tone is solid-first: `base`
 * (default surfaces) and `bar` should normally stay opaque paper; glass is for
 * floating chrome (`floating`, `pill`) and media-overlay controls (`media`).
 * `clarity` selects the optional clear/frosted/tinted glass scale.
 */
export function toneGlassStyle(
  kind: ToneGlassKind = "base",
  opts: { polarity?: TonePolarity; clarity?: ToneGlassClarity } = {}
): ToneGlassStyle {
  const f = toneFinishes(opts.polarity).glass;
  const clarity = opts.clarity ? f.clarity[opts.clarity] : undefined;
  const px = (v: string) => parseFloat(v);
  const numericBlur = (v: string) => parseFloat(v);

  switch (kind) {
    case "bar":
      return {
        backgroundColor: clarity ? clarity.barBg : f.barBg,
        borderColor: f.barBorder.startsWith("var(") ? undefined : f.barBorder,
        backdropFilter: toneBackdropFilter(
          clarity ? numericBlur(clarity.barBlur) : px(f.barBlur),
          clarity ? clarity.saturate : f.barSaturate
        ),
        boxShadow: f.barShadow,
      };
    case "floating":
      return {
        backgroundColor: clarity ? clarity.floatingBg : f.floating.bg,
        borderColor: f.floating.border,
        backgroundImage: f.fill,
        backdropFilter: toneBackdropFilter(
          clarity ? numericBlur(clarity.floatingBlur) : px(f.floating.blur),
          clarity ? clarity.saturate : f.floating.saturate
        ),
        boxShadow: f.floating.shadow.replace("var(--tone-glass-dialog-shadow)", f.dialogShadow),
      };
    case "pill":
      return {
        backgroundColor: clarity ? clarity.bg : f.pillBg,
        borderColor: f.pillBorder,
        backgroundImage: f.pillFill,
        backdropFilter: toneBackdropFilter(
          px(f.pillBlur),
          clarity ? clarity.saturate : f.pillSaturate
        ),
        boxShadow: f.pillShadow,
      };
    case "pillActive":
      return {
        backgroundColor: clarity ? clarity.bgElevated : f.pillActiveBg,
        borderColor: f.pillBorder,
        backgroundImage: f.fillElevated,
        backdropFilter: toneBackdropFilter(
          px(f.pillBlur),
          clarity ? clarity.saturate : f.pillSaturate
        ),
        boxShadow: f.pillActiveShadow,
      };
    case "nested":
      return {
        backgroundColor: f.nested.bg,
        borderColor: f.nested.border,
        backgroundImage: f.nested.fill === "none" ? undefined : f.nested.fill,
        boxShadow: f.nested.shadow,
      };
    case "media":
      return {
        backgroundColor: clarity ? clarity.mediaBg : f.media.bg,
        borderColor: f.media.border,
        backdropFilter: toneBackdropFilter(
          clarity ? numericBlur(clarity.mediaBlur) : px(f.media.blur),
          clarity ? clarity.mediaSaturate : f.media.saturate
        ),
        boxShadow: f.media.shadow,
      };
    case "base":
    default:
      return {
        backgroundColor: clarity ? clarity.bg : f.bg,
        borderColor: f.border,
        backgroundImage: f.fill,
        backdropFilter: toneBackdropFilter(
          clarity ? numericBlur(clarity.blur) : px(f.blur),
          clarity ? clarity.saturate : f.saturate
        ),
      };
  }
}
