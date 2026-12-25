import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneHeatmapGrid, type ToneHeatmapCell } from "nsh-tone";

function buildDays(): ToneHeatmapCell[] {
  const start = Date.UTC(2026, 0, 4); // Sunday
  const out: ToneHeatmapCell[] = [];
  for (let i = 0; i < 182; i++) {
    const d = new Date(start + i * 86400000);
    const month = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    const date = `${d.getUTCFullYear()}-${month}-${day}`;
    const v = (i * 37 + 11) % 13;
    const count = v < 3 ? 0 : v - 2;
    const label = i === 45 ? "Release" : i === 130 ? "Review" : undefined;
    out.push(label ? { date, count, label } : { date, count });
  }
  return out;
}

const DAYS = buildDays();
const TOTAL = DAYS.reduce((acc, d) => acc + d.count, 0);

const muted = () => String(token("tone-ink-muted"));

export function HeatmapGridDemo() {
  const localeIdx = signal(0);
  const empty = signal(false);

  const locale = (): string => (localeIdx() % 2 === 0 ? "en" : "zh");
  const data = (): ReadonlyArray<ToneHeatmapCell> => (empty() ? [] : DAYS);
  const status = (): string =>
    empty()
      ? "empty · No data"
      : `${DAYS.length} days · 26 weeks · ${TOTAL} ${locale() === "zh" ? "次活动" : "events"}`;

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        <ToneButton
          testID="demo-heat-locale"
          size="xs"
          variant="secondary"
          label={`Locale: ${locale()}`}
          onPress={() => localeIdx.update((n) => (n + 1) % 2)}
        />
        <ToneButton
          testID="demo-heat-empty"
          size="xs"
          variant="ghost"
          label={empty() ? "Fill" : "Empty"}
          onPress={() => empty.update((e) => !e)}
        />
        <ToneButton
          testID="demo-heat-reset"
          size="xs"
          variant="ghost"
          label="Reset"
          onPress={() => {
            localeIdx.set(0);
            empty.set(false);
          }}
        />
      </View>
      <ToneHeatmapGrid testID="demo-heat-chart" data={data()} locale={locale()} />
      <Text testID="demo-heat-status" style={{ fontSize: 13, color: muted() }}>
        {status()}
      </Text>
    </View>
  );
}
