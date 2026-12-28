/**
 * W-17 platform acceptance app: a compact single-screen fixture (fits a
 * 720×480 viewport, so every node is laid out on the first frame on the real
 * hosts too — gpui only lays out what is on screen) run across NSH targets
 * (`nsh test` headless default, `--target tui`, `--target web`, `--target
 * linux`, `--target gpui`) by `scripts/platform-matrix.mjs` and
 * `App.test.tsx`. It captures the platform traits the look layer branches on
 * and the four glass surfaces so the matrix can prove the degradation rules:
 *
 *  - `glassBackdropSupported()` / `progressiveBlurUsesSlices()` are false on
 *    Linux, terminals and GPUI, true on the phone/desktop/web fixtures that
 *    draw backdrops;
 *  - `glassSurfaceLook("floating" | "bar" | "pillActive" | "nested")` is solid
 *    paper on every platform (no `backdropFilter`); `glassSurfaceLook("media")`
 *    and `glassLook({ media: true })` are frosted only where a backdrop draws
 *    and fall back to the opaque popover paper otherwise;
 *  - controls keep their semantics on every host (icon-only ToneButton keeps
 *    its accessible label; ToneSelect shows its value; focus blurs on toggle
 *    etc.).
 */
import { mount, signal, Text, View, platform, colorScheme, locale } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneApp,
  ToneButton,
  ToneCard,
  ToneCheckbox,
  ToneFloatingBar,
  ToneGlass,
  ToneGlassPill,
  ToneIcon,
  ToneProgressiveBlur,
  ToneSelect,
  ToneSwitch,
  glassBackdropSupported,
  glassLook,
  glassSurfaceLook,
  progressiveBlurUsesSlices,
  toneColor,
} from "nsh-tone";

function PlatformCheck() {
  const dark = signal(false);
  const toggle = () => dark.update((d) => !d);
  const scheme = () => (colorScheme() === "dark" ? "dark" : "light");
  const g = () => glassSurfaceLook("floating");
  const gl = () => glassLook({ media: true }).rootStyle(false);
  return (
    <ToneApp>
      <View testID="pk-root" style={{ flex: 1, padding: 10, gap: 6, backgroundColor: toneColor("tone-bg") }}>
        <Text testID="pk-platform">{`${platform.name}|${platform.os}|${platform.idiom}|${platform.desktop}|${platform.catalyst}`}</Text>
        <Text testID="pk-backdrop">{`${glassBackdropSupported()}|${progressiveBlurUsesSlices()}`}</Text>
        <Text testID="pk-scheme">{scheme()}</Text>
        <Text testID="pk-locale">{locale()}</Text>
        <View testID="pk-toggle" role="button" focusable onPress={toggle} style={{ padding: 4, alignSelf: "flex-start" }}>
          <Text>toggle scheme</Text>
        </View>
        <View testID="pk-blur-host" style={{ width: 260, height: 60 }}>
          <ToneProgressiveBlur testID="pk-blur" edge="top" height={30} />
        </View>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <View testID="pk-floating" style={{ ...g(), width: 60, height: 20, borderWidth: 1 }} />
          <View testID="pk-bar" style={{ ...glassSurfaceLook("bar"), width: 60, height: 20, borderWidth: 1 }} />
          <View testID="pk-media" style={{ ...glassSurfaceLook("media"), width: 60, height: 20, borderWidth: 1 }} />
          <View testID="pk-pill-active" style={{ ...glassSurfaceLook("pillActive"), width: 60, height: 20, borderWidth: 1 }} />
          <View testID="pk-nested" style={{ ...glassSurfaceLook("nested"), width: 60, height: 20, borderWidth: 1 }} />
          <View testID="pk-glass-media" style={{ ...gl(), width: 60, height: 20, borderWidth: 1 }} />
          <ToneGlass testID="pk-glass" tier="floating" rounded="lg">
            <Text testID="pk-glass-text">Glass text</Text>
          </ToneGlass>
        </View>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <ToneFloatingBar testID="pk-fbar" open={true} count={2} label="selected" onClear={() => {}} />
          <ToneGlassPill testID="pk-gpill" badge="3">Search</ToneGlassPill>
        </View>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <ToneButton testID="pk-btn-icon" icon="check" accessibilityLabel="Check it" size="icon" />
          <ToneButton testID="pk-btn-label" label="Save" icon="check" />
          <View testID="pk-icon-box" style={{ width: 24, height: 24 }}>
            <ToneIcon testID="pk-icon" name="check" size={16} />
          </View>
          <ToneCard testID="pk-card">
            <Text>Card</Text>
          </ToneCard>
        </View>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <ToneCheckbox testID="pk-checkbox" label="Remember" checked={true} />
          <ToneSwitch testID="pk-switch" label="Enabled" checked={true} />
          <ToneSelect
            testID="pk-select"
            label="Plan"
            options={[{ value: "pro", label: "Pro" }, { value: "free", label: "Free" }]}
            value="pro"
          />
        </View>
      </View>
    </ToneApp>
  );
}

mount(() => <Window id="main"><PlatformCheck /></Window>);
