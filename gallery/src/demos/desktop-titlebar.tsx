import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneDesktopTitlebar, toneFontFamily, type DesktopTitlebarPlatform } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const sidebar = () => String(token("tone-bg-sidebar"));
const bg = () => String(token("tone-bg"));
const borderSubtle = () => String(token("tone-border-subtle"));

/**
 * Gallery demo for `desktop-titlebar` (ToneDesktopTitlebar): a Tone Studio
 * editor window card whose macOS glass-bar titlebar carries the Back /
 * Share nodes, the "Tone Studio" / "main" title block and the centre command
 * search trigger; toggles switch platform (macOS native / simulated dots /
 * Windows / none), focus, locale and title, and search presses report in the
 * editor status. `initialSearch` marks the search as triggered for shots.
 */
export function DesktopTitlebarDemo(props: { initialSearch?: boolean } = {}) {
  const locale = signal<"en" | "zh">("en");
  const focused = signal(true);
  const platform = signal<DesktopTitlebarPlatform>("macos");
  const nativeLights = signal(true);
  const searched = signal(!!props.initialSearch);
  const last = signal("none");
  const sidebarPick = signal("glass.tsx");
  const zh = (): boolean => locale() === "zh";
  const t = (zhText: string, enText: string): string => (zh() ? zhText : enText);
  const record = (entry: string) => last.set(entry);
  const cycle = () => {
    const p = platform();
    platform.set(p === "macos" ? "windows" : p === "windows" ? "none" : "macos");
    record(`platform:${platform()}`);
  };
  const files = (): string[] => ["glass.tsx", "fluid.tsx", "mobile.tsx", "titlebar.tsx"];
  const lines: Record<string, string> = {
    "glass.tsx": "export const tones = glassTiers;",
    "fluid.tsx": "export const tray = fluidTray();",
    "mobile.tsx": "export const dock = floatingDock();",
    "titlebar.tsx": "export const appTitle = \"Tone Studio\";",
  };

  return (
    <View testID="demo-dt" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 700, gap: 12, alignItems: "center" }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <ToneButton testID="demo-dt-platform" size="xs" variant="secondary" label={`Platform: ${platform()}`} onPress={cycle} />
          <ToneButton testID="demo-dt-native" size="xs" variant="secondary" label={nativeLights() ? "Native lights: on" : "Simulated dots"} onPress={() => nativeLights.set(!nativeLights())} />
          <ToneButton testID="demo-dt-focus" size="xs" variant="ghost" label={focused() ? "Focused" : "Unfocused"} onPress={() => { focused.set(!focused()); record(`focused:${focused()}`); }} />
          <ToneButton testID="demo-dt-locale" size="xs" variant="ghost" label={zh() ? "Locale: zh" : "Locale: en"} onPress={() => locale.set(zh() ? "en" : "zh")} />
        </View>

        <View
          testID="demo-dt-window"
          style={{
            width: 700,
            borderRadius: 14,
            borderCurve: "continuous",
            borderWidth: 1,
            borderColor: String(token("tone-border")),
            overflow: "hidden",
            backgroundColor: bg(),
          }}
        >
          <ToneDesktopTitlebar
            testID="demo-dt-bar"
            title="Tone Studio"
            subtitle="main"
            platform={platform()}
            nativeTrafficLights={nativeLights()}
            focused={focused()}
            locale={locale() === "zh" ? "zh-CN" : "en"}
            viewportWidth={700}
            searchPlaceholder={t("搜索文件、组件或命令...", "Search files, components, commands...")}
            searchShortcut="⌘P"
            onSearchClick={() => { searched.set(true); record("search"); }}
            left={<ToneButton testID="demo-dt-back" size="xs" variant="ghost" icon="arrow-left" label={t("返回", "Back")} onPress={() => { searched.set(false); record("back"); }} />}
            right={
              <ToneButton
                testID="demo-dt-share"
                size="xs"
                variant="ghost"
                label={t("分享", "Share")}
                onPress={() => record("share")}
              />
            }
            onMinimize={() => record("minimize")}
            onMaximize={() => record("maximize")}
            onClose={() => record("close")}
          />
          <View testID="demo-dt-body" style={{ flexDirection: "row", height: 168, borderTopWidth: 1, borderTopColor: borderSubtle() }}>
            <View testID="demo-dt-sidebar" style={{ width: 200, padding: 12, gap: 4, backgroundColor: sidebar(), borderRightWidth: 1, borderRightColor: borderSubtle() }}>
              <Text style={{ fontSize: 13, fontWeight: 500, color: ink(), fontFamily: toneFontFamily("system", "mono") }}>
                ▾ modules/
              </Text>
              <Each of={files()} key={(name: string) => name}>
                {(name) => (
                  <View
                    testID={`demo-dt-file-${name()}`}
                    onPress={() => { sidebarPick.set(name()); record(`file:${name()}`); }}
                    style={{ paddingStart: 12, paddingVertical: 2 }}
                  >
                    <Text style={{ fontSize: 13, color: sidebarPick() === name() ? ink() : muted(), fontFamily: toneFontFamily("system", "mono") }}>
                      {name()}
                    </Text>
                  </View>
                )}
              </Each>
            </View>
            <View testID="demo-dt-editor" style={{ flexGrow: 1, flexShrink: 1, padding: 16, justifyContent: "space-between", backgroundColor: bg() }}>
              <Text testID="demo-dt-code" style={{ fontSize: 13, color: secondary(), fontFamily: toneFontFamily("system", "mono") }}>
                {searched() ? t("✓ 已触发全局命令搜索（⌘P）", "✓ Quick command palette triggered (⌘P)") : lines[sidebarPick()] ?? ""}
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system", "mono") }}>UTF-8 · TSX</Text>
                <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system", "mono") }}>Ln 12, Col 4</Text>
              </View>
            </View>
          </View>
        </View>

        <Text testID="demo-dt-caption" style={{ width: "100%", maxWidth: 700, fontSize: 13, color: secondary(), fontFamily: toneFontFamily("system") }}>
          {t("玻璃栏标题栏 · 红绿灯/窗口控制 · 标题与副标题 · 命令搜索触发器", "Glass-bar titlebar · traffic lights / window controls · title and subtitle · command search trigger")}
        </Text>
        <Text testID="demo-dt-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
          {`${locale()} · platform:${platform()} · focused:${focused()} · searched:${searched()} · last:${last()}`}
        </Text>
      </View>
    </View>
  );
}
