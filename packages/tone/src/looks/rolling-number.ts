/**
 * Rolling-number look: ToneRollingNumber's formatting pipeline and inline
 * rolling-digit layout.
 *
 * Pure formatting mirrors Tone's `formatToneNumber` (BCP-47 locale mapping,
 * localized compact tiers `万/亿/万亿` / `K/M/B/T`, narrow currency symbols,
 * percent, decimal clamping, typographic minus `−`, `signDisplay` and the
 * `—` fallback) and its numeric-string parser (`$48,290`, `+14.2%`, leading
 * zeros treated as static text). The companion UI animates each digit on a
 * clipped cell using NSH animated values: 440ms roll on
 * `cubic-bezier(0.23, 1, 0.32, 1)` (wrap-around `9→0` uses the spin curve
 * `cubic-bezier(0.22, 1, 0.36, 1)`), 220ms ease-out crossfade for a neutral
 * `trend: 0` change, and instant swaps under reduced / instant motion.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS, TONE_EASINGS } from "../motion";
import { read, useLookAxis, type Live } from "./common";

export type RollingNumberSignDisplay = "auto" | "always" | "exceptZero" | "never";
export type RollingNumberTrend = "auto" | 1 | -1 | 0;

/** Roll / spin duration: Tone `roll` (440ms). */
export const ROLLING_NUMBER_TRANSFORM_MS = Math.round(TONE_DURATIONS.roll ?? 440);
export const ROLLING_NUMBER_SPIN_MS = Math.round(TONE_DURATIONS.roll ?? 440);
/** Opacity crossfade duration for a neutral-trend change: Tone `panel` (220ms). */
export const ROLLING_NUMBER_OPACITY_MS = Math.round(TONE_DURATIONS.panel ?? 220);

const OUT_POINTS = TONE_EASINGS.out?.points ?? [0.23, 1, 0.32, 1];
/** Digit roll curve (NumberFlow `transformTiming`): cubic-bezier(0.23, 1, 0.32, 1). */
export const ROLLING_NUMBER_TRANSFORM_EASING: [number, number, number, number] = [
  OUT_POINTS[0],
  OUT_POINTS[1],
  OUT_POINTS[2],
  OUT_POINTS[3],
];
/** Wrap-around and neutral spin curve (NumberFlow `spinTiming`): cubic-bezier(0.22, 1, 0.36, 1). */
export const ROLLING_NUMBER_SPIN_EASING: [number, number, number, number] = [0.22, 1, 0.36, 1];
/** Opacity timing (NumberFlow `opacityTiming`): ease-out. */
export const ROLLING_NUMBER_OPACITY_EASING = "easeOut";

/** Default locale when no locale prop is given (matches Tone's `formatToneNumber`). */
export const ROLLING_NUMBER_DEFAULT_LOCALE = "zh";
/** Default fallback for non-finite numbers. */
export const ROLLING_NUMBER_FALLBACK = "—";

export interface ToneNumberFormatOptions {
  locale?: string;
  compact?: boolean;
  decimals?: number;
  currency?: string;
  percent?: boolean;
  fallback?: string;
  asciiMinus?: boolean;
  signDisplay?: RollingNumberSignDisplay;
}

export type RollingNumberFormatOptions = ToneNumberFormatOptions;

/** Maps a Tone/BCP-47 locale tag to the Intl locale used for formatting. */
export function resolveRollingNumberIntlLocale(locale: string): string {
  const normalized = locale.trim().toLowerCase();
  if (normalized === "zh" || normalized === "zh-cn" || normalized === "zh-hans") return "zh-CN";
  if (normalized === "zh-tw" || normalized === "zh-hant" || normalized === "zh-hk") return "zh-TW";
  if (normalized === "en") return "en-US";
  if (normalized === "ja" || normalized === "jp") return "ja-JP";
  if (normalized === "ko") return "ko-KR";
  if (normalized === "fr") return "fr-FR";
  if (normalized === "de") return "de-DE";
  if (normalized === "es") return "es-ES";
  if (normalized === "pt") return "pt-BR";
  if (normalized === "ar") return "ar-SA";
  return locale.trim() || "en-US";
}

export interface RollingNumberCompactTier {
  threshold: number;
  suffix: string;
}

/** Localized compact-notation tiers (`万/亿/万亿` for zh, `K/M/B/T` otherwise). */
export function resolveRollingNumberCompactTiers(locale: string): ReadonlyArray<RollingNumberCompactTier> {
  const normalized = locale.trim().toLowerCase();
  if (normalized === "zh" || normalized === "zh-cn" || normalized === "zh-hans") {
    return [
      { threshold: 1, suffix: "" },
      { threshold: 1e4, suffix: "万" },
      { threshold: 1e8, suffix: "亿" },
      { threshold: 1e12, suffix: "万亿" },
    ];
  }
  if (normalized === "zh-tw" || normalized === "zh-hant" || normalized === "zh-hk") {
    return [
      { threshold: 1, suffix: "" },
      { threshold: 1e4, suffix: "萬" },
      { threshold: 1e8, suffix: "億" },
      { threshold: 1e12, suffix: "兆" },
    ];
  }
  if (normalized === "ja" || normalized === "ja-jp" || normalized === "jp") {
    return [
      { threshold: 1, suffix: "" },
      { threshold: 1e4, suffix: "万" },
      { threshold: 1e8, suffix: "億" },
      { threshold: 1e12, suffix: "兆" },
    ];
  }
  if (normalized === "ko" || normalized === "ko-kr") {
    return [
      { threshold: 1, suffix: "" },
      { threshold: 1e4, suffix: "만" },
      { threshold: 1e8, suffix: "억" },
      { threshold: 1e12, suffix: "조" },
    ];
  }
  return [
    { threshold: 1, suffix: "" },
    { threshold: 1e3, suffix: "K" },
    { threshold: 1e6, suffix: "M" },
    { threshold: 1e9, suffix: "B" },
    { threshold: 1e12, suffix: "T" },
  ];
}

const formatterCache = new Map<string, Intl.NumberFormat>();
const currencySymbolCache = new Map<string, string>();

function getNumberFormatter(intlLocale: string, opts: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${intlLocale}|${opts.style ?? "decimal"}|${opts.currency ?? ""}|${opts.currencyDisplay ?? ""}|${opts.minimumFractionDigits ?? ""}|${opts.maximumFractionDigits ?? ""}|${opts.useGrouping ?? ""}`;
  const hit = formatterCache.get(key);
  if (hit) return hit;
  let fmt: Intl.NumberFormat;
  try {
    fmt = new Intl.NumberFormat(intlLocale, opts);
  } catch {
    fmt = new Intl.NumberFormat("en-US", opts);
  }
  if (formatterCache.size >= 128) {
    const oldest = formatterCache.keys().next().value;
    if (oldest !== undefined) formatterCache.delete(oldest);
  }
  formatterCache.set(key, fmt);
  return fmt;
}

/** Narrow currency symbol for a currency code (cached); falls back to the code and a space. */
export function resolveRollingNumberCurrencySymbol(intlLocale: string, currency: string): string {
  const cacheKey = `${intlLocale}|${currency}`;
  const cached = currencySymbolCache.get(cacheKey);
  if (cached !== undefined) return cached;
  let symbol: string;
  try {
    let nf: Intl.NumberFormat;
    try {
      nf = new Intl.NumberFormat(intlLocale, {
        style: "currency",
        currency,
        currencyDisplay: "narrowSymbol",
      });
    } catch {
      nf = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        currencyDisplay: "narrowSymbol",
      });
    }
    const part = nf.formatToParts(0).find((p) => p.type === "currency");
    symbol = part?.value ?? currency;
  } catch {
    symbol = `${currency} `;
  }
  if (currencySymbolCache.size >= 64) {
    const oldest = currencySymbolCache.keys().next().value;
    if (oldest !== undefined) currencySymbolCache.delete(oldest);
  }
  currencySymbolCache.set(cacheKey, symbol);
  return symbol;
}

function normalizeDecimals(decimals: number | undefined): number | undefined {
  return decimals !== undefined && Number.isFinite(decimals)
    ? Math.max(0, Math.min(20, Math.trunc(decimals)))
    : undefined;
}

function manualNumber(
  abs: number,
  decimals: number | undefined,
  useGrouping: boolean,
  maxFractionDigits: number
): string {
  const digits = decimals !== undefined ? decimals : maxFractionDigits;
  let fixed: string;
  if (abs < 1e21) {
    fixed = abs.toFixed(digits);
    if (decimals === undefined) fixed = fixed.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
  } else {
    fixed = String(abs);
  }
  const [intPart, fracPart] = fixed.split(".");
  const grouped = useGrouping
    ? (intPart ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, ",")
    : intPart ?? "0";
  return fracPart !== undefined && fracPart.length > 0 ? `${grouped}.${fracPart}` : grouped;
}

interface UnsignedNumber {
  body: string;
  nonZero: boolean;
}

/** Formats `abs(value)` without a sign, applying currency / percent / compact / decimals. */
function formatUnsignedNumber(
  abs: number,
  options: ToneNumberFormatOptions,
  intlLocale: string,
  locale: string
): UnsignedNumber {
  const decimals = normalizeDecimals(options.decimals);

  if (options.percent) {
    const pctOpts: Intl.NumberFormatOptions =
      decimals !== undefined
        ? { style: "percent", minimumFractionDigits: decimals, maximumFractionDigits: decimals }
        : { style: "percent", maximumFractionDigits: 2 };
    try {
      const formatter = getNumberFormatter(intlLocale, pctOpts);
      const body = formatter.format(abs);
      return { body, nonZero: body !== formatter.format(0) };
    } catch {
      return { body: `${manualNumber(abs * 100, decimals, false, 2)}%`, nonZero: abs !== 0 };
    }
  }

  if (options.compact) {
    const tiers = resolveRollingNumberCompactTiers(locale);
    let tierIdx = 0;
    for (let i = tiers.length - 1; i > 0; i -= 1) {
      if (abs >= tiers[i]!.threshold) {
        tierIdx = i;
        break;
      }
    }
    // Carry over rounding boundaries (e.g. 999.96 → 1K, 9999.9 → 1万, 999,990 → 1M).
    let scaled = abs / tiers[tierIdx]!.threshold;
    let maxFrac =
      decimals !== undefined ? decimals : tiers[tierIdx]!.suffix ? (scaled >= 100 ? 0 : 1) : 2;
    while (tierIdx < tiers.length - 1) {
      const nextRatio = tiers[tierIdx + 1]!.threshold / tiers[tierIdx]!.threshold;
      const factor = 10 ** maxFrac;
      const rounded = Math.round((scaled + Number.EPSILON) * factor) / factor;
      if (rounded >= nextRatio) {
        tierIdx += 1;
        scaled = abs / tiers[tierIdx]!.threshold;
        maxFrac = decimals !== undefined ? decimals : scaled >= 100 ? 0 : 1;
      } else {
        break;
      }
    }
    const suffix = tiers[tierIdx]!.suffix;
    const numOpts: Intl.NumberFormatOptions =
      decimals !== undefined
        ? { minimumFractionDigits: decimals, maximumFractionDigits: decimals }
        : { maximumFractionDigits: maxFrac };
    let numPart: string;
    let nonZero: boolean;
    try {
      const formatter = getNumberFormatter(intlLocale, numOpts);
      numPart = formatter.format(scaled);
      nonZero = tierIdx > 0 || numPart !== formatter.format(0);
    } catch {
      numPart = manualNumber(scaled, decimals, false, maxFrac);
      nonZero = tierIdx > 0 || scaled !== 0;
    }
    const body = `${numPart}${suffix}`;
    return {
      body: options.currency ? `${resolveRollingNumberCurrencySymbol(intlLocale, options.currency)}${body}` : body,
      nonZero,
    };
  }

  if (options.currency) {
    try {
      const curOpts: Intl.NumberFormatOptions = {
        style: "currency",
        currency: options.currency,
        currencyDisplay: "narrowSymbol",
        ...(decimals !== undefined
          ? { minimumFractionDigits: decimals, maximumFractionDigits: decimals }
          : {}),
      };
      const formatter = getNumberFormatter(intlLocale, curOpts);
      const body = formatter.format(abs);
      return { body, nonZero: body !== formatter.format(0) };
    } catch {
      const numOpts: Intl.NumberFormatOptions =
        decimals !== undefined
          ? { minimumFractionDigits: decimals, maximumFractionDigits: decimals }
          : { maximumFractionDigits: 2 };
      let numPart: string;
      let nonZero: boolean;
      try {
        const formatter = getNumberFormatter(intlLocale, numOpts);
        numPart = formatter.format(abs);
        nonZero = numPart !== formatter.format(0);
      } catch {
        numPart = manualNumber(abs, decimals, true, 2);
        nonZero = abs !== 0;
      }
      return { body: `${options.currency} ${numPart}`, nonZero };
    }
  }

  const numOpts: Intl.NumberFormatOptions =
    decimals !== undefined
      ? { minimumFractionDigits: decimals, maximumFractionDigits: decimals }
      : { maximumFractionDigits: 3 };
  try {
    const formatter = getNumberFormatter(intlLocale, numOpts);
    const body = formatter.format(abs);
    return { body, nonZero: body !== formatter.format(0) };
  } catch {
    return { body: manualNumber(abs, decimals, true, 3), nonZero: abs !== 0 };
  }
}

/**
 * Tone's precision tabular number formatter: cached Intl formatting,
 * typographic minus `−` (opt into `-` with `asciiMinus`), localized compact
 * notation, currency / percent, `signDisplay` and a `—` fallback for
 * non-finite / non-number input.
 */
export function formatToneNumber(
  value: number | null | undefined,
  options: ToneNumberFormatOptions = {}
): string {
  const fallback = options.fallback ?? ROLLING_NUMBER_FALLBACK;
  if (value === null || value === undefined || typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }
  const locale = options.locale ?? ROLLING_NUMBER_DEFAULT_LOCALE;
  const intlLocale = resolveRollingNumberIntlLocale(locale);
  const asciiMinus = options.asciiMinus ?? false;
  const minus = asciiMinus ? "-" : "\u2212";
  const signDisplay = options.signDisplay ?? "auto";
  const isNegative = value < 0;
  const abs = Math.abs(value);
  const unsigned = formatUnsignedNumber(abs, options, intlLocale, locale);
  if (signDisplay === "never") return unsigned.body;
  if (isNegative && unsigned.nonZero) return `${minus}${unsigned.body}`;
  if (!isNegative && (signDisplay === "always" || (signDisplay === "exceptZero" && unsigned.nonZero))) {
    return `+${unsigned.body}`;
  }
  return unsigned.body;
}

export interface ParsedRollingNumberString {
  sign: "" | "+" | "-";
  prefix: string;
  absValue: number;
  decimals: number;
  useGrouping: boolean;
  suffix: string;
}

const NUMERIC_STRING_RE =
  /^\s*([+\-\u2212])?([^\d+\-\u2212]*?)([+\-\u2212])?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?([^\d]*)\s*$/;

/**
 * Parses a formatted numeric string like `"$48,290"`, `"+14.2%"` or
 * `"-1,200.5 kg"`. Returns `null` for non-numeric strings (`"v1.0.1"`) and
 * zero-padded integers (`"04"`, `"007"`), which stay static text.
 */
export function parseRollingNumberString(raw: string): ParsedRollingNumberString | null {
  const match = NUMERIC_STRING_RE.exec(raw);
  if (!match) return null;
  const [, outerSign, rawPrefix = "", innerSign, intPart = "", fracPart, rawSuffix = ""] = match;
  if (outerSign && innerSign) return null;
  const plainInt = intPart.replace(/,/g, "");
  if (plainInt.length > 1 && plainInt.startsWith("0")) return null;
  const parsed = Number(fracPart ? `${plainInt}.${fracPart}` : plainInt);
  if (!Number.isFinite(parsed) || parsed > Number.MAX_SAFE_INTEGER) return null;
  const rawSign = outerSign || innerSign || "";
  const sign: "" | "+" | "-" =
    rawSign === "+" ? "+" : rawSign === "-" || rawSign === "\u2212" ? "-" : "";
  return {
    sign,
    prefix: rawPrefix,
    absValue: parsed,
    decimals: fracPart ? fracPart.length : 0,
    useGrouping: intPart.includes(","),
    suffix: rawSuffix,
  };
}

/** Formats the unsigned integer/fraction body for a parsed numeric string. */
function formatParsedBody(
  abs: number,
  intlLocale: string,
  useGrouping: boolean,
  fracDigits: number
): string {
  const opts: Intl.NumberFormatOptions = {
    useGrouping,
    minimumFractionDigits: fracDigits,
    maximumFractionDigits: fracDigits,
  };
  try {
    return getNumberFormatter(intlLocale, opts).format(abs);
  } catch {
    return manualNumber(abs, fracDigits, useGrouping, fracDigits);
  }
}

/** Prefix/suffix wrapping used for static fallback strings (mirrors Tone's span text). */
function composeDisplayText(rawNumeric: string, prefix: string, suffix: string, asciiMinus: boolean): string {
  if (rawNumeric.startsWith("-") || rawNumeric.startsWith("\u2212")) {
    const sign = asciiMinus ? "-" : "\u2212";
    return `${sign}${prefix}${rawNumeric.slice(1)}${suffix}`;
  }
  if (rawNumeric.startsWith("+")) return `+${prefix}${rawNumeric.slice(1)}${suffix}`;
  return `${prefix}${rawNumeric}${suffix}`;
}

export interface RollingNumberModelOptions extends ToneNumberFormatOptions {
  prefix?: string;
  suffix?: string;
}

/** Animatable number split: sign, prefix, numeric body (digits + separators), suffix. */
export interface RollingNumberFlow {
  sign: string;
  prefix: string;
  body: string;
  suffix: string;
  /** Signed numeric value used for `trend="auto"` direction; `null` if unavailable. */
  trendValue: number | null;
}

/** Resolved display: complete text for accessibility / static fallback and the flow split. */
export interface RollingNumberModel {
  text: string;
  flow: RollingNumberFlow | null;
}

/**
 * Resolves a `value` prop into the complete display text and, for numeric
 * numbers and parsed numeric strings, the sign / prefix / body / suffix split
 * whose digits animate. Non-finite numbers, non-numeric strings and
 * zero-padded strings produce static text (`flow: null`).
 */
export function resolveRollingNumberModel(
  value: number | string,
  options: RollingNumberModelOptions = {}
): RollingNumberModel {
  const locale = options.locale ?? ROLLING_NUMBER_DEFAULT_LOCALE;
  const intlLocale = resolveRollingNumberIntlLocale(locale);
  const prefix = options.prefix ?? "";
  const suffix = options.suffix ?? "";
  const asciiMinus = options.asciiMinus ?? false;
  const signDisplay = options.signDisplay ?? "auto";
  const decimals = normalizeDecimals(options.decimals);

  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      const raw = formatToneNumber(value, { ...options, locale });
      return { text: composeDisplayText(raw, prefix, suffix, asciiMinus), flow: null };
    }
    const unsigned = formatUnsignedNumber(Math.abs(value), options, intlLocale, locale);
    let sign = "";
    if (signDisplay !== "never") {
      if (value < 0 && unsigned.nonZero) sign = asciiMinus ? "-" : "\u2212";
      else if (
        value >= 0 &&
        (signDisplay === "always" || (signDisplay === "exceptZero" && unsigned.nonZero))
      ) {
        sign = "+";
      }
    }
    return {
      text: `${sign}${prefix}${unsigned.body}${suffix}`,
      flow: { sign, prefix, body: unsigned.body, suffix, trendValue: value },
    };
  }

  if (typeof value === "string") {
    const parsed = parseRollingNumberString(value);
    if (!parsed) {
      return { text: composeDisplayText(value, prefix, suffix, asciiMinus), flow: null };
    }
    const fracDigits = decimals ?? parsed.decimals;
    let sign = "";
    if (signDisplay !== "never") {
      if (parsed.sign === "-") sign = asciiMinus ? "-" : "\u2212";
      else if (
        parsed.sign === "+" ||
        signDisplay === "always" ||
        (signDisplay === "exceptZero" && parsed.absValue > 0)
      ) {
        sign = "+";
      }
    }
    const resolvedPrefix = `${prefix}${parsed.prefix}`;
    const resolvedSuffix = `${parsed.suffix}${suffix}`;
    const body = formatParsedBody(parsed.absValue, intlLocale, parsed.useGrouping, fracDigits);
    return {
      text: `${sign}${resolvedPrefix}${body}${resolvedSuffix}`,
      flow: {
        sign,
        prefix: resolvedPrefix,
        body,
        suffix: resolvedSuffix,
        trendValue: parsed.sign === "-" ? -parsed.absValue : parsed.absValue,
      },
    };
  }

  const fallbackText = composeDisplayText(options.fallback ?? ROLLING_NUMBER_FALLBACK, prefix, suffix, asciiMinus);
  return { text: fallbackText, flow: null };
}

export interface RollingNumberToken {
  char: string;
  digit: boolean;
}

/** Splits a numeric body into characters, marking ASCII digits that roll. */
export function rollingNumberTokens(body: string): RollingNumberToken[] {
  return Array.from(body).map((char) => ({
    char,
    digit: char >= "0" && char <= "9",
  }));
}

/** Key for comparing two resolved models without animating identical output. */
export function rollingNumberModelKey(model: RollingNumberModel): string {
  return model.flow
    ? `f|${model.flow.sign}|${model.flow.prefix}|${model.flow.body}|${model.flow.suffix}`
    : `s|${model.text}`;
}

/** Direction for a digit change: `+1` up, `-1` down, `0` none. */
export function resolveRollingNumberDirection(
  trend: RollingNumberTrend | undefined,
  prev: RollingNumberModel | null,
  next: RollingNumberModel
): 1 | -1 | 0 {
  if (trend === 1 || trend === -1 || trend === 0) return trend;
  const a = prev?.flow?.trendValue ?? null;
  const b = next.flow?.trendValue ?? null;
  if (a === null || b === null || a === b) return 0;
  return b > a ? 1 : -1;
}

/** Whether a digit rolls on the wrap-around spin curve (`9→0` up or `0→9` down). */
export function isRollingNumberWrap(prev: string, next: string, direction: 1 | -1): boolean {
  return (direction > 0 && prev === "9" && next === "0") || (direction < 0 && prev === "0" && next === "9");
}

/** Easing points for one digit change (wrap-around uses the spin curve). */
export function rollingNumberDigitEasing(
  prev: string | undefined,
  next: string,
  direction: 1 | -1
): [number, number, number, number] {
  if (prev !== undefined && isRollingNumberWrap(prev, next, direction)) {
    return ROLLING_NUMBER_SPIN_EASING;
  }
  return ROLLING_NUMBER_TRANSFORM_EASING;
}

export interface RollingNumberLookOptions {
  style?: Live<TextStyle | undefined>;
}

/**
 * Rolling-number look: inline baseline row (inherits text styles from the
 * root), clipped cell box sized to the measured digit line height, column for
 * the roll, absolute overlay for the neutral crossfade and a hidden absolute
 * measure glyph (`opacity: 0`).
 */
export function rollingNumberLook(options: RollingNumberLookOptions = {}) {
  const axis = useLookAxis();
  return {
    get axis() {
      return axis;
    },
    /** Inline-flex row at baseline, tabular numerals, shrink 0; user style merges last and passes its text styles to digits. */
    get rootStyle(): TextStyle {
      const extra = read(options.style) ?? {};
      return {
        position: "relative",
        flexDirection: "row",
        alignItems: "baseline",
        flexShrink: 0,
        alignSelf: "flex-start",
        fontVariant: ["tabular-nums"],
        ...extra,
      };
    },
    get rowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "baseline", flexShrink: 0 };
    },
    /** Clipped one-line digit cell (fixed to the measured line height once known). */
    cellStyle: (height: number): ViewStyle => ({
      overflow: "hidden",
      height: height > 0 ? height : undefined,
      flexShrink: 0,
    }),
    /** Vertical column holding the outgoing and incoming digits. */
    get columnStyle(): ViewStyle {
      return { position: "relative", flexDirection: "column", flexShrink: 0 };
    },
    get segmentStyle(): TextStyle {
      return { flexShrink: 0 };
    },
    get fadeOldStyle(): TextStyle {
      return { position: "absolute", top: 0, left: 0 };
    },
  };
}
