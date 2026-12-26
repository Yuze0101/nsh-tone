/**
 * Agent tree look: Tone UI's multi-agent execution tree (nested agents with
 * status glyphs, role chips, token counts, a mini waterfall timing bar and a
 * lazy input / output JSON inspector) on NSH Views and `nsh/base` Button.
 *
 * Root: a `surface` panel with a 1pt `tone-border` edge, `radii.xl` (22)
 * corners and 12pt padding. A ruled header (row, space-between, 8pt gap, 1pt
 * `tone-border-subtle` bottom edge, 10pt side padding / 8pt bottom padding,
 * 8pt bottom margin) holds a 14pt/600 ink title ("Multi-Agent Execution Tree"
 * / "Multi-Agent 执行树") and a mono 13pt tabular faint `Total N.NNs` (/
 * `总耗时 N.NNs`) clock. Nodes stack at a 2pt gap; each node wrapper stacks
 * its row, optional inspector and children at a 4pt gap.
 *
 * Node row: wrapped space-between row (rowGap 6, columnGap 8, `radii.lg` (16)
 * corners, 10×8pt padding) on `tone-bg-selected` when selected, else
 * transparent, with a micro background transition and `tone-bg-hover` on
 * hover (selected rows keep their selected fill). The left group (6pt gap,
 * shrinking, `minWidth: 0`, indented 18pt per depth) holds a 20×20pt branch
 * toggle (rounded 6pt, muted 12pt `chevron-right` turning 90° with a micro
 * transform transition, muted fill + ink glyph on hover, focus ring; a 20pt
 * spacer replaces it on leaves) and the name button (8pt gap) with the 12pt
 * status glyph (spinner while running, secondary-ink `check` when done,
 * `tone-danger` `circle-x` on error, faint `clock` when queued), 14pt/500 ink
 * truncated name, optional mono 13pt muted role chip (1pt border, subtle
 * fill, 6×2pt padding) and optional mono 13pt tabular faint `N tok` count.
 * The right timing button (208pt, 10pt gap) holds an 8pt pill track on
 * `tone-bg-muted` with an absolute pill bar placed by
 * `computeAgentTreeBar` (`tone-danger` error, `tone-chart-4` running,
 * `tone-chart-1` root, `tone-chart-2` deeper) and a 48pt right-aligned mono
 * 13pt tabular muted duration (`Nms` / `N.Ns`).
 *
 * Selected nodes with an input / output / error payload open a `subtle`
 * inspector panel (`radii.lg` (16), 12pt padding, 8pt gaps, 4pt vertical
 * margin, indented `min(48, depth × 18 + 24)`pt): a header row with a 13pt/600
 * muted "Input / Output Inspector" / "输入 / 输出检查器" label and a sm
 * ToneCopyButton (`Copy JSON` / `复制 JSON` → `Copied` / `已复制`), wrapped
 * input / output columns (each flex-basis 240pt, 4pt gap: 13pt/500 faint
 * label + 13pt mono secondary JSON in a `surface` `radii.md` (10) box with
 * 8pt padding, at most 144pt tall and scrollable), and an optional
 * `tone-danger-ink` on `tone-danger-soft` mono 13pt error strip (10×6pt
 * padding, `radii.md`).
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  focusRing,
  read,
  toneColor,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { TONE_DURATIONS } from "../motion";
import { isChineseLocale } from "./mobile-search-bar";
import { formatToneNumber } from "./rolling-number";

/** Node lifecycle status. */
export type ToneAgentTreeNodeStatus = "queued" | "running" | "done" | "error";

/** Status glyph kind resolved for a node status. */
export type ToneAgentTreeStatusIcon = "spinner" | "check" | "circle-x" | "clock";

/** One agent in the execution tree. */
export interface ToneAgentTreeNode {
  id: string;
  name: string;
  role?: string;
  status: ToneAgentTreeNodeStatus;
  startMs: number;
  durationMs: number;
  tokens?: number;
  input?: unknown;
  output?: unknown;
  error?: string;
  children?: ReadonlyArray<ToneAgentTreeNode>;
}

/** Horizontal bar placement computed as percentages of the total duration. */
export interface ToneAgentTreeBarPlacement {
  leftPct: number;
  widthPct: number;
}

/** Localized copy for every visible label and action. */
export interface ToneAgentTreeCopy {
  title: string;
  total: string;
  expandBranch: string;
  collapseBranch: string;
  inspectorTitle: string;
  copyJson: string;
  copied: string;
  input: string;
  output: string;
}

/** Reactively-read options for `agentTreeLook`. */
export interface AgentTreeLookOptions {
  /** Extra root style over the panel. */
  style?: Live<ViewStyle | undefined>;
}

export const AGENT_TREE_MAX_INDENT_DEPTH_PX = 18;
export const AGENT_TREE_INSPECTOR_INDENT_BASE = 24;
export const AGENT_TREE_INSPECTOR_INDENT_MAX = 48;
export const AGENT_TREE_BAR_MAX_LEFT_PCT = 96;
export const AGENT_TREE_BAR_MIN_WIDTH_PCT = 3;
export const AGENT_TREE_BAR_TRACK_HEIGHT = 8;
export const AGENT_TREE_BAR_WIDTH = 208;
export const AGENT_TREE_BAR_GAP = 10;
export const AGENT_TREE_DURATION_WIDTH = 48;
export const AGENT_TREE_ROW_PAD_X = 10;
export const AGENT_TREE_ROW_PAD_Y = 8;
export const AGENT_TREE_ROW_GAP = 6;
export const AGENT_TREE_ROW_COLUMN_GAP = 8;
export const AGENT_TREE_LEFT_BASIS = 180;
export const AGENT_TREE_LEFT_GAP = 6;
export const AGENT_TREE_NAME_GAP = 8;
export const AGENT_TREE_NODE_GAP = 4;
export const AGENT_TREE_NODES_GAP = 2;
export const AGENT_TREE_ROOT_PAD = 12;
export const AGENT_TREE_HEADER_PAD_X = 10;
export const AGENT_TREE_HEADER_PAD_BOTTOM = 8;
export const AGENT_TREE_HEADER_MARGIN_BOTTOM = 8;
export const AGENT_TREE_HEADER_GAP = 8;
export const AGENT_TREE_TOGGLE_SIZE = 20;
export const AGENT_TREE_TOGGLE_ICON_SIZE = 12;
export const AGENT_TREE_STATUS_ICON_SIZE = 12;
export const AGENT_TREE_ROLE_PAD_X = 6;
export const AGENT_TREE_ROLE_PAD_Y = 2;
export const AGENT_TREE_INSPECTOR_PAD = 12;
export const AGENT_TREE_INSPECTOR_GAP = 8;
export const AGENT_TREE_INSPECTOR_MARGIN_Y = 4;
export const AGENT_TREE_INSPECTOR_BLOCK_GAP = 4;
export const AGENT_TREE_INSPECTOR_COLS_GAP = 8;
export const AGENT_TREE_INSPECTOR_COL_BASIS = 240;
export const AGENT_TREE_INSPECTOR_CODE_PAD = 8;
export const AGENT_TREE_INSPECTOR_CODE_MAX_HEIGHT = 144;
export const AGENT_TREE_ERROR_PAD_X = 10;
export const AGENT_TREE_ERROR_PAD_Y = 6;
export const AGENT_TREE_JSON_MAX_CHARS = 64_000;

const AGENT_TREE_MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const FALLBACK_BAR_TOKEN = "tone-chart-2";


/** Localized labels for the tree (`zh*` → Chinese). */
export function resolveAgentTreeCopy(locale?: string | null): ToneAgentTreeCopy {
  return isChineseLocale(locale ?? undefined)
    ? {
        title: "Multi-Agent 执行树",
        total: "总耗时",
        expandBranch: "展开分支",
        collapseBranch: "收起分支",
        inspectorTitle: "输入 / 输出检查器",
        copyJson: "复制 JSON",
        copied: "已复制",
        input: "输入",
        output: "输出",
      }
    : {
        title: "Multi-Agent Execution Tree",
        total: "Total",
        expandBranch: "Expand branch",
        collapseBranch: "Collapse branch",
        inspectorTitle: "Input / Output Inspector",
        copyJson: "Copy JSON",
        copied: "Copied",
        input: "Input",
        output: "Output",
      };
}

/** Deepest `startMs + durationMs` across the tree, with a floor of 1ms. */
export function collectAgentTreeMaxEndMs(nodes: ReadonlyArray<ToneAgentTreeNode>): number {
  let maxEnd = 1;
  for (const n of nodes) {
    maxEnd = Math.max(maxEnd, n.startMs + n.durationMs);
    if (n.children) maxEnd = Math.max(maxEnd, collectAgentTreeMaxEndMs(n.children));
  }
  return maxEnd;
}

/** Ids of every node that has children (pre-order), used as the default expanded set. */
export function collectAgentTreeDefaultExpanded(nodes: ReadonlyArray<ToneAgentTreeNode>): string[] {
  const ids: string[] = [];
  for (const n of nodes) {
    if (n.children && n.children.length > 0) {
      ids.push(n.id, ...collectAgentTreeDefaultExpanded(n.children));
    }
  }
  return ids;
}

/** Total duration used by the tree: explicit `totalDurationMs` else the deepest node end. */
export function resolveAgentTreeTotalMs(
  totalDurationMs: number | undefined,
  nodes: ReadonlyArray<ToneAgentTreeNode>,
): number {
  return totalDurationMs ?? collectAgentTreeMaxEndMs(nodes);
}

/** Node duration: `N.Ns` at ≥1000ms, otherwise `Nms`. */
export function formatAgentTreeDuration(durationMs: number): string {
  return durationMs >= 1000 ? `${(durationMs / 1000).toFixed(1)}s` : `${durationMs}ms`;
}

/** Header total: always seconds with two decimals (`N.NNs`). */
export function formatAgentTreeTotalDuration(totalMs: number): string {
  return `${(totalMs / 1000).toFixed(2)}s`;
}

/** Header total label: `Total 1.40s` / `总耗时 1.40s`. */
export function formatAgentTreeTotalLabel(totalMs: number, locale?: string | null): string {
  return `${resolveAgentTreeCopy(locale).total} ${formatAgentTreeTotalDuration(totalMs)}`;
}

/** Token count label: grouped via `formatToneNumber` plus `tok` (e.g. `2,450 tok`). */
export function formatAgentTreeTokens(tokens: number, locale?: string | null): string {
  return `${formatToneNumber(tokens, { locale: locale ?? undefined })} tok`;
}

/** Status glyph kind for a node status. */
export function resolveAgentTreeStatusIcon(status?: string | null): ToneAgentTreeStatusIcon {
  if (status === "running") return "spinner";
  if (status === "done") return "check";
  if (status === "error") return "circle-x";
  return "clock";
}

/** Bar fill token: error danger, running chart-4, root chart-1, deeper nodes the muted bar tone. */
export function resolveAgentTreeBarColorToken(status: string | null | undefined, depth: number): string {
  if (status === "error") return "tone-danger";
  if (status === "running") return "tone-chart-4";
  return depth === 0 ? "tone-chart-1" : FALLBACK_BAR_TOKEN;
}

/**
 * Waterfall bar placement in percentages of the total: left is capped at 96%,
 * width is at least 3% and never extends past 96% + 4% (Tone's clamp rules).
 */
export function computeAgentTreeBar(
  node: Pick<ToneAgentTreeNode, "startMs" | "durationMs">,
  totalMs: number,
): ToneAgentTreeBarPlacement {
  const total = Number.isFinite(totalMs) && totalMs > 0 ? totalMs : 1;
  const start = Number.isFinite(node.startMs) ? node.startMs : 0;
  const duration = Number.isFinite(node.durationMs) ? node.durationMs : 0;
  const leftPct = Math.min(AGENT_TREE_BAR_MAX_LEFT_PCT, (start / total) * 100);
  const widthPct = Math.max(
    AGENT_TREE_BAR_MIN_WIDTH_PCT,
    Math.min(100 - leftPct, (duration / total) * 100),
  );
  return { leftPct, widthPct };
}

/** Whether the node has anything to show in the inspector (input, output or a non-empty error). */
export function agentTreeNodeHasPayload(node: ToneAgentTreeNode): boolean {
  return node.input !== undefined || node.output !== undefined || Boolean(node.error);
}

/** Left indent for a tree depth (`depth × 18pt`). */
export function computeAgentTreeIndent(depth: number): number {
  return depth * AGENT_TREE_MAX_INDENT_DEPTH_PX;
}

/** Inspector indent for a tree depth: `min(48, depth × 18 + 24)`. */
export function computeAgentTreeInspectorIndent(depth: number): number {
  return Math.min(AGENT_TREE_INSPECTOR_INDENT_MAX, depth * AGENT_TREE_MAX_INDENT_DEPTH_PX + AGENT_TREE_INSPECTOR_INDENT_BASE);
}

/** Reads the active selected id: a controlled value (including `null`) wins over internal state. */
export function resolveAgentTreeSelectedId(
  controlled: string | null | undefined,
  internal: string | null,
): string | null {
  return controlled !== undefined ? controlled : internal;
}

/** Reader name for a node's select button: name + role + token count (Tone's text content order). */
export function agentTreeNodeAriaLabel(node: ToneAgentTreeNode, locale?: string | null): string {
  let label = node.name;
  if (node.role) label += ` ${node.role}`;
  if (node.tokens !== undefined) label += ` ${formatAgentTreeTokens(node.tokens, locale)}`;
  return label;
}

/**
 * JSON serialization for the inspector / Copy JSON: bigints become `Nn`,
 * circular references `[Circular]`, `undefined` stays `"undefined"`, output is
 * 2-space indented and truncated past `maxChars` with
 * `\n… [truncated N chars]`; non-JSON values fall back to `String(value)`.
 */
export function safeAgentTreeJsonStringify(value: unknown, maxChars = AGENT_TREE_JSON_MAX_CHARS): string {
  const seen = new WeakSet<object>();
  try {
    const result = JSON.stringify(
      value,
      (_key, val) => {
        if (typeof val === "bigint") return `${val.toString()}n`;
        if (typeof val === "object" && val !== null) {
          if (seen.has(val)) return "[Circular]";
          seen.add(val);
        }
        return val;
      },
      2,
    );
    if (result === undefined) return "undefined";
    return result.length > maxChars
      ? `${result.slice(0, maxChars)}\n… [truncated ${result.length - maxChars} chars]`
      : result;
  } catch {
    try {
      const fallback = String(value);
      return fallback.length > maxChars ? `${fallback.slice(0, maxChars)}\n… [truncated]` : fallback;
    } catch {
      return "[Unserializable payload]";
    }
  }
}

/** Payload copied by the inspector's Copy JSON button. */
export function agentTreeInspectorPayload(node: ToneAgentTreeNode): { input: unknown; output: unknown; error: string | undefined } {
  return { input: node.input, output: node.output, error: node.error };
}

export function agentTreeLook(options: AgentTreeLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics;
  const extra = () => read(options.style) ?? {};
  const micro = TONE_DURATIONS.micro ?? 110;
  const sm = () => m().text.sm ?? 13;
  const caption = () => m().text.caption ?? 14;
  const medium = () => m().weights.medium ?? 500;
  const radii = () => m().radii;
  const captionLine = () => Math.round(caption() * 1.5);
  const smLine = () => sm() * 1.5;

  return {
    /** Surface panel: 1pt border, 22pt corners, 12pt padding, `style` merged last. */
    get rootStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "column",
        minWidth: 0,
        borderRadius: radii().xl,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        padding: AGENT_TREE_ROOT_PAD,
        ...extra(),
      };
    },
    /** Ruled header: row space-between, 1pt subtle bottom edge, 10pt sides / 8pt bottom, 8pt bottom margin. */
    get headerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: AGENT_TREE_HEADER_GAP,
        marginBottom: AGENT_TREE_HEADER_MARGIN_BOTTOM,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
        paddingHorizontal: AGENT_TREE_HEADER_PAD_X,
        paddingBottom: AGENT_TREE_HEADER_PAD_BOTTOM,
      };
    },
    /** Header title: 14pt/600 ink. */
    get titleStyle(): TextStyle {
      return {
        fontSize: caption(),
        fontWeight: 600,
        lineHeight: captionLine(),
        color: toneColor("tone-ink"),
      };
    },
    /** Header total: mono 13pt tabular faint. */
    get totalStyle(): TextStyle {
      return {
        fontFamily: AGENT_TREE_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink-faint"),
      };
    },
    /** Top-level nodes column: 2pt gap. */
    get nodesStyle(): ViewStyle {
      return { flexDirection: "column", gap: AGENT_TREE_NODES_GAP, minWidth: 0 };
    },
    /** Node wrapper (row + inspector + children): 4pt gap. */
    get nodeWrapStyle(): ViewStyle {
      return { flexDirection: "column", gap: AGENT_TREE_NODE_GAP, minWidth: 0 };
    },
    /** Node row: wrapped space-between row, 16pt corners, 10×8pt padding; selected fill, micro background transition. */
    rowStyle(selected: boolean): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        rowGap: AGENT_TREE_ROW_GAP,
        columnGap: AGENT_TREE_ROW_COLUMN_GAP,
        borderRadius: radii().lg,
        paddingHorizontal: AGENT_TREE_ROW_PAD_X,
        paddingVertical: AGENT_TREE_ROW_PAD_Y,
        backgroundColor: toneColor(selected ? "tone-bg-selected" : "transparent"),
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    /** Row hover: `tone-bg-hover` for unselected rows; selected rows keep their selected fill. */
    rowHoverStyle(selected: boolean): ViewStyle {
      return { backgroundColor: toneColor(selected ? "tone-bg-selected" : "tone-bg-hover") };
    },
    /** Left group: 6pt gap, shrinking, indented `depth × 18pt`. */
    leftStyle(depth: number): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: AGENT_TREE_LEFT_GAP,
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: AGENT_TREE_LEFT_BASIS,
        minWidth: 0,
        paddingLeft: computeAgentTreeIndent(depth),
      };
    },
    /** Branch toggle: 20×20pt, 6pt corners, muted fill + ink glyph on hover, micro color transition. */
    get toggleStyle(): ViewStyle {
      return {
        width: AGENT_TREE_TOGGLE_SIZE,
        height: AGENT_TREE_TOGGLE_SIZE,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radii().sm,
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    get toggleHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-muted") };
    },
    get toggleFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Toggle glyph wrapper: turns 90° when expanded with a micro transform transition. */
    toggleIconStyle(expanded: boolean): ViewStyle {
      return {
        transform: expanded ? "rotate(90deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform", { durationMs: micro }),
      };
    },
    /** Toggle glyph tint: muted, ink on hover. */
    toggleIconTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-muted");
    },
    /** Placeholder for leaf nodes: 20×20pt spacer. */
    get toggleSpacerStyle(): ViewStyle {
      return { width: AGENT_TREE_TOGGLE_SIZE, height: AGENT_TREE_TOGGLE_SIZE, flexShrink: 0 };
    },
    /** Name button: 8pt gap row, shrinking, bare. */
    get nameButtonStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: AGENT_TREE_NAME_GAP,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        backgroundColor: "transparent",
        padding: 0,
      };
    },
    get nameButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Status glyph box: 12×12pt. */
    get statusIconWrapStyle(): ViewStyle {
      return {
        width: AGENT_TREE_STATUS_ICON_SIZE,
        height: AGENT_TREE_STATUS_ICON_SIZE,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
      };
    },
    /** Agent name: 14pt/500 ink, single-line ellipsis. */
    get nameStyle(): TextStyle {
      return {
        fontSize: caption(),
        fontWeight: medium(),
        lineHeight: captionLine(),
        color: toneColor("tone-ink"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    /** Role chip: mono 13pt muted on subtle fill with 1pt border, 6×2pt padding, 6pt corners. */
    get roleStyle(): TextStyle {
      return {
        fontFamily: AGENT_TREE_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-muted"),
        backgroundColor: toneColor("tone-bg-subtle"),
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        borderRadius: radii().sm,
        paddingHorizontal: AGENT_TREE_ROLE_PAD_X,
        paddingVertical: AGENT_TREE_ROLE_PAD_Y,
        flexShrink: 0,
      };
    },
    /** Token count: mono 13pt tabular faint, non-shrinking. */
    get tokensStyle(): TextStyle {
      return {
        fontFamily: AGENT_TREE_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink-faint"),
        flexShrink: 0,
      };
    },
    /** Timing button: 208pt row with 10pt gap. */
    get timingButtonStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: AGENT_TREE_BAR_GAP,
        width: AGENT_TREE_BAR_WIDTH,
        flexShrink: 0,
        backgroundColor: "transparent",
        padding: 0,
      };
    },
    get timingFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Waterfall track: 8pt pill on `tone-bg-muted`, clipping overflow. */
    get trackStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        height: AGENT_TREE_BAR_TRACK_HEIGHT,
        borderRadius: 9999,
        overflow: "hidden",
        backgroundColor: toneColor("tone-bg-muted"),
      };
    },
    /** Waterfall bar: absolute pill placed by percentages, semantic status token. */
    barStyle(
      status: string | null | undefined,
      depth: number,
      startMs: number,
      durationMs: number,
      totalMs: number,
    ): ViewStyle {
      const placement = computeAgentTreeBar({ startMs, durationMs }, totalMs);
      return {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: `${placement.leftPct}%`,
        width: `${placement.widthPct}%`,
        borderRadius: 9999,
        backgroundColor: toneColor(resolveAgentTreeBarColorToken(status, depth)),
      };
    },
    /** Duration readout: mono 13pt tabular muted, 48pt right-aligned. */
    get durationStyle(): TextStyle {
      return {
        fontFamily: AGENT_TREE_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontVariant: ["tabular-nums"],
        width: AGENT_TREE_DURATION_WIDTH,
        flexShrink: 0,
        textAlign: "end",
        color: toneColor("tone-ink-muted"),
      };
    },
    /** Children column: 4pt gap, no extra indent (depth is carried by each child row). */
    get childrenStyle(): ViewStyle {
      return { flexDirection: "column", gap: AGENT_TREE_NODE_GAP, minWidth: 0 };
    },
    /** Inspector indent wrapper. */
    inspectorWrapStyle(depth: number): ViewStyle {
      return { paddingLeft: computeAgentTreeInspectorIndent(depth), minWidth: 0 };
    },
    /** Inspector panel: subtle fill, 16pt corners, 12pt padding, 8pt gaps, 4pt vertical margin. */
    get inspectorPanelStyle(): ViewStyle {
      return {
        marginVertical: AGENT_TREE_INSPECTOR_MARGIN_Y,
        flexDirection: "column",
        gap: AGENT_TREE_INSPECTOR_GAP,
        borderRadius: radii().lg,
        backgroundColor: toneColor("tone-bg-subtle"),
        padding: AGENT_TREE_INSPECTOR_PAD,
        minWidth: 0,
      };
    },
    /** Inspector header: row space-between with 8pt gap. */
    get inspectorHeaderStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: AGENT_TREE_INSPECTOR_GAP,
      };
    },
    /** Inspector title: 13pt/600 muted. */
    get inspectorTitleStyle(): TextStyle {
      return {
        fontSize: sm(),
        fontWeight: 600,
        lineHeight: smLine(),
        color: toneColor("tone-ink-muted"),
      };
    },
    /** Input / output columns: wrapped row, 8pt gap. */
    get inspectorGridStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "flex-start",
        gap: AGENT_TREE_INSPECTOR_COLS_GAP,
        minWidth: 0,
      };
    },
    /** One input / output column: flex-basis 240pt, 4pt gap. */
    get inspectorColStyle(): ViewStyle {
      return {
        flexDirection: "column",
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: AGENT_TREE_INSPECTOR_COL_BASIS,
        gap: AGENT_TREE_INSPECTOR_BLOCK_GAP,
        minWidth: 0,
      };
    },
    /** Input / output label: 13pt/500 faint. */
    get inspectorLabelStyle(): TextStyle {
      return {
        fontSize: sm(),
        fontWeight: medium(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-faint"),
      };
    },
    /** JSON box: `surface` fill, 10pt corners, at most 144pt tall, vertical scroll. */
    get jsonScrollStyle(): ViewStyle {
      return {
        width: "100%",
        maxHeight: AGENT_TREE_INSPECTOR_CODE_MAX_HEIGHT,
        borderRadius: radii().md,
        backgroundColor: toneColor("tone-bg-surface"),
        overflow: "hidden",
      };
    },
    /** JSON content padding inside the scroll box. */
    get jsonLinesStyle(): ViewStyle {
      return {
        padding: AGENT_TREE_INSPECTOR_CODE_PAD,
        flexDirection: "column",
      };
    },
    /** One JSON line: mono 13pt/20 secondary, unwrapped. */
    get jsonLineStyle(): TextStyle {
      return {
        fontFamily: AGENT_TREE_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-secondary"),
        flexShrink: 0,
        numberOfLines: 1,
      };
    },
    /** Error strip: mono 13pt danger ink on danger soft, 10pt corners, 10×6pt padding. */
    get errorStyle(): TextStyle {
      return {
        fontFamily: AGENT_TREE_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-danger-ink"),
        backgroundColor: toneColor("tone-danger-soft"),
        borderRadius: radii().md,
        paddingHorizontal: AGENT_TREE_ERROR_PAD_X,
        paddingVertical: AGENT_TREE_ERROR_PAD_Y,
      };
    },
    /** Icon tints (read reactively on every render). */
    get ink(): string {
      return toneColor("tone-ink");
    },
    get secondaryInk(): string {
      return toneColor("tone-ink-secondary");
    },
    get mutedInk(): string {
      return toneColor("tone-ink-muted");
    },
    get faintInk(): string {
      return toneColor("tone-ink-faint");
    },
    get dangerInk(): string {
      return toneColor("tone-danger");
    },
  };
}
