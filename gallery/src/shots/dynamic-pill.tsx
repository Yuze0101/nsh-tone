import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { DynamicPillDemo } from "../demos/dynamic-pill";

function DynamicPillShot() {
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
          ToneDynamicPill
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI Dynamic-Island status capsule · morphing detail panel · hairline progress · task queue pager
        </Text>
      </View>
      <DynamicPillDemo />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <DynamicPillShot />
  </Window>
));
