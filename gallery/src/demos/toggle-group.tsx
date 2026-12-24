import { signal, Text, View } from "nsh";
import { ToneToggleGroup } from "nsh-tone";

/**
 * Gallery demo for `toggle-group` (ToneToggleGroup): ghost single-select
 * alignment plus multi-select formatting, and outline icon/collapsible groups.
 */
export function ToggleGroupDemo() {
  const align = signal("center");
  const format = signal<string[]>(["bold", "italic"]);
  const emphasis = signal("bold");
  const pinned = signal<string[]>([]);
  return (
    <View testID="demo-toggle-group" style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <ToneToggleGroup
          testID="demo-tg-align"
          accessibilityLabel="Text alignment"
          value={align()}
          items={[
            { value: "left", label: "Left" },
            { value: "center", label: "Center" },
            { value: "right", label: "Right" },
          ]}
          onChange={({ value }) => align.set(value as string)}
        />
        <ToneToggleGroup
          testID="demo-tg-format"
          accessibilityLabel="Text formatting"
          type="multiple"
          value={format()}
          items={[
            { value: "bold", label: "Bold" },
            { value: "italic", label: "Italic" },
            { value: "underline", label: "Underline" },
          ]}
          onChange={({ value }) => format.set(value as string[])}
        />
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <ToneToggleGroup
          testID="demo-tg-icons"
          accessibilityLabel="Pinned panels"
          variant="outline"
          type="multiple"
          value={pinned()}
          items={[
            { value: "bookmark", icon: "bookmark", accessibilityLabel: "Bookmarks", testID: "demo-tg-bookmark" },
            { value: "lock", icon: "lock", accessibilityLabel: "Lock" },
            { value: "eye", icon: "eye", accessibilityLabel: "Preview" },
          ]}
          onChange={({ value }) => pinned.set(value as string[])}
        />
        <ToneToggleGroup
          testID="demo-tg-emphasis"
          collapsible
          value={emphasis()}
          variant="outline"
          items={[
            { value: "bold", label: "Bold" },
            { value: "italic", label: "Italic" },
          ]}
          onChange={({ value }) => emphasis.set(value as string)}
        />
        <Text testID="demo-toggle-group-status" style={{ fontSize: 12 }}>
          {`Align ${align()} · Format ${format().join("+") || "none"} · Emphasis ${emphasis() || "none"} · Pinned ${pinned().join("+") || "none"}`}
        </Text>
      </View>
    </View>
  );
}
