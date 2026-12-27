import { effect, signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneKbd,
  ToneShortcutProvider,
  ToneShortcutSheet,
  useToneShortcut,
  useToneShortcutRegistry,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const subtle = () => String(token("tone-bg-subtle"));

function ShortcutSheetInner(props: { initialOpen?: boolean } = {}) {
  const locale = signal<"en" | "zh">("en");
  const last = signal("none");
  const zh = (): boolean => locale() === "zh";
  const t = (zhText: string, enText: string): string => (zh() ? zhText : enText);
  const registry = useToneShortcutRegistry();
  const extras = () => [
    { id: "x-zen", keys: "mod+[", label: t("禅模式", "Zen mode"), group: t("视图", "View") },
    { id: "x-palette", keys: "mod+p", label: t("打开命令面板", "Open palette") },
  ];
  effect(() => {
    if (props.initialOpen && !registry.sheetOpen()) {
      registry.setSheetOpen(true);
      last.set(t("速查表已打开", "Sheet open"));
    }
  });

  useToneShortcut({
    id: "quick-search",
    keys: "mod+k",
    label: () => t("全局检索", "Quick search"),
    group: () => t("导航", "Navigation"),
    handler: () => last.set(t("全局检索 已触发", "Quick search triggered")),
  });
  useToneShortcut({
    id: "toggle-sidebar",
    keys: "mod+b",
    label: () => t("折叠侧边栏", "Toggle sidebar"),
    group: () => t("布局", "Layout"),
    handler: () => last.set(t("折叠侧边栏 已触发", "Toggle sidebar triggered")),
  });
  useToneShortcut({
    id: "go-components",
    keys: "g c",
    label: () => t("前往组件", "Go to components"),
    group: () => t("导航", "Navigation"),
    handler: () => last.set(t("前往组件 已触发", "Go to components triggered")),
  });
  useToneShortcut({
    id: "cycle-theme",
    keys: "t",
    label: () => t("切换主题", "Cycle theme"),
    group: () => t("外观", "Appearance"),
    handler: () => last.set(t("切换主题 已触发", "Cycle theme triggered")),
  });

  return (
    <View testID="demo-ss" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 700, gap: 12 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <View style={{ gap: 2 }}>
            <Text testID="demo-ss-caption" style={{ fontSize: 13, fontWeight: 600, color: ink() }}>
              {t("快捷键速查表", "Shortcut sheet")}
            </Text>
            <Text style={{ fontSize: 12, color: muted() }}>
              {t("按 ? 打开 · 即时搜索 · 分组键帽", "Press ? to open · live filter · grouped keycaps")}
            </Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <ToneButton
              testID="demo-ss-locale"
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
              testID="demo-ss-open"
              size="xs"
              variant="ghost"
              label={t("打开速查表", "Open sheet")}
              onPress={() => registry.setSheetOpen(true)}
            />
          </View>
        </View>
        <View
          style={{
            width: "100%",
            maxWidth: 360,
            flexDirection: "column",
            gap: 8,
            padding: 14,
            borderRadius: 14,
            borderCurve: "continuous",
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: subtle(),
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <Text style={{ fontSize: 14, color: muted() }}>{t("全局检索", "Quick search")}</Text>
            <ToneKbd keys={["⌘", "K"]} />
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <Text style={{ fontSize: 14, color: muted() }}>{t("折叠侧边栏", "Toggle sidebar")}</Text>
            <ToneKbd keys={["⌘", "B"]} />
          </View>
          <ToneButton
            testID="demo-ss-open-inline"
            size="sm"
            variant="secondary"
            label={t("展开完整快捷键表", "Open full shortcut sheet")}
            onPress={() => registry.setSheetOpen(true)}
          />
        </View>
      </View>
      <View
        testID="demo-ss-status-row"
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
        <Text testID="demo-ss-status" style={{ fontSize: 12, color: muted(), flexShrink: 1, numberOfLines: 1 }}>
          {`${zh() ? "zh" : "en"} · ${registry.sheetOpen() ? t("已打开", "open") : t("已关闭", "closed")} · ${registry.shortcuts().length} ${t("项绑定", "bindings")}`}
        </Text>
        <Text testID="demo-ss-last" style={{ fontSize: 12, fontWeight: 500, color: ink(), flexShrink: 0, numberOfLines: 1 }}>
          {last()}
        </Text>
      </View>
      <ToneShortcutSheet
        testID="demo-ss-sheet"
        locale={locale()}
        onClose={() => {
          registry.setSheetOpen(false);
          last.set(t("速查表已关闭", "Sheet closed"));
        }}
        extraShortcuts={extras()}
      />
    </View>
  );
}

/**
 * Gallery demo for `shortcut-sheet` (ToneShortcutProvider /
 * useToneShortcut / ToneShortcutSheet): a provider registering four
 * shortcuts (mod+k, mod+b, chord g c, bare t) with a summary card, an open
 * button and the searchable sheet with extra entries and a locale toggle.
 * `initialOpen` opens the sheet for shots.
 */
export function ShortcutSheetDemo(props: { initialOpen?: boolean } = {}) {
  return (
    <ToneShortcutProvider enableDefaultSheetShortcut>
      <ShortcutSheetInner initialOpen={!!props.initialOpen} />
    </ToneShortcutProvider>
  );
}
