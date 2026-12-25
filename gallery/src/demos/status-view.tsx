import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneStatusView, type ToneStatusKind } from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
type DemoKind = "404" | "500" | "offline" | "rate-limited";
const KINDS: ReadonlyArray<DemoKind> = ["404", "500", "offline", "rate-limited"];

/**
 * Gallery demo for `status-view` (ToneStatusView): switch between the 404,
 * 500, offline and rate-limited presets, retry to bump the trace ID, and log
 * the secondary action.
 */
export function StatusViewDemo() {
  const kind = signal<DemoKind>("404");
  const retries = signal(0);
  const log = signal("none");
  return (
    <View testID="demo-sv-wrap" style={{ gap: 10, alignItems: "stretch" }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        {KINDS.map((k) => (
          <ToneButton
            testID={`demo-sv-pick-${k}`}
            size="xs"
            variant="secondary"
            selected={kind() === k}
            label={k === "rate-limited" ? "Rate limited" : k === "offline" ? "Offline" : k}
            onPress={() => {
              kind.set(k);
              retries.set(0);
            }}
          />
        ))}
      </View>
      <ToneStatusView
        testID="demo-sv"
        status={kind()}
        locale="en"
        traceId={retries() > 0 ? `req_94f2a8c · retry #${retries()}` : "req_94f2a8c"}
        primaryAction={{
          label: "Retry",
          icon: "refresh-cw",
          onClick: () => retries.set(retries() + 1),
        }}
        secondaryAction={{ label: "Home", onClick: () => log.set("home") }}
      />
      <Text testID="demo-sv-status" style={{ fontSize: 12, color: muted() }}>
        {`${kind()} · retries ${retries()} · ${log()}`}
      </Text>
    </View>
  );
}
