import { signal, Text, View, token } from "nsh";
import { ToneColorPicker, toneColor } from "nsh-tone";

/**
 * Gallery demo for `color-picker` (ToneColorPicker): a controlled hex accent
 * with presets and a controlled RGB tint, with a live state readout.
 */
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

export function ColorPickerDemo() {
  const presets = palette();
  const accent = signal<string | null>(opaque(toneColor("tone-info")));
  const tint = signal<string | null>(opaque(toneColor("tone-ai")));
  return (
    <View testID="demo-color-picker" style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ flexGrow: 1, flexBasis: 0 }}>
          <ToneColorPicker
            testID="demo-color-accent"
            label="Accent"
            required
            value={accent()}
            presets={presets}
            onChange={({ formatted }) => accent.set(formatted)}
          />
        </View>
        <View style={{ flexGrow: 1, flexBasis: 0 }}>
          <ToneColorPicker
            testID="demo-color-tint"
            label="Tint"
            format="rgb"
            value={tint()}
            presets={presets}
            onChange={({ formatted }) => tint.set(formatted)}
          />
        </View>
      </View>
      <Text testID="demo-color-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Accent ${accent() ?? "none"} · Tint ${tint() ?? "none"}`}
      </Text>
    </View>
  );
}
