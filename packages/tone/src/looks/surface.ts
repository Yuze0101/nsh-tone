/**
 * Surface looks: cards, insets, list rows, dividers, text roles and the
 * solid-first glass surfaces (Tone `.tone-card`, `.tone-inset`, rows).
 */
import type { TextStyle, ViewStyle } from "nsh";
import { toneGlassStyle, type ToneGlassClarity, type ToneGlassKind } from "../finishes";
import { focusRing, hitSlopFor, read, toneColor, toneFinishes, toneFocusShadow, transitionStyle, useLookAxis, type Live } from "./common";

export interface CardLookOptions {
  padding?: Live<number | undefined>;
  /** Recessed paper (subtle fill) instead of the raised card surface. */
  subtle?: Live<boolean | undefined>;
  /** No shadow (flat hairline card). */
  flat?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export function cardStyle(options: CardLookOptions = {}): ViewStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  const subtle = !!read(options.subtle);
  return {
    backgroundColor: toneColor(subtle ? "tone-bg-subtle" : "tone-bg-card"),
    borderColor: toneColor("tone-border"),
    borderWidth: 1,
    borderRadius: m.radii.lg,
    borderCurve: "continuous",
    padding: read(options.padding) ?? m.cardP,
    gap: m.gapInline + 2,
    ...(read(options.flat) ? {} : { boxShadow: toneFinishes().elevation.shadowCard }),
    ...read(options.style),
  };
}

/** Interactive card: hover edge + shadow (Tone `.tone-hover-card`), press scale 0.99. */
export function cardLook(options: CardLookOptions & { interactive?: Live<boolean | undefined> } = {}) {
  const axis = useLookAxis();
  const interactive = () => !!read(options.interactive);
  return {
    get style(): ViewStyle {
      return cardStyle(options);
    },
    get hoverStyle(): ViewStyle | undefined {
      if (!interactive()) return undefined;
      return {
        borderColor: toneColor("tone-border-hover"),
        boxShadow: `${toneFinishes().elevation.shadowSm}`,
        ...transitionStyle(axis, "transform, border-color, box-shadow", { durationMs: 160 }),
      };
    },
    get activeStyle(): ViewStyle | undefined {
      if (!interactive()) return undefined;
      return { scale: 0.99 };
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: `${toneFinishes().elevation.shadowCard}, ${focusRing()}` };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
  };
}

/** Inset well inside a card (Tone recessed surface). */
export function insetSurfaceStyle(): ViewStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  return {
    backgroundColor: toneColor("tone-bg-recessed"),
    borderColor: toneColor("tone-border-subtle"),
    borderWidth: 1,
    borderRadius: m.radii.md,
    borderCurve: "continuous",
    padding: 12,
    gap: 8,
  };
}

/** List row: density-aware height, 8pt inset, accent hover. */
export function rowLook(options: { selected?: Live<boolean | undefined>; disabled?: Live<boolean | undefined> } = {}) {
  const axis = useLookAxis();
  const selected = () => !!read(options.selected);
  const disabled = () => !!read(options.disabled);
  const rowHeight = () => {
    const m = axis.metrics();
    return Math.max(axis.pointer ? 32 : 44, m.rowPy * 2 + m.text.base + 6);
  };
  return {
    get style(): ViewStyle {
      const m = axis.metrics();
      return {
        minHeight: rowHeight(),
        flexDirection: "row",
        alignItems: "center",
        gap: m.gapInline + 2,
        paddingHorizontal: 8,
        paddingVertical: m.rowPy,
        borderRadius: m.radii.sm,
        backgroundColor: selected() ? toneColor("tone-bg-selected") : "transparent",
        ...transitionStyle(axis, "background-color"),
      };
    },
    get hoverStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get activeStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { backgroundColor: toneColor("tone-bg-active") };
    },
    get selectedStyle(): ViewStyle | undefined {
      if (!selected()) return undefined;
      return { backgroundColor: toneColor("tone-bg-selected") };
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: toneFocusShadow() };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get hitSlop(): number | undefined {
      return hitSlopFor(rowHeight(), axis);
    },
  };
}

export function dividerStyle(): ViewStyle {
  return { height: 1, backgroundColor: toneColor("tone-border") };
}

export function sectionTitleStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.sm,
    fontWeight: 600,
    color: toneColor("tone-ink"),
  };
}

export function bodyTextStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.base,
    color: toneColor("tone-ink"),
    lineHeight: axis.metrics().text.base * axis.metrics().leadingBody,
  };
}

export function mutedTextStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.sm,
    color: toneColor("tone-ink-muted"),
    lineHeight: axis.metrics().text.sm * axis.metrics().leadingNormal,
  };
}

/** Solid-first glass surface for floating chrome or media overlays. */
export function glassSurfaceLook(kind: ToneGlassKind = "floating", options: { clarity?: ToneGlassClarity } = {}): ViewStyle {
  const g = toneGlassStyle(kind, options);
  const out: ViewStyle = {
    borderRadius: kind === "pill" || kind === "pillActive" ? 9999 : 12,
    borderCurve: "continuous",
  };
  if (g.backgroundColor) out.backgroundColor = g.backgroundColor;
  if (g.borderColor) out.borderColor = g.borderColor;
  if (g.backdropFilter) out.backdropFilter = g.backdropFilter;
  if (g.boxShadow) out.boxShadow = g.boxShadow;
  if (g.backgroundImage) out.backgroundImage = g.backgroundImage;
  return out;
}
export { alphaOf } from "./common";
