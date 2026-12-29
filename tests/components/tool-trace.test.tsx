import { expect, open, test } from "nsh/test";
import { formatTraceDuration, traceJsonStringify } from "nsh-tone";

test("Tool trace helpers format durations and safely stringify payloads", () => {
  expect(formatTraceDuration(0)).toBe("0ms");
  expect(formatTraceDuration(-5)).toBe("0ms");
  expect(formatTraceDuration(Number.NaN)).toBe("0ms");
  expect(formatTraceDuration(Number.POSITIVE_INFINITY)).toBe("0ms");
  expect(formatTraceDuration(12.4)).toBe("12ms");
  expect(formatTraceDuration(12.6)).toBe("13ms");
  expect(formatTraceDuration(999)).toBe("999ms");
  expect(formatTraceDuration(1000)).toBe("1.0s");
  expect(formatTraceDuration(1450)).toBe("1.4s");
  expect(formatTraceDuration(12345)).toBe("12.3s");

  expect(traceJsonStringify(undefined)).toBe("");
  expect(traceJsonStringify({ a: 1 }, { space: 2 })).toBe("{\n  \"a\": 1\n}");
  expect(traceJsonStringify({ big: BigInt(42) })).toBe("{\"big\":\"42n\"}");
  const cyclic: Record<string, unknown> = { name: "loop" };
  cyclic.self = cyclic;
  expect(traceJsonStringify(cyclic)).toBe("{\"name\":\"loop\",\"self\":\"[Circular]\"}");
  expect(traceJsonStringify("abcdefghij", { maxChars: 5 })).toBe("\"abcd\n… (truncated)");
  expect(traceJsonStringify({ a: 1 }, { maxChars: 100 })).toBe("{\"a\":1}");
});

test("ToneToolTrace renders the trigger, summary, status glyphs, durations and diff", async () => {
  const app = await open("./entries/tool-trace.tsx", { colorScheme: "light", width: 900, height: 3000, platform: "linux" });
  await app.waitFor("text:6 steps", { timeout: 3000 });
  await app.wait(300);

  // Column and main trace: trigger row, indented ruled steps panel, step rows and diff.
  expect(app.layout("id:tt-column")).toMatchObject({ x: 20, width: 860 });
  expect(app.layout("id:tt-main")).toMatchObject({ x: 20, y: 64, width: 860, height: 367 });
  expect(app.layout("id:tt-main-trigger")).toMatchObject({ x: 20, y: 64, width: 860, height: 29 });
  const triggerStyle = app.viewStyle("id:tt-main-trigger")!;
  expect(triggerStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(triggerStyle.backgroundColor).toBeUndefined();
  expect(app.layout("id:tt-main-trigger-left")).toMatchObject({ x: 26, y: 68, width: 826, height: 21 });
  expect(app.layout("id:tt-main-trigger-icon")).toMatchObject({ x: 26, y: 72, width: 13, height: 13 });
  expect(app.layout("id:tt-main-trigger-title")).toMatchObject({ x: 47, y: 68, width: 54, height: 21 });
  expect(app.layout("id:tt-main-trigger-chevron")).toMatchObject({ x: 860, y: 72, width: 14, height: 14 });
  expect(app.layout("id:tt-main-steps")).toMatchObject({ x: 28, y: 97, width: 852, height: 334 });
  const stepsStyle = app.viewStyle("id:tt-main-steps")!;
  expect(stepsStyle.borderWidths).toEqual([0, 0, 0, 1]);
  expect(stepsStyle.borderColors![3]).toBe("#e8e8ebff");

  expect(app.layout("id:tt-main-step-read_file")).toMatchObject({ x: 45, y: 97, width: 835, height: 24 });
  expect(app.layout("id:tt-main-step-read_file-row")).toMatchObject({ x: 45, y: 97, width: 835, height: 24 });
  expect(app.viewStyle("id:tt-main-step-read_file-row")!.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.layout("id:tt-main-step-read_file-left")).toMatchObject({ x: 49, y: 99, width: 765, height: 20 });
  expect(app.layout("id:tt-main-step-read_file-status")).toMatchObject({ x: 49, y: 102, width: 14, height: 14 });
  expect(app.layout("id:tt-main-step-read_file-tool")).toMatchObject({ x: 71, y: 99, width: 65, height: 20 });
  expect(app.layout("id:tt-main-step-read_file-label")).toMatchObject({ x: 144, y: 99, width: 115, height: 20 });
  expect(app.layout("id:tt-main-step-read_file-right")).toMatchObject({ x: 822, y: 99, width: 54, height: 20 });
  expect(app.layout("id:tt-main-step-read_file-duration")).toMatchObject({ x: 822, y: 99, width: 36, height: 20 });
  expect(app.layout("id:tt-main-step-read_file-chevron")).toMatchObject({ x: 864, y: 103, width: 12, height: 12 });
  expect(app.layout("id:tt-main-step-count-row")).toMatchObject({ x: 45, y: 129, width: 835, height: 23 });
  expect(app.layout("id:tt-main-step-count-tool")).toMatchObject({ x: 71, y: 131, width: 65, height: 19 });
  expect(app.layout("id:tt-main-step-count-duration")).toMatchObject({ x: 829, y: 131, width: 29, height: 19 });
  expect(app.layout("id:tt-main-step-write-status-icon")).toMatchObject({ x: 50, y: 165, width: 13, height: 13 });
  expect(app.layout("id:tt-main-step-deploy-status-icon")).toMatchObject({ x: 46, y: 195, width: 12, height: 12 });
  expect(app.layout("id:tt-main-step-webhook-status-icon")).toMatchObject({ x: 50, y: 225, width: 12, height: 12 });
  expect(app.layout("id:tt-main-step-webhook-label")).toMatchObject({ x: 165, y: 221, width: 101, height: 20 });
  expect(app.layout("id:tt-main-step-apply_patch-diff")).toMatchObject({ x: 45, y: 276, width: 835, height: 155 });

  // Status glyphs: check for done, circle-alert error, clock pending, Canvas slash cancelled; no spinner without running.
  expect(app.shows("id:tt-main-step-read_file-status-icon")).toBe(true);
  expect(app.shows("id:tt-main-step-count-status-icon")).toBe(true);
  expect(app.shows("id:tt-main-step-write-status-icon")).toBe(true);
  expect(app.shows("id:tt-main-step-deploy-status-icon")).toBe(true);
  expect(app.shows("id:tt-main-step-webhook-status-icon")).toBe(true);
  expect(app.shows("id:tt-main-step-read_file-spinner")).toBe(false);

  // Typography: title 14/500 secondary, mono tool 13/500 muted, done label secondary, quiet labels muted, duration muted.
  const titleSpan = app.spanStyle("id:tt-main-trigger-title >> text:6 steps >> nth=0")!;
  expect(titleSpan.fontSize).toBe(14);
  expect(titleSpan.fontWeight).toBe(500);
  expect(titleSpan.lineHeight).toBe(21);
  expect(titleSpan.color).toBe("#323236ff");
  const toolSpan = app.spanStyle("id:tt-main-step-read_file-tool >> text:read_file >> nth=0")!;
  expect(toolSpan.fontSize).toBe(13);
  expect(toolSpan.fontWeight).toBe(500);
  expect(toolSpan.lineHeight).toBeCloseTo(19.5, 1);
  expect(toolSpan.color).toBe("#4c4c52ff");
  expect(toolSpan.fontFamily).toContain("monospace");
  const labelSpan = app.spanStyle("id:tt-main-step-read_file-label >> text:Read handbook.md >> nth=0")!;
  expect(labelSpan.fontSize).toBe(13);
  expect(labelSpan.fontWeight).toBe(400);
  expect(labelSpan.lineHeight).toBeCloseTo(19.5, 1);
  expect(labelSpan.color).toBe("#323236ff");
  const pendingSpan = app.spanStyle("id:tt-main-step-deploy-label >> text:Deploy to staging >> nth=0")!;
  expect(pendingSpan.color).toBe("#4c4c52ff");
  const cancelledSpan = app.spanStyle("id:tt-main-step-webhook-label >> text:Notify webhook >> nth=0")!;
  expect(cancelledSpan.color).toBe("#4c4c52ff");
  const durationSpan = app.spanStyle("id:tt-main-step-read_file-duration >> text:120ms >> nth=0")!;
  expect(durationSpan.fontSize).toBe(13);
  expect(durationSpan.fontWeight).toBe(400);
  expect(durationSpan.lineHeight).toBeCloseTo(19.5, 1);
  expect(durationSpan.color).toBe("#4c4c52ff");

  // Accessibility: disclosure buttons expose expanded; plain rows are not buttons; diff renders code + Copy.
  const rootAcc = app.accessibility("id:tt-main")!;
  expect(rootAcc.name).toContain("6 steps read_file Read handbook.md 120ms");
  expect(rootAcc.name).toContain("apply_patch Copy ## Migrate − Run tone upgrade + Run tone migrate Done");
  const triggerAcc = app.accessibility("id:tt-main-trigger")!;
  expect(triggerAcc.role).toBe("button");
  expect(triggerAcc.name).toBe("6 steps");
  expect(triggerAcc.expanded).toBe(true);
  const rowAcc = app.accessibility("id:tt-main-step-read_file-row")!;
  expect(rowAcc.role).toBe("button");
  expect(rowAcc.name).toBe("read_file Read handbook.md 120ms");
  expect(rowAcc.expanded).toBe(false);
  expect(app.accessibility("id:tt-main-step-count-row")!.name).toBe("sql.query Count active workspaces 1.4s");
  expect(app.accessibility("id:tt-main-step-deploy-row")!.role).toBeUndefined();
  expect(app.accessibility("id:tt-main-step-deploy-row")!.name).toBe("deploy Deploy to staging");
  expect(app.texts("id:tt-main-step-apply_patch-diff").join("|")).toContain("Run tone migrate");

  // Running trace: trigger shows the shimmering running label instead of the count, and a 14pt spinner.
  expect(app.layout("id:tt-running")).toMatchObject({ x: 20, y: 449, width: 860, height: 80 });
  expect(app.layout("id:tt-running-trigger")).toMatchObject({ x: 20, y: 449, width: 860, height: 29 });
  expect(app.layout("id:tt-running-trigger-shimmer")).toMatchObject({ x: 47, y: 453, width: 216, height: 21 });
  expect(app.shows("id:tt-running-trigger-title")).toBe(false);
  expect(app.shows("id:tt-running-trigger-shimmer")).toBe(true);
  expect(app.texts("id:tt-running-trigger-shimmer")).toEqual(["Searching docs for migration"]);
  const shimmerAcc = app.accessibility("id:tt-running-trigger-shimmer")!;
  expect(shimmerAcc.role).toBe("status");
  expect(shimmerAcc.name).toBe("Searching docs for migration");
  expect(app.layout("id:tt-running-step-lint")).toMatchObject({ x: 45, y: 482, width: 835, height: 20 });
  expect(app.layout("id:tt-running-step-lint-status-icon")).toMatchObject({ x: 46, y: 485, width: 13, height: 13 });
  expect(app.layout("id:tt-running-step-search_docs")).toMatchObject({ x: 45, y: 510, width: 835, height: 19 });
  expect(app.layout("id:tt-running-step-search_docs-status")).toMatchObject({ x: 45, y: 512, width: 14, height: 14 });
  expect(app.layout("id:tt-running-step-search_docs-spinner")).toMatchObject({ x: 45, y: 512, width: 14, height: 14 });
  expect(app.layout("id:tt-running-step-search_docs-tool")).toMatchObject({ x: 67, y: 510, width: 79, height: 19 });
  expect(app.layout("id:tt-running-step-search_docs-label")).toMatchObject({ x: 154, y: 510, width: 201, height: 19 });
  const runningLabelAcc = app.accessibility("id:tt-running-step-search_docs-label")!;
  expect(runningLabelAcc.role).toBe("status");
  expect(runningLabelAcc.name).toBe("Searching docs for migration");
  const runningTriggerAcc = app.accessibility("id:tt-running-trigger")!;
  expect(runningTriggerAcc.name).toBe("Searching docs for migration");
  expect(runningTriggerAcc.expanded).toBe(true);
  expect(app.texts("id:tt-log")).toEqual(["running running"]);

  // Collapsed trace: closed by default with its title, no steps in the tree.
  expect(app.layout("id:tt-collapsed")).toMatchObject({ x: 20, y: 547, width: 860, height: 29 });
  expect(app.layout("id:tt-collapsed-trigger")).toMatchObject({ x: 20, y: 547, width: 860, height: 29 });
  expect(app.layout("id:tt-collapsed-trigger-title")).toMatchObject({ x: 47, y: 551, width: 116, height: 21 });
  expect(app.shows("id:tt-collapsed-steps")).toBe(false);
  const collapsedAcc = app.accessibility("id:tt-collapsed-trigger")!;
  expect(collapsedAcc.name).toBe("Collapsed trace");
  expect(collapsedAcc.expanded).toBe(false);

  // Zh trace: default localized count title and root label.
  expect(app.layout("id:tt-zh")).toMatchObject({ x: 20, y: 594, width: 860, height: 57 });
  expect(app.layout("id:tt-zh-trigger-title")).toMatchObject({ x: 47, y: 598, width: 39, height: 21 });
  expect(app.texts("id:tt-zh-trigger-title")).toEqual(["1 个步骤"]);
  const zhAcc = app.accessibility("id:tt-zh")!;
  expect(zhAcc.label).toBe("工具调用");
  expect(zhAcc.name).toBe("工具调用");

  // Hover paints the trigger row with the hover token.
  await app.hover("id:tt-main-trigger");
  await app.waitUntil(() => app.viewStyle("id:tt-main-trigger")?.backgroundColor === "#09090b0a", { timeout: 2000 });
});

test("ToneToolTrace expands IO panels (with 160pt scroll clamp), toggles the trace and reacts to status changes", async () => {
  const app = await open("./entries/tool-trace.tsx", { colorScheme: "light", width: 900, height: 3000, platform: "linux" });
  await app.waitFor("text:6 steps", { timeout: 3000 });
  await app.wait(300);

  // Expand read_file: IO panel with formatted JSON input and raw string output.
  await app.press("id:tt-main-step-read_file-row");
  await app.waitFor("id:tt-main-step-read_file-io", { timeout: 2000 });
  expect(app.accessibility("id:tt-main-step-read_file-row")!.expanded).toBe(true);
  expect(app.layout("id:tt-main-step-read_file-io")).toMatchObject({ x: 45, y: 127, width: 835, height: 190 });
  expect(app.layout("id:tt-main-step-read_file-input")).toMatchObject({ x: 54, y: 136, width: 817, height: 92 });
  expect(app.layout("id:tt-main-step-read_file-input-label")).toMatchObject({ x: 54, y: 136, width: 817, height: 18 });
  expect(app.layout("id:tt-main-step-read_file-input-scroll")).toMatchObject({ x: 54, y: 158, width: 817, height: 70 });
  expect(app.layout("id:tt-main-step-read_file-input-code")).toMatchObject({ x: 62, y: 166, width: 801, height: 54 });
  expect(app.layout("id:tt-main-step-read_file-output")).toMatchObject({ x: 54, y: 234, width: 817, height: 74 });
  expect(app.layout("id:tt-main-step-read_file-output-code")).toMatchObject({ x: 62, y: 264, width: 801, height: 36 });
  expect(app.texts("id:tt-main-step-read_file-input-label")).toEqual(["Input"]);
  expect(app.texts("id:tt-main-step-read_file-output-label")).toEqual(["Output"]);
  expect(app.texts("id:tt-main-step-read_file-input-code")).toEqual(["{\n  \"path\": \"docs/handbook.md\"\n}"]);
  expect(app.texts("id:tt-main-step-read_file-output-code")).toEqual(["# Tone UI\nMigration guide"]);
  const ioLabel = app.spanStyle("id:tt-main-step-read_file-input-label >> text:Input >> nth=0")!;
  expect(ioLabel.fontSize).toBe(12);
  expect(ioLabel.fontWeight).toBe(500);
  expect(ioLabel.lineHeight).toBe(18);
  expect(ioLabel.color).toBe("#4c4c52ff");
  const ioCode = app.spanStyle("id:tt-main-step-read_file-input-code >> text:{ >> nth=0")!;
  expect(ioCode.fontSize).toBe(12);
  expect(ioCode.fontWeight).toBe(400);
  expect(ioCode.lineHeight).toBe(18);
  expect(ioCode.color).toBe("#323236ff");
  expect(ioCode.fontFamily).toContain("monospace");
  const ioPanel = app.viewStyle("id:tt-main-step-read_file-io")!;
  expect(ioPanel.backgroundColor).toBe("#fafafaff");
  expect(ioPanel.borderColors![0]).toBe("#09090b0e");
  expect(ioPanel.cornerRadii).toEqual([10, 10, 10, 10]);

  // Collapse read_file again: panel leaves the tree and the step returns to 24pt.
  await app.press("id:tt-main-step-read_file-row");
  await app.waitUntil(() => !app.shows("id:tt-main-step-read_file-io"), { timeout: 2000 });
  expect(app.accessibility("id:tt-main-step-read_file-row")!.expanded).toBe(false);
  expect(app.layout("id:tt-main-step-read_file")).toMatchObject({ x: 45, y: 97, width: 835, height: 24 });

  // Expand count: a 936pt code body clamps its scroll well to 160pt and clips the overflow.
  await app.press("id:tt-main-step-count-row");
  await app.waitFor("id:tt-main-step-count-io", { timeout: 2000 });
  expect(app.layout("id:tt-main-step-count-io")).toMatchObject({ x: 45, y: 158, width: 835, height: 200 });
  expect(app.layout("id:tt-main-step-count-output")).toMatchObject({ x: 54, y: 167, width: 817, height: 182 });
  expect(app.layout("id:tt-main-step-count-output-scroll")).toMatchObject({ x: 54, y: 189, width: 817, height: 160 });
  const countCode = app.layout("id:tt-main-step-count-output-code")!;
  expect(countCode).toMatchObject({ x: 62, y: 197, width: 801, height: 936 });
  expect(countCode.clipped).toBe(true);
  const countText = app.texts("id:tt-main-step-count-output-code")[0]!;
  expect(countText).toContain("\"workspace\": \"ws-1\"");
  expect(countText).toContain("\"active\": true");
  expect(countText.endsWith("\n}")).toBe(true);
  expect(countText.length).toBe(757);
  await app.press("id:tt-main-step-count-row");
  await app.waitUntil(() => !app.shows("id:tt-main-step-count-io"), { timeout: 2000 });

  // Diff code block keeps its 4 lines with added/removed highlights and a copy button.
  expect(app.layout("id:tt-main-step-apply_patch-diff")).toMatchObject({ x: 45, y: 276, width: 835, height: 155 });
  const diffText = app.texts("id:tt-main-step-apply_patch-diff").join("|");
  expect(diffText).toContain("## Migrate");
  expect(diffText).toContain("−Run tone upgrade");
  expect(diffText).toContain("+Run tone migrate");
  expect(app.accessibility("id:tt-main-step-apply_patch-diff")!.children!.some((c) => c.label === "Copy")).toBe(true);

  // Collapse and reopen the whole trace from its trigger.
  await app.press("id:tt-main-trigger");
  await app.waitUntil(() => !app.shows("id:tt-main-steps"), { timeout: 2000 });
  expect(app.accessibility("id:tt-main-trigger")!.expanded).toBe(false);
  await app.press("id:tt-main-trigger");
  await app.waitFor("id:tt-main-steps", { timeout: 2000 });
  expect(app.accessibility("id:tt-main-trigger")!.expanded).toBe(true);

  // Default-closed trace opens with its one step row.
  await app.press("id:tt-collapsed-trigger");
  await app.waitFor("id:tt-collapsed-steps", { timeout: 2000 });
  expect(app.layout("id:tt-collapsed")).toMatchObject({ x: 20, y: 547, width: 860, height: 53 });
  expect(app.layout("id:tt-collapsed-steps")).toMatchObject({ x: 28, y: 580, width: 852, height: 20 });
  expect(app.layout("id:tt-collapsed-step-cache")).toMatchObject({ x: 45, y: 580, width: 835, height: 20 });
  expect(app.layout("id:tt-collapsed-step-cache-row")).toMatchObject({ x: 45, y: 580, width: 835, height: 20 });
  expect(app.texts("id:tt-collapsed-step-cache-duration")).toEqual(["4ms"]);
  expect(app.accessibility("id:tt-collapsed-trigger")!.expanded).toBe(true);

  // Reactive status: running → done swaps the shimmer trigger for the count and spinner for check.
  await app.press("id:toggle-running");
  await app.waitUntil(() => app.texts("id:tt-log")[0] === "running done", { timeout: 2000 });
  expect(app.shows("id:tt-running-trigger-shimmer")).toBe(false);
  expect(app.shows("id:tt-running-trigger-title")).toBe(true);
  expect(app.texts("id:tt-running-trigger-title")).toEqual(["2 steps"]);
  expect(app.shows("id:tt-running-step-search_docs-spinner")).toBe(false);
  expect(app.shows("id:tt-running-step-search_docs-status-icon")).toBe(true);
  expect(app.accessibility("id:tt-running-trigger")!.name).toBe("2 steps");
  expect(app.accessibility("id:tt-running-step-search_docs-label")!.role).toBeUndefined();
  expect(app.texts("id:tt-running-step-search_docs-label")).toEqual(["Searching docs for migration"]);
  await app.press("id:toggle-running");
  await app.waitUntil(() => app.texts("id:tt-log")[0] === "running running", { timeout: 2000 });
  expect(app.shows("id:tt-running-trigger-shimmer")).toBe(true);
  expect(app.shows("id:tt-running-trigger-title")).toBe(false);
  expect(app.shows("id:tt-running-step-search_docs-spinner")).toBe(true);
  expect(app.shows("id:tt-running-step-search_docs-status-icon")).toBe(false);
});

test("ToneToolTrace localizes zh IO labels and follows dark tokens", async () => {
  const app = await open("./entries/tool-trace.tsx", { colorScheme: "light", width: 900, height: 3000, platform: "linux" });
  await app.waitFor("text:6 steps", { timeout: 3000 });
  await app.wait(300);

  // Zh trace: localized input/output labels and around the pretty JSON payload.
  await app.press("id:tt-zh-step-read-row");
  await app.waitFor("id:tt-zh-step-read-io", { timeout: 2000 });
  expect(app.texts("id:tt-zh-step-read-input-label")).toEqual(["输入"]);
  expect(app.texts("id:tt-zh-step-read-output-label")).toEqual(["输出"]);
  expect(app.texts("id:tt-zh-step-read-input-code")).toEqual(["{\n  \"path\": \"docs/release.md\"\n}"]);
  expect(app.texts("id:tt-zh-step-read-output-code")).toEqual(["ok"]);
  expect(app.accessibility("id:tt-zh-step-read-row")!.name).toBe("read_file 读取发布说明 12ms");

  // Expand read_file too so the IO panel tokens can be checked in both schemes.
  await app.press("id:tt-main-step-read_file-row");
  await app.waitFor("id:tt-main-step-read_file-io", { timeout: 2000 });
  expect(app.spanStyle("id:tt-main-step-read_file-label >> text:Read handbook.md >> nth=0")!.color).toBe("#323236ff");
  expect(app.spanStyle("id:tt-main-step-deploy-label >> text:Deploy to staging >> nth=0")!.color).toBe("#4c4c52ff");
  expect(app.spanStyle("id:tt-main-trigger-title >> text:6 steps >> nth=0")!.color).toBe("#323236ff");

  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:tt-main-step-read_file-io")?.backgroundColor === "#121213ff", { timeout: 2000 });
  const steps = app.viewStyle("id:tt-main-steps")!;
  expect(steps.borderWidths).toEqual([0, 0, 0, 1]);
  expect(steps.borderColors![3]).toBe("#262629ff");
  const io = app.viewStyle("id:tt-main-step-read_file-io")!;
  expect(io.borderColors![0]).toBe("#ffffff0f");
  expect(io.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.spanStyle("id:tt-main-step-read_file-tool >> text:read_file >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:tt-main-step-read_file-duration >> text:120ms >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:tt-main-step-read_file-input-label >> text:Input >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:tt-main-step-read_file-input-code >> text:{ >> nth=0")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:tt-main-step-read_file-label >> text:Read handbook.md >> nth=0")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:tt-main-step-deploy-label >> text:Deploy to staging >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:tt-main-trigger-title >> text:6 steps >> nth=0")!.color).toBe("#d4d4d8ff");

  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:tt-main-step-read_file-io")?.backgroundColor === "#fafafaff", { timeout: 2000 });
  expect(app.viewStyle("id:tt-main-steps")!.borderColors![3]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:tt-main-step-read_file-io")!.borderColors![0]).toBe("#09090b0e");
  expect(app.spanStyle("id:tt-main-trigger-title >> text:6 steps >> nth=0")!.color).toBe("#323236ff");
});
