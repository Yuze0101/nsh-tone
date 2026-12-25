/**
 * Status-view illustrations: Tone's architectural 96×64 line drawings
 * (`ToneEmptyIllustration`) drawn on NSH `Canvas` with the theme's tokens.
 *
 * Each variant is a small composition of rounded rects, circles, lines and
 * SVG paths in the StatusView's 96×64 viewBox; colours are read from theme
 * tokens at draw time so light/dark and theme switches redraw automatically.
 */
import { Path2D, type CanvasRenderingContext2D } from "nsh";
import { toneColor } from "../theme";

export type StatusIllustrationVariant =
  | "empty"
  | "not-found"
  | "forbidden"
  | "error"
  | "offline"
  | "rate-limited";

export const STATUS_ILLUSTRATION_WIDTH = 96;
export const STATUS_ILLUSTRATION_HEIGHT = 64;

interface StrokeOpts {
  fill?: string;
  stroke?: string;
  lineWidth?: number;
  dash?: number[];
  cap?: "butt" | "round" | "square";
  join?: "miter" | "round" | "bevel";
}

function applyStroke(cx: CanvasRenderingContext2D, opts: StrokeOpts): void {
  if (opts.fill) {
    cx.fillStyle = opts.fill;
    cx.fill();
  }
  if (opts.stroke) {
    cx.strokeStyle = opts.stroke;
    cx.lineWidth = opts.lineWidth ?? 1;
    cx.lineCap = opts.cap ?? "butt";
    cx.lineJoin = opts.join ?? "miter";
    cx.setLineDash(opts.dash ?? []);
    cx.stroke();
    cx.setLineDash([]);
  }
}

function roundRect(
  cx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  opts: StrokeOpts
): void {
  cx.beginPath();
  cx.roundRect(x, y, w, h, r);
  applyStroke(cx, opts);
}

function circle(
  cx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  opts: StrokeOpts
): void {
  cx.beginPath();
  cx.arc(x, y, r, 0, Math.PI * 2);
  applyStroke(cx, opts);
}

function line(
  cx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  stroke: string,
  lineWidth = 1,
  dash?: number[],
  cap: "butt" | "round" = "butt"
): void {
  cx.beginPath();
  cx.moveTo(x1, y1);
  cx.lineTo(x2, y2);
  applyStroke(cx, { stroke, lineWidth, dash, cap });
}

function path(cx: CanvasRenderingContext2D, d: string, opts: StrokeOpts): void {
  const p = new Path2D(d);
  if (opts.fill) {
    cx.fillStyle = opts.fill;
    cx.fill(p);
  }
  if (opts.stroke) {
    cx.strokeStyle = opts.stroke;
    cx.lineWidth = opts.lineWidth ?? 1;
    cx.lineCap = opts.cap ?? "butt";
    cx.lineJoin = opts.join ?? "miter";
    cx.setLineDash(opts.dash ?? []);
    cx.stroke(p);
    cx.setLineDash([]);
  }
}

const DASH = [3, 3];

/** Draws one illustration in the 96×64 coordinate space of its viewBox. */
export function drawStatusIllustration(
  cx: CanvasRenderingContext2D,
  variant: StatusIllustrationVariant
): void {
  const ink = toneColor("tone-ink");
  const muted = toneColor("tone-ink-muted");
  const surface = toneColor("tone-bg-surface");
  const mutedBg = toneColor("tone-bg-muted");
  const border = toneColor("tone-border");
  const strong = toneColor("tone-border-strong");
  const subtle = toneColor("tone-border-subtle");
  const accent = toneColor("tone-accent");
  const accentSoft = toneColor("tone-accent-soft");
  const warning = toneColor("tone-warning");
  const warningSoft = toneColor("tone-warning-soft");
  const danger = toneColor("tone-danger");
  const dangerSoft = toneColor("tone-danger-soft");

  if (variant === "rate-limited") {
    roundRect(cx, 18, 10, 60, 44, 10, { fill: mutedBg, stroke: border, dash: DASH });
    circle(cx, 48, 32, 15.5, { fill: surface, stroke: strong, lineWidth: 1.5 });
    path(cx, "M48 16.5A15.5 15.5 0 0 1 63.5 32", { stroke: warning, lineWidth: 2, cap: "round" });
    line(cx, 48, 32, 48, 23.5, ink, 1.6, undefined, "round");
    line(cx, 48, 32, 54.5, 35.5, muted, 1.5, undefined, "round");
    circle(cx, 48, 32, 2, { fill: ink });
    circle(cx, 67.5, 18.5, 3.5, { fill: warningSoft, stroke: warning, lineWidth: 1.2 });
    return;
  }

  if (variant === "offline") {
    roundRect(cx, 18, 10, 60, 44, 10, { fill: mutedBg, stroke: border, dash: DASH });
    path(cx, "M32 30.5a22 22 0 0 1 32 0", { stroke: strong, lineWidth: 1.5, cap: "round" });
    path(cx, "M37.5 36.2a14.5 14.5 0 0 1 21 0", { stroke: muted, lineWidth: 1.5, cap: "round" });
    path(cx, "M43 41.5a7.5 7.5 0 0 1 10 0", { stroke: ink, lineWidth: 1.5, cap: "round" });
    circle(cx, 48, 46, 2, { fill: ink });
    line(cx, 33, 47, 63, 17, mutedBg, 4.2, undefined, "round");
    line(cx, 33, 47, 63, 17, warning, 1.6, undefined, "round");
    circle(cx, 67, 20, 3.5, { fill: warningSoft, stroke: warning, lineWidth: 1.2 });
    return;
  }

  if (variant === "forbidden") {
    roundRect(cx, 16, 11, 64, 42, 9, { fill: surface, stroke: strong });
    line(cx, 24, 20, 40, 20, strong, 1.5, undefined, "round");
    line(cx, 24, 26, 34, 26, border, 1.5, undefined, "round");
    circle(cx, 69, 20, 4.5, { fill: dangerSoft, stroke: danger, lineWidth: 1.2 });
    line(cx, 66.8, 20, 71.2, 20, danger, 1.4, undefined, "round");
    path(cx, "M43 32v-3.5a5 5 0 0 1 10 0V32", { stroke: ink, lineWidth: 1.5, cap: "round" });
    roundRect(cx, 38.5, 32, 19, 14, 4, { fill: mutedBg, stroke: ink, lineWidth: 1.5 });
    circle(cx, 48, 38.5, 1.6, { fill: ink });
    line(cx, 48, 40.1, 48, 42.2, ink, 1.4, undefined, "round");
    return;
  }

  if (variant === "not-found") {
    roundRect(cx, 16, 15, 38, 36, 7, { fill: mutedBg, stroke: border, dash: DASH });
    roundRect(cx, 34, 10, 44, 44, 8, { fill: surface, stroke: strong });
    line(cx, 42, 19, 58, 19, strong, 1.5, undefined, "round");
    line(cx, 42, 24.5, 52, 24.5, border, 1.5, undefined, "round");
    circle(cx, 70, 19, 2, { fill: strong });
    circle(cx, 56, 38, 9.5, { fill: accentSoft, stroke: ink, lineWidth: 1.4 });
    path(cx, "M53.6 35.6a2.5 2.5 0 0 1 4.7 1.1c0 1.5-2.3 1.8-2.3 3.2", {
      stroke: accent,
      lineWidth: 1.5,
      cap: "round",
    });
    circle(cx, 56, 42.4, 1, { fill: accent });
    return;
  }

  if (variant === "error") {
    line(cx, 12, 32, 84, 32, border, 1, DASH);
    roundRect(cx, 14, 21, 26, 22, 6, { fill: surface, stroke: strong });
    roundRect(cx, 56, 21, 26, 22, 6, { fill: surface, stroke: strong });
    line(cx, 21, 29, 33, 29, strong, 1.5, undefined, "round");
    line(cx, 21, 35, 29, 35, border, 1.5, undefined, "round");
    line(cx, 63, 29, 75, 29, strong, 1.5, undefined, "round");
    circle(cx, 72, 36, 2.2, { fill: danger });
    circle(cx, 48, 32, 7.5, { fill: surface, stroke: danger, lineWidth: 1.4 });
    line(cx, 50.5, 29.5, 45.5, 34.5, danger, 1.5, undefined, "round");
    line(cx, 45.5, 29.5, 50.5, 34.5, danger, 1.5, undefined, "round");
    return;
  }

  // empty
  roundRect(cx, 22, 9, 52, 34, 8, { fill: mutedBg, stroke: border, dash: DASH });
  roundRect(cx, 15, 18, 66, 36, 9, { fill: surface, stroke: strong });
  roundRect(cx, 24, 28, 22, 4, 2, { fill: strong });
  roundRect(cx, 24, 37, 38, 3.5, 1.75, { fill: border });
  roundRect(cx, 24, 44, 24, 3, 1.5, { fill: subtle });
  circle(cx, 69, 30, 3.5, { fill: accentSoft, stroke: accent, lineWidth: 1.2 });
}
