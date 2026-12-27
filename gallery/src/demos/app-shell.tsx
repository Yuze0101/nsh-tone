import { signal, Text, token, View } from "nsh";
import { ToneAppShell, ToneButton } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const subtle = () => String(token("tone-bg-subtle"));

/**
 * Gallery demo for `app-shell` (ToneAppShell): a contained desktop shell
 * (sidebar, header, main, inspector) with a collapsible inspector and a logged
 * action; prefix `demo-ash-`.
 */
export function AppShellDemo() {
  const inspOpen = signal(true);
  const last = signal("none");
  return (
    <View testID="demo-as" style={{ gap: 8, width: "100%" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <View style={{ gap: 2 }}>
          <Text testID="demo-ash-caption" style={{ fontSize: 13, fontWeight: 600, color: ink() }}>
            App shell
          </Text>
          <Text style={{ fontSize: 12, color: muted() }}>
            Sidebar · header · main well · inspector · mobile falls back to sheets
          </Text>
        </View>
        <Text testID="demo-ash-status" style={{ fontSize: 12, color: muted() }}>
          {`inspector ${inspOpen() ? "open" : "closed"} · last ${last()}`}
        </Text>
      </View>
      <View style={{ width: "100%", height: 300, borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: String(token("tone-border")) }}>
        <ToneAppShell
          testID="demo-ash-shell"
          contained
          forceMobile={false}
          sidebarHeader={<Text style={{ fontSize: 14, fontWeight: 600, color: ink() }}>Tone</Text>}
          sidebar={
            <View style={{ gap: 6 }}>
              <Text testID="demo-ash-nav" style={{ fontSize: 13, fontWeight: 500, color: ink() }}>Overview</Text>
              <Text style={{ fontSize: 13, color: muted() }}>Inbox</Text>
              <Text style={{ fontSize: 13, color: muted() }}>Settings</Text>
            </View>
          }
          sidebarFooter={<Text style={{ fontSize: 12, color: muted() }}>v1.3</Text>}
          header={<Text testID="demo-ash-header" style={{ fontSize: 14, fontWeight: 500, color: ink() }}>Overview</Text>}
          inspectorTitle="Details"
          inspector={
            <View style={{ gap: 6 }}>
              <Text testID="demo-ash-inspector-body" style={{ fontSize: 13, color: muted() }}>Inspector body</Text>
              <ToneButton testID="demo-ash-close" size="xs" variant="secondary" label="Close inspector" onPress={() => { inspOpen.set(false); last.set("close inspector"); }} />
            </View>
          }
          inspectorOpen={inspOpen()}
          onInspectorClose={() => { inspOpen.set(false); last.set("inspector closed"); }}
        >
          <View testID="demo-ash-main" style={{ gap: 8 }}>
            <Text style={{ fontSize: 14, color: ink() }}>Main content</Text>
            <Text style={{ fontSize: 12, color: muted() }}>Padded well with xl max width.</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              <ToneButton testID="demo-ash-run" size="sm" label="Run" onPress={() => last.set("run")} />
              <ToneButton testID="demo-ash-toggle" size="sm" variant="secondary" label={inspOpen() ? "Hide" : "Show"} onPress={() => { inspOpen.update((v) => !v); last.set("toggle inspector"); }} />
            </View>
            <View style={{ height: 40, borderRadius: 10, backgroundColor: subtle() }} />
          </View>
        </ToneAppShell>
      </View>
    </View>
  );
}
