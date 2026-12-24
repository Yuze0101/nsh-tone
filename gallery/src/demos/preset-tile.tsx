import { signal, Text, token, View } from "nsh";
import { TonePresetTile, TonePresetTileGroup, type TonePresetTileOption } from "nsh-tone";

const inkMuted = () => String(token("tone-ink-muted"));
const inkSecondary = () => String(token("tone-ink-secondary"));

const ROOMS: TonePresetTileOption[] = [
  { value: "morning", label: "Morning", icon: "sun-moon", testID: "demo-pt-room-morning" },
  { value: "focus", label: "Focus", icon: "zap", testID: "demo-pt-room-focus" },
  { value: "lounge", label: "Lounge", icon: "heart", testID: "demo-pt-room-lounge" },
  { value: "dusk", label: "Dusk", icon: "clock", testID: "demo-pt-room-dusk" },
];

const LENGTHS: TonePresetTileOption[] = [
  { value: "calm", label: "Calm", icon: "heart", meta: "2 min", testID: "demo-pt-length-calm" },
  { value: "balance", label: "Balance", icon: "sliders-horizontal", meta: "5 min", disabled: true, testID: "demo-pt-length-balance" },
  { value: "boost", label: "Boost", icon: "zap", meta: "8 min", testID: "demo-pt-length-boost" },
];

/**
 * Gallery demo for `preset-tile` (TonePresetTile / TonePresetTileGroup):
 * a 4-column warm room-preset grid, a 3-column accent length grid with a
 * disabled tile and meta, and standalone tiles with a live status line.
 */
export function PresetTileDemo() {
  const room = signal("morning");
  const length = signal("calm");
  const solo = signal(false);
  const updates = signal(0);
  const bump = () => updates.update((n) => n + 1);
  return (
    <View testID="demo-pt" style={{ gap: 12 }}>
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 13, fontWeight: 500, color: inkSecondary() }}>Room presets</Text>
        <TonePresetTileGroup
          testID="demo-pt-room"
          ariaLabel="Room presets"
          options={ROOMS}
          value={room()}
          onValueChange={(next) => {
            room.set(next);
            bump();
          }}
          columns={4}
          tone="warm"
        />
      </View>
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 13, fontWeight: 500, color: inkSecondary() }}>Session length</Text>
        <TonePresetTileGroup
          testID="demo-pt-length"
          ariaLabel="Session length"
          options={LENGTHS}
          value={length()}
          onValueChange={(next) => {
            length.set(next);
            bump();
          }}
          columns={3}
          tone="accent"
        />
      </View>
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 13, fontWeight: 500, color: inkSecondary() }}>Standalone tiles</Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ width: 180 }}>
            <TonePresetTile
              testID="demo-pt-solo"
              icon="bookmark"
              label="Reading"
              meta="12 min"
              active={solo()}
              tone="warm"
              onPress={() => {
                solo.set(!solo());
                bump();
              }}
            />
          </View>
          <View style={{ width: 180 }}>
            <TonePresetTile testID="demo-pt-solo-lock" icon="lock" label="Locked" disabled />
          </View>
        </View>
      </View>
      <Text testID="demo-pt-status" style={{ fontSize: 12, color: inkMuted() }}>
        {`room ${room()} · length ${length()} · solo ${solo() ? "on" : "off"} · ${updates()} updates`}
      </Text>
    </View>
  );
}
