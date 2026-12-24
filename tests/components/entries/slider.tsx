import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSlider, sliderLook, type ToneSliderValue } from "nsh-tone";

function SliderFixture() {
  const volume = signal(40);
  const range = signal<[number, number]>([20, 70]);
  const free = signal(50);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <ToneSlider
        testID="sl-volume"
        label="Volume"
        description="Master output"
        value={volume()}
        min={0}
        max={100}
        step={5}
        onChange={(e) => volume.set(e.value as number)}
      />
      <Text testID="volume-mirror">{`Volume ${volume()}`}</Text>
      <ToneSlider
        testID="sl-uncontrolled"
        label="Uncontrolled"
        defaultValue={50}
        onValueChange={(v) => free.set(v as number)}
      />
      <Text testID="free-mirror">{`Free ${free()}`}</Text>
      <ToneSlider
        testID="sl-range"
        label="Price range"
        value={range()}
        min={0}
        max={100}
        step={10}
        formatValue={(v) => `$${v}`}
        onChange={(e) => {
          if (Array.isArray(e.value)) range.set([e.value[0] ?? 0, e.value[1] ?? 100]);
        }}
      />
      <Text testID="range-mirror">{`Range ${range()[0]}-${range()[1]}`}</Text>
      <ToneSlider
        testID="sl-marks"
        label="Marks"
        value={50}
        marks={[{ value: 0, label: "Low" }, { value: 50, label: "Mid" }, { value: 100, label: "High" }]}
      />
      <ToneSlider testID="sl-primary" label="Primary tone" tone="primary" value={60} />
      <ToneSlider testID="sl-invalid" label="Gain" error="Out of range" value={80} />
      <ToneSlider testID="sl-disabled" label="Locked" disabled value={30} />
      <ToneSlider testID="sl-vertical" label="Vertical" orientation="vertical" length={120} value={40} />
      <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
        <View testID="pv-indicator" style={{ ...sliderLook().indicatorStyle, width: 200 }} />
        <View testID="pv-range-accent" style={{ ...sliderLook().rangeStyle, width: 120, height: 6 }} />
        <View testID="pv-range-primary" style={{ ...sliderLook({ tone: () => "primary" }).rangeStyle, width: 120, height: 6 }} />
        <View testID="pv-range-danger" style={{ ...sliderLook({ invalid: () => true }).rangeStyle, width: 120, height: 6 }} />
        <View style={{ width: 24, height: 24, alignItems: "center", justifyContent: "center" }}>
          <View testID="pv-thumb" style={sliderLook().thumbStyle} />
        </View>
      </View>
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><SliderFixture /></Window>);
