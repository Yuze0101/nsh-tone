import { colorScheme, mount, setColorScheme, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneDatePicker } from "nsh-tone";
import type { DatePickerValue, DateRangePreset } from "nsh/base";

const PRESETS: DateRangePreset[] = [
  { label: "This week", value: ["2026-10-05", "2026-10-11"], description: "Oct 5 – 11" },
  { label: "Next week", value: ["2026-10-12", "2026-10-18"], description: "Oct 12 – 18" },
];

function append(current: string, entry: string) {
  return current === "none" ? entry : `${current}|${entry}`;
}

function DatePickerFixture() {
  const single = signal<DatePickerValue>("2026-10-15");
  const range = signal<DatePickerValue>(["2026-10-06", "2026-10-14"]);
  const time = signal<DatePickerValue>("2026-10-15T09:30");
  const time12 = signal<DatePickerValue>("2026-10-15T15:30:45");
  const free = signal<DatePickerValue>(null);
  const applied = signal<DatePickerValue>("2026-10-15");
  const open = signal(false);
  const changes = signal("none");
  const starts = signal("none");
  const opens = signal("none");
  const addChange = (label: string, value: DatePickerValue) =>
    changes.set(append(changes() ?? "none", `${label}:${JSON.stringify(value)}`));
  const addStart = (label: string, value: DatePickerValue) =>
    starts.set(append(starts() ?? "none", `${label}:${JSON.stringify(value)}`));
  const addOpen = (next: boolean, reason: string) =>
    opens.set(append(opens() ?? "none", `${next ? "open" : "close"}:${reason}`));

  return (
    <View style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Text>DatePicker fixtures</Text>
        <ToneButton
          testID="dp-scheme"
          label="Toggle scheme"
          size="sm"
          variant="ghost"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 300 }}>
          <ToneDatePicker
            testID="dp-basic"
            label="Due date"
            required
            description="Pick a due date"
            value={single()}
            defaultMonth="2026-10-15"
            cleanable
            clearButtonAccessibilityLabel="Clear due date"
            onChange={({ value }) => {
              single.set(value);
              addChange("basic", value);
            }}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneDatePicker
            testID="dp-free"
            label="Uncontrolled"
            placeholder="Pick a day"
            defaultMonth="2026-10-15"
            onChange={({ value }) => {
              free.set(value);
              addChange("free", value);
            }}
          />
        </View>
        <View style={{ width: 320 }}>
          <ToneDatePicker
            testID="dp-range"
            label="Trip"
            range
            value={range()}
            defaultMonth="2026-10-15"
            presets={PRESETS}
            cleanable
            clearButtonAccessibilityLabel="Clear trip"
            onChange={({ value }) => {
              range.set(value);
              addChange("range", value);
            }}
            onChangeStart={({ value }) => {
              range.set(value);
              addStart("range", value);
            }}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 320 }}>
          <ToneDatePicker
            testID="dp-time"
            label="Reminder"
            timePrecision="minute"
            value={time()}
            defaultMonth="2026-10-15"
            defaultTime="09:00"
            onChange={({ value }) => {
              time.set(value);
              addChange("time", value);
            }}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneDatePicker
            testID="dp-invalid"
            label="Deadline"
            required
            error="Pick a deadline"
            placeholder="Choose a date"
            defaultMonth="2026-10-15"
          />
        </View>
        <View style={{ width: 280 }}>
          <ToneDatePicker testID="dp-disabled" label="Locked" disabled value="2026-10-15" cleanable clearButtonAccessibilityLabel="Clear locked" />
        </View>
        <View style={{ width: 260 }}>
          <ToneDatePicker
            testID="dp-time12"
            label="H12 second"
            timePrecision="second"
            hourCycle="h12"
            value={time12()}
            defaultMonth="2026-10-15"
            onChange={({ value }) => {
              time12.set(value);
              addChange("time12", value);
            }}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 240 }}>
          <ToneDatePicker testID="dp-sm" size="sm" placeholder="Small" defaultMonth="2026-10-15" />
        </View>
        <View style={{ width: 260 }}>
          <ToneDatePicker testID="dp-lg" size="lg" value="2026-10-15" defaultMonth="2026-10-15" />
        </View>
        <View style={{ width: 300 }}>
          <ToneDatePicker
            testID="dp-open"
            label="Applied"
            open={open()}
            value={applied()}
            defaultMonth="2026-10-15"
            cleanable
            clearButtonAccessibilityLabel="Clear applied"
            onChange={({ value }) => {
              applied.set(value);
              addChange("open", value);
            }}
            onOpenChange={({ open: next, reason }) => {
              addOpen(next, reason);
              if (reason !== "select") open.set(next);
            }}
            footer={
              <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 6 }}>
                <ToneButton testID="dp-open-cancel" size="sm" variant="ghost" label="Cancel" onPress={() => open.set(false)} />
                <ToneButton testID="dp-open-apply" size="sm" variant="secondary" label="Apply" onPress={() => open.set(false)} />
              </View>
            }
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneDatePicker
            testID="dp-custom"
            label="Custom"
            defaultMonth="2026-10-15"
            placeholder="自定义日期"
            formatValue={(next) => (typeof next === "string" ? `on ${next}` : "自定义日期")}
            dateFormat="%Y-%m-%d"
            weekdays={["日", "一", "二", "三", "四", "五", "六"]}
            months={["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"]}
            onChange={({ value }) => addChange("custom", value)}
          />
        </View>
      </View>
      <View style={{ gap: 4 }}>
        <Text testID="dp-states">{`single:${JSON.stringify(single())} range:${JSON.stringify(range())} time:${JSON.stringify(time())} time12:${JSON.stringify(time12())} free:${JSON.stringify(free())} applied:${JSON.stringify(applied())}`}</Text>
        <Text testID="dp-changes">{changes()}</Text>
        <Text testID="dp-starts">{starts()}</Text>
        <Text testID="dp-opens">{opens()}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><DatePickerFixture /></Window>);
