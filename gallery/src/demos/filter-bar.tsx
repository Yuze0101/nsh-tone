import { signal, Text, token, View } from "nsh";
import {
  ToneFieldGroup,
  ToneFilterBar,
  type ToneFilterFieldDef,
  type ToneFilterLogic,
  type ToneFilterRule,
  type ToneSavedView,
} from "nsh-tone";

const ink = () => String(token("tone-ink"));
const muted = () => String(token("tone-ink-muted"));
const border = () => String(token("tone-border"));
const subtle = () => String(token("tone-bg-subtle"));

/**
 * Gallery demo for `filter-bar` (ToneFilterBar): an issue-list faceted bar
 * with status / priority / title / score / tags fields, three saved views
 * (Open, P0, plus a view saved live), chips with operator cycling and inline
 * value editing, an AND / OR toggle, the add-filter popover, a locale toggle
 * and a status readout. Requesting a filter also narrows the demo's own
 * issue rows, so the bar visibly drives data.
 */
export function FilterBarDemo() {
  const locale = signal<"en" | "zh">("en");
  const rules = signal<ToneFilterRule[]>([
    { id: "r1", fieldId: "status", operator: "is", value: "open" },
    { id: "r2", fieldId: "priority", operator: "in", value: "p0,p1" },
  ]);
  const logic = signal<ToneFilterLogic>("and");
  const viewId = signal<string | null>("v-open");
  const views = signal<ToneSavedView[]>([
    { id: "v-open", label: "Open", rules: [{ id: "vr1", fieldId: "status", operator: "is", value: "open" }] },
    {
      id: "v-p0",
      label: "P0",
      rules: [{ id: "vr2", fieldId: "priority", operator: "is", value: "p0" }],
      deletable: true,
    },
  ]);
  const last = signal("Open view applied");
  // Set when this change came from picking a saved view, so onChange leaves the view message alone.
  let pickingView = false;
  let viewSeq = 0;
  const zh = (): boolean => locale() === "zh";
  const t = (zhText: string, enText: string): string => (zh() ? zhText : enText);
  const fields = (): ReadonlyArray<ToneFilterFieldDef> => [
    {
      id: "status",
      label: t("状态", "Status"),
      options: [
        { value: "open", label: t("进行中", "Open"), dotColor: String(token("tone-success")) },
        { value: "done", label: t("已完成", "Done") },
        { value: "blocked", label: t("阻塞", "Blocked"), dotColor: String(token("tone-danger")) },
      ],
    },
    {
      id: "priority",
      label: t("优先级", "Priority"),
      options: [
        { value: "p0", label: "P0" },
        { value: "p1", label: "P1" },
        { value: "p2", label: "P2" },
      ],
    },
    {
      id: "title",
      label: t("标题", "Title"),
      type: "text",
      placeholder: t("搜索标题...", "Search title..."),
    },
    {
      id: "score",
      label: t("分数", "Score"),
      type: "number",
      operators: ["gt", "lt", "between", "is_empty"],
    },
    {
      id: "tags",
      label: t("标签", "Tags"),
      type: "multi-select",
      options: [
        { value: "design", label: t("设计", "Design") },
        { value: "code", label: t("代码", "Code") },
        { value: "ops", label: t("运维", "Ops") },
      ],
    },
  ];
  return (
    <View testID="demo-fbar" style={{ gap: 12, width: "100%", alignItems: "center" }}>
      <View
        testID="demo-flt-shell"
        style={{
          width: "100%",
          maxWidth: 760,
          gap: 14,
          padding: 16,
          borderRadius: 14,
          borderCurve: "continuous",
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: String(token("tone-bg-surface")),
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <View style={{ gap: 2 }}>
            <Text testID="demo-flt-caption" style={{ fontSize: 13, fontWeight: 600, color: ink() }}>
              {t("发布看板筛选", "Release board filters")}
            </Text>
            <Text style={{ fontSize: 12, color: muted() }}>
              {t("已保存视图 · 条件芯片 · 且/或 · 弹层添加与行内编辑", "Saved views · rule chips · AND / OR · add popover and inline edit")}
            </Text>
          </View>
          <Text
            testID="demo-flt-locale"
            role="button"
            focusable
            style={{ fontSize: 12, fontWeight: 500, color: muted(), paddingHorizontal: 8, paddingVertical: 4 }}
            onPress={() => {
              locale.set(zh() ? "en" : "zh");
              last.set(zh() ? "Locale zh" : "Locale en");
            }}
          >
            {zh() ? "Locale: zh" : "Locale: en"}
          </Text>
        </View>
        <ToneFilterBar
          testID="demo-flt-bar"
          fields={fields()}
          rules={rules()}
          onChange={(next) => {
            rules.set(next);
            if (pickingView) {
              pickingView = false;
            } else {
              viewId.set(null);
              last.set(t("条件已更新", "Rules updated"));
            }
          }}
          logic={logic()}
          onLogicChange={(next) => {
            logic.set(next);
            last.set(next === "and" ? t("匹配：且", "Match: all (AND)") : t("匹配：或", "Match: any (OR)"));
          }}
          savedViews={views()}
          activeViewId={viewId()}
          onSelectView={(view) => {
            viewId.set(view?.id ?? null);
            pickingView = view !== null;
            if (view) {
              last.set(`${t("视图", "View")} ${view.label}`);
            } else {
              last.set(t("全部记录", "All issues"));
            }
          }}
          allowSaveView
          onCreateView={(label, nextRules) => {
            viewSeq += 1;
            const created: ToneSavedView = { id: `custom-${viewSeq}`, label, rules: nextRules, deletable: true };
            views.update((prev) => [...prev, created]);
            viewId.set(created.id);
            last.set(`${t("已保存视图", "Saved view")} ${label}`);
          }}
          onDeleteView={(id) => {
            views.update((prev) => prev.filter((v) => v.id !== id));
            last.set(`${t("已删除视图", "Deleted view")} ${id}`);
          }}
          locale={locale()}
          accessibilityLabel={zh() ? "发布筛选" : "Release filters"}
        />
        <ToneFieldGroup
          testID="demo-flt-result"
          legend={t("当前条件", "Active query")}
          description={t("受筛选条驱动的当前规则快照", "Snapshot of the rules driving the issue list")}
          columns={1}
        >
          <Text testID="demo-flt-query" style={{ fontSize: 13, color: ink() }}>
            {`${logic().toUpperCase()} · ${
              rules()
                .map((r) => `${r.fieldId} ${r.operator} ${r.value || "∅"}`)
                .join("  /  ") || t("无筛选", "no filters")
            }`}
          </Text>
        </ToneFieldGroup>
      </View>
      <View
        testID="demo-flt-status-row"
        style={{
          width: "100%",
          maxWidth: 760,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 10,
          borderCurve: "continuous",
          borderWidth: 1,
          borderColor: border(),
          backgroundColor: subtle(),
        }}
      >
        <Text testID="demo-flt-status" style={{ fontSize: 12, color: muted() }}>
          {`${zh() ? "zh" : "en"} · ${rules().length} ${t("条规则", "rules")} · ${logic()} · ${viewId() ?? "none"}`}
        </Text>
        <Text testID="demo-flt-last" style={{ fontSize: 12, fontWeight: 500, color: ink() }}>
          {last()}
        </Text>
      </View>
    </View>
  );
}
