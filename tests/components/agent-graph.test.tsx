import { expect, open, test } from "nsh/test";
import {
  AGENT_GRAPH_ARROW_SIZE,
  AGENT_GRAPH_CANVAS_PAD,
  AGENT_GRAPH_CLOSE_ICON,
  AGENT_GRAPH_CLOSE_SIZE,
  AGENT_GRAPH_COL_GAP,
  AGENT_GRAPH_COUNT_PAD_X,
  AGENT_GRAPH_COUNT_PAD_Y,
  AGENT_GRAPH_ERROR_PAD_X,
  AGENT_GRAPH_ERROR_PAD_Y,
  AGENT_GRAPH_GRID_GAP,
  AGENT_GRAPH_HANDLE_BORDER,
  AGENT_GRAPH_HANDLE_SIZE,
  AGENT_GRAPH_ICON_SIZE,
  AGENT_GRAPH_INSPECTOR_ACTION_GAP,
  AGENT_GRAPH_INSPECTOR_GAP,
  AGENT_GRAPH_INSPECTOR_HEADER_GAP,
  AGENT_GRAPH_INSPECTOR_PAD,
  AGENT_GRAPH_IO_BLOCK_BASIS,
  AGENT_GRAPH_IO_BLOCK_GAP,
  AGENT_GRAPH_IO_GAP,
  AGENT_GRAPH_IO_MAX_HEIGHT,
  AGENT_GRAPH_IO_PAD,
  AGENT_GRAPH_LABEL_CHAR_W,
  AGENT_GRAPH_LABEL_HEIGHT,
  AGENT_GRAPH_LABEL_PAD_X,
  AGENT_GRAPH_LABEL_PAD_Y,
  AGENT_GRAPH_LABEL_RADIUS,
  AGENT_GRAPH_MAX_CANVAS_HEIGHT,
  AGENT_GRAPH_MAX_ZOOM,
  AGENT_GRAPH_MIN_CANVAS_HEIGHT,
  AGENT_GRAPH_MIN_HEIGHT,
  AGENT_GRAPH_MIN_WIDTH,
  AGENT_GRAPH_MIN_ZOOM,
  AGENT_GRAPH_MINIMAP_H,
  AGENT_GRAPH_MINIMAP_INSET,
  AGENT_GRAPH_MINIMAP_PAD,
  AGENT_GRAPH_MINIMAP_W,
  AGENT_GRAPH_NODE_GAP,
  AGENT_GRAPH_NODE_H,
  AGENT_GRAPH_NODE_PAD_X,
  AGENT_GRAPH_NODE_PAD_Y,
  AGENT_GRAPH_NODE_TITLE_GAP,
  AGENT_GRAPH_NODE_W,
  AGENT_GRAPH_PAD_X,
  AGENT_GRAPH_PAD_Y,
  AGENT_GRAPH_ROLE_MAX_WIDTH,
  AGENT_GRAPH_ROLE_PAD_X,
  AGENT_GRAPH_ROLE_PAD_Y,
  AGENT_GRAPH_ROW_GAP,
  AGENT_GRAPH_SPINNER_SIZE,
  AGENT_GRAPH_STATUS_ICON,
  AGENT_GRAPH_TOOLBAR_GAP,
  AGENT_GRAPH_TOOLBAR_PAD_X,
  AGENT_GRAPH_TOOLBAR_PAD_Y,
  AGENT_GRAPH_ZOOM_BUTTON,
  AGENT_GRAPH_ZOOM_GAP,
  AGENT_GRAPH_ZOOM_GROUP_PAD,
  AGENT_GRAPH_ZOOM_ICON,
  AGENT_GRAPH_ZOOM_RESET_MIN_WIDTH,
  AGENT_GRAPH_ZOOM_STEP,
  agentGraphInspectorJson,
  agentGraphInspectorPayload,
  agentGraphLook,
  agentGraphNodeAriaLabel,
  clampAgentGraphZoom,
  computeAgentGraphLayout,
  estimateAgentGraphLabelWidth,
  formatAgentGraphNodeCount,
  formatAgentGraphTokens,
  formatAgentGraphZoom,
  nextAgentGraphZoom,
  resolveAgentGraphCanvasHeight,
  resolveAgentGraphCopy,
  resolveAgentGraphEdgeGeometry,
  resolveAgentGraphEdgeKind,
  resolveAgentGraphEdgeVisual,
  resolveAgentGraphEdges,
  resolveAgentGraphMiniMapRects,
  resolveAgentGraphNodeSubtitle,
  resolveAgentGraphStatusTone,
  resolveAgentGraphTitle,
  toneColor,
} from "nsh-tone";
import type { ToneAgentGraphEdge, ToneAgentGraphNode } from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};
const spa = (app: any, id: string) => {
  const t = app.texts(`id:${id}`)[0];
  if (t === undefined) return null;
  const s = app.spanStyle(`id:${id} >> text:${t}`);
  return s ? [s.color, s.fontSize, s.fontWeight, s.lineHeight] : null;
};

const NODES: ToneAgentGraphNode[] = [
  { id: "planner", name: "planner", role: "plan", status: "done", durationMs: 420, tokens: 1800, input: { goal: "ship handbook" }, output: { steps: 3 } },
  { id: "author", name: "demo-author", role: "write", status: "done", durationMs: 1460, tokens: 12400, input: { outline: true }, output: { docs: 148 } },
  { id: "verify", name: "verifier", role: "verify", status: "running", durationMs: 640, tokens: 2100 },
  { id: "critic", name: "critic", role: "review", status: "queued", tokens: 900 },
  { id: "fixer", name: "fixer", role: "patch", status: "error", durationMs: 1200, tokens: 4800, input: { target: "a11y" }, output: { ok: false }, error: "Patch failed: context window exceeded" },
];

const EDGES: ToneAgentGraphEdge[] = [
  { id: "e1", from: "planner", to: "author", critical: true, label: "outline" },
  { id: "e2", from: "author", to: "verify", critical: true },
  { id: "e3", from: "author", to: "critic", label: "review" },
  { id: "e4", from: "verify", to: "fixer" },
  { id: "e5", from: "critic", to: "fixer", label: "merge" },
  { id: "e6", from: "fixer", to: "author", retry: true, label: "retry" },
];

test("agent graph foundation: constants, copy, layout, edges, zoom, minimap, inspector JSON and look styles", () => {
  // Constants.
  expect(AGENT_GRAPH_NODE_W).toBe(192);
  expect(AGENT_GRAPH_NODE_H).toBe(74);
  expect(AGENT_GRAPH_COL_GAP).toBe(78);
  expect(AGENT_GRAPH_ROW_GAP).toBe(22);
  expect(AGENT_GRAPH_PAD_X).toBe(24);
  expect(AGENT_GRAPH_PAD_Y).toBe(24);
  expect(AGENT_GRAPH_MIN_WIDTH).toBe(360);
  expect(AGENT_GRAPH_MIN_HEIGHT).toBe(150);
  expect(AGENT_GRAPH_MIN_CANVAS_HEIGHT).toBe(220);
  expect(AGENT_GRAPH_MAX_CANVAS_HEIGHT).toBe(440);
  expect(AGENT_GRAPH_CANVAS_PAD).toBe(24);
  expect(AGENT_GRAPH_MIN_ZOOM).toBe(0.6);
  expect(AGENT_GRAPH_MAX_ZOOM).toBe(1.4);
  expect(AGENT_GRAPH_ZOOM_STEP).toBe(0.15);
  expect(AGENT_GRAPH_GRID_GAP).toBe(18);
  expect(AGENT_GRAPH_TOOLBAR_PAD_X).toBe(14);
  expect(AGENT_GRAPH_TOOLBAR_PAD_Y).toBe(10);
  expect(AGENT_GRAPH_TOOLBAR_GAP).toBe(8);
  expect(AGENT_GRAPH_ICON_SIZE).toBe(14);
  expect(AGENT_GRAPH_COUNT_PAD_X).toBe(6);
  expect(AGENT_GRAPH_COUNT_PAD_Y).toBe(2);
  expect(AGENT_GRAPH_ZOOM_GROUP_PAD).toBe(2);
  expect(AGENT_GRAPH_ZOOM_GAP).toBe(2);
  expect(AGENT_GRAPH_ZOOM_BUTTON).toBe(24);
  expect(AGENT_GRAPH_ZOOM_RESET_MIN_WIDTH).toBe(44);
  expect(AGENT_GRAPH_ZOOM_ICON).toBe(12);
  expect(AGENT_GRAPH_NODE_PAD_X).toBe(12);
  expect(AGENT_GRAPH_NODE_PAD_Y).toBe(8);
  expect(AGENT_GRAPH_NODE_GAP).toBe(8);
  expect(AGENT_GRAPH_NODE_TITLE_GAP).toBe(6);
  expect(AGENT_GRAPH_STATUS_ICON).toBe(12);
  expect(AGENT_GRAPH_SPINNER_SIZE).toBe(12);
  expect(AGENT_GRAPH_ROLE_MAX_WIDTH).toBe(68);
  expect(AGENT_GRAPH_ROLE_PAD_X).toBe(6);
  expect(AGENT_GRAPH_ROLE_PAD_Y).toBe(2);
  expect(AGENT_GRAPH_HANDLE_SIZE).toBe(7);
  expect(AGENT_GRAPH_HANDLE_BORDER).toBe(1.5);
  expect(AGENT_GRAPH_ARROW_SIZE).toBe(14);
  expect(AGENT_GRAPH_LABEL_PAD_X).toBe(6);
  expect(AGENT_GRAPH_LABEL_PAD_Y).toBe(3);
  expect(AGENT_GRAPH_LABEL_RADIUS).toBe(9);
  expect(AGENT_GRAPH_LABEL_HEIGHT).toBe(26);
  expect(AGENT_GRAPH_LABEL_CHAR_W).toBe(7.8);
  expect(AGENT_GRAPH_INSPECTOR_PAD).toBe(14);
  expect(AGENT_GRAPH_INSPECTOR_GAP).toBe(10);
  expect(AGENT_GRAPH_INSPECTOR_HEADER_GAP).toBe(8);
  expect(AGENT_GRAPH_INSPECTOR_ACTION_GAP).toBe(6);
  expect(AGENT_GRAPH_CLOSE_SIZE).toBe(28);
  expect(AGENT_GRAPH_CLOSE_ICON).toBe(13);
  expect(AGENT_GRAPH_IO_BLOCK_BASIS).toBe(200);
  expect(AGENT_GRAPH_IO_GAP).toBe(8);
  expect(AGENT_GRAPH_IO_BLOCK_GAP).toBe(4);
  expect(AGENT_GRAPH_IO_MAX_HEIGHT).toBe(144);
  expect(AGENT_GRAPH_IO_PAD).toBe(8);
  expect(AGENT_GRAPH_ERROR_PAD_X).toBe(10);
  expect(AGENT_GRAPH_ERROR_PAD_Y).toBe(6);
  expect(AGENT_GRAPH_MINIMAP_W).toBe(160);
  expect(AGENT_GRAPH_MINIMAP_H).toBe(100);
  expect(AGENT_GRAPH_MINIMAP_INSET).toBe(8);
  expect(AGENT_GRAPH_MINIMAP_PAD).toBe(8);

  // Copy.
  expect(resolveAgentGraphCopy()).toEqual({
    title: "Multi-Agent Execution DAG",
    nodesUnit: "nodes",
    zoomAria: "Graph zoom controls",
    zoomOut: "Zoom out",
    zoomIn: "Zoom in",
    resetZoom: "Reset zoom",
    copyJson: "Copy JSON",
    copied: "Copied",
    closeInspector: "Close inspector",
    input: "Input",
    output: "Output",
  });
  expect(resolveAgentGraphCopy("zh")).toEqual({
    title: "Multi-Agent DAG 执行拓扑",
    nodesUnit: "节点",
    zoomAria: "拓扑缩放控制",
    zoomOut: "缩小",
    zoomIn: "放大",
    resetZoom: "重置缩放",
    copyJson: "复制 JSON",
    copied: "已复制",
    closeInspector: "关闭检查器",
    input: "输入",
    output: "输出",
  });
  expect(resolveAgentGraphTitle(undefined)).toBe("Multi-Agent Execution DAG");
  expect(resolveAgentGraphTitle(undefined, "zh")).toBe("Multi-Agent DAG 执行拓扑");
  expect(resolveAgentGraphTitle("Docs Build Pipeline")).toBe("Docs Build Pipeline");
  expect(formatAgentGraphNodeCount(5)).toBe("5 nodes");
  expect(formatAgentGraphNodeCount(5, "zh")).toBe("5 节点");
  expect(formatAgentGraphTokens(12400)).toBe("12.4k tok");
  expect(formatAgentGraphTokens(900)).toBe("900 tok");
  expect(resolveAgentGraphNodeSubtitle({ status: "done", durationMs: 420 })).toBe("420ms");
  expect(resolveAgentGraphNodeSubtitle({ status: "done", durationMs: 1460 })).toBe("1.46s");
  expect(resolveAgentGraphNodeSubtitle({ status: "queued" })).toBe("queued");
  expect(resolveAgentGraphNodeSubtitle({ status: "running", durationMs: Number.NaN })).toBe("running");
  expect(agentGraphNodeAriaLabel(NODES[0]!)).toBe("planner plan — done 420ms 1.8k tok");
  expect(agentGraphNodeAriaLabel(NODES[1]!)).toBe("demo-author write — done 1.46s 12.4k tok");
  expect(agentGraphNodeAriaLabel(NODES[3]!)).toBe("critic review — queued 900 tok");
  expect(agentGraphNodeAriaLabel({ id: "x", name: "solo", status: "running", durationMs: 640 })).toBe(
    "solo — running 640ms",
  );
  expect(resolveAgentGraphStatusTone("queued")).toBe("neutral");
  expect(resolveAgentGraphStatusTone("running")).toBe("accent");
  expect(resolveAgentGraphStatusTone("done")).toBe("success");
  expect(resolveAgentGraphStatusTone("error")).toBe("danger");

  // Zoom helpers.
  expect(clampAgentGraphZoom(0.3)).toBe(0.6);
  expect(clampAgentGraphZoom(1)).toBe(1);
  expect(clampAgentGraphZoom(2)).toBe(1.4);
  expect(clampAgentGraphZoom(Number.NaN)).toBe(1);
  expect(nextAgentGraphZoom(1, 0.15)).toBe(1.15);
  expect(nextAgentGraphZoom(1.3, 0.15)).toBe(1.4);
  expect(nextAgentGraphZoom(0.7, -0.15)).toBe(0.6);
  expect(nextAgentGraphZoom(1.15, -0.15)).toBe(1);
  expect(nextAgentGraphZoom(1, 0.1)).toBe(1.1);
  expect(formatAgentGraphZoom(1)).toBe("100%");
  expect(formatAgentGraphZoom(1.15)).toBe("115%");
  expect(formatAgentGraphZoom(0.85)).toBe("85%");
  expect(formatAgentGraphZoom(1.4)).toBe("140%");
  expect(resolveAgentGraphCanvasHeight(218)).toBe(242);
  expect(resolveAgentGraphCanvasHeight(150)).toBe(220);
  expect(resolveAgentGraphCanvasHeight(440)).toBe(440);
  expect(resolveAgentGraphCanvasHeight(600)).toBe(440);
  expect(resolveAgentGraphCanvasHeight(218, 300)).toBe(300);
  expect(resolveAgentGraphCanvasHeight(218, 0)).toBe(242);
  expect(resolveAgentGraphCanvasHeight(Number.NaN)).toBe(220);

  // Layered layout (BFS, retry edges ignored during layering).
  const layout = computeAgentGraphLayout(NODES, EDGES);
  expect(layout.width).toBe(1050);
  expect(layout.height).toBe(218);
  expect(layout.positions.get("planner")).toMatchObject({ layer: 0, x: 24, y: 72 });
  expect(layout.positions.get("author")).toMatchObject({ layer: 1, x: 294, y: 72 });
  expect(layout.positions.get("verify")).toMatchObject({ layer: 2, x: 564, y: 24 });
  expect(layout.positions.get("critic")).toMatchObject({ layer: 2, x: 564, y: 120 });
  expect(layout.positions.get("fixer")).toMatchObject({ layer: 3, x: 834, y: 72 });
  expect(layout.positions.get("planner")!.node).toBe(NODES[0]);

  // Explicit layers override, self/unknown edges ignored, cycles fall back to explicit/0.
  const explicit = computeAgentGraphLayout(
    [
      { id: "a", name: "A", status: "queued", layer: 2 },
      { id: "b", name: "B", status: "queued" },
    ],
    [{ from: "a", to: "b" }, { from: "b", to: "b" }, { from: "zz", to: "b" }, { from: "a", to: "zz" }],
  );
  expect(explicit.positions.get("a")).toMatchObject({ layer: 2, x: 564, y: 24 });
  expect(explicit.positions.get("b")).toMatchObject({ layer: 3, x: 834, y: 24 });
  expect(explicit.width).toBe(1050);
  expect(explicit.height).toBe(150);
  const cyclic = computeAgentGraphLayout(
    [
      { id: "a", name: "A", status: "queued" },
      { id: "b", name: "B", status: "queued" },
    ],
    [{ from: "a", to: "b" }, { from: "b", to: "a" }],
  );
  expect(cyclic.positions.get("a")).toMatchObject({ layer: 0, y: 24 });
  expect(cyclic.positions.get("b")).toMatchObject({ layer: 0, y: 120 });
  expect(cyclic.width).toBe(360);
  expect(cyclic.height).toBe(218);
  const empty = computeAgentGraphLayout([], []);
  expect(empty.width).toBe(360);
  expect(empty.height).toBe(150);
  expect(empty.positions.size).toBe(0);

  // Edge kinds and visuals.
  expect(resolveAgentGraphEdgeKind({ retry: true, critical: true }, "done", "running")).toBe("retry");
  expect(resolveAgentGraphEdgeKind({ critical: true }, "queued", "queued")).toBe("active");
  expect(resolveAgentGraphEdgeKind({}, "done", "running")).toBe("active");
  expect(resolveAgentGraphEdgeKind({}, "done", "queued")).toBe("default");
  expect(resolveAgentGraphEdgeKind({}, undefined, undefined)).toBe("default");
  const retryVisual = resolveAgentGraphEdgeVisual({ retry: true });
  expect(retryVisual).toEqual({
    kind: "retry",
    colorToken: "tone-warning",
    color: toneColor("tone-warning"),
    strokeWidth: 1.5,
    dashed: true,
  });
  const activeVisual = resolveAgentGraphEdgeVisual({ critical: true });
  expect(activeVisual.kind).toBe("active");
  expect(activeVisual.colorToken).toBe("tone-accent");
  expect(activeVisual.strokeWidth).toBe(2);
  expect(activeVisual.dashed).toBe(false);
  const defaultVisual = resolveAgentGraphEdgeVisual({});
  expect(defaultVisual.colorToken).toBe("tone-border-strong");
  expect(defaultVisual.strokeWidth).toBe(1.5);
  expect(defaultVisual.dashed).toBe(false);

  // Edge geometry and label pills.
  expect(estimateAgentGraphLabelWidth("outline")).toBe(67);
  expect(estimateAgentGraphLabelWidth("review")).toBe(59);
  expect(estimateAgentGraphLabelWidth("merge")).toBe(51);
  expect(estimateAgentGraphLabelWidth("retry")).toBe(51);
  const geos = resolveAgentGraphEdges(EDGES, layout);
  expect(geos.length).toBe(6);
  expect(geos.map((g) => g.id)).toEqual(["e1", "e2", "e3", "e4", "e5", "e6"]);
  const e1 = geos[0]!;
  expect([e1.sourceX, e1.sourceY, e1.targetX, e1.targetY]).toEqual([216, 109, 294, 109]);
  expect(e1.label).toEqual({ text: "outline", x: 222, y: 96, width: 67 });
  expect(e1.visual.kind).toBe("active");
  expect(geos[1]!.label).toBeUndefined();
  expect(geos[1]!.visual.kind).toBe("active");
  expect(geos[2]!.label).toEqual({ text: "review", x: 496, y: 120, width: 59 });
  expect(geos[2]!.visual.kind).toBe("default");
  expect(geos[3]!.visual.kind).toBe("default");
  expect(geos[4]!.label).toEqual({ text: "merge", x: 770, y: 120, width: 51 });
  const e6 = geos[5]!;
  expect([e6.sourceX, e6.sourceY, e6.targetX, e6.targetY]).toEqual([1026, 109, 294, 109]);
  expect(e6.label).toEqual({ text: "retry", x: 635, y: 96, width: 51 });
  expect(e6.visual.kind).toBe("retry");
  expect(
    resolveAgentGraphEdgeGeometry({ id: "bad", from: "planner", to: "missing" }, 0, layout),
  ).toBeNull();
  expect(
    resolveAgentGraphEdges([{ from: "planner", to: "missing" }], layout),
  ).toEqual([]);
  expect(
    resolveAgentGraphEdgeGeometry({ from: "planner", to: "author" }, 3, layout)!.id,
  ).toBe("planner-author-3");

  // Minimap rectangles.
  const rects = resolveAgentGraphMiniMapRects(layout);
  expect(rects.length).toBe(5);
  expect(rects[0]).toEqual({ id: "planner", x: 11, y: 36, width: 26, height: 29 });
  expect(rects[4]!.id).toBe("fixer");
  expect(rects[4]!.x).toBeGreaterThan(100);
  for (const r of rects) {
    expect(r.width).toBeGreaterThanOrEqual(6);
    expect(r.height).toBeGreaterThanOrEqual(4);
  }
  const customRects = resolveAgentGraphMiniMapRects(layout, 100, 60, 4);
  expect(customRects.length).toBe(5);

  // Inspector payload and JSON.
  expect(agentGraphInspectorPayload(NODES[0]!)).toEqual({
    id: "planner",
    name: "planner",
    status: "done",
    input: { goal: "ship handbook" },
    output: { steps: 3 },
    error: undefined,
  });
  expect(agentGraphInspectorJson(NODES[0]!)).toBe(
    '{\n  "id": "planner",\n  "name": "planner",\n  "status": "done",\n  "input": {\n    "goal": "ship handbook"\n  },\n  "output": {\n    "steps": 3\n  }\n}',
  );
  expect(agentGraphInspectorJson(NODES[4]!)).toContain('"error": "Patch failed: context window exceeded"');

  // Look styles (light tokens).
  const look = agentGraphLook({ style: { marginTop: 2 } });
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
  expect(root.marginTop).toBe(2);
  const toolbar = rec(look.toolbarStyle);
  expect(toolbar.flexDirection).toBe("row");
  expect(toolbar.flexWrap).toBe("wrap");
  expect(toolbar.alignItems).toBe("center");
  expect(toolbar.justifyContent).toBe("space-between");
  expect(toolbar.gap).toBe(8);
  expect(toolbar.borderBottomWidth).toBe(1);
  expect(toolbar.borderBottomColor).toBe("#e8e8ebff");
  expect(toolbar.backgroundColor).toBe("#fafafaff");
  expect(toolbar.paddingHorizontal).toBe(14);
  expect(toolbar.paddingVertical).toBe(10);
  const toolbarLeft = rec(look.toolbarLeftStyle);
  expect(toolbarLeft.flexDirection).toBe("row");
  expect(toolbarLeft.alignItems).toBe("center");
  expect(toolbarLeft.gap).toBe(8);
  expect(toolbarLeft.flexShrink).toBe(1);
  expect(toolbarLeft.minWidth).toBe(0);
  expect(rec(look.iconWrapStyle).width).toBe(14);
  expect(rec(look.iconWrapStyle).height).toBe(14);
  expect(rec(look.iconWrapStyle).flexShrink).toBe(0);
  expect(look.iconTint).toBe("#4c4c52ff");
  const title = rec(look.titleStyle);
  expect(title.fontSize).toBe(14);
  expect(title.lineHeight).toBe(21);
  expect(title.fontWeight).toBe(600);
  expect(title.color).toBe("#09090bff");
  expect(title.numberOfLines).toBe(1);
  expect(title.textOverflow).toBe("ellipsis");
  const count = rec(look.countChipStyle);
  expect(count.fontFamily).toContain("ui-monospace");
  expect(count.fontSize).toBe(13);
  expect(count.lineHeight).toBe(19.5);
  expect(count.fontVariant).toEqual(["tabular-nums"]);
  expect(count.color).toBe("#4c4c52ff");
  expect(count.backgroundColor).toBe("#09090b0b");
  expect(count.borderRadius).toBe(6);
  expect(count.paddingHorizontal).toBe(6);
  expect(count.paddingVertical).toBe(2);
  expect(count.flexShrink).toBe(0);
  const zoomGroup = rec(look.zoomGroupStyle);
  expect(zoomGroup.flexDirection).toBe("row");
  expect(zoomGroup.alignItems).toBe("center");
  expect(zoomGroup.gap).toBe(2);
  expect(zoomGroup.borderRadius).toBe(10);
  expect(zoomGroup.borderWidth).toBe(1);
  expect(zoomGroup.borderColor).toBe("#e8e8ebff");
  expect(zoomGroup.backgroundColor).toBe("#ffffffff");
  expect(zoomGroup.padding).toBe(2);
  const zoomBtn = rec(look.zoomButtonStyle(false, false));
  expect(zoomBtn.width).toBe(24);
  expect(zoomBtn.height).toBe(24);
  expect(zoomBtn.borderRadius).toBe(6);
  expect(zoomBtn.alignItems).toBe("center");
  expect(zoomBtn.justifyContent).toBe("center");
  expect(zoomBtn.backgroundColor).toBe(toneColor("transparent"));
  expect(zoomBtn.opacity).toBe(1);
  expect(zoomBtn.transitionProperty).toBe("background-color");
  expect(rec(look.zoomButtonStyle(true, false)).backgroundColor).toBe("#09090b0a");
  expect(rec(look.zoomButtonStyle(true, true)).opacity).toBe(0.35);
  expect(rec(look.zoomButtonStyle(true, true)).backgroundColor).toBe(toneColor("transparent"));
  const zoomReset = rec(look.zoomResetStyle(false));
  expect(zoomReset.height).toBe(24);
  expect(zoomReset.minWidth).toBe(44);
  expect(zoomReset.borderRadius).toBe(6);
  expect(zoomReset.paddingHorizontal).toBe(6);
  expect(zoomReset.backgroundColor).toBe(toneColor("transparent"));
  expect(rec(look.zoomResetStyle(true)).backgroundColor).toBe("#09090b0a");
  const zoomFont = rec(look.zoomFontStyle(false));
  expect(zoomFont.fontFamily).toContain("ui-monospace");
  expect(zoomFont.fontSize).toBe(13);
  expect(zoomFont.fontWeight).toBe(500);
  expect(zoomFont.fontVariant).toEqual(["tabular-nums"]);
  expect(zoomFont.color).toBe("#323236ff");
  expect(rec(look.zoomFontStyle(true)).color).toBe("#09090bff");
  expect(String(rec(look.zoomFocusVisibleStyle).boxShadow)).toContain("0 0");
  expect(look.zoomIconTint(false)).toBe("#4c4c52ff");
  expect(look.zoomIconTint(true)).toBe("#09090bff");
  expect([10, undefined]).toContain(look.zoomHitSlop);
  const canvas = rec(look.canvasStyle);
  expect(canvas.position).toBe("relative");
  expect(canvas.width).toBe("100%");
  expect(canvas.backgroundColor).toBe("#f4f4f5ff");
  expect(canvas.overflow).toBe("hidden");
  const stage = rec(look.stageStyle(1.15));
  expect(stage.position).toBe("absolute");
  expect(stage.left).toBe(0);
  expect(stage.top).toBe(0);
  expect(stage.transform).toBe("scale(1.15)");
  expect(stage.transformOrigin).toBe("top left");
  expect(rec(look.edgesCanvasStyle).position).toBe("absolute");
  const edgeLabel = rec(look.edgeLabelStyle);
  expect(edgeLabel.position).toBe("absolute");
  expect(edgeLabel.borderRadius).toBe(9);
  expect(edgeLabel.borderWidth).toBe(1);
  expect(edgeLabel.borderColor).toBe("#e8e8ebff");
  expect(edgeLabel.backgroundColor).toBe("#ffffffff");
  expect(edgeLabel.paddingHorizontal).toBe(6);
  expect(edgeLabel.paddingVertical).toBe(3);
  const edgeLabelText = rec(look.edgeLabelTextStyle);
  expect(edgeLabelText.fontFamily).toContain("ui-monospace");
  expect(edgeLabelText.fontSize).toBe(13);
  expect(edgeLabelText.color).toBe("#4c4c52ff");
  const nodePos = rec(look.nodePositionStyle(294, 72));
  expect(nodePos.position).toBe("absolute");
  expect(nodePos.left).toBe(294);
  expect(nodePos.top).toBe(72);
  expect(nodePos.width).toBe(192);
  expect(nodePos.height).toBe(74);
  expect(nodePos.overflow).toBe("visible");
  const nodePlain = rec(look.nodeButtonStyle(false, false, false));
  expect(nodePlain.width).toBe(192);
  expect(nodePlain.height).toBe(74);
  expect(nodePlain.flexDirection).toBe("column");
  expect(nodePlain.justifyContent).toBe("space-between");
  expect(nodePlain.borderRadius).toBe(16);
  expect(nodePlain.borderWidth).toBe(1);
  expect(nodePlain.borderColor).toBe("#e8e8ebff");
  expect(nodePlain.backgroundColor).toBe("#ffffffff");
  expect(nodePlain.paddingHorizontal).toBe(12);
  expect(nodePlain.paddingVertical).toBe(8);
  expect(nodePlain.boxShadow).toBeTruthy();
  expect(nodePlain.transitionProperty).toBe("border-color, box-shadow");
  expect(rec(look.nodeButtonStyle(false, false, true)).borderColor).toBe("#717176ff");
  expect(rec(look.nodeButtonStyle(false, true, false)).borderColor).toBe("#f4d1d2ff");
  expect(rec(look.nodeButtonStyle(false, true, true)).borderColor).toBe("#f4d1d2ff");
  const nodeSelected = rec(look.nodeButtonStyle(true, false, false));
  expect(nodeSelected.borderColor).toBe("#09090bff");
  expect(nodeSelected.boxShadow).toBeTruthy();
  expect(nodeSelected.boxShadow).not.toEqual(nodePlain.boxShadow);
  expect(rec(look.nodeButtonStyle(true, true, true)).borderColor).toBe("#09090bff");
  expect(String(rec(look.nodeFocusVisibleStyle).boxShadow)).toContain("0 0");
  const topRow = rec(look.nodeTopRowStyle);
  expect(topRow.flexDirection).toBe("row");
  expect(topRow.alignItems).toBe("center");
  expect(topRow.justifyContent).toBe("space-between");
  expect(topRow.gap).toBe(8);
  const topLeft = rec(look.nodeTopLeftStyle);
  expect(topLeft.flexDirection).toBe("row");
  expect(topLeft.alignItems).toBe("center");
  expect(topLeft.gap).toBe(6);
  expect(topLeft.flexGrow).toBe(1);
  expect(topLeft.flexShrink).toBe(1);
  expect(topLeft.minWidth).toBe(0);
  expect(rec(look.nodeStatusWrapStyle).width).toBe(12);
  expect(rec(look.nodeStatusWrapStyle).height).toBe(12);
  expect(rec(look.nodeStatusWrapStyle).flexShrink).toBe(0);
  const nodeName = rec(look.nodeNameStyle);
  expect(nodeName.fontSize).toBe(14);
  expect(nodeName.lineHeight).toBe(21);
  expect(nodeName.fontWeight).toBe(600);
  expect(nodeName.color).toBe("#09090bff");
  expect(nodeName.numberOfLines).toBe(1);
  expect(nodeName.textOverflow).toBe("ellipsis");
  const role = rec(look.nodeRoleStyle);
  expect(role.fontFamily).toContain("ui-monospace");
  expect(role.fontSize).toBe(13);
  expect(role.lineHeight).toBe(19.5);
  expect(role.color).toBe("#4c4c52ff");
  expect(role.backgroundColor).toBe("#fafafaff");
  expect(role.borderRadius).toBe(6);
  expect(role.paddingHorizontal).toBe(6);
  expect(role.paddingVertical).toBe(2);
  expect(role.maxWidth).toBe(68);
  expect(role.flexShrink).toBe(0);
  expect(role.numberOfLines).toBe(1);
  const bottomRow = rec(look.nodeBottomRowStyle);
  expect(bottomRow.flexDirection).toBe("row");
  expect(bottomRow.alignItems).toBe("center");
  expect(bottomRow.justifyContent).toBe("space-between");
  expect(bottomRow.gap).toBe(8);
  const meta = rec(look.nodeMetaStyle);
  expect(meta.fontFamily).toContain("ui-monospace");
  expect(meta.fontSize).toBe(13);
  expect(meta.lineHeight).toBe(19.5);
  expect(meta.fontVariant).toEqual(["tabular-nums"]);
  expect(meta.color).toBe("#5e5e65ff");
  const handle = rec(look.handleStyle);
  expect(handle.position).toBe("absolute");
  expect(handle.top).toBe(33.5);
  expect(handle.width).toBe(7);
  expect(handle.height).toBe(7);
  expect(handle.borderRadius).toBe(3.5);
  expect(handle.borderWidth).toBe(1.5);
  expect(handle.borderColor).toBe("#d4d4d8ff");
  expect(handle.backgroundColor).toBe("#ffffffff");
  expect(look.statusIconTint("done")).toBe("#323236ff");
  expect(look.statusIconTint("error")).toBe(toneColor("tone-danger"));
  expect(look.statusIconTint("running")).toBe("#4c4c52ff");
  expect(look.statusIconTint("queued")).toBe("#5e5e65ff");
  const minimap = rec(look.minimapStyle);
  expect(minimap.position).toBe("absolute");
  expect(minimap.right).toBe(8);
  expect(minimap.bottom).toBe(8);
  expect(minimap.width).toBe(160);
  expect(minimap.height).toBe(100);
  expect(minimap.borderRadius).toBe(10);
  expect(minimap.borderWidth).toBe(1);
  expect(minimap.borderColor).toBe("#e8e8ebff");
  expect(minimap.backgroundColor).toBe("#ffffffff");
  expect(minimap.pointerEvents).toBe("none");
  const mmRect = rec(look.minimapRectStyle({ id: "a", x: 4, y: 5, width: 20, height: 10 }));
  expect(mmRect.position).toBe("absolute");
  expect(mmRect.left).toBe(4);
  expect(mmRect.top).toBe(5);
  expect(mmRect.width).toBe(20);
  expect(mmRect.height).toBe(10);
  expect(mmRect.borderRadius).toBe(2);
  expect(mmRect.backgroundColor).toBe("#d4d4d8ff");
  const inspector = rec(look.inspectorStyle);
  expect(inspector.borderTopWidth).toBe(1);
  expect(inspector.borderTopColor).toBe("#e8e8ebff");
  expect(inspector.backgroundColor).toBe("#fafafaff");
  expect(inspector.padding).toBe(14);
  expect(inspector.gap).toBe(10);
  const inspHeader = rec(look.inspectorHeaderStyle);
  expect(inspHeader.flexDirection).toBe("row");
  expect(inspHeader.flexWrap).toBe("wrap");
  expect(inspHeader.alignItems).toBe("center");
  expect(inspHeader.justifyContent).toBe("space-between");
  expect(inspHeader.gap).toBe(8);
  const inspLeft = rec(look.inspectorHeaderLeftStyle);
  expect(inspLeft.flexDirection).toBe("row");
  expect(inspLeft.alignItems).toBe("center");
  expect(inspLeft.gap).toBe(8);
  expect(inspLeft.flexShrink).toBe(1);
  const inspName = rec(look.inspectorNameStyle);
  expect(inspName.fontSize).toBe(14);
  expect(inspName.fontWeight).toBe(600);
  expect(inspName.color).toBe("#09090bff");
  expect(rec(look.inspectorActionsStyle).gap).toBe(6);
  const closeBtn = rec(look.closeButtonStyle(false));
  expect(closeBtn.width).toBe(28);
  expect(closeBtn.height).toBe(28);
  expect(closeBtn.borderRadius).toBe(10);
  expect(closeBtn.backgroundColor).toBe(toneColor("transparent"));
  expect(rec(look.closeButtonStyle(true)).backgroundColor).toBe("#09090b0a");
  expect(look.closeIconTint(false)).toBe("#4c4c52ff");
  expect(look.closeIconTint(true)).toBe("#09090bff");
  const ioRow = rec(look.inspectorIoRowStyle);
  expect(ioRow.flexDirection).toBe("row");
  expect(ioRow.flexWrap).toBe("wrap");
  expect(ioRow.gap).toBe(8);
  const ioBlock = rec(look.inspectorIoBlockStyle);
  expect(ioBlock.flexGrow).toBe(1);
  expect(ioBlock.flexShrink).toBe(1);
  expect(ioBlock.flexBasis).toBe(200);
  expect(ioBlock.gap).toBe(4);
  expect(ioBlock.minWidth).toBe(0);
  const ioLabel = rec(look.inspectorIoLabelStyle);
  expect(ioLabel.fontSize).toBe(13);
  expect(ioLabel.fontWeight).toBe(500);
  expect(ioLabel.color).toBe("#5e5e65ff");
  const ioScroll = rec(look.inspectorIoScrollStyle);
  expect(ioScroll.maxHeight).toBe(144);
  expect(ioScroll.borderRadius).toBe(10);
  expect(ioScroll.backgroundColor).toBe("#ffffffff");
  const ioText = rec(look.inspectorIoTextStyle);
  expect(ioText.fontFamily).toContain("ui-monospace");
  expect(ioText.fontSize).toBe(13);
  expect(ioText.lineHeight).toBe(19.5);
  expect(ioText.color).toBe("#323236ff");
  expect(ioText.padding).toBe(8);
  const err = rec(look.inspectorErrorStyle);
  expect(err.borderRadius).toBe(10);
  expect(err.borderWidth).toBe(1);
  expect(err.borderColor).toBe("#f4d1d2ff");
  expect(err.backgroundColor).toBe("#fdf1f2ff");
  expect(err.paddingHorizontal).toBe(10);
  expect(err.paddingVertical).toBe(6);
  const errText = rec(look.inspectorErrorTextStyle);
  expect(errText.fontFamily).toContain("ui-monospace");
  expect(errText.fontSize).toBe(13);
  expect(errText.lineHeight).toBe(19.5);
  expect(errText.color).toBe("#bf2328ff");
  expect(look.ink).toBe("#09090bff");
  expect(look.mutedInk).toBe("#4c4c52ff");
  expect(look.faintInk).toBe("#5e5e65ff");
});

test("agent graph static: toolbar, zoom group, DAG canvas, nodes, edge labels, minimap, fixed height and empty", async () => {
  const app = await open("./entries/agent-graph.tsx", {
    colorScheme: "light",
    width: 800,
    height: 2200,
    platform: "linux",
  });
  await app.waitFor("id:ag-main-toolbar", { timeout: 3000 });
  await app.wait(400);

  expect(b(app.layout("id:ag-main"))).toEqual([16, 16, 760, 295]);
  expect(b(app.layout("id:ag-main-toolbar"))).toEqual([17, 17, 758, 51]);
  expect(b(app.layout("id:ag-main-toolbar-left"))).toEqual([31, 30, 286, 24]);
  expect(b(app.layout("id:ag-main-icon"))).toEqual([31, 35, 14, 14]);
  expect(b(app.layout("id:ag-main-title"))).toEqual([53, 32, 193, 21]);
  expect(b(app.layout("id:ag-main-count"))).toEqual([254, 30, 63, 24]);
  expect(b(app.layout("id:ag-main-zoom-group"))).toEqual([659, 27, 102, 30]);
  expect(b(app.layout("id:ag-main-zoom-out"))).toEqual([662, 30, 24, 24]);
  expect(b(app.layout("id:ag-main-zoom-reset"))).toEqual([688, 30, 44, 24]);
  expect(b(app.layout("id:ag-main-zoom-value"))).toEqual([696, 32, 29, 20]);
  expect(b(app.layout("id:ag-main-zoom-in"))).toEqual([734, 30, 24, 24]);
  expect(b(app.layout("id:ag-main-canvas"))).toEqual([17, 68, 758, 242]);
  expect(b(app.layout("id:ag-main-stage"))).toEqual([17, 68, 1050, 218]);
  expect(b(app.layout("id:ag-main-edges"))).toEqual([17, 68, 1050, 218]);
  expect(b(app.layout("id:ag-main-minimap"))).toEqual([607, 202, 160, 100]);
  expect(b(app.layout("id:ag-main-edge-label-e1"))).toEqual([239, 164, 67, 26]);
  expect(b(app.layout("id:ag-main-edge-label-e3"))).toEqual([513, 188, 59, 26]);
  expect(b(app.layout("id:ag-main-edge-label-e5"))).toEqual([787, 188, 51, 26]);
  expect(b(app.layout("id:ag-main-edge-label-e6"))).toEqual([652, 164, 51, 26]);
  expect(app.layout("id:ag-main-edge-label-e2")).toBeNull();
  expect(app.layout("id:ag-main-edge-label-e4")).toBeNull();

  expect(b(app.layout("id:ag-main-node-wrap-planner"))).toEqual([41, 140, 192, 74]);
  expect(b(app.layout("id:ag-main-node-planner"))).toEqual([41, 140, 192, 74]);
  expect(b(app.layout("id:ag-main-node-planner-inner"))).toEqual([54, 149, 166, 56]);
  expect(b(app.layout("id:ag-main-node-planner-top"))).toEqual([54, 149, 166, 24]);
  expect(b(app.layout("id:ag-main-node-planner-left"))).toEqual([54, 150, 117, 21]);
  expect(b(app.layout("id:ag-main-node-planner-status"))).toEqual([54, 155, 12, 12]);
  expect(b(app.layout("id:ag-main-node-planner-name"))).toEqual([72, 150, 54, 21]);
  expect(b(app.layout("id:ag-main-node-planner-bottom"))).toEqual([54, 186, 166, 19]);
  expect(b(app.layout("id:ag-main-node-planner-meta"))).toEqual([54, 186, 36, 19]);
  expect(b(app.layout("id:ag-main-node-planner-tokens"))).toEqual([162, 186, 58, 19]);
  expect(b(app.layout("id:ag-main-node-planner-handle-in"))).toEqual([38, 174, 7, 7]);
  expect(b(app.layout("id:ag-main-node-planner-handle-out"))).toEqual([230, 174, 7, 7]);
  expect(b(app.layout("id:ag-main-node-wrap-author"))).toEqual([311, 140, 192, 74]);
  expect(b(app.layout("id:ag-main-node-author"))).toEqual([311, 140, 192, 74]);
  expect(b(app.layout("id:ag-main-node-author-role"))).toEqual([442, 149, 48, 24]);
  expect(b(app.layout("id:ag-main-node-author-name"))).toEqual([342, 150, 85, 21]);
  expect(b(app.layout("id:ag-main-node-author-meta"))).toEqual([324, 186, 36, 19]);
  expect(b(app.layout("id:ag-main-node-author-tokens"))).toEqual([425, 186, 65, 19]);
  expect(b(app.layout("id:ag-main-node-wrap-verify"))).toEqual([581, 92, 192, 74]);
  expect(b(app.layout("id:ag-main-node-verify"))).toEqual([581, 92, 192, 74]);
  expect(b(app.layout("id:ag-main-node-verify-name"))).toEqual([612, 102, 62, 21]);
  expect(b(app.layout("id:ag-main-node-verify-meta"))).toEqual([594, 138, 36, 19]);
  expect(b(app.layout("id:ag-main-node-verify-tokens"))).toEqual([702, 138, 58, 19]);
  expect(b(app.layout("id:ag-main-node-wrap-critic"))).toEqual([581, 188, 192, 74]);
  expect(b(app.layout("id:ag-main-node-critic"))).toEqual([581, 188, 192, 74]);
  expect(b(app.layout("id:ag-main-node-critic-meta"))).toEqual([594, 234, 43, 19]);
  expect(b(app.layout("id:ag-main-node-critic-tokens"))).toEqual([709, 234, 51, 19]);
  expect(b(app.layout("id:ag-main-node-wrap-fixer"))).toEqual([851, 140, 192, 74]);
  expect(b(app.layout("id:ag-main-node-fixer"))).toEqual([851, 140, 192, 74]);
  expect(b(app.layout("id:ag-main-node-fixer-name"))).toEqual([882, 150, 39, 21]);
  expect(b(app.layout("id:ag-main-node-fixer-meta"))).toEqual([864, 186, 36, 19]);
  expect(app.layout("id:ag-main-inspector")).toBeNull();

  expect(app.texts("id:ag-main-title")).toEqual(["Multi-Agent Execution DAG"]);
  expect(app.texts("id:ag-main-count")).toEqual(["5 nodes"]);
  expect(app.texts("id:ag-main-zoom-value")).toEqual(["100%"]);
  expect(app.texts("id:ag-main-edge-label-e1-text")).toEqual(["outline"]);
  expect(app.texts("id:ag-main-edge-label-e3-text")).toEqual(["review"]);
  expect(app.texts("id:ag-main-edge-label-e5-text")).toEqual(["merge"]);
  expect(app.texts("id:ag-main-edge-label-e6-text")).toEqual(["retry"]);
  expect(app.texts("id:ag-main-node-planner-meta")).toEqual(["420ms"]);
  expect(app.texts("id:ag-main-node-planner-tokens")).toEqual(["1.8k tok"]);
  expect(app.texts("id:ag-main-node-author-meta")).toEqual(["1.46s"]);
  expect(app.texts("id:ag-main-node-author-role")).toEqual(["write"]);
  expect(app.texts("id:ag-main-node-verify-meta")).toEqual(["640ms"]);
  expect(app.texts("id:ag-main-node-critic-meta")).toEqual(["queued"]);
  expect(app.texts("id:ag-main-log")).toEqual(["sel:none"]);

  expect(app.accessibility("id:ag-main-zoom-group")!.label).toBe("Graph zoom controls");
  expect(app.accessibility("id:ag-main-zoom-out")!.label).toBe("Zoom out");
  expect(app.accessibility("id:ag-main-zoom-reset")!.label).toBe("Reset zoom (100%)");
  expect(app.accessibility("id:ag-main-zoom-in")!.label).toBe("Zoom in");
  expect(app.accessibility("id:ag-main-node-planner")!.label).toBe("planner plan — done 420ms 1.8k tok");
  expect(app.accessibility("id:ag-main-node-planner")!.selected).toBe(false);
  expect(app.accessibility("id:ag-main-node-author")!.label).toBe(
    "demo-author write — done 1.46s 12.4k tok",
  );
  expect(app.accessibility("id:ag-main-node-verify")!.label).toBe(
    "verifier verify — running 640ms 2.1k tok",
  );
  expect(app.accessibility("id:ag-main-node-fixer")!.label).toBe("fixer patch — error 1.20s 4.8k tok");

  const rootStyle = app.viewStyle("id:ag-main")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(rootStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(rootStyle.boxShadow).toBeTruthy();
  const toolbarStyle = app.viewStyle("id:ag-main-toolbar")!;
  expect(toolbarStyle.backgroundColor).toBe("#fafafaff");
  expect(toolbarStyle.borderWidths).toEqual([0, 0, 1, 0]);
  expect(toolbarStyle.borderColors![2]).toBe("#e8e8ebff");
  const countStyle = app.viewStyle("id:ag-main-count")!;
  expect(countStyle.backgroundColor).toBe("#09090b0b");
  expect(countStyle.cornerRadii).toEqual([6, 6, 6, 6]);
  const zoomGroupStyle = app.viewStyle("id:ag-main-zoom-group")!;
  expect(zoomGroupStyle.backgroundColor).toBe("#ffffffff");
  expect(zoomGroupStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(zoomGroupStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.viewStyle("id:ag-main-zoom-out")!.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.viewStyle("id:ag-main-canvas")!.backgroundColor).toBe("#f4f4f5ff");
  const plannerStyle = app.viewStyle("id:ag-main-node-planner")!;
  expect(plannerStyle.backgroundColor).toBe("#ffffffff");
  expect(plannerStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(plannerStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(plannerStyle.boxShadow).toBeTruthy();
  expect(app.viewStyle("id:ag-main-node-verify")!.borderColors).toEqual([
    "#e8e8ebff",
    "#e8e8ebff",
    "#e8e8ebff",
    "#e8e8ebff",
  ]);
  expect(app.viewStyle("id:ag-main-node-critic")!.borderColors).toEqual([
    "#e8e8ebff",
    "#e8e8ebff",
    "#e8e8ebff",
    "#e8e8ebff",
  ]);
  expect(app.viewStyle("id:ag-main-node-fixer")!.borderColors).toEqual([
    "#f4d1d2ff",
    "#f4d1d2ff",
    "#f4d1d2ff",
    "#f4d1d2ff",
  ]);
  expect(app.viewStyle("id:ag-main-node-author-role")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:ag-main-node-author-role")!.cornerRadii).toEqual([6, 6, 6, 6]);
  const edgeLabelStyle = app.viewStyle("id:ag-main-edge-label-e1")!;
  expect(edgeLabelStyle.backgroundColor).toBe("#ffffffff");
  expect(edgeLabelStyle.cornerRadii).toEqual([9, 9, 9, 9]);
  expect(edgeLabelStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  const minimapStyle = app.viewStyle("id:ag-main-minimap")!;
  expect(minimapStyle.backgroundColor).toBe("#ffffffff");
  expect(minimapStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(minimapStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.viewStyle("id:ag-main-minimap-node-planner")!.backgroundColor).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:ag-main-minimap-node-planner")!.cornerRadii).toEqual([2, 2, 2, 2]);
  const handleStyle = app.viewStyle("id:ag-main-node-planner-handle-in")!;
  expect(handleStyle.backgroundColor).toBe("#ffffffff");
  expect(handleStyle.cornerRadii).toEqual([3.5, 3.5, 3.5, 3.5]);
  expect(handleStyle.borderColors).toEqual(["#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff"]);
  expect(spa(app, "ag-main-title")).toEqual(["#09090bff", 14, 600, 21]);
  expect(spa(app, "ag-main-count")).toEqual(["#4c4c52ff", 13, 400, 19.5]);
  expect(spa(app, "ag-main-zoom-value")).toEqual(["#323236ff", 13, 500, 19.5]);
  expect(spa(app, "ag-main-node-author-name")).toEqual(["#09090bff", 14, 600, 21]);
  expect(spa(app, "ag-main-node-author-role")).toEqual(["#4c4c52ff", 13, 400, 19.5]);
  expect(spa(app, "ag-main-node-author-meta")).toEqual(["#5e5e65ff", 13, 400, 19.5]);
  expect(spa(app, "ag-main-edge-label-e1-text")).toEqual(["#4c4c52ff", 13, 400, 19.5]);

  // Fixed height + title + no minimap.
  expect(b(app.layout("id:ag-fixed"))).toEqual([16, 347, 640, 353]);
  expect(b(app.layout("id:ag-fixed-toolbar"))).toEqual([17, 348, 638, 51]);
  expect(b(app.layout("id:ag-fixed-canvas"))).toEqual([17, 399, 638, 300]);
  expect(b(app.layout("id:ag-fixed-stage"))).toEqual([17, 399, 780, 150]);
  expect(b(app.layout("id:ag-fixed-node-planner"))).toEqual([41, 423, 192, 74]);
  expect(b(app.layout("id:ag-fixed-node-author"))).toEqual([311, 423, 192, 74]);
  expect(b(app.layout("id:ag-fixed-node-verify"))).toEqual([581, 423, 192, 74]);
  expect(app.texts("id:ag-fixed-title")).toEqual(["Docs Build Pipeline"]);
  expect(app.texts("id:ag-fixed-count")).toEqual(["3 nodes"]);
  expect(app.shows("id:ag-fixed-minimap")).toBe(false);

  // Empty graph: defaults, min canvas, no nodes.
  expect(b(app.layout("id:ag-empty"))).toEqual([16, 1723, 640, 273]);
  expect(b(app.layout("id:ag-empty-canvas"))).toEqual([17, 1775, 638, 220]);
  expect(b(app.layout("id:ag-empty-stage"))).toEqual([17, 1775, 360, 150]);
  expect(app.texts("id:ag-empty-count")).toEqual(["0 nodes"]);
  expect(app.texts("id:ag-empty-title")).toEqual(["Multi-Agent Execution DAG"]);
  expect(app.shows("id:ag-empty-node-wrap-planner")).toBe(false);
});

test("agent graph static: controlled selection inspector with JSON IO, zh labels", async () => {
  const app = await open("./entries/agent-graph.tsx", {
    colorScheme: "light",
    width: 800,
    height: 2200,
    platform: "linux",
  });
  await app.waitFor("id:ag-ctrl-toolbar", { timeout: 3000 });
  await app.wait(400);

  // Controlled selection: author selected, inspector shows Input / Output JSON wells and actions.
  expect(b(app.layout("id:ag-ctrl"))).toEqual([16, 716, 640, 460]);
  expect(b(app.layout("id:ag-ctrl-canvas"))).toEqual([17, 768, 638, 242]);
  expect(b(app.layout("id:ag-ctrl-node-author"))).toEqual([311, 840, 192, 74]);
  expect(b(app.layout("id:ag-ctrl-node-verify"))).toEqual([581, 792, 192, 74]);
  expect(b(app.layout("id:ag-ctrl-inspector"))).toEqual([17, 1010, 638, 165]);
  expect(b(app.layout("id:ag-ctrl-inspector-copy"))).toEqual([496, 1025, 111, 28]);
  expect(b(app.layout("id:ag-ctrl-inspector-close"))).toEqual([613, 1025, 28, 28]);
  expect(b(app.layout("id:ag-ctrl-inspector-io"))).toEqual([31, 1063, 610, 98]);
  expect(b(app.layout("id:ag-ctrl-inspector-input-block"))).toEqual([31, 1063, 301, 98]);
  expect(b(app.layout("id:ag-ctrl-inspector-output-block"))).toEqual([340, 1063, 301, 98]);
  expect(b(app.layout("id:ag-ctrl-inspector-input-scroll"))).toEqual([31, 1087, 301, 74]);
  expect(b(app.layout("id:ag-ctrl-inspector-output-scroll"))).toEqual([340, 1087, 301, 74]);
  expect(b(app.layout("id:ag-ctrl-set-fixer"))).toEqual([16, 1182, 112, 28]);
  expect(b(app.layout("id:ag-ctrl-clear"))).toEqual([136, 1182, 62, 28]);
  expect(app.texts("id:ag-ctrl-inspector-name")).toEqual(["demo-author"]);
  expect(app.texts("id:ag-ctrl-inspector-status")).toEqual(["done"]);
  expect(app.texts("id:ag-ctrl-inspector-role")).toEqual(["write"]);
  expect(app.texts("id:ag-ctrl-inspector-input-label")).toEqual(["Input"]);
  expect(app.texts("id:ag-ctrl-inspector-output-label")).toEqual(["Output"]);
  expect(app.texts("id:ag-ctrl-inspector-input")).toEqual(['{\n  "outline": true\n}']);
  expect(app.texts("id:ag-ctrl-inspector-output")).toEqual(['{\n  "docs": 148\n}']);
  expect(app.texts("id:ag-ctrl-log")).toEqual(["sel:author|cb:none"]);
  expect(app.accessibility("id:ag-ctrl-node-author")!.selected).toBe(true);
  expect(app.accessibility("id:ag-ctrl-node-verify")!.selected).toBe(false);
  expect(app.accessibility("id:ag-ctrl-inspector-copy")!.label).toBe("Copy JSON");
  expect(app.accessibility("id:ag-ctrl-inspector-close")!.label).toBe("Close inspector");
  expect(app.texts("id:ag-ctrl-inspector-copy")).toEqual(["Copy JSON"]);
  // Author selected style: accent border (ink) and stronger shadow.
  const authorStyle = app.viewStyle("id:ag-ctrl-node-author")!;
  expect(authorStyle.borderColors).toEqual(["#09090bff", "#09090bff", "#09090bff", "#09090bff"]);
  expect(authorStyle.boxShadow!.length).toBeGreaterThan(
    app.viewStyle("id:ag-ctrl-node-verify")!.boxShadow!.length,
  );
  const ioScroll = app.viewStyle("id:ag-ctrl-inspector-input-scroll")!;
  expect(ioScroll.backgroundColor).toBe("#ffffffff");
  expect(ioScroll.cornerRadii).toEqual([10, 10, 10, 10]);

  // zh card: localized toolbar, zoom labels and inspector.
  expect(b(app.layout("id:ag-zh"))).toEqual([16, 1247, 640, 460]);
  expect(app.texts("id:ag-zh-title")).toEqual(["Multi-Agent DAG 执行拓扑"]);
  expect(app.texts("id:ag-zh-count")).toEqual(["5 节点"]);
  expect(app.texts("id:ag-zh-zoom-value")).toEqual(["100%"]);
  expect(app.texts("id:ag-zh-inspector-copy")).toEqual(["复制 JSON"]);
  expect(app.texts("id:ag-zh-inspector-name")).toEqual(["demo-author"]);
  expect(app.texts("id:ag-zh-inspector-status")).toEqual(["done"]);
  expect(app.texts("id:ag-zh-inspector-input-label")).toEqual(["输入"]);
  expect(app.texts("id:ag-zh-inspector-output-label")).toEqual(["输出"]);
  expect(app.accessibility("id:ag-zh-zoom-group")!.label).toBe("拓扑缩放控制");
  expect(app.accessibility("id:ag-zh-zoom-out")!.label).toBe("缩小");
  expect(app.accessibility("id:ag-zh-zoom-in")!.label).toBe("放大");
  expect(app.accessibility("id:ag-zh-zoom-reset")!.label).toBe("重置缩放 (100%)");
  expect(app.accessibility("id:ag-zh-inspector-copy")!.label).toBe("复制 JSON");
  expect(app.accessibility("id:ag-zh-inspector-close")!.label).toBe("关闭检查器");
});

test("agent graph interactions: select, inspector copy and close, zoom bounds, hover, horizontal scroll and controlled selection", async () => {
  const app = await open("./entries/agent-graph.tsx", {
    colorScheme: "light",
    width: 800,
    height: 2200,
    platform: "linux",
  });
  await app.waitFor("id:ag-main-toolbar", { timeout: 3000 });
  await app.wait(400);

  // Selecting a node opens the inspector with payload wells; selected styling and aria state update.
  await app.press("id:ag-main-node-planner");
  await app.waitUntil(() => app.shows("id:ag-main-inspector"), { timeout: 2000 });
  await app.wait(150);
  expect(app.texts("id:ag-main-log")).toEqual(["sel:planner"]);
  expect(b(app.layout("id:ag-main-inspector"))).toEqual([17, 310, 758, 165]);
  expect(b(app.layout("id:ag-main"))).toEqual([16, 16, 760, 460]);
  expect(b(app.layout("id:ag-main-inspector-io"))).toEqual([31, 363, 730, 98]);
  expect(b(app.layout("id:ag-main-inspector-input-block"))).toEqual([31, 363, 361, 98]);
  expect(b(app.layout("id:ag-main-inspector-output-block"))).toEqual([400, 363, 361, 98]);
  expect(b(app.layout("id:ag-main-inspector-copy"))).toEqual([616, 325, 111, 28]);
  expect(b(app.layout("id:ag-main-inspector-close"))).toEqual([733, 325, 28, 28]);
  expect(app.texts("id:ag-main-inspector-name")).toEqual(["planner"]);
  expect(app.texts("id:ag-main-inspector-role")).toEqual(["plan"]);
  expect(app.texts("id:ag-main-inspector-status")).toEqual(["done"]);
  expect(app.texts("id:ag-main-inspector-input")).toEqual(['{\n  "goal": "ship handbook"\n}']);
  expect(app.texts("id:ag-main-inspector-output")).toEqual(['{\n  "steps": 3\n}']);
  expect(app.texts("id:ag-main-inspector-input-label")).toEqual(["Input"]);
  expect(app.texts("id:ag-main-inspector-output-label")).toEqual(["Output"]);
  expect(app.accessibility("id:ag-main-node-planner")!.selected).toBe(true);
  const selectedStyle = app.viewStyle("id:ag-main-node-planner")!;
  expect(selectedStyle.borderColors).toEqual(["#09090bff", "#09090bff", "#09090bff", "#09090bff"]);
  expect(selectedStyle.boxShadow!.length).toBeGreaterThan(1);
  expect(app.shows("id:ag-main-inspector-error")).toBe(false);
  await app.press("id:ag-main-inspector-copy");
  await app.waitUntil(() => app.texts("id:ag-main-inspector-copy")[0] === "Copied", { timeout: 2000 });
  await app.press("id:ag-main-inspector-close");
  await app.waitUntil(() => !app.shows("id:ag-main-inspector"), { timeout: 2000 });
  await app.wait(150);
  expect(app.texts("id:ag-main-log")).toEqual(["sel:null"]);
  expect(b(app.layout("id:ag-main"))).toEqual([16, 16, 760, 295]);
  expect(app.accessibility("id:ag-main-node-planner")!.selected).toBe(false);

  // Zoom buttons scale the viewport and clamp at 60% / 140%.
  await app.press("id:ag-main-zoom-in");
  await app.waitUntil(() => app.texts("id:ag-main-zoom-value")[0] === "115%", { timeout: 2000 });
  await app.wait(100);
  expect(app.accessibility("id:ag-main-zoom-reset")!.label).toBe("Reset zoom (115%)");
  expect(b(app.layout("id:ag-main-viewport"))).toEqual([17, 68, 1208, 251]);
  expect(b(app.layout("id:ag-main-stage"))).toEqual([17, 68, 1050, 218]);
  expect(b(app.layout("id:ag-main-node-planner"))).toEqual([41, 140, 192, 74]);
  expect(b(app.layout("id:ag-main"))).toEqual([16, 16, 760, 295]);
  await app.press("id:ag-main-zoom-in");
  await app.waitUntil(() => app.texts("id:ag-main-zoom-value")[0] === "130%", { timeout: 2000 });
  await app.press("id:ag-main-zoom-in");
  await app.waitUntil(() => app.texts("id:ag-main-zoom-value")[0] === "140%", { timeout: 2000 });
  await app.wait(100);
  expect(app.accessibility("id:ag-main-zoom-in")!.disabled).toBe(true);
  expect(app.accessibility("id:ag-main-zoom-out")!.disabled).toBe(false);
  expect(app.accessibility("id:ag-main-zoom-reset")!.label).toBe("Reset zoom (140%)");
  expect(b(app.layout("id:ag-main-viewport"))).toEqual([17, 68, 1470, 305]);
  await app.press("id:ag-main-zoom-reset");
  await app.waitUntil(() => app.texts("id:ag-main-zoom-value")[0] === "100%", { timeout: 2000 });
  for (const expected of ["85%", "70%", "60%"]) {
    await app.press("id:ag-main-zoom-out");
    await app.waitUntil(() => app.texts("id:ag-main-zoom-value")[0] === expected, { timeout: 2000 });
  }
  await app.wait(100);
  expect(app.accessibility("id:ag-main-zoom-out")!.disabled).toBe(true);
  expect(app.accessibility("id:ag-main-zoom-in")!.disabled).toBe(false);
  expect(b(app.layout("id:ag-main-viewport"))).toEqual([17, 68, 630, 131]);
  await app.press("id:ag-main-zoom-reset");
  await app.waitUntil(() => app.texts("id:ag-main-zoom-value")[0] === "100%", { timeout: 2000 });
  expect(b(app.layout("id:ag-main-node-planner"))).toEqual([41, 140, 192, 74]);

  // Node hover paints border-hover; the horizontal canvas scroll reaches the fixer node.
  await app.hover("id:ag-main-node-author");
  await app.waitUntil(
    () => app.viewStyle("id:ag-main-node-author")?.borderColors?.[0] === "#717176ff",
    { timeout: 2000 },
  );
  expect(b(app.layout("id:ag-main-node-fixer"))).toEqual([851, 140, 192, 74]);
  await app.scroll("id:ag-main-canvas-hscroll", 220);
  await app.wait(300);
  expect(b(app.layout("id:ag-main-node-fixer"))).toEqual([631, 140, 192, 74]);
  expect(b(app.layout("id:ag-main-node-planner"))).toEqual([-179, 140, 192, 74]);

  // Controlled selection: pressing another node reports the callback but keeps the parent's selection.
  await app.press("id:ag-ctrl-node-verify");
  await app.waitUntil(() => app.texts("id:ag-ctrl-log")[0] === "sel:author|cb:verify", { timeout: 2000 });
  expect(app.texts("id:ag-ctrl-inspector-name")).toEqual(["demo-author"]);
  expect(app.accessibility("id:ag-ctrl-node-verify")!.selected).toBe(false);
  // External control selects the error node: error block and both IO blocks show; status badge is danger.
  await app.press("id:ag-ctrl-set-fixer");
  await app.waitUntil(() => app.texts("id:ag-ctrl-inspector-name")[0] === "fixer", { timeout: 2000 });
  await app.wait(150);
  expect(app.texts("id:ag-ctrl-inspector-status")).toEqual(["error"]);
  expect(app.texts("id:ag-ctrl-inspector-error-text")).toEqual(["Patch failed: context window exceeded"]);
  expect(b(app.layout("id:ag-ctrl-inspector-error"))).toEqual([31, 1171, 610, 34]);
  const errStyle = app.viewStyle("id:ag-ctrl-inspector-error")!;
  expect(errStyle.backgroundColor).toBe("#fdf1f2ff");
  expect(errStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(errStyle.borderColors).toEqual(["#f4d1d2ff", "#f4d1d2ff", "#f4d1d2ff", "#f4d1d2ff"]);
  const statusStyle = app.viewStyle("id:ag-ctrl-inspector-status")!;
  expect(statusStyle.backgroundColor).toBe("#bf23281f");
  expect(statusStyle.borderColors).toEqual(["#f4d1d2ff", "#f4d1d2ff", "#f4d1d2ff", "#f4d1d2ff"]);
  expect(b(app.layout("id:ag-ctrl"))).toEqual([16, 716, 640, 504]);
  expect(app.shows("id:ag-ctrl-inspector-input-block")).toBe(true);
  expect(app.shows("id:ag-ctrl-inspector-output-block")).toBe(true);
  await app.press("id:ag-ctrl-clear");
  await app.waitUntil(() => !app.shows("id:ag-ctrl-inspector"), { timeout: 2000 });
  expect(b(app.layout("id:ag-ctrl"))).toEqual([16, 716, 640, 295]);
});

test("agent graph dark theme: card, toolbar, canvas, node states, edge label, minimap, handle, inspector and text tokens", async () => {
  const app = await open("./entries/agent-graph.tsx", {
    colorScheme: "dark",
    width: 800,
    height: 2200,
    platform: "linux",
  });
  await app.waitFor("id:ag-main-toolbar", { timeout: 3000 });
  await app.wait(400);
  await app.press("id:ag-main-node-author");
  await app.waitUntil(() => app.shows("id:ag-main-inspector"), { timeout: 2000 });
  await app.wait(150);

  const rootStyle = app.viewStyle("id:ag-main")!;
  expect(rootStyle.backgroundColor).toBe("#171719ff");
  expect(rootStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(rootStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  const toolbarBg = app.viewStyle("id:ag-main-toolbar")!.backgroundColor;
  expect(typeof toolbarBg).toBe("string");
  expect(toolbarBg).toBeTruthy();
  expect(toolbarBg).not.toBe("#fafafaff");
  expect(app.viewStyle("id:ag-main-toolbar")!.borderColors![2]).toBe("#262629ff");
  expect(app.viewStyle("id:ag-main-count")!.backgroundColor).toBe("#ffffff13");
  const zoomGroup = app.viewStyle("id:ag-main-zoom-group")!;
  expect(zoomGroup.backgroundColor).toBe("#171719ff");
  expect(zoomGroup.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(app.viewStyle("id:ag-main-canvas")!.backgroundColor).toBe("#0f0f10ff");
  const plannerStyle = app.viewStyle("id:ag-main-node-planner")!;
  expect(plannerStyle.backgroundColor).toBe("#171719ff");
  expect(plannerStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(plannerStyle.boxShadow).toBeTruthy();
  const selectedAuthor = app.viewStyle("id:ag-main-node-author")!;
  expect(selectedAuthor.backgroundColor).toBe("#171719ff");
  expect(selectedAuthor.borderColors).toEqual(["#fafafaff", "#fafafaff", "#fafafaff", "#fafafaff"]);
  expect(selectedAuthor.boxShadow![0]!.blur).toBeGreaterThan(plannerStyle.boxShadow![0]!.blur);
  const roleBg = app.viewStyle("id:ag-main-node-author-role")!.backgroundColor;
  expect(typeof roleBg).toBe("string");
  expect(roleBg).toBeTruthy();
  expect(roleBg).not.toBe("#fafafaff");
  const edgeLabelStyle = app.viewStyle("id:ag-main-edge-label-e1")!;
  expect(edgeLabelStyle.backgroundColor).toBe("#171719ff");
  expect(edgeLabelStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  const minimapStyle = app.viewStyle("id:ag-main-minimap")!;
  expect(minimapStyle.backgroundColor).toBe("#171719ff");
  expect(minimapStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(app.viewStyle("id:ag-main-minimap-node-planner")!.backgroundColor).toBe("#3f3f44ff");
  const handleStyle = app.viewStyle("id:ag-main-node-planner-handle-in")!;
  expect(handleStyle.backgroundColor).toBe("#171719ff");
  expect(handleStyle.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  const inspectorStyle = app.viewStyle("id:ag-main-inspector")!;
  expect(typeof inspectorStyle.backgroundColor).toBe("string");
  expect(inspectorStyle.backgroundColor).toBeTruthy();
  expect(inspectorStyle.backgroundColor).not.toBe("#fafafaff");
  expect(inspectorStyle.borderColors![0]).toBe("#262629ff");
  const ioScroll = app.viewStyle("id:ag-main-inspector-input-scroll")!;
  expect(ioScroll.backgroundColor).toBe("#171719ff");
  expect(ioScroll.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(spa(app, "ag-main-title")).toEqual(["#fafafaff", 14, 600, 21]);
  expect(spa(app, "ag-main-count")).toEqual(["#b4b4baff", 13, 400, 19.5]);
  expect(spa(app, "ag-main-node-planner-name")).toEqual(["#fafafaff", 14, 600, 21]);
  expect(spa(app, "ag-main-node-author-role")).toEqual(["#b4b4baff", 13, 400, 19.5]);
  expect(spa(app, "ag-main-node-planner-meta")).toEqual(["#94949bff", 13, 400, 19.5]);
  expect(spa(app, "ag-main-edge-label-e1-text")).toEqual(["#b4b4baff", 13, 400, 19.5]);
});
