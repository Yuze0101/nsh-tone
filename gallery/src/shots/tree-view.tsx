import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { toneFontFamily } from "nsh-tone";
import { TreeViewDemo } from "../demos/tree-view";

function TreeViewShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneTreeView</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI tree view · file tree · chevrons and indent guides · checkable leaf-truth cascade
        </Text>
      </View>
      <TreeViewDemo />
    </View>
  );
}

mount(() => <Window id="main"><TreeViewShot /></Window>);
