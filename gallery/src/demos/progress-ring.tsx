import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneProgressRing,
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `progress-ring` (ToneProgressRing): a usage ring and a
 * completion ring driven by preset/advance buttons, a live indeterminate
 * orbit and small tone samples, reporting both values in a status line.
 */
export function ProgressRingDemo() {
  const usage = signal(72);
  const completion = signal(70);
  const presets = [34, 72, 92] as const;
  const presetLabel = (value: number) =>
    value === 34 ? "Healthy 34%" : value === 72 ? "Elevated 72%" : "Critical 92%";

  return (
    <View testID="demo-prg-wrap" style={{ gap: 8 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Progress Ring 环形进度</Text>
          <Text
            testID="demo-prg-status"
            style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}
          >
            {`usage ${usage()}% · completion ${completion()}%`}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          Canvas rings with usage and completion threshold tones, centered and inline readouts.
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
          <ToneProgressRing
            testID="demo-prg-usage"
            size="lg"
            value={usage()}
            tone="usage"
            showValue
            label="Usage"
          />
          <ToneProgressRing
            testID="demo-prg-completion"
            size="md"
            value={completion()}
            tone="completion"
            showValue
            label="Completion"
          />
          <ToneProgressRing testID="demo-prg-orbit" size="md" indeterminate label="Syncing" />
          <ToneProgressRing
            testID="demo-prg-accent"
            size="sm"
            value={40}
            tone="accent"
            showValue
            label="Accent"
          />
          <ToneProgressRing
            testID="demo-prg-success"
            size="sm"
            value={80}
            tone="success"
            showValue
            label="Success"
          />
          <ToneProgressRing
            testID="demo-prg-info"
            size="sm"
            value={40}
            tone="info"
            showValue
            label="Info"
          />
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
          {presets.map((value) => (
            <ToneButton
              testID={`demo-prg-preset-${value}`}
              size="xs"
              variant={usage() === value ? "secondary" : "ghost"}
              selected={usage() === value}
              label={presetLabel(value)}
              onPress={() => usage.set(value)}
            />
          ))}
          <ToneButton
            testID="demo-prg-advance"
            size="xs"
            variant="secondary"
            label="Advance +15%"
            onPress={() => completion.set(Math.min(100, completion() + 15))}
          />
        </View>
      </View>
      <Text style={{ fontSize: 12, color: muted() }}>
        Determinate sweep 440ms on the drawer curve · 25% indeterminate orbit · readout xs/sm inline, md/lg centered
      </Text>
    </View>
  );
}
