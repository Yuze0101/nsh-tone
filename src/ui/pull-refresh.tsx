/**
 * TonePullRefresh — Tone UI's pull-to-refresh list wrapper on NSH `View`,
 * `Scroll`, `PanResponder` + `AnimatedValue`, `nsh/base` `Button`, `ToneIcon`
 * and `ToneSpinner` (catalog "Pull Refresh" 下拉刷新, registry item `mobile`,
 * source module `mobile.tsx`, bucket B composite).
 *
 * A relative, clipped frame holding:
 *  - the permanently shown refresh button (`-refresh`, in flow, when
 *    `showRefreshButton`), or the keyboard / screen-reader fallback button
 *    (`sr-only`: a 1×1, opacity-0 corner that becomes a centred overlay 8pt
 *    under the top edge while focused);
 *  - a `Scroll` (`-scroll`, `bounces: false`, scroll offset tracked through
 *    `onScroll`) whose content translates down by the damped pull
 *    (`translate: [0, pull]`);
 *  - the pull indicator (`-indicator`): absolute at the top, inset-x 0,
 *    48pt tall, `z 10`, centred, non-interactive, `accessibilityLiveRegion:
 *    "polite"`, translated by `pull − 48` so it slides out from above; its
 *    inner row (`-indicator-content`) fades in from the pull and holds a
 *    14pt `refresh-cw` icon (`-indicator-icon`, tinted `secondary`, rotated
 *    0→180° with the pull; 0° under reduced motion) or, while refreshing, a
 *    `sm` (14pt) `ToneSpinner` (`-spinner`, ink), followed by the 13pt/500
 *    muted status label (`-indicator-label`: 下拉刷新 / 松手刷新 / 刷新中,
 *    or Pull to refresh / Release to refresh / Refreshing, or overrides).
 *
 * Pulling: `PanResponder` claims a downward drag past 6pt that is mostly
 * vertical (`dy > |dx|`) while the list is at its top (`scrollY <= 0.5`).
 * Mouse pointers need `allowMouse` (default false, so desktop text selection
 * and mouse scrolling are never hijacked). The pull is damped:
 * `maxPull × (1 − exp(−(dy − 6) / (maxPull × 1.35)))` (defaults: threshold
 * 64, maxPull 104). Crossing the threshold switches the copy to the release
 * state; dropping back below does the reverse. Releasing below the threshold
 * springs the pull back to 0. Releasing at or past it — or pressing the
 * refresh button — starts a refresh: `refreshing` is set (copy 刷新中 /
 * `Refreshing`, spinner shown, indicator pinned at `pull = 48`), `onRefresh()`
 * is awaited (a thrown error is swallowed after returning to rest), and once
 * it settles the copy returns to idle, the pull springs back to 0 and the
 * button re-enables. The refresh button and the gesture are refused while
 * `disabled`. A refusal while refreshing is ignored.
 *
 * Motion: the settle uses the gentle spring (320/34/1) on full motion, a
 * 120ms `out` tween under reduced motion and an immediate set under instant
 * motion. The indicator opacity/offset and the content translate are native
 * interpolations of the pull value, so dragging never re-renders the frame.
 *
 * NSH deviations are documented in `docs-site/src/content/api/pull-refresh.*.md`:
 * the gesture is an NSH `PanResponder` on the frame over a non-bouncing
 * `Scroll` rather than pointer events on an `overflow-y-auto` div; Tone's
 * `impact-light` haptic at the threshold is not played (the library does not
 * import `nsh/mobile`, TONE-024); `locale` / `class` / `className` / `testID`
 * / `style` and the `-scroll` passing-through of `scrollStyle` /
 * `scrollbar={false}` are NSH additions.
 */
import {
  cleanup,
  createAnimatedValue,
  Easing,
  effect,
  locale as nshLocale,
  PanResponder,
  Scroll,
  signal,
  Text,
  View,
  type AnimatedNode,
  type AnimatedValue,
  type GestureResponderEvent,
  type JSX,
  type PanResponderGestureState,
  type ViewStyle,
} from "nsh";
import { Button } from "nsh/base";
import {
  PULL_REFRESH_BUTTON_ICON_SIZE,
  PULL_REFRESH_ICON_ROTATION_DEG,
  PULL_REFRESH_ICON_SIZE,
  PULL_REFRESH_INDICATOR_HEIGHT,
  PULL_REFRESH_OPACITY_CLAMP,
  PULL_REFRESH_OPACITY_GAIN,
  PULL_REFRESH_REFRESH_PULL,
  PULL_REFRESH_SPRING,
  PULL_REFRESH_SPINNER_SIZE,
  applyPullRefreshDamping,
  pullRefreshIndicatorOpacity,
  pullRefreshLook,
  resolvePullRefreshLabels,
  resolvePullRefreshMotion,
  shouldStartPullRefresh,
  type Live,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";
import { ToneSpinner } from "./spinner";

export {
  PULL_REFRESH_BUTTON_CURVE,
  PULL_REFRESH_BUTTON_FONT_SIZE,
  PULL_REFRESH_BUTTON_FONT_WEIGHT,
  PULL_REFRESH_BUTTON_GAP,
  PULL_REFRESH_BUTTON_ICON_SIZE,
  PULL_REFRESH_BUTTON_MARGIN_Y,
  PULL_REFRESH_BUTTON_PAD_X,
  PULL_REFRESH_BUTTON_PAD_Y,
  PULL_REFRESH_BUTTON_RADIUS,
  PULL_REFRESH_DAMPING_FACTOR,
  PULL_REFRESH_DEADZONE,
  PULL_REFRESH_DEFAULT_MAX_PULL,
  PULL_REFRESH_DEFAULT_THRESHOLD,
  PULL_REFRESH_DISABLED_OPACITY,
  PULL_REFRESH_FOCUS_TOP,
  PULL_REFRESH_ICON_ROTATION_DEG,
  PULL_REFRESH_ICON_SIZE,
  PULL_REFRESH_INDICATOR_GAP,
  PULL_REFRESH_INDICATOR_HEIGHT,
  PULL_REFRESH_LABEL_FONT_SIZE,
  PULL_REFRESH_LABEL_FONT_WEIGHT,
  PULL_REFRESH_OPACITY_CLAMP,
  PULL_REFRESH_OPACITY_GAIN,
  PULL_REFRESH_OUT_EASING,
  PULL_REFRESH_REDUCED_MS,
  PULL_REFRESH_REFRESH_PULL,
  PULL_REFRESH_SR_SIZE,
  PULL_REFRESH_SPINNER_SIZE,
  PULL_REFRESH_SPRING,
  applyPullRefreshDamping,
  pullRefreshIconRotation,
  pullRefreshIndicatorOffset,
  pullRefreshIndicatorOpacity,
  pullRefreshLook,
  pullRefreshReleaseReached,
  resolvePullRefreshLabels,
  resolvePullRefreshMaxPull,
  resolvePullRefreshMetrics,
  resolvePullRefreshMotion,
  resolvePullRefreshPhase,
  resolvePullRefreshStatus,
  resolvePullRefreshThreshold,
  shouldStartPullRefresh,
} from "../looks";
export type {
  PullRefreshLabels,
  PullRefreshLook,
  PullRefreshLookOptions,
  PullRefreshMotionSpec,
  PullRefreshPhase,
  PullRefreshReleaseInput,
  PullRefreshThresholdInput,
  ResolvedPullRefreshLabels,
} from "../looks";

export interface TonePullRefreshProps {
  /** Work to run when a pull is released past the threshold or the refresh button is pressed (sync or async; resolves when the refresh ends). */
  onRefresh: () => Promise<void> | void;
  /** Distance the damped pull must reach to trigger a refresh (default 64pt). */
  threshold?: number;
  /** Asymptote of the damped pull (default 104pt). */
  maxPull?: number;
  /** Refuse pulls and the refresh button. */
  disabled?: boolean;
  /** Also respond to a desktop mouse drag (default false: mouse text selection and scrolling are never hijacked). */
  allowMouse?: boolean;
  /** Show the refresh button permanently above the list, in addition to the focus-revealed fallback. */
  showRefreshButton?: boolean;
  /** Controlled refreshing state (NSH addition): when set, the indicator, spinner and copy follow this value instead of the component's own refresh run (e.g. a header button driving the same list). */
  refreshing?: boolean;
  /** Copy while pulling and below the threshold（下拉刷新 / Pull to refresh）. */
  pullingLabel?: string;
  /** Copy once the pull reaches the threshold（松手刷新 / Release to refresh）. */
  releaseLabel?: string;
  /** Copy while the refresh runs（刷新中 / Refreshing）. */
  refreshingLabel?: string;
  /** Copy of the refresh button（刷新内容 / Refresh content）. */
  refreshButtonLabel?: string;
  /** Copy locale (`zh*` → Chinese); falls back to NSH `locale()`. */
  locale?: string;
  /** List content inside the scrolling, translating view. */
  children?: JSX.Element | JSX.Element[];
  /** Extra classes on the frame. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Frame test id; suffixes listed in the docs. */
  testID?: string;
  /** Extra frame style merged last. */
  style?: Live<ViewStyle | undefined>;
}

const bezier = (points: readonly [number, number, number, number]) =>
  Easing.bezier(points[0], points[1], points[2], points[3]);

/**
 * TonePullRefresh: a scrollable list with a damped pull-to-refresh gesture,
 * a native-animated indicator and a keyboard-accessible refresh button.
 */
export function TonePullRefresh(props: TonePullRefreshProps): JSX.Element {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const disabled = (): boolean => !!props.disabled;
  const allowMouse = (): boolean => !!props.allowMouse;
  const showButton = (): boolean => !!props.showRefreshButton;

  const internalRefreshing = signal(false);
  const controlled = (): boolean => props.refreshing !== undefined;
  const refreshing = (): boolean => (controlled() ? !!props.refreshing : internalRefreshing());
  const dragging = signal(false);
  const ready = signal(false);
  const scrollY = signal(0);
  const focusRevealed = signal(false);
  const pull = createAnimatedValue(0);

  const look = pullRefreshLook({
    locale: () => props.locale ?? (nshLocale() as string | undefined),
    threshold: () => props.threshold,
    maxPull: () => props.maxPull,
    style: props.style,
  });

  let mounted = true;
  let inFlight = false;
  let draggingNow = false;
  let lastPull = 0;
  let thresholdArmed = false;
  // PanResponder resets the gesture origin on grant, so the distance travelled
  // between touch-down and the claim is carried here to keep the pull continuous.
  let claimDy = 0;
  let dragBase = 0;

  cleanup(() => {
    mounted = false;
    void pull.stop();
  });

  const labels = () =>
    resolvePullRefreshLabels(props.locale ?? (nshLocale() as string | undefined), {
      pullingLabel: props.pullingLabel,
      releaseLabel: props.releaseLabel,
      refreshingLabel: props.refreshingLabel,
      refreshButtonLabel: props.refreshButtonLabel,
    });
  const statusText = (): string => {
    const copy = labels();
    if (refreshing()) return copy.refreshing;
    return dragging() && ready() ? copy.release : copy.pulling;
  };

  // Indicator opacity = min(1, pull / max(1, min(threshold, 48)) × 1.25) as a clamped
  // native interpolation: it reaches 1 where the Tone formula does.
  const opacityFull = Math.max(1, Math.min(look.threshold, PULL_REFRESH_OPACITY_CLAMP)) / PULL_REFRESH_OPACITY_GAIN;
  const indicatorOpacity: AnimatedNode = pull.interpolate({
    inputRange: [0, opacityFull],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });
  // Icon rotation = round(min(1, pull / max(1, threshold)) × 180); 0 under reduced motion.
  const indicatorRotate: number | AnimatedNode = look.motion.reduced
    ? 0
    : pull.interpolate({
        inputRange: [0, look.threshold],
        outputRange: [0, PULL_REFRESH_ICON_ROTATION_DEG],
        extrapolate: "clamp",
      });

  const animatePullTo = (target: number) => {
    const spec = resolvePullRefreshMotion(look.axis.motion.state());
    lastPull = target;
    if (spec.mode === "instant") {
      void pull.stop();
      pull.set(target);
      return;
    }
    void pull.stop();
    if (spec.mode === "timing") {
      void pull.timing(target, {
        duration: spec.durationMs,
        easing: bezier(spec.easingPoints),
      });
      return;
    }
    const s = spec.spring ?? PULL_REFRESH_SPRING;
    void pull.spring(target, {
      stiffness: s.stiffness,
      damping: s.damping,
      mass: s.mass,
    });
  };

  // Controlled mode: the parent's `refreshing` prop drives the pull offset
  // (48 while refreshing, back to 0 when done) without the component's own run.
  effect(() => {
    if (!controlled()) return;
    animatePullTo(refreshing() ? PULL_REFRESH_REFRESH_PULL : 0);
  });

  const triggerRefresh = (): void => {
    if (disabled() || refreshing() || inFlight) return;
    inFlight = true;
    draggingNow = false;
    dragging.set(false);
    ready.set(false);
    if (!controlled()) {
      internalRefreshing.set(true);
      lastPull = PULL_REFRESH_REFRESH_PULL;
      animatePullTo(PULL_REFRESH_REFRESH_PULL);
    }
    // Start the work in its own turn: callers see the refreshing state first.
    Promise.resolve()
      .then(() => props.onRefresh())
      .catch(() => {
        // A failed refresh still settles back to rest.
      })
      .then(() => {
        inFlight = false;
        if (mounted && !controlled()) {
          internalRefreshing.set(false);
          animatePullTo(0);
        }
      });
  };

  const updatePullFromGesture = (g: PanResponderGestureState) => {
    const raw = dragBase + (Number.isFinite(g.dy) ? g.dy : 0);
    const damped = applyPullRefreshDamping(raw, {
      threshold: look.threshold,
      maxPull: look.maxPull,
    });
    lastPull = damped;
    pull.set(damped);
    const reached = damped >= look.threshold;
    if (reached && !thresholdArmed) {
      thresholdArmed = true;
      ready.set(true);
    } else if (!reached && thresholdArmed) {
      thresholdArmed = false;
      ready.set(false);
    }
  };

  const panHandlers = PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (e: GestureResponderEvent, g: PanResponderGestureState) => {
      const claim = shouldStartPullRefresh({
        dy: g.dy,
        dx: g.dx,
        scrollY: scrollY(),
        disabled: disabled(),
        refreshing: refreshing() || inFlight,
        pointerType: (e as { pointerType?: string | null }).pointerType,
        allowMouse: allowMouse(),
      });
      if (claim) claimDy = Number.isFinite(g.dy) ? g.dy : 0;
      return claim;
    },
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => {
      if (disabled() || refreshing() || inFlight) return;
      draggingNow = true;
      thresholdArmed = false;
      dragBase = claimDy;
      dragging.set(true);
      ready.set(false);
      // The drag starts from rest: stop any running settle and zero the pull.
      void pull.stop();
      lastPull = 0;
      pull.set(0);
    },
    onPanResponderMove: (_e: GestureResponderEvent, g: PanResponderGestureState) => {
      if (!draggingNow) return;
      if (scrollY() > 0.5) {
        // The list started scrolling under the finger: abandon the pull.
        draggingNow = false;
        dragging.set(false);
        ready.set(false);
        animatePullTo(0);
        return;
      }
      updatePullFromGesture(g);
    },
    onPanResponderRelease: (_e: GestureResponderEvent, g: PanResponderGestureState) => {
      if (!draggingNow) return;
      draggingNow = false;
      updatePullFromGesture(g);
      const reached = lastPull >= look.threshold || ready();
      dragging.set(false);
      ready.set(false);
      if (reached) {
        triggerRefresh();
      } else {
        animatePullTo(0);
      }
    },
    onPanResponderTerminate: () => {
      if (!draggingNow) return;
      draggingNow = false;
      dragging.set(false);
      ready.set(false);
      animatePullTo(0);
    },
  }).panHandlers;

  /** Content offset (downward translate) bound to the pull value. */
  const contentTranslate: [number, AnimatedNode] = [0, pull];
  /** Indicator vertical offset: slides out from above the top (`pull − 48`). */
  const indicatorTranslate: [number, AnimatedNode] = [0, pull.sub(PULL_REFRESH_INDICATOR_HEIGHT)];

  const buttonDisabled = (): boolean => disabled() || refreshing();
  const buttonLabel = (): string => {
    const copy = labels();
    return refreshing() ? copy.refreshing : copy.refreshButton;
  };

  // One button tree per placement, returned straight from its `If` branch so its
  // props bind reactively without rebuilding the button on state changes.
  const refreshButton = (visible: boolean): JSX.Element => {
    const button = (
      <Button
        testID={base("refresh")}
        disabled={buttonDisabled()}
        accessibilityLabel={buttonLabel()}
        onPress={() => {
          triggerRefresh();
        }}
        onFocusIn={() => {
          if (!visible) focusRevealed.set(true);
        }}
        onFocusOut={() => {
          if (!visible) focusRevealed.set(false);
        }}
        style={
          visible
            ? look.visibleButtonStyle(buttonDisabled())
            : focusRevealed()
              ? look.buttonStyle(buttonDisabled())
              : look.hiddenButtonStyle
        }
        hoverStyle={visible || focusRevealed() ? look.buttonHoverStyle : undefined}
        focusVisibleStyle={look.buttonFocusStyle}
      >
        <View style={look.buttonContentStyle}>
          <ToneIcon
            name="refresh-cw"
            size={PULL_REFRESH_BUTTON_ICON_SIZE}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={look.buttonIconTint}
          />
          <Text testID={base("refresh-label")} style={look.buttonLabelStyle}>
            {buttonLabel()}
          </Text>
        </View>
      </Button>
    );
    if (visible) return button;
    return <View style={look.fallbackSlotStyle(focusRevealed())}>{button}</View>;
  };

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.frameStyle}
    >
      <If when={showButton()}>{() => refreshButton(true)}</If>
      <If when={!showButton()}>{() => refreshButton(false)}</If>
      <View style={{ position: "relative", flexGrow: 1, flexShrink: 1 }} {...panHandlers}>
        <View
          testID={base("indicator")}
          accessibilityLiveRegion="polite"
          style={{ ...look.indicatorStyle, translate: indicatorTranslate }}
        >
          <View style={{ ...look.indicatorContentStyle, opacity: indicatorOpacity }}>
            <If when={refreshing()}>
              {() => (
                <ToneSpinner
                  testID={base("spinner")}
                  size={PULL_REFRESH_SPINNER_SIZE}
                  tone="primary"
                  accessibilityLabel={statusText()}
                  style={{ alignSelf: "center" }}
                />
              )}
            </If>
            <If when={!refreshing()}>
              {() => (
                <View
                  testID={base("indicator-icon")}
                  style={{
                    ...look.indicatorIconStyle,
                    rotate: indicatorRotate,
                  }}
                >
                  <ToneIcon
                    name="refresh-cw"
                    size={PULL_REFRESH_ICON_SIZE}
                    strokeWidth={TONE_ICON_STROKE}
                    absoluteStrokeWidth
                    tint={look.indicatorIconTint}
                  />
                </View>
              )}
            </If>
            <Text testID={base("indicator-label")} style={look.indicatorLabelStyle}>
              {statusText()}
            </Text>
          </View>
        </View>
        <Scroll
          testID={base("scroll")}
          bounces={false}
          scrollEventThrottle={16}
          onScroll={(e) => {
            scrollY.set(e.offset.y);
          }}
          style={look.scrollStyle}
        >
          <View
            testID={base("content")}
            style={{ width: "100%", translate: contentTranslate }}
          >
            {props.children !== undefined ? props.children : <></>}
          </View>
        </Scroll>
      </View>
    </View>
  );
}

export const PullRefresh = TonePullRefresh;
export type PullRefreshProps = TonePullRefreshProps;
export default TonePullRefresh;
