import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneTimePicker, toneFontFamily } from "nsh-tone";

function TimePickerShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>
          ToneTimePicker
        </Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI time field · clock icon · recessed well · focused segment pill · 12/24-hour and seconds
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "flex-start" }}>
        <View style={{ width: 349, gap: 12 }}>
          <ToneTimePicker
            testID="shot-time-main"
            label="Meeting start"
            required
            description="Local time · 24-hour"
            value="09:30"
          />
          <ToneTimePicker testID="shot-time-cutoff" label="Daily cutoff" hourCycle="h12" value="17:45" />
          <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
            <View style={{ width: 168 }}>
              <ToneTimePicker testID="shot-time-small" label="Small" size="sm" value="08:05" />
            </View>
            <View style={{ width: 168 }}>
              <ToneTimePicker testID="shot-time-large" label="Large" size="lg" value="20:15" />
            </View>
          </View>
        </View>
        <View style={{ width: 349, gap: 12 }}>
          <ToneTimePicker
            testID="shot-time-second"
            label="Reminder"
            precision="second"
            hourCycle="h12"
            description="Seconds and 12-hour clock"
            value="15:30:45"
          />
          <ToneTimePicker testID="shot-time-locked" label="Locked" disabled value="10:00" />
          <ToneTimePicker
            testID="shot-time-error"
            label="Late arrival"
            required
            error="Pick a time"
            value="11:15"
          />
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><TimePickerShot /></Window>);
