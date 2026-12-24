/**
 * Meter looks: linear progress track/fill and meter labels (Tone sunk rail,
 * neutral/accent fills, status tones). A ring meter is built with Canvas in
 * the components phase.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";

export type ToneMeterTone = "primary" | "accent" | "success" | "warning" | "danger" | "info" | "ai";

export interface MeterLookOptions {
  height?: Live<number | undefined>;
  tone?: Live<ToneMeterTone | undefined>;
  indeterminate?: Live<boolean | undefined>;
}

function fillColor(tone: ToneMeterTone): string {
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

export function meterFillStyle(tone: ToneMeterTone = "primary", height = 6): ViewStyle {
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
