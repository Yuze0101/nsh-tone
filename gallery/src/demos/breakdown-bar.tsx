import { signal, Text, token, View } from "nsh";
import { ToneBreakdownBar, ToneButton, type ToneBreakdownSegment } from "nsh-tone";

const SEGMENTS: ToneBreakdownSegment[] = [
  { id: "search", label: "Search", value: 48 },
  { id: "direct", label: "Direct", value: 26 },
  { id: "social", label: "Social", value: 14 },
  { id: "referral", label: "Referral", value: 8 },
  { id: "email", label: "Email", value: 4 },
];
const DETAILS: Record<string, string> = {
  search: "$4.8k",
  direct: "$2.6k",
  social: "$1.4k",
  referral: "$0.8k",
  email: "$0.4k",
};
const MILESTONE = 150;

const muted = () => String(token("tone-ink-muted"));

export function BreakdownBarDemo() {
  const milestoneOn = signal(false);
  const detailOn = signal(false);
  const legendOn = signal(true);
  const empty = signal(false);
  const last = signal<string | null>(null);
  const active = signal<string | null>(null);

  const segments = (): ReadonlyArray<ToneBreakdownSegment> => {
    if (empty()) return [];
    if (!detailOn()) return SEGMENTS;
    return SEGMENTS.map((seg) => ({ ...seg, detail: DETAILS[seg.id] }));
  };
  const status = (): string => {
    if (empty()) return "empty · No data";
    const hit = last();
    if (hit) return hit;
    return `5 segments · 100 total${milestoneOn() ? ` · milestone ${MILESTONE}` : ""}`;
  };
  const clearLast = (): void => {
    last.set(null);
    active.set(null);
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-break-milestone"
          size="xs"
          variant="secondary"
          label={`Milestone: ${milestoneOn() ? String(MILESTONE) : "Off"}`}
          onPress={() => {
            milestoneOn.update((v) => !v);
            clearLast();
          }}
        />
        <ToneButton
          testID="demo-break-detail"
          size="xs"
          variant="secondary"
          label={`Detail: ${detailOn() ? "On" : "Off"}`}
          onPress={() => {
            detailOn.update((v) => !v);
            clearLast();
          }}
        />
        <ToneButton
          testID="demo-break-legend"
          size="xs"
          variant="ghost"
          label={`Legend: ${legendOn() ? "On" : "Off"}`}
          onPress={() => {
            legendOn.update((v) => !v);
            clearLast();
          }}
        />
        <ToneButton
          testID="demo-break-empty"
          size="xs"
          variant="ghost"
          label={empty() ? "Fill" : "Empty"}
          onPress={() => {
            empty.update((e) => !e);
            clearLast();
          }}
        />
        <ToneButton
          testID="demo-break-reset"
          size="xs"
          variant="ghost"
          label="Reset"
          onPress={() => {
            milestoneOn.set(false);
            detailOn.set(false);
            legendOn.set(true);
            empty.set(false);
            clearLast();
          }}
        />
      </View>
      <ToneBreakdownBar
        testID="demo-break-chart"
        segments={segments()}
        total={milestoneOn() ? MILESTONE : undefined}
        title="Traffic sources"
        showLegend={legendOn()}
        locale="en"
        activeId={active()}
        onActiveChange={(id) => {
          active.set(id);
          last.set(`active: ${id ?? "none"}`);
        }}
        onSelect={(seg) => last.set(`selected: ${seg.label} · ${seg.value}`)}
      />
      <Text testID="demo-break-status" style={{ fontSize: 13, color: muted() }}>
        {status()}
      </Text>
    </View>
  );
}
