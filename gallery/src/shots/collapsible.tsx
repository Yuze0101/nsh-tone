import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { CollapsibleDemo } from "../demos/collapsible";

function CollapsibleShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneCollapsible</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI collapsible · trigger row · turning chevron · spring panel · plain and bordered
        </Text>
      </View>
      <CollapsibleDemo initialAdvancedOpen />
    </View>
  );
}

mount(() => <Window id="main"><CollapsibleShot /></Window>);
