/**
 * Meter looks: linear progress track/fill and meter labels (Tone sunk rail,
 * neutral/accent fills, status tones). A ring meter is built with Canvas in
 * the components phase.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, transitionStyle, useLookAxis, type Live } from "./common";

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
      return read(options.indeterminate) ? "w-1/3" : undefined;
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
