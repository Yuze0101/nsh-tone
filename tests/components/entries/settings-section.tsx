import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBadge, ToneButton, ToneSwitch } from "nsh-tone";
import { ToneSettingsSection } from "nsh-tone";

const bg = () => String(token("tone-bg"));
const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));

function SettingsSectionFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const cloud = signal(true);
  const sync = signal(false);
  const presses = signal(0);
  return (
    <View testID="ss-root" style={{ flex: 1, padding: 24, gap: 24, backgroundColor: bg() }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Settings section fixtures</Text>
        <ToneButton testID="ss-scheme" size="sm" variant="ghost" label="Toggle scheme" onPress={scheme} />
      </View>

      <ToneSettingsSection
        testID="ss-main"
        title="Auto-save"
        status={<ToneBadge tone="info" label="Synced" />}
        hint="Changes save automatically after a short pause."
        footer={
          <>
            <Text testID="ss-footer-note" style={{ fontSize: 12, color: muted() }}>Updated just now</Text>
            <ToneButton testID="ss-save" size="sm" label="Save now" onPress={() => presses.update((n) => n + 1)} />
          </>
        }
      >
        <View style={{ gap: 10 }}>
          <ToneSwitch
            testID="ss-cloud"
            label="Enable cloud sync"
            checked={cloud()}
            onChange={(e) => cloud.set(e.checked)}
          />
          <ToneSwitch
            testID="ss-sync"
            label="Sync on Wi-Fi only"
            checked={sync()}
            onChange={(e) => sync.set(e.checked)}
          />
        </View>
      </ToneSettingsSection>

      <ToneSettingsSection
        testID="ss-bare"
        surface={false}
        title="Bare section"
        hint="Rendered without the card surface."
      >
        <Text testID="ss-bare-body" style={{ fontSize: 13, color: ink() }}>Bare body content</Text>
      </ToneSettingsSection>

      <ToneSettingsSection
        testID="ss-bordered"
        bordered
        title="Bordered section"
        hint="Divided from the section above."
      >
        <Text style={{ fontSize: 13, color: ink() }}>Bordered body</Text>
      </ToneSettingsSection>

      <ToneSettingsSection
        testID="ss-narrow"
        viewportWidth={500}
        title="Stacked section"
        hint="Always stacks on a narrow viewport."
      >
        <Text style={{ fontSize: 13, color: ink() }}>Stacked body</Text>
      </ToneSettingsSection>

      <Text testID="ss-log">{`presses:${presses()}`}</Text>
      <Text testID="ss-cloud-state">{`cloud:${cloud()}`}</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <SettingsSectionFixture />
  </Window>
));
