/**
 * Tone UI — Semantic Tokens outside the core schema files.
 *
 * Migrated from ToneNote `scripts/build-tokens.ts` (MIT) literals that are not
 * already expressed in `palettes.ts`, `geometry.ts`, `elevation.ts`,
 * `glass.ts`, or `motion.ts`. Together with those files this is the single
 * source for the NSH theme generator (`scripts/build-theme.ts`).
 *
 * Values keep Tone's units: lengths in points (px in Tone's web CSS = pt in NSH),
 * durations in ms, tracking in em, leading as a multiple of font size, opacity
 * and scales unitless, percentages as their numeric value.
 */

export interface ToneOverlayTokens {
  bgMuted: string;
  bgHover: string;
  bgSelected: string;
  bgActive: string;
  bgDisabled: string;
  bgBubble: string;
  controlTrack: string;
  controlThumb: string;
  controlThumbBorder: string;
  rail: string;
  rivet: string;
  opticalGridLine: string;
  gridLine: string;
  scrim: string;
  stageFrameMark: string;
  ringNeutral: string;
  borderSubtle: string;
  inkDisabled: string;
  primaryActive: string;
  switchThumbChecked: string;
  spectrumCool: string;
  spectrumMid: string;
  spectrumWarm: string;
}

/** Surface overlays, hairlines, controls and chart neutrals literal in Tone's build-tokens.ts. */
export const TONE_OVERLAY_TOKENS: { light: ToneOverlayTokens; dark: ToneOverlayTokens } = {
  light: {
    bgMuted: "rgba(9, 9, 11, 0.045)",
    bgHover: "rgba(9, 9, 11, 0.04)",
    bgSelected: "rgba(9, 9, 11, 0.06)",
    bgActive: "rgba(9, 9, 11, 0.08)",
    bgDisabled: "rgba(9, 9, 11, 0.04)",
    bgBubble: "#f4f4f5",
    controlTrack: "rgba(9, 9, 11, 0.055)",
    controlThumb: "#ffffff",
    controlThumbBorder: "rgba(9, 9, 11, 0.08)",
    rail: "rgba(9, 9, 11, 0.065)",
    rivet: "rgba(9, 9, 11, 0.14)",
    opticalGridLine: "rgba(9, 9, 11, 0.08)",
    gridLine: "rgba(9, 9, 11, 0.045)",
    scrim: "rgba(9, 9, 11, 0.24)",
    stageFrameMark: "rgba(9, 9, 11, 0.16)",
    ringNeutral: "rgba(9, 9, 11, 0.14)",
    borderSubtle: "rgba(9, 9, 11, 0.055)",
    inkDisabled: "#a1a1aa",
    primaryActive: "#000000",
    switchThumbChecked: "#ffffff",
    spectrumCool: "#4385be",
    spectrumMid: "#e4e4e7",
    spectrumWarm: "#da702c",
  },
  dark: {
    bgMuted: "rgba(255, 255, 255, 0.075)",
    bgHover: "rgba(255, 255, 255, 0.065)",
    bgSelected: "rgba(255, 255, 255, 0.1)",
    bgActive: "rgba(255, 255, 255, 0.11)",
    bgDisabled: "rgba(255, 255, 255, 0.045)",
    bgBubble: "#1d1d20",
    controlTrack: "rgba(255, 255, 255, 0.08)",
    controlThumb: "#27272a",
    controlThumbBorder: "rgba(255, 255, 255, 0.14)",
    rail: "rgba(255, 255, 255, 0.08)",
    rivet: "rgba(255, 255, 255, 0.16)",
    opticalGridLine: "rgba(255, 255, 255, 0.09)",
    gridLine: "rgba(255, 255, 255, 0.055)",
    scrim: "rgba(0, 0, 0, 0.58)",
    stageFrameMark: "rgba(255, 255, 255, 0.2)",
    ringNeutral: "rgba(255, 255, 255, 0.18)",
    borderSubtle: "rgba(255, 255, 255, 0.06)",
    inkDisabled: "#52525b",
    primaryActive: "#ffffff",
    switchThumbChecked: "#0a0a0b",
    spectrumCool: "#66a0c8",
    spectrumMid: "#3f3f46",
    spectrumWarm: "#da702c",
  },
};

/** Neutral secondary action tokens (Tone's build-tokens.ts literals; no schema file holds them). */
export const TONE_SECONDARY_SCHEMA = {
  light: { secondary: "#f4f4f5", hover: "#e8e8eb", ink: "#09090b" },
  dark: { secondary: "#222225", hover: "#2d2d32", ink: "#fafafa" },
} as const;

export interface ToneChartSeriesTokens {
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
  chart6: string;
  chart7: string;
  chart8: string;
  seq1: string;
  seq2: string;
  seq3: string;
  seq4: string;
  seq5: string;
  divNeg: string;
  divMid: string;
  divPos: string;
}

/**
 * Chart palette literals from Tone's build-tokens.ts; `chart3` equals
 * `TONE_CHART_SCHEMA`.
 */
export const TONE_CHART_SERIES_SCHEMA: { light: ToneChartSeriesTokens; dark: ToneChartSeriesTokens } = {
  light: {
    chart1: "#09090b",
    chart2: "#52525b",
    chart3: "#8c8c91",
    chart4: "#e54d2e",
    chart5: "#29a383",
    chart6: "#ffc53d",
    chart7: "#5b5bd6",
    chart8: "#0090ff",
    seq1: "#feebe7",
    seq2: "#f9c6bc",
    seq3: "#ec8e7b",
    seq4: "#e54d2e",
    seq5: "#d13415",
    divNeg: "#e5484d",
    divMid: "#e4e4e7",
    divPos: "#29a383",
  },
  dark: {
    chart1: "#fafafa",
    chart2: "#a1a1aa",
    chart3: "#71717a",
    chart4: "#e54d2e",
    chart5: "#29a383",
    chart6: "#ffc53d",
    chart7: "#5b5bd6",
    chart8: "#0090ff",
    seq1: "#3b1813",
    seq2: "#6e2920",
    seq3: "#ac3928",
    seq4: "#e54d2e",
    seq5: "#ff977d",
    divNeg: "#e5484d",
    divMid: "#27272a",
    divPos: "#29a383",
  },
};

export const TONE_TYPOGRAPHY_SCHEMA = {
  fonts: {
    sans: '"Tone CJK Sans", "Tone Sans", "InterVariable", "Inter Variable", "Inter", "MiSans VF", "MiSans", "HarmonyOS Sans", "HarmonyOS Sans SC", "OPPO Sans 4.0", "Tone CJK Local", "Tone CJK Fallback", -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", sans-serif',
    display:
      '"Tone CJK Sans", "Tone Display", "Instrument Sans Variable", "Instrument Sans", "Tone Sans", "InterVariable", "Inter Variable", "Inter", "MiSans VF", "MiSans", "HarmonyOS Sans", "HarmonyOS Sans SC", "OPPO Sans 4.0", "Tone CJK Local", "Tone CJK Fallback", -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", sans-serif',
    mono: '"Tone Mono", "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Tone CJK Sans", "MiSans VF", "MiSans", "HarmonyOS Sans", "PingFang SC", "Microsoft YaHei UI", monospace',
    kbd: '"Tone Sans", "InterVariable", "Inter Variable", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Tone Mono", "IBM Plex Mono", "Apple Symbols", "Segoe UI Symbol", ui-monospace, SFMono-Regular, monospace',
  },
  /** First family names, for NSH's `tailwind.fontFamily` (single-name field). */
  fontFamily: {
    sans: "Tone CJK Sans",
    mono: "Tone Mono",
    display: "Tone CJK Sans",
    kbd: "Tone Sans",
  },
  leading: {
    none: 1,
    tight: 1.22,
    snug: 1.38,
    body: 1.62,
    normal: 1.65,
    relaxed: 1.75,
  },
  /** Tracking in em. */
  tracking: {
    tighter: -0.028,
    tight: -0.018,
    normal: 0,
    wide: 0.02,
    display: -0.024,
    heading: -0.015,
    body: -0.004,
  },
  weights: {
    light: 300,
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  fontScale: 1,
  /** Default `--tone-ui-font-size` in points; the text ladder is derived from it. */
  uiFontSize: 15,
  /** Text ladder at the default 15pt UI font size (Tone's `max(calc(var - n), floor)`). */
  textSizes: {
    "2xs": 12,
    xs: 12,
    sm: 13,
    caption: 14,
    base: 15,
    lg: 17,
    xl: 19,
    "xl-plus": 21,
    "2xl": 25,
    "3xl": 31,
  },
  /** Responsive display steps kept as authored CSS formulas; NSH theme numbers cannot hold `clamp()`/`vw`. */
  displayText: {
    sm: "calc(clamp(1.75rem, 1.35rem + 1.5vw, 2.5rem) * var(--tone-font-scale, 1))",
    md: "calc(clamp(2.125rem, 1.5rem + 2.4vw, 3.5rem) * var(--tone-font-scale, 1))",
    lg: "calc(clamp(2.5rem, 1.65rem + 3.4vw, 4.5rem) * var(--tone-font-scale, 1))",
  },
} as const;

export const TONE_SPACING_SCHEMA = {
  "space-0-5": 2,
  "space-1": 4,
  "space-1-5": 6,
  "space-2": 8,
  "space-3": 12,
  "space-4": 16,
  "space-5": 20,
  "space-6": 24,
  "space-8": 32,
  "space-10": 40,
  "space-12": 48,
  "space-16": 64,
  "gap-inline": 6,
  "gap-field": 12,
  "gap-section": 24,
  "grid-gutter": 20,
} as const;

export const TONE_Z_INDEX_SCHEMA = {
  "z-base": 0,
  "z-sticky": 20,
  "z-header": 30,
  "z-dock": 40,
  "z-modal": 50,
  "z-popover": 60,
  "z-toast": 70,
  "z-tooltip": 80,
} as const;

export const TONE_ICON_SCHEMA = {
  "icon-xs": 12,
  "icon-sm": 14,
  "icon-md": 16,
  "icon-lg": 20,
  "icon-xl": 24,
  "icon-stroke": 1.5,
} as const;

export const TONE_LAYOUT_SCHEMA = {
  "row-py": 10,
  "card-p": 20,
  "page-travel": 14,
  "parent-pad": 6,
  "radius-concentric": 10,
  "corner-smoothing": 0.65,
  "font-scale": 1,
  "opacity-disabled": 0.45,
  "press-scale": 0.98,
  "press-scale-icon": 0.95,
  "press-scale-card": 0.99,
  "titlebar-h": 38,
  "traffic-lights-w": 78,
  "mobile-header-h": 52,
  "mobile-tabbar-h": 56,
  "sheet-handle-w": 36,
  "sheet-handle-h": 4,
  "keyboard-inset": 0,
  "bp-sm": 640,
  "bp-md": 768,
  "bp-lg": 1024,
  "bp-xl": 1280,
  "bp-2xl": 1536,
  "container-sm": 640,
  "container-md": 768,
  "container-lg": 1024,
  "container-xl": 1280,
  "container-editorial": 1440,
  "page-max-w": 1024,
} as const;

/**
 * Glass tokens that are plain lengths or factors; colors come from
 * `TONE_GLASS_SCHEMA` and gradients/shadows are handled by `finishes.ts`.
 */
export const TONE_GLASS_NUMBERS_SCHEMA = {
  "blur-edge-sm": 8,
  "blur-edge-md": 16,
  "blur-edge-lg": 28,
  "glass-bar-blur": 18,
  "glass-bar-saturate": 140,
  "glass-blur": 14,
  "glass-blur-clear": 4,
  "glass-saturate": 150,
  "glass-brightness": 1.02,
  "glass-contrast": 1.01,
  "glass-pill-blur": 10,
  "glass-pill-saturate": 195,
  "glass-floating-blur": 24,
  "glass-floating-saturate": 165,
  "glass-media-blur": 16,
  "glass-media-saturate": 145,
} as const;

/** Motion tokens kept as numbers (ms) in the theme; easings go to `tailwind.ease`. */
export const TONE_DURATION_SCHEMA = {
  "dur-instant": 75,
  "dur-press-in": 90,
  "dur-micro": 110,
  "dur-control": 160,
  "dur-press-out": 230,
  "dur-surface": 220,
  "dur-panel": 220,
  "dur-sheet": 300,
  "dur-spring": 260,
  "dur-spring-snappy": 240,
  "dur-spring-tactile": 290,
  "dur-spring-fluid": 260,
  "dur-spring-gentle": 370,
  "dur-roll": 440,
  "marquee-duration": 34000,
  "dur-page-exit": 120,
  "dur-page-enter": 180,
  "dur-skeleton": 1600,
} as const;

/** Responsive / environment tokens NSH's theme number type cannot hold; kept for CSS-parity reference. */
export const TONE_RESPONSIVE_REFERENCE = {
  "page-px": "clamp(16px, 1rem + 1.5vw, 32px)",
  "section-py": "clamp(3rem, 2.2rem + 3vw, 5rem)",
  "section-py-lg": "clamp(4rem, 2.8rem + 4.5vw, 7rem)",
  "measure-prose": "65ch",
  "safe-top": "env(safe-area-inset-top, 0px)",
  "safe-bottom": "env(safe-area-inset-bottom, 0px)",
  "safe-left": "env(safe-area-inset-left, 0px)",
  "safe-right": "env(safe-area-inset-right, 0px)",
} as const;
