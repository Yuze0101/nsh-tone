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

/**
 * Thumb shadow tokens literal in Tone's `build-tokens.ts` / `01-tokens.generated.css`
 * (not part of the elevation schema). Kept here so every manifest token resolves.
 */
export const TONE_THUMB_SHADOW_TOKENS = {
  light: {
    controlThumbShadow: "0 1px 2px rgba(9, 9, 11, 0.09), 0 0.5px 1px rgba(9, 9, 11, 0.05)",
    switchThumbCheckedShadow:
      "0 1px 2.5px rgba(9, 9, 11, 0.22), 0 0.5px 1px rgba(9, 9, 11, 0.12), 0 0 0 0.5px rgba(9, 9, 11, 0.08), inset 0 0.5px 0 rgba(255, 255, 255, 0.92)",
  },
  dark: {
    controlThumbShadow: "0 1px 3px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.09)",
    switchThumbCheckedShadow:
      "0 1px 2.5px rgba(0, 0, 0, 0.28), 0 0.5px 1px rgba(0, 0, 0, 0.16), inset 0 0.5px 0 rgba(255, 255, 255, 0.14)",
  },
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

/** Tone's first six curated accents (TONE_ACCENT_PRESETS) with calibrated light/dark tokens. */
export const TONE_ACCENT_CALIBRATED_SCHEMA = [
  {
    id: "obsidian",
    labelZh: "纯墨",
    labelEn: "Graphite",
    hex: "#09090b",
    isMono: true,
    light: { accent: "#09090b", solid: "#09090b", solidHover: "#27272a", active: "#000000", onAccent: "#ffffff", ink: "#09090b", soft: "#f4f4f5", border: "#d4d4d8", ring: "rgba(9, 9, 11, 0.2)", selectionBg: "rgba(9, 9, 11, 0.12)", bgSelected: "rgba(9, 9, 11, 0.06)" },
    dark: { accent: "#fafafa", solid: "#fafafa", solidHover: "#e4e4e7", active: "#d4d4d8", onAccent: "#0a0a0b", ink: "#fafafa", soft: "rgba(250, 250, 250, 0.1)", border: "rgba(250, 250, 250, 0.2)", ring: "rgba(250, 250, 250, 0.28)", selectionBg: "rgba(250, 250, 250, 0.2)", bgSelected: "rgba(250, 250, 250, 0.12)" },
  },
  {
    id: "terracotta",
    labelZh: "赤陶",
    labelEn: "Tomato",
    hex: "#cc3a1d",
    isMono: false,
    light: { accent: "#cc3a1d", solid: "#cc3a1d", solidHover: "#b73116", active: "#a32911", onAccent: "#ffffff", ink: "#b92c11", soft: "#feebe7", border: "#f9c6bc", ring: "rgba(204, 58, 29, 0.3)", selectionBg: "rgba(204, 58, 29, 0.16)", bgSelected: "rgba(204, 58, 29, 0.09)" },
    dark: { accent: "#c43519", solid: "#c43519", solidHover: "#d33e20", active: "#a32911", onAccent: "#ffffff", ink: "#ff977d", soft: "rgba(204, 58, 29, 0.18)", border: "rgba(229, 77, 46, 0.36)", ring: "rgba(255, 151, 125, 0.38)", selectionBg: "rgba(229, 77, 46, 0.24)", bgSelected: "rgba(229, 77, 46, 0.16)" },
  },
  {
    id: "cobalt",
    labelZh: "蔚蓝",
    labelEn: "Blue",
    hex: "#006fca",
    isMono: false,
    light: { accent: "#006fca", solid: "#006fca", solidHover: "#005eb0", active: "#004e94", onAccent: "#ffffff", ink: "#1d5796", soft: "#f2f6fb", border: "#d7e4f2", ring: "rgba(0, 111, 202, 0.28)", selectionBg: "rgba(0, 111, 202, 0.16)", bgSelected: "rgba(0, 111, 202, 0.09)" },
    dark: { accent: "#0068c0", solid: "#0068c0", solidHover: "#0b75d1", active: "#0058a6", onAccent: "#ffffff", ink: "#70b8ff", soft: "rgba(0, 112, 204, 0.16)", border: "rgba(0, 144, 255, 0.36)", ring: "rgba(112, 184, 255, 0.38)", selectionBg: "rgba(0, 144, 255, 0.24)", bgSelected: "rgba(0, 144, 255, 0.16)" },
  },
  {
    id: "forest",
    labelZh: "青松",
    labelEn: "Jade",
    hex: "#1a7e64",
    isMono: false,
    light: { accent: "#1a7e64", solid: "#1a7e64", solidHover: "#146b54", active: "#0f5945", onAccent: "#ffffff", ink: "#156f57", soft: "#eef8f3", border: "#cde8db", ring: "rgba(26, 126, 100, 0.28)", selectionBg: "rgba(26, 126, 100, 0.16)", bgSelected: "rgba(26, 126, 100, 0.09)" },
    dark: { accent: "#17785e", solid: "#17785e", solidHover: "#1e856a", active: "#12644e", onAccent: "#ffffff", ink: "#1fd8a4", soft: "rgba(27, 127, 101, 0.16)", border: "rgba(41, 163, 131, 0.36)", ring: "rgba(31, 216, 164, 0.38)", selectionBg: "rgba(41, 163, 131, 0.24)", bgSelected: "rgba(41, 163, 131, 0.16)" },
  },
  {
    id: "indigo",
    labelZh: "鸢尾",
    labelEn: "Iris",
    hex: "#5b5bd6",
    isMono: false,
    light: { accent: "#5b5bd6", solid: "#5b5bd6", solidHover: "#5151cd", active: "#4747b8", onAccent: "#ffffff", ink: "#5753c6", soft: "#f0f1fe", border: "#cbd1fb", ring: "rgba(91, 91, 214, 0.28)", selectionBg: "rgba(91, 91, 214, 0.16)", bgSelected: "rgba(91, 91, 214, 0.09)" },
    dark: { accent: "#5b5bd6", solid: "#5b5bd6", solidHover: "#6e6ade", active: "#5151cd", onAccent: "#ffffff", ink: "#b1a9ff", soft: "rgba(91, 91, 214, 0.16)", border: "rgba(91, 91, 214, 0.36)", ring: "rgba(91, 91, 214, 0.38)", selectionBg: "rgba(91, 91, 214, 0.24)", bgSelected: "rgba(91, 91, 214, 0.16)" },
  },
  {
    id: "crimson",
    labelZh: "朱砂",
    labelEn: "Red",
    hex: "#ce2d32",
    isMono: false,
    light: { accent: "#ce2d32", solid: "#ce2d32", solidHover: "#b82328", active: "#a11c21", onAccent: "#ffffff", ink: "#bf2328", soft: "#fdf1f2", border: "#f4d1d2", ring: "rgba(206, 45, 50, 0.28)", selectionBg: "rgba(206, 45, 50, 0.16)", bgSelected: "rgba(206, 45, 50, 0.09)" },
    dark: { accent: "#c6292e", solid: "#c6292e", solidHover: "#d6353a", active: "#a82024", onAccent: "#ffffff", ink: "#ff9592", soft: "rgba(207, 46, 51, 0.16)", border: "rgba(229, 72, 77, 0.36)", ring: "rgba(255, 149, 146, 0.38)", selectionBg: "rgba(229, 72, 77, 0.24)", bgSelected: "rgba(229, 72, 77, 0.16)" },
  },
] as const;

/** Radix-family semantic status seeds (FAMILY_SEMANTIC_STATUS.radix) used to recalibrate per canvas. */
export const TONE_STATUS_SEED_SCHEMA = {
  light: { success: "#1a7e64", warning: "#b87700", danger: "#ce2d32", info: "#2563a8", ai: "#5b5bd6" },
  dark: { success: "#17785e", warning: "#ffc53d", danger: "#c6292e", info: "#0068c0", ai: "#5858d2" },
} as const;

export const TONE_DENSITY_SCHEMA = {
  compact: {
    "control-h": 30, "control-h-sm": 26, "control-h-md": 30, "control-h-lg": 36,
    "row-py": 6, "card-p": 14, "gap-inline": 4, "gap-field": 8, "gap-section": 18, "grid-gutter": 16,
  },
  default: {
    "control-h": 36, "control-h-sm": 32, "control-h-md": 36, "control-h-lg": 42,
    "row-py": 10, "card-p": 20, "gap-inline": 6, "gap-field": 12, "gap-section": 24, "grid-gutter": 20,
  },
  spacious: {
    "control-h": 44, "control-h-sm": 38, "control-h-md": 44, "control-h-lg": 48,
    "row-py": 14, "card-p": 24, "gap-inline": 8, "gap-field": 16, "gap-section": 32, "grid-gutter": 24,
  },
} as const;

export const TONE_FONT_SIZE_SCALE: Record<string, number> = {
  "12": 0.8, "13": 0.8667, "14": 0.9333, "15": 1, "16": 1.0667,
  "17": 1.1333, "18": 1.2, "19": 1.2667, "20": 1.3333,
};

export const TONE_FONT_LEADING: Record<string, { body: number; normal: number }> = {
  "12": { body: 1.68, normal: 1.72 }, "13": { body: 1.66, normal: 1.7 }, "14": { body: 1.64, normal: 1.67 },
  "15": { body: 1.62, normal: 1.65 }, "16": { body: 1.6, normal: 1.62 }, "17": { body: 1.58, normal: 1.6 },
  "18": { body: 1.55, normal: 1.56 }, "19": { body: 1.53, normal: 1.54 }, "20": { body: 1.5, normal: 1.52 },
};

export const TONE_RADIUS_PRESET_SCHEMA = {
  none: { sm: 0, md: 0, lg: 0, xl: 0, cornerShape: "round" },
  sm: { sm: 3, md: 5, lg: 8, xl: 12, cornerShape: "superellipse(1.5)" },
  md: { sm: 6, md: 10, lg: 16, xl: 22, cornerShape: "superellipse(1.75)" },
  lg: { sm: 8, md: 14, lg: 20, xl: 28, cornerShape: "superellipse(1.9)" },
  full: { sm: 12, md: 18, lg: 26, xl: 34, cornerShape: "superellipse(2)" },
} as const;

export const TONE_WEIGHT_SCHEMA = {
  light: { light: 300, regular: 350, medium: 450, semibold: 550, bold: 600 },
  normal: { light: 300, regular: 400, medium: 500, semibold: 600, bold: 700 },
  bold: { light: 400, regular: 500, medium: 600, semibold: 700, bold: 700 },
} as const;
