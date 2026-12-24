import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneToggleGroup } from "nsh-tone";
import { toneFontFamily } from "nsh-tone";

function ToggleGroupShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: String(token("tone-ink")), fontFamily: toneFontFamily("system") }}>ToneToggleGroup</Text>
        <Text style={{ fontSize: 13, color: String(token("tone-ink-muted")), fontFamily: toneFontFamily("system") }}>
          Tone UI toggle button group · ghost track / outline row · single · collapsible · multiple · sm / md / lg
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <ToneToggleGroup
          testID="shot-tg-align"
          accessibilityLabel="Text alignment"
          defaultValue="center"
          items={[
            { value: "left", label: "Left" },
            { value: "center", label: "Center" },
            { value: "right", label: "Right" },
          ]}
        />
        <ToneToggleGroup
          testID="shot-tg-format"
          accessibilityLabel="Text formatting"
          type="multiple"
          defaultValue={["bold", "italic"]}
          items={[
            { value: "bold", label: "Bold" },
            { value: "italic", label: "Italic" },
            { value: "underline", label: "Underline" },
          ]}
        />
        <ToneToggleGroup
          testID="shot-tg-disabled"
          accessibilityLabel="Disabled group"
          disabled
          defaultValue="alpha"
          items={[
            { value: "alpha", label: "Alpha" },
            { value: "beta", label: "Beta" },
          ]}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <ToneToggleGroup
          testID="shot-tg-icons"
          accessibilityLabel="Pinned panels"
          variant="outline"
          type="multiple"
          defaultValue={["bookmark"]}
          items={[
            { value: "bookmark", icon: "bookmark", accessibilityLabel: "Bookmarks" },
            { value: "lock", icon: "lock", accessibilityLabel: "Lock" },
            { value: "heart", icon: "heart", accessibilityLabel: "Favorite" },
          ]}
        />
        <ToneToggleGroup
          testID="shot-tg-emphasis"
          accessibilityLabel="Emphasis"
          collapsible
          variant="outline"
          defaultValue="bold"
          items={[
            { value: "bold", label: "Bold" },
            { value: "italic", label: "Italic" },
          ]}
        />
        <ToneToggleGroup
          testID="shot-tg-small"
          size="sm"
          defaultValue="day"
          items={[
            { value: "day", label: "Day" },
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ]}
        />
        <ToneToggleGroup
          testID="shot-tg-large"
          size="lg"
          defaultValue="grid"
          items={[
            { value: "grid", label: "Grid" },
            { value: "list", label: "List" },
          ]}
        />
      </View>
    </View>
  );
}

mount(() => <Window id="main"><ToggleGroupShot /></Window>);
