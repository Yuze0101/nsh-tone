import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneRadio, ToneRadioGroup } from "nsh-tone";

const PLANS = [
  { value: "basic", label: "Basic", description: "For personal projects", meta: "Free", testID: "rg-plan-basic" },
  { value: "pro", label: "Pro", description: "For growing teams", meta: "$12/mo", testID: "rg-plan-pro" },
  { value: "team", label: "Team", description: "Contact sales", meta: "$49/mo", disabled: true, testID: "rg-plan-team" },
];

const REGIONS = [
  { value: "eu", label: "Europe", testID: "rg-region-eu" },
  { value: "us", label: "United States", testID: "rg-region-us" },
];

const CARDS = [
  { value: "basic", label: "Starter", description: "3 projects", testID: "rg-card-basic" },
  { value: "pro", label: "Pro", description: "Unlimited projects", testID: "rg-card-pro" },
  { value: "team", label: "Team", description: "SSO & audit", disabled: true, testID: "rg-card-team" },
];

function RadioFixture() {
  const plan = signal("pro");
  const free = signal("a");
  const card = signal("pro");
  const standalone = signal(false);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <ToneRadioGroup
        testID="rg-plans"
        label="Plan"
        required
        description="Choose a plan"
        options={PLANS}
        value={plan()}
        onChange={(v) => plan.set(v)}
      />
      <Text testID="plan-mirror">{`Plan ${plan()}`}</Text>
      <ToneRadioGroup
        testID="rg-uncontrolled"
        label="Uncontrolled"
        options={[
          { value: "a", label: "Alpha", testID: "rg-u-a" },
          { value: "b", label: "Beta", testID: "rg-u-b" },
          { value: "c", label: "Gamma", testID: "rg-u-c" },
        ]}
        defaultValue={free()}
        onValueChange={(v) => free.set(v)}
      />
      <Text testID="free-mirror">{`Free ${free()}`}</Text>
      <ToneRadioGroup
        testID="rg-region"
        label="Region"
        required
        error="Pick a region"
        options={REGIONS}
        invalid
      />
      <ToneRadioGroup
        testID="rg-orient"
        label="Orientation"
        orientation="horizontal"
        options={[
          { value: "x", label: "X", testID: "rg-o-x" },
          { value: "y", label: "Y", testID: "rg-o-y" },
        ]}
        defaultValue="x"
      />
      <ToneRadioGroup
        testID="rg-cards"
        label="Card plans"
        variant="cards"
        options={CARDS}
        value={card()}
        onChange={(v) => card.set(v)}
      />
      <Text testID="card-mirror">{`Card ${card()}`}</Text>
      <ToneRadioGroup
        testID="rg-disabled"
        label="Disabled group"
        disabled
        options={[
          { value: "d1", label: "D1", testID: "rg-d1" },
          { value: "d2", label: "D2", testID: "rg-d2" },
        ]}
        defaultValue="d1"
      />
      <View style={{ flexDirection: "row", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <ToneRadio testID="r-standalone" label="Standalone" defaultChecked={false} onChange={(e) => standalone.set(e.checked)} />
        <ToneRadio testID="r-checked" label="Checked" checked={true} />
        <ToneRadio testID="r-disabled" label="Disabled" disabled />
        <ToneRadio testID="r-bare" accessibilityLabel="Bare radio" checked={true} />
        <ToneRadio testID="r-invalid" label="Invalid" checked={true} invalid />
        <ToneRadio testID="r-sm" label="Small" size="sm" checked={true} />
        <ToneRadio testID="r-md" label="Medium" size="md" checked={false} />
        <ToneRadio testID="r-lg" label="Large" size="lg" checked={true} />
      </View>
      <Text testID="standalone-mirror">{`Standalone ${String(standalone())}`}</Text>
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><RadioFixture /></Window>);
