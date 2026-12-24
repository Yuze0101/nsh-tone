/**
 * Color math for the NSH Tone theme runtime.
 *
 * Ported from Tone UI's zero-dependency `packages/core/src/color.ts` and
 * `theme-engine.ts` OKLCH helpers (MIT, realchendahuang/tonenote). Pure TS,
 * no NSH imports, so it is also unit-testable under Node.
 */

export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface OklchColor {
  /** Perceptual lightness in [0, 1]. */
  l: number;
  /** Chroma in [0, ~0.37]. */
  c: number;
  /** Hue angle in degrees [0, 360). */
  h: number;
}

export interface WcagContrastAudit {
  ratio: number;
  formatted: string;
  grade: "AAA" | "AA" | "FAIL";
  passesAA: boolean;
  passesAAA: boolean;
  passesAALarge: boolean;
}

export function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function toHexByte(n: number): string {
  return clampByte(n).toString(16).padStart(2, "0");
}

export function rgbaToHex(c: RgbaColor): string {
  return `#${toHexByte(c.r)}${toHexByte(c.g)}${toHexByte(c.b)}`;
}

export function parseHexColor(raw: string): RgbaColor | null {
  const clean = raw.trim().toLowerCase();
  if (!clean.startsWith("#")) return null;
  const hex = clean.slice(1);
  if (!/^[0-9a-f]+$/.test(hex)) return null;
  let r = 0;
  let g = 0;
  let b = 0;
  let a = 1;
  if (hex.length === 3 || hex.length === 4) {
    r = parseInt(hex[0]! + hex[0]!, 16);
    g = parseInt(hex[1]! + hex[1]!, 16);
    b = parseInt(hex[2]! + hex[2]!, 16);
    if (hex.length === 4) a = parseInt(hex[3]! + hex[3]!, 16) / 255;
  } else if (hex.length === 6 || hex.length === 8) {
    r = parseInt(hex.slice(0, 2), 16);
    g = parseInt(hex.slice(2, 4), 16);
    b = parseInt(hex.slice(4, 6), 16);
    if (hex.length === 8) a = parseInt(hex.slice(6, 8), 16) / 255;
  } else {
    return null;
  }
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) || Number.isNaN(a)) return null;
  return { r, g, b, a };
}

export function parseRgbColor(raw: string): RgbaColor | null {
  const m = raw
    .trim()
    .match(
      /^rgba?\(\s*([\d.]+)(%?)\s*[,\s]\s*([\d.]+)(%?)\s*[,\s]\s*([\d.]+)(%?)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/i
    );
  if (!m) return null;
  const ch = (v: string, pct: string | undefined) =>
    pct === "%" ? (parseFloat(v) / 100) * 255 : parseFloat(v);
  const r = ch(m[1]!, m[2]);
  const g = ch(m[3]!, m[4]);
  const b = ch(m[5]!, m[6]);
  const a = m[7] !== undefined ? (m[8] === "%" ? parseFloat(m[7]) / 100 : parseFloat(m[7])) : 1;
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) || Number.isNaN(a)) return null;
  return {
    r: clampByte(r),
    g: clampByte(g),
    b: clampByte(b),
    a: Math.max(0, Math.min(1, a)),
  };
}

export function parseColor(raw: string): RgbaColor | null {
  return parseHexColor(raw) ?? parseRgbColor(raw);
}

export function normalizeHexOrNull(raw: string): string | null {
  const parsed = parseColor(raw);
  return parsed ? rgbaToHex(parsed) : null;
}

export function hexWithAlpha(hex: string, alpha: number): string {
  const parsed = parseHexColor(hex) ?? { r: 29, g: 111, b: 255, a: 1 };
  return `rgba(${parsed.r}, ${parsed.g}, ${parsed.b}, ${Number(alpha.toFixed(3))})`;
}

function compositeOver(fg: RgbaColor, bg: RgbaColor): RgbaColor {
  const a = fg.a + bg.a * (1 - fg.a);
  if (a <= 0) return { r: 0, g: 0, b: 0, a: 0 };
  return {
    r: (fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a,
    g: (fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a,
    b: (fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a,
    a,
  };
}

function linearChannel(v: number): number {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function luminance(c: RgbaColor): number {
  return 0.2126 * linearChannel(c.r) + 0.7152 * linearChannel(c.g) + 0.0722 * linearChannel(c.b);
}

function rawContrast(a: RgbaColor, b: RgbaColor): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** WCAG 2.1 contrast and compliance grade (alpha colors composite over `backdrop`). */
export function computeWcagContrast(
  foreground: string,
  background: string,
  backdrop = "#ffffff"
): WcagContrastAudit {
  const fg = parseColor(foreground);
  const bg = parseColor(background);
  if (!fg || !bg) {
    return { ratio: 1, formatted: "1.00:1", grade: "FAIL", passesAA: false, passesAAA: false, passesAALarge: false };
  }
  const bd = parseColor(backdrop) ?? { r: 255, g: 255, b: 255, a: 1 };
  const effectiveBg = bg.a < 0.999 ? compositeOver(bg, bd) : bg;
  const effectiveFg = fg.a < 0.999 ? compositeOver(fg, effectiveBg) : fg;
  const raw = rawContrast(effectiveFg, effectiveBg);
  const ratio = Math.round(raw * 100) / 100;
  const passesAAA = raw >= 7.0;
  const passesAA = raw >= 4.5;
  return {
    ratio,
    formatted: `${ratio.toFixed(2)}:1`,
    grade: passesAAA ? "AAA" : passesAA ? "AA" : "FAIL",
    passesAA,
    passesAAA,
    passesAALarge: raw >= 3.0,
  };
}

function apcaRelativeY(c: RgbaColor): number {
  const r = Math.pow(c.r / 255, 2.4);
  const g = Math.pow(c.g / 255, 2.4);
  const b = Math.pow(c.b / 255, 2.4);
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  return y > 0.022 ? y : y + Math.pow(0.022 - y, Math.SQRT2);
}

/** APCA-W3 unsigned |Lc|. */
export function computeApcaLc(foreground: string, background: string): number {
  const fg = parseColor(foreground);
  const bg = parseColor(background);
  if (!fg || !bg) return 0;
  const txtY = apcaRelativeY(fg);
  const bgY = apcaRelativeY(bg);
  if (Math.abs(bgY - txtY) < 0.0005) return 0;
  let sapc: number;
  if (bgY > txtY) {
    sapc = (Math.pow(bgY, 0.56) - Math.pow(txtY, 0.57)) * 1.14;
    sapc = sapc < 0.1 ? 0 : sapc - 0.027;
  } else {
    sapc = (Math.pow(bgY, 0.65) - Math.pow(txtY, 0.62)) * 1.14;
    sapc = sapc > -0.1 ? 0 : sapc + 0.027;
  }
  return Math.round(Math.abs(sapc * 100));
}

/** Picks the readable ink (`lightInk` vs `darkInk`) over a background, Tone's APCA tie-break included. */
export function pickReadableForeground(
  background: string,
  lightInk = "#ffffff",
  darkInk = "#0a0a0a"
): string {
  const bg = parseColor(background);
  if (!bg) return lightInk;
  const light = parseColor(lightInk) ?? { r: 255, g: 255, b: 255, a: 1 };
  const dark = parseColor(darkInk) ?? { r: 10, g: 10, b: 10, a: 1 };
  const lightRatio = rawContrast(light, bg);
  const darkRatio = rawContrast(dark, bg);
  if (lightRatio >= 3.0) {
    const lightLc = computeApcaLc(lightInk, background);
    const darkLc = computeApcaLc(darkInk, background);
    if (lightLc >= darkLc) return lightInk;
  }
  return lightRatio >= darkRatio ? lightInk : darkInk;
}

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c: number): number {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(Math.max(0, c), 1 / 2.4) - 0.055;
}

export function hexToOklch(hex: string): OklchColor {
  const parsed = parseHexColor(hex) ?? { r: 29, g: 111, b: 255, a: 1 };
  const r = srgbToLinear(parsed.r / 255);
  const g = srgbToLinear(parsed.g / 255);
  const b = srgbToLinear(parsed.b / 255);
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const bv = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const C = Math.sqrt(a * a + bv * bv);
  let H = (Math.atan2(bv, a) * 180) / Math.PI;
  if (H < 0) H += 360;
  return { l: Math.max(0, Math.min(1, L)), c: Math.max(0, C), h: C < 1e-4 ? 0 : H };
}

function oklchToLinearRgbRaw(L: number, C: number, H: number): [number, number, number] {
  const rad = (H * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function inSrgbGamut(rgb: [number, number, number]): boolean {
  const eps = 1e-4;
  return (
    rgb[0] >= -eps && rgb[0] <= 1 + eps &&
    rgb[1] >= -eps && rgb[1] <= 1 + eps &&
    rgb[2] >= -eps && rgb[2] <= 1 + eps
  );
}

/** OKLCH to the closest in-gamut sRGB `#rrggbb` (binary search on chroma at fixed L/H). */
export function oklchToHex(lInput: number, cInput: number, hInput: number): string {
  const L = Math.max(0, Math.min(1, lInput));
  const H = ((hInput % 360) + 360) % 360;
  let C = Math.max(0, cInput);
  let rgb = oklchToLinearRgbRaw(L, C, H);
  if (!inSrgbGamut(rgb)) {
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 16; i++) {
      const mid = (lo + hi) / 2;
      const test = oklchToLinearRgbRaw(L, mid, H);
      if (inSrgbGamut(test)) {
        lo = mid;
        rgb = test;
      } else {
        hi = mid;
      }
    }
    C = lo;
    rgb = oklchToLinearRgbRaw(L, C, H);
  }
  const toByte = (v: number) =>
    Math.max(0, Math.min(255, Math.round(linearToSrgb(Math.max(0, Math.min(1, v))) * 255)));
  return rgbaToHex({ r: toByte(rgb[0]), g: toByte(rgb[1]), b: toByte(rgb[2]), a: 1 });
}

/** Nudges OKLCH lightness until `hex` clears `minRatio` WCAG contrast against `bgHex`. */
export function ensureContrastL(
  base: OklchColor,
  bgHex: string,
  direction: "darker" | "lighter",
  minRatio = 4.6
): string {
  let L = base.l;
  let hex = oklchToHex(L, base.c, base.h);
  for (let i = 0; i < 36; i++) {
    if (computeWcagContrast(hex, bgHex).ratio >= minRatio) return hex;
    L = direction === "darker" ? Math.max(0.14, L - 0.02) : Math.min(0.95, L + 0.02);
    hex = oklchToHex(L, base.c, base.h);
  }
  return hex;
}
