import { colorScheme, mount, setColorScheme, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneDateRangePicker, type ToneDateRange, type ToneDateRangePreset } from "nsh-tone";

function append(current: string, entry: string): string {
  return current === "none" ? entry : `${current}|${entry}`;
}

const CUSTOM_PRESETS: ToneDateRangePreset[] = [
  { id: "q4", label: "Q4 sprint", range: { from: "2026-12-03", to: "2026-12-10" } },
  { id: "week", label: "Release week", range: { from: "2026-12-07", to: "2026-12-13" } },
];

function DateRangePickerFixture() {
  const controlled = signal<ToneDateRange>({ from: "2026-12-01", to: "2026-12-14" });
  const free = signal<ToneDateRange>({ from: "", to: "" });
  const bounded = signal<ToneDateRange>({ from: "2026-12-05", to: "2026-12-08" });
  const ctrlValue = signal<ToneDateRange>({ from: "2026-12-01", to: "2026-12-14" });
  const sheetValue = signal<ToneDateRange>({ from: "2026-12-01", to: "2026-12-14" });
  const presetPick = signal<ToneDateRange>({ from: "", to: "" });
  const empty = signal<ToneDateRange>({ from: "", to: "" });
  const log = signal("none");
  const opens = signal("none");
  const locale = signal("en");
  const openCtrl = signal(false);
  const add = (entry: string) => log.set(append(log(), entry));
  const fmt = (r: ToneDateRange) => `${r.from}~${r.to}`;

  return (
    <View style={{ flex: 1, padding: 20, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Text>Date range picker fixtures</Text>
        <ToneButton
          testID="drp-scheme"
          label="Toggle scheme"
          size="sm"
          variant="ghost"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
        <ToneButton
          testID="drp-locale"
          label="Toggle locale"
          size="sm"
          variant="ghost"
          onPress={() => locale.set(locale() === "en" ? "zh-CN" : "en")}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Controlled</Text>
          <ToneDateRangePicker
            testID="drp-main"
            value={controlled()}
            referenceDate="2026-12-15"
            onChange={(r) => {
              controlled.set(r);
              add(`main:${fmt(r)}`);
            }}
            locale={locale()}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Uncontrolled default</Text>
          <ToneDateRangePicker
            testID="drp-free"
            defaultValue={{ from: "2026-12-03", to: "2026-12-09" }}
            referenceDate="2026-12-15"
            onChange={(r) => {
              free.set(r);
              add(`free:${fmt(r)}`);
            }}
            locale={locale()}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Bounded</Text>
          <ToneDateRangePicker
            testID="drp-bounded"
            value={bounded()}
            referenceDate="2026-12-15"
            minDate="2026-12-04"
            maxDate="2026-12-26"
            disabledDates={["2026-12-10", "2026-12-17"]}
            align="end"
            onChange={(r) => {
              bounded.set(r);
              add(`bounded:${fmt(r)}`);
            }}
            locale={locale()}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Custom presets + placeholder</Text>
          <ToneDateRangePicker
            testID="drp-custom"
            value={presetPick()}
            presets={CUSTOM_PRESETS}
            placeholder="Choose window"
            referenceDate="2026-12-15"
            onChange={(r) => {
              presetPick.set(r);
              add(`custom:${fmt(r)}`);
            }}
            locale={locale()}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Empty uncontrolled</Text>
          <ToneDateRangePicker
            testID="drp-empty"
            value={empty()}
            referenceDate="2026-12-15"
            onChange={(r) => {
              empty.set(r);
              add(`empty:${fmt(r)}`);
            }}
            locale={locale()}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Controlled open</Text>
          <ToneDateRangePicker
            testID="drp-ctrl"
            value={ctrlValue()}
            open={openCtrl()}
            referenceDate="2026-12-15"
            onOpenChange={(next) => {
              opens.set(append(opens(), next ? "open" : "close"));
              openCtrl.set(next);
            }}
            onChange={(r) => {
              ctrlValue.set(r);
              add(`ctrl:${fmt(r)}`);
            }}
            locale={locale()}
          />
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Forced mobile sheet</Text>
          <ToneDateRangePicker
            testID="drp-sheet"
            value={sheetValue()}
            referenceDate="2026-12-15"
            forceMobile
            onChange={(r) => {
              sheetValue.set(r);
              add(`sheet:${fmt(r)}`);
            }}
            locale={locale()}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Mobile sheet off</Text>
          <ToneDateRangePicker
            testID="drp-nosheet"
            value={{ from: "2026-12-02", to: "2026-12-06" }}
            referenceDate="2026-12-15"
            forceMobile
            mobileSheet={false}
            locale={locale()}
          />
        </View>
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>Disabled dates predicate</Text>
          <ToneDateRangePicker
            testID="drp-pred"
            value={{ from: "2026-12-01", to: "2026-12-04" }}
            referenceDate="2026-12-15"
            disabledDates={(iso) => iso.endsWith("-13") || iso.endsWith("-20")}
            locale={locale()}
          />
        </View>
      </View>
      <Text testID="drp-log">{log()}</Text>
      <Text testID="drp-opens">{opens()}</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <DateRangePickerFixture />
  </Window>
));
