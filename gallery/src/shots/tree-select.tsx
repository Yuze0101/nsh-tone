import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneTreeSelect, toneFontFamily, type ToneTreeSelectNode } from "nsh-tone";

const NODES: ToneTreeSelectNode[] = [
  {
    value: "core",
    label: "Core System",
    selectable: false,
    icon: "layers",
    children: [
      { value: "tokens", label: "Tokens", badge: "L0" },
      { value: "primitives", label: "Primitives", badge: "L1" },
    ],
  },
  {
    value: "design",
    label: "Design",
    icon: "folder",
    children: [
      { value: "button", label: "Button", badge: "Stable" },
      { value: "input", label: "Input", disabled: true },
      { value: "modal", label: "Modal" },
    ],
  },
  { value: "alpha", label: "Alpha", icon: "zap" },
  { value: "gamma", label: "Gamma" },
];

function TreeSelectShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneTreeSelect
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI tree select · search · path · multi chips · badges · disabled · error
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "flex-start" }}>
        <View style={{ width: 360 }}>
          <ToneTreeSelect
            testID="shot-ts-main"
            label="Component"
            required
            description="Core, Design and utilities"
            placeholder="Select component"
            nodes={NODES}
            showPath
            defaultExpandAll
            defaultValue="primitives"
          />
        </View>
        <View style={{ width: 338, gap: 12 }}>
          <ToneTreeSelect
            testID="shot-ts-multi"
            label="Layers"
            placeholder="Pick layers"
            nodes={NODES}
            multiple
            maxTagCount={2}
            defaultExpandAll
            defaultValue={["tokens", "button", "modal"]}
          />
          <ToneTreeSelect
            testID="shot-ts-disabled"
            label="Locked"
            nodes={NODES}
            disabled
            defaultValue="tokens"
          />
          <ToneTreeSelect
            testID="shot-ts-error"
            label="Target"
            required
            error="Choose a node"
            placeholder="Pick a target"
            nodes={NODES}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <TreeSelectShot />
  </Window>
));
