import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneActionSheet, toneFontFamily } from "nsh-tone";
import { ActionSheetDemo } from "../demos/action-sheet";

function ActionSheetShot() {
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
          ToneActionSheet
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI bottom action sheet · contained & modal · action group · destructive row · Cancel
        </Text>
      </View>
      <ActionSheetDemo initialOpen />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ActionSheetShot />
  </Window>
));
