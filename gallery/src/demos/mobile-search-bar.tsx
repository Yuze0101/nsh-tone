import { signal, Text, token, View } from "nsh";
import { ToneMobileSearchBar } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

const RECENT: ReadonlyArray<string> = ["wireless headphones", "mechanical keyboard", "usb-c hub"];
const HOT: ReadonlyArray<string> = ["Noise cancelling", "Phone stand", "Tablet cover"];
const SUGGESTIONS: ReadonlyArray<string> = [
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

/**
 * Gallery demo for `mobile-search-bar` (ToneMobileSearchBar): a pill search
 * field with discovery chips, live suggestions, clear and a state readout.
 */
export function MobileSearchBarDemo() {
  const query = signal("");
  const status = signal("idle");
  const suggestions = (): ReadonlyArray<string> => {
    const q = query().trim().toLowerCase();
    return q ? SUGGESTIONS.filter((s) => s.includes(q)) : [];
  };
  return (
    <View testID="demo-msb-wrap" style={{ gap: 8, alignItems: "stretch" }}>
      <ToneMobileSearchBar
        testID="demo-msb"
        locale="en"
        value={query()}
        onChange={(next) => {
          query.set(next);
          status.set(next.trim() ? `typing "${next}"` : "idle");
        }}
        onSubmit={(value) => status.set(`search "${value}"`)}
        onCancel={() => status.set("cancelled")}
        onSelectSuggestion={(term) => status.set(`picked "${term}"`)}
        placeholder="Search products"
        recentSearches={RECENT}
        hotSearches={HOT}
        suggestions={suggestions()}
      />
      <Text testID="demo-msb-log" style={{ fontSize: 12, color: muted() }}>
        {`${status()} · focus for recent & trending · type for suggestions`}
      </Text>
    </View>
  );
}
