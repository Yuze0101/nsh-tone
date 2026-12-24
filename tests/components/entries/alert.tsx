import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneAlert, ToneButton, type ToneAlertTone } from "nsh-tone";

function AlertFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const muted = () => String(token("tone-ink-muted"));
  const dismissOpenLog = signal("none");
  const dismissedLog = signal("none");
  const actionLog = signal("none");
  const controlled = signal(true);
  const controlledOpenLog = signal("none");
  const controlledDismissLog = signal("none");
  const tones: ReadonlyArray<ToneAlertTone> = [
    "neutral",
    "info",
    "success",
    "warning",
    "destructive",
    "danger",
    "ai",
  ];
  const bodies: Record<string, string> = {
    neutral: "Drafts save automatically after 30s idle.",
    info: "Changes take effect across devices after saving.",
    success: "All 46 document indexes passed verification.",
    warning: "Monthly export quota has reached 85%.",
    destructive: "handbook-v3 archived; public links paused.",
    danger: "Danger alias resolves to destructive.",
    ai: "Detected 2 inconsistent glossary terms across linked docs.",
  };
  const titles: Record<string, string> = {
    neutral: "Neutral",
    info: "Info",
    success: "Success",
    warning: "Warning",
    destructive: "Destructive",
    danger: "Danger alias",
    ai: "AI",
  };
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Alert fixtures</Text>
      <View testID="toggle-scheme" role="button" focusable onPress={scheme} style={{ padding: 6, alignSelf: "flex-start" }}>
        <Text>toggle scheme</Text>
      </View>

      <View style={{ gap: 8, width: 560 }}>
        {tones.map((tone) => (
          <ToneAlert testID={`al-tone-${tone}`} tone={tone} title={titles[tone]} dismissible={false}>
            {bodies[tone]}
          </ToneAlert>
        ))}
        <ToneAlert testID="al-outline-neutral" tone="neutral" variant="outline" title="Outline neutral">
          Transparent paper with a neutral edge.
        </ToneAlert>
        <ToneAlert testID="al-outline-destructive" tone="destructive" variant="outline" title="Outline destructive">
          Transparent paper with a danger edge.
        </ToneAlert>
        <ToneAlert testID="al-outline-warning" tone="warning" variant="outline" title="Outline warning">
          Transparent paper with a neutral edge.
        </ToneAlert>
        {(["neutral", "info", "success", "warning", "destructive", "ai"] as const).map((tone) => (
          <ToneAlert testID={`al-soft-${tone}`} tone={tone} variant="soft" title={`Soft ${titles[tone]}`}>
            {bodies[tone]}
          </ToneAlert>
        ))}
        <ToneAlert testID="al-title-only" tone="info" title="Title only notice" />
        <ToneAlert testID="al-body-only" tone="success">
          Body only notice without a title.
        </ToneAlert>
        <ToneAlert
          testID="al-jsx"
          tone="warning"
          icon={
            <Text testID="al-jsx-icon-text" style={{ fontSize: 12 }}>
              AI
            </Text>
          }
          title={
            <Text testID="al-jsx-title-text" style={{ fontSize: 14, fontWeight: 600 }}>
              Rich title
            </Text>
          }
          action={
            <ToneButton
              testID="al-jsx-action"
              size="xs"
              variant="secondary"
              label="Undo"
              onPress={() => actionLog.set("undo")}
            />
          }
        >
          <Text testID="al-jsx-body-text" style={{ fontSize: 14 }}>
            Rich body content
          </Text>
        </ToneAlert>
        <ToneAlert testID="al-icon-name" tone="info" icon="zap" title="Custom lucide icon">
          Zap glyph supplied by name.
        </ToneAlert>
        <ToneAlert testID="al-labeled" tone="neutral" accessibilityLabel="Storage notice" title="Labeled notice">
          A labelled landmark for screen readers.
        </ToneAlert>
        <ToneAlert testID="al-live" tone="info" live title="Live notice">
          Announced with role status.
        </ToneAlert>
        <ToneAlert testID="al-role-override" tone="neutral" role="alert" title="Forced alert role">
          Explicit role override.
        </ToneAlert>
        <ToneAlert testID="al-role-none" tone="neutral" role="none" title="Role none">
          Explicit none role.
        </ToneAlert>
      </View>

      <View style={{ gap: 8, width: 560 }}>
        <ToneAlert
          testID="al-dismiss"
          tone="info"
          title="Dismissible info"
          dismissible
          onOpenChange={(open) => dismissOpenLog.set(`open ${open}`)}
          onDismiss={() => dismissedLog.set("dismissed")}
        >
          Dismiss hides this notice with a reveal collapse.
        </ToneAlert>
        <ToneAlert
          testID="al-controlled"
          tone="destructive"
          title="Controlled destructive"
          dismissible
          open={controlled()}
          onOpenChange={(open) => controlledOpenLog.set(`open ${open}`)}
          onDismiss={() => controlledDismissLog.set("dismissed")}
        >
          The app owns visibility while controlled.
        </ToneAlert>
        <ToneAlert testID="al-zh-dismiss" tone="warning" title="提示标题" dismissible locale="zh-CN">
          这是一条可关闭的中文提示。
        </ToneAlert>
        <ToneButton testID="al-ctrl-close" size="xs" variant="secondary" label="Close controlled" onPress={() => controlled.set(false)} />
        <ToneButton testID="al-ctrl-open" size="xs" variant="secondary" label="Open controlled" onPress={() => controlled.set(true)} />
      </View>

      <Text testID="al-dismiss-log" style={{ fontSize: 12, color: muted() }}>{`dismiss ${dismissOpenLog()} · ${dismissedLog()}`}</Text>
      <Text testID="al-controlled-log" style={{ fontSize: 12, color: muted() }}>{`controlled ${controlledOpenLog()} · ${controlledDismissLog()}`}</Text>
      <Text testID="al-action-log" style={{ fontSize: 12, color: muted() }}>{`action ${actionLog()}`}</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <AlertFixture />
  </Window>
));
