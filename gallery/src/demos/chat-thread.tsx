import { signal, Text, token, View } from "nsh";
import {
  ToneButton,
  ToneChatThread,
  toneFontFamily,
  type ToneChatFeedback,
  type ToneChatThreadMessage,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));

interface BranchCopy {
  reply: string;
  followUp: string;
  followUpReply: string;
  copySql: string;
}

function branchesFor(zh: boolean): BranchCopy[] {
  if (zh) {
    return [
      {
        reply: "方案 A：直接在 SQL 查询中为 workspace_id, updated_at 建复合索引，可将 P95 从 420ms 降至 38ms。",
        followUp: "请给出方案 A 对应的复合索引语句。",
        followUpReply:
          "在线创建复合索引：\nCREATE INDEX CONCURRENTLY idx_doc_rev_ws_ts ON doc_revisions (workspace_id, updated_at DESC);",
        copySql: "CREATE INDEX CONCURRENTLY idx_doc_rev_ws_ts ON doc_revisions (workspace_id, updated_at DESC);",
      },
      {
        reply:
          "方案 B：在复合索引基础上增加游标分页（keyset pagination），彻底消除深翻页的 OFFSET 全表扫描。",
        followUp: "请给出方案 B 对应的迁移 SQL 与回滚语句。",
        followUpReply:
          "建议在线构建避免锁表：\nCREATE INDEX CONCURRENTLY idx_doc_rev_ws_cursor ON doc_revisions (workspace_id, updated_at DESC, id DESC);\n回滚直接执行 DROP INDEX CONCURRENTLY 即可。",
        copySql:
          "CREATE INDEX CONCURRENTLY idx_doc_rev_ws_cursor ON doc_revisions (workspace_id, updated_at DESC, id DESC);",
      },
      {
        reply:
          "方案 C：结合读写分离与只读副本路由，把修订检索查询从主库剥离，同时保留事务一致性。",
        followUp: "方案 C 的只读副本延迟保护阈值怎么设置？",
        followUpReply:
          "建议副本复制延迟超过 150ms 时自动回退主库，并在网关响应头透出 X-Read-Source 便于排查。",
        copySql: "SET replica_lag_fallback_ms = 150;",
      },
    ];
  }
  return [
    {
      reply: "Option A: Add a composite index on (workspace_id, updated_at) to cut P95 from 420ms to 38ms.",
      followUp: "Share the composite index statement for Option A.",
      followUpReply:
        "Create the index online:\nCREATE INDEX CONCURRENTLY idx_doc_rev_ws_ts ON doc_revisions (workspace_id, updated_at DESC);",
      copySql: "CREATE INDEX CONCURRENTLY idx_doc_rev_ws_ts ON doc_revisions (workspace_id, updated_at DESC);",
    },
    {
      reply:
        "Option B: Pair the composite index with keyset pagination to eliminate deep OFFSET scans.",
      followUp: "Share the migration SQL and rollback statement for Option B.",
      followUpReply:
        "Build online to avoid write locks:\nCREATE INDEX CONCURRENTLY idx_doc_rev_ws_cursor ON doc_revisions (workspace_id, updated_at DESC, id DESC);\nRollback with DROP INDEX CONCURRENTLY.",
      copySql:
        "CREATE INDEX CONCURRENTLY idx_doc_rev_ws_cursor ON doc_revisions (workspace_id, updated_at DESC, id DESC);",
    },
    {
      reply:
        "Option C: Route read-heavy revision queries to a replica while keeping writes isolated.",
      followUp: "What replication lag threshold should Option C enforce?",
      followUpReply:
        "Fallback to primary when replica lag exceeds 150ms, and emit X-Read-Source for tracing.",
      copySql: "SET replica_lag_fallback_ms = 150;",
    },
  ];
}

export function ChatThreadDemo() {
  const locale = signal<"en" | "zh">("en");
  const branchIdx = signal(2);
  const extraCount = signal(0);
  const streamOn = signal(false);
  const feedbackLog = signal("none");
  const regenLog = signal("none");
  const stopCount = signal(0);

  const zh = (): boolean => locale() === "zh";
  const branches = () => branchesFor(zh());
  const activeBranch = () => branches()[branchIdx() - 1] ?? branches()[0]!;
  const statusLine = (): string =>
    `${locale()} · branch:${branchIdx()} · extra:${extraCount()} · stream:${streamOn()} · fb:${feedbackLog()} · regen:${regenLog()} · stop:${stopCount()}`;

  const messages = (): ToneChatThreadMessage[] => {
    const b = activeBranch();
    const lead = zh() ? "林知遥" : "Zhiyao Lin";
    const ai = "Tone AI";
    const base: ToneChatThreadMessage[] = [
      {
        id: "m1",
        role: "user",
        author: lead,
        timestamp: "09:14",
        content: zh()
          ? "文档修订表超过 50 万条记录后翻页变慢，怎么在不改接口的前提下优化？"
          : "Document revision pagination slows past 500k rows. How can we optimize without breaking the API?",
      },
      {
        id: "m2",
        role: "assistant",
        author: ai,
        timestamp: "09:14",
        content: b.reply,
        copyText: b.reply,
        meta: (
          <Text style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}>
            {zh() ? "预估 38ms" : "est. 38ms"}
          </Text>
        ),
        branch: {
          current: branchIdx(),
          total: branches().length,
          onChange: (next) => branchIdx.set(next),
        },
        onRegenerate: () => {
          const next = (branchIdx() % branches().length) + 1;
          branchIdx.set(next);
          regenLog.set(`m2:${next}`);
        },
      },
      {
        id: "m3",
        role: "user",
        author: lead,
        timestamp: "09:16",
        content: b.followUp,
      },
      {
        id: "m4",
        role: "assistant",
        author: ai,
        timestamp: "09:16",
        content: b.followUpReply,
        copyText: b.copySql,
      },
    ];
    const extras: ToneChatThreadMessage[] = [];
    for (let i = 0; i < extraCount(); i++) {
      extras.push(
        i % 2 === 0
          ? {
              id: `extra-${i + 1}`,
              role: "user",
              author: lead,
              timestamp: `09:${17 + i}`,
              content: zh()
                ? `补充核对第 ${i + 1} 项：预发环境写入峰值如何？`
                : `Follow-up #${i + 1}: what is the write peak on staging?`,
            }
          : {
              id: `extra-${i + 1}`,
              role: "assistant",
              author: ai,
              timestamp: `09:${17 + i}`,
              content: zh()
                ? "预发写入峰值约 1.2k/s，CONCURRENTLY 建索引期间 CPU 增幅低于 8%。"
                : "Staging peaks around 1.2k writes/s; CONCURRENTLY index build stays under +8% CPU.",
              copyText: "Staging peaks around 1.2k writes/s.",
            },
      );
    }
    if (streamOn()) {
      extras.push({
        id: "stream",
        role: "assistant",
        author: ai,
        timestamp: "09:40",
        content: zh() ? "正在整理回滚步骤与副本延迟阈值…" : "Drafting the rollback steps and replica lag threshold…",
      });
    }
    return [...base, ...extras];
  };

  return (
    <View testID="demo-ct" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8 }}>
        <ToneButton
          testID="demo-ct-append"
          size="xs"
          variant="secondary"
          label={zh() ? "追加对话消息" : "Append turns"}
          onPress={() => extraCount.set(extraCount() + 2)}
        />
        {extraCount() > 0 ? (
          <ToneButton
            testID="demo-ct-reset"
            size="xs"
            variant="ghost"
            label={zh() ? "重置对话" : "Reset"}
            onPress={() => extraCount.set(0)}
          />
        ) : null}
        <ToneButton
          testID="demo-ct-stream"
          size="xs"
          variant="secondary"
          label={streamOn() ? (zh() ? "停止流式" : "Stop stream") : zh() ? "模拟流式" : "Simulate stream"}
          onPress={() => {
            if (streamOn()) {
              streamOn.set(false);
              stopCount.set(stopCount() + 1);
            } else {
              streamOn.set(true);
            }
          }}
        />
        <ToneButton
          testID="demo-ct-locale"
          size="xs"
          variant="secondary"
          label={zh() ? "Locale: zh" : "Locale: en"}
          onPress={() => locale.set(zh() ? "en" : "zh")}
        />
      </View>
      <View style={{ width: 720, maxWidth: "100%" }}>
        <ToneChatThread
          testID="demo-ct-thread"
          messages={messages()}
          streaming={streamOn()}
          style={{ height: 340 }}
          locale={locale()}
          onFeedback={(id, value: ToneChatFeedback) => feedbackLog.set(`${id}:${value ?? "null"}`)}
          onStop={() => {
            streamOn.set(false);
            stopCount.set(stopCount() + 1);
          }}
        />
      </View>
      <Text
        testID="demo-ct-status"
        style={{ fontSize: 13, color: muted(), fontFamily: toneFontFamily("system") }}
      >
        {statusLine()}
      </Text>
    </View>
  );
}
