import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSegmentedControl, toneFontFamily, type ToneSegmentedOption } from "nsh-tone";

const VIEWS: ReadonlyArray<ToneSegmentedOption> = [
  { value: "day", label: "Day", icon: "sun-moon" },
  { value: "week", label: "Week", icon: "calendar" },
  { value: "month", label: "Month", icon: "clock" },
];

const MODES: ReadonlyArray<ToneSegmentedOption> = [
  { value: "list", label: "List" },
  { value: "board", label: "Board" },
  { value: "timeline", label: "Timeline" },
];

const DENSITIES: ReadonlyArray<ToneSegmentedOption> = [
  { value: "compact", label: "Compact" },
  { value: "default", label: "Default" },
  { value: "spacious", label: "Spacious" },
];

function SegmentedShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneSegmentedControl
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI segmented control · floating / track · sm / md / lg · icons · full width
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
        <ToneSegmentedControl testID="shot-seg-floating" options={VIEWS} defaultValue="week" />
        <ToneSegmentedControl testID="shot-seg-track" options={MODES} variant="track" size="md" defaultValue="board" />
      </View>
      <ToneSegmentedControl
        testID="shot-seg-full"
        options={DENSITIES}
        size="lg"
        fullWidth
        defaultValue="default"
      />
      <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
        <ToneSegmentedControl testID="shot-seg-track-lg" options={VIEWS} variant="track" size="lg" defaultValue="month" />
        <ToneSegmentedControl testID="shot-seg-disabled" options={MODES} size="md" defaultValue="board" disabled />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <SegmentedShot />
  </Window>
));
