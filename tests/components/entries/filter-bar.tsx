import { colorScheme, mount, setColorScheme, signal, Text, token, View } from "nsh";
import { Window } from "nsh/desktop";
import {
  ToneButton,
  ToneFilterBar,
  type ToneFilterFieldDef,
  type ToneFilterLogic,
  type ToneFilterRule,
  type ToneSavedView,
} from "nsh-tone";

const muted = () => String(token("tone-ink-muted"));
const bg = () => String(token("tone-bg"));

function FilterBarFixture() {
  const scheme = () => setColorScheme(colorScheme() === "dark" ? "light" : "dark");
  const locale = signal("en");
  const rules = signal<ToneFilterRule[]>([
    { id: "r1", fieldId: "status", operator: "is", value: "open" },
    { id: "r2", fieldId: "title", operator: "contains", value: "design" },
    { id: "r3", fieldId: "score", operator: "between", value: "10..50" },
  ]);
  const logic = signal<ToneFilterLogic>("and");
  const viewId = signal<string | null>(null);
  const views = signal<ToneSavedView[]>([
    { id: "v-open", label: "Open", rules: [{ id: "vr1", fieldId: "status", operator: "is", value: "open" }] },
    {
      id: "v-p0",
      label: "P0",
      rules: [{ id: "vr2", fieldId: "priority", operator: "is", value: "p0" }],
      deletable: true,
    },
  ]);
  const changed = signal("none");
  const selected = signal<string>("none");
  const managed = signal("none");
  const mirrored = signal<ToneFilterRule[]>([]);
  let createdSeq = 0;
  const fields = (): ReadonlyArray<ToneFilterFieldDef> => [
    {
      id: "status",
      label: locale() === "zh" ? "状态" : "Status",
      options: [
        { value: "open", label: locale() === "zh" ? "进行中" : "Open", dotColor: String(token("tone-success")) },
        { value: "done", label: locale() === "zh" ? "已完成" : "Done" },
        { value: "blocked", label: locale() === "zh" ? "阻塞" : "Blocked" },
      ],
    },
    {
      id: "priority",
      label: locale() === "zh" ? "优先级" : "Priority",
      options: [
        { value: "p0", label: "P0" },
        { value: "p1", label: "P1" },
        { value: "p2", label: "P2" },
      ],
    },
    {
      id: "title",
      label: locale() === "zh" ? "标题" : "Title",
      type: "text",
      placeholder: locale() === "zh" ? "搜索标题..." : "Search title...",
    },
    {
      id: "score",
      label: locale() === "zh" ? "分数" : "Score",
      type: "number",
      operators: ["gt", "lt", "between", "is_empty"],
    },
    {
      id: "tags",
      label: locale() === "zh" ? "标签" : "Tags",
      type: "multi-select",
      options: [
        { value: "design", label: locale() === "zh" ? "设计" : "Design" },
        { value: "code", label: locale() === "zh" ? "代码" : "Code" },
        { value: "ops", label: locale() === "zh" ? "运维" : "Ops" },
      ],
    },
  ];
  return (
    <View testID="root" style={{ flex: 1, padding: 20, gap: 12, backgroundColor: bg() }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Text>Filter bar fixtures</Text>
        <ToneButton testID="fb-scheme" size="sm" variant="ghost" label="Toggle scheme" onPress={scheme} />
        <ToneButton
          testID="fb-locale"
          size="sm"
          variant="ghost"
          label={`Locale ${locale()}`}
          onPress={() => locale.set(locale() === "en" ? "zh" : "en")}
        />
      </View>
      <Text testID="fb-log" style={{ fontSize: 12, color: muted() }}>
        {`${rules().length} rules · ${logic()} · ${viewId() ?? "none"} · ${changed()} · selected ${selected()} · ${managed()}`}
      </Text>
      <View style={{ width: 760 }}>
        <ToneFilterBar
          testID="fb-main"
          fields={fields()}
          rules={rules()}
          onChange={(next) => {
            rules.set(next);
            changed.set("changed");
          }}
          logic={logic()}
          onLogicChange={(next) => {
            logic.set(next);
            changed.set("logic");
          }}
          savedViews={views()}
          activeViewId={viewId()}
          onSelectView={(view) => {
            viewId.set(view?.id ?? null);
            selected.set(view?.label ?? "none");
          }}
          allowSaveView
          onCreateView={(label, nextRules) => {
            createdSeq += 1;
            const created: ToneSavedView = {
              id: `custom-${createdSeq}`,
              label,
              rules: nextRules,
              deletable: true,
            };
            views.update((prev) => [...prev, created]);
            viewId.set(created.id);
            selected.set(label);
            managed.set(`created:${label}:${nextRules.length}`);
          }}
          onDeleteView={(id) => {
            views.update((prev) => prev.filter((v) => v.id !== id));
            managed.set(`deleted:${id}`);
          }}
          locale={locale()}
          accessibilityLabel="Filters"
        />
      </View>
      <View style={{ width: 760 }}>
        <ToneFilterBar
          testID="fb-mirror"
          fields={fields()}
          defaultRules={[{ id: "m1", fieldId: "priority", operator: "is", value: "p1" }]}
          onChange={(next) => mirrored.set(next)}
          allowSaveView
          locale={locale()}
        />
      </View>
      <Text testID="fb-mirror-log" style={{ fontSize: 12, color: muted() }}>
        {`mirror ${mirrored().map((r) => `${r.id}:${r.operator}:${r.value}`).join(",") || "none"}`}
      </Text>
    </View>
  );
}

mount(() => (
  <Window id="main">
    <FilterBarFixture />
  </Window>
));
