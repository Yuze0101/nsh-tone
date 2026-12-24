import { signal, Text, View, token } from "nsh";
import { ToneCheckbox, type ToneCheckedState } from "nsh-tone";

/**
 * Gallery demo for `checkbox` (ToneCheckbox): controlled check toggling,
 * indeterminate (mixed) state, uncontrolled default, invalid + required,
 * disabled and the sm/md/lg size ladder.
 */
export function CheckboxDemo() {
  const checked = signal(true);
  const mixed = signal<ToneCheckedState>("indeterminate");
  const auto = signal(false);
  return (
    <View style={{ gap: 10 }}>
      <ToneCheckbox
        testID="demo-checkbox-controlled"
        label="Notifications"
        description="Email and push alerts"
        checked={checked()}
        onChange={(e) => checked.set(e.checked)}
      />
      <ToneCheckbox
        testID="demo-checkbox-mixed"
        label="Select all channels"
        description="Mixed while some are chosen"
        checked={mixed()}
        onChange={(e) => mixed.set(e.checked)}
      />
      <ToneCheckbox
        testID="demo-checkbox-uncontrolled"
        label="Auto save drafts"
        defaultChecked={false}
        onCheckedChange={(on) => auto.set(on)}
      />
      <ToneCheckbox testID="demo-checkbox-invalid" label="Accept terms" required invalid description="Required to continue" checked={false} />
      <ToneCheckbox testID="demo-checkbox-disabled" label="Locked by policy" disabled checked={true} />
      <View style={{ flexDirection: "row", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
        <ToneCheckbox testID="demo-checkbox-sm" label="Small" size="sm" checked={true} />
        <ToneCheckbox testID="demo-checkbox-md" label="Medium" size="md" checked={true} />
        <ToneCheckbox testID="demo-checkbox-lg" label="Large" size="lg" checked={true} />
        <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>{`Notifications ${checked() ? "on" : "off"} · mixed ${String(mixed())} · auto ${auto() ? "on" : "off"}`}</Text>
      </View>
    </View>
  );
}
