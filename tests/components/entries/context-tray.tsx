import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneContextTray, type ToneContextItem } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

function Caption(props: { testID: string; children: string }) {
  return (
    <Text testID={props.testID} style={{ fontSize: 12, color: muted() }}>
      {props.children}
    </Text>
  );
}

const INITIAL_ITEMS: ToneContextItem[] = [
  {
    id: "sys",
    category: "system",
    label: "Workspace rules & glossary",
    detail: "docs-rules.md · pinned",
    tokens: 6400,
    enabled: true,
    pinned: true,
    priority: "high",
  },
  {
    id: "f1",
    category: "file",
    label: "handbook/sync-protocol.md",
    detail: "Active doc",
    tokens: 28600,
    enabled: true,
    priority: "high",
  },
  {
    id: "hist",
    category: "history",
    label: "Review history (18 turns)",
    detail: "Compactable",
    tokens: 46200,
    enabled: true,
    priority: "normal",
  },
  {
    id: "tool",
    category: "tool",
    label: "Link audit log",
    detail: "Low priority · prunable",
    tokens: 18400,
    enabled: true,
    priority: "low",
  },
];

const ZH_ITEMS: ToneContextItem[] = [
  {
    id: "sys",
    category: "system",
    label: "空间写作规范与术语约束",
    detail: "docs-rules.md · 已固定",
    tokens: 6400,
    enabled: true,
    pinned: true,
    priority: "high",
  },
  {
    id: "hist",
    category: "history",
    label: "历史审校讨论 (18 轮)",
    detail: "低优先级 · 可裁剪",
    tokens: 46200,
    enabled: true,
    priority: "low",
  },
];

export function ContextTrayFixture() {
  const items = signal<ToneContextItem[]>(INITIAL_ITEMS);
  const compactCount = signal(0);
  const pruneCount = signal(0);
  const removeLog = signal("none");
  const compacting = signal(false);

  const mainLog = () => `compact:${compactCount()}|prune:${pruneCount()}|remove:${removeLog()}|compacting:${compacting()}`;
  const headerOf = (list: ToneContextItem[]) =>
    list
      .map((it) => `${it.id}:${it.enabled === false ? "off" : "on"}`)
      .join("|");

  return (
    <View testID="ctx-root" style={{ padding: 16, gap: 16, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ width: 520, gap: 6 }}>
        <ToneContextTray
          testID="ctx-main"
          title="Context window"
          items={items()}
          maxTokens={128000}
          compacting={compacting()}
          locale="en"
          onToggleItem={(id, enabled) =>
            items.set(items().map((it) => (it.id === id ? { ...it, enabled } : it)))
          }
          onRemoveItem={(id) => {
            removeLog.set(id);
            items.set(items().filter((it) => it.id !== id));
          }}
          onCompact={() => {
            compactCount.set(compactCount() + 1);
            compacting.set(true);
            setTimeout(() => compacting.set(false), 400);
          }}
          onPrune={() => {
            pruneCount.set(pruneCount() + 1);
            items.set(items().filter((it) => it.pinned || it.priority !== "low"));
          }}
        />
        <Caption testID="ctx-main-status">{headerOf(items())}</Caption>
        <Caption testID="ctx-main-log">{mainLog()}</Caption>
      </View>

      <View style={{ width: 520, gap: 6 }}>
        <ToneButton
          testID="ctx-main-reset"
          size="xs"
          variant="secondary"
          label="Reset items"
          onPress={() => {
            items.set(INITIAL_ITEMS);
            removeLog.set("none");
          }}
        />
      </View>

      <View style={{ width: 520 }}>
        <ToneContextTray testID="ctx-readonly" items={INITIAL_ITEMS} maxTokens={128000} locale="en" />
      </View>

      <View style={{ width: 520 }}>
        <ToneContextTray
          testID="ctx-compacting"
          items={[
            { id: "a", category: "system", label: "Rules", tokens: 6400, enabled: true },
            { id: "b", category: "history", label: "History", tokens: 46200, enabled: true },
          ]}
          maxTokens={128000}
          compacting
          locale="en"
          onCompact={() => compactCount.set(compactCount() + 10)}
        />
      </View>

      <View style={{ width: 520 }}>
        <ToneContextTray
          testID="ctx-zh"
          items={ZH_ITEMS}
          maxTokens={128000}
          locale="zh-CN"
          onToggleItem={() => {}}
          onRemoveItem={() => {}}
          onCompact={() => {}}
          onPrune={() => {}}
        />
      </View>

      <View style={{ width: 520 }}>
        <ToneContextTray
          testID="ctx-warn"
          title="Warn budget"
          items={[
            { id: "w1", category: "system", label: "Rules", tokens: 44000, enabled: true },
            { id: "w2", category: "file", label: "Spec", tokens: 46000, enabled: true },
          ]}
          maxTokens={128000}
          locale="en"
        />
      </View>

      <View style={{ width: 520 }}>
        <ToneContextTray
          testID="ctx-danger"
          title="Danger budget"
          items={[
            { id: "d1", category: "system", label: "Rules", tokens: 60000, enabled: true },
            { id: "d2", category: "history", label: "History", tokens: 60000, enabled: true },
          ]}
          maxTokens={128000}
          locale="en"
        />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ContextTrayFixture />
  </Window>
));
