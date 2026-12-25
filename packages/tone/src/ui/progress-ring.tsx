/**
 * ToneProgressRing — Tone UI's circular progress indicator on NSH.
 *
 * A Canvas-drawn ring (no SVG) in four optical presets (xs 16 / sm 24 /
 * md 42 / lg 64pt, strokes 1.5 / 1.5 / 2 / 2.5pt) with nine tones; the
 * `completion` and `usage` tones resolve to status colours from the clamped
 * percentage. Determinate mode rolls the active arc from twelve o'clock over
 * 440ms on the drawer curve; indeterminate mode draws the tone at 20% as a
 * full track with a 25% quarter arc orbiting every 0.65s. Reduced and instant
 * motion snap to the target and hold the orbit still.
 *
 * The optional readout (`showValue`, `formatValue`, or custom `children`)
 * sits centered over `md`/`lg` rings and inline beside `xs`/`sm` rings
 * (6pt gap, 12 / 12 / 13 / 14pt semibold ink tabular numerals). Tone's
 * `ToneRollingNumber` is not rebuilt yet, so the default readout is static
 * tabular percentage text. Exposed as `role="progressbar"` with
 * `accessibilityValue` min 0, max `safeMax`, the clamped `now` (omitted while
 * indeterminate) and the localized percentage / in-progress text.
 */
import {
  Canvas,
  cleanup,
  createAnimatedValue,
  effect,
  locale as nshLocale,
  Text,
  View,
  type CanvasRenderingContext2D,
  type JSX,
  type ViewStyle,
} from "nsh";
import {
  PROGRESS_RING_DRAWER_EASING,
  PROGRESS_RING_END_ANGLE,
  PROGRESS_RING_ROLL_MS,
  PROGRESS_RING_SPIN_MS,
  PROGRESS_RING_START_ANGLE,
  progressRingLook,
  progressRingReadoutText,
  read,
  resolveProgressRingLabel,
  resolveProgressRingProgress,
  resolveProgressRingSize,
  resolveProgressRingValueText,
  type Live,
  type ToneProgressRingSize,
  type ToneProgressRingTone,
} from "../looks";
import { useToneMotion } from "../runtime";

export type { ToneProgressRingSize, ToneProgressRingTone };

export interface ToneProgressRingProps {
  /** Current progress value (clamped to `[0, max]`; ignored when `indeterminate`). */
  value?: number;
  /** Upper bound (default 100; non-finite or non-positive falls back to 100). */
  max?: number;
  /** Render the continuous indeterminate orbit (tone at 20% track + 25% orbiting arc). */
  indeterminate?: boolean;
  /** Optical preset: `xs` 16, `sm` 24, `md` 42 (default), `lg` 64pt. */
  size?: ToneProgressRingSize;
  /**
   * Semantic stroke tone (default `"neutral"`).
   * `"completion"`: `>= 75%` success, `40–74%` warning, `< 40%` destructive.
   * `"usage"`: `>= 90%` destructive, `>= 70%` warning, `< 70%` success.
   */
  tone?: ToneProgressRingTone;
  /** Explicit stroke width in points (defaults to the preset's optical stroke). */
  strokeWidth?: number;
  /** Show the percentage readout (ignored while indeterminate; only `children` renders then). */
  showValue?: boolean;
  /** Custom readout formatter `(pct, clampedValue, safeMax)` when `showValue` is on. */
  formatValue?: (
    pct: number,
    value: number,
    max: number
  ) => JSX.Element | JSX.Element[] | string | number | null | undefined;
  /** Accessible label; also falls back to the default name. */
  label?: string;
  /** Custom center content (overrides `showValue` and `formatValue`). */
  children?: JSX.Element | JSX.Element[] | string | number | null;
  /** Accepted for Tone API parity; the Canvas track has no SVG element to class. */
  trackClassName?: string;
  /** Copy locale for the default name and value text (`zh*` → Chinese; defaults to NSH locale). */
  locale?: string;
  /** Reader name alias (NSH addition). */
  accessibilityLabel?: string | null;
  /** Reader name alias (NSH addition). */
  ariaLabel?: string | null;
  /** Reader name alias (NSH addition). */
  "aria-label"?: string;
  /** Reader hint/description extra (NSH addition). */
  accessibilityDescription?: string | null;
  className?: string;
  class?: string;
  /** Extra root style merged over the inline-flex root. */
  style?: Live<ViewStyle | undefined>;
  /** Root id; suffixes `-ring` (px box), `-canvas` (Canvas), `-overlay` (md/lg readout layer), `-readout` (value node/Text). */
  testID?: string;
}

/**
 * ToneProgressRing: Canvas circular progress with determinate sweep and
 * indeterminate orbit, semantic/completion/usage tones, inline or centered
 * readout and progressbar accessibility.
 */
export function ToneProgressRing(props: ToneProgressRingProps) {
  const motion = useToneMotion();
  const size = () => resolveProgressRingSize(props.size);
  const indeterminate = () => !!props.indeterminate;
  const showValue = () => !!props.showValue;

  const valueNode = (): JSX.Element | JSX.Element[] | string | number | null | undefined => {
    if (props.children !== undefined) return props.children;
    if (showValue() && !indeterminate()) {
      const p = resolveProgressRingProgress(props.value ?? 0, props.max ?? 100);
      if (props.formatValue) return props.formatValue(p.pct, p.value, p.max);
      return progressRingReadoutText(p);
    }
    return null;
  };
  const hasValue = (): boolean => {
    const node = valueNode();
    return node !== null && node !== undefined;
  };

  const look = progressRingLook({
    size,
    tone: () => props.tone,
    value: () => props.value,
    max: () => props.max,
    strokeWidth: () => props.strokeWidth,
    indeterminate,
    hasValue,
    style: () => read(props.style),
  });

  const locale = () => String(props.locale ?? nshLocale() ?? "en");
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const accessibleName = () =>
    props.accessibilityLabel ??
    props.ariaLabel ??
    props["aria-label"] ??
    resolveProgressRingLabel(props.label, locale());
  const valueText = () => resolveProgressRingValueText(look.progress(), indeterminate(), locale());
  const accessibilityValue = () => {
    const p = look.progress();
    const text = valueText();
    if (indeterminate()) return { min: 0, max: p.max, text };
    return { min: 0, max: p.max, now: p.value, text };
  };

  // Determinate sweep (0..100) and indeterminate orbit (0..360°) are native
  // animated nodes: the canvas binds them to arc angle and rotation and
  // animates without a JS frame loop.
  const sweep = createAnimatedValue(0);
  const sweepAngle = sweep.interpolate({
    inputRange: [0, 100],
    outputRange: [PROGRESS_RING_START_ANGLE, PROGRESS_RING_END_ANGLE],
    extrapolate: "extend",
  });
  const spin = createAnimatedValue(0);
  const spinRadians = spin.interpolate({
    inputRange: [0, 360],
    outputRange: [0, Math.PI * 2],
    extrapolate: "extend",
  });

  effect(() => {
    const ind = indeterminate();
    const target = look.progress().pct;
    const state = motion.state();
    // Reduced and instant motion both snap: the ring lands on its target and
    // the orbit holds its static quarter arc (Tone's ringTx uses the instant
    // override for reduced as well).
    if (ind) {
      if (state.reduced) {
        spin.set(0);
        return;
      }
      spin.set(0);
      spin.keyframes([0, 360], {
        duration: PROGRESS_RING_SPIN_MS,
        easing: "linear",
        iterations: "infinite",
      });
      cleanup(() => {
        spin.stop();
      });
      return;
    }
    if (state.reduced) {
      sweep.set(target);
      return;
    }
    sweep.timing(target, {
      duration: PROGRESS_RING_ROLL_MS,
      easing: PROGRESS_RING_DRAWER_EASING,
    });
    cleanup(() => {
      sweep.stop();
    });
  });

  const renderReadout = () => {
    const node = valueNode();
    if (node === null || node === undefined) return null;
    if (typeof node === "string" || typeof node === "number") {
      return (
        <Text testID={base("readout")} style={look.readoutStyle}>
          {String(node)}
        </Text>
      );
    }
    return (
      <View testID={base("readout")} style={look.readoutWrapStyle}>
        {node}
      </View>
    );
  };

  return (
    <View
      testID={props.testID}
      role="progressbar"
      accessible={true}
      accessibilityLabel={accessibleName()}
      accessibilityDescription={props.accessibilityDescription ?? undefined}
      accessibilityValue={accessibilityValue()}
      class={props.className ?? props.class}
      style={look.rootStyle}
    >
      <View testID={base("ring")} style={look.ringStyle}>
        <Canvas
          testID={base("canvas")}
          accessible={false}
          focusable={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.canvasStyle}
          draw={(cx: CanvasRenderingContext2D, canvasSize: { width: number; height: number }) => {
            look.draw(cx, canvasSize.width, canvasSize.height, { sweepAngle, spinRadians });
          }}
        />
        <If when={!look.isSmall() && hasValue()}>
          {() => (
            <View testID={base("overlay")} style={look.overlayStyle}>
              {renderReadout()}
            </View>
          )}
        </If>
      </View>
      <If when={look.isSmall() && hasValue()}>{() => renderReadout()}</If>
    </View>
  );
}

export const ProgressRing = ToneProgressRing;
export type ProgressRingSize = ToneProgressRingSize;
export type ProgressRingTone = ToneProgressRingTone;
export type ProgressRingProps = ToneProgressRingProps;

export default ToneProgressRing;
