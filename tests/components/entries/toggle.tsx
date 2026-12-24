import { mount, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneToggle } from "nsh-tone";

function ToggleFixture() {
  const bold = signal(false);
  const events = signal("");
  const log = (entry: string) => events.set(events() ? `${events()}|${entry}` : entry);
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text>Toggle fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <ToneToggle
          testID="toggle-bold"
          label="Bold"
          pressed={() => bold()}
          onChange={(v) => {
            bold.set(v);
            log(`bold:${v}`);
          }}
          onPressedChange={(v) => log(`bold2:${v}`)}
        />
        <ToneToggle testID="toggle-icon-label" label="Italic" icon="check" defaultPressed />
        <ToneToggle testID="toggle-fav" label="Favorite" icon="heart" defaultPressed onChange={(v) => log(`fav:${v}`)} />
        <ToneToggle testID="toggle-outline" label="Outline" variant="outline" />
        <ToneToggle testID="toggle-outline-on" label="Outline on" variant="outline" defaultPressed />
        <ToneToggle testID="toggle-disabled" label="Disabled" disabled onChange={(v) => log(`disabled:${v}`)} />
      </View>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <ToneToggle testID="toggle-sm" label="Small" icon="bell" size="sm" />
        <ToneToggle testID="toggle-md" label="Medium" icon="bell" size="md" />
        <ToneToggle testID="toggle-lg" label="Large" icon="bell" size="lg" />
        <ToneToggle testID="toggle-icon" icon="bookmark" accessibilityLabel="Bookmark" />
        <ToneToggle testID="toggle-icon-sm" icon="lock" size="sm" accessibilityLabel="Lock" />
        <ToneToggle testID="toggle-icon-lg" icon="eye" size="lg" variant="outline" accessibilityLabel="Preview" />
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <Text testID="bold-state">{`${bold()}`}</Text>
        <Text testID="events">{events()}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><ToggleFixture /></Window>);
