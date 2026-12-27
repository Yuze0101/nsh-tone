import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { DateRangePickerDemo } from "../demos/date-range-picker";

function DateRangePickerShot() {
  return (
    <View
      style={{
        flex: 1,
        paddingLeft: 38,
        paddingRight: 38,
        paddingTop: 20,
        paddingBottom: 20,
        gap: 12,
        backgroundColor: String(token("tone-bg")),
      }}
    >
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneDateRangePicker
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI date range picker · preset rail · dual-month calendar · day count badge · bottom sheet
        </Text>
      </View>
      <DateRangePickerDemo initialOpen />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <DateRangePickerShot />
  </Window>
));
