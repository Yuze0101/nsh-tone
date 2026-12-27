import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneCascader, resolveCascaderPathOptions, type ToneCascaderOption } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const subtle = () => String(token("tone-bg-subtle"));

const REGIONS: ToneCascaderOption[] = [
  {
    value: "apac",
    label: "Asia Pacific",
    icon: "globe",
    children: [
      {
        value: "hkg",
        label: "Hong Kong",
        children: [
          { value: "hkg-01", label: "Hong Kong Island" },
          { value: "hkg-02", label: "Kowloon" },
        ],
      },
      {
        value: "sin",
        label: "Singapore",
        children: [{ value: "sin-01", label: "Marina Bay" }],
      },
      {
        value: "tyo",
        label: "Tokyo",
        disabled: true,
        children: [{ value: "tyo-01", label: "Shibuya" }],
      },
    ],
  },
  {
    value: "eu",
    label: "Europe",
    icon: "compass",
    children: [
      {
        value: "fra",
        label: "Frankfurt",
        children: [{ value: "fra-01", label: "Bankenviertel" }],
      },
      { value: "lon", label: "London" },
    ],
  },
  { value: "latam", label: "Latin America", icon: "zap" },
];

const REGIONS_ZH: ToneCascaderOption[] = [
  {
    value: "apac",
    label: "亚太",
    children: [
      {
        value: "hkg",
        label: "香港",
        children: [
          { value: "hkg-01", label: "香港岛" },
          { value: "hkg-02", label: "九龙" },
        ],
      },
      {
        value: "sin",
        label: "新加坡",
        children: [{ value: "sin-01", label: "滨海湾" }],
      },
    ],
  },
  {
    value: "eu",
    label: "欧洲",
    children: [
      { value: "fra", label: "法兰克福", children: [{ value: "fra-01", label: "银行区" }] },
      { value: "lon", label: "伦敦" },
    ],
  },
  { value: "latam", label: "拉丁美洲" },
];

/**
 * Gallery demo for `cascader` (ToneCascader): a controlled region finder
 * showing the hairline multi-column panel, a changeOnSelect picker, a hover
 * expand picker and a forced mobile bottom sheet with a live status line.
 * `initialOpen` opens the main picker for shots.
 */
export function CascaderDemo(props: { initialOpen?: boolean } = {}) {
  const locale = signal<"en" | "zh">("en");
  const main = signal<string[]>(["apac", "hkg", "hkg-01"]);
  const change = signal<string[]>(["eu", "fra", "fra-01"]);
  const hover = signal<string[]>(["apac", "sin", "sin-01"]);
  const sheet = signal<string[]>(["apac", "hkg", "hkg-01"]);
  const open = signal(!!props.initialOpen);
  const last = signal(props.initialOpen ? "Region open" : "none");
  const zh = (): boolean => locale() === "zh";
  const t = (zhText: string, enText: string): string => (zh() ? zhText : enText);
  const options = (): ToneCascaderOption[] => (zh() ? REGIONS_ZH : REGIONS);
  const lastLabel = (path: string[]): string => {
    const trail = resolveCascaderPathOptions<ToneCascaderOption>(options(), path);
    return trail.length > 0 ? trail[trail.length - 1]!.label : t("未选择", "Not set");
  };

  return (
    <View testID="demo-cas" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 700, gap: 12 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <View style={{ gap: 2 }}>
            <Text testID="demo-cas-caption" style={{ fontSize: 13, fontWeight: 600, color: ink() }}>
              {t("区域选择", "Region finder")}
            </Text>
            <Text style={{ fontSize: 12, color: muted() }}>
              {t("受控值 · 多列细线面板 · 叶子提交", "Controlled · hairline columns · leaf commit")}
            </Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <ToneButton
              testID="demo-cas-locale"
              size="xs"
              variant="ghost"
              label={zh() ? "Locale: zh" : "Locale: en"}
              onPress={() => {
                const next = zh() ? "en" : "zh";
                locale.set(next);
                last.set(next === "zh" ? "语言：中文" : "Locale: en");
              }}
            />
            <ToneButton
              testID="demo-cas-toggle"
              size="xs"
              variant="ghost"
              label={t("打开面板", "Open panel")}
              onPress={() => {
                if (!open()) {
                  open.set(true);
                  last.set(t("面板已打开", "Region open"));
                }
              }}
            />
          </View>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, alignItems: "flex-start" }}>
          <View style={{ width: 320 }}>
            <ToneCascader
              testID="demo-cas-main"
              label={t("部署区域", "Deploy region")}
              required
              description={t("选择云资源所在区域", "Pick where your resources live")}
              placeholder={t("请选择区域", "Select a region")}
              options={options()}
              open={open()}
              locale={locale()}
              value={main()}
              onOpenChange={(event) => {
                open.set(event.open);
                if (event.open) {
                  last.set(t("面板已打开", "Region open"));
                }
              }}
              onChange={(path, opts) => {
                main.set(path);
                last.set(`${t("已选择", "Picked")} ${opts.map((o) => o.label).join(" / ")}`);
              }}
            />
          </View>
          <View style={{ width: 320 }}>
            <ToneCascader
              testID="demo-cas-change"
              label={t("可提交中间级", "Change on select")}
              options={options()}
              changeOnSelect
              locale={locale()}
              value={change()}
              onChange={(path, opts) => {
                change.set(path);
                last.set(`${t("已选择", "Picked")} ${opts.map((o) => o.label).join(" / ")}`);
              }}
            />
          </View>
          <View style={{ width: 320 }}>
            <ToneCascader
              testID="demo-cas-hover"
              label={t("悬停展开", "Hover expand")}
              options={options()}
              expandTrigger="hover"
              locale={locale()}
              value={hover()}
              onChange={(path, opts) => {
                hover.set(path);
                last.set(`${t("已选择", "Picked")} ${opts.map((o) => o.label).join(" / ")}`);
              }}
            />
          </View>
          <View style={{ width: 320 }}>
            <ToneCascader
              testID="demo-cas-sheet"
              label={t("底部抽屉", "Bottom sheet")}
              options={options()}
              forceMobileSheet
              locale={locale()}
              value={sheet()}
              onChange={(path, opts) => {
                sheet.set(path);
                last.set(`${t("已选择", "Picked")} ${opts.map((o) => o.label).join(" / ")}`);
              }}
            />
          </View>
        </View>
      </View>
      <View
        testID="demo-cas-status-row"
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
        <Text testID="demo-cas-status" style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}>
          {`${zh() ? "zh" : "en"} · ${lastLabel(main())} · ${lastLabel(change())} · ${lastLabel(hover())}`}
        </Text>
        <Text testID="demo-cas-last" style={{ fontSize: 12, fontWeight: 500, color: ink(), flexShrink: 0, numberOfLines: 1 }}>
          {last()}
        </Text>
      </View>
    </View>
  );
}
