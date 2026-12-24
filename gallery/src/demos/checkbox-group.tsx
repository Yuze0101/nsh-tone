import { signal, Text, token, View } from "nsh";
import { ToneCheckboxGroup, type ToneCheckboxGroupOption } from "nsh-tone";

const inkMuted = () => String(token("tone-ink-muted"));

const CHANNELS: ToneCheckboxGroupOption[] = [
  { value: "sync", label: "Doc sync", description: "Changes to shared docs", icon: "file-text", testID: "demo-cg-sync" },
  { value: "mentions", label: "Mentions", description: "When someone mentions you", icon: "bell", testID: "demo-cg-mentions" },
  { value: "digest", label: "Release digest", icon: "send", testID: "demo-cg-digest" },
];

const SCOPES: ToneCheckboxGroupOption[] = [
  { value: "offline", label: "Offline cache", description: "Keep recent notes on device", icon: "download", meta: "128 MB", testID: "demo-cg-offline" },
  { value: "realtime", label: "Realtime", description: "Sync every keystroke", icon: "zap", meta: "Live", testID: "demo-cg-realtime" },
  { value: "backup", label: "Backup", meta: "Daily", disabled: true, testID: "demo-cg-backup" },
];

const INLINE: ToneCheckboxGroupOption[] = [
  { value: "email", label: "Email", testID: "demo-cg-email" },
  { value: "push", label: "Push", testID: "demo-cg-push" },
  { value: "sms", label: "SMS", testID: "demo-cg-sms" },
];

/**
 * Gallery demo for `checkbox-group` (ToneCheckboxGroup): a controlled list
 * group with icons and descriptions, card tiles with meta and a disabled
 * option, a horizontal inline row and a live status line.
 */
export function CheckboxGroupDemo() {
  const channels = signal<string[]>(["sync", "mentions"]);
  const scopes = signal<string[]>(["offline"]);
  const inline = signal<string[]>(["email"]);
  const updates = signal(0);
  const bump = () => updates.update((n) => n + 1);
  return (
    <View testID="demo-cg" style={{ gap: 12 }}>
      <ToneCheckboxGroup
        testID="demo-cg-channels"
        label="Notification channels"
        options={CHANNELS}
        value={channels()}
        onValueChange={(next) => {
          channels.set(next);
          bump();
        }}
      />
      <ToneCheckboxGroup
        testID="demo-cg-scopes"
        label="Sync scope"
        variant="cards"
        options={SCOPES}
        value={scopes()}
        onValueChange={(next) => {
          scopes.set(next);
          bump();
        }}
      />
      <ToneCheckboxGroup
        testID="demo-cg-inline"
        label="Inline delivery"
        orientation="horizontal"
        options={INLINE}
        value={inline()}
        onValueChange={(next) => {
          inline.set(next);
          bump();
        }}
      />
      <Text testID="demo-cg-status" style={{ fontSize: 12, color: inkMuted() }}>
        {`channels ${channels().join(",") || "none"} · scopes ${scopes().join(",") || "none"} · ${updates()} updates`}
      </Text>
    </View>
  );
}
