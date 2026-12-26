import { Scroll, signal, Text, token, View } from "nsh";
import { ToneBottomTabBar, type ToneBottomTabItem, ToneButton, toneFontFamily } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const subtle = () => String(token("tone-bg-subtle"));
const surface = () => String(token("tone-bg-surface"));
const bg = () => String(token("tone-bg"));
const strong = () => String(token("tone-border-strong"));
const mono = () => toneFontFamily("system", "mono");

const PAGES: Record<string, { title: string; lines: Array<[string, string]> }> = {
  home: {
    title: "Edge Overview",
    lines: [
      ["Edge Nodes", "12 online"],
      ["Throughput", "148.9k req/s"],
      ["P95 latency", "24 ms"],
      ["Release", "1.0 · live"],
    ],
  },
  explore: {
    title: "Latency Budget",
    lines: [
      ["DNS", "3 ms"],
      ["TLS", "9 ms"],
      ["Edge", "8 ms"],
      ["Origin", "4 ms"],
    ],
  },
  inbox: {
    title: "Inbox",
    lines: [
      ["Release 1.0", "deployed"],
      ["Latency alert", "resolved"],
      ["Weekly digest", "87 assets"],
      ["Invite", "pending"],
    ],
  },
  me: {
    title: "Account",
    lines: [
      ["Workspace", "Infra · Pro"],
      ["Seats", "8 of 10"],
      ["Region", "Frankfurt"],
      ["Plan", "Team"],
    ],
  },
};

export function BottomTabBarDemo() {
  const active = signal("home");
  const locale = signal<"en" | "zh">("en");
  const unread = signal(12);
  const log = signal("none");
  const zh = (): boolean => locale() === "zh";
  const page = () => PAGES[active()]!;
  const items = (): ToneBottomTabItem[] => [
    { id: "home", label: zh() ? "首页" : "Home", icon: "house" },
    { id: "explore", label: zh() ? "发现" : "Explore", icon: "compass", badge: true },
    { id: "inbox", label: zh() ? "消息" : "Inbox", icon: "message-square", badge: unread() },
    { id: "me", label: zh() ? "我的" : "Me", icon: "user" },
  ];
  const titleOf = (id: string): string => {
    const t = PAGES[id]!.title;
    if (!zh()) return t;
    return ({ home: "边缘总览", explore: "延迟预算", inbox: "消息", me: "账户" } as Record<string, string>)[id] ?? t;
  };
  const lineOf = (line: [string, string]): [string, string] => {
    if (!zh()) return line;
    const map: Record<string, string> = {
      "Edge Nodes": "边缘节点", Throughput: "吞吐", "P95 latency": "P95 延迟", Release: "版本",
      DNS: "DNS", TLS: "TLS", Edge: "边缘", Origin: "源站",
      Inbox: "收件箱", "Release 1.0": "发布 1.0", "Latency alert": "延迟告警", "Weekly digest": "每周摘要", Invite: "邀请",
      Workspace: "工作区", Seats: "席位", Region: "区域", Plan: "套餐", Account: "账户",
    };
    return [map[line[0]] ?? line[0], line[1]];
  };

  return (
    <View testID="demo-btb" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 448, gap: 12, alignItems: "center" }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <ToneButton
            testID="demo-btb-locale"
            size="xs"
            variant="secondary"
            label={zh() ? "Locale: zh" : "Locale: en"}
            onPress={() => {
              locale.set(zh() ? "en" : "zh");
              log.set("locale");
            }}
          />
          <ToneButton
            testID="demo-btb-badge"
            size="xs"
            variant="secondary"
            label={zh() ? `消息角标：${unread()}` : `Inbox badge: ${unread()}`}
            onPress={() => {
              unread.set(unread() === 12 ? 150 : unread() === 150 ? 0 : 12);
              log.set(`badge:${unread()}`);
            }}
          />
          <ToneButton
            testID="demo-btb-reset"
            size="xs"
            variant="ghost"
            label={zh() ? "重置" : "Reset"}
            onPress={() => {
              active.set("home");
              unread.set(12);
              log.set("none");
            }}
          />
        </View>

        <View
          testID="demo-btb-phone"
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
          <Scroll testID="demo-btb-scroll" bounces={false} style={{ height: 298 }}>
            <View>
              <View style={{ padding: 12, gap: 8 }}>
                <Text testID="demo-btb-page-title" style={{ fontSize: 17, fontWeight: 600, color: ink(), fontFamily: toneFontFamily("system") }}>
                  {titleOf(active())}
                </Text>
                <View style={{ borderRadius: 16, backgroundColor: subtle(), padding: 12, gap: 2 }}>
                  <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
                    {zh() ? "全球吞吐" : "Global Throughput"}
                  </Text>
                  <Text style={{ fontSize: 20, fontWeight: 600, color: ink(), fontFamily: toneFontFamily("system") }}>
                    148.9k req/s
                  </Text>
                </View>
                {page().lines.map((line) => (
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
                    <Text style={{ fontSize: 13, color: ink(), fontFamily: mono() }}>{lineOf(line)[0]}</Text>
                    <Text style={{ fontSize: 13, color: muted(), fontFamily: mono() }}>{lineOf(line)[1]}</Text>
                  </View>
                ))}
              </View>
              <ToneBottomTabBar
                testID="demo-btb-bar"
                items={items()}
                activeId={active()}
                onChange={(id) => {
                  active.set(id);
                  log.set(`tab:${id}`);
                }}
                locale={locale()}
              />
            </View>
          </Scroll>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text testID="demo-btb-caption" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {zh() ? "悬浮胶囊底栏 · 激活纸面胶囊 · 角标圆点/计数 · 吸底不遮内容" : "Floating glass capsule · traveling paper pill · dot & count badges · sticky dock"}
          </Text>
          <Text testID="demo-btb-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {`${locale()} · active:${active()} · unread:${unread()} · log:${log()}`}
          </Text>
        </View>
      </View>
    </View>
  );
}
