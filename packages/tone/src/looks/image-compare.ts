/**
 * Image compare looks: Tone's hairline before/after split comparator on NSH.
 *
 * Root: `aspectRatio` (default 16 / 10) frame, `radii.lg` 16pt continuous
 * corners, 1pt `tone-border`, `tone-bg-recessed` fill, clipped,
 * `select-none` (no text selection). After image fills the frame under the
 * before image, which is clipped to `inset()` along the active split axis
 * (horizontal: left of the divider; vertical: above it). Labels sit top-left
 * (`beforeLabel`) and top-right (`afterLabel`) as 13pt/500 ink chips on the
 * `surface` paper with a `tone-border-strong` edge, `radii.sm` corners,
 * 10×2pt padding and `shadowXs`. The split divider is a 1pt `surface` hairline
 * with a 32pt `radii.md` paper handle (1pt `tone-border-strong`, `shadowMd`,
 * 14pt ink `move-horizontal` glyph rotated 90° when vertical), scaling 1.1
 * while dragged. The frame draws a 22pt muted `image-off` glyph centred over
 * an errored side.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, toneFinishes, toneFocusShadow, useLookAxis, type Live } from "./common";

export const IMAGE_COMPARE_DEFAULT_RATIO = "16 / 10";
export const IMAGE_COMPARE_DEFAULT_VALUE = 50;
export const IMAGE_COMPARE_DEFAULT_STEP = 5;
export const IMAGE_COMPARE_MIN = 0;
export const IMAGE_COMPARE_MAX = 100;
export const IMAGE_COMPARE_HANDLE_SIZE = 32;
export const IMAGE_COMPARE_HANDLE_ICON_SIZE = 14;
export const IMAGE_COMPARE_HANDLE_DRAG_SCALE = 1.1;
export const IMAGE_COMPARE_LABEL_OFFSET = 12;
export const IMAGE_COMPARE_LABEL_PAD_X = 10;
export const IMAGE_COMPARE_LABEL_PAD_Y = 2;
export const IMAGE_COMPARE_HAIRLINE_WIDTH = 1;
export const IMAGE_COMPARE_ERROR_ICON_SIZE = 22;
export const IMAGE_COMPARE_TOUCH_TARGET = 44;

export type ToneImageCompareOrientation = "horizontal" | "vertical";

export interface ImageCompareLookOptions {
  aspectRatio?: Live<string | number | undefined>;
  orientation?: Live<ToneImageCompareOrientation | undefined>;
  dragging?: Live<boolean | undefined>;
  /** Extra style merged over the root frame. */
  style?: ViewStyle | undefined;
}

/** Clamp a split percentage to 0..100 rounded to one decimal; non-finite → 50. */
export function clampImageComparePct(value: number): number {
  if (!Number.isFinite(value)) return IMAGE_COMPARE_DEFAULT_VALUE;
  return Math.round(Math.min(IMAGE_COMPARE_MAX, Math.max(IMAGE_COMPARE_MIN, value)) * 10) / 10;
}

/** Parse a CSS `aspect-ratio` string (`"16 / 10"`, `"1.6"`, `"4/3"`) to width ÷ height; fallback 1.6. */
export function parseImageCompareAspectRatio(raw: string | number | undefined): number {
  const fallback = 1.6;
  if (typeof raw === "number") return Number.isFinite(raw) && raw > 0 ? raw : fallback;
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (trimmed.length === 0) return fallback;
  if (trimmed.includes("/")) {
    const parts = trimmed.split("/").map((p) => Number(p.trim()));
    const w = parts[0];
    const h = parts[1];
    if (w !== undefined && h !== undefined && Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
      return w / h;
    }
    return fallback;
  }
  const n = Number(trimmed);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/**
 * The CSS `clip-path` `inset()` for the before layer along the active axis:
 * horizontal clips the right side (`inset(0 (100 − p)% 0 0)`), vertical clips
 * the bottom (`inset(0 0 (100 − p)% 0)`).
 */
export function imageCompareBeforeClip(pct: number, orientation: ToneImageCompareOrientation): string {
  const p = clampImageComparePct(pct);
  if (orientation === "vertical") return `inset(0 0 ${100 - p}% 0)`;
  return `inset(0 ${100 - p}% 0 0)`;
}

/** The divider line offset along the active axis (`left: p%` horizontal, `top: p%` vertical). */
export function imageCompareDividerPosition(pct: number, orientation: ToneImageCompareOrientation): { left?: string; top?: string } {
  const p = clampImageComparePct(pct);
  return orientation === "vertical" ? { top: `${p}%` } : { left: `${p}%` };
}

/**
 * Map a pointer position inside a `width × height` frame to a split percentage:
 * horizontal reads x, vertical reads y; zero/negative sizes give the current
 * fallback 50.
 */
export function imageComparePctFromPoint(
  x: number,
  y: number,
  width: number,
  height: number,
  orientation: ToneImageCompareOrientation
): number {
  if (!(width > 0) || !(height > 0)) return IMAGE_COMPARE_DEFAULT_VALUE;
  const raw = orientation === "vertical" ? (y / height) * 100 : (x / width) * 100;
  return clampImageComparePct(raw);
}

/** Next split from a keyboard key: ArrowLeft/ArrowUp −delta, ArrowRight/ArrowDown +delta, Home 0, End 100; null otherwise. */
export function imageCompareStepForKey(
  key: string,
  orientation: ToneImageCompareOrientation,
  current: number,
  step: number,
  shift: boolean
): number | null {
  const d = shift ? 1 : Number.isFinite(step) && step > 0 ? step : IMAGE_COMPARE_DEFAULT_STEP;
  const dec = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
  const inc = orientation === "vertical" ? "ArrowDown" : "ArrowRight";
  if (key === dec) return clampImageComparePct(current - d);
  if (key === inc) return clampImageComparePct(current + d);
  if (key === "Home") return IMAGE_COMPARE_MIN;
  if (key === "End") return IMAGE_COMPARE_MAX;
  return null;
}

export interface ToneImageCompareLabels {
  slider: string;
  before: string;
  after: string;
}

export function resolveImageCompareLabels(locale?: string | null): ToneImageCompareLabels {
  const zh = typeof locale === "string" && locale.toLowerCase().startsWith("zh");
  if (zh) return { slider: "对比分割位置", before: "对比前图片", after: "对比后图片" };
  return { slider: "Comparison split position", before: "Before image", after: "After image" };
}

/** Round the split to a whole percentage for the reader's value text (`"50%"`). */
export function formatImageCompareValue(pct: number): string {
  return `${Math.round(clampImageComparePct(pct))}%`;
}

export function imageCompareLook(options: ImageCompareLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const isVertical = () => (read(options.orientation, "horizontal") ?? "horizontal") === "vertical";
  const dragging = () => !!read(options.dragging, false);
  const ratio = () => parseImageCompareAspectRatio(read(options.aspectRatio));
  const insetPx = () => (axis.pointer ? IMAGE_COMPARE_LABEL_OFFSET : IMAGE_COMPARE_TOUCH_TARGET);
  return {
    axis,
    get rootStyle(): ViewStyle {
      return {
        position: "relative",
        width: "100%",
        aspectRatio: ratio(),
        overflow: "hidden",
        borderRadius: m().radii.lg,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-recessed"),
        ...(options.style ?? {}),
      } as ViewStyle;
    },
    /** After layer fills the whole frame under the before layer. */
    get layerStyle(): ViewStyle {
      return {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "100%",
        height: "100%",
      } as ViewStyle;
    },
    get imageStyle(): ViewStyle {
      return {
        width: "100%",
        height: "100%",
        objectFit: "cover",
      } as ViewStyle;
    },
    /** Before layer clipped along the active split axis via `clipPath`. */
    beforeLayerStyle(pct: number): ViewStyle {
      return {
        ...this.layerStyle,
        clipPath: imageCompareBeforeClip(pct, isVertical() ? "vertical" : "horizontal"),
        backgroundColor: toneColor("tone-bg-subtle"),
      } as ViewStyle;
    },
    get beforeImageStyle(): ViewStyle {
      return {
        width: "100%",
        height: "100%",
        objectFit: "cover",
      } as ViewStyle;
    },
    /** Centred `image-off` glyph state over an errored side. */
    errorStyle(hasBackground: boolean): ViewStyle {
      return {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: hasBackground ? toneColor("tone-bg-subtle") : undefined,
      } as ViewStyle;
    },
    get errorGlyphTint(): string {
      return toneColor("tone-ink-muted");
    },
    labelStyle(align: "start" | "end"): ViewStyle {
      const gap = insetPx();
      const pos = isVertical() ? { left: align === "start" ? gap : undefined, right: align === "end" ? gap : undefined, top: gap } : { top: gap, left: align === "start" ? gap : undefined, right: align === "end" ? gap : undefined };
      return {
        position: "absolute",
        ...pos,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: IMAGE_COMPARE_LABEL_PAD_X,
        paddingVertical: IMAGE_COMPARE_LABEL_PAD_Y,
        borderRadius: m().radii.sm,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border-strong"),
        backgroundColor: toneColor("tone-bg-surface"),
        boxShadow: toneFinishes().elevation.shadowXs,
      } as ViewStyle;
    },
    get labelTextStyle(): TextStyle {
      const sm = m().text.sm;
      return {
        fontSize: sm,
        fontWeight: 500,
        color: toneColor("tone-ink"),
        lineHeight: Math.round(sm * m().leadingNormal * 100) / 100,
      };
    },
    /** Concrete divider style at the current percentage: a full-extent slot at `left` (horizontal) or `top` (vertical). */
    dividerAtStyle(pct: number): ViewStyle {
      const vertical = isVertical();
      return {
        position: "absolute",
        ...(vertical
          ? { top: `${clampImageComparePct(pct)}%`, left: 0, right: 0, height: 1 }
          : { left: `${clampImageComparePct(pct)}%`, top: 0, bottom: 0, width: 1 }),
        zIndex: 10,
        alignItems: "center",
        justifyContent: "center",
      } as ViewStyle;
    },
    /** 1pt paper hairline through the whole frame, centred on the divider. */
    hairlineStyle(pct: number): ViewStyle {
      const vertical = isVertical();
      return vertical
        ? {
            position: "absolute",
            left: 0,
            right: 0,
            height: IMAGE_COMPARE_HAIRLINE_WIDTH,
            backgroundColor: toneColor("tone-bg-surface"),
          }
        : {
            position: "absolute",
            top: 0,
            bottom: 0,
            width: IMAGE_COMPARE_HAIRLINE_WIDTH,
            backgroundColor: toneColor("tone-bg-surface"),
          };
    },
    /** Opaque paper handle pill with the grab glyph; scales 1.1 while dragged. */
    handleStyle(): ViewStyle {
      const size = IMAGE_COMPARE_HANDLE_SIZE;
      return {
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.md,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border-strong"),
        backgroundColor: toneColor("tone-bg-surface"),
        boxShadow: toneFinishes().elevation.shadowMd,
        transform: [{ scale: dragging() ? IMAGE_COMPARE_HANDLE_DRAG_SCALE : 1 }],
      } as ViewStyle;
    },
    get handleTint(): string {
      return toneColor("tone-ink");
    },
    /** Focus ring while the divider handle has keyboard focus. */
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: toneFocusShadow() } as ViewStyle;
    },
    /** Touch target extension for the divider (pointer: 8pt, touch: 44pt). */
    get dividerHitSlop(): { left: number; right: number; top: number; bottom: number } {
      const pad = axis.pointer ? 8 : 16;
      return { left: pad, right: pad, top: pad, bottom: pad };
    },
  };
}
