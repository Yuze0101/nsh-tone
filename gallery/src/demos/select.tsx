import { signal, Text, View, token } from "nsh";
import { ToneSelect } from "nsh-tone";

const PLANS = [
  { value: "basic", label: "Basic", description: "For personal projects" },
  { value: "pro", label: "Pro", description: "For growing teams" },
  { value: "team", label: "Team", description: "Contact sales", disabled: true },
];

const FOODS = [
  { value: "apple", label: "Apple", description: "Fruit", group: "Fruit", icon: "heart" as const },
  { value: "banana", label: "Banana", description: "Fruit", group: "Fruit" },
  { value: "carrot", label: "Carrot", description: "Vegetable", group: "Vegetables" },
  { value: "pea", label: "Pea", description: "Vegetable", group: "Vegetables" },
];

const REGIONS = [
  { value: "eu", label: "Europe" },
  { value: "us", label: "United States" },
];

/**
 * Gallery demo for `select` (ToneSelect): controlled plan list with
 * descriptions/disabled option, searchable + cleanable grouped food picker,
 * required invalid region and a disabled select.
 */
export function SelectDemo() {
  const plan = signal<string | null>("pro");
  const food = signal<string | null>("apple");
  return (
    <View style={{ gap: 10 }}>
      <ToneSelect
        testID="demo-select-plan"
        label="Plan"
        required
        description="Choose a plan"
        placeholder="Pick a plan"
        options={PLANS}
        value={plan()}
        onChange={(e) => plan.set(e.value)}
      />
      <ToneSelect
        testID="demo-select-food"
        label="Food"
        placeholder="Pick a food"
        options={FOODS}
        searchable
        searchPlaceholder="Search foods"
        cleanable
        value={food()}
        onChange={(e) => food.set(e.value)}
      />
      <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
        <ToneSelect
          testID="demo-select-region"
          label="Region"
          required
          error="Pick a region"
          placeholder="Pick a region"
          options={REGIONS}
          defaultValue={null}
          wrapperStyle={{ flex: 1 }}
        />
        <ToneSelect
          testID="demo-select-disabled"
          label="Locked"
          disabled
          options={REGIONS}
          value="eu"
          wrapperStyle={{ flex: 1 }}
        />
      </View>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{`Live: plan ${String(plan())} · food ${String(food())}`}</Text>
    </View>
  );
}
