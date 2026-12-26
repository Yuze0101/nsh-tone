import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneIcon, ToneSelectionToolbar, type ToneSelectionAction, type ToneSelectionSnapshot } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const subtle = () => String(token("tone-bg-subtle"));
const surface = () => String(token("tone-bg-surface"));
const border = () => String(token("tone-border"));
const bg = () => String(token("tone-bg"));

export function SelectionToolbarFixture() {
  const log = signal("none");
  const inlineLog = signal("none");
  const highlighted = signal("");
  const disabledAction = signal(false);
  const locale = signal<"en" | "zh">("en");
  const extSelection = signal<ToneSelectionSnapshot | null>(null);
  const extSelection2 = signal<ToneSelectionSnapshot | null>({ text: "Release digest", pageBounds: { origin: { x: 80, y: 520 }, size: { width: 120, height: 20 } } });
  const zh = (): boolean => locale() === "zh";

  const actions = (): ToneSelectionAction[] => [
    { id: "copy", label: zh() ? "复制" : "Copy", icon: <ToneIcon name="copy" size={14} tint={ink()} /> },
    {
      id: "highlight",
      label: zh() ? "标注" : "Highlight",
      icon: <ToneIcon name="layers" size={14} tint={ink()} />,
      onSelect: (text) => highlighted.set(text),
    },
    { id: "explain", label: zh() ? "AI 解释" : "Explain", icon: <ToneIcon name="cpu" size={14} tint={ink()} />, shortcut: "E" },
    {
      id: "rename",
      label: zh() ? "重命名" : "Rename",
      dividerBefore: true,
      inlineInput: {
        placeholder: zh() ? "输入新标题" : "New title",
        onSubmit: (input, text) => inlineLog.set(`${input} -> "${text}"`),
      },
      icon: <ToneIcon name="file-text" size={14} tint={ink()} />,
    },
    { id: "delete", label: zh() ? "删除" : "Delete", destructive: true, disabled: disabledAction() },
  ];

  const setSelection = (text: string, y: number) => {
    extSelection.set({ text, pageBounds: { origin: { x: 120, y }, size: { width: 160, height: 22 } }, dragging: false });
  };

  return (
    <View testID="st-root" style={{ flex: 1, padding: 20, gap: 14, backgroundColor: bg(), alignItems: "flex-start" }}>
      <Text testID="st-title" style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Selection toolbar fixtures</Text>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        <ToneButton testID="st-locale" size="xs" variant="secondary" label={zh() ? "Locale: zh" : "Locale: en"} onPress={() => locale.set(zh() ? "en" : "zh")} />
        <ToneButton testID="st-set-short" size="xs" variant="secondary" label="Select short" onPress={() => setSelection("ab", 200)} />
        <ToneButton testID="st-set-long" size="xs" variant="secondary" label="Select long" onPress={() => setSelection("Release digest across 12 edge nodes", 220)} />
        <ToneButton testID="st-clear-ext" size="xs" variant="secondary" label="Clear external" onPress={() => extSelection.set(null)} />
        <ToneButton testID="st-set-drag" size="xs" variant="secondary" label="Dragging" onPress={() => extSelection.set({ text: "Mid drag", pageBounds: { origin: { x: 120, y: 260 }, size: { width: 60, height: 20 } }, dragging: true })} />
        <ToneButton testID="st-toggle-disabled" size="xs" variant="secondary" label="Toggle delete" onPress={() => disabledAction.set(!disabledAction())} />
      </View>
      <Text testID="st-log" style={{ fontSize: 12, color: muted() }}>{`log:${log()}`}</Text>
      <Text testID="st-highlighted" style={{ fontSize: 12, color: muted() }}>{`highlighted:${highlighted()}`}</Text>
      <Text testID="st-inline-log" style={{ fontSize: 12, color: muted() }}>{`inline:${inlineLog()}`}</Text>

      {/* 1) Children mode: real selectable text, drag to reveal the toolbar. */}
      <View style={{ width: 420 }}>
        <ToneSelectionToolbar
          testID="st-main"
          actions={actions()}
          locale={locale()}
          onAction={(actionId, text) => log.set(`${actionId} -> "${text}"`)}
        >
          <View style={{ borderRadius: 16, borderWidth: 1, borderColor: border(), backgroundColor: surface(), padding: 16, gap: 8 }}>
            <Text style={{ fontSize: 13, color: muted() }}>notes.md</Text>
            <Text testID="st-doc-text" style={{ fontSize: 14, lineHeight: 22, color: ink() }}>
              Release digest: 87 assets synced across 12 edge nodes at 24ms average.
            </Text>
          </View>
        </ToneSelectionToolbar>
      </View>

      {/* 2) External selection controlled mode with clearOnAction. */}
      <View style={{ width: 420 }}>
        <ToneSelectionToolbar
          testID="st-ext"
          actions={actions()}
          selection={extSelection()}
          clearOnAction
          minLength={3}
          offset={14}
          locale={locale()}
          onAction={(actionId, text) => log.set(`${actionId} -> "${text}"`)}
        />
      </View>

      {/* 3) Disabled toolbar. */}
      <View style={{ width: 420 }}>
        <ToneSelectionToolbar
          testID="st-disabled"
          actions={actions()}
          selection={extSelection()}
          disabled
          locale="en"
        />
      </View>

      {extSelection2() ? (
        <View style={{ width: 200 }}>
          <ToneSelectionToolbar
            testID="st-always"
            actions={[{ id: "copy", label: "Copy" }, { id: "rename", label: "Rename", dividerBefore: true, inlineInput: { onSubmit: (input, text) => log.set(`always:${input}:${text}`) } }]}
            selection={extSelection2()}
            locale="en"
            onAction={(actionId, text) => log.set(`always:${actionId}:${text}`)}
          />
        </View>
      ) : null}
    </View>
  );
}

mount(() => (
  <Window id="main">
    <SelectionToolbarFixture />
  </Window>
));
