import { mount, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneChatThread,
  type ToneChatFeedback,
  type ToneChatThreadMessage,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

function Caption(props: { testID?: string; children: string }) {
  return (
    <Text testID={props.testID} style={{ fontSize: 12, color: muted() }}>
      {props.children}
    </Text>
  );
}

const BRANCH_REPLIES = [
  "Option A: Add a composite index on (workspace_id, updated_at) to cut P95 from 420ms to 38ms.",
  "Option B: Pair the composite index with keyset pagination to eliminate deep OFFSET scans.",
  "Option C: Route read-heavy revision queries to a replica while keeping writes isolated.",
];

const BRANCH_SQL = [
  "CREATE INDEX CONCURRENTLY idx_doc_rev_ws_ts ON doc_revisions (workspace_id, updated_at DESC);",
  "CREATE INDEX CONCURRENTLY idx_doc_rev_ws_cursor ON doc_revisions (workspace_id, updated_at DESC, id DESC);",
  "SET replica_lag_fallback_ms = 150;",
];

export function ChatThreadFixture() {
  const branch = signal(2);
  const regenLog = signal("none");
  const fbLog = signal("none");
  const msgFbLog = signal("none");
  const stopCount = signal(0);
  const extra = signal(0);
  const streamOn = signal(false);

  const mainLog = () =>
    `branch:${branch()}|regen:${regenLog()}|fb:${fbLog()}|msgfb:${msgFbLog()}|stop:${stopCount()}`;

  const mainMessages = (): ToneChatThreadMessage[] => [
    { id: "sys", role: "system", content: "Conversation started · 09:14" },
    {
      id: "m1",
      role: "user",
      author: "Lin",
      timestamp: "09:14",
      content: "Document revision pagination slows past 500k rows. How can we optimize without breaking the API?",
    },
    {
      id: "m2",
      role: "assistant",
      author: "Tone AI",
      timestamp: "09:14",
      content: BRANCH_REPLIES[branch() - 1] ?? BRANCH_REPLIES[0]!,
      copyText: BRANCH_REPLIES[branch() - 1] ?? BRANCH_REPLIES[0]!,
      meta: <Caption testID="ct-main-meta-est">est. 38ms</Caption>,
      branch: { current: branch(), total: 3, onChange: (next) => branch.set(next) },
      onRegenerate: () => {
        const next = (branch() % 3) + 1;
        branch.set(next);
        regenLog.set(`m2:${next}`);
      },
    },
    {
      id: "m3",
      role: "user",
      author: "Lin",
      timestamp: "09:16",
      content: "Share the composite index statement for Option A.",
    },
    {
      id: "m4",
      role: "assistant",
      author: "Tone AI",
      timestamp: "09:16",
      content: BRANCH_SQL[branch() - 1] ?? BRANCH_SQL[0]!,
      copyText: BRANCH_SQL[branch() - 1] ?? BRANCH_SQL[0]!,
      onFeedback: (value) => msgFbLog.set(`m4:${value}`),
    },
    { id: "m5", role: "assistant", content: "Generation stopped midway.", status: "aborted" },
    { id: "m6", role: "assistant", content: "Partial answer could not finish.", status: "error" },
  ];

  const zhMessages = (): ToneChatThreadMessage[] => [
    {
      id: "z1",
      role: "user",
      author: "林",
      timestamp: "09:14",
      content: "文档修订表超过 50 万条记录后翻页变慢，怎么优化？",
    },
    {
      id: "z2",
      role: "assistant",
      author: "Tone AI",
      timestamp: "09:14",
      content: "可以为 workspace_id 与 updated_at 建复合索引。",
      copyText: "CREATE INDEX CONCURRENTLY idx_doc_rev_ws_ts ON doc_revisions (workspace_id, updated_at DESC);",
      onRegenerate: () => regenLog.set("zh:regen"),
    },
  ];

  const longMessages = (): ToneChatThreadMessage[] => {
    const base: ToneChatThreadMessage[] = [
      { id: "l1", role: "user", content: "Question 1: how do we paginate 500k rows safely?" },
      { id: "l2", role: "assistant", content: "Answer 1: use keyset pagination with a composite (tenant_id, created_at) index.", copyText: "Answer 1" },
      { id: "l3", role: "user", content: "Question 2: what about write peaks on staging?" },
      { id: "l4", role: "assistant", content: "Answer 2: staging peaks around 1.2k writes/s; CONCURRENTLY index build stays under +8% CPU.", copyText: "Answer 2" },
      { id: "l5", role: "user", content: "Question 3: how do we roll back the migration?" },
      { id: "l6", role: "assistant", content: "Answer 3: drop the index concurrently and revert the gateway flag.", copyText: "Answer 3" },
      { id: "l7", role: "user", content: "Question 4: anything else to watch?" },
      { id: "l8", role: "assistant", content: "Answer 4: keep replica lag under 150ms and emit X-Read-Source for tracing.", copyText: "Answer 4" },
    ];
    const extras: ToneChatThreadMessage[] = [];
    for (let i = 0; i < extra(); i++) {
      extras.push(
        i % 2 === 0
          ? { id: `x${i}`, role: "user", content: `Follow-up #${i + 1}: what is the write peak on staging?` }
          : { id: `x${i}`, role: "assistant", content: `Reply #${i + 1}: staging peaks around 1.2k writes/s and stays under +8% CPU.`, copyText: `Reply ${i + 1}` },
      );
    }
    return [...base, ...extras];
  };

  const streamMessages = (): ToneChatThreadMessage[] => [
    { id: "s1", role: "user", author: "Lin", timestamp: "09:30", content: "Draft a migration plan for the doc_revisions index." },
    {
      id: "s2",
      role: "assistant",
      author: "Tone AI",
      timestamp: "09:30",
      content: "Step 1: build the composite index online with CONCURRENTLY so writes never block. Step 2: switch the query plan to keyset pagination and verify P95 drops below 40ms. Step 3: keep the old index for one release, then drop it.",
    },
    {
      id: "s3",
      role: "user",
      author: "Lin",
      timestamp: "09:31",
      content: "Also outline the rollback steps for staging and production.",
    },
    {
      id: "s4",
      role: "assistant",
      author: "Tone AI",
      timestamp: "09:31",
      content: "Rollback: drop the new index concurrently, restore the previous query builder behind the feature flag, and confirm replica lag returns below 150ms before closing the incident.",
    },
  ];

  return (
    <View testID="ct-root" style={{ padding: 16, gap: 20, backgroundColor: String(token("tone-bg")) }}>
      <View style={{ width: 720, gap: 6 }}>
        <ToneChatThread
          testID="ct-main"
          messages={mainMessages()}
          style={{ height: 340 }}
          locale="en"
          onFeedback={(id, value) => fbLog.set(`${id}:${value ?? "null"}`)}
          onStop={() => stopCount.set(stopCount() + 1)}
        />
        <Caption testID="ct-main-log">{mainLog()}</Caption>
      </View>

      <View style={{ width: 720, gap: 6 }}>
        <ToneChatThread testID="ct-empty" messages={[]} style={{ height: 140 }} locale="en" />
      </View>

      <View style={{ width: 720, gap: 6 }}>
        <ToneChatThread testID="ct-empty-zh" messages={[]} style={{ height: 140 }} locale="zh-CN" />
      </View>

      <View style={{ width: 720, gap: 6 }}>
        <ToneChatThread
          testID="ct-empty-custom"
          messages={[]}
          style={{ height: 140 }}
          locale="en"
          emptyState={
            <View style={{ paddingVertical: 24, alignItems: "center" }}>
              <Text testID="ct-empty-custom-text" style={{ fontSize: 14, color: muted() }}>
                Custom empty state
              </Text>
            </View>
          }
        />
      </View>

      <View style={{ width: 720, gap: 6 }}>
        <ToneChatThread
          testID="ct-zh"
          messages={zhMessages()}
          style={{ height: 240 }}
          locale="zh-CN"
          onFeedback={(id, value) => fbLog.set(`zh:${id}:${value ?? "null"}`)}
        />
      </View>

      <View style={{ width: 720, gap: 6 }}>
        <ToneChatThread
          testID="ct-long"
          messages={longMessages()}
          streaming={streamOn()}
          onStop={() => stopCount.set(stopCount() + 1)}
          style={{ height: 220 }}
          locale="en"
        />
        <View style={{ flexDirection: "row", gap: 8 }}>
          <ToneButton
            testID="ct-long-add"
            size="xs"
            variant="secondary"
            label="Add turn"
            onPress={() => extra.set(extra() + 2)}
          />
          <ToneButton
            testID="ct-long-stream"
            size="xs"
            variant="secondary"
            label="Toggle stream"
            onPress={() => streamOn.set(!streamOn())}
          />
        </View>
      </View>

      <View style={{ width: 720, gap: 6 }}>
        <ToneChatThread
          testID="ct-stream"
          messages={streamMessages()}
          streaming
          stopLabel="Abort run"
          onStop={() => stopCount.set(stopCount() + 1)}
          style={{ height: 260 }}
          locale="en"
        />
        <Caption testID="ct-stream-log">{`stop:${stopCount()}`}</Caption>
      </View>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <ChatThreadFixture />
  </Window>
));
