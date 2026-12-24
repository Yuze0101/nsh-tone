import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBreadcrumb, ToneIcon } from "nsh-tone";

function BreadcrumbFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const basicLog = signal("none");
  const notes = (line: string) => basicLog.set(line);
  const muted = () => String(token("tone-ink-muted"));
  const collapsedLog = signal("none");
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Breadcrumb fixtures</Text>
      <View testID="toggle-scheme" role="button" focusable onPress={scheme} style={{ padding: 6, alignSelf: "flex-start" }}>
        <Text>toggle scheme</Text>
      </View>

      <ToneBreadcrumb
        testID="bc-basic"
        items={[
          { label: "Workspace", href: "#ws", icon: "folder", onClick: () => notes("workspace") },
          { label: "Components", href: "/components", icon: <ToneIcon testID="bc-basic-jsx-icon" name="layers" size={14} />, onClick: () => notes("components") },
          { label: "Guides" },
          { label: "Button" },
        ]}
      />
      <Text testID="bc-basic-log" style={{ fontSize: 12, color: muted() }}>{`basic ${basicLog()}`}</Text>

      <ToneBreadcrumb testID="bc-md" size="md" items={[
        { label: "Workspace", href: "#ws" },
        { label: "Components", href: "/components" },
        { label: "Button" },
      ]} />

      <ToneBreadcrumb
        testID="bc-safe"
        items={[
          { label: "Bad", href: "javascript:alert(1)", onClick: () => notes("bad") },
          { label: "Proto", href: "//evil.com", onClick: () => notes("proto") },
          { label: "Good", href: "https://example.com" },
          { label: "End" },
        ]}
      />

      <ToneBreadcrumb
        testID="bc-sep"
        items={[
          { label: "Docs", href: "#docs" },
          { label: "UI", href: "#ui" },
          { label: "Button" },
        ]}
        separator={<Text style={{ color: muted(), fontSize: 13 }}>/</Text>}
      />

      <ToneBreadcrumb
        testID="bc-collapsed"
        maxItems={4}
        items={[
          { label: "Workspace", href: "#ws" },
          { label: "Docs", onClick: () => collapsedLog.set("docs") },
          { label: "Guides", href: "/guides" },
          { label: "API", href: "https://example.com/api" },
          { label: "Components", href: "/components" },
          { label: "Button" },
        ]}
        onNavigate={(href, item) => collapsedLog.set(`nav ${href} ${item.label}`)}
      />
      <Text testID="bc-collapsed-log" style={{ fontSize: 12, color: muted() }}>{`collapsed ${collapsedLog()}`}</Text>

      <ToneBreadcrumb
        testID="bc-collapse-3"
        maxItems={3}
        items={[
          { label: "A", href: "#a" },
          { label: "B", href: "#b" },
          { label: "C", href: "#c" },
          { label: "D" },
        ]}
      />

      <ToneBreadcrumb
        testID="bc-nocollapse"
        maxItems={2}
        items={[
          { label: "One", href: "#1" },
          { label: "Two", href: "#2" },
          { label: "Three", href: "#3" },
          { label: "Four" },
        ]}
      />

      <ToneBreadcrumb
        testID="bc-zh"
        maxItems={3}
        locale="zh"
        items={[
          { label: "工作区", href: "#ws" },
          { label: "组件", href: "#comp" },
          { label: "文档", href: "#docs" },
          { label: "按钮" },
        ]}
      />

      <ToneBreadcrumb
        testID="bc-aria"
        ariaLabel="You are here"
        accessibilityLabel="Ignored"
        items={[{ label: "Alpha", href: "#a" }, { label: "Beta" }]}
      />

      <ToneBreadcrumb
        testID="bc-disabled"
        items={[
          { label: "Locked link", href: "#locked", disabled: true, onClick: () => notes("locked-link") },
          { label: "Locked button", disabled: true, onClick: () => notes("locked-button") },
          { label: "End" },
        ]}
      />

      <ToneBreadcrumb
        testID="bc-rtl"
        locale="ar"
        items={[{ label: "البداية", href: "#start" }, { label: "المجلد", href: "#folder" }, { label: "النهاية" }]}
      />

      {/* Hidden menu item with a custom JSX icon. */}
      <ToneBreadcrumb
        testID="bc-jsx-label"
        maxItems={3}
        items={[
          { label: "Start", href: "#start" },
          { label: "Middle", href: "#middle", icon: <ToneIcon testID="bc-jsx-hidden-icon" name="heart" size={14} /> },
          { label: "Penultimate", href: "#p" },
          { label: "Last" },
        ]}
      />

      <Text testID="fixture-muted" style={{ fontSize: 12, color: muted() }}>breadcrumb fixture ready</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <BreadcrumbFixture />
  </Window>
));
