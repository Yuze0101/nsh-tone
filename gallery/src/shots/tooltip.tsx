import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { TooltipDemo } from "../demos/tooltip";

function TooltipShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneTooltip</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI tooltip · hover/focus · label + shortcut · rich content
        </Text>
      </View>
      <View style={{ paddingTop: 56 }}>
        <TooltipDemo initialOpen />
      </View>
    </View>
  );
}

mount(() => <Window id="main"><TooltipShot /></Window>);
