import { signal, Text, View, token } from "nsh";
import { ToneSwitch } from "nsh-tone";

/**
 * Gallery demo for `switch` (ToneSwitch): controlled setting with description,
 * uncontrolled default, primary tone, disabled, label-start and sm/md/lg sizes.
 */
export function SwitchDemo() {
  const notifications = signal(true);
  const auto = signal(false);
  return (
    <View style={{ gap: 10 }}>
      <ToneSwitch
        testID="demo-switch-notifications"
        label="Notifications"
        description="Email and push alerts"
        checked={notifications()}
        onChange={(e) => notifications.set(e.checked)}
      />
      <ToneSwitch
        testID="demo-switch-auto"
        label="Auto save drafts"
        description="Every 30 seconds"
        defaultChecked={false}
        onCheckedChange={(v) => auto.set(v)}
      />
      <ToneSwitch testID="demo-switch-primary" label="Primary tone" tone="primary" checked={true} />
      <ToneSwitch testID="demo-switch-disabled" label="Locked by policy" disabled checked={true} />
      <ToneSwitch testID="demo-switch-start" label="Label first" labelPosition="start" checked={false} />
      <View style={{ flexDirection: "row", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
        <ToneSwitch testID="demo-switch-sm" label="Small" size="sm" checked={true} />
        <ToneSwitch testID="demo-switch-md" label="Medium" size="md" checked={true} />
        <ToneSwitch testID="demo-switch-lg" label="Large" size="lg" checked={false} />
        <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{`Notifications ${notifications() ? "on" : "off"} · auto ${auto() ? "on" : "off"}`}</Text>
      </View>
    </View>
  );
}
