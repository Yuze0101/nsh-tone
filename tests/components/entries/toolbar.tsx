import { mount, signal, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneToggle, ToneToolbar, ToneToolbarGroup, ToneToolbarSeparator } from "nsh-tone";

function ToolbarFixture() {
  const marks = signal<string[]>(["bold"]);
  const align = signal("left");
  const tool = signal("bookmark");
  const events = signal("none");
  const log = (entry: string) => events.set(events() === "none" ? entry : `${events()}|${entry}`);
  const toggleMark = (m: string, on: boolean) => {
    marks.set(on ? [...marks(), m] : marks().filter((v) => v !== m));
    log(`${m}:${on}`);
  };
  const pick = (m: string, on: boolean) => {
    if (!on) return;
    marks.set([m]);
    log(`pick:${m}`);
  };
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <Text>Toolbar fixtures</Text>
      <ToneToolbar testID="tb-format" accessibilityLabel="Formatting">
        <ToneToolbarGroup testID="tb-history" accessibilityLabel="History">
          <ToneButton
            testID="tb-undo"
            label="Undo"
            variant="ghost"
            size="sm"
            onPress={() => {
              marks.set([]);
              log("undo");
            }}
          />
          <ToneButton testID="tb-redo" label="Redo" variant="ghost" size="sm" disabled onPress={() => log("redo")} />
        </ToneToolbarGroup>
        <ToneToolbarSeparator testID="tb-rule-1" />
        <ToneToolbarGroup testID="tb-marks" accessibilityLabel="Marks">
          <ToneToggle testID="tb-bold" label="Bold" size="sm" pressed={() => marks().includes("bold")} onChange={(v) => toggleMark("bold", v)} />
          <ToneToggle testID="tb-italic" label="Italic" size="sm" pressed={() => marks().includes("italic")} onChange={(v) => toggleMark("italic", v)} />
          <ToneToggle testID="tb-underline" label="Underline" size="sm" pressed={() => marks().includes("underline")} onChange={(v) => toggleMark("underline", v)} />
        </ToneToolbarGroup>
        <ToneToolbarSeparator testID="tb-rule-2" size="sm" />
        <ToneToolbarGroup testID="tb-align" accessibilityLabel="Alignment" gap={2}>
          <ToneToggle testID="tb-align-left" label="Left" size="sm" pressed={() => align() === "left"} onChange={(v) => { if (v) { align.set("left"); log("align:left"); } }} />
          <ToneToggle testID="tb-align-center" label="Center" size="sm" pressed={() => align() === "center"} onChange={(v) => { if (v) { align.set("center"); log("align:center"); } }} />
        </ToneToolbarGroup>
      </ToneToolbar>

      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
        <ToneToolbar testID="tb-sm" accessibilityLabel="Small bar" variant="outline" size="sm">
          <ToneToggle testID="tb-sm-one" label="One" size="sm" defaultPressed onChange={(v) => pick("one", v)} />
          <ToneToggle testID="tb-sm-two" label="Two" size="sm" onChange={(v) => pick("two", v)} />
        </ToneToolbar>
        <ToneToolbar testID="tb-lg" accessibilityLabel="Large bar" variant="ghost" size="lg">
          <ToneToggle testID="tb-lg-one" label="Large" size="lg" defaultPressed onChange={(v) => log(`large:${v}`)} />
          <ToneButton testID="tb-lg-apply" label="Apply" variant="secondary" size="lg" onPress={() => log("apply")} />
        </ToneToolbar>
        <ToneToolbar testID="tb-locked" accessibilityLabel="Locked bar" disabled>
          <ToneToolbarGroup testID="tb-locked-group" accessibilityLabel="Locked tools">
            <ToneToggle testID="tb-locked-bold" label="Bold" defaultPressed onChange={(v) => log(`locked:${v}`)} />
            <ToneButton testID="tb-locked-apply" label="Apply" variant="secondary" onPress={() => log("locked-apply")} />
          </ToneToolbarGroup>
        </ToneToolbar>
      </View>

      <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
        <ToneToolbar testID="tb-vertical" accessibilityLabel="Tools" orientation="vertical">
          <ToneToolbarGroup testID="tb-tools" accessibilityLabel="Drawing" orientation="vertical">
            <ToneToggle testID="tb-tool-bookmark" icon="bookmark" accessibilityLabel="Bookmark tool" pressed={() => tool() === "bookmark"} onChange={(v) => { if (v) { tool.set("bookmark"); log("tool:bookmark"); } }} />
            <ToneToggle testID="tb-tool-lock" icon="lock" accessibilityLabel="Lock tool" pressed={() => tool() === "lock"} onChange={(v) => { if (v) { tool.set("lock"); log("tool:lock"); } }} />
          </ToneToolbarGroup>
          <ToneToolbarSeparator testID="tb-rule-h" orientation="horizontal" />
          <ToneButton testID="tb-clear" label="Clear" variant="ghost" onPress={() => { tool.set(""); log("clear"); }} />
        </ToneToolbar>
        <View style={{ width: 160 }}>
          <ToneToolbar testID="tb-full" accessibilityLabel="Full bar" fullWidth wrap variant="outline">
            <ToneToggle testID="tb-full-a" label="Alpha" />
            <ToneToggle testID="tb-full-b" label="Beta" />
            <ToneToggle testID="tb-full-c" label="Gamma" />
          </ToneToolbar>
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
        <Text testID="tb-marks-state">{marks().join(",") || "none"}</Text>
        <Text testID="tb-align-state">{align()}</Text>
        <Text testID="tb-tool-state">{tool() || "none"}</Text>
        <Text testID="tb-events">{events()}</Text>
      </View>
    </View>
  );
}

mount(() => <Window id="main"><ToolbarFixture /></Window>);
