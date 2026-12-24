import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneMeter } from "nsh-tone";

function MeterFixture() {
  const usage = signal(68);
  const note = signal("none");
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 14, width: 520, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Meter fixtures</Text>
      <ToneMeter
        testID="m-usage"
        value={usage()}
        max={100}
        tone="usage"
        label="Persistent volume"
        showValue
      />
      <ToneMeter
        testID="m-completion"
        value={72}
        tone="completion"
        size="sm"
        label="Rollout"
        thresholds={[
          { value: 40, tone: "warning", label: "40%" },
          { value: 75, tone: "success", label: "75%" },
        ]}
      />
      <ToneMeter
        testID="m-segments"
        value={50}
        min={0}
        max={200}
        size="lg"
        segments={5}
        tone="accent"
        label="Segmented"
        formatValue={(v, p) => `${v} of 200 · ${p}%`}
      />
      <ToneMeter
        testID="m-format"
        value={1234.5}
        min={0}
        max={2000}
        tone="info"
        label="Quota"
        format={{ maximumFractionDigits: 1 }}
      />
      <ToneMeter
        testID="m-minmax"
        value={-5}
        min={10}
        max={30}
        tone="warning"
        showValue={false}
        label="Clamped"
        ariaLabel="Warning gauge"
      />
      <ToneMeter
        testID="m-bare"
        value={42}
        showValue={false}
        ariaLabel="Bare gauge"
        thresholds={[
          { value: 0, tone: "success" },
          { value: 100, tone: "destructive" },
          { value: 50, tone: "warning" },
        ]}
      />
      <ToneMeter
        testID="m-zh"
        value={42}
        locale="zh"
        ariaLabel={undefined}
        label={undefined}
        showValue
      />
      <ToneMeter
        testID="m-plain"
        value={999}
        min={0}
        max={50}
        tone="destructive"
        label="Plain"
      />
      <View testID="m-bump" onPress={() => usage.set(usage() + 25)}>
        <Text>Bump usage</Text>
      </View>
      <Text testID="m-log">{`Usage: ${usage()} · Log: ${note()}`}</Text>
      <View testID="toggle-scheme" onPress={scheme}>
        <Text>toggle scheme</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><MeterFixture /></Window>);
