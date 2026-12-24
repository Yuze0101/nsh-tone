import { signal, Text, View, token } from "nsh";
import { ToneSlider } from "nsh-tone";

/**
 * Gallery demo for `slider` (ToneSlider): controlled single value, dual-thumb
 * range with currency formatting, primary tone, tick marks, inline error and
 * disabled state.
 */
export function SliderDemo() {
  const volume = signal(40);
  const price = signal<[number, number]>([20, 70]);
  return (
    <View style={{ gap: 12 }}>
      <ToneSlider
        testID="demo-slider-volume"
        label="Volume"
        description="Master output"
        value={volume()}
        min={0}
        max={100}
        step={5}
        onChange={(e) => volume.set(e.value as number)}
      />
      <ToneSlider
        testID="demo-slider-price"
        label="Price range"
        value={price()}
        min={0}
        max={100}
        step={10}
        formatValue={(v) => `$${v}`}
        onChange={(e) => {
          if (Array.isArray(e.value)) price.set([e.value[0] ?? 0, e.value[1] ?? 100]);
        }}
      />
      <ToneSlider testID="demo-slider-primary" label="Primary tone" tone="primary" value={60} marks={[0, 50, 100]} />
      <ToneSlider testID="demo-slider-error" label="Gain" error="Out of range" value={80} />
      <ToneSlider testID="demo-slider-disabled" label="Locked" disabled value={30} />
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{`Live: volume ${volume()} · price $${price()[0]} – $${price()[1]}`}</Text>
    </View>
  );
}
