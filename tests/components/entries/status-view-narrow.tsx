import { mount, Text, View, token } from "nsh";
import { Window } from "nsh/desktop";
import { ToneStatusView } from "nsh-tone";

function StatusViewNarrow() {
  return (
    <View style={{ flex: 1, padding: 16, gap: 12, backgroundColor: String(token("tone-bg")) }}>
      <ToneStatusView
        testID="sv-narrow"
        status="500"
        title="Internal service error"
        description="Something went wrong on our side. Retry or share the Trace ID with support."
        traceId="req_94f2a8c_very_long_trace_identifier_0123456789"
        primaryAction={{ label: "Retry request", icon: "refresh-cw", onClick: () => undefined }}
        secondaryAction={{ label: "Back home", onClick: () => undefined }}
        locale="en"
      />
      <ToneStatusView
        testID="sv-narrow-zh"
        status="404"
        locale="zh-CN"
        traceId="req_zh_123"
        primaryAction={{ label: "重试", onClick: () => undefined }}
      />
      <ToneStatusView testID="sv-narrow-compact" status="offline" compact locale="en" />
      <Text testID="sv-narrow-caption" style={{ fontSize: 12, color: String(token("tone-ink-muted")) }}>
        narrow status fixture
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <StatusViewNarrow />
  </Window>
));
