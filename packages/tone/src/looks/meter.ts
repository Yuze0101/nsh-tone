/**
 * Meter looks: linear progress track/fill and meter labels (Tone sunk rail,
 * neutral/accent fills, status tones). A ring meter is built with Canvas in
 * the components phase.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";

export type MeterLinearTone = "primary" | "accent" | "success" | "warning" | "danger" | "info" | "ai";

export interface MeterLookOptions {
  height?: Live<number | undefined>;
  tone?: Live<MeterLinearTone | undefined>;
  indeterminate?: Live<boolean | undefined>;
}

function fillColor(tone: MeterLinearTone): string {
  switch (tone) {
    case "primary":
      return toneColor("tone-primary");
    case "accent":
      return toneColor("tone-accent-solid");
    case "success":
    case "warning":
    case "danger":
    case "info":
    case "ai":
      return toneColor(`tone-${tone}-solid`);
  }
}

export function meterTrackStyle(height = 6): ViewStyle {
  return {
    height,
    borderRadius: height / 2,
    backgroundColor: toneColor("tone-bg-muted"),
    overflow: "hidden",
  };
}

export function meterFillStyle(tone: MeterLinearTone = "primary", height = 6): ViewStyle {
  return {
    height,
    borderRadius: height / 2,
    backgroundColor: fillColor(tone),
  };
}

/** Props for `nsh/base` `Progress`: track + indicator styles (base sets width by value). */
export function progressLook(options: MeterLookOptions = {}) {
  const axis = useLookAxis();
  const height = () => read(options.height, 6);
  return {
    get trackStyle(): ViewStyle {
      return meterTrackStyle(height());
    },
    get indicatorStyle(): ViewStyle {
      return {
        ...meterFillStyle(read(options.tone, "primary"), height()),
        ...transitionStyle(axis, "background-color", { durationMs: 180 }),
      };
    },
    get indicatorClass(): string | undefined {
      return read(options.indeterminate)
        ? "w-1/3 animate-pulse motion-reduce:animate-none"
        : undefined;
    },
  };
}

export function meterLabelStyle(): TextStyle {
  const axis = useLookAxis();
  return { fontSize: axis.metrics().text.xs, color: toneColor("tone-ink-muted") };
}

export function meterValueStyle(): TextStyle {
  const axis = useLookAxis();
  return {
    fontSize: axis.metrics().text.xs,
    fontWeight: 500,
    color: toneColor("tone-ink"),
    fontVariant: ["tabular-nums"],
  };
}

export type SliderTone = "accent" | "primary";

export interface SliderLookOptions {
  tone?: Live<SliderTone | undefined>;
  invalid?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  orientation?: Live<"horizontal" | "vertical" | undefined>;
}

/**
 * Slider look for `nsh/base` `Slider`: 6pt pill rail (switch-track), accent /
 * primary / danger range fill, 18pt matte thumb with token border classes and
 * dragging scale, 28pt pointer / 44pt touch track hit area.
 */
export function sliderLook(options: SliderLookOptions = {}) {
  const axis = useLookAxis();
  const tone = () => (read(options.tone) ?? "accent") as SliderTone;
  const invalid = () => !!read(options.invalid);
  const vertical = () => read(options.orientation) === "vertical";
  const fillColor = () =>
    invalid() ? toneColor("tone-danger-solid") : toneColor(tone() === "primary" ? "tone-primary" : "tone-accent");
  return {
    get trackStyle(): ViewStyle {
      return {
        height: vertical() ? undefined : axis.pointer ? 28 : 44,
        width: vertical() ? (axis.pointer ? 28 : 44) : undefined,
        justifyContent: "center",
        alignItems: "center",
      };
    },
    get indicatorStyle(): ViewStyle {
      return {
        height: vertical() ? "100%" : 6,
        width: vertical() ? 6 : "100%",
        borderRadius: 3,
        backgroundColor: toneColor("tone-switch-track"),
        boxShadow: toneFinishes().elevation.inputTrough,
      };
    },
    get rangeStyle(): ViewStyle {
      return {
        borderRadius: 3,
        backgroundColor: fillColor(),
        ...transitionStyle(axis, "background-color", { durationMs: 110 }),
      };
    },
    get thumbStyle(): ViewStyle {
      return {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 1,
        backgroundColor: toneColor("tone-neutral-0"),
        boxShadow: toneFinishes().elevation.shadowXs,
        ...transitionStyle(axis, "transform, box-shadow", { durationMs: 230 }),
      };
    },
    get thumbClass(): string {
      return "border-tone-border-control hover:border-tone-border-hover focus-visible:border-tone-control-accent data-dragging:scale-[1.15]";
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get state(): ViewStyle {
      return {
        opacity: read(options.disabled) ? 0.45 : 1,
      };
    },
  };
}

export type MeterGaugeTone =
  | "neutral"
  | "accent"
  | "info"
  | "success"
  | "warning"
  | "destructive"
  | "ai";

const GAUGE_FILL: Record<MeterGaugeTone, string> = {
  neutral: "tone-primary",
  accent: "tone-accent",
  info: "tone-info",
  success: "tone-success",
  warning: "tone-warning",
  destructive: "tone-danger",
  ai: "tone-primary",
};

export function meterGaugeFill(tone: MeterGaugeTone): string {
  return toneColor(GAUGE_FILL[tone] ?? GAUGE_FILL.neutral);
}

export const METER_GAUGE_HEIGHTS: Record<"sm" | "md" | "lg", number> = { sm: 6, md: 10, lg: 14 };

export interface MeterGaugeLookOptions {
  style?: Live<ViewStyle | undefined>;
}

/**
 * Tone's scalar meter gauge: full-width stack (gap 6), header row (13pt/500
 * ink-secondary label, 13pt/600 ink tabular value), pill track (`tone-bg-muted`,
 * 6 / 10 / 14pt; 6pt corners when segmented), tone fill (`tone-primary`,
 * `tone-accent`, `tone-info`, `tone-success`, `tone-warning`, `tone-danger`,
 * `tone-primary` for ai) with a 220ms width/colour transition, 2pt threshold
 * ticks extending ±3pt beyond the track, and a right-aligned wrapped legend.
 */
export function meterGaugeLook(options: MeterGaugeLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const radius = (segments: number) => (segments > 0 ? m.radii.sm : 9999);

  return {
    get rootStyle(): ViewStyle {
      return {
        width: "100%",
        minWidth: 0,
        gap: 6,
        ...(read(options.style) ?? {}),
      };
    },
    get headerStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 };
    },
    get labelStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink-secondary"),
        flexShrink: 1,
        numberOfLines: 1,
      };
    },
    get valueStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 600,
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
        flexShrink: 0,
        numberOfLines: 1,
      };
    },
    get trackWrapStyle(): ViewStyle {
      return { position: "relative", width: "100%" };
    },
    trackStyle(height: number, segments: number): ViewStyle {
      return {
        width: "100%",
        height,
        borderRadius: radius(segments),
        backgroundColor: toneColor("tone-bg-muted"),
        overflow: "hidden",
      };
    },
    indicatorStyle(height: number, tone: MeterGaugeTone, segments: number, ratio: number): ViewStyle {
      return {
        height,
        width: "100%",
        borderRadius: radius(segments),
        backgroundColor: meterGaugeFill(tone),
        transform: `scaleX(${Math.max(0, Math.min(1, ratio))})`,
        transformOrigin: "left center",
        ...transitionStyle(axis, "transform, background-color", { durationMs: 220 }),
      };
    },
    get ticksStyle(): ViewStyle {
      return { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, pointerEvents: "none" };
    },
    tickStyle(pct: number, tone: MeterGaugeTone): ViewStyle {
      return {
        position: "absolute",
        left: `${pct}%`,
        top: -3,
        bottom: -3,
        width: 2,
        borderRadius: 9999,
        backgroundColor: meterGaugeFill(tone),
        transform: "translateX(-50%)",
      };
    },
    get legendStyle(): ViewStyle {
      return { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "flex-end", gap: 12 };
    },
    get legendItemStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 4 };
    },
    legendSwatchStyle(tone: MeterGaugeTone): ViewStyle {
      return { width: 2, height: 10, borderRadius: 9999, backgroundColor: meterGaugeFill(tone), flexShrink: 0 };
    },
    get legendTextStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
  };
}
