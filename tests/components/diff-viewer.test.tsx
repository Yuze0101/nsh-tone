import { expect, open, test } from "nsh/test";
import {
  DIFF_VIEWER_ACTION_GAP,
  DIFF_VIEWER_CONTEXT_KEEP,
  DIFF_VIEWER_DECISION_GAP,
  DIFF_VIEWER_DEFAULT_COLLAPSE_THRESHOLD,
  DIFF_VIEWER_DEFAULT_CONTEXT,
  DIFF_VIEWER_EXPAND_GAP,
  DIFF_VIEWER_EXPAND_PAD_X,
  DIFF_VIEWER_EXPAND_PAD_Y,
  DIFF_VIEWER_GUTTER_PAD_END,
  DIFF_VIEWER_GUTTER_WIDTH_SPLIT,
  DIFF_VIEWER_GUTTER_WIDTH_UNIFIED,
  DIFF_VIEWER_HEADER_GAP,
  DIFF_VIEWER_HEADER_PAD_X,
  DIFF_VIEWER_HEADER_PAD_Y,
  DIFF_VIEWER_HIDE_MIN,
  DIFF_VIEWER_LINE_DIFF_MAX_CELLS,
  DIFF_VIEWER_LINE_HEIGHT,
  DIFF_VIEWER_LINE_PAD_X,
  DIFF_VIEWER_LINE_PAD_Y,
  DIFF_VIEWER_MIN_WIDTH_SPLIT,
  DIFF_VIEWER_MIN_WIDTH_UNIFIED,
  DIFF_VIEWER_REJECTED_OPACITY,
  DIFF_VIEWER_SIGN_WIDTH_SPLIT,
  DIFF_VIEWER_SIGN_WIDTH_UNIFIED,
  DIFF_VIEWER_SINGLE_FILE_ID,
  DIFF_VIEWER_STATS_GAP,
  DIFF_VIEWER_TABS_PAD_X,
  DIFF_VIEWER_TABS_PAD_Y,
  DIFF_VIEWER_TOOLBAR_PAD_X,
  DIFF_VIEWER_TOOLBAR_PAD_Y,
  DIFF_VIEWER_TOUCH_MIN_HEIGHT,
  DIFF_VIEWER_WORD_HIGHLIGHT_ALPHA,
  DIFF_VIEWER_WORD_MAX_PAIR_LENGTH,
  DIFF_VIEWER_WORD_PAD_X,
  alphaOf,
  buildSplitDiffRows,
  buildUnifiedDiffEntries,
  computeDiffInlineMap,
  computeDiffWordPair,
  countPendingDiffHunks,
  countToneDiffStats,
  createToneDiffHunks,
  diffCollapseRunIndex,
  diffDecisionKey,
  diffViewerLook,
  formatDiffExpandHidden,
  formatDiffFileTabLabel,
  resolveDiffDecisionValue,
  resolveDiffHunkDecision,
  resolveDiffViewMode,
  resolveDiffViewerCopy,
  shortDiffFileName,
  toneColor,
} from "nsh-tone";
import type { ToneDiffHunk, ToneDiffLine } from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;

const MAIN_HUNK: ToneDiffHunk = {
  id: "h1",
  header: "@@ -12,4 +12,5 @@",
  lines: [
    { kind: "context", oldLine: 12, newLine: 12, content: "export const syncPolicy = {" },
    { kind: "del", oldLine: 13, content: "  pageCap: 50," },
    { kind: "add", newLine: 13, content: "  pageCap: 100," },
    { kind: "add", newLine: 14, content: "  reconnectDebounceSec: 90," },
    { kind: "context", oldLine: 14, newLine: 15, content: "};" },
  ],
};

const FOLD_LINES: ToneDiffLine[] = [
  { kind: "del", oldLine: 1, content: "const cap = 50;" },
  { kind: "add", newLine: 1, content: "const cap = 100;" },
  { kind: "context", oldLine: 2, newLine: 2, content: "const line2 = 2;" },
  { kind: "context", oldLine: 3, newLine: 3, content: "const line3 = 3;" },
  { kind: "context", oldLine: 4, newLine: 4, content: "const line4 = 4;" },
  { kind: "context", oldLine: 5, newLine: 5, content: "const line5 = 5;" },
  { kind: "context", oldLine: 6, newLine: 6, content: "const line6 = 6;" },
  { kind: "context", oldLine: 7, newLine: 7, content: "const line7 = 7;" },
  { kind: "context", oldLine: 8, newLine: 8, content: "const line8 = 8;" },
  { kind: "context", oldLine: 9, newLine: 9, content: "const line9 = 9;" },
  { kind: "context", oldLine: 10, newLine: 10, content: "const line10 = 10;" },
  { kind: "context", oldLine: 11, newLine: 11, content: "const line11 = 11;" },
  { kind: "add", newLine: 12, content: "const debounce = 90;" },
];

test("diff viewer foundation: constants, copy, hunk generation, word diff, folding and look styles", () => {
  // Constants.
  expect(DIFF_VIEWER_DEFAULT_COLLAPSE_THRESHOLD).toBe(6);
  expect(DIFF_VIEWER_DEFAULT_CONTEXT).toBe(3);
  expect(DIFF_VIEWER_SINGLE_FILE_ID).toBe("__single__");
  expect(DIFF_VIEWER_LINE_DIFF_MAX_CELLS).toBe(1_000_000);
  expect(DIFF_VIEWER_WORD_MAX_PAIR_LENGTH).toBe(2_000);
  expect(DIFF_VIEWER_CONTEXT_KEEP).toBe(2);
  expect(DIFF_VIEWER_HIDE_MIN).toBe(2);
  expect(DIFF_VIEWER_MIN_WIDTH_UNIFIED).toBe(460);
  expect(DIFF_VIEWER_MIN_WIDTH_SPLIT).toBe(640);
  expect(DIFF_VIEWER_LINE_HEIGHT).toBe(20);
  expect(DIFF_VIEWER_LINE_PAD_X).toBe(8);
  expect(DIFF_VIEWER_LINE_PAD_Y).toBe(2);
  expect(DIFF_VIEWER_GUTTER_WIDTH_UNIFIED).toBe(40);
  expect(DIFF_VIEWER_SIGN_WIDTH_UNIFIED).toBe(18);
  expect(DIFF_VIEWER_GUTTER_WIDTH_SPLIT).toBe(36);
  expect(DIFF_VIEWER_SIGN_WIDTH_SPLIT).toBe(16);
  expect(DIFF_VIEWER_GUTTER_PAD_END).toBe(8);
  expect(DIFF_VIEWER_HEADER_PAD_X).toBe(14);
  expect(DIFF_VIEWER_HEADER_PAD_Y).toBe(10);
  expect(DIFF_VIEWER_TOOLBAR_PAD_X).toBe(14);
  expect(DIFF_VIEWER_TOOLBAR_PAD_Y).toBe(6);
  expect(DIFF_VIEWER_TABS_PAD_X).toBe(10);
  expect(DIFF_VIEWER_TABS_PAD_Y).toBe(6);
  expect(DIFF_VIEWER_HEADER_GAP).toBe(8);
  expect(DIFF_VIEWER_ACTION_GAP).toBe(6);
  expect(DIFF_VIEWER_DECISION_GAP).toBe(8);
  expect(DIFF_VIEWER_STATS_GAP).toBe(6);
  expect(DIFF_VIEWER_EXPAND_PAD_X).toBe(12);
  expect(DIFF_VIEWER_EXPAND_PAD_Y).toBe(4);
  expect(DIFF_VIEWER_EXPAND_GAP).toBe(6);
  expect(DIFF_VIEWER_TOUCH_MIN_HEIGHT).toBe(44);
  expect(DIFF_VIEWER_REJECTED_OPACITY).toBe(0.52);
  expect(DIFF_VIEWER_WORD_HIGHLIGHT_ALPHA).toBe(0.24);
  expect(DIFF_VIEWER_WORD_PAD_X).toBe(2);

  // Mode / decision resolution and copy.
  expect(resolveDiffViewMode()).toBe("unified");
  expect(resolveDiffViewMode("split")).toBe("split");
  expect(resolveDiffViewMode("unified")).toBe("unified");
  expect(resolveDiffViewMode("bogus")).toBe("unified");
  expect(resolveDiffViewMode("bogus", "split")).toBe("split");
  expect(resolveDiffViewMode(null, "split")).toBe("split");
  expect(resolveDiffDecisionValue()).toBe("pending");
  expect(resolveDiffDecisionValue("accepted")).toBe("accepted");
  expect(resolveDiffDecisionValue("rejected")).toBe("rejected");
  expect(resolveDiffDecisionValue("bogus")).toBe("pending");
  expect(resolveDiffViewerCopy()).toEqual({
    acceptAll: "Accept all",
    reject: "Reject",
    accept: "Accept",
    accepted: "Accepted",
    rejected: "Rejected",
    undo: "Undo",
    expandBefore: "Expand ",
    expandAfter: " hidden lines",
    changedFiles: "Changed files",
    viewModeAria: "Diff view mode",
    modeUnified: "Unified",
    modeSplit: "Side-by-Side",
  });
  expect(resolveDiffViewerCopy("en")).toEqual(resolveDiffViewerCopy());
  expect(resolveDiffViewerCopy("zh")).toEqual({
    acceptAll: "全部接受",
    reject: "拒绝",
    accept: "接受",
    accepted: "已接受",
    rejected: "已拒绝",
    undo: "撤销",
    expandBefore: "展开隐藏的 ",
    expandAfter: " 行上下文",
    changedFiles: "变更文件列表",
    viewModeAria: "Diff view mode",
    modeUnified: "Unified",
    modeSplit: "Side-by-Side",
  });
  expect(resolveDiffViewerCopy("zh-CN").changedFiles).toBe("变更文件列表");
  expect(formatDiffExpandHidden(6, "en")).toBe("Expand 6 hidden lines");
  expect(formatDiffExpandHidden(10, "zh-CN")).toBe("展开隐藏的 10 行上下文");
  expect(formatDiffExpandHidden(2)).toBe("Expand 2 hidden lines");

  // Naming / keys / stats.
  expect(shortDiffFileName("sync/reconnect-policy.ts")).toBe("reconnect-policy.ts");
  expect(shortDiffFileName("plain.ts")).toBe("plain.ts");
  expect(formatDiffFileTabLabel("src/config/sync.ts", { adds: 2, dels: 1 })).toBe("sync.ts +2 -1");
  expect(formatDiffFileTabLabel("src/utils/retry.ts", { adds: 0, dels: 0 })).toBe("retry.ts +0 -0");
  expect(diffDecisionKey("cfg", "h1")).toBe("cfg::h1");
  expect(diffCollapseRunIndex("cfg::h-ctx::ctx::2")).toBe("2");
  expect(diffCollapseRunIndex("solo")).toBe("solo");
  expect(countToneDiffStats(MAIN_HUNK.lines ? [MAIN_HUNK] : [])).toEqual({ adds: 2, dels: 1 });
  expect(countToneDiffStats(FOLD_LINES.length ? [{ id: "f", header: "@@", lines: FOLD_LINES }] : [])).toEqual({
    adds: 2,
    dels: 1,
  });
  expect(countToneDiffStats([])).toEqual({ adds: 0, dels: 0 });
  const decisions: Record<string, "pending" | "accepted" | "rejected"> = { "cfg::h1": "accepted" };
  expect(resolveDiffHunkDecision(MAIN_HUNK, decisions, "cfg::h1")).toBe("accepted");
  expect(resolveDiffHunkDecision({ ...MAIN_HUNK, decision: "rejected" }, decisions, "cfg::h1")).toBe("rejected");
  expect(resolveDiffHunkDecision(MAIN_HUNK, decisions, "cfg::missing")).toBe("pending");
  expect(
    resolveDiffHunkDecision(
      { ...MAIN_HUNK, decision: "bogus" as unknown as "accepted" },
      decisions,
      "cfg::h1",
    ),
  ).toBe("pending");
  expect(countPendingDiffHunks([MAIN_HUNK, { ...MAIN_HUNK, id: "h2" }], decisions, "cfg")).toBe(1);
  expect(countPendingDiffHunks([MAIN_HUNK], {}, "cfg")).toBe(1);
  expect(
    countPendingDiffHunks([{ ...MAIN_HUNK, decision: "rejected" }, { ...MAIN_HUNK, id: "h2", decision: "accepted" }], {}, "cfg"),
  ).toBe(0);

  // Hunk generation: matches jsdiff structuredPatch grouping, headers, numbering and edge cases.
  expect(createToneDiffHunks("", "")).toEqual([]);
  expect(createToneDiffHunks("a\nb\n", "a\nb\n")).toEqual([]);
  expect(
    createToneDiffHunks(
      "export const syncPolicy = {\n  pageCap: 50,\n};\n",
      "export const syncPolicy = {\n  pageCap: 100,\n  reconnectDebounceSec: 90,\n};\n",
    ),
  ).toEqual([
    {
      id: "hunk-1",
      header: "@@ -1,3 +1,4 @@",
      lines: [
        { kind: "context", oldLine: 1, newLine: 1, content: "export const syncPolicy = {" },
        { kind: "del", oldLine: 2, content: "  pageCap: 50," },
        { kind: "add", newLine: 2, content: "  pageCap: 100," },
        { kind: "add", newLine: 3, content: "  reconnectDebounceSec: 90," },
        { kind: "context", oldLine: 3, newLine: 4, content: "};" },
      ],
    },
  ]);
  // Missing trailing newlines skip jsdiff's "\ No newline at end of file" marker lines.
  expect(createToneDiffHunks("a\nb\nc", "a\nb\nc\nd")).toEqual([
    {
      id: "hunk-1",
      header: "@@ -1,3 +1,4 @@",
      lines: [
        { kind: "context", oldLine: 1, newLine: 1, content: "a" },
        { kind: "context", oldLine: 2, newLine: 2, content: "b" },
        { kind: "del", oldLine: 3, content: "c" },
        { kind: "add", newLine: 3, content: "c" },
        { kind: "add", newLine: 4, content: "d" },
      ],
    },
  ]);
  // CRLF lines keep their carriage return like jsdiff's splitLines.
  expect(createToneDiffHunks("x = 1\r\ny = 2\r\n", "x = 1\r\ny = 3\r\n")).toEqual([
    {
      id: "hunk-1",
      header: "@@ -1,2 +1,2 @@",
      lines: [
        { kind: "context", oldLine: 1, newLine: 1, content: "x = 1\r" },
        { kind: "del", oldLine: 2, content: "y = 2\r" },
        { kind: "add", newLine: 2, content: "y = 3\r" },
      ],
    },
  ]);
  // Whole-file add / remove keep jsdiff's 0-line counts and 1-based starts.
  expect(createToneDiffHunks("", "a\nb\n")).toEqual([
    {
      id: "hunk-1",
      header: "@@ -1,0 +1,2 @@",
      lines: [
        { kind: "add", newLine: 1, content: "a" },
        { kind: "add", newLine: 2, content: "b" },
      ],
    },
  ]);
  expect(createToneDiffHunks("a\nb\n", "")).toEqual([
    {
      id: "hunk-1",
      header: "@@ -1,2 +1,0 @@",
      lines: [
        { kind: "del", oldLine: 1, content: "a" },
        { kind: "del", oldLine: 2, content: "b" },
      ],
    },
  ]);
  // Custom context sizes (1 and 0).
  expect(createToneDiffHunks("1\n2\n3\n4\n5\n6\n7\n8\n9\n", "1\n2\n3\n4\nX\n6\n7\n8\n9\n", { context: 1 })).toEqual([
    {
      id: "hunk-1",
      header: "@@ -4,3 +4,3 @@",
      lines: [
        { kind: "context", oldLine: 4, newLine: 4, content: "4" },
        { kind: "del", oldLine: 5, content: "5" },
        { kind: "add", newLine: 5, content: "X" },
        { kind: "context", oldLine: 6, newLine: 6, content: "6" },
      ],
    },
  ]);
  expect(createToneDiffHunks("a\nb\nc\n", "a\nX\nc\n", { context: 0 })).toEqual([
    {
      id: "hunk-1",
      header: "@@ -2,1 +2,1 @@",
      lines: [
        { kind: "del", oldLine: 2, content: "b" },
        { kind: "add", newLine: 2, content: "X" },
      ],
    },
  ]);
  // Two distant changes yield two numbered hunks (merged and joined context runs).
  const sixteen = "1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n11\n12\n13\n14\n15\n16\n";
  const sixteenEdited = "1\n2\n3\n4\nX\n6\n7\n8\n9\n10\n11\n12\n13\nY\n15\n16\n";
  const multi = createToneDiffHunks(sixteen, sixteenEdited);
  expect(multi.length).toBe(2);
  expect(multi[0]!.id).toBe("hunk-1");
  expect(multi[0]!.header).toBe("@@ -2,7 +2,7 @@");
  expect(multi[1]!.id).toBe("hunk-2");
  expect(multi[1]!.header).toBe("@@ -11,6 +11,6 @@");
  expect(multi[0]!.lines.map((l) => l.kind)).toEqual([
    "context",
    "context",
    "context",
    "del",
    "add",
    "context",
    "context",
    "context",
  ]);
  expect(multi[0]!.lines[0]).toEqual({ kind: "context", oldLine: 2, newLine: 2, content: "2" });
  expect(multi[1]!.lines[0]).toEqual({ kind: "context", oldLine: 11, newLine: 11, content: "11" });
  // Two changes separated by only 4 context lines join into one hunk.
  const joined = createToneDiffHunks(
    "1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n",
    "1\nX\n3\n4\n5\n6\n7\n8\nY\n10\n",
  );
  expect(joined.length).toBe(1);
  expect(joined[0]!.header).toBe("@@ -1,10 +1,10 @@");

  // Word pairs share only non-whitespace equal tokens; otherwise no highlighting.
  expect(computeDiffWordPair("same", "same")).toEqual({
    oldSegs: [{ text: "same", changed: false }],
    newSegs: [{ text: "same", changed: false }],
  });
  expect(computeDiffWordPair("pageCap: 50", "pageCap: 100")).toEqual({
    oldSegs: [
      { text: "pageCap: ", changed: false },
      { text: "50", changed: true },
    ],
    newSegs: [
      { text: "pageCap: ", changed: false },
      { text: "100", changed: true },
    ],
  });
  expect(computeDiffWordPair("foo", "bar")).toEqual({
    oldSegs: [{ text: "foo", changed: false }],
    newSegs: [{ text: "bar", changed: false }],
  });
  expect(computeDiffWordPair("   ", "   x")).toEqual({
    oldSegs: [{ text: "   ", changed: false }],
    newSegs: [{ text: "   x", changed: false }],
  });
  expect(computeDiffWordPair("", "abc")).toEqual({
    oldSegs: [{ text: "", changed: false }],
    newSegs: [{ text: "abc", changed: false }],
  });
  expect(computeDiffWordPair("cat dog", "dog cat")).toEqual({
    oldSegs: [
      { text: "cat ", changed: true },
      { text: "dog", changed: false },
    ],
    newSegs: [
      { text: "dog", changed: false },
      { text: " cat", changed: true },
    ],
  });

  // Inline diff map pairs k-th del with k-th add within a non-context run; long pairs are skipped.
  const runLines: ToneDiffLine[] = [
    { kind: "context", oldLine: 1, newLine: 1, content: "ctx" },
    { kind: "del", oldLine: 2, content: "pageCap: 50" },
    { kind: "add", newLine: 2, content: "pageCap: 100" },
    { kind: "del", oldLine: 3, content: "a: 1" },
    { kind: "add", newLine: 3, content: "a: 2" },
    { kind: "del", oldLine: 4, content: "unpaired old" },
  ];
  const segMap = computeDiffInlineMap(runLines);
  expect(segMap.size).toBe(4);
  expect(segMap.has(0)).toBe(false);
  expect(segMap.has(5)).toBe(false);
  expect(segMap.get(1)).toEqual(computeDiffWordPair("pageCap: 50", "pageCap: 100").oldSegs);
  expect(segMap.get(2)).toEqual(computeDiffWordPair("pageCap: 50", "pageCap: 100").newSegs);
  expect(segMap.get(3)![1]).toEqual({ text: "1", changed: true });
  expect(segMap.get(4)![1]).toEqual({ text: "2", changed: true });
  const longMap = computeDiffInlineMap([
    { kind: "del", oldLine: 1, content: "a".repeat(1500) },
    { kind: "add", newLine: 1, content: "a".repeat(1499) + "b" },
  ]);
  expect(longMap.size).toBe(0);

  // Unified folding: change at both ends hides the middle of a 10-line context run.
  const entries = buildUnifiedDiffEntries(FOLD_LINES, "cfg::h-ctx", 6, new Set());
  expect(entries.length).toBe(8);
  expect(entries[0]).toEqual({ type: "line", line: FOLD_LINES[0], lineIndex: 0 });
  expect(entries[1]).toEqual({ type: "line", line: FOLD_LINES[1], lineIndex: 1 });
  expect(entries[2]).toEqual({ type: "line", line: FOLD_LINES[2], lineIndex: 2 });
  expect(entries[3]).toEqual({ type: "line", line: FOLD_LINES[3], lineIndex: 3 });
  expect(entries[4]).toEqual({ type: "collapsed", collapseKey: "cfg::h-ctx::ctx::2", count: 6 });
  expect(entries[5]).toEqual({ type: "line", line: FOLD_LINES[10], lineIndex: 10 });
  expect(entries[6]).toEqual({ type: "line", line: FOLD_LINES[11], lineIndex: 11 });
  expect(entries[7]).toEqual({ type: "line", line: FOLD_LINES[12], lineIndex: 12 });
  const expandedEntries = buildUnifiedDiffEntries(FOLD_LINES, "cfg::h-ctx", 6, new Set(["cfg::h-ctx::ctx::2"]));
  expect(expandedEntries.length).toBe(FOLD_LINES.length);
  expect(expandedEntries.every((e) => e.type === "line")).toBe(true);
  const noFold = buildUnifiedDiffEntries(FOLD_LINES, "cfg::h-ctx", 0, new Set());
  expect(noFold.length).toBe(FOLD_LINES.length);
  // Run at the hunk head keeps 0 head lines and 2 tail lines; run at the tail keeps 2 head lines.
  const headRun: ToneDiffLine[] = [
    ...Array.from({ length: 8 }, (_, i) => ({
      kind: "context" as const,
      oldLine: i + 1,
      newLine: i + 1,
      content: `c${i + 1}`,
    })),
    { kind: "del", oldLine: 9, content: "old" },
    { kind: "add", newLine: 9, content: "new" },
  ];
  const headEntries = buildUnifiedDiffEntries(headRun, "h", 6, new Set());
  expect(headEntries[0]).toEqual({ type: "collapsed", collapseKey: "h::ctx::0", count: 6 });
  expect(headEntries[1]).toEqual({ type: "line", line: headRun[6], lineIndex: 6 });
  expect(headEntries[2]).toEqual({ type: "line", line: headRun[7], lineIndex: 7 });
  expect(headEntries.length).toBe(5);
  const tailRun: ToneDiffLine[] = [
    { kind: "del", oldLine: 1, content: "old" },
    { kind: "add", newLine: 1, content: "new" },
    ...Array.from({ length: 8 }, (_, i) => ({
      kind: "context" as const,
      oldLine: i + 2,
      newLine: i + 2,
      content: `c${i + 2}`,
    })),
  ];
  const tailEntries = buildUnifiedDiffEntries(tailRun, "h", 6, new Set());
  expect(tailEntries.length).toBe(5);
  expect(tailEntries[2]).toEqual({ type: "line", line: tailRun[2], lineIndex: 2 });
  expect(tailEntries[3]).toEqual({ type: "line", line: tailRun[3], lineIndex: 3 });
  expect(tailEntries[4]).toEqual({ type: "collapsed", collapseKey: "h::ctx::2", count: 6 });
  // A 5-line run below threshold, and a run hiding only 1 line, both stay expanded.
  const fiveRun = buildUnifiedDiffEntries(FOLD_LINES.slice(0, 7), "h", 6, new Set());
  expect(fiveRun.length).toBe(7);
  expect(fiveRun.every((e) => e.type === "line")).toBe(true);
  const oneHiddenLines: ToneDiffLine[] = [
    ...FOLD_LINES.slice(0, 2),
    ...FOLD_LINES.slice(2, 7),
    { kind: "add", newLine: 7, content: "done" },
  ];
  const oneHidden = buildUnifiedDiffEntries(oneHiddenLines, "h", 5, new Set());
  expect(oneHidden.length).toBe(8);
  expect(oneHidden.every((e) => e.type === "line")).toBe(true);

  // Split rows: paired del/add with segments, mirrored context, folding key parity and null padding.
  const splitRows = buildSplitDiffRows(FOLD_LINES, "cfg::h-ctx", 6, new Set(), segMapFor(FOLD_LINES));
  expect(splitRows.length).toBe(7);
  const row0 = splitRows[0]!;
  expect(row0.type).toBe("row");
  if (row0.type === "row") {
    expect(row0.left).toEqual(FOLD_LINES[0]);
    expect(row0.right).toEqual(FOLD_LINES[1]);
    expect(row0.leftSegments).toEqual(computeDiffWordPair("const cap = 50;", "const cap = 100;").oldSegs);
    expect(row0.rightSegments).toEqual(computeDiffWordPair("const cap = 50;", "const cap = 100;").newSegs);
  }
  const row1 = splitRows[1]!;
  expect(row1.type).toBe("row");
  if (row1.type === "row") {
    expect(row1.left).toEqual(FOLD_LINES[2]);
    expect(row1.right).toEqual(FOLD_LINES[2]);
    expect(row1.leftSegments).toBeUndefined();
  }
  expect(splitRows[3]).toEqual({ type: "collapsed", collapseKey: "cfg::h-ctx::ctx::2", count: 6 });
  const lastRow = splitRows[6]!;
  expect(lastRow.type).toBe("row");
  if (lastRow.type === "row") {
    expect(lastRow.left).toBeNull();
    expect(lastRow.right).toEqual(FOLD_LINES[12]);
    expect(lastRow.rightSegments).toBeUndefined();
  }
  const splitExpanded = buildSplitDiffRows(FOLD_LINES, "cfg::h-ctx", 6, new Set(["cfg::h-ctx::ctx::2"]), segMapFor(FOLD_LINES));
  expect(splitExpanded.length).toBe(12);
  expect(splitExpanded.every((r) => r.type === "row")).toBe(true);
  const padded = buildSplitDiffRows(
    [
      { kind: "del", oldLine: 1, content: "a" },
      { kind: "del", oldLine: 2, content: "b" },
      { kind: "add", newLine: 1, content: "a!" },
    ],
    "h",
    6,
    new Set(),
    new Map(),
  );
  expect(padded.length).toBe(2);
  if (padded[1]!.type === "row") {
    expect(padded[1]!.left).toEqual({ kind: "del", oldLine: 2, content: "b" });
    expect(padded[1]!.right).toBeNull();
  }

  // Look styles (light tokens).
  const look = diffViewerLook({ style: { marginTop: 4 } });
  const root = rec(look.rootStyle);
  expect(root.width).toBe("100%");
  expect(root.flexDirection).toBe("column");
  expect(root.minWidth).toBe(0);
  expect(root.borderRadius).toBe(16);
  expect(root.borderCurve).toBe("continuous");
  expect(root.borderWidth).toBe(1);
  expect(root.borderColor).toBe("#e8e8ebff");
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.boxShadow).toBeTruthy();
  expect(root.overflow).toBe("hidden");
  expect(root.marginTop).toBe(4);
  const tabStrip = rec(look.tabStripStyle);
  expect(tabStrip.borderBottomWidth).toBe(1);
  expect(tabStrip.borderBottomColor).toBe("#e8e8ebff");
  expect(tabStrip.backgroundColor).toBe("#f4f4f5ff");
  expect(tabStrip.paddingHorizontal).toBe(10);
  expect(tabStrip.paddingVertical).toBe(6);
  const header = rec(look.headerStyle);
  expect(header.flexDirection).toBe("row");
  expect(header.flexWrap).toBe("wrap");
  expect(header.justifyContent).toBe("space-between");
  expect(header.alignItems).toBe("center");
  expect(header.gap).toBe(8);
  expect(header.paddingHorizontal).toBe(14);
  expect(header.paddingVertical).toBe(10);
  expect(header.borderBottomColor).toBe("#e8e8ebff");
  expect(header.backgroundColor).toBe("#fafafaff");
  const headerLeft = rec(look.headerLeftStyle);
  expect(headerLeft.gap).toBe(8);
  expect(headerLeft.flexShrink).toBe(1);
  expect(headerLeft.minWidth).toBe(0);
  const fileName = rec(look.fileNameStyle);
  expect(fileName.fontFamily).toContain("ui-monospace");
  expect(fileName.fontSize).toBe(13);
  expect(fileName.fontWeight).toBe(600);
  expect(fileName.color).toBe("#09090bff");
  expect(fileName.numberOfLines).toBe(1);
  expect(rec(look.statsStyle).gap).toBe(6);
  expect(rec(look.statsStyle).flexShrink).toBe(0);
  const statAdd = rec(look.statTextStyle("add"));
  expect(statAdd.fontSize).toBe(13);
  expect(statAdd.color).toBe("#156f57ff");
  expect(statAdd.fontVariant).toEqual(["tabular-nums"]);
  expect(rec(look.statTextStyle("del")).color).toBe("#bf2328ff");
  const headerRight = rec(look.headerRightStyle);
  expect(headerRight.flexWrap).toBe("wrap");
  expect(headerRight.gap).toBe(8);
  expect(rec(look.hunksStyle).flexDirection).toBe("column");
  expect(rec(look.hunkStyle(true)).borderTopWidth).toBeUndefined();
  const hunkLater = rec(look.hunkStyle(false));
  expect(hunkLater.borderTopWidth).toBe(1);
  expect(hunkLater.borderTopColor).toBe("#e8e8ebff");
  const toolbar = rec(look.hunkToolbarStyle);
  expect(toolbar.justifyContent).toBe("space-between");
  expect(toolbar.flexWrap).toBe("wrap");
  expect(toolbar.gap).toBe(8);
  expect(toolbar.paddingHorizontal).toBe(14);
  expect(toolbar.paddingVertical).toBe(6);
  expect(toolbar.backgroundColor).toBe("#f4f4f5ff");
  expect(toolbar.borderBottomColor).toBe("#09090b0e");
  const hunkHeader = rec(look.hunkHeaderStyle);
  expect(hunkHeader.fontSize).toBe(13);
  expect(hunkHeader.color).toBe("#4c4c52ff");
  expect(hunkHeader.numberOfLines).toBe(1);
  expect(rec(look.hunkActionsStyle).gap).toBe(6);
  expect(rec(look.hunkActionsStyle).flexShrink).toBe(0);
  expect(rec(look.decisionGroupStyle).gap).toBe(8);
  expect(rec(look.codeScrollStyle("pending")).opacity).toBe(1);
  expect(rec(look.codeScrollStyle("accepted")).opacity).toBe(1);
  const rejectedScroll = rec(look.codeScrollStyle("rejected"));
  expect(rejectedScroll.opacity).toBe(0.52);
  expect(rejectedScroll.transitionProperty).toBe("opacity");
  expect(rec(look.unifiedInnerStyle).minWidth).toBe(460);
  expect(rec(look.unifiedInnerStyle).width).toBe("100%");
  expect(rec(look.splitInnerStyle).minWidth).toBe(640);
  expect(rec(look.splitInnerStyle).width).toBe("100%");
  const ctxRow = rec(look.unifiedLineStyle("context"));
  expect(ctxRow.flexDirection).toBe("row");
  expect(ctxRow.alignItems).toBe("baseline");
  expect(ctxRow.paddingHorizontal).toBe(8);
  expect(ctxRow.paddingVertical).toBe(2);
  expect(ctxRow.borderLeftWidth).toBe(2);
  expect(ctxRow.borderLeftColor).toBe("transparent");
  expect(ctxRow.backgroundColor).toBe("#00000000");
  const delRow = rec(look.unifiedLineStyle("del"));
  expect(delRow.backgroundColor).toBe("#fdf1f2ff");
  expect(delRow.borderLeftColor).toBe(toneColor("tone-danger"));
  const addRow = rec(look.unifiedLineStyle("add"));
  expect(addRow.backgroundColor).toBe("#eef8f3ff");
  expect(addRow.borderLeftColor).toBe(toneColor("tone-success"));
  const gutter = rec(look.unifiedGutterStyle);
  expect(gutter.width).toBe(40);
  expect(gutter.paddingRight).toBe(8);
  expect(gutter.textAlign).toBe("end");
  expect(gutter.color).toBe("#5e5e65ff");
  expect(gutter.fontVariant).toEqual(["tabular-nums"]);
  expect(gutter.lineHeight).toBe(20);
  const signDel = rec(look.unifiedSignStyle("del"));
  expect(signDel.width).toBe(18);
  expect(signDel.fontWeight).toBe(600);
  expect(signDel.color).toBe("#bf2328ff");
  expect(rec(look.unifiedSignStyle("add")).color).toBe("#156f57ff");
  expect(rec(look.unifiedSignStyle("context")).color).toBe("#5e5e65ff");
  expect(rec(look.splitRowStyle).flexDirection).toBe("row");
  expect(rec(look.splitHalfStyle("left", "del")).backgroundColor).toBe("#fdf1f2ff");
  expect(rec(look.splitHalfStyle("left", "del")).borderRightColor).toBe("#09090b0e");
  expect(rec(look.splitHalfStyle("left", "add")).backgroundColor).toBe("#00000000");
  expect(rec(look.splitHalfStyle("right", "add")).backgroundColor).toBe("#eef8f3ff");
  expect(rec(look.splitHalfStyle("right", "del")).backgroundColor).toBe("#00000000");
  expect(rec(look.splitHalfStyle("right", "context")).borderRightWidth).toBeUndefined();
  expect(rec(look.splitGutterStyle).width).toBe(36);
  expect(rec(look.splitSignStyle("add")).width).toBe(16);
  const content = rec(look.lineContentStyle);
  expect(content.fontSize).toBe(13);
  expect(content.lineHeight).toBe(20);
  expect(content.color).toBe("#09090bff");
  expect(content.numberOfLines).toBe(1);
  expect(content.flexShrink).toBe(0);
  const wordRemoved = rec(look.wordRemovedStyle);
  expect(wordRemoved.color).toBe("#bf2328ff");
  expect(wordRemoved.backgroundColor).toBe(alphaOf(toneColor("tone-danger"), 0.24));
  expect(String(wordRemoved.backgroundColor)).toContain("0.24");
  expect(wordRemoved.paddingHorizontal).toBe(2);
  expect(wordRemoved.borderRadius).toBe(6);
  const wordAdded = rec(look.wordAddedStyle);
  expect(wordAdded.color).toBe("#156f57ff");
  expect(wordAdded.backgroundColor).toBe(alphaOf(toneColor("tone-success"), 0.24));
  expect(String(wordAdded.backgroundColor)).toContain("0.24");
  const expandRow = rec(look.expandRowStyle);
  expect(expandRow.flexDirection).toBe("row");
  expect(expandRow.alignItems).toBe("center");
  expect(expandRow.justifyContent).toBe("center");
  expect(expandRow.gap).toBe(6);
  expect(expandRow.paddingHorizontal).toBe(12);
  expect(expandRow.paddingVertical).toBe(4);
  expect(expandRow.minHeight).toBe(44);
  expect(expandRow.backgroundColor).toBe("#fafafaff");
  expect(expandRow.borderTopWidth).toBe(1);
  expect(expandRow.borderTopColor).toBe("#09090b0e");
  expect(expandRow.borderBottomColor).toBe("#09090b0e");
  expect(expandRow.transitionProperty).toBe("background-color");
  expect(rec(look.expandRowHoverStyle).backgroundColor).toBe("#09090b0a");
  expect(rec(look.expandRowActiveStyle).opacity).toBe(0.86);
  expect(String(rec(look.expandRowFocusVisibleStyle).boxShadow)).toContain("0 0");
  const expandText = rec(look.expandTextStyle);
  expect(expandText.fontSize).toBe(13);
  expect(expandText.color).toBe("#4c4c52ff");
  expect(expandText.fontVariant).toEqual(["tabular-nums"]);
  expect(look.mutedInk).toBe("#4c4c52ff");
});

function segMapFor(lines: ReadonlyArray<ToneDiffLine>) {
  return computeDiffInlineMap(lines);
}

test("ToneDiffViewer renders unified diff, multi-file tabs, generated hunks, folding, zh copy and rejected state", async () => {
  const app = await open("./entries/diff-viewer.tsx", { colorScheme: "light", width: 720, height: 2600, platform: "linux" });
  await app.waitFor("id:dv-main-header", { timeout: 3000 });
  await app.waitFor("id:dv-readonly-header", { timeout: 3000 });
  await app.wait(200);

  // Main single-file card: paper, header, stats, mode control and Accept all.
  expect(app.layout("id:dv-main")).toMatchObject({ x: 16, y: 16, width: 688, height: 220 });
  const rootStyle = app.viewStyle("id:dv-main")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(rootStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(rootStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(rootStyle.boxShadow!.length).toBeGreaterThan(0);
  expect(app.shows("id:dv-main-tab-strip")).toBe(false);
  expect(app.layout("id:dv-main-header")).toMatchObject({ x: 17, y: 17, width: 686, height: 57 });
  const headerStyle = app.viewStyle("id:dv-main-header")!;
  expect(headerStyle.backgroundColor).toBe("#fafafaff");
  expect(headerStyle.borderWidths).toEqual([0, 0, 1, 0]);
  expect(headerStyle.borderColors![2]).toBe("#e8e8ebff");
  expect(app.layout("id:dv-main-header-left")).toMatchObject({ x: 31, y: 34, width: 278, height: 22 });
  expect(app.layout("id:dv-main-file-icon")).toMatchObject({ x: 31, y: 38, width: 14, height: 14 });
  expect(app.layout("id:dv-main-filename")).toMatchObject({ x: 53, y: 35, width: 172, height: 20 });
  expect(app.texts("id:dv-main-filename")).toEqual(["sync/reconnect-policy.ts"]);
  const fileSpan = app.spanStyle("id:dv-main-filename >> text:sync/reconnect-policy.ts")!;
  expect(fileSpan.fontSize).toBe(13);
  expect(fileSpan.fontWeight).toBe(600);
  expect(fileSpan.color).toBe("#09090bff");
  expect(fileSpan.fontFamily).toContain("ui-monospace");
  expect(app.layout("id:dv-main-language")).toMatchObject({ x: 233, y: 34, width: 32, height: 22 });
  expect(app.texts("id:dv-main-language")).toEqual(["ts"]);
  const languageStyle = app.viewStyle("id:dv-main-language")!;
  expect(languageStyle.backgroundColor).toBe("#09090b0b");
  expect(languageStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(languageStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.layout("id:dv-main-stats")).toMatchObject({ x: 273, y: 35, width: 36, height: 20 });
  expect(app.texts("id:dv-main-stat-add")).toEqual(["+2"]);
  expect(app.texts("id:dv-main-stat-del")).toEqual(["-1"]);
  expect(app.spanStyle("id:dv-main-stat-add >> text:+2")!.color).toBe("#156f57ff");
  expect(app.spanStyle("id:dv-main-stat-del >> text:-1")!.color).toBe("#bf2328ff");
  expect(app.layout("id:dv-main-header-right")).toMatchObject({ x: 376, y: 27, width: 313, height: 36 });
  expect(app.layout("id:dv-main-mode")).toMatchObject({ x: 376, y: 27, width: 187, height: 36 });
  const modeUnified = app.accessibility("id:dv-main-mode-item-unified")!;
  expect(modeUnified.role).toBe("radio");
  expect(modeUnified.label).toBe("Unified");
  expect(modeUnified.checked).toBe("true");
  const modeSplit = app.accessibility("id:dv-main-mode-item-split")!;
  expect(modeSplit.label).toBe("Side-by-Side");
  expect(modeSplit.checked).toBe("false");
  expect(app.layout("id:dv-main-accept-all")).toMatchObject({ x: 571, y: 31, width: 118, height: 28 });
  expect(app.texts("id:dv-main-accept-all")).toEqual(["Accept all"]);
  expect(app.accessibility("id:dv-main-accept-all")!.label).toBe("Accept all");
  const acceptAllStyle = app.viewStyle("id:dv-main-accept-all")!;
  expect(acceptAllStyle.backgroundColor).toBe("#09090bff");
  expect(acceptAllStyle.cornerRadii).toEqual([6, 6, 6, 6]);

  // Hunk toolbar: header, Reject + Accept buttons.
  expect(app.layout("id:dv-main-h1")).toMatchObject({ x: 17, y: 74, width: 686, height: 161 });
  expect(app.layout("id:dv-main-h1-toolbar")).toMatchObject({ x: 17, y: 74, width: 686, height: 41 });
  const toolbarStyle = app.viewStyle("id:dv-main-h1-toolbar")!;
  expect(toolbarStyle.backgroundColor).toBe("#f4f4f5ff");
  expect(toolbarStyle.borderWidths).toEqual([0, 0, 1, 0]);
  expect(toolbarStyle.borderColors![2]).toBe("#09090b0e");
  expect(app.layout("id:dv-main-h1-header")).toMatchObject({ x: 31, y: 84, width: 122, height: 20 });
  expect(app.texts("id:dv-main-h1-header")).toEqual(["@@ -12,4 +12,5 @@"]);
  const hunkHeaderSpan = app.spanStyle("id:dv-main-h1-header >> text:@@ -12,4 +12,5 @@")!;
  expect(hunkHeaderSpan.fontSize).toBe(13);
  expect(hunkHeaderSpan.color).toBe("#4c4c52ff");
  expect(hunkHeaderSpan.fontFamily).toContain("ui-monospace");
  expect(app.layout("id:dv-main-h1-actions")).toMatchObject({ x: 505, y: 80, width: 184, height: 28 });
  expect(app.layout("id:dv-main-h1-reject")).toMatchObject({ x: 505, y: 80, width: 89, height: 28 });
  expect(app.layout("id:dv-main-h1-accept")).toMatchObject({ x: 600, y: 80, width: 89, height: 28 });
  expect(app.texts("id:dv-main-h1-reject")).toEqual(["Reject"]);
  expect(app.texts("id:dv-main-h1-accept")).toEqual(["Accept"]);
  expect(app.accessibility("id:dv-main-h1-reject")!.role).toBe("button");
  expect(app.accessibility("id:dv-main-h1-accept")!.label).toBe("Accept");
  const rejectStyle = app.viewStyle("id:dv-main-h1-reject")!;
  expect(rejectStyle.backgroundColor).toBe("#ffffffff");
  expect(rejectStyle.borderColors).toEqual(["#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff"]);
  expect(app.viewStyle("id:dv-main-h1-accept")!.backgroundColor).toBe("#09090bff");
  expect(app.shows("id:dv-main-h1-decision-group")).toBe(false);

  // Unified lines: gutters, signs, fills, start bars, mono content and word marks.
  expect(app.layout("id:dv-main-h1-scroll")).toMatchObject({ x: 17, y: 115, width: 686, height: 120 });
  expect(app.layout("id:dv-main-h1-unified")).toMatchObject({ x: 17, y: 115, width: 686, height: 120 });
  expect(app.layout("id:dv-main-h1-line-0")).toMatchObject({ x: 17, y: 115, width: 686, height: 24 });
  expect(app.layout("id:dv-main-h1-line-0-old")).toMatchObject({ x: 27, y: 117, width: 40, height: 20 });
  expect(app.layout("id:dv-main-h1-line-0-new")).toMatchObject({ x: 67, y: 117, width: 40, height: 20 });
  expect(app.layout("id:dv-main-h1-line-0-sign")).toMatchObject({ x: 107, y: 117, width: 18, height: 20 });
  expect(app.layout("id:dv-main-h1-line-0-content")).toMatchObject({ x: 125, y: 117, width: 194, height: 20 });
  expect(app.layout("id:dv-main-h1-line-1")).toMatchObject({ x: 17, y: 139, width: 686, height: 24 });
  expect(app.layout("id:dv-main-h1-line-1-content")).toMatchObject({ x: 125, y: 141, width: 105, height: 20 });
  expect(app.layout("id:dv-main-h1-line-2")).toMatchObject({ x: 17, y: 163, width: 686, height: 24 });
  expect(app.layout("id:dv-main-h1-line-2-content")).toMatchObject({ x: 125, y: 165, width: 112, height: 20 });
  expect(app.layout("id:dv-main-h1-line-3")).toMatchObject({ x: 17, y: 187, width: 686, height: 24 });
  expect(app.layout("id:dv-main-h1-line-4")).toMatchObject({ x: 17, y: 211, width: 686, height: 24 });
  expect(app.texts("id:dv-main-h1-line-0-old")).toEqual(["12"]);
  expect(app.texts("id:dv-main-h1-line-0-new")).toEqual(["12"]);
  expect(app.texts("id:dv-main-h1-line-0-sign")).toEqual([" "]);
  expect(app.texts("id:dv-main-h1-line-1-old")).toEqual(["13"]);
  expect(app.texts("id:dv-main-h1-line-1-sign")).toEqual(["-"]);
  expect(app.texts("id:dv-main-h1-line-1-content")).toEqual(["  pageCap: 50,"]);
  expect(app.texts("id:dv-main-h1-line-2-new")).toEqual(["13"]);
  expect(app.texts("id:dv-main-h1-line-2-sign")).toEqual(["+"]);

  const ctxLineStyle = app.viewStyle("id:dv-main-h1-line-0")!;
  expect(ctxLineStyle.borderWidths).toEqual([0, 0, 0, 2]);
  expect(ctxLineStyle.borderColors![3]).toBe("#00000000");
  expect(ctxLineStyle.backgroundColor).toBeUndefined();
  const delLineStyle = app.viewStyle("id:dv-main-h1-line-1")!;
  expect(delLineStyle.backgroundColor).toBe("#fdf1f2ff");
  expect(delLineStyle.borderWidths).toEqual([0, 0, 0, 2]);
  expect(delLineStyle.borderColors![3]).toBe(toneColor("tone-danger"));
  const addLineStyle = app.viewStyle("id:dv-main-h1-line-2")!;
  expect(addLineStyle.backgroundColor).toBe("#eef8f3ff");
  expect(addLineStyle.borderColors![3]).toBe(toneColor("tone-success"));
  const gutterSpan = app.spanStyle("id:dv-main-h1-line-0-old >> text:12")!;
  expect(gutterSpan.fontSize).toBe(13);
  expect(gutterSpan.lineHeight).toBe(20);
  expect(gutterSpan.color).toBe("#5e5e65ff");
  const signSpan = app.spanStyle("id:dv-main-h1-line-1-sign >> text:-")!;
  expect(signSpan.fontWeight).toBe(600);
  expect(signSpan.color).toBe("#bf2328ff");
  expect(app.spanStyle("id:dv-main-h1-line-2-sign >> text:+")!.color).toBe("#156f57ff");

  // Word marks: del/add pair "  pageCap: 50," ↔ "  pageCap: 100,"; unpaired add stays plain.
  const equalSpan = app.spanStyle("id:dv-main-h1-line-1-content >> text:  pageCap: ")!;
  expect(equalSpan.color).toBe("#09090bff");
  expect(equalSpan.backgroundColor).toBeUndefined();
  expect(equalSpan.fontFamily).toContain("ui-monospace");
  const removedSpan = app.spanStyle("id:dv-main-h1-line-1-content >> text:50")!;
  expect(removedSpan.color).toBe("#bf2328ff");
  expect(removedSpan.backgroundColor).toBe("#ce2d323d");
  const addedSpan = app.spanStyle("id:dv-main-h1-line-2-content >> text:100")!;
  expect(addedSpan.color).toBe("#156f57ff");
  expect(addedSpan.backgroundColor).toBe("#1a7e643d");
  const plainAddSpan = app.spanStyle(
    "id:dv-main-h1-line-3-content >> text:  reconnectDebounceSec: 90,",
  )!;
  expect(plainAddSpan.backgroundColor).toBeUndefined();
  expect(plainAddSpan.color).toBe("#09090bff");

  // Multi-file card: tab strip with file stats, accents and per-hunk toolbar.
  expect(app.layout("id:dv-multi")).toMatchObject({ x: 16, y: 252, width: 688, height: 347 });
  expect(app.layout("id:dv-multi-tab-strip")).toMatchObject({ x: 17, y: 253, width: 686, height: 49 });
  const tabStripStyle = app.viewStyle("id:dv-multi-tab-strip")!;
  expect(tabStripStyle.backgroundColor).toBe("#f4f4f5ff");
  expect(tabStripStyle.borderWidths).toEqual([0, 0, 1, 0]);
  expect(tabStripStyle.borderColors![2]).toBe("#e8e8ebff");
  expect(app.layout("id:dv-multi-tabs")).toMatchObject({ x: 27, y: 259, width: 284, height: 36 });
  expect(app.layout("id:dv-multi-tabs-item-cfg")).toMatchObject({ x: 27, y: 261, width: 137, height: 32 });
  expect(app.layout("id:dv-multi-tabs-item-util")).toMatchObject({ x: 166, y: 261, width: 145, height: 32 });
  const tabCfg = app.accessibility("id:dv-multi-tabs-item-cfg")!;
  expect(tabCfg.role).toBe("radio");
  expect(tabCfg.label).toBe("sync.ts +2 -1");
  expect(tabCfg.checked).toBe("true");
  const tabUtil = app.accessibility("id:dv-multi-tabs-item-util")!;
  expect(tabUtil.label).toBe("retry.ts +1 -1");
  expect(tabUtil.checked).toBe("false");
  expect(app.layout("id:dv-multi-header")).toMatchObject({ x: 17, y: 302, width: 686, height: 57 });
  expect(app.layout("id:dv-multi-filename")).toMatchObject({ x: 53, y: 320, width: 129, height: 20 });
  expect(app.texts("id:dv-multi-filename")).toEqual(["src/config/sync.ts"]);
  expect(app.layout("id:dv-multi-language")).toMatchObject({ x: 190, y: 319, width: 32, height: 22 });
  expect(app.texts("id:dv-multi-stat-add")).toEqual(["+2"]);
  expect(app.texts("id:dv-multi-stat-del")).toEqual(["-1"]);
  expect(app.layout("id:dv-multi-h-ctx")).toMatchObject({ x: 17, y: 359, width: 686, height: 239 });
  expect(app.layout("id:dv-multi-h-ctx-toolbar")).toMatchObject({ x: 17, y: 359, width: 686, height: 41 });
  expect(app.texts("id:dv-multi-h-ctx-header")).toEqual(["@@ -1,11 +1,12 @@"]);
  expect(app.layout("id:dv-multi-h-ctx-unified")).toMatchObject({ x: 17, y: 400, width: 686, height: 198 });
  expect(app.layout("id:dv-multi-h-ctx-line-0")).toMatchObject({ x: 17, y: 400, width: 686, height: 24 });
  expect(app.layout("id:dv-multi-h-ctx-line-2")).toMatchObject({ x: 17, y: 448, width: 686, height: 24 });
  expect(app.layout("id:dv-multi-h-ctx-line-3")).toMatchObject({ x: 17, y: 472, width: 686, height: 24 });
  expect(app.shows("id:dv-multi-h-ctx-line-4")).toBe(false);
  expect(app.shows("id:dv-multi-h-ctx-line-9")).toBe(false);
  expect(app.layout("id:dv-multi-h-ctx-expand-2")).toMatchObject({ x: 17, y: 496, width: 686, height: 30 });
  const expandStyle = app.viewStyle("id:dv-multi-h-ctx-expand-2")!;
  expect(expandStyle.backgroundColor).toBe("#fafafaff");
  expect(expandStyle.borderWidths).toEqual([1, 0, 1, 0]);
  expect(expandStyle.borderColors![0]).toBe("#09090b0e");
  expect(expandStyle.borderColors![2]).toBe("#09090b0e");
  expect(app.texts("id:dv-multi-h-ctx-expand-2")).toEqual(["Expand 6 hidden lines"]);
  expect(app.accessibility("id:dv-multi-h-ctx-expand-2")!.label).toBe("Expand 6 hidden lines");
  expect(app.layout("id:dv-multi-h-ctx-line-10")).toMatchObject({ x: 17, y: 526, width: 686, height: 24 });
  expect(app.layout("id:dv-multi-h-ctx-line-11")).toMatchObject({ x: 17, y: 550, width: 686, height: 24 });
  expect(app.layout("id:dv-multi-h-ctx-line-12")).toMatchObject({ x: 17, y: 574, width: 686, height: 24 });
  expect(app.texts("id:dv-multi-h-ctx-line-12-content")).toEqual(["const debounce = 90;"]);
  const capRemoved = app.spanStyle("id:dv-multi-h-ctx-line-0-content >> text:50")!;
  expect(capRemoved.color).toBe("#bf2328ff");
  expect(capRemoved.backgroundColor).toBe("#ce2d323d");
  const capAdded = app.spanStyle("id:dv-multi-h-ctx-line-1-content >> text:100")!;
  expect(capAdded.color).toBe("#156f57ff");
  expect(capAdded.backgroundColor).toBe("#1a7e643d");
  expect(app.texts("id:dv-multi-log")).toEqual(["cfg | none"]);

  // Generated hunks from oldCode/newCode: two hunks, context-3 headers, stats +2 -2.
  expect(app.layout("id:dv-ctl")).toMatchObject({ x: 16, y: 635, width: 688, height: 454 });
  expect(app.texts("id:dv-ctl-filename")).toEqual(["lib/flags.ts"]);
  expect(app.texts("id:dv-ctl-stat-add")).toEqual(["+2"]);
  expect(app.texts("id:dv-ctl-stat-del")).toEqual(["-2"]);
  expect(app.layout("id:dv-ctl-hunk-1")).toMatchObject({ x: 17, y: 693, width: 686, height: 185 });
  expect(app.layout("id:dv-ctl-hunk-2")).toMatchObject({ x: 17, y: 878, width: 686, height: 210 });
  expect(app.texts("id:dv-ctl-hunk-1-header")).toEqual(["@@ -1,5 +1,5 @@"]);
  expect(app.texts("id:dv-ctl-hunk-2-header")).toEqual(["@@ -13,6 +13,6 @@"]);
  expect(app.texts("id:dv-ctl-hunk-1-line-0-content")).toEqual(["const a = 1;"]);
  expect(app.texts("id:dv-ctl-hunk-1-line-1-content")).toEqual(["const b = 2;"]);
  expect(app.texts("id:dv-ctl-hunk-1-line-2-content")).toEqual(["const b = 20;"]);
  expect(app.texts("id:dv-ctl-hunk-2-line-3-content")).toEqual(["const p = 16;"]);
  expect(app.texts("id:dv-ctl-hunk-2-line-4-content")).toEqual(["const p = 160;"]);
  expect(app.texts("id:dv-ctl-hunk-2-line-6-content")).toEqual(["const r = 18;"]);
  expect(app.layout("id:dv-ctl-hunk-1-line-1-content")).toMatchObject({ x: 125, y: 760, width: 90, height: 20 });
  expect(app.layout("id:dv-ctl-hunk-1-line-2-content")).toMatchObject({ x: 125, y: 784, width: 97, height: 20 });
  expect(app.texts("id:dv-ctl-hunk-1-line-1-sign")).toEqual(["-"]);
  expect(app.texts("id:dv-ctl-hunk-1-line-2-sign")).toEqual(["+"]);
  expect(app.spanStyle("id:dv-ctl-hunk-1-line-1-content >> text:2")!.backgroundColor).toBe("#ce2d323d");
  expect(app.spanStyle("id:dv-ctl-hunk-1-line-2-content >> text:20")!.backgroundColor).toBe("#1a7e643d");
  expect(app.texts("id:dv-ctl-log")).toEqual(["unified | none"]);

  // Chinese card: localized actions, badge and expand label.
  expect(app.layout("id:dv-zh")).toMatchObject({ x: 16, y: 1126, width: 688, height: 388 });
  expect(app.texts("id:dv-zh-filename")).toEqual(["config/limits.ts"]);
  expect(app.texts("id:dv-zh-stat-add")).toEqual(["+3"]);
  expect(app.texts("id:dv-zh-stat-del")).toEqual(["-2"]);
  expect(app.layout("id:dv-zh-accept-all")).toMatchObject({ x: 614, y: 1141, width: 75, height: 28 });
  expect(app.texts("id:dv-zh-accept-all")).toEqual(["全部接受"]);
  expect(app.layout("id:dv-zh-zh-ctx")).toMatchObject({ x: 17, y: 1184, width: 686, height: 239 });
  expect(app.layout("id:dv-zh-zh-ctx-actions")).toMatchObject({ x: 561, y: 1190, width: 128, height: 28 });
  expect(app.layout("id:dv-zh-zh-ctx-reject")).toMatchObject({ x: 561, y: 1190, width: 61, height: 28 });
  expect(app.layout("id:dv-zh-zh-ctx-accept")).toMatchObject({ x: 628, y: 1190, width: 61, height: 28 });
  expect(app.texts("id:dv-zh-zh-ctx-reject")).toEqual(["拒绝"]);
  expect(app.texts("id:dv-zh-zh-ctx-accept")).toEqual(["接受"]);
  expect(app.texts("id:dv-zh-zh-ctx-header")).toEqual(["@@ -1,11 +1,12 @@"]);
  expect(app.texts("id:dv-zh-zh-ctx-expand-2")).toEqual(["展开隐藏的 6 行上下文"]);
  expect(app.accessibility("id:dv-zh-zh-ctx-expand-2")!.label).toBe("展开隐藏的 6 行上下文");
  expect(app.layout("id:dv-zh-zh-done")).toMatchObject({ x: 17, y: 1423, width: 686, height: 90 });
  expect(app.layout("id:dv-zh-zh-done-toolbar")).toMatchObject({ x: 17, y: 1424, width: 686, height: 41 });
  expect(app.layout("id:dv-zh-zh-done-decision-group")).toMatchObject({ x: 582, y: 1430, width: 107, height: 28 });
  expect(app.layout("id:dv-zh-zh-done-decision")).toMatchObject({ x: 582, y: 1430, width: 38, height: 22 });
  expect(app.layout("id:dv-zh-zh-done-undo")).toMatchObject({ x: 628, y: 1430, width: 61, height: 28 });
  expect(app.texts("id:dv-zh-zh-done-decision")).toEqual(["已接受"]);
  expect(app.texts("id:dv-zh-zh-done-undo")).toEqual(["撤销"]);
  const zhDoneBadge = app.viewStyle("id:dv-zh-zh-done-decision")!;
  expect(zhDoneBadge.backgroundColor).toBe("#156f571f");
  expect(zhDoneBadge.borderColors).toEqual(["#cde8dbff", "#cde8dbff", "#cde8dbff", "#cde8dbff"]);
  expect(zhDoneBadge.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.layout("id:dv-zh-zh-done-scroll")).toMatchObject({ x: 17, y: 1465, width: 686, height: 48 });
  expect(app.shows("id:dv-zh-zh-done-reject")).toBe(false);
  expect(app.shows("id:dv-zh-zh-done-accept")).toBe(false);

  // Rejected hunk: dimmed code, danger badge, Undo only.
  expect(app.layout("id:dv-rej")).toMatchObject({ x: 16, y: 1530, width: 688, height: 220 });
  expect(app.shows("id:dv-rej-tab-strip")).toBe(false);
  expect(app.texts("id:dv-rej-filename")).toEqual(["src/config/reject.ts"]);
  expect(app.shows("id:dv-rej-language")).toBe(false);
  expect(app.texts("id:dv-rej-stat-add")).toEqual(["+2"]);
  expect(app.texts("id:dv-rej-stat-del")).toEqual(["-1"]);
  expect(app.shows("id:dv-rej-accept-all")).toBe(false);
  expect(app.layout("id:dv-rej-r1")).toMatchObject({ x: 17, y: 1588, width: 686, height: 161 });
  expect(app.layout("id:dv-rej-r1-decision-group")).toMatchObject({ x: 535, y: 1594, width: 154, height: 28 });
  expect(app.layout("id:dv-rej-r1-decision")).toMatchObject({ x: 535, y: 1594, width: 71, height: 22 });
  expect(app.layout("id:dv-rej-r1-undo")).toMatchObject({ x: 614, y: 1594, width: 75, height: 28 });
  expect(app.texts("id:dv-rej-r1-decision")).toEqual(["Rejected"]);
  expect(app.texts("id:dv-rej-r1-undo")).toEqual(["Undo"]);
  expect(app.shows("id:dv-rej-r1-reject")).toBe(false);
  expect(app.shows("id:dv-rej-r1-accept")).toBe(false);
  const rejBadge = app.viewStyle("id:dv-rej-r1-decision")!;
  expect(rejBadge.backgroundColor).toBe("#bf23281f");
  expect(rejBadge.borderColors).toEqual(["#f4d1d2ff", "#f4d1d2ff", "#f4d1d2ff", "#f4d1d2ff"]);
  expect(app.viewStyle("id:dv-rej-r1-scroll")!.opacity).toBeCloseTo(0.52, 2);
  expect(app.layout("id:dv-rej-r1-scroll")).toMatchObject({ x: 17, y: 1629, width: 686, height: 120 });
});

test("ToneDiffViewer decisions, expand, tab switching and split mode report callbacks", async () => {
  const app = await open("./entries/diff-viewer.tsx", { colorScheme: "light", width: 720, height: 2600, platform: "linux" });
  await app.waitFor("id:dv-main-header", { timeout: 3000 });
  await app.wait(200);

  // Accept pending hunk: badge + Undo replace Reject/Accept, Accept all disappears.
  await app.press("id:dv-main-h1-accept");
  await app.waitUntil(() => app.shows("id:dv-main-h1-undo"), { timeout: 3000 });
  expect(app.shows("id:dv-main-accept-all")).toBe(false);
  expect(app.shows("id:dv-main-h1-reject")).toBe(false);
  expect(app.shows("id:dv-main-h1-accept")).toBe(false);
  expect(app.texts("id:dv-main-h1-decision")).toEqual(["Accepted"]);
  expect(app.texts("id:dv-main-h1-undo")).toEqual(["Undo"]);
  expect(app.accessibility("id:dv-main-h1-undo")!.role).toBe("button");
  expect(app.accessibility("id:dv-main-h1-undo")!.label).toBe("Undo");
  expect(app.layout("id:dv-main")).toMatchObject({ x: 16, y: 16, width: 688, height: 220 });
  expect(app.layout("id:dv-main-h1-toolbar")).toMatchObject({ x: 17, y: 74, width: 686, height: 41 });
  expect(app.layout("id:dv-main-h1-decision-group")).toMatchObject({ x: 535, y: 80, width: 154, height: 28 });
  expect(app.layout("id:dv-main-h1-undo")).toMatchObject({ x: 614, y: 80, width: 75, height: 28 });
  const accBadge = app.viewStyle("id:dv-main-h1-decision")!;
  expect(accBadge.backgroundColor).toBe("#156f571f");
  expect(accBadge.borderColors).toEqual(["#cde8dbff", "#cde8dbff", "#cde8dbff", "#cde8dbff"]);
  expect(app.viewStyle("id:dv-main-h1-scroll")!.opacity).toBe(1);

  // Undo restores pending controls and Accept all.
  await app.press("id:dv-main-h1-undo");
  await app.waitUntil(() => app.shows("id:dv-main-h1-accept"), { timeout: 3000 });
  expect(app.shows("id:dv-main-accept-all")).toBe(true);
  expect(app.shows("id:dv-main-h1-reject")).toBe(true);
  expect(app.shows("id:dv-main-h1-undo")).toBe(false);
  expect(app.shows("id:dv-main-h1-decision")).toBe(false);

  // Reject dims the code to 52% and shows the danger badge.
  await app.press("id:dv-main-h1-reject");
  await app.waitUntil(() => app.shows("id:dv-main-h1-undo"), { timeout: 3000 });
  expect(app.texts("id:dv-main-h1-decision")).toEqual(["Rejected"]);
  expect(app.shows("id:dv-main-accept-all")).toBe(false);
  expect(app.viewStyle("id:dv-main-h1-decision")!.backgroundColor).toBe("#bf23281f");
  expect(app.viewStyle("id:dv-main-h1-scroll")!.opacity).toBeCloseTo(0.52, 2);
  await app.press("id:dv-main-h1-undo");
  await app.waitUntil(() => app.shows("id:dv-main-h1-accept"), { timeout: 3000 });
  expect(app.shows("id:dv-main-accept-all")).toBe(true);

  // Multi-file: expand hidden context, Accept all, then switch tabs keeping per-file decisions.
  expect(app.texts("id:dv-multi-log")).toEqual(["cfg | none"]);
  await app.press("id:dv-multi-h-ctx-expand-2");
  await app.waitUntil(() => app.shows("id:dv-multi-h-ctx-line-4"), { timeout: 3000 });
  expect(app.shows("id:dv-multi-h-ctx-expand-2")).toBe(false);
  expect(app.shows("id:dv-multi-h-ctx-line-9")).toBe(true);
  expect(app.layout("id:dv-multi")).toMatchObject({ x: 16, y: 252, width: 688, height: 461 });
  expect(app.layout("id:dv-multi-h-ctx")).toMatchObject({ x: 17, y: 359, width: 686, height: 353 });
  expect(app.texts("id:dv-multi-log")).toEqual(["cfg | none"]);
  await app.press("id:dv-multi-accept-all");
  await app.waitUntil(() => app.shows("id:dv-multi-h-ctx-undo"), { timeout: 3000 });
  expect(app.shows("id:dv-multi-accept-all")).toBe(false);
  expect(app.shows("id:dv-multi-h-ctx-accept")).toBe(false);
  expect(app.texts("id:dv-multi-h-ctx-decision")).toEqual(["Accepted"]);
  expect(app.texts("id:dv-multi-log")).toEqual(["cfg | dec:h-ctx:accepted ; apply-all"]);
  await app.press("id:dv-multi-tabs-item-util");
  await app.waitUntil(() => app.texts("id:dv-multi-filename")[0] === "src/utils/retry.ts", { timeout: 3000 });
  expect(app.accessibility("id:dv-multi-tabs-item-util")!.checked).toBe("true");
  expect(app.accessibility("id:dv-multi-tabs-item-cfg")!.checked).toBe("false");
  expect(app.texts("id:dv-multi-log")).toEqual(["util | dec:h-ctx:accepted ; apply-all ; file:util"]);
  expect(app.texts("id:dv-multi-stat-add")).toEqual(["+1"]);
  expect(app.texts("id:dv-multi-stat-del")).toEqual(["-1"]);
  expect(app.layout("id:dv-multi-h-b1-scroll")).toMatchObject({ x: 17, y: 400, width: 686, height: 96 });
  expect(app.shows("id:dv-multi-h-b1-accept")).toBe(true);
  expect(app.shows("id:dv-multi-accept-all")).toBe(true);
  expect(app.texts("id:dv-multi-h-b1-header")).toEqual(["@@ -4,3 +4,3 @@"]);
  expect(app.texts("id:dv-multi-h-b1-line-1-content")).toEqual(["  attempts: 1,"]);
  expect(app.texts("id:dv-multi-h-b1-line-2-content")).toEqual(["  attempts: 3,"]);
  expect(app.spanStyle("id:dv-multi-h-b1-line-1-content >> text:1")!.backgroundColor).toBe("#ce2d323d");
  expect(app.spanStyle("id:dv-multi-h-b1-line-2-content >> text:3")!.backgroundColor).toBe("#1a7e643d");
  await app.press("id:dv-multi-h-b1-accept");
  await app.waitUntil(() => app.shows("id:dv-multi-h-b1-undo"), { timeout: 3000 });
  expect(app.texts("id:dv-multi-log")).toEqual([
    "util | dec:h-ctx:accepted ; apply-all ; file:util ; dec:h-b1:accepted",
  ]);
  expect(app.shows("id:dv-multi-accept-all")).toBe(false);
  await app.press("id:dv-multi-tabs-item-cfg");
  await app.waitUntil(() => app.texts("id:dv-multi-filename")[0] === "src/config/sync.ts", { timeout: 3000 });
  expect(app.texts("id:dv-multi-log")).toEqual([
    "cfg | dec:h-ctx:accepted ; apply-all ; file:util ; dec:h-b1:accepted ; file:cfg",
  ]);
  expect(app.texts("id:dv-multi-h-ctx-decision")).toEqual(["Accepted"]);
  expect(app.shows("id:dv-multi-h-ctx-undo")).toBe(true);
  expect(app.shows("id:dv-multi-accept-all")).toBe(false);
  expect(app.shows("id:dv-multi-h-ctx-expand-2")).toBe(false);
  expect(app.shows("id:dv-multi-h-ctx-line-4")).toBe(true);

  // Controlled generated diff: switch to split mode via the segmented control.
  await app.press("id:dv-ctl-mode-item-split");
  await app.waitUntil(() => app.shows("id:dv-ctl-hunk-1-split"), { timeout: 3000 });
  expect(app.texts("id:dv-ctl-log")).toEqual(["split | mode:split"]);
  expect(app.accessibility("id:dv-ctl-mode-item-split")!.checked).toBe("true");
  expect(app.accessibility("id:dv-ctl-mode-item-unified")!.checked).toBe("false");
  expect(app.shows("id:dv-ctl-hunk-1-unified")).toBe(false);
  expect(app.layout("id:dv-ctl")).toMatchObject({ x: 16, y: 749, width: 688, height: 406 });
  expect(app.layout("id:dv-ctl-hunk-1")).toMatchObject({ x: 17, y: 807, width: 686, height: 161 });
  expect(app.layout("id:dv-ctl-hunk-2")).toMatchObject({ x: 17, y: 968, width: 686, height: 186 });
  expect(app.layout("id:dv-ctl-hunk-1-split")).toMatchObject({ x: 17, y: 848, width: 686, height: 120 });
  expect(app.layout("id:dv-ctl-hunk-1-row-0")).toMatchObject({ x: 17, y: 848, width: 686, height: 24 });
  expect(app.layout("id:dv-ctl-hunk-1-row-0-left")).toMatchObject({ x: 17, y: 848, width: 344, height: 24 });
  expect(app.layout("id:dv-ctl-hunk-1-row-0-right")).toMatchObject({ x: 361, y: 848, width: 342, height: 24 });
  expect(app.layout("id:dv-ctl-hunk-1-row-1")).toMatchObject({ x: 17, y: 872, width: 686, height: 24 });
  expect(app.layout("id:dv-ctl-hunk-1-row-1-left-content")).toMatchObject({ x: 77, y: 874, width: 90, height: 20 });
  expect(app.layout("id:dv-ctl-hunk-1-row-1-right-content")).toMatchObject({ x: 421, y: 874, width: 97, height: 20 });
  expect(app.shows("id:dv-ctl-hunk-1-row-4")).toBe(true);
  expect(app.shows("id:dv-ctl-hunk-1-row-5")).toBe(false);
  const leftCtxStyle = app.viewStyle("id:dv-ctl-hunk-1-row-0-left")!;
  expect(leftCtxStyle.borderWidths).toEqual([0, 1, 0, 0]);
  expect(leftCtxStyle.borderColors![1]).toBe("#09090b0e");
  expect(leftCtxStyle.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:dv-ctl-hunk-1-row-0-right")!.backgroundColor).toBeUndefined();
  const leftDelStyle = app.viewStyle("id:dv-ctl-hunk-1-row-1-left")!;
  expect(leftDelStyle.backgroundColor).toBe("#fdf1f2ff");
  expect(leftDelStyle.borderWidths).toEqual([0, 1, 0, 0]);
  expect(leftDelStyle.borderColors![1]).toBe("#09090b0e");
  const rightAddStyle = app.viewStyle("id:dv-ctl-hunk-1-row-1-right")!;
  expect(rightAddStyle.backgroundColor).toBe("#eef8f3ff");
  expect(rightAddStyle.borderWidths).toBeUndefined();
  expect(app.texts("id:dv-ctl-hunk-1-row-0-left-old")).toEqual(["1"]);
  expect(app.texts("id:dv-ctl-hunk-1-row-0-left-sign")).toEqual([" "]);
  expect(app.texts("id:dv-ctl-hunk-1-row-0-right-new")).toEqual(["1"]);
  expect(app.texts("id:dv-ctl-hunk-1-row-0-right-sign")).toEqual([" "]);
  expect(app.texts("id:dv-ctl-hunk-1-row-1-left-old")).toEqual(["2"]);
  expect(app.texts("id:dv-ctl-hunk-1-row-1-left-sign")).toEqual(["-"]);
  expect(app.texts("id:dv-ctl-hunk-1-row-1-left-content")).toEqual(["const b = 2;"]);
  expect(app.texts("id:dv-ctl-hunk-1-row-1-right-new")).toEqual(["2"]);
  expect(app.texts("id:dv-ctl-hunk-1-row-1-right-sign")).toEqual(["+"]);
  expect(app.texts("id:dv-ctl-hunk-1-row-1-right-content")).toEqual(["const b = 20;"]);
  const splitRm = app.spanStyle("id:dv-ctl-hunk-1-row-1-left-content >> text:2")!;
  expect(splitRm.color).toBe("#bf2328ff");
  expect(splitRm.backgroundColor).toBe("#ce2d323d");
  const splitAdd = app.spanStyle("id:dv-ctl-hunk-1-row-1-right-content >> text:20")!;
  expect(splitAdd.color).toBe("#156f57ff");
  expect(splitAdd.backgroundColor).toBe("#1a7e643d");
  expect(app.texts("id:dv-ctl-hunk-1-row-2-left-old")).toEqual(["3"]);
  expect(app.texts("id:dv-ctl-hunk-1-row-2-right-new")).toEqual(["3"]);

  // Switch back to unified; generated hunk decisions + Accept all report decisions and apply-all.
  await app.press("id:dv-ctl-mode-item-unified");
  await app.waitUntil(() => app.shows("id:dv-ctl-hunk-1-unified"), { timeout: 3000 });
  expect(app.texts("id:dv-ctl-log")).toEqual(["unified | mode:split ; mode:unified"]);
  expect(app.shows("id:dv-ctl-hunk-1-split")).toBe(false);
  expect(app.layout("id:dv-ctl-hunk-1")).toMatchObject({ x: 17, y: 807, width: 686, height: 185 });
  await app.press("id:dv-ctl-hunk-2-accept");
  await app.waitUntil(() => app.shows("id:dv-ctl-hunk-2-undo"), { timeout: 3000 });
  expect(app.texts("id:dv-ctl-log")).toEqual([
    "unified | mode:split ; mode:unified ; dec:hunk-2:accepted",
  ]);
  expect(app.texts("id:dv-ctl-hunk-2-decision")).toEqual(["Accepted"]);
  expect(app.shows("id:dv-ctl-accept-all")).toBe(true);
  await app.press("id:dv-ctl-accept-all");
  await app.waitUntil(() => app.shows("id:dv-ctl-hunk-1-undo"), { timeout: 3000 });
  expect(app.texts("id:dv-ctl-log")).toEqual([
    "unified | mode:split ; mode:unified ; dec:hunk-2:accepted ; dec:hunk-1:accepted ; apply-all",
  ]);
  expect(app.texts("id:dv-ctl-hunk-1-decision")).toEqual(["Accepted"]);
  expect(app.texts("id:dv-ctl-hunk-2-decision")).toEqual(["Accepted"]);
  expect(app.shows("id:dv-ctl-accept-all")).toBe(false);

  // Chinese card: expand the folded context run and undo the pre-accepted hunk.
  await app.press("id:dv-zh-zh-ctx-expand-2");
  await app.waitUntil(() => app.shows("id:dv-zh-zh-ctx-line-4"), { timeout: 3000 });
  expect(app.shows("id:dv-zh-zh-ctx-expand-2")).toBe(false);
  expect(app.shows("id:dv-zh-zh-ctx-line-9")).toBe(true);
  expect(app.layout("id:dv-zh")).toMatchObject({ x: 16, y: 1240, width: 688, height: 502 });
  expect(app.layout("id:dv-zh-zh-ctx")).toMatchObject({ x: 17, y: 1298, width: 686, height: 353 });
  expect(app.shows("id:dv-zh-zh-done-decision")).toBe(true);
  expect(app.texts("id:dv-zh-zh-done-decision")).toEqual(["已接受"]);
  expect(app.shows("id:dv-zh-accept-all")).toBe(true);
});

test("ToneDiffViewer resolves dark-theme tokens", async () => {
  const app = await open("./entries/diff-viewer.tsx", { colorScheme: "dark", width: 720, height: 2600, platform: "linux" });
  await app.waitFor("id:dv-main-header", { timeout: 3000 });
  await app.wait(200);

  const rootStyle = app.viewStyle("id:dv-main")!;
  expect(rootStyle.backgroundColor).toBe("#171719ff");
  expect(rootStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(rootStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  const headerStyle = app.viewStyle("id:dv-main-header")!;
  expect(headerStyle.borderWidths).toEqual([0, 0, 1, 0]);
  expect(headerStyle.borderColors![2]).toBe("#262629ff");
  const toolbarStyle = app.viewStyle("id:dv-main-h1-toolbar")!;
  expect(toolbarStyle.backgroundColor).toBe("#0f0f10ff");
  expect(toolbarStyle.borderColors![2]).toBe("#ffffff0f");
  const tabStripStyle = app.viewStyle("id:dv-multi-tab-strip")!;
  expect(tabStripStyle.backgroundColor).toBe("#0f0f10ff");
  expect(tabStripStyle.borderColors![2]).toBe("#262629ff");
  const delLine = app.viewStyle("id:dv-main-h1-line-1")!;
  expect(delLine.backgroundColor).toBe("#cf2e3329");
  expect(delLine.borderColors![3]).toBe("#cb3c41ff");
  const addLine = app.viewStyle("id:dv-main-h1-line-2")!;
  expect(addLine.backgroundColor).toBe("#1b7f6529");
  expect(addLine.borderColors![3]).toBe("#237f66ff");
  expect(app.spanStyle("id:dv-main-filename >> text:sync/reconnect-policy.ts")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:dv-main-h1-header >> text:@@ -12,4 +12,5 @@")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:dv-main-stat-add >> text:+2")!.color).toBe("#1fd8a4ff");
  expect(app.spanStyle("id:dv-main-stat-del >> text:-1")!.color).toBe("#ff9592ff");
  expect(app.spanStyle("id:dv-main-h1-line-0-old >> text:12")!.color).toBe("#94949bff");
  const removed = app.spanStyle("id:dv-main-h1-line-1-content >> text:50")!;
  expect(removed.color).toBe("#ff9592ff");
  expect(removed.backgroundColor).toBe("#cb3c413d");
  const added = app.spanStyle("id:dv-main-h1-line-2-content >> text:100")!;
  expect(added.color).toBe("#1fd8a4ff");
  expect(added.backgroundColor).toBe("#237f663d");
  const expandStyle = app.viewStyle("id:dv-multi-h-ctx-expand-2")!;
  expect(expandStyle.borderColors![0]).toBe("#ffffff0f");
  expect(expandStyle.borderColors![2]).toBe("#ffffff0f");
  expect(app.spanStyle("id:dv-multi-h-ctx-expand-2 >> text:Expand 6 hidden lines")!.color).toBe("#b4b4baff");
  const langBadge = app.viewStyle("id:dv-main-language")!;
  expect(langBadge.backgroundColor).toBe("#ffffff13");
  expect(langBadge.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  const doneBadge = app.viewStyle("id:dv-zh-zh-done-decision")!;
  expect(doneBadge.backgroundColor).toBe("#1fd8a41f");
  expect(doneBadge.borderColors).toEqual(["#29a38357", "#29a38357", "#29a38357", "#29a38357"]);
  const rejBadge = app.viewStyle("id:dv-rej-r1-decision")!;
  expect(rejBadge.backgroundColor).toBe("#ff95921f");
  expect(rejBadge.borderColors).toEqual(["#e5484d57", "#e5484d57", "#e5484d57", "#e5484d57"]);
  expect(app.viewStyle("id:dv-rej-r1-scroll")!.opacity).toBeCloseTo(0.52, 2);
});

test("ToneDiffViewer readOnly hides accept, reject and decision controls", async () => {
  const app = await open("./entries/diff-viewer.tsx", { colorScheme: "light", width: 720, height: 3200, platform: "linux" });
  await app.waitFor("id:dv-readonly-header", { timeout: 3000 });
  expect(app.texts("id:dv-readonly-filename")).toEqual(["src/config/readonly.ts"]);
  expect(app.shows("id:dv-readonly-accept-all")).toBe(false);
  expect(app.shows("id:dv-readonly-h1-accept")).toBe(false);
  expect(app.shows("id:dv-readonly-h1-reject")).toBe(false);
  expect(app.shows("id:dv-readonly-h1-decision-group")).toBe(false);
  expect(app.shows("id:dv-readonly-h1-line-0-content")).toBe(true);
  expect(app.texts("id:dv-main-accept-all")).toEqual(["Accept all"]);
});
