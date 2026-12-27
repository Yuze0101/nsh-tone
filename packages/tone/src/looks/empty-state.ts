/**
 * Empty-state look: Tone's lightweight borderless `.tone-empty-well` card on
 * calm paper (`ToneEmptyState`), plus its eight 96×64 architectural line-art
 * illustrations (`ToneEmptyIllustration`) drawn on NSH `Canvas`.
 *
 * Root: centred column, 24pt horizontal / 40pt vertical padding (16/24 when
 * compact), 16pt continuous corners, no border, `tone-bg-subtle` fill.
 * Top block: either a 40×40 paper icon box (10pt continuous corners, 1pt
 * `tone-border` edge, `surface` fill, `shadowXs`, 18pt secondary glyph) or a
 * 96×64 Canvas illustration, 12pt below. Title: 15pt/600 tracked ink. Optional
 * description: 14pt/400 muted at body leading, 6pt above, max 384pt wide,
 * centred. Optional action row: 16pt above, wrapping centred row, 8pt gap.
 */
import { Path2D, type CanvasRenderingContext2D, type TextStyle, type ViewStyle } from "nsh";
import { read, toneColor, toneFinishes, useLookAxis, type Live } from "./common";

/** Illustration viewBox width (Tone `w-24`). */
export const EMPTY_STATE_ILLUSTRATION_WIDTH = 96;
/** Illustration viewBox height (Tone `h-16`). */
export const EMPTY_STATE_ILLUSTRATION_HEIGHT = 64;
/** Icon box edge (Tone `h-10 w-10`). */
export const EMPTY_STATE_ICON_BOX_SIZE = 40;
/** Glyph size inside the icon box. */
export const EMPTY_STATE_ICON_SIZE = 18;
/** Root horizontal padding (Tone `px-6`). */
export const EMPTY_STATE_PADDING_X = 24;
/** Root vertical padding (Tone `py-10`). */
export const EMPTY_STATE_PADDING_Y = 40;
/** Compact horizontal padding (Tone `px-4`). */
export const EMPTY_STATE_COMPACT_PADDING_X = 16;
/** Compact vertical padding (Tone `py-6`). */
export const EMPTY_STATE_COMPACT_PADDING_Y = 24;
/** Title font size (Tone `--tone-text-base`). */
export const EMPTY_STATE_TITLE_SIZE = 15;
/** Description font size (Tone `--tone-text-caption`). */
export const EMPTY_STATE_DESCRIPTION_SIZE = 14;
/** Top-block gap below the icon box / illustration (Tone `mb-3`). */
export const EMPTY_STATE_TOP_GAP = 12;
/** Description top margin (Tone `mt-1.5`). */
export const EMPTY_STATE_DESCRIPTION_MARGIN = 6;
/** Description max width (Tone `max-w-sm`). */
export const EMPTY_STATE_DESCRIPTION_MAX_WIDTH = 384;
/** Actions row top margin (Tone `mt-4`). */
export const EMPTY_STATE_ACTIONS_MARGIN = 16;
/** Actions row gap (Tone `gap-2`). */
export const EMPTY_STATE_ACTIONS_GAP = 8;

export type ToneEmptyIllustrationVariant =
  | "empty"
  | "search"
  | "error"
  | "inbox"
  | "offline"
  | "forbidden"
  | "not-found"
  | "rate-limited";

/** The eight built-in illustration variants, in Tone's order. */
export const EMPTY_STATE_VARIANTS: ReadonlyArray<ToneEmptyIllustrationVariant> = [
  "empty",
  "search",
  "error",
  "inbox",
  "offline",
  "forbidden",
  "not-found",
  "rate-limited",
];

/** Resolves any variant string, falling back to `"empty"` (Tone's default branch). */
export function resolveEmptyStateIllustration(
  variant?: ToneEmptyIllustrationVariant | string | null
): ToneEmptyIllustrationVariant {
  if (variant && (EMPTY_STATE_VARIANTS as ReadonlyArray<string>).includes(variant)) {
    return variant as ToneEmptyIllustrationVariant;
  }
  return "empty";
}

/** Resolved theme colours for the 96×64 illustrations (read at draw time, reactive). */
export interface EmptyStateIllustrationPalette {
  surface: string;
  border: string;
  borderStrong: string;
  muted: string;
  subtle: string;
  ink: string;
  mutedInk: string;
  accent: string;
  accentSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  successInk: string;
}

/** Reads the illustration palette from the current theme tokens. */
export function emptyStateIllustrationPalette(): EmptyStateIllustrationPalette {
  return {
    surface: toneColor("tone-bg-surface"),
    border: toneColor("tone-border"),
    borderStrong: toneColor("tone-border-strong"),
    muted: toneColor("tone-bg-muted"),
    subtle: toneColor("tone-border-subtle"),
    ink: toneColor("tone-ink"),
    mutedInk: toneColor("tone-ink-muted"),
    accent: toneColor("tone-accent"),
    accentSoft: toneColor("tone-accent-soft"),
    warning: toneColor("tone-warning"),
    warningSoft: toneColor("tone-warning-soft"),
    danger: toneColor("tone-danger"),
    dangerSoft: toneColor("tone-danger-soft"),
    success: toneColor("tone-success"),
    successSoft: toneColor("tone-success-soft"),
    successInk: toneColor("tone-success-ink"),
  };
}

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

function circle(cx: CanvasRenderingContext2D, x: number, y: number, r: number, opts: StrokeOpts): void {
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

/**
 * Draws one empty-state illustration in the 96×64 viewBox of Tone's
 * `ToneEmptyIllustration`. Defaults to the current theme tokens read inside
 * the draw (so a Canvas redraws when the theme changes); `palette` overrides
 * colours, and `width` / `height` scale the drawing when they differ from
 * 96×64.
 */
export function drawEmptyStateIllustration(
  cx: CanvasRenderingContext2D,
  variant: ToneEmptyIllustrationVariant | string,
  palette?: Partial<EmptyStateIllustrationPalette>,
  width: number = EMPTY_STATE_ILLUSTRATION_WIDTH,
  height: number = EMPTY_STATE_ILLUSTRATION_HEIGHT
): void {
  const resolved = resolveEmptyStateIllustration(variant);
  const base = emptyStateIllustrationPalette();
  const p: EmptyStateIllustrationPalette = palette ? { ...base, ...palette } : base;
  const surface = p.surface;
  const border = p.border;
  const strong = p.borderStrong;
  const mutedBg = p.muted;
  const subtle = p.subtle;
  const ink = p.ink;
  const muted = p.mutedInk;
  const accent = p.accent;
  const accentSoft = p.accentSoft;
  const warning = p.warning;
  const warningSoft = p.warningSoft;
  const danger = p.danger;
  const dangerSoft = p.dangerSoft;
  const success = p.success;
  const successSoft = p.successSoft;
  const successInk = p.successInk;

  const scaled =
    width !== EMPTY_STATE_ILLUSTRATION_WIDTH || height !== EMPTY_STATE_ILLUSTRATION_HEIGHT;
  if (scaled) {
    cx.save();
    cx.scale(width / EMPTY_STATE_ILLUSTRATION_WIDTH, height / EMPTY_STATE_ILLUSTRATION_HEIGHT);
  }

  if (resolved === "rate-limited") {
    roundRect(cx, 18, 10, 60, 44, 10, { fill: mutedBg, stroke: border, dash: DASH });
    circle(cx, 48, 32, 15.5, { fill: surface, stroke: strong, lineWidth: 1.5 });
    path(cx, "M48 16.5A15.5 15.5 0 0 1 63.5 32", { stroke: warning, lineWidth: 2, cap: "round" });
    line(cx, 48, 32, 48, 23.5, ink, 1.6, undefined, "round");
    line(cx, 48, 32, 54.5, 35.5, muted, 1.5, undefined, "round");
    circle(cx, 48, 32, 2, { fill: ink });
    circle(cx, 67.5, 18.5, 3.5, { fill: warningSoft, stroke: warning, lineWidth: 1.2 });
  } else if (resolved === "offline") {
    roundRect(cx, 18, 10, 60, 44, 10, { fill: mutedBg, stroke: border, dash: DASH });
    path(cx, "M32 30.5a22 22 0 0 1 32 0", { stroke: strong, lineWidth: 1.5, cap: "round" });
    path(cx, "M37.5 36.2a14.5 14.5 0 0 1 21 0", { stroke: muted, lineWidth: 1.5, cap: "round" });
    path(cx, "M43 41.5a7.5 7.5 0 0 1 10 0", { stroke: ink, lineWidth: 1.5, cap: "round" });
    circle(cx, 48, 46, 2, { fill: ink });
    line(cx, 33, 47, 63, 17, mutedBg, 4.2, undefined, "round");
    line(cx, 33, 47, 63, 17, warning, 1.6, undefined, "round");
    circle(cx, 67, 20, 3.5, { fill: warningSoft, stroke: warning, lineWidth: 1.2 });
  } else if (resolved === "forbidden") {
    roundRect(cx, 16, 11, 64, 42, 9, { fill: surface, stroke: strong });
    line(cx, 24, 20, 40, 20, strong, 1.5, undefined, "round");
    line(cx, 24, 26, 34, 26, border, 1.5, undefined, "round");
    circle(cx, 69, 20, 4.5, { fill: dangerSoft, stroke: danger, lineWidth: 1.2 });
    line(cx, 66.8, 20, 71.2, 20, danger, 1.4, undefined, "round");
    path(cx, "M43 32v-3.5a5 5 0 0 1 10 0V32", { stroke: ink, lineWidth: 1.5, cap: "round" });
    roundRect(cx, 38.5, 32, 19, 14, 4, { fill: mutedBg, stroke: ink, lineWidth: 1.5 });
    circle(cx, 48, 38.5, 1.6, { fill: ink });
    line(cx, 48, 40.1, 48, 42.2, ink, 1.4, undefined, "round");
  } else if (resolved === "not-found") {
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
  } else if (resolved === "error") {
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
  } else if (resolved === "inbox") {
    roundRect(cx, 22, 10, 52, 16, 6, { fill: mutedBg, stroke: border });
    path(
      cx,
      "M18 33L25 18H71L78 33V46C78 48.7614 75.7614 51 73 51H23C20.2386 51 18 48.7614 18 46V33Z",
      { fill: surface, stroke: strong, join: "round" }
    );
    path(cx, "M18 33H35C36.6 36.8 40.5 39 48 39C55.5 39 59.4 36.8 61 33H78", {
      stroke: muted,
      lineWidth: 1.4,
      cap: "round",
      join: "round",
    });
    circle(cx, 48, 25, 7, { fill: successSoft, stroke: success, lineWidth: 1.2 });
    path(cx, "M45 25.2L47.1 27.3L51.2 23", {
      stroke: successInk,
      lineWidth: 1.5,
      cap: "round",
      join: "round",
    });
  } else if (resolved === "search") {
    // Dashed panel backdrop (Tone's dotted grid pattern simplified) + card + magnifier.
    roundRect(cx, 8, 6, 80, 52, 10, { stroke: strong, dash: DASH });
    roundRect(cx, 14, 12, 48, 34, 8, { fill: surface, stroke: strong });
    line(cx, 22, 22, 40, 22, strong, 1.5, undefined, "round");
    line(cx, 22, 29, 34, 29, border, 1.5, undefined, "round");
    line(cx, 22, 36, 30, 36, border, 1.5, undefined, "round");
    circle(cx, 58, 34, 12, { fill: surface, stroke: ink, lineWidth: 1.5 });
    circle(cx, 58, 34, 7, { fill: accentSoft });
    circle(cx, 58, 34, 2.2, { fill: accent });
    line(cx, 67, 43, 76, 52, ink, 2, undefined, "round");
  } else {
    // empty: stacked cards with a dashed top card, text lines and an accent dot.
    roundRect(cx, 22, 9, 52, 34, 8, { fill: mutedBg, stroke: border, dash: DASH });
    roundRect(cx, 15, 18, 66, 36, 9, { fill: surface, stroke: strong });
    roundRect(cx, 24, 28, 22, 4, 2, { fill: strong });
    roundRect(cx, 24, 37, 38, 3.5, 1.75, { fill: border });
    roundRect(cx, 24, 44, 24, 3, 1.5, { fill: subtle });
    circle(cx, 69, 30, 3.5, { fill: accentSoft, stroke: accent, lineWidth: 1.2 });
  }

  if (scaled) cx.restore();
}

export interface EmptyStateLookOptions {
  compact?: Live<boolean | undefined>;
  /** More style on the root well (over the look's). */
  style?: Live<ViewStyle | undefined>;
}

export function emptyStateLook(options: EmptyStateLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const compact = () => !!read(options.compact);
  const base = () => m.text.base;
  const caption = () => m.text.caption;

  return {
    get compact(): boolean {
      return compact();
    },
    /** Root well: centred column, 16/24 (compact) or 24/40 padding, 16pt continuous corners, no border. */
    get rootStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: compact() ? EMPTY_STATE_COMPACT_PADDING_X : EMPTY_STATE_PADDING_X,
        paddingVertical: compact() ? EMPTY_STATE_COMPACT_PADDING_Y : EMPTY_STATE_PADDING_Y,
        borderWidth: 0,
        borderRadius: m.radii.lg,
        borderCurve: "continuous",
        backgroundColor: toneColor("tone-bg-subtle"),
        gap: 0,
        ...(read(options.style) ?? {}),
      };
    },
    /** Illustration slot: 96×64 Canvas, 12pt below. */
    get illustrationWrapStyle(): ViewStyle {
      return {
        marginBottom: EMPTY_STATE_TOP_GAP,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    get illustrationStyle(): ViewStyle {
      return {
        width: EMPTY_STATE_ILLUSTRATION_WIDTH,
        height: EMPTY_STATE_ILLUSTRATION_HEIGHT,
        flexShrink: 0,
      };
    },
    /** Icon box: 40×40 paper tile, 10pt continuous corners, 1pt `tone-border` edge, `shadowXs`, 12pt below. */
    get iconBoxStyle(): ViewStyle {
      return {
        width: EMPTY_STATE_ICON_BOX_SIZE,
        height: EMPTY_STATE_ICON_BOX_SIZE,
        flexShrink: 0,
        marginBottom: EMPTY_STATE_TOP_GAP,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m.radii.md,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        boxShadow: toneFinishes().elevation.shadowXs,
      };
    },
    /** Glyph size inside the icon box: 18pt. */
    get iconSize(): number {
      return EMPTY_STATE_ICON_SIZE;
    },
    /** Glyph tint: secondary ink (Tone's `text-secondary` on the icon box). */
    get iconTint(): string {
      return toneColor("tone-ink-secondary");
    },
    /** Title: 15pt/600, heading tracking (−0.015em), ink, centred. */
    get titleStyle(): TextStyle {
      return {
        fontSize: base(),
        fontWeight: 600,
        lineHeight: base() * 1.5,
        letterSpacing: -0.015 * base(),
        color: toneColor("tone-ink"),
        textAlign: "center",
      };
    },
    /** Description: 14pt/400 muted at body leading, 6pt above, max 384pt wide, centred. */
    get descriptionStyle(): TextStyle {
      return {
        fontSize: caption(),
        fontWeight: 400,
        lineHeight: caption() * m.leadingBody,
        color: toneColor("tone-ink-muted"),
        marginTop: EMPTY_STATE_DESCRIPTION_MARGIN,
        maxWidth: EMPTY_STATE_DESCRIPTION_MAX_WIDTH,
        width: "100%",
        textAlign: "center",
      };
    },
    /** Action row: wrapping, centred, 16pt above, 8pt gap. */
    get actionsStyle(): ViewStyle {
      return {
        marginTop: EMPTY_STATE_ACTIONS_MARGIN,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "center",
        gap: EMPTY_STATE_ACTIONS_GAP,
      };
    },
  };
}
