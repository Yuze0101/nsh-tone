import { signal, Text, token, View } from "nsh";
import {
  ToneBadge,
  ToneButton,
  ToneIcon,
  ToneSelectionToolbar,
  toneFontFamily,
  type ToneSelectionAction,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const surface = () => String(token("tone-bg-surface"));
const subtle = () => String(token("tone-bg-subtle"));
const border = () => String(token("tone-border"));

export function SelectionToolbarDemo(props: { previewSelection?: { text: string; x: number; y: number; width: number } } = {}) {
  const locale = signal<"en" | "zh">("en");
  const lastAction = signal("");
  const highlighted = signal("");
  const answered = signal("");
  const askResult = signal("");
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
      id: "ask",
      label: zh() ? "追问" : "Ask",
      dividerBefore: true,
      icon: <ToneIcon name="send" size={14} tint={ink()} />,
      inlineInput: {
        placeholder: zh() ? "针对选区提问..." : "Ask about this...",
        submitLabel: zh() ? "发送" : "Send",
        onSubmit: (input, text) => {
          answered.set("yes");
          askResult.set(`"${text.slice(0, 22)}…" → ${input}`);
        },
      },
    },
  ];

  const onAction = (actionId: string, text: string) => {
    lastAction.set(`${actionId} → "${text.slice(0, 28)}"`);
  };

  const paragraph = zh()
    ? "发布摘要：87 项资源已同步至 12 个边缘节点，平均响应 24ms。在任意短语上拖选即可唤起玻璃操作条。"
    : "Release digest: 87 assets synced across 12 edge nodes at 24ms average. Drag across any phrase to reveal the glass action bar.";

  return (
    <View testID="demo-selt-wrap" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 448, gap: 12 }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <ToneButton
            testID="demo-selt-locale"
            size="xs"
            variant="secondary"
            label={zh() ? "Locale: zh" : "Locale: en"}
            onPress={() => locale.set(zh() ? "en" : "zh")}
          />
          <ToneButton
            testID="demo-selt-reset"
            size="xs"
            variant="ghost"
            label={zh() ? "重置" : "Reset"}
            onPress={() => {
              lastAction.set("");
              highlighted.set("");
              answered.set("");
              askResult.set("");
            }}
          />
        </View>

        <ToneSelectionToolbar
          testID="demo-selt"
          actions={actions()}
          locale={locale()}
          selection={
            props.previewSelection
              ? {
                  text: props.previewSelection.text,
                  pageBounds: { origin: { x: props.previewSelection.x, y: props.previewSelection.y }, size: { width: props.previewSelection.width, height: 22 } },
                }
              : undefined
          }
          onAction={onAction}
        >
          <View
            style={{
              borderRadius: 16,
              borderCurve: "continuous",
              borderWidth: 1,
              borderColor: border(),
              backgroundColor: surface(),
              overflow: "hidden",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                borderBottomWidth: 1,
                borderBottomColor: String(token("tone-border-subtle")),
                backgroundColor: subtle(),
                paddingHorizontal: 16,
                paddingVertical: 8,
              }}
            >
              <Text style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 14, color: muted() }}>notes.md</Text>
              <Text testID="demo-selt-hint" style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 12, color: muted() }}>
                {zh() ? "拖选文本" : "drag to select"}
              </Text>
            </View>
            <View style={{ padding: 16, gap: 10 }}>
              <Text testID="demo-selt-text" style={{ fontSize: 14, lineHeight: 23, color: ink() }}>
                {paragraph}
              </Text>
            </View>
          </View>
        </ToneSelectionToolbar>

        <View
          testID="demo-selt-result"
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: border(),
            backgroundColor: subtle(),
            paddingHorizontal: 12,
            paddingVertical: 8,
            minHeight: 38,
          }}
        >
          <Text testID="demo-selt-last" style={{ fontFamily: toneFontFamily("system", "mono"), fontSize: 13, color: muted() }}>
            {lastAction() || (zh() ? "尚未操作" : "No action yet")}
          </Text>
          {highlighted() ? (
            <ToneBadge tone="warning" label={`${zh() ? "已标注：" : "Marked: "}${highlighted().slice(0, 14)}`} />
          ) : null}
          {askResult() ? (
            <Text testID="demo-selt-ask" style={{ fontSize: 12, color: secondary(), fontFamily: toneFontFamily("system") }}>
              {askResult()}
            </Text>
          ) : null}
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text testID="demo-selt-caption" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {zh() ? "悬浮玻璃操作条锚定选区上方 · 支持行内输入模式 · Esc 返回/关闭" : "Floating glass bar anchored above the selection · inline input mode · Esc backs out"}
          </Text>
          <Text testID="demo-selt-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {`${locale()} · last:${lastAction() ? "set" : "none"} · marked:${highlighted() ? "yes" : "no"} · asked:${answered() ? "yes" : "no"}`}
          </Text>
        </View>
      </View>
    </View>
  );
}
