import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { FilterBarDemo } from "../demos/filter-bar";

function FilterBarShot() {
  return (
    <View
      style={{
        flex: 1,
        paddingLeft: 24,
        paddingRight: 24,
        paddingTop: 18,
        paddingBottom: 18,
        gap: 10,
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
          ToneFilterBar
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI filter bar · saved views · rule chips · AND / OR · add popover · inline edit
        </Text>
      </View>
      <FilterBarDemo />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <FilterBarShot />
  </Window>
));
