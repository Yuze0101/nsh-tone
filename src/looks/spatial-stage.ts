/**
 * Spatial stage look: `ToneSpatialStage` and `ToneSpatialPin` (catalog
 * "Spatial Stage" 空间舞台, registry item `glass`, source module `glass.tsx`).
 *
 * `ToneSpatialStage` is the pure-neutral studio stage: a clipped, rounded
 * (`radii.xl` 22pt continuous corners) container filled with the `stage`
 * paper token (`#f4f4f5` light / `#222225` dark), a 1pt `tone-border` edge
 * and relative positioning for absolutely placed pins. `showFrame` or
 * `frameMarks` adds the architectural corner registration marks and the soft
 * elevation (`shadowSoft`): eight 11pt × 1pt bars (one horizontal and one
 * vertical at each corner, inset 0, above the content at z 10, non-interactive,
 * hidden from accessibility) in `tone-stage-frame-mark` (`rgba(9,9,11,0.16)`
 * light / `rgba(255,255,255,0.2)` dark). `ambient` (`none` / `warm` / `cool`
 * / `neutral` (default) / `prism`) is accepted for API parity: Tone's source
 * only emits `data-ambient` and keeps the stage surface pure neutral, so no
 * glow is drawn; the deprecated `ambientIntensity` and `ambientPosition` are
 * accepted and ignored the same way.
 *
 * `ToneSpatialPin` is a floating glass callout pin anchored at `(x, y)` given
 * as percentages (numbers become `${n}%`, strings pass through), centred on
 * the point (`translate: -50% -50%`). Floating paper (`popover` fill, 1pt
 * `tone-border`, popover shadow), `radii.md` (10) corners, 10×4pt padding,
 * 6pt gap, 13pt/500 ink label, an optional leading 12pt `crosshair` glyph
 * (stroke 1.5 absolute; `muted` when idle → `accent-ink` when active; custom
 * icon nodes tint to `secondary`; `icon={null}` omits it). `active` switches
 * the edge to `tone-accent` and adds a 2pt `tone-ring` halo after the popover
 * shadow. It is an interactive glass button (hover glint 0.55, press glow 1
 * and 0.98 press scale), focus ring, and `hitSlop` to the 44pt touch target
 * on touch platforms.
 */
import { colorScheme, type TextStyle, type ViewStyle } from "nsh";
import { toneFinishes } from "../finishes";
import { focusRing, hitSlopFor, read, toneColor, useLookAxis, type Live } from "./common";
import { TONE_DURATIONS, TONE_EASINGS } from "../motion";
import { glassGlintBackground, type GlassGlintState } from "./glass";

export type ToneSpatialAmbient = "none" | "warm" | "cool" | "neutral" | "prism";
export type ToneSpatialAmbientIntensity = "subtle" | "regular" | "strong" | number;
export type SpatialCorner = "top-left" | "top-right" | "bottom-left" | "bottom-right";
export type SpatialMarkAxis = "horizontal" | "vertical";

export interface SpatialStageLookOptions {
  ambient?: Live<ToneSpatialAmbient | undefined>;
  ambientIntensity?: Live<ToneSpatialAmbientIntensity | undefined>;
  ambientPosition?: Live<string | undefined>;
  showFrame?: Live<boolean | undefined>;
  frameMarks?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export interface SpatialPinLookOptions {
  active?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** Ambient effect values. */
export const SPATIAL_STAGE_AMBIENTS: ReadonlyArray<ToneSpatialAmbient> = ["none", "warm", "cool", "neutral", "prism"];
/** Default ambient value (Tone source default `neutral`). */
export const SPATIAL_STAGE_DEFAULT_AMBIENT: ToneSpatialAmbient = "neutral";
/** Corner registration mark geometry: 11pt arms, 1pt thick (Tone `.tone-stage-frame::before`). */
export const SPATIAL_STAGE_MARK_ARM = 11;
export const SPATIAL_STAGE_MARK_THICKNESS = 1;
/** Stage frame layer stacking: `z-index: 1` above content, non-interactive. */
export const SPATIAL_STAGE_FRAME_Z = 1;
/** Pin: 10×4pt padding, 6pt gap, `radii.md` 10pt corners, 1pt edge, 2pt active ring, 12pt glyph. */
export const SPATIAL_PIN_PAD_X = 10;
export const SPATIAL_PIN_PAD_Y = 4;
export const SPATIAL_PIN_GAP = 6;
export const SPATIAL_PIN_BORDER_WIDTH = 1;
export const SPATIAL_PIN_ICON = 12;
export const SPATIAL_PIN_RING_WIDTH = 2;
export const SPATIAL_PIN_HEIGHT = 28;
export const SPATIAL_PIN_CORNERS: ReadonlyArray<SpatialCorner> = ["top-left", "top-right", "bottom-left", "bottom-right"];

/** Normalizes an ambient value to the known set (unknown / undefined → `neutral`). */
export function resolveSpatialAmbient(ambient?: string): ToneSpatialAmbient {
  return ambient === "none" || ambient === "warm" || ambient === "cool" || ambient === "prism" || ambient === "neutral"
    ? ambient
    : SPATIAL_STAGE_DEFAULT_AMBIENT;
}

/** Whether the frame layer is drawn (`showFrame` or `frameMarks`; both add the frame and soft shadow). */
export function shouldShowSpatialFrame(showFrame: boolean | undefined, frameMarks: boolean | undefined): boolean {
  return !!showFrame || !!frameMarks;
}

/** Per-mille position as a CSS percentage string; numbers append `%`, strings pass through unchanged. */
export function resolveSpatialPinCoord(value: number | string): string {
  return typeof value === "number" ? `${value}%` : value;
}

/** Leading icon policy: `none` when `icon === null`, `custom` for a node, else the default `crosshair`. */
export function resolveSpatialPinIconKind(icon: unknown): "none" | "custom" | "crosshair" {
  if (icon === null) return "none";
  if (icon !== undefined) return "custom";
  return "crosshair";
}

/** Accessible name: explicit `ariaLabel` when given, else a string `label` / `children` text. */
export function resolveSpatialPinLabel(
  ariaLabel: string | undefined,
  label: string | undefined,
  children: string | undefined,
): string | undefined {
  if (ariaLabel !== undefined && ariaLabel.length > 0) return ariaLabel;
  if (typeof label === "string" && label.length > 0) return label;
  if (typeof children === "string" && children.length > 0) return children;
  return undefined;
}

/** Corner bar rectangle for the registration-mark layer (corner + horizontal/vertical arm). */
export function spatialFrameMarkStyle(corner: SpatialCorner, axis: SpatialMarkAxis): ViewStyle {
  const horizontal = axis === "horizontal";
  const size: ViewStyle = horizontal
    ? { width: SPATIAL_STAGE_MARK_ARM, height: SPATIAL_STAGE_MARK_THICKNESS }
    : { width: SPATIAL_STAGE_MARK_THICKNESS, height: SPATIAL_STAGE_MARK_ARM };
  const top = corner === "top-left" || corner === "top-right";
  const left = corner === "top-left" || corner === "bottom-left";
  return {
    position: "absolute",
    ...(top ? { top: 0 } : { bottom: 0 }),
    ...(left ? { left: 0 } : { right: 0 }),
    ...size,
    backgroundColor: toneColor("tone-stage-frame-mark"),
  };
}

/** Reactive stage look. */
export function spatialStageLook(options: SpatialStageLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const ambient = (): ToneSpatialAmbient => resolveSpatialAmbient(read(options.ambient));
  const showFrame = (): boolean => !!read(options.showFrame, false);
  const frameMarks = (): boolean => !!read(options.frameMarks, false);
  const framed = (): boolean => shouldShowSpatialFrame(showFrame(), frameMarks());

  return {
    get ambient(): ToneSpatialAmbient {
      return ambient();
    },
    get showFrame(): boolean {
      return showFrame();
    },
    get frameMarks(): boolean {
      return frameMarks();
    },
    /** Whether the frame layer and soft shadow are on (`showFrame || frameMarks`). */
    get framed(): boolean {
      return framed();
    },
    /** Legacy ambient intensity (deprecated no-op, echoed for parity). */
    get ambientIntensity(): ToneSpatialAmbientIntensity | undefined {
      return read(options.ambientIntensity);
    },
    /** Legacy ambient position (deprecated no-op, echoed for parity). */
    get ambientPosition(): string | undefined {
      return read(options.ambientPosition);
    },
    /** Stage surface: pure-neutral `stage` fill, 1pt `tone-border`, `radii.xl` continuous corners, clipped, relative; frame adds `shadowSoft`; extra style last. */
    get stageStyle(): ViewStyle {
      const metrics = m();
      return {
        position: "relative",
        overflow: "hidden",
        borderRadius: metrics.radii.xl,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-stage"),
        ...(framed() ? { boxShadow: toneFinishes().elevation.shadowSoft } : {}),
        ...(read(options.style) ?? {}),
      };
    },
    /** Frame marks layer: absolute fill, z 1 above the content, never takes pointers. */
    get frameLayerStyle(): ViewStyle {
      return {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        zIndex: SPATIAL_STAGE_FRAME_Z,
        pointerEvents: "none",
      };
    },
    /** One corner bar: arm 11pt × 1pt at the corner, `tone-stage-frame-mark`. */
    markStyle(corner: SpatialCorner, axis: SpatialMarkAxis): ViewStyle {
      return spatialFrameMarkStyle(corner, axis);
    },
  };
}

/** Reactive pin look. */
export function spatialPinLook(options: SpatialPinLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const active = () => !!read(options.active, false);

  return {
    axis,
    get active(): boolean {
      return active();
    },
    /** Pin surface: floating paper, `radii.md` corners, 1pt border, popover shadow; active = accent edge + 2pt `tone-ring` halo; extra style last. */
    get pinStyle(): ViewStyle {
      const isActive = active();
      const baseShadow = toneFinishes().elevation.shadowPopover;
      return {
        backgroundColor: toneColor("tone-bg-popover"),
        borderColor: toneColor(isActive ? "tone-accent" : colorScheme() === "dark" ? "tone-border-strong" : "tone-border"),
        borderWidth: SPATIAL_PIN_BORDER_WIDTH,
        borderRadius: m().radii.md,
        borderCurve: "continuous",
        boxShadow: isActive
          ? `${baseShadow}, 0 0 0 ${SPATIAL_PIN_RING_WIDTH}px ${toneColor("tone-ring")}`
          : baseShadow,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: SPATIAL_PIN_GAP,
        paddingHorizontal: SPATIAL_PIN_PAD_X,
        paddingVertical: SPATIAL_PIN_PAD_Y,
        overflow: "hidden",
        ...(read(options.style) ?? {}),
      };
    },
    /** Neutral cursor glint layer (Tone `.tone-glass-interactive::after`): radial glow at the pointer, absolute fill under the content. */
    glintStyle(glint: GlassGlintState): ViewStyle {
      const state = axis.motion.state();
      return {
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        pointerEvents: "none",
        backgroundImage: glassGlintBackground(glint),
        opacity: Math.max(0, Math.min(1, glint.opacity)),
        transitionProperty: "opacity",
        transitionDuration: state.instant ? 0 : TONE_DURATIONS.surface ?? 220,
        transitionTimingFunction: TONE_EASINGS.out!.css,
      };
    },
    /** Position style: absolute at `x`/`y` percentages, centred on the point (`translate: -50% -50%`). */
    positionStyle(x: number | string, y: number | string): ViewStyle {
      return {
        position: "absolute",
        left: resolveSpatialPinCoord(x) as never,
        top: resolveSpatialPinCoord(y) as never,
        translate: "-50% -50%",
      };
    },
    /** Label text: 13pt/500 ink, single line. */
    get labelStyle(): TextStyle {
      const size = m().text.sm ?? 13;
      return {
        fontSize: size,
        fontWeight: 500,
        lineHeight: Math.round(size * 1.35),
        color: toneColor("tone-ink"),
        ...({ numberOfLines: 1 } as object),
      } as TextStyle;
    },
    /** Default crosshair glyph tint: `muted` idle → `accent-ink` active. */
    get iconTint(): string {
      return toneColor(active() ? "tone-accent-ink" : "tone-ink-muted");
    },
    /** Custom icon slot: `secondary` tint wrapper, non-shrinking. */
    get iconSlotStyle(): ViewStyle {
      return { flexShrink: 0, alignItems: "center", justifyContent: "center" };
    },
    get customIconTint(): string {
      return toneColor("tone-ink-secondary");
    },
    /** Keyboard focus halo (double ring). */
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Touch hit slop widening the 28pt pin to the 44pt floor on coarse pointers. */
    get hitSlop(): number | undefined {
      return hitSlopFor(SPATIAL_PIN_HEIGHT, { pointer: axis.pointer });
    },
  };
}
