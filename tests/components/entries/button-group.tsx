import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneButtonGroup } from "nsh-tone";

function ButtonGroupFixture() {
  const segment = signal("day");
  const picks = signal(0);
  const groupPresses = signal(0);
  const disabledPresses = signal(0);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const pick = (value: string) => {
    segment.set(value);
    picks.update((n) => n + 1);
  };
  const bg = String(token("tone-bg"));
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: bg }}>
      <Text>ButtonGroup fixtures</Text>
      <ToneButtonGroup testID="bg-seg" accessibilityLabel="View range">
        <ToneButton testID="bg-seg-day" label="Day" variant="ghost" selected={segment() === "day"} onPress={() => pick("day")} />
        <ToneButton testID="bg-seg-week" label="Week" variant="ghost" selected={segment() === "week"} onPress={() => pick("week")} />
        <ToneButton testID="bg-seg-month" label="Month" variant="ghost" selected={segment() === "month"} onPress={() => pick("month")} />
      </ToneButtonGroup>
      <Text testID="bg-picks">{`${segment()} · picks ${picks()}`}</Text>

      <ToneButtonGroup testID="bg-variants">
        <ToneButton testID="bg-primary" label="Save" variant="primary" onPress={() => groupPresses.update((n) => n + 1)} />
        <ToneButton testID="bg-accent" label="Boost" variant="accent" />
        <ToneButton testID="bg-secondary" label="Cancel" variant="secondary" />
        <ToneButton testID="bg-ghost" label="More" variant="ghost" icon="menu" />
        <ToneButton testID="bg-destructive" label="Delete" variant="destructive" />
        <ToneButton testID="bg-link" label="Docs" variant="link" />
      </ToneButtonGroup>
      <Text testID="bg-presses">{`Group presses ${groupPresses()}`}</Text>

      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <ToneButtonGroup testID="bg-default">
          <ToneButton testID="bg-default-a" label="Default A" variant="secondary" />
          <ToneButton testID="bg-default-b" label="Default B" variant="secondary" />
        </ToneButtonGroup>
        <ToneButtonGroup testID="bg-sm" size="sm">
          <ToneButton testID="bg-sm-xs" label="XS" variant="secondary" size="xs" />
          <ToneButton testID="bg-sm-a" label="Small A" variant="secondary" />
          <ToneButton testID="bg-sm-b" label="Small B" variant="secondary" />
        </ToneButtonGroup>
        <ToneButtonGroup testID="bg-lg" size="lg">
          <ToneButton testID="bg-lg-a" label="Large A" variant="secondary" />
          <ToneButton testID="bg-lg-b" label="Large B" variant="secondary" />
        </ToneButtonGroup>
      </View>

      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <ToneButtonGroup testID="bg-icons" size="sm">
          <ToneButton testID="bg-icon-a" variant="ghost" size="icon-sm" icon="bell" accessibilityLabel="Alerts" />
          <ToneButton testID="bg-icon-b" variant="ghost" size="icon-sm" icon="search" accessibilityLabel="Search" />
        </ToneButtonGroup>
        <ToneButtonGroup testID="bg-vert" orientation="vertical">
          <ToneButton testID="bg-vert-a" label="Top" variant="secondary" />
          <ToneButton testID="bg-vert-b" label="Middle" variant="ghost" />
          <ToneButton testID="bg-vert-c" label="Bottom" variant="secondary" />
        </ToneButtonGroup>
        <ToneButtonGroup testID="bg-custom" style={{ padding: 8 }}>
          <ToneButton testID="bg-custom-a" label="Padded" variant="secondary" />
          <ToneButton testID="bg-custom-b" label="Group" variant="secondary" />
        </ToneButtonGroup>
      </View>

      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <ToneButtonGroup testID="bg-free" attached={false} size="sm">
          <ToneButton testID="bg-free-a" label="Cut" variant="secondary" />
          <ToneButton testID="bg-free-b" label="Copy" variant="secondary" />
          <ToneButton testID="bg-free-c" label="Paste" variant="ghost" />
        </ToneButtonGroup>
        <ToneButtonGroup testID="bg-free-vert" attached={false} orientation="vertical" size="sm">
          <ToneButton testID="bg-free-vert-a" label="Up" variant="secondary" />
          <ToneButton testID="bg-free-vert-b" label="Down" variant="secondary" />
        </ToneButtonGroup>
        <ToneButtonGroup testID="bg-disabled" disabled>
          <ToneButton testID="bg-disabled-a" label="Locked A" variant="secondary" onPress={() => disabledPresses.update((n) => n + 10)} />
          <ToneButton testID="bg-disabled-b" label="Locked B" variant="ghost" onPress={() => disabledPresses.update((n) => n + 10)} />
        </ToneButtonGroup>
        <ToneButtonGroup testID="bg-own-disabled">
          <ToneButton testID="bg-own-disabled-a" label="Enabled" variant="secondary" onPress={() => disabledPresses.update((n) => n + 1)} />
          <ToneButton testID="bg-own-disabled-b" label="Muted" variant="secondary" disabled />
        </ToneButtonGroup>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
        <ToneButton testID="bg-scheme" label="Toggle scheme" variant="ghost" size="sm" onPress={scheme} />
        <Text testID="bg-disabled-presses">{`Disabled presses ${disabledPresses()}`}</Text>
        <Text testID="bg-scheme-label">{colorScheme()}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><ButtonGroupFixture /></Window>);
