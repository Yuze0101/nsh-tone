import { mount, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneCallout, toneFontFamily } from "nsh-tone";

function CalloutShot() {
  return (
    <View style={{ flex: 1, padding: 24, gap: 14, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: String(token("tone-ink")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          ToneCallout
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: String(token("tone-ink-muted")),
            fontFamily: toneFontFamily("system"),
          }}
        >
          Tone UI knowledge-base callout · 6 tones · collapsible · cite · action · dismiss
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
        <View style={{ width: 348, gap: 8 }}>
          <ToneCallout testID="shot-co-neutral" tone="neutral" locale="en" cite="Release Runbook · v2.4">
            Only measurable latency belongs in an SLO; everything else is an unverified assumption.
          </ToneCallout>
          <ToneCallout testID="shot-co-info" tone="info" locale="en">
            Edge nodes retain active connections for up to 30 seconds during regional drain.
          </ToneCallout>
          <ToneCallout testID="shot-co-warning" tone="warning" locale="en">
            Workspaces exceeding 1,200 requests per minute receive HTTP 429.
          </ToneCallout>
          <ToneCallout testID="shot-co-destructive" tone="destructive" locale="en">
            Revoking a production key disconnects active clients immediately.
          </ToneCallout>
          <ToneCallout testID="shot-co-ai" tone="ai" locale="en">
            Semantic retrieval and generated summaries are linked to the live workspace index.
          </ToneCallout>
        </View>
        <View style={{ width: 348, gap: 8 }}>
          <ToneCallout testID="shot-co-collapse" tone="success" title="Tip" collapsible locale="en">
            Send ETag headers on polling endpoints to receive lightweight 304 responses.
          </ToneCallout>
          <ToneCallout testID="shot-co-dismiss" tone="info" title="Caching tip" dismissible locale="en">
            Pass ETag headers to avoid unchanged payloads.
          </ToneCallout>
          <ToneCallout testID="shot-co-plain" tone="warning" title={null} locale="en">
            Only measurable latency belongs in an SLO.
          </ToneCallout>
          <ToneCallout testID="shot-co-cite" tone="ai" title="AI Note" locale="en" cite="API Handbook · v2.4">
            Semantic retrieval and generated summaries are linked to the live workspace index.
          </ToneCallout>
        </View>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <CalloutShot />
  </Window>
));
