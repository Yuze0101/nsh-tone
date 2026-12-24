/**
 * Toolbar look: Tone's bar of controls (formatting, transport, vertical
 * palette). The `nsh/base` Toolbar owns roving focus, arrow keys and
 * toolbar/group semantics; this layer supplies the bar surface, padding,
 * gaps, group layout and hairline rules.
 *
 * Variants: `raised` (default paper + hairline + shadowXs), `outline`
 * (paper + strong hairline, no shadow), `ghost` (no surface or border,
 * padding/gap only). Sizes sm / md / lg scale padding (3 / 4 / 6pt), gaps
 * (2 / 4 / 6pt) and rules (16 / 20 / 24pt vertical, 1px horizontal).
 */
import type { ViewStyle } from "nsh";
import { read, toneColor, toneFinishes, useLookAxis, type Live } from "./common";

export type ToneToolbarVariant = "raised" | "outline" | "ghost";
export type ToneToolbarSize = "sm" | "md" | "lg";
export type ToneToolbarOrientation = "horizontal" | "vertical";

export interface ToolbarLookOptions {
  variant?: Live<ToneToolbarVariant | undefined>;
  size?: Live<ToneToolbarSize | undefined>;
  /** Bar axis (fixed when the bar is made, like `nsh/base`'s `axis`). */
  orientation?: ToneToolbarOrientation;
  /** Stretch across the parent instead of hugging its content. */
  fullWidth?: boolean;
  /** Let horizontal items wrap onto rows. */
  wrap?: boolean;
  /** More style, over the look's. */
  style?: Live<ViewStyle | undefined>;
}

/** Props spreadable on `nsh/base` `Toolbar` (its `style`). */
export function toolbarLook(options: ToolbarLookOptions = {}) {
  const axis = useLookAxis();
  return {
    get style(): ViewStyle {
      const variant = (read(options.variant) ?? "raised") as ToneToolbarVariant;
      const size = (read(options.size) ?? "md") as ToneToolbarSize;
      const vertical = (options.orientation ?? "horizontal") === "vertical";
      const m = axis.metrics();
      const padding = size === "sm" ? 3 : size === "lg" ? 6 : 4;
      const gap = size === "sm" ? 2 : size === "lg" ? 6 : 4;
      const ghost = variant === "ghost";
      return {
        flexDirection: vertical ? "column" : "row",
        flexWrap: vertical ? "nowrap" : options.wrap ? "wrap" : "nowrap",
        alignItems: vertical ? "stretch" : "center",
        alignSelf: options.fullWidth ? "stretch" : "flex-start",
        padding,
        gap,
        borderRadius: m.radii.md,
        borderCurve: "continuous" as const,
        ...(ghost
          ? {}
          : {
              backgroundColor: toneColor("tone-bg-surface"),
              borderWidth: 1,
              borderColor: toneColor(variant === "outline" ? "tone-border-strong" : "tone-border"),
              ...(variant === "raised" ? { boxShadow: toneFinishes().elevation.shadowXs } : {}),
            }),
        ...read(options.style),
      } as ViewStyle;
    },
  };
}

export interface ToolbarGroupLookOptions {
  orientation?: ToneToolbarOrientation;
  gap?: Live<number | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** A run of related controls: row or column, centered (row) or stretched (column). */
export function toolbarGroupLook(options: ToolbarGroupLookOptions = {}) {
  return {
    get style(): ViewStyle {
      const vertical = options.orientation === "vertical";
      return {
        flexDirection: vertical ? "column" : "row",
        alignItems: vertical ? "stretch" : "center",
        gap: read(options.gap) ?? 2,
        ...read(options.style),
      } as ViewStyle;
    },
  };
}

export type ToneToolbarSeparatorOrientation = "vertical" | "horizontal";
export type ToneToolbarSeparatorSize = "sm" | "md" | "lg";

export interface ToolbarSeparatorLookOptions {
  /** Line direction: `vertical` (default) between items in a horizontal bar; `horizontal` in a vertical one. */
  orientation?: Live<ToneToolbarSeparatorOrientation | undefined>;
  size?: Live<ToneToolbarSeparatorSize | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** Hairline rules inside a toolbar, in `tone-border`. */
export function toolbarSeparatorLook(options: ToolbarSeparatorLookOptions = {}) {
  return {
    get style(): ViewStyle {
      const orientation = (read(options.orientation) ?? "vertical") as ToneToolbarSeparatorOrientation;
      const size = (read(options.size) ?? "md") as ToneToolbarSeparatorSize;
      const length = size === "sm" ? 16 : size === "lg" ? 24 : 20;
      const base: ViewStyle = {
        backgroundColor: toneColor("tone-border"),
        borderRadius: 1,
        flexShrink: 0,
      };
      return {
        ...base,
        ...(orientation === "vertical"
          ? { width: 1, height: length, alignSelf: "center" }
          : { height: 1, alignSelf: "stretch" }),
        ...read(options.style),
      } as ViewStyle;
    },
  };
}
