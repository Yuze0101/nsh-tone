import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneCombobox } from "nsh-tone";

const FRAMEWORKS = [
  { value: "react", label: "React", description: "UI library", icon: "heart" as const, keywords: ["jsx"] },
  { value: "vue", label: "Vue", description: "Progressive framework", keywords: ["composition"] },
  { value: "svelte", label: "Svelte", description: "Compiler", disabled: true },
];

const ALPHA = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma" },
];

const TAGS = [
  { value: "design", label: "Design" },
  { value: "code", label: "Code" },
  { value: "test", label: "Test" },
  { value: "ship", label: "Ship", disabled: true },
];

const FOODS = [
  { value: "apple", label: "Apple", description: "Fruit", group: "Fruit" },
  { value: "banana", label: "Banana", description: "Fruit", group: "Fruit" },
  { value: "carrot", label: "Carrot", description: "Vegetable", group: "Vegetables" },
  { value: "pea", label: "Pea", description: "Vegetable", group: "Vegetables" },
];

const REGIONS = [
  { value: "eu", label: "Europe" },
  { value: "us", label: "United States" },
];

function ComboboxFixture() {
  const fw = signal<string>("react");
  const free = signal<string | string[]>("b");
  const tags = signal<string[]>(["design", "code"]);
  const food = signal<string[]>([]);
  const query = signal("");
  const searched = signal("none");
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <ToneCombobox
        testID="cb-fw"
        label="Framework"
        required
        description="Pick one"
        placeholder="Search frameworks"
        options={FRAMEWORKS}
        value={fw()}
        onChange={(e) => fw.set(e.value[0] ?? "")}
        clearable
      />
      <Text testID="fw-mirror">{`Framework ${fw()}`}</Text>
      <ToneCombobox
        testID="cb-free"
        label="Uncontrolled"
        placeholder="Pick one"
        options={ALPHA}
        defaultValue="b"
        onValueChange={(v) => free.set(v)}
      />
      <Text testID="free-mirror">{`Free ${String(free())}`}</Text>
      <ToneCombobox
        testID="cb-tags"
        label="Tags"
        placeholder="Add tags"
        options={TAGS}
        multiple
        maxVisibleTags={2}
        clearable
        value={tags()}
        onChange={(e) => tags.set(e.value)}
      />
      <Text testID="tags-mirror">{`Tags ${tags().join(",")}`}</Text>
      <ToneCombobox
        testID="cb-food"
        label="Food"
        placeholder="Pick a food"
        options={FOODS}
        clearable
        value={food()}
        onChange={(e) => food.set(e.value)}
      />
      <Text testID="food-mirror">{`Food ${food().join(",")}`}</Text>
      <ToneCombobox
        testID="cb-remote"
        label="Remote"
        placeholder="Search remote"
        options={ALPHA}
        shouldFilter={false}
        query={query()}
        onQueryChange={(e) => query.set(e.query)}
        onSearch={(q) => searched.set(q)}
      />
      <Text testID="remote-mirror">{`Remote ${searched()}`}</Text>
      <ToneCombobox testID="cb-invalid" label="Region" required error="Pick a region" placeholder="Pick a region" options={REGIONS} />
      <ToneCombobox testID="cb-disabled" label="Locked" disabled options={REGIONS} value="eu" />
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <ToneCombobox testID="cb-empty" options={ALPHA} placeholder="Empty placeholder" wrapperStyle={{ flex: 1 }} />
        <ToneCombobox testID="cb-sm" size="sm" options={REGIONS} value="eu" placeholder="Small" wrapperStyle={{ flex: 1 }} />
        <ToneCombobox testID="cb-lg" size="lg" options={REGIONS} value="us" wrapperStyle={{ flex: 1 }} />
      </View>
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><ComboboxFixture /></Window>);
