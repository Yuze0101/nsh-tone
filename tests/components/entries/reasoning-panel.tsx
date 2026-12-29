import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneReasoningPanel,
  ToneStreamMarkdown,
  type ToneReasoningPanelStatus,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const bg = () => String(token("tone-bg"));

function Caption(props: { testID: string; children: string }) {
  return (
    <Text testID={props.testID} style={{ fontSize: 12, color: muted() }}>
      {props.children}
    </Text>
  );
}

function ThinkingPanel() {
  const status = signal<ToneReasoningPanelStatus>("thinking");
  const log = signal<string[]>([]);
  return (
    <View testID="rp-think-wrap" style={{ gap: 6 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <ToneButton
          testID="rp-think-toggle"
          size="xs"
          variant="secondary"
          label="Toggle status"
          onPress={() => status.set(status() === "thinking" ? "done" : "thinking")}
        />
      </View>
      <ToneReasoningPanel
        testID="rp-think"
        status={status()}
        durationSec={0}
        steps={["Load handbook-v3.md revision log", "Verify sync-protocol.ts cursor cap"]}
        locale="en"
        onOpenChange={(next) => log.set([...log(), String(next)])}
      />
      <Caption testID="rp-think-log">{log().join(",") || "none"}</Caption>
      <Caption testID="rp-think-status">{status()}</Caption>
    </View>
  );
}

function ControlledPanel() {
  const open = signal(false);
  const status = signal<ToneReasoningPanelStatus>("thinking");
  const log = signal<string[]>([]);
  return (
    <View testID="rp-ctrl-wrap" style={{ gap: 6 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <ToneButton
          testID="rp-ctrl-open-toggle"
          size="xs"
          variant="secondary"
          label="Toggle controlled open"
          onPress={() => open.set(!open())}
        />
        <ToneButton
          testID="rp-ctrl-status-toggle"
          size="xs"
          variant="secondary"
          label="Toggle controlled status"
          onPress={() => status.set(status() === "thinking" ? "done" : "thinking")}
        />
      </View>
      <ToneReasoningPanel
        testID="rp-ctrl"
        status={status()}
        open={open()}
        defaultOpen={true}
        durationSec={2.4}
        title="Controlled run"
        steps={["Controlled step"]}
        locale="en"
        onOpenChange={(next) => log.set([...log(), String(next)])}
      />
      <Caption testID="rp-ctrl-log">{log().join(",") || "none"}</Caption>
      <Caption testID="rp-ctrl-status">{`ctrl:${status()}`}</Caption>
    </View>
  );
}

function Fixture() {
  return (
    <View
      testID="rp-root"
      style={{
        flex: 1,
        padding: 16,
        gap: 16,
        backgroundColor: bg(),
      }}
    >
      <ToneReasoningPanel
        testID="rp-done"
        status="done"
        durationSec={1.8}
        defaultOpen
        locale="en"
        steps={[
          "Load handbook-v3.md revision log",
          "Verify sync-protocol.ts keyset cursor cap",
          "Synthesize review summary and rollout notes",
        ]}
      />
      <ToneReasoningPanel
        testID="rp-title"
        status="done"
        title="Reviewed 3 sources"
        durationSec={5}
        defaultOpen={false}
        locale="en"
        steps={["Checked source"]}
        content="Done in 5s"
      />
      <ThinkingPanel />
      <ControlledPanel />
      <ToneReasoningPanel
        testID="rp-zh"
        status="done"
        durationSec={12.3}
        defaultOpen
        locale="zh-CN"
        steps={["读取 handbook-v3.md 修订记录", "核对 sync-protocol.ts 游标上限规则"]}
        content="已核对全部 46 个工作区的同步记录。"
      />
      <ToneReasoningPanel
        testID="rp-jsx"
        status="done"
        durationSec={0.5}
        defaultOpen
        locale="en"
        content={
          <View testID="rp-jsx-inner" style={{ flexDirection: "row" }}>
            <Text testID="rp-jsx-text" style={{ fontSize: 14, color: muted() }}>
              Custom note
            </Text>
          </View>
        }
      />
      <ToneReasoningPanel
        testID="rp-plain"
        variant="plain"
        status="done"
        durationSec={2.4}
        defaultOpen
        locale="en"
        title="Thought"
        content={
          <ToneStreamMarkdown
            testID="rp-plain-markdown"
            locale="en"
            mode="static"
            size="sm"
            muted
            controls={false}
            content="Inline reasoning note with **secondary** ink."
          />
        }
      />
      <ToneReasoningPanel
        testID="rp-empty"
        status="done"
        durationSec={3}
        defaultOpen
        locale="en"
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <Fixture />
  </Window>
));
