import { signal, Text, View, token } from "nsh";
import { ToneRadioGroup } from "nsh-tone";

const PLANS = [
  { value: "basic", label: "Basic", description: "For personal projects", meta: "Free", testID: "demo-rg-basic" },
  { value: "pro", label: "Pro", description: "For growing teams", meta: "$12/mo", testID: "demo-rg-pro" },
  { value: "team", label: "Team", description: "Contact sales", meta: "$49/mo", disabled: true, testID: "demo-rg-team" },
];

const BILLING = [
  { value: "monthly", label: "Monthly", description: "Billed each month", testID: "demo-rg-monthly" },
  { value: "yearly", label: "Yearly", description: "Save 20%", testID: "demo-rg-yearly" },
];

const REGIONS = [
  { value: "eu", label: "Europe", testID: "demo-rg-eu" },
  { value: "us", label: "United States", testID: "demo-rg-us" },
];

const FORMATS = [
  { value: "md", label: "Markdown", testID: "demo-rg-md" },
  { value: "html", label: "HTML", testID: "demo-rg-html" },
];

/**
 * Gallery demo for `radio-group` (ToneRadioGroup): controlled plan list with
 * descriptions/meta/disabled, horizontal cards variant, invalid group with
 * error, and horizontal orientation.
 */
export function RadioGroupDemo() {
  const plan = signal("pro");
  const billing = signal("monthly");
  const format = signal("md");
  return (
    <View style={{ gap: 10 }}>
      <ToneRadioGroup
        testID="demo-rg-plan"
        label="Plan"
        description="Choose a plan"
        options={PLANS}
        value={plan()}
        onChange={(v) => plan.set(v)}
      />
      <ToneRadioGroup
        testID="demo-rg-billing"
        label="Billing · cards"
        variant="cards"
        orientation="horizontal"
        options={BILLING}
        value={billing()}
        onChange={(v) => billing.set(v)}
      />
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <ToneRadioGroup
          testID="demo-rg-region"
          label="Region"
          required
          error="Pick a region"
          invalid
          options={REGIONS}
          wrapperStyle={{ flex: 1 }}
        />
        <ToneRadioGroup
          testID="demo-rg-format"
          label="Format"
          orientation="horizontal"
          options={FORMATS}
          value={format()}
          onChange={(v) => format.set(v)}
          wrapperStyle={{ flex: 1 }}
        />
      </View>
      <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{`Live: plan ${plan()} · billing ${billing()} · format ${format()}`}</Text>
    </View>
  );
}
