/**
 * ToneArcSlider — Tone UI's tactile curved arc slider on NSH.
 *
 * A Canvas-drawn 240 × 68 viewBox arc (bottom smile or top horizon arch)
 * scales to the requested width with outer radial precision ticks, a full
 * track and an active arc in monochrome primary, functional accent or warm
 * spectrum gradient; an 18pt matte thumb sits on the arc and turns
 * translucent glass while dragged. Pointer presses and drags (PanResponder)
 * and keyboard/assistive steps (arrows, PageUp/PageDown, Home/End,
 * increment/decrement actions) snap to `step` and report continuously through
 * `onValueChange`; the optional drag tooltip is a floating glass chip that
 * enters on the tactile spring and exits over 110ms (reduced 120ms fade,
 * instant cut). Fits the Tone field/form context (`ToneField` disabled/
 * invalid/error, `ToneForm` value registration) and maps `role="slider"` to
 * NSH's `"adjustable"` role with `accessibilityValue`.
 */
import {
  Canvas,
  cleanup,
  createMotion,
  Easing,
  effect,
  PanResponder,
  signal,
  Text,
  untracked,
  View,
  type JSX,
  type KeyEvent,
  type PressEvent,
  type TextStyle,
  type ViewStyle,
} from "nsh";
import {
  ARC_SLIDER_DEFAULT_STROKE_WIDTH,
  ARC_SLIDER_DEFAULT_TICKS,
  ARC_SLIDER_DEFAULT_WIDTH,
  ARC_SLIDER_ICON_SIZE,
  ARC_SLIDER_TACTILE_SPRING,
  ARC_SLIDER_TOOLTIP_ENTER_SCALE,
  ARC_SLIDER_TOOLTIP_ENTER_Y,
  ARC_SLIDER_TOOLTIP_EXIT_MS,
  ARC_SLIDER_TOOLTIP_EXIT_SCALE,
  ARC_SLIDER_TOOLTIP_EXIT_Y,
  ARC_SLIDER_TOOLTIP_REDUCED_MS,
  ARC_SLIDER_VIEWBOX_HEIGHT,
  ARC_SLIDER_VIEWBOX_WIDTH,
  arcSliderLook,
  arcSliderPointOnArc,
  arcSliderValueFromPoint,
  read,
  resolveArcSliderDefaultLabel,
  snapArcSliderValue,
  type Live,
  type ToneArcSliderArc,
  type ToneArcSliderTone,
} from "../looks";
import { TONE_EASINGS } from "../motion";
import { ToneIcon, type ToneIconName } from "../icons";
import {
  ToneFieldContext,
  ToneFieldsetContext,
  ToneFormContext,
  useToneFormValue,
} from "./form-context";

export type { ToneArcSliderArc, ToneArcSliderTone };

export type ToneArcSliderIcon = ToneIconName | JSX.Element;

export interface ToneArcSliderProps {
  /** Controlled numeric value. */
  value?: number;
  /** Uncontrolled initial value (default `min`). */
  defaultValue?: number;
  /** Fired continuously as the pointer drags or keyboard/AT steps along the arc. */
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** `"bottom"` smile curve (default) or `"top"` horizon arch. */
  arc?: ToneArcSliderArc;
  /** Active arc stroke tone: monochrome `"primary"`, functional `"accent"`, or `"warm"` gradient. */
  tone?: ToneArcSliderTone;
  /** Outer radial tick count (default 21; `0` or `1` hides them). */
  ticks?: number;
  /** Icon beside the low (`min`) endpoint; NSH extension also accepts a ToneIconName string. */
  startIcon?: ToneArcSliderIcon;
  /** Icon beside the high (`max`) endpoint; NSH extension also accepts a ToneIconName string. */
  endIcon?: ToneArcSliderIcon;
  /** Rendered width in points (viewBox scales proportionally, default 240). */
  width?: number;
  /** Track stroke thickness in viewBox units (default 5.5). */
  strokeWidth?: number;
  /** Formatter for `accessibilityValue.text` and the optional drag tooltip. */
  formatValue?: (value: number) => string;
  /** Show a floating value bubble while dragging (default `false`). */
  showDragTooltip?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: string | boolean | null;
  /** Alias of `aria-invalid` (NSH addition). */
  invalid?: boolean;
  /** Accepted for Tone API parity; NSH has no haptic engine. */
  haptic?: boolean;
  /** Accepted for Tone API parity; NSH has no built-in sound engine. */
  sound?: boolean;
  id?: string;
  name?: string;
  locale?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  className?: string;
  class?: string;
  /** Reader name override (NSH spelling / alias of `aria-label`). */
  accessibilityLabel?: string | null;
  ariaLabel?: string | null;
  /** Reader hint/description extra (NSH addition). */
  accessibilityDescription?: string | null;
  /** Extra style merged over the outer wrapper. */
  style?: Live<ViewStyle | undefined>;
  /** Alias of `style` merged after it (NSH addition). */
  wrapperStyle?: Live<ViewStyle | undefined>;
  /** Root id for the interactive slider; suffixes `-thumb`, `-tooltip`, `-tooltip-text`, `-start`, `-end`, `-canvas`. */
  testID?: string;
}

const bezier = (points: readonly [number, number, number, number]) =>
  Easing.bezier(points[0], points[1], points[2], points[3]);

export function ToneArcSlider(props: ToneArcSliderProps) {
  const field = ToneFieldContext();
  const fieldset = ToneFieldsetContext();
  const form = ToneFormContext();
  const uncontrolled = signal(
    snapArcSliderValue(
      props.defaultValue ?? props.min ?? 0,
      props.min ?? 0,
      props.max ?? 100,
      props.step ?? 1
    )
  );
  const dragging = signal(false);
  const layout = signal({ width: 0, height: 0 });
  const tipMounted = signal(false);
  const tipMotion = createMotion();
  let tipAlive = true;
  let tipRun = 0;

  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const span = () => (max() > min() ? max() - min() : 100);
  const step = () => props.step ?? 1;
  const resolvedName = props.name ?? field?.name;
  const formError = () => (resolvedName ? form?.errorFor(resolvedName) ?? null : null);
  const errorText = (): string | undefined => {
    if (typeof props.error === "string" && props.error.length > 0) return props.error;
    if (props.error === true) return undefined;
    if (field?.errorMessage()) return field.errorMessage();
    if (!field) {
      const message = formError();
      if (message) return message;
    }
    return undefined;
  };
  const hasError = () => {
    if (props.error === true) return true;
    if (typeof props.error === "string" && props.error.length > 0) return true;
    if (props.invalid) return true;
    if (props["aria-invalid"] === true || props["aria-invalid"] === "true") return true;
    if (field?.invalid()) return true;
    if (!field && formError()) return true;
    return false;
  };
  const effectiveDisabled = () => !!props.disabled || !!field?.disabled() || !!fieldset?.disabled();
  const readOnly = () => !!props.readOnly;
  const isControlled = () => props.value !== undefined;
  const currentValue = () => {
    if (isControlled()) {
      return snapArcSliderValue(props.value as number, min(), max(), step());
    }
    return uncontrolled();
  };
  const currentRatio = () => {
    const raw = (currentValue() - min()) / span();
    return Math.min(1, Math.max(0, Number.isFinite(raw) ? raw : 0));
  };
  const valueText = () =>
    props.formatValue ? props.formatValue(currentValue()) : String(currentValue());
  const resolvedLabel = (): string | undefined => {
    const explicit = props["aria-label"] ?? props.ariaLabel ?? props.accessibilityLabel;
    if (explicit !== undefined && explicit !== null) return explicit;
    if (props["aria-labelledby"] || field?.hasLabel()) return undefined;
    return resolveArcSliderDefaultLabel(props.locale);
  };
  const describedBy = (): string | undefined => {
    const message = errorText() ?? field?.errorMessage();
    if (message) return message;
    return props.accessibilityDescription ?? field?.description() ?? props["aria-describedby"] ?? undefined;
  };

  const look = arcSliderLook({
    arc: () => props.arc,
    tone: () => props.tone,
    ticks: () => props.ticks ?? ARC_SLIDER_DEFAULT_TICKS,
    width: () => props.width ?? ARC_SLIDER_DEFAULT_WIDTH,
    strokeWidth: () => props.strokeWidth ?? ARC_SLIDER_DEFAULT_STROKE_WIDTH,
    disabled: effectiveDisabled,
    readOnly,
    invalid: hasError,
    style: () => ({ ...(read(props.style) ?? {}), ...(read(props.wrapperStyle) ?? {}) }),
  });

  useToneFormValue(resolvedName, () => currentValue());

  const commitValue = (nextRaw: number) => {
    const next = snapArcSliderValue(nextRaw, min(), max(), step());
    if (!isControlled()) uncontrolled.set(next);
    props.onValueChange?.(next);
  };

  const updateFromLocal = (lx: number, ly: number) => {
    const size = layout();
    const w = size.width > 0 ? size.width : look.width();
    const h = size.height > 0 ? size.height : (w * ARC_SLIDER_VIEWBOX_HEIGHT) / ARC_SLIDER_VIEWBOX_WIDTH;
    if (!(w > 0) || !(h > 0)) return;
    const vx = (lx / w) * ARC_SLIDER_VIEWBOX_WIDTH;
    const vy = (ly / h) * ARC_SLIDER_VIEWBOX_HEIGHT;
    commitValue(arcSliderValueFromPoint(vx, vy, look.arc(), min(), max(), step()));
  };

  let pressHandled = false;

  const handlePressDown = (e: PressEvent) => {
    if (effectiveDisabled() || readOnly()) return;
    if (e.clickCount === 0) return;
    pressHandled = true;
    dragging.set(true);
    updateFromLocal(e.position.x, e.position.y);
  };

  const handlePress = (e: PressEvent) => {
    if (effectiveDisabled() || readOnly()) {
      pressHandled = false;
      return;
    }
    if (pressHandled) {
      pressHandled = false;
      return;
    }
    if (e.clickCount === 0) return;
    dragging.set(true);
    updateFromLocal(e.position.x, e.position.y);
    dragging.set(false);
  };

  const handlePressUp = () => {
    pressHandled = false;
    if (dragging()) dragging.set(false);
  };

  const panHandlers = PanResponder.create({
    onPanResponderGrant: (e) => {
      if (effectiveDisabled() || readOnly()) return;
      dragging.set(true);
      updateFromLocal(e.locationX, e.locationY);
    },
    onPanResponderMove: (e) => {
      if (effectiveDisabled() || readOnly()) return;
      if (!dragging()) dragging.set(true);
      updateFromLocal(e.locationX, e.locationY);
    },
    onPanResponderRelease: () => {
      if (dragging()) dragging.set(false);
    },
    onPanResponderTerminate: () => {
      if (dragging()) dragging.set(false);
    },
    onPanResponderTerminationRequest: () => false,
  }).panHandlers;

  const handleKeyDown = (e: KeyEvent) => {
    if (effectiveDisabled() || readOnly() || e.isComposing) return;
    const largeStep = Math.max(step(), span() / 10);
    const cur = currentValue();
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = cur + step();
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = cur - step();
    else if (e.key === "PageUp") next = cur + largeStep;
    else if (e.key === "PageDown") next = cur - largeStep;
    else if (e.key === "Home") next = min();
    else if (e.key === "End") next = max();
    if (next !== null) commitValue(next);
  };

  const handleAccessibilityAction = (e: { actionName: string }) => {
    if (effectiveDisabled() || readOnly()) return;
    if (e.actionName === "increment") commitValue(currentValue() + step());
    else if (e.actionName === "decrement") commitValue(currentValue() - step());
  };

  const setTipChannels = (opacity: number, scale: number, translateY: number) => {
    tipMotion.opacity.set(opacity);
    tipMotion.scale.set(scale);
    tipMotion.translateY.set(translateY);
  };

  const showTip = () => {
    tipRun++;
    const wasMounted = untracked(() => tipMounted());
    const state = look.axis.motion.state();
    tipMounted.set(true);
    if (state.instant) {
      setTipChannels(1, 1, 0);
      return;
    }
    if (state.reduced) {
      if (!wasMounted) setTipChannels(0, 1, 0);
      else {
        tipMotion.scale.set(1);
        tipMotion.translateY.set(0);
      }
      tipMotion.opacity.timing(1, {
        duration: ARC_SLIDER_TOOLTIP_REDUCED_MS,
        easing: bezier(TONE_EASINGS.out!.points),
      });
      return;
    }
    if (!wasMounted) {
      setTipChannels(0, ARC_SLIDER_TOOLTIP_ENTER_SCALE, ARC_SLIDER_TOOLTIP_ENTER_Y);
    }
    const spring = ARC_SLIDER_TACTILE_SPRING;
    Promise.all([
      tipMotion.opacity.spring(1, spring),
      tipMotion.scale.spring(1, spring),
      tipMotion.translateY.spring(0, spring),
    ]);
  };

  const hideTip = () => {
    if (!untracked(() => tipMounted())) return;
    const runId = ++tipRun;
    const state = look.axis.motion.state();
    if (state.instant) {
      tipMounted.set(false);
      return;
    }
    const finish = () => {
      if (!tipAlive || runId !== tipRun) return;
      tipMounted.set(false);
    };
    if (state.reduced) {
      tipMotion.opacity
        .timing(0, {
          duration: ARC_SLIDER_TOOLTIP_REDUCED_MS,
          easing: bezier(TONE_EASINGS.out!.points),
        })
        .then(finish);
      return;
    }
    const easing = bezier(TONE_EASINGS.exit!.points);
    Promise.all([
      tipMotion.opacity.timing(0, { duration: ARC_SLIDER_TOOLTIP_EXIT_MS, easing }),
      tipMotion.scale.timing(ARC_SLIDER_TOOLTIP_EXIT_SCALE, {
        duration: ARC_SLIDER_TOOLTIP_EXIT_MS,
        easing,
      }),
      tipMotion.translateY.timing(ARC_SLIDER_TOOLTIP_EXIT_Y, {
        duration: ARC_SLIDER_TOOLTIP_EXIT_MS,
        easing,
      }),
    ]).then(finish);
  };

  effect(() => {
    const active = dragging() && !!props.showDragTooltip && !effectiveDisabled();
    untracked(() => {
      if (active) showTip();
      else hideTip();
    });
  });

  cleanup(() => {
    tipAlive = false;
    tipRun++;
    tipMotion.stop();
  });

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const renderIcon = (icon: ToneArcSliderIcon | undefined, slot: "start" | "end"): JSX.Element | null => {
    if (icon === undefined) return null;
    return (
      <View
        testID={base(slot)}
        style={look.iconWrapStyle()}
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {typeof icon === "string" ? (
          <ToneIcon name={icon as ToneIconName} size={ARC_SLIDER_ICON_SIZE} tint={look.iconTint()} />
        ) : (
          icon
        )}
      </View>
    );
  };

  const thumb = () => arcSliderPointOnArc(currentRatio(), look.arc());

  return (
    <View
      style={look.wrapperStyle()}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
    >
      {renderIcon(props.startIcon, "start")}
      <View
        testID={props.testID}
        nativeID={props.id ?? field?.controlId}
        role="adjustable"
        focusable={!effectiveDisabled()}
        accessibilityLabel={resolvedLabel()}
        accessibilityDescription={describedBy()}
        accessibilityValue={{
          min: min(),
          max: max(),
          now: currentValue(),
          text: valueText(),
        }}
        accessibilityState={{ disabled: effectiveDisabled(), invalid: hasError() }}
        accessibilityActions={
          !effectiveDisabled() && !readOnly()
            ? [{ name: "increment" }, { name: "decrement" }]
            : undefined
        }
        onAccessibilityAction={handleAccessibilityAction}
        onLayout={(e) => {
          const w = e.bounds.size.width;
          const h = e.bounds.size.height;
          if (Number.isFinite(w) && w > 0 && Number.isFinite(h) && h > 0) {
            const prev = untracked(() => layout());
            if (prev.width !== w || prev.height !== h) layout.set({ width: w, height: h });
          }
        }}
        onPressDown={handlePressDown}
        onPress={handlePress}
        onPressUp={handlePressUp}
        onKeyDown={handleKeyDown}
        style={look.rootStyle()}
        focusVisibleStyle={look.focusVisibleStyle()}
        {...panHandlers}
        panActivation={{ activeOffsetX: 2, activeOffsetY: 2 }}
      >
        <Canvas
          testID={base("canvas")}
          accessible={false}
          focusable={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.canvasStyle()}
          draw={(cx: any, size: { width: number; height: number }) => {
            look.draw(cx, size.width, size.height, currentRatio());
          }}
        />
        <View
          testID={base("thumb")}
          accessible={false}
          focusable={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.thumbStyle(thumb(), dragging())}
        />
        <If when={tipMounted()}>
          {() => (
            <View
              testID={base("tooltip-anchor")}
              style={look.tooltipAnchorStyle(thumb())}
              accessible={false}
              focusable={false}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <View style={look.tooltipFrameStyle()}>
                <View
                  testID={base("tooltip")}
                  style={{ ...look.tooltipStyle(), ...tipMotion.style } as ViewStyle}
                >
                  <Text
                    testID={base("tooltip-text")}
                    style={look.tooltipTextStyle() as TextStyle}
                  >
                    {valueText()}
                  </Text>
                </View>
              </View>
            </View>
          )}
        </If>
      </View>
      {renderIcon(props.endIcon, "end")}
    </View>
  );
}

export type ArcSliderProps = ToneArcSliderProps;
export const ArcSlider = ToneArcSlider;
export default ToneArcSlider;
