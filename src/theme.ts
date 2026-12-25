/**
 * NSH Tone theme runtime: presets, OKLCH derivation, ThemeController and
 * token helpers. Built on NSH's global `setTheme` + reactive `token()`:
 * switching theme composes a complete `cssVars` theme (base generated theme
 * + derived overrides) and sets it, so every `tone-*` token and the NSH
 * built-in aliases (`background`, `primary`, ...) follow at once.
 */
import { setTheme, signal, token } from "nsh";
import { BASE_TONE_THEME } from "./generated/base-theme";
import { TONE_THEME_PRESETS } from "./generated/theme-presets";
import {
  computeWcagContrast,
  ensureContrastL,
  hexToOklch,
  hexWithAlpha,
  normalizeHexOrNull,
  oklchToHex,
  pickReadableForeground,
} from "./color";

export type ToneCanvasId = "sand" | "neutral" | "slate" | "paper";
export type ToneDensity = "compact" | "default" | "spacious";
export type ToneFontSize = "12" | "13" | "14" | "15" | "16" | "17" | "18" | "19" | "20";
export type ToneRadius = "none" | "sm" | "md" | "lg" | "full";
export type ToneFontWeight = "light" | "normal" | "bold";
export type ToneMotionMode = "full" | "reduced" | "instant";

export interface ToneThemeConfig {
  canvas: ToneCanvasId;
  /** One of the six curated preset ids or a `#rrggbb` hex for OKLCH derivation. */
  accent: string;
  density: ToneDensity;
  fontSize: ToneFontSize;
  radius: ToneRadius;
  fontWeight: ToneFontWeight;
  motion: ToneMotionMode;
}

export const DEFAULT_TONE_CONFIG: ToneThemeConfig = {
  canvas: "neutral",
  accent: "obsidian",
  density: "default",
  fontSize: "15",
  radius: "md",
  fontWeight: "normal",
  motion: "full",
};

export const TONE_CANVAS_IDS: readonly ToneCanvasId[] = ["neutral", "sand", "slate", "paper"];
export const TONE_ACCENT_IDS: readonly string[] = [
  "obsidian",
  "terracotta",
  "cobalt",
  "forest",
  "indigo",
  "crimson",
];
export const TONE_DENSITIES: readonly ToneDensity[] = ["compact", "default", "spacious"];
export const TONE_FONT_SIZES: readonly ToneFontSize[] = [
  "12", "13", "14", "15", "16", "17", "18", "19", "20",
];
export const TONE_RADII: readonly ToneRadius[] = ["none", "sm", "md", "lg", "full"];
export const TONE_FONT_WEIGHTS: readonly ToneFontWeight[] = ["light", "normal", "bold"];
export const TONE_MOTION_MODES: readonly ToneMotionMode[] = ["full", "reduced", "instant"];

interface CanvasPolarity {
  bg: string;
  stage: string;
  subtle: string;
  surface: string;
  popover?: string;
  input?: string;
  recessed?: string;
  border: string;
  borderStrong: string;
  borderControl?: string;
  borderHover?: string;
  ink: string;
  inkSecondary: string;
  inkMuted: string;
  inkFaint: string;
  primary: string;
  primaryHover: string;
  onPrimary: string;
}

interface CanvasPreset {
  id: ToneCanvasId;
  labelZh: string;
  labelEn: string;
  swatchLight: string;
  swatchDark: string;
  light: CanvasPolarity;
  dark: CanvasPolarity;
}

interface AccentTokens {
  accent: string;
  solid: string;
  solidHover: string;
  active: string;
  onAccent: string;
  ink: string;
  soft: string;
  border: string;
  ring: string;
  selectionBg: string;
  bgSelected: string;
}

interface AccentPreset {
  id: string;
  labelZh: string;
  labelEn: string;
  hex: string;
  isMono: boolean;
  light: AccentTokens;
  dark: AccentTokens;
}

interface StatusSeeds {
  success: string;
  warning: string;
  danger: string;
  info: string;
  ai: string;
}

interface StatusGroup {
  base: string;
  solid: string;
  solidHover: string;
  ink: string;
  soft: string;
  border: string;
  onSolid: string;
}

interface PresetsData {
  canvases: readonly CanvasPreset[];
  accents: readonly AccentPreset[];
  statusSeeds: { light: StatusSeeds; dark: StatusSeeds };
  density: Record<ToneDensity, Record<string, number>>;
  fontSizeScale: Record<string, number>;
  fontLeading: Record<string, { body: number; normal: number }>;
  radii: Record<ToneRadius, { sm: number; md: number; lg: number; xl: number; cornerShape: string }>;
  weights: Record<ToneFontWeight, Record<string, number>>;
  layout: { "parent-pad": number; "button-gap": number };
}

const PRESETS = TONE_THEME_PRESETS as unknown as PresetsData;
const STATUS_KEYS = ["success", "warning", "danger", "info", "ai"] as const;
type StatusKey = (typeof STATUS_KEYS)[number];

function round(n: number, decimals = 2): number {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
}

function findCanvas(id: string): CanvasPreset {
  return PRESETS.canvases.find((c) => c.id === id) ?? PRESETS.canvases[0]!;
}

function resolveAccent(input: string): { preset: AccentPreset | null; hex: string; isMono: boolean } {
  const cleaned = input.trim().toLowerCase();
  const preset = PRESETS.accents.find((p) => p.id === cleaned) ?? null;
  if (preset) return { preset, hex: preset.hex, isMono: preset.isMono };
  const normalized = normalizeHexOrNull(cleaned);
  if (normalized) {
    const ok = hexToOklch(normalized);
    return { preset: null, hex: normalized, isMono: ok.c < 0.025 };
  }
  const fallback = PRESETS.accents[0]!;
  return { preset: fallback, hex: fallback.hex, isMono: fallback.isMono };
}

/**
 * Light and dark accent tokens for a curated preset or custom hex, matching
 * Tone's `deriveToneOklchTheme`: curated presets keep their calibrated Radix
 * steps (with the ink WCAG guard); custom hex derives restrained OKLCH steps
 * with AA/AAA guarantees; achromatic hex uses the monochrome branch.
 */
export function deriveAccentTokens(
  accentInput: string,
  canvas: Pick<CanvasPreset, "light" | "dark">
): { light: AccentTokens; dark: AccentTokens } {
  const resolved = resolveAccent(accentInput);
  const lightBg = canvas.light.bg;
  const darkBg = canvas.dark.bg;

  if (resolved.preset) {
    const cal = resolved.preset;
    const light = { ...cal.light };
    const dark = { ...cal.dark };
    if (!resolved.isMono && !computeWcagContrast(light.ink, lightBg).passesAA) {
      light.ink = ensureContrastL(hexToOklch(light.ink), lightBg, "darker", 4.65);
    }
    return { light, dark };
  }

  const base = hexToOklch(resolved.hex);
  if (resolved.isMono) {
    if (base.l < 0.24 || base.l > 0.9) {
      const obsidian = PRESETS.accents[0]!;
      return { light: { ...obsidian.light }, dark: { ...obsidian.dark } };
    }
    const cNeutral = Math.min(0.02, base.c);
    const h = base.h;
    const lightSolid = ensureContrastL(
      { l: Math.min(0.52, Math.max(0.24, base.l)), c: cNeutral, h },
      "#ffffff",
      "darker",
      4.6
    );
    const lightSolidOk = hexToOklch(lightSolid);
    const lightAccent = lightSolid;
    const light: AccentTokens = {
      accent: lightAccent,
      solid: lightSolid,
      solidHover: oklchToHex(Math.max(0.2, lightSolidOk.l - 0.06), cNeutral, h),
      active: oklchToHex(Math.max(0.16, lightSolidOk.l - 0.11), cNeutral, h),
      onAccent: pickReadableForeground(lightSolid, "#fdfdfc", "#111110"),
      ink: ensureContrastL({ l: lightSolidOk.l, c: cNeutral, h }, lightBg, "darker", 4.7),
      soft: oklchToHex(0.955, Math.min(0.008, cNeutral), h),
      border: oklchToHex(0.86, Math.min(0.012, cNeutral), h),
      ring: hexWithAlpha(lightAccent, 0.24),
      selectionBg: hexWithAlpha(lightAccent, 0.14),
      bgSelected: hexWithAlpha(lightAccent, 0.08),
    };
    const darkAccent = ensureContrastL(
      { l: Math.max(0.68, Math.min(0.88, 1 - base.l + 0.18)), c: cNeutral, h },
      darkBg,
      "lighter",
      5.0
    );
    const darkAccentOk = hexToOklch(darkAccent);
    const dark: AccentTokens = {
      accent: darkAccent,
      solid: darkAccent,
      solidHover: oklchToHex(Math.min(0.92, darkAccentOk.l + 0.06), cNeutral, h),
      active: oklchToHex(Math.max(0.56, darkAccentOk.l - 0.06), cNeutral, h),
      onAccent: pickReadableForeground(darkAccent, "#ffffff", "#111110"),
      ink: ensureContrastL(
        { l: Math.min(0.9, darkAccentOk.l + 0.06), c: cNeutral, h },
        darkBg,
        "lighter",
        6.0
      ),
      soft: hexWithAlpha(darkAccent, 0.12),
      border: hexWithAlpha(darkAccent, 0.26),
      ring: hexWithAlpha(darkAccent, 0.3),
      selectionBg: hexWithAlpha(darkAccent, 0.2),
      bgSelected: hexWithAlpha(darkAccent, 0.13),
    };
    return { light, dark };
  }

  const cClamped = Math.max(0.06, Math.min(0.18, base.c));
  const h = base.h;
  const lightAccent = oklchToHex(Math.min(0.58, Math.max(0.42, base.l)), cClamped, h);
  const lightSolid = ensureContrastL(
    { l: Math.min(0.54, Math.max(0.4, base.l - 0.03)), c: cClamped, h },
    "#ffffff",
    "darker",
    4.6
  );
  const lightSolidOk = hexToOklch(lightSolid);
  const light: AccentTokens = {
    accent: lightAccent,
    solid: lightSolid,
    solidHover: oklchToHex(Math.max(0.28, lightSolidOk.l - 0.06), lightSolidOk.c, h),
    active: oklchToHex(Math.max(0.22, lightSolidOk.l - 0.11), lightSolidOk.c, h),
    onAccent: pickReadableForeground(lightSolid, "#ffffff", "#111110"),
    ink: ensureContrastL({ l: lightSolidOk.l, c: cClamped, h }, lightBg, "darker", 4.7),
    soft: oklchToHex(0.964, Math.min(0.024, cClamped * 0.18), h),
    border: oklchToHex(0.875, Math.min(0.062, cClamped * 0.42), h),
    ring: hexWithAlpha(lightAccent, 0.28),
    selectionBg: hexWithAlpha(lightAccent, 0.16),
    bgSelected: hexWithAlpha(lightAccent, 0.09),
  };
  const darkChroma = Math.min(0.145, cClamped * 0.84);
  const darkAccent = ensureContrastL({ l: 0.68, c: darkChroma, h }, darkBg, "lighter", 5.0);
  const darkAccentOk = hexToOklch(darkAccent);
  const dark: AccentTokens = {
    accent: darkAccent,
    solid: darkAccent,
    solidHover: oklchToHex(Math.min(0.84, darkAccentOk.l + 0.06), darkChroma * 0.92, h),
    active: oklchToHex(Math.max(0.54, darkAccentOk.l - 0.05), darkChroma, h),
    onAccent: pickReadableForeground(darkAccent, "#ffffff", "#111110"),
    ink: ensureContrastL(
      { l: Math.min(0.82, darkAccentOk.l + 0.07), c: darkChroma * 0.85, h },
      darkBg,
      "lighter",
      6.0
    ),
    soft: hexWithAlpha(darkAccent, 0.15),
    border: hexWithAlpha(darkAccent, 0.34),
    ring: hexWithAlpha(darkAccent, 0.36),
    selectionBg: hexWithAlpha(darkAccent, 0.24),
    bgSelected: hexWithAlpha(darkAccent, 0.16),
  };
  return { light, dark };
}

/** Calibrates a semantic status group for a canvas (Tone `deriveCalibratedStatusGroup`). */
export function deriveStatusGroup(
  seedHex: string,
  statusKey: StatusKey,
  polarity: "light" | "dark",
  bgHex: string,
  surfaceHex: string,
  subtleHex: string
): StatusGroup {
  const seedOk = hexToOklch(seedHex);
  const darkInkCandidate = polarity === "dark" ? "#111110" : "#1a1a17";

  let base = seedHex;
  const grounds = [bgHex, surfaceHex, subtleHex];
  let worstBaseGround = grounds[0]!;
  for (const g of grounds) {
    if (computeWcagContrast(base, g).ratio < computeWcagContrast(base, worstBaseGround).ratio) {
      worstBaseGround = g;
    }
  }
  if (computeWcagContrast(base, worstBaseGround).ratio < 3.0) {
    base = ensureContrastL(seedOk, worstBaseGround, polarity === "light" ? "darker" : "lighter", 3.15);
  }

  const preferredSolidSeed =
    statusKey === "warning" && polarity === "light" && seedHex === "#b87700" ? "#ffc53d" : seedHex;
  const preferredSolidOk = hexToOklch(preferredSolidSeed);
  const onSolid = pickReadableForeground(preferredSolidSeed, "#ffffff", darkInkCandidate);
  let solid = preferredSolidSeed;
  if (computeWcagContrast(onSolid, solid).ratio < 4.5) {
    solid = ensureContrastL(preferredSolidOk, onSolid, onSolid === "#ffffff" ? "darker" : "lighter", 4.65);
  }
  const solidOk = hexToOklch(solid);
  const solidHover =
    polarity === "light"
      ? oklchToHex(Math.max(0.24, solidOk.l - 0.05), solidOk.c, solidOk.h)
      : oklchToHex(Math.min(0.86, solidOk.l + 0.05), solidOk.c * 0.96, solidOk.h);

  const soft =
    polarity === "light"
      ? oklchToHex(0.966, Math.min(0.026, seedOk.c * 0.18), seedOk.h)
      : hexWithAlpha(seedHex, 0.16);
  const border =
    polarity === "light"
      ? oklchToHex(0.875, Math.min(0.064, seedOk.c * 0.42), seedOk.h)
      : hexWithAlpha(seedHex, 0.34);

  const inkGrounds = polarity === "light" ? [bgHex, surfaceHex, soft] : [bgHex, surfaceHex];
  let ink = ensureContrastL(
    {
      l: polarity === "light" ? Math.min(0.48, seedOk.l) : Math.max(0.76, seedOk.l),
      c: polarity === "light" ? Math.min(0.16, seedOk.c) : Math.min(0.14, seedOk.c * 0.92),
      h: seedOk.h,
    },
    polarity === "light" ? bgHex : surfaceHex,
    polarity === "light" ? "darker" : "lighter",
    polarity === "light" ? 4.8 : 6.0
  );
  for (const g of inkGrounds) {
    if (computeWcagContrast(ink, g, bgHex).ratio < 4.5) {
      ink = ensureContrastL(hexToOklch(ink), g, polarity === "light" ? "darker" : "lighter", 4.65);
    }
  }
  if (polarity === "dark" && computeWcagContrast(ink, soft, bgHex).ratio < 4.5) {
    ink = ensureContrastL(hexToOklch(ink), surfaceHex, "lighter", 7.2);
  }
  return { base, solid, solidHover, ink, soft, border, onSolid };
}

function switchThumbChecked(accentHex: string, isMono: boolean): string {
  const ok = hexToOklch(accentHex);
  const nearWhiteAchromatic = (isMono && ok.l >= 0.72) || (ok.l >= 0.88 && ok.c < 0.045);
  return nearWhiteAchromatic ? "#0a0a0b" : "#ffffff";
}

export interface DerivedToneTheme {
  config: ToneThemeConfig;
  canvasId: ToneCanvasId;
  accentHex: string;
  accentPresetId: string | null;
  isMono: boolean;
  oklch: { l: number; c: number; h: number };
  semanticCollision: "danger" | "success" | "warning" | null;
  /** Raw `tone-*` colour token overrides for the NSH theme's light/dark sections. */
  light: Record<string, string>;
  dark: Record<string, string>;
  /** Raw `tone-*` and NSH step number overrides for the NSH theme's theme section. */
  numbers: Record<string, string | number>;
  wcag: {
    lightSolid: number;
    lightInk: number;
    darkSolid: number;
    darkInk: number;
  };
}

export function deriveToneTheme(partial: Partial<ToneThemeConfig> = {}): DerivedToneTheme {
  const config: ToneThemeConfig = { ...DEFAULT_TONE_CONFIG, ...partial };
  const canvas = findCanvas(config.canvas);
  const resolved = resolveAccent(config.accent);
  const baseOklch = hexToOklch(resolved.hex);
  let semanticCollision: DerivedToneTheme["semanticCollision"] = null;
  if (!resolved.isMono && baseOklch.c >= 0.085) {
    if (baseOklch.h <= 32 || baseOklch.h >= 344) semanticCollision = "danger";
    else if (baseOklch.h >= 134 && baseOklch.h <= 172) semanticCollision = "success";
    else if (baseOklch.h >= 72 && baseOklch.h <= 102) semanticCollision = "warning";
  }
  const accent = deriveAccentTokens(config.accent, canvas);
  const lc = canvas.light;
  const dc = canvas.dark;

  const light: Record<string, string> = {
    "tone-bg": lc.bg,
    "tone-canvas-base": lc.bg,
    "tone-bg-stage": lc.stage,
    "tone-bg-recessed": lc.recessed ?? lc.stage,
    "tone-bg-sidebar": lc.subtle,
    "tone-bg-subtle": lc.subtle,
    "tone-bg-muted": hexWithAlpha(lc.ink, 0.05),
    "tone-bg-surface": lc.surface,
    "tone-bg-card": lc.surface,
    "tone-bg-elevated": lc.surface,
    "tone-bg-popover": lc.popover ?? lc.surface,
    "tone-bg-input": lc.input ?? lc.surface,
    "tone-bg-hover": hexWithAlpha(lc.ink, 0.04),
    "tone-bg-active": hexWithAlpha(lc.ink, 0.08),
    "tone-bg-bubble": lc.stage,
    "tone-bg-disabled": hexWithAlpha(lc.ink, 0.04),
    "tone-switch-track": lc.borderStrong,
    "tone-switch-thumb-checked": switchThumbChecked(accent.light.accent, resolved.isMono),
    "tone-control-track": hexWithAlpha(lc.ink, 0.055),
    "tone-rail": hexWithAlpha(lc.ink, 0.065),
    "tone-rivet": hexWithAlpha(lc.ink, 0.14),
    "tone-optical-grid-line": hexWithAlpha(lc.ink, 0.08),
    "tone-grid-line": hexWithAlpha(lc.ink, 0.045),
    "tone-stage-frame-mark": hexWithAlpha(lc.ink, 0.16),
    "tone-glass-bar-bg": hexWithAlpha(lc.bg, 0.84),
    "tone-secondary": lc.stage,
    "tone-secondary-hover": lc.border,
    "tone-ink-on-secondary": lc.ink,
    "tone-border": lc.border,
    "tone-border-subtle": hexWithAlpha(lc.ink, 0.055),
    "tone-border-control": lc.borderControl ?? lc.borderStrong,
    "tone-border-control-soft": "var(--tone-border-control)",
    "tone-border-strong": lc.borderStrong,
    "tone-ink": lc.ink,
    "tone-ink-secondary": lc.inkSecondary,
    "tone-ink-muted": lc.inkMuted,
    "tone-ink-faint": lc.inkFaint,
    "tone-primary": lc.primary,
    "tone-primary-hover": lc.primaryHover,
    "tone-ink-on-primary": lc.onPrimary,
    "tone-accent": accent.light.accent,
    "tone-accent-solid": accent.light.solid,
    "tone-accent-solid-hover": accent.light.solidHover,
    "tone-accent-active": accent.light.active,
    "tone-ink-on-accent": accent.light.onAccent,
    "tone-accent-hover": accent.light.solidHover,
    "tone-accent-ink": accent.light.ink,
    "tone-accent-soft": accent.light.soft,
    "tone-accent-border": accent.light.border,
    "tone-control-accent": "var(--tone-accent)",
    "tone-bg-selected": accent.light.bgSelected,
    "tone-ring": accent.light.ring,
    "tone-selection-bg": accent.light.selectionBg,
    "tone-chart-4": accent.light.accent,
  };
  const dark: Record<string, string> = {
    "tone-bg": dc.bg,
    "tone-canvas-base": dc.bg,
    "tone-bg-stage": dc.stage,
    "tone-bg-recessed": dc.recessed ?? dc.subtle,
    "tone-bg-sidebar": dc.subtle,
    "tone-bg-subtle": dc.subtle,
    "tone-bg-muted": hexWithAlpha(dc.ink, 0.08),
    "tone-bg-surface": dc.surface,
    "tone-bg-card": dc.surface,
    "tone-bg-elevated": dc.stage,
    "tone-bg-popover": dc.popover ?? dc.surface,
    "tone-bg-input": dc.input ?? dc.subtle,
    "tone-bg-hover": hexWithAlpha(dc.ink, 0.065),
    "tone-bg-active": hexWithAlpha(dc.ink, 0.11),
    "tone-bg-bubble": dc.popover ?? dc.surface,
    "tone-bg-disabled": hexWithAlpha(dc.ink, 0.045),
    "tone-switch-track": dc.borderStrong,
    "tone-switch-thumb-checked": switchThumbChecked(accent.dark.accent, resolved.isMono),
    "tone-control-track": hexWithAlpha(dc.ink, 0.08),
    "tone-control-thumb": dc.stage,
    "tone-rail": hexWithAlpha(dc.ink, 0.08),
    "tone-rivet": hexWithAlpha(dc.ink, 0.16),
    "tone-optical-grid-line": hexWithAlpha(dc.ink, 0.09),
    "tone-grid-line": hexWithAlpha(dc.ink, 0.055),
    "tone-stage-frame-mark": hexWithAlpha(dc.ink, 0.2),
    "tone-glass-bar-bg": hexWithAlpha(dc.bg, 0.82),
    "tone-secondary": dc.stage,
    "tone-secondary-hover": dc.borderStrong,
    "tone-ink-on-secondary": dc.ink,
    "tone-border": dc.border,
    "tone-border-subtle": hexWithAlpha(dc.ink, 0.06),
    "tone-border-control": dc.borderControl ?? dc.borderStrong,
    "tone-border-control-soft": "var(--tone-border-control)",
    "tone-border-strong": dc.borderStrong,
    "tone-ink": dc.ink,
    "tone-ink-secondary": dc.inkSecondary,
    "tone-ink-muted": dc.inkMuted,
    "tone-ink-faint": dc.inkFaint,
    "tone-primary": dc.primary,
    "tone-primary-hover": dc.primaryHover,
    "tone-ink-on-primary": dc.onPrimary,
    "tone-accent": accent.dark.accent,
    "tone-accent-solid": accent.dark.solid,
    "tone-accent-solid-hover": accent.dark.solidHover,
    "tone-accent-active": accent.dark.active,
    "tone-ink-on-accent": accent.dark.onAccent,
    "tone-accent-hover": accent.dark.solidHover,
    "tone-accent-ink": accent.dark.ink,
    "tone-accent-soft": accent.dark.soft,
    "tone-accent-border": accent.dark.border,
    "tone-control-accent": "var(--tone-accent)",
    "tone-bg-selected": accent.dark.bgSelected,
    "tone-ring": accent.dark.ring,
    "tone-selection-bg": accent.dark.selectionBg,
    "tone-chart-4": accent.dark.accent,
  };
  if (lc.borderHover) light["tone-border-hover"] = lc.borderHover;
  if (dc.borderHover) dark["tone-border-hover"] = dc.borderHover;

  for (const key of STATUS_KEYS) {
    const lg = deriveStatusGroup(
      PRESETS.statusSeeds.light[key],
      key,
      "light",
      lc.bg,
      lc.surface,
      lc.subtle
    );
    light[`tone-${key}`] = lg.base;
    light[`tone-${key}-solid`] = lg.solid;
    light[`tone-${key}-solid-hover`] = lg.solidHover;
    light[`tone-${key}-ink`] = lg.ink;
    light[`tone-${key}-soft`] = lg.soft;
    light[`tone-${key}-border`] = lg.border;
    light[`tone-ink-on-${key}`] = lg.onSolid;

    const dg = deriveStatusGroup(
      PRESETS.statusSeeds.dark[key],
      key,
      "dark",
      dc.bg,
      dc.surface,
      dc.subtle
    );
    dark[`tone-${key}`] = dg.base;
    dark[`tone-${key}-solid`] = dg.solid;
    dark[`tone-${key}-solid-hover`] = dg.solidHover;
    dark[`tone-${key}-ink`] = dg.ink;
    dark[`tone-${key}-soft`] = dg.soft;
    dark[`tone-${key}-border`] = dg.border;
    dark[`tone-ink-on-${key}`] = dg.onSolid;
  }

  return {
    config,
    canvasId: canvas.id,
    accentHex: resolved.hex,
    accentPresetId: resolved.preset ? resolved.preset.id : null,
    isMono: resolved.isMono,
    oklch: baseOklch,
    semanticCollision,
    light,
    dark,
    numbers: buildNumberOverrides(config),
    wcag: {
      lightSolid: computeWcagContrast(accent.light.onAccent, accent.light.solid).ratio,
      lightInk: computeWcagContrast(accent.light.ink, lc.bg).ratio,
      darkSolid: computeWcagContrast(accent.dark.onAccent, accent.dark.solid).ratio,
      darkInk: computeWcagContrast(accent.dark.ink, dc.bg).ratio,
    },
  };
}

function buildNumberOverrides(config: ToneThemeConfig): Record<string, string | number> {
  const numbers: Record<string, string | number> = {};

  // Density axis.
  const density = PRESETS.density[config.density] ?? PRESETS.density.default;
  for (const [key, value] of Object.entries(density)) {
    numbers[`tone-${key}`] = `${value}px`;
  }

  // Font size axis (derived from Tone's 15pt base and scale ladder).
  const size = config.fontSize;
  const scale = PRESETS.fontSizeScale[size] ?? 1;
  const leading = PRESETS.fontLeading[size] ?? PRESETS.fontLeading["15"]!;
  numbers["tone-font-scale"] = scale;
  numbers["tone-ui-font-size"] = `${size}px`;
  numbers["tone-text-2xs"] = `${round(Math.max(12 * scale, 12))}px`;
  numbers["tone-text-xs"] = `${round(Math.max(12 * scale, 12))}px`;
  numbers["tone-text-sm"] = `${round(Math.max(13 * scale, 12))}px`;
  numbers["tone-text-caption"] = `${round(Math.max(14 * scale, 12))}px`;
  numbers["tone-text-base"] = `${Number(size)}px`;
  numbers["tone-text-lg"] = `${round(17 * scale)}px`;
  numbers["tone-text-xl"] = `${round(19 * scale)}px`;
  numbers["tone-text-xl-plus"] = `${round(21 * scale)}px`;
  numbers["tone-text-2xl"] = `${round(25 * scale)}px`;
  numbers["tone-text-3xl"] = `${round(31 * scale)}px`;
  numbers["tone-leading-body"] = leading.body;
  numbers["tone-leading-normal"] = leading.normal;

  // Radius axis, including NSH's `radius` / `radius-*` steps.
  const radii = PRESETS.radii[config.radius] ?? PRESETS.radii.md;
  numbers["tone-radius-sm"] = `${radii.sm}px`;
  numbers["tone-radius-md"] = `${radii.md}px`;
  numbers["tone-radius-lg"] = `${radii.lg}px`;
  numbers["tone-radius-xl"] = `${radii.xl}px`;
  numbers["radius"] = `${radii.md}px`;
  numbers["radius-sm"] = `${radii.sm}px`;
  numbers["radius-md"] = `${radii.md}px`;
  numbers["radius-lg"] = `${radii.lg}px`;
  numbers["radius-xl"] = `${radii.xl}px`;
  const parentPad = PRESETS.layout["parent-pad"];
  numbers["tone-radius-concentric"] =
    config.radius === "none" ? "0px" : `${Math.max(radii.lg - parentPad, 2)}px`;

  // Font weight axis.
  const weights = PRESETS.weights[config.fontWeight] ?? PRESETS.weights.normal;
  for (const [key, value] of Object.entries(weights)) numbers[`tone-weight-${key}`] = value;

  // Motion axis: instant zeroes durations; reduced caps movement at 120ms (skeleton keeps its sweep).
  if (config.motion !== "full") {
    const theme = BASE_TONE_THEME.cssVars.theme as Record<string, string | number>;
    for (const key of Object.keys(theme)) {
      if (!key.startsWith("tone-dur-") && key !== "tone-marquee-duration") continue;
      if (config.motion === "instant") {
        numbers[key] = 0;
      } else if (key === "tone-dur-skeleton") {
        numbers[key] = 1600;
      } else {
        numbers[key] = 120;
      }
    }
  }
  return numbers;
}

/** Composes a complete NSH theme object (base generated theme + overrides). */
export function composeToneTheme(partial: Partial<ToneThemeConfig> = {}): {
  cssVars: {
    theme: Record<string, string | number>;
    light: Record<string, string | number>;
    dark: Record<string, string | number>;
  };
} {
  const derived = deriveToneTheme(partial);
  const base = BASE_TONE_THEME.cssVars as {
    theme: Record<string, string | number>;
    light: Record<string, string | number>;
    dark: Record<string, string | number>;
  };
  return {
    cssVars: {
      theme: { ...base.theme, ...derived.numbers },
      light: { ...base.light, ...derived.light },
      dark: { ...base.dark, ...derived.dark },
    },
  };
}

/** Reactive current global config. */
const configSignal = signal<ToneThemeConfig>({ ...DEFAULT_TONE_CONFIG });

export function toneThemeConfig(): ToneThemeConfig {
  return configSignal();
}

/** Applies the composed theme to NSH's global theme (`setTheme`). */
export function applyToneTheme(partial: Partial<ToneThemeConfig> = {}): void {
  setTheme(composeToneTheme(partial));
}

export const ToneThemeController = {
  get(): ToneThemeConfig {
    return configSignal();
  },
  /** Merges `partial` into the config, publishes it and applies the theme. */
  set(partial: Partial<ToneThemeConfig>): ToneThemeConfig {
    const next: ToneThemeConfig = { ...configSignal(), ...partial };
    configSignal.set(next);
    setTheme(composeToneTheme(next));
    return next;
  },
  reset(): ToneThemeConfig {
    return ToneThemeController.set({ ...DEFAULT_TONE_CONFIG });
  },
  /** Re-applies the current config (e.g. after an app-level `setTheme`). */
  apply(): void {
    setTheme(composeToneTheme(configSignal()));
  },
  setCanvas(canvas: ToneCanvasId): ToneThemeConfig {
    return ToneThemeController.set({ canvas });
  },
  setAccent(accent: string): ToneThemeConfig {
    return ToneThemeController.set({ accent });
  },
  setDensity(density: ToneDensity): ToneThemeConfig {
    return ToneThemeController.set({ density });
  },
  setFontSize(fontSize: ToneFontSize): ToneThemeConfig {
    return ToneThemeController.set({ fontSize });
  },
  setRadius(radius: ToneRadius): ToneThemeConfig {
    return ToneThemeController.set({ radius });
  },
  setFontWeight(fontWeight: ToneFontWeight): ToneThemeConfig {
    return ToneThemeController.set({ fontWeight });
  },
  setMotion(motion: ToneMotionMode): ToneThemeConfig {
    return ToneThemeController.set({ motion });
  },
  derive(partial: Partial<ToneThemeConfig> = {}): DerivedToneTheme {
    return deriveToneTheme({ ...configSignal(), ...partial });
  },
};

/** Reads an NSH theme token reactively (`token()` with an untyped name). */
export function toneToken(name: string): string | number {
  return (token as unknown as (n: string) => string | number)(name);
}

/** Reads a colour token as `#rrggbbaa`, falling back to transparent. */
export function toneColor(name: string): string {
  const v = toneToken(name);
  return typeof v === "string" ? v : "#00000000";
}

let darkVarsConfig: ToneThemeConfig | null = null;
let darkVarsCache: Record<string, string | number> | null = null;

/**
 * Reads a token resolved for the dark scheme without changing the app's
 * appearance (for always-dark surfaces such as the lightbox). Reactive to
 * the global theme config; the derived dark map is cached per config.
 */
export function toneDarkToken(name: string): string | number {
  const cfg = toneThemeConfig();
  if (cfg !== darkVarsConfig || !darkVarsCache) {
    darkVarsConfig = cfg;
    darkVarsCache = composeToneTheme(cfg).cssVars.dark;
  }
  return darkVarsCache[name] ?? "";
}

/** Reads a dark-scheme colour token as a CSS colour string. */
export function toneDarkColor(name: string): string {
  const v = toneDarkToken(name);
  return typeof v === "string" && v ? v : toneColor(name);
}

let lightVarsConfig: ToneThemeConfig | null = null;
let lightVarsCache: Record<string, string | number> | null = null;

/**
 * Reads a token resolved for the light scheme without changing the app's
 * appearance (for always-light paper such as printed QR codes under a dark
 * theme). Reactive to the global theme config; cached per config.
 */
export function toneLightToken(name: string): string | number {
  const cfg = toneThemeConfig();
  if (cfg !== lightVarsConfig || !lightVarsCache) {
    lightVarsConfig = cfg;
    lightVarsCache = composeToneTheme(cfg).cssVars.light;
  }
  return lightVarsCache[name] ?? "";
}

/** Reads a light-scheme colour token as a CSS colour string. */
export function toneLightColor(name: string): string {
  const v = toneLightToken(name);
  return typeof v === "string" && v ? v : toneColor(name);
}

/** Resolved numeric metrics for the current axis settings (used by looks and scopes). */
export interface ToneMetrics {
  density: ToneDensity;
  fontSize: ToneFontSize;
  radius: ToneRadius;
  fontWeight: ToneFontWeight;
  fontScale: number;
  uiFontSize: number;
  text: Record<string, number>;
  leadingBody: number;
  leadingNormal: number;
  controlH: number;
  controlHSm: number;
  controlHMd: number;
  controlHLg: number;
  rowPy: number;
  cardP: number;
  gapInline: number;
  gapField: number;
  gapSection: number;
  gridGutter: number;
  radii: { sm: number; md: number; lg: number; xl: number };
  radiusConcentric: number;
  weights: Record<string, number>;
}

/** Tone's default color for a color picker before the user picks one (opaque black). */
export const TONE_COLOR_PICKER_DEFAULT = "#000000";

export type ToneAxisSettings = Pick<
  ToneThemeConfig,
  "density" | "fontSize" | "radius" | "fontWeight"
>;

export function deriveMetrics(settings: ToneAxisSettings = DEFAULT_TONE_CONFIG): ToneMetrics {
  const n = buildNumberOverrides({ ...DEFAULT_TONE_CONFIG, ...settings, motion: "full" });
  const num = (key: string) => {
    const v = n[key];
    return typeof v === "number" ? v : parseFloat(String(v ?? "0"));
  };
  return {
    density: settings.density,
    fontSize: settings.fontSize,
    radius: settings.radius,
    fontWeight: settings.fontWeight,
    fontScale: num("tone-font-scale"),
    uiFontSize: num("tone-ui-font-size"),
    text: {
      "2xs": num("tone-text-2xs"),
      xs: num("tone-text-xs"),
      sm: num("tone-text-sm"),
      caption: num("tone-text-caption"),
      base: num("tone-text-base"),
      lg: num("tone-text-lg"),
      xl: num("tone-text-xl"),
      "xl-plus": num("tone-text-xl-plus"),
      "2xl": num("tone-text-2xl"),
      "3xl": num("tone-text-3xl"),
    },
    leadingBody: num("tone-leading-body"),
    leadingNormal: num("tone-leading-normal"),
    controlH: num("tone-control-h"),
    controlHSm: num("tone-control-h-sm"),
    controlHMd: num("tone-control-h-md"),
    controlHLg: num("tone-control-h-lg"),
    rowPy: num("tone-row-py"),
    cardP: num("tone-card-p"),
    gapInline: num("tone-gap-inline"),
    gapField: num("tone-gap-field"),
    gapSection: num("tone-gap-section"),
    gridGutter: num("tone-grid-gutter"),
    radii: {
      sm: num("tone-radius-sm"),
      md: num("tone-radius-md"),
      lg: num("tone-radius-lg"),
      xl: num("tone-radius-xl"),
    },
    radiusConcentric: num("tone-radius-concentric"),
    weights: {
      light: num("tone-weight-light"),
      regular: num("tone-weight-regular"),
      medium: num("tone-weight-medium"),
      semibold: num("tone-weight-semibold"),
      bold: num("tone-weight-bold"),
    },
  };
}

/** Exposed for tests: the resolved preset table. */
export const TONE_PRESET_DATA = PRESETS;
