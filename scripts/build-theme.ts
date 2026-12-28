#!/usr/bin/env node
/**
 * Builds the NSH theme artifacts from the Tone token schema (`theme/schema/`):
 *
 *   packages/tone/theme/tone.theme.json      shadcn `cssVars` theme for `nsh.json` "theme"
 *   packages/tone/theme/tailwind.json        extension for `nsh.json` "tailwind"
 *   packages/tone/theme/contrast-report.json WCAG/APCA validation report
 *   packages/tone/theme/contrast-report.md   human-readable summary
 *
 * Usage:
 *   node scripts/build-theme.ts            write artifacts
 *   node scripts/build-theme.ts --check    fail if artifacts are stale or invalid
 *
 * Token naming: NSH's built-in shadcn tokens keep their standard names
 * (`background`, `foreground`, `primary`, `border`, `ring`, `chart-1`, ...),
 * and every Tone token is kept 1:1 under its own name with the `tone-` prefix
 * (`--tone-bg` -> `tone-bg`, `--tone-radius-md` -> `tone-radius-md`). Tone's
 * `--tone-font-*` map to NSH's `font-*` tokens, because NSH only recognises
 * font families under `font-*` names.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  TONE_ACCENT_CALIBRATED_SCHEMA,
  TONE_CANVAS_PRESETS_SCHEMA,
  TONE_CHART_SERIES_SCHEMA,
  TONE_CHART_SCHEMA,
  TONE_DEFAULT_ACCENT_SCHEMA,
  TONE_DEFAULT_CANVAS_SCHEMA,
  TONE_DENSITY_SCHEMA,
  TONE_DURATION_SCHEMA,
  TONE_ELEVATION_SCHEMA,
  TONE_FONT_LEADING,
  TONE_FONT_SIZE_SCALE,
  TONE_GLASS_NUMBERS_SCHEMA,
  TONE_GLASS_SCHEMA,
  TONE_GEOMETRY_SCHEMA,
  TONE_ICON_SCHEMA,
  TONE_LAYOUT_SCHEMA,
  TONE_MOTION_RESOLVED,
  TONE_MOTION_SCHEMA,
  TONE_OVERLAY_TOKENS,
  TONE_RADIUS_PRESET_SCHEMA,
  TONE_RESPONSIVE_REFERENCE,
  TONE_SECONDARY_SCHEMA,
  TONE_SKELETON_SCHEMA,
  TONE_SPACING_SCHEMA,
  TONE_STATUS_SCHEMA,
  TONE_STATUS_SEED_SCHEMA,
  TONE_SWITCH_SCHEMA,
  TONE_THUMB_SHADOW_TOKENS,
  TONE_TYPOGRAPHY_SCHEMA,
  TONE_WEIGHT_SCHEMA,
  TONE_Z_INDEX_SCHEMA,
  apcaContrast,
  contrastRatio,
  validateToneTokenSchema,
} from "../theme/schema/index.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "packages/tone/theme");
const THEME_FILE = join(OUT_DIR, "tone.theme.json");
const TAILWIND_FILE = join(OUT_DIR, "tailwind.json");
const REPORT_JSON = join(OUT_DIR, "contrast-report.json");
const REPORT_MD = join(OUT_DIR, "contrast-report.md");
const PRESETS_FILE = join(ROOT, "packages/tone/src/generated/theme-presets.ts");
const BASE_THEME_FILE = join(ROOT, "packages/tone/src/generated/base-theme.ts");
const FINISHES_FILE = join(ROOT, "packages/tone/src/generated/finishes-data.ts");
const MOTION_FILE = join(ROOT, "packages/tone/src/generated/motion-data.ts");
const TOKEN_VALUES_FILE = join(OUT_DIR, "token-values.json");
const EMAIL_PALETTES_FILE = join(ROOT, "packages/tone/src/generated/email-palettes.ts");

export const SOURCE = {
  tone: "realchendahuang/tonenote@95cdb924accd12f6c476fc4a340bee9fd6238240",
  toneLicense: "MIT",
  nsh: "longbridge/nsh@0fbf258f99a43eedc5a3542e119f756c6dee87ff",
} as const;

type ColorMap = Record<string, string>;
type NumberMap = Record<string, string | number>;

/** Canonical CSS colour value forms a generated theme may use. */
const COLOR_RE =
  /^(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)|hsla?\([^)]*\)|oklch\([^)]*\)|oklab\([^)]*\)|color-mix\([^)]*\)|var\(--[a-z0-9-]+\))$/;

function assertColor(name: string, value: string): void {
  if (!COLOR_RE.test(value)) throw new Error(`token ${name}: not a colour value: ${value}`);
  if (/var\(--([a-z0-9-]+)\)/.test(value)) {
    // resolved by the generator after all colours exist
  }
}

function buildColors(): { light: ColorMap; dark: ColorMap } {
  const light: ColorMap = {};
  const dark: ColorMap = {};
  const set = (name: string, l: string, d: string = l) => {
    assertColor(name, l);
    assertColor(name, d);
    light[`tone-${name}`] = l;
    dark[`tone-${name}`] = d;
  };
  const setBoth = (name: string, value: string) => set(name, value, value);
  const raw = (name: string, l: string, d: string) => {
    // raw tone-* token (already prefixed)
    assertColor(name, l);
    assertColor(name, d);
    light[name] = l;
    dark[name] = d;
  };

  // 1. Canvas (default neutral preset), plus derived surface tokens.
  for (const polarity of ["light", "dark"] as const) {
    const c = TONE_DEFAULT_CANVAS_SCHEMA[polarity];
    const map = polarity === "light" ? light : dark;
    const put = (name: string, v: string) => {
      assertColor(`tone-${name}`, v);
      map[`tone-${name}`] = v;
    };
    put("bg", c.bg);
    put("canvas-base", c.bg);
    put("bg-stage", c.stage);
    put("bg-subtle", c.subtle);
    put("bg-surface", c.surface);
    put("bg-card", c.surface);
    put("bg-sidebar", c.subtle);
    put("bg-recessed", c.recessed);
    put("bg-elevated", polarity === "light" ? c.surface : c.stage);
    put("bg-popover", c.popover);
    put("bg-input", c.input);
    put("border", c.border);
    put("border-strong", c.borderStrong);
    put("border-hover", c.borderHover);
    put("border-control", c.borderControl);
    put("ink", c.ink);
    put("ink-secondary", c.inkSecondary);
    put("ink-muted", c.inkMuted);
    put("ink-faint", c.inkFaint);
    put("primary", c.primary);
    put("primary-hover", c.primaryHover);
    put("ink-on-primary", c.onPrimary);
  }

  // 2. Overlay / hairline / control neutrals.
  for (const polarity of ["light", "dark"] as const) {
    const o = TONE_OVERLAY_TOKENS[polarity];
    const map = polarity === "light" ? light : dark;
    const put = (name: string, v: string) => {
      assertColor(`tone-${name}`, v);
      map[`tone-${name}`] = v;
    };
    put("bg-muted", o.bgMuted);
    put("bg-hover", o.bgHover);
    put("bg-selected", o.bgSelected);
    put("bg-active", o.bgActive);
    put("bg-disabled", o.bgDisabled);
    put("bg-bubble", o.bgBubble);
    put("control-track", o.controlTrack);
    put("control-thumb", o.controlThumb);
    put("control-thumb-border", o.controlThumbBorder);
    put("rail", o.rail);
    put("rivet", o.rivet);
    put("optical-grid-line", o.opticalGridLine);
    put("grid-line", o.gridLine);
    put("scrim", o.scrim);
    put("stage-frame-mark", o.stageFrameMark);
    put("ring-neutral", o.ringNeutral);
    put("border-subtle", o.borderSubtle);
    put("ink-disabled", o.inkDisabled);
    put("primary-active", o.primaryActive);
    put("switch-thumb-checked", o.switchThumbChecked);
    put("spectrum-cool", o.spectrumCool);
    put("spectrum-mid", o.spectrumMid);
    put("spectrum-warm", o.spectrumWarm);
    put("secondary", TONE_SECONDARY_SCHEMA[polarity].secondary);
    put("secondary-hover", TONE_SECONDARY_SCHEMA[polarity].hover);
    put("ink-on-secondary", TONE_SECONDARY_SCHEMA[polarity].ink);
    put("switch-track", TONE_SWITCH_SCHEMA[polarity].track);
    put("skeleton-shimmer", TONE_SKELETON_SCHEMA[polarity].shimmer);
    put("neutral-0", "#ffffff");
    put("neutral-50", "#fafafa");
    put("neutral-100", "#f4f4f5");
    put("neutral-150", "#ebebee");
    put("neutral-200", "#e4e4e7");
    put("neutral-300", "#d4d4d8");
    put("neutral-400", "#a1a1aa");
    put("neutral-500", "#71717a");
    put("neutral-600", "#52525b");
    put("neutral-700", "#3f3f46");
    put("neutral-800", "#27272a");
    put("neutral-850", "#1c1c1f");
    put("neutral-900", "#141416");
    put("neutral-950", "#0a0a0b");
  }

  // 3. Default accent.
  for (const polarity of ["light", "dark"] as const) {
    const a = TONE_DEFAULT_ACCENT_SCHEMA[polarity];
    const map = polarity === "light" ? light : dark;
    const put = (name: string, v: string) => {
      assertColor(`tone-${name}`, v);
      map[`tone-${name}`] = v;
    };
    put("accent", a.accent);
    put("accent-solid", a.solid);
    put("accent-solid-hover", a.solidHover);
    put("accent-active", a.active);
    put("ink-on-accent", a.onAccent);
    put("accent-hover", a.hover);
    put("accent-ink", a.ink);
    put("accent-soft", a.soft);
    put("accent-border", a.border);
    put("selection-bg", a.selectionBg);
    put("selection-ink", a.selectionInk);
    put("ring", a.ring);
  }
  // derived, referencing tokens so runtime overrides follow.
  raw("tone-control-accent", "var(--tone-accent)", "var(--tone-accent)");
  raw("tone-border-control-soft", "var(--tone-border-control)", "var(--tone-border-control)");

  // 4. Five status groups.
  for (const polarity of ["light", "dark"] as const) {
    const map = polarity === "light" ? light : dark;
    for (const [name, g] of Object.entries(TONE_STATUS_SCHEMA[polarity])) {
      const put = (suffix: string, v: string) => {
        assertColor(`tone-${name}${suffix}`, v);
        map[`tone-${name}${suffix}`] = v;
      };
      put("", g.base);
      put("-solid", g.solid);
      put("-solid-hover", g.solidHover);
      put("-ink", g.ink);
      put("-soft", g.soft);
      put("-border", g.border);
      assertColor(`tone-ink-on-${name}`, g.onSolid);
      map[`tone-ink-on-${name}`] = g.onSolid;
    }
  }

  // 5. Chart series.
  for (const polarity of ["light", "dark"] as const) {
    const c = TONE_CHART_SERIES_SCHEMA[polarity];
    const map = polarity === "light" ? light : dark;
    const put = (name: string, v: string) => {
      assertColor(`tone-${name}`, v);
      map[`tone-${name}`] = v;
    };
    if (c.chart3 !== TONE_CHART_SCHEMA[polarity].chart3) {
      throw new Error(`chart3 mismatch between TONE_CHART_SERIES_SCHEMA and TONE_CHART_SCHEMA (${polarity})`);
    }
    put("chart-1", c.chart1);
    put("chart-2", c.chart2);
    put("chart-3", c.chart3);
    put("chart-4", c.chart4);
    put("chart-5", c.chart5);
    put("chart-6", c.chart6);
    put("chart-7", c.chart7);
    put("chart-8", c.chart8);
    put("chart-seq-1", c.seq1);
    put("chart-seq-2", c.seq2);
    put("chart-seq-3", c.seq3);
    put("chart-seq-4", c.seq4);
    put("chart-seq-5", c.seq5);
    put("chart-div-neg", c.divNeg);
    put("chart-div-mid", c.divMid);
    put("chart-div-pos", c.divPos);
  }

  // 6. Glass colours (fills and shadows are not token types; see finishes.ts).
  for (const polarity of ["light", "dark"] as const) {
    const g = TONE_GLASS_SCHEMA[polarity];
    const map = polarity === "light" ? light : dark;
    const put = (name: string, v: string) => {
      assertColor(`tone-${name}`, v);
      map[`tone-${name}`] = v;
    };
    put("glass-bg", g.bg);
    put("glass-bg-clear", g.bgClear);
    put("glass-bg-elevated", g.bgElevated);
    put("glass-bar-bg", g.barBg);
    raw(`tone-glass-bar-border`, "var(--tone-rail)", "var(--tone-rail)");
    put("glass-border", g.border);
    put("glass-specular", g.specular);
    put("glass-specular-mid", g.specularMid);
    put("glass-specular-bottom", g.specularBottom);
    put("glass-glint", g.glint);
    put("glass-press-glow", g.pressGlow);
    put("glass-pill-bg", g.pillBg);
    put("glass-pill-border", g.pillBorder);
    put("glass-pill-active-bg", g.pillActiveBg);
    put("glass-floating-bg", g.floating.bg);
    put("glass-floating-border", g.floating.border);
    put("glass-nested-bg", g.nested.bg);
    put("glass-nested-border", g.nested.border);
    put("glass-media-bg", g.media.bg);
    put("glass-media-border", g.media.border);
    void map;
  }

  // 7. NSH / shadcn built-in tokens, references into the raw Tone tokens so
  //    runtime overrides of `tone-*` (canvas/accent presets) follow through.
  const builtins: Record<string, string> = {
    background: "var(--tone-bg)",
    foreground: "var(--tone-ink)",
    card: "var(--tone-bg-card)",
    "card-foreground": "var(--tone-ink)",
    popover: "var(--tone-bg-popover)",
    "popover-foreground": "var(--tone-ink)",
    primary: "var(--tone-primary)",
    "primary-foreground": "var(--tone-ink-on-primary)",
    secondary: "var(--tone-secondary)",
    "secondary-foreground": "var(--tone-ink-on-secondary)",
    muted: "var(--tone-bg-muted)",
    "muted-foreground": "var(--tone-ink-muted)",
    accent: "var(--tone-secondary)",
    "accent-foreground": "var(--tone-ink)",
    destructive: "var(--tone-danger-solid)",
    "destructive-foreground": "var(--tone-ink-on-danger)",
    border: "var(--tone-border)",
    input: "var(--tone-border-strong)",
    ring: "var(--tone-ring)",
    "chart-1": "var(--tone-chart-1)",
    "chart-2": "var(--tone-chart-2)",
    "chart-3": "var(--tone-chart-3)",
    "chart-4": "var(--tone-chart-4)",
    "chart-5": "var(--tone-chart-5)",
    sidebar: "var(--tone-bg-sidebar)",
    "sidebar-foreground": "var(--tone-ink)",
    "sidebar-primary": "var(--tone-primary)",
    "sidebar-primary-foreground": "var(--tone-ink-on-primary)",
    "sidebar-accent": "var(--tone-secondary)",
    "sidebar-accent-foreground": "var(--tone-ink)",
    "sidebar-border": "var(--tone-border)",
    "sidebar-ring": "var(--tone-ring)",
  };
  for (const [name, ref] of Object.entries(builtins)) {
    light[name] = ref;
    dark[name] = ref;
  }

  return { light, dark };
}

function length(px: number): string {
  return `${px}px`;
}

function buildNumbers(): NumberMap {
  const nums: NumberMap = {};
  const len = (name: string, px: number) => {
    nums[`tone-${name}`] = length(px);
  };
  const num = (name: string, value: number) => {
    nums[`tone-${name}`] = value;
  };

  // Geometry (lengths).
  const g = TONE_GEOMETRY_SCHEMA;
  len("radius-sm", g.radius.sm);
  len("radius-md", g.radius.md);
  len("radius-lg", g.radius.lg);
  len("radius-xl", g.radius.xl);
  len("radius-pill", g.radius.pill);
  len("control-h-base", g.controlHeight.default);
  len("control-h-sm-base", g.controlHeight.sm);
  len("control-h-md-base", g.controlHeight.md);
  len("control-h-lg-base", g.controlHeight.lg);
  len("control-h", g.controlHeight.default);
  len("control-h-sm", g.controlHeight.sm);
  len("control-h-md", g.controlHeight.md);
  len("control-h-lg", g.controlHeight.lg);
  len("btn-px-xs", g.button.pxXs);
  len("btn-px-sm", g.button.pxSm);
  len("btn-px-md", g.button.pxMd);
  len("btn-px-lg", g.button.pxLg);
  num("btn-gap", g.button.gap);
  len("input-px-sm", g.input.pxSm);
  len("input-px-md", g.input.pxMd);
  len("input-px-lg", g.input.pxLg);
  num("control-gap", g.controlRow.gap);
  num("checkbox-size", g.controlRow.checkboxSize);
  num("radio-size", g.controlRow.radioSize);
  len("switch-w", g.switchTrack.width);
  len("switch-h", g.switchTrack.height);
  len("switch-pad", g.switchTrack.pad);
  len("switch-thumb", g.switchTrack.thumb);
  len("switch-travel", g.switchTrack.travel);

  // Layout lengths and unitless values; 0 is a length too (`0px`).
  const unitless = new Set([
    "corner-smoothing",
    "font-scale",
    "opacity-disabled",
    "press-scale",
    "press-scale-icon",
    "press-scale-card",
    "bp-sm",
    "bp-md",
    "bp-lg",
    "bp-xl",
    "bp-2xl",
    "container-sm",
    "container-md",
    "container-lg",
    "container-xl",
    "container-editorial",
    "page-max-w",
    "keyboard-inset",
  ]);
  for (const [name, v] of Object.entries(TONE_LAYOUT_SCHEMA)) {
    if (unitless.has(name)) num(name, v);
    else len(name, v);
  }
  len("parent-radius", g.radius.lg);
  len("stack-gap", TONE_SPACING_SCHEMA["gap-field"]);
  len("radius-concentric", TONE_LAYOUT_SCHEMA["radius-concentric"]);

  // Spacing.
  for (const [name, v] of Object.entries(TONE_SPACING_SCHEMA)) len(name, v);

  // Motion durations (numeric ms, read via `token("tone-dur-control")`).
  for (const [name, v] of Object.entries(TONE_DURATION_SCHEMA)) num(name, v);
  for (const [name, v] of Object.entries(TONE_MOTION_SCHEMA.pressScale)) {
    if (name === "control") num("press-scale", v);
    else if (name === "icon") num("press-scale-icon", v);
    else if (name === "card") num("press-scale-card", v);
  }

  // Z-index and icon scale.
  for (const [name, v] of Object.entries(TONE_Z_INDEX_SCHEMA)) num(name, v);
  for (const [name, v] of Object.entries(TONE_ICON_SCHEMA)) {
    if (name === "icon-stroke") num(name, v);
    else len(name, v);
  }

  // Typography numbers (lengths and weights; leading/tracking live in tailwind.json).
  len("ui-font-size", TONE_TYPOGRAPHY_SCHEMA.uiFontSize);
  num("font-scale", TONE_TYPOGRAPHY_SCHEMA.fontScale);
  for (const [name, v] of Object.entries(TONE_TYPOGRAPHY_SCHEMA.textSizes)) {
    len(`text-${name}`, v);
  }
  for (const [name, v] of Object.entries(TONE_TYPOGRAPHY_SCHEMA.weights)) num(`weight-${name}`, v);

  // Glass lengths and factors.
  const glassLengths = new Set([
    "blur-edge-sm",
    "blur-edge-md",
    "blur-edge-lg",
    "glass-bar-blur",
    "glass-blur",
    "glass-blur-clear",
    "glass-pill-blur",
    "glass-floating-blur",
    "glass-media-blur",
  ]);
  for (const [name, v] of Object.entries(TONE_GLASS_NUMBERS_SCHEMA)) {
    if (glassLengths.has(name)) len(name, v);
    else num(name, v);
  }

  // NSH radius steps so `rounded-md` etc. resolve to Tone's ladder.
  nums.radius = length(g.radius.md);
  nums["radius-sm"] = length(g.radius.sm);
  nums["radius-md"] = length(g.radius.md);
  nums["radius-lg"] = length(g.radius.lg);
  nums["radius-xl"] = length(g.radius.xl);
  nums["radius-pill"] = length(g.radius.pill);

  return nums;
}

interface TailwindLike {
  [k: string]: unknown;
}

function buildTailwind(): TailwindLike {
  const ty = TONE_TYPOGRAPHY_SCHEMA;
  const g = TONE_GEOMETRY_SCHEMA;
  const glass = TONE_GLASS_NUMBERS_SCHEMA;
  const ease = TONE_MOTION_SCHEMA.easings;
  return {
    radius: {
      sm: g.radius.sm,
      md: g.radius.md,
      lg: g.radius.lg,
      xl: g.radius.xl,
      pill: g.radius.pill,
    },
    fontFamily: { ...ty.fontFamily },
    fontSize: { ...ty.textSizes },
    fontWeight: { ...ty.weights },
    tracking: { ...ty.tracking },
    leading: { ...ty.leading },
    ease: {
      out: [...ease.out],
      exit: [...ease.exit],
      "exit-spatial": [...ease.exitSpatial],
      "in-out": [...ease.inOut],
      drawer: [...ease.drawer],
      "dialog-spring": [...ease.dialogSpring],
      "press-release": [...ease.pressReleaseFallback],
      spring: [...ease.springFallback],
      "spring-snappy": [...ease.springSnappyFallback],
      "spring-tactile": [...ease.springTactileFallback],
      "spring-soft": [...ease.springSoftFallback],
      skeleton: [...ease.skeleton],
    },
    blur: {
      "edge-sm": glass["blur-edge-sm"],
      "edge-md": glass["blur-edge-md"],
      "edge-lg": glass["blur-edge-lg"],
      glass: glass["glass-blur"],
      "glass-clear": glass["glass-blur-clear"],
      "glass-bar": glass["glass-bar-blur"],
      "glass-pill": glass["glass-pill-blur"],
      "glass-floating": glass["glass-floating-blur"],
      "glass-media": glass["glass-media-blur"],
    },
    breakpoints: {
      sm: TONE_LAYOUT_SCHEMA["bp-sm"],
      md: TONE_LAYOUT_SCHEMA["bp-md"],
      lg: TONE_LAYOUT_SCHEMA["bp-lg"],
      xl: TONE_LAYOUT_SCHEMA["bp-xl"],
      "2xl": TONE_LAYOUT_SCHEMA["bp-2xl"],
    },
    container: {
      sm: TONE_LAYOUT_SCHEMA["container-sm"],
      md: TONE_LAYOUT_SCHEMA["container-md"],
      lg: TONE_LAYOUT_SCHEMA["container-lg"],
      xl: TONE_LAYOUT_SCHEMA["container-xl"],
      editorial: TONE_LAYOUT_SCHEMA["container-editorial"],
    },
  };
}

interface ContrastCheck {
  name: string;
  polarity: "light" | "dark";
  canvas: string;
  fg: string;
  bg: string;
  wcag: number;
  apca: number;
  minWcag: number;
  minApca: number;
  pass: boolean;
}

function round(n: number, d: number): number {
  const f = 10 ** d;
  return Math.round(n * f) / f;
}

function buildContrastChecks(): ContrastCheck[] {
  const checks: ContrastCheck[] = [];
  const c = TONE_DEFAULT_CANVAS_SCHEMA;
  for (const polarity of ["light", "dark"] as const) {
    const p = c[polarity];
    const isLight = polarity === "light";
    const add = (
      name: string,
      fg: string,
      bg: string,
      minWcag: number,
      minApca: number
    ) => {
      const wcag = round(contrastRatio(fg, bg), 2);
      const apca = round(Math.abs(apcaContrast(fg, bg)), 1);
      checks.push({
        name,
        polarity,
        canvas: c.id,
        fg,
        bg,
        wcag,
        apca,
        minWcag,
        minApca,
        pass: wcag >= minWcag && apca >= minApca,
      });
    };
    add("ink on bg", p.ink, p.bg, 10, isLight ? 95 : 85);
    add("ink-secondary on bg", p.inkSecondary, p.bg, 9, isLight ? 90 : 72);
    add("ink-muted on bg", p.inkMuted, p.bg, 7, isLight ? 82 : 57);
    add("ink-faint on bg", p.inkFaint, p.bg, 5, isLight ? 74 : 40);
    add("ink-faint on stage", p.inkFaint, p.stage, 4.5, 0);
    add("on-primary on primary", p.onPrimary, p.primary, 7, 0);
    add("border-control on bg", p.borderControl, p.bg, 3, 0);
    add("border-control on surface", p.borderControl, p.surface, 3, 0);
    add("switch track on bg", TONE_SWITCH_SCHEMA[polarity].track, p.bg, 3, 0);
    add(
      "switch track vs thumb",
      TONE_SWITCH_SCHEMA[polarity].track,
      TONE_SWITCH_SCHEMA[polarity].thumb,
      3,
      0
    );
    add("chart-3 on bg", TONE_CHART_SCHEMA[polarity].chart3, p.bg, 3, 0);
    for (const [name, g] of Object.entries(TONE_STATUS_SCHEMA[polarity])) {
      add(`status ${name} ink on bg`, g.ink, p.bg, 4.5, 0);
      add(`status ${name} on-solid`, g.onSolid, g.solid, 4.5, 0);
      add(`status ${name} base icon on bg`, g.base, p.bg, 3, 0);
    }
  }
  return checks;
}

/** Why a Tone token is not stored directly in `tone.theme.json`, and where it lives instead. */
function exclusionFor(token: string): { reason: string; destination: string } | null {
  if (/^tone-(shadow|bevel)-/.test(token) || /^tone-(input-trough|specular-top|control-thumb-shadow|switch-thumb-checked-shadow)$/.test(token)) {
    return {
      reason: "appearance-dependent box-shadow; NSH theme tokens hold colours, lengths and fonts only",
      destination: "finishes.ts (W-04)",
    };
  }
  if (/^tone-glass-.*(fill|shadow).*$/.test(token)) {
    return {
      reason: "glass gradient or compound shadow, not a colour/number token",
      destination: "finishes.ts (W-04)",
    };
  }
  if (token === "tone-corner-shape") {
    return {
      reason: "keyword `superellipse(1.75)`; NSH has continuous corners, not a custom exponent",
      destination: "looks corner-squircle / rounded-full (W-05); NSH default superellipse(1.7) on the web / 0.6 smoothing native",
    };
  }
  if (/^tone-ease-/.test(token)) {
    return { reason: "cubic-bezier timing function", destination: "tailwind.json ease + motion.ts (W-04)" };
  }
  if (/^tone-leading-/.test(token)) {
    return { reason: "unitless line-height multiplier", destination: "tailwind.json leading" };
  }
  if (/^tone-tracking-/.test(token)) {
    return { reason: "em letter-spacing", destination: "tailwind.json tracking" };
  }
  if (/^tone-text-display-/.test(token)) {
    return {
      reason: "responsive clamp()/vw length; NSH theme numbers cannot resolve viewport units",
      destination: "semantic.ts TONE_TYPOGRAPHY_SCHEMA.displayText (responsive helper in W-04)",
    };
  }
  const responsive = new Set(Object.keys(TONE_RESPONSIVE_REFERENCE).map((k) => `tone-${k}`));
  if (responsive.has(token)) {
    return {
      reason: "responsive clamp(), ch unit or env() value; not read by NSH theme numbers",
      destination: "semantic.ts TONE_RESPONSIVE_REFERENCE (safeArea/layout helpers in W-04)",
    };
  }
  return null;
}

function readTokenManifest(): { source: string; tokens: string[] } {
  const manifest = JSON.parse(
    readFileSync(join(ROOT, "theme/schema/tone-token-names.json"), "utf8")
  ) as { source: string; tokens: string[] };
  if (!Array.isArray(manifest.tokens) || manifest.tokens.length === 0) {
    throw new Error("theme/schema/tone-token-names.json: tokens missing");
  }
  return manifest;
}

/** Classifies every Tone token name in the manifest; throws if one is unaccounted for. */
function computeCoverage(
  manifest: { tokens: string[] },
  themeSection: Record<string, string | number>,
  light: ColorMap,
  dark: ColorMap,
  tailwind: TailwindLike
): Array<{ token: string; destination: string; reason?: string }> {
  const out: Array<{ token: string; destination: string; reason?: string }> = [];
  const tailwindScales = tailwind as Record<string, Record<string, unknown>>;
  const checkTailwind = (token: string, scale: string, key: string) => {
    if (!(scale in tailwindScales) || !(key in tailwindScales[scale]!)) {
      throw new Error(`tailwind.json.${scale}.${key} missing for ${token}`);
    }
  };
  for (const token of manifest.tokens) {
    if (token.startsWith("tone-font-")) {
      const fontKey = `font-${token.slice("tone-font-".length)}`;
      if (fontKey in themeSection) {
        out.push({ token, destination: "theme-font" });
        continue;
      }
    }
    if (token in themeSection) {
      out.push({ token, destination: "theme-number" });
      continue;
    }
    if (token in light && token in dark) {
      out.push({ token, destination: "theme-color" });
      continue;
    }
    const ease = token.match(/^tone-ease-(.+)$/);
    if (ease) checkTailwind(token, "ease", ease[1]!);
    const lead = token.match(/^tone-leading-(.+)$/);
    if (lead) checkTailwind(token, "leading", lead[1]!);
    const track = token.match(/^tone-tracking-(.+)$/);
    if (track) checkTailwind(token, "tracking", track[1]!);
    const ex = exclusionFor(token);
    if (!ex) throw new Error(`unclassified Tone token: ${token}`);
    out.push({ token, destination: ex.destination, reason: ex.reason });
  }
  return out;
}


/** `shadowXs` → `shadow-xs`, `shadowLg` → `shadow-lg`, `barBg` → `bar-bg`. */
function kebabKey(key: string): string {
  return key.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

/** Follow `var(--x)` chains up to 6 deep inside one appearance's colour map. */
function resolveColourChain(value: string, vars: ColorMap): string {
  let out = value;
  for (let i = 0; i < 6; i++) {
    const m = /^var\(--([a-z0-9-]+)\)$/.exec(out.trim());
    if (!m) break;
    const next = vars[m[1]!];
    if (next === undefined) break;
    out = next;
  }
  return out;
}

type TokenFamily = "color" | "typography" | "motion" | "elevation" | "glass" | "layout";

export interface ToneTokenValue {
  light: string | number;
  dark: string | number;
  family: TokenFamily;
  /** Where the value is authored: theme colour, theme number, tailwind scale, schema or finishes. */
  source: string;
}

function tokenFamily(name: string, isColour: boolean): TokenFamily {
  if (isColour) return "color";
  if (/^tone-(?:font-|text-|leading-|tracking-|weight-|ui-font-size)/.test(name)) return "typography";
  if (/^tone-(?:dur-|ease-|press-scale|page-travel|marquee-duration)/.test(name)) return "motion";
  if (/^tone-(?:shadow|bevel|specular-top|input-trough|control-thumb-shadow|switch-thumb-checked-shadow)/.test(name)) return "elevation";
  if (/^tone-glass-/.test(name)) return "glass";
  return "layout";
}

/**
 * Resolves every manifest token (`--tone-*`) to its concrete light/dark value,
 * including the ones that live outside `tone.theme.json` (elevation/glass
 * finishes, Tailwind ease/leading/tracking scales, responsive formulas, fonts).
 * Written to `packages/tone/theme/token-values.json` for the CLI and skill.
 */
function buildTokenValues(
  tokens: string[],
  light: ColorMap,
  dark: ColorMap,
  theme: Record<string, string | number>,
  tailwind: TailwindLike
): { tokens: Record<string, ToneTokenValue>; unresolved: string[] } {
  const scales = tailwind as Record<string, Record<string, unknown>>;
  // Elevation keys → token names.
  const elevation: Record<string, { light: string; dark: string }> = {};
  for (const polarity of ["light", "dark"] as const) {
    const el = TONE_ELEVATION_SCHEMA[polarity] as unknown as Record<string, string>;
    for (const key of Object.keys(el)) {
      const name = `tone-${kebabKey(key)}`;
      elevation[name] = elevation[name] ?? { light: el[key]!, dark: el[key]! };
      elevation[name]![polarity] = el[key]!;
    }
  }
  // Glass schema keys → token names (fill/shadow tokens live in finishes).
  const glass: Record<string, { light: string; dark: string }> = {};
  for (const polarity of ["light", "dark"] as const) {
    const g = TONE_GLASS_SCHEMA[polarity] as unknown as Record<string, unknown>;
    for (const key of Object.keys(g)) {
      if (key === "clarity") continue;
      const v = g[key];
      if (typeof v === "string") {
        const name = `tone-glass-${kebabKey(key)}`;
        glass[name] = glass[name] ?? { light: v, dark: v };
        glass[name]![polarity] = v;
      } else if (v && typeof v === "object") {
        for (const sub of Object.keys(v as Record<string, unknown>)) {
          const sv = (v as Record<string, unknown>)[sub];
          if (typeof sv !== "string") continue;
          const name = `tone-glass-${kebabKey(key)}-${kebabKey(sub)}`;
          glass[name] = glass[name] ?? { light: sv, dark: sv };
          glass[name]![polarity] = sv;
        }
      }
    }
  }
  const out: Record<string, ToneTokenValue> = {};
  const unresolved: string[] = [];
  for (const name of tokens) {
    if (name in light && name in dark) {
      out[name] = {
        light: resolveColourChain(light[name]!, light),
        dark: resolveColourChain(dark[name]!, dark),
        family: "color",
        source: "theme color",
      };
      continue;
    }
    if (name in theme) {
      out[name] = { light: theme[name]!, dark: theme[name]!, family: tokenFamily(name, false), source: "theme value" };
      continue;
    }
    const suffix = name.slice("tone-".length);
    const fontKey = `font-${suffix.slice("font-".length)}`;
    if (suffix.startsWith("font-") && fontKey in theme) {
      out[name] = { light: theme[fontKey]!, dark: theme[fontKey]!, family: "typography", source: "theme font" };
      continue;
    }
    let m: RegExpExecArray | null;
    if ((m = /^ease-(.+)$/.exec(suffix)) && Array.isArray(scales.ease?.[m[1]!])) {
      const v = `cubic-bezier(${(scales.ease![m[1]!] as number[]).join(", ")})`;
      out[name] = { light: v, dark: v, family: "motion", source: "tailwind ease" };
      continue;
    }
    if ((m = /^leading-(.+)$/.exec(suffix)) && scales.leading?.[m[1]!] !== undefined) {
      const v = scales.leading[m[1]!] as number;
      out[name] = { light: v, dark: v, family: "typography", source: "tailwind leading" };
      continue;
    }
    if ((m = /^tracking-(.+)$/.exec(suffix)) && scales.tracking?.[m[1]!] !== undefined) {
      const v = `${scales.tracking[m[1]!] as number}em`;
      out[name] = { light: v, dark: v, family: "typography", source: "tailwind tracking" };
      continue;
    }
    if ((m = /^text-display-(.+)$/.exec(suffix))) {
      const v = (TONE_TYPOGRAPHY_SCHEMA.displayText as Record<string, string>)[m[1]!];
      if (v !== undefined) {
        out[name] = { light: v, dark: v, family: "typography", source: "responsive display formula" };
        continue;
      }
    }
    if (suffix in TONE_RESPONSIVE_REFERENCE) {
      const v = (TONE_RESPONSIVE_REFERENCE as Record<string, string>)[suffix]!;
      out[name] = { light: v, dark: v, family: "layout", source: "responsive reference" };
      continue;
    }
    if (suffix === "corner-shape") {
      const v = TONE_RADIUS_PRESET_SCHEMA.md.cornerShape;
      out[name] = { light: v, dark: v, family: "layout", source: "radius preset (md)" };
      continue;
    }
    if (name in elevation) {
      out[name] = { light: elevation[name]!.light, dark: elevation[name]!.dark, family: "elevation", source: "elevation finishes" };
      continue;
    }
    if (name in glass) {
      out[name] = { light: glass[name]!.light, dark: glass[name]!.dark, family: "glass", source: "glass finishes" };
      continue;
    }
    if (name === "tone-control-thumb-shadow") {
      out[name] = {
        light: TONE_THUMB_SHADOW_TOKENS.light.controlThumbShadow,
        dark: TONE_THUMB_SHADOW_TOKENS.dark.controlThumbShadow,
        family: "elevation",
        source: "thumb shadow finishes",
      };
      continue;
    }
    if (name === "tone-switch-thumb-checked-shadow") {
      out[name] = {
        light: TONE_THUMB_SHADOW_TOKENS.light.switchThumbCheckedShadow,
        dark: TONE_THUMB_SHADOW_TOKENS.dark.switchThumbCheckedShadow,
        family: "elevation",
        source: "thumb shadow finishes",
      };
      continue;
    }
    unresolved.push(name);
  }
  return { tokens: out, unresolved };
}

export function buildTheme() {
  // 1. Schema invariants (same validator as Tone's build-tokens.ts).
  const validation = validateToneTokenSchema();

  // 2. Colours and numbers.
  const { light, dark } = buildColors();
  const numbers = buildNumbers();
  const tailwind = buildTailwind();

  // 3. Cross checks: every var(--tone-*) reference resolves in both appearances.
  const refs = new Set<string>();
  for (const map of [light, dark]) {
    for (const v of Object.values(map)) {
      for (const m of v.matchAll(/var\(--([a-z0-9-]+)\)/g)) refs.add(m[1]!);
    }
  }
  const allKeys = new Set([...Object.keys(light), ...Object.keys(dark), ...Object.keys(numbers)]);
  for (const name of new Set([...Object.keys(light), ...Object.keys(dark)])) {
    if (!(name in light) || !(name in dark)) throw new Error(`colour token ${name} is missing in one appearance`);
  }
  for (const ref of refs) {
    if (!allKeys.has(ref)) throw new Error(`dangling theme reference var(--${ref})`);
  }

  // Theme JSON: theme (both appearances: numbers + fonts), light, dark.
  const fonts: Record<string, string> = {
    "font-sans": TONE_TYPOGRAPHY_SCHEMA.fonts.sans,
    "font-mono": TONE_TYPOGRAPHY_SCHEMA.fonts.mono,
    "font-display": TONE_TYPOGRAPHY_SCHEMA.fonts.display,
    "font-kbd": TONE_TYPOGRAPHY_SCHEMA.fonts.kbd,
  };
  const themeSection: Record<string, string | number> = { radius: numbers.radius! };
  for (const key of Object.keys(numbers).sort()) {
    if (key === "radius") continue;
    themeSection[key] = numbers[key]!;
  }
  for (const key of Object.keys(fonts).sort()) themeSection[key] = fonts[key]!;

  const sortedLight: ColorMap = {};
  for (const key of Object.keys(light).sort()) sortedLight[key] = light[key]!;
  const sortedDark: ColorMap = {};
  for (const key of Object.keys(dark).sort()) sortedDark[key] = dark[key]!;

  const themeJson = {
    name: "NSH Tone — default (neutral canvas, obsidian accent)",
    cssVars: { theme: themeSection, light: sortedLight, dark: sortedDark },
  };

  // 4. Coverage of every Tone token name (theme, tailwind scale, or explicit exclusion).
  const manifest = readTokenManifest();
  const coverage = computeCoverage(manifest, themeSection, light, dark, tailwind);
  const tokenValues = buildTokenValues(manifest.tokens, sortedLight, sortedDark, themeSection, tailwind);
  if (tokenValues.unresolved.length > 0) {
    throw new Error(`unresolved Tone tokens: ${tokenValues.unresolved.join(", ")}`);
  }
  const byDestination: Record<string, number> = {};
  for (const c of coverage) byDestination[c.destination] = (byDestination[c.destination] ?? 0) + 1;
  const excluded = coverage
    .filter((c) => !c.destination.startsWith("theme-") && !c.destination.startsWith("tailwind.json"))
    .map((c) => ({ token: c.token, reason: c.reason ?? "", destination: c.destination }));

  // 5. Contrast report.
  const checks = buildContrastChecks();
  const failed = checks.filter((c) => !c.pass);
  const report = {
    source: SOURCE,
    validation: { ok: validation.ok, checkedCanvases: validation.checkedCanvases },
    tokens: {
      lightColors: Object.keys(sortedLight).length,
      darkColors: Object.keys(sortedDark).length,
      themeNumbers: Object.keys(numbers).length,
      themeFonts: Object.keys(fonts).length,
      tailwindScales: Object.keys(tailwind).length,
      toneManifest: manifest.tokens.length,
    },
    coverage: { total: coverage.length, byDestination },
    contrast: { total: checks.length, passed: checks.length - failed.length, failed: failed.length },
    checks,
    excluded,
    failures: failed,
  };

  // 6. Human-readable report.
  const md: string[] = [];
  md.push("# Tone theme contrast report (generated)");
  md.push("");
  md.push(`Generated by \`scripts/build-theme.ts\` from \`theme/schema/\`. Do not edit.`);
  md.push("");
  md.push(`- Tone schema: \`${SOURCE.tone}\` (${SOURCE.toneLicense})`);
  md.push(`- NSH fork: \`${SOURCE.nsh}\``);
  md.push(`- Schema validation: ${validation.ok ? "PASS" : "FAIL"} (${validation.checkedCanvases} canvas presets)`);
  md.push(
    `- Tokens: ${report.tokens.lightColors} colours per appearance, ${report.tokens.themeNumbers} theme numbers, ${report.tokens.themeFonts} theme fonts, ${report.tokens.tailwindScales} Tailwind scales`
  );
  md.push(`- Tone token coverage: ${coverage.length}/${manifest.tokens.length} classified (${Object.entries(byDestination).map(([k, v]) => `${k}: ${v}`).join(", ")})`);
  md.push(`- Contrast checks: ${report.contrast.passed}/${report.contrast.total} passed, ${report.contrast.failed} failed`);
  md.push("");
  md.push("## Contrast checks (default canvas)");
  md.push("");
  md.push("| Polarity | Check | Foreground | Background | WCAG | min WCAG | APCA \\|Lc\\| | min APCA | Result |");
  md.push("|---|---|---|---|---:|---:|---:|---:|---|");
  for (const c of checks) {
    md.push(
      `| ${c.polarity} | ${c.name} | \`${c.fg}\` | \`${c.bg}\` | ${c.wcag.toFixed(2)}:1 | ${c.minWcag}:1 | ${c.apca.toFixed(1)} | ${c.minApca} | ${c.pass ? "PASS" : "FAIL"} |`
    );
  }
  md.push("");
  md.push("## Tokens not stored in theme JSON (excluded on purpose)");
  md.push("");
  md.push("| Token | Reason | Destination |");
  md.push("|---|---|---|");
  for (const e of excluded) md.push(`| ${e.token} | ${e.reason} | ${e.destination} |`);
  md.push("");

  if (failed.length > 0) {
    throw new Error(`contrast checks failed: ${failed.map((f) => `${f.polarity} ${f.name}`).join(", ")}`);
  }

  // 7. Runtime preset data for the nshm (self-contained inside packages/tone).
  const runtimePresets = {
    canvases: TONE_CANVAS_PRESETS_SCHEMA,
    accents: TONE_ACCENT_CALIBRATED_SCHEMA,
    statusSeeds: TONE_STATUS_SEED_SCHEMA,
    density: TONE_DENSITY_SCHEMA,
    fontSizeScale: TONE_FONT_SIZE_SCALE,
    fontLeading: TONE_FONT_LEADING,
    radii: TONE_RADIUS_PRESET_SCHEMA,
    weights: TONE_WEIGHT_SCHEMA,
    layout: {
      "parent-pad": TONE_LAYOUT_SCHEMA["parent-pad"],
      "button-gap": TONE_GEOMETRY_SCHEMA.button.gap,
    },
  };
  const presetsTs =
    "// AUTO-GENERATED by scripts/build-theme.ts from theme/schema/ — do not edit.\n" +
    "// Runtime preset data for the NSH Tone theme controller.\n" +
    "export const TONE_THEME_PRESETS = " +
    JSON.stringify(runtimePresets, null, 2) +
    " as const;\n";

  const baseThemeTs =
    "// AUTO-GENERATED by scripts/build-theme.ts from theme/schema/ — do not edit.\n" +
    "// The base NSH theme (same content as packages/tone/theme/tone.theme.json).\n" +
    "export const BASE_TONE_THEME = " +
    JSON.stringify(themeJson) +
    " as const;\n";

  const finishesTs =
    "// AUTO-GENERATED by scripts/build-theme.ts from theme/schema/ — do not edit.\n" +
    "// Elevation, glass and motion data for the NSH Tone runtime (inside the nshm).\n" +
    "export const TONE_FINISHES_DATA = " +
    JSON.stringify({ elevation: TONE_ELEVATION_SCHEMA, glass: TONE_GLASS_SCHEMA }) +
    " as const;\n";
  const motionTs =
    "// AUTO-GENERATED by scripts/build-theme.ts from theme/schema/ — do not edit.\n" +
    "export const TONE_MOTION_DATA = " +
    JSON.stringify({ schema: TONE_MOTION_SCHEMA, resolved: TONE_MOTION_RESOLVED }) +
    " as const;\n";

  // 8. Email channel palette subset, inside the nshm (the email compiler cannot
  // import `theme/schema/palettes.ts`: nshm files stay inside the package).
  const sandCanvasLight = TONE_CANVAS_PRESETS_SCHEMA.find((c) => c.id === "sand")!.light;
  const sandCanvasDark = TONE_CANVAS_PRESETS_SCHEMA.find((c) => c.id === "sand")!.dark;
  const emailPalettes = {
    canvas: { light: sandCanvasLight, dark: sandCanvasDark },
    status: TONE_STATUS_SCHEMA,
    accent: { light: TONE_DEFAULT_ACCENT_SCHEMA.light, dark: TONE_DEFAULT_ACCENT_SCHEMA.dark },
  };
  const canvasFields = Object.keys(sandCanvasLight);
  const statusGroups = Object.keys(TONE_STATUS_SCHEMA.light);
  const statusFields = Object.keys(TONE_STATUS_SCHEMA.light.success);
  const accentFields = Object.keys(TONE_DEFAULT_ACCENT_SCHEMA.light);
  const typeBody = (fields: readonly string[]) => fields.map((f) => `  ${f}: string;`).join("\n");
  const emailPalettesTs =
    "// AUTO-GENERATED by scripts/build-theme.ts from theme/schema/ — do not edit.\n" +
    "// Email channel palette subset for the nshm (TONE_DEFAULT_ACCENT_SCHEMA,\n" +
    "// sand canvas light/dark, TONE_STATUS_SCHEMA — same values as theme/schema/palettes.ts).\n" +
    "\n" +
    "export interface ToneEmailCanvasPalette {\n" + typeBody(canvasFields) + "\n}\n\n" +
    "export interface ToneEmailStatusGroupTokens {\n" + typeBody(statusFields) + "\n}\n\n" +
    "export interface ToneEmailStatusPolarity {\n" +
    statusGroups.map((g) => `  ${g}: ToneEmailStatusGroupTokens;`).join("\n") + "\n}\n\n" +
    "export interface ToneEmailAccentPalette {\n" + typeBody(accentFields) + "\n}\n" +
    "\n" +
    "export const TONE_EMAIL_PALETTES: {\n" +
    "  canvas: { light: ToneEmailCanvasPalette; dark: ToneEmailCanvasPalette };\n" +
    "  status: { light: ToneEmailStatusPolarity; dark: ToneEmailStatusPolarity };\n" +
    "  accent: { light: ToneEmailAccentPalette; dark: ToneEmailAccentPalette };\n" +
    "} = " +
    JSON.stringify(emailPalettes, null, 2) +
    " as const;\n";

  return {
    themeJson,
    tailwind,
    report,
    files: {
      [THEME_FILE]: JSON.stringify(themeJson, null, 2) + "\n",
      [TAILWIND_FILE]: JSON.stringify(tailwind, null, 2) + "\n",
      [REPORT_JSON]: JSON.stringify(report, null, 2) + "\n",
      [REPORT_MD]: md.join("\n"),
      [PRESETS_FILE]: presetsTs,
      [BASE_THEME_FILE]: baseThemeTs,
      [FINISHES_FILE]: finishesTs,
      [MOTION_FILE]: motionTs,
      [EMAIL_PALETTES_FILE]: emailPalettesTs,
      [TOKEN_VALUES_FILE]:
        JSON.stringify({ source: SOURCE.tone, count: Object.keys(tokenValues.tokens).length, tokens: tokenValues.tokens }, null, 2) + "\n",
    } as Record<string, string>,
  };
}

function main(): void {
  const check = process.argv.includes("--check");
  const { files, report } = buildTheme();
  if (check) {
    const stale: string[] = [];
    for (const [path, content] of Object.entries(files)) {
      if (!existsSync(path) || readFileSync(path, "utf8") !== content) stale.push(path);
    }
    if (stale.length > 0) {
      console.error(`theme artifacts are out of date:\n${stale.map((p) => `  ${p}`).join("\n")}\nrun: node scripts/build-theme.ts`);
      process.exit(1);
    }
    console.log(
      `theme artifacts up to date: ${report.tokens.lightColors} colours ×2, ${report.tokens.themeNumbers} numbers, ${report.tokens.themeFonts} fonts; ${report.coverage.total}/${report.tokens.toneManifest} Tone tokens classified; ${report.contrast.passed}/${report.contrast.total} contrast checks passed`
    );
  } else {
    mkdirSync(OUT_DIR, { recursive: true });
    for (const [path, content] of Object.entries(files)) writeFileSync(path, content);
    console.log(
      `wrote ${Object.keys(files).length} files: ${report.tokens.lightColors} colours ×2, ${report.tokens.themeNumbers} numbers, ${report.tokens.themeFonts} fonts; ${report.coverage.total}/${report.tokens.toneManifest} Tone tokens classified; ${report.contrast.passed}/${report.contrast.total} contrast checks passed`
    );
  }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) main();
