/**
 * Overlay looks: backdrop, popover, tooltip, dialog card, sheet panel, toast,
 * alert/notice. Tone is solid-first: overlays use the popover/card paper with
 * a hairline edge and a matte shadow; media-only glass stays opt-in.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { toneColor, toneFinishes, useLookAxis, type Live } from "./common";

export function backdropStyle(): ViewStyle {
  return { backgroundColor: toneColor("tone-scrim") };
}

export interface PopoverLookOptions {
  compact?: boolean;
  width?: number;
  style?: Live<ViewStyle | undefined>;
}

export function popoverLook(options: PopoverLookOptions = {}): ViewStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  const extra = options.style ? (typeof options.style === "function" ? options.style() : options.style) : undefined;
  return {
    backgroundColor: toneColor("tone-bg-popover"),
    borderColor: toneColor("tone-border"),
    borderWidth: 1,
    borderRadius: m.radii.md,
    borderCurve: "continuous",
    padding: options.compact ? 12 : axis.pointer ? 14 : 16,
    gap: options.compact ? 4 : 8,
    width: options.width,
    boxShadow: toneFinishes().elevation.shadowPopover,
    ...extra,
  };
}

/** A popover's title: 13pt semibold ink. */
export function popoverTitleStyle(): TextStyle {
  const axis = useLookAxis();
  return { fontSize: axis.metrics().text.sm, fontWeight: 600, color: toneColor("tone-ink") };
}

/** A popover's description under its title: 12pt muted. */
export function popoverDescriptionStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.xs,
    color: toneColor("tone-ink-muted"),
    lineHeight: axis.metrics().text.xs * axis.metrics().leadingBody,
  };
}

export function tooltipLook(options: { rich?: boolean } = {}): ViewStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  return {
    backgroundColor: toneColor("tone-bg-popover"),
    borderColor: toneColor("tone-border"),
    borderWidth: 1,
    borderRadius: m.radii.sm,
    borderCurve: "continuous",
    flexDirection: options.rich ? "column" : "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: options.rich ? 10 : 4,
    boxShadow: toneFinishes().elevation.shadowMd,
  };
}

export function tooltipText(): TextStyle {
  const axis = useLookAxis();
  return { fontSize: axis.metrics().text.xs, color: toneColor("popover-foreground") };
}

export function tooltipNote(): TextStyle {
  const axis = useLookAxis();
  return { fontSize: axis.metrics().text.xs, color: toneColor("tone-ink-muted") };
}

export function dialogCard(options: { width?: number } = {}): ViewStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  return {
    backgroundColor: toneColor("tone-bg-popover"),
    borderColor: toneColor("tone-border"),
    borderWidth: 1,
    borderRadius: m.radii.lg,
    borderCurve: "continuous",
    padding: m.cardP,
    gap: m.gapField,
    width: options.width,
    boxShadow: toneFinishes().elevation.shadowLg,
  };
}

export function dialogTitleStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.lg,
    fontWeight: 600,
    color: toneColor("tone-ink"),
    letterSpacing: -0.015 * axis.metrics().text.lg,
  };
}

export function dialogTextStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.sm,
    color: toneColor("tone-ink-secondary"),
    lineHeight: axis.metrics().text.sm * axis.metrics().leadingBody,
  };
}

export type ToneSheetSide = "bottom" | "top" | "left" | "right";

export function sheetPanelStyle(side: ToneSheetSide = "bottom"): ViewStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  const vertical = side === "bottom" || side === "top";
  const radius = vertical
    ? {
        borderTopLeftRadius: side === "bottom" ? m.radii.lg : 0,
        borderTopRightRadius: side === "bottom" ? m.radii.lg : 0,
        borderBottomLeftRadius: side === "top" ? m.radii.lg : 0,
        borderBottomRightRadius: side === "top" ? m.radii.lg : 0,
      }
    : {
        borderTopLeftRadius: side === "right" ? m.radii.lg : 0,
        borderBottomLeftRadius: side === "right" ? m.radii.lg : 0,
        borderTopRightRadius: side === "left" ? m.radii.lg : 0,
        borderBottomRightRadius: side === "left" ? m.radii.lg : 0,
      };
  return {
    backgroundColor: toneColor("tone-bg-popover"),
    borderColor: toneColor("tone-border"),
    borderWidth: 1,
    ...radius,
    borderCurve: "continuous",
    padding: 16,
    gap: 12,
    boxShadow: toneFinishes().elevation.shadowPopover,
  };
}

/** The grabber's pill at the top of a bottom sheet (Tone handle). */
export function sheetGrabberStyle(): ViewStyle {
  return {
    width: 36,
    height: 5,
    borderRadius: 3,
    alignSelf: "center",
    backgroundColor: toneColor("tone-border-strong"),
  };
}

/** The grabber's touch and accessibility area around the pill. */
export function sheetGrabberHitStyle(): ViewStyle {
  return {
    alignSelf: "center",
    paddingVertical: 8,
    paddingHorizontal: 32,
    alignItems: "center",
    justifyContent: "center",
  };
}

export function toastLook(): ViewStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  return {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: m.radii.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: toneColor("tone-border"),
    backgroundColor: toneColor("tone-bg-popover"),
    boxShadow: toneFinishes().elevation.shadowPopover,
  };
}

export type ToneToastKind = "neutral" | "success" | "warning" | "danger" | "info" | "loading";

/** Leading icon slot of a toast: a fixed square that keeps the row aligned. */
export function toastIconBoxStyle(): ViewStyle {
  return {
    width: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  };
}

/** Icon tint per toast kind (semantic ink tokens; neutral uses muted ink). */
export function toastKindTint(kind: ToneToastKind = "neutral"): string {
  switch (kind) {
    case "success":
      return toneColor("tone-success-ink");
    case "warning":
      return toneColor("tone-warning");
    case "danger":
      return toneColor("tone-danger");
    case "info":
      return toneColor("tone-info-ink");
    case "loading":
    case "neutral":
    default:
      return toneColor("tone-ink-muted");
  }
}

export function toastTitle(): TextStyle {
  const axis = useLookAxis();
  return { fontSize: axis.metrics().text.sm, fontWeight: 600, color: toneColor("tone-ink") };
}

export function toastText(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.xs,
    color: toneColor("tone-ink-muted"),
    fontVariant: ["tabular-nums"],
  };
}

export type ToneNoticeTone = "neutral" | "success" | "warning" | "danger" | "info" | "ai";

/** Inline notice surface (Tone `.tone-alert-surface`: calm neutral paper, semantic border only). */
export function noticeLook(tone: ToneNoticeTone = "neutral"): ViewStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  return {
    backgroundColor: toneColor("tone-bg-subtle"),
    borderColor: toneColor(tone === "neutral" ? "tone-border" : `tone-${tone}-border`),
    borderWidth: 1,
    borderRadius: m.radii.lg,
    borderCurve: "continuous",
    padding: 12,
    gap: 6,
  };
}
