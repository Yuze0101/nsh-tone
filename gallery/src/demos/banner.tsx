import { signal, Text, token, View } from "nsh";
import { ToneBanner, ToneButton } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

/**
 * Gallery demo for `banner` (ToneBanner): full-width announcement bars across
 * the semantic tones and variants, with a controlled dismissible info banner
 * (Restore brings it back), a success accent bar, a destructive bar whose Undo
 * action swaps its body, a solid AI bar and a status line.
 */
export function BannerDemo() {
  const infoOpen = signal(true);
  const infoLog = signal("none");
  const undone = signal(false);
  return (
    <View testID="demo-bn-wrap" style={{ gap: 8, alignItems: "stretch" }}>
      <ToneBanner testID="demo-bn-neutral" tone="neutral" title="Neutral">
        Maintenance window Sunday 02:00–02:15.
      </ToneBanner>
      <ToneBanner
        testID="demo-bn-info"
        tone="info"
        title="Update available"
        dismissible
        open={infoOpen()}
        onOpenChange={(open) => {
          infoOpen.set(open);
          infoLog.set(`info ${open}`);
        }}
      >
        v3.4 runtime is live with automatic region failover.
      </ToneBanner>
      <ToneBanner testID="demo-bn-success" tone="success" variant="accent" title="Release live">
        All 46 handbook pages passed build checks.
      </ToneBanner>
      <ToneBanner testID="demo-bn-warning" tone="warning" title="Quota notice">
        Monthly API usage reached 85%.
      </ToneBanner>
      <ToneBanner
        testID="demo-bn-destructive"
        tone="destructive"
        title="Sync paused"
        action={
          <ToneButton
            testID="demo-bn-undo"
            size="xs"
            variant="secondary"
            label={undone() ? "Archive" : "Undo"}
            onPress={() => undone.set(!undone())}
          />
        }
      >
        {undone()
          ? "Pause reverted; handbook-v3 is publishing again."
          : "handbook-v3 has unresolved conflicts; publishing paused."}
      </ToneBanner>
      <ToneBanner testID="demo-bn-ai" tone="ai" variant="solid" title="AI review ready">
        Glossary consistency scan finished across EN and JA drafts.
      </ToneBanner>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <ToneButton
          testID="demo-bn-restore"
          size="xs"
          variant="ghost"
          label="Restore info"
          disabled={infoOpen()}
          onPress={() => {
            infoOpen.set(true);
            infoLog.set("restored");
          }}
        />
        <Text testID="demo-bn-status" style={{ fontSize: 12, color: muted() }}>
          {`${infoOpen() ? "info open" : "info closed"} · ${infoLog()} · ${undone() ? "undone" : "archived"}`}
        </Text>
      </View>
    </View>
  );
}
