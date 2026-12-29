import { expect, open, test } from "nsh/test";
import {
  AGENT_TREE_BAR_GAP,
  AGENT_TREE_BAR_MAX_LEFT_PCT,
  AGENT_TREE_BAR_MIN_WIDTH_PCT,
  AGENT_TREE_BAR_TRACK_HEIGHT,
  AGENT_TREE_BAR_WIDTH,
  AGENT_TREE_DURATION_WIDTH,
  AGENT_TREE_ERROR_PAD_X,
  AGENT_TREE_ERROR_PAD_Y,
  AGENT_TREE_HEADER_GAP,
  AGENT_TREE_HEADER_MARGIN_BOTTOM,
  AGENT_TREE_HEADER_PAD_BOTTOM,
  AGENT_TREE_HEADER_PAD_X,
  AGENT_TREE_INSPECTOR_CODE_MAX_HEIGHT,
  AGENT_TREE_INSPECTOR_CODE_PAD,
  AGENT_TREE_INSPECTOR_BLOCK_GAP,
  AGENT_TREE_INSPECTOR_COL_BASIS,
  AGENT_TREE_INSPECTOR_COLS_GAP,
  AGENT_TREE_INSPECTOR_GAP,
  AGENT_TREE_INSPECTOR_INDENT_BASE,
  AGENT_TREE_INSPECTOR_INDENT_MAX,
  AGENT_TREE_INSPECTOR_MARGIN_Y,
  AGENT_TREE_INSPECTOR_PAD,
  AGENT_TREE_JSON_MAX_CHARS,
  AGENT_TREE_LEFT_BASIS,
  AGENT_TREE_LEFT_GAP,
  AGENT_TREE_MAX_INDENT_DEPTH_PX,
  AGENT_TREE_NAME_GAP,
  AGENT_TREE_NODES_GAP,
  AGENT_TREE_NODE_GAP,
  AGENT_TREE_ROOT_PAD,
  AGENT_TREE_ROLE_PAD_X,
  AGENT_TREE_ROLE_PAD_Y,
  AGENT_TREE_ROW_COLUMN_GAP,
  AGENT_TREE_ROW_GAP,
  AGENT_TREE_ROW_PAD_X,
  AGENT_TREE_ROW_PAD_Y,
  AGENT_TREE_STATUS_ICON_SIZE,
  AGENT_TREE_TOGGLE_ICON_SIZE,
  AGENT_TREE_TOGGLE_SIZE,
  agentTreeInspectorPayload,
  agentTreeLook,
  agentTreeNodeAriaLabel,
  agentTreeNodeHasPayload,
  collectAgentTreeDefaultExpanded,
  collectAgentTreeMaxEndMs,
  computeAgentTreeBar,
  computeAgentTreeIndent,
  computeAgentTreeInspectorIndent,
  formatAgentTreeDuration,
  formatAgentTreeTokens,
  formatAgentTreeTotalDuration,
  formatAgentTreeTotalLabel,
  resolveAgentTreeBarColorToken,
  resolveAgentTreeCopy,
  resolveAgentTreeSelectedId,
  resolveAgentTreeStatusIcon,
  resolveAgentTreeTotalMs,
  safeAgentTreeJsonStringify,
  toneColor,
} from "nsh-tone";
import type { ToneAgentTreeNode } from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;

const MAIN_NODES: ToneAgentTreeNode[] = [
  {
    id: "root",
    name: "docs-coordinator",
    role: "planner",
    status: "done",
    startMs: 0,
    durationMs: 1400,
    tokens: 2450,
    input: { space: "handbook-v3" },
    output: { tracks: ["index", "links"] },
    children: [
      {
        id: "c1",
        name: "doc-indexer",
        role: "worker",
        status: "done",
        startMs: 180,
        durationMs: 620,
        tokens: 1120,
        input: { docs: 148 },
        output: { indexed: 148 },
      },
      {
        id: "c2",
        name: "link-verifier",
        role: "qa",
        status: "running",
        startMs: 820,
        durationMs: 540,
        tokens: 890,
        input: { links: 412 },
        output: { broken: 0 },
      },
    ],
  },
];

const UNCONTROLLED_NODES: ToneAgentTreeNode[] = [
  {
    id: "r",
    name: "orchestrator",
    role: "lead",
    status: "running",
    startMs: 0,
    durationMs: 1200,
    tokens: 3000,
    input: { task: "audit" },
    children: [
      {
        id: "a",
        name: "planner",
        status: "done",
        startMs: 100,
        durationMs: 500,
        tokens: 400,
        output: { steps: 3 },
        children: [
          {
            id: "a1",
            name: "scout",
            status: "error",
            startMs: 200,
            durationMs: 300,
            tokens: 50,
            error: "timeout after 300ms",
          },
        ],
      },
      {
        id: "b",
        name: "verifier",
        status: "queued",
        startMs: 650,
        durationMs: 550,
      },
    ],
  },
];

const ZH_NODES: ToneAgentTreeNode[] = [
  {
    id: "root",
    name: "编排器",
    status: "done",
    startMs: 0,
    durationMs: 2500,
    tokens: 1234,
    input: { 任务: "核对文档" },
    output: { 完成: true },
    children: [
      {
        id: "child",
        name: "检索代理",
        role: "检索",
        status: "done",
        startMs: 500,
        durationMs: 1500,
        tokens: 2000,
      },
    ],
  },
];

test("agent tree foundation: constants, copy, formatting, bars, payloads and look styles", () => {
  // Constants.
  expect(AGENT_TREE_MAX_INDENT_DEPTH_PX).toBe(18);
  expect(AGENT_TREE_INSPECTOR_INDENT_BASE).toBe(24);
  expect(AGENT_TREE_INSPECTOR_INDENT_MAX).toBe(48);
  expect(AGENT_TREE_BAR_MAX_LEFT_PCT).toBe(96);
  expect(AGENT_TREE_BAR_MIN_WIDTH_PCT).toBe(3);
  expect(AGENT_TREE_BAR_TRACK_HEIGHT).toBe(8);
  expect(AGENT_TREE_BAR_WIDTH).toBe(208);
  expect(AGENT_TREE_BAR_GAP).toBe(10);
  expect(AGENT_TREE_DURATION_WIDTH).toBe(48);
  expect(AGENT_TREE_ROW_PAD_X).toBe(10);
  expect(AGENT_TREE_ROW_PAD_Y).toBe(8);
  expect(AGENT_TREE_ROW_GAP).toBe(6);
  expect(AGENT_TREE_ROW_COLUMN_GAP).toBe(8);
  expect(AGENT_TREE_LEFT_BASIS).toBe(180);
  expect(AGENT_TREE_LEFT_GAP).toBe(6);
  expect(AGENT_TREE_NAME_GAP).toBe(8);
  expect(AGENT_TREE_NODE_GAP).toBe(4);
  expect(AGENT_TREE_NODES_GAP).toBe(2);
  expect(AGENT_TREE_ROOT_PAD).toBe(12);
  expect(AGENT_TREE_HEADER_PAD_X).toBe(10);
  expect(AGENT_TREE_HEADER_PAD_BOTTOM).toBe(8);
  expect(AGENT_TREE_HEADER_MARGIN_BOTTOM).toBe(8);
  expect(AGENT_TREE_HEADER_GAP).toBe(8);
  expect(AGENT_TREE_TOGGLE_SIZE).toBe(20);
  expect(AGENT_TREE_TOGGLE_ICON_SIZE).toBe(12);
  expect(AGENT_TREE_STATUS_ICON_SIZE).toBe(12);
  expect(AGENT_TREE_ROLE_PAD_X).toBe(6);
  expect(AGENT_TREE_ROLE_PAD_Y).toBe(2);
  expect(AGENT_TREE_INSPECTOR_PAD).toBe(12);
  expect(AGENT_TREE_INSPECTOR_GAP).toBe(8);
  expect(AGENT_TREE_INSPECTOR_MARGIN_Y).toBe(4);
  expect(AGENT_TREE_INSPECTOR_BLOCK_GAP).toBe(4);
  expect(AGENT_TREE_INSPECTOR_COLS_GAP).toBe(8);
  expect(AGENT_TREE_INSPECTOR_COL_BASIS).toBe(240);
  expect(AGENT_TREE_INSPECTOR_CODE_PAD).toBe(8);
  expect(AGENT_TREE_INSPECTOR_CODE_MAX_HEIGHT).toBe(144);
  expect(AGENT_TREE_ERROR_PAD_X).toBe(10);
  expect(AGENT_TREE_ERROR_PAD_Y).toBe(6);
  expect(AGENT_TREE_JSON_MAX_CHARS).toBe(64_000);

  // Copy.
  expect(resolveAgentTreeCopy()).toEqual({
    title: "Multi-Agent Execution Tree",
    total: "Total",
    expandBranch: "Expand branch",
    collapseBranch: "Collapse branch",
    inspectorTitle: "Input / Output Inspector",
    copyJson: "Copy JSON",
    copied: "Copied",
    input: "Input",
    output: "Output",
  });
  expect(resolveAgentTreeCopy("en")).toEqual(resolveAgentTreeCopy());
  expect(resolveAgentTreeCopy("zh")).toEqual({
    title: "Multi-Agent 执行树",
    total: "总耗时",
    expandBranch: "展开分支",
    collapseBranch: "收起分支",
    inspectorTitle: "输入 / 输出检查器",
    copyJson: "复制 JSON",
    copied: "已复制",
    input: "输入",
    output: "输出",
  });
  expect(resolveAgentTreeCopy("zh-CN").copyJson).toBe("复制 JSON");

  // Tree collection and totals.
  expect(collectAgentTreeMaxEndMs([])).toBe(1);
  expect(collectAgentTreeMaxEndMs(MAIN_NODES)).toBe(1400);
  expect(collectAgentTreeMaxEndMs(UNCONTROLLED_NODES)).toBe(1200);
  expect(
    collectAgentTreeMaxEndMs([
      {
        id: "deep",
        name: "deep",
        status: "done",
        startMs: 1000,
        durationMs: 600,
      },
    ]),
  ).toBe(1600);
  expect(
    collectAgentTreeMaxEndMs([{ id: "z", name: "z", status: "queued", startMs: 0, durationMs: 0 }]),
  ).toBe(1);
  expect(collectAgentTreeDefaultExpanded(MAIN_NODES)).toEqual(["root"]);
  expect(collectAgentTreeDefaultExpanded(UNCONTROLLED_NODES)).toEqual(["r", "a"]);
  expect(
    collectAgentTreeDefaultExpanded([
      { id: "leaf", name: "leaf", status: "done", startMs: 0, durationMs: 10 },
    ]),
  ).toEqual([]);
  expect(collectAgentTreeDefaultExpanded([])).toEqual([]);
  expect(resolveAgentTreeTotalMs(undefined, MAIN_NODES)).toBe(1400);
  expect(resolveAgentTreeTotalMs(2000, MAIN_NODES)).toBe(2000);
  expect(resolveAgentTreeTotalMs(undefined, [])).toBe(1);

  // Duration formatting.
  expect(formatAgentTreeDuration(0)).toBe("0ms");
  expect(formatAgentTreeDuration(540)).toBe("540ms");
  expect(formatAgentTreeDuration(999)).toBe("999ms");
  expect(formatAgentTreeDuration(1000)).toBe("1.0s");
  expect(formatAgentTreeDuration(1400)).toBe("1.4s");
  expect(formatAgentTreeDuration(2500)).toBe("2.5s");
  expect(formatAgentTreeTotalDuration(0)).toBe("0.00s");
  expect(formatAgentTreeTotalDuration(1)).toBe("0.00s");
  expect(formatAgentTreeTotalDuration(999)).toBe("1.00s");
  expect(formatAgentTreeTotalDuration(1400)).toBe("1.40s");
  expect(formatAgentTreeTotalDuration(2500)).toBe("2.50s");
  expect(formatAgentTreeTotalDuration(12000)).toBe("12.00s");
  expect(formatAgentTreeTotalLabel(1400, "en")).toBe("Total 1.40s");
  expect(formatAgentTreeTotalLabel(1400, "zh-CN")).toBe("总耗时 1.40s");
  expect(formatAgentTreeTotalLabel(1400)).toBe("Total 1.40s");
  expect(formatAgentTreeTokens(2450, "en")).toBe("2,450 tok");
  expect(formatAgentTreeTokens(890, "zh")).toBe("890 tok");
  expect(formatAgentTreeTokens(1234, "zh-CN")).toBe("1,234 tok");
  expect(formatAgentTreeTokens(1234567, "en")).toBe("1,234,567 tok");
  expect(formatAgentTreeTokens(0)).toBe("0 tok");

  // Status glyphs and bar colours.
  expect(resolveAgentTreeStatusIcon("running")).toBe("spinner");
  expect(resolveAgentTreeStatusIcon("done")).toBe("check");
  expect(resolveAgentTreeStatusIcon("error")).toBe("circle-x");
  expect(resolveAgentTreeStatusIcon("queued")).toBe("clock");
  expect(resolveAgentTreeStatusIcon()).toBe("clock");
  expect(resolveAgentTreeStatusIcon("bogus")).toBe("clock");
  expect(resolveAgentTreeBarColorToken("error", 0)).toBe("tone-danger");
  expect(resolveAgentTreeBarColorToken("error", 2)).toBe("tone-danger");
  expect(resolveAgentTreeBarColorToken("running", 0)).toBe("tone-chart-4");
  expect(resolveAgentTreeBarColorToken("running", 2)).toBe("tone-chart-4");
  expect(resolveAgentTreeBarColorToken("done", 0)).toBe("tone-chart-1");
  expect(resolveAgentTreeBarColorToken("queued", 0)).toBe("tone-chart-1");
  expect(resolveAgentTreeBarColorToken("done", 1)).toBe("tone-chart-2");

  // Waterfall placement.
  expect(computeAgentTreeBar({ startMs: 0, durationMs: 1400 }, 1400)).toEqual({
    leftPct: 0,
    widthPct: 100,
  });
  const c1Bar = computeAgentTreeBar({ startMs: 180, durationMs: 620 }, 1400);
  expect(c1Bar.leftPct).toBeCloseTo(12.857142857, 6);
  expect(c1Bar.widthPct).toBeCloseTo(44.285714286, 6);
  const c2Bar = computeAgentTreeBar({ startMs: 820, durationMs: 540 }, 1400);
  expect(c2Bar.leftPct).toBeCloseTo(58.571428571, 6);
  expect(c2Bar.widthPct).toBeCloseTo(38.571428571, 6);
  const clamped = computeAgentTreeBar({ startMs: 1380, durationMs: 500 }, 1400);
  expect(clamped.leftPct).toBe(96);
  expect(clamped.widthPct).toBe(4);
  const tiny = computeAgentTreeBar({ startMs: 0, durationMs: 1 }, 1400);
  expect(tiny.leftPct).toBe(0);
  expect(tiny.widthPct).toBe(3);
  expect(computeAgentTreeBar({ startMs: 0, durationMs: 500 }, 0)).toEqual({
    leftPct: 0,
    widthPct: 100,
  });
  expect(computeAgentTreeBar({ startMs: 0, durationMs: 0 }, 0)).toEqual({
    leftPct: 0,
    widthPct: 3,
  });
  expect(computeAgentTreeBar({ startMs: 0, durationMs: 500 }, Number.NaN)).toEqual({
    leftPct: 0,
    widthPct: 100,
  });

  // Payload presence, indents, selection and reader names.
  expect(agentTreeNodeHasPayload(MAIN_NODES[0]!.children![1]!)).toBe(true);
  expect(agentTreeNodeHasPayload({ id: "x", name: "x", status: "queued", startMs: 0, durationMs: 0 })).toBe(false);
  expect(
    agentTreeNodeHasPayload({ id: "x", name: "x", status: "error", startMs: 0, durationMs: 0, error: "" }),
  ).toBe(false);
  expect(
    agentTreeNodeHasPayload({ id: "x", name: "x", status: "error", startMs: 0, durationMs: 0, error: "boom" }),
  ).toBe(true);
  expect(
    agentTreeNodeHasPayload({ id: "x", name: "x", status: "done", startMs: 0, durationMs: 0, input: null }),
  ).toBe(true);
  expect(
    agentTreeNodeHasPayload({ id: "x", name: "x", status: "done", startMs: 0, durationMs: 0, output: 0 }),
  ).toBe(true);
  expect(computeAgentTreeIndent(0)).toBe(0);
  expect(computeAgentTreeIndent(1)).toBe(18);
  expect(computeAgentTreeIndent(2)).toBe(36);
  expect(computeAgentTreeIndent(3)).toBe(54);
  expect(computeAgentTreeInspectorIndent(0)).toBe(24);
  expect(computeAgentTreeInspectorIndent(1)).toBe(42);
  expect(computeAgentTreeInspectorIndent(2)).toBe(48);
  expect(computeAgentTreeInspectorIndent(3)).toBe(48);
  expect(resolveAgentTreeSelectedId(undefined, "c1")).toBe("c1");
  expect(resolveAgentTreeSelectedId("root", "c1")).toBe("root");
  expect(resolveAgentTreeSelectedId(null, "c1")).toBeNull();
  expect(resolveAgentTreeSelectedId(undefined, null)).toBeNull();
  expect(agentTreeNodeAriaLabel(MAIN_NODES[0]!, "en")).toBe("docs-coordinator planner 2,450 tok");
  expect(agentTreeNodeAriaLabel(ZH_NODES[0]!, "zh-CN")).toBe("编排器 1,234 tok");
  expect(agentTreeNodeAriaLabel(UNCONTROLLED_NODES[0]!.children![1]!, "en")).toBe("verifier");
  expect(agentTreeInspectorPayload(MAIN_NODES[0]!.children![0]!)).toEqual({
    input: { docs: 148 },
    output: { indexed: 148 },
    error: undefined,
  });

  // Safe JSON serialization.
  expect(safeAgentTreeJsonStringify(undefined)).toBe("undefined");
  expect(safeAgentTreeJsonStringify(() => 1)).toBe("undefined");
  expect(safeAgentTreeJsonStringify({ docs: 148 })).toBe('{\n  "docs": 148\n}');
  expect(safeAgentTreeJsonStringify([1, 2])).toBe("[\n  1,\n  2\n]");
  expect(safeAgentTreeJsonStringify({ n: BigInt(10) })).toBe('{\n  "n": "10n"\n}');
  const circular: Record<string, unknown> = { a: 1 };
  circular.self = circular;
  expect(safeAgentTreeJsonStringify(circular)).toBe('{\n  "a": 1,\n  "self": "[Circular]"\n}');
  const shared = { x: 1 };
  expect(safeAgentTreeJsonStringify({ a: shared, b: shared })).toBe(
    '{\n  "a": {\n    "x": 1\n  },\n  "b": "[Circular]"\n}',
  );
  expect(safeAgentTreeJsonStringify({ abcdef: 1 }, 8)).toBe('{\n  "abc\n… [truncated 9 chars]');
  expect(safeAgentTreeJsonStringify({ value: "abcdefghij" }, 10)).toBe(
    '{\n  "value\n… [truncated 17 chars]',
  );
  const bad = {
    toJSON() {
      throw new Error("boom");
    },
  };
  expect(safeAgentTreeJsonStringify(bad)).toBe("[object Object]");

  // Look styles (light tokens).
  const look = agentTreeLook({ style: { marginTop: 4 } });
  const root = rec(look.rootStyle);
  expect(root.width).toBe("100%");
  expect(root.flexDirection).toBe("column");
  expect(root.minWidth).toBe(0);
  expect(root.borderRadius).toBe(22);
  expect(root.borderWidth).toBe(1);
  expect(root.borderColor).toBe("#e8e8ebff");
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.padding).toBe(12);
  expect(root.marginTop).toBe(4);
  const header = rec(look.headerStyle);
  expect(header.flexDirection).toBe("row");
  expect(header.alignItems).toBe("center");
  expect(header.justifyContent).toBe("space-between");
  expect(header.gap).toBe(8);
  expect(header.marginBottom).toBe(8);
  expect(header.borderBottomWidth).toBe(1);
  expect(header.borderBottomColor).toBe("#09090b0e");
  expect(header.paddingHorizontal).toBe(10);
  expect(header.paddingBottom).toBe(8);
  const title = rec(look.titleStyle);
  expect(title.fontSize).toBe(14);
  expect(title.fontWeight).toBe(600);
  expect(title.lineHeight).toBe(21);
  expect(title.color).toBe("#09090bff");
  const total = rec(look.totalStyle);
  expect(total.fontFamily).toContain("ui-monospace");
  expect(total.fontSize).toBe(13);
  expect(total.lineHeight).toBe(19.5);
  expect(total.fontVariant).toEqual(["tabular-nums"]);
  expect(total.color).toBe("#5e5e65ff");
  expect(rec(look.nodesStyle).gap).toBe(2);
  expect(rec(look.nodesStyle).flexDirection).toBe("column");
  expect(rec(look.nodeWrapStyle).gap).toBe(4);
  const rowSelected = rec(look.rowStyle(true));
  expect(rowSelected.flexDirection).toBe("row");
  expect(rowSelected.flexWrap).toBe("wrap");
  expect(rowSelected.alignItems).toBe("center");
  expect(rowSelected.justifyContent).toBe("space-between");
  expect(rowSelected.rowGap).toBe(6);
  expect(rowSelected.columnGap).toBe(8);
  expect(rowSelected.borderRadius).toBe(16);
  expect(rowSelected.paddingHorizontal).toBe(10);
  expect(rowSelected.paddingVertical).toBe(8);
  expect(rowSelected.backgroundColor).toBe(toneColor("tone-bg-selected"));
  expect(rowSelected.transitionProperty).toBe("background-color");
  expect(rec(look.rowStyle(false)).backgroundColor).toBe(toneColor("transparent"));
  expect(rec(look.rowHoverStyle(false)).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(rec(look.rowHoverStyle(true)).backgroundColor).toBe(toneColor("tone-bg-selected"));
  const left = rec(look.leftStyle(2));
  expect(left.flexDirection).toBe("row");
  expect(left.alignItems).toBe("center");
  expect(left.gap).toBe(6);
  expect(left.flexGrow).toBe(1);
  expect(left.flexShrink).toBe(1);
  expect(left.flexBasis).toBe(180);
  expect(left.minWidth).toBe(0);
  expect(left.paddingLeft).toBe(36);
  const toggle = rec(look.toggleStyle);
  expect(toggle.width).toBe(20);
  expect(toggle.height).toBe(20);
  expect(toggle.borderRadius).toBe(6);
  expect(toggle.alignItems).toBe("center");
  expect(toggle.justifyContent).toBe("center");
  expect(rec(look.toggleHoverStyle).backgroundColor).toBe(toneColor("tone-bg-muted"));
  expect(String(rec(look.toggleFocusVisibleStyle).boxShadow)).toContain("0 0");
  expect(rec(look.toggleIconStyle(true)).transform).toBe("rotate(90deg)");
  expect(rec(look.toggleIconStyle(false)).transform).toBe("rotate(0deg)");
  expect(rec(look.toggleIconStyle(true)).transitionProperty).toBe("transform");
  expect(look.toggleIconTint(true)).toBe("#09090bff");
  expect(look.toggleIconTint(false)).toBe("#4c4c52ff");
  expect(rec(look.toggleSpacerStyle).width).toBe(20);
  expect(rec(look.toggleSpacerStyle).height).toBe(20);
  const nameButton = rec(look.nameButtonStyle);
  expect(nameButton.flexDirection).toBe("row");
  expect(nameButton.alignItems).toBe("center");
  expect(nameButton.gap).toBe(8);
  expect(nameButton.flexGrow).toBe(1);
  expect(nameButton.minWidth).toBe(0);
  expect(rec(look.statusIconWrapStyle).width).toBe(12);
  expect(rec(look.statusIconWrapStyle).height).toBe(12);
  const name = rec(look.nameStyle);
  expect(name.fontSize).toBe(14);
  expect(name.fontWeight).toBe(500);
  expect(name.lineHeight).toBe(21);
  expect(name.color).toBe("#09090bff");
  expect(name.numberOfLines).toBe(1);
  expect(name.textOverflow).toBe("ellipsis");
  const role = rec(look.roleStyle);
  expect(role.fontFamily).toContain("ui-monospace");
  expect(role.fontSize).toBe(13);
  expect(role.lineHeight).toBe(19.5);
  expect(role.color).toBe("#4c4c52ff");
  expect(role.backgroundColor).toBe("#fafafaff");
  expect(role.borderWidth).toBe(1);
  expect(role.borderColor).toBe("#e8e8ebff");
  expect(role.borderRadius).toBe(6);
  expect(role.paddingHorizontal).toBe(6);
  expect(role.paddingVertical).toBe(2);
  const tokens = rec(look.tokensStyle);
  expect(tokens.fontFamily).toContain("ui-monospace");
  expect(tokens.fontSize).toBe(13);
  expect(tokens.fontVariant).toEqual(["tabular-nums"]);
  expect(tokens.color).toBe("#5e5e65ff");
  const timing = rec(look.timingButtonStyle);
  expect(timing.flexDirection).toBe("row");
  expect(timing.alignItems).toBe("center");
  expect(timing.gap).toBe(10);
  expect(timing.width).toBe(208);
  expect(timing.flexShrink).toBe(0);
  const track = rec(look.trackStyle);
  expect(track.flexGrow).toBe(1);
  expect(track.flexShrink).toBe(1);
  expect(track.height).toBe(8);
  expect(track.borderRadius).toBe(9999);
  expect(track.overflow).toBe("hidden");
  expect(track.backgroundColor).toBe(toneColor("tone-bg-muted"));
  const barRoot = rec(look.barStyle("done", 0, 0, 1400, 1400));
  expect(barRoot.position).toBe("absolute");
  expect(barRoot.top).toBe(0);
  expect(barRoot.bottom).toBe(0);
  expect(barRoot.left).toBe("0%");
  expect(barRoot.width).toBe("100%");
  expect(barRoot.borderRadius).toBe(9999);
  expect(barRoot.backgroundColor).toBe(toneColor("tone-chart-1"));
  const barRunning = rec(look.barStyle("running", 1, 180, 620, 1400));
  expect(barRunning.left).toBe(`${c1Bar.leftPct}%`);
  expect(barRunning.width).toBe(`${c1Bar.widthPct}%`);
  expect(barRunning.backgroundColor).toBe(toneColor("tone-chart-4"));
  expect(rec(look.barStyle("error", 1, 0, 10, 100)).backgroundColor).toBe(toneColor("tone-danger"));
  expect(rec(look.barStyle("done", 1, 0, 100, 100)).backgroundColor).toBe(toneColor("tone-chart-2"));
  const duration = rec(look.durationStyle);
  expect(duration.fontFamily).toContain("ui-monospace");
  expect(duration.fontSize).toBe(13);
  expect(duration.fontVariant).toEqual(["tabular-nums"]);
  expect(duration.width).toBe(48);
  expect(duration.textAlign).toBe("end");
  expect(duration.color).toBe("#4c4c52ff");
  expect(rec(look.childrenStyle).gap).toBe(4);
  expect(rec(look.inspectorWrapStyle(0)).paddingLeft).toBe(24);
  expect(rec(look.inspectorWrapStyle(1)).paddingLeft).toBe(42);
  expect(rec(look.inspectorWrapStyle(2)).paddingLeft).toBe(48);
  const panel = rec(look.inspectorPanelStyle);
  expect(panel.flexDirection).toBe("column");
  expect(panel.gap).toBe(8);
  expect(panel.borderRadius).toBe(16);
  expect(panel.backgroundColor).toBe("#fafafaff");
  expect(panel.padding).toBe(12);
  expect(panel.marginVertical).toBe(4);
  expect(panel.minWidth).toBe(0);
  const inspHead = rec(look.inspectorHeaderStyle);
  expect(inspHead.flexDirection).toBe("row");
  expect(inspHead.justifyContent).toBe("space-between");
  expect(inspHead.gap).toBe(8);
  const inspTitle = rec(look.inspectorTitleStyle);
  expect(inspTitle.fontSize).toBe(13);
  expect(inspTitle.fontWeight).toBe(600);
  expect(inspTitle.color).toBe("#4c4c52ff");
  const grid = rec(look.inspectorGridStyle);
  expect(grid.flexDirection).toBe("row");
  expect(grid.flexWrap).toBe("wrap");
  expect(grid.alignItems).toBe("flex-start");
  expect(grid.gap).toBe(8);
  const col = rec(look.inspectorColStyle);
  expect(col.flexDirection).toBe("column");
  expect(col.flexGrow).toBe(1);
  expect(col.flexBasis).toBe(240);
  expect(col.gap).toBe(4);
  const label = rec(look.inspectorLabelStyle);
  expect(label.fontSize).toBe(13);
  expect(label.fontWeight).toBe(500);
  expect(label.color).toBe("#5e5e65ff");
  const jsonBox = rec(look.jsonScrollStyle);
  expect(jsonBox.width).toBe("100%");
  expect(jsonBox.maxHeight).toBe(144);
  expect(jsonBox.borderRadius).toBe(10);
  expect(jsonBox.backgroundColor).toBe("#ffffffff");
  expect(jsonBox.overflow).toBe("hidden");
  const jsonLines = rec(look.jsonLinesStyle);
  expect(jsonLines.padding).toBe(8);
  expect(jsonLines.flexDirection).toBe("column");
  const jsonLine = rec(look.jsonLineStyle);
  expect(jsonLine.fontFamily).toContain("ui-monospace");
  expect(jsonLine.fontSize).toBe(13);
  expect(jsonLine.lineHeight).toBe(19.5);
  expect(jsonLine.color).toBe("#323236ff");
  expect(jsonLine.flexShrink).toBe(0);
  expect(jsonLine.numberOfLines).toBe(1);
  const errorStyle = rec(look.errorStyle);
  expect(errorStyle.fontFamily).toContain("ui-monospace");
  expect(errorStyle.fontSize).toBe(13);
  expect(errorStyle.lineHeight).toBe(19.5);
  expect(errorStyle.color).toBe("#bf2328ff");
  expect(errorStyle.backgroundColor).toBe("#fdf1f2ff");
  expect(errorStyle.borderRadius).toBe(10);
  expect(errorStyle.paddingHorizontal).toBe(10);
  expect(errorStyle.paddingVertical).toBe(6);
  expect(look.ink).toBe("#09090bff");
  expect(look.secondaryInk).toBe("#323236ff");
  expect(look.mutedInk).toBe("#4c4c52ff");
  expect(look.faintInk).toBe("#5e5e65ff");
  expect(look.dangerInk).toBe(toneColor("tone-danger"));
});

test("ToneAgentTree renders header, nodes, timing bars, selected inspector and zh copy", async () => {
  const app = await open("./entries/agent-tree.tsx", { colorScheme: "light", width: 720, height: 1800, platform: "linux" });
  await app.waitFor("id:at-main-header", { timeout: 3000 });
  await app.wait(200);

  // Main controlled tree with c1 selected.
  expect(app.layout("id:at-main")).toMatchObject({ x: 16, y: 16, width: 688, height: 367 });
  const rootStyle = app.viewStyle("id:at-main")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(rootStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(rootStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.layout("id:at-main-header")).toMatchObject({ x: 29, y: 29, width: 662, height: 30 });
  const headerStyle = app.viewStyle("id:at-main-header")!;
  expect(headerStyle.borderWidths).toEqual([0, 0, 1, 0]);
  expect(headerStyle.borderColors![2]).toBe("#09090b0e");
  expect(app.layout("id:at-main-title")).toMatchObject({ x: 39, y: 29, width: 201, height: 21 });
  expect(app.texts("id:at-main-title")).toEqual(["Multi-Agent Execution Tree"]);
  const titleSpan = app.spanStyle("id:at-main-title >> text:Multi-Agent Execution Tree")!;
  expect(titleSpan.fontSize).toBe(14);
  expect(titleSpan.fontWeight).toBe(600);
  expect(titleSpan.lineHeight).toBe(21);
  expect(titleSpan.color).toBe("#09090bff");
  expect(app.layout("id:at-main-total")).toMatchObject({ x: 602, y: 30, width: 79, height: 19 });
  expect(app.texts("id:at-main-total")).toEqual(["Total 1.40s"]);
  const totalSpan = app.spanStyle("id:at-main-total >> text:Total 1.40s")!;
  expect(totalSpan.fontSize).toBe(13);
  expect(totalSpan.lineHeight).toBe(19.5);
  expect(totalSpan.color).toBe("#5e5e65ff");
  expect(totalSpan.fontFamily).toContain("ui-monospace");

  // Root node row: toggle, select button, name, role chip, tokens, timing bar, duration.
  expect(app.layout("id:at-main-nodes")).toMatchObject({ x: 29, y: 67, width: 662, height: 303 });
  expect(app.layout("id:at-main-node-root")).toMatchObject({ x: 29, y: 67, width: 662, height: 303 });
  expect(app.layout("id:at-main-row-root")).toMatchObject({ x: 29, y: 67, width: 662, height: 42 });
  expect(app.layout("id:at-main-left-root")).toMatchObject({ x: 39, y: 75, width: 426, height: 26 });
  expect(app.layout("id:at-main-toggle-root")).toMatchObject({ x: 39, y: 78, width: 20, height: 20 });
  expect(app.layout("id:at-main-toggle-icon-root")).toMatchObject({ x: 43, y: 82, width: 12, height: 12 });
  expect(app.layout("id:at-main-select-root")).toMatchObject({ x: 65, y: 75, width: 400, height: 26 });
  expect(app.layout("id:at-main-status-icon-root")).toMatchObject({ x: 65, y: 82, width: 12, height: 12 });
  expect(app.layout("id:at-main-name-root")).toMatchObject({ x: 85, y: 77, width: 124, height: 21 });
  expect(app.layout("id:at-main-role-root")).toMatchObject({ x: 217, y: 75, width: 65, height: 26 });
  expect(app.layout("id:at-main-tokens-root")).toMatchObject({ x: 290, y: 78, width: 65, height: 20 });
  expect(app.layout("id:at-main-timing-root")).toMatchObject({ x: 473, y: 78, width: 208, height: 20 });
  expect(app.layout("id:at-main-duration-root")).toMatchObject({ x: 633, y: 78, width: 48, height: 20 });
  expect(app.layout("id:at-main-children-root")).toMatchObject({ x: 29, y: 113, width: 662, height: 257 });
  expect(app.texts("id:at-main-name-root")).toEqual(["docs-coordinator"]);
  expect(app.texts("id:at-main-role-root")).toEqual(["planner"]);
  expect(app.texts("id:at-main-tokens-root")).toEqual(["2,450 tok"]);
  expect(app.texts("id:at-main-duration-root")).toEqual(["1.4s"]);
  const nameSpan = app.spanStyle("id:at-main-name-root >> text:docs-coordinator")!;
  expect(nameSpan.fontSize).toBe(14);
  expect(nameSpan.fontWeight).toBe(500);
  expect(nameSpan.lineHeight).toBe(21);
  expect(nameSpan.color).toBe("#09090bff");
  expect(app.spanStyle("id:at-main-role-root >> text:planner")!.color).toBe("#4c4c52ff");
  expect(app.spanStyle("id:at-main-role-root >> text:planner")!.fontSize).toBe(13);
  expect(app.spanStyle("id:at-main-tokens-root >> text:2,450 tok")!.color).toBe("#5e5e65ff");
  expect(app.spanStyle("id:at-main-duration-root >> text:1.4s")!.color).toBe("#4c4c52ff");
  expect(app.spanStyle("id:at-main-duration-root >> text:1.4s")!.fontSize).toBe(13);

  // Waterfall tracks and bars: root chart-1 full width, c1 fallback tone, c2 running chart-4.
  expect(app.layout("id:at-main-track-root")).toMatchObject({ x: 473, y: 84, width: 150, height: 8 });
  expect(app.layout("id:at-main-bar-root")).toMatchObject({ x: 473, y: 84, width: 150, height: 8 });
  const rootRowStyle = app.viewStyle("id:at-main-row-root")!;
  expect(rootRowStyle.backgroundColor).toBeUndefined();
  expect(rootRowStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  const trackStyle = app.viewStyle("id:at-main-track-root")!;
  expect(trackStyle.backgroundColor).toBe("#09090b0b");
  expect(trackStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  const barRootStyle = app.viewStyle("id:at-main-bar-root")!;
  expect(barRootStyle.backgroundColor).toBe("#09090bff");
  expect(barRootStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.viewStyle("id:at-main-bar-c1")!.backgroundColor).toBe("#52525bff");
  expect(app.viewStyle("id:at-main-bar-c2")!.backgroundColor).toBe("#e54d2eff");
  expect(app.layout("id:at-main-bar-c1")).toMatchObject({ x: 492, y: 129, width: 67, height: 8 });
  expect(app.layout("id:at-main-track-c1")).toMatchObject({ x: 473, y: 129, width: 150, height: 8 });

  // Selected child c1 row: selected fill, leaf spacer, child metrics, open inspector.
  expect(app.layout("id:at-main-node-c1")).toMatchObject({ x: 29, y: 113, width: 662, height: 211 });
  expect(app.layout("id:at-main-row-c1")).toMatchObject({ x: 29, y: 113, width: 662, height: 41 });
  expect(app.layout("id:at-main-left-c1")).toMatchObject({ x: 39, y: 121, width: 426, height: 25 });
  expect(app.layout("id:at-main-toggle-spacer-c1")).toMatchObject({ x: 57, y: 123, width: 20, height: 20 });
  expect(app.shows("id:at-main-toggle-c1")).toBe(false);
  expect(app.layout("id:at-main-select-c1")).toMatchObject({ x: 83, y: 121, width: 382, height: 25 });
  expect(app.layout("id:at-main-status-icon-c1")).toMatchObject({ x: 83, y: 127, width: 12, height: 12 });
  expect(app.layout("id:at-main-name-c1")).toMatchObject({ x: 103, y: 123, width: 85, height: 21 });
  expect(app.layout("id:at-main-role-c1")).toMatchObject({ x: 196, y: 121, width: 57, height: 25 });
  expect(app.layout("id:at-main-tokens-c1")).toMatchObject({ x: 261, y: 124, width: 65, height: 19 });
  expect(app.layout("id:at-main-timing-c1")).toMatchObject({ x: 473, y: 124, width: 208, height: 19 });
  expect(app.layout("id:at-main-duration-c1")).toMatchObject({ x: 633, y: 124, width: 48, height: 19 });
  expect(app.texts("id:at-main-name-c1")).toEqual(["doc-indexer"]);
  expect(app.texts("id:at-main-role-c1")).toEqual(["worker"]);
  expect(app.texts("id:at-main-tokens-c1")).toEqual(["1,120 tok"]);
  expect(app.texts("id:at-main-duration-c1")).toEqual(["620ms"]);
  const selectedRow = app.viewStyle("id:at-main-row-c1")!;
  expect(selectedRow.backgroundColor).toBe("#09090b0f");
  expect(selectedRow.cornerRadii).toEqual([16, 16, 16, 16]);

  // c2 (running, selected=false): status icon present, spinner wrapper size, duration.
  expect(app.layout("id:at-main-node-c2")).toMatchObject({ x: 29, y: 328, width: 662, height: 42 });
  expect(app.layout("id:at-main-status-icon-c2")).toMatchObject({ x: 83, y: 343, width: 12, height: 12 });
  expect(app.texts("id:at-main-name-c2")).toEqual(["link-verifier"]);
  expect(app.texts("id:at-main-tokens-c2")).toEqual(["890 tok"]);
  expect(app.texts("id:at-main-duration-c2")).toEqual(["540ms"]);

  // Inspector on c1: indent 42, subtle panel, input / output columns, copy button, JSON lines.
  expect(app.layout("id:at-main-inspector-wrap-c1")).toMatchObject({ x: 29, y: 158, width: 662, height: 166 });
  expect(app.layout("id:at-main-inspector-c1")).toMatchObject({ x: 71, y: 162, width: 620, height: 158 });
  const inspectorStyle = app.viewStyle("id:at-main-inspector-c1")!;
  expect(inspectorStyle.backgroundColor).toBe("#fafafaff");
  expect(inspectorStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.layout("id:at-main-inspector-head-c1")).toMatchObject({ x: 83, y: 174, width: 596, height: 28 });
  expect(app.layout("id:at-main-inspector-title-c1")).toMatchObject({ x: 83, y: 178, width: 172, height: 20 });
  expect(app.texts("id:at-main-inspector-title-c1")).toEqual(["Input / Output Inspector"]);
  const inspTitleSpan = app.spanStyle("id:at-main-inspector-title-c1 >> text:Input / Output Inspector")!;
  expect(inspTitleSpan.fontSize).toBe(13);
  expect(inspTitleSpan.fontWeight).toBe(600);
  expect(inspTitleSpan.color).toBe("#4c4c52ff");
  expect(app.layout("id:at-main-inspector-copy-c1")).toMatchObject({ x: 568, y: 174, width: 111, height: 28 });
  expect(app.texts("id:at-main-inspector-copy-c1")).toEqual(["Copy JSON"]);
  expect(app.layout("id:at-main-inspector-grid-c1")).toMatchObject({ x: 83, y: 210, width: 596, height: 98 });
  expect(app.layout("id:at-main-input-c1")).toMatchObject({ x: 83, y: 210, width: 294, height: 98 });
  expect(app.layout("id:at-main-input-label-c1")).toMatchObject({ x: 83, y: 210, width: 294, height: 20 });
  expect(app.texts("id:at-main-input-label-c1")).toEqual(["Input"]);
  expect(app.spanStyle("id:at-main-input-label-c1 >> text:Input")!.color).toBe("#5e5e65ff");
  expect(app.spanStyle("id:at-main-input-label-c1 >> text:Input")!.fontWeight).toBe(500);
  expect(app.layout("id:at-main-input-box-c1")).toMatchObject({ x: 83, y: 234, width: 294, height: 74 });
  expect(app.layout("id:at-main-input-code-c1")).toMatchObject({ x: 83, y: 234, width: 109, height: 74 });
  const inputBoxStyle = app.viewStyle("id:at-main-input-box-c1")!;
  expect(inputBoxStyle.backgroundColor).toBe("#ffffffff");
  expect(inputBoxStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.texts("id:at-main-input-code-c1")).toEqual(['{  "docs": 148}']);
  const jsonSpan = app.spanStyle('id:at-main-input-code-c1 >> text:{')!;
  expect(jsonSpan.fontSize).toBe(13);
  expect(jsonSpan.lineHeight).toBe(19.5);
  expect(jsonSpan.color).toBe("#323236ff");
  expect(jsonSpan.fontFamily).toContain("ui-monospace");
  expect(app.layout("id:at-main-output-c1")).toMatchObject({ x: 385, y: 210, width: 294, height: 98 });
  expect(app.layout("id:at-main-output-box-c1")).toMatchObject({ x: 385, y: 234, width: 294, height: 74 });
  expect(app.layout("id:at-main-output-code-c1")).toMatchObject({ x: 385, y: 234, width: 131, height: 74 });
  expect(app.texts("id:at-main-output-code-c1")).toEqual(['{  "indexed": 148}']);

  // Accessibility names.
  const rootAcc = app.accessibility("id:at-main-select-root")!;
  expect(rootAcc.role).toBe("button");
  expect(rootAcc.label).toBe("docs-coordinator planner 2,450 tok");
  expect(app.accessibility("id:at-main-select-c1")!.label).toBe("doc-indexer worker 1,120 tok");
  expect(app.accessibility("id:at-main-toggle-root")!.label).toBe("Collapse branch");
  expect(app.accessibility("id:at-main-timing-c1")!.label).toBe("620ms");
  expect(app.accessibility("id:at-main-timing-root")!.label).toBe("1.4s");
  expect(app.accessibility("id:at-main-inspector-copy-c1")!.label).toBe("Copy JSON");
  expect(app.texts("id:at-main-log")).toEqual(["c1 | none"]);

  // Uncontrolled tree: all branches with children expanded, no selection, 4 status glyph kinds.
  expect(app.layout("id:at-unc")).toMatchObject({ x: 16, y: 419, width: 688, height: 228 });
  expect(app.layout("id:at-unc-header")).toMatchObject({ x: 29, y: 432, width: 662, height: 30 });
  expect(app.texts("id:at-unc-total")).toEqual(["Total 1.20s"]);
  expect(app.layout("id:at-unc-node-r")).toMatchObject({ x: 29, y: 470, width: 662, height: 164 });
  expect(app.layout("id:at-unc-row-r")).toMatchObject({ x: 29, y: 470, width: 662, height: 41 });
  expect(app.layout("id:at-unc-left-r")).toMatchObject({ x: 39, y: 478, width: 426, height: 25 });
  expect(app.layout("id:at-unc-node-a")).toMatchObject({ x: 29, y: 515, width: 662, height: 78 });
  expect(app.layout("id:at-unc-left-a")).toMatchObject({ x: 39, y: 523, width: 426, height: 21 });
  expect(app.layout("id:at-unc-node-a1")).toMatchObject({ x: 29, y: 556, width: 662, height: 37 });
  expect(app.layout("id:at-unc-left-a1")).toMatchObject({ x: 39, y: 564, width: 426, height: 21 });
  expect(app.layout("id:at-unc-row-a1")).toMatchObject({ x: 29, y: 556, width: 662, height: 37 });
  expect(app.layout("id:at-unc-node-b")).toMatchObject({ x: 29, y: 597, width: 662, height: 37 });
  expect(app.layout("id:at-unc-left-b")).toMatchObject({ x: 39, y: 605, width: 426, height: 21 });
  expect(app.shows("id:at-unc-role-b")).toBe(false);
  expect(app.shows("id:at-unc-tokens-b")).toBe(false);
  expect(app.shows("id:at-unc-toggle-r")).toBe(true);
  expect(app.shows("id:at-unc-toggle-a")).toBe(true);
  expect(app.shows("id:at-unc-toggle-a1")).toBe(false);
  expect(app.texts("id:at-unc-name-r")).toEqual(["orchestrator"]);
  expect(app.texts("id:at-unc-tokens-r")).toEqual(["3,000 tok"]);
  expect(app.texts("id:at-unc-duration-r")).toEqual(["1.2s"]);
  expect(app.texts("id:at-unc-name-a")).toEqual(["planner"]);
  expect(app.texts("id:at-unc-tokens-a")).toEqual(["400 tok"]);
  expect(app.texts("id:at-unc-duration-a")).toEqual(["500ms"]);
  expect(app.texts("id:at-unc-name-a1")).toEqual(["scout"]);
  expect(app.texts("id:at-unc-tokens-a1")).toEqual(["50 tok"]);
  expect(app.texts("id:at-unc-duration-a1")).toEqual(["300ms"]);
  expect(app.texts("id:at-unc-name-b")).toEqual(["verifier"]);
  expect(app.texts("id:at-unc-duration-b")).toEqual(["550ms"]);
  expect(app.accessibility("id:at-unc-select-b")!.label).toBe("verifier");
  expect(app.accessibility("id:at-unc-select-a1")!.label).toBe("scout 50 tok");
  expect(app.shows("id:at-unc-inspector-wrap-r")).toBe(false);
  expect(app.shows("id:at-unc-inspector-wrap-a")).toBe(false);
  expect(app.shows("id:at-unc-inspector-wrap-a1")).toBe(false);

  // Chinese tree: localized title / total / durations / tokens and aria labels.
  expect(app.layout("id:at-zh")).toMatchObject({ x: 16, y: 663, width: 688, height: 147 });
  expect(app.layout("id:at-zh-title")).toMatchObject({ x: 39, y: 676, width: 116, height: 21 });
  expect(app.texts("id:at-zh-title")).toEqual(["Multi-Agent 执行树"]);
  expect(app.layout("id:at-zh-total")).toMatchObject({ x: 616, y: 677, width: 65, height: 20 });
  expect(app.texts("id:at-zh-total")).toEqual(["总耗时 2.50s"]);
  expect(app.layout("id:at-zh-node-root")).toMatchObject({ x: 29, y: 714, width: 662, height: 83 });
  expect(app.texts("id:at-zh-duration-root")).toEqual(["2.5s"]);
  expect(app.texts("id:at-zh-duration-child")).toEqual(["1.5s"]);
  expect(app.texts("id:at-zh-tokens-root")).toEqual(["1,234 tok"]);
  expect(app.texts("id:at-zh-role-child")).toEqual(["检索"]);
  expect(app.accessibility("id:at-zh-toggle-root")!.label).toBe("收起分支");
  expect(app.accessibility("id:at-zh-select-root")!.label).toBe("编排器 1,234 tok");
  expect(app.shows("id:at-zh-inspector-root")).toBe(false);
});

test("ToneAgentTree selection, branch toggles, timing select and zh inspector report changes", async () => {
  const app = await open("./entries/agent-tree.tsx", { colorScheme: "light", width: 720, height: 1800, platform: "linux" });
  await app.waitFor("id:at-main-header", { timeout: 3000 });
  await app.wait(200);

  // Controlled selection switches from c1 to root: inspector swaps, callbacks log, card grows.
  expect(app.texts("id:at-main-log")).toEqual(["c1 | none"]);
  expect(app.shows("id:at-main-inspector-c1")).toBe(true);
  await app.press("id:at-main-select-root");
  await app.waitUntil(() => app.shows("id:at-main-inspector-root"), { timeout: 3000 });
  expect(app.texts("id:at-main-log")).toEqual(["root | select:root"]);
  expect(app.shows("id:at-main-inspector-c1")).toBe(false);
  expect(app.layout("id:at-main")).toMatchObject({ x: 16, y: 16, width: 688, height: 425 });
  expect(app.layout("id:at-main-inspector-wrap-root")).toMatchObject({ x: 29, y: 113, width: 662, height: 224 });
  expect(app.layout("id:at-main-inspector-root")).toMatchObject({ x: 53, y: 117, width: 638, height: 216 });
  expect(app.layout("id:at-main-inspector-copy-root")).toMatchObject({ x: 568, y: 129, width: 111, height: 28 });
  expect(app.layout("id:at-main-input-root")).toMatchObject({ x: 65, y: 165, width: 303, height: 98 });
  expect(app.layout("id:at-main-output-root")).toMatchObject({ x: 376, y: 165, width: 303, height: 156 });
  expect(app.layout("id:at-main-input-code-root")).toMatchObject({ x: 65, y: 188, width: 188, height: 75 });
  expect(app.texts("id:at-main-input-code-root")).toEqual(['{  "space": "handbook-v3"}']);
  expect(app.texts("id:at-main-output-code-root")).toEqual([
    '{  "tracks": [    "index",    "links"  ]}',
  ]);
  expect(app.viewStyle("id:at-main-row-root")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:at-main-row-c1")!.backgroundColor).toBeUndefined();

  // Collapsing the root branch hides children and keeps selection + inspector; log stays silent.
  await app.press("id:at-main-toggle-root");
  await app.waitUntil(() => !app.shows("id:at-main-children-root"), { timeout: 3000 });
  expect(app.accessibility("id:at-main-toggle-root")!.label).toBe("Expand branch");
  expect(app.layout("id:at-main")).toMatchObject({ x: 16, y: 16, width: 688, height: 334 });
  expect(app.texts("id:at-main-log")).toEqual(["root | select:root"]);
  expect(app.shows("id:at-main-node-c1")).toBe(false);
  await app.press("id:at-main-toggle-root");
  await app.waitUntil(() => app.shows("id:at-main-children-root"), { timeout: 3000 });
  expect(app.accessibility("id:at-main-toggle-root")!.label).toBe("Collapse branch");
  expect(app.shows("id:at-main-node-c1")).toBe(true);

  // Pressing the selected root again deselects it and closes the inspector.
  await app.press("id:at-main-select-root");
  await app.waitUntil(() => !app.shows("id:at-main-inspector-root"), { timeout: 3000 });
  expect(app.texts("id:at-main-log")).toEqual(["none | select:root ; select:null"]);
  expect(app.layout("id:at-main")).toMatchObject({ x: 16, y: 16, width: 688, height: 197 });
  expect(app.viewStyle("id:at-main-row-root")!.backgroundColor).toBeUndefined();

  // Pressing a timing button selects its node (toggle selection works through the bar too).
  await app.press("id:at-main-timing-c2");
  await app.waitUntil(() => app.shows("id:at-main-inspector-c2"), { timeout: 3000 });
  expect(app.texts("id:at-main-log")).toEqual(["c2 | select:root ; select:null ; select:c2"]);
  expect(app.layout("id:at-main")).toMatchObject({ x: 16, y: 16, width: 688, height: 367 });
  expect(app.texts("id:at-main-input-code-c2")).toEqual(['{  "links": 412}']);
  expect(app.texts("id:at-main-output-code-c2")).toEqual(['{  "broken": 0}']);

  // Uncontrolled deep node: selecting a1 opens the indented error inspector (no grid).
  await app.press("id:at-unc-select-a1");
  await app.waitUntil(() => app.shows("id:at-unc-inspector-a1"), { timeout: 3000 });
  expect(app.layout("id:at-unc")).toMatchObject({ x: 16, y: 419, width: 688, height: 332 });
  expect(app.layout("id:at-unc-inspector-wrap-a1")).toMatchObject({ x: 29, y: 597, width: 662, height: 100 });
  expect(app.layout("id:at-unc-inspector-a1")).toMatchObject({ x: 77, y: 601, width: 614, height: 92 });
  expect(app.layout("id:at-unc-error-a1")).toMatchObject({ x: 89, y: 649, width: 590, height: 32 });
  expect(app.texts("id:at-unc-error-a1")).toEqual(["timeout after 300ms"]);
  expect(app.shows("id:at-unc-inspector-grid-a1")).toBe(false);
  expect(app.shows("id:at-unc-input-a1")).toBe(false);
  const errorStyle = app.viewStyle("id:at-unc-error-a1")!;
  expect(errorStyle.backgroundColor).toBe("#fdf1f2ff");
  expect(errorStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  const errorSpan = app.spanStyle("id:at-unc-error-a1 >> text:timeout after 300ms")!;
  expect(errorSpan.color).toBe("#bf2328ff");
  expect(errorSpan.fontSize).toBe(13);
  expect(errorSpan.lineHeight).toBe(19.5);
  expect(errorSpan.fontFamily).toContain("ui-monospace");
  expect(app.accessibility("id:at-unc-select-a1")!.label).toBe("scout 50 tok");
  expect(app.viewStyle("id:at-unc-row-a1")!.backgroundColor).toBe("#09090b0f");

  // Selecting a payload-less node: selected fill, no inspector; hover keeps selected fill.
  await app.press("id:at-unc-select-b");
  await app.waitUntil(() => !app.shows("id:at-unc-inspector-a1"), { timeout: 3000 });
  expect(app.layout("id:at-unc")).toMatchObject({ x: 16, y: 419, width: 688, height: 228 });
  expect(app.shows("id:at-unc-inspector-b")).toBe(false);
  expect(app.viewStyle("id:at-unc-row-b")!.backgroundColor).toBe("#09090b0f");
  await app.hover("id:at-unc-row-b");
  await app.wait(150);
  expect(app.viewStyle("id:at-unc-row-b")!.backgroundColor).toBe("#09090b0f");

  // Hovering an unselected row paints the hover fill; deselecting by pressing b again clears selection.
  await app.hover("id:at-unc-row-r");
  await app.waitUntil(
    () => app.viewStyle("id:at-unc-row-r")!.backgroundColor === "#09090b0a",
    { timeout: 2000 },
  );
  await app.press("id:at-unc-select-b");
  await app.waitUntil(() => app.viewStyle("id:at-unc-row-b")!.backgroundColor === undefined, {
    timeout: 3000,
  });

  // Collapsing r hides the whole branch in the uncontrolled tree.
  await app.press("id:at-unc-toggle-r");
  await app.waitUntil(() => !app.shows("id:at-unc-children-r"), { timeout: 3000 });
  expect(app.accessibility("id:at-unc-toggle-r")!.label).toBe("Expand branch");
  expect(app.layout("id:at-unc")).toMatchObject({ x: 16, y: 419, width: 688, height: 105 });
  expect(app.shows("id:at-unc-node-a")).toBe(false);
  expect(app.shows("id:at-unc-node-b")).toBe(false);

  // Chinese tree: selecting root opens the localized inspector; collapsing toggles the zh label.
  await app.press("id:at-zh-select-root");
  await app.waitUntil(() => app.shows("id:at-zh-inspector-root"), { timeout: 3000 });
  expect(app.layout("id:at-zh")).toMatchObject({ x: 16, y: 540, width: 688, height: 317 });
  expect(app.layout("id:at-zh-inspector-wrap-root")).toMatchObject({ x: 29, y: 632, width: 662, height: 166 });
  expect(app.texts("id:at-zh-inspector-title-root")).toEqual(["输入 / 输出检查器"]);
  expect(app.texts("id:at-zh-inspector-copy-root")).toEqual(["复制 JSON"]);
  expect(app.texts("id:at-zh-input-label-root")).toEqual(["输入"]);
  expect(app.texts("id:at-zh-output-label-root")).toEqual(["输出"]);
  await app.press("id:at-zh-toggle-root");
  await app.waitUntil(() => app.accessibility("id:at-zh-toggle-root")!.label === "展开分支", {
    timeout: 3000,
  });
  expect(app.shows("id:at-zh-node-child")).toBe(false);
});

test("ToneAgentTree resolves dark-theme tokens", async () => {
  const app = await open("./entries/agent-tree.tsx", { colorScheme: "dark", width: 720, height: 1800, platform: "linux" });
  await app.waitFor("id:at-main-header", { timeout: 3000 });
  await app.wait(200);

  const rootStyle = app.viewStyle("id:at-main")!;
  expect(rootStyle.backgroundColor).toBe("#171719ff");
  expect(rootStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(rootStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(app.viewStyle("id:at-main-header")!.borderColors![2]).toBe("#ffffff0f");
  expect(app.viewStyle("id:at-main-row-c1")!.backgroundColor).toBe("#ffffff1a");
  expect(app.viewStyle("id:at-main-track-root")!.backgroundColor).toBe("#ffffff13");
  expect(app.viewStyle("id:at-main-bar-root")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:at-main-bar-c1")!.backgroundColor).toBe("#a1a1aaff");
  expect(app.viewStyle("id:at-main-bar-c2")!.backgroundColor).toBe("#e54d2eff");
  const inspectorStyle = app.viewStyle("id:at-main-inspector-c1")!;
  expect(inspectorStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  const inputBoxStyle = app.viewStyle("id:at-main-input-box-c1")!;
  expect(inputBoxStyle.backgroundColor).toBe("#171719ff");
  expect(inputBoxStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.spanStyle("id:at-main-title >> text:Multi-Agent Execution Tree")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:at-main-name-root >> text:docs-coordinator")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:at-main-role-root >> text:planner")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:at-main-tokens-root >> text:2,450 tok")!.color).toBe("#94949bff");
  expect(app.spanStyle("id:at-main-duration-root >> text:1.4s")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:at-main-inspector-title-c1 >> text:Input / Output Inspector")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:at-main-input-label-c1 >> text:Input")!.color).toBe("#94949bff");
  expect(app.spanStyle("id:at-main-input-code-c1 >> text:{")!.color).toBe("#d4d4d8ff");
  await app.press("id:at-unc-select-a1");
  await app.waitUntil(() => app.shows("id:at-unc-inspector-a1"), { timeout: 3000 });
  const errorStyle = app.viewStyle("id:at-unc-error-a1")!;
  expect(errorStyle.backgroundColor).toBe("#cf2e3329");
  expect(errorStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.spanStyle("id:at-unc-error-a1 >> text:timeout after 300ms")!.color).toBe("#ff9592ff");
});
