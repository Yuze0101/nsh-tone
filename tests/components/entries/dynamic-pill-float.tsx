import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneDynamicPill } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const bg = () => String(token("tone-bg"));

export function DynamicPillFloatFixture() {
  const showBottom = signal(true);
  return (
    <View testID="dpf-root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: bg(), alignItems: "center", justifyContent: "center" }}>
      <Text testID="dpf-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Dynamic pill float fixtures</Text>
      <ToneButton testID="dpf-toggle-bottom" size="xs" variant="secondary" label="Toggle bottom" onPress={() => showBottom.set(!showBottom())} />
      <ToneDynamicPill
        testID="dpf-top"
        status="success"
        label="Workspaces synced"
        detail="37 ms"
        defaultExpanded
        expandedContent="46 / 46 workspaces synced"
        position="top"
        locale="en"
      />
      {showBottom() ? (
        <ToneDynamicPill
          testID="dpf-bottom"
          status="error"
          label="Index check failed"
          detail="1 fault"
          progress={30}
          position="bottom"
          locale="en"
        />
      ) : null}
    </View>
  );
}

mount(() => (
  <Window id="main">
    <DynamicPillFloatFixture />
  </Window>
));
