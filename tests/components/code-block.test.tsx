import { expect, open, test } from "nsh/test";

async function boot(colorScheme: "light" | "dark" = "light", width = 760, height = 3000) {
  const app = await open("./entries/code-block.tsx", { colorScheme, width, height, platform: "linux" });
  await app.waitFor("text:Code block fixtures", { timeout: 5000 });
  return app;
}

test("ToneCodeBlock styles the surface, header, line numbers and syntax tokens", async () => {
  const app = await boot();
  await app.wait(200);
  // Surface: tone-bg-subtle, 1pt tone-border, 22pt continuous corners.
  const surface = app.viewStyle("id:cb-main")!;
  expect(surface.backgroundColor).toBe("#fafafaff");
  expect(surface.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(surface.borderWidths).toEqual([1, 1, 1, 1]);
  expect(surface.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.layout("id:cb-main")!.width).toBe(680);
  // Tablist roles and heraldic selected state.
  const tablist = app.accessibility("role:tablist[Code tabs]")!;
  expect(tablist.role).toBe("tablist");
  expect(app.accessibility("id:cb-main-tab-tsx")!.role).toBe("tab");
  expect(app.accessibility("id:cb-main-tab-tsx")!.selected).toBe(true);
  expect(app.accessibility("id:cb-main-tab-css")!.selected).toBe(false);
  // Line numbers: 12 lines, 1-based, mono 12pt ink-faint.
  expect(app.texts("id:cb-main-lineno-0")[0]).toBe("1");
  expect(app.texts("id:cb-main-lineno-11")[0]).toBe("12");
  const lineno = app.spanStyle("id:cb-main-line-0 >> text:1")!;
  expect(lineno.fontSize).toBe(12);
  expect(lineno.color).toBe("#5e5e65ff");
  // Code line text reconstructs the source exactly.
  expect(app.texts("id:cb-main-code-0").join("")).toBe('import { useState } from "react";');
  expect(app.texts("id:cb-main-code-6").join("")).toBe('    <View className="card" onPress={() => setCount(count + 1)}>');
  // Syntax token colours: keyword ai-ink, comment ink-faint italic, string success-ink, number warning-ink, function info-ink.
  expect(app.spanStyle("id:cb-colors-code-0 >> text:const")!.color).toBe("#524ec2ff");
  expect(app.spanStyle("id:cb-colors-code-0 >> text:42")!.color).toBe("#8a4f00ff");
  expect(app.spanStyle("id:cb-colors-code-1 >> text:greet")!.color).toBe("#1d5796ff");
  expect(app.spanStyle("id:cb-colors-code-2 >> text:return")!.color).toBe("#524ec2ff");
  expect(app.spanStyle("id:cb-colors-code-2 >> text:hi")!.color).toBe("#156f57ff");
  // Punctuation muted.
  expect(app.spanStyle("id:cb-colors-code-0 >> text:;")!.color).toBe("#4c4c52ff");
  // Comment token style on line 2 of the main tab.
  expect(app.spanStyle("id:cb-main-code-2 >> text:Primary")!.color).toBe("#5e5e65ff");
  // Hiasty line: accent-soft fill and accent left border on line 4.
  const highlighted = app.viewStyle("id:cb-main-line-3")!;
  expect(highlighted.backgroundColor).toBe("#f4f4f5ff");
  expect(highlighted.borderColors?.[3]).toBe("#09090bff");
  // Added/removed lines use success/danger fills, bars and diff gutter glyphs.
  const added = app.viewStyle("id:cb-main-line-8")!;
  expect(added.backgroundColor).toBe("#eef8f3ff");
  expect(added.borderColors?.[3]).toBe("#1a7e64ff");
  expect(app.texts("id:cb-main-diff-8")[0]).toBe("+");
  const removed = app.viewStyle("id:cb-main-line-7")!;
  expect(removed.backgroundColor).toBe("#fdf1f2ff");
  expect(removed.borderColors?.[3]).toBe("#ce2d32ff");
  expect(app.texts("id:cb-main-diff-7")[0]).toBe("−");
  // Header actions: wrap toggle and copy button.
  expect(app.shows("id:cb-main-wrap")).toBe(true);
  expect(app.shows("id:cb-main-copy")).toBe(true);
  expect(app.accessibility("id:cb-main-wrap")!.selected).toBe(false);
  // Dark scheme flips theme tokens live.
  await app.press("id:cb-toggle-scheme");
  await app.wait(180);
  expect(app.viewStyle("id:cb-main")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:cb-main")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("id:cb-colors-code-0 >> text:const")!.color).toBe("#b1a9ffff");
  expect(app.viewStyle("id:cb-main-line-3")!.backgroundColor).toBe("#fafafa1a");
  await app.press("id:cb-toggle-scheme");
  await app.wait(180);
  expect(app.spanStyle("id:cb-colors-code-0 >> text:const")!.color).toBe("#524ec2ff");
});

test("ToneCodeBlock tabs switch code and language, with roving keyboard navigation", async () => {
  const app = await boot();
  await app.wait(200);
  expect(app.shows("id:cb-main-panel")).toBe(true);
  expect(app.texts("id:cb-main-code-0").join("")).toBe('import { useState } from "react";');
  // Click CSS tab: label panel and lines change; CSS tokens (property, hex constant, comment).
  await app.press("id:cb-main-tab-css");
  await app.wait(120);
  expect(app.accessibility("id:cb-main-tab-css")!.selected).toBe(true);
  expect(app.accessibility("id:cb-main-tab-tsx")!.selected).toBe(false);
  expect(app.texts("id:cb-main-code-0").join("")).toBe("/* Tone tokens */");
  expect(app.texts("id:cb-main-code-2").join("")).toBe("  --radius: 22px;");
  expect(app.spanStyle("id:cb-main-code-2 >> text:--radius")!.color).toBe("#1d5796ff");
  expect(app.spanStyle("id:cb-main-code-2 >> text:22px")!.color).toBe("#8a4f00ff");
  expect(app.spanStyle("id:cb-main-code-3 >> text:--ink")!.color).toBe("#1d5796ff");
  // Copy takes the active tab's source.
  await app.press("id:cb-main-copy");
  await app.waitUntil(() => (app.clipboardItem()?.text ?? "").startsWith("/* Tone tokens */"), { timeout: 3000 });
  await app.press("id:cb-main-tab-json");
  await app.wait(120);
  expect(app.texts("id:cb-main-code-1").join("")).toBe('  "name": "tone",');
  await app.press("id:cb-main-copy");
  await app.waitUntil(() => (app.clipboardItem()?.text ?? "").startsWith('  "name": "tone"') || (app.clipboardItem()?.text ?? "").startsWith("{"), { timeout: 3000 });
  expect(app.spanStyle("id:cb-main-code-1 >> text:name")!.color).toBe("#1d5796ff");
  // Keyboard: End moves to last tab, Home to first, ArrowRight cycles.
  await app.press("id:cb-main-tab-json");
  await app.wait(120);
  await app.keyboard.press("home");
  await app.wait(120);
  expect(app.accessibility("id:cb-main-tab-tsx")!.selected).toBe(true);
  await app.keyboard.press("end");
  await app.wait(120);
  expect(app.accessibility("id:cb-main-tab-json")!.selected).toBe(true);
  await app.keyboard.press("right");
  await app.wait(120);
  expect(app.accessibility("id:cb-main-tab-tsx")!.selected).toBe(true);
  await app.keyboard.press("left");
  await app.wait(120);
  expect(app.accessibility("id:cb-main-tab-json")!.selected).toBe(true);
});

test("ToneCodeBlock starting line, inline diff lines, diff languages and plain mode", async () => {
  const app = await boot();
  await app.wait(200);
  // startingLineNumber offsets displayed numbers; highlightLines are file line numbers.
  expect(app.texts("id:cb-start-lineno-0")[0]).toBe("10");
  expect(app.texts("id:cb-start-lineno-2")[0]).toBe("12");
  expect(app.viewStyle("id:cb-start-line-1")!.backgroundColor).toBe("#f4f4f5ff");
  expect(app.viewStyle("id:cb-start-line-3")).toBeFalsy();
  // Inline added/removed/highlighted lines with diff gutter.
  expect(app.texts("id:cb-lines-diff-0")[0]).toBe(" ");
  expect(app.texts("id:cb-lines-diff-1")[0]).toBe("+");
  expect(app.texts("id:cb-lines-diff-3")[0]).toBe("−");
  expect(app.viewStyle("id:cb-lines-line-1")!.backgroundColor).toBe("#eef8f3ff");
  expect(app.viewStyle("id:cb-lines-line-2")!.backgroundColor).toBe("#f4f4f5ff");
  expect(app.viewStyle("id:cb-lines-line-3")!.backgroundColor).toBe("#fdf1f2ff");
  // Diff language: hunk meta, add/remove signs and fills.
  expect(app.texts("id:cb-diff-code-0")[0]).toBe("@@ -1,2 +1,2 @@");
  expect(app.spanStyle("id:cb-diff-code-0 >> text:@@ -1,2 +1,2 @@ >> nth=0")!.color).toBe("#524ec2ff");
  expect(app.spanStyle("id:cb-diff-code-1 >> text:-")!.color).toBe("#bf2328ff");
  expect(app.spanStyle("id:cb-diff-code-2 >> text:+")!.color).toBe("#156f57ff");
  expect(app.viewStyle("id:cb-diff-line-1")!.backgroundColor).toBe("#fdf1f2ff");
  expect(app.viewStyle("id:cb-diff-line-2")!.backgroundColor).toBe("#eef8f3ff");
  expect(app.texts("id:cb-diff-diff-2")[0]).toBe("+");
  // Plain mode: no line numbers, no highlight, no wrap/copy actions, label text.
  expect(app.shows("id:cb-plain-lineno-0")).toBe(false);
  expect(app.shows("id:cb-plain-wrap")).toBe(false);
  expect(app.shows("id:cb-plain-copy")).toBe(false);
  expect(app.texts("id:cb-plain-code-0").join("")).toBe("plain notes");
  expect(app.texts("id:cb-plain-label")[0]).toBe("notes.txt");
  expect(app.spanStyle("id:cb-plain-code-0 >> text:plain")!.color).toBe("#09090bff");
});

test("ToneCodeBlock toggles soft wrapping and updates line layout", async () => {
  const app = await boot();
  await app.wait(200);
  expect(app.accessibility("id:cb-wrap-wrap")!.selected).toBe(true);
  const wrappedLayout = app.layout("id:cb-wrap-code-0")!;
  expect(wrappedLayout.height).toBeGreaterThan(30);
  expect(wrappedLayout.width).toBeLessThan(640);
  await app.press("id:cb-wrap-wrap");
  await app.wait(150);
  expect(app.accessibility("id:cb-wrap-wrap")!.selected).toBe(false);
  const nowrapLayout = app.layout("id:cb-wrap-code-0")!;
  expect(nowrapLayout.height).toBe(22);
  expect(nowrapLayout.width).toBeGreaterThan(640);
  // Toggling back wraps again.
  await app.press("id:cb-wrap-wrap");
  await app.wait(150);
  expect(app.accessibility("id:cb-wrap-wrap")!.selected).toBe(true);
  expect(app.layout("id:cb-wrap-code-0")!.height).toBeGreaterThan(30);
});

test("ToneCodeBlock collapses long snippets behind a scrim and expand bar", async () => {
  const app = await boot();
  await app.wait(200);
  // Only maxVisibleLines lines render while collapsed.
  expect(app.shows("id:cb-collapse-line-5")).toBe(true);
  expect(app.shows("id:cb-collapse-line-6")).toBe(false);
  expect(app.shows("id:cb-collapse-scrim")).toBe(true);
  const bar = app.accessibility("id:cb-collapse-collapse")!;
  expect(bar.role).toBe("button");
  expect(bar.expanded).toBe(false);
  expect(app.texts().join("|")).toContain("Show all 20 lines");
  // Expand shows every line and hides the scrim; the bar reports expanded.
  await app.press("id:cb-collapse-collapse");
  await app.wait(150);
  expect(app.shows("id:cb-collapse-line-19")).toBe(true);
  expect(app.shows("id:cb-collapse-scrim")).toBe(false);
  expect(app.accessibility("id:cb-collapse-collapse")!.expanded).toBe(true);
  expect(app.texts().join("|")).toContain("Collapse code");
  // Collapse again hides overflow lines.
  await app.press("id:cb-collapse-collapse");
  await app.wait(150);
  expect(app.shows("id:cb-collapse-line-6")).toBe(false);
  expect(app.texts().join("|")).toContain("Show all 20 lines");
  // maxHeight renders vertical + horizontal scrolls with the outer max height.
  expect(app.layout("id:cb-height-vscroll")!.height).toBe(132);
  expect(app.shows("id:cb-height-scroll")).toBe(true);
  // Chinese locale labels for wrap, copy and collapse bar.
  expect(app.texts("id:cb-zh-wrap").join("")).toContain("换行");
  expect(app.texts("id:cb-zh-copy").join("")).toContain("复制");
  expect(app.texts().join("|")).toContain("展开全部 20 行");
});


test("ToneCodeBlock code text is selectable and copies the selected text", async () => {
  const app = await boot();
  await app.wait(200);
  expect(app.shows("id:cb-plain-code-region")).toBe(true);
  await app.drag("id:cb-plain-code-0", { x: 40, y: 0 });
  await app.wait(150);
  await app.keyboard.press("mod+c");
  await app.wait(150);
  const copied = app.clipboard() ?? "";
  expect(copied.length).toBeGreaterThan(0);
  expect("plain notes".includes(copied)).toBe(true);
});
