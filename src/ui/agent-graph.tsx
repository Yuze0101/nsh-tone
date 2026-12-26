/**
 * ToneAgentGraph — Tone UI's multi-agent parallel DAG execution topology on
 * NSH Views, `nsh` Canvas / Scroll, `nsh/base` Button, ToneBadge,
 * ToneCopyButton, ToneSpinner, ToneIcon and `signal` (bucket B).
 *
 * A `.tone-card` paper (16pt continuous corners, `shadowCard`, clipped) with
 * a ruled zoom toolbar (cpu glyph, title, `N nodes` chip, bordered zoom group
 * with minus / percent reset / plus), a `recessed` DAG canvas whose
 * zoom-scaled stage draws an 18pt dot grid and bezier edges with arrowheads
 * (dashed warning retry edges, 2pt accent active edges) behind absolutely
 * positioned 192×74 node buttons (status glyph, name, role chip, duration or
 * status, tokens) and edge-label pills, an optional static 160×100 minimap,
 * and an inspector drawer for the selected node (name, role/status badges,
 * Copy JSON, close, side-by-side Input / Output JSON wells and error block).
 *
 * NSH deviations are documented in `docs-site/src/content/api/agent-graph.*.md`:
 * the React Flow canvas is replaced by a native positioned stage (no drag
 * panning, no node dragging — `draggable` is accepted for parity — and no
 * pinch/wheel zoom; the zoom buttons and reset scale the stage via
 * `transform: scale`), animated edges are static, edge labels use an estimated
 * pill width, the minimap is a static preview (not pannable/zoomable), the
 * inspector reveal is instant (no `ToneCollapse`), and `className` / `class` /
 * `testID` / `style` are NSH additions.
 */
import {
  Canvas,
  locale as nshLocale,
  Scroll,
  signal,
  Text,
  View,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Button } from "nsh/base";
import {
  AGENT_GRAPH_MAX_ZOOM,
  AGENT_GRAPH_MIN_ZOOM,
  AGENT_GRAPH_ZOOM_STEP,
  agentGraphInspectorJson,
  agentGraphLook,
  agentGraphNodeAriaLabel,
  clampAgentGraphZoom,
  computeAgentGraphLayout,
  drawAgentGraphCanvas,
  formatAgentGraphNodeCount,
  formatAgentGraphTokens,
  formatAgentGraphZoom,
  nextAgentGraphZoom,
  resolveAgentGraphCanvasHeight,
  resolveAgentGraphCopy,
  resolveAgentGraphEdges,
  resolveAgentGraphMiniMapRects,
  resolveAgentGraphNodeSubtitle,
  resolveAgentGraphStatusTone,
  resolveAgentGraphTitle,
  safeToolCallJson,
  type ToneAgentGraphCopy,
  type ToneAgentGraphEdge,
  type ToneAgentGraphNode,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";
import { ToneBadge } from "./badge";
import { ToneCopyButton } from "./copy-button";
import { ToneSpinner } from "./spinner";

export {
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
  drawAgentGraphCanvas,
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
} from "../looks";
export type {
  AgentGraphLookOptions,
  ToneAgentGraphBadgeTone,
  ToneAgentGraphCopy,
  ToneAgentGraphEdge,
  ToneAgentGraphEdgeGeometry,
  ToneAgentGraphEdgeKind,
  ToneAgentGraphEdgeVisual,
  ToneAgentGraphLayout,
  ToneAgentGraphMiniMapRect,
  ToneAgentGraphNode,
  ToneAgentGraphNodeStatus,
  ToneAgentGraphPosition,
} from "../looks";

export interface ToneAgentGraphProps {
  /** DAG nodes (auto-layered by topological BFS unless `layer` is set). */
  nodes: ReadonlyArray<ToneAgentGraphNode>;
  /** Directed edges (`critical` highlights the path; `retry` draws a dashed back edge). */
  edges: ReadonlyArray<ToneAgentGraphEdge>;
  /** Toolbar title; defaults to "Multi-Agent Execution DAG" / "Multi-Agent DAG 执行拓扑". */
  title?: string;
  /** Controlled selected node id (`null` clears the selection). */
  selectedNodeId?: string | null;
  /** Called with the selected node, or `null` when it is deselected. */
  onSelectNode?: (node: ToneAgentGraphNode | null) => void;
  /** Initial zoom factor (clamped 0.6–1.4; default 1). */
  defaultZoom?: number;
  /** Optional canvas height; defaults to `clamp(220, 440, layout.height + 24)`. */
  height?: number;
  /** Accepted for parity; the native stage does not drag nodes. */
  draggable?: boolean;
  /** Show a static minimap preview in the canvas corner (default `false`). */
  showMiniMap?: boolean;
  /** Copy locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: string;
  /** Extra classes for the root card. */
  className?: string;
  /** Extra classes for the root card (alias of `className`). */
  class?: string;
  /** Root testID; slot suffixes listed in the API docs. */
  testID?: string;
  /** Extra root style merged last. */
  style?: ViewStyle;
}

/**
 * ToneAgentGraph: layered DAG canvas with zoom controls, selectable agent
 * nodes, critical/retry edges, static minimap and a node inspector drawer.
 */
export function ToneAgentGraph(props: ToneAgentGraphProps): JSX.Element {
  const internalSelectedId = signal<string | null>(null);
  const zoom = signal(clampAgentGraphZoom(props.defaultZoom ?? 1));
  const hoveredNode = signal<string | null>(null);
  const hoveredZoomOut = signal(false);
  const hoveredZoomReset = signal(false);
  const hoveredZoomIn = signal(false);
  const hoveredClose = signal(false);

  const look = agentGraphLook({ style: () => props.style });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedLocale = (): string => String(props.locale ?? nshLocale() ?? "en");
  const copy = (): ToneAgentGraphCopy => resolveAgentGraphCopy(resolvedLocale());
  const layout = () => computeAgentGraphLayout(props.nodes, props.edges);
  const edgeGeos = () => resolveAgentGraphEdges(props.edges, layout());
  const selectedId = (): string | null =>
    props.selectedNodeId !== undefined ? props.selectedNodeId : internalSelectedId();
  const selectedNode = (): ToneAgentGraphNode | null => {
    const id = selectedId();
    if (!id) return null;
    return props.nodes.find((n) => n.id === id) ?? null;
  };

  const handleSelect = (node: ToneAgentGraphNode) => {
    const next = selectedId() === node.id ? null : node;
    if (props.selectedNodeId === undefined) internalSelectedId.set(next?.id ?? null);
    props.onSelectNode?.(next);
  };

  const adjustZoom = (delta: number) => {
    zoom.set(nextAgentGraphZoom(zoom(), delta));
  };
  const resetZoom = () => {
    zoom.set(1);
  };

  const renderStatusGlyph = (status: ToneAgentGraphNode["status"]): JSX.Element | null => {
    if (status === "running") return <ToneSpinner size={12} tone="muted" />;
    if (status === "done") {
      return (
        <ToneIcon
          name="check"
          size={12}
          strokeWidth={TONE_ICON_STROKE}
          absoluteStrokeWidth
          tint={look.statusIconTint(status)}
        />
      );
    }
    if (status === "error") {
      return (
        <ToneIcon
          name="circle-x"
          size={12}
          strokeWidth={TONE_ICON_STROKE}
          absoluteStrokeWidth
          tint={look.statusIconTint(status)}
        />
      );
    }
    return (
      <ToneIcon
        name="clock"
        size={12}
        strokeWidth={TONE_ICON_STROKE}
        absoluteStrokeWidth
        tint={look.statusIconTint(status)}
      />
    );
  };

  const renderNode = (node: ToneAgentGraphNode): JSX.Element | null => {
    const pos = layout().positions.get(node.id);
    if (!pos) return null;
    const selected = selectedId() === node.id;
    const hovered = hoveredNode() === node.id;
    const handle = look.handleStyle;
    return (
      <View
        testID={base(`node-wrap-${node.id}`)}
        style={look.nodePositionStyle(pos.x, pos.y)}
      >
        <Button
          testID={base(`node-${node.id}`)}
          accessibilityLabel={agentGraphNodeAriaLabel(node)}
          accessibilityState={{ selected }}
          style={look.nodeButtonStyle(selected, node.status === "error", hovered)}
          focusVisibleStyle={look.nodeFocusVisibleStyle}
          onMouseEnter={() => hoveredNode.set(node.id)}
          onMouseLeave={() => {
            if (hoveredNode() === node.id) hoveredNode.set(null);
          }}
          onPress={() => handleSelect(node)}
        >
          <View
            testID={base(`node-${node.id}-inner`)}
            style={{ width: "100%", height: "100%", flexDirection: "column", justifyContent: "space-between" }}
          >
            <View testID={base(`node-${node.id}-top`)} style={look.nodeTopRowStyle}>
              <View testID={base(`node-${node.id}-left`)} style={look.nodeTopLeftStyle}>
                <View
                  testID={base(`node-${node.id}-status`)}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  style={look.nodeStatusWrapStyle}
                >
                  {renderStatusGlyph(node.status)}
                </View>
                <Text testID={base(`node-${node.id}-name`)} style={look.nodeNameStyle}>
                  {node.name}
                </Text>
              </View>
              {node.role ? (
                <Text testID={base(`node-${node.id}-role`)} style={look.nodeRoleStyle}>
                  {node.role}
                </Text>
              ) : null}
            </View>
            <View testID={base(`node-${node.id}-bottom`)} style={look.nodeBottomRowStyle}>
              <Text testID={base(`node-${node.id}-meta`)} style={look.nodeMetaStyle}>
                {resolveAgentGraphNodeSubtitle(node)}
              </Text>
              {node.tokens !== undefined ? (
                <Text testID={base(`node-${node.id}-tokens`)} style={look.nodeMetaStyle}>
                  {formatAgentGraphTokens(node.tokens)}
                </Text>
              ) : null}
            </View>
          </View>
        </Button>
        <View
          testID={base(`node-${node.id}-handle-in`)}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ ...handle, left: -3.5 }}
        />
        <View
          testID={base(`node-${node.id}-handle-out`)}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ ...handle, right: -3.5 }}
        />
      </View>
    );
  };

  const renderEdgeLabels = (): JSX.Element[] =>
    edgeGeos()
      .filter((geo) => geo.label !== undefined)
      .map((geo) => (
        <View
          testID={base(`edge-label-${geo.id}`)}
          style={{
            ...look.edgeLabelStyle,
            left: geo.label!.x,
            top: geo.label!.y,
            width: geo.label!.width,
            height: 26,
          }}
        >
          <Text testID={base(`edge-label-${geo.id}-text`)} style={look.edgeLabelTextStyle}>
            {geo.label!.text}
          </Text>
        </View>
      ));

  const zoomNow = (): number => zoom();
  const zoomOutDisabled = (): boolean => zoom() <= AGENT_GRAPH_MIN_ZOOM;
  const zoomInDisabled = (): boolean => zoom() >= AGENT_GRAPH_MAX_ZOOM;
  const canvasHeight = (): number => resolveAgentGraphCanvasHeight(layout().height, props.height);

  const renderInspector = (): JSX.Element | null => {
    const node = selectedNode();
    if (!node) return null;
    return (
      <View testID={base("inspector")} style={look.inspectorStyle}>
        <View testID={base("inspector-header")} style={look.inspectorHeaderStyle}>
          <View testID={base("inspector-header-left")} style={look.inspectorHeaderLeftStyle}>
            <Text testID={base("inspector-name")} style={look.inspectorNameStyle}>
              {node.name}
            </Text>
            {node.role ? (
              <ToneBadge testID={base("inspector-role")} tone="neutral" label={node.role} />
            ) : null}
            <ToneBadge
              testID={base("inspector-status")}
              tone={resolveAgentGraphStatusTone(node.status)}
              label={node.status}
            />
          </View>
          <View testID={base("inspector-actions")} style={look.inspectorActionsStyle}>
            <ToneCopyButton
              testID={base("inspector-copy")}
              text={agentGraphInspectorJson(node)}
              label={copy().copyJson}
              copiedLabel={copy().copied}
              size="sm"
            />
            <Button
              testID={base("inspector-close")}
              accessibilityLabel={copy().closeInspector}
              hitSlop={look.zoomHitSlop}
              style={look.closeButtonStyle(hoveredClose())}
              focusVisibleStyle={look.zoomFocusVisibleStyle}
              onMouseEnter={() => hoveredClose.set(true)}
              onMouseLeave={() => hoveredClose.set(false)}
              onPress={() => handleSelect(node)}
            >
              <ToneIcon
                name="x"
                size={13}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={look.closeIconTint(hoveredClose())}
              />
            </Button>
          </View>
        </View>

        {node.input !== undefined || node.output !== undefined ? (
          <View testID={base("inspector-io")} style={look.inspectorIoRowStyle}>
            {node.input !== undefined ? (
              <View testID={base("inspector-input-block")} style={look.inspectorIoBlockStyle}>
                <Text testID={base("inspector-input-label")} style={look.inspectorIoLabelStyle}>
                  {copy().input}
                </Text>
                <Scroll testID={base("inspector-input-scroll")} style={look.inspectorIoScrollStyle}>
                  <Text testID={base("inspector-input")} style={look.inspectorIoTextStyle}>
                    {safeToolCallJson(node.input)}
                  </Text>
                </Scroll>
              </View>
            ) : null}
            {node.output !== undefined ? (
              <View testID={base("inspector-output-block")} style={look.inspectorIoBlockStyle}>
                <Text testID={base("inspector-output-label")} style={look.inspectorIoLabelStyle}>
                  {copy().output}
                </Text>
                <Scroll testID={base("inspector-output-scroll")} style={look.inspectorIoScrollStyle}>
                  <Text testID={base("inspector-output")} style={look.inspectorIoTextStyle}>
                    {safeToolCallJson(node.output)}
                  </Text>
                </Scroll>
              </View>
            ) : null}
          </View>
        ) : null}

        {node.error ? (
          <View testID={base("inspector-error")} style={look.inspectorErrorStyle}>
            <Text testID={base("inspector-error-text")} style={look.inspectorErrorTextStyle}>
              {node.error}
            </Text>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <View testID={base("toolbar")} style={look.toolbarStyle}>
        <View testID={base("toolbar-left")} style={look.toolbarLeftStyle}>
          <View
            testID={base("icon")}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={look.iconWrapStyle}
          >
            <ToneIcon
              name="cpu"
              size={14}
              strokeWidth={TONE_ICON_STROKE}
              absoluteStrokeWidth
              tint={look.iconTint}
            />
          </View>
          <Text testID={base("title")} style={look.titleStyle}>
            {resolveAgentGraphTitle(props.title, resolvedLocale())}
          </Text>
          <Text testID={base("count")} style={look.countChipStyle}>
            {formatAgentGraphNodeCount(props.nodes.length, resolvedLocale())}
          </Text>
        </View>

        <View
          testID={base("zoom-group")}
          role="group"
          accessibilityLabel={copy().zoomAria}
          style={look.zoomGroupStyle}
        >
          <Button
            testID={base("zoom-out")}
            accessibilityLabel={copy().zoomOut}
            disabled={zoomOutDisabled()}
            hitSlop={look.zoomHitSlop}
            style={look.zoomButtonStyle(hoveredZoomOut(), zoomOutDisabled())}
            focusVisibleStyle={look.zoomFocusVisibleStyle}
            onMouseEnter={() => hoveredZoomOut.set(true)}
            onMouseLeave={() => hoveredZoomOut.set(false)}
            onPress={() => adjustZoom(-AGENT_GRAPH_ZOOM_STEP)}
          >
            <ToneIcon
              name="minus"
              size={12}
              strokeWidth={TONE_ICON_STROKE}
              absoluteStrokeWidth
              tint={look.zoomIconTint(hoveredZoomOut() && !zoomOutDisabled())}
            />
          </Button>
          <Button
            testID={base("zoom-reset")}
            accessibilityLabel={`${copy().resetZoom} (${formatAgentGraphZoom(zoomNow())})`}
            hitSlop={look.zoomHitSlop}
            style={look.zoomResetStyle(hoveredZoomReset())}
            focusVisibleStyle={look.zoomFocusVisibleStyle}
            onMouseEnter={() => hoveredZoomReset.set(true)}
            onMouseLeave={() => hoveredZoomReset.set(false)}
            onPress={resetZoom}
          >
            <Text testID={base("zoom-value")} style={look.zoomFontStyle(hoveredZoomReset())}>
              {formatAgentGraphZoom(zoomNow())}
            </Text>
          </Button>
          <Button
            testID={base("zoom-in")}
            accessibilityLabel={copy().zoomIn}
            disabled={zoomInDisabled()}
            hitSlop={look.zoomHitSlop}
            style={look.zoomButtonStyle(hoveredZoomIn(), zoomInDisabled())}
            focusVisibleStyle={look.zoomFocusVisibleStyle}
            onMouseEnter={() => hoveredZoomIn.set(true)}
            onMouseLeave={() => hoveredZoomIn.set(false)}
            onPress={() => adjustZoom(AGENT_GRAPH_ZOOM_STEP)}
          >
            <ToneIcon
              name="plus"
              size={12}
              strokeWidth={TONE_ICON_STROKE}
              absoluteStrokeWidth
              tint={look.zoomIconTint(hoveredZoomIn() && !zoomInDisabled())}
            />
          </Button>
        </View>
      </View>

      <View testID={base("canvas")} style={{ ...look.canvasStyle, height: canvasHeight() }}>
        <Scroll testID={base("canvas-scroll")} scrollbar={false} style={{ width: "100%", height: "100%" }}>
          <Scroll testID={base("canvas-hscroll")} horizontal scrollbar={false}>
            <View
              testID={base("viewport")}
              style={{
                position: "relative",
                width: layout().width * zoomNow(),
                height: layout().height * zoomNow(),
              }}
            >
              <View
                testID={base("stage")}
                style={{
                  ...look.stageStyle(zoomNow()),
                  width: layout().width,
                  height: layout().height,
                }}
              >
                <Canvas
                  testID={base("edges")}
                  accessible={false}
                  focusable={false}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  style={{
                    ...look.edgesCanvasStyle,
                    width: layout().width,
                    height: layout().height,
                  }}
                  draw={(cx: any, size: { width: number; height: number }) =>
                    drawAgentGraphCanvas(cx, size.width, size.height, edgeGeos())
                  }
                />
                {renderEdgeLabels()}
                {props.nodes.map((node) => renderNode(node))}
              </View>
            </View>
          </Scroll>
        </Scroll>

        {props.showMiniMap ? (
          <View
            testID={base("minimap")}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ ...look.minimapStyle, width: 160, height: 100 }}
          >
            {resolveAgentGraphMiniMapRects(layout()).map((rect) => (
              <View
                testID={base(`minimap-node-${rect.id}`)}
                style={look.minimapRectStyle(rect)}
              />
            ))}
          </View>
        ) : null}
      </View>

      {renderInspector()}
    </View>
  );
}

export const AgentGraph = ToneAgentGraph;
export type AgentGraphProps = ToneAgentGraphProps;
export default ToneAgentGraph;
