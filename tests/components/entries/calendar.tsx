import { colorScheme, mount, setColorScheme, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneCalendar, type CalendarValue } from "nsh-tone";

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

function CalendarFixture() {
  const single = signal<string | null>("2026-10-15");
  const range = signal<CalendarValue>(["2026-10-06", "2026-10-14"]);
  const changes = signal("none");
  const starts = signal("none");
  const addChange = (entry: string) => changes.set(append(changes() ?? "none", entry));
  const addStart = (entry: string) => starts.set(append(starts() ?? "none", entry));

  return (
    <View style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Text>Calendar fixtures</Text>
        <ToneButton testID="cal-scheme" label="Toggle scheme" size="sm" variant="ghost" onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")} />
        <ToneButton testID="cal-reset" label="Reset" size="sm" variant="secondary" onPress={() => {
          single.set("2026-10-15");
          range.set(["2026-10-06", "2026-10-14"]);
        }} />
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 320 }}>
          <ToneCalendar
            testID="cal-basic"
            defaultMonth="2026-10-15"
            value={single()}
            accessibilityLabel="Pick a date"
            onChange={({ value }) => {
              single.set(value as string | null);
              addChange(`basic:${String(value)}`);
            }}
          />
        </View>
        <View style={{ width: 320 }}>
          <ToneCalendar
            testID="cal-range"
            range
            defaultMonth="2026-10-15"
            value={range()}
            accessibilityLabel="Pick a range"
            onChange={({ value }) => {
              range.set(value);
              addChange(`range:${JSON.stringify(value)}`);
            }}
            onChangeStart={({ value }) => {
              range.set(value);
              addStart(`range:${JSON.stringify(value)}`);
            }}
          />
        </View>
        <View style={{ width: 320 }}>
          <ToneCalendar
            testID="cal-disabled"
            defaultMonth="2026-10-15"
            defaultValue="2026-10-14"
            firstDayOfWeek={1}
            disabledMatcher={[0, 6]}
            onChange={({ value }) => addChange(`disabled:${String(value)}`)}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 340 }}>
          <ToneCalendar testID="cal-narrow" defaultMonth="2026-10-15" defaultValue="2026-10-15" />
        </View>
        <View style={{ width: 320 }}>
          <ToneCalendar testID="cal-plain" variant="plain" defaultMonth="2026-10-15" defaultValue="2026-10-15" />
        </View>
        <View style={{ width: 640 }}>
          <ToneCalendar testID="cal-multi" numberOfMonths={2} defaultMonth="2026-10-15" defaultValue="2026-10-20" />
        </View>
        <View style={{ width: 320 }}>
          <ToneCalendar testID="cal-today" accessibilityLabel="Current month" />
        </View>
        <View style={{ width: 320 }}>
          <ToneCalendar
            testID="cal-custom"
            defaultMonth="2026-10-15"
            defaultValue="2026-10-15"
            weekdays={["日", "一", "二", "三", "四", "五", "六"]}
            months={["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"]}
            previousAccessibilityLabel="上一月"
            nextAccessibilityLabel="下一月"
            yearRange={[2024, 2030]}
            disabledMatcher={{ after: "2026-10-20" }}
            onChange={({ value }) => addChange(`custom:${String(value)}`)}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 320 }}>
          <ToneCalendar
            testID="cal-fn"
            defaultMonth="2026-10-15"
            defaultValue="2026-10-14"
            disabledMatcher={(date) => date.endsWith("-13")}
            onChange={({ value }) => addChange(`fn:${String(value)}`)}
          />
        </View>
        <View style={{ width: 320 }}>
          <ToneCalendar
            testID="cal-fromto"
            defaultMonth="2026-10-15"
            defaultValue="2026-10-09"
            disabledMatcher={{ from: "2026-10-10", to: "2026-10-12" }}
            onChange={({ value }) => addChange(`fromto:${String(value)}`)}
          />
        </View>
        <View style={{ width: 340 }}>
          <ToneCalendar
            testID="cal-render"
            defaultMonth="2026-10-15"
            defaultValue="2026-10-15"
            renderItem={(entry) => {
              switch (entry.kind) {
                case "previous":
                  return <Text>{"<"}</Text>;
                case "next":
                  return <Text>{">"}</Text>;
                case "weekday":
                  return <Text>{String(entry.value)}</Text>;
                case "day":
                  return <Text>{entry.value === 15 ? "★" : String(entry.value)}</Text>;
                case "monthToggle":
                case "month":
                  return <Text>{`M${entry.value}`}</Text>;
                default:
                  return <Text>{String(entry.value)}</Text>;
              }
            }}
            onChange={({ value }) => addChange(`render:${String(value)}`)}
          />
        </View>
      </View>
      <View style={{ gap: 4 }}>
        <Text testID="cal-state">{`single:${String(single())} range:${JSON.stringify(range())}`}</Text>
        <Text testID="cal-changes">{changes()}</Text>
        <Text testID="cal-starts">{starts()}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><CalendarFixture /></Window>);
