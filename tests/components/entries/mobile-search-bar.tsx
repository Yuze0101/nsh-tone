import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneMobileSearchBar } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

const ALL_SUGGESTIONS: ReadonlyArray<string> = [
  "wireless headphones",
  "wireless charger",
  "headphone stand",
  "headphones case",
  "headphone adapter",
  "usb-c hub",
  "usb-c cable",
  "phone case",
  "phone stand",
  "speaker mini",
  "smart watch",
  "tablet cover",
];

function MobileSearchBarFixture() {
  const query = signal("");
  const events = signal<ReadonlyArray<string>>([]);
  const recent = signal<ReadonlyArray<string>>(["wireless headphones", "mechanical keyboard", "usb-c hub"]);
  const zhQuery = signal("");
  const zhEvents = signal<ReadonlyArray<string>>([]);
  const uncontrolled = signal("initial");
  const uncontrolledEvents = signal<ReadonlyArray<string>>([]);
  const log = (message: string) => events.set([...events(), message]);
  const zhLog = (message: string) => zhEvents.set([...zhEvents(), message]);
  const filtered = (): ReadonlyArray<string> => {
    const q = query().trim().toLowerCase();
    if (!q) return [];
    return ALL_SUGGESTIONS.filter((s) => s.includes(q));
  };
  return (
    <View style={{ flex: 1, padding: 16, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ width: 360, height: 320 }}>
        <ToneMobileSearchBar
          testID="msb-main"
          locale="en"
          value={query()}
          onChange={(next) => {
            query.set(next);
            log(`change:${next}`);
          }}
          onSubmit={(value) => log(`submit:${value}`)}
          onCancel={() => log("cancel")}
          onFocusChange={(f) => log(`focus:${String(f)}`)}
          placeholder="Search products"
          recentSearches={recent()}
          onClearRecent={() => {
            recent.set([]);
            log("clear-recent");
          }}
          hotSearches={["Noise cancelling", "Phone stand", "Tablet cover"]}
          suggestions={filtered()}
          onSelectSuggestion={(term) => log(`pick:${term}`)}
        />
      </View>
      <View style={{ width: 360, height: 320 }}>
        <ToneMobileSearchBar
          testID="msb-zh"
          locale="zh-CN"
          value={zhQuery()}
          onChange={(next) => zhQuery.set(next)}
          onSubmit={(value) => zhLog(`submit:${value}`)}
          onCancel={() => zhLog("cancel")}
          recentSearches={["蓝牙耳机", "机械键盘"]}
          onClearRecent={() => zhLog("clear-recent")}
          hotSearches={["降噪", "手机支架"]}
          suggestions={zhQuery().trim() ? [`${zhQuery().trim()} Pro`, `${zhQuery().trim()} 保护套`] : []}
          onSelectSuggestion={(term) => zhLog(`pick:${term}`)}
        />
      </View>
      <View style={{ width: 360 }}>
        <ToneMobileSearchBar
          testID="msb-plain"
          locale="en"
          defaultValue=""
          onFocusChange={(f) => log(`plain-focus:${String(f)}`)}
        />
      </View>
      <View style={{ width: 360 }}>
        <ToneMobileSearchBar
          testID="msb-always"
          locale="en"
          value={uncontrolled()}
          onChange={(next) => {
            uncontrolled.set(next);
            uncontrolledEvents.set([...uncontrolledEvents(), `change:${next}`]);
          }}
          onCancel={() => uncontrolledEvents.set([...uncontrolledEvents(), "cancel"])}
          showCancel="always"
          cancelLabel="Dismiss"
          placeholder="Always cancel"
        />
      </View>
      <View style={{ width: 360 }}>
        <ToneMobileSearchBar
          testID="msb-never"
          locale="en"
          value="abc"
          onChange={() => {}}
          showCancel="never"
          placeholder="Never cancel"
        />
      </View>
      <View style={{ width: 360 }}>
        <ToneMobileSearchBar
          testID="msb-disabled"
          locale="en"
          value="locked"
          disabled
          onChange={() => {}}
          placeholder="Disabled search"
        />
      </View>
      <Text testID="msb-log" style={{ fontSize: 12, color: muted() }}>
        {events().join(" · ")}
      </Text>
      <Text testID="msb-zh-log" style={{ fontSize: 12, color: muted() }}>
        {zhEvents().join(" · ")}
      </Text>
      <Text testID="msb-always-log" style={{ fontSize: 12, color: muted() }}>
        {uncontrolledEvents().join(" · ")}
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <MobileSearchBarFixture />
  </Window>
));
