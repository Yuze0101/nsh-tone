/**
 * List cell looks: Tone's iOS Inset Grouped / Settings list container
 * (`ToneListGroup`) and its row (`ToneListCell`).
 *
 * Group: 6pt vertical rhythm between an optional 13pt/500 muted header, the
 * items stack and an optional 13pt/400 muted footnote, all inset 14pt.
 * `"inset"` items sit on a `.tone-card` surface (16pt continuous corners,
 * 1pt `tone-border`, card shadow, clipped); `"plain"` items are edge-to-edge
 * on `tone-bg-surface` with 1pt `tone-border-subtle` top and bottom rails.
 * Sibling rows are separated by 1pt `tone-border-subtle` dividers.
 *
 * Cell: a relative row with 12pt gaps and density padding — compact 40pt
 * min-height / 14pt × 6pt, default 52pt / 16pt × 10pt, spacious 64pt / 16pt
 * × 14pt — holding an optional 32×32 leading tile (10pt radius,
 * `tone-bg-subtle`, secondary or danger ink), a flexing text block (15pt/500
 * title, 2pt below a 13pt/400 muted description; single-line truncated or
 * wrapped), and a non-shrinking trailing cluster (14pt tabular muted value
 * capped at 140pt or 180pt wrapped, custom trailing content, and a 15pt
 * `chevron-right` glyph in faint turning secondary and shifting 2pt toward
 * the end over the interactive action layer). Interactive rows stretch a
 * transparent absolute action layer under the content that shows
 * `tone-bg-hover` / `tone-bg-active` and the double focus ring, so trailing
 * controls stay siblings instead of nesting inside the action. Destructive
 * rows use `tone-danger-ink`; disabled rows sit at 45% opacity.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS } from "../motion";
import {
  focusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export type ToneListCellDensity = "compact" | "default" | "spacious";
export type ToneListGroupVariant = "inset" | "plain";

export interface ListCellDensityMetrics {
  minHeight: number;
  paddingHorizontal: number;
  paddingVertical: number;
}

export const LIST_CELL_DENSITIES: Record<ToneListCellDensity, ListCellDensityMetrics> = {
  compact: { minHeight: 40, paddingHorizontal: 14, paddingVertical: 6 },
  default: { minHeight: 52, paddingHorizontal: 16, paddingVertical: 10 },
  spacious: { minHeight: 64, paddingHorizontal: 16, paddingVertical: 14 },
};

function round(n: number, digits = 2): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

/** Valid density, falling back to `"default"` for unknown values. */
export function resolveListCellDensity(density?: string): ToneListCellDensity {
  return density === "compact" || density === "spacious" || density === "default"
    ? density
    : "default";
}

/** Padding and minimum height for a density (compact 40/14/6, default 52/16/10, spacious 64/16/14). */
export function listCellDensityMetrics(density?: string): ListCellDensityMetrics {
  return LIST_CELL_DENSITIES[resolveListCellDensity(density)];
}

/** Whether a cell is interactive: an action exists and the cell is not disabled. */
export function resolveListCellInteractive(disabled: boolean, hasAction: boolean): boolean {
  return !disabled && hasAction;
}

/** Chevron visibility: explicit `showChevron` wins, else interactive rows without trailing content. */
export function shouldShowListCellChevron(
  showChevron: boolean | undefined,
  interactive: boolean,
  hasTrailing: boolean,
): boolean {
  return showChevron ?? (interactive && !hasTrailing);
}

export interface ListGroupLookOptions {
  /** `"inset"` (default) rounded card; `"plain"` edge-to-edge rails. */
  variant?: Live<ToneListGroupVariant | undefined>;
  /** Right-to-left layout direction (NSH addition). */
  rtl?: Live<boolean | undefined>;
  /** Extra root style. */
  style?: Live<ViewStyle | undefined>;
}

export function listGroupLook(options: ListGroupLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const variant = (): ToneListGroupVariant =>
    read(options.variant) === "plain" ? "plain" : "inset";
  const rtl = () => !!read(options.rtl);
  const labelLeading = () => round(m().text.sm * 1.5);

  return {
    get variant(): ToneListGroupVariant {
      return variant();
    },
    get rtl(): boolean {
      return rtl();
    },
    /** Root stack: full width, 6pt between header, items and footer. */
    get rootStyle(): ViewStyle {
      return {
        width: "100%",
        minWidth: 0,
        flexDirection: "column",
        gap: 6,
        direction: rtl() ? "rtl" : "ltr",
        ...(read(options.style) ?? {}),
      } as ViewStyle;
    },
    /** Group header: 14pt inset, 13pt/500 muted. */
    get titleStyle(): TextStyle {
      return {
        paddingHorizontal: 14,
        fontSize: m().text.sm,
        fontWeight: 500,
        lineHeight: labelLeading(),
        color: toneColor("tone-ink-muted"),
      };
    },
    get titleWrapStyle(): ViewStyle {
      return { paddingHorizontal: 14 };
    },
    /** Group footnote: 14pt inset, 13pt/400 muted. */
    get footerStyle(): TextStyle {
      return {
        paddingHorizontal: 14,
        fontSize: m().text.sm,
        fontWeight: 400,
        lineHeight: labelLeading(),
        color: toneColor("tone-ink-muted"),
      };
    },
    get footerWrapStyle(): ViewStyle {
      return { paddingHorizontal: 14 };
    },
    /** Items stack: inset `.tone-card` surface or edge-to-edge plain rails. */
    get itemsStyle(): ViewStyle {
      if (variant() === "plain") {
        return {
          width: "100%",
          minWidth: 0,
          flexDirection: "column",
          backgroundColor: toneColor("tone-bg-surface"),
          borderTopWidth: 1,
          borderBottomWidth: 1,
          borderTopColor: toneColor("tone-border-subtle"),
          borderBottomColor: toneColor("tone-border-subtle"),
        } as ViewStyle;
      }
      const metrics = m();
      return {
        width: "100%",
        minWidth: 0,
        flexDirection: "column",
        backgroundColor: toneColor("tone-bg-card"),
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        borderRadius: metrics.radii.lg,
        borderCurve: "continuous",
        boxShadow: toneFinishes().elevation.shadowCard,
        overflow: "hidden",
      } as ViewStyle;
    },
    /** 1pt divider between sibling rows. */
    get dividerStyle(): ViewStyle {
      return {
        height: 1,
        flexShrink: 0,
        backgroundColor: toneColor("tone-border-subtle"),
      } as ViewStyle;
    },
  };
}

export interface ListCellLookOptions {
  density?: Live<ToneListCellDensity | undefined>;
  /** Row has an action (click or safe href) and is not disabled. */
  interactive?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  destructive?: Live<boolean | undefined>;
  wrap?: Live<boolean | undefined>;
  /** Wrap the leading icon in a 32×32 subtle rounded tile (default `true`). */
  iconSurface?: Live<boolean | undefined>;
  /** Right-to-left layout direction and chevron mirroring (NSH addition). */
  rtl?: Live<boolean | undefined>;
  /** Extra root style. */
  style?: Live<ViewStyle | undefined>;
}

export function listCellLook(options: ListCellLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const density = () => resolveListCellDensity(read(options.density));
  const metrics = () => LIST_CELL_DENSITIES[density()];
  const interactive = () => !!read(options.interactive);
  const disabled = () => !!read(options.disabled);
  const destructive = () => !!read(options.destructive);
  const wrap = () => !!read(options.wrap);
  const iconSurface = () => read(options.iconSurface) ?? true;
  const rtl = () => !!read(options.rtl);
  const micro = TONE_DURATIONS.micro ?? 110;
  const actionLive = () => interactive() && !disabled();
  const titleLine = () => (wrap() ? round(m().text.base * 1.375) : round(m().text.base * 1.5));
  const descLine = () => (wrap() ? round(m().text.sm * 1.625) : round(m().text.sm * 1.5));

  return {
    get density(): ToneListCellDensity {
      return density();
    },
    get metrics(): ListCellDensityMetrics {
      return metrics();
    },
    /** Row: relative flex row, 12pt gap, density padding, 45% opacity while disabled. */
    get rootStyle(): ViewStyle {
      const d = metrics();
      return {
        position: "relative",
        width: "100%",
        minWidth: 0,
        minHeight: d.minHeight,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingStart: d.paddingHorizontal,
        paddingEnd: d.paddingHorizontal,
        paddingTop: d.paddingVertical,
        paddingBottom: d.paddingVertical,
        direction: rtl() ? "rtl" : "ltr",
        ...(disabled() ? { opacity: 0.45 } : {}),
        ...transitionStyle(axis, "opacity", { durationMs: micro }),
        ...(read(options.style) ?? {}),
      } as ViewStyle;
    },
    /** Stretched absolute action layer below the content (zIndex 0). */
    get actionStyle(): ViewStyle {
      return {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        zIndex: 0,
        ...transitionStyle(axis, "background-color", { durationMs: micro, easing: "out" }),
      } as ViewStyle;
    },
    get actionHoverStyle(): ViewStyle | undefined {
      if (!actionLive()) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get actionActiveStyle(): ViewStyle | undefined {
      if (!actionLive()) return undefined;
      return { backgroundColor: toneColor("tone-bg-active") };
    },
    get actionFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** 32×32 leading tile (subtle fill + 10pt radius when iconSurface is on). */
    get leadingStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: 10,
        width: 32,
        height: 32,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        ...(iconSurface()
          ? {
              borderRadius: m().radii.md,
              backgroundColor: toneColor("tone-bg-subtle"),
            }
          : {}),
      } as ViewStyle;
    },
    /** Flexing text column above the action. */
    get bodyStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: 10,
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: 0,
        paddingVertical: 2,
        flexDirection: "column",
        pointerEvents: "none",
      } as ViewStyle;
    },
    /** Title: 15pt/500, ink (danger ink when destructive), truncated unless wrapped. */
    get titleStyle(): TextStyle {
      return {
        fontSize: m().text.base,
        fontWeight: 500,
        lineHeight: titleLine(),
        color: destructive() ? toneColor("tone-danger-ink") : toneColor("tone-ink"),
        ...(wrap() ? {} : { numberOfLines: 1 }),
      };
    },
    get titleWrapStyle(): ViewStyle {
      return { flexShrink: 1 };
    },
    /** Description: 2pt below the title, 13pt/400 muted, truncated unless wrapped. */
    get descriptionStyle(): TextStyle {
      return {
        marginTop: 2,
        fontSize: m().text.sm,
        fontWeight: 400,
        lineHeight: descLine(),
        color: toneColor("tone-ink-muted"),
        ...(wrap() ? {} : { numberOfLines: 1 }),
      };
    },
    get descriptionWrapStyle(): ViewStyle {
      return { marginTop: 2 };
    },
    /** Value readout: 14pt tabular muted, end-aligned, capped at 140pt (180pt wrapped). */
    get valueStyle(): TextStyle {
      const fontSize = m().text.caption;
      return {
        fontSize,
        lineHeight: round(fontSize * 1.5),
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        maxWidth: wrap() ? 180 : 140,
        textAlign: "end",
        pointerEvents: "none",
        ...(wrap() ? {} : { numberOfLines: 1 }),
      };
    },
    get valueWrapStyle(): ViewStyle {
      return { maxWidth: wrap() ? 180 : 140, flexShrink: 1 };
    },
    /** Trailing cluster: 6pt gap, non-shrinking, above the action. */
    get trailingGroupStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: 10,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        flexShrink: 0,
        pointerEvents: "box-none",
      } as ViewStyle;
    },
    /** Custom trailing slot: keeps pointer events so its controls stay usable. */
    get trailingSlotStyle(): ViewStyle {
      return {
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        pointerEvents: "auto",
      } as ViewStyle;
    },
    /** Chevron tint: faint, turning secondary while the interactive action is hovered. */
    chevronTint(hovered: boolean): string {
      const active = hovered && actionLive();
      return toneColor(active ? "tone-ink-secondary" : "tone-ink-faint");
    },
    /** Chevron layout: 2pt end-ward shift on hover; mirrored in RTL. */
    chevronStyle(hovered: boolean): ViewStyle {
      const active = hovered && actionLive();
      const transform = rtl()
        ? `scaleX(-1)${active ? " translateX(2px)" : ""}`
        : active
          ? "translateX(2px)"
          : "none";
      return {
        flexShrink: 0,
        transform,
        ...transitionStyle(axis, "transform", { durationMs: micro, easing: "out" }),
      } as ViewStyle;
    },
  };
}
