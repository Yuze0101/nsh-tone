/**
 * Preset tile looks: Tone's tactile squircle preset tile (`TonePresetTile`)
 * and its 2/3/4-column radiogroup grid (`TonePresetTileGroup`).
 *
 * The tile is a 72pt-minimum centered stack (icon, 14pt/500 label, optional
 * 13pt tabular meta) on a `tone-bg-subtle` tile with a 1pt border and 16pt
 * corners. Active tiles raise a `tone-bg-surface` overlay with `shadowXs`
 * (Tone's thumb shadow) and a `tone-border-strong` edge; idle tiles hover to
 * `tone-bg-surface` + `tone-border-hover` with ink icon/label. The active
 * icon carries the `neutral` / `accent` / `warm` tone tint and pulses once
 * when the active state changes in full motion (no scale in reduced/instant).
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  focusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export type PresetTileTone = "neutral" | "accent" | "warm";

export interface PresetTileLookOptions {
  active?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Pointer is over the tile (ignored while active or disabled). */
  hovered?: Live<boolean | undefined>;
  tone?: Live<PresetTileTone | undefined>;
  /** Fill the grid cell: `flexGrow 1` inside a group row. */
  grow?: Live<boolean | undefined>;
  /** Icon pulse scale (1 at rest; 0.88 → 1.1 → 1 after activation). */
  pulse?: Live<number | undefined>;
  /** Extra root style merged last (layout, flex, width). */
  style?: Live<ViewStyle | undefined>;
}

function round(n: number, digits = 2): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export function presetTileLook(options: PresetTileLookOptions = {}) {
  const axis = useLookAxis();
  const active = () => !!read(options.active);
  const disabled = () => !!read(options.disabled);
  const hovered = () => !!read(options.hovered) && !active() && !disabled();
  const tone = () => (read(options.tone) ?? "neutral") as PresetTileTone;
  const grow = () => !!read(options.grow);
  const m = () => axis.metrics();

  const tintToken = () => {
    if (active()) {
      return tone() === "warm" ? "tone-spectrum-warm" : tone() === "accent" ? "tone-accent" : "tone-ink";
    }
    if (hovered()) return "tone-ink";
    return "tone-ink-muted";
  };

  return {
    get style(): ViewStyle {
      const metrics = m();
      return {
        position: "relative",
        minHeight: 72,
        minWidth: 0,
        overflow: "hidden",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 12,
        borderRadius: metrics.radii.lg,
        borderWidth: 1,
        borderCurve: "continuous",
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
        ...(grow() ? { flexGrow: 1, flexShrink: 1 } : {}),
        ...transitionStyle(axis, "transform, background-color, border-color, box-shadow"),
        ...read(options.style),
      } as ViewStyle;
    },
    get checkedStyle(): ViewStyle {
      return {
        borderColor: toneColor("tone-border-strong"),
        backgroundColor: toneColor("tone-bg-subtle"),
      };
    },
    get hoverStyle(): ViewStyle | undefined {
      if (active() || disabled()) return undefined;
      return {
        borderColor: toneColor("tone-border-hover"),
        backgroundColor: toneColor("tone-bg-surface"),
      };
    },
    get activeStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { scale: 0.99 };
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get overlayStyle(): ViewStyle {
      const metrics = m();
      const state = axis.motion.state();
      const on = active();
      const base: ViewStyle = {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        pointerEvents: "none",
        borderRadius: metrics.radii.lg,
        backgroundColor: toneColor("tone-bg-surface"),
        boxShadow: toneFinishes().elevation.shadowXs,
        opacity: on ? 1 : 0,
      };
      if (state.reduced) {
        return {
          ...base,
          scale: 1,
          ...transitionStyle(axis, "opacity", { durationMs: 120, easing: "out" }),
        };
      }
      return {
        ...base,
        scale: on ? 1 : 0.95,
        ...transitionStyle(
          axis,
          "opacity, transform",
          on
            ? { spring: "tactile", durationMs: 290 }
            : { durationMs: 120, easing: "exit" }
        ),
      };
    },
    get motionReduced(): boolean {
      return axis.motion.state().reduced;
    },
    get iconStyle(): ViewStyle {
      return {
        position: "relative",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        scale: read(options.pulse) ?? 1,
        ...transitionStyle(axis, "transform", { durationMs: 220, easing: "out" }),
      };
    },
    get iconTint(): string {
      return toneColor(tintToken());
    },
    get labelStyle(): TextStyle {
      const metrics = m();
      return {
        maxWidth: "100%",
        textAlign: "center",
        numberOfLines: 1,
        fontSize: metrics.text.caption,
        fontWeight: 500,
        lineHeight: round(metrics.text.caption * 1.22),
        color: toneColor(active() || hovered() ? "tone-ink" : "tone-ink-secondary"),
      };
    },
    get metaStyle(): TextStyle {
      const metrics = m();
      return {
        maxWidth: "100%",
        textAlign: "center",
        numberOfLines: 1,
        fontSize: metrics.text.sm,
        lineHeight: metrics.text.sm,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
  };
}

/** Layout for the preset grid: rows of `columns` equal cells with 8pt gaps. */
export function presetTileGroupLook() {
  const axis = useLookAxis();
  return {
    get gridStyle(): ViewStyle {
      return { width: "100%", minWidth: 0, flexDirection: "column", gap: 8 };
    },
    get rowStyle(): ViewStyle {
      return { width: "100%", minWidth: 0, flexDirection: "row", alignItems: "stretch", gap: 8 };
    },
    get cellStyle(): ViewStyle {
      return { flexGrow: 1, flexBasis: 0, minWidth: 0, flexDirection: "column" };
    },
    get class(): string {
      return axis.pointer ? "" : "select-none";
    },
  };
}
