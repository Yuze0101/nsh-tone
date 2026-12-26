import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneFloatingDock, type ToneFloatingDockItem, toneFontFamily } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const subtle = () => String(token("tone-bg-subtle"));
const surface = () => String(token("tone-bg-surface"));
const secondary = () => String(token("tone-ink-secondary"));
const bg = () => String(token("tone-bg"));

const PAGES: Record<string, { title: string; lines: string[] }> = {
  home: { title: "Edge Overview", lines: ["Hong Kong · 18 ms", "Tokyo · 24 ms", "Singapore · 29 ms"] },
  explore: { title: "Latency Budget", lines: ["DNS · 3 ms", "TLS · 9 ms", "Edge · 8 ms"] },
  alerts: { title: "Alerts", lines: ["Release 1.0 deployed", "Latency alert resolved", "Weekly digest ready"] },
};

export function FloatingDockDemo() {
  const active = signal("home");
  const locale = signal<"en" | "zh">("en");
  const labels = signal(true);
  const shanghai = signal(false);
  const query = signal("");
  const open = signal(false);
  const log = signal("none");
  const zh = (): boolean => locale() === "zh";
  const items = (): ToneFloatingDockItem[] => [
    { id: "home", label: zh() ? "首页" : "Home", icon: "house" },
    { id: "explore", label: zh() ? "发现" : "Explore", icon: "compass" },
    { id: "alerts", label: zh() ? "通知" : "Alerts", icon: "bell", badge: shanghai() ? 5 : true },
  ];
  const page = () => PAGES[active()]!;
  const statusLine = (): string => `${locale()} · active:${active()} · labels:${labels()} · search:${open()} · query:${query()} · log:${log()}`;

  return (
    <View testID="demo-fdock" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 448, gap: 12, alignItems: "center" }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <ToneButton
            testID="demo-fdock-labels"
            size="xs"
            variant="secondary"
            label={labels() ? (zh() ? "标签：开" : "Labels: on") : zh() ? "标签：关" : "Labels: off"}
            onPress={() => {
              labels.set(!labels());
              log.set(`labels:${labels()}`);
            }}
          />
          <ToneButton
            testID="demo-fdock-badge"
            size="xs"
            variant="secondary"
            label={shanghai() ? (zh() ? "角标：数字" : "Badge: count") : zh() ? "角标：圆点" : "Badge: dot"}
            onPress={() => {
              shanghai.set(!shanghai());
              log.set(`badge:${shanghai() ? "count" : "dot"}`);
            }}
          />
          <ToneButton
            testID="demo-fdock-locale"
            size="xs"
            variant="secondary"
            label={zh() ? "Locale: zh" : "Locale: en"}
            onPress={() => {
              locale.set(zh() ? "en" : "zh");
              log.set("locale");
            }}
          />
          <ToneButton
            testID="demo-fdock-reset"
            size="xs"
            variant="ghost"
            label={zh() ? "重置" : "Reset"}
            onPress={() => {
              active.set("home");
              query.set("");
              open.set(false);
              log.set("none");
            }}
          />
        </View>

        <View
          testID="demo-fdock-stage"
          style={{
            width: "100%",
            height: 282,
            borderRadius: 26,
            backgroundColor: bg(),
            overflow: "hidden",
            justifyContent: "space-between",
            padding: 14,
          }}
        >
          <View style={{ gap: 8 }}>
            <View style={{ borderRadius: 18, backgroundColor: subtle(), padding: 14, gap: 2 }}>
              <Text testID="demo-fdock-page" style={{ fontSize: 17, fontWeight: 600, color: ink(), fontFamily: toneFontFamily("system") }}>
                {page().title}
              </Text>
              <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
                {zh() ? "全球吞吐 · 148.9k req/s" : "Global throughput · 148.9k req/s"}
              </Text>
            </View>
            <View style={{ gap: 6 }}>
              {page().lines.map((line) => (
                <View style={{ borderRadius: 10, backgroundColor: surface(), paddingHorizontal: 12, paddingVertical: 7 }}>
                  <Text style={{ fontSize: 12, color: secondary(), fontFamily: toneFontFamily("system", "mono") }}>{line}</Text>
                </View>
              ))}
            </View>
          </View>

          <View testID="demo-fdock-dockrow" style={{ alignItems: "center", height: 72, justifyContent: "flex-end" }}>
            <ToneFloatingDock
              testID="demo-fdock-bar"
              items={items()}
              activeId={active()}
              onChange={(id) => {
                active.set(id);
                log.set(`tab:${id}`);
              }}
              locale={locale()}
              showLabels={labels()}
              searchable
              searchOpen={open()}
              onSearchOpenChange={(next) => {
                open.set(next);
                log.set(`search:${next ? "open" : "close"}`);
              }}
              searchValue={query()}
              onSearchChange={(next) => query.set(next)}
              ariaLabel={zh() ? "主导航" : "Dock navigation"}
            />
          </View>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text testID="demo-fdock-caption" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {zh() ? "浮动玻璃胶囊坞 · 激活纸面胶囊 · 角标 · 变形搜索胶囊" : "Floating glass capsule dock · active pill · badges · morphing search capsule"}
          </Text>
          <Text testID="demo-fdock-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {statusLine()}
          </Text>
        </View>
      </View>
    </View>
  );
}
