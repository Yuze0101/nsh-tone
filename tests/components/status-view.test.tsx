import { expect, open, test } from "nsh/test";

test("ToneStatusView renders six status presets on the borderless well with illustrations, codes and roles", async () => {
  const app = await open("./entries/status-view.tsx", { colorScheme: "light", width: 900, height: 5200, platform: "linux" });
  await app.waitFor("text:StatusView fixtures", { timeout: 3000 });
  await app.wait(300);

  // Root well: full width, subtle paper, 16pt continuous corners, no border.
  const root = app.viewStyle("id:sv-404")!;
  expect(root.backgroundColor).toBe("#fafafaff");
  expect(root.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(root.borderWidths).toBeUndefined();
  const box = app.layout("id:sv-404")!;
  expect(box.x).toBe(20);
  expect(box.width).toBe(560);
  expect(box.height).toBe(297);

  // Preset defaults, codes, roles and accessible names.
  expect(app.accessibility("id:sv-empty")!.role).toBe("status");
  expect(app.accessibility("id:sv-empty")!.name).toBe(
    "No records yet Create your first item or adjust filters to see results. Retry"
  );
  expect(app.shows("id:sv-empty-code")).toBe(false);
  expect(app.layout("id:sv-empty")!.height).toBe(274);
  expect(app.accessibility("id:sv-404")!.role).toBe("region");
  expect(app.accessibility("id:sv-404")!.label).toBe("Resource not found");
  expect(app.accessibility("id:sv-403")!.role).toBe("alert");
  expect(app.accessibility("id:sv-500")!.role).toBe("alert");
  expect(app.accessibility("id:sv-offline")!.role).toBe("alert");
  expect(app.accessibility("id:sv-rate-limited")!.role).toBe("alert");
  expect(app.layout("id:sv-403")!.height).toBe(298);
  expect(app.layout("id:sv-500")!.height).toBe(337);
  expect(app.layout("id:sv-offline")!.height).toBe(297);
  expect(app.layout("id:sv-rate-limited")!.height).toBe(298);
  expect(app.texts("id:sv-404-code")).toEqual(["404"]);
  expect(app.texts("id:sv-offline-code")).toEqual(["OFFLINE"]);
  expect(app.texts("id:sv-rate-limited-code")).toEqual(["429"]);
  expect(app.texts("id:sv-404-title")).toEqual(["Resource not found"]);
  expect(app.texts("id:sv-404-description")).toEqual(["Verify the path or return to your workspace overview."]);
  expect(app.texts("id:sv-403-title")).toEqual(["Access restricted"]);
  expect(app.texts("id:sv-500-description")).toEqual([
    "Something went wrong on our side. Retry or share the Trace ID.",
  ]);
  expect(app.texts("id:sv-rate-limited-code")).toEqual(["429"]);

  // Geometry (404): 96×64 illustration, 22×19 code, 149×23 title, 384×45 description, centred actions.
  const illustration = app.layout("id:sv-404-illustration")!;
  expect(illustration.width).toBe(96);
  expect(illustration.height).toBe(64);
  expect(illustration.x).toBe(252);
  expect(illustration.y).toBe(434);
  const code = app.layout("id:sv-404-code")!;
  expect(code.width).toBe(22);
  expect(code.height).toBe(19);
  expect(code.x).toBe(289);
  expect(code.y).toBe(510);
  const title = app.layout("id:sv-404-title")!;
  expect(title.width).toBe(149);
  expect(title.height).toBe(23);
  expect(title.x).toBe(226);
  expect(title.y).toBe(533);
  const desc = app.layout("id:sv-404-description")!;
  expect(desc.width).toBe(384);
  expect(desc.height).toBe(45);
  expect(desc.x).toBe(108);
  expect(desc.y).toBe(562);
  const actions = app.layout("id:sv-404-actions")!;
  expect(actions.x).toBe(220);
  expect(actions.y).toBe(623);
  expect(actions.width).toBe(161);
  expect(actions.height).toBe(28);
  expect(app.layout("id:sv-404-secondary")!.width).toBe(91);
  expect(app.layout("id:sv-404-primary")!.width).toBe(62);
  expect(app.accessibility("id:sv-404-primary")!.name).toBe("Retry");
  expect(app.accessibility("id:sv-404-secondary")!.name).toBe("Back home");

  // Typography: mono 13/500 code, 15/600 tracked title, 14/400 muted description.
  const codeStyle = app.spanStyle("id:sv-404-code >> text:404 >> nth=0")!;
  expect(codeStyle.fontSize).toBe(13);
  expect(codeStyle.fontWeight).toBe(500);
  expect(codeStyle.lineHeight).toBeCloseTo(19.5, 1);
  expect(codeStyle.color).toBe("#4c4c52ff");
  expect(codeStyle.fontFamily).toContain("monospace");
  const titleStyle = app.spanStyle("id:sv-404-title >> text:Resource not found >> nth=0")!;
  expect(titleStyle.fontSize).toBe(15);
  expect(titleStyle.fontWeight).toBe(600);
  expect(titleStyle.lineHeight).toBeCloseTo(22.5, 1);
  expect(titleStyle.letterSpacing).toBeCloseTo(-0.225, 2);
  expect(titleStyle.color).toBe("#09090bff");
  const descStyle = app.spanStyle(
    "id:sv-404-description >> text:Verify the path or return to your workspace overview. >> nth=0"
  )!;
  expect(descStyle.fontSize).toBe(14);
  expect(descStyle.fontWeight).toBe(400);
  expect(descStyle.lineHeight).toBeCloseTo(22.68, 2);
  expect(descStyle.color).toBe("#4c4c52ff");
});

test("ToneStatusView copies the trace ID, runs actions and supports custom copy", async () => {
  const app = await open("./entries/status-view.tsx", { colorScheme: "light", width: 900, height: 5200, platform: "linux" });
  await app.waitFor("text:StatusView fixtures", { timeout: 3000 });
  await app.wait(300);

  // Action order: secondary first, primary last; pressing logs each handler.
  await app.press("id:sv-404-primary");
  await app.waitUntil(() => app.texts("id:sv-action-log")[0] === "action 404 primary", { timeout: 2000 });
  await app.press("id:sv-404-secondary");
  await app.waitUntil(() => app.texts("id:sv-action-log")[0] === "action 404 secondary", { timeout: 2000 });

  // Custom copy, code, icon-bearing primary action.
  expect(app.accessibility("id:sv-custom")!.role).toBe("region");
  expect(app.accessibility("id:sv-custom")!.label).toBe("Page moved");
  expect(app.texts("id:sv-custom-code")).toEqual(["HTTP 404"]);
  expect(app.texts("id:sv-custom-title")).toEqual(["Page moved"]);
  expect(app.texts("id:sv-custom-description")).toEqual(["Try the new docs path or go back home."]);
  expect(app.layout("id:sv-custom")!.height).toBe(314);
  expect(app.layout("id:sv-custom-primary")!.width).toBe(82);
  expect(app.accessibility("id:sv-custom-primary")!.name).toBe("Retry");
  await app.press("id:sv-custom-primary");
  await app.waitUntil(() => app.texts("id:sv-action-log")[0] === "action custom primary", { timeout: 2000 });
  await app.press("id:sv-custom-secondary");
  await app.waitUntil(() => app.texts("id:sv-action-log")[0] === "action custom secondary", { timeout: 2000 });
  expect(app.layout("id:sv-primary-icon-primary")!.width).toBe(125);
  expect(app.accessibility("id:sv-primary-icon-primary")!.label).toBe("Create item");
  await app.press("id:sv-primary-icon-primary");
  await app.waitUntil(() => app.texts("id:sv-action-log")[0] === "action primary icon", { timeout: 2000 });

  // Trace chip: capped slot, mono prefix/value/icon, clipboard write and 1.5s copied state.
  const wrap = app.layout("id:sv-500-trace-wrap")!;
  expect(wrap.x).toBe(140);
  expect(wrap.width).toBe(320);
  expect(wrap.height).toBe(28);
  const trace = app.layout("id:sv-500-trace")!;
  expect(trace.width).toBe(163);
  expect(trace.height).toBe(28);
  expect(app.layout("id:sv-500-trace-label")!.width).toBe(40);
  expect(app.layout("id:sv-500-trace-label")!.height).toBe(14);
  expect(app.layout("id:sv-500-trace-value")!.width).toBe(73);
  expect(app.layout("id:sv-500-trace-icon")!.width).toBe(12);
  expect(app.layout("id:sv-500-trace-icon")!.height).toBe(12);
  expect(app.accessibility("id:sv-500-trace")!.label).toBe("Copy trace ID: req_94f2a8c");
  await app.press("id:sv-500-trace");
  await app.waitUntil(() => app.clipboardItem()?.text === "req_94f2a8c", { timeout: 2000 });
  await app.waitUntil(() => app.accessibility("id:sv-500-trace")!.label === "Trace ID copied: req_94f2a8c", {
    timeout: 2000,
  });
  expect(app.shows("id:sv-500-trace-icon")).toBe(true);
  await app.waitUntil(() => app.accessibility("id:sv-500-trace")!.label === "Copy trace ID: req_94f2a8c", {
    timeout: 3000,
  });
});

test("ToneStatusView supports compact mode, illustration overrides, hidden blocks, zh copy and role overrides", async () => {
  const app = await open("./entries/status-view.tsx", { colorScheme: "light", width: 900, height: 5200, platform: "linux" });
  await app.waitFor("text:StatusView fixtures", { timeout: 3000 });
  await app.wait(300);

  // Compact: 36×36 glyph box instead of the illustration, 16/24 padding.
  expect(app.shows("id:sv-compact-illustration")).toBe(false);
  expect(app.layout("id:sv-compact-icon")!.width).toBe(36);
  expect(app.layout("id:sv-compact-icon")!.height).toBe(36);
  expect(app.layout("id:sv-compact")!.height).toBe(191);
  expect(app.texts("id:sv-compact-code")).toEqual(["403"]);
  expect(app.texts("id:sv-compact-title")).toEqual(["Access restricted"]);
  expect(app.accessibility("id:sv-compact")!.role).toBe("alert");

  // illustration={false} keeps the md padding but swaps the illustration for the glyph box.
  expect(app.shows("id:sv-no-illus-illustration")).toBe(false);
  expect(app.layout("id:sv-no-illus-icon")!.width).toBe(36);
  expect(app.layout("id:sv-no-illus")!.height).toBe(200);

  // Custom illustration variant overrides the preset.
  expect(app.layout("id:sv-custom-illus-illustration")!.width).toBe(96);
  expect(app.layout("id:sv-custom-illus-illustration")!.height).toBe(64);
  expect(app.layout("id:sv-custom-illus")!.height).toBe(253);
  expect(app.accessibility("id:sv-custom-illus")!.label).toBe("Custom illustration");

  // description="" hides the paragraph; code="" hides the code; explicit code on empty shows.
  expect(app.shows("id:sv-no-desc-description")).toBe(false);
  expect(app.layout("id:sv-no-desc")!.height).toBe(202);
  expect(app.texts("id:sv-no-desc-title")).toEqual(["Quiet error"]);
  expect(app.shows("id:sv-no-code-code")).toBe(false);
  expect(app.layout("id:sv-no-code")!.height).toBe(207);
  expect(app.texts("id:sv-no-code-title")).toEqual(["No code"]);
  expect(app.texts("id:sv-code-empty-code")).toEqual(["CUSTOM"]);
  expect(app.layout("id:sv-code-empty-code")!.width).toBe(43);

  // Role overrides and explicit accessible label.
  expect(app.accessibility("id:sv-role-override")!.role).toBe("status");
  expect(app.accessibility("id:sv-role-none")!.role).toBeUndefined();
  expect(app.accessibility("id:sv-labeled")!.label).toBe("Library empty");

  // Chinese locale defaults, localized trace label and actions.
  const zh = app.accessibility("id:sv-zh")!;
  expect(zh.role).toBe("alert");
  expect(zh.name).toBe(
    "OFFLINE 网络连接已断开 检查本地网络或代理配置，连接恢复后将自动同步。 trace: trace_zh_123 返回首页 重试"
  );
  expect(app.texts("id:sv-zh-title")).toEqual(["网络连接已断开"]);
  expect(app.texts("id:sv-zh-description")).toEqual(["检查本地网络或代理配置，连接恢复后将自动同步。"]);
  expect(app.accessibility("id:sv-zh-trace")!.label).toBe("复制 Trace ID：trace_zh_123");
  expect(app.accessibility("id:sv-zh-secondary")!.name).toBe("返回首页");
  expect(app.accessibility("id:sv-zh-primary")!.name).toBe("重试");
  await app.press("id:sv-zh-trace");
  await app.waitUntil(() => app.clipboardItem()?.text === "trace_zh_123", { timeout: 2000 });
  await app.waitUntil(() => app.accessibility("id:sv-zh-trace")!.label === "已复制 Trace ID：trace_zh_123", {
    timeout: 2000,
  });
  await app.press("id:sv-zh-secondary");
  await app.waitUntil(() => app.texts("id:sv-action-log")[0] === "action zh secondary", { timeout: 2000 });
  await app.press("id:sv-zh-primary");
  await app.waitUntil(() => app.texts("id:sv-action-log")[0] === "action zh primary", { timeout: 2000 });
});

test("ToneStatusView recolours in dark and wraps inside a narrow 390pt column", async () => {
  const app = await open("./entries/status-view.tsx", { colorScheme: "light", width: 900, height: 5200, platform: "linux" });
  await app.waitFor("text:StatusView fixtures", { timeout: 3000 });
  await app.wait(300);
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:sv-404")?.backgroundColor === "#121213ff", { timeout: 2000 });
  expect(app.viewStyle("id:sv-404")!.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.spanStyle("id:sv-404-title >> text:Resource not found >> nth=0")!.color).toBe("#fafafaff");
  expect(
    app.spanStyle("id:sv-404-description >> text:Verify the path or return to your workspace overview. >> nth=0")!
      .color
  ).toBe("#b4b4baff");
  expect(app.spanStyle("id:sv-404-code >> text:404 >> nth=0")!.color).toBe("#b4b4baff");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:sv-404")?.backgroundColor === "#fafafaff", { timeout: 2000 });
  expect(app.spanStyle("id:sv-404-title >> text:Resource not found >> nth=0")!.color).toBe("#09090bff");
  expect(
    app.spanStyle("id:sv-404-description >> text:Verify the path or return to your workspace overview. >> nth=0")!
      .color
  ).toBe("#4c4c52ff");

  // Narrow 390pt: 358pt well, 310pt content, description spans the content width, trace truncates to the slot.
  const narrow = await open("./entries/status-view-narrow.tsx", { colorScheme: "light", width: 390, height: 1200, platform: "linux" });
  await narrow.waitFor("text:narrow status fixture", { timeout: 3000 });
  await narrow.wait(300);
  const well = narrow.layout("id:sv-narrow")!;
  expect(well.x).toBe(16);
  expect(well.width).toBe(358);
  expect(well.height).toBe(337);
  expect(narrow.layout("id:sv-narrow-illustration")).toMatchObject({ x: 147, y: 56, width: 96, height: 64 });
  expect(narrow.layout("id:sv-narrow-code")).toMatchObject({ x: 184, y: 132, width: 22, height: 20 });
  expect(narrow.layout("id:sv-narrow-title")).toMatchObject({ x: 104, y: 156, width: 182, height: 22 });
  expect(narrow.layout("id:sv-narrow-description")).toMatchObject({ x: 40, y: 184, width: 310, height: 45 });
  expect(narrow.layout("id:sv-narrow-trace-wrap")).toMatchObject({ x: 40, y: 241, width: 310, height: 28 });
  expect(narrow.layout("id:sv-narrow-trace")).toMatchObject({ x: 40, y: 241, width: 310, height: 28 });
  expect(narrow.layout("id:sv-narrow-trace-label")).toMatchObject({ x: 53, width: 40, height: 15 });
  expect(narrow.layout("id:sv-narrow-trace-value")).toMatchObject({ x: 99, width: 220, height: 15 });
  expect(narrow.layout("id:sv-narrow-trace-icon")).toMatchObject({ x: 325, y: 249, width: 12, height: 12 });
  expect(narrow.layout("id:sv-narrow-actions")).toMatchObject({ x: 76, y: 285, width: 238, height: 28 });
  expect(narrow.layout("id:sv-narrow-secondary")).toMatchObject({ x: 76, width: 91, height: 28 });
  expect(narrow.layout("id:sv-narrow-primary")).toMatchObject({ x: 175, width: 139, height: 28 });
  expect(narrow.accessibility("id:sv-narrow")!.role).toBe("alert");
  expect(narrow.layout("id:sv-narrow-zh")).toMatchObject({ x: 16, y: 365, width: 358, height: 315 });
  expect(narrow.layout("id:sv-narrow-zh-trace")).toMatchObject({ x: 117, y: 568, width: 156, height: 28 });
  expect(narrow.accessibility("id:sv-narrow-zh")!.label).toBe("页面不存在或已被移除");
  expect(narrow.layout("id:sv-narrow-compact")).toMatchObject({ x: 16, y: 692, width: 358, height: 191 });
});
