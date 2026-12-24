import { mount, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneCalendar } from "nsh-tone";

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

function CalendarKeyboardFixture() {
  const value = signal<string | null>("2026-10-15");
  const changes = signal("none");
  return (
    <View style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <ToneCalendar
        testID="kb"
        defaultMonth="2026-10-15"
        value={value()}
        onChange={({ value: next }) => {
          value.set(next as string | null);
          changes.set(append(changes() ?? "none", String(next)));
        }}
      />
      <Text testID="kb-state">{`${String(value())}|${changes()}`}</Text>
    </View>
  );
}

mount(() => <Window id="main"><CalendarKeyboardFixture /></Window>);
