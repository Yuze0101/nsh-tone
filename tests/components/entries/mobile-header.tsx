import { mount, Scroll, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneMobileHeader } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const surface = () => String(token("tone-bg-surface"));
const subtle = () => String(token("tone-bg-subtle"));
const bg = () => String(token("tone-bg"));

export function MobileHeaderFixture() {
  const log = signal("none");
  const locale = signal<"en" | "zh">("en");
  const saved = signal(false);
  const zh = (): boolean => locale() === "zh";
  const rows = ["Hong Kong · docs-sync", "Tokyo · search-index", "Singapore · auth-service", "Frankfurt · billing", "San Jose · telemetry", "London · gateway", "Paris · edge", "Sydney · cache", "Toronto · auth", "Mumbai · queue", "Seoul · media", "Osaka · logs"];
  return (
    <View testID="mh-root" style={{ flex: 1, padding: 20, gap: 16, backgroundColor: bg(), alignItems: "flex-start" }}>
      <Text testID="mh-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Mobile header fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Text testID="mh-locale" role="button" focusable onPress={() => locale.set(zh() ? "en" : "zh")}>Locale</Text>
        <Text testID="mh-reset" role="button" focusable onPress={() => { log.set("none"); saved.set(false); }}>Reset</Text>
      </View>
      <Text testID="mh-log" style={{ fontSize: 12, color: muted() }}>{`log:${log()}`}</Text>

      {/* Scrollable phone frame with sticky centred header */}
      <View testID="mh-frame" style={{ width: 340, height: 260, borderRadius: 22, borderWidth: 1, borderColor: String(token("tone-border-strong")), overflow: "hidden", backgroundColor: bg() }}>
        <Scroll testID="mh-scroll" scrollbar={false} bounces={false} style={{ height: 260 }}>
          <View>
            <ToneMobileHeader
              testID="mh-center"
              locale={locale()}
              title={zh() ? "节点监控" : "Edge Nodes"}
              subtitle="Global throughput"
              onBack={() => log.set("back")}
              right={
                <ToneButton
                  testID="mh-right"
                  variant="ghost"
                  size="sm"
                  label={saved() ? (zh() ? "已保存" : "Saved") : zh() ? "完成" : "Done"}
                  onPress={() => { saved.set(!saved()); log.set(`done:${saved()}`); }}
                />
              }
            />
            <View style={{ padding: 12, gap: 8 }}>
              <View style={{ borderRadius: 16, backgroundColor: subtle(), padding: 14 }}>
                <Text style={{ fontSize: 14, color: ink() }}>Global throughput</Text>
                <Text style={{ fontSize: 20, fontWeight: 600, color: ink() }}>148.9k req/s</Text>
              </View>
              {rows.map((row) => (
                <View style={{ height: 40, borderRadius: 10, backgroundColor: surface(), paddingHorizontal: 12, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 13, color: ink() }}>{row}</Text>
                </View>
              ))}
            </View>
          </View>
        </Scroll>
      </View>

      {/* Left-aligned, title clickable, no back (no left slot) */}
      <View testID="mh-left-wrap" style={{ width: 340 }}>
        <ToneMobileHeader
          testID="mh-left"
          title="Workspace"
          subtitle="12 nodes"
          onTitleClick={() => log.set("title")}
        />
      </View>

      {/* Explicit align center without left slot; left slot provided; bordered false; non sticky */}
      <View testID="mh-plain-wrap" style={{ width: 340 }}>
        <ToneMobileHeader
          testID="mh-plain"
          title="Center title"
          left={<ToneButton testID="mh-left-btn" variant="ghost" size="sm" label="Menu" onPress={() => log.set("menu")} />}
          right={<Text testID="mh-right-text" style={{ fontSize: 12, color: muted() }}>R</Text>}
        />
      </View>
      <View testID="mh-bare-wrap" style={{ width: 340 }}>
        <ToneMobileHeader testID="mh-bare" title="Bare" align="center" bordered={false} sticky={false} />
      </View>
      <View testID="mh-safe-wrap" style={{ width: 340 }}>
        <ToneMobileHeader testID="mh-safe" title="Safe" safeTop backLabel="Go back" onBack={() => log.set("safe-back")} />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <MobileHeaderFixture />
  </Window>
));
