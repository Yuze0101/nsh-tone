import { signal, Text, token, View } from "nsh";
import {
  ToneActionSheet,
  ToneButton,
  ToneIcon,
  type ToneActionSheetItem,
  toneFinishes,
  toneFontFamily,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const secondary = () => String(token("tone-ink-secondary"));
const subtle = () => String(token("tone-bg-subtle"));
const surface = () => String(token("tone-bg-surface"));
const bg = () => String(token("tone-bg"));
const strong = () => String(token("tone-border-strong"));
const border = () => String(token("tone-border"));
const successInk = () => String(token("tone-success-ink"));

/**
 * Gallery demo for `action-sheet` (ToneActionSheet): a file card with a
 * contained action sheet (copy / archive / destructive delete + Cancel)
 * opened by the Actions button, plus a modal variant opened from the same
 * card, reporting the last picked action in the status line.
 */
export function ActionSheetDemo(props: { initialOpen?: boolean } = {}) {
  const locale = signal<"en" | "zh">("en");
  const open = signal(!!props.initialOpen);
  const modal = signal(false);
  const last = signal("");
  const zh = (): boolean => locale() === "zh";
  const t = (zhText: string, enText: string): string => (zh() ? zhText : enText);

  const actions = (): ToneActionSheetItem[] => [
    {
      id: "copy",
      label: t("复制下载链接", "Copy link"),
      icon: "copy",
      onSelect: () => last.set(t("已复制链接", "Link copied")),
    },
    {
      id: "archive",
      label: t("移入归档", "Archive file"),
      icon: "archive",
      onSelect: () => last.set(t("已移入归档", "Archived")),
    },
    {
      id: "delete",
      label: t("永久删除", "Delete permanently"),
      icon: "trash",
      destructive: true,
      onSelect: () => last.set(t("已删除文件", "Deleted")),
    },
  ];

  return (
    <View testID="demo-acts" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ width: "100%", maxWidth: 448, gap: 12, alignItems: "center" }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <ToneButton
            testID="demo-acts-locale"
            size="xs"
            variant="secondary"
            label={zh() ? "Locale: zh" : "Locale: en"}
            onPress={() => locale.set(zh() ? "en" : "zh")}
          />
          <ToneButton
            testID="demo-acts-reset"
            size="xs"
            variant="ghost"
            label={t("重置", "Reset")}
            onPress={() => {
              open.set(false);
              modal.set(false);
              last.set("");
            }}
          />
        </View>

        {/* File card stage: a quiet backdrop band over the file row and triggers. */}
        <View
          testID="demo-acts-stage"
          style={{
            position: "relative",
            width: 340,
            height: 380,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: strong(),
            backgroundColor: bg(),
            overflow: "hidden",
            boxShadow: toneFinishes().elevation.shadowSm,
          }}
        >
          <View testID="demo-acts-backdrop" style={{ height: 140, borderBottomWidth: 1, borderBottomColor: border(), backgroundColor: subtle(), overflow: "hidden" }}>
            <View style={{ position: "absolute", left: 0, right: 0, top: 30, height: 1, backgroundColor: border() }} />
            <View style={{ position: "absolute", left: 0, right: 0, top: 62, height: 1, backgroundColor: border() }} />
            <View style={{ position: "absolute", left: 0, right: 0, top: 94, height: 1, backgroundColor: border() }} />
            <View style={{ position: "absolute", left: 56, top: 0, bottom: 0, width: 1, backgroundColor: border() }} />
            <View style={{ position: "absolute", left: 184, top: 0, bottom: 0, width: 1, backgroundColor: border() }} />
            <View style={{ position: "absolute", left: 284, top: 0, bottom: 0, width: 1, backgroundColor: border() }} />
            <View
              style={{
                position: "absolute",
                left: 24,
                top: 86,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: border(),
                backgroundColor: surface(),
              }}
            >
              <ToneIcon name="globe" size={14} tint={muted()} />
              <Text style={{ fontSize: 13, fontWeight: 600, color: ink(), fontFamily: toneFontFamily("system") }}>tokens-v1.json</Text>
            </View>
          </View>

          <View style={{ padding: 16, gap: 10 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <View style={{ gap: 2, flexGrow: 1, flexShrink: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: 600, color: ink(), fontFamily: toneFontFamily("system") }}>tokens-v1.json</Text>
                <Text style={{ fontSize: 14, color: muted(), fontFamily: toneFontFamily("system") }}>
                  {zh() ? "18.4 KB · 2 分钟前" : "18.4 KB · 2m ago"}
                </Text>
              </View>
              <ToneButton
                testID="demo-acts-open"
                variant="secondary"
                size="sm"
                label={t("操作", "Actions")}
                onPress={() => open.set(true)}
              />
            </View>
            <ToneButton
              testID="demo-acts-open-modal"
              variant="ghost"
              size="sm"
              label={t("以模态底部表打开", "Open as modal sheet")}
              onPress={() => modal.set(true)}
            />
            {last() ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, borderTopWidth: 1, borderTopColor: String(token("tone-border-subtle")), paddingTop: 10 }}>
                <ToneIcon name="check" size={14} tint={successInk()} />
                <Text testID="demo-acts-last" style={{ fontSize: 14, color: successInk(), fontFamily: toneFontFamily("system") }}>
                  {last()}
                </Text>
              </View>
            ) : null}
          </View>

          <ToneActionSheet
            testID="demo-acts-contained"
            open={open()}
            contained
            onClose={() => open.set(false)}
            title={t("文件操作", "File actions")}
            description="tokens-v1.json"
            locale={locale()}
            actions={actions()}
          />
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Text testID="demo-acts-caption" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {zh() ? "底部操作表 · 操作组 · 危险项 · 取消按钮" : "Bottom action sheet · action group · destructive row · Cancel button"}
          </Text>
          <Text testID="demo-acts-status" style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {`${locale()} · open:${open()} · modal:${modal()} · last:${last() || "-"}`}
          </Text>
        </View>

        <ToneActionSheet
          testID="demo-acts-modal"
          open={modal()}
          onClose={() => modal.set(false)}
          title={t("文件操作", "File actions")}
          description="tokens-v1.json"
          locale={locale()}
          actions={actions()}
        />
      </View>
    </View>
  );
}
