import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneFunnelChart, type ToneFunnelStage } from "nsh-tone";

const bg = () => String(token("tone-bg"));
const muted = () => String(token("tone-ink-muted"));

const BASIC: ToneFunnelStage[] = [
  { id: "visit", label: "Visited", value: 1000 },
  { id: "signup", label: "Signed up", value: 620, detail: "step 2" },
  { id: "trial", label: "Started trial", value: 310 },
  { id: "paid", label: "Paid", value: 124 },
];

const COMPARE: ToneFunnelStage[] = [
  {
    id: "a",
    label: "Awareness",
    value: 500,
    compareValue: 400,
    detail: "all users",
    colorVar: "tone-chart-5",
  },
  { id: "b", label: "Intent", value: 220, compareValue: 260 },
  { id: "c", label: "Purchase", value: 60 },
];

const LABELS: ToneFunnelStage[] = [
  { id: "x", label: "X", value: 50, compareValue: 30 },
  { id: "y", label: "Y", value: 20, compareValue: 10 },
];

const FMT: ToneFunnelStage[] = [
  { id: "p", label: "Plan", value: 40 },
  { id: "q", label: "Quote", value: 20 },
];

const ZH: ToneFunnelStage[] = [
  { id: "z1", label: "访问", value: 100, compareValue: 30 },
  { id: "z2", label: "下单", value: 45 },
];

const FLOOR: ToneFunnelStage[] = [
  { id: "f1", label: "Big", value: 1000 },
  { id: "f2", label: "Tiny", value: 10 },
  { id: "f3", label: "Grow", value: 1500 },
];

function FunnelChartFixture() {
  const log = signal<string[]>([]);
  const push = (entry: string) => log.update((list) => [...list.slice(-20), entry]);
  const logStage =
    (prefix: string) => (stage: ToneFunnelStage, idx: number) =>
      push(`${prefix}:${idx}:${stage.id}:${stage.label}:${stage.value}`);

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
      <View style={{ width: 430, gap: 18 }}>
        <Text testID="fn-title" style={{ fontSize: 14, fontWeight: 600 }}>
          Funnel chart
        </Text>
        <Text testID="fn-log" style={{ fontSize: 12, color: muted() }}>
          {log().join(" | ")}
        </Text>

        <View style={{ width: 430 }}>
          <ToneFunnelChart
            testID="fn-basic"
            stages={BASIC}
            locale="en"
            onStageClick={logStage("basic")}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneFunnelChart
            testID="fn-compare"
            stages={COMPARE}
            locale="en"
            onStageClick={logStage("compare")}
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneFunnelChart
            testID="fn-custom-labels"
            stages={LABELS}
            primaryLabel="This week"
            compareLabel="Last week"
            showStepRates={false}
            showOverallRates={false}
            locale="en"
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneFunnelChart
            testID="fn-fmt"
            stages={FMT}
            valueFormatter={(v) => `$${v}k`}
            locale="en"
          />
        </View>

        <View style={{ width: 430 }}>
          <ToneFunnelChart testID="fn-zh" stages={ZH} locale="zh" />
        </View>
      </View>

      <View style={{ width: 430, gap: 18 }}>
        <View style={{ width: 430 }}>
          <ToneFunnelChart
            testID="fn-floor"
            stages={FLOOR}
            locale="en"
            onStageClick={logStage("floor")}
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneFunnelChart testID="fn-empty" stages={[]} locale="en" />
        </View>
        <View style={{ width: 430 }}>
          <ToneFunnelChart testID="fn-empty-zh" stages={[]} locale="zh" />
        </View>
        <View style={{ width: 430 }}>
          <ToneFunnelChart
            testID="fn-empty-custom"
            stages={[]}
            ariaLabel="Custom funnel"
            emptyLabel="Nothing yet"
            locale="en"
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <FunnelChartFixture />
  </Window>
));
