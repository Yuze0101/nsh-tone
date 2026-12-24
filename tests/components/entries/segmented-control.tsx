import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSegmentedControl, type ToneSegmentedOption } from "nsh-tone";

const PLAN: ReadonlyArray<ToneSegmentedOption> = [
  { value: "day", label: "Day", icon: "sun-moon" },
  { value: "week", label: "Week", icon: "calendar" },
  { value: "month", label: "Month", icon: "clock" },
];

const CONTROLLED: ReadonlyArray<ToneSegmentedOption> = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team" },
  { value: "scale", label: "Scale", disabled: true },
];

const KEYS: ReadonlyArray<ToneSegmentedOption> = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma", disabled: true },
  { value: "d", label: "Delta" },
];

const TRACK: ReadonlyArray<ToneSegmentedOption> = [
  { value: "list", label: "List" },
  { value: "board", label: "Board" },
  { value: "timeline", label: "Timeline" },
];

const LONG: ReadonlyArray<ToneSegmentedOption> = [
  { value: "overview", label: "Overview" },
  { value: "analytics", label: "Analytics" },
  { value: "automation", label: "Automation" },
  { value: "integrations", label: "Integrations" },
  { value: "billing", label: "Billing" },
];

const ALL_DISABLED: ReadonlyArray<ToneSegmentedOption> = [
  { value: "a", label: "Alpha", disabled: true },
  { value: "b", label: "Beta", disabled: true },
];

const ZH: ReadonlyArray<ToneSegmentedOption> = [
  { value: "day", label: "日" },
  { value: "week", label: "周" },
  { value: "month", label: "月" },
];

const muted = () => String(token("tone-ink-muted"));

function SegmentedFixture() {
  const plan = signal("pro");
  const planLog = signal("none");
  const aliasLog = signal("none");
  const keysLog = signal("none");
  const trackLog = signal("none");
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View
      testID="root"
      style={{
        flex: 1,
        padding: 20,
        gap: 10,
        backgroundColor: String(token("tone-bg")),
        alignItems: "flex-start",
      }}
    >
      <View testID="toggle-scheme" role="button" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>

      <ToneSegmentedControl
        testID="sg-default"
        options={PLAN}
        onChange={(next) => planLog.set(`${planLog()} > ${next}`)}
      />
      <Text testID="default-mirror">{`Default ${planLog()}`}</Text>

      <ToneSegmentedControl
        testID="sg-controlled"
        options={CONTROLLED}
        value={plan()}
        onValueChange={(next) => {
          plan.set(next);
          aliasLog.set(`${aliasLog()} > ${next}`);
        }}
      />
      <Text testID="controlled-mirror">{`Controlled ${plan()} log ${aliasLog()}`}</Text>

      <ToneSegmentedControl
        testID="sg-keys"
        options={KEYS}
        defaultValue="b"
        onChange={(next) => keysLog.set(`${keysLog()} > ${next}`)}
      />
      <Text testID="keys-mirror">{`Keys ${keysLog()}`}</Text>

      <ToneSegmentedControl testID="sg-sm" options={PLAN} defaultValue="day" />
      <ToneSegmentedControl testID="sg-md" size="md" options={PLAN} defaultValue="week" />
      <ToneSegmentedControl testID="sg-lg" size="lg" options={PLAN} defaultValue="month" />

      <ToneSegmentedControl
        testID="sg-track"
        variant="track"
        size="md"
        options={TRACK}
        defaultValue="board"
        onChange={(next) => trackLog.set(`${trackLog()} > ${next}`)}
      />
      <Text testID="track-mirror">{`Track ${trackLog()}`}</Text>

      <ToneSegmentedControl testID="sg-full" options={TRACK} defaultValue="list" fullWidth style={{ width: 300 }} />

      <ToneSegmentedControl testID="sg-disabled" options={PLAN} defaultValue="week" disabled />

      <ToneSegmentedControl testID="sg-all-disabled" options={ALL_DISABLED} defaultValue="a" />

      <ToneSegmentedControl testID="sg-zh" locale="zh-CN" options={ZH} defaultValue="week" />

      <ToneSegmentedControl
        testID="sg-custom-icon"
        options={[
          {
            value: "dot",
            label: "Dot",
            icon: (
              <View
                style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: String(token("tone-ink")) }}
              />
            ),
          },
          { value: "plain", label: "Plain" },
        ]}
        defaultValue="dot"
      />

      <View style={{ width: 180 }}>
        <ToneSegmentedControl testID="sg-overflow" options={LONG} />
      </View>

      <Text testID="fixture-muted" style={{ fontSize: 12, color: muted() }}>
        segmented fixture ready
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <SegmentedFixture />
  </Window>
));
