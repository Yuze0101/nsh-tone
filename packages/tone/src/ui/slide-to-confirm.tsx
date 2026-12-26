/**
 * ToneSlideToConfirm — Tone UI's high-stakes "slide to confirm" tactile control
 * on NSH Views (catalog "Slide to Confirm" 滑动确认, registry item `glass`,
 * source module `glass.tsx`, bucket A: View + `PanResponder` + animated
 * values).
 *
 * A pill track (`radii.pill` corners, 1pt `tone-border`, `subtle` fill,
 * clipped, `role="adjustable"`) holds a centred prompt label (`children` /
 * `label`), an `accent-soft` fill that trails the thumb, and a circular thumb
 * (`surface` fill, 1pt `tone-border-strong`, `shadowSm` → `shadowMd` and
 * 1.04 scale while dragging, accent edge + accent glyph when armed or
 * confirmed). While dragging, the thumb follows the pointer with 4pt
 * rubber-band resistance past either end, the label drifts up to 6pt and
 * fades to an 18% floor, and the track arms past 82% travel. Releasing past
 * 82%, or flicking past 55% at over 650pt/s, runs `onConfirm` (sync or
 * promise): the thumb springs to the end on the snappy spring (520/38/0.9),
 * the label shows `pendingLabel` (确认中… / Confirming…) and the value reads
 * 100; success swaps to `check` and `successLabel` (已确认 / Confirmed) and
 * resets to idle after 1.5s on the gentle spring (320/34/1); a rejected
 * promise resets home on the fluid spring (420/34/0.85). Below the thresholds
 * the thumb springs home on the fluid spring. Reduced / instant motion jumps
 * without spring.
 *
 * Keyboard on the focused track: Enter, Space or End confirms; the forward
 * arrow (ArrowRight, or ArrowLeft in RTL) advances `max(12, 25% of travel)`
 * and confirms past 82%; the backward arrow or Home resets. The `adjustable`
 * role announces `accessibilityValue { min: 0, max: 100, now, text: "N%" }`
 * and exposes increment / decrement actions.
 *
 * NSH deviations are documented in `docs-site/src/content/api/slide-to-confirm.*.md`:
 * the track is a `View` with the `adjustable` role (NSH has no `slider` role)
 * instead of `<div role="slider">`; dragging uses NSH `PanResponder` (touch
 * responder) instead of DOM pointer events with capture; the spring home uses
 * NSH `AnimatedValue.spring` on the UI thread rather than a requestAnimationFrame
 * integrator; the fill and thumb travel are bound as animated translates; the
 * `data-tone-slide-*` attributes and CSS cursors are not built; `fill` hides
 * the fill layer; `class` / `className` / `testID` / `style` / `thumbStyle`
 * are NSH additions.
 */
import {
  cleanup,
  createAnimatedValue,
  signal,
  Text,
  untracked,
  View,
  type AnimatedNode,
  type AnimatedValue,
  type GestureResponderEvent,
  type JSX,
  type KeyEvent,
  type PanResponderGestureState,
  type ViewStyle,
} from "nsh";
import { PanResponder } from "nsh";
import {
  SLIDE_TO_CONFIRM_ARM_PROGRESS,
  SLIDE_TO_CONFIRM_CHECK_ICON,
  SLIDE_TO_CONFIRM_FLUID_SPRING,
  SLIDE_TO_CONFIRM_GENTLE_SPRING,
  SLIDE_TO_CONFIRM_SNAPPY_SPRING,
  SLIDE_TO_CONFIRM_THUMB_ICON,
  SLIDE_TO_CONFIRM_RESET_MS,
  applySlideRubberBand,
  isSlideArmed,
  nextSlideKeyOffset,
  resolveSlideAriaLabel,
  resolveSlideCopy,
  resolveSlideDimensions,
  resolveSlideDirection,
  resolveSlideMaxTravel,
  resolveSlideProgress,
  shouldSlideConfirm,
  slideToConfirmLook,
  type ToneSlideToConfirmSize,
  type ToneSlideToConfirmStatus,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";

export {
  SLIDE_TO_CONFIRM_ARM_PROGRESS,
  SLIDE_TO_CONFIRM_CHECK_ICON,
  SLIDE_TO_CONFIRM_DEFAULT_SIZE,
  SLIDE_TO_CONFIRM_DRAG_SCALE,
  SLIDE_TO_CONFIRM_FLICK_PROGRESS,
  SLIDE_TO_CONFIRM_FLICK_VELOCITY,
  SLIDE_TO_CONFIRM_FLUID_SPRING,
  SLIDE_TO_CONFIRM_GENTLE_SPRING,
  SLIDE_TO_CONFIRM_KEY_STEP_MIN,
  SLIDE_TO_CONFIRM_KEY_STEP_RATIO,
  SLIDE_TO_CONFIRM_LABEL_DRIFT,
  SLIDE_TO_CONFIRM_LABEL_FADE,
  SLIDE_TO_CONFIRM_LABEL_OPACITY_FLOOR,
  SLIDE_TO_CONFIRM_MAX_WIDTH,
  SLIDE_TO_CONFIRM_OVERSHOOT_FACTOR,
  SLIDE_TO_CONFIRM_OVERSHOOT_MAX,
  SLIDE_TO_CONFIRM_RESET_MS,
  SLIDE_TO_CONFIRM_SIZES,
  SLIDE_TO_CONFIRM_SNAPPY_SPRING,
  SLIDE_TO_CONFIRM_THUMB_ICON,
  SLIDE_TO_CONFIRM_TRANSITION_MS,
  applySlideRubberBand,
  isSlideArmed,
  nextSlideKeyOffset,
  resolveSlideAriaLabel,
  resolveSlideCopy,
  resolveSlideDimensions,
  resolveSlideDirection,
  resolveSlideHomeSpring,
  resolveSlideMaxTravel,
  resolveSlideProgress,
  resolveSlideSize,
  shouldSlideConfirm,
  slideKeyStep,
  slideLabelDrift,
  slideLabelOpacity,
  slideToConfirmLook,
} from "../looks";
export type {
  SlideToConfirmDimensions,
  SlideToConfirmLookOptions,
  SlideToConfirmSpring,
  ToneSlideToConfirmDirection,
  ToneSlideToConfirmSize,
  ToneSlideToConfirmStatus,
} from "../looks";

export interface ToneSlideToConfirmProps {
  /** Track prompt label (alternative to `label`); a string also names the control. */
  children?: JSX.Element | JSX.Element[] | string;
  /** Track prompt label (alternative to `children`). */
  label?: string | JSX.Element;
  /** Async or sync confirmation handler invoked when the thumb reaches the end (or a flick / key confirm). */
  onConfirm?: () => void | Promise<unknown>;
  /** Label shown while `onConfirm` is pending (default 确认中… / Confirming…). */
  pendingLabel?: string | JSX.Element;
  /** Label shown after success before the track resets (default 已确认 / Confirmed). */
  successLabel?: string | JSX.Element;
  /** Reader name; defaults to a string label / children, else 滑动确认 / Slide to confirm. */
  ariaLabel?: string;
  /** Locale for default copy and direction (`zh*` → Chinese; RTL locales mirror travel). */
  locale?: string;
  /** Track height / thumb preset: `md` (44/36), `lg` (52/44), `xl` / `hero` (64/54). */
  size?: ToneSlideToConfirmSize;
  /** Draw the trailing accent-soft fill behind the thumb (default true). */
  fill?: boolean;
  /** Disabled: dimmed 0.45, not focusable, ignores drag / keyboard. */
  disabled?: boolean;
  /** Extra classes appended to the track. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Root test ID on the track; `-fill`, `-label`, `-thumb`, `-thumb-glyph`. */
  testID?: string;
  /** Extra track style merged last. */
  style?: ViewStyle;
  /** Extra thumb style merged last. */
  thumbStyle?: ViewStyle;
}

const SPRINGS = {
  fluid: SLIDE_TO_CONFIRM_FLUID_SPRING,
  snappy: SLIDE_TO_CONFIRM_SNAPPY_SPRING,
  gentle: SLIDE_TO_CONFIRM_GENTLE_SPRING,
};

/**
 * ToneSlideToConfirm: slide-to-confirm pill track with rubber-banded drag,
 * armed / pending / success states, spring return and keyboard confirmation.
 */
export function ToneSlideToConfirm(props: ToneSlideToConfirmProps): JSX.Element {
  const locale = () => props.locale ?? "en";
  const copy = () => resolveSlideCopy(locale());
  const rtl = (): boolean => resolveSlideDirection(locale()) === "rtl";
  const dirSign = (): number => (rtl() ? -1 : 1);

  const status = signal<ToneSlideToConfirmStatus>("idle");
  const dragging = signal(false);
  const armed = signal(false);
  const xValue = signal(0);
  const trackWidth = signal(0);
  const mountAlive = signal(true);
  const resetTimer = signal<ReturnType<typeof setTimeout> | undefined>(undefined);

  const xAnim: AnimatedValue = createAnimatedValue(0);

  const look = slideToConfirmLook({
    size: () => props.size,
    fill: () => props.fill,
    disabled: () => props.disabled,
    armed: () => armed(),
    dragging: () => dragging(),
    status: () => status(),
    locale,
    progress: () => {
      const dims = resolveSlideDimensions(props.size);
      return resolveSlideProgress(xValue(), resolveSlideMaxTravel(trackWidth(), dims));
    },
    style: () => props.style,
    thumbStyle: () => props.thumbStyle,
  });

  const dims = () => resolveSlideDimensions(props.size);
  const maxTravel = (): number => resolveSlideMaxTravel(trackWidth(), dims());
  const progress = (): number => resolveSlideProgress(xValue(), maxTravel());
  const reduced = (): boolean => look.axis.motion.state().reduced;
  const isIdle = (): boolean => status() === "idle";
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  let dragState: { startX: number; grantDx: number; lastClientX: number; velocity: number } | null = null;

  const clearTimer = () => {
    const t = untracked(() => resetTimer());
    if (t !== undefined) {
      clearTimeout(t);
      resetTimer.set(undefined);
    }
  };
  cleanup(() => {
    mountAlive.set(false);
    clearTimer();
    xAnim.stop();
  });

  const setFrame = (nextX: number, isDragging: boolean) => {
    xAnim.set(nextX);
    xValue.set(nextX);
    const nextArmed = isSlideArmed(isDragging, resolveSlideProgress(nextX, maxTravel()));
    if (nextArmed !== armed()) armed.set(nextArmed);
  };

  const animateTo = (target: number, spring: { stiffness: number; damping: number; mass: number }, velocity = 0) => {
    if (reduced()) {
      setFrame(target, false);
      return;
    }
    xAnim.stop();
    xValue.set(target);
    void xAnim.spring(target, { stiffness: spring.stiffness, damping: spring.damping, mass: spring.mass, velocity });
  };

  const triggerConfirm = () => {
    if (!isIdle() || !!props.disabled) return;
    const travel = maxTravel();
    untracked(() => {
      status.set("pending");
      armed.set(false);
      dragging.set(false);
      dragState = null;
    });
    animateTo(travel, SPRINGS.snappy);
    Promise.resolve()
      .then(() => props.onConfirm?.())
      .then(
        () => {
          if (!untracked(() => mountAlive())) return;
          untracked(() => {
            status.set("success");
          });
          clearTimer();
          resetTimer.set(
            setTimeout(() => {
              resetTimer.set(undefined);
              if (!untracked(() => mountAlive())) return;
              untracked(() => {
                status.set("idle");
                armed.set(false);
              });
              animateTo(0, SPRINGS.gentle);
            }, SLIDE_TO_CONFIRM_RESET_MS),
          );
        },
        () => {
          if (!untracked(() => mountAlive())) return;
          untracked(() => {
            status.set("idle");
            armed.set(false);
          });
          animateTo(0, SPRINGS.fluid);
        },
      );
  };

  const finishDrag = (cancelled: boolean, velocityPoints: number) => {
    dragState = null;
    dragging.set(false);
    const travel = maxTravel();
    const prog = resolveSlideProgress(xValue(), travel);
    const vel = velocityPoints * dirSign();
    if (shouldSlideConfirm(cancelled, prog, vel)) {
      triggerConfirm();
      return;
    }
    armed.set(false);
    animateTo(0, SPRINGS.fluid);
  };

  const panHandlers = PanResponder.create({
    onStartShouldSetPanResponder: () => !props.disabled && isIdle(),
    onMoveShouldSetPanResponder: () => !props.disabled && isIdle(),
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e: GestureResponderEvent, g: PanResponderGestureState) => {
      if (props.disabled || !isIdle()) return;
      xAnim.stop();
      dragState = { startX: xValue(), grantDx: g.dx, lastClientX: g.moveX, velocity: 0 };
      dragging.set(true);
      setFrame(xValue(), true);
    },
    onPanResponderMove: (_e: GestureResponderEvent, g: PanResponderGestureState) => {
      if (!dragState || props.disabled || !isIdle()) return;
      const travel = maxTravel();
      const dx = (g.dx - dragState.grantDx) * dirSign();
      const raw = dragState.startX + dx;
      const next = applySlideRubberBand(raw, travel);
      const vel = g.vx * dirSign();
      dragState.velocity = vel;
      dragState.lastClientX = g.moveX;
      setFrame(next, true);
    },
    onPanResponderRelease: (_e: GestureResponderEvent, g: PanResponderGestureState) => {
      if (!dragState) return;
      const vel = g.vx !== 0 ? g.vx * dirSign() : dragState.velocity;
      finishDrag(false, vel);
    },
    onPanResponderTerminate: () => {
      if (!dragState) return;
      finishDrag(true, 0);
    },
  }).panHandlers;

  const handleKeyDown = (e: KeyEvent) => {
    if (props.disabled || !isIdle() || e.isComposing) return;
    const travel = maxTravel();
    const forward = rtl() ? "ArrowLeft" : "ArrowRight";
    const backward = rtl() ? "ArrowRight" : "ArrowLeft";
    if (e.key === "Enter" || e.key === " " || e.key === "Spacebar" || e.key === "End") {
      triggerConfirm();
      return;
    }
    if (e.key === forward) {
      const next = nextSlideKeyOffset(xValue(), travel);
      if (resolveSlideProgress(next, travel) >= SLIDE_TO_CONFIRM_ARM_PROGRESS) {
        setFrame(next, true);
        triggerConfirm();
      } else {
        setFrame(next, true);
      }
    } else if (e.key === backward || e.key === "Home") {
      armed.set(false);
      xAnim.stop();
      setFrame(0, false);
    }
  };

  const handleAccessibilityAction = (e: { actionName: string }) => {
    if (props.disabled || !isIdle()) return;
    const travel = maxTravel();
    if (e.actionName === "increment") {
      const next = nextSlideKeyOffset(xValue(), travel);
      if (resolveSlideProgress(next, travel) >= SLIDE_TO_CONFIRM_ARM_PROGRESS) {
        setFrame(next, true);
        triggerConfirm();
      } else {
        setFrame(next, true);
      }
    } else if (e.actionName === "decrement") {
      armed.set(false);
      xAnim.stop();
      setFrame(0, false);
    } else if (e.actionName === "activate") {
      triggerConfirm();
    }
  };

  // Animated nodes derived from the thumb's position (native, no re-render per frame).
  const fillTranslate = (): AnimatedNode => {
    const d = dims();
    const advance = d.thumb + d.pad * 2;
    const width = trackWidth();
    if (rtl()) return xAnim.mul(-1).add(width - advance);
    return xAnim.add(advance - width);
  };

  const labelText = (): string | JSX.Element | JSX.Element[] | undefined => {
    if (status() === "pending") return props.pendingLabel ?? copy().pending;
    if (status() === "success") return props.successLabel ?? copy().success;
    return props.children ?? props.label;
  };

  const ariaLabel = (): string =>
    resolveSlideAriaLabel(
      props.ariaLabel,
      typeof props.label === "string" ? props.label : undefined,
      typeof props.children === "string" ? props.children : undefined,
      locale(),
    );
  const ariaNow = (): number => (isIdle() ? Math.round(progress() * 100) : 100);

  const glyph = (): JSX.Element =>
    status() === "success" ? (
      <ToneIcon
        testID={base("thumb-glyph")}
        name="check"
        size={SLIDE_TO_CONFIRM_CHECK_ICON}
        strokeWidth={TONE_ICON_STROKE}
        absoluteStrokeWidth
        tint={look.thumbGlyphTint()}
      />
    ) : (
      <View testID={base("thumb-glyph")} style={{ transform: rtl() ? "scaleX(-1)" : undefined, alignItems: "center", justifyContent: "center" }}>
        <ToneIcon
          name="chevron-right"
          size={SLIDE_TO_CONFIRM_THUMB_ICON}
          strokeWidth={TONE_ICON_STROKE}
          absoluteStrokeWidth
          tint={look.thumbGlyphTint()}
        />
      </View>
    );

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      role="adjustable"
      focusable={!props.disabled}
      accessibilityLabel={ariaLabel()}
      accessibilityValue={{ min: 0, max: 100, now: ariaNow(), text: `${ariaNow()}%` }}
      accessibilityState={{ disabled: !!props.disabled }}
      accessibilityActions={!props.disabled && isIdle() ? [{ name: "increment" }, { name: "decrement" }] : undefined}
      onAccessibilityAction={handleAccessibilityAction}
      onLayout={(e: { bounds: { size: { width: number; height: number } } }) => {
        const w = e.bounds.size.width;
        if (Number.isFinite(w) && w > 0 && w !== trackWidth()) trackWidth.set(w);
      }}
      onKeyDown={handleKeyDown}
      style={look.trackStyle}
      focusVisibleStyle={look.focusVisibleStyle}
      {...panHandlers}
    >
      {look.fill ? (
        <View
          testID={base("fill")}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ ...look.fillBaseStyle, translate: [fillTranslate(), 0] }}
        />
      ) : null}
      <View style={{ position: "relative", width: "100%" }}>
        <Text testID={base("label")} style={look.labelStyle(progress(), dragging())}>
          {labelText()}
        </Text>
      </View>
      <View
        testID={base("thumb")}
        accessible={false}
        focusable={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          ...look.thumbStyle(),
          translate: [xAnim, 0],
          scale: look.thumbScale,
        }}
      >
        {glyph()}
      </View>
    </View>
  );
}

export const SlideToConfirm = ToneSlideToConfirm;
export type SlideToConfirmProps = ToneSlideToConfirmProps;
export default ToneSlideToConfirm;
