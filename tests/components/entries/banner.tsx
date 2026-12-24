import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneBanner, ToneButton, type ToneBannerTone } from "nsh-tone";

function BannerFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const muted = () => String(token("tone-ink-muted"));
  const dismissOpenLog = signal("none");
  const dismissedLog = signal("none");
  const actionLog = signal("none");
  const controlled = signal(true);
  const controlledOpenLog = signal("none");
  const controlledDismissLog = signal("none");
  const tones: ReadonlyArray<ToneBannerTone> = [
    "neutral",
    "info",
    "success",
    "warning",
    "destructive",
    "danger",
    "ai",
  ];
  const titles: Record<string, string> = {
    neutral: "Neutral",
    info: "Info",
    success: "Success",
    warning: "Warning",
    destructive: "Destructive",
    danger: "Danger alias",
    ai: "AI",
  };
  const bodies: Record<string, string> = {
    neutral: "Maintenance window Sunday 02:00–02:15.",
    info: "v3.4 runtime is live with region failover.",
    success: "All 46 handbook pages passed build checks.",
    warning: "Monthly API usage reached 85%.",
    destructive: "handbook-v3 archived; public links paused.",
    danger: "Danger alias resolves to destructive.",
    ai: "Glossary consistency scan finished across EN and JA.",
  };
  const six = ["neutral", "info", "success", "warning", "destructive", "ai"] as const;
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">Banner fixtures</Text>
      <View testID="toggle-scheme" role="button" focusable onPress={scheme} style={{ padding: 6, alignSelf: "flex-start" }}>
        <Text>toggle scheme</Text>
      </View>

      <View style={{ gap: 8, width: 560 }}>
        {tones.map((tone) => (
          <ToneBanner testID={`bn-tone-${tone}`} tone={tone} title={titles[tone]}>
            {bodies[tone]}
          </ToneBanner>
        ))}
        {six.map((tone) => (
          <ToneBanner testID={`bn-accent-${tone}`} tone={tone} variant="accent" title={`Accent ${titles[tone]}`}>
            {bodies[tone]}
          </ToneBanner>
        ))}
        {six.map((tone) => (
          <ToneBanner testID={`bn-solid-${tone}`} tone={tone} variant="solid" title={`Solid ${titles[tone]}`}>
            {bodies[tone]}
          </ToneBanner>
        ))}
        <ToneBanner testID="bn-sm" tone="info" size="sm" title="Small banner">
          Six-point vertical padding.
        </ToneBanner>
        <ToneBanner testID="bn-title-only" tone="info" title="Title only banner" />
        <ToneBanner testID="bn-body-only" tone="neutral">
          Body only banner without a title.
        </ToneBanner>
        <ToneBanner
          testID="bn-jsx"
          tone="warning"
          icon={
            <Text testID="bn-jsx-icon-text" style={{ fontSize: 12 }}>
              AI
            </Text>
          }
          title={
            <Text testID="bn-jsx-title-text" style={{ fontSize: 14, fontWeight: 600 }}>
              Rich title
            </Text>
          }
          action={
            <ToneButton
              testID="bn-jsx-action"
              size="xs"
              variant="secondary"
              label="Details"
              onPress={() => actionLog.set("details")}
            />
          }
        >
          <Text testID="bn-jsx-body-text" style={{ fontSize: 14 }}>
            Rich body content
          </Text>
        </ToneBanner>
        <ToneBanner testID="bn-icon-name" tone="info" icon="zap" title="Custom lucide icon">
          Zap glyph supplied by name.
        </ToneBanner>
        <ToneBanner testID="bn-labeled" tone="neutral" accessibilityLabel="Release notice" title="Labeled banner">
          A labelled landmark for screen readers.
        </ToneBanner>
        <ToneBanner testID="bn-role-override" tone="neutral" role="alert" title="Forced alert role">
          Explicit role override.
        </ToneBanner>
        <ToneBanner testID="bn-role-none" tone="neutral" role="none" title="Role none">
          Explicit none role.
        </ToneBanner>
        <ToneBanner
          testID="bn-zh-region"
          tone="info"
          locale="zh-CN"
          title={
            <Text testID="bn-zh-title-text" style={{ fontSize: 14, fontWeight: 600 }}>
              维护通知
            </Text>
          }
        >
          本周日进行例行维护。
        </ToneBanner>
      </View>

      <View style={{ gap: 8, width: 560 }}>
        <ToneBanner
          testID="bn-dismiss"
          tone="info"
          title="Dismissible info"
          dismissible
          onOpenChange={(open) => dismissOpenLog.set(`open ${open}`)}
          onDismiss={() => dismissedLog.set("dismissed")}
        >
          Dismiss hides this banner with a reveal collapse.
        </ToneBanner>
        <ToneBanner
          testID="bn-controlled"
          tone="destructive"
          title="Controlled destructive"
          dismissible
          open={controlled()}
          onOpenChange={(open) => controlledOpenLog.set(`open ${open}`)}
          onDismiss={() => controlledDismissLog.set("dismissed")}
        >
          The app owns visibility while controlled.
        </ToneBanner>
        <ToneBanner testID="bn-zh-dismiss" tone="warning" title="提示标题" dismissible locale="zh-CN">
          这是一条可关闭的中文横幅。
        </ToneBanner>
        <ToneBanner
          testID="bn-solid-dismiss"
          tone="neutral"
          variant="solid"
          title="Solid dismiss"
          dismissible
          locale="en"
        >
          Dismiss glyph uses the on-primary ink.
        </ToneBanner>
        <ToneButton testID="bn-ctrl-close" size="xs" variant="secondary" label="Close controlled" onPress={() => controlled.set(false)} />
        <ToneButton testID="bn-ctrl-open" size="xs" variant="secondary" label="Open controlled" onPress={() => controlled.set(true)} />
      </View>

      <Text testID="bn-dismiss-log" style={{ fontSize: 12, color: muted() }}>{`dismiss ${dismissOpenLog()} · ${dismissedLog()}`}</Text>
      <Text testID="bn-controlled-log" style={{ fontSize: 12, color: muted() }}>{`controlled ${controlledOpenLog()} · ${controlledDismissLog()}`}</Text>
      <Text testID="bn-action-log" style={{ fontSize: 12, color: muted() }}>{`action ${actionLog()}`}</Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <BannerFixture />
  </Window>
));
