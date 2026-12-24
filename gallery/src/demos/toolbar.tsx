import { signal, Text, View } from "nsh";
import { ToneButton, ToneToggle, ToneToolbar, ToneToolbarGroup, ToneToolbarSeparator } from "nsh-tone";

/**
 * Gallery demo for `toolbar` (ToneToolbar / ToneToolbarGroup / ToneToolbarSeparator):
 * a formatting bar with history, marks and alignment; a vertical tools palette;
 * an outline icon bar.
 */
export function ToolbarDemo() {
  const marks = signal<string[]>(["bold"]);
  const align = signal("left");
  const tool = signal("bookmark");
  const toggleMark = (m: string, on: boolean) => marks.set(on ? [...marks(), m] : marks().filter((v) => v !== m));
  return (
    <View testID="demo-toolbar" style={{ gap: 10 }}>
      <ToneToolbar testID="demo-toolbar-format" accessibilityLabel="Formatting">
        <ToneToolbarGroup testID="demo-toolbar-history" accessibilityLabel="History">
          <ToneButton
            testID="demo-toolbar-undo"
            label="Undo"
            variant="ghost"
            size="sm"
            onPress={() => marks.set([])}
          />
          <ToneButton testID="demo-toolbar-redo" label="Redo" variant="ghost" size="sm" disabled />
        </ToneToolbarGroup>
        <ToneToolbarSeparator />
        <ToneToolbarGroup testID="demo-toolbar-marks" accessibilityLabel="Marks">
          <ToneToggle testID="demo-toolbar-bold" label="Bold" size="sm" pressed={() => marks().includes("bold")} onChange={(v) => toggleMark("bold", v)} />
          <ToneToggle testID="demo-toolbar-italic" label="Italic" size="sm" pressed={() => marks().includes("italic")} onChange={(v) => toggleMark("italic", v)} />
          <ToneToggle testID="demo-toolbar-underline" label="Underline" size="sm" pressed={() => marks().includes("underline")} onChange={(v) => toggleMark("underline", v)} />
        </ToneToolbarGroup>
        <ToneToolbarSeparator />
        <ToneToolbarGroup testID="demo-toolbar-align" accessibilityLabel="Alignment">
          <ToneToggle testID="demo-toolbar-left" label="Left" size="sm" pressed={() => align() === "left"} onChange={(v) => { if (v) align.set("left"); }} />
          <ToneToggle testID="demo-toolbar-center" label="Center" size="sm" pressed={() => align() === "center"} onChange={(v) => { if (v) align.set("center"); }} />
          <ToneToggle testID="demo-toolbar-right" label="Right" size="sm" pressed={() => align() === "right"} onChange={(v) => { if (v) align.set("right"); }} />
        </ToneToolbarGroup>
      </ToneToolbar>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
        <ToneToolbar testID="demo-toolbar-tools" accessibilityLabel="Tools" orientation="vertical" size="sm">
          <ToneToolbarGroup testID="demo-toolbar-drawing" accessibilityLabel="Drawing" orientation="vertical">
            <ToneToggle
              testID="demo-toolbar-bookmark"
              icon="bookmark"
              accessibilityLabel="Bookmark tool"
              size="sm"
              pressed={() => tool() === "bookmark"}
              onChange={(v) => { if (v) tool.set("bookmark"); }}
            />
            <ToneToggle
              testID="demo-toolbar-lock"
              icon="lock"
              accessibilityLabel="Lock tool"
              size="sm"
              pressed={() => tool() === "lock"}
              onChange={(v) => { if (v) tool.set("lock"); }}
            />
          </ToneToolbarGroup>
          <ToneToolbarSeparator orientation="horizontal" size="sm" />
          <ToneButton testID="demo-toolbar-clear" label="Clear" variant="ghost" size="sm" onPress={() => tool.set("")} />
        </ToneToolbar>
        <View style={{ flex: 1, gap: 8, minWidth: 220 }}>
          <ToneToolbar testID="demo-toolbar-outline" accessibilityLabel="View bar" variant="outline" size="sm">
            <ToneToggle testID="demo-toolbar-eye" icon="eye" accessibilityLabel="Preview" size="sm" defaultPressed />
            <ToneToggle testID="demo-toolbar-bell" icon="bell" accessibilityLabel="Notify" size="sm" />
            <ToneToolbarSeparator size="sm" />
            <ToneButton testID="demo-toolbar-apply" label="Apply" variant="secondary" size="sm" onPress={() => tool.set("applied")} />
          </ToneToolbar>
          <Text testID="demo-toolbar-status" style={{ fontSize: 12 }}>
            {`Marks ${marks().join(",") || "none"} · Align ${align()} · Tool ${tool() || "none"}`}
          </Text>
        </View>
      </View>
    </View>
  );
}
