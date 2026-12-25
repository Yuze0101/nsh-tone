/**
 * TonePageTransition — Tone UI's router-agnostic spatial page transition
 * container on NSH (bucket C: NavStack + sharedElement).
 *
 * Follows Tone's spatial motion rules with native `createAnimatedValue`
 * channels (NSH has no `motion/react` and no browser View Transitions API):
 * - `sibling` (default) / `fade`: calm opacity cross-fade (180ms enter on the
 *   out curve, 120ms exit on the exit curve), zero travel;
 * - `forward` / `back`: restrained 14pt directional travel on enter (back
 *   −14pt) over 180ms, exiting to −6pt (forward) or +10pt (back) over 120ms;
 *   RTL mirrors the signs;
 * - `none`: plain container with a 0ms cut (children update in place);
 * - `mode="enter"` (default): the new scene enters while the previous one
 *   unmounts at once; `mode="presence"`: the old scene exits first and the new
 *   one enters after it settles (`AnimatePresence mode="wait"`);
 * - first render is settled (`initial={false}`); reduced motion fades
 *   opacity over 120ms with no travel; instant motion cuts with no animation.
 *
 * `viewTransitionName` maps to NSH's native `sharedElement` key on the page
 * root so a `NavStack` push/pop can pair the page with another view.
 * `resolveToneNavDirection` derives forward/back/sibling from pathnames.
 * `startToneViewTransition` and `useToneViewTransition` keep Tone's API: NSH
 * has no document View Transitions, so they run the update synchronously and
 * report `isSupported` as false.
 */
import {
  cleanup,
  computed,
  createAnimatedValue,
  effect,
  locale as nshLocale,
  signal,
  untracked,
  View,
  type AnimatedValue,
  type JSX,
  type ViewStyle,
} from "nsh";
import { read, pageTransitionLook, type Live, type TonePageTransitionKind, type TonePageTransitionMode } from "../looks";
import { useToneMotion } from "../runtime";

export type { TonePageTransitionKind, TonePageTransitionMode };

/** Handle-shaped result of a View Transition helper call (Tone API compatibility). */
export interface ToneViewTransitionHandle {
  finished?: Promise<void>;
  ready?: Promise<void>;
  updateCallbackDone?: Promise<void>;
}

export interface ToneViewTransitionOptions {
  kind?: TonePageTransitionKind;
  types?: string[];
}

/**
 * Runs a route update with Tone's View Transition semantics. NSH has no
 * browser View Transitions API, so the update always runs synchronously and
 * no handle is returned (the same fallback Tone uses when the API is absent).
 */
export function startToneViewTransition(
  update: () => void | Promise<void>,
  options?: ToneViewTransitionOptions
): ToneViewTransitionHandle | null {
  void options;
  void update();
  return null;
}

export interface ToneViewTransitionApi {
  /** Run the update; NSH always applies it synchronously and returns `null`. */
  start: (
    update: () => void | Promise<void>,
    options?: ToneViewTransitionOptions
  ) => ToneViewTransitionHandle | null;
  /** Whether browser View Transitions are available (always `false` on NSH). */
  isSupported: () => boolean;
  /** Effective reduced-motion flag from the ambient motion state. */
  reduced: () => boolean;
}

/**
 * Hook exposing Tone's View Transition helper with support and reduced-motion
 * accessors. On NSH `isSupported()` is always false and `start` runs the
 * update synchronously (after checking reduced motion, matching Tone's early
 * return).
 */
export function useToneViewTransition(): ToneViewTransitionApi {
  const motion = useToneMotion();
  const reduced = () => motion.state().reduced;
  return {
    start: (update, options) => {
      if (reduced()) {
        void update();
        return null;
      }
      return startToneViewTransition(update, options);
    },
    isSupported: () => false,
    reduced,
  };
}

export interface TonePageTransitionProps {
  /** Key identifying the active page or route segment (pathname or view id). */
  transitionKey: string | number;
  /** Spatial relationship: `"sibling"` (default), `"forward"`, `"back"`, `"fade"` or `"none"`. */
  kind?: TonePageTransitionKind;
  /** `"enter"` (default) animates new content on key change; `"presence"` exits first, then enters. */
  mode?: TonePageTransitionMode;
  /** Optional shared-element key applied to the page root (Tone's view-transition-name). */
  viewTransitionName?: string;
  className?: string;
  class?: string;
  /** Extra style merged over the root (`minWidth: 0`). */
  style?: Live<ViewStyle | undefined>;
  /** NSH extension: locale tag for the RTL direction lookup (defaults to the NSH locale). */
  locale?: string;
  /** NSH extension: root id. */
  testID?: string;
  /** Active page content (wrap bare strings in `<Text>`). */
  children?: JSX.Element | JSX.Element[] | null;
}

type PageSceneStatus = "entering" | "current" | "exiting";

interface PageScene {
  id: number;
  key: string | number;
  node: JSX.Element | JSX.Element[] | null | undefined;
  status: PageSceneStatus;
  opacity: AnimatedValue;
  x: AnimatedValue;
}

/**
 * TonePageTransition: router-agnostic page transition container with
 * sibling/fade cross-fades, forward/back 14pt directional travel, `none` and
 * instant cuts, `enter` and `presence` modes, reduced-motion fades and
 * sharedElement mapping for `viewTransitionName`.
 */
export function TonePageTransition(props: TonePageTransitionProps) {
  const look = pageTransitionLook({
    kind: () => props.kind,
    locale: () => props.locale ?? nshLocale(),
    style: () => read(props.style),
  });

  const firstKey = untracked(() => props.transitionKey);
  const firstNode = untracked(() => props.children);
  let nextId = 2;
  let alive = true;
  let exitRun = 0;
  let pending: { key: string | number; node: JSX.Element | JSX.Element[] | null | undefined } | null = null;
  let lastKey: string | number = firstKey;
  let lastCut = untracked(() => look.motion().cut);
  // Only a boolean cut change should re-run the key effect: kind/motion changes
  // that keep the cut state must not disturb the mounted scene's bindings.
  const cutSignal = computed(() => look.motion().cut);

  const scenes = signal<PageScene[]>([
    { id: 1, key: firstKey, node: firstNode, status: "current", opacity: createAnimatedValue(1), x: createAnimatedValue(0) },
  ]);

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const classes = () => [props.className, props.class].filter(Boolean).join(" ") || undefined;

  const stopScenes = (list: PageScene[]) => {
    for (const scene of list) {
      scene.opacity.stop();
      scene.x.stop();
    }
  };

  const markCurrent = (id: number) => {
    if (!alive) return;
    const cur = scenes();
    let changed = false;
    const next = cur.map((scene) => {
      if (scene.id === id && scene.status === "entering") {
        changed = true;
        return { ...scene, status: "current" as const };
      }
      return scene;
    });
    if (changed) scenes.set(next);
  };

  const startEnter = (scene: PageScene, spec: ReturnType<typeof look.motion>) => {
    const options = { duration: spec.enterMs, easing: spec.enterEasing };
    Promise.all([
      scene.opacity.timing(spec.enterToOpacity, options),
      scene.x.timing(spec.enterToX, options),
    ]).then(() => markCurrent(scene.id));
  };

  const resetCurrent = (key: string | number, node: JSX.Element | JSX.Element[] | null | undefined) => {
    exitRun++;
    pending = null;
    stopScenes(scenes());
    scenes.set([
      {
        id: nextId++,
        key,
        node,
        status: "current",
        opacity: createAnimatedValue(1),
        x: createAnimatedValue(0),
      },
    ]);
  };

  const enterChange = (
    key: string | number,
    node: JSX.Element | JSX.Element[] | null | undefined,
    spec: ReturnType<typeof look.motion>
  ) => {
    exitRun++;
    pending = null;
    stopScenes(scenes());
    const scene: PageScene = {
      id: nextId++,
      key,
      node,
      status: "entering",
      opacity: createAnimatedValue(spec.enterFromOpacity),
      x: createAnimatedValue(spec.enterFromX),
    };
    scenes.set([scene]);
    startEnter(scene, spec);
  };

  const mountPending = () => {
    const next = pending;
    pending = null;
    if (!alive || !next) return;
    const spec = look.motion();
    stopScenes(scenes());
    const scene: PageScene = {
      id: nextId++,
      key: next.key,
      node: next.node,
      status: "entering",
      opacity: createAnimatedValue(spec.enterFromOpacity),
      x: createAnimatedValue(spec.enterFromX),
    };
    scenes.set([scene]);
    startEnter(scene, spec);
  };

  const presenceChange = (
    key: string | number,
    node: JSX.Element | JSX.Element[] | null | undefined,
    spec: ReturnType<typeof look.motion>
  ) => {
    pending = { key, node };
    const cur = scenes()[0];
    if (!cur) {
      mountPending();
      return;
    }
    if (cur.status === "exiting") return;
    const exiting: PageScene = { ...cur, status: "exiting" };
    scenes.set([exiting]);
    const options = { duration: spec.exitMs, easing: spec.exitEasing };
    const runId = ++exitRun;
    Promise.all([
      exiting.opacity.timing(spec.exitToOpacity, options),
      exiting.x.timing(spec.exitToX, options),
    ]).then(() => {
      if (!alive || runId !== exitRun) return;
      mountPending();
    });
  };

  effect(() => {
    const key = props.transitionKey;
    const cut = cutSignal();
    if (key === lastKey && cut === lastCut) return;
    const keyChanged = key !== lastKey;
    const cutChanged = cut !== lastCut;
    lastKey = key;
    lastCut = cut;
    const node = untracked(() => props.children);
    const spec = untracked(() => look.motion());
    const presence = untracked(() => props.mode === "presence");
    untracked(() => {
      if (cut) {
        resetCurrent(key, node);
        return;
      }
      if (cutChanged && !keyChanged) {
        resetCurrent(key, node);
        return;
      }
      if (!keyChanged) return;
      if (presence) {
        presenceChange(key, node, spec);
      } else {
        enterChange(key, node, spec);
      }
    });
  });

  cleanup(() => {
    alive = false;
    exitRun++;
    pending = null;
    for (const scene of untracked(() => scenes())) {
      scene.opacity.stop();
      scene.x.stop();
    }
  });

  return (
    <>
      <If when={look.cut()}>
        {() => (
          <View testID={props.testID} class={classes()} sharedElement={props.viewTransitionName} style={look.rootStyle}>
            {props.children}
          </View>
        )}
      </If>
      <If when={!look.cut()}>
        {() => (
          <View testID={props.testID} style={look.wrapperStyle}>
            <Each of={scenes()} key={(scene) => scene.id}>
              {(scene) => (
                <View
                  testID={base(`scene-${scene().id}`)}
                  class={classes()}
                  sharedElement={props.viewTransitionName}
                  style={{
                    ...look.rootStyle,
                    opacity: scene().opacity,
                    translate: [scene().x, 0],
                  }}
                >
                  {scene().node}
                </View>
              )}
            </Each>
          </View>
        )}
      </If>
    </>
  );
}

export const PageTransition = TonePageTransition;
export type PageTransitionKind = TonePageTransitionKind;
export type PageTransitionMode = TonePageTransitionMode;
export type PageTransitionProps = TonePageTransitionProps;
export type PageTransitionHandle = ToneViewTransitionHandle;

export default TonePageTransition;
