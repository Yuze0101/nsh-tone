import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneKpiCard } from "nsh-tone";

function KpiCardNarrowFixture() {
  return (
    <View testID="root" style={{ flex: 1, padding: 16, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="narrow-title">narrow kpi fixture</Text>
      <ToneKpiCard
        testID="k-narrow"
        label="Workspace documents synced today"
        value={1234567}
        delta="+18.5%"
        deltaTone="success"
        comparison="vs previous 30 days"
        sparkline={[10, 14, 12, 18, 16, 22]}
        target={{ current: 1234567, goal: 2000000, label: "Monthly workspace capacity target" }}
        secondaryMetric={{ label: "Peak hourly sync rate", value: "3,240 docs" }}
        footer="Updated 4 minutes ago from edge region cn-east-1"
        locale="en"
      />
      <ToneKpiCard
        testID="k-narrow-hero"
        label="Indoor temperature"
        value={22.5}
        suffix="°"
        appearance="hero"
        delta="+0.5°"
        deltaTone="neutral"
        locale="en"
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <KpiCardNarrowFixture />
  </Window>
));
