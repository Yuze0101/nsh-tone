import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneColorPicker, toneColor, toneFontFamily } from "nsh-tone";

function opaque(value: string): string {
  return value.length === 9 && value.endsWith("ff") ? value.slice(0, 7) : value;
}

function palette(): string[] {
  return [
    opaque(toneColor("tone-info")),
    opaque(toneColor("tone-danger")),
    opaque(toneColor("tone-success")),
    opaque(toneColor("tone-warning")),
    opaque(toneColor("tone-ai")),
  ];
}

function ColorPickerShot() {
  const presets = palette();
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>
          ToneColorPicker
        </Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI color field · swatch trigger · popover panel · area · hue and alpha · format · presets
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "flex-start" }}>
        <View style={{ width: 349, gap: 12 }}>
          <ToneColorPicker
            testID="shot-color-main"
            label="Accent"
            required
            description="Brand color"
            value={opaque(toneColor("tone-info"))}
            presets={presets}
          />
        </View>
        <View style={{ width: 349, gap: 12 }}>
          <ToneColorPicker testID="shot-color-rgb" label="Highlight" format="rgb" description="RGB format" value={opaque(toneColor("tone-ai"))} />
          <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
            <View style={{ width: 168 }}>
              <ToneColorPicker testID="shot-color-small" label="Small" size="sm" value={opaque(toneColor("tone-danger"))} />
            </View>
            <View style={{ width: 168 }}>
              <ToneColorPicker testID="shot-color-large" label="Large" size="lg" value={opaque(toneColor("tone-success"))} />
            </View>
          </View>
          <ToneColorPicker testID="shot-color-locked" label="Locked" disabled value={opaque(toneColor("tone-ink-muted"))} />
          <ToneColorPicker testID="shot-color-error" label="Deadline" required error="Pick a color" value={opaque(toneColor("tone-primary"))} />
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><ColorPickerShot /></Window>);
