import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneProgressRing, ToneThemeScope } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const bg = () => String(token("tone-bg"));

function ProgressRingFixture() {
  const main = signal(65);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View
      testID="root"
      style={{ flex: 1, padding: 20, gap: 14, width: 600, backgroundColor: bg() }}
    >
      <Text testID="root-title">Progress ring fixtures</Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <ToneProgressRing testID="pr-xs" size="xs" value={40} showValue label="Extra small" />
        <ToneProgressRing testID="pr-sm" size="sm" value={100} showValue label="Small full" />
        <ToneProgressRing
          testID="pr-main"
          size="md"
          value={main()}
          showValue
          label="Upload progress"
        />
        <ToneProgressRing testID="pr-lg" size="lg" value={65} showValue label="Large" />
        <ToneProgressRing testID="pr-quiet" size="md" value={60} label="Quiet" />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <ToneProgressRing testID="pr-completion-hi" size="sm" value={80} tone="completion" showValue label="Completion 80" />
        <ToneProgressRing testID="pr-completion-mid" size="sm" value={50} tone="completion" showValue label="Completion 50" />
        <ToneProgressRing testID="pr-completion-low" size="sm" value={20} tone="completion" showValue label="Completion 20" />
        <ToneProgressRing testID="pr-usage-hi" size="sm" value={95} tone="usage" showValue label="Usage 95" />
        <ToneProgressRing testID="pr-usage-mid" size="sm" value={75} tone="usage" showValue label="Usage 75" />
        <ToneProgressRing testID="pr-usage-low" size="sm" value={65} tone="usage" showValue label="Usage 65" />
        <ToneProgressRing testID="pr-ai" size="sm" value={40} tone="ai" showValue label="AI" />
        <ToneProgressRing testID="pr-accent" size="sm" value={40} tone="accent" showValue label="Accent" />
        <ToneProgressRing testID="pr-info" size="sm" value={40} tone="info" showValue label="Info" />
        <ToneProgressRing testID="pr-warning" size="sm" value={40} tone="warning" showValue label="Warning" />
        <ToneProgressRing testID="pr-success" size="sm" value={40} tone="success" showValue label="Success" />
        <ToneProgressRing testID="pr-destructive" size="sm" value={40} tone="destructive" showValue label="Destructive" />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <ToneProgressRing
          testID="pr-format"
          size="md"
          value={1234.5}
          max={2000}
          showValue
          label="Formatted"
          formatValue={(pct, value, max) => `${value} / ${max} · ${Math.round(pct)}%`}
        />
        <ToneProgressRing testID="pr-child-text" size="md" value={50} showValue label="Child text">
          8/10
        </ToneProgressRing>
        <ToneProgressRing testID="pr-child-node" size="md" value={50} showValue label="Child node">
          <Text testID="pr-child-node-text">CUSTOM</Text>
        </ToneProgressRing>
        <ToneProgressRing
          testID="pr-format-null"
          size="sm"
          value={33}
          showValue
          label="Null format"
          formatValue={() => null}
        />
        <ToneProgressRing testID="pr-custom-max" size="lg" value={30} max={60} showValue label="Custom max" />
        <ToneProgressRing testID="pr-clamp-high" size="sm" value={150} max={100} showValue label="Clamp high" />
        <ToneProgressRing testID="pr-clamp-low" size="sm" value={-5} showValue label="Clamp low" />
        <ToneProgressRing testID="pr-badmax" size="sm" value={30} max={0} showValue label="Bad max" />
        <ToneProgressRing testID="pr-nan" size="sm" value={Number.NaN} showValue label="NaN" />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <ToneProgressRing testID="pr-indet" size="md" indeterminate showValue label="Syncing" />
        <ToneProgressRing testID="pr-indet-zh" size="sm" indeterminate locale="zh" />
        <ToneThemeScope motion="reduced">
          <ToneProgressRing testID="pr-reduced" size="md" value={50} showValue label="Reduced" />
          <ToneProgressRing testID="pr-reduced-indet" size="sm" indeterminate label="Reduced orbit" />
        </ToneThemeScope>
        <ToneThemeScope motion="instant">
          <ToneProgressRing testID="pr-instant" size="md" value={75} showValue label="Instant" />
        </ToneThemeScope>
        <ToneProgressRing testID="pr-default" size="md" value={70} showValue />
        <ToneProgressRing testID="pr-zh" size="md" value={42} showValue locale="zh" />
        <ToneProgressRing
          testID="pr-override"
          size="sm"
          value={10}
          label="Visible label"
          ariaLabel="Overridden name"
          showValue
        />
      </View>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View testID="pr-bump" onPress={() => main.set(main() + 25)}>
          <Text>Bump</Text>
        </View>
        <View testID="pr-reset" onPress={() => main.set(0)}>
          <Text>Reset</Text>
        </View>
        <View testID="pr-toggle-scheme" onPress={scheme}>
          <Text>toggle scheme</Text>
        </View>
      </View>
      <Text testID="pr-log" style={{ fontSize: 12, color: muted() }}>{`main:${main()}`}</Text>
      <Text testID="pr-tail" style={{ fontSize: 12, color: muted() }}>End of progress ring fixtures</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ProgressRingFixture />
  </Window>
));
