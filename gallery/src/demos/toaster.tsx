import { signal, View } from "nsh";
import { ToneButton, ToneToaster, toast } from "nsh-tone";

/**
 * Gallery demo for `toaster` (ToneToaster): three buttons fire a success
 * toast, an actionable toast and a danger toast; the mounted `<ToneToaster />`
 * shows them in the corner (pointer) or across the bottom (touch).
 */
export function ToasterDemo() {
  const undos = signal(0);
  return (
    <View testID="demo-toaster-demo" style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
      <ToneButton
        testID="demo-toast-success"
        variant="secondary"
        size="sm"
        icon="check"
        label="Saved 已保存"
        onPress={() =>
          toast({
            id: "demo-saved",
            title: "Saved 已保存",
            description: "Theme changes applied live.",
            kind: "success",
          })
        }
      />
      <ToneButton
        testID="demo-toast-undo"
        variant="secondary"
        size="sm"
        label="Undo 撤销"
        onPress={() =>
          toast({
            id: "demo-undo",
            title: "Draft deleted 草稿已删除",
            description: "You can bring it back.",
            kind: "neutral",
            action: {
              label: "Undo 撤销",
              onPress: () => undos.set(undos() + 1),
            },
          })
        }
      />
      <ToneButton
        testID="demo-toast-error"
        variant="ghost"
        size="sm"
        icon="triangle-alert"
        label="Error 错误"
        onPress={() =>
          toast({
            id: "demo-error",
            title: "Upload failed 上传失败",
            description: "Check your connection and try again.",
            kind: "danger",
          })
        }
      />
      <ToneToaster testID="demo-toaster" />
    </View>
  );
}
