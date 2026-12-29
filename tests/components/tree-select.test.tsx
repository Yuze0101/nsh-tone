import { expect, open, test } from "nsh/test";

test("ToneTreeSelect renders triggers, chips, errors and form field state in light", async () => {
  const app = await open("./entries/tree-select.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1700,
    platform: "linux",
  });
  const texts = app.texts().join("|");
  for (const s of [
    "Component *",
    "Primitives",
    "Pick a component",
    "Single primitives log none",
    "Path",
    "Core System / Primitives",
    "Full path shown",
    "Layers",
    "Tokens",
    "Multi tokens,primitives log none",
    "Locked",
    "Target",
    "Select item...",
    "Choose a node",
    "Empty",
    "Nothing to pick",
    "No search",
    "Gamma",
    "NoSearch none",
    "部门",
    "工程 / 前端",
    "Small",
    "Large",
    "Field tree",
    "Pick from form",
    "Submit form",
    "Clear form error",
    "Form none",
  ]) {
    expect(texts).toContain(s);
  }

  // Single trigger: field well, sizes, accessible value/description.
  const single = app.accessibility("id:ts-single-trigger")!;
  expect(single.role).toBe("combobox");
  expect(single.label).toBe("Component");
  expect(single.value).toBe("Primitives");
  expect(single.description).toBe("Pick a component");
  expect(single.expanded).toBe(false);
  expect(single.disabled).toBe(false);
  expect(app.texts("id:ts-single-value")).toEqual(["Primitives"]);
  const singleLayout = app.layout("id:ts-single-trigger")!;
  expect(singleLayout).toMatchObject({ x: 20, y: 42, width: 420, height: 36 });
  const singleStyle = app.viewStyle("id:ts-single-trigger")!;
  expect(singleStyle.backgroundColor).toBe("#ffffffff");
  expect(singleStyle.borderColors?.[0]).toBe("#8c8c91ff");
  expect(singleStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(singleStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(singleStyle.boxShadow?.[0]).toMatchObject({ x: 0, y: 1, blur: 2, spread: 0, color: "#09090b06" });
  expect(app.layout("id:ts-sm-trigger")?.height).toBe(32);
  expect(app.layout("id:ts-lg-trigger")?.height).toBe(42);
  expect(app.layout("id:ts-sm-trigger")?.width).toBe(200);
  expect(app.layout("id:ts-lg-trigger")?.width).toBe(220);

  // Field framing labels and standalone error.
  expect(app.spanStyle("id:ts-single >> text:Component * >> nth=0")).toMatchObject({
    fontSize: 13,
    fontWeight: 500,
    color: "#09090bff",
  });
  const descStyle = app.spanStyle("id:ts-single >> text:Pick a component >> nth=0");
  expect(descStyle).toMatchObject({ fontSize: 12, fontWeight: 400, color: "#4c4c52ff" });
  expect(descStyle.lineHeight).toBeCloseTo(19.8, 1);
  const errorAlert = app.accessibility("id:ts-error-error")!;
  expect(errorAlert.role).toBe("alert");
  expect(errorAlert.name).toBe("Choose a node");
  expect(app.layout("id:ts-error-error")).toMatchObject({ x: 20, width: 420, height: 20 });
  const errorTextStyle = app.spanStyle("id:ts-error-error >> text:Choose a node >> nth=0");
  expect(errorTextStyle).toMatchObject({ fontSize: 12, fontWeight: 400, color: "#bf2328ff" });
  expect(errorTextStyle.lineHeight).toBeCloseTo(19.8, 1);
  const errorStyle = app.viewStyle("id:ts-error-trigger")!;
  expect(errorStyle.borderColors?.[0]).toBe("#ce2d32ff");
  expect(errorStyle.boxShadow?.some((s) => s.spread === 3 && s.color === "#ce2d322e")).toBe(true);
  expect(app.enabled("id:ts-error-trigger")).toBe(true);

  // Disabled and multi chips.
  const disabled = app.accessibility("id:ts-disabled-trigger")!;
  expect(disabled.disabled).toBe(true);
  expect(disabled.value).toBe("Tokens");
  expect(app.enabled("id:ts-disabled-trigger")).toBe(false);
  const disabledStyle = app.viewStyle("id:ts-disabled-trigger")!;
  expect(disabledStyle.backgroundColor).toBe("#09090b0a");
  expect(disabledStyle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(disabledStyle.opacity).toBe(1);
  let disabledCode = "";
  try {
    await app.press("id:ts-disabled-trigger");
  } catch (e) {
    disabledCode = String((e as { code?: string }).code ?? e);
  }
  expect(disabledCode).toBe("ERR_NSH_TEST_DISABLED");

  const multi = app.accessibility("id:ts-multi-trigger")!;
  expect(multi.label).toBe("Layers");
  expect(multi.value).toBe("Tokens, Primitives");
  expect(multi.children?.map((c) => c.label)).toEqual([
    "Remove Tokens",
    "Remove Primitives",
    "Clear selection",
  ]);
  expect(app.texts("id:ts-multi-trigger")).toEqual(["TokensPrimitives"]);
  expect(app.layout("id:ts-multi-trigger")?.height).toBe(36);
  const chip = app.layout("id:ts-multi-chip-tokens")!;
  expect(chip).toMatchObject({ x: 33, height: 24, width: 81 });
  expect(app.viewStyle("id:ts-multi-chip-tokens")).toMatchObject({
    backgroundColor: "#fafafaff",
    cornerRadii: [6, 6, 6, 6],
    borderWidths: [1, 1, 1, 1],
    borderColors: ["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"],
  });
  expect(app.layout("id:ts-multi-chip-tokens-remove")).toMatchObject({ width: 16, height: 16 });
  expect(app.accessibility("id:ts-multi-chip-tokens-remove")!.label).toBe("Remove Tokens");
  expect(app.layout("id:ts-multi-clear")).toMatchObject({ width: 16, height: 16 });

  // Chinese locale copy and path.
  expect(app.texts("id:ts-zh-value")).toEqual(["工程 / 前端"]);
  expect(app.accessibility("id:ts-zh-trigger")!.value).toBe("工程 / 前端");

  // Form field: inherited danger state and one alert (ToneField owns the row).
  expect(app.count("role:alert")).toBe(2);
  const formStyle = app.viewStyle("id:ts-form-trigger")!;
  expect(formStyle.borderColors?.[0]).toBe("#ce2d32ff");
  expect(formStyle.boxShadow?.some((s) => s.spread === 3 && s.color === "#ce2d322e")).toBe(true);
  const formTrigger = app.accessibility("id:ts-form-trigger")!;
  expect(formTrigger.label).toBe("Field tree");
  expect(formTrigger.value).toBe("Tokens");
  expect(formTrigger.description).toBe("Pick from form");
});

test("ToneTreeSelect opens the desktop popover, expands, searches and selects", async () => {
  const app = await open("./entries/tree-select.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1700,
    platform: "linux",
  });
  await app.press("id:ts-single-trigger");
  await app.waitFor("role:tree", { timeout: 3000 });
  await app.wait(80);

  const openTrigger = app.accessibility("id:ts-single-trigger")!;
  expect(openTrigger.expanded).toBe(true);
  const openStyle = app.viewStyle("id:ts-single-trigger")!;
  expect(openStyle.borderColors?.[0]).toBe("#09090bff");
  expect(openStyle.boxShadow?.some((s) => s.spread === 3 && s.color === "#09090b29")).toBe(true);

  const content = app.layout("id:ts-single-content")!;
  expect(content).toMatchObject({ x: 21, width: 418, height: 201 });
  const searchRow = app.layout("id:ts-single-search-row")!;
  expect(searchRow).toMatchObject({ x: 21, width: 418, height: 37 });
  expect(app.viewStyle("id:ts-single-search-row")?.borderWidths).toEqual([0, 0, 1, 0]);
  const tree = app.layout("id:ts-single-tree")!;
  expect(tree).toMatchObject({ x: 25, width: 410, height: 152 });
  expect(app.accessibility("id:ts-single-search")!.label).toBe("Search tree...");
  expect(app.layout("id:ts-single-search")).toMatchObject({ x: 52, width: 377, height: 20 });

  // Top-level rows are collapsed; core is branch-only (no selected state).
  expect(app.count("role:treeitem")).toBe(5);
  const coreAcc = app.accessibility("id:ts-single-node-core")!;
  expect(coreAcc).toMatchObject({
    role: "treeitem",
    label: "Core System",
    level: 1,
    expanded: false,
    selected: false,
    disabled: false,
  });
  expect(app.layout("id:ts-single-node-core")).toMatchObject({ x: 25, width: 410, height: 29 });
  expect(app.viewStyle("id:ts-single-node-core")?.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.spanStyle("id:ts-single-node-core >> text:Core System >> nth=0")).toMatchObject({
    fontSize: 14,
    fontWeight: 400,
    color: "#323236ff",
  });
  expect(app.layout("id:ts-single-chevron-core")).toMatchObject({ x: 31, width: 20, height: 20 });

  // Expand via the chevron: children appear at level 2 with badges.
  await app.press("id:ts-single-chevron-core");
  await app.wait(80);
  expect(app.texts("id:ts-single-tree")).toEqual([
    "Core SystemTokensL0PrimitivesL1DesignAlphaBlockedGamma",
  ]);
  expect(app.accessibility("id:ts-single-node-core")!.expanded).toBe(true);
  const tokensAcc = app.accessibility("id:ts-single-node-tokens")!;
  expect(tokensAcc).toMatchObject({ label: "Tokens", level: 2, selected: false, disabled: false });
  expect(app.layout("id:ts-single-node-tokens")).toMatchObject({ x: 25, width: 410, height: 30 });
  expect(app.spanStyle("id:ts-single-node-tokens >> text:L0 >> nth=0")).toMatchObject({
    fontSize: 12,
    fontWeight: 500,
    color: "#4c4c52ff",
  });
  expect(app.layout("id:ts-single-group-core")).toMatchObject({ x: 25, width: 410 });
  const primitivesAcc = app.accessibility("id:ts-single-node-primitives")!;
  expect(primitivesAcc.selected).toBe(true);
  expect(app.viewStyle("id:ts-single-node-primitives")?.backgroundColor).toBe("#09090b0f");
  expect(app.spanStyle("id:ts-single-node-primitives >> text:Primitives >> nth=0")).toMatchObject({
    fontSize: 14,
    fontWeight: 500,
    color: "#09090bff",
  });

  // Search filters and auto-expands matching branches; clear restores.
  await app.type("id:ts-single-search", "gam");
  await app.waitUntil(() => app.shows("role:treeitem[Gamma Child]"));
  expect(app.texts("id:ts-single-tree")).toEqual(["DesignGamma ChildGamma"]);
  expect(app.accessibility("id:ts-single-node-design")!.expanded).toBe(true);
  expect(app.layout("id:ts-single-search-clear")).toMatchObject({ width: 20, height: 20 });
  await app.press("id:ts-single-search-clear");
  await app.waitUntil(() => app.shows("role:treeitem[Core System]"));
  expect(app.shows("id:ts-single-search-clear")).toBe(false);
  expect(app.shows("role:treeitem[Tokens]")).toBe(true);

  // Expand Design: disabled Input dims; choosing Button selects and closes.
  await app.press("id:ts-single-chevron-design");
  await app.waitUntil(() => app.shows("role:treeitem[Button]"));
  const inputAcc = app.accessibility("id:ts-single-node-input")!;
  expect(inputAcc.disabled).toBe(true);
  expect(app.viewStyle("id:ts-single-node-input")?.opacity).toBeCloseTo(0.45, 2);
  await app.press("id:ts-single-node-button");
  await app.waitUntil(() => app.texts("id:single-mirror")[0] === "Single button log none > button");
  expect(app.accessibility("id:ts-single-trigger")!.value).toBe("Button");
  await app.waitUntil(() => !app.shows("role:tree"));
  expect(app.accessibility("id:ts-single-trigger")!.expanded).toBe(false);
  expect(app.layout("id:ts-single-clear")).toMatchObject({ x: 391, width: 16, height: 16 });
  expect(app.accessibility("id:ts-single-clear")!.label).toBe("Clear selection");

  // Clear does not open the popup and restores the placeholder.
  await app.press("id:ts-single-clear");
  await app.waitUntil(() => app.texts("id:single-mirror")[0] === "Single  log none > button > ");
  expect(app.shows("role:tree")).toBe(false);
  expect(app.texts("id:ts-single-value")).toEqual(["Select component"]);
  expect(app.accessibility("id:ts-single-trigger")!.value ?? "").toBe("");
  expect(app.shows("id:ts-single-clear")).toBe(false);
});

test("ToneTreeSelect manages multi chips, overflow, checkbox marks and footer clearing", async () => {
  const app = await open("./entries/tree-select.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1700,
    platform: "linux",
  });
  expect(app.texts("id:ts-multi-trigger")).toEqual(["TokensPrimitives"]);
  expect(app.texts("id:multi-mirror")).toEqual(["Multi tokens,primitives log none"]);

  // Removing a chip in the closed trigger does not open the popup.
  await app.press("id:ts-multi-chip-tokens-remove");
  await app.waitUntil(() => app.texts("id:multi-mirror")[0] === "Multi primitives log none > primitives");
  expect(app.shows("role:tree")).toBe(false);
  expect(app.texts("id:ts-multi-trigger")).toEqual(["Primitives"]);
  expect(app.accessibility("id:ts-multi-chip-primitives-remove")!.label).toBe("Remove Primitives");

  // Open, expand Core, inspect marks: Tokens off, Primitives on.
  await app.press("id:ts-multi-trigger");
  await app.waitFor("role:tree", { timeout: 3000 });
  await app.press("id:ts-multi-chevron-core");
  await app.waitUntil(() => app.shows("id:ts-multi-mark-tokens"));
  expect(app.texts("id:ts-multi-footer")).toEqual(["1 selectedClear"]);
  const markOff = app.viewStyle("id:ts-multi-mark-tokens")!;
  expect(markOff.backgroundColor).toBe("#ffffffff");
  expect(markOff.borderColors?.[0]).toBe("#8c8c91ff");
  expect(markOff.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(markOff.boxShadow?.[0]).toMatchObject({ y: 1, blur: 2, color: "#09090b06" });
  const markOn = app.viewStyle("id:ts-multi-mark-primitives")!;
  expect(markOn.backgroundColor).toBe("#09090bff");
  expect(markOn.borderColors?.[0]).toBe("#09090bff");
  expect(markOn.boxShadow?.[0]).toMatchObject({ y: 1, blur: 2, color: "#09090b17" });
  expect(app.accessibility("id:ts-multi-node-primitives")!.selected).toBe(true);
  expect(app.accessibility("id:ts-multi-node-tokens")!.selected).toBe(false);

  // Expand Design, add Button and Alpha: three selected, chips collapse to +1.
  await app.press("id:ts-multi-chevron-design");
  await app.waitUntil(() => app.shows("id:ts-multi-node-button"));
  await app.press("id:ts-multi-node-button");
  await app.waitUntil(() => app.texts("id:multi-mirror")[0] === "Multi primitives,button log none > primitives > primitives+button");
  expect(app.texts("id:ts-multi-trigger")).toEqual(["PrimitivesButton"]);
  await app.press("id:ts-multi-node-alpha");
  await app.waitUntil(
    () => app.texts("id:multi-mirror")[0] === "Multi primitives,button,alpha log none > primitives > primitives+button > primitives+button+alpha"
  );
  expect(app.texts("id:ts-multi-trigger")).toEqual(["PrimitivesButton+1"]);
  expect(app.texts("id:ts-multi-footer")).toEqual(["3 selectedClear"]);
  expect(app.accessibility("id:ts-multi-node-alpha")!.selected).toBe(true);
  expect(app.accessibility("id:ts-multi-node-button")!.selected).toBe(true);

  // Footer Clear empties everything and keeps the tree open; footer disappears.
  await app.press("id:ts-multi-footer-clear");
  await app.waitUntil(() => app.texts("id:multi-mirror")[0] === "Multi  log none > primitives > primitives+button > primitives+button+alpha > ");
  expect(app.texts("id:ts-multi-trigger")).toEqual(["Pick layers"]);
  expect(app.shows("id:ts-multi-footer")).toBe(false);
  expect(app.accessibility("id:ts-multi-trigger")!.value ?? "").toBe("");
  expect(app.shows("role:tree")).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("role:tree"));
  expect(app.shows("id:ts-multi-clear")).toBe(false);
});

test("ToneTreeSelect supports keyboard tree navigation and trigger reopening", async () => {
  const app = await open("./entries/tree-select.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1700,
    platform: "linux",
  });
  // No-search field: opening focuses the selected row (Gamma).
  await app.press("id:ts-nosearch-trigger");
  await app.waitFor("role:tree", { timeout: 3000 });
  await app.wait(120);
  expect(app.shows("id:ts-nosearch-search")).toBe(false);
  expect(app.texts("id:ts-nosearch-tree")).toEqual(["Core SystemDesignAlphaBlockedGamma"]);

  // Up skips disabled Blocked → Alpha, then Design; Right expands Design.
  await app.keyboard.press("up");
  await app.wait(50);
  await app.keyboard.press("up");
  await app.wait(50);
  await app.keyboard.press("right");
  await app.waitUntil(() => app.shows("role:treeitem[Button]"));
  expect(app.accessibility("id:ts-nosearch-node-design")!.expanded).toBe(true);

  // Down reaches Button then Gamma Child (skipping disabled Input); Space selects.
  await app.keyboard.press("down");
  await app.wait(50);
  await app.keyboard.press("down");
  await app.wait(50);
  await app.keyboard.press("space");
  await app.waitUntil(() => app.texts("id:nosearch-mirror")[0] === "NoSearch gamma-child");
  await app.waitUntil(() => !app.shows("role:tree"));
  expect(app.accessibility("id:ts-nosearch-trigger")!.value).toBe("Gamma Child");

  // Reopen: focus starts on the selected Gamma Child; Up to Button, Up to Design,
  // Left collapses Design, Right expands, Home → Core System, Right expands and
  // enters Tokens, End lands on Gamma, Space selects it.
  await app.press("id:ts-nosearch-trigger");
  await app.waitFor("role:tree", { timeout: 3000 });
  await app.wait(120);
  await app.keyboard.press("up");
  await app.wait(50);
  await app.keyboard.press("up");
  await app.wait(50);
  await app.keyboard.press("left");
  await app.waitUntil(() => !app.shows("role:treeitem[Button]"));
  expect(app.accessibility("id:ts-nosearch-node-design")!.expanded).toBe(false);
  await app.keyboard.press("right");
  await app.waitUntil(() => app.shows("role:treeitem[Button]"));
  await app.keyboard.press("home");
  await app.wait(50);
  await app.keyboard.press("right");
  await app.waitUntil(() => app.shows("role:treeitem[Tokens]"));
  expect(app.accessibility("id:ts-nosearch-node-core")!.expanded).toBe(true);
  await app.keyboard.press("end");
  await app.wait(50);
  await app.keyboard.press("space");
  await app.waitUntil(() => app.texts("id:nosearch-mirror")[0] === "NoSearch gamma");
  await app.waitUntil(() => !app.shows("role:tree"));
  expect(app.accessibility("id:ts-nosearch-trigger")!.value).toBe("Gamma");

  // Trigger ArrowDown reopens after the popup closed and focus returned.
  await app.keyboard.press("down");
  await app.waitFor("role:tree", { timeout: 3000 });
  expect(app.accessibility("id:ts-nosearch-trigger")!.expanded).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("role:tree"));

  // Searchable field: Down from the focused search enters the first row; Right
  // expands Core; Down/Down/Up lands on Tokens; Space selects and closes.
  await app.press("id:ts-single-trigger");
  await app.waitFor("role:tree", { timeout: 3000 });
  await app.wait(120);
  await app.keyboard.press("down");
  await app.wait(80);
  await app.keyboard.press("right");
  await app.waitUntil(() => app.shows("role:treeitem[Tokens]"));
  await app.keyboard.press("down");
  await app.wait(50);
  await app.keyboard.press("down");
  await app.wait(50);
  await app.keyboard.press("up");
  await app.wait(50);
  await app.keyboard.press("space");
  await app.waitUntil(() => app.texts("id:single-mirror")[0] === "Single tokens log none > tokens");
  await app.waitUntil(() => !app.shows("role:tree"));
  expect(app.accessibility("id:ts-single-trigger")!.value).toBe("Tokens");
});

test("ToneTreeSelect presents a bottom sheet on touch screens", async () => {
  const app = await open("./entries/tree-select.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1700,
  });
  await app.press("id:ts-single-trigger");
  await app.waitFor("role:tree", { timeout: 3000 });
  await app.wait(80);

  const dialog = app.accessibility("role:dialog")!;
  expect(dialog.label).toBe("Select component");
  expect(app.texts("id:ts-single-sheet-title")).toEqual(["Select component"]);
  expect(app.accessibility("id:ts-single-sheet-close")!.label).toBe("Close");
  const row = app.layout("id:ts-single-node-core")!;
  expect(row.height).toBe(44);
  expect(row.width).toBe(858);
  expect(app.layout("id:ts-single-chevron-core")).toMatchObject({ width: 40, height: 40 });

  // Touch search row is a recessed field well; the sheet auto-focuses it.
  const searchRow = app.layout("id:ts-single-search-row")!;
  expect(searchRow).toMatchObject({ x: 17, width: 866, height: 40 });
  const searchStyle = app.viewStyle("id:ts-single-search-row")!;
  expect(searchStyle.backgroundColor).toBe("#ffffffff");
  expect(searchStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(searchStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(searchStyle.boxShadow?.some((s) => s.spread === 3 && s.color === "#09090b29")).toBe(true);
  expect(app.layout("id:ts-single-search")).toMatchObject({ x: 51, width: 819, height: 22 });

  await app.type("id:ts-single-search", "prim");
  await app.waitUntil(() => app.texts("id:ts-single-tree").join("").includes("Primitives"));
  expect(app.texts("id:ts-single-tree")).toEqual(["Core SystemPrimitivesL1"]);
  await app.press("id:ts-single-node-primitives");
  await app.waitUntil(() => app.texts("id:single-mirror")[0] === "Single primitives log none > primitives");
  await app.waitUntil(() => !app.shows("role:tree"));
  expect(app.accessibility("id:ts-single-trigger")!.value).toBe("Primitives");

  // Back closes the sheet and returns the trigger state.
  await app.press("id:ts-single-trigger");
  await app.waitFor("role:tree", { timeout: 3000 });
  await app.back();
  await app.waitUntil(() => !app.shows("role:tree"));
  expect(app.accessibility("id:ts-single-trigger")!.expanded).toBe(false);
});

test("ToneTreeSelect follows dark tokens and registers with ToneForm", async () => {
  const app = await open("./entries/tree-select.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1700,
    platform: "linux",
  });
  // Form integration: choose Alpha, clear the form error, submit values.
  await app.press("id:ts-form-trigger");
  await app.waitFor("role:tree", { timeout: 3000 });
  await app.press("id:ts-form-node-alpha");
  await app.waitUntil(() => app.accessibility("id:ts-form-trigger")!.value === "Alpha");
  await app.waitUntil(() => !app.shows("role:tree"));
  await app.press("role:button[Clear form error]");
  await app.waitUntil(() => app.count("role:alert") === 1);
  expect(app.viewStyle("id:ts-form-trigger")!.borderColors?.[0]).toBe("#8c8c91ff");
  expect(app.accessibility("id:ts-form-trigger")!.description).toBe("Pick a form node");
  await app.press("role:button[Submit form]");
  await app.waitUntil(() => app.texts("id:form-mirror")[0] === 'Form {"component":"alpha"}');

  // Dark tokens.
  await app.press("id:toggle-scheme");
  await app.wait(80);
  expect(app.viewStyle("id:ts-single-trigger")).toMatchObject({
    backgroundColor: "#121213ff",
    cornerRadii: [10, 10, 10, 10],
  });
  expect(app.viewStyle("id:ts-single-trigger")!.borderColors?.[0]).toBe("#6d6d73ff");
  expect(app.viewStyle("id:ts-single-trigger")!.boxShadow?.[0]).toMatchObject({
    y: 1,
    blur: 1.5,
    color: "#0000003d",
    inset: true,
  });
  expect(app.viewStyle("id:ts-disabled-trigger")!.backgroundColor).toBe("#ffffff0b");
  expect(app.viewStyle("id:ts-disabled-trigger")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:ts-multi-chip-tokens")).toMatchObject({
    backgroundColor: "#121213ff",
    borderColors: ["#262629ff", "#262629ff", "#262629ff", "#262629ff"],
  });
  const darkChipText = app.spanStyle("id:ts-multi-chip-tokens >> text:Tokens >> nth=0");
  expect(darkChipText).toMatchObject({ fontSize: 13, fontWeight: 500, color: "#fafafaff" });
  expect(darkChipText.lineHeight).toBeCloseTo(18.2, 1);
  expect(app.spanStyle("id:ts-single >> text:Component * >> nth=0").color).toBe("#fafafaff");
  expect(app.spanStyle("id:ts-single >> text:Pick a component >> nth=0").color).toBe("#b4b4baff");
  expect(app.spanStyle("id:ts-error-error >> text:Choose a node >> nth=0")).toMatchObject({
    fontSize: 12,
    color: "#ff9592ff",
  });
  const darkError = app.viewStyle("id:ts-error-trigger")!;
  expect(darkError.borderColors?.[0]).toBe("#cb3c41ff");
  expect(darkError.boxShadow?.some((s) => s.spread === 3 && s.color === "#cb3c413d")).toBe(true);

  // Open multi tree in dark: selected/unselected marks, rows, badge and footer.
  await app.press("id:ts-multi-trigger");
  await app.waitFor("role:tree", { timeout: 3000 });
  await app.press("id:ts-multi-chevron-core");
  await app.waitUntil(() => app.shows("id:ts-multi-mark-tokens"));
  const darkOff = app.viewStyle("id:ts-multi-mark-alpha")!;
  expect(darkOff.backgroundColor).toBe("#171719ff");
  expect(darkOff.borderColors?.[0]).toBe("#6d6d73ff");
  expect(darkOff.boxShadow?.[0]).toMatchObject({ color: "#0000003d", inset: true });
  const darkOn = app.viewStyle("id:ts-multi-mark-tokens")!;
  expect(darkOn.backgroundColor).toBe("#fafafaff");
  expect(darkOn.borderColors?.[0]).toBe("#fafafaff");
  expect(app.viewStyle("id:ts-multi-node-tokens")!.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("id:ts-multi-node-tokens >> text:Tokens >> nth=0")).toMatchObject({
    fontSize: 14,
    fontWeight: 500,
    color: "#fafafaff",
  });
  expect(app.spanStyle("id:ts-multi-node-core >> text:Core System >> nth=0").color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:ts-multi-node-tokens >> text:L0 >> nth=0")).toMatchObject({
    fontSize: 12,
    fontWeight: 500,
    color: "#b4b4baff",
  });
  expect(app.viewStyle("id:ts-multi-footer")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("id:ts-multi-footer >> text:2 selected >> nth=0")).toMatchObject({
    fontSize: 13,
    color: "#b4b4baff",
  });
  expect(app.spanStyle("id:ts-multi-footer-clear >> text:Clear >> nth=0")).toMatchObject({
    fontSize: 13,
    fontWeight: 500,
    color: "#d4d4d8ff",
  });
});
