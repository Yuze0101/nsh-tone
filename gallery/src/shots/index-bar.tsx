import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneIndexBar, toneFontFamily, type ToneIndexItem, type ToneIndexSection } from "nsh-tone";

interface Entry extends ToneIndexItem {
  meta?: string;
}

const CONTACTS: ReadonlyArray<ToneIndexSection<Entry>> = [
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

const CITIES: ReadonlyArray<ToneIndexSection<Entry>> = [
  {
    index: "G",
    title: "G · 华北",
    items: [
      { id: "g1", label: "高远", meta: "北京" },
      { id: "g2", label: "郭嘉", meta: "天津" },
    ],
  },
  {
    index: "H",
    title: "H · 华东",
    items: [
      { id: "h1", label: "韩梅", meta: "上海" },
      { id: "h2", label: "何川", meta: "杭州" },
    ],
  },
  {
    index: "I",
    title: "I · 华南",
    items: [{ id: "i1", label: "林夏", meta: "广州" }],
  },
];

function IndexBarShot() {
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
          ToneIndexBar
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI indexed list · sticky headers · scrubbable rail · glass indicator · custom rows · zh
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 24 }}>
        <View style={{ width: 360 }}>
          <ToneIndexBar
            testID="shot-ib-main"
            sections={CONTACTS}
            onItemClick={() => {}}
            onActiveChange={() => {}}
          />
        </View>
        <View style={{ width: 320 }}>
          <ToneIndexBar
            testID="shot-ib-zh"
            sections={CITIES}
            height={260}
            stickyHeaders={false}
            locale="zh-CN"
            accessibilityLabel="城市索引"
            onActiveChange={() => {}}
            renderItem={(item) => (
              <View
                style={{
                  height: 46,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingHorizontal: 16,
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: String(token("tone-ink")),
                    fontFamily: toneFontFamily("system"),
                  }}
                >
                  {item.label}
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    color: String(token("tone-ink-muted")),
                    fontFamily: toneFontFamily("system"),
                  }}
                >
                  {item.meta}
                </Text>
              </View>
            )}
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <IndexBarShot />
  </Window>
));
