import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneProgress } from "nsh-tone";

function ProgressFixture() {
  const amount = signal(68);
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  return (
    <View testID="root" style={{ flex: 1, padding: 24, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Progress fixtures</Text>
      <ToneProgress testID="prog-default" value={amount()} label="Import budget 导入预算" accessibilityLabel="Import budget" />
      <ToneProgress testID="prog-sm" value={40} size="sm" tone="success" accessibilityLabel="Small bar" />
      <ToneProgress testID="prog-md" value={40} tone="accent" accessibilityLabel="Medium bar" />
      <ToneProgress testID="prog-lg" value={40} size="lg" tone="danger" accessibilityLabel="Large bar" />
      <ToneProgress testID="prog-height" value={40} height={14} tone="info" accessibilityLabel="Explicit height" />
      <ToneProgress testID="prog-max" value={3} max={10} label="Steps" accessibilityLabel="Steps" />
      <ToneProgress testID="prog-clamped" value={150} label="Over" accessibilityLabel="Over" />
      <ToneProgress testID="prog-custom" value={12} max={16} label="Uploaded" valueLabel="12 of 16 MB" accessibilityLabel="Uploaded" />
      <ToneProgress testID="prog-no-value" value={30} label="Quiet" showValue={false} accessibilityLabel="Quiet" />
      <ToneProgress testID="prog-indeterminate" indeterminate label="Connecting" accessibilityLabel="Connecting" />
      <ToneProgress testID="prog-indeterminate-custom" indeterminate label="Syncing" valueLabel="…" accessibilityLabel="Syncing" />
      <ToneProgress testID="prog-warning" value={50} tone="warning" accessibilityLabel="Warning" />
      <ToneProgress testID="prog-ai" value={50} tone="ai" accessibilityLabel="AI" />
      <ToneProgress testID="prog-primary" value={50} tone="primary" accessibilityLabel="Primary" />
      <View testID="add" onPress={() => amount.update((n) => (n + 10 > 100 ? 20 : n + 10))}><Text>add 10</Text></View>
      <Text testID="amount-label">{`Amount: ${amount()}`}</Text>
      <View testID="toggle-scheme" onPress={scheme}><Text>toggle scheme</Text></View>
    </View>
  );
}

mount(() => <Window id="main"><ProgressFixture /></Window>);
