import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneDateTimePicker } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const border = () => String(token("tone-border"));
const subtle = () => String(token("tone-bg-subtle"));

/**
 * Gallery demo for `date-time-picker` (ToneDateTimePicker): a controlled
 * "Scheduled publish" desktop picker (embedded calendar, 15-minute wheel
 * columns, presets, clear), a bounded "Maintenance window" (min/max dates,
 * disabled day predicate, min/max times) and a forced mobile bottom sheet,
 * with locale and open-state toggles and a live status readout. `initialOpen`
 * opens the desktop picker for shots.
 */
export function DateTimePickerDemo(props: { initialOpen?: boolean } = {}) {
  const locale = signal<"en" | "zh">("en");
  const main = signal("2026-12-10T14:30");
  const bounded = signal("2026-12-10T12:00");
  const sheet = signal("2026-12-10T14:30");
  const open = signal(!!props.initialOpen);
  const sheetOpen = signal(false);
  const last = signal(props.initialOpen ? "Scheduled publish open" : "none");
  const zh = (): boolean => locale() === "zh";
  const t = (zhText: string, enText: string): string => (zh() ? zhText : enText);
  const fmt = (v: string): string => (v ? v.replace("T", " ") : t("未设置", "Not set"));

  return (
    <View testID="demo-dtp" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 700, gap: 12 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <View style={{ gap: 2 }}>
            <Text testID="demo-dtp-caption" style={{ fontSize: 13, fontWeight: 600, color: ink() }}>
              {t("定时发布", "Scheduled publish")}
            </Text>
            <Text style={{ fontSize: 12, color: muted() }}>
              {t("受控值 · 日历 + 15 分钟滚轮 + 预设", "Controlled · calendar + 15-min wheels + presets")}
            </Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <ToneButton
              testID="demo-dtp-locale"
              size="xs"
              variant="ghost"
              label={zh() ? "Locale: zh" : "Locale: en"}
              onPress={() => locale.set(zh() ? "en" : "zh")}
            />
            <ToneButton
              testID="demo-dtp-toggle"
              size="xs"
              variant="ghost"
              label={t("打开面板", "Open picker")}
              onPress={() => {
                if (!open()) {
                  open.set(true);
                  last.set(t("定时面板已打开", "Scheduled publish open"));
                }
              }}
            />
          </View>
        </View>
        <View style={{ width: 320 }}>
          <ToneDateTimePicker
            testID="demo-dtp-main"
            value={main()}
            open={open()}
            minuteStep={15}
            presets={["09:00", "12:00", "14:30", "18:00"]}
            clearable
            locale={locale()}
            onOpenChange={(event) => {
              open.set(event.open);
              if (event.open) {
                last.set(t("定时面板已打开", "Scheduled publish open"));
              } else {
                last.set(t("定时面板已关闭", "Scheduled publish closed"));
              }
            }}
            onChange={(next) => {
              main.set(next);
              last.set(`${t("选择", "Picked")} ${fmt(next)}`);
            }}
          />
        </View>
      </View>
      <View style={{ width: "100%", maxWidth: 700, flexDirection: "row", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <View style={{ flexGrow: 1, flexBasis: 200, gap: 6 }}>
          <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>
            {t("维护窗口（受限）", "Maintenance window (bounded)")}
          </Text>
          <ToneDateTimePicker
            testID="demo-dtp-bounded"
            value={bounded()}
            minDate="2026-12-05"
            maxDate="2026-12-25"
            isDateDisabled={(iso) => iso.endsWith("-13")}
            minTime="10:00"
            maxTime="16:30"
            locale={locale()}
            onChange={(next) => {
              bounded.set(next);
              last.set(`${t("维护窗口", "Maintenance")} ${fmt(next)}`);
            }}
          />
        </View>
        <View style={{ flexGrow: 1, flexBasis: 200, gap: 6 }}>
          <Text style={{ fontSize: 12, fontWeight: 500, color: secondary() }}>
            {t("移动端底部面板", "Mobile bottom sheet")}
          </Text>
          <ToneDateTimePicker
            testID="demo-dtp-sheet"
            value={sheet()}
            open={sheetOpen()}
            forceMobileSheet
            clearable
            locale={locale()}
            onOpenChange={(event) => {
              sheetOpen.set(event.open);
              if (event.open) {
                last.set(t("移动面板已打开", "Sheet open"));
              } else {
                last.set(t("移动面板已关闭", "Sheet closed"));
              }
            }}
            onChange={(next) => {
              sheet.set(next);
              last.set(`${t("选择", "Picked")} ${fmt(next)}`);
            }}
          />
        </View>
      </View>
      <View
        testID="demo-dtp-status-row"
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
        <Text testID="demo-dtp-status" style={{ fontSize: 12, color: muted() }}>
          {`${zh() ? "zh" : "en"} · ${fmt(main())} · ${fmt(bounded())} · ${fmt(sheet())}`}
        </Text>
        <Text testID="demo-dtp-last" style={{ fontSize: 12, fontWeight: 500, color: ink() }}>
          {last()}
        </Text>
      </View>
    </View>
  );
}
