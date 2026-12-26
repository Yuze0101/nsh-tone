import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { SelectionToolbarDemo } from "../demos/selection-toolbar";

function SelectionToolbarShot() {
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
          ToneSelectionToolbar
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI floating glass selection action bar · selection-anchored Overlay · inline input mode · shortcut chips
        </Text>
      </View>
      <SelectionToolbarDemo previewSelection={{ text: "87 assets synced across 12 edge nodes", x: 230, y: 212, width: 336 }} />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <SelectionToolbarShot />
  </Window>
));
