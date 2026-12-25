import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBadge, ToneKpiCard } from "nsh-tone";

function KpiCardFixture() {
  const muted = () => String(token("tone-ink-muted"));
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const opens = signal(0);
  const action = signal("none");
  const loadingToggle = signal(false);

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">KPI card fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View
          testID="toggle-scheme"
          role="button"
          focusable
          onPress={scheme}
          style={{ padding: 6, alignSelf: "flex-start" }}
        >
          <Text>toggle scheme</Text>
        </View>
        <View
          testID="toggle-loading"
          role="button"
          focusable
          onPress={() => loadingToggle.set(!loadingToggle())}
          style={{ padding: 6, alignSelf: "flex-start" }}
        >
          <Text>toggle loading</Text>
        </View>
      </View>
      <Text testID="k-log" style={{ fontSize: 12, color: muted() }}>
        {`opens ${opens()} · action ${action()}`}
      </Text>

      <View style={{ width: 420, gap: 12 }}>
        <ToneKpiCard
          testID="k-main"
          label="Active Docs"
          value={1482}
          delta="+1.83%"
          deltaTone="success"
          comparison="vs last 30d"
          icon="file-text"
          status={<ToneBadge testID="k-main-badge" tone="success" label="Live" />}
          sparkline={[12, 15, 13, 18, 17, 22, 20, 26]}
          target={{ current: 1482, goal: 2000 }}
          secondaryMetric={{ label: "Weekly growth", value: "6.4%" }}
          footer="Updated 2 min ago"
          locale="en"
        />
        <ToneKpiCard
          testID="k-min"
          label="Sync P95"
          value={37}
          suffix=" ms"
          delta="-14 ms"
          deltaTone="success"
          comparison="vs last week"
          sparkline={[1]}
          locale="en"
        />
        <ToneKpiCard
          testID="k-destr"
          label="Failed syncs"
          value={128}
          delta="+12.4%"
          deltaTone="destructive"
          comparison="vs last week"
          sparkline={[4, 6, 5, 9, 8, 12]}
          locale="en"
        />
        <ToneKpiCard
          testID="k-danger"
          label="Error rate"
          value={0.42}
          suffix="%"
          decimals={2}
          delta="−3.2%"
          deltaTone="danger"
          locale="en"
        />
        <ToneKpiCard
          testID="k-neutral"
          label="Churn"
          value={2.1}
          suffix="%"
          delta="0.0%"
          deltaTone="neutral"
          sparkline={[5, 5, 5]}
          locale="en"
        />
        <ToneKpiCard
          testID="k-format"
          label="Revenue"
          value={1234.5}
          prefix="$"
          decimals={2}
          suffix=" USD"
          delta="+8%"
          deltaTone="success"
          locale="en"
        />
        <ToneKpiCard testID="k-round" label="Precise" value={1234.5678} locale="en" />
        <ToneKpiCard testID="k-neg" label="Delta" value={-12.3} suffix=" ms" locale="en" />
        <ToneKpiCard testID="k-nan" label="Unavailable" value={Number.NaN} locale="en" />
        <ToneKpiCard testID="k-string" label="Latency" value="12ms" locale="en" />
        <ToneKpiCard testID="k-zero" label="Zero" value={-0.0004} locale="en" />
        <ToneKpiCard
          testID="k-hero"
          label="Indoor temperature"
          value={22.5}
          suffix="°"
          appearance="hero"
          delta="+0.5°"
          deltaTone="neutral"
          locale="en"
        />
        <ToneKpiCard
          testID="k-subtle"
          label="Nested"
          value={9}
          variant="subtle"
          sparkline={[1, 3, 2, 4]}
          locale="en"
        />
        <ToneKpiCard
          testID="k-target-label"
          label="Active Docs"
          value={1482}
          target={{ current: 1482, goal: 2000, label: "Quarterly goal" }}
          locale="en"
        />
        <ToneKpiCard
          testID="k-target-reached"
          label="Seats"
          value={2400}
          target={{ current: 2400, goal: 2000 }}
          locale="en"
        />
        <ToneKpiCard
          testID="k-target-nopercent"
          label="Storage"
          value={40}
          target={{ current: 40, goal: 80, label: "Capacity", showPercent: false }}
          locale="en"
        />
        <ToneKpiCard
          testID="k-target-zero"
          label="Broken"
          value={5}
          target={{ current: 5, goal: 0 }}
          locale="en"
        />
        <ToneKpiCard
          testID="k-click"
          label="Open report"
          value={42}
          delta="+2%"
          deltaTone="success"
          onClick={() => {
            opens.set(opens() + 1);
            action.set("click");
          }}
          locale="en"
        />
        <ToneKpiCard
          testID="k-link"
          label="Open dashboard"
          value="v3.4.2"
          href="https://example.com/reports"
          onClick={() => action.set("link-click")}
          locale="en"
        />
        <ToneKpiCard testID="k-unsafe" label="Unsafe" value={1} href="javascript:alert(1)" locale="en" />
        <ToneKpiCard
          testID="k-unsafe-click"
          label="Unsafe click"
          value={2}
          href="//evil.example/x"
          onClick={() => action.set("unsafe-click")}
          locale="en"
        />
        <ToneKpiCard
          testID="k-jsx-icon"
          label="Custom icon"
          value={7}
          icon={<Text testID="k-jsx-icon-glyph">i</Text>}
          locale="en"
        />
        <ToneKpiCard
          testID="k-jsx-slots"
          label="Deploy"
          value="v3.4.2"
          secondaryMetric={{
            label: "Channel",
            value: <ToneBadge testID="k-jsx-secondary-badge" tone="info" label="stable" />,
          }}
          footer={<Text testID="k-jsx-footer-text">Last deploy · 4 min ago</Text>}
          locale="en"
        />
        <ToneKpiCard
          testID="k-loading"
          label="Active Docs"
          value={1482}
          loading
          target={{ current: 1, goal: 2 }}
          secondaryMetric={{ label: "x", value: "y" }}
          locale="en"
        />
        <ToneKpiCard testID="k-loading-zh" label="活跃文档" value={10} loading locale="zh" />
        <ToneKpiCard
          testID="k-toggle"
          label="Toggle metric"
          value={11}
          loading={loadingToggle()}
          target={{ current: 1, goal: 4 }}
          locale="en"
        />
        <ToneKpiCard
          testID="k-zh"
          label="活跃文档"
          value={1280}
          delta="+12.4%"
          deltaTone="success"
          target={{ current: 1280, goal: 2000 }}
          locale="zh"
        />
        <ToneKpiCard testID="k-minimal" label="Uptime" value={99.9} suffix="%" locale="en" />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <KpiCardFixture />
  </Window>
));
