import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneWheelPicker,
  toneFontFamily,
  type ToneWheelPickerColumn,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const ink = () => String(token("tone-ink"));
const bg = () => String(token("tone-bg"));
const card = () => String(token("tone-bg-card"));
const border = () => String(token("tone-border"));
const subtle = () => String(token("tone-bg-subtle"));

const COLUMNS: ToneWheelPickerColumn[] = [
  {
    id: "day",
    label: "Date",
    options: [
      { value: "today", label: "Today" },
      { value: "tomorrow", label: "Tomorrow" },
      { value: "fri", label: "Fri" },
      { value: "sat", label: "Sat" },
      { value: "sun", label: "Sun" },
    ],
  },
  {
    id: "slot",
    label: "Time",
    options: [
      { value: "10:00", label: "10:00" },
      { value: "12:00", label: "12:00" },
      { value: "14:00", label: "14:00" },
      { value: "16:30", label: "16:30" },
      { value: "19:00", label: "19:00" },
    ],
  },
];

function Fact(props: { label: string; value: string }) {
  return (
    <View
      style={{
        flex: 1,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: border(),
        backgroundColor: subtle(),
        gap: 3,
      }}
    >
      <Text style={{ fontSize: 13, fontWeight: 600, color: ink() }}>{props.label}</Text>
      <Text style={{ fontSize: 12, color: muted() }}>{props.value}</Text>
    </View>
  );
}

function SpecTile(props: { title: string; body: string }) {
  return (
    <View
      style={{
        padding: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: border(),
        backgroundColor: subtle(),
        gap: 2,
      }}
    >
      <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>{props.title}</Text>
      <Text style={{ fontSize: 12, color: muted() }}>{props.body}</Text>
    </View>
  );
}

function WheelPickerShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 12, backgroundColor: bg() }}>
      <View style={{ gap: 2 }}>
        <Text style={{ fontSize: 20, fontWeight: 600, color: ink(), fontFamily: toneFontFamily("system") }}>
          ToneWheelPicker
        </Text>
        <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          Tone UI scroll-snap wheel picker · center band · depth rows · wheel, keys and sheet
        </Text>
      </View>
      <View
        style={{
          borderRadius: 16,
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: card(),
          padding: 16,
          gap: 12,
        }}
      >
        <View style={{ flexDirection: "row", gap: 14, alignItems: "flex-start" }}>
          <View style={{ width: 380, gap: 8 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <Text style={{ fontSize: 13, fontWeight: 600, color: ink() }}>
                Date &amp; time · 2 columns
              </Text>
              <Text style={{ fontSize: 12, color: muted(), fontFamily: toneFontFamily("system", "mono") }}>
                Today · 14:00
              </Text>
            </View>
            <View
              style={{
                borderRadius: 16,
                borderWidth: 1,
                borderColor: border(),
                overflow: "hidden",
              }}
            >
              <ToneWheelPicker testID="shot-wp-main" columns={COLUMNS} defaultValue={["today", "14:00"]} />
            </View>
          </View>
          <View style={{ flex: 1, gap: 8 }}>
            <SpecTile title="Selection band" body="Inset 8pt · 44pt pill · concentric radius · selected fill" />
            <SpecTile title="Row depth" body="1 / 0.58 / 0.45 opacity · 1 / 0.94 / 0.88 scale by detent" />
            <SpecTile title="Wheel · touch" body="Notch steps · 100ms settle · 4pt nudge · 120ms touch snap" />
            <SpecTile title="Keyboard · a11y" body="Arrows / Page / Home / End skip disabled · listbox options" />
          </View>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
          <ToneButton size="xs" variant="secondary" label="Sheet" />
          <ToneButton size="xs" variant="ghost" label="Reset" />
          <Text style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}>
            5 visible rows · 44pt item height · Date and Time columns share the width
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Fact
          label="Scroll-snap"
          value="Native NSH Scroll snapping every 44pt with top/bottom spacer rows and snapToAlignment start"
        />
        <Fact
          label="Wheel · keys"
          value="Discrete notches and continuous trackpads · enabled-only stepping skips disabled options"
        />
        <Fact
          label="Sheet"
          value="Bottom ToneSheet draft: Cancel and Escape discard, Done confirms the resolved values"
        />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <WheelPickerShot />
  </Window>
));
