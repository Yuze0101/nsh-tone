import { View } from "nsh";
import { ToneKbd } from "nsh-tone";

/**
 * Gallery demo for `kbd` (ToneKbd): a shortcut combination, a separated
 * chord, and outline / flat single keys.
 */
export function KbdDemo() {
  return (
    <View testID="demo-kbd" style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
      <ToneKbd testID="demo-kbd-cmd" keys={["⌘", "K"]} />
      <ToneKbd keys={["Ctrl", "Shift", "P"]} separator="+" size="sm" variant="outline" />
      <ToneKbd label="Esc" variant="flat" />
      <ToneKbd label="Enter" size="lg" />
    </View>
  );
}
