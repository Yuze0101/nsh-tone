import { signal, Text, View, token } from "nsh";
import { ToneTimePicker } from "nsh-tone";

/**
 * Gallery demo for `time-picker` (ToneTimePicker): a controlled 24-hour start
 * time and a 12-hour cutoff, with a live state readout.
 */
export function TimePickerDemo() {
  const start = signal<string | null>("09:30");
  const cutoff = signal<string | null>("17:45");
  return (
    <View testID="demo-time-picker" style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ flexGrow: 1, flexBasis: 0 }}>
          <ToneTimePicker
            testID="demo-time-start"
            label="Meeting start"
            required
            value={start()}
            onChange={({ value }) => start.set(value)}
          />
        </View>
        <View style={{ flexGrow: 1, flexBasis: 0 }}>
          <ToneTimePicker
            testID="demo-time-cutoff"
            label="Daily cutoff"
            hourCycle="h12"
            value={cutoff()}
            onChange={({ value }) => cutoff.set(value)}
          />
        </View>
      </View>
      <Text testID="demo-time-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Meeting start ${start() ?? "none"} · Daily cutoff ${cutoff() ?? "none"}`}
      </Text>
    </View>
  );
}
