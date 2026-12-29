import { expect, open, test } from "nsh/test";

test("ToneDescriptions renders the bordered metadata card, grid geometry, typography and copy buttons", async () => {
  const app = await open("./entries/descriptions.tsx", { colorScheme: "light", width: 900, height: 4200, platform: "linux" });
  await app.waitFor("text:Descriptions fixtures", { timeout: 3000 });
  await app.wait(300);

  // Root card: card fill, 1pt edge, 16pt continuous corners, card shadow.
  const root = app.viewStyle("id:de-main")!;
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.borderWidths).toEqual([1, 1, 1, 1]);
  expect(root.borderColors![0]).toBe("#e8e8ebff");
  expect(root.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(root.boxShadow!.length).toBe(2);
  expect(app.layout("id:de-main")).toMatchObject({ x: 20, y: 116, width: 860, height: 357 });
  expect(app.layout("id:de-main-header")).toMatchObject({ x: 21, y: 117, width: 858, height: 57 });
  expect(app.layout("id:de-main-title")).toMatchObject({ x: 41, y: 134, width: 108, height: 22 });
  expect(app.layout("id:de-main-extra")).toMatchObject({ x: 782, y: 131, width: 77, height: 28 });
  expect(app.layout("id:de-extra-btn")).toMatchObject({ width: 77, height: 28 });
  await app.press("id:de-extra-btn");
  await app.waitUntil(() => app.texts("id:de-extra-log")[0] === "extra refresh", { timeout: 2000 });

  // Title: 15pt/600, heading tracking, ink.
  const titleStyle = app.spanStyle("id:de-main-title >> text:Sync metadata >> nth=0")!;
  expect(titleStyle.fontSize).toBe(15);
  expect(titleStyle.fontWeight).toBe(600);
  expect(titleStyle.lineHeight).toBeCloseTo(22.5, 1);
  expect(titleStyle.letterSpacing).toBeCloseTo(-0.225, 2);
  expect(titleStyle.color).toBe("#09090bff");

  // Grid: 2 columns at 900pt, −1pt overlap under the header, subtle hairline cells.
  expect(app.layout("id:de-main-grid")).toMatchObject({ x: 20, y: 173, width: 859, height: 299 });
  expect(app.layout("id:de-main-item-version")).toMatchObject({ x: 20, y: 173, width: 430, height: 77 });
  expect(app.layout("id:de-main-item-region")).toMatchObject({ x: 450, y: 173, width: 429, height: 77 });
  expect(app.layout("id:de-main-item-domain")).toMatchObject({ x: 20, y: 326, width: 859, height: 77 });
  expect(app.layout("id:de-main-item-empty")).toMatchObject({ x: 20, y: 403, width: 430, height: 69 });
  const cellStyle = app.viewStyle("id:de-main-item-version")!;
  expect(cellStyle.borderWidths).toEqual([1, 0, 0, 1]);
  expect(cellStyle.borderColors![0]).toBe("#09090b0e");

  // Cell content: 20/12 default padding, 13/500 muted label, 14/500 tabular ink value, 6pt copy gap.
  expect(app.layout("id:de-main-item-version-label")).toMatchObject({ x: 41, y: 186, width: 389, height: 20 });
  expect(app.layout("id:de-main-item-version-value")).toMatchObject({ x: 41, y: 213, width: 47, height: 21 });
  expect(app.layout("id:de-main-item-version-copy")).toMatchObject({ x: 94, y: 210, width: 75, height: 28 });
  const labelStyle = app.spanStyle("id:de-main-item-version-label >> text:Version >> nth=0")!;
  expect(labelStyle.fontSize).toBe(13);
  expect(labelStyle.fontWeight).toBe(500);
  expect(labelStyle.lineHeight).toBeCloseTo(19.5, 1);
  expect(labelStyle.color).toBe("#4c4c52ff");
  const valueStyle = app.spanStyle("id:de-main-item-version-value >> text:v3.4.2 >> nth=0")!;
  expect(valueStyle.fontSize).toBe(14);
  expect(valueStyle.fontWeight).toBe(500);
  expect(valueStyle.lineHeight).toBe(21);
  expect(valueStyle.color).toBe("#09090bff");
  expect(valueStyle.fontFamily).toContain("monospace");

  // Empty fallback shows "—" without a copy button.
  expect(app.texts("id:de-main-item-empty-value")).toEqual(["—"]);
  expect(app.shows("id:de-main-item-empty-copy")).toBe(false);
  expect(app.layout("id:de-main-item-empty-value")).toMatchObject({ x: 41, y: 439, width: 8, height: 21 });

  // Accessible names: composed content or an explicit label.
  expect(app.accessibility("id:de-main")!.name).toBe(
    "Sync metadata Refresh Version v3.4.2 Copy Region cn-east-1 Service Edge runtime Copy Checksum 9f2a8c47e1b0 Copy Domain handbook.tonenote.app Copy Empty value —"
  );
  expect(app.accessibility("id:de-labeled")!.label).toBe("Instance metadata");

  // Copy buttons: Copy → Copied + clipboard; boolean uses the value, a string supplies explicit text.
  expect(app.accessibility("id:de-main-item-version-copy")!.role).toBe("button");
  expect(app.accessibility("id:de-main-item-version-copy")!.label).toBe("Copy");
  expect(app.texts("id:de-main-item-version-copy")).toEqual(["Copy"]);
  await app.press("id:de-main-item-version-copy");
  await app.waitUntil(() => app.clipboardItem()?.text === "v3.4.2", { timeout: 2000 });
  await app.waitUntil(() => app.accessibility("id:de-main-item-version-copy")!.label === "Copied", { timeout: 2000 });
  expect(app.texts("id:de-main-item-version-copy")).toEqual(["Copied"]);
  await app.press("id:de-main-item-service-copy");
  await app.waitUntil(() => app.clipboardItem()?.text === "runtime-svc", { timeout: 2000 });
  await app.press("id:de-main-item-domain-copy");
  await app.waitUntil(() => app.clipboardItem()?.text === "handbook.tonenote.app", { timeout: 2000 });

});

test("ToneDescriptions supports horizontal layout, densities, plain grids and single columns", async () => {
  const app = await open("./entries/descriptions.tsx", { colorScheme: "light", width: 900, height: 4200, platform: "linux" });
  await app.waitFor("text:Descriptions fixtures", { timeout: 3000 });
  await app.wait(300);

  // Horizontal: baseline row, end-aligned value, label capped at 45%.
  expect(app.layout("id:de-horizontal")).toMatchObject({ x: 20, y: 485, width: 860, height: 145 });
  expect(app.layout("id:de-horizontal-item-channel")).toMatchObject({ x: 450, y: 537, width: 429, height: 46 });
  expect(app.layout("id:de-horizontal-item-notes")).toMatchObject({ x: 20, y: 583, width: 859, height: 46 });
  expect(app.layout("id:de-horizontal-item-notes-label")).toMatchObject({ x: 41, y: 597, width: 172, height: 19 });
  expect(app.layout("id:de-horizontal-item-notes-value")).toMatchObject({ x: 258, y: 596, width: 601, height: 21 });

  // Densities: compact 14/8 (62pt cell), default 20/12, spacious 20/16 (78pt cell).
  expect(app.layout("id:de-compact")).toMatchObject({ x: 20, y: 642, width: 860, height: 114 });
  expect(app.layout("id:de-compact-item-a")).toMatchObject({ x: 20, y: 693, width: 430, height: 62 });
  expect(app.layout("id:de-compact-item-a-label")).toMatchObject({ x: 35, y: 702 });
  expect(app.layout("id:de-spacious")).toMatchObject({ x: 20, y: 768, width: 860, height: 130 });
  expect(app.layout("id:de-spacious-item-a")).toMatchObject({ x: 20, y: 819, width: 430, height: 78 });
  expect(app.layout("id:de-spacious-item-a-label")).toMatchObject({ x: 41, y: 836 });

  // Plain grid: no card surface/border/shadow, 24pt column and 16pt row gaps, 45pt rows.
  const plain = app.viewStyle("id:de-plain")!;
  expect(plain.backgroundColor).toBeUndefined();
  expect(plain.borderWidths).toBeUndefined();
  expect(plain.boxShadow).toBeUndefined();
  expect(plain.cornerRadii).toBeUndefined();
  expect(app.layout("id:de-plain")).toMatchObject({ x: 20, y: 910, width: 860, height: 139 });
  expect(app.layout("id:de-plain-item-owner")).toMatchObject({ x: 20, y: 944, width: 418, height: 45 });
  expect(app.layout("id:de-plain-item-tier")).toMatchObject({ x: 462, y: 944, width: 418, height: 45 });

  // Unbordered, untitled, one column: no header, stacked rows with 16pt gaps.
  expect(app.shows("id:de-minimal-header")).toBe(false);
  expect(app.layout("id:de-minimal")).toMatchObject({ x: 20, y: 1061, width: 860, height: 105 });
  expect(app.layout("id:de-minimal-item-a")).toMatchObject({ x: 20, y: 1061, width: 860, height: 45 });
  expect(app.layout("id:de-minimal-item-b")).toMatchObject({ x: 20, y: 1122, width: 860, height: 44 });

  // One column bordered: items span the full content width.
  expect(app.layout("id:de-cols1")).toMatchObject({ x: 20, y: 1178, width: 860, height: 192 });
  expect(app.layout("id:de-cols1-item-a")).toMatchObject({ x: 20, y: 1230, width: 859, height: 69 });
});

test("ToneDescriptions resolves responsive columns and clamped spans at 500, 900 and 1280 widths", async () => {
  // 900pt (sm tier): at most two columns; larger spans clamp to 2.
  const app = await open("./entries/descriptions.tsx", { colorScheme: "light", width: 900, height: 4200, platform: "linux" });
  await app.waitFor("text:Descriptions fixtures", { timeout: 3000 });
  await app.wait(300);
  expect(app.layout("id:de-cols3-item-a")).toMatchObject({ x: 20, y: 1433, width: 430, height: 70 });
  expect(app.layout("id:de-cols3-item-b")).toMatchObject({ x: 450, y: 1433, width: 429, height: 70 });
  expect(app.layout("id:de-cols3-item-c")).toMatchObject({ x: 20, y: 1503, width: 859, height: 69 });
  expect(app.layout("id:de-cols3-item-e")).toMatchObject({ x: 20, y: 1642, width: 859, height: 69 });
  expect(app.layout("id:de-cols4-item-a")).toMatchObject({ x: 20, y: 1845, width: 430, height: 70 });
  expect(app.layout("id:de-cols4-item-e")).toMatchObject({ x: 20, y: 1984, width: 859, height: 70 });
  expect(app.layout("id:de-cols4-item-g")).toMatchObject({ x: 20, y: 2123, width: 859, height: 70 });
  expect(app.layout("id:de-cols4-item-h")).toMatchObject({ x: 20, y: 2193, width: 859, height: 69 });

  // 1280pt (lg tier): 3 and 4 columns with their spans (span 4 in 3 cols clamps to 3, full spans the row).
  const wide = await open("./entries/descriptions.tsx", { colorScheme: "light", width: 1280, height: 4200, platform: "linux" });
  await wide.waitFor("text:Descriptions fixtures", { timeout: 3000 });
  await wide.wait(300);
  expect(wide.layout("id:de-main-item-version")).toMatchObject({ x: 20, y: 173, width: 430, height: 77 });
  expect(wide.layout("id:de-main-item-region")).toMatchObject({ x: 450, y: 173, width: 429, height: 77 });
  expect(wide.layout("id:de-main-item-domain")).toMatchObject({ x: 20, y: 326, width: 859, height: 77 });
  expect(wide.layout("id:de-cols3-item-a")).toMatchObject({ x: 20, y: 1433, width: 286, height: 70 });
  expect(wide.layout("id:de-cols3-item-b")).toMatchObject({ x: 306, y: 1433, width: 287, height: 70 });
  expect(wide.layout("id:de-cols3-item-c")).toMatchObject({ x: 20, y: 1503, width: 859, height: 69 });
  expect(wide.layout("id:de-cols3-item-e")).toMatchObject({ x: 306, y: 1572, width: 573, height: 70 });
  expect(wide.layout("id:de-cols4-item-a")).toMatchObject({ x: 20, y: 1776, width: 215, height: 69 });
  expect(wide.layout("id:de-cols4-item-e")).toMatchObject({ x: 20, y: 1845, width: 644, height: 70 });
  expect(wide.layout("id:de-cols4-item-g")).toMatchObject({ x: 20, y: 1915, width: 859, height: 69 });
  expect(wide.layout("id:de-cols4-item-h")).toMatchObject({ x: 20, y: 1984, width: 859, height: 70 });

  // 500pt (below 640): one column everywhere; spans do not widen past it.
  const narrow = await open("./entries/descriptions.tsx", { colorScheme: "light", width: 500, height: 4200, platform: "linux" });
  await narrow.waitFor("text:Descriptions fixtures", { timeout: 3000 });
  await narrow.wait(300);
  expect(narrow.layout("id:de-main-item-version")).toMatchObject({ x: 20, y: 173, width: 859, height: 77 });
  expect(narrow.layout("id:de-cols3-item-a")).toMatchObject({ x: 20, y: 1885, width: 859, height: 70 });
  expect(narrow.layout("id:de-cols3-item-c")).toMatchObject({ x: 20, y: 2024, width: 859, height: 70 });
  expect(narrow.layout("id:de-cols3-item-e")).toMatchObject({ x: 20, y: 2163, width: 859, height: 70 });
});

test("ToneDescriptions handles JSX content, custom fallbacks, zh copy, dark tokens and a narrow column", async () => {
  const app = await open("./entries/descriptions.tsx", { colorScheme: "light", width: 900, height: 4200, platform: "linux" });
  await app.waitFor("text:Descriptions fixtures", { timeout: 3000 });
  await app.wait(300);

  // Custom empty fallbacks: string and JSX.
  expect(app.texts("id:de-empty-fallback-item-missing-value")).toEqual(["N/A"]);
  expect(app.texts("id:de-empty-fallback-item-present-value")).toEqual(["ok"]);
  expect(app.shows("id:de-fallback-jsx")).toBe(true);
  expect(app.layout("id:de-fallback-jsx")).toMatchObject({ x: 41, width: 31, height: 17 });
  expect(app.layout("id:de-empty-jsx-item-missing-value")).toMatchObject({ x: 41 });

  // JSX title/label/value/extra and numeric / explicit copy values.
  expect(app.shows("id:de-jsx-title-text")).toBe(true);
  expect(app.shows("id:de-jsx-extra-text")).toBe(true);
  expect(app.shows("id:de-jsx-label-text")).toBe(true);
  expect(app.shows("id:de-jsx-value-text")).toBe(true);
  expect(app.layout("id:de-jsx-title-text")).toMatchObject({ x: 41, width: 108, height: 18 });
  expect(app.layout("id:de-jsx-item-rich-label")).toMatchObject({ x: 41, y: 2599, width: 389, height: 15 });
  expect(app.layout("id:de-jsx-item-rich-value")).toMatchObject({ x: 41, y: 2618, width: 77, height: 17 });
  expect(app.texts("id:de-jsx-item-zero-value")).toEqual(["0"]);
  expect(app.layout("id:de-jsx-item-zero-value")).toMatchObject({ x: 471, y: 2626, width: 8, height: 21 });
  expect(app.layout("id:de-jsx-item-zero-copy")).toMatchObject({ x: 485, y: 2622, width: 75, height: 28 });
  expect(app.texts("id:de-jsx-item-port-value")).toEqual(["8080"]);
  expect(app.layout("id:de-jsx-item-port-value")).toMatchObject({ x: 41, y: 2702, width: 31, height: 21 });
  expect(app.layout("id:de-jsx-item-token-copy")).toMatchObject({ x: 524, y: 2699, width: 75, height: 28 });
  expect(app.shows("id:de-jsx-item-empty-copy-copy")).toBe(false);
  await app.press("id:de-jsx-item-zero-copy");
  await app.waitUntil(() => app.clipboardItem()?.text === "0", { timeout: 2000 });
  await app.press("id:de-jsx-item-token-copy");
  await app.waitUntil(() => app.clipboardItem()?.text === "explicit-copy", { timeout: 2000 });

  // Chinese copy labels and clipboard.
  expect(app.accessibility("id:de-zh-item-version-copy")!.label).toBe("复制");
  await app.press("id:de-zh-item-version-copy");
  await app.waitUntil(() => app.clipboardItem()?.text === "1.0.0", { timeout: 2000 });
  await app.waitUntil(() => app.accessibility("id:de-zh-item-version-copy")!.label === "已复制", { timeout: 2000 });

  // Dark tokens and switch back.
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:de-main")?.backgroundColor === "#171719ff", { timeout: 2000 });
  expect(app.viewStyle("id:de-main")!.borderColors![0]).toBe("#262629ff");
  expect(app.spanStyle("id:de-main-title >> text:Sync metadata >> nth=0")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:de-main-item-version-label >> text:Version >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:de-main-item-version-value >> text:v3.4.2 >> nth=0")!.color).toBe("#fafafaff");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:de-main")?.backgroundColor === "#ffffffff", { timeout: 2000 });
  expect(app.viewStyle("id:de-main")!.borderColors![0]).toBe("#e8e8ebff");
  expect(app.spanStyle("id:de-main-title >> text:Sync metadata >> nth=0")!.color).toBe("#09090bff");

  // Narrow 390pt: one column, 357pt bordered cells, horizontal notes wrap label (142pt) and value (158pt).
  const narrow = await open("./entries/descriptions-narrow.tsx", { colorScheme: "light", width: 390, height: 1400, platform: "linux" });
  await narrow.waitFor("text:narrow descriptions fixture", { timeout: 3000 });
  await narrow.wait(300);
  expect(narrow.layout("id:de-narrow")).toMatchObject({ x: 16, y: 16, width: 358, height: 275 });
  expect(narrow.layout("id:de-narrow-header")).toMatchObject({ x: 17, y: 17, width: 356, height: 52 });
  expect(narrow.layout("id:de-narrow-item-version")).toMatchObject({ x: 16, y: 68, width: 357, height: 76 });
  expect(narrow.layout("id:de-narrow-item-version-value")).toMatchObject({ x: 37, y: 108, width: 47, height: 21 });
  expect(narrow.layout("id:de-narrow-item-version-copy")).toMatchObject({ x: 90, y: 104, width: 75, height: 28 });
  expect(narrow.layout("id:de-narrow-item-domain")).toMatchObject({ x: 16, y: 214, width: 357, height: 76 });
  expect(narrow.layout("id:de-narrow-horizontal")).toMatchObject({ x: 16, y: 303, width: 358, height: 208 });
  expect(narrow.layout("id:de-narrow-horizontal-item-channel")).toMatchObject({ x: 16, y: 355, width: 357, height: 46 });
  expect(narrow.layout("id:de-narrow-horizontal-item-notes")).toMatchObject({ x: 16, y: 401, width: 357, height: 109 });
  expect(narrow.layout("id:de-narrow-horizontal-item-notes-label")).toMatchObject({ x: 37, y: 415, width: 142, height: 39 });
  expect(narrow.layout("id:de-narrow-horizontal-item-notes-value")).toMatchObject({ x: 195, y: 414, width: 158, height: 84 });
  await narrow.press("id:de-narrow-item-version-copy");
  await narrow.waitUntil(() => narrow.clipboardItem()?.text === "v3.4.2", { timeout: 2000 });
});
