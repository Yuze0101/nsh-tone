import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneDiffViewer,
  type ToneDiffHunk,
  type ToneDiffLine,
  type ToneDiffViewMode,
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

const MAIN_HUNK: ToneDiffHunk = {
  id: "h1",
  header: "@@ -12,4 +12,5 @@",
  lines: [
    { kind: "context", oldLine: 12, newLine: 12, content: "export const syncPolicy = {" },
    { kind: "del", oldLine: 13, content: "  pageCap: 50," },
    { kind: "add", newLine: 13, content: "  pageCap: 100," },
    { kind: "add", newLine: 14, content: "  reconnectDebounceSec: 90," },
    { kind: "context", oldLine: 14, newLine: 15, content: "};" },
  ],
};

const FOLD_LINES: ToneDiffLine[] = [
  { kind: "del", oldLine: 1, content: "const cap = 50;" },
  { kind: "add", newLine: 1, content: "const cap = 100;" },
  { kind: "context", oldLine: 2, newLine: 2, content: "const line2 = 2;" },
  { kind: "context", oldLine: 3, newLine: 3, content: "const line3 = 3;" },
  { kind: "context", oldLine: 4, newLine: 4, content: "const line4 = 4;" },
  { kind: "context", oldLine: 5, newLine: 5, content: "const line5 = 5;" },
  { kind: "context", oldLine: 6, newLine: 6, content: "const line6 = 6;" },
  { kind: "context", oldLine: 7, newLine: 7, content: "const line7 = 7;" },
  { kind: "context", oldLine: 8, newLine: 8, content: "const line8 = 8;" },
  { kind: "context", oldLine: 9, newLine: 9, content: "const line9 = 9;" },
  { kind: "context", oldLine: 10, newLine: 10, content: "const line10 = 10;" },
  { kind: "context", oldLine: 11, newLine: 11, content: "const line11 = 11;" },
  { kind: "add", newLine: 12, content: "const debounce = 90;" },
];

const FOLD_HUNK: ToneDiffHunk = {
  id: "h-ctx",
  header: "@@ -1,11 +1,12 @@",
  lines: FOLD_LINES,
};

const SIMPLE_HUNK: ToneDiffHunk = {
  id: "h-b1",
  header: "@@ -4,3 +4,3 @@",
  lines: [
    { kind: "context", oldLine: 4, newLine: 4, content: "function retry() {" },
    { kind: "del", oldLine: 5, content: "  attempts: 1," },
    { kind: "add", newLine: 5, content: "  attempts: 3," },
    { kind: "context", oldLine: 6, newLine: 6, content: "}" },
  ],
};

const OLD_CODE =
  Array.from({ length: 18 }, (_, i) => `const ${String.fromCharCode(97 + i)} = ${i + 1};`).join("\n") + "\n";
const NEW_CODE = OLD_CODE.replace("const b = 2;", "const b = 20;").replace("const p = 16;", "const p = 160;");

function ControlledMulti() {
  const activeId = signal("cfg");
  const log = signal<string[]>([]);
  const files = [
    {
      id: "cfg",
      filename: "src/config/sync.ts",
      language: "ts",
      hunks: [FOLD_HUNK],
    },
    {
      id: "util",
      filename: "src/utils/retry.ts",
      hunks: [SIMPLE_HUNK],
    },
  ];
  return (
    <View testID="dv-multi-wrap" style={{ gap: 6 }}>
      <ToneDiffViewer
        testID="dv-multi"
        files={files}
        activeFileId={activeId()}
        locale="en"
        onActiveFileChange={(id) => {
          activeId.set(id);
          log.set([...log(), `file:${id}`]);
        }}
        onDecision={(id, decision) => log.set([...log(), `dec:${id}:${decision}`])}
        onApplyAll={() => log.set([...log(), "apply-all"])}
      />
      <Caption testID="dv-multi-log">{`${activeId()} | ${log().join(" ; ") || "none"}`}</Caption>
    </View>
  );
}

function ControlledGenerated() {
  const mode = signal<ToneDiffViewMode>("unified");
  const log = signal<string[]>([]);
  return (
    <View testID="dv-ctl-wrap" style={{ gap: 6 }}>
      <ToneDiffViewer
        testID="dv-ctl"
        filename="lib/flags.ts"
        language="ts"
        oldCode={OLD_CODE}
        newCode={NEW_CODE}
        viewMode={mode()}
        locale="en"
        onViewModeChange={(next) => {
          mode.set(next);
          log.set([...log(), `mode:${next}`]);
        }}
        onDecision={(id, decision) => log.set([...log(), `dec:${id}:${decision}`])}
        onApplyAll={() => log.set([...log(), "apply-all"])}
      />
      <Caption testID="dv-ctl-log">{`${mode()} | ${log().join(" ; ") || "none"}`}</Caption>
    </View>
  );
}

function Fixture() {
  return (
    <View
      testID="dv-root"
      style={{
        flex: 1,
        padding: 16,
        gap: 16,
        backgroundColor: bg(),
      }}
    >
      <ToneDiffViewer
        testID="dv-main"
        filename="sync/reconnect-policy.ts"
        language="ts"
        hunks={[MAIN_HUNK]}
        locale="en"
      />
      <ControlledMulti />
      <ControlledGenerated />
      <ToneDiffViewer
        testID="dv-zh"
        filename="config/limits.ts"
        language="ts"
        locale="zh-CN"
        hunks={[
          { ...FOLD_HUNK, id: "zh-ctx" },
          {
            id: "zh-done",
            header: "@@ -20,2 +20,2 @@",
            decision: "accepted",
            lines: [
              { kind: "del", oldLine: 20, content: "timeoutMs: 2000," },
              { kind: "add", newLine: 20, content: "timeoutMs: 5000," },
            ],
          },
        ]}
      />
      <ToneDiffViewer
        testID="dv-rej"
        filename="src/config/reject.ts"
        hunks={[{ ...MAIN_HUNK, id: "r1", decision: "rejected" }]}
        locale="en"
      />
      <ToneDiffViewer
        testID="dv-readonly"
        filename="src/config/readonly.ts"
        hunks={[MAIN_HUNK]}
        locale="en"
        readOnly
      />
    </View>
  );
}

mount(() => (
  <Window id="main">
    <Fixture />
  </Window>
));
