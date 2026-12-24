import { signal, Text, token, View } from "nsh";
import { ToneSegmentedControl, type ToneSegmentedOption } from "nsh-tone";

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

const muted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `segmented-control` (ToneSegmentedControl): a floating sm
 * icon switcher, a md recessed track and a full-width lg floating row, with a
 * live status line for controlled value changes.
 */
export function SegmentedControlDemo() {
  const view = signal("week");
  const mode = signal("board");
  const density = signal("default");
  const changes = signal(0);
  const bump = () => changes.update((n) => n + 1);
  return (
    <View testID="demo-seg-wrap" style={{ gap: 10 }}>
      <ToneSegmentedControl
        testID="demo-seg-view"
        options={VIEWS}
        value={view()}
        onChange={(next) => {
          view.set(next);
          bump();
        }}
      />
      <ToneSegmentedControl
        testID="demo-seg-mode"
        options={MODES}
        variant="track"
        size="md"
        value={mode()}
        onChange={(next) => {
          mode.set(next);
          bump();
        }}
      />
      <ToneSegmentedControl
        testID="demo-seg-density"
        options={DENSITIES}
        size="lg"
        fullWidth
        value={density()}
        onChange={(next) => {
          density.set(next);
          bump();
        }}
      />
      <Text testID="demo-seg-status" style={{ fontSize: 12, color: muted() }}>
        {`view ${view()} · mode ${mode()} · density ${density()} · changes ${changes()}`}
      </Text>
    </View>
  );
}
