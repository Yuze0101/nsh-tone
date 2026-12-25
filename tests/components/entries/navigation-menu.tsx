import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneNavigationMenu,
  type ToneNavigationMenuItem,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const ink = () => String(token("tone-ink"));

function append(current: string, next: string) {
  return current === "none" ? next : `${current}|${next}`;
}

function NavigationMenuFixture() {
  const openLog = signal("none");
  const pickLog = signal("none");
  const ctrlLog = signal("none");
  const openCtrl = signal<string | null>(null);

  const pushOpen = (line: string) => openLog.set(append(openLog(), line));
  const pushPick = (line: string) => pickLog.set(append(pickLog(), line));
  const pushCtrl = (line: string) => ctrlLog.set(append(ctrlLog(), line));

  const mainItems: ToneNavigationMenuItem[] = [
    {
      id: "system",
      label: "Styles",
      columns: 2,
      links: [
        {
          id: "tokens",
          title: "Design Tokens",
          description: "Color, type and motion tokens",
          icon: "layers",
          badge: "v2",
          onSelect: () => pushPick("system:0"),
        },
        {
          id: "components",
          title: "Components",
          icon: "layers",
          onSelect: () => pushPick("system:1"),
        },
        {
          id: "motion",
          title: "Motion",
          description: "Springs and durations",
          onSelect: () => pushPick("system:2"),
        },
        {
          id: "icons",
          title: "Icons",
          badge: "41",
          onSelect: () => pushPick("system:3"),
        },
      ],
    },
    {
      id: "resources",
      label: "Sync & Reports",
      links: [
        {
          id: "revisions",
          title: "Revisions API",
          badge: "API",
          description: "/v1/docs/handbook-v3/revisions",
          href: "https://example.com/revisions",
          onSelect: () => pushPick("resources:0"),
        },
        {
          id: "notes",
          title: "Q4 Release Notes",
          description: "/docs/2026-q4-release",
          onSelect: () => pushPick("resources:1"),
        },
      ],
    },
    {
      id: "pricing",
      label: "Pricing",
      href: "#pricing",
      onSelect: () => pushPick("pricing"),
    },
    {
      id: "changelog",
      label: "v2.0",
      onSelect: () => pushPick("changelog"),
    },
    {
      id: "custom",
      label: "Custom",
      content: (
        <View style={{ width: 220, gap: 8 }}>
          <Text style={{ fontSize: 14, fontWeight: 500, color: ink() }}>Custom content panel</Text>
          <Text style={{ fontSize: 12, color: muted() }}>
            Rendered as-is inside the floating glass popup.
          </Text>
          <ToneButton
            testID="nm-custom-action"
            size="sm"
            label="Custom action"
            onPress={() => pushPick("custom")}
          />
        </View>
      ),
    },
    {
      id: "docs",
      label: "Docs",
      links: [
        {
          id: "guide",
          title: "Guide",
          description: "Getting started",
          onSelect: () => pushPick("docs:0"),
        },
      ],
    },
  ];

  const topItems: ToneNavigationMenuItem[] = [
    {
      id: "guide",
      label: "指南",
      links: [
        { id: "start", title: "快速开始", onSelect: () => pushPick("top:0") },
        { id: "api", title: "接口", badge: "新", onSelect: () => pushPick("top:1") },
      ],
    },
    { id: "about", label: "关于" },
  ];

  const ctrlItems: ToneNavigationMenuItem[] = [
    {
      id: "alpha",
      label: "Alpha",
      links: [{ id: "a1", title: "Alpha one", onSelect: () => pushPick("alpha:0") }],
    },
    {
      id: "beta",
      label: "Beta",
      links: [{ id: "b1", title: "Beta one", onSelect: () => pushPick("beta:0") }],
    },
  ];

  return (
    <View
      testID="root"
      style={{ width: "100%", height: "100%", padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}
    >
      <Text testID="root-title" style={{ fontSize: 18, fontWeight: 600, color: ink() }}>
        NavigationMenu fixtures
      </Text>
      <ToneNavigationMenu
        testID="nm"
        items={mainItems}
        onOpenChange={(e) => pushOpen(`nm:${e.itemId}:${e.open}:${e.reason}`)}
      />
      <Text testID="nm-open-log" style={{ fontSize: 12, color: muted() }}>{`open:${openLog()}`}</Text>
      <Text testID="nm-pick-log" style={{ fontSize: 12, color: muted() }}>{`pick:${pickLog()}`}</Text>

      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16, marginTop: 330 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <ToneButton
            testID="nm-ctrl-open"
            size="sm"
            variant="secondary"
            label="Open controlled"
            onPress={() => {
              openCtrl.set("alpha");
              pushCtrl("set:alpha");
            }}
          />
          <ToneNavigationMenu
            testID="nm-ctrl"
            openItemId={openCtrl()}
            items={ctrlItems}
            onOpenChange={(e) => {
              pushCtrl(`ctrl:${e.itemId}:${e.open}:${e.reason}`);
              openCtrl.set(e.open ? e.itemId : null);
            }}
          />
        </View>
        <View style={{ flexGrow: 1, flexDirection: "row", justifyContent: "flex-end" }}>
          <ToneNavigationMenu
            testID="nm-top"
            side="top"
            align="end"
            sideOffset={12}
            locale="zh-CN"
            items={topItems}
            defaultOpenItemId="guide"
            onOpenChange={(e) => pushOpen(`top:${e.itemId}:${e.open}:${e.reason}`)}
          />
        </View>
      </View>
      <Text testID="nm-ctrl-log" style={{ fontSize: 12, color: muted() }}>{`ctrl:${ctrlLog()}`}</Text>
      <Text testID="nm-tail" style={{ fontSize: 12, color: muted() }}>End of navigation fixtures</Text>
      <ToneButton
        testID="nm-outside"
        size="sm"
        variant="secondary"
        label="Outside"
        onPress={() => pushPick("outside")}
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <NavigationMenuFixture />
  </Window>
));
