import { signal, Text, View } from "nsh";
import { ToneToggle } from "nsh-tone";

/**
 * Gallery demo for `toggle` (ToneToggle): controlled ghost toolbar toggles
 * (Bold / Italic / Underline), outline toggles and icon-only sizes.
 */
export function ToggleDemo() {
  const bold = signal(false);
  const italic = signal(true);
  const underline = signal(false);
  const preview = signal(false);
  return (
    <View testID="demo-toggle" style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <ToneToggle testID="demo-toggle-bold" label="Bold" icon="check" pressed={() => bold()} onChange={(v) => bold.set(v)} />
        <ToneToggle label="Italic" pressed={() => italic()} onChange={(v) => italic.set(v)} />
        <ToneToggle label="Underline" pressed={() => underline()} onChange={(v) => underline.set(v)} />
        <ToneToggle label="Favorite" icon="heart" variant="outline" defaultPressed />
        <ToneToggle
          testID="demo-toggle-preview"
          label="Preview"
          icon="eye"
          variant="outline"
          pressed={() => preview()}
          onChange={(v) => preview.set(v)}
        />
        <ToneToggle icon="bookmark" accessibilityLabel="Bookmark" />
      </View>
      <Text>{`Bold ${bold() ? "on" : "off"} · Italic ${italic() ? "on" : "off"} · Underline ${underline() ? "on" : "off"}`}</Text>
    </View>
  );
}
