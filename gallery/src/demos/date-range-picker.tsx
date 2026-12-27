import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneDateRangePicker, type ToneDateRange } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const border = () => String(token("tone-border"));
const subtle = () => String(token("tone-bg-subtle"));

const PRESETS_REFERENCE = "2026-12-15";

/**
 * Gallery demo for `date-range-picker` (ToneDateRangePicker): a controlled
 * "Activity window" desktop picker (dual-month popover, preset rail), an
 * uncontrolled "Billing period" with a bounded window (min/max/disabled
 * dates) and a forced mobile variant that opens the bottom sheet, with
 * locale and open-state toggles and a live status readout. `initialOpen`
 * opens the desktop picker for shots.
 */
export function DateRangePickerDemo(props: { initialOpen?: boolean } = {}) {
  const locale = signal<"en" | "zh">("en");
  const range = signal<ToneDateRange>({ from: "2026-12-01", to: "2026-12-14" });
  const billing = signal<ToneDateRange>({ from: "2026-12-04", to: "2026-12-11" });
  const sheetRange = signal<ToneDateRange>({ from: "2026-12-02", to: "2026-12-09" });
  const open = signal(!!props.initialOpen);
  const picked = signal(false);
  const sheetPicked = signal(false);
  const sheetOpen = signal(false);
  const last = signal(props.initialOpen ? "Activity window open" : "none");
  const zh = (): boolean => locale() === "zh";
  const t = (zhText: string, enText: string): string => (zh() ? zhText : enText);
  const fmt = (r: ToneDateRange): string => `${r.from} – ${r.to}`;

  return (
    <View testID="demo-drp" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 700, gap: 12 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <View style={{ gap: 2 }}>
            <Text testID="demo-drp-caption" style={{ fontSize: 13, fontWeight: 600, color: ink() }}>
              {t("协作统计周期", "Activity window")}
            </Text>
            <Text style={{ fontSize: 12, color: muted() }}>
              {t("受控区间 · 预设栏 + 双月日历", "Controlled range · preset rail + dual-month calendar")}
            </Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <ToneButton
              testID="demo-drp-locale"
              size="xs"
              variant="ghost"
              label={zh() ? "Locale: zh" : "Locale: en"}
              onPress={() => locale.set(zh() ? "en" : "zh")}
            />
            <ToneButton
              testID="demo-drp-toggle"
              size="xs"
              variant="ghost"
              label={t("打开区间", "Open range")}
              onPress={() => {
                if (!open()) {
                  open.set(true);
                  last.set(t("活动区间已打开", "Activity window open"));
                }
              }}
            />
          </View>
        </View>
        <View style={{ width: 320 }}>
          <ToneDateRangePicker
            testID="demo-drp-main"
            value={range()}
            open={open()}
            referenceDate={PRESETS_REFERENCE}
            locale={locale()}
            onOpenChange={(next) => {
              open.set(next);
              if (next) {
                last.set(t("活动区间已打开", "Activity window open"));
              } else if (picked()) {
                picked.set(false);
              } else {
                last.set(t("活动区间已关闭", "Activity window closed"));
              }
            }}
            onChange={(next) => {
              range.set(next);
              picked.set(true);
              last.set(`${t("选择", "Picked")} ${fmt(next)}`);
            }}
          />
        </View>
      </View>
      <View style={{ width: "100%", maxWidth: 700, flexDirection: "row", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ flexGrow: 1, flexBasis: 200, gap: 6 }}>
          <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>
            {t("账期（受限范围）", "Billing period (bounded)")}
          </Text>
          <ToneDateRangePicker
            testID="demo-drp-billing"
            value={billing()}
            referenceDate={PRESETS_REFERENCE}
            minDate="2026-12-03"
            maxDate="2026-12-28"
            disabledDates={["2026-12-10", "2026-12-17", "2026-12-24"]}
            locale={locale()}
            onChange={(next) => {
              billing.set(next);
              last.set(`${t("账期", "Billing")} ${fmt(next)}`);
            }}
          />
        </View>
        <View style={{ flexGrow: 1, flexBasis: 200, gap: 6 }}>
          <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>
            {t("移动端底部面板", "Mobile bottom sheet")}
          </Text>
          <ToneDateRangePicker
            testID="demo-drp-sheet"
            value={sheetRange()}
            open={sheetOpen()}
            referenceDate={PRESETS_REFERENCE}
            forceMobile
            locale={locale()}
            onOpenChange={(next) => {
              sheetOpen.set(next);
              if (next) {
                last.set(t("移动面板已打开", "Sheet open"));
              } else if (sheetPicked()) {
                sheetPicked.set(false);
              } else {
                last.set(t("移动面板已关闭", "Sheet closed"));
              }
            }}
            onChange={(next) => {
              sheetRange.set(next);
              sheetPicked.set(true);
              last.set(`${t("选择", "Picked")} ${fmt(next)}`);
            }}
          />
        </View>
      </View>
      <View
        testID="demo-drp-status-row"
        style={{
          width: "100%",
          maxWidth: 700,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 10,
          borderCurve: "continuous",
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: subtle(),
        }}
      >
        <Text testID="demo-drp-status" style={{ fontSize: 12, color: muted() }}>
          {`${zh() ? "zh" : "en"} · ${fmt(range())} · ${fmt(billing())} · ${fmt(sheetRange())}`}
        </Text>
        <Text testID="demo-drp-last" style={{ fontSize: 12, fontWeight: 500, color: ink() }}>
          {last()}
        </Text>
      </View>
    </View>
  );
}
