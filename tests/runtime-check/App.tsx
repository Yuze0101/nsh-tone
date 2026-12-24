import { mount, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneApp,
  ToneThemeScope,
  ToneThemeController,
  TONE_CANVAS_IDS,
  TONE_ACCENT_IDS,
  TONE_DENSITIES,
  TONE_FONT_SIZES,
  TONE_RADII,
  TONE_FONT_WEIGHTS,
  TONE_MOTION_MODES,
  useToneScope,
  useToneMetrics,
  useToneMotion,
  toneFinishes,
  toneGlassStyle,
  toneFocusShadow,
  resolveTransition,
  TONE_SPRINGS,
} from "nsh-tone";

function nextOf<T>(list: readonly T[], current: T): T {
  const i = list.indexOf(current);
  return list[(i + 1) % list.length]!;
}

function ScopeProbe(props: { prefix: string }) {
  const scope = useToneScope();
  const m = useToneMetrics();
  const motion = useToneMotion();
  const t = resolveTransition(motion.mode(), { durationMs: 240, easing: "exit" });
  return (
    <View>
      <Text testID={`${props.prefix}-density`}>{scope.density()}</Text>
      <Text testID={`${props.prefix}-font-size`}>{scope.fontSize()}</Text>
      <Text testID={`${props.prefix}-radius-axis`}>{scope.radius()}</Text>
      <Text testID={`${props.prefix}-font-weight`}>{scope.fontWeight()}</Text>
      <Text testID={`${props.prefix}-motion`}>{motion.state().mode}</Text>
      <Text testID={`${props.prefix}-ctrl-md`}>{`${m().controlHMd}`}</Text>
      <Text testID={`${props.prefix}-ctrl-lg`}>{`${m().controlHLg}`}</Text>
      <Text testID={`${props.prefix}-radius-md`}>{`${m().radii.md}`}</Text>
      <Text testID={`${props.prefix}-radius-xl`}>{`${m().radii.xl}`}</Text>
      <Text testID={`${props.prefix}-text-base`}>{`${m().text.base}`}</Text>
      <Text testID={`${props.prefix}-leading-body`}>{`${m().leadingBody}`}</Text>
      <Text testID={`${props.prefix}-weight-bold`}>{`${m().weights.bold}`}</Text>
      <Text testID={`${props.prefix}-transition-ms`}>{`${t.durationMs}`}</Text>
    </View>
  );
}

function App() {
  const globalScope = useToneScope();
  const globalTransition = resolveTransition(globalScope.motion(), { durationMs: 240, easing: "exit" });
  const set = (partial: Parameters<typeof ToneThemeController.set>[0]) => ToneThemeController.set(partial);
  return (
    <ToneApp>
      <Text testID="canvas">{ToneThemeController.get().canvas}</Text>
      <Text testID="accent">{ToneThemeController.get().accent}</Text>
      <Text testID="density">{ToneThemeController.get().density}</Text>
      <Text testID="font-size">{ToneThemeController.get().fontSize}</Text>
      <Text testID="radius-axis">{ToneThemeController.get().radius}</Text>
      <Text testID="font-weight">{ToneThemeController.get().fontWeight}</Text>
      <Text testID="motion-axis">{ToneThemeController.get().motion}</Text>
      <Text testID="scheme">{colorScheme()}</Text>
      <Text testID="accent-derived-hex">{ToneThemeController.derive().accentHex}</Text>
      <Text testID="token-bg">{token("tone-bg")}</Text>
      <Text testID="token-primary">{token("primary")}</Text>
      <Text testID="token-primary-fg">{token("primary-foreground")}</Text>
      <Text testID="token-accent">{token("tone-accent")}</Text>
      <Text testID="token-accent-solid">{token("tone-accent-solid")}</Text>
      <Text testID="token-accent-fg">{token("tone-ink-on-accent")}</Text>
      <Text testID="token-accent-ink">{token("tone-accent-ink")}</Text>
      <Text testID="token-accent-soft">{token("tone-accent-soft")}</Text>
      <Text testID="token-chart4">{token("tone-chart-4")}</Text>
      <Text testID="token-success-solid">{token("tone-success-solid")}</Text>
      <Text testID="token-danger">{token("destructive")}</Text>
      <Text testID="token-dur-control">{`${token("tone-dur-control")}`}</Text>
      <Text testID="token-text-base">{`${token("tone-text-base")}`}</Text>
      <Text testID="token-radius-md">{`${token("radius-md")}`}</Text>
      <Text testID="token-weight-bold">{`${token("tone-weight-bold")}`}</Text>
      <Text testID="global-transition-ms">{`${globalTransition.durationMs}`}</Text>
      <Text testID="global-easing">{globalTransition.easingCss}</Text>
      <Text testID="finish-card">{toneFinishes().elevation.shadowCard}</Text>
      <Text testID="finish-focus-preset">{toneFinishes().elevation.shadowFocus.includes("var(--tone-accent)") ? "var" : "plain"}</Text>
      <Text testID="focus-shadow">{toneFocusShadow()}</Text>
      <Text testID="glass-media-backdrop">{toneGlassStyle("media").backdropFilter ?? ""}</Text>
      <Text testID="spring-fluid">{`${TONE_SPRINGS.fluid.stiffness}/${TONE_SPRINGS.fluid.damping}/${TONE_SPRINGS.fluid.mass}`}</Text>

      <View testID="next-canvas" onPress={() => set({ canvas: nextOf(TONE_CANVAS_IDS, ToneThemeController.get().canvas) })}>
        <Text>canvas</Text>
      </View>
      <View testID="next-accent" onPress={() => set({ accent: nextOf(TONE_ACCENT_IDS, ToneThemeController.get().accent) })}>
        <Text>accent</Text>
      </View>
      <View testID="next-density" onPress={() => set({ density: nextOf(TONE_DENSITIES, ToneThemeController.get().density) })}>
        <Text>density</Text>
      </View>
      <View testID="next-font-size" onPress={() => set({ fontSize: nextOf(TONE_FONT_SIZES, ToneThemeController.get().fontSize) })}>
        <Text>font size</Text>
      </View>
      <View testID="next-radius" onPress={() => set({ radius: nextOf(TONE_RADII, ToneThemeController.get().radius) })}>
        <Text>radius</Text>
      </View>
      <View testID="next-weight" onPress={() => set({ fontWeight: nextOf(TONE_FONT_WEIGHTS, ToneThemeController.get().fontWeight) })}>
        <Text>weight</Text>
      </View>
      <View testID="next-motion" onPress={() => set({ motion: nextOf(TONE_MOTION_MODES, ToneThemeController.get().motion) })}>
        <Text>motion</Text>
      </View>
      <View testID="set-dark" onPress={() => setColorScheme("dark")}><Text>dark</Text></View>
      <View testID="set-light" onPress={() => setColorScheme("light")}><Text>light</Text></View>
      <View testID="custom-accent" onPress={() => set({ accent: "#7c3aed" })}><Text>custom</Text></View>
      <View testID="reset" onPress={() => ToneThemeController.reset()}><Text>reset</Text></View>

      <ScopeProbe prefix="global" />
      <ToneThemeScope density="spacious" fontSize="12" radius="sm" motion="instant">
        <ScopeProbe prefix="outer" />
        <ToneThemeScope radius="full">
          <ScopeProbe prefix="inner" />
        </ToneThemeScope>
      </ToneThemeScope>
    </ToneApp>
  );
}

mount(() => <Window id="main">{App}</Window>);
