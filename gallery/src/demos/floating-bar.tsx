import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneFloatingBar } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `floating-bar` (ToneFloatingBar): a controlled selection
 * dock with a live count pill, archive/tag actions, clear button, Escape
 * dismissal and add/restore triggers that reopen it from count 0.
 */
export function FloatingBarDemo() {
  const count = signal(3);
  const last = signal("none");
  const clear = (source: string) => {
    last.set(source);
    count.set(0);
  };
  return (
    <View testID="demo-fb-wrap" style={{ gap: 12, alignItems: "center" }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <ToneButton
          testID="demo-fb-add"
          size="sm"
          variant="secondary"
          label="Add item"
          onPress={() => count.update((n) => n + 1)}
        />
        <ToneButton
          testID="demo-fb-restore"
          size="sm"
          variant="secondary"
          label="Restore 3"
          onPress={() => {
            last.set("restore");
            count.set(3);
          }}
        />
      </View>
      <ToneFloatingBar
        testID="demo-fb"
        open={count() > 0}
        count={count()}
        label="selected"
        dismissOnEscape
        onClear={() => clear("clear")}
      >
        <ToneButton
          testID="demo-fb-archive"
          size="xs"
          variant="secondary"
          label="Archive"
          onPress={() => {
            last.set(`archive ${count()}`);
            count.set(0);
          }}
        />
        <ToneButton
          testID="demo-fb-tag"
          size="xs"
          variant="ghost"
          label="Tag"
          onPress={() => last.set(`tag ${count()}`)}
        />
      </ToneFloatingBar>
      <Text testID="demo-fb-status" style={{ fontSize: 12, color: muted() }}>
        {`selected ${count()} · last ${last()}`}
      </Text>
    </View>
  );
}
