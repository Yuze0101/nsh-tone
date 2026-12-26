import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneChartCard, type ToneChartCardTableData } from "nsh-tone";

const bg = () => String(token("tone-bg"));
const muted = () => String(token("tone-ink-muted"));

const TABLE: ToneChartCardTableData = {
  headers: ["Bucket", "Views", "Cache hits", "Hit rate"],
  rows: [
    ["Mon", 48, 38, "79%"],
    ["Tue", 62, 51, "82%"],
    ["Wed", 59, 49, "83%"],
  ],
};

function ChartCardFixture() {
  const log = signal<string[]>([]);
  const push = (entry: string) => log.update((list) => [...list.slice(-10), entry]);

  return (
    <View
      testID="root"
      style={{
        flex: 1,
        padding: 20,
        gap: 24,
        flexDirection: "row",
        alignItems: "flex-start",
        backgroundColor: bg(),
      }}
    >
      <View style={{ width: 500, gap: 20 }}>
        <ToneChartCard
          testID="cc-main"
          title="Docs Views & Cache Hits"
          subtitle="Last 7 days"
          metric="14,820"
          delta="+6.42%"
          deltaTone="success"
          tableData={TABLE}
          onExportCsv={() => push("export")}
          footer={<Text testID="cc-footer-note" style={{ fontSize: 13, color: muted() }}>Updated just now</Text>}
          locale="en"
        >
          <View testID="cc-chart-body">
            <Text testID="cc-chart-text" style={{ fontSize: 13 }}>
              chart-body
            </Text>
          </View>
        </ToneChartCard>

        <ToneChartCard
          testID="cc-danger"
          title="Error rate"
          metric="3.2%"
          delta="-2.1%"
          deltaTone="danger"
          locale="en"
        >
          <Text testID="cc-danger-text" style={{ fontSize: 13 }}>
            danger-body
          </Text>
        </ToneChartCard>

        <ToneChartCard
          testID="cc-default-table"
          title="Default table"
          tableData={TABLE}
          defaultView="table"
          locale="en"
        >
          <Text testID="cc-default-chart" style={{ fontSize: 13 }}>
            default-chart-body
          </Text>
        </ToneChartCard>

        <ToneChartCard
          testID="cc-empty"
          title="Empty card"
          empty
          emptyTitle="Nothing yet"
          emptyDescription="Try another range"
          locale="en"
        >
          <Text testID="cc-empty-chart" style={{ fontSize: 13 }}>
            hidden-chart
          </Text>
        </ToneChartCard>

        <ToneChartCard testID="cc-empty-default" title="Empty default" empty locale="en">
          <Text testID="cc-empty-default-chart" style={{ fontSize: 13 }}>
            hidden-chart
          </Text>
        </ToneChartCard>

        <ToneChartCard testID="cc-footer-string" title="String footer" footer="Source: analytics" locale="en">
          <Text style={{ fontSize: 13 }}>footer-body</Text>
        </ToneChartCard>
      </View>

      <View style={{ width: 500, gap: 20 }}>
        <Text testID="cc-log" style={{ fontSize: 12, color: muted() }}>
          {log().join(" | ")}
        </Text>

        <ToneChartCard
          testID="cc-loading"
          title="Loading card"
          metric="9,999"
          delta="+1%"
          loading
          tableData={TABLE}
          locale="en"
        >
          <Text testID="cc-loading-chart" style={{ fontSize: 13 }}>
            loading-hidden
          </Text>
        </ToneChartCard>

        <ToneChartCard
          testID="cc-zh"
          title="文档访问"
          subtitle="最近 7 天"
          metric="14,820"
          delta="+6.42%"
          deltaTone="destructive"
          tableData={TABLE}
          onExportCsv={() => push("zh-export")}
          locale="zh"
        >
          <Text testID="cc-zh-chart" style={{ fontSize: 13 }}>
            zh-chart
          </Text>
        </ToneChartCard>

        <ToneChartCard
          testID="cc-zh-empty"
          title="空状态"
          empty
          emptyDescription="换个时间范围试试"
          locale="zh"
        />

        <ToneChartCard
          testID="cc-neutral"
          title="Neutral"
          metric={42}
          delta="flat"
          deltaTone="neutral"
          locale="en"
        >
          <Text style={{ fontSize: 13 }}>neutral-body</Text>
        </ToneChartCard>

        <ToneChartCard
          testID="cc-controls"
          title="With controls"
          controls={
            <ToneButton
              testID="cc-action"
              size="xs"
              variant="secondary"
              label="Action"
              onPress={() => push("action")}
            />
          }
          onExportCsv={() => push("export")}
          locale="en"
        >
          <Text style={{ fontSize: 13 }}>controls-body</Text>
        </ToneChartCard>

        <ToneChartCard testID="cc-falsy-footer" title="No footer" footer="" locale="en">
          <Text style={{ fontSize: 13 }}>no-footer-body</Text>
        </ToneChartCard>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ChartCardFixture />
  </Window>
));
