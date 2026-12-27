import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneDesktopTitlebar,
  ToneIcon,
  toneFontFamily,
} from "nsh-tone";

const bg = () => String(token("tone-bg"));
const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const subtle = () => String(token("tone-bg-subtle"));

export function DesktopTitlebarFixture() {
  const log = signal("none");
  const push = (entry: string) => log.set(log() === "none" ? entry : `${log()}|${entry}`);
  const focused = signal(true);
  const locale = signal("en");
  const width = signal(900);
  const platform = signal<"macos" | "windows" | "none">("macos");
  const nativeLights = signal(true);
  const title = signal<string | undefined>("Tone Studio");
  const subtitle = signal<string | undefined>("main");
  const searchPlaceholder = signal<string | undefined>("Search files, components, commands...");
  const shortcut = signal("⌘K");

  return (
    <View testID="dt-root" style={{ flex: 1, gap: 18, backgroundColor: bg() }}>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap", padding: 10 }}>
        <ToneButton testID="dt-focus-toggle" size="xs" variant="ghost" label="Focus" onPress={() => focused.set(!focused())} />
        <ToneButton testID="dt-locale-toggle" size="xs" variant="ghost" label="Locale" onPress={() => locale.set(locale() === "en" ? "zh-CN" : "en")} />
        <ToneButton testID="dt-width-toggle" size="xs" variant="ghost" label="Wide" onPress={() => width.set(width() === 900 ? 500 : 900)} />
        <ToneButton testID="dt-platform-toggle" size="xs" variant="ghost" label="Platform" onPress={() => platform.set(platform() === "macos" ? "windows" : platform() === "windows" ? "none" : "macos")} />
        <ToneButton testID="dt-native-toggle" size="xs" variant="ghost" label="Native" onPress={() => nativeLights.set(!nativeLights())} />
        <ToneButton testID="dt-title-toggle" size="xs" variant="ghost" label="Title" onPress={() => { title.set(title() === undefined ? "Tone Studio" : undefined); subtitle.set(subtitle() === undefined ? "main" : undefined); }} />
        <ToneButton testID="dt-search-toggle" size="xs" variant="ghost" label="Search" onPress={() => searchPlaceholder.set(searchPlaceholder() === undefined ? "Search files, components, commands..." : undefined)} />
        <ToneButton testID="dt-shortcut-toggle" size="xs" variant="ghost" label="Shortcut" onPress={() => shortcut.set(shortcut() === "⌘K" ? "⌘P" : "⌘K")} />
      </View>
      <Text testID="dt-log" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>{log()}</Text>

      {/* 1. Main macOS titlebar (native spacer) in a window-like shell. */}
      <View testID="dt-main-shell" style={{ width: width(), borderRadius: 14, borderWidth: 1, borderColor: String(token("tone-border")), overflow: "hidden", backgroundColor: bg() }}>
        <ToneDesktopTitlebar
          testID="dt-main"
          title={title()}
          subtitle={subtitle()}
          platform={platform()}
          nativeTrafficLights={nativeLights()}
          focused={focused()}
          locale={locale()}
          viewportWidth={width()}
          searchPlaceholder={searchPlaceholder()}
          searchShortcut={shortcut()}
          onSearchClick={() => push("search")}
          onMinimize={() => push("min")}
          onMaximize={() => push("max")}
          onClose={() => push("close")}
          left={<ToneButton testID="dt-left-btn" size="xs" variant="ghost" label="Back" onPress={() => push("left")} />}
          right={<ToneButton testID="dt-right-btn" size="xs" variant="ghost" label="Share" onPress={() => push("right")} />}
        />
        <View style={{ height: 60, backgroundColor: bg() }} />
      </View>

      {/* 2. Simulated traffic lights (nativeTrafficLights=false), fixed wide. */}
      <View testID="dt-sim-shell" style={{ width: 640, borderRadius: 14, borderWidth: 1, borderColor: String(token("tone-border")), overflow: "hidden", backgroundColor: bg() }}>
        <ToneDesktopTitlebar
          testID="dt-sim"
          title="Tone Studio"
          subtitle="main"
          nativeTrafficLights={false}
          viewportWidth={640}
          searchPlaceholder="Search files, components, commands..."
          searchShortcut="⌘P"
          onSearchClick={() => push("sim-search")}
          focused={focused()}
          locale={locale()}
        />
        <View style={{ height: 40 }} />
      </View>

      {/* 3. Windows titlebar with controls. */}
      <View testID="dt-win-shell" style={{ width: 640, borderRadius: 14, borderWidth: 1, borderColor: String(token("tone-border")), overflow: "hidden", backgroundColor: bg() }}>
        <ToneDesktopTitlebar
          testID="dt-win"
          title="Tone Studio"
          subtitle="main"
          platform="windows"
          viewportWidth={640}
          searchPlaceholder="Search files, components, commands..."
          searchShortcut="Ctrl+K"
          onSearchClick={() => push("win-search")}
          onMinimize={() => push("win-min")}
          onMaximize={() => push("win-max")}
          onClose={() => push("win-close")}
          locale={locale()}
        />
        <View style={{ height: 40 }} />
      </View>

      {/* 4. Platform none, narrow (500pt): subtitle and shortcut hidden. */}
      <View testID="dt-none-shell" style={{ width: 500, borderRadius: 14, borderWidth: 1, borderColor: String(token("tone-border")), overflow: "hidden", backgroundColor: bg() }}>
        <ToneDesktopTitlebar
          testID="dt-none"
          title="Tone Studio"
          subtitle="main"
          platform="none"
          viewportWidth={500}
          searchPlaceholder="Search files, components, commands..."
          searchShortcut="⌘K"
          right={<ToneButton testID="dt-none-right-btn" size="xs" variant="ghost" label="Share" onPress={() => push("none-right")} />}
        />
        <View style={{ height: 40 }} />
      </View>

      {/* 5. Title only, no search. */}
      <View testID="dt-bare-shell" style={{ width: 480, borderRadius: 14, borderWidth: 1, borderColor: String(token("tone-border")), overflow: "hidden", backgroundColor: bg() }}>
        <ToneDesktopTitlebar testID="dt-bare" title="Notes" platform="none" viewportWidth={480} />
        <View style={{ height: 24, backgroundColor: subtle() }} />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <DesktopTitlebarFixture />
  </Window>
));
