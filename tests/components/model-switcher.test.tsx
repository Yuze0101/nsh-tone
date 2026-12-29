import { expect, open, test } from "nsh/test";
import {
  filterModelOptions,
  flattenModelGroups,
  groupModelOptions,
  isModelSwitcherSearchable,
  normalizeModelTemperature,
  resolveModelEmptyMessage,
  shouldShowModelParams,
  withModelReasoning,
  withModelTemperature,
  type ToneModelOption,
} from "nsh-tone";

const MODELS: ReadonlyArray<ToneModelOption> = [
  { value: "opus", label: "Claude Opus", provider: "Anthropic", description: "Deep reasoning", contextWindow: "200K", badge: "New" },
  { value: "sonnet", label: "Claude Sonnet", provider: "Anthropic", description: "Balanced" },
  { value: "gpt", label: "GPT Flagship", provider: "OpenAI", description: "General purpose" },
  { value: "gemini", label: "Gemini Pro", group: "Google", description: "Multimodal" },
  { value: "llama", label: "Llama 405B", description: "Open weights" },
];

test("model switcher helpers filter, group, flatten and derive params and copy", () => {
  // Filtering is case-insensitive across label, value, group, provider and description.
  expect(filterModelOptions(MODELS, "").length).toBe(5);
  expect(filterModelOptions(MODELS, "   ").length).toBe(5);
  expect(filterModelOptions(MODELS, "OPUS").map((m) => m.value)).toEqual(["opus"]);
  expect(filterModelOptions(MODELS, "anthropic").map((m) => m.value)).toEqual(["opus", "sonnet"]);
  expect(filterModelOptions(MODELS, "google").map((m) => m.value)).toEqual(["gemini"]);
  expect(filterModelOptions(MODELS, "multimodal").map((m) => m.value)).toEqual(["gemini"]);
  expect(filterModelOptions(MODELS, "200k").length).toBe(0);
  expect(filterModelOptions(MODELS, "GPT").map((m) => m.value)).toEqual(["gpt"]);

  // Groups fall back from group to provider to an unheaded bucket, preserving first-seen order.
  const groups = groupModelOptions(MODELS);
  expect(groups.map((g) => g.name)).toEqual(["Anthropic", "OpenAI", "Google", ""]);
  expect(groups[0]!.items.map((m) => m.value)).toEqual(["opus", "sonnet"]);
  expect(groups[3]!.items.map((m) => m.value)).toEqual(["llama"]);
  expect(flattenModelGroups(groups).map((m) => m.value)).toEqual([
    "opus",
    "sonnet",
    "gpt",
    "gemini",
    "llama",
  ]);

  // Search defaults to more than five models and can be forced either way.
  expect(isModelSwitcherSearchable(MODELS)).toBe(false);
  expect(isModelSwitcherSearchable([...MODELS, { value: "extra", label: "Extra" }])).toBe(true);
  expect(isModelSwitcherSearchable(MODELS, true)).toBe(true);
  expect(
    isModelSwitcherSearchable([...MODELS, { value: "extra", label: "Extra" }], false),
  ).toBe(false);

  // Parameters show when onParamsChange is given unless showParams turns them off.
  expect(shouldShowModelParams(undefined, undefined)).toBe(false);
  expect(shouldShowModelParams(true, undefined)).toBe(false);
  expect(shouldShowModelParams(undefined, () => {})).toBe(true);
  expect(shouldShowModelParams(true, () => {})).toBe(true);
  expect(shouldShowModelParams(false, () => {})).toBe(false);

  // Empty copy distinguishes an empty list from a no-match search.
  expect(resolveModelEmptyMessage(0, false)).toBe("No models available");
  expect(resolveModelEmptyMessage(0, true)).toBe("暂无可用模型");
  expect(resolveModelEmptyMessage(3, false)).toBe("No matching models");
  expect(resolveModelEmptyMessage(3, true)).toBe("无匹配模型");
  expect(resolveModelEmptyMessage(0, false, "Nothing here")).toBe("Nothing here");
  expect(resolveModelEmptyMessage(3, true, "自定义空文案")).toBe("自定义空文案");

  // Temperature normalizes to 0–2 with one decimal; helpers keep the other field.
  expect(normalizeModelTemperature(0.72)).toBe(0.7);
  expect(normalizeModelTemperature(0.76)).toBe(0.8);
  expect(normalizeModelTemperature(-1)).toBe(0);
  expect(normalizeModelTemperature(3.4)).toBe(2);
  expect(normalizeModelTemperature(Number.NaN)).toBe(0.7);
  expect(normalizeModelTemperature(Number.POSITIVE_INFINITY)).toBe(0.7);
  expect(withModelTemperature({ reasoning: true }, 1.26)).toEqual({
    reasoning: true,
    temperature: 1.3,
  });
  expect(withModelReasoning({ temperature: 0.4 }, true)).toEqual({
    temperature: 0.4,
    reasoning: true,
  });
  expect(withModelReasoning(undefined, false)).toEqual({ reasoning: false });
});

test("ToneModelSwitcher renders the trigger and opens the grouped searchable panel with params", async () => {
  const app = await open("./entries/model-switcher.tsx", {
    colorScheme: "light",
    width: 900,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("text:Claude Opus 5.6", { timeout: 3000 });
  await app.wait(200);

  // Closed trigger: secondary md button, label + neutral badge + 13pt chevron.
  expect(app.layout("id:ms-main-trigger")).toMatchObject({ x: 20, y: 20, width: 420, height: 32 });
  expect(app.texts("id:ms-main-trigger-label")).toEqual(["Claude Opus 5.6"]);
  const triggerLabel = app.spanStyle("id:ms-main-trigger-label >> text:Claude Opus 5.6 >> nth=0")!;
  expect(triggerLabel.fontSize).toBe(14);
  expect(triggerLabel.fontWeight).toBe(500);
  expect(triggerLabel.lineHeight).toBeCloseTo(21, 1);
  expect(triggerLabel.color).toBe("#09090bff");
  expect(app.layout("id:ms-main-trigger-badge")).toMatchObject({ x: 157, y: 25, width: 38, height: 22 });
  const badgeStyle = app.viewStyle("id:ms-main-trigger-badge")!;
  expect(badgeStyle.backgroundColor).toBe("#09090b0b");
  expect(badgeStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.layout("id:ms-main-trigger-chevron")).toMatchObject({ x: 412, y: 30, width: 13, height: 13 });
  const closedAcc = app.accessibility("id:ms-main-trigger")!;
  expect(closedAcc.role).toBe("button");
  expect(closedAcc.label).toBe("Select model");
  expect(closedAcc.expanded).toBe(false);

  // Open the popover: paper panel, search field, 240pt listbox and params block.
  await app.press("id:ms-main-trigger");
  await app.waitFor("id:ms-main-panel", { timeout: 3000 });
  await app.wait(250);
  expect(app.accessibility("id:ms-main-trigger")!.expanded).toBe(true);
  expect(app.layout("id:ms-main-panel")).toMatchObject({ x: 29, y: 67, width: 270, height: 381 });
  expect(app.layout("id:ms-main-search")).toMatchObject({ x: 29, y: 67, width: 270, height: 32 });
  expect(app.layout("id:ms-main-listbox")).toMatchObject({ x: 29, y: 107, width: 270, height: 240 });
  expect(app.layout("id:ms-main-params")).toMatchObject({ x: 29, y: 355, width: 270, height: 93 });
  const paramsStyle = app.viewStyle("id:ms-main-params")!;
  expect(paramsStyle.borderWidths).toEqual([1, 0, 0, 0]);
  expect(paramsStyle.borderColors![0]).toBe("#09090b0e");

  // Search field: labelled sm Tone well with a focus edge and halo.
  const searchAcc = app.accessibility("id:ms-main-search")!;
  expect(searchAcc.label).toBe("Search models...");
  const searchStyle = app.viewStyle("id:ms-main-search")!;
  expect(searchStyle.backgroundColor).toBe("#ffffffff");
  expect(searchStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(searchStyle.borderColors![0]).toBe("#09090bff");
  expect(searchStyle.boxShadow!.length).toBe(2);
  expect(searchStyle.boxShadow![1]).toMatchObject({ x: 0, y: 0, blur: 0, spread: 3, color: "#09090b29" });

  // Listbox groups preserve provider fallback and group headings.
  const listboxAcc = app.accessibility("id:ms-main-listbox")!;
  expect(listboxAcc.role).toBe("listbox");
  expect(listboxAcc.label).toBe("Model list");
  expect(listboxAcc.children!.map((c) => c.label)).toEqual(["Anthropic", "OpenAI", "Google", "Open source"]);
  expect(app.layout("id:ms-main-group-0")).toMatchObject({ x: 29, y: 107, width: 270, height: 196 });
  const heading = app.spanStyle("id:ms-main-group-0-heading >> text:Anthropic >> nth=0")!;
  expect(heading.fontSize).toBe(13);
  expect(heading.fontWeight).toBe(500);
  expect(heading.lineHeight).toBeCloseTo(19.5, 1);
  expect(heading.color).toBe("#4c4c52ff");

  // Selected row: bg-selected, 10pt corners, label + badge + description + mono context + check.
  expect(app.layout("id:ms-main-option-claude-opus-5-6")).toMatchObject({
    x: 29,
    y: 135,
    width: 270,
    height: 55,
  });
  const selectedStyle = app.viewStyle("id:ms-main-option-claude-opus-5-6")!;
  expect(selectedStyle.backgroundColor).toBe("#09090b0f");
  expect(selectedStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  const optionLabel = app.spanStyle("id:ms-main-option-claude-opus-5-6-label >> text:Claude Opus 5.6 >> nth=0")!;
  expect(optionLabel.fontSize).toBe(14);
  expect(optionLabel.fontWeight).toBe(500);
  expect(optionLabel.lineHeight).toBeCloseTo(21, 1);
  expect(optionLabel.color).toBe("#09090bff");
  const description = app.spanStyle("id:ms-main-option-claude-opus-5-6 >> text:Deep reasoning and long-form writing >> nth=0")!;
  expect(description.fontSize).toBe(13);
  expect(description.fontWeight).toBe(400);
  expect(description.lineHeight).toBeCloseTo(19.5, 1);
  expect(description.color).toBe("#4c4c52ff");
  const context = app.spanStyle("id:ms-main-option-claude-opus-5-6 >> text:200K >> nth=0")!;
  expect(context.fontSize).toBe(13);
  expect(context.color).toBe("#4c4c52ff");
  expect(context.fontFamily).toContain("monospace");
  expect(app.shows("id:ms-main-option-claude-opus-5-6-check")).toBe(true);
  expect(app.shows("id:ms-main-option-claude-sonnet-5-6-check")).toBe(false);
  const optionAcc = app.accessibility("id:ms-main-option-claude-opus-5-6")!;
  expect(optionAcc.role).toBe("option");
  expect(optionAcc.selected).toBe(true);
  expect(optionAcc.name).toBe("Claude Opus 5.6 New Deep reasoning and long-form writing 200K");
  expect(app.accessibility("id:ms-main-option-claude-sonnet-5-6")!.selected).toBe(false);
  const disabledAcc = app.accessibility("id:ms-main-option-gpt-5-mini")!;
  expect(disabledAcc.disabled).toBe(true);
  expect(app.enabled("id:ms-main-option-gpt-5-mini")).toBe(false);

  // Params: temperature slider (0.7 default) and checked reasoning switch.
  const mainParamsText = app.texts("id:ms-main-params").join("|");
  expect(mainParamsText).toContain("Temperature");
  expect(mainParamsText).toContain("0.7");
  expect(mainParamsText).toContain("Extended reasoning");
  const slider = app.accessibility("role:adjustable[Temperature]")!;
  expect(slider.value).toBe("0.7");
  const sw = app.accessibility("id:ms-main-reasoning")!;
  expect(sw.role).toBe("switch");
  expect(sw.label).toBe("Extended reasoning");
  expect(sw.checked).toBe("true");

  // Hovering another row highlights it with bg-hover.
  await app.hover("id:ms-main-option-gpt-5-6");
  await app.wait(120);
  expect(app.viewStyle("id:ms-main-option-gpt-5-6")!.backgroundColor).toBe("#09090b0a");
});

test("ToneModelSwitcher searches, navigates by keyboard, tunes params and localizes states", async () => {
  const app = await open("./entries/model-switcher.tsx", {
    colorScheme: "light",
    width: 900,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("text:Claude Opus 5.6", { timeout: 3000 });
  await app.wait(150);

  // Small model list: no search, focuses the selected option, ArrowDown + Enter selects.
  await app.press("id:ms-small-trigger");
  await app.waitFor("id:ms-small-panel", { timeout: 3000 });
  await app.wait(200);
  expect(app.shows("id:ms-small-search")).toBe(false);
  expect(app.layout("id:ms-small-panel")).toMatchObject({ x: 29, y: 111, width: 270, height: 111 });
  expect(app.accessibility("id:ms-small-option-fast")!.selected).toBe(true);
  await app.keyboard.press("ArrowDown");
  await app.wait(150);
  await app.keyboard.press("Enter");
  await app.wait(200);
  expect(app.texts("id:ms-log")[0]).toContain("small balanced · smallChanges 1");
  expect(app.texts("id:ms-small-trigger-label")).toEqual(["Balanced"]);
  expect(app.shows("id:ms-small-panel")).toBe(false);

  // Disabled trigger refuses presses and announces its state.
  expect(app.enabled("id:ms-disabled-trigger")).toBe(false);
  const disabledTrigger = app.accessibility("id:ms-disabled-trigger")!;
  expect(disabledTrigger.label).toBe("Select model");
  expect(disabledTrigger.disabled).toBe(true);
  expect(disabledTrigger.expanded).toBe(false);

  // showParams=false hides only the params block; search stays enabled for 7 models.
  await app.press("id:ms-no-params-trigger");
  await app.waitFor("id:ms-no-params-panel", { timeout: 3000 });
  await app.wait(200);
  expect(app.shows("id:ms-no-params-search")).toBe(true);
  expect(app.shows("id:ms-no-params-params")).toBe(false);
  expect(app.layout("id:ms-no-params-panel")).toMatchObject({ width: 270, height: 280 });
  await app.keyboard.press("Escape");
  await app.wait(250);
  expect(app.shows("id:ms-no-params-panel")).toBe(false);

  // Main: search filters, empty copy, clear button and option press.
  await app.press("id:ms-main-trigger");
  await app.waitFor("id:ms-main-panel", { timeout: 3000 });
  await app.wait(200);
  await app.type("id:ms-main-search", "zzz");
  await app.wait(250);
  expect(app.texts("id:ms-main-empty")).toEqual(["No matching models"]);
  expect(app.shows("id:ms-main-clear")).toBe(true);
  expect(app.accessibility("id:ms-main-clear")!.label).toBe("Clear search");
  await app.press("id:ms-main-clear");
  await app.wait(200);
  expect(app.shows("id:ms-main-empty")).toBe(false);
  expect(app.shows("id:ms-main-clear")).toBe(false);
  await app.type("id:ms-main-search", "gem");
  await app.wait(250);
  expect(app.texts("id:ms-main-group-0-heading")).toEqual(["Google"]);
  expect(app.shows("id:ms-main-group-1")).toBe(false);
  expect(app.shows("id:ms-main-option-gemini-3-pro")).toBe(true);
  expect(app.shows("id:ms-main-option-claude-opus-5-6")).toBe(false);
  await app.press("id:ms-main-option-gemini-3-pro");
  await app.wait(250);
  expect(app.texts("id:ms-log")[0]).toContain("model gemini-3-pro · changes 1");
  expect(app.texts("id:ms-main-trigger-label")).toEqual(["Gemini 3 Pro"]);
  expect(app.shows("id:ms-main-panel")).toBe(false);

  // Enter in the search selects the first matching model.
  await app.press("id:ms-main-trigger");
  await app.waitFor("id:ms-main-panel", { timeout: 3000 });
  await app.wait(200);
  await app.type("id:ms-main-search", "sonnet");
  await app.wait(200);
  await app.keyboard.press("Enter");
  await app.wait(250);
  expect(app.texts("id:ms-log")[0]).toContain("model claude-sonnet-5-6 · changes 2");
  expect(app.texts("id:ms-main-trigger-label")).toEqual(["Claude Sonnet 5.6"]);
  expect(app.shows("id:ms-main-panel")).toBe(false);

  // Down from the search moves past the selected option, skipping the disabled one.
  await app.press("id:ms-main-trigger");
  await app.waitFor("id:ms-main-panel", { timeout: 3000 });
  await app.wait(200);
  await app.keyboard.press("ArrowDown");
  await app.wait(100);
  await app.keyboard.press("ArrowDown");
  await app.wait(100);
  await app.keyboard.press("ArrowDown");
  await app.wait(150);
  await app.keyboard.press("Enter");
  await app.wait(250);
  expect(app.texts("id:ms-log")[0]).toContain("model gemini-3-pro · changes 3");
  expect(app.shows("id:ms-main-panel")).toBe(false);

  // Params: switch toggles reasoning and the slider updates temperature.
  await app.press("id:ms-main-trigger");
  await app.waitFor("id:ms-main-panel", { timeout: 3000 });
  await app.wait(200);
  await app.press("id:ms-main-reasoning");
  await app.wait(200);
  expect(app.texts("id:ms-log")[0]).toContain("params 0.7/false");
  expect(app.accessibility("id:ms-main-reasoning")!.checked).toBe("false");
  await app.drag("role:adjustable[Temperature]", { x: 60 });
  await app.wait(200);
  expect(app.texts("id:ms-log")[0]).toContain("params 1.1/false");
  expect(app.accessibility("role:adjustable[Temperature]")!.value).toBe("1.1");
  await app.keyboard.press("Escape");
  await app.wait(250);
  expect(app.shows("id:ms-main-panel")).toBe(false);

  // zh copy: search placeholder, empty message and param labels.
  await app.press("id:ms-zh-trigger");
  await app.waitFor("id:ms-zh-panel", { timeout: 3000 });
  await app.wait(200);
  expect(app.accessibility("id:ms-zh-search")!.label).toBe("搜索模型...");
  await app.type("id:ms-zh-search", "zzz");
  await app.wait(250);
  expect(app.texts("id:ms-zh-empty")).toEqual(["无匹配模型"]);
  const zhPanelText = app.texts("id:ms-zh-panel").join("|");
  expect(zhPanelText).toContain("无匹配模型");
  expect(zhPanelText).toContain("温度");
  expect(zhPanelText).toContain("0.7");
  expect(zhPanelText).toContain("深度思考");
  await app.keyboard.press("Escape");
  await app.wait(250);
  expect(app.shows("id:ms-zh-panel")).toBe(false);

  // Empty model list: no search and the empty-list copy.
  await app.press("id:ms-empty-trigger");
  await app.waitFor("id:ms-empty-panel", { timeout: 3000 });
  await app.wait(200);
  expect(app.shows("id:ms-empty-search")).toBe(false);
  expect(app.texts("id:ms-empty-empty")).toEqual(["No models available"]);
  await app.keyboard.press("Escape");
  await app.wait(250);
  expect(app.shows("id:ms-empty-panel")).toBe(false);
});

test("ToneModelSwitcher opens a bottom sheet under 768pt and adapts to dark tokens", async () => {
  const mobile = await open("./entries/model-switcher-mobile.tsx", {
    colorScheme: "light",
    width: 390,
    height: 800,
    platform: "linux",
  });
  await mobile.waitFor("text:Claude Sonnet 5.6", { timeout: 3000 });
  await mobile.wait(150);
  await mobile.press("id:ms-mobile-trigger");
  await mobile.waitFor("id:ms-mobile-panel", { timeout: 3000 });
  await mobile.wait(350);
  expect(mobile.accessibility("id:ms-mobile-trigger")!.expanded).toBe(true);
  expect(mobile.layout("id:ms-mobile-panel")).toMatchObject({ x: 17, y: 442, width: 356, height: 341 });
  expect(mobile.layout("id:ms-mobile-trigger")).toMatchObject({ x: 16, y: 16, width: 358, height: 32 });
  expect(mobile.shows("id:ms-mobile-search")).toBe(false);
  await mobile.press("id:ms-mobile-option-gpt-5-6");
  await mobile.wait(350);
  expect(mobile.texts("id:ms-mobile-log")).toEqual(["mobile gpt-5-6 · temp 0.7 · reasoning false"]);
  expect(mobile.shows("id:ms-mobile-panel")).toBe(false);
  await mobile.press("id:ms-mobile-trigger");
  await mobile.waitFor("id:ms-mobile-panel", { timeout: 3000 });
  await mobile.wait(300);
  await mobile.press("id:ms-mobile-reasoning");
  await mobile.wait(200);
  expect(mobile.texts("id:ms-mobile-log")).toEqual(["mobile gpt-5-6 · temp 0.7 · reasoning true"]);
  await mobile.keyboard.press("Escape");
  await mobile.wait(350);
  expect(mobile.shows("id:ms-mobile-panel")).toBe(false);

  // Dark mode panel and trigger tokens.
  const dark = await open("./entries/model-switcher.tsx", {
    colorScheme: "dark",
    width: 900,
    height: 900,
    platform: "linux",
  });
  await dark.waitFor("text:Claude Opus 5.6", { timeout: 3000 });
  await dark.wait(150);
  expect(dark.spanStyle("id:ms-main-trigger-label >> text:Claude Opus 5.6 >> nth=0")!.color).toBe("#fafafaff");
  await dark.press("id:ms-main-trigger");
  await dark.waitFor("id:ms-main-panel", { timeout: 3000 });
  await dark.wait(250);
  expect(dark.viewStyle("id:ms-main-option-claude-opus-5-6")!.backgroundColor).toBe("#ffffff1a");
  expect(dark.spanStyle("id:ms-main-group-0-heading >> text:Anthropic >> nth=0")!.color).toBe("#b4b4baff");
  const darkSearch = dark.viewStyle("id:ms-main-search")!;
  expect(darkSearch.backgroundColor).toBe("#121213ff");
  expect(darkSearch.borderColors![0]).toBe("#fafafaff");
  expect(darkSearch.boxShadow![1]).toMatchObject({ x: 0, y: 0, blur: 0, spread: 3, color: "#fafafa38" });
  expect(dark.spanStyle("id:ms-main-option-claude-opus-5-6 >> text:200K >> nth=0")!.color).toBe("#b4b4baff");
});
