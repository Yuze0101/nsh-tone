import { signal, Text, View, token } from "nsh";
import { ToneDatePicker } from "nsh-tone";
import type { DatePickerValue } from "nsh/base";

/**
 * Gallery demo for `date-picker` (ToneDatePicker): a controlled single date
 * and a range, both cleanable, with a live state readout.
 */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function compactRange(value: DatePickerValue): string {
  if (value == null || !Array.isArray(value) || (value[0] == null && value[1] == null)) return "Pick dates";
  const part = (iso: string) => {
    const match = /^\d{4}-(\d{2})-(\d{2})/.exec(iso);
    return match ? `${MONTHS[Number(match[1]) - 1] ?? match[1]} ${Number(match[2])}` : iso;
  };
  if (value[0] != null && value[1] == null) return `${part(value[0])} –`;
  if (value[0] == null) return value[1] != null ? `– ${part(value[1])}` : "Pick dates";
  return `${part(value[0])} – ${part(value[1]!)}`;
}

export function DatePickerDemo() {
  const due = signal<DatePickerValue>("2026-10-15");
  const trip = signal<DatePickerValue>(["2026-10-06", "2026-10-14"]);
  const dueText = () => (typeof due() === "string" ? due() : "none");
  const tripText = () => {
    const v = trip();
    if (!Array.isArray(v) || (v[0] == null && v[1] == null)) return "No trip";
    return `${v[0] ?? "…"} → ${v[1] ?? "…"}`;
  };
  return (
    <View testID="demo-date-picker" style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <View style={{ flexGrow: 1, flexBasis: 0 }}>
          <ToneDatePicker
            testID="demo-dp-due"
            label="Due date"
            required
            value={due()}
            defaultMonth="2026-10-15"
            cleanable
            clearButtonAccessibilityLabel="Clear due date"
            onChange={({ value }) => due.set(value)}
          />
        </View>
        <View style={{ flexGrow: 1, flexBasis: 0 }}>
          <ToneDatePicker
            testID="demo-dp-trip"
            label="Trip"
            range
            value={trip()}
            defaultMonth="2026-10-15"
            cleanable
            clearButtonAccessibilityLabel="Clear trip"
            formatValue={compactRange}
            onChange={({ value }) => trip.set(value)}
            onChangeStart={({ value }) => trip.set(value)}
          />
        </View>
      </View>
      <Text testID="demo-dp-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {`Due ${dueText()} · Trip ${tripText()}`}
      </Text>
    </View>
  );
}
