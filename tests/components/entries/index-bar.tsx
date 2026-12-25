import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneIndexBar, type ToneIndexItem, type ToneIndexSection } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

interface Contact extends ToneIndexItem {
  meta?: string;
}

const ALL_SECTIONS: ReadonlyArray<ToneIndexSection<Contact>> = [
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
      { id: "d3", label: "Dylan Cho", meta: "Infra" },
    ],
  },
  {
    index: "E",
    title: "E",
    items: [
      { id: "e1", label: "Elena Novak", meta: "Brand" },
      { id: "e2", label: "Evan Brooks", meta: "QA" },
    ],
  },
  {
    index: "F",
    title: "F",
    items: [
      { id: "f1", label: "Fiona Gao", meta: "Growth" },
      { id: "f2", label: "Felix Hart", meta: "Finance" },
      { id: "f3", label: "Frank Ito", meta: "Ops" },
    ],
  },
];

const CUSTOM_SECTIONS: ReadonlyArray<ToneIndexSection<Contact>> = [
  {
    index: "G",
    title: "Group G",
    items: [
      { id: "g1", label: "Grace Lin", meta: "London" },
      { id: "g2", label: "Gavin Shah", meta: "Berlin" },
    ],
  },
  {
    index: "H",
    title: "Group H",
    items: [
      { id: "h1", label: "Hana Sato", meta: "Tokyo" },
      { id: "h2", label: "Hugo Silva", meta: "Lisbon" },
      { id: "h3", label: "Hope Meyer", meta: "Paris" },
    ],
  },
  {
    index: "I",
    title: "Group I",
    items: [{ id: "i1", label: "Ivy Zhou", meta: "Shanghai" }],
  },
];

function IndexBarFixture() {
  const sections = signal<ReadonlyArray<ToneIndexSection<Contact>>>(ALL_SECTIONS);
  const active = signal<ReadonlyArray<string>>([]);
  const clicks = signal<ReadonlyArray<string>>([]);
  const customActive = signal<ReadonlyArray<string>>([]);
  const customClicks = signal<ReadonlyArray<string>>([]);
  const log = (msg: string) => active.set([...active(), msg]);
  const customLog = (msg: string) => customActive.set([...customActive(), msg]);
  return (
    <View style={{ flex: 1, padding: 16, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 16, alignItems: "flex-start" }}>
        <View style={{ width: 360 }}>
          <ToneIndexBar
            testID="index-main"
            sections={sections()}
            onItemClick={(item, section) => clicks.set([...clicks(), `click:${item.id}:${section}`])}
            onActiveChange={(index) => log(`active:${index}`)}
          />
        </View>
        <View style={{ width: 360 }}>
          <ToneIndexBar
            testID="index-custom"
            sections={CUSTOM_SECTIONS}
            height={260}
            stickyHeaders={false}
            locale="zh-CN"
            style={{ borderRadius: 10 }}
            onActiveChange={(index) => customLog(`active:${index}`)}
            renderItem={(item) => (
              <View
                testID={`custom-row-${item.id}`}
                role="button"
                onPress={() => customClicks.set([...customClicks(), `row:${item.id}`])}
                style={{
                  height: 46,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingHorizontal: 16,
                }}
              >
                <Text style={{ fontSize: 14, fontWeight: 500, color: String(token("tone-ink")) }}>
                  {item.label}
                </Text>
                <Text style={{ fontSize: 13, color: muted() }}>{item.meta}</Text>
              </View>
            )}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View
          testID="index-remove-b"
          role="button"
          onPress={() => sections.set(ALL_SECTIONS.filter((sec) => sec.index !== "B"))}
          style={{
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: String(token("tone-border")),
          }}
        >
          <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>Remove B</Text>
        </View>
        <View
          testID="index-reset"
          role="button"
          onPress={() => sections.set(ALL_SECTIONS)}
          style={{
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: String(token("tone-border")),
          }}
        >
          <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>Reset</Text>
        </View>
        <View
          testID="index-empty"
          role="button"
          onPress={() => sections.set([])}
          style={{
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: String(token("tone-border")),
          }}
        >
          <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>Empty</Text>
        </View>
      </View>
      <Text testID="index-log" style={{ fontSize: 12, color: muted() }}>
        {active().join(" · ")}
      </Text>
      <Text testID="index-click-log" style={{ fontSize: 12, color: muted() }}>
        {clicks().join(" · ")}
      </Text>
      <Text testID="index-custom-log" style={{ fontSize: 12, color: muted() }}>
        {customActive().join(" · ")}
      </Text>
      <Text testID="index-custom-click-log" style={{ fontSize: 12, color: muted() }}>
        {customClicks().join(" · ")}
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <IndexBarFixture />
  </Window>
));
