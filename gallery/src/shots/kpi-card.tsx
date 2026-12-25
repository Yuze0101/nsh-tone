import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneKpiCard, toneFontFamily } from "nsh-tone";

function KpiCardShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneKpiCard
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI metric readout · delta tones · sparkline · goal target · hero numerals · subtle · loading
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
        <View style={{ width: 348, gap: 12 }}>
          <ToneKpiCard
            testID="shot-kc-main"
            label="Active Docs"
            value={1482}
            delta="+1.83%"
            deltaTone="success"
            comparison="vs last 30d"
            icon="file-text"
            sparkline={[12, 15, 13, 18, 17, 22, 20, 26]}
            target={{ current: 1482, goal: 2000, label: "Quarterly goal" }}
            secondaryMetric={{ label: "Weekly growth", value: "6.4%" }}
            footer="Updated 2 min ago"
            locale="en"
          />
          <ToneKpiCard
            testID="shot-kc-reached"
            label="Seats"
            value={2400}
            delta="+12%"
            deltaTone="success"
            target={{ current: 2400, goal: 2000 }}
            locale="en"
          />
          <ToneKpiCard
            testID="shot-kc-subtle"
            label="Nested metric"
            value={9}
            variant="subtle"
            sparkline={[1, 3, 2, 4]}
            secondaryMetric={{ label: "Tier", value: "Pro" }}
            locale="en"
          />
        </View>
        <View style={{ width: 348, gap: 12 }}>
          <ToneKpiCard
            testID="shot-kc-hero"
            label="Indoor temperature"
            value={22.5}
            suffix="°"
            appearance="hero"
            delta="+0.5°"
            deltaTone="neutral"
            locale="en"
          />
          <ToneKpiCard
            testID="shot-kc-click"
            label="Open report"
            value={42}
            delta="+2%"
            deltaTone="success"
            onClick={() => {}}
            locale="en"
          />
          <ToneKpiCard
            testID="shot-kc-destr"
            label="Failed syncs"
            value={128}
            delta="+12.4%"
            deltaTone="destructive"
            comparison="vs last week"
            sparkline={[4, 6, 5, 9, 8, 12]}
            locale="en"
          />
          <ToneKpiCard
            testID="shot-kc-loading"
            label="Active Docs"
            value={1482}
            loading
            target={{ current: 1482, goal: 2000 }}
            secondaryMetric={{ label: "Weekly growth", value: "6.4%" }}
            locale="en"
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <KpiCardShot />
  </Window>
));
