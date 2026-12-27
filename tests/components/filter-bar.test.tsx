import { expect, open, test } from "nsh/test";
import {
  FILTER_BAR_ADD_POPOVER_WIDTH,
  FILTER_BAR_ALL_VIEWS_VALUE,
  FILTER_BAR_CHIP_HEIGHT,
  FILTER_BAR_EDIT_POPOVER_MIN_WIDTH,
  FILTER_BAR_SAVE_POPOVER_WIDTH,
  decodeFilterBetween,
  decodeFilterMulti,
  encodeFilterBetween,
  encodeFilterMulti,
  filterBarLook,
  filterInputKeyboardType,
  filterOperatorLabel,
  filterRuleDisplayValue,
  getDefaultOperatorsForField,
  nextFilterOperator,
  resolveFilterLabels,
  toneColor,
  type ToneFilterFieldDef,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;

test("filter-bar foundation: constants, codecs, operators, labels and look styles", () => {
  // Constants.
  expect(FILTER_BAR_CHIP_HEIGHT).toBe(28);
  expect(FILTER_BAR_ADD_POPOVER_WIDTH).toBe(292);
  expect(FILTER_BAR_EDIT_POPOVER_MIN_WIDTH).toBe(184);
  expect(FILTER_BAR_SAVE_POPOVER_WIDTH).toBe(240);
  expect(FILTER_BAR_ALL_VIEWS_VALUE).toBe("__tone_all_views__");

  // Multi codec: plain comma join; JSON for values with commas/backslashes/brackets.
  expect(encodeFilterMulti(["a", "b"])).toBe("a,b");
  expect(encodeFilterMulti(["a,b", "c"])).toBe('["a,b","c"]');
  expect(encodeFilterMulti(["a\\b"])).toBe('["a\\\\b"]');
  expect(encodeFilterMulti(["[x]"])).toBe('["[x]"]');
  expect(decodeFilterMulti("a,b")).toEqual(["a", "b"]);
  expect(decodeFilterMulti("")).toEqual([]);
  expect(decodeFilterMulti('["a,b","c"]')).toEqual(["a,b", "c"]);
  expect(decodeFilterMulti('["x"]')).toEqual(["x"]);
  expect(decodeFilterMulti("bad,,")).toEqual(["bad"]);
  expect(decodeFilterMulti("[not json")).toEqual(["[not json"]);

  // Between codec: `lo..hi`; JSON when an end contains `..` or starts with `[`.
  expect(encodeFilterBetween("10", "50")).toBe("10..50");
  expect(encodeFilterBetween("a..b", "c")).toBe('["a..b","c"]');
  expect(encodeFilterBetween("[x", "y")).toBe('["[x","y"]');
  expect(decodeFilterBetween("10..50")).toEqual(["10", "50"]);
  expect(decodeFilterBetween("solo")).toEqual(["solo", ""]);
  expect(decodeFilterBetween('["a..b","c"]')).toEqual(["a..b", "c"]);
  expect(decodeFilterBetween('["x","y"]')).toEqual(["x", "y"]);

  // Default operators per field type.
  const statusField = {
    id: "status",
    label: "Status",
    options: [{ value: "open", label: "Open" }, { value: "done", label: "Done" }],
  };
  expect(getDefaultOperatorsForField(undefined)).toEqual(["contains", "not_contains", "is", "is_not", "is_empty"]);
  expect(getDefaultOperatorsForField({ id: "t", label: "T" })).toEqual(["contains", "not_contains", "is", "is_not", "is_empty"]);
  expect(getDefaultOperatorsForField({ id: "t", label: "T", type: "text", options: [{ value: "a", label: "A" }] })).toEqual(["is", "is_not", "in", "is_empty"]);
  expect(getDefaultOperatorsForField({ id: "n", label: "N", type: "number" })).toEqual(["is", "gt", "lt", "between", "is_empty"]);
  expect(getDefaultOperatorsForField({ id: "d", label: "D", type: "date" })).toEqual(["is", "gt", "lt", "between", "is_empty"]);
  expect(getDefaultOperatorsForField({ id: "m", label: "M", type: "multi-select" })).toEqual(["in", "is", "is_not", "is_empty"]);
  expect(getDefaultOperatorsForField({ id: "s", label: "S", type: "select" })).toEqual(["is", "is_not", "in", "is_empty"]);
  expect(getDefaultOperatorsForField({ id: "b", label: "B", type: "boolean" })).toEqual(["is"]);
  expect(getDefaultOperatorsForField({ ...statusField })).toEqual(["is", "is_not", "in", "is_empty"]);
  const explicit: ToneFilterFieldDef = { id: "x", label: "X", type: "text", operators: ["is", "is_not"] };
  expect(getDefaultOperatorsForField(explicit)).toEqual(["is", "is_not"]);

  // Operator cycle and labels.
  expect(nextFilterOperator("is", statusField)).toBe("is_not");
  expect(nextFilterOperator("is_not", statusField)).toBe("in");
  expect(nextFilterOperator("in", statusField)).toBe("is_empty");
  expect(nextFilterOperator("is_empty", statusField)).toBe("is");
  expect(nextFilterOperator("gt", { id: "n", label: "N", type: "number" })).toBe("lt");
  expect(filterOperatorLabel("is", "en")).toBe("is");
  expect(filterOperatorLabel("is_not", "zh-CN")).toBe("不等于");
  expect(filterOperatorLabel("between", "zh")).toBe("介于");
  expect(filterOperatorLabel("is_empty", "en")).toBe("is empty");
  expect(filterOperatorLabel("gt", "zh")).toBe("大于");

  // Display values.
  expect(filterRuleDisplayValue({ id: "r", fieldId: "status", operator: "is_empty", value: "" }, statusField)).toBe("");
  expect(filterRuleDisplayValue({ id: "r", fieldId: "status", operator: "is", value: "open" }, statusField)).toBe("Open");
  expect(filterRuleDisplayValue({ id: "r", fieldId: "status", operator: "is", value: "weird" }, statusField)).toBe("weird");
  expect(filterRuleDisplayValue({ id: "r", fieldId: "status", operator: "in", value: "open,done" }, statusField)).toBe("Open, Done");
  expect(filterRuleDisplayValue({ id: "r", fieldId: "status", operator: "in", value: "open,done,blocked" }, statusField)).toBe("Open, Done +1");
  expect(filterRuleDisplayValue({ id: "r", fieldId: "n", operator: "between", value: "10..20" })).toBe("10 – 20");

  // Input keyboard hint.
  expect(filterInputKeyboardType({ id: "n", label: "N", type: "number" })).toBe("numbers-and-punctuation");
  expect(filterInputKeyboardType({ id: "t", label: "T", type: "text" })).toBe("default");
  expect(filterInputKeyboardType(undefined)).toBe("default");

  // Labels zh / en.
  const en = resolveFilterLabels("en");
  const zh = resolveFilterLabels("zh-CN");
  expect(en.views).toBe("Views");
  expect(en.addFilter).toBe("Add filter");
  expect(en.clearAll).toBe("Clear all");
  expect(en.applyCount(2)).toBe("Apply (2)");
  expect(en.deleteView("Open")).toBe("Delete view Open");
  expect(en.and).toBe("AND");
  expect(en.or).toBe("OR");
  expect(zh.views).toBe("视图");
  expect(zh.addFilter).toBe("添加筛选");
  expect(zh.clearAll).toBe("清空筛选");
  expect(zh.applyCount(3)).toBe("添加 (3)");
  expect(zh.deleteView("Open")).toBe("删除视图 Open");
  expect(zh.and).toBe("且 AND");
  expect(zh.or).toBe("或 OR");
  expect(zh.editValuePlaceholder).toBe("编辑值...");

  // Look defaults.
  const look = filterBarLook();
  const root = rec(look.rootStyle);
  expect(root.flexDirection).toBe("column");
  expect(root.gap).toBe(10);
  expect(root.alignItems).toBe("stretch");
  const chip = rec(look.chipStyle);
  expect(chip.height).toBe(28);
  expect(chip.borderRadius).toBe(10);
  expect(chip.borderWidth).toBe(1);
  expect(chip.borderColor).toBe(toneColor("tone-border"));
  expect(chip.backgroundColor).toBe(toneColor("tone-bg-surface"));
  expect(chip.overflow).toBe("hidden");
  const field = rec(look.chipFieldStyle);
  expect(field.backgroundColor).toBe(toneColor("tone-bg-subtle"));
  expect(field.borderEndWidth).toBe(1);
  expect(field.borderEndColor).toBe(toneColor("tone-border-subtle"));
  const value = rec(look.chipValueStyle);
  expect(value.maxWidth).toBe(180);
  expect(value.gap).toBe(6);
  expect(rec(look.chipValueTextStyle).textOverflow).toBe("ellipsis");
  expect(rec(look.chipValueTextStyle).numberOfLines).toBe(1);
  expect(rec(look.chipRemoveStyle).borderStartWidth).toBe(1);
  const logic = rec(look.logicButtonStyle);
  expect(logic.height).toBe(28);
  expect(logic.borderRadius).toBe(10);
  expect(rec(look.logicTextStyle(false)).fontFamily).toContain("monospace");
  expect(rec(look.logicTextStyle(false)).fontWeight).toBe(600);
  expect(rec(look.logicTextStyle(true)).color).toBe(toneColor("tone-ink"));
  expect(rec(look.addPopoverStyle).width).toBe(292);
  const edit = rec(look.editPopoverStyle);
  expect(edit.minWidth).toBe(184);
  expect(rec(look.optionListStyle).maxHeight).toBe(160);
  expect(rec(look.optionChipStyle(true)).backgroundColor).toBe(toneColor("tone-bg-selected"));
  expect(rec(look.optionChipStyle(false)).backgroundColor).toBe(toneColor("tone-bg-surface"));
  expect(rec(look.optionChipStyle(true)).borderColor).toBe(toneColor("tone-border-strong"));
  expect(rec(look.optionRowStyle).flexDirection).toBe("row");
  expect(rec(look.chipDotStyle("#123456")).width).toBe(6);
  expect(look.chipDotStyle("#123456").borderRadius).toBe(3);
  expect(look.chipDotStyle("#123456").backgroundColor).toBe("#123456");
  expect(rec(look.viewsLabelStyle).fontSize).toBe(13);
  expect(rec(look.viewsLabelStyle).paddingEnd).toBe(4);
  expect(rec(look.savePopoverStyle).width).toBe(240);
});

test("filter-bar renders chips, operator cycle, logic toggle and saved views in light", async () => {
  const app = await open("./entries/filter-bar.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 1600,
    platform: "linux",
  });
  await app.waitFor("text:Filter bar fixtures", { timeout: 3000 });
  await app.wait(200);

  // Root group and layout.
  expect(app.accessibility("id:fb-main")!.role).toBe("group");
  expect(app.accessibility("id:fb-main")!.label).toBe("Filters");
  const root = app.layout("id:fb-main")!;
  expect(root.width).toBe(760);

  // Chips row: logic toggle first, then three chips, Add filter button, Clear all.
  expect(app.texts("id:fb-main-logic-text")).toEqual(["AND"]);
  expect(app.accessibility("id:fb-main-logic")!.role).toBe("button");
  const logicBox = app.layout("id:fb-main-logic")!;
  expect(logicBox.height).toBe(28);
  expect(app.spanStyle("id:fb-main-logic-text >> text:AND")!.fontWeight).toBe(600);
  expect(app.viewStyle("id:fb-main-logic")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:fb-main-logic")!.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);

  // Chip 1: status is open.
  const chip1 = app.viewStyle("id:fb-main-rule-r1")!;
  expect(chip1.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(chip1.backgroundColor).toBe("#ffffffff");
  expect(chip1.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.layout("id:fb-main-rule-r1")!.height).toBe(28);
  expect(app.texts("id:fb-main-rule-r1-field")).toEqual(["Status"]);
  expect(app.texts("id:fb-main-rule-r1-operator-text")).toEqual(["is"]);
  expect(app.texts("id:fb-main-rule-r1-value-text")).toEqual(["Open"]);
  expect(app.accessibility("id:fb-main-rule-r1-operator")!.label).toBe("is");
  expect(app.accessibility("id:fb-main-rule-r1-remove")!.label).toBe("Remove filter");
  // Dot colour on the option value (success token).
  const valueBox = app.layout("id:fb-main-rule-r1-value")!;
  expect(valueBox.height).toBe(26);
  // Chip 2: title contains design (no dot).
  expect(app.texts("id:fb-main-rule-r2-field")).toEqual(["Title"]);
  expect(app.texts("id:fb-main-rule-r2-operator-text")).toEqual(["contains"]);
  expect(app.texts("id:fb-main-rule-r2-value-text")).toEqual(["design"]);
  // Chip 3: score between 10..50.
  expect(app.texts("id:fb-main-rule-r3-field")).toEqual(["Score"]);
  expect(app.texts("id:fb-main-rule-r3-operator-text")).toEqual(["between"]);
  expect(app.texts("id:fb-main-rule-r3-value-text")).toEqual(["10 – 50"]);
  // Chips sit on one row at 760pt.
  expect(Math.abs(app.layout("id:fb-main-rule-r1")!.y - app.layout("id:fb-main-rule-r2")!.y)).toBeLessThanOrEqual(1);

  // Saved views strip: "Views" label and a segmented control with All + counts.
  expect(app.texts("id:fb-main-views-label")).toEqual(["Views"]);
  expect(app.accessibility("id:fb-main-views")!.role).toBe("radiogroup");
  expect(app.accessibility("id:fb-main-views")!.label).toBe("Saved views");
  expect(app.texts("id:fb-main-views-item-__tone_all_views__-label")).toEqual(["All"]);
  expect(app.texts("id:fb-main-views-item-v-open-label")).toEqual(["Open 1"]);
  expect(app.texts("id:fb-main-views-item-v-p0-label")).toEqual(["P0 1"]);
  expect(app.accessibility("id:fb-main-views-item-__tone_all_views__")!.checked).toBe("true");
  // Saved views strip sits above the chips row with 10pt gap.
  const strip = app.layout("id:fb-main-views-strip")!;
  const chips = app.layout("id:fb-main-chips")!;
  expect(chips.y - (strip.y + strip.height)).toBe(10);

  // Logic toggle: AND → OR; status stays.
  await app.press("id:fb-main-logic");
  await app.waitUntil(() => app.texts("id:fb-log")[0] === "3 rules · or · none · logic · selected none · none", { timeout: 2000 });
  expect(app.texts("id:fb-main-logic-text")).toEqual(["OR"]);
  await app.press("id:fb-main-logic");
  await app.waitUntil(() => app.texts("id:fb-log")[0] === "3 rules · and · none · logic · selected none · none", { timeout: 2000 });

  // Operator cycle: is → is_not → in → is_empty (value cleared) → is.
  await app.press("id:fb-main-rule-r1-operator");
  await app.waitUntil(() => app.texts("id:fb-main-rule-r1-operator-text")[0] === "is not", { timeout: 2000 });
  expect(app.texts("id:fb-main-rule-r1-value-text")).toEqual(["Open"]);
  await app.press("id:fb-main-rule-r1-operator");
  await app.waitUntil(() => app.texts("id:fb-main-rule-r1-operator-text")[0] === "in", { timeout: 2000 });
  // value trigger is still present for `in`.
  expect(app.shows("id:fb-main-rule-r1-value")).toBe(true);
  await app.press("id:fb-main-rule-r1-operator");
  await app.waitUntil(() => app.texts("id:fb-main-rule-r1-operator-text")[0] === "is empty", { timeout: 2000 });
  // is_empty hides the value trigger.
  expect(app.shows("id:fb-main-rule-r1-value")).toBe(false);
  await app.press("id:fb-main-rule-r1-operator");
  await app.waitUntil(() => app.texts("id:fb-main-rule-r1-operator-text")[0] === "is", { timeout: 2000 });
  expect(app.texts("id:fb-main-rule-r1-value-text")).toEqual(["…"]);
  expect(app.shows("id:fb-main-rule-r1-value")).toBe(true);

  // Remove rule 2: two chips remain, logic toggle still shows (2 rules).
  await app.press("id:fb-main-rule-r2-remove");
  await app.waitUntil(() => app.shows("id:fb-main-rule-r2") === false, { timeout: 2000 });
  expect(app.texts("id:fb-log")[0]).toContain("2 rules");

  // Clear all: no chips, no logic toggle, no clear button, and the views strip hides save (no rules).
  await app.press("id:fb-main-clear");
  await app.waitUntil(() => app.shows("id:fb-main-rule-r1") === false && app.shows("id:fb-main-rule-r3") === false, { timeout: 2000 });
  expect(app.texts("id:fb-log")[0]).toBe("0 rules · and · none · changed · selected none · none");
  expect(app.shows("id:fb-main-logic")).toBe(false);
  expect(app.shows("id:fb-main-clear")).toBe(false);
  expect(app.shows("id:fb-main-add-filter")).toBe(true);
  expect(app.shows("id:fb-main-save-trigger")).toBe(false);
});

test("filter-bar saved views select, save and delete; unchecked mirror adds rules", async () => {
  const app = await open("./entries/filter-bar.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 1600,
    platform: "linux",
  });
  await app.waitFor("text:Filter bar fixtures", { timeout: 3000 });
  await app.wait(200);

  // Saved view select: Open loads its single rule and is checked; it is not deletable.
  await app.press("id:fb-main-views-item-v-open");
  await app.waitUntil(() => app.texts("id:fb-log")[0].startsWith("1 rules · and · v-open"), { timeout: 2000 });
  expect(app.texts("id:fb-main-rule-vr1-field")).toEqual(["Status"]);
  expect(app.texts("id:fb-main-rule-vr1-value-text")).toEqual(["Open"]);
  expect(app.accessibility("id:fb-main-views-item-v-open")!.checked).toBe("true");
  // onDeleteView is wired, so Tone shows delete for the active view even without `deletable`.
  expect(app.shows("id:fb-main-delete-view")).toBe(true);
  expect(app.accessibility("id:fb-main-delete-view")!.label).toBe("Delete view Open");
  // Only one rule: logic toggle hidden.
  expect(app.shows("id:fb-main-logic")).toBe(false);

  // P0 view: delete-view names it, deletes it, clears selection and rules.
  await app.press("id:fb-main-views-item-v-p0");
  await app.waitUntil(() => app.texts("id:fb-log")[0].startsWith("1 rules · and · v-p0"), { timeout: 2000 });
  expect(app.shows("id:fb-main-delete-view")).toBe(true);
  expect(app.accessibility("id:fb-main-delete-view")!.label).toBe("Delete view P0");
  await app.press("id:fb-main-delete-view");
  await app.waitUntil(() => app.texts("id:fb-log")[0].includes("deleted:v-p0"), { timeout: 2000 });
  // Deleting the active view clears the selection but keeps the applied rules.
  expect(app.texts("id:fb-log")[0].startsWith("1 rules · and · none")).toBe(true);
  expect(app.texts("id:fb-log")[0]).toContain("selected none");
  await app.waitUntil(() => app.shows("id:fb-main-views-item-v-p0") === false, { timeout: 2000 });
  expect(app.accessibility("id:fb-main-views-item-__tone_all_views__")!.checked).toBe("true");
  expect(app.shows("id:fb-main-delete-view")).toBe(false);

  // All clears rules.
  await app.press("id:fb-main-views-item-v-open");
  await app.waitUntil(() => app.shows("id:fb-main-rule-vr1") === true, { timeout: 2000 });
  await app.press("id:fb-main-views-item-__tone_all_views__");
  await app.waitUntil(() => app.shows("id:fb-main-rule-vr1") === false, { timeout: 2000 });
  expect(app.texts("id:fb-log")[0].startsWith("0 rules · and · none")).toBe(true);
  expect(app.texts("id:fb-log")[0]).toContain("selected none");

  // Save current view: add a rule on the unchecked mirror first? Use main via add popover later.
  // Here the main bar has no rules so save trigger is hidden; mirror has one rule and local saves allowed.
  expect(app.shows("id:fb-mirror-save-trigger")).toBe(true);
  await app.press("id:fb-mirror-save-trigger");
  await app.waitFor("id:fb-mirror-save-popover", { timeout: 3000 });
  expect(app.texts("id:fb-mirror-save-popover >> text:Save current filters")).toEqual(["Save current filters"]);
  expect(app.accessibility("id:fb-mirror-save-confirm")!.disabled).toBe(true);
  await app.type("id:fb-mirror-save-name", "P1 only");
  await app.waitUntil(() => app.enabled("id:fb-mirror-save-confirm") === true, { timeout: 2000 });
  await app.press("id:fb-mirror-save-confirm");
  await app.waitUntil(() => app.shows("id:fb-mirror-save-popover") === false, { timeout: 2000 });
  // Local view appears in the mirror's segmented strip with its count and is selected.
  await app.waitUntil(() => app.texts("id:fb-mirror-views-item-view-2-1-label").length === 1, { timeout: 2000 });
  expect(app.texts("id:fb-mirror-views-item-view-2-1-label")).toEqual(["P1 only 1"]);
  expect(app.accessibility("id:fb-mirror-views-item-view-2-1")!.checked).toBe("true");

  // Uncontrolled mirror: add a rule through the add popover (single-option field commits on option press).
  await app.press("id:fb-mirror-add-filter");
  await app.waitFor("id:fb-mirror-add-popover", { timeout: 3000 });
  expect(app.texts("id:fb-mirror-add-field-status")).toEqual(["Status"]);
  expect(app.accessibility("id:fb-mirror-add-field-status")!.pressed).toBe("true");
  // Choose option `open` → commits status is open and closes.
  await app.press("id:fb-mirror-add-option-open");
  await app.waitUntil(() => app.shows("id:fb-mirror-add-popover") === false, { timeout: 2000 });
  const mir = app.texts("id:fb-mirror-log")[0];
  expect(mir.includes("m1:is:p1")).toBe(true);
  expect(mir.includes(":is:open")).toBe(true);
  // New rule chip exists with a generated deterministic id.
  expect(app.texts("id:fb-mirror-rule-f-2-1-field")).toEqual(["Status"]);
  expect(app.texts("id:fb-mirror-rule-f-2-1-value-text")).toEqual(["Open"]);
});

test("filter-bar dark tokens: surface chips, subtle field, popover cards", async () => {
  const app = await open("./entries/filter-bar.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 1600,
    platform: "linux",
  });
  await app.waitFor("text:Filter bar fixtures", { timeout: 3000 });
  await app.wait(200);

  const chip = app.viewStyle("id:fb-main-rule-r1")!;
  expect(chip.backgroundColor).toBe("#171719ff");
  expect(chip.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(app.viewStyle("id:fb-main-rule-r1-field-box")!.backgroundColor).toBe("#121213ff");
  expect(app.spanStyle("id:fb-main-rule-r1-field >> text:Status")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:fb-main-rule-r1-operator-text >> text:is")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:fb-main-rule-r1-value-text >> text:Open")!.color).toBe("#fafafaff");
  expect(app.viewStyle("id:fb-main-logic")!.backgroundColor).toBe("#121213ff");
  expect(app.spanStyle("id:fb-main-logic-text >> text:AND")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:fb-main-views-label >> text:Views")!.color).toBe("#b4b4baff");

  // Add popover paper in dark.
  await app.press("id:fb-main-add-filter");
  await app.waitFor("id:fb-main-add-popover", { timeout: 3000 });
  await app.wait(100);
  const paper = app.viewStyle("id:fb-main-add-popover")!;
  expect(paper.backgroundColor).toBe("#1d1d20ff");
  expect(paper.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
});

test("filter-bar add popover: field and operator chips, option lists, between range, text submit and empty rule", async () => {
  const app = await open("./entries/filter-bar.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 1600,
    platform: "linux",
  });
  await app.waitFor("text:Filter bar fixtures", { timeout: 3000 });
  await app.wait(200);
  const changed = () => app.texts("id:fb-log")[0];

  // Open the add popover: field chips and default operator chips (Status → is / is not / in / is empty).
  await app.press("id:fb-main-add-filter");
  await app.waitFor("id:fb-main-add-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.texts("id:fb-main-add-field-status")).toEqual(["Status"]);
  expect(app.texts("id:fb-main-add-field-priority")).toEqual(["Priority"]);
  expect(app.texts("id:fb-main-add-field-title")).toEqual(["Title"]);
  expect(app.texts("id:fb-main-add-op-is")).toEqual(["is"]);
  expect(app.texts("id:fb-main-add-op-is_not")).toEqual(["is not"]);
  expect(app.texts("id:fb-main-add-op-in")).toEqual(["in"]);
  expect(app.texts("id:fb-main-add-op-is_empty")).toEqual(["is empty"]);
  expect(app.shows("id:fb-main-add-op-contains")).toBe(false);
  expect(app.accessibility("id:fb-main-add-op-is")!.pressed).toBe("true");
  // Active chip: selected fill + strong edge; idle: surface + border. Popover paper width 292.
  expect(app.viewStyle("id:fb-main-add-field-status")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:fb-main-add-field-title")!.backgroundColor).toBe("#ffffffff");
  expect(app.layout("id:fb-main-add-popover")!.width).toBe(292);
  // Status default operator `is` lists its options; single-option rows are 14pt ink, no check for unselected.
  expect(app.texts("id:fb-main-add-option-open")).toEqual(["Open"]);
  expect(app.texts("id:fb-main-add-option-done")).toEqual(["Done"]);
  expect(app.texts("id:fb-main-add-option-blocked")).toEqual(["Blocked"]);
  expect(app.accessibility("id:fb-main-add-option-open")!.role).toBe("option");
  expect(app.accessibility("id:fb-main-add-option-open")!.selected).toBe(false);
  expect(app.spanStyle("id:fb-main-add-option-open >> text:Open")!.fontSize).toBe(14);

  // Switch to Priority: draft operator resets to is and value resets to its first option (p0).
  await app.press("id:fb-main-add-field-priority");
  await app.waitUntil(() => app.shows("id:fb-main-add-option-p0") === true, { timeout: 2000 });
  expect(app.shows("id:fb-main-add-option-open")).toBe(false);
  expect(app.accessibility("id:fb-main-add-op-is")!.pressed).toBe("true");
  expect(app.accessibility("id:fb-main-add-option-p0")!.selected).toBe(true);

  // Operator `in`: multi option list with an Apply (N) button disabled until an option is picked.
  await app.press("id:fb-main-add-op-in");
  await app.waitUntil(() => app.texts("id:fb-main-add-apply").length === 1, { timeout: 2000 });
  expect(app.texts("id:fb-main-add-apply")).toEqual(["Apply (0)"]);
  expect(app.accessibility("id:fb-main-add-apply")!.disabled).toBe(true);
  await app.press("id:fb-main-add-option-p1");
  await app.press("id:fb-main-add-option-p2");
  await app.waitUntil(() => app.texts("id:fb-main-add-apply")[0] === "Apply (2)", { timeout: 2000 });
  expect(app.accessibility("id:fb-main-add-option-p1")!.selected).toBe(true);
  expect(app.accessibility("id:fb-main-add-option-p2")!.selected).toBe(true);
  expect(app.enabled("id:fb-main-add-apply")).toBe(true);
  await app.press("id:fb-main-add-apply");
  await app.waitUntil(() => app.shows("id:fb-main-add-popover") === false, { timeout: 2000 });
  const afterIn = changed();
  expect(afterIn.startsWith("4 rules")).toBe(true);
  expect(afterIn).toContain("changed");
  // The new chip shows option labels; its `in` value triggers the multi edit list.
  expect(app.texts("id:fb-main-rule-f-1-1-field")).toEqual(["Priority"]);
  expect(app.texts("id:fb-main-rule-f-1-1-operator-text")).toEqual(["in"]);
  expect(app.texts("id:fb-main-rule-f-1-1-value-text")).toEqual(["P1, P2"]);

  // Between range on Score (number field: number-pad keyboard hint). Reopen and pick Title first.
  await app.press("id:fb-main-add-filter");
  await app.waitFor("id:fb-main-add-popover", { timeout: 3000 });
  await app.wait(100);
  // Draft state persists after commit? Field resets to whatever draft had; select Score.
  await app.press("id:fb-main-add-field-score");
  await app.waitUntil(() => app.shows("id:fb-main-add-op-between") === true, { timeout: 2000 });
  expect(app.texts("id:fb-main-add-op-between")).toEqual(["between"]);
  expect(app.shows("id:fb-main-add-op-contains")).toBe(false);
  await app.press("id:fb-main-add-op-between");
  await app.waitUntil(() => app.shows("id:fb-main-add-from") === true, { timeout: 2000 });
  expect(app.texts("id:fb-main-add-range")).toEqual(["Add range"]);
  expect(app.accessibility("id:fb-main-add-range")!.disabled).toBe(true);
  await app.type("id:fb-main-add-from", "5");
  await app.type("id:fb-main-add-to", "25");
  await app.waitUntil(() => app.enabled("id:fb-main-add-range") === true, { timeout: 2000 });
  await app.press("id:fb-main-add-range");
  await app.waitUntil(() => app.shows("id:fb-main-add-popover") === false, { timeout: 2000 });
  expect(app.texts("id:fb-main-rule-f-1-2-field")).toEqual(["Score"]);
  expect(app.texts("id:fb-main-rule-f-1-2-operator-text")).toEqual(["between"]);
  expect(app.texts("id:fb-main-rule-f-1-2-value-text")).toEqual(["5 – 25"]);

  // Text field: placeholder, typed value and submit through the check button.
  await app.press("id:fb-main-add-filter");
  await app.waitFor("id:fb-main-add-popover", { timeout: 3000 });
  await app.wait(100);
  await app.press("id:fb-main-add-field-title");
  await app.waitUntil(() => app.shows("id:fb-main-add-input") === true, { timeout: 2000 });
  expect(app.texts("id:fb-main-add-op-contains")).toEqual(["contains"]);
  expect(app.accessibility("id:fb-main-add-op-contains")!.pressed).toBe("true");
  // Empty text refuses.
  expect(app.shows("id:fb-main-add-option-open")).toBe(false);
  await app.type("id:fb-main-add-input", "tone");
  await app.press("id:fb-main-add-submit");
  await app.waitUntil(() => app.shows("id:fb-main-add-popover") === false, { timeout: 2000 });
  expect(app.texts("id:fb-main-rule-f-1-3-field")).toEqual(["Title"]);
  expect(app.texts("id:fb-main-rule-f-1-3-operator-text")).toEqual(["contains"]);
  expect(app.texts("id:fb-main-rule-f-1-3-value-text")).toEqual(["tone"]);

  // Empty rule: Title has no is_empty by default; Score does → Add empty rule commits with no value.
  await app.press("id:fb-main-add-filter");
  await app.waitFor("id:fb-main-add-popover", { timeout: 3000 });
  await app.wait(100);
  await app.press("id:fb-main-add-field-score");
  await app.waitUntil(() => app.shows("id:fb-main-add-op-is_empty") === true, { timeout: 2000 });
  await app.press("id:fb-main-add-op-is_empty");
  await app.waitUntil(() => app.shows("id:fb-main-add-empty") === true, { timeout: 2000 });
  expect(app.texts("id:fb-main-add-empty")).toEqual(["Add empty rule"]);
  expect(app.shows("id:fb-main-add-options")).toBe(false);
  expect(app.shows("id:fb-main-add-input")).toBe(false);
  await app.press("id:fb-main-add-empty");
  await app.waitUntil(() => app.shows("id:fb-main-add-popover") === false, { timeout: 2000 });
  expect(app.texts("id:fb-main-rule-f-1-4-field")).toEqual(["Score"]);
  expect(app.texts("id:fb-main-rule-f-1-4-operator-text")).toEqual(["is empty"]);
  expect(app.shows("id:fb-main-rule-f-1-4-value")).toBe(false);
  expect(app.texts("id:fb-log")[0].startsWith("7 rules")).toBe(true);

  // Escape closes the add popover.
  await app.press("id:fb-main-add-filter");
  await app.waitFor("id:fb-main-add-popover", { timeout: 3000 });
  await app.wait(100);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.shows("id:fb-main-add-popover") === false, { timeout: 2000 });
});

test("filter-bar inline chip edit: option pick, multi toggle, between range and text apply", async () => {
  const app = await open("./entries/filter-bar.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 1600,
    platform: "linux",
  });
  await app.waitFor("text:Filter bar fixtures", { timeout: 3000 });
  await app.wait(200);

  // Rule 1 (status is open): pressing the value trigger opens the edit popover with single option list.
  await app.press("id:fb-main-rule-r1-value");
  await app.waitFor("id:fb-main-rule-r1-edit", { timeout: 3000 });
  await app.wait(100);
  expect(app.shows("id:fb-main-rule-r1-edit-body")).toBe(true);
  expect(app.accessibility("id:fb-main-rule-r1-edit-option-open")!.selected).toBe(true);
  expect(app.accessibility("id:fb-main-rule-r1-edit-option-done")!.selected).toBe(false);
  expect(app.layout("id:fb-main-rule-r1-edit")!.width).toBeGreaterThanOrEqual(184);
  // Pick Done → rule value updates, popover closes.
  await app.press("id:fb-main-rule-r1-edit-option-done");
  await app.waitUntil(() => app.texts("id:fb-main-rule-r1-value-text")[0] === "Done", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:fb-main-rule-r1-edit") === false, { timeout: 2000 });

  // Switch r1 operator to `in`, reopen and toggle multi options (old single value `done` is preselected).
  await app.press("id:fb-main-rule-r1-operator");
  await app.press("id:fb-main-rule-r1-operator");
  await app.waitUntil(() => app.texts("id:fb-main-rule-r1-operator-text")[0] === "in", { timeout: 2000 });
  await app.press("id:fb-main-rule-r1-value");
  await app.waitFor("id:fb-main-rule-r1-edit", { timeout: 3000 });
  await app.wait(100);
  expect(app.accessibility("id:fb-main-rule-r1-edit-option-done")!.selected).toBe(true);
  expect(app.accessibility("id:fb-main-rule-r1-edit-option-open")!.selected).toBe(false);
  await app.press("id:fb-main-rule-r1-edit-option-open");
  await app.waitUntil(() => app.texts("id:fb-main-rule-r1-value-text")[0] === "Done, Open", { timeout: 2000 });
  await app.press("id:fb-main-rule-r1-edit-option-blocked");
  await app.waitUntil(() => app.texts("id:fb-main-rule-r1-value-text")[0] === "Done, Open +1", { timeout: 2000 });
  expect(app.accessibility("id:fb-main-rule-r1-edit-option-blocked")!.selected).toBe(true);
  // Unpick Done: value keeps the remaining two ordered as joined (open,blocked).
  await app.press("id:fb-main-rule-r1-edit-option-done");
  await app.waitUntil(() => app.texts("id:fb-main-rule-r1-value-text")[0] === "Open, Blocked", { timeout: 2000 });

  // Rule 3 (score between 10..50): edit popover prefilled Min/Max; apply disabled until both have text.
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.shows("id:fb-main-rule-r1-edit") === false, { timeout: 2000 });
  await app.press("id:fb-main-rule-r3-value");
  await app.waitFor("id:fb-main-rule-r3-edit", { timeout: 3000 });
  await app.wait(100);
  expect(app.value("id:fb-main-rule-r3-edit-min")).toBe("10");
  expect(app.value("id:fb-main-rule-r3-edit-max")).toBe("50");
  expect(app.texts("id:fb-main-rule-r3-edit-apply")).toEqual(["Apply range"]);
  await app.clear("id:fb-main-rule-r3-edit-min");
  await app.waitUntil(() => app.enabled("id:fb-main-rule-r3-edit-apply") === false, { timeout: 2000 });
  await app.type("id:fb-main-rule-r3-edit-min", "20");
  await app.press("id:fb-main-rule-r3-edit-apply");
  await app.waitUntil(() => app.texts("id:fb-main-rule-r3-value-text")[0] === "20 – 50", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:fb-main-rule-r3-edit") === false, { timeout: 2000 });

  // Rule 2 (title contains design): text edit popover; apply disabled while empty, Enter submits too.
  await app.press("id:fb-main-rule-r2-value");
  await app.waitFor("id:fb-main-rule-r2-edit", { timeout: 3000 });
  await app.wait(100);
  expect(app.value("id:fb-main-rule-r2-edit-input")).toBe("design");
  expect(app.accessibility("id:fb-main-rule-r2-edit-apply")!.label).toBe("Apply");
  await app.clear("id:fb-main-rule-r2-edit-input");
  await app.waitUntil(() => app.enabled("id:fb-main-rule-r2-edit-apply") === false, { timeout: 2000 });
  await app.type("id:fb-main-rule-r2-edit-input", "a,b");
  await app.press("id:fb-main-rule-r2-edit-apply");
  await app.waitUntil(() => app.texts("id:fb-main-rule-r2-value-text")[0] === "a,b", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:fb-main-rule-r2-edit") === false, { timeout: 2000 });
  // Reopen and submit through Enter on the input.
  await app.press("id:fb-main-rule-r2-value");
  await app.waitFor("id:fb-main-rule-r2-edit", { timeout: 3000 });
  await app.wait(100);
  await app.clear("id:fb-main-rule-r2-edit-input");
  await app.type("id:fb-main-rule-r2-edit-input", "tone");
  await app.submit("id:fb-main-rule-r2-edit-input");
  await app.waitUntil(() => app.texts("id:fb-main-rule-r2-value-text")[0] === "tone", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:fb-main-rule-r2-edit") === false, { timeout: 2000 });

  // Rule 1 (in) removed after editing; the edit popover for a different chip's rule closes when another opens.
  await app.press("id:fb-main-rule-r3-value");
  await app.waitFor("id:fb-main-rule-r3-edit", { timeout: 3000 });
  await app.wait(100);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.shows("id:fb-main-rule-r3-edit") === false, { timeout: 2000 });
});

test("filter-bar zh locale: chip, logic, views, add popover and operators localize", async () => {
  const app = await open("./entries/filter-bar.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 1600,
    platform: "linux",
  });
  await app.waitFor("text:Filter bar fixtures", { timeout: 3000 });
  await app.wait(200);
  await app.press("id:fb-locale");
  await app.waitUntil(() => app.texts("id:fb-main-views-label")[0] === "视图", { timeout: 2000 });
  // Field labels, operator labels and logic toggle switch to Chinese.
  expect(app.texts("id:fb-main-rule-r1-field")).toEqual(["状态"]);
  expect(app.texts("id:fb-main-rule-r1-operator-text")).toEqual(["等于"]);
  expect(app.texts("id:fb-main-rule-r1-value-text")).toEqual(["进行中"]);
  expect(app.texts("id:fb-main-rule-r2-operator-text")).toEqual(["包含"]);
  expect(app.texts("id:fb-main-rule-r3-operator-text")).toEqual(["介于"]);
  expect(app.texts("id:fb-main-logic-text")).toEqual(["且 AND"]);
  expect(app.accessibility("id:fb-main-views")!.label).toBe("已保存视图");
  expect(app.texts("id:fb-main-views-item-__tone_all_views__-label")).toEqual(["全部"]);
  expect(app.texts("id:fb-main-add-filter")).toEqual(["添加筛选"]);
  expect(app.texts("id:fb-main-clear")).toEqual(["清空筛选"]);
  expect(app.texts("id:fb-main-save-trigger")).toEqual(["保存当前视图"]);
  expect(app.accessibility("id:fb-main-rule-r1-remove")!.label).toBe("移除筛选条件");
  expect(app.accessibility("id:fb-main-rule-r1-operator")!.label).toBe("等于");
  // Toggle logic text is OR in zh.
  await app.press("id:fb-main-logic");
  await app.waitUntil(() => app.texts("id:fb-main-logic-text")[0] === "或 OR", { timeout: 2000 });
  // Add popover sections and operator chips in zh.
  await app.press("id:fb-main-add-filter");
  await app.waitFor("id:fb-main-add-popover", { timeout: 3000 });
  await app.wait(100);
  const texts = app.texts("id:fb-main-add-body").join("|");
  expect(texts).toContain("属性");
  expect(texts).toContain("运算符");
  expect(texts).toContain("值");
  expect(app.texts("id:fb-main-add-field-status")).toEqual(["状态"]);
  expect(app.texts("id:fb-main-add-op-is")).toEqual(["等于"]);
  expect(app.texts("id:fb-main-add-op-is_not")).toEqual(["不等于"]);
  expect(app.texts("id:fb-main-add-op-in")).toEqual(["任一"]);
  expect(app.texts("id:fb-main-add-op-is_empty")).toEqual(["为空"]);
  expect(app.texts("id:fb-main-add-option-open")).toEqual(["进行中"]);
  // Choose `in` → apply count button is zh.
  await app.press("id:fb-main-add-op-in");
  await app.waitUntil(() => app.texts("id:fb-main-add-apply").length === 1, { timeout: 2000 });
  expect(app.texts("id:fb-main-add-apply")).toEqual(["添加 (0)"]);
  await app.press("id:fb-main-add-option-done");
  await app.waitUntil(() => app.texts("id:fb-main-add-apply")[0] === "添加 (1)", { timeout: 2000 });
  // Between → Min / Max placeholders and 应用区间 button are zh.
  await app.press("id:fb-main-add-field-score");
  await app.waitUntil(() => app.shows("id:fb-main-add-op-between") === true, { timeout: 2000 });
  expect(app.texts("id:fb-main-add-op-between")).toEqual(["介于"]);
  await app.press("id:fb-main-add-op-between");
  await app.waitUntil(() => app.shows("id:fb-main-add-range") === true, { timeout: 2000 });
  expect(app.texts("id:fb-main-add-range")).toEqual(["应用区间"]);
});
