/**
 * Agent graph look: Tone UI's multi-agent parallel DAG execution topology
 * (`.tone-card` paper, 16pt continuous corners, 1pt `tone-border`, `shadowCard`,
 * clipped).
 *
 * Toolbar: wrapped space-between row (subtle fill, 1pt `tone-border` bottom
 * rule, 14×10pt padding, 8pt gap) with a 14pt muted `cpu` glyph, a 14pt/600
 * ink title ("Multi-Agent Execution DAG" / "Multi-Agent DAG 执行拓扑"), a mono
 * 13pt tabular muted `N nodes` / `N 节点` chip on `muted` fill (6pt corners,
 * 6×2pt padding) and a bordered zoom group (surface fill, 10pt corners, 2pt
 * padding, 2pt gap) with 24pt minus/plus buttons and a mono 13pt tabular
 * percent reset button (min 44pt wide).
 * Canvas: `recessed` fill, height from the caller or
 * `clamp(220, 440, layout.height + 24)`, clipped; a zoom-scaled stage
 * (`scale(zoom)` from the top-left, 0.6–1.4) holds a dot-grid (18pt pitch,
 * 1pt `tone-border` dots) and edge layer plus absolutely positioned nodes and
 * edge labels. Nodes are 192×74pt buttons (`surface`, `radii.lg` (16) corners,
 * 1pt border, 12×8pt padding, `shadowXs` or `shadowSm` while selected; border
 * `tone-accent` selected, `tone-danger-border` on error, `tone-border`
 * otherwise, `tone-border-hover` on hover): top row with a 12pt status glyph
 * (muted spinner, secondary check, danger circle-x, faint clock),
 * 14pt/600 ink name (ellipsis) and a mono 13pt muted role chip (subtle fill,
 * 6pt corners, 6×2pt padding, 68pt cap); bottom row with mono 13pt tabular
 * faint duration-or-status text and optional `${compact} tok`. 7pt handle dots
 * (1.5pt `tone-border-strong` ring on `surface`) sit on the left/right edges.
 * Edges draw as cubic curves with a 14pt arrowhead: retry edges are dashed
 * (4,4) `tone-warning`; active edges (`critical`, or done → running) are 2pt
 * `tone-accent`; others 1.5pt `tone-border-strong`. Labels sit at the midpoint
 * on a `surface` pill (1pt `tone-border`, 9pt corners, 6×3pt padding) with
 * mono 13pt muted text. Optional minimap: 160×100pt static panel (8pt inset,
 * `radii.md` 10, 1pt `tone-border`, `surface`, 8pt inner padding) showing
 * `tone-border-strong` node rectangles.
 * Inspector drawer (when a node is selected): 1pt `tone-border` top rule,
 * subtle fill, 14pt padding, 10pt gaps: header with 14pt/600 ink name,
 * neutral role badge, status badge, sm Copy JSON button and 28pt close button;
 * optional side-by-side Input / Output `surface` code wells (13pt/500 faint
 * labels, `radii.md` 10, 144pt cap, 8pt padding, mono 13pt secondary JSON);
 * optional danger error block (1pt `tone-danger-border`, `tone-danger-soft`
 * fill, 10×6pt padding, mono 13pt `tone-danger-ink` text).
 */
import type { CanvasRenderingContext2D, TextStyle, ViewStyle } from "nsh";
import {
  focusRing,
  hitSlopFor,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { TONE_DURATIONS } from "../motion";
import { isChineseLocale } from "./mobile-search-bar";
import { formatCompactTokens } from "./token-meter";
import { formatToolCallDuration, safeToolCallJson } from "./tool-call-card";

export type ToneAgentGraphNodeStatus = "queued" | "running" | "done" | "error";
export type ToneAgentGraphEdgeKind = "retry" | "active" | "default";
export type ToneAgentGraphBadgeTone = "neutral" | "accent" | "success" | "danger";

export interface ToneAgentGraphNode {
  id: string;
  name: string;
  role?: string;
  status: ToneAgentGraphNodeStatus;
  /** Optional explicit column layer; auto-computed via topological BFS when omitted. */
  layer?: number;
  durationMs?: number;
  tokens?: number;
  input?: unknown;
  output?: unknown;
  error?: string;
}

export interface ToneAgentGraphEdge {
  id?: string;
  from: string;
  to: string;
  label?: string;
  critical?: boolean;
  retry?: boolean;
}

export interface ToneAgentGraphPosition {
  node: ToneAgentGraphNode;
  layer: number;
  x: number;
  y: number;
}

export interface ToneAgentGraphLayout {
  positions: Map<string, ToneAgentGraphPosition>;
  width: number;
  height: number;
}

export interface ToneAgentGraphEdgeVisual {
  kind: ToneAgentGraphEdgeKind;
  colorToken: string;
  color: string;
  strokeWidth: number;
  dashed: boolean;
}

export interface ToneAgentGraphEdgeGeometry {
  id: string;
  from: ToneAgentGraphNode;
  to: ToneAgentGraphNode;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  label?: { text: string; x: number; y: number; width: number };
  visual: ToneAgentGraphEdgeVisual;
}

export interface ToneAgentGraphMiniMapRect {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ToneAgentGraphCopy {
  title: string;
  nodesUnit: string;
  zoomAria: string;
  zoomOut: string;
  zoomIn: string;
  resetZoom: string;
  copyJson: string;
  copied: string;
  closeInspector: string;
  input: string;
  output: string;
}

export interface AgentGraphLookOptions {
  style?: Live<ViewStyle | undefined>;
}

/** Node width (`DAG_NODE_W`). */
export const AGENT_GRAPH_NODE_W = 192;
/** Node height (`DAG_NODE_H`). */
export const AGENT_GRAPH_NODE_H = 74;
/** Column gap (`DAG_COL_GAP`). */
export const AGENT_GRAPH_COL_GAP = 78;
/** Row gap (`DAG_ROW_GAP`). */
export const AGENT_GRAPH_ROW_GAP = 22;
/** Canvas horizontal padding (`DAG_PAD_X`). */
export const AGENT_GRAPH_PAD_X = 24;
/** Canvas vertical padding (`DAG_PAD_Y`). */
export const AGENT_GRAPH_PAD_Y = 24;
/** Minimum layout width. */
export const AGENT_GRAPH_MIN_WIDTH = 360;
/** Minimum layout height. */
export const AGENT_GRAPH_MIN_HEIGHT = 150;
/** Minimum canvas height. */
export const AGENT_GRAPH_MIN_CANVAS_HEIGHT = 220;
/** Maximum canvas height. */
export const AGENT_GRAPH_MAX_CANVAS_HEIGHT = 440;
/** Canvas padding added to the layout height. */
export const AGENT_GRAPH_CANVAS_PAD = 24;
/** Minimum zoom. */
export const AGENT_GRAPH_MIN_ZOOM = 0.6;
/** Maximum zoom. */
export const AGENT_GRAPH_MAX_ZOOM = 1.4;
/** Zoom step per button press. */
export const AGENT_GRAPH_ZOOM_STEP = 0.15;
/** Dot grid pitch (`Background gap={18}`). */
export const AGENT_GRAPH_GRID_GAP = 18;
/** Toolbar horizontal padding (`px-3.5`). */
export const AGENT_GRAPH_TOOLBAR_PAD_X = 14;
/** Toolbar vertical padding (`py-2.5`). */
export const AGENT_GRAPH_TOOLBAR_PAD_Y = 10;
/** Toolbar gap (`gap-2`). */
export const AGENT_GRAPH_TOOLBAR_GAP = 8;
/** Toolbar `cpu` glyph size. */
export const AGENT_GRAPH_ICON_SIZE = 14;
/** Node-count chip horizontal padding (`px-1.5`). */
export const AGENT_GRAPH_COUNT_PAD_X = 6;
/** Node-count chip vertical padding (`py-0.5`). */
export const AGENT_GRAPH_COUNT_PAD_Y = 2;
/** Zoom group padding (`p-0.5`). */
export const AGENT_GRAPH_ZOOM_GROUP_PAD = 2;
/** Zoom group gap (`gap-0.5`). */
export const AGENT_GRAPH_ZOOM_GAP = 2;
/** Zoom button size (`h-6 w-6`). */
export const AGENT_GRAPH_ZOOM_BUTTON = 24;
/** Zoom percent button minimum width (`min-w-[44px]`). */
export const AGENT_GRAPH_ZOOM_RESET_MIN_WIDTH = 44;
/** Zoom glyph size. */
export const AGENT_GRAPH_ZOOM_ICON = 12;
/** Node padding horizontal (`px-3`). */
export const AGENT_GRAPH_NODE_PAD_X = 12;
/** Node padding vertical (`py-2`). */
export const AGENT_GRAPH_NODE_PAD_Y = 8;
/** Node top row gap (`gap-2`). */
export const AGENT_GRAPH_NODE_GAP = 8;
/** Node title row gap (`gap-1.5`). */
export const AGENT_GRAPH_NODE_TITLE_GAP = 6;
/** Status glyph size (`size={12}`). */
export const AGENT_GRAPH_STATUS_ICON = 12;
/** Running spinner size (`h-3 w-3`). */
export const AGENT_GRAPH_SPINNER_SIZE = 12;
/** Role chip max width (`max-w-[68px]`). */
export const AGENT_GRAPH_ROLE_MAX_WIDTH = 68;
/** Role chip horizontal padding (`px-1.5`). */
export const AGENT_GRAPH_ROLE_PAD_X = 6;
/** Role chip vertical padding (`py-0.5`). */
export const AGENT_GRAPH_ROLE_PAD_Y = 2;
/** Handle dot size. */
export const AGENT_GRAPH_HANDLE_SIZE = 7;
/** Handle dot border width. */
export const AGENT_GRAPH_HANDLE_BORDER = 1.5;
/** Arrow head size (`width/height 14`). */
export const AGENT_GRAPH_ARROW_SIZE = 14;
/** Edge label horizontal padding. */
export const AGENT_GRAPH_LABEL_PAD_X = 6;
/** Edge label vertical padding. */
export const AGENT_GRAPH_LABEL_PAD_Y = 3;
/** Edge label corner radius. */
export const AGENT_GRAPH_LABEL_RADIUS = 9;
/** Estimated edge label pill height (19.5 text + 6 padding ≈ 26). */
export const AGENT_GRAPH_LABEL_HEIGHT = 26;
/** Per-character label width estimate for the mono 13pt font. */
export const AGENT_GRAPH_LABEL_CHAR_W = 7.8;
/** Inspector padding (`p-3.5`). */
export const AGENT_GRAPH_INSPECTOR_PAD = 14;
/** Inspector vertical gap (`space-y-2.5`). */
export const AGENT_GRAPH_INSPECTOR_GAP = 10;
/** Inspector header gap (`gap-2`). */
export const AGENT_GRAPH_INSPECTOR_HEADER_GAP = 8;
/** Inspector action gap (`gap-1.5`). */
export const AGENT_GRAPH_INSPECTOR_ACTION_GAP = 6;
/** Inspect close button size (`h-7 w-7`). */
export const AGENT_GRAPH_CLOSE_SIZE = 28;
/** Inspect close icon size (`size={13}`). */
export const AGENT_GRAPH_CLOSE_ICON = 13;
/** Inspector IO block basis (two columns when room). */
export const AGENT_GRAPH_IO_BLOCK_BASIS = 200;
/** Inspector IO gap (`gap-2`). */
export const AGENT_GRAPH_IO_GAP = 8;
/** Inspector IO block inner gap (`space-y-1`). */
export const AGENT_GRAPH_IO_BLOCK_GAP = 4;
/** Inspector IO code max height (`max-h-36`). */
export const AGENT_GRAPH_IO_MAX_HEIGHT = 144;
/** Inspector IO code padding (`p-2`). */
export const AGENT_GRAPH_IO_PAD = 8;
/** Error block horizontal padding (`px-2.5`). */
export const AGENT_GRAPH_ERROR_PAD_X = 10;
/** Error block vertical padding (`py-1.5`). */
export const AGENT_GRAPH_ERROR_PAD_Y = 6;
/** Minimap width (static NSH addition approximating React Flow's minimap). */
export const AGENT_GRAPH_MINIMAP_W = 160;
/** Minimap height. */
export const AGENT_GRAPH_MINIMAP_H = 100;
/** Minimap inset from canvas edges. */
export const AGENT_GRAPH_MINIMAP_INSET = 8;
/** Minimap inner padding. */
export const AGENT_GRAPH_MINIMAP_PAD = 8;

const AGENT_GRAPH_MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Localized copy: `zh*` → Chinese, otherwise English. */
export function resolveAgentGraphCopy(locale?: string): ToneAgentGraphCopy {
  if (isChineseLocale(locale)) {
    return {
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
    };
  }
  return {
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
  };
}

/** Header title: explicit title else the localized default. */
export function resolveAgentGraphTitle(title: string | undefined, locale?: string): string {
  return title ?? resolveAgentGraphCopy(locale).title;
}

/** Node-count chip text: `N nodes` / `N 节点`. */
export function formatAgentGraphNodeCount(count: number, locale?: string): string {
  const copy = resolveAgentGraphCopy(locale);
  return `${count} ${copy.nodesUnit}`;
}

/** Node token suffix: `48.2k tok`. */
export function formatAgentGraphTokens(tokens: number): string {
  return `${formatCompactTokens(tokens)} tok`;
}

/** Node bottom-row left text: formatted duration when finite, else the raw status. */
export function resolveAgentGraphNodeSubtitle(node: Pick<ToneAgentGraphNode, "status" | "durationMs">): string {
  return formatToolCallDuration(node.durationMs) ?? node.status;
}

/** Accessible name for a node button: `name role — status duration tokens`. */
export function agentGraphNodeAriaLabel(node: ToneAgentGraphNode): string {
  const parts: string[] = [];
  if (node.role) parts.push(node.role);
  const subtitle = resolveAgentGraphNodeSubtitle(node);
  let tail = `${node.status}${subtitle === node.status ? "" : ` ${subtitle}`}`;
  if (node.tokens !== undefined) tail += ` ${formatAgentGraphTokens(node.tokens)}`;
  return `${node.name}${parts.length > 0 ? ` ${parts[0]}` : ""} — ${tail}`;
}

/** ToneBadge tone for a node status (`error` maps to danger). */
export function resolveAgentGraphStatusTone(status: ToneAgentGraphNodeStatus): ToneAgentGraphBadgeTone {
  switch (status) {
    case "running":
      return "accent";
    case "done":
      return "success";
    case "error":
      return "danger";
    default:
      return "neutral";
  }
}

/** Clamp a zoom factor into `[0.6, 1.4]` (non-finite → 1). */
export function clampAgentGraphZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 1;
  return Math.max(AGENT_GRAPH_MIN_ZOOM, Math.min(AGENT_GRAPH_MAX_ZOOM, zoom));
}

/** Next zoom after pressing a zoom button: rounded to 2 decimals and clamped. */
export function nextAgentGraphZoom(current: number, delta: number): number {
  return clampAgentGraphZoom(Math.round((clampAgentGraphZoom(current) + delta) * 100) / 100);
}

/** Zoom percent label: `115%`. */
export function formatAgentGraphZoom(zoom: number): string {
  return `${Math.round(clampAgentGraphZoom(zoom) * 100)}%`;
}

/** Canvas height: explicit prop or `clamp(220, 440, layout.height + 24)`. */
export function resolveAgentGraphCanvasHeight(layoutHeight: number, height?: number): number {
  if (height !== undefined && Number.isFinite(height) && height > 0) return height;
  const base = (Number.isFinite(layoutHeight) ? layoutHeight : AGENT_GRAPH_MIN_HEIGHT) + AGENT_GRAPH_CANVAS_PAD;
  return Math.max(AGENT_GRAPH_MIN_CANVAS_HEIGHT, Math.min(AGENT_GRAPH_MAX_CANVAS_HEIGHT, base));
}

/**
 * Layered DAG layout (port of Tone's `computeDagLayout`): non-retry edges
 * layer nodes by longest path from source layers (explicit `layer` overrides),
 * cyclic leftovers fall back to their explicit layer or 0, columns are
 * vertically centred and positions use padded node/column/row sizes.
 */
export function computeAgentGraphLayout(
  nodes: ReadonlyArray<ToneAgentGraphNode>,
  edges: ReadonlyArray<ToneAgentGraphEdge>,
): ToneAgentGraphLayout {
  const nodeMap = new Map<string, ToneAgentGraphNode>();
  for (const n of nodes) nodeMap.set(n.id, n);

  const inDegree = new Map<string, number>();
  const outgoing = new Map<string, string[]>();
  for (const n of nodes) {
    inDegree.set(n.id, 0);
    outgoing.set(n.id, []);
  }

  // Ignore retry back-edges during topological layering.
  for (const edge of edges) {
    if (edge.retry) continue;
    if (!nodeMap.has(edge.from) || !nodeMap.has(edge.to) || edge.from === edge.to) continue;
    outgoing.get(edge.from)!.push(edge.to);
    inDegree.set(edge.to, (inDegree.get(edge.to) ?? 0) + 1);
  }

  const computedLayer = new Map<string, number>();
  const queue: string[] = [];
  for (const n of nodes) {
    if ((inDegree.get(n.id) ?? 0) === 0) {
      queue.push(n.id);
      computedLayer.set(n.id, n.layer ?? 0);
    }
  }
  const visited = new Set<string>();
  while (queue.length > 0) {
    const cur = queue.shift()!;
    visited.add(cur);
    const curLayer = computedLayer.get(cur) ?? 0;
    for (const next of outgoing.get(cur) ?? []) {
      const nextNode = nodeMap.get(next);
      const candidate = nextNode?.layer !== undefined ? nextNode.layer : curLayer + 1;
      computedLayer.set(next, Math.max(computedLayer.get(next) ?? 0, candidate));
      const rem = (inDegree.get(next) ?? 1) - 1;
      inDegree.set(next, rem);
      if (rem === 0) queue.push(next);
    }
  }
  // Fallback for nodes left in a non-retry cycle.
  for (const n of nodes) {
    if (!visited.has(n.id)) computedLayer.set(n.id, n.layer ?? 0);
    if (n.layer !== undefined) computedLayer.set(n.id, n.layer);
  }

  const columns = new Map<number, ToneAgentGraphNode[]>();
  let maxLayer = 0;
  for (const n of nodes) {
    const layer = Math.max(0, computedLayer.get(n.id) ?? 0);
    maxLayer = Math.max(maxLayer, layer);
    const col = columns.get(layer) ?? [];
    col.push(n);
    columns.set(layer, col);
  }
  let maxColSize = 1;
  columns.forEach((col) => {
    maxColSize = Math.max(maxColSize, col.length);
  });

  const totalContentH =
    maxColSize * AGENT_GRAPH_NODE_H + Math.max(0, maxColSize - 1) * AGENT_GRAPH_ROW_GAP;
  const positions = new Map<string, ToneAgentGraphPosition>();
  for (let layer = 0; layer <= maxLayer; layer += 1) {
    const col = columns.get(layer) ?? [];
    const colH = col.length * AGENT_GRAPH_NODE_H + Math.max(0, col.length - 1) * AGENT_GRAPH_ROW_GAP;
    const offsetY = Math.round((totalContentH - colH) / 2);
    const x = AGENT_GRAPH_PAD_X + layer * (AGENT_GRAPH_NODE_W + AGENT_GRAPH_COL_GAP);
    col.forEach((node, rowIdx) => {
      const y = AGENT_GRAPH_PAD_Y + offsetY + rowIdx * (AGENT_GRAPH_NODE_H + AGENT_GRAPH_ROW_GAP);
      positions.set(node.id, { node, layer, x, y });
    });
  }
  const width = Math.max(
    AGENT_GRAPH_MIN_WIDTH,
    AGENT_GRAPH_PAD_X * 2 +
      (maxLayer + 1) * AGENT_GRAPH_NODE_W +
      Math.max(0, maxLayer) * AGENT_GRAPH_COL_GAP,
  );
  const height = Math.max(
    AGENT_GRAPH_MIN_HEIGHT,
    AGENT_GRAPH_PAD_Y * 2 + totalContentH,
  );
  return { positions, width, height };
}

/** Edge visual class: retry edges first, then active (`critical` or done → running), else default. */
export function resolveAgentGraphEdgeKind(
  edge: Pick<ToneAgentGraphEdge, "critical" | "retry">,
  sourceStatus?: ToneAgentGraphNodeStatus,
  targetStatus?: ToneAgentGraphNodeStatus,
): ToneAgentGraphEdgeKind {
  if (edge.retry) return "retry";
  if (edge.critical || (sourceStatus === "done" && targetStatus === "running")) return "active";
  return "default";
}

/** Edge visual tokens: retry dashed `tone-warning`, active 2pt `tone-accent`, default 1.5pt `tone-border-strong`. */
export function resolveAgentGraphEdgeVisual(
  edge: Pick<ToneAgentGraphEdge, "critical" | "retry">,
  sourceStatus?: ToneAgentGraphNodeStatus,
  targetStatus?: ToneAgentGraphNodeStatus,
): ToneAgentGraphEdgeVisual {
  const kind = resolveAgentGraphEdgeKind(edge, sourceStatus, targetStatus);
  const colorToken =
    kind === "retry" ? "tone-warning" : kind === "active" ? "tone-accent" : "tone-border-strong";
  return {
    kind,
    colorToken,
    color: toneColor(colorToken),
    strokeWidth: kind === "active" ? 2 : 1.5,
    dashed: kind === "retry",
  };
}

/** Edge label pill width estimate for the mono 13pt label. */
export function estimateAgentGraphLabelWidth(label: string): number {
  return Math.round(label.length * AGENT_GRAPH_LABEL_CHAR_W + AGENT_GRAPH_LABEL_PAD_X * 2);
}

/** Geometry for an edge from source right-center to target left-center; `null` when an endpoint is missing. */
export function resolveAgentGraphEdgeGeometry(
  edge: ToneAgentGraphEdge,
  index: number,
  layout: ToneAgentGraphLayout,
): ToneAgentGraphEdgeGeometry | null {
  const src = layout.positions.get(edge.from);
  const dst = layout.positions.get(edge.to);
  if (!src || !dst) return null;
  const sourceX = src.x + AGENT_GRAPH_NODE_W;
  const sourceY = src.y + AGENT_GRAPH_NODE_H / 2;
  const targetX = dst.x;
  const targetY = dst.y + AGENT_GRAPH_NODE_H / 2;
  const id = edge.id ?? `${edge.from}-${edge.to}-${index}`;
  const visual = resolveAgentGraphEdgeVisual(edge, src.node.status, dst.node.status);
  const midX = (sourceX + targetX) / 2;
  const midY = (sourceY + targetY) / 2;
  const labelWidth = edge.label ? estimateAgentGraphLabelWidth(edge.label) : 0;
  return {
    id,
    from: src.node,
    to: dst.node,
    sourceX,
    sourceY,
    targetX,
    targetY,
    label: edge.label
      ? {
          text: edge.label,
          x: Math.round(midX - labelWidth / 2),
          y: Math.round(midY - AGENT_GRAPH_LABEL_HEIGHT / 2),
          width: labelWidth,
        }
      : undefined,
    visual,
  };
}

/** Geometry for every edge with both endpoints present, in input order. */
export function resolveAgentGraphEdges(
  edges: ReadonlyArray<ToneAgentGraphEdge>,
  layout: ToneAgentGraphLayout,
): ToneAgentGraphEdgeGeometry[] {
  const out: ToneAgentGraphEdgeGeometry[] = [];
  edges.forEach((edge, idx) => {
    const geo = resolveAgentGraphEdgeGeometry(edge, idx, layout);
    if (geo) out.push(geo);
  });
  return out;
}

/** Static minimap rectangles scaled into a `mapWidth × mapHeight` box. */
export function resolveAgentGraphMiniMapRects(
  layout: ToneAgentGraphLayout,
  mapWidth = AGENT_GRAPH_MINIMAP_W,
  mapHeight = AGENT_GRAPH_MINIMAP_H,
  pad = AGENT_GRAPH_MINIMAP_PAD,
): ToneAgentGraphMiniMapRect[] {
  const availW = Math.max(1, mapWidth - pad * 2);
  const availH = Math.max(1, mapHeight - pad * 2);
  const layoutW = Math.max(1, layout.width);
  const layoutH = Math.max(1, layout.height);
  const rects: ToneAgentGraphMiniMapRect[] = [];
  layout.positions.forEach((pos) => {
    rects.push({
      id: pos.node.id,
      x: Math.round(pad + (pos.x / layoutW) * availW),
      y: Math.round(pad + (pos.y / layoutH) * availH),
      width: Math.max(6, Math.round((AGENT_GRAPH_NODE_W / layoutW) * availW)),
      height: Math.max(4, Math.round((AGENT_GRAPH_NODE_H / layoutH) * availH)),
    });
  });
  return rects;
}

/** JSON payload copied / inspected for a node: `{ id, name, status, input, output, error }`. */
export function agentGraphInspectorPayload(node: ToneAgentGraphNode): Record<string, unknown> {
  return {
    id: node.id,
    name: node.name,
    status: node.status,
    input: node.input,
    output: node.output,
    error: node.error,
  };
}

/** Pretty 2-space JSON for the inspector copy button (safe against BigInt/cycles, 64k cap). */
export function agentGraphInspectorJson(node: ToneAgentGraphNode): string {
  return safeToolCallJson(agentGraphInspectorPayload(node));
}

/** Draw the dot grid, edges and arrowheads onto an NSH `Canvas` context. */
export function drawAgentGraphCanvas(
  cx: CanvasRenderingContext2D | any,
  width: number,
  height: number,
  edges: ReadonlyArray<ToneAgentGraphEdgeGeometry>,
): void {
  if (!cx) return;
  // Dotted background (18pt pitch).
  cx.save();
  cx.fillStyle = toneColor("tone-border");
  for (let x = AGENT_GRAPH_GRID_GAP / 2; x < width; x += AGENT_GRAPH_GRID_GAP) {
    for (let y = AGENT_GRAPH_GRID_GAP / 2; y < height; y += AGENT_GRAPH_GRID_GAP) {
      cx.fillRect(x, y, 1, 1);
    }
  }
  cx.restore();
  // Edges and 14pt closed arrowheads.
  for (const edge of edges) {
    const { sourceX, sourceY, targetX, targetY, visual } = edge;
    const dx = Math.max(40, Math.abs(targetX - sourceX) / 2);
    cx.save();
    cx.strokeStyle = visual.color;
    cx.lineWidth = visual.strokeWidth;
    if (visual.dashed) cx.setLineDash([4, 4]);
    cx.beginPath();
    cx.moveTo(sourceX, sourceY);
    cx.bezierCurveTo(sourceX + dx, sourceY, targetX - dx, targetY, targetX, targetY);
    cx.stroke();
    cx.setLineDash([]);
    const size = AGENT_GRAPH_ARROW_SIZE;
    cx.fillStyle = visual.color;
    cx.beginPath();
    cx.moveTo(targetX, targetY);
    cx.lineTo(targetX - size, targetY - size / 2);
    cx.lineTo(targetX - size, targetY + size / 2);
    cx.closePath();
    cx.fill();
    cx.restore();
  }
}

/** Reactive agent graph look. */
export function agentGraphLook(options: AgentGraphLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics;
  const extra = () => read(options.style) ?? {};
  const micro = TONE_DURATIONS.micro ?? 110;
  const sm = () => m().text.sm ?? 13;
  const caption = () => m().text.caption ?? 14;
  const smLine = () => sm() * 1.5;
  const captionLine = () => Math.round(caption() * 1.5);
  const radii = () => m().radii;

  return {
    /** `.tone-card` paper. */
    get rootStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "column",
        minWidth: 0,
        borderRadius: radii().lg,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-card"),
        boxShadow: toneFinishes().elevation.shadowCard,
        overflow: "hidden",
        ...extra(),
      };
    },
    get toolbarStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: AGENT_GRAPH_TOOLBAR_GAP,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: AGENT_GRAPH_TOOLBAR_PAD_X,
        paddingVertical: AGENT_GRAPH_TOOLBAR_PAD_Y,
      };
    },
    get toolbarLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: AGENT_GRAPH_TOOLBAR_GAP,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get iconWrapStyle(): ViewStyle {
      return {
        width: AGENT_GRAPH_ICON_SIZE,
        height: AGENT_GRAPH_ICON_SIZE,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    get iconTint(): string {
      return toneColor("tone-ink-muted");
    },
    get titleStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        fontWeight: 600,
        color: toneColor("tone-ink"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get countChipStyle(): TextStyle {
      return {
        fontFamily: AGENT_GRAPH_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink-muted"),
        backgroundColor: toneColor("tone-bg-muted"),
        borderRadius: radii().sm,
        paddingHorizontal: AGENT_GRAPH_COUNT_PAD_X,
        paddingVertical: AGENT_GRAPH_COUNT_PAD_Y,
        flexShrink: 0,
      };
    },
    get zoomGroupStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: AGENT_GRAPH_ZOOM_GAP,
        borderRadius: radii().md,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        padding: AGENT_GRAPH_ZOOM_GROUP_PAD,
      };
    },
    zoomButtonStyle(hovered: boolean, disabled: boolean): ViewStyle {
      return {
        width: AGENT_GRAPH_ZOOM_BUTTON,
        height: AGENT_GRAPH_ZOOM_BUTTON,
        borderRadius: radii().sm,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: hovered && !disabled ? toneColor("tone-bg-hover") : toneColor("transparent"),
        opacity: disabled ? 0.35 : 1,
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    zoomFontStyle(hovered: boolean): TextStyle {
      return {
        fontFamily: AGENT_GRAPH_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 500,
        fontVariant: ["tabular-nums"],
        color: toneColor(hovered ? "tone-ink" : "tone-ink-secondary"),
      };
    },
    zoomResetStyle(hovered: boolean): ViewStyle {
      return {
        height: AGENT_GRAPH_ZOOM_BUTTON,
        minWidth: AGENT_GRAPH_ZOOM_RESET_MIN_WIDTH,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radii().sm,
        paddingHorizontal: 6,
        backgroundColor: hovered ? toneColor("tone-bg-hover") : toneColor("transparent"),
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    get zoomFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    zoomIconTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-muted");
    },
    get zoomHitSlop(): number | undefined {
      return hitSlopFor(AGENT_GRAPH_ZOOM_BUTTON, axis);
    },
    get canvasStyle(): ViewStyle {
      return {
        position: "relative",
        width: "100%",
        backgroundColor: toneColor("tone-bg-recessed"),
        overflow: "hidden",
      };
    },
    stageStyle(zoom: number): ViewStyle {
      return {
        position: "absolute",
        left: 0,
        top: 0,
        transform: `scale(${zoom})`,
        transformOrigin: "top left",
      };
    },
    get edgesCanvasStyle(): ViewStyle {
      return {
        position: "absolute",
        left: 0,
        top: 0,
      };
    },
    get edgeLabelStyle(): ViewStyle {
      return {
        position: "absolute",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: AGENT_GRAPH_LABEL_RADIUS,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        paddingHorizontal: AGENT_GRAPH_LABEL_PAD_X,
        paddingVertical: AGENT_GRAPH_LABEL_PAD_Y,
      };
    },
    get edgeLabelTextStyle(): TextStyle {
      return {
        fontFamily: AGENT_GRAPH_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
      };
    },
    nodePositionStyle(x: number, y: number): ViewStyle {
      return {
        position: "absolute",
        left: x,
        top: y,
        width: AGENT_GRAPH_NODE_W,
        height: AGENT_GRAPH_NODE_H,
        overflow: "visible",
      };
    },
    nodeButtonStyle(selected: boolean, error: boolean, hovered: boolean): ViewStyle {
      const finishes = toneFinishes();
      return {
        width: AGENT_GRAPH_NODE_W,
        height: AGENT_GRAPH_NODE_H,
        flexDirection: "column",
        justifyContent: "space-between",
        borderRadius: radii().lg,
        borderWidth: 1,
        borderColor: selected
          ? toneColor("tone-accent")
          : error
            ? toneColor("tone-danger-border")
            : hovered
              ? toneColor("tone-border-hover")
              : toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        paddingHorizontal: AGENT_GRAPH_NODE_PAD_X,
        paddingVertical: AGENT_GRAPH_NODE_PAD_Y,
        boxShadow: selected ? finishes.elevation.shadowSm : finishes.elevation.shadowXs,
        ...transitionStyle(axis, "border-color, box-shadow", { durationMs: micro }),
      };
    },
    get nodeFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get nodeTopRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: AGENT_GRAPH_NODE_GAP,
      };
    },
    get nodeTopLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: AGENT_GRAPH_NODE_TITLE_GAP,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get nodeStatusWrapStyle(): ViewStyle {
      return {
        width: AGENT_GRAPH_SPINNER_SIZE,
        height: AGENT_GRAPH_SPINNER_SIZE,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    get nodeNameStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        fontWeight: 600,
        color: toneColor("tone-ink"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get nodeRoleStyle(): TextStyle {
      return {
        fontFamily: AGENT_GRAPH_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-muted"),
        backgroundColor: toneColor("tone-bg-subtle"),
        borderRadius: radii().sm,
        paddingHorizontal: AGENT_GRAPH_ROLE_PAD_X,
        paddingVertical: AGENT_GRAPH_ROLE_PAD_Y,
        maxWidth: AGENT_GRAPH_ROLE_MAX_WIDTH,
        flexShrink: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get nodeBottomRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: AGENT_GRAPH_NODE_GAP,
      };
    },
    get nodeMetaStyle(): TextStyle {
      return {
        fontFamily: AGENT_GRAPH_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink-faint"),
      };
    },
    get handleStyle(): ViewStyle {
      return {
        position: "absolute",
        top: (AGENT_GRAPH_NODE_H - AGENT_GRAPH_HANDLE_SIZE) / 2,
        width: AGENT_GRAPH_HANDLE_SIZE,
        height: AGENT_GRAPH_HANDLE_SIZE,
        borderRadius: AGENT_GRAPH_HANDLE_SIZE / 2,
        borderWidth: AGENT_GRAPH_HANDLE_BORDER,
        borderColor: toneColor("tone-border-strong"),
        backgroundColor: toneColor("tone-bg-surface"),
      };
    },
    statusIconTint(status: ToneAgentGraphNodeStatus): string {
      switch (status) {
        case "done":
          return toneColor("tone-ink-secondary");
        case "error":
          return toneColor("tone-danger");
        case "running":
          return toneColor("tone-ink-muted");
        default:
          return toneColor("tone-ink-faint");
      }
    },
    get minimapStyle(): ViewStyle {
      return {
        position: "absolute",
        right: AGENT_GRAPH_MINIMAP_INSET,
        bottom: AGENT_GRAPH_MINIMAP_INSET,
        width: AGENT_GRAPH_MINIMAP_W,
        height: AGENT_GRAPH_MINIMAP_H,
        borderRadius: radii().md,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        pointerEvents: "none",
      };
    },
    minimapRectStyle(rect: ToneAgentGraphMiniMapRect): ViewStyle {
      return {
        position: "absolute",
        left: rect.x,
        top: rect.y,
        width: rect.width,
        height: rect.height,
        borderRadius: 2,
        backgroundColor: toneColor("tone-border-strong"),
      };
    },
    get inspectorStyle(): ViewStyle {
      return {
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
        padding: AGENT_GRAPH_INSPECTOR_PAD,
        gap: AGENT_GRAPH_INSPECTOR_GAP,
        flexDirection: "column",
      };
    },
    get inspectorHeaderStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: AGENT_GRAPH_INSPECTOR_HEADER_GAP,
      };
    },
    get inspectorHeaderLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: AGENT_GRAPH_INSPECTOR_HEADER_GAP,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get inspectorNameStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        fontWeight: 600,
        color: toneColor("tone-ink"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get inspectorActionsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: AGENT_GRAPH_INSPECTOR_ACTION_GAP,
      };
    },
    closeButtonStyle(hovered: boolean): ViewStyle {
      return {
        width: AGENT_GRAPH_CLOSE_SIZE,
        height: AGENT_GRAPH_CLOSE_SIZE,
        borderRadius: radii().md,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: hovered ? toneColor("tone-bg-hover") : toneColor("transparent"),
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    closeIconTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-muted");
    },
    get inspectorIoRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: AGENT_GRAPH_IO_GAP,
      };
    },
    get inspectorIoBlockStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: AGENT_GRAPH_IO_BLOCK_BASIS,
        gap: AGENT_GRAPH_IO_BLOCK_GAP,
        minWidth: 0,
      };
    },
    get inspectorIoLabelStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 500,
        color: toneColor("tone-ink-faint"),
      };
    },
    get inspectorIoScrollStyle(): ViewStyle {
      return {
        maxHeight: AGENT_GRAPH_IO_MAX_HEIGHT,
        borderRadius: radii().md,
        backgroundColor: toneColor("tone-bg-surface"),
        width: "100%",
      };
    },
    get inspectorIoTextStyle(): TextStyle {
      return {
        fontFamily: AGENT_GRAPH_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-secondary"),
        padding: AGENT_GRAPH_IO_PAD,
      };
    },
    get inspectorErrorStyle(): ViewStyle {
      return {
        borderRadius: radii().md,
        borderWidth: 1,
        borderColor: toneColor("tone-danger-border"),
        backgroundColor: toneColor("tone-danger-soft"),
        paddingHorizontal: AGENT_GRAPH_ERROR_PAD_X,
        paddingVertical: AGENT_GRAPH_ERROR_PAD_Y,
      };
    },
    get inspectorErrorTextStyle(): TextStyle {
      return {
        fontFamily: AGENT_GRAPH_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-danger-ink"),
      };
    },
    get ink(): string {
      return toneColor("tone-ink");
    },
    get mutedInk(): string {
      return toneColor("tone-ink-muted");
    },
    get faintInk(): string {
      return toneColor("tone-ink-faint");
    },
  };
}
