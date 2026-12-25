import { colorScheme, mount, setColorScheme, signal, Text, token, View, type ViewStyle } from "nsh";
import { Window } from "nsh/desktop";
import {
  resolveWheelPickerValues,
  ToneThemeScope,
  ToneWheelPicker,
  ToneWheelPickerSheet,
  type ToneWheelPickerColumn,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));
const bg = () => String(token("tone-bg"));
const border = () => String(token("tone-border"));
const subtle = () => String(token("tone-bg-subtle"));

const chipStyle: ViewStyle = {
  paddingHorizontal: 10,
  paddingVertical: 6,
  borderRadius: 8,
  borderWidth: 1,
  borderColor: border(),
  backgroundColor: subtle(),
};

const labelStyle = { fontSize: 13, fontWeight: 500, color: ink() } as const;
const statusStyle = { fontSize: 12, color: muted() } as const;

const DAY_COLUMN: ToneWheelPickerColumn = {
  id: "day",
  label: "Day",
  options: [
    { value: "today", label: "Today" },
    { value: "tomorrow", label: "Tomorrow" },
    { value: "wed", label: "Wednesday", disabled: true },
    { value: "fri", label: "Friday" },
    { value: "sat", label: "Saturday" },
  ],
};

const SLOT_COLUMN: ToneWheelPickerColumn = {
  id: "slot",
  label: "Slot",
  options: [
    { value: "09:00", label: "09:00" },
    { value: "12:00", label: "12:00" },
    { value: "14:00", label: "14:00" },
    { value: "18:00", label: "18:00" },
    { value: "21:00", label: "21:00" },
  ],
};

const BASIC_COLUMNS: ToneWheelPickerColumn[] = [DAY_COLUMN, SLOT_COLUMN];

const WHEEL_COLUMN: ToneWheelPickerColumn = {
  id: "w",
  options: [
    { value: "w0", label: "Wheel 0" },
    { value: "w1", label: "Wheel 1" },
    { value: "w2", label: "Wheel 2", disabled: true },
    { value: "w3", label: "Wheel 3" },
    { value: "w4", label: "Wheel 4" },
    { value: "w5", label: "Wheel 5" },
    { value: "w6", label: "Wheel 6" },
  ],
};

const KEY_COLUMN: ToneWheelPickerColumn = {
  id: "k",
  options: [
    { value: "a0", label: "Alpha" },
    { value: "a1", label: "Bravo" },
    { value: "d2", label: "Locked", disabled: true },
    { value: "a3", label: "Delta" },
    { value: "a4", label: "Echo" },
    { value: "a5", label: "Foxtrot" },
    { value: "a6", label: "Golf" },
  ],
};

const RED_COLUMN: ToneWheelPickerColumn = {
  id: "r",
  options: [
    { value: "r0", label: "Red" },
    { value: "r1", label: "Rose" },
    { value: "r2", label: "Rust" },
  ],
};

const INS_COLUMN: ToneWheelPickerColumn = {
  id: "i",
  options: [
    { value: "i0", label: "Ice" },
    { value: "i1", label: "Indigo" },
    { value: "i2", label: "Ivory" },
  ],
};

function WheelPickerFixture() {
  const basicValue = signal<string[]>(["today", "14:00"]);
  const basicLog = signal("");
  const basicDisabled = signal(false);
  const basicResolved = () => resolveWheelPickerValues(BASIC_COLUMNS, basicValue());

  const wheelMirror = signal<string[]>(["w0"]);
  const wheelLog = signal("");

  const keyValue = signal<string[]>(["a0"]);
  const keyLog = signal("");

  const redValue = signal<string[]>(["r0"]);
  const redLog = signal("");

  const insValue = signal<string[]>(["i0"]);
  const insLog = signal("");

  const sheetOpen = signal(false);
  const sheetConfirmed = signal<string[]>([]);
  const sheetLog = signal("");
  const sheetChanges = signal(0);
  const sheetCloses = signal(0);

  const toggleScheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");

  const basicChange = (next: string[], columnIndex: number) => {
    basicValue.set(next);
    basicLog.set(`${basicLog()}${next.join(",")}@${columnIndex};`);
  };
  const wheelChange = (next: string[], columnIndex: number) => {
    wheelMirror.set(next);
    wheelLog.set(`${wheelLog()}${next.join(",")}@${columnIndex};`);
  };
  const keyChange = (next: string[], columnIndex: number) => {
    keyValue.set(next);
    keyLog.set(`${keyLog()}${next.join(",")}@${columnIndex};`);
  };
  const redChange = (next: string[], columnIndex: number) => {
    redValue.set(next);
    redLog.set(`${redLog()}${next.join(",")}@${columnIndex};`);
  };
  const insChange = (next: string[], columnIndex: number) => {
    insValue.set(next);
    insLog.set(`${insLog()}${next.join(",")}@${columnIndex};`);
  };
  const sheetChange = (next: string[], columnIndex: number) => {
    sheetChanges.set(sheetChanges() + 1);
    sheetLog.set(`${sheetLog()}change:${next.join("+")}@${columnIndex};`);
  };
  const sheetConfirm = (values: string[]) => {
    sheetConfirmed.set(values);
    sheetLog.set(`${sheetLog()}confirm:${values.join("+")};`);
  };
  const sheetClose = () => {
    sheetOpen.set(false);
    sheetCloses.set(sheetCloses() + 1);
    sheetLog.set(`${sheetLog()}close;`);
  };

  return (
    <View testID="root" style={{ flex: 1, padding: 16, gap: 12, width: 680, backgroundColor: bg() }}>
      <Text testID="root-title" style={{ fontSize: 15, fontWeight: 600, color: ink() }}>
        Wheel picker fixtures
      </Text>

      <View style={{ gap: 6, width: 340 }}>
        <Text style={labelStyle}>Basic two-column picker</Text>
        <ToneWheelPicker
          testID="wp-basic"
          columns={BASIC_COLUMNS}
          value={basicValue()}
          onChange={basicChange}
          disabled={basicDisabled()}
          locale="en-US"
        />
        <Text testID="wp-basic-status" style={statusStyle}>
          {`resolved:${basicResolved().join(",")} raw:${basicValue().join(",")} disabled:${basicDisabled()} log:${basicLog()}`}
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          <View testID="wp-set-fri" onPress={() => basicValue.set(["fri", "18:00"])} style={chipStyle}>
            <Text style={{ fontSize: 12, color: ink() }}>Set Friday 18:00</Text>
          </View>
          <View testID="wp-set-invalid" onPress={() => basicValue.set(["wed", "bogus"])} style={chipStyle}>
            <Text style={{ fontSize: 12, color: ink() }}>Set invalid</Text>
          </View>
          <View testID="wp-toggle-disabled" onPress={() => basicDisabled.set(!basicDisabled())} style={chipStyle}>
            <Text style={{ fontSize: 12, color: ink() }}>Toggle disabled</Text>
          </View>
          <View testID="wp-toggle-scheme" onPress={toggleScheme} style={chipStyle}>
            <Text style={{ fontSize: 12, color: ink() }}>Toggle scheme</Text>
          </View>
        </View>
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
        <View style={{ gap: 6, width: 200 }}>
          <Text style={labelStyle}>Wheel column</Text>
          <ToneWheelPicker
            testID="wp-wheel"
            columns={[WHEEL_COLUMN]}
            defaultValue={["w0"]}
            onChange={wheelChange}
            locale="en-US"
            itemHeight={36}
            visibleCount={3}
          />
          <Text testID="wp-wheel-status" style={statusStyle}>
            {`value:${wheelMirror().join(",")} log:${wheelLog()}`}
          </Text>
        </View>
        <View style={{ gap: 6, width: 200 }}>
          <Text style={labelStyle}>Keyboard column</Text>
          <ToneWheelPicker
            testID="wp-key"
            columns={[KEY_COLUMN]}
            value={keyValue()}
            onChange={keyChange}
            locale="en-US"
            itemHeight={40}
            visibleCount={3}
          />
          <Text testID="wp-key-status" style={statusStyle}>
            {`value:${keyValue().join(",")} log:${keyLog()}`}
          </Text>
        </View>
        <View style={{ gap: 6, width: 200 }}>
          <Text style={labelStyle}>Reduced scope</Text>
          <ToneThemeScope motion="reduced">
            <ToneWheelPicker
              testID="wp-red"
              columns={[RED_COLUMN]}
              value={redValue()}
              onChange={redChange}
              locale="en-US"
              surface="transparent"
              itemHeight={36}
              visibleCount={3}
            />
          </ToneThemeScope>
          <Text testID="wp-red-status" style={statusStyle}>
            {`value:${redValue().join(",")} log:${redLog()}`}
          </Text>
        </View>
        <View style={{ gap: 6, width: 200 }}>
          <Text style={labelStyle}>Instant scope</Text>
          <ToneThemeScope motion="instant">
            <ToneWheelPicker
              testID="wp-ins"
              columns={[INS_COLUMN]}
              value={insValue()}
              onChange={insChange}
              locale="en-US"
              itemHeight={36}
              visibleCount={3}
            />
          </ToneThemeScope>
          <Text testID="wp-ins-status" style={statusStyle}>
            {`value:${insValue().join(",")} log:${insLog()}`}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <View testID="wp-sheet-open" onPress={() => sheetOpen.set(true)} style={chipStyle}>
          <Text style={{ fontSize: 12, color: ink() }}>Open sheet</Text>
        </View>
        <Text testID="wp-sheet-status" style={statusStyle}>
          {`open:${sheetOpen()} confirmed:${sheetConfirmed().join(",")} changes:${sheetChanges()} closes:${sheetCloses()} log:${sheetLog()}`}
        </Text>
      </View>

      <ToneWheelPickerSheet
        open={sheetOpen()}
        onClose={sheetClose}
        columns={BASIC_COLUMNS}
        defaultValue={["today", "14:00"]}
        title="Pick a time"
        locale="zh-CN"
        onChange={sheetChange}
        onConfirm={sheetConfirm}
        testID="wp-sheet"
      />

      <Text testID="wp-tail" style={statusStyle}>
        End of wheel picker fixtures
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <WheelPickerFixture />
  </Window>
));
