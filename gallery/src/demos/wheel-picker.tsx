import { signal, Text, token, View } from "nsh";
import {
  popoverDescriptionStyle,
  popoverLook,
  popoverTitleStyle,
  ToneButton,
  ToneWheelPicker,
  ToneWheelPickerSheet,
  type ToneWheelPickerColumn,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));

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

const INITIAL_VALUES = ["today", "14:00"];

/**
 * Gallery demo for `wheel-picker` (ToneWheelPicker + ToneWheelPickerSheet):
 * two-column date/time wheels, scroll-snap selection with the center band,
 * and a bottom sheet whose draft resets each time it opens.
 */
export function WheelPickerDemo() {
  const values = signal<string[]>([...INITIAL_VALUES]);
  const sheetOpen = signal(false);

  const dayLabel = () => COLUMNS[0].options.find((option) => option.value === values()[0])?.label ?? values()[0];
  const slotLabel = () => values()[1] ?? "14:00";

  return (
    <View testID="demo-wp-wrap" style={{ gap: 8, width: 360 }}>
      <View style={{ ...popoverLook({ compact: true, width: undefined }), padding: 12, gap: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text style={popoverTitleStyle()}>Wheel Picker 滚轮选择器</Text>
          <Text
            testID="demo-wp-status"
            style={{ fontSize: 12, color: secondary(), flexShrink: 1, numberOfLines: 1 }}
          >
            {`${dayLabel()} · ${slotLabel()}`}
          </Text>
        </View>
        <Text style={popoverDescriptionStyle()}>
          Scroll-snap columns over 44pt rows: selected ink in the center band, adjacent rows step down 0.94 scale and
          0.58 opacity, far rows 0.88 and 0.45; disabled options skip on wheel, keys and touch.
        </Text>
        <ToneWheelPicker
          testID="demo-wp-picker"
          columns={COLUMNS}
          value={values()}
          onChange={(next) => values.set(next)}
        />
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
          <ToneButton
            testID="demo-wp-open"
            size="xs"
            variant="secondary"
            label="Sheet"
            onPress={() => sheetOpen.set(true)}
          />
          <ToneButton
            testID="demo-wp-reset"
            size="xs"
            variant="ghost"
            label="Reset"
            onPress={() => values.set([...INITIAL_VALUES])}
          />
          <Text style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}>
            wheel / drag / arrows · Home · End
          </Text>
        </View>
      </View>
      <Text style={{ fontSize: 12, color: muted() }}>
        Sheet keeps a draft: Cancel and Escape discard it, Done resolves and confirms the wheel values.
      </Text>
      <ToneWheelPickerSheet
        testID="demo-wp-sheet"
        open={sheetOpen()}
        onClose={() => sheetOpen.set(false)}
        title="Schedule time"
        columns={COLUMNS}
        value={values()}
        onConfirm={(next) => values.set(next)}
      />
    </View>
  );
}
