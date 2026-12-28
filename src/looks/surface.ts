/**
 * Surface looks: cards, insets, list rows, dividers, text roles and the
 * solid-first glass surfaces (Tone `.tone-card`, `.tone-inset`, rows).
 */
import { colorScheme, type TextStyle, type ViewStyle } from "nsh";
import { toneGlassStyle, type ToneGlassClarity, type ToneGlassKind } from "../finishes";
import { glassBackdropSupported } from "./glass";
import { focusRing, hitSlopFor, read, toneColor, toneFinishes, toneFocusShadow, transitionStyle, useLookAxis, type Live } from "./common";

export type ToneCardVariant = "raised" | "outline" | "subtle" | "ghost";

export interface CardLookOptions {
  padding?: Live<number | undefined>;
  /** Recessed paper (subtle fill) instead of the raised card surface. */
  subtle?: Live<boolean | undefined>;
  /** No shadow (flat hairline card). */
  flat?: Live<boolean | undefined>;
  /** Surface recipe: raised (default) / outline (flat hairline) / subtle / ghost. */
  variant?: Live<ToneCardVariant | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export function cardStyle(options: CardLookOptions = {}): ViewStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  const variant = () =>
    read(options.variant) ??
    (read(options.subtle) ? "subtle" : read(options.flat) ? "outline" : "raised");
  const ghost = variant() === "ghost";
  const flat = !!read(options.flat) || variant() !== "raised";
  return {
    backgroundColor: ghost ? "transparent" : toneColor(variant() === "subtle" ? "tone-bg-subtle" : "tone-bg-card"),
    borderColor: toneColor("tone-border"),
    borderWidth: ghost ? 0 : 1,
    borderRadius: m.radii.lg,
    borderCurve: "continuous",
    padding: read(options.padding) ?? m.cardP,
    gap: m.gapInline + 2,
    ...(flat ? {} : { boxShadow: toneFinishes().elevation.shadowCard }),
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
      const ghost = read(options.variant) === "ghost";
      if (ghost) {
        return {
          backgroundColor: toneColor("tone-bg-hover"),
          ...transitionStyle(axis, "transform, background-color", { durationMs: 160 }),
        };
      }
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

/** Card header title: 15pt, 600, ink. */
export function cardTitleStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.base,
    fontWeight: 600,
    color: toneColor("tone-ink"),
  };
}

/** Card header description: 13pt, muted, normal leading. */
export function cardDescriptionStyle(): TextStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  return {
    fontSize: m.text.sm,
    color: toneColor("tone-ink-muted"),
    lineHeight: m.text.sm * m.leadingNormal,
  };
}

/** Card header row: icon tile, title block, trailing actions. */
export function cardHeaderStyle(): ViewStyle {
  return {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  };
}

/** 36pt leading icon tile inside a card header. */
export function cardIconTileStyle(): ViewStyle {
  const axis = useLookAxis();
  return {
    width: 36,
    height: 36,
    borderRadius: axis.metrics().radii.md,
    backgroundColor: toneColor("tone-bg-muted"),
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  };
}

/** Card footer row: actions or meta aligned in a wrap row. */
export function cardFooterStyle(): ViewStyle {
  return {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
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

export type ToneSeparatorOrientation = "horizontal" | "vertical";
export type ToneSeparatorTone = "subtle" | "default" | "strong";

export interface SeparatorLookOptions {
  orientation?: Live<ToneSeparatorOrientation | undefined>;
  tone?: Live<ToneSeparatorTone | undefined>;
  thickness?: Live<number | undefined>;
}

/** Separator look: 1px theme hairlines in three weights, standalone or between label lines. */
export function separatorLook(options: SeparatorLookOptions = {}) {
  const axis = useLookAxis();
  const orientation = () => (read(options.orientation, "horizontal") ?? "horizontal") as ToneSeparatorOrientation;
  const tone = () => (read(options.tone, "default") ?? "default") as ToneSeparatorTone;
  const thickness = () => {
    const raw = read(options.thickness, 1);
    const t = raw === undefined ? 1 : raw;
    return Number.isFinite(t) && t > 0 ? t : 1;
  };
  const color = () =>
    toneColor(tone() === "subtle" ? "tone-border-subtle" : tone() === "strong" ? "tone-border-strong" : "tone-border");
  return {
    /** The root line when standalone (no label): thin filled View. */
    get standaloneStyle(): ViewStyle {
      const t = thickness();
      const base: ViewStyle = { backgroundColor: color(), borderRadius: t / 2 };
      return orientation() === "vertical"
        ? { width: t, height: "100%", alignSelf: "stretch", flexShrink: 0, ...base }
        : { height: t, alignSelf: "stretch", ...base };
    },
    /** Either line beside a label in the labeled row. */
    get lineStyle(): ViewStyle {
      const t = thickness();
      return {
        height: t,
        flexGrow: 1,
        flexShrink: 1,
        backgroundColor: color(),
        borderRadius: t / 2,
      };
    },
    get labelStyle(): TextStyle {
      const m = axis.metrics();
      return {
        fontSize: m.text.xs,
        fontWeight: 500,
        color: toneColor("tone-ink-muted"),
        flexShrink: 0,
      };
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

/**
 * Solid-first glass surface for floating chrome, bars or media overlays
 * (Tone `.tone-glass-floating` / `.tone-glass-bar` / `.tone-glass-media`).
 *
 * `bar` is crisp solid chrome paper (`tone-bg` fill, 1pt `tone-rail` edge,
 * `barShadow`) on every platform. `floating`, `pill`, `pillActive` and `base`
 * are solid popover paper (`tone-bg-popover` fill, 1pt `tone-border` — dark
 * `tone-border-strong` — and `shadowPopover`), matching Tone's floating
 * overlay chrome with no fake frost. `pillActive` uses the solid active
 * capsule recipe instead (`tone-bg-surface` light / `tone-bg-elevated` dark,
 * `tone-border` / `tone-border-strong`, `shadowXs`); `nested` stays opaque
 * (`tone-bg-surface` / `tone-bg-elevated`) with its hairline and shadow.
 *
 * `media` is the only frosted surface: where the platform draws backdrops
 * (`glassBackdropSupported()` true) it emits `toneGlassStyle("media", {
 * clarity })` (frosted tint, media edge, media shadow and `backdropFilter`);
 * where it does not (Linux, terminals, GPUI) it falls back to the opaque
 * popover paper with `tone-border` and `shadowPopover`, no gradient fill and
 * no `backdropFilter`, as Tone does outside `@supports (backdrop-filter)`.
 */
export function glassSurfaceLook(kind: ToneGlassKind = "floating", options: { clarity?: ToneGlassClarity } = {}): ViewStyle {
  const dark = colorScheme() === "dark";
  const base: ViewStyle = {
    borderRadius: kind === "pill" || kind === "pillActive" ? 9999 : 12,
    borderCurve: "continuous",
  };
  if (kind === "bar") {
    return {
      ...base,
      backgroundColor: toneColor("tone-bg"),
      borderColor: toneColor("tone-rail"),
      boxShadow: toneFinishes().glass.barShadow,
    };
  }
  if (kind === "pillActive") {
    return {
      ...base,
      backgroundColor: toneColor(dark ? "tone-bg-elevated" : "tone-bg-surface"),
      borderColor: toneColor(dark ? "tone-border-strong" : "tone-border"),
      boxShadow: toneFinishes().elevation.shadowXs,
    };
  }
  if (kind === "nested") {
    const g = toneGlassStyle("nested");
    return {
      ...base,
      backgroundColor: toneColor(dark ? "tone-bg-elevated" : "tone-bg-surface"),
      ...(g.borderColor ? { borderColor: g.borderColor } : {}),
      ...(g.boxShadow ? { boxShadow: g.boxShadow } : {}),
    };
  }
  if (kind === "media" && glassBackdropSupported()) {
    const g = toneGlassStyle("media", options);
    const out: ViewStyle = { ...base };
    if (g.backgroundColor) out.backgroundColor = g.backgroundColor;
    if (g.borderColor) out.borderColor = g.borderColor;
    if (g.backdropFilter) out.backdropFilter = g.backdropFilter;
    if (g.boxShadow) out.boxShadow = g.boxShadow;
    return out;
  }
  // floating, pill, base, and media where no backdrop draws: solid popover paper.
  return {
    ...base,
    backgroundColor: toneColor("tone-bg-popover"),
    borderColor: kind === "media" ? toneColor("tone-border") : toneColor(dark ? "tone-border-strong" : "tone-border"),
    boxShadow: toneFinishes().elevation.shadowPopover,
  };
}
export { alphaOf } from "./common";
