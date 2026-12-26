/**
 * Token meter look: Tone UI's context-window usage meter (compact trigger with
 * a mini progress ring, percent, compact count and optional cost, opening a
 * 288pt popover with model chip, segmented proportion bar, four breakdown
 * rows, a three-column telemetry strip and an optional tray button) on NSH
 * Views, `nsh/base` Button and TonePopover.
 *
 * Trigger: fit-content row (8pt gap, 10×4pt padding, `radii.md` (10)
 * corners, 1pt `tone-border` edge on `tone-bg-surface`, micro
 * border transition, `tone-border-hover` on hover, focus ring, 0.86 active
 * opacity). A 16pt ring shows the clamped usage percent (>= 85% danger,
 * >= 68% warning, else root ink), followed by 13pt/600 tabular ink percent,
 * 13pt tabular muted `used / max` compact counts and, when a cost is given,
 * a 13pt tabular faint `$N.NNN` chip separated by a 1pt `tone-border` left
 * rule (8pt start padding).
 *
 * Popover body (14pt padding, 12pt gaps): header row (space-between, 8pt gap)
 * with a 14pt/600 ink "Context Usage" / "上下文用量" title and an optional mono
 * 13pt secondary model chip (`tone-bg-muted`, 6pt corners, 6×2pt
 * padding); an 8pt pill proportion bar on `tone-bg-muted` with four
 * cumulative `scaleX` layers painted in reverse order (system `tone-chart-1`,
 * history `tone-chart-2`, files `tone-chart-4`, output `tone-chart-3`); four breakdown rows
 * (6pt gaps, space-between: 8pt dot + 13pt secondary label on the left,
 * 13pt/500 ink compact count on the right); a telemetry strip (1pt
 * `tone-border` top rule, 10pt top padding) of three equal centred cells
 * (13pt faint label over 14pt/600 tabular ink value); and an optional tray
 * section (`tone-border` top rule, 10pt top padding) with a full-width sm
 * secondary ToneButton (`sliders-horizontal` + "Manage context budget" /
 * "管理上下文预算").
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  focusRing,
  read,
  toneColor,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { TONE_DURATIONS } from "../motion";
import { isChineseLocale } from "./mobile-search-bar";

/** Four-bucket context breakdown (token counts). */
export interface ToneTokenBreakdown {
  system: number;
  history: number;
  files: number;
  output: number;
}

/** Popover alignment along its side. */
export type ToneTokenMeterAlign = "start" | "center" | "end";

/** Breakdown segment ids in render order. */
export type ToneTokenMeterSegmentId = "system" | "history" | "files" | "output";

/** Resolved breakdown segment: copy label, colour token and bar placement. */
export interface ToneTokenMeterSegment {
  id: ToneTokenMeterSegmentId;
  label: string;
  tokens: number;
  colorToken: string;
  leftPct: number;
  widthPct: number;
}

/** Localized Token meter copy. */
export interface ToneTokenMeterCopy {
  title: string;
  system: string;
  history: string;
  files: string;
  output: string;
  cache: string;
  cost: string;
  speed: string;
  manageBudget: string;
}

/** Look options. */
export interface TokenMeterLookOptions {
  style?: Live<ViewStyle | undefined>;
}

/** Tone's ring radius in the 18-unit SVG viewbox. */
export const TOKEN_METER_RING_RADIUS = 6.5;
/** Tone's ring stroke width in the 18-unit SVG viewbox. */
export const TOKEN_METER_RING_STROKE = 2.2;
/** Rendered ring box side in points. */
export const TOKEN_METER_RING_SIZE = 16;
/** Usage percent at which the ring turns warning. */
export const TOKEN_METER_WARNING_PCT = 68;
/** Usage percent at which the ring turns danger. */
export const TOKEN_METER_DANGER_PCT = 85;
/** Popover width (`w-72`). */
export const TOKEN_METER_POPOVER_WIDTH = 288;
/** Popover inner padding (`p-3.5`). */
export const TOKEN_METER_POPOVER_PAD = 14;
/** Gap between popover sections (`space-y-3`). */
export const TOKEN_METER_BODY_GAP = 12;
/** Gap between breakdown rows (`space-y-1.5`). */
export const TOKEN_METER_ROW_GAP = 6;
/** Top padding above telemetry / tray sections (`pt-2.5`). */
export const TOKEN_METER_SECTION_PAD_TOP = 10;
/** Segmented bar height (`h-2`). */
export const TOKEN_METER_BAR_HEIGHT = 8;
/** Breakdown dot side (`h-2 w-2`). */
export const TOKEN_METER_DOT_SIZE = 8;
/** Trigger horizontal padding (`px-2.5`). */
export const TOKEN_METER_TRIGGER_PAD_X = 10;
/** Trigger vertical padding (`py-1`). */
export const TOKEN_METER_TRIGGER_PAD_Y = 4;
/** Trigger content gap (`gap-2`). */
export const TOKEN_METER_TRIGGER_GAP = 8;
/** Trigger corner radius (`rounded-md`). */
export const TOKEN_METER_TRIGGER_RADIUS = 10;
/** Cost chip divider start padding (`ps-2`). */
export const TOKEN_METER_COST_PAD_START = 8;
/** Trigger active opacity (`tone-pressable`). */
export const TOKEN_METER_ACTIVE_OPACITY = 0.86;

/** Default breakdown shares: system 14%, history 32%, files 42%, output remainder. */
export const TOKEN_METER_SYSTEM_RATIO = 0.14;
export const TOKEN_METER_HISTORY_RATIO = 0.32;
export const TOKEN_METER_FILES_RATIO = 0.42;

/** Segment colour tokens in break-down order. */
export const TOKEN_METER_SYSTEM_TOKEN = "tone-chart-1";
export const TOKEN_METER_HISTORY_TOKEN = "tone-chart-2";
export const TOKEN_METER_FILES_TOKEN = "tone-chart-4";
export const TOKEN_METER_OUTPUT_TOKEN = "tone-chart-3";

const SEGMENT_IDS: ReadonlyArray<ToneTokenMeterSegmentId> = ["system", "history", "files", "output"];
const TOKEN_METER_MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

function isZhLocale(locale?: string): boolean {
  return isChineseLocale(locale ?? "");
}

/** Localized copy: `zh*` → Chinese, otherwise English. */
export function resolveTokenMeterCopy(locale?: string): ToneTokenMeterCopy {
  if (isZhLocale(locale)) {
    return {
      title: "上下文用量",
      system: "系统提示",
      history: "对话历史",
      files: "上下文文件",
      output: "模型输出",
      cache: "缓存命中",
      cost: "预估费用",
      speed: "吞吐",
      manageBudget: "管理上下文预算",
    };
  }
  return {
    title: "Context Usage",
    system: "System",
    history: "History",
    files: "Files",
    output: "Output",
    cache: "Cache",
    cost: "Cost",
    speed: "Speed",
    manageBudget: "Manage context budget",
  };
}

/** Safe upper bound for the proportion denominator (non-finite or `< 1` → 1). */
export function safeTokenMeterMax(maxTokens: number): number {
  if (!Number.isFinite(maxTokens)) return 1;
  return Math.max(1, maxTokens);
}

/** Usage percent: rounded `used / max(1, max)` clamped to 0–100 (non-finite used → 0). */
export function resolveTokenMeterPct(usedTokens: number, maxTokens: number): number {
  const used = Number.isFinite(usedTokens) ? usedTokens : 0;
  const pct = Math.round((used / safeTokenMeterMax(maxTokens)) * 100);
  return Math.max(0, Math.min(100, pct));
}

/** Tone's compact token count: `1.0M` / `48.2k` / `128k` / plain integer. */
export function formatCompactTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 100_000 ? 0 : 1)}k`;
  return String(n);
}

/** Tone's rate normalizer: fractions in `(0, 1]` scale ×100, then rounded and clamped to 0–100. */
export function normalizeTokenMeterPct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const pct = value > 0 && value <= 1 ? value * 100 : value;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

/** Ring tone preset for `ToneProgressRing`: `>= 85` destructive, `>= 68` warning, else neutral. */
export function resolveTokenMeterRingTone(pct: number): "destructive" | "warning" | "neutral" {
  if (pct >= TOKEN_METER_DANGER_PCT) return "destructive";
  if (pct >= TOKEN_METER_WARNING_PCT) return "warning";
  return "neutral";
}

/** Ring stroke token (same thresholds as `resolveTokenMeterRingTone`). */
export function resolveTokenMeterRingColorToken(pct: number): string {
  if (pct >= TOKEN_METER_DANGER_PCT) return "tone-danger";
  if (pct >= TOKEN_METER_WARNING_PCT) return "tone-warning";
  return "tone-chart-1";
}

/** Resolve the breakdown: explicit buckets or Tone's default 14 / 32 / 42 / remainder split. */
export function resolveTokenMeterBreakdown(
  usedTokens: number,
  breakdown?: ToneTokenBreakdown,
): ToneTokenBreakdown {
  if (breakdown) return breakdown;
  const used = Number.isFinite(usedTokens) ? usedTokens : 0;
  const system = Math.round(used * TOKEN_METER_SYSTEM_RATIO);
  const history = Math.round(used * TOKEN_METER_HISTORY_RATIO);
  const files = Math.round(used * TOKEN_METER_FILES_RATIO);
  const output = Math.max(0, used - Math.round(used * (TOKEN_METER_SYSTEM_RATIO + TOKEN_METER_HISTORY_RATIO + TOKEN_METER_FILES_RATIO)));
  return { system, history, files, output };
}

/** Resolve the four labelled segments with cumulative waterfall placement (capped at 100%). */
export function resolveTokenMeterSegments(
  usedTokens: number,
  maxTokens: number,
  breakdown?: ToneTokenBreakdown,
  locale?: string,
): ToneTokenMeterSegment[] {
  const copy = resolveTokenMeterCopy(locale);
  const b = resolveTokenMeterBreakdown(usedTokens, breakdown);
  const denom = safeTokenMeterMax(maxTokens);
  const colors: Record<ToneTokenMeterSegmentId, string> = {
    system: TOKEN_METER_SYSTEM_TOKEN,
    history: TOKEN_METER_HISTORY_TOKEN,
    files: TOKEN_METER_FILES_TOKEN,
    output: TOKEN_METER_OUTPUT_TOKEN,
  };
  const labels: Record<ToneTokenMeterSegmentId, string> = {
    system: copy.system,
    history: copy.history,
    files: copy.files,
    output: copy.output,
  };
  let acc = 0;
  return SEGMENT_IDS.map((id) => {
    const tokens = b[id];
    const numeric = Number.isFinite(tokens) ? tokens : 0;
    const prev = Math.min(1, acc);
    acc += Math.max(0, numeric / denom);
    const ratio = Math.min(1, acc);
    return {
      id,
      label: labels[id],
      tokens,
      colorToken: colors[id],
      leftPct: prev * 100,
      widthPct: (ratio - prev) * 100,
    };
  });
}

/** `$0.140` cost formatting. */
export function formatTokenMeterCost(value: number): string {
  const v = Number.isFinite(value) ? value : 0;
  return `$${v.toFixed(3)}`;
}

/** `92 t/s` throughput formatting. */
export function formatTokenMeterSpeed(value: number): string {
  const v = Number.isFinite(value) ? value : 0;
  return `${v} t/s`;
}

/** Whether any telemetry value is provided. */
export function hasTokenMeterTelemetry(props: {
  cacheHitRate?: number;
  estimatedCostUsd?: number;
  tokensPerSec?: number;
}): boolean {
  return (
    props.cacheHitRate !== undefined ||
    props.estimatedCostUsd !== undefined ||
    props.tokensPerSec !== undefined
  );
}

/** Accessible trigger name matching Tone's visible text (ring is decoration). */
export function tokenMeterTriggerAriaLabel(
  usedTokens: number,
  maxTokens: number,
  pct: number,
  estimatedCostUsd?: number,
): string {
  let label = `${pct}% ${formatCompactTokens(usedTokens)} / ${formatCompactTokens(maxTokens)}`;
  if (estimatedCostUsd !== undefined) label += ` ${formatTokenMeterCost(estimatedCostUsd)}`;
  return label;
}

/** Reactive Token meter look: trigger, popover body, segmented bar, breakdown and telemetry styles. */
export function tokenMeterLook(options: TokenMeterLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics;
  const extra = () => read(options.style) ?? {};
  const micro = TONE_DURATIONS.micro ?? 110;
  const panel = TONE_DURATIONS.panel ?? 220;
  const sm = () => m().text.sm ?? 13;
  const caption = () => m().text.caption ?? 14;
  const medium = () => m().weights.medium ?? 500;
  const smLine = () => sm() * 1.5;
  const captionLine = () => Math.round(caption() * 1.5);
  const radii = () => m().radii;

  return {
    /** Optional extra root style merged onto the trigger. */
    get triggerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: TOKEN_METER_TRIGGER_GAP,
        paddingHorizontal: TOKEN_METER_TRIGGER_PAD_X,
        paddingVertical: TOKEN_METER_TRIGGER_PAD_Y,
        borderRadius: radii().md,
        borderWidth: 1,
        borderCurve: "continuous",
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        ...transitionStyle(axis, "border-color", { durationMs: micro }),
        ...extra(),
      };
    },
    get triggerHoverStyle(): ViewStyle {
      return { borderColor: toneColor("tone-border-hover") };
    },
    get triggerFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get triggerActiveStyle(): ViewStyle {
      return { opacity: TOKEN_METER_ACTIVE_OPACITY };
    },
    get hitSlop(): number | undefined {
      return axis.pointer ? undefined : 8;
    },
    get ringWrapStyle(): ViewStyle {
      return {
        width: TOKEN_METER_RING_SIZE,
        height: TOKEN_METER_RING_SIZE,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    get triggerPctStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 600,
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
      };
    },
    get triggerCountsStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
    get triggerCostStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-faint"),
        fontVariant: ["tabular-nums"],
        borderLeftWidth: 1,
        borderLeftColor: toneColor("tone-border"),
        paddingLeft: TOKEN_METER_COST_PAD_START,
      };
    },
    get popoverStyle(): ViewStyle {
      return { padding: TOKEN_METER_POPOVER_PAD };
    },
    get bodyStyle(): ViewStyle {
      return { flexDirection: "column", gap: TOKEN_METER_BODY_GAP, minWidth: 0 };
    },
    get headerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      };
    },
    get titleStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        fontWeight: 600,
        color: toneColor("tone-ink"),
      };
    },
    get modelStyle(): TextStyle {
      return {
        fontFamily: TOKEN_METER_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-secondary"),
        backgroundColor: toneColor("tone-bg-muted"),
        borderRadius: radii().sm,
        paddingHorizontal: 6,
        paddingVertical: 2,
        flexShrink: 0,
      };
    },
    get barStyle(): ViewStyle {
      return {
        position: "relative",
        height: TOKEN_METER_BAR_HEIGHT,
        width: "100%",
        borderRadius: 9999,
        overflow: "hidden",
        backgroundColor: toneColor("tone-bg-muted"),
      };
    },
    barLayerStyle(segment: Pick<ToneTokenMeterSegment, "colorToken" | "leftPct" | "widthPct">): ViewStyle {
      const ratio = Math.max(0, Math.min(1, (segment.leftPct + segment.widthPct) / 100));
      return {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: toneColor(segment.colorToken),
        transform: `scaleX(${ratio})`,
        transformOrigin: "left center",
        ...transitionStyle(axis, "transform", { durationMs: panel }),
      };
    },
    get breakdownStyle(): ViewStyle {
      return { flexDirection: "column", gap: TOKEN_METER_ROW_GAP };
    },
    get breakdownRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      };
    },
    get breakdownLeftStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 8 };
    },
    breakdownDotStyle(colorToken: string): ViewStyle {
      return {
        width: TOKEN_METER_DOT_SIZE,
        height: TOKEN_METER_DOT_SIZE,
        borderRadius: TOKEN_METER_DOT_SIZE / 2,
        backgroundColor: toneColor(colorToken),
      };
    },
    get breakdownLabelStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-secondary"),
        fontVariant: ["tabular-nums"],
      };
    },
    get breakdownValueStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: medium(),
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
      };
    },
    get telemetryStyle(): ViewStyle {
      return {
        flexDirection: "row",
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border"),
        paddingTop: TOKEN_METER_SECTION_PAD_TOP,
      };
    },
    get telemetryCellStyle(): ViewStyle {
      return {
        flexDirection: "column",
        alignItems: "center",
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: 0,
      };
    },
    get telemetryLabelStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-faint"),
        textAlign: "center",
      };
    },
    get telemetryValueStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        fontWeight: 600,
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
        textAlign: "center",
      };
    },
    get trayStyle(): ViewStyle {
      return {
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border"),
        paddingTop: TOKEN_METER_SECTION_PAD_TOP,
      };
    },
    get trayButtonStyle(): ViewStyle {
      return { width: "100%" };
    },
    get barTrackToken(): string {
      return toneColor("tone-bg-muted");
    },
    get ink(): string {
      return toneColor("tone-ink");
    },
    get secondaryInk(): string {
      return toneColor("tone-ink-secondary");
    },
    get mutedInk(): string {
      return toneColor("tone-ink-muted");
    },
    get faintInk(): string {
      return toneColor("tone-ink-faint");
    },
  };
}
