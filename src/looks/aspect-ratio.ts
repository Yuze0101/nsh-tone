/**
 * Aspect ratio look: Tone's `ToneAspectRatio` frame on NSH View.
 *
 * A full-width, shrinkable (`min-width: 0`) relative frame with native
 * `aspectRatio` (width ÷ height) and `overflow: hidden`; optional rounded
 * corners map to Tone's radius ladder (`sm` 6, `md` 10, `lg` 16, `xl` 22)
 * and `style` merges last (so callers can add borders, backgrounds or
 * override the ratio). `ratio` defaults to 16/9 and falls back to 16/9
 * for non-finite or non-positive values. NSH has no descendant selectors,
 * so Tone's `fit` sugar is exposed as `aspectRatioFitStyle(fit)` for the
 * direct Image/Video child's style instead of restyling children from
 * the frame.
 */
import type { ImageStyle, ViewStyle } from "nsh";
import { read, useLookAxis, type Live } from "./common";

export type ToneAspectRatioRounded = "none" | "sm" | "md" | "lg" | "xl";
export type ToneAspectRatioFit = "cover" | "contain";

export const DEFAULT_ASPECT_RATIO = 16 / 9;

/** Tone's safe ratio: finite and positive, otherwise 16/9. */
export function safeAspectRatio(ratio: number | undefined): number {
  return typeof ratio === "number" && Number.isFinite(ratio) && ratio > 0
    ? ratio
    : DEFAULT_ASPECT_RATIO;
}

/** Fill style for a direct Image/Video child inside an aspect frame. */
export function aspectRatioFitStyle(fit: ToneAspectRatioFit): ImageStyle {
  return {
    width: "100%",
    height: "100%",
    objectFit: fit === "contain" ? "contain" : "cover",
  };
}

export interface AspectRatioLookOptions {
  /** Width divided by height; default 16/9, invalid values fall back to 16/9. */
  ratio?: Live<number | undefined>;
  rounded?: Live<ToneAspectRatioRounded | undefined>;
  /** More style (border, background, margin, ratio override), over the look's. */
  style?: Live<ViewStyle | undefined>;
}

export function aspectRatioLook(options: AspectRatioLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const rounded = (): ToneAspectRatioRounded =>
    (read(options.rounded, "none") ?? "none") as ToneAspectRatioRounded;

  return {
    get rootStyle(): ViewStyle {
      const r = rounded();
      const radius =
        r === "sm"
          ? m().radii.sm
          : r === "md"
            ? m().radii.md
            : r === "lg"
              ? m().radii.lg
              : r === "xl"
                ? m().radii.xl
                : undefined;
      const base: ViewStyle = {
        position: "relative",
        width: "100%",
        minWidth: 0,
        overflow: "hidden",
        aspectRatio: safeAspectRatio(read(options.ratio)),
        ...(radius !== undefined ? { borderRadius: radius } : {}),
      };
      return { ...base, ...(read(options.style) ?? {}) };
    },
  };
}
