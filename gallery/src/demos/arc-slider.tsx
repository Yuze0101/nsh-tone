import { signal, Text, token, View } from "nsh";
import {
  ToneArcSlider,
  ToneButton,
  ToneSegmentedControl,
  type ToneArcSliderArc,
  type ToneArcSliderTone,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));

const TONES: Array<{ value: ToneArcSliderTone; label: string }> = [
  { value: "primary", label: "primary" },
  { value: "accent", label: "accent" },
  { value: "warm", label: "warm" },
];

const ARCS: Array<{ value: ToneArcSliderArc; label: string }> = [
  { value: "bottom", label: "bottom" },
  { value: "top", label: "top" },
];

/**
 * Gallery demo for `arc-slider` (ToneArcSlider): a controlled brightness
 * dial that draws ticks, a full track and active tone arc on Canvas while
 * the 18pt thumb rides the arc, plus tone/arc pickers and a drag tooltip.
 */
export function ArcSliderDemo() {
  const value = signal(68);
  const tone = signal<ToneArcSliderTone>("warm");
  const arc = signal<ToneArcSliderArc>("bottom");
  const log = signal("Press or drag the arc · arrow keys step");

  return (
    <View testID="demo-as-wrap" style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <ToneSegmentedControl
          testID="demo-as-tones"
          size="sm"
          locale="en"
          accessibilityLabel="Arc tone"
          value={tone()}
          onChange={(next) => {
            const v = next as ToneArcSliderTone;
            tone.set(v);
            log.set(`Tone: ${v}`);
          }}
          options={TONES}
        />
        <ToneSegmentedControl
          testID="demo-as-arcs"
          size="sm"
          locale="en"
          accessibilityLabel="Arc orientation"
          value={arc()}
          onChange={(next) => {
            const v = next as ToneArcSliderArc;
            arc.set(v);
            log.set(`Arc: ${v}`);
          }}
          options={ARCS}
        />
        <ToneButton
          testID="demo-as-reset"
          size="sm"
          variant="secondary"
          label="Reset"
          onPress={() => {
            value.set(68);
            log.set("Reset to 68%");
          }}
        />
      </View>
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: card(),
          alignItems: "center",
        }}
      >
        <ToneArcSlider
          testID="demo-as-brightness"
          value={value()}
          min={0}
          max={100}
          step={1}
          width={280}
          ticks={21}
          arc={arc()}
          tone={tone()}
          showDragTooltip
          startIcon="sun-moon"
          endIcon="zap"
          accessibilityLabel="Brightness"
          formatValue={(v) => `${Math.round(v)}%`}
          onValueChange={(next) => {
            value.set(next);
            log.set(`Brightness: ${Math.round(next)}%`);
          }}
        />
      </View>
      <Text testID="demo-as-status" style={{ fontSize: 12, color: muted() }}>
        <Text style={{ fontSize: 12, color: ink() }}>{log()}</Text>
        {` · ${Math.round(value())}% · ${tone()} · ${arc()}`}
      </Text>
    </View>
  );
}
