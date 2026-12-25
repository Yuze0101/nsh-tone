/**
 * TonePresence / ToneCollapse — Tone UI's enter/exit presence wrapper and
 * zero-reflow collapse primitive on NSH.
 *
 * NSH has no declarative AnimatePresence, so presence keeps its children
 * mounted through the exit animation: `createMotion` provides opacity,
 * translateY and scale channels bound to the wrapper; enter springs them from
 * the variant's initial frame with the gentle (320/34/1) or tactile
 * (500/30/0.8) spring, exit tweens to the exit frame over 110ms on Tone's
 * exit curve, and the wrapper unmounts once the exit settles. Reduced motion
 * fades opacity over 120ms without travel or scale; instant cuts at once.
 * `triggerKey` changes wait for the current content to exit, then mount and
 * enter the new key (`mode="wait"`); showing again during an exit interrupts
 * it and springs back smoothly. The first render with `show` already true
 * appears settled without an entrance, as AnimatePresence `initial={false}`.
 *
 * `ToneCollapse` clips its inner content with an animated height (0 while
 * closed, the content's own height while open) via NSH layout animation on
 * the 180ms enter / 120ms exit curves plus an opacity transition; reduced
 * motion flips the geometry at once and fades opacity over 120ms; instant
 * cuts. Closed regions refuse pointer input and are hidden from assistive
 * technology. `unmountOnExit` removes children after the exit settles, and
 * `onTransitionDone(open)` reports each settle.
 */
import {
  cleanup,
  createMotion,
  Easing,
  effect,
  signal,
  untracked,
  View,
  type JSX,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { TONE_EASINGS } from "../motion";
import {
  PRESENCE_COLLAPSE_ENTER_MS,
  PRESENCE_COLLAPSE_EXIT_MS,
  PRESENCE_ENTER_FRAME_MS,
  PRESENCE_REDUCED_MS,
  presenceLook,
  read,
  type Live,
  type PresenceChannels,
  type TonePresenceVariant,
} from "../looks";

export type { TonePresenceVariant };

export interface TonePresenceProps {
  /** Show the content; hiding runs the exit before unmounting. */
  show: boolean;
  /** Enter/exit preset (default `"fade-scale"`); `"collapse"` delegates to `ToneCollapse`. */
  variant?: TonePresenceVariant;
  /** Changing it while shown exits the old content, then enters the new key. */
  triggerKey?: string | number;
  /** Extra Tailwind classes for the wrapper (or collapse root). */
  className?: string;
  class?: string;
  /** Extra style merged over the wrapper. */
  style?: Live<ViewStyle | undefined>;
  /** Root id for tests; the animated wrapper (or the collapse root). */
  testID?: string;
  /** Content kept mounted through exit; wrap bare strings in `<Text>`. */
  children?: JSX.Element | JSX.Element[];
}

export interface ToneCollapseProps {
  /** Expanded (`true`, the content's own height) or collapsed (`false`, height 0). */
  open: boolean;
  /** Classes for the clipping inner container. */
  innerClassName?: string;
  innerClass?: string;
  /** Unmount children after the collapse transition settles (default `false`). */
  unmountOnExit?: boolean;
  /** Called once after an expand or collapse settles, with the new open state. */
  onTransitionDone?: (open: boolean) => void;
  /** Extra Tailwind classes for the root. */
  className?: string;
  class?: string;
  /** Extra style merged over the collapse root (keep padding on the inner wrapper). */
  style?: Live<ViewStyle | undefined>;
  /** Extra style for the clipping inner container. */
  innerStyle?: Live<ViewStyle | undefined>;
  /** Root id; inner wrapper `${testID}-inner`. */
  testID?: string;
  /** Collapsed content; stays mounted unless `unmountOnExit` removes it. */
  children?: JSX.Element | JSX.Element[];
}

const bezier = (points: readonly [number, number, number, number]) =>
  Easing.bezier(points[0], points[1], points[2], points[3]);

/**
 * ToneCollapse: clips its children with a 0 ↔ natural height reveal and an
 * opacity transition; closed content is inert to pointers and hidden from
 * screen readers.
 */
export function ToneCollapse(props: ToneCollapseProps) {
  const look = presenceLook();
  const initialOpen = untracked(() => !!props.open);
  const initialUnmount = untracked(() => !!props.unmountOnExit);
  const visualOpen = signal(initialOpen);
  const mounted = signal(initialUnmount ? initialOpen : true);
  let rootRef: ViewRef | null = null;
  let alive = true;
  let run = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let prevOpen = initialOpen;
  let prevUnmount = initialUnmount;
  let settled = true;

  const isOpen = () => !!props.open;
  const unmountOnExit = () => !!props.unmountOnExit;
  const id = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const clearTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };

  const reportDone = (nextOpen: boolean) => {
    if (settled) return;
    settled = true;
    untracked(() => props.onTransitionDone?.(nextOpen));
  };

  effect(() => {
    const open = isOpen();
    const unmount = unmountOnExit();
    if (open === prevOpen && unmount === prevUnmount) return;
    const openChanged = open !== prevOpen;
    prevOpen = open;
    prevUnmount = unmount;
    untracked(() => {
      clearTimer();
      run++;
      const runId = run;
      if (openChanged) settled = false;
      const st = look.state();
      const instant = st.instant;
      const reduced = st.reduced && !instant;
      const animate = !instant;
      const enterWave = (
        afterStart?: () => void,
      ) => {
        // A freshly mounted child starts closed, then opens on the next
        // frame so its height and opacity animate in.
        timer = setTimeout(() => {
          timer = undefined;
          if (!alive || runId !== run) return;
          if (!reduced && rootRef) {
            rootRef.animateLayout({
              type: "bezier",
              bezier: [TONE_EASINGS.out!.points[0], TONE_EASINGS.out!.points[1], TONE_EASINGS.out!.points[2], TONE_EASINGS.out!.points[3]],
              duration: PRESENCE_COLLAPSE_ENTER_MS,
            });
          }
          visualOpen.set(true);
          afterStart?.();
          if (openChanged) {
            const wait = reduced ? PRESENCE_REDUCED_MS : PRESENCE_COLLAPSE_ENTER_MS;
            timer = setTimeout(() => {
              timer = undefined;
              if (!alive || runId !== run) return;
              reportDone(true);
            }, wait);
          }
        }, PRESENCE_ENTER_FRAME_MS);
      };
      const finishAfter = (nextOpen: boolean, wait: number, after?: () => void) => {
        timer = setTimeout(() => {
          timer = undefined;
          if (!alive || runId !== run) return;
          after?.();
          reportDone(nextOpen);
        }, wait);
      };

      if (!unmount) {
        if (open) {
          if (!animate) {
            visualOpen.set(true);
            if (openChanged) reportDone(true);
            return;
          }
          if (!reduced && rootRef) {
            rootRef.animateLayout({
              type: "bezier",
              bezier: [TONE_EASINGS.out!.points[0], TONE_EASINGS.out!.points[1], TONE_EASINGS.out!.points[2], TONE_EASINGS.out!.points[3]],
              duration: PRESENCE_COLLAPSE_ENTER_MS,
            });
          }
          visualOpen.set(true);
          if (openChanged) {
            finishAfter(true, reduced ? PRESENCE_REDUCED_MS : PRESENCE_COLLAPSE_ENTER_MS);
          }
          return;
        }
        if (!animate) {
          visualOpen.set(false);
          if (openChanged) reportDone(false);
          return;
        }
        if (!reduced && rootRef) {
          rootRef.animateLayout({
            type: "bezier",
            bezier: [TONE_EASINGS.exit!.points[0], TONE_EASINGS.exit!.points[1], TONE_EASINGS.exit!.points[2], TONE_EASINGS.exit!.points[3]],
            duration: PRESENCE_COLLAPSE_EXIT_MS,
          });
        }
        visualOpen.set(false);
        if (openChanged) {
          finishAfter(false, reduced ? PRESENCE_REDUCED_MS : PRESENCE_COLLAPSE_EXIT_MS);
        }
        return;
      }

      // unmountOnExit: the subtree is only present while open or exiting.
      if (open) {
        const alreadyMounted = mounted();
        mounted.set(true);
        if (!animate) {
          visualOpen.set(true);
          if (openChanged) reportDone(true);
          return;
        }
        if (alreadyMounted) {
          if (!reduced && rootRef) {
            rootRef.animateLayout({
              type: "bezier",
              bezier: [TONE_EASINGS.out!.points[0], TONE_EASINGS.out!.points[1], TONE_EASINGS.out!.points[2], TONE_EASINGS.out!.points[3]],
              duration: PRESENCE_COLLAPSE_ENTER_MS,
            });
          }
          visualOpen.set(true);
          if (openChanged) {
            finishAfter(true, reduced ? PRESENCE_REDUCED_MS : PRESENCE_COLLAPSE_ENTER_MS);
          }
        } else {
          visualOpen.set(false);
          enterWave();
        }
        return;
      }

      if (!mounted() && !openChanged) return;
      if (!animate) {
        visualOpen.set(false);
        mounted.set(false);
        if (openChanged) reportDone(false);
        return;
      }
      if (!reduced && rootRef) {
        rootRef.animateLayout({
          type: "bezier",
          bezier: [TONE_EASINGS.exit!.points[0], TONE_EASINGS.exit!.points[1], TONE_EASINGS.exit!.points[2], TONE_EASINGS.exit!.points[3]],
          duration: PRESENCE_COLLAPSE_EXIT_MS,
        });
      }
      visualOpen.set(false);
      finishAfter(false, reduced ? PRESENCE_REDUCED_MS : PRESENCE_COLLAPSE_EXIT_MS, () => {
        mounted.set(false);
      });
    });
  });

  cleanup(() => {
    alive = false;
    run++;
    clearTimer();
  });

  return (
    <If when={mounted() || !unmountOnExit()}>
      {() => (
        <View
          testID={props.testID}
          ref={(node: ViewRef) => {
            rootRef = node;
          }}
          accessibilityElementsHidden={!isOpen()}
          importantForAccessibility={isOpen() ? undefined : "no-hide-descendants"}
          class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
          style={{
            ...(read(props.style) ?? {}),
            ...look.collapseRootStyle(visualOpen(), isOpen()),
          }}
        >
          <View
            testID={id("inner")}
            class={[props.innerClassName, props.innerClass].filter(Boolean).join(" ") || undefined}
            style={{ ...look.collapseInnerStyle(), ...(read(props.innerStyle) ?? {}) }}
          >
            {props.children}
          </View>
        </View>
      )}
    </If>
  );
}

type PresencePhase = "closed" | "entering" | "open" | "exiting";

/**
 * TonePresence: unified enter/exit wrapper with spring scale/slide/pop or
 * `ToneCollapse` delegation. Keeps children mounted through exit and
 * unmounts after the exit settles.
 */
export function TonePresence(props: TonePresenceProps) {
  const look = presenceLook({ variant: () => props.variant, style: () => read(props.style) });
  const isOpen = () => !!props.show;
  const isCollapse = () => look.variant() === "collapse";
  const currentKey = () => props.triggerKey ?? "tone-presence";
  const classes = () => [props.className, props.class].filter(Boolean).join(" ") || undefined;

  const initialShow = untracked(isOpen);
  const initialKey = untracked(currentKey);
  const present = signal(initialShow);
  const shownKey = signal<string | number>(initialKey);
  const phase = signal<PresencePhase>(initialShow ? "open" : "closed");
  const motion = createMotion();
  let alive = true;
  let run = 0;
  let prevShow = initialShow;
  let prevKey = initialKey;
  let targetShow = initialShow;
  let targetKey: string | number | null = initialShow ? initialKey : null;

  const applyChannels = (channels: PresenceChannels) => {
    motion.opacity.set(channels.opacity);
    motion.translateY.set(channels.translateY);
    motion.scale.set(channels.scale);
  };

  const startEnter = (key: string | number, reverse = false) => {
    const runId = ++run;
    const spec = look.motion();
    present.set(true);
    shownKey.set(key);
    targetKey = key;
    if (spec.instant) {
      applyChannels(spec.animate);
      phase.set("open");
      return;
    }
    if (!reverse) applyChannels(spec.enterFrom);
    phase.set("entering");
    const settle = () => {
      if (!alive || runId !== run) return;
      if (phase() === "entering") phase.set("open");
    };
    if (spec.reduced) {
      motion.translateY.set(spec.animate.translateY);
      motion.scale.set(spec.animate.scale);
      motion.opacity
        .timing(spec.animate.opacity, {
          duration: spec.enterMs,
          easing: bezier(TONE_EASINGS.out!.points),
        })
        .then(settle);
      return;
    }
    const spring = spec.spring ?? { stiffness: 320, damping: 34, mass: 1 };
    Promise.all([
      motion.opacity.spring(spec.animate.opacity, spring),
      motion.translateY.spring(spec.animate.translateY, spring),
      motion.scale.spring(spec.animate.scale, spring),
    ]).then(settle);
  };

  const startExit = (onSettled: () => void) => {
    const runId = ++run;
    const spec = look.motion();
    if (spec.instant) {
      onSettled();
      return;
    }
    phase.set("exiting");
    const finish = () => {
      if (!alive || runId !== run) return;
      onSettled();
    };
    if (spec.reduced) {
      motion.opacity
        .timing(spec.exitTo.opacity, {
          duration: spec.exitMs,
          easing: bezier(TONE_EASINGS.out!.points),
        })
        .then(finish);
      return;
    }
    const easing = bezier(TONE_EASINGS.exit!.points);
    Promise.all([
      motion.opacity.timing(spec.exitTo.opacity, { duration: spec.exitMs, easing }),
      motion.translateY.timing(spec.exitTo.translateY, { duration: spec.exitMs, easing }),
      motion.scale.timing(spec.exitTo.scale, { duration: spec.exitMs, easing }),
    ]).then(finish);
  };

  const finishExit = () => {
    if (!alive) return;
    if (targetShow && targetKey !== null) {
      if (targetKey === shownKey()) {
        startEnter(targetKey, true);
        return;
      }
      // mode="wait": remove the old subtree, then mount and enter the new key.
      const nextKey = targetKey;
      present.set(false);
      phase.set("closed");
      shownKey.set(nextKey);
      const runId = ++run;
      setTimeout(() => {
        if (!alive || runId !== run) return;
        if (!targetShow || targetKey === null) return;
        startEnter(nextKey);
      }, 0);
      return;
    }
    present.set(false);
    phase.set("closed");
  };

  effect(() => {
    const variant = look.variant();
    const want = isOpen();
    const wantKey = currentKey();
    if (variant === "collapse") {
      if (want === prevShow && wantKey === prevKey) return;
      prevShow = want;
      prevKey = wantKey;
      untracked(() => {
        run++;
        motion.stop();
        if (want) {
          present.set(true);
          shownKey.set(wantKey);
          targetShow = true;
          targetKey = wantKey;
          applyChannels(look.motion().animate);
          phase.set("open");
        } else {
          present.set(false);
          targetShow = false;
          targetKey = null;
          phase.set("closed");
        }
      });
      return;
    }
    if (want === prevShow && wantKey === prevKey) return;
    prevShow = want;
    prevKey = wantKey;
    untracked(() => {
      if (want) {
        targetShow = true;
        targetKey = wantKey;
        if (!present()) {
          startEnter(wantKey);
        } else if (shownKey() !== wantKey) {
          if (phase() !== "exiting") startExit(finishExit);
        } else if (phase() === "exiting") {
          startEnter(wantKey, true);
        }
      } else {
        targetShow = false;
        targetKey = null;
        if (present() && phase() !== "exiting") startExit(finishExit);
      }
    });
  });

  cleanup(() => {
    alive = false;
    run++;
    motion.stop();
  });

  return (
    <>
      <If when={isCollapse()}>
        {() => (
          <ToneCollapse
            open={isOpen()}
            class={classes()}
            style={props.style}
            testID={props.testID}
          >
            {props.children}
          </ToneCollapse>
        )}
      </If>
      <If when={!isCollapse()}>
        {() => (
          <If when={present()}>
            {() => (
              <View
                testID={props.testID}
                class={classes()}
                style={{ ...look.rootStyle(), ...motion.style }}
              >
                {props.children}
              </View>
            )}
          </If>
        )}
      </If>
    </>
  );
}

export type PresenceProps = TonePresenceProps;
export type CollapseProps = ToneCollapseProps;
export { TonePresence as Presence, ToneCollapse as Collapse };
