import { signal, Text, View, token } from "nsh";
import { ToneButton, TonePopover } from "nsh-tone";

/**
 * Gallery demo for `popover` (TonePopover): a trigger opening an anchored
 * card with a title/description header, close button, body rows and a Done
 * footer, with a live status line.
 */
export function PopoverDemo(props: { initialOpen?: boolean } = {}) {
  const open = signal(!!props.initialOpen);
  const note = signal(props.initialOpen ? "Popover open" : "TonePopover · anchored card");
  return (
    <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      <TonePopover
        testID="demo-popover"
        trigger={<ToneButton testID="demo-popover-trigger" size="sm" variant="secondary" label="Dimensions" />}
        open={open()}
        width={240}
        title="Dimensions"
        description="Set the layout constraints"
        showClose
        onCancel={() => note.set("Popover cancelled")}
        onOpenChange={(e) => {
          open.set(e.open);
          note.set(e.open ? "Popover open" : e.reason === "pressOutside" ? "Closed outside" : "Popover closed");
        }}
        footer={
          <ToneButton
            testID="demo-popover-done"
            size="sm"
            label="Done"
            onPress={() => {
              open.set(false);
              note.set("Popover closed");
            }}
          />
        }
      >
        <View style={{ gap: 4 }}>
          <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>Width 100%</Text>
          <Text style={{ fontSize: 13, color: String(token("tone-ink")) }}>Height Auto</Text>
        </View>
      </TonePopover>
      <Text testID="demo-popover-status" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        {note()}
      </Text>
    </View>
  );
}
