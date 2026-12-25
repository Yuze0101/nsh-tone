import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBreakdownBar, ToneButton, type ToneBreakdownSegment } from "nsh-tone";

const bg = () => String(token("tone-bg"));
const muted = () => String(token("tone-ink-muted"));

const BASE: ToneBreakdownSegment[] = [
  { id: "storage", label: "Storage", value: 24 },
  { id: "compute", label: "Compute", value: 12 },
  { id: "network", label: "Network", value: 4 },
  { id: "legacy", label: "Legacy", value: 0 },
];

const DETAIL: ToneBreakdownSegment[] = [
  { id: "alpha", label: "Alpha", value: 60, detail: "3.2 GB" },
  { id: "beta", label: "Beta", value: 40 },
];

const CTRL_SEGMENTS: ToneBreakdownSegment[] = [
  { id: "a", label: "Alpha", value: 10 },
  { id: "b", label: "Beta", value: 20 },
];

function BreakdownFixture() {
  const log = signal<string[]>([]);
  const ctrlLog = signal<string[]>([]);
  const ctrlActive = signal<string | null>("b");
  const push = (target: typeof log, entry: string) =>
    target.update((list) => [...list.slice(-20), entry]);

  return (
    <View
      testID="root"
      style={{
        flex: 1,
        padding: 20,
        gap: 24,
        backgroundColor: bg(),
      }}
    >
      <Text testID="bb-title-top" style={{ fontSize: 12, color: muted() }}>
        Breakdown bars
      </Text>
      <Text testID="bb-log" style={{ fontSize: 12, color: muted() }}>
        {log().join(" | ")}
      </Text>
      <View style={{ width: 400 }}>
        <ToneBreakdownBar
          testID="bb-basic"
          segments={BASE}
          title="Usage"
          onActiveChange={(id) => push(log, `change:${id ?? "null"}`)}
          onSelect={(seg) => push(log, `sel:${seg.id}:${seg.value}`)}
        />
      </View>
      <View style={{ width: 400 }}>
        <ToneBreakdownBar
          testID="bb-milestone"
          segments={[
            { id: "core", label: "Core", value: 30 },
            { id: "edge", label: "Edge", value: 20 },
          ]}
          total={100}
          title="Milestone"
        />
      </View>
      <View style={{ width: 400 }}>
        <ToneBreakdownBar
          testID="bb-nolegend"
          segments={[
            { id: "a", label: "A", value: 3 },
            { id: "b", label: "B", value: 1 },
          ]}
          title="Split"
          showLegend={false}
        />
      </View>
      <View style={{ width: 400 }}>
        <ToneBreakdownBar
          testID="bb-nototal"
          segments={[
            { id: "a", label: "A", value: 2 },
            { id: "b", label: "B", value: 1 },
          ]}
          title="OnlyTitle"
          showTotal={false}
        />
      </View>
      <View style={{ width: 400 }}>
        <ToneBreakdownBar
          testID="bb-detail"
          segments={DETAIL}
          showPercent
        />
      </View>
      <View style={{ width: 400 }}>
        <ToneBreakdownBar
          testID="bb-nopercent"
          segments={[
            { id: "a", label: "A", value: 2 },
            { id: "b", label: "B", value: 1 },
          ]}
          showPercent={false}
        />
      </View>
      <View style={{ width: 400 }}>
        <ToneBreakdownBar
          testID="bb-fmt"
          segments={BASE}
          showLegend={false}
          valueFormatter={(v) => `${v} GB`}
        />
      </View>
      <View style={{ width: 400 }}>
        <ToneBreakdownBar
          testID="bb-zh"
          segments={[
            { id: "a", label: "甲", value: 1 },
            { id: "b", label: "乙", value: 1 },
          ]}
          locale="zh"
        />
      </View>
      <View style={{ width: 400 }}>
        <ToneBreakdownBar testID="bb-empty" segments={[]} />
      </View>
      <View style={{ width: 400 }}>
        <ToneBreakdownBar testID="bb-empty-zh" segments={[]} locale="zh" />
      </View>
      <View style={{ width: 400 }}>
        <ToneBreakdownBar
          testID="bb-empty-aria"
          segments={[]}
          ariaLabel="Quarter mix"
          emptyLabel="Nothing to show"
        />
      </View>
      <View style={{ width: 400 }}>
        <ToneBreakdownBar
          testID="bb-zero-total"
          segments={[{ id: "z", label: "Zero", value: 0 }]}
        />
      </View>
      <View style={{ width: 400 }}>
        <ToneBreakdownBar
          testID="bb-bad"
          segments={[
            { id: "pos", label: "Pos", value: 10 },
            { id: "neg", label: "Neg", value: -4 },
            { id: "nan", label: "NaN", value: Number.NaN },
          ]}
        />
      </View>
      <View style={{ width: 400 }}>
        <ToneBreakdownBar
          testID="bb-rtl"
          segments={[
            { id: "a", label: "A", value: 50 },
            { id: "b", label: "B", value: 50 },
          ]}
          rtl
          height={16}
        />
      </View>
      <View style={{ width: 400 }}>
        <ToneBreakdownBar
          testID="bb-short"
          segments={[
            { id: "a", label: "A", value: 1 },
            { id: "b", label: "B", value: 1 },
          ]}
          height={6}
          showLegend={false}
        />
      </View>
      <View style={{ width: 400, gap: 6 }}>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <ToneButton
            testID="bb-set-a"
            size="xs"
            variant="secondary"
            label="Set A"
            onPress={() => ctrlActive.set("a")}
          />
          <ToneButton
            testID="bb-clear"
            size="xs"
            variant="ghost"
            label="Clear"
            onPress={() => ctrlActive.set(null)}
          />
          <ToneButton
            testID="bb-reset"
            size="xs"
            variant="ghost"
            label="Reset"
            onPress={() => ctrlActive.set("b")}
          />
        </View>
        <Text testID="bb-ctrl-log" style={{ fontSize: 12, color: muted() }}>
          {ctrlLog().join(" | ")}
        </Text>
        <ToneBreakdownBar
          testID="bb-ctrl"
          segments={CTRL_SEGMENTS}
          title="Controlled"
          activeId={ctrlActive()}
          onActiveChange={(id) => push(ctrlLog, `change:${id ?? "null"}`)}
          onSelect={(seg) => push(ctrlLog, `sel:${seg.id}:${seg.value}`)}
        />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <BreakdownFixture />
  </Window>
));
