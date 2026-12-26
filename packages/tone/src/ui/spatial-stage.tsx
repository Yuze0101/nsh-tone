/**
 * ToneSpatialStage / ToneSpatialPin — Tone UI's pure-neutral spatial studio
 * stage and floating glass callout pins on NSH Views (catalog "Spatial Stage"
 * 空间舞台, registry item `glass`, source module `glass.tsx`, bucket A: View
 * + `nsh/base` Button for the pin).
 *
 * `ToneSpatialStage` clips its children in a `radii.xl` continuous-rounded
 * box on the `stage` paper token (`#f4f4f5` light / `#222225` dark) with a
 * 1pt `tone-border` edge. `showFrame` or `frameMarks` adds the architectural
 * corner registration marks — eight 11pt × 1pt bars in
 * `tone-stage-frame-mark` at the four corners, above the content (z 1),
 * non-interactive and hidden from accessibility — plus the `shadowSoft`
 * elevation. `ambient` (`none` / `warm` / `cool` / `neutral` default /
 * `prism`) is accepted for parity: Tone's source only records the value as a
 * `data-ambient` attribute and keeps the stage surface pure neutral; NSH has
 * no data attributes, so no glow is drawn. The deprecated `ambientIntensity`
 * and `ambientPosition` are accepted and ignored the same way.
 *
 * `ToneSpatialPin` is a `Button` positioned absolutely at `(x, y)` (numbers
 * become percentages) and centred on that point with `translate: -50% -50%`.
 * It carries the solid floating paper (`popover` fill, 1pt `tone-border` or
 * dark `tone-border-strong`, popover shadow, `radii.md` 10pt corners), 10×4pt
 * padding, 6pt gap, a 13pt/500 ink label (`label` or `children`, or a custom
 * node), and a leading 12pt `crosshair` glyph in `tone-text-muted` (turning
 * `tone-accent-ink` when `active`); a custom `icon` node renders in
 * `tone-text-secondary` and `icon={null}` omits the glyph. `active` switches
 * the edge to `tone-accent` and appends a 2pt `tone-ring` halo after the
 * shadow. Presses scale 0.98 under full motion, carry the double-ring focus
 * halo, and widen hit slop to the 44pt touch floor on coarse pointers.
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Button } from "nsh/base";
import {
  GLASS_GLINT_CENTER,
  GLASS_GLINT_HOVER_OPACITY,
  GLASS_GLINT_PRESS_OPACITY,
  SPATIAL_PIN_ICON,
  SPATIAL_STAGE_MARK_ARM,
  resolveGlassGlintPoint,
  resolveSpatialPinIconKind,
  resolveSpatialPinLabel,
  spatialPinLook,
  spatialStageLook,
  type SpatialCorner,
  type ToneSpatialAmbient,
  type ToneSpatialAmbientIntensity,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";

export {
  SPATIAL_PIN_BORDER_WIDTH,
  SPATIAL_PIN_CORNERS,
  SPATIAL_PIN_GAP,
  SPATIAL_PIN_HEIGHT,
  SPATIAL_PIN_ICON,
  SPATIAL_PIN_PAD_X,
  SPATIAL_PIN_PAD_Y,
  SPATIAL_PIN_RING_WIDTH,
  SPATIAL_STAGE_AMBIENTS,
  SPATIAL_STAGE_DEFAULT_AMBIENT,
  SPATIAL_STAGE_FRAME_Z,
  SPATIAL_STAGE_MARK_ARM,
  SPATIAL_STAGE_MARK_THICKNESS,
  resolveSpatialAmbient,
  resolveSpatialPinCoord,
  resolveGlassGlintPoint,
  resolveSpatialPinIconKind,
  resolveSpatialPinLabel,
  shouldShowSpatialFrame,
  spatialFrameMarkStyle,
  spatialPinLook,
  spatialStageLook,
} from "../looks";
export type {
  SpatialCorner,
  SpatialMarkAxis,
  SpatialPinLookOptions,
  SpatialStageLookOptions,
  ToneSpatialAmbient,
  ToneSpatialAmbientIntensity,
} from "../looks";

export interface ToneSpatialStageProps {
  /** Ambient preset accepted for parity (`none` / `warm` / `cool` / `neutral` default / `prism`); the stage stays pure neutral. */
  ambient?: ToneSpatialAmbient;
  /** Deprecated parity prop; ignored. */
  ambientIntensity?: ToneSpatialAmbientIntensity;
  /** Deprecated parity prop; ignored. */
  ambientPosition?: string;
  /** Draw the architectural corner registration marks and soft frame shadow. */
  showFrame?: boolean;
  /** Alias of `showFrame` (either one turns the frame on). */
  frameMarks?: boolean;
  /** Extra classes appended after the look's. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Root test ID; the frame layer adds `-frame` and marks `-mark-${corner}-${axis}`. */
  testID?: string;
  /** Extra root style merged last (size, background override, padding, ...). */
  style?: ViewStyle;
  children?: JSX.Element | JSX.Element[];
}

const CORNERS: ReadonlyArray<SpatialCorner> = ["top-left", "top-right", "bottom-left", "bottom-right"];

/**
 * ToneSpatialStage: pure-neutral clipped studio stage with optional corner
 * registration marks and soft elevation.
 */
export function ToneSpatialStage(props: ToneSpatialStageProps): JSX.Element {
  const look = spatialStageLook({
    ambient: () => props.ambient,
    ambientIntensity: () => props.ambientIntensity,
    ambientPosition: () => props.ambientPosition,
    showFrame: () => props.showFrame,
    frameMarks: () => props.frameMarks,
    style: () => props.style,
  });
  const framed = (): boolean => look.framed;
  const markId = (corner: SpatialCorner, axis: "horizontal" | "vertical") =>
    props.testID ? `${props.testID}-mark-${corner}-${axis}` : undefined;

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.stageStyle}
    >
      {props.children}
      {framed() ? (
        <View
          testID={props.testID ? `${props.testID}-frame` : undefined}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.frameLayerStyle}
        >
          {CORNERS.map((corner) => (
            <View testID={markId(corner, "horizontal")} style={look.markStyle(corner, "horizontal")} />
          ))}
          {CORNERS.map((corner) => (
            <View testID={markId(corner, "vertical")} style={look.markStyle(corner, "vertical")} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

export interface ToneSpatialPinProps {
  /** Horizontal anchor: a number as a percentage (e.g. `50`), or a CSS length / percentage string (`"50%"`, `"12rem"`). */
  x: number | string;
  /** Vertical anchor: a number as a percentage, or a CSS length / percentage string. */
  y: number | string;
  /** Visible label content (alternative to `children`). */
  label?: string | JSX.Element;
  /** Visible label content. */
  children?: JSX.Element | JSX.Element[] | string;
  /** Active pin: accent edge plus the 2pt `tone-ring` halo; the default crosshair turns `tone-accent-ink`. */
  active?: boolean;
  /** Leading glyph: omitted → 12pt `crosshair`; a node → custom icon in `tone-text-secondary`; `null` → no glyph. */
  icon?: JSX.Element | null;
  /** Reader name; defaults to a string `label` / `children`. */
  ariaLabel?: string;
  /** Press callback. */
  onClick?: () => void;
  /** Extra classes appended after the look's. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Test ID on the pin button. */
  testID?: string;
  /** Extra pin style merged last. */
  style?: ViewStyle;
}

/**
 * ToneSpatialPin: floating paper callout pin centred on `(x, y)`, with an
 * optional leading glyph, active accent ring and tactile press scale.
 */
export function ToneSpatialPin(props: ToneSpatialPinProps): JSX.Element {
  const look = spatialPinLook({
    active: () => props.active,
    style: () => props.style,
  });
  const pressed = signal(false);
  const hovered = signal(false);
  const point = signal({ x: GLASS_GLINT_CENTER, y: GLASS_GLINT_CENTER });
  const size = signal({ width: 0, height: 0 });
  const reduced = (): boolean => look.axis.motion.state().reduced;
  const updatePoint = (position: { x: number; y: number } | null | undefined) => {
    const next = resolveGlassGlintPoint(position, size().width, size().height);
    if (next.x !== point().x || next.y !== point().y) point.set(next);
  };
  const glint = () => ({
    x: point().x,
    y: point().y,
    opacity: pressed() ? GLASS_GLINT_PRESS_OPACITY : hovered() ? GLASS_GLINT_HOVER_OPACITY : 0,
    press: pressed(),
  });
  const iconKind = (): "none" | "custom" | "crosshair" =>
    resolveSpatialPinIconKind(props.icon);
  const accessibilityLabel = (): string | undefined =>
    resolveSpatialPinLabel(
      props.ariaLabel,
      typeof props.label === "string" ? props.label : undefined,
      typeof props.children === "string" ? props.children : undefined,
    );
  const rootStyle = (): ViewStyle => ({
    ...look.pinStyle,
    ...(pressed() && !reduced() ? { scale: 0.98 } : {}),
  });

  return (
    <Button
      testID={props.testID}
      accessibilityLabel={accessibilityLabel() ?? null}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      hitSlop={look.hitSlop}
      style={{ ...look.positionStyle(props.x, props.y), ...rootStyle() }}
      focusVisibleStyle={look.focusVisibleStyle}
      onLayout={(e: { bounds: { size: { width: number; height: number } } }) => {
        const w = e.bounds.size.width;
        const h = e.bounds.size.height;
        if (w !== size().width || h !== size().height) size.set({ width: w, height: h });
      }}
      onMouseEnter={(e: { pointerType: string; position: { x: number; y: number } }) => {
        if (e.pointerType === "mouse" && !reduced()) {
          updatePoint(e.position);
          if (!pressed()) hovered.set(true);
        }
      }}
      onMouseMove={(e: { pointerType: string; position: { x: number; y: number } }) => {
        if (e.pointerType === "mouse" && !reduced()) {
          updatePoint(e.position);
          if (!pressed() && !hovered()) hovered.set(true);
        }
      }}
      onMouseLeave={() => {
        if (hovered()) hovered.set(false);
        if (pressed()) pressed.set(false);
      }}
      onPressDown={((e?: { position?: { x: number; y: number } }) => {
        if (reduced()) return;
        if (e?.position) updatePoint(e.position);
        pressed.set(true);
      }) as never}
      onPressUp={() => pressed.set(false)}
      onPress={() => {
        pressed.set(false);
        props.onClick?.();
      }}
    >
      {!reduced() ? (
        <View
          testID={props.testID ? `${props.testID}-glint` : undefined}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.glintStyle(glint())}
        />
      ) : null}
      {iconKind() === "crosshair" ? (
        <View testID={props.testID ? `${props.testID}-icon` : undefined} style={look.iconSlotStyle} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <ToneIcon
            name="crosshair"
            size={SPATIAL_PIN_ICON}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={look.iconTint}
          />
        </View>
      ) : iconKind() === "custom" ? (
        <View testID={props.testID ? `${props.testID}-icon` : undefined} style={look.iconSlotStyle} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {props.icon}
        </View>
      ) : null}
      {(props.label ?? props.children) !== undefined ? (
        typeof (props.label ?? props.children) === "string" ? (
          <Text testID={props.testID ? `${props.testID}-label` : undefined} style={look.labelStyle}>
            {String(props.label ?? props.children)}
          </Text>
        ) : (
          <View style={{ flexDirection: "row", alignItems: "center" }}>{props.label ?? props.children}</View>
        )
      ) : null}
    </Button>
  );
}

export const SpatialStage = ToneSpatialStage;
export type SpatialStageProps = ToneSpatialStageProps;
export const SpatialPin = ToneSpatialPin;
export type SpatialPinProps = ToneSpatialPinProps;
export default ToneSpatialStage;
