import { mount, signal, Text, View, token, colorScheme, setColorScheme } from "nsh";
import { Window } from "nsh/desktop";
import { ToneStatusView, type ToneStatusKind } from "nsh-tone";

function StatusViewFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const muted = () => String(token("tone-ink-muted"));
  const actionLog = signal("none");
  const presetStatuses: ReadonlyArray<ToneStatusKind> = [
    "empty",
    "404",
    "403",
    "500",
    "offline",
    "rate-limited",
  ];
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 10, backgroundColor: String(token("tone-bg")) }}>
      <Text testID="root-title">StatusView fixtures</Text>
      <View testID="toggle-scheme" role="button" focusable onPress={scheme} style={{ padding: 6, alignSelf: "flex-start" }}>
        <Text>toggle scheme</Text>
      </View>

      <Text testID="sv-action-log" style={{ fontSize: 12, color: muted() }}>{`action ${actionLog()}`}</Text>

      <View style={{ gap: 10, width: 560 }}>
        {presetStatuses.map((status) => (
          <ToneStatusView
            testID={`sv-${status}`}
            status={status}
            traceId={status === "500" ? "req_94f2a8c" : undefined}
            primaryAction={{
              label: "Retry",
              onClick: () => actionLog.set(`${status} primary`),
            }}
            secondaryAction={
              status === "404"
                ? { label: "Back home", onClick: () => actionLog.set(`${status} secondary`) }
                : undefined
            }
            locale="en"
          />
        ))}

        <ToneStatusView
          testID="sv-custom"
          status="404"
          title="Page moved"
          description="Try the new docs path or go back home."
          code="HTTP 404"
          traceId="req_custom_77ab12"
          primaryAction={{
            label: "Retry",
            icon: "refresh-cw",
            onClick: () => actionLog.set("custom primary"),
          }}
          secondaryAction={{ label: "Back home", onClick: () => actionLog.set("custom secondary") }}
          locale="en"
        />
        <ToneStatusView
          testID="sv-primary-icon"
          status="empty"
          traceId="req_primary_icon"
          primaryAction={{
            label: "Create item",
            icon: "plus",
            onClick: () => actionLog.set("primary icon"),
          }}
          locale="en"
        />
        <ToneStatusView testID="sv-no-desc" status="500" description="" title="Quiet error" locale="en" />
        <ToneStatusView testID="sv-no-code" status="404" code="" title="No code" description="Code hidden on purpose." locale="en" />
        <ToneStatusView testID="sv-code-empty" status="empty" code="CUSTOM" title="Empty with code" locale="en" />
        <ToneStatusView testID="sv-compact" status="403" compact locale="en" />
        <ToneStatusView testID="sv-no-illus" status="empty" illustration={false} locale="en" />
        <ToneStatusView testID="sv-custom-illus" status="404" illustration="offline" title="Custom illustration" locale="en" />
        <ToneStatusView testID="sv-zh" status="offline" locale="zh-CN" traceId="trace_zh_123" primaryAction={{ label: "重试", onClick: () => actionLog.set("zh primary") }} secondaryAction={{ label: "返回首页", onClick: () => actionLog.set("zh secondary") }} />
        <ToneStatusView testID="sv-role-override" status="500" role="status" title="Forced status" locale="en" />
        <ToneStatusView testID="sv-role-none" status="404" role="none" title="No role" locale="en" />
        <ToneStatusView testID="sv-labeled" status="empty" accessibilityLabel="Library empty" locale="en" />
      </View>

    </View>
  );
}

mount(() => (
  <Window id="main">
    <StatusViewFixture />
  </Window>
));
