import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneColorPicker } from "nsh-tone";

const PRESETS = ["#3b82f6", "#ef4444", "#22c55e", "#f59e0b", "#8b5cf6", "#00000000"];

function append(current: string, entry: string) {
  return current === "none" ? entry : `${current}|${entry}`;
}

function ColorPickerFixture() {
  const basic = signal<string | null>("#3b82f6");
  const applied = signal<string | null>("#8b5cf6");
  const open = signal(false);
  const fmt = signal<string | null>("#0ea5e9");
  const customTrigger = signal<string | null>("#14b8a6");
  const changes = signal("none");
  const ends = signal("none");
  const opens = signal("none");
  const addChange = (label: string, value: string, formatted: string) =>
    changes.set(append(changes() ?? "none", `${label}:${value}>${formatted}`));
  const addEnd = (label: string, value: string, formatted: string) =>
    ends.set(append(ends() ?? "none", `${label}:${value}>${formatted}`));
  const addOpen = (next: boolean, reason: string) =>
    opens.set(append(opens() ?? "none", `${next ? "open" : "close"}:${reason}`));

  return (
    <View style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Text>ColorPicker fixtures</Text>
        <ToneButton
          testID="cp-scheme"
          label="Toggle scheme"
          size="sm"
          variant="ghost"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 300 }}>
          <ToneColorPicker
            testID="cp-basic"
            label="Accent"
            required
            description="Brand color"
            value={basic()}
            presets={PRESETS}
            onChange={({ value, formatted }) => {
              basic.set(formatted);
              addChange("basic", value, formatted);
            }}
            onChangeEnd={({ value, formatted }) => addEnd("basic", value, formatted)}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneColorPicker
            testID="cp-free"
            label="Uncontrolled"
            defaultValue="#123456ff"
            presets={PRESETS}
            onChange={({ value, formatted }) => addChange("free", value, formatted)}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneColorPicker
            testID="cp-open"
            label="Controlled open"
            value={applied()}
            open={open()}
            presets={PRESETS}
            onChange={({ value, formatted }) => {
              applied.set(formatted);
              addChange("open", value, formatted);
            }}
            onOpenChange={({ open: next, reason }) => {
              addOpen(next, reason);
              open.set(next);
            }}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneColorPicker
            testID="cp-format"
            label="OKLCH"
            format="oklch"
            value={fmt()}
            presets={PRESETS}
            onChange={({ value, formatted }) => {
              fmt.set(formatted);
              addChange("format", value, formatted);
            }}
          />
        </View>
        <View style={{ width: 240 }}>
          <ToneColorPicker testID="cp-sm" size="sm" value="#ef4444" onChange={({ value, formatted }) => addChange("sm", value, formatted)} />
        </View>
        <View style={{ width: 260 }}>
          <ToneColorPicker testID="cp-lg" size="lg" value="#22c55e" onChange={({ value, formatted }) => addChange("lg", value, formatted)} />
        </View>
        <View style={{ width: 280 }}>
          <ToneColorPicker testID="cp-noalpha" label="No alpha" showAlpha={false} value="#ef4444" onChange={({ value, formatted }) => addChange("noalpha", value, formatted)} />
        </View>
        <View style={{ width: 280 }}>
          <ToneColorPicker testID="cp-eyedrop" label="Sampler" showEyedropper value="#10b981" onChange={({ value, formatted }) => addChange("eyedrop", value, formatted)} />
        </View>
        <View style={{ width: 300 }}>
          <ToneColorPicker
            testID="cp-invalid"
            label="Deadline"
            required
            description="Server window"
            error="Pick a color"
            value="#111111"
            onChange={({ value, formatted }) => addChange("invalid", value, formatted)}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneColorPicker
            testID="cp-flagged"
            label="Flagged"
            description="Flagged by server"
            invalid
            value="#222222"
            onChange={({ value, formatted }) => addChange("flagged", value, formatted)}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneColorPicker
            testID="cp-disabled"
            label="Locked"
            disabled
            value="#333333"
            presets={PRESETS}
            onChange={({ value, formatted }) => addChange("disabled", value, formatted)}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneColorPicker
            testID="cp-a11y"
            accessibilityLabel="Alarm color"
            value="rebeccapurple"
            onChange={({ value, formatted }) => addChange("a11y", value, formatted)}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneColorPicker
            testID="cp-trigger"
            label="Custom trigger"
            value={customTrigger()}
            presets={PRESETS}
            trigger={<ToneButton testID="cp-trigger-button" size="sm" variant="secondary" label="Choose color" />}
            onChange={({ value, formatted }) => {
              customTrigger.set(formatted);
              addChange("trigger", value, formatted);
            }}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneColorPicker
            testID="cp-custom"
            label="Custom text"
            value="#123456"
            formatValue={(v) => `Color ${v}`}
            onChange={({ value, formatted }) => addChange("custom", value, formatted)}
          />
        </View>
      </View>
      <Text testID="cp-changes">{changes()}</Text>
      <Text testID="cp-ends">{ends()}</Text>
      <Text testID="cp-opens">{opens()}</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ColorPickerFixture />
  </Window>
));
