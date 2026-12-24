import { expect, open, test } from "nsh/test";

test("ToneTransfer renders the card, panes, search, counts, locale and disabled states in light", async () => {
  const app = await open("./entries/transfer.tsx", {
    colorScheme: "light",
    width: 900,
    height: 3000,
    platform: "linux",
  });
  await app.wait(80);

  const texts = app.texts().join("|");
  for (const s of [
    "Available",
    "4",
    "Production Deploy",
    "Cloudflare Pages",
    "Visual Audit",
    "Automated gate",
    "Drafts",
    "Not ready",
    "What's New",
    "Release notes",
    "Selected",
    "1",
    "Design Tokens",
    "Read & export",
    "Main tokens log none",
    "Assigned",
    "Narrow none",
    "设计令牌",
    "读取与导出",
    "生产部署",
    "云端发布",
    "视觉审计",
    "自动化门禁",
    "可选列表",
    "已选列表",
    "No items",
    "Form layers",
    "Pick layers",
  ]) {
    expect(texts).toContain(s);
  }

  // Wide layout: 520pt card in two columns around the 54pt action bar.
  const root = app.layout("id:tf-main")!;
  expect(root).toMatchObject({ x: 20, y: 49, width: 520, height: 309 });
  const rootStyle = app.viewStyle("id:tf-main")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(rootStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(rootStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(rootStyle.boxShadow).toEqual([
    { x: 0, y: 1, blur: 2, spread: 0, color: "#09090b09", inset: false },
    { x: 0, y: 1, blur: 3, spread: -1, color: "#09090b06", inset: false },
  ]);
  expect(rootStyle.opacity).toBe(1);

  const source = app.layout("id:tf-main-source")!;
  const target = app.layout("id:tf-main-target")!;
  expect(source).toMatchObject({ x: 21, y: 50, width: 232, height: 307 });
  expect(target).toMatchObject({ x: 307, y: 50, width: 232, height: 307 });
  expect(app.viewStyle("id:tf-main-source")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:tf-main-target")!.backgroundColor).toBe("#ffffffff");

  // Action buttons stack vertically (same x, 38pt apart) and are initially disabled.
  const toTarget = app.layout("id:tf-main-to-target")!;
  const toSource = app.layout("id:tf-main-to-source")!;
  expect(toTarget).toMatchObject({ x: 264, y: 168, width: 32, height: 32 });
  expect(toSource).toMatchObject({ x: 264, y: 206, width: 32, height: 32 });
  const toTargetStyle = app.viewStyle("id:tf-main-to-target")!;
  expect(toTargetStyle.backgroundColor).toBe("#ffffffff");
  expect(toTargetStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(toTargetStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(toTargetStyle.borderColors).toEqual(["#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff"]);
  expect(toTargetStyle.boxShadow).toEqual([
    { x: 0, y: 1, blur: 2, spread: 0, color: "#09090b0a", inset: false },
  ]);
  expect(toTargetStyle.opacity).toBeCloseTo(0.45);
  expect(app.accessibility("id:tf-main-to-target")).toMatchObject({
    role: "button",
    label: "Move selected to target",
    disabled: true,
  });
  expect(app.accessibility("id:tf-main-to-source")).toMatchObject({
    role: "button",
    label: "Move selected back to source",
    disabled: true,
  });

  // Header: 38pt row with a bottom rule, checkbox-indicator toggle + count.
  const header = app.layout("id:tf-main-source-header")!;
  expect(header).toMatchObject({ x: 21, y: 50, width: 232, height: 38 });
  const headerStyle = app.viewStyle("id:tf-main-source-header")!;
  expect(headerStyle.borderWidths).toEqual([0, 0, 1, 0]);
  expect(headerStyle.borderColors?.[2]).toBe("#e8e8ebff");
  expect(app.layout("id:tf-main-source-toggle")).toMatchObject({ x: 33, y: 60, width: 94, height: 17 });
  const toggleAcc = app.accessibility("id:tf-main-source-toggle")!;
  expect(toggleAcc).toMatchObject({
    role: "button",
    label: "Available",
    disabled: false,
    pressed: "false",
  });
  expect(app.spanStyle("id:tf-main-source-toggle >> text:Available >> nth=0")).toMatchObject({
    fontSize: 14,
    fontWeight: 500,
    color: "#09090bff",
  });
  expect(app.texts("id:tf-main-source-count")).toEqual(["4"]);
  expect(app.spanStyle("id:tf-main-source-count >> text:4 >> nth=0")).toMatchObject({
    fontSize: 12,
    fontWeight: 400,
    color: "#505056ff",
  });
  const indicator = app.layout("id:tf-main-source-toggle-indicator")!;
  expect(indicator).toMatchObject({ x: 33, y: 60, width: 16, height: 16 });
  const indicatorStyle = app.viewStyle("id:tf-main-source-toggle-indicator")!;
  expect(indicatorStyle.backgroundColor).toBe("#ffffffff");
  expect(indicatorStyle.borderColors?.[0]).toBe("#8c8c91ff");
  expect(indicatorStyle.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(indicatorStyle.boxShadow).toEqual([
    { x: 0, y: 1, blur: 2, spread: 0, color: "#09090b06", inset: false },
  ]);

  // Search row: 1pt subtle bottom rule around a 32pt recessed field well.
  const searchRow = app.layout("id:tf-main-source-search-row")!;
  expect(searchRow).toMatchObject({ x: 21, y: 88, width: 232, height: 49 });
  const searchRowStyle = app.viewStyle("id:tf-main-source-search-row")!;
  expect(searchRowStyle.borderWidths).toEqual([0, 0, 1, 0]);
  expect(searchRowStyle.borderColors?.[2]).toBe("#09090b0e");
  const field = app.layout("id:tf-main-source-search-field")!;
  expect(field).toMatchObject({ x: 31, y: 96, width: 212, height: 32 });
  const fieldStyle = app.viewStyle("id:tf-main-source-search-field")!;
  expect(fieldStyle.backgroundColor).toBe("#ffffffff");
  expect(fieldStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(fieldStyle.borderColors?.[0]).toBe("#8c8c91ff");
  expect(fieldStyle.boxShadow).toEqual([
    { x: 0, y: 1, blur: 2, spread: 0, color: "#09090b06", inset: false },
  ]);
  const searchAcc = app.accessibility("id:tf-main-source-search")!;
  expect(searchAcc).toMatchObject({ label: "Filter Available", disabled: false });
  expect(app.layout("id:tf-main-source-search")).toMatchObject({ x: 61, y: 102, width: 171, height: 20 });

  // Listbox + options: 220pt body, 6pt inset, 47pt pointer rows, 10pt radius.
  const sourceList = app.accessibility("id:tf-main-source-list")!;
  expect(sourceList.role).toBe("listbox");
  expect(sourceList.label).toBe("Available");
  expect(app.layout("id:tf-main-source-list")).toMatchObject({ x: 21, y: 137, width: 232, height: 220 });
  expect(app.accessibility("id:tf-main-target-list")).toMatchObject({ role: "listbox", label: "Selected" });
  expect(app.layout("id:tf-main-source-item-deploy")).toMatchObject({ x: 27, y: 143, width: 220, height: 47 });
  const deploy = app.accessibility("id:tf-main-source-item-deploy")!;
  expect(deploy).toMatchObject({
    role: "option",
    label: "Production Deploy",
    description: "Cloudflare Pages",
    selected: false,
    disabled: false,
  });
  expect(app.spanStyle("id:tf-main-source-item-deploy >> text:Production Deploy >> nth=0")).toMatchObject({
    fontSize: 14,
    fontWeight: 500,
    color: "#09090bff",
  });
  expect(app.spanStyle("id:tf-main-source-item-deploy >> text:Cloudflare Pages >> nth=0")).toMatchObject({
    fontSize: 12,
    fontWeight: 400,
    color: "#505056ff",
  });
  const deployIndicator = app.viewStyle("id:tf-main-source-item-deploy-indicator")!;
  expect(deployIndicator.backgroundColor).toBe("#ffffffff");
  expect(deployIndicator.borderColors?.[0]).toBe("#8c8c91ff");
  expect(app.viewStyle("id:tf-main-source-item-deploy")!.cornerRadii).toEqual([10, 10, 10, 10]);
  const drafts = app.accessibility("id:tf-main-source-item-drafts")!;
  expect(drafts).toMatchObject({ role: "option", disabled: true, selected: false, description: "Not ready" });
  expect(app.viewStyle("id:tf-main-source-item-drafts")!.opacity).toBeCloseTo(0.45);
  expect(app.accessibility("id:tf-main-target-item-tokens")).toMatchObject({
    role: "option",
    label: "Design Tokens",
    description: "Read & export",
    selected: false,
    disabled: false,
  });
  expect(app.texts("id:tf-main-target-list")).toEqual(["Design TokensRead & export"]);

  // Chinese locale: translated titles, search label, actions and empty copy.
  expect(app.accessibility("id:tf-zh-source-toggle")).toMatchObject({ label: "可选列表" });
  expect(app.accessibility("id:tf-zh-target-toggle")).toMatchObject({ label: "已选列表" });
  expect(app.accessibility("id:tf-zh-source-search")).toMatchObject({ label: "筛选可选列表" });
  expect(app.accessibility("id:tf-zh-to-target")).toMatchObject({ label: "移入已选列表", disabled: true });
  expect(app.accessibility("id:tf-zh-to-source")).toMatchObject({ label: "移回可选列表", disabled: true });
  expect(app.texts("id:tf-zh-source-list")).toEqual(["设计令牌读取与导出视觉审计自动化门禁"]);
  expect(app.texts("id:tf-zh-target-list")).toEqual(["生产部署云端发布"]);
  expect(app.texts("id:tf-zh-source-count")).toEqual(["2"]);
  expect(app.texts("id:tf-zh-target-count")).toEqual(["1"]);

  // Disabled root dims to 45%; every control is disabled and reports it.
  const disabledRoot = app.viewStyle("id:tf-disabled")!;
  expect(disabledRoot.opacity).toBeCloseTo(0.45);
  expect(app.accessibility("id:tf-disabled-source-toggle")).toMatchObject({ disabled: true });
  expect(app.accessibility("id:tf-disabled-target-item-tokens")).toMatchObject({ disabled: true });
  expect(app.accessibility("id:tf-disabled-to-target")).toMatchObject({ disabled: true });
  expect(app.accessibility("id:tf-disabled-source-search")).toMatchObject({ disabled: true });
  for (const targetId of [
    "id:tf-disabled-target-item-tokens",
    "id:tf-disabled-source-toggle",
    "id:tf-disabled-to-target",
  ]) {
    let code = "";
    try {
      await app.press(targetId);
    } catch (e) {
      code = String((e as { code?: string }).code ?? e);
    }
    expect(code).toBe("ERR_NSH_TEST_DISABLED");
  }

  // All-disabled items: header toggle disabled; empty lists show No items.
  const allDisabledToggle = app.accessibility("id:tf-all-disabled-source-toggle")!;
  expect(allDisabledToggle).toMatchObject({ disabled: true, pressed: "false" });
  expect(app.texts("id:tf-all-disabled-source-count")).toEqual(["2"]);
  expect(app.viewStyle("id:tf-all-disabled-source-toggle")!.opacity).toBeCloseTo(0.45);
  expect(app.texts("id:tf-empty-source-list")).toEqual(["No items"]);
  expect(app.texts("id:tf-empty-target-list")).toEqual(["No items"]);
  expect(app.texts("id:tf-empty-source-count")).toEqual(["0"]);
  expect(app.accessibility("id:tf-empty-source-toggle")).toMatchObject({ disabled: true });
  expect(app.spanStyle("id:tf-empty-source-list >> text:No items >> nth=0")).toMatchObject({
    fontSize: 13,
    fontWeight: 400,
    color: "#64646bff",
  });
});

test("ToneTransfer checks, toggles all visible selectable items, and moves rows in item order", async () => {
  const app = await open("./entries/transfer.tsx", {
    colorScheme: "light",
    width: 900,
    height: 3000,
    platform: "linux",
  });
  await app.wait(80);

  // Check one source item: selected background/indicator, mixed header, count numerator.
  await app.press("id:tf-main-source-item-deploy");
  await app.wait(20);
  expect(app.accessibility("id:tf-main-source-item-deploy")!.selected).toBe(true);
  expect(app.viewStyle("id:tf-main-source-item-deploy")!.backgroundColor).toBe("#09090b0f");
  const checkedIndicator = app.viewStyle("id:tf-main-source-item-deploy-indicator")!;
  expect(checkedIndicator.backgroundColor).toBe("#09090bff");
  expect(checkedIndicator.borderColors?.[0]).toBe("#09090bff");
  expect(checkedIndicator.boxShadow).toEqual([
    { x: 0, y: 1, blur: 2, spread: 0, color: "#09090b17", inset: false },
  ]);
  expect(app.accessibility("id:tf-main-source-toggle")).toMatchObject({ pressed: "mixed" });
  expect(app.texts("id:tf-main-source-count")).toEqual(["1 / 4"]);
  expect(app.viewStyle("id:tf-main-source-toggle-indicator")!.backgroundColor).toBe("#09090bff");
  expect(app.accessibility("id:tf-main-to-target")).toMatchObject({ disabled: false });
  expect(app.viewStyle("id:tf-main-to-target")!.opacity).toBe(1);

  // Header toggle selects every enabled *visible* item (skips disabled Drafts).
  await app.press("id:tf-main-source-toggle");
  await app.wait(20);
  expect(app.accessibility("id:tf-main-source-toggle")).toMatchObject({ pressed: "true" });
  expect(app.texts("id:tf-main-source-count")).toEqual(["3 / 4"]);
  expect(app.accessibility("id:tf-main-source-item-deploy")!.selected).toBe(true);
  expect(app.accessibility("id:tf-main-source-item-audit")!.selected).toBe(true);
  expect(app.accessibility("id:tf-main-source-item-whatsnew")!.selected).toBe(true);
  expect(app.accessibility("id:tf-main-source-item-drafts")).toMatchObject({
    selected: false,
    disabled: true,
  });

  // Pressing again clears the enabled visible items.
  await app.press("id:tf-main-source-toggle");
  await app.wait(20);
  expect(app.accessibility("id:tf-main-source-toggle")).toMatchObject({ pressed: "false" });
  expect(app.texts("id:tf-main-source-count")).toEqual(["4"]);
  expect(app.accessibility("id:tf-main-source-item-deploy")!.selected).toBe(false);
  expect(app.accessibility("id:tf-main-source-item-audit")!.selected).toBe(false);
  expect(app.accessibility("id:tf-main-source-item-whatsnew")!.selected).toBe(false);
  expect(app.accessibility("id:tf-main-to-target")).toMatchObject({ disabled: true });

  // Move deploy + whatsnew to target: appended to target ids, item order preserved in pane.
  await app.press("id:tf-main-source-item-whatsnew");
  await app.press("id:tf-main-source-item-deploy");
  await app.wait(20);
  expect(app.texts("id:tf-main-source-count")).toEqual(["2 / 4"]);
  await app.press("id:tf-main-to-target");
  await app.wait(20);
  expect(app.texts("id:main-mirror")).toEqual(["Main tokens,deploy,whatsnew log none > tokens+deploy+whatsnew"]);
  expect(app.texts("id:tf-main-source-list")).toEqual(["Visual AuditAutomated gateDraftsNot ready"]);
  expect(app.texts("id:tf-main-target-list")).toEqual([
    "Design TokensRead & exportProduction DeployCloudflare PagesWhat's NewRelease notes",
  ]);
  expect(app.texts("id:tf-main-target-count")).toEqual(["3"]);
  expect(app.texts("id:tf-main-source-count")).toEqual(["2"]);
  expect(app.accessibility("id:tf-main-to-target")).toMatchObject({ disabled: true });
  expect(app.accessibility("id:tf-main-source-item-deploy")).toBeNull();
  expect(app.accessibility("id:tf-main-source-item-whatsnew")).toBeNull();

  // Moved checks are pruned: no target item is checked, so moving back is disabled.
  expect(app.accessibility("id:tf-main-target-item-tokens")!.selected).toBe(false);
  expect(app.accessibility("id:tf-main-target-item-deploy")!.selected).toBe(false);
  expect(app.accessibility("id:tf-main-target-item-whatsnew")!.selected).toBe(false);
  expect(app.accessibility("id:tf-main-to-source")).toMatchObject({ disabled: true });

  // Check deploy in the target and move it back: ids filtered, panes re-ordered.
  await app.press("id:tf-main-target-item-deploy");
  await app.wait(20);
  expect(app.texts("id:tf-main-target-count")).toEqual(["1 / 3"]);
  expect(app.accessibility("id:tf-main-to-source")).toMatchObject({ disabled: false });
  await app.press("id:tf-main-to-source");
  await app.wait(20);
  expect(app.texts("id:main-mirror")).toEqual([
    "Main tokens,whatsnew log none > tokens+deploy+whatsnew > tokens+whatsnew",
  ]);
  expect(app.texts("id:tf-main-source-list")).toEqual([
    "Production DeployCloudflare PagesVisual AuditAutomated gateDraftsNot ready",
  ]);
  expect(app.texts("id:tf-main-target-list")).toEqual(["Design TokensRead & exportWhat's NewRelease notes"]);
  expect(app.texts("id:tf-main-target-count")).toEqual(["2"]);
  expect(app.accessibility("id:tf-main-target-item-deploy")).toBeNull();
  expect(app.accessibility("id:tf-main-to-source")).toMatchObject({ disabled: true });
  expect(app.accessibility("id:tf-main-target-item-tokens")!.selected).toBe(false);
});

test("ToneTransfer filters panes independently, toggles visible-only, and moves visible-checked items", async () => {
  const app = await open("./entries/transfer.tsx", {
    colorScheme: "light",
    width: 900,
    height: 3000,
    platform: "linux",
  });
  await app.wait(80);

  // Filter by description (case-insensitive): field focuses with accent edge + 3pt halo.
  await app.type("id:tf-main-source-search", "cloud");
  await app.wait(20);
  expect(app.value("id:tf-main-source-search")).toBe("cloud");
  expect(app.texts("id:tf-main-source-list")).toEqual(["Production DeployCloudflare Pages"]);
  const focusedField = app.viewStyle("id:tf-main-source-search-field")!;
  expect(focusedField.borderColors?.[0]).toBe("#09090bff");
  expect(focusedField.boxShadow).toEqual([
    { x: 0, y: 1, blur: 2, spread: 0, color: "#09090b06", inset: false },
    { x: 0, y: 0, blur: 0, spread: 3, color: "#09090b29", inset: false },
  ]);
  // Total count stays the unfiltered pane total until something is checked.
  expect(app.texts("id:tf-main-source-count")).toEqual(["4"]);

  // Header toggle selects only visible enabled items.
  await app.press("id:tf-main-source-toggle");
  await app.wait(20);
  expect(app.texts("id:tf-main-source-count")).toEqual(["1 / 4"]);
  expect(app.accessibility("id:tf-main-source-toggle")).toMatchObject({ pressed: "true" });
  expect(app.accessibility("id:tf-main-source-item-deploy")!.selected).toBe(true);
  expect(app.accessibility("id:tf-main-to-target")).toMatchObject({ disabled: false });

  // No matches: empty state, disabled toggle, move disabled because checked item is hidden.
  await app.clear("id:tf-main-source-search");
  await app.wait(20);
  expect(app.value("id:tf-main-source-search")).toBe("");
  expect(app.accessibility("id:tf-main-source-item-deploy")!.selected).toBe(true);
  expect(app.accessibility("id:tf-main-to-target")).toMatchObject({ disabled: false });
  await app.type("id:tf-main-source-search", "zzz");
  await app.wait(20);
  expect(app.texts("id:tf-main-source-list")).toEqual(["No items"]);
  expect(app.accessibility("id:tf-main-source-toggle")).toMatchObject({ disabled: true, pressed: "false" });
  expect(app.accessibility("id:tf-main-to-target")).toMatchObject({ disabled: true });

  // Clearing restores the hidden checked item, and moving uses the visible checked set.
  await app.clear("id:tf-main-source-search");
  await app.wait(20);
  await app.press("id:tf-main-to-target");
  await app.wait(20);
  expect(app.texts("id:main-mirror")).toEqual(["Main tokens,deploy log none > tokens+deploy"]);
  expect(app.texts("id:tf-main-target-list")).toEqual([
    "Design TokensRead & exportProduction DeployCloudflare Pages",
  ]);
  expect(app.texts("id:tf-main-source-list")).toEqual([
    "Visual AuditAutomated gateDraftsNot readyWhat's NewRelease notes",
  ]);

  // Target search is independent of the source query and filters its own pane.
  await app.type("id:tf-main-source-search", "visual");
  await app.wait(20);
  expect(app.texts("id:tf-main-source-list")).toEqual(["Visual AuditAutomated gate"]);
  await app.type("id:tf-main-target-search", "read");
  await app.wait(20);
  expect(app.texts("id:tf-main-target-list")).toEqual(["Design TokensRead & export"]);
  expect(app.texts("id:tf-main-source-list")).toEqual(["Visual AuditAutomated gate"]);
  expect(app.texts("id:tf-main-target-count")).toEqual(["2"]);
  expect(app.accessibility("id:tf-main-target-toggle")).toMatchObject({
    pressed: "false",
    disabled: false,
  });

  // Toggle all in the filtered target checks only the visible Design Tokens.
  await app.press("id:tf-main-target-toggle");
  await app.wait(20);
  expect(app.texts("id:tf-main-target-count")).toEqual(["1 / 2"]);
  expect(app.accessibility("id:tf-main-target-toggle")).toMatchObject({ pressed: "true" });
  expect(app.accessibility("id:tf-main-target-item-tokens")!.selected).toBe(true);
  expect(app.accessibility("id:tf-main-to-source")).toMatchObject({ disabled: false });

  // Moving back while target is filtered to "read" removes only tokens.
  await app.press("id:tf-main-to-source");
  await app.wait(20);
  expect(app.texts("id:main-mirror")).toEqual([
    "Main deploy log none > tokens+deploy > deploy",
  ]);
  expect(app.texts("id:tf-main-target-list")).toEqual(["No items"]);
  expect(app.texts("id:tf-main-target-count")).toEqual(["1"]);
  expect(app.texts("id:tf-main-source-list")).toEqual(["Visual AuditAutomated gate"]);
  expect(app.accessibility("id:tf-main-target-item-deploy")).toBeNull();
  expect(app.accessibility("id:tf-main-source-item-tokens")).toBeNull();
  expect(app.value("id:tf-main-target-search")).toBe("read");

  // Clear target query: remaining deploy is there, nothing checked.
  await app.clear("id:tf-main-target-search");
  await app.wait(20);
  expect(app.texts("id:tf-main-target-list")).toEqual(["Production DeployCloudflare Pages"]);
  expect(app.accessibility("id:tf-main-target-item-deploy")!.selected).toBe(false);
  expect(app.texts("id:tf-main-target-count")).toEqual(["1"]);
});

test("ToneTransfer stacks below 420pt, honors custom titles and uncontrolled/no-search variants", async () => {
  const app = await open("./entries/transfer.tsx", {
    colorScheme: "light",
    width: 900,
    height: 3000,
    platform: "linux",
  });
  await app.wait(80);

  // Narrow card: source above, horizontal action bar, target below.
  const narrow = app.layout("id:tf-narrow")!;
  expect(narrow).toMatchObject({ x: 20, y: 398, width: 360, height: 506 });
  expect(app.layout("id:tf-narrow-source")).toMatchObject({ x: 21, y: 399, width: 358, height: 227 });
  expect(app.layout("id:tf-narrow-target")).toMatchObject({ x: 21, y: 676, width: 358, height: 227 });
  const t1 = app.layout("id:tf-narrow-to-target")!;
  const t2 = app.layout("id:tf-narrow-to-source")!;
  expect(t1).toMatchObject({ x: 162, y: 635, width: 32, height: 32 });
  expect(t2).toMatchObject({ x: 206, y: 635, width: 32, height: 32 });
  expect(t2.x - t1.x).toBe(44);

  // Custom titles; target pane is present but its rows start unchecked.
  expect(app.accessibility("id:tf-narrow-source-toggle")).toMatchObject({ label: "Available" });
  expect(app.accessibility("id:tf-narrow-target-toggle")).toMatchObject({ label: "Assigned" });
  expect(app.accessibility("id:tf-narrow-target-list")).toMatchObject({ label: "Assigned" });
  expect(app.texts("id:tf-narrow-target-list")).toEqual(["Production DeployCloudflare Pages"]);
  expect(app.accessibility("id:tf-narrow-target-item-deploy")!.selected).toBe(false);
  expect(app.texts("id:tf-narrow-source-count")).toEqual(["4"]);
  expect(app.texts("id:tf-narrow-target-count")).toEqual(["1"]);
  expect(app.accessibility("id:tf-narrow-source-search")).toMatchObject({ label: "Filter Available" });
  expect(app.accessibility("id:tf-narrow-target-search")).toMatchObject({ label: "Filter Assigned" });

  // Uncontrolled move appends to the default target and preserves item order in panes.
  await app.press("id:tf-narrow-source-item-tokens");
  await app.wait(20);
  await app.press("id:tf-narrow-to-target");
  await app.wait(20);
  expect(app.texts("id:narrow-mirror")).toEqual(["Narrow none > deploy+tokens"]);
  expect(app.texts("id:tf-narrow-target-list")).toEqual([
    "Design TokensRead & exportProduction DeployCloudflare Pages",
  ]);
  expect(app.texts("id:tf-narrow-source-list")).toEqual([
    "Visual AuditAutomated gateDraftsNot readyWhat's NewRelease notes",
  ]);
  expect(app.texts("id:tf-narrow-target-count")).toEqual(["2"]);
  expect(app.texts("id:tf-narrow-source-count")).toEqual(["3"]);
  expect(app.accessibility("id:tf-narrow-to-target")).toMatchObject({ disabled: true });

  // No-search variant: no search rows anywhere; moves still work uncontrolled.
  expect(app.layout("id:tf-nosearch-source-search")).toBeNull();
  expect(app.layout("id:tf-nosearch-target-search-field")).toBeNull();
  expect(app.texts("id:tf-nosearch-target-list")).toEqual(["No items"]);
  expect(app.texts("id:tf-nosearch-source-count")).toEqual(["5"]);
  await app.press("id:tf-nosearch-source-item-deploy");
  await app.wait(20);
  await app.press("id:tf-nosearch-to-target");
  await app.wait(20);
  expect(app.texts("id:nosearch-mirror")).toEqual(["NoSearch deploy"]);
  expect(app.texts("id:tf-nosearch-target-list")).toEqual(["Production DeployCloudflare Pages"]);
  expect(app.texts("id:tf-nosearch-source-count")).toEqual(["4"]);
  expect(app.texts("id:tf-nosearch-target-count")).toEqual(["1"]);
});

test("ToneTransfer option rows navigate with arrows wrapping past disabled rows and activate with Space/Enter", async () => {
  const app = await open("./entries/transfer-keyboard.tsx", {
    colorScheme: "light",
    width: 700,
    height: 500,
    platform: "linux",
  });
  await app.wait(80);
  expect(app.texts("id:kb-mirror")).toEqual(["KB tokens log none"]);

  // Tab: header toggle, then first source option (Production Deploy). Space checks it.
  await app.keyboard.press("tab");
  await app.keyboard.press("tab");
  await app.keyboard.press("space");
  await app.wait(20);
  expect(app.accessibility("id:kb-source-item-deploy")!.selected).toBe(true);
  expect(app.accessibility("id:kb-source-toggle")).toMatchObject({ pressed: "mixed" });
  expect(app.texts("id:kb-source-count")).toEqual(["1 / 4"]);

  // Down -> Visual Audit, Space checks; Down skips disabled Drafts -> What's New, Space checks.
  await app.keyboard.press("down");
  await app.keyboard.press("space");
  await app.wait(20);
  expect(app.accessibility("id:kb-source-item-audit")!.selected).toBe(true);
  expect(app.accessibility("id:kb-source-item-whatsnew")!.selected).toBe(false);
  await app.keyboard.press("down");
  await app.keyboard.press("space");
  await app.wait(20);
  expect(app.accessibility("id:kb-source-item-whatsnew")!.selected).toBe(true);
  expect(app.accessibility("id:kb-source-item-drafts")!.selected).toBe(false);
  expect(app.accessibility("id:kb-source-toggle")).toMatchObject({ pressed: "true" });
  expect(app.texts("id:kb-source-count")).toEqual(["3 / 4"]);

  // Down wraps from last enabled option to first; Space unchecks Deploy.
  await app.keyboard.press("down");
  await app.keyboard.press("space");
  await app.wait(20);
  expect(app.accessibility("id:kb-source-item-deploy")!.selected).toBe(false);
  expect(app.accessibility("id:kb-source-item-audit")!.selected).toBe(true);
  expect(app.accessibility("id:kb-source-item-whatsnew")!.selected).toBe(true);
  expect(app.accessibility("id:kb-source-toggle")).toMatchObject({ pressed: "mixed" });
  expect(app.texts("id:kb-source-count")).toEqual(["2 / 4"]);

  // Up wraps back; Up steps to Audit; Home to Deploy; End to What's New; Tab reaches action; Enter moves.
  await app.keyboard.press("up");
  await app.keyboard.press("up");
  await app.keyboard.press("home");
  await app.keyboard.press("end");
  await app.keyboard.press("tab");
  await app.keyboard.press("enter");
  await app.wait(40);
  expect(app.texts("id:kb-mirror")).toEqual([
    "KB tokens,audit,whatsnew log none > tokens+audit+whatsnew",
  ]);
  expect(app.texts("id:kb-source-list")).toEqual(["Production DeployCloudflare PagesDraftsNot ready"]);
  expect(app.texts("id:kb-target-list")).toEqual([
    "Design TokensRead & exportVisual AuditAutomated gateWhat's NewRelease notes",
  ]);
  expect(app.texts("id:kb-source-count")).toEqual(["2"]);
  expect(app.accessibility("id:kb-to-target")).toMatchObject({ disabled: true });
});

test("ToneTransfer registers live target ids with ToneForm and follows the dark scheme", async () => {
  const app = await open("./entries/transfer.tsx", {
    colorScheme: "light",
    width: 900,
    height: 3000,
    platform: "linux",
  });
  await app.wait(80);

  // Form integration: target starts ["deploy"]; moving tokens appends it.
  await app.press("id:tf-form-source-item-tokens");
  await app.wait(20);
  await app.press("id:tf-form-to-target");
  await app.wait(20);
  expect(app.texts("id:tf-form-target-list")).toEqual([
    "Design TokensRead & exportProduction DeployCloudflare Pages",
  ]);
  await app.press("id:tf-form-submit");
  await app.wait(20);
  expect(app.texts("id:form-mirror")).toEqual(['Form {"layers":["deploy","tokens"]}']);

  // Dark scheme tokens on card, panes, header, search field, options and actions.
  await app.press("id:toggle-scheme");
  await app.wait(60);
  const root = app.viewStyle("id:tf-main")!;
  expect(root.backgroundColor).toBe("#171719ff");
  expect(root.borderColors?.[0]).toBe("#262629ff");
  expect(root.boxShadow).toEqual([
    { x: 0, y: 1, blur: 2, spread: 0, color: "#00000052", inset: false },
  ]);
  expect(app.viewStyle("id:tf-main-source")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:tf-main-source-header")!.borderColors?.[2]).toBe("#262629ff");
  expect(app.viewStyle("id:tf-main-source-search-row")!.borderColors?.[2]).toBe("#ffffff0f");
  expect(app.spanStyle("id:tf-main-source-toggle >> text:Available >> nth=0")).toMatchObject({
    fontSize: 14,
    fontWeight: 500,
    color: "#fafafaff",
  });
  expect(app.spanStyle("id:tf-main-source-count >> text:4 >> nth=0")).toMatchObject({
    fontSize: 12,
    fontWeight: 400,
    color: "#b4b4baff",
  });
  const field = app.viewStyle("id:tf-main-source-search-field")!;
  expect(field.backgroundColor).toBe("#121213ff");
  expect(field.borderColors?.[0]).toBe("#6d6d73ff");
  expect(field.boxShadow).toEqual([
    { x: 0, y: 1, blur: 1.5, spread: 0, color: "#0000003d", inset: true },
  ]);
  const unchecked = app.viewStyle("id:tf-main-source-toggle-indicator")!;
  expect(unchecked.backgroundColor).toBe("#171719ff");
  expect(unchecked.borderColors?.[0]).toBe("#6d6d73ff");
  expect(unchecked.boxShadow).toEqual([
    { x: 0, y: 1, blur: 1.5, spread: 0, color: "#0000003d", inset: true },
  ]);

  // Check all source rows: filled indicator + bevel, selected row, action tokens.
  await app.press("id:tf-main-source-toggle");
  await app.wait(20);
  const checked = app.viewStyle("id:tf-main-source-item-deploy-indicator")!;
  expect(checked.backgroundColor).toBe("#fafafaff");
  expect(checked.borderColors?.[0]).toBe("#fafafaff");
  expect(checked.boxShadow).toEqual([
    { x: 0, y: 1, blur: 2, spread: 0, color: "#00000057", inset: false },
  ]);
  expect(app.viewStyle("id:tf-main-source-toggle-indicator")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:tf-main-source-item-deploy")!.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("id:tf-main-source-item-deploy >> text:Production Deploy >> nth=0")).toMatchObject({
    fontSize: 14,
    fontWeight: 500,
    color: "#fafafaff",
  });
  expect(app.spanStyle("id:tf-main-source-item-deploy >> text:Cloudflare Pages >> nth=0")).toMatchObject({
    fontSize: 12,
    fontWeight: 400,
    color: "#b4b4baff",
  });
  const action = app.viewStyle("id:tf-main-to-target")!;
  expect(action.backgroundColor).toBe("#171719ff");
  expect(action.borderColors?.[0]).toBe("#3f3f44ff");
  expect(action.boxShadow).toEqual([
    { x: 0, y: 1, blur: 2, spread: 0, color: "#00000047", inset: false },
  ]);
  expect(action.opacity).toBe(1);
  const actionDisabled = app.viewStyle("id:tf-main-to-source")!;
  expect(actionDisabled.opacity).toBeCloseTo(0.45);
  expect(app.viewStyle("id:tf-disabled")!.opacity).toBeCloseTo(0.45);
  expect(app.spanStyle("id:tf-empty-source-list >> text:No items >> nth=0")).toMatchObject({
    color: "#94949bff",
  });
});
