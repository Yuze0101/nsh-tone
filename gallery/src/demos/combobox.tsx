import { signal, Text, View, token } from "nsh";
import { ToneCombobox } from "nsh-tone";

const FRAMEWORKS = [
  { value: "react", label: "React", description: "UI library", icon: "heart" as const, keywords: ["jsx"] },
  { value: "vue", label: "Vue", description: "Progressive framework" },
  { value: "svelte", label: "Svelte", description: "Compiler" },
];

const TAGS = [
  { value: "design", label: "Design" },
  { value: "code", label: "Code", icon: "terminal" as const },
  { value: "test", label: "Test" },
  { value: "ship", label: "Ship", disabled: true },
];

const REGIONS = [
  { value: "eu", label: "Europe" },
  { value: "us", label: "United States" },
];

/**
 * Gallery demo for `combobox` (ToneCombobox): controlled single picker with
 * descriptions/keywords and clear, multiple picker with chips collapsing to
 * +N, required invalid region and a disabled field.
 */
export function ComboboxDemo() {
  const fw = signal("react");
  const tags = signal<string[]>(["design", "code"]);
  return (
    <View style={{ gap: 10 }}>
      <ToneCombobox
        testID="demo-combobox-framework"
        label="Framework"
        required
        description="Type to filter · single"
        placeholder="Search frameworks"
        options={FRAMEWORKS}
        value={fw()}
        onChange={(e) => fw.set(e.value[0] ?? "")}
        clearable
      />
      <ToneCombobox
        testID="demo-combobox-tags"
        label="Tags"
        placeholder="Add tags"
        options={TAGS}
        multiple
        maxVisibleTags={2}
        clearable
        value={tags()}
        onChange={(e) => tags.set(e.value)}
      />
      <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
        <ToneCombobox
          testID="demo-combobox-region"
          label="Region"
          required
          error="Pick a region"
          placeholder="Pick a region"
          options={REGIONS}
          wrapperStyle={{ flex: 1 }}
        />
        <ToneCombobox
          testID="demo-combobox-locked"
          label="Locked"
          disabled
          options={REGIONS}
          value="eu"
          wrapperStyle={{ flex: 1 }}
        />
      </View>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{`Live: framework ${fw()} · tags ${tags().join(", ") || "—"}`}</Text>
    </View>
  );
}
