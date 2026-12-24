import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneCheckboxGroup, type ToneCheckboxGroupOption } from "nsh-tone";

const CHANNELS: ToneCheckboxGroupOption[] = [
  { value: "sync", label: "Doc sync", description: "Changes to shared docs", icon: "file-text", testID: "cg-sync" },
  { value: "mentions", label: "Mentions", description: "When someone mentions you", icon: "bell", testID: "cg-mentions" },
  { value: "digest", label: "Release digest", testID: "cg-digest" },
  { value: "locked", label: "Locked", description: "Disabled option", disabled: true, testID: "cg-locked" },
];

const SCOPES: ToneCheckboxGroupOption[] = [
  { value: "offline", label: "Offline cache", description: "Keep recent notes on device", icon: "download", meta: "128 MB", testID: "cg-c-offline" },
  { value: "realtime", label: "Realtime", description: "Sync every keystroke", icon: "zap", meta: "Live", testID: "cg-c-realtime" },
  { value: "backup", label: "Backup", meta: "Daily", disabled: true, testID: "cg-c-backup" },
];

const ROW_OPTIONS: ToneCheckboxGroupOption[] = [
  { value: "x", label: "Email", testID: "cg-h-x" },
  { value: "y", label: "Push", testID: "cg-h-y" },
  { value: "z", label: "SMS", testID: "cg-h-z" },
];

const PLAN_CARDS: ToneCheckboxGroupOption[] = [
  { value: "p1", label: "Starter", description: "3 projects", meta: "$0", testID: "cg-pc-1" },
  { value: "p2", label: "Pro", description: "Unlimited projects", meta: "$12", testID: "cg-pc-2" },
  { value: "p3", label: "Team", description: "SSO and audit", meta: "$49", testID: "cg-pc-3" },
];

function CheckboxGroupFixture() {
  const channels = signal<string[]>(["sync", "mentions"]);
  const channelLog = signal<string[]>(["start"]);
  const scope = signal<string[]>(["offline"]);
  const scopeLog = signal<string[]>(["start"]);
  const free = signal<string[]>(["b"]);
  const freeLog = signal<string[]>(["b"]);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <ToneCheckboxGroup
        testID="cg-channels"
        label="Notification channels"
        options={CHANNELS}
        value={channels()}
        onValueChange={(next) => {
          channels.set(next);
          channelLog.update((l) => [...l, next.join("+") || "none"]);
        }}
      />
      <Text testID="cg-channels-mirror" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Channels ${channels().join(",") || "none"} · log ${channelLog().join(" | ")}`}
      </Text>

      <ToneCheckboxGroup
        testID="cg-cards"
        label="Sync scope"
        variant="cards"
        options={SCOPES}
        value={scope()}
        onValueChange={(next) => {
          scope.set(next);
          scopeLog.update((l) => [...l, next.join("+") || "none"]);
        }}
      />
      <Text testID="cg-cards-mirror" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Scope ${scope().join(",") || "none"} · log ${scopeLog().join(" | ")}`}
      </Text>

      <ToneCheckboxGroup
        testID="cg-cards-error"
        label="Destinations"
        variant="cards"
        error="Pick at least one destination"
        options={[
          { value: "a", label: "Archive", meta: "30 d", testID: "cg-ce-a" },
          { value: "b", label: "Mirror", meta: "Offsite", testID: "cg-ce-b" },
        ]}
        defaultValue={["a"]}
      />

      <ToneCheckboxGroup
        testID="cg-bool-error"
        label="Required channels"
        error={true}
        options={[{ value: "one", label: "One", testID: "cg-bool-one" }]}
      />

      <ToneCheckboxGroup
        testID="cg-horizontal"
        label="Channels row"
        orientation="horizontal"
        options={ROW_OPTIONS}
        defaultValue={["x"]}
      />

      <ToneCheckboxGroup
        testID="cg-h-cards"
        label="Plan cards"
        variant="cards"
        orientation="horizontal"
        options={PLAN_CARDS}
        defaultValue={["p1"]}
      />

      <ToneCheckboxGroup
        testID="cg-uncontrolled"
        label="Uncontrolled"
        options={[
          { value: "a", label: "Alpha", testID: "cg-u-a" },
          { value: "b", label: "Beta", testID: "cg-u-b" },
          { value: "c", label: "Gamma", testID: "cg-u-c" },
        ]}
        defaultValue={free()}
        onValueChange={(next) => {
          free.set(next);
          freeLog.update((l) => [...l, next.join("+") || "none"]);
        }}
      />
      <Text testID="cg-uncontrolled-mirror" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Uncontrolled ${free().join(",")} · log ${freeLog().join(" | ")}`}
      </Text>

      <ToneCheckboxGroup
        testID="cg-disabled"
        label="Disabled group"
        disabled
        options={[
          { value: "d1", label: "D1", testID: "cg-d1" },
          { value: "d2", label: "D2", testID: "cg-d2" },
        ]}
        defaultValue={["d1"]}
      />

      <ToneCheckboxGroup
        testID="cg-required"
        label="Required picks"
        required
        options={[{ value: "r", label: "Ready", testID: "cg-r" }]}
      />

      <ToneCheckboxGroup
        testID="cg-aria"
        label="Visible label"
        ariaLabel="Custom choices"
        options={[{ value: "c", label: "Choice", testID: "cg-c" }]}
      />

      <ToneCheckboxGroup
        testID="cg-aria-invalid"
        aria-label="Kebab choices"
        aria-invalid="true"
        options={[{ value: "k", label: "Kebab", testID: "cg-k" }]}
      />

      <ToneCheckboxGroup
        testID="cg-zh"
        locale="zh-CN"
        options={[{ value: "z", label: "同步", testID: "cg-z" }]}
      />

      <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
        <ToneCheckboxGroup
          testID="cg-zh-tw"
          label="渠道"
          locale="zh-TW"
          orientation="horizontal"
          options={[
            { value: "t1", label: "邮件", testID: "cg-tw-1" },
            { value: "t2", label: "短信", testID: "cg-tw-2" },
          ]}
          defaultValue={["t1"]}
        />
        <View testID="toggle-scheme" onPress={scheme}>
          <Text>toggle scheme</Text>
        </View>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><CheckboxGroupFixture /></Window>);
