import { signal, Text, token, View } from "nsh";
import { ToneTreeSelect, type ToneTreeSelectNode } from "nsh-tone";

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

const inkMuted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `tree-select` (ToneTreeSelect): a controlled single
 * picker showing the full ancestor path with inline search, a controlled
 * multi picker with chips and overflow, a disabled picker and a no-search
 * region picker, with a live status line.
 */
export function TreeSelectDemo() {
  const single = signal("primitives");
  const multi = signal<string[]>(["tokens", "button"]);
  const region = signal("alpha");
  const changes = signal(0);
  const bump = () => changes.update((n) => n + 1);
  return (
    <View testID="demo-ts-wrap" style={{ gap: 10 }}>
      <ToneTreeSelect
        testID="demo-ts-single"
        label="Component"
        required
        description="Core, Design and utilities"
        placeholder="Select component"
        nodes={NODES}
        showPath
        defaultExpandAll
        value={single()}
        onChange={(v) => {
          single.set(String(v));
          bump();
        }}
      />
      <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
        <ToneTreeSelect
          testID="demo-ts-multi"
          label="Layers"
          placeholder="Pick layers"
          nodes={NODES}
          multiple
          maxTagCount={2}
          defaultExpandAll
          value={multi()}
          onChange={(v) => {
            multi.set(v as string[]);
            bump();
          }}
          wrapperStyle={{ flex: 1 }}
        />
        <ToneTreeSelect
          testID="demo-ts-disabled"
          label="Locked"
          nodes={NODES}
          disabled
          defaultValue="tokens"
          wrapperStyle={{ flex: 1 }}
        />
      </View>
      <ToneTreeSelect
        testID="demo-ts-region"
        label="Region"
        placeholder="Pick a region"
        nodes={NODES}
        searchable={false}
        value={region()}
        onChange={(v) => {
          region.set(String(v));
          bump();
        }}
      />
      <Text testID="demo-ts-status" style={{ fontSize: 12, color: inkMuted() }}>
        {`single ${single()} · multi ${multi().join(",")} · region ${region()} · changes ${changes()}`}
      </Text>
    </View>
  );
}
