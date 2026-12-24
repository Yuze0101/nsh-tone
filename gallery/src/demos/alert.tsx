import { signal, Text, token, View } from "nsh";
import { ToneAlert, ToneButton } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `alert` (ToneAlert): the six semantic tones on the calm
 * notice surface, with a dismissible info alert (Restore brings it back), a
 * destructive alert with an Undo action that swaps its body, and a status line.
 */
export function AlertDemo() {
  const infoOpen = signal(true);
  const infoLog = signal("none");
  const undone = signal(false);
  return (
    <View testID="demo-al-wrap" style={{ gap: 8, alignItems: "stretch" }}>
      <ToneAlert testID="demo-al-neutral" tone="neutral" title="Neutral">
        Drafts save automatically after 30s idle.
      </ToneAlert>
      <ToneAlert
        testID="demo-al-info"
        tone="info"
        title="Info"
        dismissible
        open={infoOpen()}
        onOpenChange={(open) => {
          infoOpen.set(open);
          infoLog.set(`info ${open}`);
        }}
      >
        Changes take effect across devices after saving.
      </ToneAlert>
      <ToneAlert testID="demo-al-success" tone="success" title="Success">
        All 46 document indexes passed verification.
      </ToneAlert>
      <ToneAlert testID="demo-al-warning" tone="warning" title="Warning">
        Monthly export quota has reached 85%.
      </ToneAlert>
      <ToneAlert
        testID="demo-al-destructive"
        tone="destructive"
        title="Destructive"
        action={
          <ToneButton
            testID="demo-al-undo"
            size="xs"
            variant="secondary"
            label={undone() ? "Archive" : "Undo"}
            onPress={() => undone.set(!undone())}
          />
        }
      >
        {undone()
          ? "Archive undone; handbook-v3 is active."
          : "handbook-v3 archived; public links paused."}
      </ToneAlert>
      <ToneAlert testID="demo-al-ai" tone="ai" title="AI">
        Detected 2 inconsistent glossary terms across linked docs.
      </ToneAlert>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <ToneButton
          testID="demo-al-restore"
          size="xs"
          variant="ghost"
          label="Restore info"
          disabled={infoOpen()}
          onPress={() => {
            infoOpen.set(true);
            infoLog.set("restored");
          }}
        />
        <Text testID="demo-al-status" style={{ fontSize: 12, color: muted() }}>
          {`${infoOpen() ? "info open" : "info closed"} · ${infoLog()} · ${undone() ? "undone" : "archived"}`}
        </Text>
      </View>
    </View>
  );
}
