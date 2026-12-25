import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneCallout, type ToneCalloutTone } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const TONES: ReadonlyArray<Exclude<ToneCalloutTone, "danger">> = [
  "neutral",
  "info",
  "success",
  "warning",
  "destructive",
  "ai",
];
const BODIES: Record<Exclude<ToneCalloutTone, "danger">, string> = {
  neutral: "Only measurable latency belongs in an SLO; everything else is an unverified assumption.",
  info: "Edge nodes retain active connections for up to 30 seconds during regional drain.",
  success: "Send ETag headers on polling endpoints to receive lightweight 304 responses.",
  warning: "Workspaces exceeding 1,200 requests per minute receive HTTP 429 with Retry-After.",
  destructive: "Revoking a production key disconnects active clients immediately; rotate first.",
  ai: "Semantic retrieval and generated summaries are linked to the live workspace index.",
};
const LABELS: Record<Exclude<ToneCalloutTone, "danger">, string> = {
  neutral: "Neutral",
  info: "Info",
  success: "Success",
  warning: "Warning",
  destructive: "Destructive",
  ai: "AI",
};

/**
 * Gallery demo for `callout` (ToneCallout): switch semantic tones, toggle
 * collapsible mode on the main callout, and dismiss/restore a second callout
 * while a status line records tone, mode, visibility and collapse changes.
 */
export function CalloutDemo() {
  const tone = signal<Exclude<ToneCalloutTone, "danger">>("info");
  const collapsible = signal(false);
  const showDismiss = signal(true);
  const collapseLog = signal("none");
  return (
    <View testID="demo-co-wrap" style={{ gap: 10, alignItems: "stretch" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
        {TONES.map((t) => (
          <ToneButton
            testID={`demo-co-pick-${t}`}
            size="xs"
            variant="secondary"
            selected={tone() === t}
            label={LABELS[t]}
            onPress={() => tone.set(t)}
          />
        ))}
        <ToneButton
          testID="demo-co-collapsible"
          size="xs"
          variant="secondary"
          selected={collapsible()}
          label={collapsible() ? "Collapsible: on" : "Collapsible: off"}
          onPress={() => collapsible.set(!collapsible())}
        />
      </View>
      <ToneCallout
        testID="demo-co"
        tone={tone()}
        collapsible={collapsible()}
        cite={tone() === "neutral" ? "Release Runbook · v2.4" : undefined}
        locale="en"
        onOpenChange={(open) => collapseLog.set(`open ${open}`)}
      >
        {BODIES[tone()]}
      </ToneCallout>
      {showDismiss() ? (
        <ToneCallout
          testID="demo-co-dismiss"
          tone="info"
          title="Dismissible callout"
          dismissible
          locale="en"
          onDismiss={() => showDismiss.set(false)}
        >
          Dismiss hides this callout with a reveal collapse.
        </ToneCallout>
      ) : null}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <ToneButton
          testID="demo-co-restore"
          size="xs"
          variant="ghost"
          label="Restore callout"
          disabled={showDismiss()}
          onPress={() => showDismiss.set(true)}
        />
        <Text testID="demo-co-status" style={{ fontSize: 12, color: muted() }}>
          {`${tone()} · collapsible ${collapsible() ? "on" : "off"} · ${showDismiss() ? "shown" : "dismissed"} · ${collapseLog()}`}
        </Text>
      </View>
    </View>
  );
}
