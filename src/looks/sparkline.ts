/**
 * Sparkline look: layout geometry, Canvas drawing and styles for
 * `ToneSparkline` (Tone's inline SVG sparkline ported to an NSH Canvas with
 * native overlays for the interactive readout and tooltip).
 *
 * Geometry follows Tone: 84×28 defaults, a 6pt pad for line/area when the
 * end dot or interactive mode is on at ≥32×24 (else 4pt), a flat series sits
 * at the vertical centre, `bars` uses 1.25pt-radius columns with a 0.5–2pt
 * gap and a 3pt minimum height, line/area uses the shared monotone curve at
 * 1.6pt with an 18%→0 area gradient, a 2.4pt end dot with a 1.2pt `surface`
 * ring, a dashed `border-strong` reference hairline and a crosshair + 2.8pt
 * marker while interactive. Colours resolve from `colorVar` (default
 * `tone-chart-1`); unhighlighted bars use `tone-chart-3`.
 */
import {
  Path2D,
  type CanvasRenderingContext2D,
  type TextStyle,
  type ViewStyle,
} from "nsh";
import {
  buildChartCurvePath,
  defaultChartValueFormatter,
  resolveChartColor,
  type ChartPoint,
} from "./chart";
import { alphaOf, focusRing, read, toneColor, useLookAxis, type Live } from "./common";
import { glassSurfaceLook } from "./surface";

export type ToneSparklineVariant = "line" | "area" | "bars";

/** Sparkline defaults and visual constants (Tone SVG sparkline). */
export const SPARKLINE_DEFAULT_WIDTH = 84;
export const SPARKLINE_DEFAULT_HEIGHT = 28;
export const SPARKLINE_DEFAULT_COLOR_VAR = "tone-chart-1";
export const SPARKLINE_LINE_WIDTH = 1.6;
export const SPARKLINE_AREA_ALPHA_TOP = 0.18;
export const SPARKLINE_AREA_ALPHA_BOTTOM = 0;
export const SPARKLINE_DOT_RADIUS = 2.4;
export const SPARKLINE_DOT_STROKE = 1.2;
export const SPARKLINE_ACTIVE_DOT_RADIUS = 2.8;
export const SPARKLINE_ACTIVE_DOT_STROKE = 1.6;
export const SPARKLINE_BAR_RADIUS = 1.25;
export const SPARKLINE_BAR_MIN_HEIGHT = 3;
export const SPARKLINE_BAR_DIM_OPACITY = 0.4;
export const SPARKLINE_PAD_WITH_DOT = 6;
export const SPARKLINE_PAD_DEFAULT = 4;
export const SPARKLINE_MIN_INNER = 8;
export const SPARKLINE_MIN_WIDTH_FOR_DOT_PAD = 32;
export const SPARKLINE_MIN_HEIGHT_FOR_DOT_PAD = 24;
export const SPARKLINE_TIP_OFFSET = 8;
export const SPARKLINE_TIP_MIN_WIDTH = 36;
export const SPARKLINE_TIP_CHAR_WIDTH = 7;
export const SPARKLINE_TIP_PADDING_WIDTH = 18;
export const SPARKLINE_TIP_PAD_X = 8;
export const SPARKLINE_TIP_PAD_Y = 2;
export const SPARKLINE_CROSSHAIR_INSET = 2;

/** Resolves the base width: finite positive value, else 84. */
export function resolveSparklineWidth(width?: number | null): number {
  return typeof width === "number" && Number.isFinite(width) && width > 0
    ? width
    : SPARKLINE_DEFAULT_WIDTH;
}

/** Resolves the height: finite positive value, else 28. */
export function resolveSparklineHeight(height?: number | null): number {
  return typeof height === "number" && Number.isFinite(height) && height > 0
    ? height
    : SPARKLINE_DEFAULT_HEIGHT;
}

/** Resolves the variant: `"line"`, `"area"` (default) or `"bars"`. */
export function resolveSparklineVariant(variant?: ToneSparklineVariant | null): ToneSparklineVariant {
  if (variant === "line" || variant === "bars") return variant;
  return "area";
}

/** One finite data entry paired with its optional x-axis label. */
export interface SparklineEntry {
  value: number;
  label?: string;
  /** Index in the original `data` array. */
  index: number;
}

/** Drops non-finite values while keeping each entry's label by original index. */
export function filterSparklineEntries(
  data: ReadonlyArray<number>,
  labels?: ReadonlyArray<string>
): SparklineEntry[] {
  const out: SparklineEntry[] = [];
  data.forEach((v, i) => {
    if (Number.isFinite(v)) {
      const label = labels && labels[i] !== undefined ? labels[i] : undefined;
      out.push({ value: v, label, index: i });
    }
  });
  return out;
}

/** Effective drawn width given the base width, measured host width and responsive mode. */
export function resolveSparklineDrawnWidth(
  width: number,
  measuredWidth: number | null,
  responsive: boolean
): number {
  if (responsive && measuredWidth !== null && measuredWidth > 0) return measuredWidth;
  if (!responsive && measuredWidth !== null && measuredWidth > 0 && measuredWidth < width) {
    return measuredWidth;
  }
  return width;
}

export interface SparklinePoint {
  x: number;
  y: number;
}

/** One bar column geometry (top-left x/y, width and height). */
export interface SparklineBar {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Resolved sparkline layout. */
export interface SparklineLayout {
  /** Drawn width after measurement/responsive resolution. */
  width: number;
  height: number;
  variant: ToneSparklineVariant;
  pad: number;
  innerW: number;
  innerH: number;
  count: number;
  minVal: number;
  maxVal: number;
  span: number;
  flat: boolean;
  entries: SparklineEntry[];
  points: SparklinePoint[];
  bars: SparklineBar[];
  /** Smooth monotone line path (`""` with fewer than 2 points or for bars). */
  linePath: string;
  /** Closed baseline area path (`""` when no area is drawn). */
  areaPath: string;
  /** Y of the `referenceValue` hairline, or null. */
  referenceY: number | null;
  /** Whether the static end dot is drawn when nothing is active. */
  endDot: boolean;
  showEndDot: boolean;
  interactive: boolean;
}

export interface SparklineLayoutInput {
  data: ReadonlyArray<number>;
  labels?: ReadonlyArray<string>;
  width: number;
  height: number;
  variant?: ToneSparklineVariant;
  showEndDot?: boolean;
  interactive?: boolean;
  referenceValue?: number;
}

/** Y for a value in sparkline coordinates (flat series centre when min === max). */
export function sparklineY(layout: SparklineLayout, value: number): number {
  if (layout.flat) return layout.pad + layout.innerH / 2;
  return layout.pad + layout.innerH - ((value - layout.minVal) / layout.span) * layout.innerH;
}

/**
 * Computes the sparkline layout: finite filtering, domain (including the
 * reference value), padding, points/bar columns, the monotone line path and
 * the closed area path. Empty when no finite values remain.
 */
export function computeSparklineLayout(input: SparklineLayoutInput): SparklineLayout {
  const width = resolveSparklineWidth(input.width);
  const height = resolveSparklineHeight(input.height);
  const variant = resolveSparklineVariant(input.variant);
  const showEndDot = input.showEndDot !== false;
  const interactive = !!input.interactive;
  const entries = filterSparklineEntries(input.data, input.labels);
  const count = entries.length;

  const pad =
    variant !== "bars" &&
    (showEndDot || interactive) &&
    width >= SPARKLINE_MIN_WIDTH_FOR_DOT_PAD &&
    height >= SPARKLINE_MIN_HEIGHT_FOR_DOT_PAD
      ? SPARKLINE_PAD_WITH_DOT
      : SPARKLINE_PAD_DEFAULT;
  const innerW = Math.max(SPARKLINE_MIN_INNER, width - pad * 2);
  const innerH = Math.max(SPARKLINE_MIN_INNER, height - pad * 2);

  if (count === 0) {
    return {
      width,
      height,
      variant,
      pad,
      innerW,
      innerH,
      count: 0,
      minVal: 0,
      maxVal: 0,
      span: 1,
      flat: true,
      entries,
      points: [],
      bars: [],
      linePath: "",
      areaPath: "",
      referenceY: null,
      endDot: false,
      showEndDot,
      interactive,
    };
  }

  const values = entries.map((e) => e.value);
  const ref =
    input.referenceValue !== undefined && Number.isFinite(input.referenceValue)
      ? input.referenceValue
      : undefined;
  const domain = ref !== undefined ? [...values, ref] : values;
  let minVal = domain[0]!;
  let maxVal = domain[0]!;
  for (let i = 1; i < domain.length; i++) {
    const v = domain[i]!;
    if (v < minVal) minVal = v;
    if (v > maxVal) maxVal = v;
  }
  const flat = maxVal === minVal;
  const span = maxVal - minVal || 1;

  const yOf = (v: number): number =>
    flat ? pad + innerH / 2 : pad + innerH - ((v - minVal) / span) * innerH;

  const referenceY = ref !== undefined ? yOf(ref) : null;

  const gap = count > 1 ? Math.min(2, Math.max(0.5, innerW / (count * 4))) : 0;
  const barWidth = Math.max(1, (innerW - gap * Math.max(0, count - 1)) / Math.max(1, count));

  const points: SparklinePoint[] = values.map((v, i) => ({
    x:
      variant === "bars"
        ? pad + i * (barWidth + gap) + barWidth / 2
        : pad + (count <= 1 ? innerW / 2 : (i / (count - 1)) * innerW),
    y: yOf(v),
  }));

  const bars: SparklineBar[] =
    variant === "bars"
      ? values.map((v, i) => {
          const h = Math.max(
            SPARKLINE_BAR_MIN_HEIGHT,
            (flat ? 0.5 : (v - minVal) / span) * innerH
          );
          return {
            x: pad + i * (barWidth + gap),
            y: height - pad - h,
            width: barWidth,
            height: h,
          };
        })
      : [];

  let linePath = "";
  let areaPath = "";
  if (variant !== "bars" && points.length > 1) {
    linePath = buildChartCurvePath(points as ChartPoint[], "smooth");
    const first = points[0]!;
    const last = points[points.length - 1]!;
    if (variant === "area") {
      areaPath = `${linePath} L ${last.x.toFixed(2)} ${height - pad} L ${first.x.toFixed(2)} ${
        height - pad
      } Z`;
    }
  }

  return {
    width,
    height,
    variant,
    pad,
    innerW,
    innerH,
    count,
    minVal,
    maxVal,
    span,
    flat,
    entries,
    points,
    bars,
    linePath,
    areaPath,
    referenceY,
    endDot: (showEndDot || count === 1) && width > 0,
    showEndDot,
    interactive,
  };
}

/**
 * Hover resolution for the interactive sparkline: `x` is in sparkline points.
 * Outside `[-4, innerW + 4]` past the horizontal padding clears the hover;
 * else the ratio across the inner width picks the nearest point (line/area)
 * or the bar index (bars).
 */
export function resolveSparklineHoverIndex(
  x: number,
  layout: SparklineLayout,
  variant: ToneSparklineVariant = layout.variant
): number | null {
  const n = layout.count;
  if (n <= 0) return null;
  const relX = x - layout.pad;
  if (relX < -4 || relX > layout.innerW + 4) return null;
  const ratio = Math.max(0, Math.min(1, relX / layout.innerW));
  let idx: number;
  if (n <= 1) idx = 0;
  else if (variant === "bars") idx = Math.min(n - 1, Math.floor(ratio * n));
  else idx = Math.round(ratio * (n - 1));
  return Math.max(0, Math.min(n - 1, idx));
}

/**
 * Keyboard hover stepping: `ArrowRight` forward (from null → 0),
 * `ArrowLeft` back (from null → last), `Home`/`End` ends, `Escape` clears;
 * undefined for other keys.
 */
export function nextSparklineHoverIndex(
  current: number | null,
  count: number,
  key: string
): number | null | undefined {
  if (count <= 0) return undefined;
  switch (key) {
    case "ArrowRight":
      return current === null ? 0 : Math.min(count - 1, current + 1);
    case "ArrowLeft":
      return current === null ? count - 1 : Math.max(0, current - 1);
    case "Home":
      return 0;
    case "End":
      return count - 1;
    case "Escape":
      return null;
    default:
      return undefined;
  }
}

/** Estimated tooltip width (Tone's estimate): 7pt per character + 18pt, min 36pt. */
export function estimateSparklineTipWidth(label: string | undefined, valueText: string): number {
  const chars = (label ? label.length + 1 : 0) + valueText.length;
  return Math.max(SPARKLINE_TIP_MIN_WIDTH, chars * SPARKLINE_TIP_CHAR_WIDTH + SPARKLINE_TIP_PADDING_WIDTH);
}

/**
 * Tooltip left: right of the active point when it is in the first half,
 * 8pt left of it otherwise, clamped to `[0, width − tipWidth]` and capped to
 * the sparkline width.
 */
export function sparklineTooltipLeft(
  activeX: number,
  width: number,
  tipWidth: number
): number {
  const clamped = Math.min(width, Math.max(0, tipWidth));
  const raw = activeX > width * 0.5 ? activeX - SPARKLINE_TIP_OFFSET - clamped : activeX + SPARKLINE_TIP_OFFSET;
  return Math.max(0, Math.min(raw, Math.max(0, width - clamped)));
}

/** Vertical top for the tooltip, centred on the sparkline height. */
export function sparklineTooltipTop(height: number, tipHeight: number): number {
  return Math.max(0, Math.round((height - tipHeight) / 2));
}

/** Live readout / description: `"<label>: <value>"` or the bare value, else `""`. */
export function buildSparklineReadout(
  entry: SparklineEntry | undefined,
  valueFormatter: (value: number) => string = defaultChartValueFormatter
): string {
  if (!entry) return "";
  const valueText = valueFormatter(entry.value);
  return entry.label ? `${entry.label}: ${valueText}` : valueText;
}

/** Palette used by the Canvas drawing. */
export interface SparklinePalette {
  /** Ring around the end dot / fill of the active marker. */
  surface: string;
  /** Unhighlighted bars (`tone-chart-3`). */
  barDefault: string;
  /** Reference hairline. */
  referenceLine: string;
  /** Interactive crosshair. */
  crosshair: string;
}

export function sparklinePalette(): SparklinePalette {
  return {
    surface: toneColor("tone-bg-surface"),
    barDefault: toneColor("tone-chart-3"),
    referenceLine: toneColor("tone-border-strong"),
    crosshair: toneColor("tone-border-strong"),
  };
}

/** Everything `drawSparkline` needs, pre-resolved and reactive-free. */
export interface SparklineDrawState {
  layout: SparklineLayout;
  /** Resolved series colour. */
  color: string;
  /** Active hover index in the finite-entry list, or null. */
  activeIdx: number | null;
  palette: SparklinePalette;
}

/**
 * Draws the sparkline: reference hairline first, then bars (last and active
 * highlighted in `color`, others in the muted chart token, non-active bars
 * dimmed to 40% while hovering) or the line/area (18%→0 gradient area, 1.6pt
 * monotone line, 2.4pt end dot with a 1.2pt surface ring), then interactive
 * overlays (dashed crosshair from 2pt to height−2pt and a 2.8pt surface dot
 * ringed in `color` for line/area).
 */
export function drawSparkline(cx: CanvasRenderingContext2D | any, state: SparklineDrawState): void {
  const l = state.layout;
  if (l.count === 0 || !(l.width > 0) || !(l.height > 0)) return;
  const active = state.activeIdx !== null && state.activeIdx >= 0 && state.activeIdx < l.count
    ? state.activeIdx
    : null;

  cx.save();

  // Reference hairline.
  if (l.referenceY !== null) {
    cx.beginPath();
    cx.moveTo(l.pad, l.referenceY);
    cx.lineTo(l.width - l.pad, l.referenceY);
    cx.strokeStyle = state.palette.referenceLine;
    cx.lineWidth = 1;
    cx.setLineDash([2, 2]);
    cx.stroke();
    cx.setLineDash([]);
  }

  if (l.variant === "bars") {
    for (let i = 0; i < l.count; i++) {
      const bar = l.bars[i]!;
      const highlighted = i === active || i === l.count - 1;
      const dimmed = active !== null && active !== i;
      cx.globalAlpha = dimmed ? SPARKLINE_BAR_DIM_OPACITY : 1;
      cx.fillStyle = highlighted ? state.color : state.palette.barDefault;
      const r = Math.min(SPARKLINE_BAR_RADIUS, bar.width / 2, bar.height / 2);
      cx.beginPath();
      if (r > 0) cx.roundRect(bar.x, bar.y, bar.width, bar.height, r);
      else cx.rect(bar.x, bar.y, bar.width, bar.height);
      cx.fill();
    }
    cx.globalAlpha = 1;
  } else {
    // Area gradient.
    if (l.variant === "area" && l.areaPath && l.points.length > 1) {
      const gradient = cx.createLinearGradient(0, l.pad, 0, l.height - l.pad);
      gradient.addColorStop(0, alphaOf(state.color, SPARKLINE_AREA_ALPHA_TOP));
      gradient.addColorStop(1, alphaOf(state.color, SPARKLINE_AREA_ALPHA_BOTTOM));
      cx.fillStyle = gradient;
      cx.fill(new Path2D(l.areaPath));
    }
    // Line.
    if (l.linePath && l.points.length > 1) {
      cx.strokeStyle = state.color;
      cx.lineWidth = SPARKLINE_LINE_WIDTH;
      cx.lineCap = "round";
      cx.lineJoin = "round";
      cx.stroke(new Path2D(l.linePath));
    }
    // End dot (hidden while a point is active).
    if (l.endDot && active === null) {
      const last = l.points[l.points.length - 1]!;
      cx.beginPath();
      cx.arc(last.x, last.y, SPARKLINE_DOT_RADIUS, 0, Math.PI * 2);
      cx.fillStyle = state.color;
      cx.fill();
      cx.strokeStyle = state.palette.surface;
      cx.lineWidth = SPARKLINE_DOT_STROKE;
      cx.lineCap = "butt";
      cx.stroke();
    }
  }

  // Active overlays: crosshair and marker.
  if (active !== null) {
    const pt = l.points[active]!;
    cx.beginPath();
    cx.moveTo(pt.x, SPARKLINE_CROSSHAIR_INSET);
    cx.lineTo(pt.x, l.height - SPARKLINE_CROSSHAIR_INSET);
    cx.strokeStyle = state.palette.crosshair;
    cx.lineWidth = 1;
    cx.setLineDash([2, 2]);
    cx.stroke();
    cx.setLineDash([]);
    if (l.variant !== "bars") {
      cx.beginPath();
      cx.arc(pt.x, pt.y, SPARKLINE_ACTIVE_DOT_RADIUS, 0, Math.PI * 2);
      cx.fillStyle = state.palette.surface;
      cx.fill();
      cx.strokeStyle = state.color;
      cx.lineWidth = SPARKLINE_ACTIVE_DOT_STROKE;
      cx.lineCap = "butt";
      cx.stroke();
    }
  }

  cx.restore();
}

/** Reactive options for `sparklineLook`. */
export interface SparklineLookOptions {
  data?: Live<ReadonlyArray<number>>;
  labels?: Live<ReadonlyArray<string> | undefined>;
  width?: Live<number | undefined>;
  height?: Live<number | undefined>;
  colorVar?: Live<string | undefined>;
  variant?: Live<ToneSparklineVariant | undefined>;
  showEndDot?: Live<boolean | undefined>;
  interactive?: Live<boolean | undefined>;
  responsive?: Live<boolean | undefined>;
  /** Measured host width from `onLayout` (null until measured). */
  measuredWidth?: Live<number | null>;
  valueFormatter?: Live<((value: number) => string) | undefined>;
  referenceValue?: Live<number | undefined>;
  ariaLabel?: Live<string | undefined>;
  hoverIdx?: Live<number | null>;
  style?: Live<ViewStyle | undefined>;
}

/**
 * Sparkline look: reactive option getters for the layout, active entry,
 * readout, tooltip placement and all styles (root, canvas, interactive hit
 * layer, focus ring, tooltip parts, live region).
 */
export function sparklineLook(options: SparklineLookOptions = {}) {
  const axis = useLookAxis();

  const data = (): ReadonlyArray<number> => read(options.data, []);
  const labels = (): ReadonlyArray<string> | undefined => read(options.labels);
  const widthProp = (): number => resolveSparklineWidth(read(options.width));
  const height = (): number => resolveSparklineHeight(read(options.height));
  const variant = (): ToneSparklineVariant => resolveSparklineVariant(read(options.variant));
  const showEndDot = (): boolean => read(options.showEndDot, true) !== false;
  const interactive = (): boolean => !!read(options.interactive);
  const responsive = (): boolean => !!read(options.responsive);
  const measuredWidth = (): number | null => {
    const m = read(options.measuredWidth, null);
    return typeof m === "number" && Number.isFinite(m) && m > 0 ? m : null;
  };
  const drawnWidth = (): number =>
    resolveSparklineDrawnWidth(widthProp(), measuredWidth(), responsive());
  const color = (): string => resolveChartColor(0, read(options.colorVar) ?? SPARKLINE_DEFAULT_COLOR_VAR);
  const valueFormatter = (): ((value: number) => string) =>
    read(options.valueFormatter) ?? defaultChartValueFormatter;
  const valueText = (value: number): string => valueFormatter()(value);

  const layout = (): SparklineLayout =>
    computeSparklineLayout({
      data: data(),
      labels: labels(),
      width: drawnWidth(),
      height: height(),
      variant: variant(),
      showEndDot: showEndDot(),
      interactive: interactive(),
      referenceValue: read(options.referenceValue),
    });
  const isEmpty = (): boolean => layout().count === 0;
  const count = (): number => layout().count;

  const activeIdx = (): number | null => {
    if (!interactive()) return null;
    const h = read(options.hoverIdx, null);
    if (h === null || !Number.isInteger(h) || h < 0 || h >= count()) return null;
    return h;
  };
  const activeEntry = (): SparklineEntry | undefined => {
    const idx = activeIdx();
    return idx === null ? undefined : layout().entries[idx];
  };
  const readout = (): string => buildSparklineReadout(activeEntry(), valueFormatter());

  const ariaLabel = (): string => read(options.ariaLabel, "Trend sparkline");

  const radii = () => axis.metrics().radii;
  const textSm = () => axis.metrics().text.sm ?? 13;
  const weights = () => axis.metrics().weights;
  const tipLineHeight = () => Math.round(textSm() * 1.25);
  const tipHeight = () => tipLineHeight() + SPARKLINE_TIP_PAD_Y * 2;

  const tooltipMetrics = (): { left: number; top: number; width: number } => {
    const l = layout();
    const idx = activeIdx();
    const entry = idx === null ? undefined : l.entries[idx];
    const pt = idx === null ? undefined : l.points[idx];
    if (!entry || !pt) return { left: 0, top: 0, width: 0 };
    const tipW = estimateSparklineTipWidth(entry.label, valueText(entry.value));
    return {
      left: sparklineTooltipLeft(pt.x, l.width, tipW),
      top: sparklineTooltipTop(l.height, tipHeight()),
      width: Math.min(l.width, tipW),
    };
  };

  return {
    axis,
    data,
    labels,
    width: widthProp,
    height,
    variant,
    showEndDot,
    interactive,
    responsive,
    drawnWidth,
    color,
    layout,
    isEmpty,
    count,
    activeIdx,
    activeEntry,
    readout,
    ariaLabel,
    valueText,
    tipHeight,
    tooltipMetrics,
    palette: sparklinePalette,

    draw: (cx: CanvasRenderingContext2D | any, canvasWidth: number, canvasHeight: number): void => {
      const l = layout();
      if (l.count === 0 || !(canvasWidth > 0) || !(canvasHeight > 0)) return;
      cx.save();
      if (canvasWidth !== l.width || canvasHeight !== l.height) {
        cx.scale(canvasWidth / l.width, canvasHeight / l.height);
      }
      drawSparkline(cx, {
        layout: l,
        color: color(),
        activeIdx: activeIdx(),
        palette: sparklinePalette(),
      });
      cx.restore();
    },

    rootStyle: (): ViewStyle => ({
      position: "relative",
      width: responsive() ? "100%" : drawnWidth(),
      height: height(),
      flexDirection: "row",
      alignItems: "center",
      flexShrink: responsive() ? 1 : 0,
      maxWidth: "100%",
      ...(read(options.style) ?? {}),
    }),
    canvasStyle: (): ViewStyle => ({
      position: "absolute",
      left: 0,
      top: 0,
      width: "100%",
      height: "100%",
      pointerEvents: "none",
    }),
    hitStyle: (): ViewStyle => ({
      position: "absolute",
      left: 0,
      top: 0,
      width: "100%",
      height: "100%",
      pointerEvents: interactive() ? "auto" : "none",
      cursor: interactive() ? "crosshair" : "default",
      borderRadius: radii().sm,
      userSelect: "none",
    }),
    focusVisibleStyle: (): ViewStyle => ({
      boxShadow: focusRing(),
      borderRadius: radii().sm,
    }),
    liveStyle: (): ViewStyle => ({
      position: "absolute",
      left: 0,
      top: 0,
      width: 1,
      height: 1,
      overflow: "hidden",
    }),
    liveTextStyle: (): TextStyle => ({ numberOfLines: 1 }),
    tooltipStyle: (metrics: { left: number; top: number; width: number }): ViewStyle => ({
      ...glassSurfaceLook("floating"),
      position: "absolute",
      left: metrics.left,
      top: metrics.top,
      maxWidth: metrics.width,
      zIndex: 20,
      overflow: "hidden",
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: SPARKLINE_TIP_PAD_X,
      paddingVertical: SPARKLINE_TIP_PAD_Y,
      borderWidth: 1,
      borderColor: toneColor("tone-border"),
      borderRadius: radii().sm,
      pointerEvents: "none",
    }),
    tooltipLabelStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: weights().regular ?? 400,
      lineHeight: tipLineHeight(),
      color: toneColor("tone-ink-muted"),
      marginRight: 4,
      numberOfLines: 1,
      flexShrink: 0,
    }),
    tooltipValueStyle: (): TextStyle => ({
      fontSize: textSm(),
      fontWeight: weights().semibold ?? 600,
      lineHeight: tipLineHeight(),
      color: toneColor("tone-ink"),
      fontVariant: ["tabular-nums"],
      numberOfLines: 1,
      flexShrink: 0,
    }),
  };
}
