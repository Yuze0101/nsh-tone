import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import { ToneSplitPane } from "nsh-tone";

function append(current: string, entry: string): string {
  return current === "none" ? entry : `${current}|${entry}`;
}

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const subtle = () => String(token("tone-bg-subtle"));

function PaneBody(props: { testID: string; label: string; bg?: string }) {
  return (
    <View style={{ flex: 1, padding: 8, backgroundColor: props.bg }}>
      <Text testID={props.testID} style={{ fontSize: 12, color: ink() }}>
        {props.label}
      </Text>
    </View>
  );
}

function SplitPaneFixture() {
  const log = signal("none");
  const push = (entry: string) => log.update((c) => append(c, entry));
  const zh = signal(false);
  const locale = () => (zh() ? "zh-CN" : "en");

  const controlledRatio = signal(0.5);
  const controlledCollapsed = signal<"first" | "second" | "third" | null>(null);
  const controlledThird = signal(0.3);
  const bareCollapsed = signal<"first" | "second" | "third" | null>(null);

  return (
    <View
      testID="sp-root"
      style={{ flex: 1, padding: 16, gap: 10, backgroundColor: String(token("tone-bg")) }}
    >
      <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
        <Text style={{ fontSize: 16, fontWeight: 600, color: ink() }}>SplitPane fixtures</Text>
        <View
          testID="sp-scheme"
          role="button"
          onPress={() => setColorScheme(colorScheme() === "dark" ? "light" : "dark")}
          style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: subtle() }}
        >
          <Text style={{ fontSize: 12, color: ink() }}>Scheme</Text>
        </View>
        <View
          testID="sp-zh"
          role="button"
          onPress={() => zh.update((v) => !v)}
          style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: subtle() }}
        >
          <Text style={{ fontSize: 12, color: ink() }}>Locale</Text>
        </View>
      </View>
      <Text testID="sp-log" style={{ fontSize: 12, color: muted() }}>
        {log()}
      </Text>

      {/* Two-pane horizontal, uncontrolled, collapsible both edges. */}
      <View style={{ width: 640, height: 140 }}>
        <ToneSplitPane
          testID="sp-main"
          locale={locale()}
          defaultRatio={0.42}
          collapsible="both"
          firstLabel="Navigator"
          onRatioChange={(r) => push(`main:${r.toFixed(2)}`)}
          onCollapsedChange={(c) => push(`collapse:${c ?? "none"}`)}
          first={<PaneBody testID="sp-main-first-text" label="First pane" />}
          second={<PaneBody testID="sp-main-second-text" label="Second pane" bg={subtle()} />}
        />
      </View>

      {/* Three-pane horizontal, uncontrolled. */}
      <View style={{ width: 640, height: 140 }}>
        <ToneSplitPane
          testID="sp-three"
          locale={locale()}
          defaultRatio={0.24}
          defaultThirdRatio={0.26}
          collapsible="both"
          firstLabel="Files"
          secondLabel="Canvas"
          thirdLabel="Inspector"
          onRatioChange={(r) => push(`three-r1:${r.toFixed(2)}`)}
          onThirdRatioChange={(r) => push(`three-r3:${r.toFixed(2)}`)}
          onCollapsedChange={(c) => push(`three-collapse:${c ?? "none"}`)}
          first={<PaneBody testID="sp-three-first-text" label="Files" />}
          second={<PaneBody testID="sp-three-second-text" label="Canvas" bg={subtle()} />}
          third={<PaneBody testID="sp-three-third-text" label="Inspector" />}
        />
      </View>

      {/* Vertical direction. */}
      <View style={{ width: 400, height: 420 }}>
        <ToneSplitPane
          testID="sp-vert"
          locale={locale()}
          direction="vertical"
          defaultRatio={0.4}
          stackBelow={200}
          onRatioChange={(r) => push(`vert:${r.toFixed(2)}`)}
          first={<PaneBody testID="sp-vert-first-text" label="Top pane" />}
          second={<PaneBody testID="sp-vert-second-text" label="Bottom pane" bg={subtle()} />}
        />
      </View>

      {/* Narrow stackBelow: 300pt container below stackBelow=600 stacks vertically. */}
      <View style={{ width: 300, height: 420 }}>
        <ToneSplitPane
          testID="sp-narrow"
          locale={locale()}
          direction="horizontal"
          stackBelow={600}
          defaultRatio={0.4}
          onRatioChange={(r) => push(`narrow:${r.toFixed(2)}`)}
          first={<PaneBody testID="sp-narrow-first-text" label="Narrow top" />}
          second={<PaneBody testID="sp-narrow-second-text" label="Narrow bottom" bg={subtle()} />}
        />
      </View>

      {/* Controlled ratio / thirdRatio / collapsed with external buttons. */}
      <View style={{ width: 640, height: 140 }}>
        <ToneSplitPane
          testID="sp-ctl"
          locale={locale()}
          ratio={controlledRatio()}
          thirdRatio={controlledThird()}
          collapsed={controlledCollapsed()}
          collapsible="both"
          firstLabel="Left"
          secondLabel="Middle"
          thirdLabel="Right"
          onRatioChange={(r) => {
            controlledRatio.set(r);
            push(`ctl-r1:${r.toFixed(2)}`);
          }}
          onThirdRatioChange={(r) => {
            controlledThird.set(r);
            push(`ctl-r3:${r.toFixed(2)}`);
          }}
          onCollapsedChange={(c) => {
            controlledCollapsed.set(c);
            push(`ctl-collapse:${c ?? "none"}`);
          }}
          first={<PaneBody testID="sp-ctl-first-text" label="Left" />}
          second={<PaneBody testID="sp-ctl-second-text" label="Middle" bg={subtle()} />}
          third={<PaneBody testID="sp-ctl-third-text" label="Right" />}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View
          testID="sp-ctl-btn-ratio"
          role="button"
          onPress={() => controlledRatio.set(0.65)}
          style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: subtle() }}
        >
          <Text style={{ fontSize: 12, color: ink() }}>Ratio 0.65</Text>
        </View>
        <View
          testID="sp-ctl-btn-collapse"
          role="button"
          onPress={() => controlledCollapsed.update((c) => (c === "first" ? null : "first"))}
          style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: subtle() }}
        >
          <Text style={{ fontSize: 12, color: ink() }}>Toggle first</Text>
        </View>
        <View
          testID="sp-ctl-btn-third"
          role="button"
          onPress={() => controlledThird.set(0.2)}
          style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: subtle() }}
        >
          <Text style={{ fontSize: 12, color: ink() }}>Third 0.20</Text>
        </View>
      </View>

      {/* Optional visibility API: no arrows, no restore pill, no handle; divider still drags. */}
      <View style={{ width: 640, height: 140 }}>
        <ToneSplitPane
          testID="sp-bare"
          locale={locale()}
          defaultRatio={0.42}
          collapsible="second"
          collapsed={bareCollapsed()}
          showCollapseButtons={false}
          showRestore={false}
          showHandle={false}
          onCollapsedChange={(c) => bareCollapsed.set(c)}
          first={<PaneBody testID="sp-bare-first-text" label="Bare first" />}
          second={<PaneBody testID="sp-bare-second-text" label="Bare second" bg={subtle()} />}
        />
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View
          testID="sp-bare-btn-collapse"
          role="button"
          onPress={() => bareCollapsed.update((c) => (c === "second" ? null : "second"))}
          style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: subtle() }}
        >
          <Text style={{ fontSize: 12, color: ink() }}>Toggle bare</Text>
        </View>
      </View>

      {/* Hover-reveal handle: no handle until its divider is hovered. */}
      <View style={{ width: 640, height: 140 }}>
        <ToneSplitPane
          testID="sp-hover"
          locale={locale()}
          defaultRatio={0.42}
          showHandleOnHover
          first={<PaneBody testID="sp-hover-first-text" label="Hover first" />}
          second={<PaneBody testID="sp-hover-second-text" label="Hover second" bg={subtle()} />}
        />
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <SplitPaneFixture />
  </Window>
));
