import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneCalendar, toneFontFamily } from "nsh-tone";

function CalendarShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>
          ToneCalendar
        </Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI calendar · paper card · selected pill · range band · month and year views
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "flex-start" }}>
        <ToneCalendar
          testID="shot-cal-basic"
          defaultMonth="2026-10-15"
          defaultValue="2026-10-15"
          accessibilityLabel="Single date"
        />
        <ToneCalendar
          testID="shot-cal-range"
          range
          defaultMonth="2026-10-15"
          value={["2026-10-06", "2026-10-14"]}
          accessibilityLabel="Date range"
        />
      </View>
    </View>
  );
}

mount(() => <Window id="main"><CalendarShot /></Window>);
