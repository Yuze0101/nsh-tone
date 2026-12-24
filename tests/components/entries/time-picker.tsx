import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneTimePicker } from "nsh-tone";

function append(current: string, entry: string) {
  return current === "none" ? entry : `${current}|${entry}`;
}

function TimePickerFixture() {
  const basic = signal<string | null>("09:30");
  const second = signal<string | null>("15:30:45");
  const twelve = signal<string | null>("15:30");
  const bounds = signal<string | null>("09:00");
  const changes = signal("none");
  const add = (label: string, value: string) =>
    changes.set(append(changes() ?? "none", `${label}:${value}`));

  return (
    <View style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Text>TimePicker fixtures</Text>
        <ToneButton
          testID="tp-scheme"
          label="Toggle scheme"
          size="sm"
          variant="ghost"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 300 }}>
          <ToneTimePicker
            testID="tp-basic"
            label="Start time"
            required
            description="Office hours"
            value={basic()}
            onChange={({ value }) => {
              basic.set(value);
              add("basic", value);
            }}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneTimePicker
            testID="tp-free"
            label="Uncontrolled"
            defaultValue="14:45"
            min="09:00"
            max="18:00"
            onChange={({ value }) => add("free", value)}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneTimePicker
            testID="tp-second"
            label="Second precision"
            precision="second"
            hourCycle="h12"
            value={second()}
            onChange={({ value }) => {
              second.set(value);
              add("second", value);
            }}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneTimePicker
            testID="tp-twelve"
            label="H12"
            hourCycle="h12"
            value={twelve()}
            onChange={({ value }) => {
              twelve.set(value);
              add("twelve", value);
            }}
          />
        </View>
        <View style={{ width: 240 }}>
          <ToneTimePicker testID="tp-sm" size="sm" value="08:05" onChange={({ value }) => add("sm", value)} />
        </View>
        <View style={{ width: 260 }}>
          <ToneTimePicker
            testID="tp-lg"
            size="lg"
            leadingIcon={null}
            value="20:15"
            onChange={({ value }) => add("lg", value)}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneTimePicker
            testID="tp-bounds"
            label="Bounded"
            min="09:00"
            max="18:00"
            value={bounds()}
            onChange={({ value }) => {
              bounds.set(value);
              add("bounds", value);
            }}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneTimePicker
            testID="tp-invalid"
            label="Deadline"
            required
            description="Server window"
            error="Pick a time"
            value="12:00"
            onChange={({ value }) => add("invalid", value)}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneTimePicker
            testID="tp-flagged"
            label="Flagged"
            description="Flagged by server"
            invalid
            value="11:15"
            onChange={({ value }) => add("flagged", value)}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneTimePicker
            testID="tp-err-flag"
            label="Error flag"
            description="Boolean error"
            error
            value="13:45"
            onChange={({ value }) => add("errflag", value)}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneTimePicker
            testID="tp-disabled"
            label="Locked"
            disabled
            value="10:00"
            onChange={({ value }) => add("disabled", value)}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneTimePicker
            testID="tp-a11y"
            accessibilityLabel="Alarm time"
            value="06:45"
            onChange={({ value }) => add("a11y", value)}
          />
        </View>
        <View style={{ width: 300 }}>
          <ToneTimePicker
            testID="tp-custom"
            label="Custom"
            value="07:20"
            renderSegment={(segment) => (
              <Text testID={`tp-custom-segment-${segment.segment}`} style={{ fontWeight: 700 }}>
                {segment.label}
              </Text>
            )}
            onChange={({ value }) => add("custom", value)}
          />
        </View>
      </View>
      <Text testID="tp-changes">{changes()}</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <TimePickerFixture />
  </Window>
));
