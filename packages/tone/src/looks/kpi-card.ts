/**
 * KPI card look: Tone's metric readout card (`.tone-card` variants + KPI
 * typography, delta row, sparkline, goal target track, secondary row and
 * footer).
 *
 * Root: the card surface (`tone-bg-card`, 1pt `tone-border`, 16pt continuous
 * corners, `tone-shadow-card`, `cardP` padding) with no gap; `variant="subtle"`
 * uses `tone-bg-subtle`, a `tone-border-subtle` edge and no shadow. Children
 * stack with explicit margins: header row → value row (8pt below) → target
 * (12pt) → secondary row (12pt, hairline + 10pt) → footer (12pt, hairline +
 * 10pt).
 *
 * Value: `tone-text-2xl` (25pt) / 600 / display tracking (−0.024em English,
 * −0.004em Chinese) / line-height 1 / ink / tabular, or `appearance="hero"`
 * architectural telemetry numerals — light weight (300), tracking −0.04em,
 * line-height 0.96 and a 36–52pt fluid size (`clamp(2.25rem, 1.9rem + 1.4vw,
 * 3.25rem)`) computed from the window width.
 *
 * Delta: 13pt/500 tabular with a 13pt icon (arrow-up-right / arrow-down-right,
 * or a 9×1.5pt dash for neutral) in tone ink: destructive → `tone-danger-ink`
 * with a `tone-danger` icon, neutral → muted with a faint icon, success →
 * secondary with a secondary icon.
 *
 * Target: 13pt tabular readout row with a 4pt `tone-bg-muted` pill track and
 * a `tone-primary` fill scaled from the left (`transform` transition). Loading
 * swaps the body for pulsing `ToneSkeleton` blocks with 12pt gaps.
 */
import { windowSize, type TextStyle, type ViewStyle } from "nsh";
import { TONE_DURATIONS } from "../motion";
import { read, toneColor, transitionStyle, useLookAxis, type Live } from "./common";
import { cardLook, type ToneCardVariant } from "./surface";

export type ToneKpiCardDeltaTone = "success" | "destructive" | "danger" | "neutral";
export type ToneKpiCardAppearance = "default" | "hero";
export type ToneKpiCardVariant = "default" | ToneCardVariant;
export type ToneKpiCardDeltaIcon = "up" | "down" | "flat";

export interface KpiSparklineGeometry {
  width: number;
  height: number;
  /** SVG line path across the points. */
  linePath: string;
  /** Closed area path under the line down to the bottom edge. */
  areaPath: string;
  /** Last point (end-dot centre). */
  last: { x: number; y: number };
}

export const KPI_SPARKLINE_WIDTH = 96;
export const KPI_SPARKLINE_HEIGHT = 28;

const SPARK_PAD = 2;
const DEFAULT_DECIMALS_MAX = 3;

export interface KpiNumberOptions {
  /** Fixed fraction digits (`0–20`); when omitted up to 3 digits are shown. */
  decimals?: number;
  /** Locale tag (zh/en share comma grouping and the decimal point). */
  locale?: string;
  /** Text for non-finite numbers (default `"—"`). */
  fallback?: string;
}

function roundTo(n: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
}

/**
 * Tone's `formatToneNumber` for KPI readouts: comma-grouped absolute value,
 * fixed `decimals` or up to 3 fraction digits by default, U+2212 minus for
 * non-zero negatives and `"—"` for non-finite input.
 */
export function formatKpiNumber(
  value: number | null | undefined,
  options: KpiNumberOptions = {}
): string {
  const fallback = options.fallback ?? "—";
  if (value === null || value === undefined || typeof value !== "number" || !Number.isFinite(value)) {
    return fallback;
  }
  const decimals =
    options.decimals !== undefined && Number.isFinite(options.decimals)
      ? Math.max(0, Math.min(20, Math.trunc(options.decimals)))
      : undefined;
  const abs = Math.abs(value);
  let body: string;
  if (decimals !== undefined) {
    body = abs.toFixed(decimals);
  } else {
    const rounded = roundTo(abs, DEFAULT_DECIMALS_MAX);
    body = String(rounded);
    if (/e/i.test(body)) {
      const fixed = rounded.toFixed(DEFAULT_DECIMALS_MAX);
      if (!/e/i.test(fixed)) body = fixed.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
    }
  }
  const [intPart, fracPart] = body.split(".");
  const grouped = (intPart ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const formatted = fracPart !== undefined ? `${grouped}.${fracPart}` : grouped;
  const isZero = /^0(?:\.0+)?$/.test(formatted);
  if (value < 0 && !isZero) return `\u2212${formatted}`;
  return formatted;
}

/** Prefix + formatted number (or string as-is) + suffix. */
export function formatKpiValue(
  value: number | string | null | undefined,
  options: KpiNumberOptions & { prefix?: string; suffix?: string } = {}
): string {
  const prefix = options.prefix ?? "";
  const suffix = options.suffix ?? "";
  if (typeof value === "number") return `${prefix}${formatKpiNumber(value, options)}${suffix}`;
  if (typeof value === "string") return `${prefix}${value}${suffix}`;
  return options.fallback ?? "—";
}

/** Trend direction used for the delta icon. */
export function kpiDeltaIcon(delta?: string, tone?: ToneKpiCardDeltaTone): ToneKpiCardDeltaIcon {
  const trimmed = (delta ?? "").trim();
  if (trimmed.startsWith("-") || trimmed.startsWith("\u2212")) return "down";
  if (trimmed.startsWith("+")) return "up";
  const normalized = tone === "danger" ? "destructive" : tone ?? "success";
  if (normalized === "destructive") return "down";
  if (normalized === "neutral") return "flat";
  return "up";
}

/**
 * Sparkline geometry in the 96×28 viewBox (2pt padding): flat series render
 * at the vertical centre; the end point is the last sample.
 */
export function kpiSparklineGeometry(
  values: ReadonlyArray<number> | undefined | null
): KpiSparklineGeometry | null {
  if (!values || values.length < 2) return null;
  const safe = values.map((v) => (typeof v === "number" && Number.isFinite(v) ? v : 0));
  const min = Math.min(...safe);
  const max = Math.max(...safe);
  const flat = max === min;
  const span = flat ? 1 : max - min;
  const w = KPI_SPARKLINE_WIDTH;
  const h = KPI_SPARKLINE_HEIGHT;
  const pts = safe.map((v, i) => {
    const x = SPARK_PAD + (i / (safe.length - 1)) * (w - SPARK_PAD * 2);
    const y = flat ? h / 2 : h - SPARK_PAD - ((v - min) / span) * (h - SPARK_PAD * 2);
    return { x, y, coord: `${x.toFixed(1)},${y.toFixed(1)}` };
  });
  const linePath = `M ${pts.map((p) => p.coord).join(" L ")}`;
  const areaPath = `${linePath} L ${(w - SPARK_PAD).toFixed(1)},${h} L ${SPARK_PAD},${h} Z`;
  const last = pts[pts.length - 1]!;
  return { width: w, height: h, linePath, areaPath, last: { x: last.x, y: last.y } };
}

/** `clamp(2.25rem, 1.9rem + 1.4vw, 3.25rem)` in points for a viewport width. */
export function kpiHeroFontSize(viewportWidth: number): number {
  const raw = 30.4 + 0.014 * Math.max(0, viewportWidth);
  return roundTo(Math.max(36, Math.min(52, raw)), 2);
}

export interface KpiCardLookOptions {
  appearance?: Live<ToneKpiCardAppearance | undefined>;
  variant?: Live<ToneKpiCardVariant | undefined>;
  deltaTone?: Live<ToneKpiCardDeltaTone | undefined>;
  interactive?: Live<boolean | undefined>;
  loading?: Live<boolean | undefined>;
  /** Chinese locale: display tracking narrows from −0.024em to −0.004em. */
  zh?: Live<boolean | undefined>;
  /** More style on the root (over the look's). */
  style?: Live<ViewStyle | undefined>;
}

export function kpiCardLook(options: KpiCardLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const appearance = () => read(options.appearance) ?? "default";
  const variant = () => read(options.variant) ?? "default";
  const subtle = () => variant() === "subtle";
  const normalizedTone = () => {
    const t = read(options.deltaTone) ?? "success";
    return t === "danger" ? "destructive" : t;
  };
  const negativeTone = () => normalizedTone() === "destructive";
  const neutralTone = () => normalizedTone() === "neutral";
  const interactive = () => !!read(options.interactive);
  const loading = () => !!read(options.loading);
  const zh = () => !!read(options.zh);
  const card = cardLook({
    variant: (): ToneCardVariant => {
      const v = variant();
      return v === "default" ? "raised" : (v as ToneCardVariant);
    },
    padding: () => m.cardP,
    interactive,
    style: () => ({
      flexDirection: "column",
      gap: loading() ? 12 : 0,
      minWidth: 0,
      ...(subtle() ? { borderColor: toneColor("tone-border-subtle") } : {}),
      ...(read(options.style) ?? {}),
    }),
  });

  const heroSize = () => {
    const fs = kpiHeroFontSize(windowSize().width);
    return {
      fontSize: fs,
      fontWeight: m.weights.light,
      letterSpacing: roundTo(-fs * 0.04, 3),
      lineHeight: roundTo(fs * 0.96, 2),
    };
  };
  const displaySize = () => m.text["2xl"] ?? 25;
  const deltaIconTintValue = () =>
    negativeTone()
      ? toneColor("tone-danger")
      : neutralTone()
        ? toneColor("tone-ink-faint")
        : toneColor("tone-ink-secondary");

  return {
    get isSubtle(): boolean {
      return subtle();
    },
    get rootStyle(): ViewStyle {
      return card.style;
    },
    get hoverStyle(): ViewStyle | undefined {
      return card.hoverStyle;
    },
    get activeStyle(): ViewStyle | undefined {
      return card.activeStyle;
    },
    get focusVisibleStyle(): ViewStyle {
      return card.focusVisibleStyle;
    },
    get disabledStyle(): ViewStyle {
      return card.disabledStyle;
    },
    /** Header row: label + non-shrinking trailing group. */
    get headerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      };
    },
    /** Label: 14pt/500 muted, single line truncated. */
    get labelStyle(): TextStyle {
      return {
        fontSize: m.text.caption,
        fontWeight: 500,
        lineHeight: m.text.caption * 1.5,
        color: toneColor("tone-ink-muted"),
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get trailingStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 0 };
    },
    get iconWrapStyle(): ViewStyle {
      return { flexShrink: 0, alignItems: "center", justifyContent: "center" };
    },
    /** Interactive arrow: 13pt box, nudges up-right on hover unless reduced motion. */
    arrowStyle(hovered: boolean): ViewStyle {
      const reduced = axis.motion.state().reduced;
      return {
        width: 13,
        height: 13,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        ...(reduced
          ? {}
          : {
              transform: hovered ? "translate(2px, -2px)" : "translate(0px, 0px)",
              ...transitionStyle(axis, "transform", { durationMs: TONE_DURATIONS.micro ?? 110 }),
            }),
      };
    },
    /** Value row: 8pt below the header, tabular, bottom aligned with the sparkline. */
    get valueRowStyle(): ViewStyle {
      return {
        marginTop: 8,
        flexDirection: "row",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: 12,
      };
    },
    get valueBlockStyle(): ViewStyle {
      return { minWidth: 0, flexShrink: 1 };
    },
    /** Value text: display 25/600 or hero telemetry numerals. */
    get valueTextStyle(): TextStyle {
      if (appearance() === "hero") {
        return {
          ...heroSize(),
          color: toneColor("tone-ink"),
          fontVariant: ["tabular-nums"],
        };
      }
      const size = displaySize();
      return {
        fontSize: size,
        fontWeight: 600,
        lineHeight: size,
        letterSpacing: roundTo(-size * (zh() ? 0.004 : 0.024), 3),
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
      };
    },
    /** Delta row: 8pt below the value, wrapping. */
    get deltaRowStyle(): ViewStyle {
      return {
        marginTop: 8,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 8,
      };
    },
    /** Delta badge row: 13pt/500 tabular, 2pt icon gap, leading-none. */
    get deltaStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
      };
    },
    /** Delta text colour: destructive → danger ink, neutral → muted, success → secondary. */
    get deltaTextStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: m.text.sm,
        fontVariant: ["tabular-nums"],
        color: negativeTone()
          ? toneColor("tone-danger-ink")
          : neutralTone()
            ? toneColor("tone-ink-muted")
            : toneColor("tone-ink-secondary"),
      };
    },
    /** Delta icon tint: destructive → danger, neutral → faint, success → secondary. */
    get deltaIconTint(): string {
      return deltaIconTintValue();
    },
    get deltaIconBoxStyle(): ViewStyle {
      return { width: 13, height: 13, alignItems: "center", justifyContent: "center", flexShrink: 0 };
    },
    /** Neutral 9×1.5pt dash replacing the Lucide Minus glyph. */
    get deltaBarStyle(): ViewStyle {
      return {
        width: 9,
        height: 1.5,
        borderRadius: 1,
        backgroundColor: deltaIconTintValue(),
      };
    },
    /** Comparison subtitle: 13pt muted. */
    get comparisonStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink-muted"),
      };
    },
    get sparklineStyle(): ViewStyle {
      return { width: KPI_SPARKLINE_WIDTH, height: KPI_SPARKLINE_HEIGHT, flexShrink: 0 };
    },
    /** Target block: 12pt below the value row, 6pt between readout and track. */
    get targetStyle(): ViewStyle {
      return { marginTop: 12, flexDirection: "column", gap: 6 };
    },
    get targetRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      };
    },
    get targetLabelStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get targetValueStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", flexShrink: 0 };
    },
    /** Ratio prefix when `target.label` is set: muted 13pt/500, 6pt before the percent. */
    get targetRatioStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        marginRight: 6,
      };
    },
    get targetPercentStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 0 };
    },
    get targetPercentTextStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 600,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
      };
    },
    get trackStyle(): ViewStyle {
      return {
        width: "100%",
        height: 4,
        borderRadius: 9999,
        backgroundColor: toneColor("tone-bg-muted"),
        overflow: "hidden",
      };
    },
    /** Fill bar: full-width scaled from the left by `ratio` (0..1). */
    fillStyle(ratio: number): ViewStyle {
      return {
        width: "100%",
        height: 4,
        borderRadius: 9999,
        backgroundColor: toneColor("tone-primary"),
        transform: `scaleX(${Math.max(0, Math.min(1, ratio))})`,
        transformOrigin: "left center",
        ...transitionStyle(axis, "transform", { durationMs: TONE_DURATIONS.surface ?? 220 }),
      };
    },
    /** Secondary metric row: 12pt below the previous block, hairline + 10pt. */
    get secondaryStyle(): ViewStyle {
      return {
        marginTop: 12,
        paddingTop: 10,
        borderTopWidth: 1,
        borderColor: toneColor("tone-border-subtle"),
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
        gap: 8,
      };
    },
    get secondaryLabelStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink-muted"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get secondaryValueStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink-secondary"),
        fontVariant: ["tabular-nums"],
        flexShrink: 0,
        textAlign: "end",
      };
    },
    get secondaryValueWrapStyle(): ViewStyle {
      return { flexShrink: 0, flexDirection: "row", alignItems: "center" };
    },
    /** Footer block: 12pt below, hairline + 10pt. */
    get footerStyle(): ViewStyle {
      return {
        marginTop: 12,
        paddingTop: 10,
        borderTopWidth: 1,
        borderColor: toneColor("tone-border-subtle"),
      };
    },
    get footerTextStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink-muted"),
      };
    },
    /** Loading rows. */
    get loadingHeaderStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      };
    },
    get loadingValueStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
        gap: 8,
      };
    },
  };
}
