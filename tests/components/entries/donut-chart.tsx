import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneDonutChart, type ToneDonutSegment } from "nsh-tone";

const bg = () => String(token("tone-bg"));
const muted = () => String(token("tone-ink-muted"));

const BASIC_SEGMENTS: ToneDonutSegment[] = [
  { id: "ui", label: "UI", value: 66 },
  { id: "ext", label: "Extensions", value: 15 },
  { id: "blocks", label: "Blocks", value: 5 },
];

const ZH_SEGMENTS: ToneDonutSegment[] = [
  { id: "core", label: "核心", value: 30 },
  { id: "edge", label: "边缘", value: 20 },
];

const CUSTOM_SEGMENTS: ToneDonutSegment[] = [
  { id: "done", label: "Done", value: 75 },
  { id: "todo", label: "Todo", value: 25, colorVar: "tone-danger" },
];

const SINGLE_SEGMENTS: ToneDonutSegment[] = [
  { id: "only", label: "Only", value: 40, colorVar: "#3366ff" },
];

const NEG_SEGMENTS: ToneDonutSegment[] = [
  { id: "a", label: "Alpha", value: 10 },
  { id: "b", label: "Beta", value: -5 },
  { id: "c", label: "Gamma", value: 10 },
];

const THIRD_SEGMENTS: ToneDonutSegment[] = [
  { id: "a", label: "A", value: 1 },
  { id: "b", label: "B", value: 1 },
  { id: "c", label: "C", value: 1 },
];

function DonutChartFixture() {
  const log = signal<string[]>([]);
  return (
    <View
      testID="root"
      style={{
        flex: 1,
        padding: 20,
        gap: 24,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "flex-start",
        backgroundColor: bg(),
      }}
    >
      <View style={{ width: 430, gap: 18 }}>
        <Text testID="dc-title" style={{ fontSize: 12, color: muted() }}>
          Donut charts
        </Text>
        <View style={{ width: 430 }}>
          <ToneDonutChart
            testID="dc-basic"
            segments={BASIC_SEGMENTS}
            centerLabel="Total"
            centerValue="86"
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneDonutChart
            testID="dc-zh"
            segments={ZH_SEGMENTS}
            centerLabel="合计"
            locale="zh"
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneDonutChart
            testID="dc-custom"
            segments={CUSTOM_SEGMENTS}
            size={120}
            thickness={12}
            showLegend={false}
            centerLabel="完成"
            valueFormatter={(v) => `${v}%`}
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneDonutChart
            testID="dc-single"
            segments={SINGLE_SEGMENTS}
            centerLabel="Share"
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneDonutChart
            testID="dc-neg"
            segments={NEG_SEGMENTS}
            centerLabel="Net"
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneDonutChart
            testID="dc-third"
            segments={THIRD_SEGMENTS}
            centerValue="3"
          />
        </View>
      </View>
      <View style={{ width: 430, gap: 18 }}>
        <Text testID="dc-log" style={{ fontSize: 12, color: muted() }}>
          {log().join(" | ")}
        </Text>
        <View style={{ width: 430 }}>
          <ToneDonutChart testID="dc-empty" segments={[]} />
        </View>
        <View style={{ width: 430 }}>
          <ToneDonutChart
            testID="dc-zero"
            segments={[{ id: "z", label: "Zero", value: 0 }]}
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneDonutChart
            testID="dc-empty-zh"
            segments={[]}
            locale="zh"
            emptyLabel="暂无记录"
          />
        </View>
        <View style={{ width: 430 }}>
          <ToneDonutChart
            testID="dc-interactive"
            segments={BASIC_SEGMENTS}
            centerLabel="Total"
            centerValue="86"
          />
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <DonutChartFixture />
  </Window>
));
