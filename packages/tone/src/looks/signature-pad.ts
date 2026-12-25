/**
 * Signature pad look and pure helpers for `ToneSignaturePad`.
 *
 * Tone's signature pad is a recessed `.tone-field-surface` card: a canvas
 * stage (`height` points, default 176) with an optional dashed baseline
 * inset 20pt from both sides (32pt from the bottom, 16pt when `height < 110`),
 * a centered caption guide (`Sign here` / `在此手写签名`) shown before the
 * first stroke, and a 40pt footer bar (`surface-subtle`, hairline top edge,
 * 12/6pt padding) with a status slot (check glyph + `Signed · N strokes` /
 * `已签名 · N 笔`, or the `Mouse, touch & stylus` / `支持鼠标、触控与压感笔`
 * hint) and two compact ghost action buttons (28pt high with a pointer, 40pt
 * on touch; 8pt horizontal padding, `sm` 6pt corners, 12pt medium labels,
 * 13pt glyphs, hover `hover` fill + ink label, active `active` fill + 0.97
 * press scale, 110ms color transition, double-ring focus halo, 0.45 dim when
 * disabled). The stage canvas draws pressure-modulated quadratic strokes
 * (round caps and joins, pressure weight `0.75 + pressure × 0.65` clamped
 * 0.65..1.45, single points as `0.55 × strokeWidth` dots) in `tone-ink`;
 * `showBaseline` toggles the dashed guide. Invalid pads take a danger edge;
 * disabled pads dim to 0.45 and refuse drawing.
 *
 * Pure helpers mirror Tone's pointer sampling (1.2pt minimum spacing,
 * pressure fallback 0.5), stroke geometry, locale copy and PNG export
 * dimensions. The PNG/rasteriser/encoder helpers live in
 * `signature-pad-image.ts`.
 */
import type { CanvasRenderingContext2D, TextStyle, ViewStyle } from "nsh";
import { focusRing, pressTransition, read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";
import { TONE_DURATIONS } from "../motion";
import { isChineseLocale } from "./mobile-search-bar";

export interface SignaturePadPoint {
  x: number;
  y: number;
  pressure: number;
}

export type SignaturePadStroke = SignaturePadPoint[];

/** One drawing primitive of a smoothed stroke (dot or midpoint quadratic curve). */
export type SignaturePadStrokeOp =
  | { kind: "dot"; x: number; y: number; radius: number }
  | {
      kind: "curve";
      fromX: number;
      fromY: number;
      controlX: number;
      controlY: number;
      toX: number;
      toY: number;
      lineWidth: number;
    };

export interface SignaturePadLookOptions {
  height?: Live<number | undefined>;
  strokeWidth?: Live<number | undefined>;
  showBaseline?: Live<boolean | undefined>;
  invalid?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  readOnly?: Live<boolean | undefined>;
  /** Extra style merged over the card. */
  style?: Live<ViewStyle | undefined>;
  /** Extra style merged over the outer wrapper. */
  wrapperStyle?: Live<ViewStyle | undefined>;
}

export const SIGNATURE_PAD_DEFAULT_HEIGHT = 176;
export const SIGNATURE_PAD_DEFAULT_STROKE_WIDTH = 2.2;
export const SIGNATURE_PAD_COMPACT_HEIGHT = 110;
export const SIGNATURE_PAD_MIN_POINT_DISTANCE = 1.2;
export const SIGNATURE_PAD_DEFAULT_PRESSURE = 0.5;
export const SIGNATURE_PAD_PRESSURE_BASE = 0.75;
export const SIGNATURE_PAD_PRESSURE_SCALE = 0.65;
export const SIGNATURE_PAD_MIN_WEIGHT = 0.65;
export const SIGNATURE_PAD_MAX_WEIGHT = 1.45;
export const SIGNATURE_PAD_DOT_RADIUS_RATIO = 0.55;
export const SIGNATURE_PAD_MAX_PIXEL_RATIO = 3;
export const SIGNATURE_PAD_BASELINE_INSET = 20;
export const SIGNATURE_PAD_BASELINE_BOTTOM = 32;
export const SIGNATURE_PAD_BASELINE_BOTTOM_COMPACT = 16;
export const SIGNATURE_PAD_GUIDE_BOTTOM = 16;
export const SIGNATURE_PAD_GUIDE_BOTTOM_COMPACT = 8;
export const SIGNATURE_PAD_FOOTER_PAD_X = 12;
export const SIGNATURE_PAD_FOOTER_PAD_Y = 6;
export const SIGNATURE_PAD_ACTION_HEIGHT = 28;
export const SIGNATURE_PAD_ACTION_HEIGHT_TOUCH = 40;
export const SIGNATURE_PAD_ACTION_PAD_X = 8;
export const SIGNATURE_PAD_ACTION_GAP = 4;
export const SIGNATURE_PAD_ACTION_ICON_SIZE = 13;
export const SIGNATURE_PAD_STATUS_ICON_SIZE = 13;
export const SIGNATURE_PAD_DISABLED_OPACITY = 0.45;
export const SIGNATURE_PAD_HINT_MIN_WIDTH = 320;

/** Resolves the stage height: finite positive number, else Tone's 176pt default. */
export function resolveSignaturePadHeight(height?: number): number {
  return typeof height === "number" && Number.isFinite(height) && height > 0
    ? height
    : SIGNATURE_PAD_DEFAULT_HEIGHT;
}

/** Resolves the base stroke width: finite positive number, else Tone's 2.2pt default. */
export function resolveSignaturePadStrokeWidth(strokeWidth?: number): number {
  return typeof strokeWidth === "number" && Number.isFinite(strokeWidth) && strokeWidth > 0
    ? strokeWidth
    : SIGNATURE_PAD_DEFAULT_STROKE_WIDTH;
}

/** Whether a stage is below Tone's 110pt compact threshold (baseline/guide sit closer to the edge). */
export function isSignaturePadCompact(height?: number): boolean {
  return resolveSignaturePadHeight(height) < SIGNATURE_PAD_COMPACT_HEIGHT;
}

/** Pointer pressure fallback: positive finite pressure, else 0.5 (Tone's `getCanvasPointerPoint`). */
export function normalizeSignaturePadPressure(pressure?: number): number {
  return typeof pressure === "number" && Number.isFinite(pressure) && pressure > 0
    ? pressure
    : SIGNATURE_PAD_DEFAULT_PRESSURE;
}

/** Pressure-modulated stroke width multiplier: `0.75 + pressure × 0.65` clamped 0.65..1.45. */
export function signaturePadPressureWeight(pressure: number): number {
  return Math.max(
    SIGNATURE_PAD_MIN_WEIGHT,
    Math.min(SIGNATURE_PAD_MAX_WEIGHT, SIGNATURE_PAD_PRESSURE_BASE + pressure * SIGNATURE_PAD_PRESSURE_SCALE)
  );
}

/** Whether a new pointer sample is far enough from the previous one (Tone skips moves under 1.2pt). */
export function shouldAppendSignaturePadPoint(
  prev: Pick<SignaturePadPoint, "x" | "y"> | undefined,
  next: Pick<SignaturePadPoint, "x" | "y">
): boolean {
  if (!prev) return true;
  return Math.hypot(next.x - prev.x, next.y - prev.y) >= SIGNATURE_PAD_MIN_POINT_DISTANCE;
}

/**
 * Converts one stroke into Tone's smoothed drawing primitives: a single point
 * is a filled dot of `strokeWidth × 0.55` radius; longer strokes are
 * quadratic curves between successive midpoints (the ends meet the first and
 * last points), each weighted by the current point's pressure.
 */
export function signaturePadStrokeOps(
  stroke: ReadonlyArray<SignaturePadPoint>,
  strokeWidth: number = SIGNATURE_PAD_DEFAULT_STROKE_WIDTH
): SignaturePadStrokeOp[] {
  const w = resolveSignaturePadStrokeWidth(strokeWidth);
  if (stroke.length === 0) return [];
  if (stroke.length === 1) {
    const p = stroke[0]!;
    return [{ kind: "dot", x: p.x, y: p.y, radius: w * SIGNATURE_PAD_DOT_RADIUS_RATIO }];
  }
  const ops: SignaturePadStrokeOp[] = [];
  for (let i = 1; i < stroke.length; i += 1) {
    const prev = stroke[i - 1]!;
    const curr = stroke[i]!;
    const before = i >= 2 ? stroke[i - 2]! : undefined;
    const prevMidX = before ? (before.x + prev.x) / 2 : prev.x;
    const prevMidY = before ? (before.y + prev.y) / 2 : prev.y;
    const isLast = i === stroke.length - 1;
    const midX = isLast ? curr.x : (prev.x + curr.x) / 2;
    const midY = isLast ? curr.y : (prev.y + curr.y) / 2;
    const weight = signaturePadPressureWeight(curr.pressure);
    ops.push({
      kind: "curve",
      fromX: prevMidX,
      fromY: prevMidY,
      controlX: prev.x,
      controlY: prev.y,
      toX: midX,
      toY: midY,
      lineWidth: w * weight,
    });
  }
  return ops;
}

/** Draws all strokes with Tone's round-capped, pressure-weighted quadratic curves. */
export function drawSignaturePadStrokes(
  cx: CanvasRenderingContext2D,
  strokes: ReadonlyArray<ReadonlyArray<SignaturePadPoint>>,
  width: number,
  height: number,
  strokeWidth: number,
  color: string
): void {
  cx.clearRect(0, 0, width, height);
  cx.lineCap = "round";
  cx.lineJoin = "round";
  cx.strokeStyle = color;
  cx.fillStyle = color;
  for (const stroke of strokes) {
    for (const op of signaturePadStrokeOps(stroke, strokeWidth)) {
      if (op.kind === "dot") {
        cx.beginPath();
        cx.arc(op.x, op.y, op.radius, 0, Math.PI * 2);
        cx.fill();
        continue;
      }
      cx.lineWidth = op.lineWidth;
      cx.beginPath();
      cx.moveTo(op.fromX, op.fromY);
      cx.quadraticCurveTo(op.controlX, op.controlY, op.toX, op.toY);
      cx.stroke();
    }
  }
}

/** Export scale: pixel ratio clamped to [1, 3] (Tone clamps `devicePixelRatio` to 3). */
export function resolveSignaturePadExportScale(scale?: number): number {
  if (typeof scale !== "number" || !Number.isFinite(scale) || scale <= 0) return 1;
  return Math.max(1, Math.min(SIGNATURE_PAD_MAX_PIXEL_RATIO, scale));
}

/** PNG pixel size for an export at `scale` (`max(1, round(size × scale))`, as in Tone). */
export function resolveSignaturePadExportSize(
  width: number,
  height: number,
  scale?: number
): { width: number; height: number; scale: number } {
  const s = resolveSignaturePadExportScale(scale);
  return {
    width: Math.max(1, Math.round(width * s)),
    height: Math.max(1, Math.round(height * s)),
    scale: s,
  };
}

/** Guide text before the first stroke: custom placeholder or localized `Sign here` / `在此手写签名`. */
export function resolveSignaturePadPlaceholder(locale?: string, placeholder?: string): string {
  if (placeholder !== undefined) return placeholder;
  return isChineseLocale(locale) ? "在此手写签名" : "Sign here";
}

/** Accessible canvas name: localized `Handwritten signature canvas` / `手写签名画布`. */
export function resolveSignaturePadCanvasLabel(locale?: string): string {
  return isChineseLocale(locale) ? "手写签名画布" : "Handwritten signature canvas";
}

/** Empty-footer hint: `Mouse, touch & stylus` / `支持鼠标、触控与压感笔`. */
export function resolveSignaturePadHint(locale?: string): string {
  return isChineseLocale(locale) ? "支持鼠标、触控与压感笔" : "Mouse, touch & stylus";
}

/** Signed-footer status: `Signed · N strokes` / `已签名 · N 笔` (Tone's exact pluralization). */
export function resolveSignaturePadStatus(locale?: string, strokeCount: number = 0): string {
  const n = Math.max(0, Math.floor(Number.isFinite(strokeCount) ? strokeCount : 0));
  return isChineseLocale(locale) ? `已签名 · ${n} 笔` : `Signed · ${n} strokes`;
}

/** Undo button accessible name: `Undo last stroke` / `撤销上一笔`. */
export function resolveSignaturePadUndoLabel(locale?: string): string {
  return isChineseLocale(locale) ? "撤销上一笔" : "Undo last stroke";
}

/** Clear button accessible name: `Clear signature` / `清空签名`. */
export function resolveSignaturePadClearLabel(locale?: string): string {
  return isChineseLocale(locale) ? "清空签名" : "Clear signature";
}

/** Undo button visible label: `Undo` / `撤销`. */
export function resolveSignaturePadUndoText(locale?: string): string {
  return isChineseLocale(locale) ? "撤销" : "Undo";
}

/** Clear button visible label: `Clear` / `清空`. */
export function resolveSignaturePadClearText(locale?: string): string {
  return isChineseLocale(locale) ? "清空" : "Clear";
}

/** Inline error text look: 13pt medium danger-ink. */
export function signaturePadErrorTextStyle(): TextStyle {
  const axis = useLookAxis();
  const sm = axis.metrics().text.sm;
  return {
    fontSize: sm,
    fontWeight: 500,
    color: toneColor("tone-danger-ink"),
    lineHeight: sm * 1.4,
  };
}

/** Signature pad look: recessed card, stage, guide/baseline, footer status and action buttons. */
export function signaturePadLook(options: SignaturePadLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const height = () => resolveSignaturePadHeight(read(options.height));
  const strokeWidth = () => resolveSignaturePadStrokeWidth(read(options.strokeWidth));
  const showBaseline = () => !!read(options.showBaseline, true);
  const invalid = () => !!read(options.invalid);
  const disabled = () => !!read(options.disabled);
  const readOnly = () => !!read(options.readOnly);
  const locked = () => disabled() || readOnly();
  const compact = () => isSignaturePadCompact(height());
  const actionHeight = () => (axis.pointer ? SIGNATURE_PAD_ACTION_HEIGHT : SIGNATURE_PAD_ACTION_HEIGHT_TOUCH);

  return {
    axis,
    height,
    strokeWidth,
    showBaseline,
    compact,
    /** Outer wrapper: full width, shrinkable (Tone `w-full min-w-0`). */
    outerStyle: (): ViewStyle => ({
      width: "100%",
      minWidth: 0,
      ...(read(options.wrapperStyle) ?? {}),
    }),
    /** Recessed field surface: input well, 1pt edge (danger when invalid), lg corners, clipped. */
    rootStyle: (): ViewStyle => ({
      width: "100%",
      minWidth: 0,
      flexDirection: "column",
      borderRadius: m().radii.lg,
      borderWidth: 1,
      borderCurve: "continuous",
      borderColor: toneColor(invalid() ? "tone-danger" : "tone-border-control"),
      backgroundColor: toneColor("tone-bg-input"),
      boxShadow: toneFinishes().elevation.inputTrough,
      overflow: "hidden",
      opacity: disabled() ? SIGNATURE_PAD_DISABLED_OPACITY : 1,
      cursor: disabled() ? "not-allowed" : undefined,
      ...transitionStyle(axis, "border-color, opacity, box-shadow"),
      ...(read(options.style) ?? {}),
    }),
    hoverStyle: (): ViewStyle | undefined => {
      if (disabled() || readOnly() || invalid()) return undefined;
      return { borderColor: toneColor("tone-border-hover") };
    },
    /** Canvas stage: fixed height, baseline/guide/canvas stacked absolutely or filling. */
    stageStyle: (): ViewStyle => ({
      position: "relative",
      width: "100%",
      height: height(),
    }),
    baselineStyle: (): ViewStyle => ({
      position: "absolute",
      left: SIGNATURE_PAD_BASELINE_INSET,
      right: SIGNATURE_PAD_BASELINE_INSET,
      bottom: compact() ? SIGNATURE_PAD_BASELINE_BOTTOM_COMPACT : SIGNATURE_PAD_BASELINE_BOTTOM,
      borderBottomWidth: 1,
      borderStyle: "dashed",
      borderColor: toneColor("tone-border"),
      pointerEvents: "none",
    }),
    guideWrapStyle: (): ViewStyle => ({
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      alignItems: "center",
      justifyContent: "center",
      paddingBottom: compact() ? SIGNATURE_PAD_GUIDE_BOTTOM_COMPACT : SIGNATURE_PAD_GUIDE_BOTTOM,
      pointerEvents: "none",
      userSelect: "none",
    }),
    guideStyle: (): TextStyle => ({
      fontSize: m().text.caption,
      color: toneColor("tone-ink-faint"),
      lineHeight: m().text.caption * 1.35,
    }),
    canvasStyle: (): ViewStyle => ({
      width: "100%",
      height: "100%",
      cursor: disabled() ? "not-allowed" : readOnly() ? "default" : "crosshair",
      userSelect: "none",
    }),
    /** Footer bar: hairline top edge on subtle fill, 12/6pt padding, status left + actions right. */
    footerStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
      borderTopWidth: 1,
      borderTopColor: toneColor("tone-border-subtle"),
      backgroundColor: toneColor("tone-bg-subtle"),
      paddingHorizontal: SIGNATURE_PAD_FOOTER_PAD_X,
      paddingVertical: SIGNATURE_PAD_FOOTER_PAD_Y,
    }),
    statusWrapStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
    }),
    statusIconStyle: (): ViewStyle => ({
      width: SIGNATURE_PAD_STATUS_ICON_SIZE,
      height: SIGNATURE_PAD_STATUS_ICON_SIZE,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }),
    statusTextStyle: (): TextStyle => ({
      fontSize: m().text.xs,
      color: toneColor("tone-ink-muted"),
      lineHeight: m().text.xs * 1.35,
      flexShrink: 1,
      numberOfLines: 1,
    }),
    hintStyle: (): TextStyle => ({
      fontSize: m().text.xs,
      color: toneColor("tone-ink-muted"),
      lineHeight: m().text.xs * 1.35,
      flexShrink: 1,
      numberOfLines: 1,
    }),
    statusIconTint: (): string => toneColor("tone-ink-secondary"),
    actionsStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: SIGNATURE_PAD_ACTION_GAP,
      flexShrink: 0,
    }),
    actionStyle: (isDisabled: boolean): ViewStyle => ({
      height: actionHeight(),
      flexShrink: 0,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SIGNATURE_PAD_ACTION_GAP,
      paddingHorizontal: SIGNATURE_PAD_ACTION_PAD_X,
      borderRadius: m().radii.sm,
      borderWidth: 0,
      backgroundColor: "transparent",
      opacity: isDisabled ? SIGNATURE_PAD_DISABLED_OPACITY : 1,
      cursor: isDisabled ? "not-allowed" : "pointer",
      userSelect: "none",
      ...pressTransition(axis),
    }),
    actionHoverStyle: (isDisabled: boolean): ViewStyle | undefined =>
      isDisabled ? undefined : { backgroundColor: toneColor("tone-bg-hover") },
    actionActiveStyle: (isDisabled: boolean): ViewStyle | undefined =>
      isDisabled
        ? undefined
        : {
            backgroundColor: toneColor("tone-bg-active"),
            scale: 0.97,
          },
    actionFocusVisibleStyle: (): ViewStyle => ({ boxShadow: focusRing() }),
    actionDisabledStyle: (): ViewStyle => ({ opacity: SIGNATURE_PAD_DISABLED_OPACITY }),
    actionContentStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: SIGNATURE_PAD_ACTION_GAP,
    }),
    actionHitSlop: (): number | undefined => {
      if (axis.pointer) return undefined;
      const slop = Math.max(0, (44 - actionHeight()) / 2);
      return slop > 0 ? slop : undefined;
    },
    actionGlyphSize: (): number => SIGNATURE_PAD_ACTION_ICON_SIZE,
    actionGlyphTint: (hovered: boolean): string =>
      toneColor(hovered ? "tone-ink" : "tone-ink-secondary"),
    actionLabelStyle: (hovered: boolean, isDisabled: boolean): TextStyle => ({
      fontSize: m().text.xs,
      fontWeight: 500,
      color: toneColor(hovered && !isDisabled ? "tone-ink" : "tone-ink-secondary"),
      lineHeight: m().text.xs * 1.35,
      numberOfLines: 1,
    }),
    /** Ink used for the on-screen canvas: `tone-ink` (follows light/dark polarity). */
    inkColor: (): string => toneColor("tone-ink"),
    /** Ink used for exported PNGs: neutral-950 for print/PDF visibility in any theme. */
    exportInkColor: (): string => toneColor("tone-neutral-950"),
    errorRowStyle: (): ViewStyle => ({
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingTop: 4,
    }),
    errorTextStyle: (): TextStyle => signaturePadErrorTextStyle(),
    errorIconTint: (): string => toneColor("tone-danger-ink"),
    /** Transition duration used for footer action colours. */
    transitionMs: TONE_DURATIONS.micro ?? 110,
  };
}
