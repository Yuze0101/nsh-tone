/**
 * Hover highlight look: Tone's `ToneHoverHighlight` — a vertical or horizontal
 * list of pressable rows with a shared highlight background that glides
 * between the hovered/focused item and the active item.
 *
 * Root: 2pt-gapped column (full width) or inline row (`align-self:
 * flex-start`, centered), GAP 2pt, direction from RTL. Rows: relative,
 * space-between row with 10pt horizontal padding, 6pt vertical padding, 10pt
 * continuous corners, 10pt gap, pointer cursor and micro color transition;
 * touch hit slop widens the ~35pt row to 44pt. Content cluster (zIndex 1,
 * 8pt gap): an optional 16pt icon (75% opacity, secondary ink → ink);
 * 14pt/400 secondary-ink label truncating to one line (active: 500 ink;
 * hovered/focused: ink) and an optional 13pt muted non-shrinking meta.
 * Highlight: absolute inset-0 pill (10pt corners, pointer-events none, behind
 * content) in `tone-bg-selected` when active else `tone-bg-hover`. The UI
 * moves it with an NSH `sharedElement` spring (`HOVER_HIGHLIGHT_SPRING`,
 * Tone's snappy spring 520/38/0.9); reduced/instant motion places it in
 * place. Pure helpers resolve orientation, role, highlight target id and
 * keyboard navigation (vertical Up/Down, horizontal Left/Right mirrored in
 * RTL, Home/End, wrapping).
 */
import type { TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS } from "../motion";
import {
  focusRing,
  hitSlopFor,
  read,
  toneColor,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export type ToneHoverHighlightOrientation = "vertical" | "horizontal";
export type ToneHoverHighlightRole = "listbox" | "menu" | "group";

export interface HoverHighlightItemState {
  active?: boolean;
  hovered?: boolean;
  highlighted?: boolean;
}

export interface HoverHighlightLookOptions {
  orientation?: Live<ToneHoverHighlightOrientation | undefined>;
  rtl?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** Gap between rows (Tailwind `gap-0.5`). */
export const HOVER_HIGHLIGHT_GAP = 2;
/** Row horizontal padding (`px-2.5`). */
export const HOVER_HIGHLIGHT_PADDING_X = 10;
/** Row vertical padding (`py-1.5`). */
export const HOVER_HIGHLIGHT_PADDING_Y = 6;
/** Gap between icon and label (`gap-2`). */
export const HOVER_HIGHLIGHT_ICON_LABEL_GAP = 8;
/** Gap between content and meta (`gap-2.5`). */
export const HOVER_HIGHLIGHT_META_GAP = 10;
/** Icon opacity (Tailwind `opacity-75`). */
export const HOVER_HIGHLIGHT_ICON_OPACITY = 0.75;
/** Icon box size in points for bundled icon names. */
export const HOVER_HIGHLIGHT_ICON_SIZE = 16;

/** Tone's snappy spring (stiffness 520, damping 38, mass 0.9) for the gliding highlight. */
export const HOVER_HIGHLIGHT_SPRING = { type: "spring", stiffness: 520, damping: 38, mass: 0.9 } as const;

/** Orientation: only `"horizontal"` is horizontal; anything else is vertical. */
export function resolveHoverHighlightOrientation(
  orientation?: string,
): ToneHoverHighlightOrientation {
  return orientation === "horizontal" ? "horizontal" : "vertical";
}

/** ARIA role: `listbox`, `menu` or `group`; anything else is none. */
export function resolveHoverHighlightRole(role?: string): ToneHoverHighlightRole | undefined {
  return role === "listbox" || role === "menu" || role === "group" ? role : undefined;
}

/** Highlight target: the hovered item, else the active item, else none. */
export function resolveHoverHighlightTargetId(
  hoveredId?: string | null,
  activeId?: string | null,
): string | null {
  return hoveredId ?? activeId ?? null;
}

/**
 * Keyboard navigation over `count` rows at `index`: Down/Up vertically (and
 * Right/Left horizontally, swapped in RTL) move with wrapping; Home/End jump
 * to the ends. Returns the next index, or `null` for any other key or an
 * empty/invalid list position.
 */
export function resolveHoverHighlightNextIndex(
  key: string,
  index: number,
  count: number,
  orientation?: ToneHoverHighlightOrientation,
  rtl?: boolean,
): number | null {
  if (!Number.isInteger(count) || count <= 0) return null;
  if (!Number.isInteger(index) || index < 0 || index >= count) return null;
  const horizontal = resolveHoverHighlightOrientation(orientation) === "horizontal";
  const nextKey = horizontal ? (rtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown";
  const prevKey = horizontal ? (rtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp";
  if (key === nextKey) return (index + 1) % count;
  if (key === prevKey) return (index - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

export function hoverHighlightLook(options: HoverHighlightLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const orientation = () => resolveHoverHighlightOrientation(read(options.orientation));
  const rtl = () => !!read(options.rtl);
  const horizontal = () => orientation() === "horizontal";

  return {
    get orientation(): ToneHoverHighlightOrientation {
      return orientation();
    },
    get isRtl(): boolean {
      return rtl();
    },
    /** The shared highlight travels with the sharedElement spring until motion is reduced/instant. */
    get highlightMotion(): boolean {
      return !axis.motion.state().reduced;
    },
    /** List root: 2pt-gapped full-width column or inline start-aligned row. */
    get rootStyle(): ViewStyle {
      const base: ViewStyle = horizontal()
        ? {
            flexDirection: "row",
            alignItems: "center",
            gap: HOVER_HIGHLIGHT_GAP,
            alignSelf: "flex-start",
          }
        : {
            flexDirection: "column",
            gap: HOVER_HIGHLIGHT_GAP,
            width: "100%",
          };
      return {
        direction: rtl() ? "rtl" : "ltr",
        ...base,
        ...(read(options.style) ?? {}),
      } as ViewStyle;
    },
    /** Row: relative, space-between, 10/6pt padding, 10pt continuous corners, pointer cursor.
     * The active row keeps a persistent selected fill while the moving highlight
     * sits on another hovered/focused row (when highlighted itself, the shared
     * highlight paints the selected fill instead so the tint is not doubled). */
    itemStyle(state: HoverHighlightItemState = {}): ViewStyle {
      const metrics = m();
      return {
        position: "relative",
        ...(horizontal() ? {} : { width: "100%" }),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: HOVER_HIGHLIGHT_META_GAP,
        paddingHorizontal: HOVER_HIGHLIGHT_PADDING_X,
        paddingVertical: HOVER_HIGHLIGHT_PADDING_Y,
        borderRadius: metrics.radii.md,
        borderCurve: "continuous",
        cursor: "pointer",
        ...(state.active && !state.highlighted
          ? { backgroundColor: toneColor("tone-bg-selected") }
          : {}),
        ...transitionStyle(axis, "color, background-color, opacity", {
          durationMs: TONE_DURATIONS.micro ?? 110,
          easing: "out",
        }),
      } as ViewStyle;
    },
    /** Touch hit slop widening the row to the 44pt touch floor (none with a pointer). */
    get itemHitSlop(): number | undefined {
      const metrics = m();
      const rowHeight = Math.round(metrics.text.caption * metrics.leadingBody) + HOVER_HIGHLIGHT_PADDING_Y * 2;
      return hitSlopFor(rowHeight, axis);
    },
    get itemFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() } as ViewStyle;
    },
    /** Content cluster over the highlight: 8pt gap, shrinkable, zIndex 1. */
    get contentStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: HOVER_HIGHLIGHT_ICON_LABEL_GAP,
        minWidth: 0,
        flexShrink: 1,
      } as ViewStyle;
    },
    /** Icon wrapper: shrink 0, 75% opacity. */
    get iconStyle(): ViewStyle {
      return {
        flexShrink: 0,
        opacity: HOVER_HIGHLIGHT_ICON_OPACITY,
        alignItems: "center",
        justifyContent: "center",
      } as ViewStyle;
    },
    /** Bundled icon glyph size: 16pt. */
    get iconSize(): number {
      return HOVER_HIGHLIGHT_ICON_SIZE;
    },
    /** Item ink: the active or hovered/focused row uses ink, the rest secondary. */
    itemInk(state: HoverHighlightItemState): string {
      return toneColor(state.active || state.hovered ? "tone-ink" : "tone-ink-secondary");
    },
    /** Bundled icon tint follows the row ink. */
    iconTint(state: HoverHighlightItemState): string {
      return toneColor(state.active || state.hovered ? "tone-ink" : "tone-ink-secondary");
    },
    /** Label: 14pt, 400 secondary → 500 ink when active, ink when hovered/focused, one line truncated. */
    labelStyle(state: HoverHighlightItemState): TextStyle {
      const metrics = m();
      return {
        fontSize: metrics.text.caption,
        fontWeight: state.active ? 500 : 400,
        lineHeight: metrics.text.caption * metrics.leadingBody,
        color: toneColor(state.active || state.hovered ? "tone-ink" : "tone-ink-secondary"),
        numberOfLines: 1,
        textAlign: "start",
        ...transitionStyle(axis, "color"),
      } as TextStyle;
    },
    /** Wrapper for custom JSX labels. */
    get labelWrapStyle(): ViewStyle {
      return { minWidth: 0, flexShrink: 1 } as ViewStyle;
    },
    /** Meta: 13pt muted, non-shrinking, over the highlight. */
    get metaStyle(): TextStyle {
      const metrics = m();
      return {
        position: "relative",
        zIndex: 1,
        flexShrink: 0,
        fontSize: metrics.text.sm,
        lineHeight: metrics.text.sm * metrics.leadingBody,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
      } as TextStyle;
    },
    /** Wrapper for custom JSX meta. */
    get metaWrapStyle(): ViewStyle {
      return { position: "relative", zIndex: 1, flexShrink: 0 } as ViewStyle;
    },
    /** Highlight fill: absolute inset-0, 10pt corners, behind content; selected for the active row, hover otherwise. */
    highlightStyle(active: boolean): ViewStyle {
      return {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 0,
        borderRadius: m().radii.md,
        borderCurve: "continuous",
        backgroundColor: toneColor(active ? "tone-bg-selected" : "tone-bg-hover"),
        pointerEvents: "none",
        ...transitionStyle(axis, "background-color"),
      } as ViewStyle;
    },
  };
}
