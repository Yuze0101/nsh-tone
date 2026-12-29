/**
 * Inline edit look: Tone's `ToneInlineEdit` click-to-edit primitive.
 *
 * Rest state is a transparent trigger (1pt transparent edge, `radii.md` 10
 * corner, hover tint `tone-bg-hover`, optional pencil cue, 300ms success
 * flash `tone-success-soft`); editing swaps to an `nsh/base` `Input` with
 * Tone's input well (1pt `tone-control-accent` edge + `inputFocusRing`,
 * danger edge + `dangerFocusRing` when invalid, `tone-bg-input` fill),
 * typography and padding per size (sm/md/lg/display). A small controls row
 * sits under the field with an error pill (`role="alert"` styling) and a
 * solid floating pill holding the multiline hint + cancel/save icon buttons
 * (24pt with a pointer, 44pt on touch). Every colour is a `tone-*` token.
 */
import type { InputStyle, TextStyle, ViewStyle } from "nsh";
import {
  alphaOf,
  dangerFocusRing,
  focusRing,
  inputFocusRing,
  pressTransition,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export type ToneInlineEditSize = "sm" | "md" | "lg" | "display";

export interface InlineEditDimensions {
  font: number;
  lineHeight: number;
  fontWeight: number;
  letterSpacing: number;
  padX: number;
  padY: number;
  icon: number;
}

const round = (n: number, digits = 2) => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};

/** Tone's inline-edit size ladder (text, leading, weight, tracking, padding, pencil). */
export function inlineEditDimensions(
  size: ToneInlineEditSize,
  m: {
    text: Record<string, number>;
    leadingNormal: number;
    text2xl?: number;
    lg?: number;
  }
): InlineEditDimensions {
  switch (size) {
    case "sm": {
      const font = m.text.sm ?? 13;
      return { font, lineHeight: round(font * 1.38), fontWeight: 400, letterSpacing: 0, padX: 6, padY: 2, icon: 12 };
    }
    case "lg": {
      const font = m.text.lg ?? 17;
      return {
        font,
        lineHeight: round(font * 1.38),
        fontWeight: 600,
        letterSpacing: round(-font * 0.015, 3),
        padX: 8,
        padY: 4,
        icon: 15,
      };
    }
    case "display": {
      const font = m.text["2xl"] ?? m.text2xl ?? 25;
      return {
        font,
        lineHeight: round(font * 1.22),
        fontWeight: 600,
        letterSpacing: round(-font * 0.024, 3),
        padX: 10,
        padY: 4,
        icon: 16,
      };
    }
    case "md":
    default: {
      const font = m.text.caption ?? 14;
      return {
        font,
        lineHeight: round(font * m.leadingNormal),
        fontWeight: 400,
        letterSpacing: 0,
        padX: 8,
        padY: 4,
        icon: 13,
      };
    }
  }
}

export interface InlineEditLookOptions {
  size?: Live<ToneInlineEditSize | undefined>;
  multiline?: Live<boolean | undefined>;
  editing?: Live<boolean | undefined>;
  invalid?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  readOnly?: Live<boolean | undefined>;
  saved?: Live<boolean | undefined>;
  /** Minimum rows when multiline (Tone's `rows`, default 1). */
  rows?: Live<number | undefined>;
  /** Measured text height of the multiline input (drives auto-growth). */
  contentHeight?: Live<number | undefined>;
  /** More style on the root wrapper (margin, flex, width). */
  style?: Live<ViewStyle | undefined>;
}

export function inlineEditLook(options: InlineEditLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const size = (): ToneInlineEditSize => (read(options.size, "md") ?? "md") as ToneInlineEditSize;
  const multiline = () => !!read(options.multiline);
  const invalid = () => !!read(options.invalid);
  const disabled = () => !!read(options.disabled);
  const readOnly = () => !!read(options.readOnly);
  const saved = () => !!read(options.saved);
  const d = () => inlineEditDimensions(size(), m());
  const buttonSize = () => (axis.pointer ? 24 : 44);
  const multiMinHeight = () => {
    const dim = d();
    const rawRows = read(options.rows);
    const rows = rawRows && rawRows > 0 ? Math.floor(rawRows) : 1;
    return Math.max(1, rows) * dim.lineHeight + dim.padY * 2 + 2;
  };

  const controlButton = (): ViewStyle => ({
    width: buttonSize(),
    height: buttonSize(),
    borderRadius: m().radiusConcentric,
    borderWidth: 1,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 0,
    ...pressTransition(axis),
  });

  return {
    get rootStyle(): ViewStyle {
      const multi = multiline();
      const base: ViewStyle = {
        position: "relative",
        minWidth: 0,
        flexDirection: "column",
        ...(multi ? { width: "100%" } : { alignSelf: "flex-start", maxWidth: "100%" }),
      };
      return { ...base, ...(read(options.style) ?? {}) };
    },
    get triggerStyle(): ViewStyle {
      const dim = d();
      const multi = multiline();
      return {
        flexDirection: multi ? "column" : "row",
        alignItems: multi ? "stretch" : "center",
        justifyContent: multi ? "flex-start" : "center",
        gap: 6,
        maxWidth: "100%",
        minWidth: 0,
        ...(multi ? { width: "100%" } : { alignSelf: "flex-start" }),
        paddingHorizontal: dim.padX,
        paddingVertical: dim.padY,
        borderRadius: m().radii.md,
        borderWidth: 1,
        borderColor: "transparent",
        backgroundColor: saved() ? toneColor("tone-success-soft") : "transparent",
        cursor: disabled() ? "not-allowed" : readOnly() ? "default" : "text",
        ...transitionStyle(axis, "background-color", { durationMs: 220 }),
      };
    },
    get triggerHoverStyle(): ViewStyle | undefined {
      if (disabled() || readOnly()) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get triggerFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get triggerDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    displayText(filled: boolean): TextStyle {
      const dim = d();
      return {
        fontSize: dim.font,
        lineHeight: dim.lineHeight,
        fontWeight: dim.fontWeight,
        letterSpacing: dim.letterSpacing,
        color: toneColor(filled ? "tone-ink" : "tone-ink-faint"),
        ...(multiline() ? { width: "100%" } : { flexShrink: 1, numberOfLines: 1 }),
        minWidth: 0,
      };
    },
    get pencilGlyph(): { size: number; tint: string } {
      return { size: d().icon, tint: toneColor("tone-ink-faint") };
    },
    get pencilStyle(): ViewStyle {
      return multiline()
        ? { position: "absolute", top: 6, right: 6, pointerEvents: "none" }
        : { flexShrink: 0, pointerEvents: "none" };
    },
    get editBoxStyle(): ViewStyle {
      return multiline()
        ? { position: "relative", width: "100%", minWidth: 0 }
        : { position: "relative", minWidth: 0, maxWidth: "100%", alignSelf: "flex-start" };
    },
    get mirrorStyle(): TextStyle {
      const dim = d();
      return {
        fontSize: dim.font,
        lineHeight: dim.lineHeight,
        fontWeight: dim.fontWeight,
        letterSpacing: dim.letterSpacing,
        color: "transparent",
        paddingHorizontal: dim.padX,
        paddingVertical: dim.padY,
        borderWidth: 1,
        borderColor: "transparent",
        borderRadius: m().radii.md,
        minWidth: Math.round(4 * dim.font * 0.55) + dim.padX * 2 + 2,
        flexShrink: 1,
        numberOfLines: 1,
      };
    },
    get multilineMinHeight(): number {
      return multiMinHeight();
    },
    get inputStyle(): InputStyle {
      const dim = d();
      const multi = multiline();
      const bad = invalid();
      const base: InputStyle = {
        paddingHorizontal: dim.padX,
        paddingTop: dim.padY,
        paddingBottom: dim.padY,
        borderRadius: m().radii.md,
        borderWidth: 1,
        borderColor: toneColor(bad ? "tone-danger" : "tone-control-accent"),
        backgroundColor: toneColor("tone-bg-input"),
        boxShadow: bad ? dangerFocusRing() : inputFocusRing(),
        color: toneColor("tone-ink"),
        placeholderColor: toneColor("tone-ink-faint"),
        caretColor: toneColor("tone-control-accent"),
        fontSize: dim.font,
        lineHeight: dim.lineHeight,
        fontWeight: dim.fontWeight,
        letterSpacing: dim.letterSpacing,
        ...transitionStyle(axis, "border-color, box-shadow"),
      };
      if (multi) {
        const minH = multiMinHeight();
        const raw = read(options.contentHeight) ?? 0;
        const height = raw > 0 ? Math.max(minH, Math.ceil(raw + dim.padY * 2 + 2)) : minH;
        return { ...base, minHeight: minH, height };
      }
      return {
        ...base,
        position: "absolute",
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        width: "100%",
        height: "100%",
      };
    },
    get controlsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginTop: 6,
        maxWidth: "100%",
        ...(multiline() ? { width: "100%", justifyContent: "space-between" } : { justifyContent: "flex-end" }),
      };
    },
    get errorPillStyle(): ViewStyle {
      return {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: m().radii.sm,
        borderWidth: 1,
        borderColor: alphaOf(toneColor("tone-danger"), 0.25),
        backgroundColor: toneColor("tone-bg-surface"),
        boxShadow: toneFinishes().elevation.shadowSm,
        maxWidth: 280,
        flexShrink: 1,
      };
    },
    get errorTextStyle(): TextStyle {
      const font = m().text.sm ?? 13;
      return {
        fontSize: font,
        lineHeight: round(font * m().leadingNormal),
        fontWeight: 500,
        color: toneColor("tone-danger-ink"),
      };
    },
    get controlsPillStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        padding: 4,
        borderRadius: m().radii.md,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        boxShadow: toneFinishes().elevation.shadowSm,
        flexShrink: 0,
      };
    },
    get hintStyle(): TextStyle {
      const font = m().text.sm ?? 13;
      return {
        fontSize: font,
        lineHeight: round(font * m().leadingNormal),
        color: toneColor("tone-ink-muted"),
        paddingHorizontal: 6,
        numberOfLines: 1,
      };
    },
    get cancelButtonStyle(): ViewStyle {
      return {
        ...controlButton(),
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
      };
    },
    get cancelHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get cancelActiveStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-active"), scale: 0.95 };
    },
    get saveButtonStyle(): ViewStyle {
      return {
        ...controlButton(),
        borderColor: "transparent",
        backgroundColor: toneColor("tone-primary"),
        boxShadow: toneFinishes().elevation.bevelPrimary,
      };
    },
    get saveHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-primary-hover") };
    },
    get saveActiveStyle(): ViewStyle {
      return {
        backgroundColor: toneColor("tone-primary-active"),
        boxShadow: toneFinishes().elevation.bevelPressed,
        scale: 0.98,
      };
    },
    get controlFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get controlDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get controlGlyph(): { size: number; tint: string } {
      return { size: 12, tint: toneColor("tone-ink-secondary") };
    },
    get saveGlyph(): { size: number; tint: string } {
      return { size: 12, tint: toneColor("tone-ink-on-primary") };
    },
    get spinnerStyle(): ViewStyle {
      const sizePx = 12;
      return {
        width: sizePx,
        height: sizePx,
        borderRadius: sizePx / 2,
        borderWidth: 1.5,
        borderColor: alphaOf(toneColor("tone-ink-on-primary"), 0.28),
        borderTopColor: toneColor("tone-ink-on-primary"),
      };
    },
  };
}
