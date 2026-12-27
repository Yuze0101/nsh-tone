import { signal, Text, token, View } from "nsh";
import { ToneButton, ToneSplitPane } from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const subtle = () => String(token("tone-bg-subtle"));

function Pane(props: { testID: string; label: string; hint: string; bg?: string }) {
  return (
    <View style={{ flex: 1, padding: 10, gap: 2, backgroundColor: props.bg }}>
      <Text testID={props.testID} style={{ fontSize: 13, fontWeight: 500, color: ink() }}>
        {props.label}
      </Text>
      <Text style={{ fontSize: 12, color: muted() }}>{props.hint}</Text>
    </View>
  );
}

/**
 * Gallery demo for `split-pane` (ToneSplitPane): a 2-pane workbench with
 * collapsible edges and a ratio readout, a 3-pane workbench with a third-pane
 * ratio, and a vertical split; prefix `demo-spl-`.
 */
export function SplitPaneDemo() {
  const ratio = signal("42%");
  const collapsed = signal("none");
  const third = signal("26%");
  return (
    <View testID="demo-sp" style={{ gap: 12, width: "100%" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <View style={{ gap: 2 }}>
          <Text testID="demo-spl-caption" style={{ fontSize: 13, fontWeight: 600, color: ink() }}>
            Split pane
          </Text>
          <Text style={{ fontSize: 12, color: muted() }}>
            Drag or arrow keys · double press resets · collapsible edges · three panes
          </Text>
        </View>
        <Text testID="demo-spl-status" style={{ fontSize: 12, color: muted() }}>
          {`ratio ${ratio()} · collapsed ${collapsed()} · third ${third()}`}
        </Text>
      </View>
      <View style={{ width: "100%", height: 180 }}>
        <ToneSplitPane
          testID="demo-spl-main"
          defaultRatio={0.42}
          collapsible="both"
          firstLabel="Show files"
          secondLabel="Show editor"
          onRatioChange={(r) => ratio.set(`${Math.round(r * 100)}%`)}
          onCollapsedChange={(c) => collapsed.set(c ?? "none")}
          first={<Pane testID="demo-spl-files" label="Files" hint="Drag the divider" />}
          second={<Pane testID="demo-spl-editor" label="Editor" hint="Collapse from the divider" bg={subtle()} />}
        />
      </View>
      <View style={{ width: "100%", height: 180 }}>
        <ToneSplitPane
          testID="demo-spl-three"
          defaultRatio={0.24}
          defaultThirdRatio={0.26}
          onThirdRatioChange={(r) => third.set(`${Math.round(r * 100)}%`)}
          first={<Pane testID="demo-spl-three-first-text" label="Explorer" hint="24%" />}
          second={<Pane testID="demo-spl-three-second-text" label="Canvas" hint="50%" bg={subtle()} />}
          third={<Pane testID="demo-spl-three-third-text" label="Inspector" hint="26%" />}
        />
      </View>
    </View>
  );
}
