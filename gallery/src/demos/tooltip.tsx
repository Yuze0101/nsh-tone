import { signal, Text, View, token } from "nsh";
import { ToneButton, ToneTooltip } from "nsh-tone";

/**
 * Gallery demo for `tooltip` (ToneTooltip): a hover/focus trigger with a
 * label and shortcut hint, plus a pin toggle that opens it without a pointer
 * and a live status line.
 */
export function TooltipDemo(props: { initialOpen?: boolean } = {}) {
  const open = signal(!!props.initialOpen);
  const note = signal(props.initialOpen ? "Tooltip pinned" : "Hover or focus · ⌘K");
  return (
    <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      <ToneTooltip
        testID="demo-tooltip"
        label="Copy link"
        shortcut="⌘K"
        delay={100}
        placement="top"
        open={open()}
        onOpenChange={(e) => {
          open.set(e.open);
          note.set(e.open ? `Shown (${e.reason})` : `Hidden (${e.reason})`);
        }}
      >
        <ToneButton testID="demo-tooltip-trigger" size="sm" variant="secondary" label="Hover · ⌘K" />
      </ToneTooltip>
      <ToneButton
        testID="demo-tooltip-toggle"
        size="sm"
        variant="ghost"
        label="Pin tooltip"
        onPress={() => {
          open.set(!open());
          note.set(open() ? "Tooltip pinned" : "Tooltip unpinned");
        }}
      />
      <Text testID="demo-tooltip-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {note()}
      </Text>
    </View>
  );
}
