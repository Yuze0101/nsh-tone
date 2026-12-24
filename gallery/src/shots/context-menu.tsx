import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { ContextMenuDemo } from "../demos/context-menu";

function ContextMenuShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneContextMenu</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI context menu · right click · shortcuts · checkable · destructive · touch sheet
        </Text>
      </View>
      <ContextMenuDemo initialOpen />
    </View>
  );
}

mount(() => <Window id="main"><ContextMenuShot /></Window>);
