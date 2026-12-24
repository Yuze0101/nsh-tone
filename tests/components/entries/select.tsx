import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSelect } from "nsh-tone";

const PLANS = [
  { value: "basic", label: "Basic", description: "For personal projects" },
  { value: "pro", label: "Pro", description: "For growing teams" },
  { value: "team", label: "Team", description: "Contact sales", disabled: true },
];

const UNCONTROLLED = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma" },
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

function SelectFixture() {
  const plan = signal<string | null>("pro");
  const free = signal<string | null>("a");
  const food = signal<string | null>("apple");
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <ToneSelect
        testID="sel-plan"
        label="Plan"
        required
        description="Choose a plan"
        placeholder="Pick a plan"
        options={PLANS}
        value={plan()}
        onChange={(e) => plan.set(e.value)}
      />
      <Text testID="plan-mirror">{`Plan ${String(plan())}`}</Text>
      <ToneSelect
        testID="sel-default"
        label="Uncontrolled"
        placeholder="Pick one"
        options={UNCONTROLLED}
        defaultValue={free() ?? undefined}
        onValueChange={(v) => free.set(v)}
      />
      <Text testID="free-mirror">{`Free ${String(free())}`}</Text>
      <ToneSelect
        testID="sel-search"
        label="Food"
        placeholder="Pick a food"
        options={FOODS}
        searchable
        searchPlaceholder="Search foods"
        cleanable
        value={food()}
        onChange={(e) => food.set(e.value)}
      />
      <Text testID="food-mirror">{`Food ${String(food())}`}</Text>
      <ToneSelect
        testID="sel-invalid"
        label="Region"
        required
        error="Pick a region"
        placeholder="Pick a region"
        options={REGIONS}
        defaultValue={null}
      />
      <ToneSelect testID="sel-disabled" label="Locked" disabled options={REGIONS} value="eu" />
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <ToneSelect testID="sel-empty" options={UNCONTROLLED} placeholder="Empty placeholder" />
        <ToneSelect testID="sel-sm" size="sm" options={REGIONS} value="EU" placeholder="Small" />
        <ToneSelect testID="sel-lg" size="lg" options={REGIONS} value="us" />
      </View>
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><SelectFixture /></Window>);
