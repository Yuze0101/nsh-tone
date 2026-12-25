import { signal, Text, token, View } from "nsh";
import { ToneIndexBar, type ToneIndexItem, type ToneIndexSection } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

interface Entry extends ToneIndexItem {
  meta?: string;
}

const SECTIONS: ReadonlyArray<ToneIndexSection<Entry>> = [
  {
    index: "A",
    title: "A",
    items: [
      { id: "a1", label: "Alice Chen", meta: "Design" },
      { id: "a2", label: "Aiden Park", meta: "Engineering" },
      { id: "a3", label: "Ava Morales", meta: "Research" },
    ],
  },
  {
    index: "B",
    title: "B",
    items: [
      { id: "b1", label: "Ben Zhao", meta: "Platform" },
      { id: "b2", label: "Bella Rossi", meta: "Product" },
      { id: "b3", label: "Blake Kim", meta: "Support" },
    ],
  },
  {
    index: "C",
    title: "C",
    items: [
      { id: "c1", label: "Chloe Sun", meta: "Design systems" },
      { id: "c2", label: "Caleb Wu", meta: "Mobile" },
    ],
  },
  {
    index: "D",
    title: "D",
    items: [
      { id: "d1", label: "Dana Li", meta: "Data" },
      { id: "d2", label: "Devon Hall", meta: "Security" },
    ],
  },
  {
    index: "E",
    title: "E",
    items: [
      { id: "e1", label: "Elena Novak", meta: "Brand" },
      { id: "e2", label: "Evan Brooks", meta: "QA" },
      { id: "e3", label: "Ezra Lin", meta: "Ops" },
    ],
  },
];

/**
 * Gallery demo for `index-bar` (ToneIndexBar): a sticky-header grouped list
 * with a scrubbable letter rail and an active/clicked readout.
 */
export function IndexBarDemo() {
  const active = signal("A");
  const clicked = signal("—");
  return (
    <View testID="demo-ib-wrap" style={{ gap: 8, alignItems: "stretch" }}>
      <ToneIndexBar
        testID="demo-ib"
        sections={SECTIONS}
        height={300}
        onActiveChange={active.set}
        onItemClick={(item, section) => clicked.set(`${item.label} (${section})`)}
      />
      <Text testID="demo-ib-log" style={{ fontSize: 12, color: muted() }}>
        {`active ${active()} · clicked ${clicked()}`}
      </Text>
    </View>
  );
}
