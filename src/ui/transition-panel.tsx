/**
 * ToneTransitionPanel — Tone UI's compositor-safe keyed view transition panel
 * on NSH (bucket C: sharedElement + presence).
 *
 * Changing `activeKey` cross-fades and slides the new content in from
 * `direction` (14pt, mirrored for RTL locales) while the outgoing content
 * slides the other way at 65% travel and fades out. NSH has no React
 * AnimatePresence, so scenes are snapshotted from `children` per key and
 * kept mounted in a small list: the entering scene enters on the gentle
 * spring (opacity 0→1, translateX offset→0, 320/34/1), the outgoing scene is
 * popped out of layout (absolute overlay, pointer events off, hidden from
 * assistive technology) and exits in 110ms on Tone's exit curve before it
 * unmounts. Reduced motion drops the travel for a 120ms opacity fade on
 * both sides; instant cuts (old scenes unmount at once, new content appears
 * at rest); the first render is already settled (`initial={false}`).
 *
 * The root is relative and clips travel so slides never widen the layout.
 * Content changes are keyed: update `activeKey` whenever `children` changes
 * to trigger a transition (signals read inside the content stay reactive).
 */
import {
  cleanup,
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
import {
  read,
  TRANSITION_PANEL_GENTLE_SPRING,
  transitionPanelLook,
  type Live,
  type TransitionPanelMotionSpec,
} from "../looks";

export interface ToneTransitionPanelProps {
  /** Identity of the active scene; changing it animates the old scene out and the new one in. */
  activeKey: string | number;
  /** Forward (`>= 0`, default `1`) or backward (`< 0`) travel; mirrored in RTL locales. */
  direction?: number;
  /** Extra classes on the root. */
  className?: string;
  class?: string;
  /** Extra style merged over the relative clipped root. */
  style?: Live<ViewStyle | undefined>;
  /** NSH extension: copy/locale tag for the RTL direction lookup (defaults to the NSH locale). */
  locale?: string;
  /** Root id; suffixes `-track` (scene container) and `-scene-<id>` (each mounted scene, ids from 1). */
  testID?: string;
  /** Content of the active scene (wrap bare strings in `<Text>`). */
  children?: JSX.Element | JSX.Element[] | null;
}

type SceneStatus = "entering" | "current" | "exiting";

interface TransitionPanelScene {
  id: number;
  key: string | number;
  node: JSX.Element | JSX.Element[] | null | undefined;
  status: SceneStatus;
  opacity: AnimatedValue;
  x: AnimatedValue;
}

/**
 * ToneTransitionPanel: keyed directional cross-fade/slide panel with
 * popped-out exiting scenes, RTL mirroring, reduced/instant modes and
 * first-render settling.
 */
export function ToneTransitionPanel(props: ToneTransitionPanelProps) {
  const look = transitionPanelLook({
    direction: () => props.direction,
    locale: () => props.locale ?? nshLocale(),
    style: () => read(props.style),
  });

  const firstKey = untracked(() => props.activeKey);
  const firstNode = untracked(() => props.children);
  const firstOpacity = createAnimatedValue(1);
  const firstX = createAnimatedValue(0);
  let nextId = 2;
  let lastKey: string | number = firstKey;
  let alive = true;

  const scenes = signal<TransitionPanelScene[]>([
    { id: 1, key: firstKey, node: firstNode, status: "current", opacity: firstOpacity, x: firstX },
  ]);

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const settleCurrent = (id: number) => {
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

  const removeScene = (id: number) => {
    if (!alive) return;
    const cur = scenes();
    if (!cur.some((scene) => scene.id === id)) return;
    scenes.set(cur.filter((scene) => scene.id !== id));
  };

  const animateEnter = (scene: TransitionPanelScene, spec: TransitionPanelMotionSpec) => {
    if (spec.instant) {
      scene.opacity.set(spec.enterToOpacity);
      scene.x.set(spec.enterToX);
      settleCurrent(scene.id);
      return;
    }
    const enter = () => settleCurrent(scene.id);
    if (spec.reduced || !spec.spring) {
      const options = { duration: spec.enterMs, easing: spec.enterEasing };
      Promise.all([
        scene.opacity.timing(spec.enterToOpacity, options),
        scene.x.timing(spec.enterToX, options),
      ]).then(enter);
      return;
    }
    const spring = spec.spring ?? TRANSITION_PANEL_GENTLE_SPRING;
    Promise.all([
      scene.opacity.spring(spec.enterToOpacity, spring),
      scene.x.spring(spec.enterToX, spring),
    ]).then(enter);
  };

  const animateExit = (scene: TransitionPanelScene, spec: TransitionPanelMotionSpec) => {
    if (spec.instant) {
      removeScene(scene.id);
      return;
    }
    const options = { duration: spec.exitMs, easing: spec.exitEasing };
    Promise.all([
      scene.opacity.timing(spec.exitToOpacity, options),
      scene.x.timing(spec.exitToX, options),
    ]).then(() => removeScene(scene.id));
  };

  const transitionTo = (
    key: string | number,
    node: JSX.Element | JSX.Element[] | null | undefined,
    spec: TransitionPanelMotionSpec
  ) => {
    const prev = scenes();
    if (spec.instant) {
      for (const scene of prev) {
        scene.opacity.stop();
        scene.x.stop();
      }
      scenes.set([
        {
          id: nextId++,
          key,
          node,
          status: "current",
          opacity: createAnimatedValue(spec.enterToOpacity),
          x: createAnimatedValue(spec.enterToX),
        },
      ]);
      return;
    }
    const next: TransitionPanelScene[] = [];
    const leaving: TransitionPanelScene[] = [];
    for (const scene of prev) {
      if (scene.status === "exiting") {
        next.push(scene);
        continue;
      }
      const marked: TransitionPanelScene = { ...scene, status: "exiting" };
      next.push(marked);
      leaving.push(marked);
    }
    const entering: TransitionPanelScene = {
      id: nextId++,
      key,
      node,
      status: "entering",
      opacity: createAnimatedValue(spec.enterFromOpacity),
      x: createAnimatedValue(spec.enterFromX),
    };
    next.push(entering);
    scenes.set(next);
    for (const scene of leaving) animateExit(scene, spec);
    animateEnter(entering, spec);
  };

  effect(() => {
    const key = props.activeKey;
    if (key === lastKey) return;
    lastKey = key;
    const node = untracked(() => props.children);
    const spec = untracked(() => look.motion());
    untracked(() => transitionTo(key, node, spec));
  });

  cleanup(() => {
    alive = false;
    for (const scene of untracked(() => scenes())) {
      scene.opacity.stop();
      scene.x.stop();
    }
  });

  const classes = () => [props.className, props.class].filter(Boolean).join(" ") || undefined;

  return (
    <View testID={props.testID} class={classes()} style={look.rootStyle}>
      <View testID={base("track")} style={look.trackStyle}>
        <Each of={scenes()} key={(scene) => scene.id}>
          {(scene) => {
            const exiting = () => scene().status === "exiting";
            return (
              <View
                testID={base(`scene-${scene().id}`)}
                style={{
                  ...look.sceneStyle(exiting()),
                  opacity: scene().opacity,
                  translate: [scene().x, 0],
                }}
                accessibilityElementsHidden={exiting()}
                importantForAccessibility={exiting() ? "no-hide-descendants" : undefined}
              >
                {scene().node}
              </View>
            );
          }}
        </Each>
      </View>
    </View>
  );
}

export const TransitionPanel = ToneTransitionPanel;
export type TransitionPanelProps = ToneTransitionPanelProps;

export default ToneTransitionPanel;
