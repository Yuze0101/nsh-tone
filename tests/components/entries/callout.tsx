import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneButton, ToneCallout, type ToneCalloutTone } from "nsh-tone";

function CalloutFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const muted = () => String(token("tone-ink-muted"));
  const actionLog = signal("none");
  const dismissLog = signal("none");
  const collapseLog = signal("none");
  const controlledLog = signal("none");
  const ctrlOpen = signal(true);
  const tones: ReadonlyArray<ToneCalloutTone> = [
    "neutral",
    "info",
    "success",
    "warning",
    "destructive",
    "danger",
    "ai",
  ];
  const bodies: Record<string, string> = {
    neutral: "Only measurable latency belongs in an SLO and every assumption needs a benchmark.",
    info: "Edge nodes retain active connections for up to 30 seconds during drain.",
    success: "Send ETag headers on polling endpoints to receive lightweight 304 responses.",
    warning: "Workspaces exceeding 1,200 requests per minute receive HTTP 429.",
    destructive: "Revoking a production key disconnects active clients immediately.",
    danger: "Danger alias resolves to destructive.",
    ai: "Semantic retrieval and summaries are linked to the live workspace index.",
  };
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Callout fixtures</Text>
      <View testID="toggle-scheme" role="button" focusable onPress={scheme} style={{ padding: 6, alignSelf: "flex-start" }}>
        <Text>toggle scheme</Text>
      </View>
      <Text testID="co-action-log" style={{ fontSize: 12, color: muted() }}>{`action ${actionLog()}`}</Text>
      <Text testID="co-dismiss-log" style={{ fontSize: 12, color: muted() }}>{`dismiss ${dismissLog()}`}</Text>
      <Text testID="co-collapse-log" style={{ fontSize: 12, color: muted() }}>{`collapse ${collapseLog()}`}</Text>
      <Text testID="co-controlled-log" style={{ fontSize: 12, color: muted() }}>{`controlled ${controlledLog()}`}</Text>

      <View style={{ gap: 8, width: 560 }}>
        {tones.map((tone) => (
          <ToneCallout
            testID={`co-tone-${tone}`}
            tone={tone}
            locale="en"
            cite={tone === "neutral" ? "Release Runbook · v2.4" : undefined}
          >
            {bodies[tone]}
          </ToneCallout>
        ))}
        <ToneCallout testID="co-variant" variant="destructive" locale="en">
          Variant alias uses the destructive tone.
        </ToneCallout>
        <ToneCallout testID="co-no-title" tone="warning" title={null} locale="en">
          Only measurable latency belongs in an SLO.
        </ToneCallout>
        <ToneCallout
          testID="co-no-title-dismiss"
          tone="info"
          title={null}
          dismissible
          locale="en"
          onDismiss={() => dismissLog.set("plain dismissed")}
        >
          Untitled callout with a dismiss button.
        </ToneCallout>
        <ToneCallout testID="co-no-title-cite" tone="neutral" title={null} cite="Runbook" locale="en">
          Untitled callout with a citation.
        </ToneCallout>
        <ToneCallout testID="co-icon-name" tone="info" icon="zap" title="Custom lucide icon" locale="en">
          Zap glyph supplied by name.
        </ToneCallout>
        <ToneCallout
          testID="co-action"
          tone="info"
          title="Caching tip"
          locale="en"
          action={
            <ToneButton
              testID="co-action-btn"
              size="xs"
              variant="secondary"
              label="Apply"
              onPress={() => actionLog.set("apply")}
            />
          }
        >
          Pass ETag headers on polling endpoints to avoid unchanged payloads.
        </ToneCallout>
        <ToneCallout
          testID="co-jsx"
          tone="warning"
          locale="en"
          icon={
            <Text testID="co-jsx-icon-text" style={{ fontSize: 12 }}>
              AI
            </Text>
          }
          title={
            <Text testID="co-jsx-title-text" style={{ fontSize: 14, fontWeight: 600 }}>
              Rich heading
            </Text>
          }
          cite={
            <Text testID="co-jsx-cite-text" style={{ fontSize: 13, color: muted() }}>
              Handbook
            </Text>
          }
          action={
            <ToneButton
              testID="co-jsx-action"
              size="xs"
              variant="secondary"
              label="Swap"
              onPress={() => actionLog.set("swap")}
            />
          }
        >
          <Text testID="co-jsx-body-text" style={{ fontSize: 14 }}>
            Rich body content
          </Text>
        </ToneCallout>
        <ToneCallout testID="co-cite-jsx" tone="neutral" title="Cited" locale="en" cite={<Text testID="co-cite-jsx-text">Spec §4</Text>}>
          JSX citation body.
        </ToneCallout>
        <ToneCallout
          testID="co-dismiss"
          tone="info"
          title="Dismissible callout"
          dismissible
          locale="en"
          onDismiss={() => dismissLog.set("dismissed")}
        >
          Dismiss hides this callout with a reveal collapse.
        </ToneCallout>
        <ToneCallout testID="co-zh-neutral" tone="neutral" locale="zh-CN">
          只有可量化的延迟才适合写入 SLO。
        </ToneCallout>
        <ToneCallout testID="co-zh-ai" tone="ai" locale="zh-CN">
          语义检索已接入当前知识库索引。
        </ToneCallout>
        <ToneCallout
          testID="co-collapse"
          tone="info"
          title="Collapsible callout"
          collapsible
          locale="en"
          onOpenChange={(open) => collapseLog.set(`open ${open}`)}
        >
          Collapsible body copy revealed by the heading trigger.
        </ToneCallout>
        <ToneCallout
          testID="co-collapse-closed"
          tone="warning"
          title="Starts closed"
          collapsible
          defaultOpen={false}
          locale="en"
        >
          Hidden until expanded by the trigger.
        </ToneCallout>
        <ToneCallout
          testID="co-collapse-controlled"
          tone="success"
          title="Controlled collapse"
          collapsible
          open={ctrlOpen()}
          locale="en"
          onOpenChange={(open) => controlledLog.set(`open ${open}`)}
        >
          The app owns this open state.
        </ToneCallout>
        <ToneButton testID="co-ctrl-close" size="xs" variant="secondary" label="Close controlled" onPress={() => ctrlOpen.set(false)} />
        <ToneButton testID="co-ctrl-open" size="xs" variant="secondary" label="Open controlled" onPress={() => ctrlOpen.set(true)} />
        <ToneCallout testID="co-role-override" tone="info" role="alert" title="Forced alert" locale="en">
          Explicit alert role.
        </ToneCallout>
        <ToneCallout testID="co-role-none" tone="neutral" role="none" title="No role" locale="en">
          Explicit none role.
        </ToneCallout>
        <ToneCallout testID="co-labeled" tone="neutral" accessibilityLabel="Design note" title="Labeled callout" locale="en">
          A labelled note for screen readers.
        </ToneCallout>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <CalloutFixture />
  </Window>
));
