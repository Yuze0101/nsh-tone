import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import {
  TonePresetTile,
  TonePresetTileGroup,
  presetTileLook,
  type TonePresetTileOption,
} from "nsh-tone";

const ROOMS: TonePresetTileOption[] = [
  { value: "morning", label: "Morning", icon: "sun-moon", testID: "pt-room-morning" },
  { value: "focus", label: "Focus", icon: "zap", testID: "pt-room-focus" },
  { value: "lounge", label: "Lounge", icon: "heart", testID: "pt-room-lounge" },
  { value: "dusk", label: "Dusk", icon: "clock", testID: "pt-room-dusk" },
];

const PLANS: TonePresetTileOption[] = [
  { value: "calm", label: "Calm", icon: "heart", meta: "2 min", testID: "pt-plan-calm" },
  { value: "balance", label: "Balance", icon: "sliders-horizontal", meta: "5 min", disabled: true, testID: "pt-plan-balance" },
  { value: "boost", label: "Boost", icon: "zap", meta: "8 min", testID: "pt-plan-boost" },
];

const SCENES: TonePresetTileOption[] = [
  { value: "read", label: "Reading", icon: "bookmark", testID: "pt-scene-read" },
  { value: "write", label: "Writing", icon: "file-text", testID: "pt-scene-write" },
  { value: "code", label: "Coding", icon: "terminal", testID: "pt-scene-code" },
];

function PresetTileFixture() {
  const room = signal("morning");
  const roomLog = signal<string[]>(["start"]);
  const plan = signal("calm");
  const planLog = signal<string[]>(["start"]);
  const scene = signal("read");
  const sceneLog = signal<string[]>(["start"]);
  const solo = signal(false);
  const disabledPresses = signal(0);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <TonePresetTileGroup
        testID="pt-room"
        options={ROOMS}
        value={room()}
        onValueChange={(next) => {
          room.set(next);
          roomLog.update((l) => [...l, next]);
        }}
        columns={4}
        tone="warm"
        locale="en"
      />
      <Text testID="pt-room-mirror" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Room ${room()} · log ${roomLog().join(" | ")}`}
      </Text>

      <TonePresetTileGroup
        testID="pt-plan"
        options={PLANS}
        value={plan()}
        onValueChange={(next) => {
          plan.set(next);
          planLog.update((l) => [...l, next]);
        }}
        columns={2}
        tone="accent"
        locale="zh-CN"
      />
      <Text testID="pt-plan-mirror" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Plan ${plan()} · log ${planLog().join(" | ")}`}
      </Text>

      <TonePresetTileGroup
        testID="pt-scene"
        ariaLabel="Quick scenes"
        options={SCENES}
        value={scene()}
        onValueChange={(next) => {
          scene.set(next);
          sceneLog.update((l) => [...l, next]);
        }}
        columns={3}
      />
      <Text testID="pt-scene-mirror" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Scene ${scene()} · log ${sceneLog().join(" | ")}`}
      </Text>

      <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap", alignItems: "stretch" }}>
        <View style={{ width: 150 }}>
          <TonePresetTile
            testID="pt-solo"
            icon="bookmark"
            label="Reading"
            meta="12 min"
            active={solo()}
            tone="warm"
            onPress={() => solo.set(!solo())}
          />
        </View>
        <View style={{ width: 150 }}>
          <TonePresetTile testID="pt-solo-accent" icon="zap" label="Boost" active tone="accent" />
        </View>
        <View style={{ width: 150 }}>
          <TonePresetTile testID="pt-solo-neutral" icon="heart" label="Calm" active />
        </View>
        <View style={{ width: 150 }}>
          <TonePresetTile testID="pt-solo-idle" icon="clock" label="Idle" meta="soon" />
        </View>
        <View style={{ width: 150 }}>
          <TonePresetTile
            testID="pt-solo-disabled"
            icon="lock"
            label="Locked"
            disabled
            onPress={() => disabledPresses.update((n) => n + 1)}
          />
        </View>
        <View style={{ width: 150 }}>
          <TonePresetTile
            testID="pt-solo-custom"
            icon={<View testID="pt-custom-glyph" style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: String(token("tone-accent")) }} />}
            label="Custom"
          />
        </View>
      </View>
      <Text testID="pt-solo-mirror" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Solo ${String(solo())} · disabled ${disabledPresses()}`}
      </Text>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <View testID="pt-tint-neutral" style={{ width: 10, height: 10, backgroundColor: presetTileLook({ active: () => true, tone: () => "neutral" }).iconTint }} />
        <View testID="pt-tint-accent" style={{ width: 10, height: 10, backgroundColor: presetTileLook({ active: () => true, tone: () => "accent" }).iconTint }} />
        <View testID="pt-tint-warm" style={{ width: 10, height: 10, backgroundColor: presetTileLook({ active: () => true, tone: () => "warm" }).iconTint }} />
        <View testID="pt-tint-idle" style={{ width: 10, height: 10, backgroundColor: presetTileLook({ active: () => false }).iconTint }} />
        <View testID="pt-tint-hover" style={{ width: 10, height: 10, backgroundColor: presetTileLook({ active: () => false, hovered: () => true }).iconTint }} />
        <View testID="toggle-scheme" onPress={scheme}>
          <Text>toggle scheme</Text>
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><PresetTileFixture /></Window>);
