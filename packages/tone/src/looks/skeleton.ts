/**
 * Skeleton look: pulsing placeholder blocks on the muted surface with a
 * shimmer sheen overlay (`tone-skeleton-shimmer`), in four shapes (text,
 * rect, rounded, circle), single or multi-line text, custom sizes/radii and
 * an optional pulse animation (dropped by reduced motion).
 */
import type { ViewStyle } from "nsh";
import { read, toneColor, useLookAxis, type Live } from "./common";

export type ToneSkeletonVariant = "text" | "rect" | "rounded" | "circle";
export type ToneSkeletonAnimation = "pulse" | "none";
export type ToneSkeletonWidth = number | `${number}%` | "auto";
export type ToneSkeletonRadius = number | "sm" | "md" | "lg" | "pill";

export interface SkeletonLookOptions {
  variant?: Live<ToneSkeletonVariant | undefined>;
  lines?: Live<number | undefined>;
  size?: Live<number | undefined>;
  width?: Live<ToneSkeletonWidth | undefined>;
  height?: Live<number | undefined>;
  lineHeight?: Live<number | undefined>;
  gap?: Live<number | undefined>;
  radius?: Live<ToneSkeletonRadius | undefined>;
  animation?: Live<ToneSkeletonAnimation | undefined>;
}

const DEFAULT_LINE_HEIGHT = 12;
const DEFAULT_BLOCK_HEIGHT = 48;
const DEFAULT_CIRCLE_SIZE = 40;
const DEFAULT_GAP = 8;
const MAX_LINES = 12;

function positive(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined;
}

export function skeletonLineCount(lines: Live<number | undefined> | undefined): number {
  const raw = read(lines, 1);
  if (typeof raw !== "number" || !Number.isFinite(raw)) return 1;
  return Math.min(MAX_LINES, Math.max(1, Math.floor(raw)));
}

export function skeletonLook(options: SkeletonLookOptions = {}) {
  const axis = useLookAxis();
  const variant = () => (read(options.variant, "text") ?? "text") as ToneSkeletonVariant;
  const isText = () => variant() === "text";
  const lineCount = () => (isText() ? skeletonLineCount(options.lines) : 1);
  const size = () => positive(read(options.size)) ?? DEFAULT_CIRCLE_SIZE;
  const lineHeight = () => positive(read(options.height)) ?? positive(read(options.lineHeight)) ?? DEFAULT_LINE_HEIGHT;
  const gap = () => {
    const raw = read(options.gap);
    return typeof raw === "number" && Number.isFinite(raw) && raw >= 0 ? raw : DEFAULT_GAP;
  };
  const blockHeight = () => {
    if (isText()) return lineHeight();
    if (variant() === "circle") return size();
    return positive(read(options.height)) ?? DEFAULT_BLOCK_HEIGHT;
  };
  const radius = () => {
    const raw = read(options.radius);
    const radii = axis.metrics().radii;
    if (typeof raw === "number" && Number.isFinite(raw) && raw >= 0) return raw;
    if (raw === "sm") return radii.sm;
    if (raw === "md") return radii.md;
    if (raw === "lg") return radii.lg;
    if (raw === "pill") return 9999;
    if (variant() === "circle") return size() / 2;
    if (variant() === "rounded") return radii.md;
    return radii.sm;
  };
  const widthFor = (index: number): ToneSkeletonWidth => {
    const width = read(options.width);
    if (isText()) {
      const last = lineCount() > 1 && index === lineCount() - 1;
      if (width === undefined) return last ? "60%" : "100%";
      if (!last) return width;
      return typeof width === "number" && Number.isFinite(width) ? width * 0.6 : "60%";
    }
    if (variant() === "circle") return size();
    return width ?? "100%";
  };
  return {
    get variant(): ToneSkeletonVariant {
      return variant();
    },
    get lineCount(): number {
      return lineCount();
    },
    get gap(): number {
      return gap();
    },
    get radius(): number {
      return radius();
    },
    get blockHeight(): number {
      return blockHeight();
    },
    get lineHeight(): number {
      return lineHeight();
    },
    get animated(): boolean {
      return (read(options.animation, "pulse") ?? "pulse") !== "none";
    },
    /** One placeholder block; text multi-line uses `index` for the shorter last line. */
    blockStyle(index = 0): ViewStyle {
      const shimmer = toneColor("tone-skeleton-shimmer");
      return {
        width: widthFor(index),
        height: blockHeight(),
        borderRadius: radius(),
        backgroundColor: toneColor("tone-bg-muted"),
        backgroundImage: `linear-gradient(105deg, transparent 32%, ${shimmer} 50%, transparent 68%)`,
        flexShrink: 0,
      };
    },
  };
}
