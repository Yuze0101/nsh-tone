import { Scroll, signal, Text, token, View } from "nsh";
import { ToneButton, ToneIcon, ToneMobileHeader, toneFontFamily } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const subtle = () => String(token("tone-bg-subtle"));
const surface = () => String(token("tone-bg-surface"));
const bg = () => String(token("tone-bg"));
const strong = () => String(token("tone-border-strong"));
const primary = () => String(token("tone-primary"));
const onPrimary = () => String(token("tone-ink-on-primary"));
const mono = () => toneFontFamily("system", "mono");

const ROWS = [
  { name: "Hong Kong · docs-sync", ms: "18 ms" },
  { name: "Tokyo · search-index", ms: "24 ms" },
  { name: "Singapore · auth-service", ms: "29 ms" },
  { name: "Frankfurt · billing", ms: "31 ms" },
  { name: "San Jose · telemetry", ms: "34 ms" },
  { name: "London · gateway", ms: "37 ms" },
  { name: "Paris · edge-cache", ms: "41 ms" },
  { name: "Sydney · media", ms: "46 ms" },
];

export function MobileHeaderDemo() {
  const locale = signal<"en" | "zh">("en");
  const saved = signal(false);
  const workspace = signal(0);
  const log = signal("none");
  const zh = (): boolean => locale() === "zh";
  const titles = ["Edge Nodes", "Workspace", "Room · Infra"];
  const title = (): string => (zh() ? ["节点监控", "工作区", "房间 · 基础设施"][workspace()]! : titles[workspace()]!);
  const statusLine = (): string => `${locale()} · saved:${saved()} · log:${log()}`;

  return (
    <View testID="demo-mh" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 448, gap: 12, alignItems: "center" }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <ToneButton
            testID="demo-mh-locale"
            size="xs"
            variant="secondary"
            label={zh() ? "Locale: zh" : "Locale: en"}
            onPress={() => {
              locale.set(zh() ? "en" : "zh");
              log.set("locale");
            }}
          />
          <ToneButton
            testID="demo-mh-reset"
            size="xs"
            variant="ghost"
            label={zh() ? "重置" : "Reset"}
            onPress={() => {
              saved.set(false);
              workspace.set(0);
              log.set("none");
            }}
          />
        </View>

        <View
          testID="demo-mh-phone"
          style={{
            width: "100%",
            maxWidth: 360,
            height: 300,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: strong(),
            overflow: "hidden",
            backgroundColor: bg(),
          }}
        >
          <Scroll testID="demo-mh-scroll" bounces={false} style={{ height: 298 }}>
            <View>
              <ToneMobileHeader
                testID="demo-mh-header"
                locale={locale()}
                title={title()}
                subtitle={zh() ? "全球吞吐" : "Global throughput"}
                onBack={() => log.set("back")}
                onTitleClick={() => {
                  workspace.set((workspace() + 1) % 3);
                  log.set(`workspace:${workspace()}`);
                }}
                right={
                  <ToneButton
                    testID="demo-mh-done"
                    variant="ghost"
                    size="sm"
                    label={saved() ? (zh() ? "已保存" : "Saved") : zh() ? "完成" : "Done"}
                    onPress={() => {
                      saved.set(!saved());
                      log.set(`done:${saved()}`);
                    }}
                  />
                }
              />
              <View style={{ padding: 12, gap: 8 }}>
                <View testID="demo-mh-hero" style={{ borderRadius: 16, backgroundColor: primary(), padding: 14, gap: 2 }}>
                  <Text style={{ fontSize: 13, color: onPrimary(), opacity: 0.8, fontFamily: toneFontFamily("system") }}>
                    {zh() ? "全球吞吐" : "Global Throughput"}
                  </Text>
                  <Text style={{ fontSize: 20, fontWeight: 600, color: onPrimary(), fontFamily: toneFontFamily("system") }}>
                    148.9k req/s
                  </Text>
                </View>
                {ROWS.map((row) => (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      borderRadius: 10,
                      backgroundColor: surface(),
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                    }}
                  >
                    <Text style={{ fontSize: 13, color: ink(), fontFamily: mono() }}>{row.name}</Text>
                    <Text style={{ fontSize: 13, color: muted(), fontFamily: mono() }}>{row.ms}</Text>
                  </View>
                ))}
              </View>
            </View>
          </Scroll>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text testID="demo-mh-caption" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {zh() ? "吸顶玻璃栏 · 返回按钮 · 可点击标题 · 右侧操作" : "Sticky glass bar · back button · pressable title · trailing action"}
          </Text>
          <Text testID="demo-mh-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {statusLine()}
          </Text>
        </View>
      </View>
    </View>
  );
}
