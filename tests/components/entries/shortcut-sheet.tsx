import { colorScheme, context, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneInput,
  ToneKbd,
  ToneShortcutProvider,
  ToneShortcutSheet,
  useToneShortcut,
  useToneShortcutRegistry,
  type ToneShortcutExtra,
} from "nsh-tone";

function append(current: string, entry: string): string {
  return current === "none" ? entry : `${current}|${entry}`;
}

const FixtureLogContext = context<{ add: (entry: string) => void; opens: (entry: string) => void } | null>(null);

function ShortcutSheetInner() {
  const shared = FixtureLogContext();
  const add = (entry: string) => shared?.add(entry);
  const logText = signal("none");
  const opensText = signal("none");
  const addLogged = (entry: string) => {
    add(entry);
    logText.set(append(logText(), entry));
  };
  const count = signal("0");
  const locale = signal("en");
  const macOpen = signal(false);
  const inputValue = signal("");

  useToneShortcut({
    id: "search",
    keys: "mod+k",
    label: "Quick search",
    group: "Navigation",
    handler: () => addLogged("search"),
  });
  useToneShortcut({
    id: "sidebar",
    keys: "mod+b",
    label: "Toggle sidebar",
    group: "Layout",
    handler: () => addLogged("sidebar"),
  });
  useToneShortcut({
    id: "go-components",
    keys: "g c",
    label: "Go to components",
    group: "Navigation",
    handler: () => addLogged("go-components"),
  });
  useToneShortcut({
    id: "theme",
    keys: "t",
    label: "Cycle theme",
    group: "Appearance",
    handler: () => addLogged("theme"),
  });
  useToneShortcut({
    id: "save-all",
    keys: "mod+shift+s",
    label: "Save all",
    group: "File",
    handler: () => addLogged("save-all"),
  });
  useToneShortcut({
    id: "help",
    keys: "shift+?",
    label: "Show help",
    group: "Help",
    handler: () => addLogged("help"),
  });
  useToneShortcut({
    id: "in-input",
    keys: "mod+e",
    label: "Inline edit",
    group: "Editing",
    allowInInput: true,
    handler: () => addLogged("in-input"),
  });
  useToneShortcut({
    id: "disabled-one",
    keys: "mod+d",
    label: "Disabled action",
    group: "File",
    enabled: false,
    handler: () => addLogged("disabled-one"),
  });

  const registry = useToneShortcutRegistry();
  const extras: ToneShortcutExtra[] = [
    { id: "x-zen", keys: "mod+[" , label: "Zen mode", group: "View" },
    { id: "x-palette", keys: "mod+p", label: "Open palette" },
  ];

  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="ss-title" style={{ fontSize: 18, fontWeight: 600, color: String(token("tone-ink")) }}>
        Shortcut sheet fixtures
      </Text>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <ToneButton
          testID="ss-open"
          size="sm"
          label="Open sheet"
          onPress={() => registry.setSheetOpen(!registry.sheetOpen())}
        />
        <ToneButton
          testID="ss-sync"
          size="sm"
          variant="secondary"
          label="Sync count"
          onPress={() => count.set(String(registry.shortcuts().length))}
        />
        <ToneButton
          testID="ss-scheme"
          size="sm"
          variant="ghost"
          label="Toggle scheme"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
        />
        <ToneButton
          testID="ss-locale"
          size="sm"
          variant="ghost"
          label="Toggle locale"
          onPress={() => locale.set(locale() === "en" ? "zh-CN" : "en")}
        />
        <ToneKbd testID="ss-kbd-cmd" keys={["⌘", "K"]} />
        <ToneInput
          testID="ss-input"
          value={inputValue()}
          onChange={(e) => inputValue.set(e.value)}
          placeholder="Type here"
          wrapperStyle={{ width: 160 }}
        />
      </View>
      <Text testID="ss-log">{logText()}</Text>
      <Text testID="ss-opens">{opensText()}</Text>
      <Text testID="ss-count">{count()}</Text>
      <Text testID="ss-sheet-open">{registry.sheetOpen() ? "sheet-open" : "sheet-closed"}</Text>

      <ToneShortcutSheet
        testID="ss-sheet"
        locale={locale()}
        extraShortcuts={extras}
        onClose={() => registry.setSheetOpen(false)}
      />

      <ToneButton
        testID="ss-mac-btn"
        size="sm"
        variant="secondary"
        label="Open mac sheet"
        onPress={() => macOpen.set(true)}
      />
      <ToneShortcutSheet
        testID="ss-mac"
        locale={locale()}
        open={macOpen()}
        onClose={() => macOpen.set(false)}
        isMac
        title="Mac shortcuts"
        placeholder="Find a shortcut"
        emptyLabel="Nothing matched"
        closeLabel="Dismiss"
        width={400}
        listMaxHeight={200}
        extraShortcuts={extras}
      />


    </View>
  );
}

const standaloneOpen = signal(false);

function StandaloneFixture() {
  return (
    <View testID="root-standalone" style={{ padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="standalone-title">Standalone shortcut sheet</Text>
      <ToneButton
        testID="ss-standalone-btn"
        size="sm"
        variant="secondary"
        label="Open standalone"
        onPress={() => standaloneOpen.set(true)}
      />
      <ToneShortcutSheet
        testID="ss-standalone"
        open={standaloneOpen()}
        onClose={() => standaloneOpen.set(false)}
        extraShortcuts={[{ id: "only-a", keys: "mod+shift+p", label: "Command palette" }]}
      />
    </View>
  );
}

const providerOpens = signal("none");
const fixtureLog = signal("none");

function ShortcutSheetFixture() {
  const shared = {
    add: (entry: string) => fixtureLog.set(append(fixtureLog(), entry)),
    opens: (entry: string) => providerOpens.set(append(providerOpens(), entry)),
  };
  return (
    <FixtureLogContext.Provider value={shared}>
      <StandaloneFixture />
      <ToneShortcutProvider
        onSheetOpenChange={(e) => {
          providerOpens.set(append(providerOpens(), e.open ? "open" : "close"));
        }}
      >
        <ShortcutSheetInner />
        <Text testID="ss-provider-opens">
          {providerOpens()}
        </Text>
        <Text testID="ss-fixture-log">
          {fixtureLog()}
        </Text>
      </ToneShortcutProvider>
    </FixtureLogContext.Provider>
  );
}

mount(() => (
  <Window id="main">
    <ShortcutSheetFixture />
  </Window>
));
