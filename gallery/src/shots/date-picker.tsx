import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneDatePicker, toneFontFamily } from "nsh-tone";
import type { DateRangePreset } from "nsh/base";

const PRESETS: DateRangePreset[] = [
  { label: "This week", value: ["2026-10-05", "2026-10-11"], description: "Oct 5 – 11" },
  { label: "Next week", value: ["2026-10-12", "2026-10-18"], description: "Oct 12 – 18" },
];

function DatePickerShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>
          ToneDatePicker
        </Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI date, range and time picker · recessed trigger · calendar popup · presets · time field
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "flex-start" }}>
        <View style={{ width: 464 }}>
          <View style={{ width: 300 }}>
            <ToneDatePicker
              testID="shot-dp-main"
              label="Schedule"
              range
              value={["2026-10-06", "2026-10-14"]}
              defaultMonth="2026-10-15"
              presets={PRESETS}
              cleanable
              clearButtonAccessibilityLabel="Clear schedule"
            />
          </View>
        </View>
        <View style={{ width: 234, gap: 12 }}>
          <ToneDatePicker
            testID="shot-dp-time"
            label="Reminder"
            timePrecision="minute"
            value="2026-10-15T09:30"
            defaultMonth="2026-10-15"
          />
          <ToneDatePicker
            testID="shot-dp-error"
            label="Deadline"
            required
            error="Pick a deadline"
            placeholder="Choose a date"
            defaultMonth="2026-10-15"
          />
          <ToneDatePicker testID="shot-dp-sm" size="sm" placeholder="Small" defaultMonth="2026-10-15" />
          <ToneDatePicker testID="shot-dp-lg" size="lg" value="2026-10-15" defaultMonth="2026-10-15" />
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><DatePickerShot /></Window>);
