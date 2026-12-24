import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBadge, ToneButton, ToneCard } from "nsh-tone";

function CardFixture() {
  const presses = signal(0);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Card fixtures</Text>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ width: 280 }}>
          <ToneCard
            testID="card-raised"
            title="Design tokens"
            description="362 classified tokens"
            icon="layers"
            actions={<ToneBadge tone="success" label="Live" />}
            footer={<Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Updated today</Text>}
          >
            <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>4 canvases × 6 accents.</Text>
          </ToneCard>
        </View>
        <View style={{ width: 280 }}>
          <ToneCard testID="card-outline" variant="outline" title="Outline card" description="Hairline, no shadow" />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ width: 280 }}>
          <ToneCard testID="card-subtle" variant="subtle" title="Subtle card" description="Recessed paper" />
        </View>
        <View style={{ width: 280 }}>
          <ToneCard testID="card-ghost" variant="ghost" title="Ghost card" description="Transparent surface" />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ width: 280 }}>
          <ToneCard
            testID="card-padding"
            padding={24}
            title="Padded card"
            footer={<Text style={{ fontSize: 12 }}>Footer</Text>}
            footerDivider={false}
          >
            <Text style={{ fontSize: 13 }}>Body</Text>
          </ToneCard>
        </View>
        <View style={{ width: 280 }}>
          <ToneCard
            testID="card-press"
            title="Pressable card"
            description="Press me"
            onPress={() => presses.update((n) => n + 1)}
            footer={<ToneButton size="sm" label="Open" />}
          >
            <Text style={{ fontSize: 13 }}>Whole card is a button</Text>
          </ToneCard>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ width: 280 }}>
          <ToneCard
            testID="card-disabled"
            title="Disabled card"
            onPress={() => presses.update((n) => n + 100)}
            disabled
          />
        </View>
        <View style={{ width: 280 }}>
          <ToneCard testID="card-ghost-press" variant="ghost" title="Ghost press" onPress={() => presses.update((n) => n + 10)} />
        </View>
      </View>
      <Text testID="presses">{`Presses: ${presses()}`}</Text>
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><CardFixture /></Window>);
