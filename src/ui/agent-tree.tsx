/**
 * ToneAgentTree — Tone UI's multi-agent execution tree on NSH Views,
 * `nsh/base` Button, ToneIcon, ToneSpinner, ToneCopyButton and `nsh` Scroll.
 *
 * Renders a `surface` panel (1pt `tone-border`, 22pt corners, 12pt padding)
 * with a ruled header (title + mono `Total N.NNs` clock) and a recursive node
 * list: each row shows the indented branch toggle (20pt, rotating 12pt
 * chevron), status glyph (running spinner, done check, error circle-x, queued
 * clock), agent name, optional mono role chip and token count, plus a 208pt
 * waterfall timing button (8pt pill track with an absolutely positioned
 * status-coloured bar and a tabular duration readout). Clicking either the
 * name or the waterfall toggles selection; a selected node with an input,
 * output or error payload opens the subtle JSON inspector panel with a
 * ToneCopyButton and scrollable input / output boxes. Branch expansion is
 * seeded by `defaultExpandedIds` (default: every node with children).
 *
 * NSH deviations are documented in `docs-site/src/content/api/agent-tree.*.md`:
 * branch / inspector collapse is instantaneous (no ToneCollapse motion), the
 * waterfall bar is rendered at its final geometry (no scaleX roll-in), the
 * toggle chevron turns with a micro CSS transform transition rather than the
 * snappy spring, role and token chips are always shown (no responsive
 * breakpoint hiding), the input / output grid is a wrapped flex row with
 * 240pt-basis columns instead of Tailwind `sm:grid-cols-2`, haptic/sound
 * triggers are no-ops, and `className` / `class` / `testID` / `style` are
 * mapped onto the root View.
 */
import { locale as nshLocale, Scroll, signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Button } from "nsh/base";
import {
  agentTreeInspectorPayload,
  agentTreeLook,
  agentTreeNodeAriaLabel,
  agentTreeNodeHasPayload,
  collectAgentTreeDefaultExpanded,
  formatAgentTreeDuration,
  formatAgentTreeTokens,
  formatAgentTreeTotalLabel,
  resolveAgentTreeCopy,
  resolveAgentTreeSelectedId,
  resolveAgentTreeStatusIcon,
  resolveAgentTreeTotalMs,
  safeAgentTreeJsonStringify,
  type ToneAgentTreeNode,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";
import { ToneCopyButton } from "./copy-button";
import { ToneSpinner } from "./spinner";

export {
  agentTreeInspectorPayload,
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
} from "../looks";
export type {
  AgentTreeLookOptions,
  ToneAgentTreeBarPlacement,
  ToneAgentTreeCopy,
  ToneAgentTreeNode,
  ToneAgentTreeNodeStatus,
  ToneAgentTreeStatusIcon,
} from "../looks";

export interface ToneAgentTreeProps {
  /** Root nodes of the agent tree. */
  nodes: ReadonlyArray<ToneAgentTreeNode>;
  /** Explicit total duration for the waterfall scale; defaults to the deepest `startMs + durationMs`. */
  totalDurationMs?: number;
  /** Initial expanded branch ids (default: every node that has children). */
  defaultExpandedIds?: ReadonlyArray<string>;
  /** Controlled selected node id (`null` selects nothing). */
  selectedNodeId?: string | null;
  /** Called when a node is selected or deselected; receives the toggled node or `null`. */
  onSelectNode?: (node: ToneAgentTreeNode | null) => void;
  /** Copy locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: string;
  /** Extra root classes. */
  className?: string;
  /** Extra root classes (alias of `className`). */
  class?: string;
  /** Root testID; slot suffixes listed in the API docs. */
  testID?: string;
  /** Extra root style over the panel. */
  style?: ViewStyle;
}

/**
 * ToneAgentTree: nested agent execution tree with status glyphs, role chips,
 * token counts, waterfall timing bars and a lazy JSON inspector.
 */
export function ToneAgentTree(props: ToneAgentTreeProps) {
  const expanded = signal<Set<string>>(
    new Set(props.defaultExpandedIds ?? collectAgentTreeDefaultExpanded(props.nodes)),
  );
  const internalSelected = signal<string | null>(null);
  const hoveredToggle = signal<string | null>(null);

  const look = agentTreeLook({ style: () => props.style });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedLocale = (): string => String(props.locale ?? nshLocale() ?? "en");
  const copy = () => resolveAgentTreeCopy(resolvedLocale());
  const total = () => resolveAgentTreeTotalMs(props.totalDurationMs, props.nodes);
  const selectedId = (): string | null => resolveAgentTreeSelectedId(props.selectedNodeId, internalSelected());

  const toggleExpand = (id: string): void => {
    const next = new Set(expanded());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    expanded.set(next);
  };

  const handleSelect = (node: ToneAgentTreeNode): void => {
    const next = selectedId() === node.id ? null : node;
    if (props.selectedNodeId === undefined) internalSelected.set(next?.id ?? null);
    props.onSelectNode?.(next);
  };

  const renderStatusIcon = (node: ToneAgentTreeNode) => {
    const icon = resolveAgentTreeStatusIcon(node.status);
    if (icon === "spinner") {
      return (
        <View
          testID={base(`status-icon-${node.id}`)}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.statusIconWrapStyle}
        >
          <ToneSpinner size={12} />
        </View>
      );
    }
    const name = icon === "check" ? "check" : icon === "circle-x" ? "circle-x" : "clock";
    const tint = icon === "check" ? look.secondaryInk : icon === "circle-x" ? look.dangerInk : look.faintInk;
    return (
      <View
        testID={base(`status-icon-${node.id}`)}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={look.statusIconWrapStyle}
      >
        <ToneIcon
          name={name}
          size={12}
          strokeWidth={TONE_ICON_STROKE}
          absoluteStrokeWidth
          tint={tint}
        />
      </View>
    );
  };

  const renderJsonLines = (text: string) =>
    text.split("\n").map((line) => (
      <Text style={look.jsonLineStyle}>{line.length > 0 ? line : " "}</Text>
    ));

  const renderIoBlock = (node: ToneAgentTreeNode, kind: "input" | "output", value: unknown) => {
    const c = copy();
    const text = safeAgentTreeJsonStringify(value);
    return (
      <View testID={base(`${kind}-${node.id}`)} style={look.inspectorColStyle}>
        <Text testID={base(`${kind}-label-${node.id}`)} style={look.inspectorLabelStyle}>
          {kind === "input" ? c.input : c.output}
        </Text>
        <Scroll testID={base(`${kind}-box-${node.id}`)} style={look.jsonScrollStyle}>
          <Scroll horizontal scrollbar={false}>
            <View testID={base(`${kind}-code-${node.id}`)} style={look.jsonLinesStyle}>
              {renderJsonLines(text)}
            </View>
          </Scroll>
        </Scroll>
      </View>
    );
  };

  const renderInspector = (node: ToneAgentTreeNode, depth: number) => {
    const c = copy();
    const payloadJson = safeAgentTreeJsonStringify(agentTreeInspectorPayload(node));
    return (
      <View testID={base(`inspector-wrap-${node.id}`)} style={look.inspectorWrapStyle(depth)}>
        <View testID={base(`inspector-${node.id}`)} style={look.inspectorPanelStyle}>
          <View testID={base(`inspector-head-${node.id}`)} style={look.inspectorHeaderStyle}>
            <Text testID={base(`inspector-title-${node.id}`)} style={look.inspectorTitleStyle}>
              {c.inspectorTitle}
            </Text>
            <ToneCopyButton
              testID={base(`inspector-copy-${node.id}`)}
              text={payloadJson}
              label={c.copyJson}
              copiedLabel={c.copied}
              size="sm"
            />
          </View>
          {node.input !== undefined || node.output !== undefined ? (
            <View testID={base(`inspector-grid-${node.id}`)} style={look.inspectorGridStyle}>
              {node.input !== undefined ? renderIoBlock(node, "input", node.input) : null}
              {node.output !== undefined ? renderIoBlock(node, "output", node.output) : null}
            </View>
          ) : null}
          {node.error ? (
            <Text testID={base(`error-${node.id}`)} style={look.errorStyle}>
              {node.error}
            </Text>
          ) : null}
        </View>
      </View>
    );
  };

  const renderNode = (node: ToneAgentTreeNode, depth: number): JSX.Element => {
    const hasChildren = Boolean(node.children && node.children.length > 0);
    const isExpanded = expanded().has(node.id);
    const isSelected = selectedId() === node.id;
    const hovered = hoveredToggle() === node.id;
    const c = copy();
    const locale = resolvedLocale();
    const totalMs = total();
    const payload = agentTreeNodeHasPayload(node);
    return (
      <View testID={base(`node-${node.id}`)} style={look.nodeWrapStyle}>
        <View
          testID={base(`row-${node.id}`)}
          style={look.rowStyle(isSelected)}
          hoverStyle={look.rowHoverStyle(isSelected)}
        >
          <View testID={base(`left-${node.id}`)} style={look.leftStyle(depth)}>
            {hasChildren ? (
              <Button
                testID={base(`toggle-${node.id}`)}
                accessibilityLabel={isExpanded ? c.collapseBranch : c.expandBranch}
                style={look.toggleStyle}
                hoverStyle={look.toggleHoverStyle}
                focusVisibleStyle={look.toggleFocusVisibleStyle}
                onPress={() => toggleExpand(node.id)}
                onMouseEnter={() => hoveredToggle.set(node.id)}
                onMouseLeave={() => {
                  if (hoveredToggle() === node.id) hoveredToggle.set(null);
                }}
              >
                <View testID={base(`toggle-icon-${node.id}`)} style={look.toggleIconStyle(isExpanded)}>
                  <ToneIcon
                    name="chevron-right"
                    size={12}
                    strokeWidth={TONE_ICON_STROKE}
                    absoluteStrokeWidth
                    tint={look.toggleIconTint(hovered)}
                  />
                </View>
              </Button>
            ) : (
              <View
                testID={base(`toggle-spacer-${node.id}`)}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={look.toggleSpacerStyle}
              />
            )}
            <Button
              testID={base(`select-${node.id}`)}
              accessibilityLabel={agentTreeNodeAriaLabel(node, locale)}
              style={look.nameButtonStyle}
              focusVisibleStyle={look.nameButtonFocusVisibleStyle}
              onPress={() => handleSelect(node)}
            >
              {renderStatusIcon(node)}
              <Text testID={base(`name-${node.id}`)} style={look.nameStyle}>
                {node.name}
              </Text>
              {node.role ? (
                <Text testID={base(`role-${node.id}`)} style={look.roleStyle}>
                  {node.role}
                </Text>
              ) : null}
              {node.tokens !== undefined ? (
                <Text testID={base(`tokens-${node.id}`)} style={look.tokensStyle}>
                  {formatAgentTreeTokens(node.tokens, locale)}
                </Text>
              ) : null}
            </Button>
          </View>
          <Button
            testID={base(`timing-${node.id}`)}
            accessibilityLabel={formatAgentTreeDuration(node.durationMs)}
            style={look.timingButtonStyle}
            focusVisibleStyle={look.timingFocusVisibleStyle}
            onPress={() => handleSelect(node)}
          >
            <View testID={base(`track-${node.id}`)} style={look.trackStyle}>
              <View
                testID={base(`bar-${node.id}`)}
                style={look.barStyle(node.status, depth, node.startMs, node.durationMs, totalMs)}
              />
            </View>
            <Text testID={base(`duration-${node.id}`)} style={look.durationStyle}>
              {formatAgentTreeDuration(node.durationMs)}
            </Text>
          </Button>
        </View>
        {isSelected && payload ? renderInspector(node, depth) : null}
        {hasChildren && isExpanded ? (
          <View testID={base(`children-${node.id}`)} style={look.childrenStyle}>
            {node.children!.map((child) => renderNode(child, depth + 1))}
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
      <View testID={base("header")} style={look.headerStyle}>
        <Text testID={base("title")} style={look.titleStyle}>
          {copy().title}
        </Text>
        <Text testID={base("total")} style={look.totalStyle}>
          {formatAgentTreeTotalLabel(total(), resolvedLocale())}
        </Text>
      </View>
      <View testID={base("nodes")} style={look.nodesStyle}>
        {props.nodes.map((node) => renderNode(node, 0))}
      </View>
    </View>
  );
}

export const AgentTree = ToneAgentTree;
export type AgentTreeProps = ToneAgentTreeProps;
export default ToneAgentTree;
