/**
 * Runtime layer for NSH Tone: theme scopes and reactive access to the current
 * axis settings. NSH has no CSS-variable subtrees, so `ToneThemeScope`
 * provides override signals through TSX `context()`; look functions read
 * them through `useToneScope()` / `useToneMetrics()` and compute styles in TS.
 *
 * Scope covers density / font size / radius / font weight / motion mode.
 * Canvas, accent and light/dark remain global (`ToneThemeController` /
 * `setColorScheme`), per D-009 and Pending P-002.
 */
import { View, computed, context, type JSX } from "nsh";
import {
  DEFAULT_TONE_CONFIG,
  deriveMetrics,
  toneThemeConfig,
  type ToneDensity,
  type ToneFontSize,
  type ToneFontWeight,
  type ToneMetrics,
  type ToneMotionMode,
  type ToneRadius,
} from "./theme";
import {
  resolveMotion,
  resolveTransition,
  type ToneMotionState,
  type ToneTimingFunction,
  type ToneTransition,
  type ToneTransitionSpec,
} from "./motion";

export interface ToneScopeValue {
  density: () => ToneDensity;
  fontSize: () => ToneFontSize;
  radius: () => ToneRadius;
  fontWeight: () => ToneFontWeight;
  motion: () => ToneMotionMode;
}

const ScopeContext = context<ToneScopeValue | null>(null);

export interface ToneThemeScopeProps {
  density?: ToneDensity;
  fontSize?: ToneFontSize;
  radius?: ToneRadius;
  /** `weight` and `fontWeight` are aliases. */
  fontWeight?: ToneFontWeight;
  weight?: ToneFontWeight;
  motion?: ToneMotionMode;
  children?: JSX.Element | JSX.Element[];
}

/**
 * Overrides axis settings for its subtree. Unset axes inherit the nearest
 * outer scope, then the global config. Values may be plain or reactive via
 * props (NSH props are live getters).
 */
export function ToneThemeScope(props: ToneThemeScopeProps) {
  const parent = ScopeContext();
  const density = computed<ToneDensity>(
    () => props.density ?? parent?.density() ?? toneThemeConfig().density
  );
  const fontSize = computed<ToneFontSize>(
    () => props.fontSize ?? parent?.fontSize() ?? toneThemeConfig().fontSize
  );
  const radius = computed<ToneRadius>(
    () => props.radius ?? parent?.radius() ?? toneThemeConfig().radius
  );
  const fontWeight = computed<ToneFontWeight>(
    () => props.fontWeight ?? props.weight ?? parent?.fontWeight() ?? toneThemeConfig().fontWeight
  );
  const motion = computed<ToneMotionMode>(
    () => props.motion ?? parent?.motion() ?? toneThemeConfig().motion
  );
  const value: ToneScopeValue = {
    density: () => density(),
    fontSize: () => fontSize(),
    radius: () => radius(),
    fontWeight: () => fontWeight(),
    motion: () => motion(),
  };
  return <ScopeContext.Provider value={value}>{props.children}</ScopeContext.Provider>;
}

/** The nearest scope's reactive axis accessors, or the global config when unscoped. */
export function useToneScope(): ToneScopeValue {
  const inner = ScopeContext();
  if (inner) return inner;
  return {
    density: () => toneThemeConfig().density,
    fontSize: () => toneThemeConfig().fontSize,
    radius: () => toneThemeConfig().radius,
    fontWeight: () => toneThemeConfig().fontWeight,
    motion: () => toneThemeConfig().motion,
  };
}

/**
 * Reactive metric resolver for looks: `const m = useToneMetrics(); m().controlHMd`.
 * Recomputes when the scope or global config changes.
 */
export function useToneMetrics(): () => ToneMetrics {
  const scope = useToneScope();
  return () =>
    deriveMetrics({
      density: scope.density(),
      fontSize: scope.fontSize(),
      radius: scope.radius(),
      fontWeight: scope.fontWeight(),
    });
}

export interface ToneMotionApi {
  /** Requested motion mode from the scope/global config. */
  mode: () => ToneMotionMode;
  /** Effective state (accounts for NSH's `reduceMotion()`). */
  state: () => ToneMotionState;
  transition: (spec?: ToneTransitionSpec) => ToneTransition;
  style: (
    property: string,
    spec?: ToneTransitionSpec
  ) => { transitionProperty: string; transitionDuration: number; transitionTimingFunction: ToneTimingFunction };
}

/** Motion mode and transition resolution bound to the nearest scope/global config. */
export function useToneMotion(): ToneMotionApi {
  const scope = useToneScope();
  const mode = () => scope.motion();
  return {
    mode,
    state: () => resolveMotion(mode()),
    transition: (spec) => resolveTransition(mode(), spec),
    style: (property, spec) => {
      const t = resolveTransition(mode(), spec);
      return {
        transitionProperty: property,
        transitionDuration: t.durationMs,
        transitionTimingFunction: t.easingCss,
      };
    },
  };
}

export interface ToneAppProps {
  children?: JSX.Element | JSX.Element[];
  class?: string;
  testID?: string;
}

/**
 * Root surface for a Tone screen: fills its window with `tone-bg` and sets
 * the default sans family; wraps children in a `ToneThemeScope` so screen
 * defaults can be overridden locally.
 */
export function ToneApp(props: ToneAppProps) {
  return (
    <View
      testID={props.testID}
      class={`flex-1 bg-tone-bg font-sans ${props.class ?? ""}`}
    >
      <ToneThemeScope>{props.children}</ToneThemeScope>
    </View>
  );
}

export { DEFAULT_TONE_CONFIG };
