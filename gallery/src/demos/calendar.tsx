import { signal, Text, View, token } from "nsh";
import { ToneButton, ToneCalendar } from "nsh-tone";

/**
 * Gallery demo for `calendar` (ToneCalendar): a controlled single-date
 * calendar with a side readout, month/year views and reset/clear actions.
 */
export function CalendarDemo() {
  const value = signal<string | null>("2026-10-15");
  return (
    <View testID="demo-calendar" style={{ flexDirection: "row", gap: 14, alignItems: "flex-start", flexWrap: "wrap" }}>
      <ToneCalendar
        testID="demo-calendar-picker"
        defaultMonth="2026-10-15"
        value={value()}
        accessibilityLabel="Demo date"
        onChange={({ value: next }) => value.set(next as string | null)}
      />
      <View style={{ flexGrow: 1, flexBasis: 150, gap: 8, paddingTop: 2 }}>
        <Text style={{ fontSize: 12, lineHeight: 18, color: String(token("tone-ink-muted")) }}>Selected date</Text>
        <Text
          testID="demo-calendar-value"
          style={{ fontSize: 22, fontWeight: 600, lineHeight: 30, color: String(token("tone-ink")) }}
        >
          {value() ?? "No date"}
        </Text>
        <Text style={{ fontSize: 12, lineHeight: 18, color: String(token("tone-ink-muted")) }}>
          Press a day to select it. The arrows turn months; the header toggles open the month and year views.
        </Text>
        <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap", paddingTop: 2 }}>
          <ToneButton
            testID="demo-calendar-reset"
            label="Oct 15"
            size="sm"
            variant="secondary"
            onPress={() => value.set("2026-10-15")}
          />
          <ToneButton
            testID="demo-calendar-clear"
            label="Clear"
            size="sm"
            variant="ghost"
            onPress={() => value.set(null)}
          />
        </View>
      </View>
    </View>
  );
}
