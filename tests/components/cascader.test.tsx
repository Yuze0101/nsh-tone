import { expect, open, test } from "nsh/test";
import {
  CASCADER_COLUMN_MAX_HEIGHT,
  CASCADER_COLUMN_MIN_WIDTH,
  CASCADER_DESKTOP_ICON_SIZE,
  CASCADER_MOBILE_BREAKPOINT,
  CASCADER_MOBILE_ICON_SIZE,
  CASCADER_SHEET_MAX_HEIGHT_FRACTION,
  buildCascaderColumns,
  cascaderLook,
  cascaderOptionIndex,
  firstEnabledCascaderValue,
  resolveCascaderColumnTabStop,
  resolveCascaderColumnTarget,
  resolveCascaderLabels,
  resolveCascaderMobileLevel,
  resolveCascaderPathOptions,
  shouldUseCascaderSheet,
  toneColor,
  type ToneCascaderOption,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const box = l as { x: number; y: number; width: number; height: number };
  return [box.x, box.y, box.width, box.height];
};

const SAMPLE: ToneCascaderOption[] = [
  {
    value: "apac",
    label: "Asia Pacific",
    children: [
      { value: "hkg", label: "Hong Kong", children: [{ value: "hkg-01", label: "Island" }, { value: "hkg-02", label: "Kowloon", disabled: true }] },
      { value: "sin", label: "Singapore" },
    ],
  },
  { value: "eu", label: "Europe", disabled: true, children: [{ value: "fra", label: "Frankfurt" }] },
  { value: "latam", label: "Latin America" },
];

test("ToneCascader look helpers: constants, path walking, columns, mobile levels, keyboard targets and styles", () => {
  expect(CASCADER_MOBILE_BREAKPOINT).toBe(768);
  expect(CASCADER_COLUMN_MIN_WIDTH).toBe(164);
  expect(CASCADER_COLUMN_MAX_HEIGHT).toBe(240);
  expect(CASCADER_DESKTOP_ICON_SIZE).toBe(13);
  expect(CASCADER_MOBILE_ICON_SIZE).toBe(15);
  expect(CASCADER_SHEET_MAX_HEIGHT_FRACTION).toBe(0.46);

  // resolveCascaderPathOptions walks deeply and stops at the first gap.
  expect(resolveCascaderPathOptions(SAMPLE, ["apac", "hkg", "hkg-01"]).map((o) => o.label)).toEqual([
    "Asia Pacific",
    "Hong Kong",
    "Island",
  ]);
  expect(resolveCascaderPathOptions(SAMPLE, ["apac", "missing", "hkg-01"]).map((o) => o.value)).toEqual(["apac"]);
  expect(resolveCascaderPathOptions(SAMPLE, []).length).toBe(0);

  // buildCascaderColumns pushes children while the active segment has them.
  expect(buildCascaderColumns(SAMPLE, []).map((c) => c.length)).toEqual([3]);
  expect(buildCascaderColumns(SAMPLE, ["apac"]).map((c) => c.length)).toEqual([3, 2]);
  expect(buildCascaderColumns(SAMPLE, ["apac", "hkg"]).map((c) => c.length)).toEqual([3, 2, 2]);
  expect(buildCascaderColumns(SAMPLE, ["apac", "hkg", "hkg-01"]).map((c) => c.length)).toEqual([3, 2, 2]);
  expect(buildCascaderColumns(SAMPLE, ["latam"]).map((c) => c.length)).toEqual([3]);

  // Mobile drill-down: branch active lists its children; leaf active lists its parent.
  const root = resolveCascaderMobileLevel(SAMPLE, []);
  expect(root.depth).toBe(0);
  expect(root.options.map((o) => o.value)).toEqual(["apac", "eu", "latam"]);
  expect(root.crumbs.length).toBe(0);
  const branch = resolveCascaderMobileLevel(SAMPLE, ["apac"]);
  expect(branch.depth).toBe(1);
  expect(branch.options.map((o) => o.value)).toEqual(["hkg", "sin"]);
  expect(branch.crumbs.map((o) => o.label)).toEqual(["Asia Pacific"]);
  const leaf = resolveCascaderMobileLevel(SAMPLE, ["apac", "hkg", "hkg-01"]);
  expect(leaf.depth).toBe(2);
  expect(leaf.options.map((o) => o.value)).toEqual(["hkg-01", "hkg-02"]);
  expect(leaf.crumbs.map((o) => o.value)).toEqual(["apac", "hkg"]);
  const deepBranch = resolveCascaderMobileLevel(SAMPLE, ["apac", "hkg"]);
  expect(deepBranch.depth).toBe(2);
  expect(deepBranch.crumbs.map((o) => o.value)).toEqual(["apac", "hkg"]);

  // Ordering helpers and keyboard targets skip disabled and wrap.
  expect(cascaderOptionIndex(SAMPLE, "eu")).toBe(1);
  expect(cascaderOptionIndex(SAMPLE, "missing")).toBe(-1);
  expect(firstEnabledCascaderValue(SAMPLE)).toBe("apac");
  expect(firstEnabledCascaderValue([])).toBeUndefined();
  expect(resolveCascaderColumnTarget(SAMPLE, "apac", "ArrowDown")).toBe("latam");
  expect(resolveCascaderColumnTarget(SAMPLE, "latam", "ArrowDown")).toBe("apac");
  expect(resolveCascaderColumnTarget(SAMPLE, "apac", "ArrowUp")).toBe("latam");
  expect(resolveCascaderColumnTarget(SAMPLE, "latam", "Home")).toBe("apac");
  expect(resolveCascaderColumnTarget(SAMPLE, "apac", "End")).toBe("latam");
  expect(resolveCascaderColumnTarget([], "a", "ArrowDown")).toBeUndefined();
  expect(resolveCascaderColumnTabStop(SAMPLE, "latam", "apac")).toBe("latam");
  expect(resolveCascaderColumnTabStop(SAMPLE, "eu", "apac")).toBe("apac");
  expect(resolveCascaderColumnTabStop(SAMPLE, "apac", "latam")).toBe("apac");
  expect(resolveCascaderColumnTabStop(SAMPLE, undefined, "latam")).toBe("latam");
  expect(resolveCascaderColumnTabStop(SAMPLE, undefined, undefined)).toBe("apac");

  // Sheet decision helper.
  expect(shouldUseCascaderSheet({ windowWidth: 1200 })).toBe(false);
  expect(shouldUseCascaderSheet({ windowWidth: 767 })).toBe(true);
  expect(shouldUseCascaderSheet({ windowWidth: 768 })).toBe(false);
  expect(shouldUseCascaderSheet({ windowWidth: 1200, forceMobileSheet: true })).toBe(true);
  expect(shouldUseCascaderSheet({ windowWidth: 600, mobileSheet: false })).toBe(false);
  expect(shouldUseCascaderSheet({ windowWidth: null })).toBe(false);

  // zh/en copy.
  expect(resolveCascaderLabels("en-CN")).toMatchObject({
    placeholder: "Select...",
    empty: "No options",
    clear: "Clear selection",
    back: "Back",
    all: "All",
  });
  expect(resolveCascaderLabels("en").level(2)).toBe("Level 2 options");
  expect(resolveCascaderLabels("zh-CN")).toMatchObject({
    placeholder: "请选择级联项...",
    empty: "暂无选项",
    clear: "清除选择",
    back: "返回上一级",
    all: "全部",
  });
  expect(resolveCascaderLabels("zh").level(3)).toBe("第 3 级选项");

  // Look getters mirror the Tone surfaces.
  const look = cascaderLook();
  const trigger = rec(look.triggerStyle);
  expect(trigger).toMatchObject({
    height: 36,
    minHeight: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: toneColor("tone-border-control-soft"),
    backgroundColor: toneColor("tone-bg-input"),
    justifyContent: "space-between",
    paddingHorizontal: 14,
  });
  expect(typeof trigger.boxShadow).toBe("string");
  expect(trigger.boxShadow.length).toBeGreaterThan(0);
  const sm = cascaderLook({ size: "sm" });
  expect(rec(sm.triggerStyle)).toMatchObject({ height: 32, paddingHorizontal: 12 });
  expect(rec(sm.valueTextStyle(true))).toMatchObject({ fontSize: 13, color: toneColor("tone-ink-faint") });
  const lg = cascaderLook({ size: "lg" });
  expect(rec(lg.triggerStyle)).toMatchObject({ height: 42 });
  expect(rec(lg.valueTextStyle(false)).fontSize).toBe(15);
  const openLook = cascaderLook({ open: true });
  expect(rec(openLook.triggerStyle).borderColor).toBe(toneColor("tone-control-accent"));
  expect(rec(openLook.triggerStyle).boxShadow).toBeTruthy();
  const bad = cascaderLook({ invalid: true });
  expect(rec(bad.triggerStyle).borderColor).toBe(toneColor("tone-danger"));
  expect(rec(bad.triggerStyle).boxShadow).toBeTruthy();
  const off = cascaderLook({ disabled: true });
  expect(rec(off.triggerStyle)).toMatchObject({
    borderColor: toneColor("tone-border"),
    backgroundColor: toneColor("tone-bg-disabled"),
  });
  expect(rec(off.valueTextStyle(false)).color).toBe(toneColor("tone-ink-disabled"));
  expect(look.triggerHoverStyle?.borderColor).toBe(toneColor("tone-border-hover"));
  expect(cascaderLook({ open: true }).triggerHoverStyle).toBeUndefined();
  expect(cascaderLook({ invalid: true }).triggerHoverStyle).toBeUndefined();
  expect(cascaderLook({ disabled: true }).triggerHoverStyle).toBeUndefined();
  const clearStyle = rec(look.clearButtonStyle);
  expect(clearStyle).toMatchObject({ borderRadius: 6, minWidth: clearStyle.width, minHeight: clearStyle.height });
  expect([16, 24]).toContain(clearStyle.width);
  expect(rec(look.clearHoverStyle).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(rec(look.triggerChevronStyle(true)).transform).toBe("rotate(180deg)");
  expect(rec(look.triggerChevronStyle(false)).transform).toBe("rotate(0deg)");
  const popup = rec(look.popupStyle(1024));
  expect(popup).toMatchObject({
    backgroundColor: toneColor("tone-bg-popover"),
    borderColor: toneColor("tone-border"),
    borderWidth: 1,
    borderRadius: 16,
    maxWidth: 1024,
    overflow: "hidden",
  });
  expect(typeof popup.boxShadow).toBe("string");
  expect(popup.boxShadow.length).toBeGreaterThan(0);
  const col0 = rec(look.columnStyle(true));
  expect(col0).toMatchObject({ minWidth: 164, maxHeight: 240, padding: 4 });
  expect(col0.borderStartWidth).toBeUndefined();
  const col1 = rec(look.columnStyle(false));
  expect(col1.borderStartWidth).toBe(1);
  expect(col1.borderStartColor).toBe(toneColor("tone-border-subtle"));
  expect(rec(look.columnContentStyle)).toMatchObject({ flexDirection: "column", gap: 2 });
  const activeRow = rec(look.optionStyle(true, false, false));
  expect(activeRow).toMatchObject({
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: toneColor("tone-bg-selected"),
    opacity: 1,
  });
  expect(rec(look.optionStyle(false, false, true)).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(rec(look.optionStyle(false, true, true))).toMatchObject({ opacity: 0.45, backgroundColor: "transparent" });
  expect(rec(look.optionLabelStyle(true, false, false))).toMatchObject({ fontSize: 14, fontWeight: 500, color: toneColor("tone-ink") });
  expect(rec(look.optionLabelStyle(false, false, false))).toMatchObject({ fontSize: 14, fontWeight: 400, color: toneColor("tone-ink-secondary") });
  expect(rec(look.optionLabelStyle(false, true, false)).color).toBe(toneColor("tone-ink"));
  expect(rec(look.backButtonStyle)).toMatchObject({ width: 44, height: 44, borderWidth: 1, borderRadius: 6 });
  expect(rec(look.crumbButtonStyle(true))).toMatchObject({ minHeight: 44, paddingHorizontal: 8 });
  expect(rec(look.crumbTextStyle(true))).toMatchObject({ fontSize: 13, fontWeight: 500, color: toneColor("tone-ink") });
  expect(rec(look.crumbTextStyle(false)).color).toBe(toneColor("tone-ink-muted"));
  expect(rec(look.sheetListboxStyle(600)).maxHeight).toBe(600);
  const sheetRow = rec(look.sheetOptionStyle(true, false, false));
  expect(sheetRow).toMatchObject({
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: toneColor("tone-bg-selected"),
  });
  expect(rec(look.sheetOptionStyle(false, true, false)).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(rec(look.sheetOptionStyle(false, false, true)).opacity).toBe(0.45);
  expect(rec(look.sheetOptionLabelStyle(true, false))).toMatchObject({ fontSize: 15, fontWeight: 600, color: toneColor("tone-ink") });
  expect(rec(look.sheetOptionLabelStyle(false, false))).toMatchObject({ fontSize: 15, fontWeight: 400 });
});

test("ToneCascader renders triggers, framing, sizes, disabled, empty and zh copy in light", async () => {
  const app = await open("./entries/cascader.tsx", {
    colorScheme: "light",
    width: 900,
    height: 2000,
    platform: "linux",
  });
  await app.waitFor("text:Cascader fixtures", { timeout: 3000 });
  const texts = app.texts().join("|");
  for (const s of [
    "Destination *",
    "Asia Pacific / Hong Kong / Hong Kong Island",
    "Pick a destination",
    "Change on select",
    "Europe / Frankfurt",
    "Hover expand",
    "Asia Pacific / Singapore / Marina Bay",
    "Last label only",
    "Hong Kong Island",
    "Controlled open",
    "Disabled",
    "Europe / London",
    "Target *",
    "Select...",
    "Choose a target",
    "Nothing",
    "Pick something",
    "Forced mobile sheet",
    "中国 / 上海 / 浦东新区",
    "Europe / London",
    "Europe / Frankfurt",
    "Form region",
    "Pick a region",
    "Submit form",
    "Clear form error",
  ]) {
    expect(texts).toContain(s);
  }

  // Main trigger: combobox role, value, description, field well surface.
  const main = app.accessibility("id:cas-main-trigger")!;
  expect(main.role).toBe("combobox");
  expect(main.label).toBe("Destination");
  expect(main.value).toBe("Asia Pacific / Hong Kong / Hong Kong Island");
  expect(main.description).toBe("Pick a destination");
  expect(main.expanded).toBe(false);
  expect(main.disabled).toBe(false);
  expect(app.texts("id:cas-main-value")).toEqual(["Asia Pacific / Hong Kong / Hong Kong Island"]);
  expect(app.layout("id:cas-main-trigger")).toMatchObject({ x: 20, y: 84, width: 420, height: 36 });
  const triggerStyle = app.viewStyle("id:cas-main-trigger")!;
  expect(triggerStyle.backgroundColor).toBe("#ffffffff");
  expect(triggerStyle.borderColors?.[0]).toBe("#8c8c91ff");
  expect(triggerStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(triggerStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(triggerStyle.boxShadow?.[0]).toMatchObject({ x: 0, y: 1, blur: 2, spread: 0, color: "#09090b06" });
  const valueSpan = app.spanStyle("id:cas-main-value >> text:Asia Pacific / Hong Kong / Hong Kong Island")!;
  expect(valueSpan.color).toBe("#09090bff");
  expect(valueSpan.fontSize).toBe(14);
  expect(valueSpan.fontWeight).toBe(400);
  expect(app.spanStyle("id:cas-main-label >> text:Destination *")).toMatchObject({
    fontSize: 13,
    fontWeight: 500,
    color: "#09090bff",
  });
  expect(app.spanStyle("id:cas-main >> text:Pick a destination >> nth=0")).toMatchObject({
    fontSize: 12,
    fontWeight: 400,
    color: "#505056ff",
  });

  // Clear and chevron trailing details.
  expect(app.layout("id:cas-main-clear")).toMatchObject({ x: 391, width: 16, height: 16 });
  expect(app.accessibility("id:cas-main-clear")!.label).toBe("Clear selection");
  expect(app.layout("id:cas-main-chevron")).toMatchObject({ x: 411, y: 95, width: 14, height: 14 });
  expect(app.viewStyle("id:cas-main-chevron")).toBeTruthy();

  // showFullPath false and clearable false.
  expect(app.texts("id:cas-last-value")).toEqual(["Hong Kong Island"]);
  expect(app.shows("id:cas-last-clear")).toBe(false);

  // Sizes.
  expect(app.layout("id:cas-sm-trigger")).toMatchObject({ width: 200, height: 32 });
  expect(app.layout("id:cas-lg-trigger")).toMatchObject({ width: 220, height: 42 });
  expect(app.spanStyle("id:cas-sm-value >> text:Europe / London")).toMatchObject({ fontSize: 13 });
  expect(app.spanStyle("id:cas-lg-value >> text:Europe / Frankfurt")).toMatchObject({ fontSize: 15 });

  // Disabled trigger.
  const disabled = app.accessibility("id:cas-disabled-trigger")!;
  expect(disabled.disabled).toBe(true);
  expect(disabled.value).toBe("Europe / London");
  expect(app.enabled("id:cas-disabled-trigger")).toBe(false);
  expect(app.shows("id:cas-disabled-clear")).toBe(false);
  const disabledStyle = app.viewStyle("id:cas-disabled-trigger")!;
  expect(disabledStyle.backgroundColor).toBe("#09090b0a");
  expect(disabledStyle.borderColors?.[0]).toBe("#e8e8ebff");
  let disabledCode = "";
  try {
    await app.press("id:cas-disabled-trigger");
  } catch (e) {
    disabledCode = String((e as { code?: string }).code ?? e);
  }
  expect(disabledCode).toBe("ERR_NSH_TEST_DISABLED");

  // Standalone error: danger edge, ring, alert row and danger ink text.
  const errorAlert = app.accessibility("id:cas-error-error")!;
  expect(errorAlert.role).toBe("alert");
  expect(errorAlert.name).toBe("Choose a target");
  expect(app.layout("id:cas-error-error")).toMatchObject({ x: 364, y: 524, width: 320, height: 20 });
  const errorTextStyle = app.spanStyle("id:cas-error-error >> text:Choose a target >> nth=0")!;
  expect(errorTextStyle).toMatchObject({ fontSize: 12, fontWeight: 400, color: "#bf2328ff" });
  expect(errorTextStyle.lineHeight).toBeCloseTo(19.8, 1);
  const errorStyle = app.viewStyle("id:cas-error-trigger")!;
  expect(errorStyle.borderColors?.[0]).toBe("#ce2d32ff");
  expect(errorStyle.boxShadow?.some((s) => s.spread === 3 && s.color === "#ce2d322e")).toBe(true);
  expect(app.accessibility("id:cas-error-trigger")!.value ?? "").toBe("");
  expect(app.texts("id:cas-error-value")).toEqual(["Select..."]);

  // Placeholder is rendered faint; empty trigger shows placeholder.
  expect(app.texts("id:cas-empty-value")).toEqual(["Pick something"]);

  // Chinese locale value and placeholder.
  expect(app.texts("id:cas-zh-value")).toEqual(["中国 / 上海 / 浦东新区"]);
  expect(app.accessibility("id:cas-zh-trigger")!.value).toBe("中国 / 上海 / 浦东新区");

  // Form field: inherited danger state; ToneField owns the error row.
  expect(app.count("role:alert")).toBe(2);
  const formStyle = app.viewStyle("id:cas-form-trigger")!;
  expect(formStyle.borderColors?.[0]).toBe("#ce2d32ff");
  expect(formStyle.boxShadow?.some((s) => s.spread === 3 && s.color === "#ce2d322e")).toBe(true);
  const formTrigger = app.accessibility("id:cas-form-trigger")!;
  expect(formTrigger.label).toBe("Form region");
  expect(formTrigger.value).toBe("Asia Pacific / Singapore / Marina Bay");
  expect(formTrigger.description).toBe("Pick a region");
});

test("ToneCascader desktop popover: columns, hairline dividers, hover, leaf commit and clear", async () => {
  const app = await open("./entries/cascader.tsx", {
    colorScheme: "light",
    width: 900,
    height: 2000,
    platform: "linux",
  });
  await app.waitFor("text:Cascader fixtures", { timeout: 3000 });
  await app.press("id:cas-main-trigger");
  await app.waitFor("id:cas-main-panel", { timeout: 3000 });
  await app.wait(150);

  expect(app.accessibility("id:cas-main-trigger")!.expanded).toBe(true);
  const openStyle = app.viewStyle("id:cas-main-trigger")!;
  expect(openStyle.borderColors?.[0]).toBe("#09090bff");
  expect(openStyle.boxShadow?.some((s) => s.spread === 3 && s.color === "#09090b29")).toBe(true);

  // Panel and three columns (root + hkg + its children) with 164pt min widths.
  const panel = app.layout("id:cas-main-panel")!;
  expect(panel).toMatchObject({ x: 21, y: 127, width: 502, height: 98 });
  const col0 = app.layout("id:cas-main-col-0")!;
  expect(col0).toMatchObject({ x: 21, y: 127, width: 164, height: 98 });
  const col1 = app.layout("id:cas-main-col-1")!;
  expect(col1).toMatchObject({ x: 185, y: 127, width: 164, height: 98 });
  expect(app.layout("id:cas-main-col-2")).toMatchObject({ x: 349, y: 127, width: 174, height: 98 });
  expect(app.viewStyle("id:cas-main-col-0")?.borderColors ?? null).toBeNull();
  expect(app.viewStyle("id:cas-main-col-1")?.borderColors?.includes("#09090b0e")).toBe(true);

  // Listbox labels and option semantics.
  expect(app.accessibility("id:cas-main-col-0")!.role).toBe("listbox");
  expect(app.accessibility("id:cas-main-col-0")!.label).toBe("Level 1 options");
  expect(app.accessibility("id:cas-main-col-1")!.label).toBe("Level 2 options");
  expect(app.accessibility("id:cas-main-col-2")!.label).toBe("Level 3 options");
  expect(app.texts("id:cas-main-col-0")).toEqual(["Asia PacificEuropeLatin America"]);
  expect(app.texts("id:cas-main-col-1")).toEqual(["Hong KongSingaporeTokyo"]);
  expect(app.texts("id:cas-main-col-2")).toEqual(["Hong Kong IslandKowloon"]);

  const apacAcc = app.accessibility("id:cas-main-col-0-opt-apac")!;
  expect(apacAcc).toMatchObject({
    role: "option",
    label: "Asia Pacific",
    selected: true,
    expanded: true,
    disabled: false,
  });
  const latamAcc = app.accessibility("id:cas-main-col-0-opt-latam")!;
  expect(latamAcc).toMatchObject({ role: "option", label: "Latin America", selected: false, disabled: false });
  expect(latamAcc.expanded ?? undefined).toBeUndefined();
  const tokyoAcc = app.accessibility("id:cas-main-col-1-opt-tyo")!;
  expect(tokyoAcc.disabled).toBe(true);
  expect(tokyoAcc.selected).toBe(false);

  // Active row: selected fill, medium ink; idle: secondary ink; disabled dimmed 45%.
  const apacRow = app.layout("id:cas-main-col-0-opt-apac")!;
  expect(apacRow).toMatchObject({ x: 25, y: 131, width: 156, height: 29 });
  expect(app.viewStyle("id:cas-main-col-0-opt-apac")).toMatchObject({
    backgroundColor: "#09090b0f",
    cornerRadii: [10, 10, 10, 10],
    opacity: 1,
  });
  expect(app.spanStyle("id:cas-main-col-0-opt-apac >> text:Asia Pacific >> nth=0")).toMatchObject({
    fontSize: 14,
    fontWeight: 500,
    color: "#09090bff",
  });
  expect(app.spanStyle("id:cas-main-col-0-opt-latam >> text:Latin America >> nth=0")).toMatchObject({
    fontSize: 14,
    fontWeight: 400,
    color: "#323236ff",
  });
  expect(app.viewStyle("id:cas-main-col-0-opt-latam")?.backgroundColor ?? null).toBeNull();
  expect(app.viewStyle("id:cas-main-col-1-opt-tyo")?.opacity).toBeCloseTo(0.45, 2);

  // Branch chevrons and committed leaf check.
  expect(app.shows("id:cas-main-col-0-chevron-apac")).toBe(true);
  expect(app.shows("id:cas-main-col-0-chevron-latam")).toBe(false);
  expect(app.shows("id:cas-main-col-1-chevron-hkg")).toBe(true);
  expect(app.shows("id:cas-main-col-2-check-hkg-01")).toBe(true);
  expect(app.shows("id:cas-main-col-2-check-hkg-02")).toBe(false);
  expect(app.layout("id:cas-main-col-0-chevron-apac")).toMatchObject({ width: 13, height: 13 });

  // Hover an idle option paints the hover wash and ink text without committing.
  await app.hover("id:cas-main-col-0-opt-latam");
  await app.waitUntil(() => app.viewStyle("id:cas-main-col-0-opt-latam")?.backgroundColor === "#09090b0a", {
    timeout: 2000,
  });
  expect(app.spanStyle("id:cas-main-col-0-opt-latam >> text:Latin America >> nth=0")!.color).toBe("#09090bff");
  expect(app.texts("id:cas-log")).toEqual(["none"]);

  // Click branch Singapore: column 2 becomes its children; popup stays open.
  await app.press("id:cas-main-col-1-opt-sin");
  await app.waitUntil(() => app.texts("id:cas-main-col-2").join("") === "Marina Bay", { timeout: 2000 });
  expect(app.accessibility("id:cas-main-col-1-opt-sin")!.selected).toBe(true);
  expect(app.accessibility("id:cas-main-col-1-opt-sin")!.expanded).toBe(true);
  expect(app.accessibility("id:cas-main-col-1-opt-hkg")!.selected).toBe(false);
  expect(app.shows("id:cas-main-col-2-check-hkg-01")).toBe(false);
  expect(app.texts("id:cas-log")).toEqual(["none"]);

  // Click leaf Marina Bay: commits with labels, closes and returns focus to the trigger.
  await app.press("id:cas-main-col-2-opt-sin-01");
  await app.waitUntil(() => !app.shows("id:cas-main-panel"), { timeout: 2000 });
  expect(app.texts("id:cas-log")).toEqual([
    "main:apac/sin/sin-01[Asia Pacific>Singapore>Marina Bay]",
  ]);
  expect(app.texts("id:cas-main-value")).toEqual(["Asia Pacific / Singapore / Marina Bay"]);
  expect(app.accessibility("id:cas-main-trigger")!.value).toBe("Asia Pacific / Singapore / Marina Bay");
  expect(app.accessibility("id:cas-main-trigger")!.expanded).toBe(false);
  // Focus restored to the trigger: ArrowDown reopens the popover.
  await app.keyboard.press("down");
  await app.waitFor("id:cas-main-panel", { timeout: 3000 });
  await app.wait(150);
  expect(app.layout("id:cas-main-col-2")).toMatchObject({ x: 349 });
  expect(app.shows("id:cas-main-col-2-check-sin-01")).toBe(true);
  expect(app.accessibility("id:cas-main-col-1-opt-sin")!.selected).toBe(true);

  // Clear resets both the committed path and the active columns; popup stays open.
  await app.press("id:cas-main-clear");
  await app.waitUntil(() => app.texts("id:cas-main-value")[0] === "Select a destination", { timeout: 2000 });
  expect(app.texts("id:cas-log")[0]).toBe(
    "main:apac/sin/sin-01[Asia Pacific>Singapore>Marina Bay]|main:(empty)[]",
  );
  expect(app.shows("id:cas-main-clear")).toBe(false);
  expect(app.shows("id:cas-main-col-1")).toBe(false);
  expect(app.shows("id:cas-main-col-2")).toBe(false);
  expect(app.texts("id:cas-main-col-0")).toEqual(["Asia PacificEuropeLatin America"]);
  expect(app.accessibility("id:cas-main-col-0-opt-apac")!.selected).toBe(false);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cas-main-panel"), { timeout: 2000 });
});

test("ToneCascader desktop keyboard, changeOnSelect, hover expand and controlled open", async () => {
  const app = await open("./entries/cascader.tsx", {
    colorScheme: "light",
    width: 900,
    height: 2000,
    platform: "linux",
  });
  await app.waitFor("text:Cascader fixtures", { timeout: 3000 });

  // Opening focuses the committed first segment (Asia Pacific).
  await app.press("id:cas-main-trigger");
  await app.waitFor("id:cas-main-panel", { timeout: 3000 });
  await app.wait(150);
  // Down goes to Latin America (skips none), wraps to Asia Pacific, End lands on Latin America.
  await app.keyboard.press("down");
  await app.wait(80);
  await app.keyboard.press("down");
  await app.wait(80);
  await app.keyboard.press("end");
  await app.wait(80);
  await app.keyboard.press("space");
  await app.waitUntil(() => app.texts("id:cas-main-value")[0] === "Latin America", { timeout: 2000 });
  await app.waitUntil(() => !app.shows("id:cas-main-panel"), { timeout: 2000 });
  expect(app.texts("id:cas-log")).toEqual(["main:latam[Latin America]"]);
  // Focus returned to the trigger: ArrowDown reopens with Latin America focused.
  await app.keyboard.press("down");
  await app.waitFor("id:cas-main-panel", { timeout: 3000 });
  await app.wait(150);
  expect(app.accessibility("id:cas-main-col-0-opt-latam")!.selected).toBe(true);
  // Home back to Asia Pacific; Right expands and enters Hong Kong; Down to Singapore;
  // Right enters Marina Bay; Space selects the leaf and closes.
  await app.keyboard.press("home");
  await app.wait(80);
  await app.keyboard.press("right");
  await app.waitUntil(() => app.accessibility("id:cas-main-col-0-opt-apac")!.expanded === true, { timeout: 2000 });
  expect(app.texts("id:cas-main-col-1")).toEqual(["Hong KongSingaporeTokyo"]);
  await app.keyboard.press("down");
  await app.wait(80);
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:cas-main-col-2").join("") === "Marina Bay", { timeout: 2000 });
  expect(app.accessibility("id:cas-main-col-1-opt-sin")!.expanded).toBe(true);
  await app.keyboard.press("down");
  await app.wait(80);
  await app.keyboard.press("space");
  await app.waitUntil(() => app.texts("id:cas-main-value")[0] === "Asia Pacific / Singapore / Marina Bay", {
    timeout: 2000,
  });
  await app.waitUntil(() => !app.shows("id:cas-main-panel"), { timeout: 2000 });
  expect(app.texts("id:cas-log")[0]).toBe(
    "main:latam[Latin America]|main:apac/sin/sin-01[Asia Pacific>Singapore>Marina Bay]",
  );
  // Reopen: committed sin-01; Right on Asia Pacific collapses to its children,
  // Down to Singapore, Right to Marina Bay (col 3), Left back to Singapore,
  // Up to Hong Kong, Right to Hong Kong Island (skipping disabled Kowloon), Space selects.
  await app.keyboard.press("down");
  await app.waitFor("id:cas-main-panel", { timeout: 3000 });
  await app.wait(150);
  expect(app.shows("id:cas-main-col-2-check-sin-01")).toBe(true);
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:cas-main-col-1").join("") === "Hong KongSingaporeTokyo", {
    timeout: 2000,
  });
  expect(app.shows("id:cas-main-col-2")).toBe(false);
  await app.keyboard.press("down");
  await app.wait(80);
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:cas-main-col-2").join("") === "Marina Bay", { timeout: 2000 });
  await app.keyboard.press("left");
  await app.wait(80);
  await app.keyboard.press("up");
  await app.wait(80);
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:cas-main-col-2").join("") === "Hong Kong IslandKowloon", {
    timeout: 2000,
  });
  await app.keyboard.press("space");
  await app.waitUntil(() => app.texts("id:cas-main-value")[0] === "Asia Pacific / Hong Kong / Hong Kong Island", {
    timeout: 2000,
  });
  await app.waitUntil(() => !app.shows("id:cas-main-panel"), { timeout: 2000 });
  expect(app.texts("id:cas-log")[0]).toBe(
    "main:latam[Latin America]|main:apac/sin/sin-01[Asia Pacific>Singapore>Marina Bay]|main:apac/hkg/hkg-01[Asia Pacific>Hong Kong>Hong Kong Island]",
  );
  // Escape closes the reopened popover.
  await app.keyboard.press("down");
  await app.waitFor("id:cas-main-panel", { timeout: 3000 });
  await app.wait(150);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cas-main-panel"), { timeout: 2000 });

  // changeOnSelect: clicking a branch commits it without closing; leaf closes.
  await app.press("id:cas-change-trigger");
  await app.waitFor("id:cas-change-panel", { timeout: 3000 });
  await app.wait(120);
  expect(app.texts("id:cas-change-col-1")).toEqual(["Hong KongSingaporeTokyo"]);
  expect(app.texts("id:cas-change-col-2")).toEqual(["Hong Kong IslandKowloon"]);
  await app.press("id:cas-change-col-1-opt-sin");
  await app.waitUntil(() => app.texts("id:cas-change-value")[0] === "Asia Pacific / Singapore", { timeout: 2000 });
  expect(app.texts("id:cas-log")[0]).toBe(
    "main:latam[Latin America]|main:apac/sin/sin-01[Asia Pacific>Singapore>Marina Bay]|main:apac/hkg/hkg-01[Asia Pacific>Hong Kong>Hong Kong Island]|change:apac/sin[Asia Pacific>Singapore]",
  );
  expect(app.shows("id:cas-change-panel")).toBe(true);
  expect(app.texts("id:cas-change-col-2")).toEqual(["Marina Bay"]);
  await app.press("id:cas-change-col-2-opt-sin-01");
  await app.waitUntil(() => !app.shows("id:cas-change-panel"), { timeout: 2000 });
  expect(app.texts("id:cas-change-value")).toEqual(["Asia Pacific / Singapore / Marina Bay"]);
  expect(app.accessibility("id:cas-change-trigger")!.value).toBe("Asia Pacific / Singapore / Marina Bay");

  // expandTrigger="hover": hovering a branch expands its column without committing.
  await app.press("id:cas-hover-trigger");
  await app.waitFor("id:cas-hover-panel", { timeout: 3000 });
  await app.wait(120);
  expect(app.texts("id:cas-hover-col-1")).toEqual(["Hong KongSingaporeTokyo"]);
  await app.hover("id:cas-hover-col-0-opt-eu");
  await app.waitUntil(() => app.texts("id:cas-hover-col-1").join("") === "FrankfurtLondon", { timeout: 2000 });
  expect(app.accessibility("id:cas-hover-col-0-opt-eu")!.selected).toBe(true);
  expect(app.accessibility("id:cas-hover-col-0-opt-eu")!.expanded).toBe(true);
  await app.hover("id:cas-hover-col-1-opt-fra");
  await app.waitUntil(() => app.texts("id:cas-hover-col-2").join("") === "Bankenviertel", { timeout: 2000 });
  expect(app.accessibility("id:cas-hover-col-1-opt-fra")!.selected).toBe(true);
  expect(app.texts("id:cas-hover-value")).toEqual(["Asia Pacific / Singapore / Marina Bay"]);
  await app.press("id:cas-hover-col-2-opt-fra-01");
  await app.waitUntil(() => app.texts("id:cas-hover-value")[0] === "Europe / Frankfurt / Bankenviertel", {
    timeout: 2000,
  });
  await app.waitUntil(() => !app.shows("id:cas-hover-panel"), { timeout: 2000 });
  expect(app.texts("id:cas-log")[0] ?? "").toContain("hover:eu/fra/fra-01[Europe>Frankfurt>Bankenviertel]");

  // Controlled open: reasons for outside press, trigger toggle, Escape and leaf select.
  await app.press("id:cas-open-trigger");
  await app.waitFor("id:cas-open-panel", { timeout: 3000 });
  await app.wait(120);
  expect(app.texts("id:cas-opens")).toEqual(["open"]);
  await app.press("id:cas-change-trigger");
  await app.waitUntil(() => !app.shows("id:cas-open-panel"), { timeout: 2000 });
  // The outside press closed the controlled popover and then toggled the other trigger open.
  expect(app.texts("id:cas-opens")[0]).toBe("open|close:pressOutside");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cas-change-panel"), { timeout: 2000 });
  await app.press("id:cas-open-trigger");
  await app.waitFor("id:cas-open-panel", { timeout: 3000 });
  await app.wait(120);
  await app.press("id:cas-open-trigger");
  await app.waitUntil(() => !app.shows("id:cas-open-panel"), { timeout: 2000 });
  await app.press("id:cas-open-trigger");
  await app.waitFor("id:cas-open-panel", { timeout: 3000 });
  await app.wait(120);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cas-open-panel"), { timeout: 2000 });
  await app.press("id:cas-open-trigger");
  await app.waitFor("id:cas-open-panel", { timeout: 3000 });
  await app.wait(120);
  await app.press("id:cas-open-col-1-opt-sin");
  await app.waitUntil(() => app.shows("id:cas-open-col-2"), { timeout: 2000 });
  expect(app.shows("id:cas-open-panel")).toBe(true);
  await app.press("id:cas-open-col-2-opt-sin-01");
  await app.waitUntil(() => !app.shows("id:cas-open-panel"), { timeout: 2000 });
  expect(app.texts("id:cas-opens")[0]).toBe(
    "open|close:pressOutside|open|close:triggerPress|open|close:cancel|open|close:select",
  );
  expect(app.texts("id:cas-log")[0] ?? "").toContain("ctrl:apac/sin/sin-01[Asia Pacific>Singapore>Marina Bay]");
  expect(app.texts("id:cas-open-value")).toEqual(["Asia Pacific / Singapore / Marina Bay"]);
});

test("ToneCascader bottom sheet: breadcrumbs, drill-down, leaf commit, keyboard and narrow fallback", async () => {
  const app = await open("./entries/cascader.tsx", {
    colorScheme: "light",
    width: 900,
    height: 2000,
    platform: "linux",
  });
  await app.waitFor("text:Cascader fixtures", { timeout: 3000 });

  // Forced sheet on a desktop window: pressing the trigger opens ToneSheet drilled to the committed leaf's level.
  await app.press("id:cas-sheet-trigger");
  await app.waitFor("id:cas-sheet-sheet-content", { timeout: 3000 });
  await app.wait(220);
  expect(app.shows("id:cas-sheet-panel")).toBe(false);
  expect(app.texts("id:cas-sheet-sheet-title")).toEqual(["Select..."]);
  expect(app.accessibility("id:cas-sheet-sheet-close")!.label).toBe("Close");
  expect(app.texts("id:cas-sheet-sheet-body").join("")).toBe("AllAsia PacificHong KongHong Kong IslandKowloon");
  const listboxAcc = app.accessibility("id:cas-sheet-sheet-listbox")!;
  expect(listboxAcc.role).toBe("listbox");
  expect(listboxAcc.label).toBe("Select...");
  expect(listboxAcc.children?.map((c) => c.label)).toEqual(["Hong Kong Island", "Kowloon"]);
  expect(app.accessibility("id:cas-sheet-sheet-opt-hkg-01")!.selected).toBe(true);
  expect(app.accessibility("id:cas-sheet-sheet-opt-hkg-02")!.disabled).toBe(true);

  // Breadcrumb row: 44pt back button, 44pt All and crumb targets, 44pt list rows.
  expect(app.layout("id:cas-sheet-crumbs")).toMatchObject({ x: 17, height: 53 });
  expect(app.layout("id:cas-sheet-back")).toMatchObject({ x: 17, width: 44, height: 44 });
  expect(app.accessibility("id:cas-sheet-back")!.label).toBe("Back");
  expect(app.layout("id:cas-sheet-crumb-all")).toMatchObject({ x: 67, width: 38, height: 44 });
  expect(app.accessibility("id:cas-sheet-crumb-all")!.pressed).toBe("false");
  expect(app.layout("id:cas-sheet-crumb-apac")).toMatchObject({ width: 102, height: 44 });
  expect(app.accessibility("id:cas-sheet-crumb-apac")!.label).toBe("Asia Pacific");
  expect(app.layout("id:cas-sheet-crumb-hkg")).toMatchObject({ width: 81, height: 44 });
  expect(app.layout("id:cas-sheet-sheet-opt-hkg-01")).toMatchObject({ x: 17, width: 866, height: 44 });
  expect(app.viewStyle("id:cas-sheet-sheet-opt-hkg-01")).toMatchObject({
    backgroundColor: "#09090b0f",
    cornerRadii: [10, 10, 10, 10],
  });
  expect(app.spanStyle("id:cas-sheet-sheet-opt-hkg-01 >> text:Hong Kong Island >> nth=0")).toMatchObject({
    fontSize: 15,
    fontWeight: 600,
    color: "#09090bff",
  });
  expect(app.spanStyle("id:cas-sheet-sheet-opt-hkg-02 >> text:Kowloon >> nth=0")).toMatchObject({
    fontSize: 15,
    fontWeight: 400,
    color: "#09090bff",
  });
  expect(app.viewStyle("id:cas-sheet-sheet-opt-hkg-02")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.shows("id:cas-sheet-sheet-check-hkg-01")).toBe(true);
  expect(app.shows("id:cas-sheet-sheet-check-hkg-02")).toBe(false);

  // Back moves up one level: Hong Kong/Singapore/Tokyo, with Hong Kong highlighted and its selected fill.
  await app.press("id:cas-sheet-back");
  await app.waitUntil(() => app.texts("id:cas-sheet-sheet-panel").join("") === "Hong KongSingaporeTokyo", {
    timeout: 2500,
  });
  expect(app.layout("id:cas-sheet-sheet-opt-hkg")).toMatchObject({ height: 44 });
  // Going up from Hong Kong Island: Hong Kong is committed at this depth, so it
  // shows the selected fill; its siblings stay idle.
  expect(app.viewStyle("id:cas-sheet-sheet-opt-hkg")?.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:cas-sheet-sheet-opt-sin")?.backgroundColor ?? null).toBeNull();
  expect(app.shows("id:cas-sheet-sheet-chevron-hkg")).toBe(true);
  // Tapping Hong Kong drills into its children again.
  await app.press("id:cas-sheet-sheet-opt-hkg");
  await app.waitUntil(() => app.texts("id:cas-sheet-sheet-panel").join("") === "Hong Kong IslandKowloon", {
    timeout: 2500,
  });
  // Tapping a leaf commits and closes the sheet.
  await app.press("id:cas-sheet-sheet-opt-hkg-01");
  await app.waitUntil(() => !app.shows("id:cas-sheet-sheet-content"), { timeout: 2500 });
  expect(app.texts("id:cas-log")).toEqual([
    "sheet:apac/hkg/hkg-01[Asia Pacific>Hong Kong>Hong Kong Island]",
  ]);
  expect(app.texts("id:cas-sheet-value")).toEqual(["Asia Pacific / Hong Kong / Hong Kong Island"]);

  // Reopen: All resets to the root level and focuses the listbox.
  await app.press("id:cas-sheet-trigger");
  await app.waitFor("id:cas-sheet-sheet-content", { timeout: 3000 });
  await app.wait(220);
  await app.press("id:cas-sheet-crumb-all");
  await app.waitUntil(() => app.texts("id:cas-sheet-sheet-panel").join("") === "Asia PacificEuropeLatin America", {
    timeout: 2500,
  });
  expect(app.accessibility("id:cas-sheet-crumb-all")!.pressed).toBe("true");
  expect(app.shows("id:cas-sheet-back")).toBe(false);
  // ArrowDown highlights Europe; End highlights Latin America; Enter selects the leaf and closes.
  await app.keyboard.press("down");
  await app.waitUntil(() => app.viewStyle("id:cas-sheet-sheet-opt-eu")?.backgroundColor === "#09090b0a", {
    timeout: 2000,
  });
  await app.keyboard.press("end");
  await app.waitUntil(() => app.viewStyle("id:cas-sheet-sheet-opt-latam")?.backgroundColor === "#09090b0a", {
    timeout: 2000,
  });
  await app.keyboard.press("enter");
  await app.waitUntil(() => !app.shows("id:cas-sheet-sheet-content"), { timeout: 2500 });
  expect(app.texts("id:cas-log")[0] ?? "").toContain("|sheet:latam[Latin America]");
  expect(app.texts("id:cas-sheet-value")).toEqual(["Latin America"]);

  // Reopen: committed Latin America is a leaf at root depth, so the root level
  // shows with Latin America selected and a check; drill to Asia Pacific > Singapore >
  // Marina Bay by tapping, jump back with a crumb, then pick Marina Bay.
  await app.press("id:cas-sheet-trigger");
  await app.waitFor("id:cas-sheet-sheet-content", { timeout: 3000 });
  await app.wait(220);
  expect(app.texts("id:cas-sheet-sheet-panel").join("")).toBe("Asia PacificEuropeLatin America");
  expect(app.shows("id:cas-sheet-back")).toBe(false);
  expect(app.viewStyle("id:cas-sheet-sheet-opt-latam")?.backgroundColor).toBe("#09090b0f");
  expect(app.shows("id:cas-sheet-sheet-check-latam")).toBe(true);
  await app.press("id:cas-sheet-sheet-opt-apac");
  await app.waitUntil(() => app.texts("id:cas-sheet-sheet-panel").join("") === "Hong KongSingaporeTokyo", {
    timeout: 2500,
  });
  await app.press("id:cas-sheet-sheet-opt-sin");
  await app.waitUntil(() => app.texts("id:cas-sheet-sheet-panel").join("") === "Marina Bay", { timeout: 2500 });
  expect(app.layout("id:cas-sheet-sheet-opt-sin-01")).toMatchObject({ height: 44 });
  await app.press("id:cas-sheet-crumb-apac");
  await app.waitUntil(() => app.texts("id:cas-sheet-sheet-panel").join("") === "Hong KongSingaporeTokyo", {
    timeout: 2500,
  });
  await app.press("id:cas-sheet-sheet-opt-sin");
  await app.waitUntil(() => app.texts("id:cas-sheet-sheet-panel").join("") === "Marina Bay", { timeout: 2500 });
  await app.press("id:cas-sheet-sheet-opt-sin-01");
  await app.waitUntil(() => !app.shows("id:cas-sheet-sheet-content"), { timeout: 2500 });
  expect(app.texts("id:cas-log")[0] ?? "").toContain("|sheet:apac/sin/sin-01[Asia Pacific>Singapore>Marina Bay]");

  // Empty options show the empty label; mobileTitle overrides the sheet title.
  await app.press("id:cas-mtitle-trigger");
  await app.waitFor("id:cas-mtitle-sheet-content", { timeout: 3000 });
  await app.wait(200);
  expect(app.texts("id:cas-mtitle-sheet-title")).toEqual(["Choose region"]);
  expect(app.texts("id:cas-mtitle-sheet-empty")).toEqual(["Nothing here"]);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cas-mtitle-sheet-content"), { timeout: 2500 });

  // Narrow viewport (< 768pt): plain desktop picker falls back to the sheet.
  await app.setViewport(600, 1200);
  await app.wait(220);
  await app.press("id:cas-main-trigger");
  await app.waitFor("id:cas-main-sheet-content", { timeout: 3000 });
  await app.wait(200);
  expect(app.texts("id:cas-main-sheet-title")).toEqual(["Select a destination"]);
  expect(app.shows("id:cas-main-panel")).toBe(false);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cas-main-sheet-content"), { timeout: 2500 });
  // mobileSheet={false} stays a popover under 768pt.
  await app.press("id:cas-nosheet-trigger");
  await app.waitFor("id:cas-nosheet-panel", { timeout: 3000 });
  await app.wait(120);
  expect(app.shows("id:cas-nosheet-sheet-content")).toBe(false);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cas-nosheet-panel"), { timeout: 2000 });
  // Widening restores the popover.
  await app.setViewport(900, 2000);
  await app.wait(220);
  await app.press("id:cas-main-trigger");
  await app.waitFor("id:cas-main-panel", { timeout: 3000 });
  await app.wait(120);
  expect(app.shows("id:cas-main-sheet-content")).toBe(false);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cas-main-panel"), { timeout: 2000 });
});

test("ToneCascader zh copy, dark tokens and ToneForm integration", async () => {
  const app = await open("./entries/cascader.tsx", {
    colorScheme: "light",
    width: 900,
    height: 2000,
    platform: "linux",
  });
  await app.waitFor("text:Cascader fixtures", { timeout: 3000 });

  // Form integration: choose Singapore > Marina Bay, clear the form error, submit values.
  await app.press("id:cas-form-trigger");
  await app.waitFor("id:cas-form-panel", { timeout: 3000 });
  await app.wait(120);
  await app.press("id:cas-form-col-1-opt-sin");
  await app.waitUntil(() => app.shows("id:cas-form-col-2"), { timeout: 2000 })
  await app.press("id:cas-form-col-2-opt-sin-01");
  await app.waitUntil(() => !app.shows("id:cas-form-panel"), { timeout: 2000 })
  expect(app.accessibility("id:cas-form-trigger")!.value).toBe("Asia Pacific / Singapore / Marina Bay");
  await app.press("role:button[Clear form error]");
  await app.waitUntil(() => app.count("role:alert") === 1, { timeout: 2000 })
  expect(app.viewStyle("id:cas-form-trigger")!.borderColors?.[0]).toBe("#8c8c91ff");
  expect(app.accessibility("id:cas-form-trigger")!.description).toBe("Pick a form region");
  await app.press("role:button[Submit form]");
  await app.waitUntil(() => app.texts("id:cas-form-mirror")[0] === 'Form {"region":"apac/sin/sin-01"}', { timeout: 2500 })

  // Dark tokens: trigger surface, disabled trigger, error framing.
  await app.press("id:cas-scheme");
  await app.wait(150);
  expect(app.viewStyle("id:cas-main-trigger")).toMatchObject({
    backgroundColor: "#121213ff",
    cornerRadii: [10, 10, 10, 10],
  });
  expect(app.viewStyle("id:cas-main-trigger")!.borderColors?.[0]).toBe("#6d6d73ff");
  expect(app.viewStyle("id:cas-main-trigger")!.boxShadow?.[0]).toMatchObject({
    y: 1,
    blur: 1.5,
    color: "#0000003d",
    inset: true,
  });
  expect(app.viewStyle("id:cas-disabled-trigger")).toMatchObject({
    backgroundColor: "#ffffff0b",
    borderColors: ["#262629ff", "#262629ff", "#262629ff", "#262629ff"],
  });
  expect(app.spanStyle("id:cas-main-label >> text:Destination *")).toMatchObject({
    fontSize: 13,
    fontWeight: 500,
    color: "#fafafaff",
  });
  expect(app.spanStyle("id:cas-main >> text:Pick a destination >> nth=0")).toMatchObject({
    fontSize: 12,
    color: "#b4b4baff",
  });
  const darkError = app.viewStyle("id:cas-error-trigger")!;
  expect(darkError.borderColors?.[0]).toBe("#cb3c41ff");
  expect(darkError.boxShadow?.some((s) => s.spread === 3 && s.color === "#cb3c413d")).toBe(true);
  expect(app.spanStyle("id:cas-error-error >> text:Choose a target >> nth=0")).toMatchObject({
    fontSize: 12,
    color: "#ff9592ff",
  });

  // Dark open popover: active option selected fill + medium ink, idle secondary ink,
  // hover wash, column divider, and check/chevron icons.
  await app.press("id:cas-open-trigger");
  await app.waitFor("id:cas-open-panel", { timeout: 3000 });
  await app.wait(150);
  expect(app.viewStyle("id:cas-open-col-0-opt-apac")?.backgroundColor).toBe("#ffffff1a");
  expect(app.viewStyle("id:cas-open-col-0-opt-latam")?.backgroundColor ?? null).toBeNull();
  expect(app.spanStyle("id:cas-open-col-0-opt-apac >> text:Asia Pacific >> nth=0")).toMatchObject({
    fontSize: 14,
    fontWeight: 500,
    color: "#fafafaff",
  });
  expect(app.spanStyle("id:cas-open-col-0-opt-latam >> text:Latin America >> nth=0")).toMatchObject({
    fontSize: 14,
    fontWeight: 400,
    color: "#d4d4d8ff",
  });
  expect(app.viewStyle("id:cas-open-col-1")?.borderColors?.includes("#ffffff0f")).toBe(true);
  await app.hover("id:cas-open-col-0-opt-latam");
  await app.waitUntil(() => app.viewStyle("id:cas-open-col-0-opt-latam")?.backgroundColor === "#ffffff11", { timeout: 2000 })
  expect(app.spanStyle("id:cas-open-col-0-opt-latam >> text:Latin America >> nth=0")!.color).toBe("#fafafaff");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cas-open-panel"), { timeout: 2000 })

  // Toggle locale to zh-CN: labels, placeholder, column listbox/level names, sheet crumbs.
  await app.press("id:cas-locale");
  await app.wait(150);
  expect(app.texts("id:cas-main-label")).toEqual(["Destination *"]);
  expect(app.texts("id:cas-empty-value")).toEqual(["Pick something"]);
  await app.press("id:cas-empty-trigger");
  await app.waitFor("id:cas-empty-panel", { timeout: 3000 });
  await app.wait(120);
  expect(app.texts("id:cas-empty-col-0")).toEqual(["No places"]);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cas-empty-panel"), { timeout: 2000 })
  // With locale zh-CN, an empty picker without placeholder/emptyLabel shows Chinese defaults.
  await app.press("id:cas-sheet-trigger");
  await app.waitFor("id:cas-sheet-sheet-content", { timeout: 3000 });
  await app.wait(220);
  expect(app.accessibility("id:cas-sheet-back")!.label).toBe("返回上一级");
  expect(app.accessibility("id:cas-sheet-crumb-all")!.label).toBe("全部");
  expect(app.accessibility("id:cas-sheet-crumb-all")!.pressed).toBe("false");
  expect(app.texts("id:cas-sheet-crumb-all")).toEqual(["全部"]);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cas-sheet-sheet-content"), { timeout: 2500 })
});
