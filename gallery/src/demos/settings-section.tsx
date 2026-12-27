import { signal, Text, token, View } from "nsh";
import { ToneBadge, ToneButton, ToneSettingsSection, ToneSwitch } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `settings-section` (ToneSettingsSection): a titled card with
 * hint, status badge, switches and a footer save action (saved count) plus a
 * bare section; prefix `demo-set-`.
 */
export function SettingsSectionDemo() {
  const cloud = signal(true);
  const wifi = signal(false);
  const saves = signal(0);
  return (
    <View testID="demo-sset" style={{ gap: 16, width: "100%" }}>
      <ToneSettingsSection
        testID="demo-set-main"
        title="Auto-save"
        status={<ToneBadge tone="info" label="Synced" />}
        hint="Changes save automatically after a short pause."
        footer={
          <>
            <Text testID="demo-set-footer-note" style={{ fontSize: 12, color: muted() }}>
              {`Saved ${saves()} time(s)`}
            </Text>
            <ToneButton testID="demo-set-save" size="sm" label="Save now" onPress={() => saves.update((n) => n + 1)} />
          </>
        }
      >
        <View style={{ gap: 10 }}>
          <ToneSwitch testID="demo-set-cloud" label="Enable cloud sync" checked={cloud()} onChange={(e) => cloud.set(e.checked)} />
          <ToneSwitch testID="demo-set-wifi" label="Sync on Wi-Fi only" checked={wifi()} onChange={(e) => wifi.set(e.checked)} />
        </View>
      </ToneSettingsSection>
      <ToneSettingsSection testID="demo-set-bare" surface={false} title="Appearance" hint="Theme follows the system by default.">
        <Text testID="demo-set-bare-body" style={{ fontSize: 13, color: muted() }}>
          Bare section without the card surface.
        </Text>
      </ToneSettingsSection>
      <Text testID="demo-set-status" style={{ fontSize: 12, color: muted() }}>
        {`cloud ${cloud() ? "on" : "off"} · wifi ${wifi() ? "on" : "off"}`}
      </Text>
    </View>
  );
}
