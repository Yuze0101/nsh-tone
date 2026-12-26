/**
 * Tool call card look: Tone UI's structured tool-execution card (`.surface`
 * panel at `radii.xl` (22) corners with a subtle full-width header row and an
 * expanded body holding a kind-specific result panel, approval strip, action
 * row, error alert and lazy JSON input/output panel).
 *
 * Header: subtle fill (hover `hover`), 14×10pt padding, 12pt gap, 44pt touch
 * min height: left group (8pt gap) with a 13pt status glyph (running spinner,
 * secondary check, warning triangle, danger circle-x, faint clock), a 14pt
 * muted kind glyph (`terminal`, `database`, `search`, `globe`, `wrench`),
 * mono 14pt/600 ink tool name and 13pt muted title (single-line ellipsis);
 * right group (8pt gap) with a status `ToneBadge`, mono 13pt tabular muted
 * duration and a 13pt faint chevron turning 180° over a micro transform.
 * Body: 1pt `tone-border-subtle` top rule, 14pt padding, 12pt gaps.
 * Terminal panel: `recessed` fill, `radii.lg` (16) corners, 1pt border;
 * header (subtle fill, 1pt bottom rule, 12×6pt padding) with faint `$`, the
 * command (mono 13pt ink, ellipsis), optional exit badge and ghost Copy; log
 * scroll capped at 208pt (mono 13pt/20 secondary, 12×10pt padding).
 * SQL: query panel (subtle "SQL" header + Copy, mono ink query capped at
 * 144pt) and a result table (subtle header row, mono 13pt tabular cells,
 * 12×6pt cells, hover `hover` rows, 208pt cap, faint subtle footer with
 * rows / cols).
 * Search: subtle query chip (10×6pt, 10pt corners) with hit count, then an
 * outlined list of rows (12×8pt, hover `hover`, divider rules) with a
 * 14pt/600 accent-ink link title + 12pt faint arrow, mono 13pt faint domain
 * and two-line muted snippet.
 * Screenshot: `recessed` panel with traffic-light dots (three 8pt
 * `tone-border-strong` circles), mono url, faint viewport label and an
 * arrow-up-right open link; 128pt empty state or a 240pt cover image.
 * Approval strip: `ToneApprovalCard` (medium risk, pending) when
 * `awaiting_approval` with approve / reject actions.
 * Action row: trailing secondary sm buttons for Cancel (`square`) and Retry
 * (`refresh-cw`). Error: destructive `ToneAlert` with mono error copy.
 * IO panel: subtle column (`radii.lg`), header with chevron toggle + 13pt
 * semibold muted label ("Parameters / Output (JSON)") and Copy JSON once
 * open; the opened body has a subtle top rule, 10pt padding, 8pt-gap wrapped
 * two-column grid of Input / Output blocks (13pt/500 faint label over a
 * surface code well, 6pt corners, mono 13pt secondary, 8pt padding, 144pt
 * cap).
 */
import type { ImageStyle, TextStyle, ViewStyle } from "nsh";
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
import { sanitizeInlineReviewHref } from "./inline-review";

export type ToneToolCallKind = "terminal" | "sql" | "search" | "screenshot" | "generic";
export type ToneToolCallStatus =
  | "queued"
  | "running"
  | "awaiting_approval"
  | "success"
  | "error"
  | "cancelled";

export interface ToneToolSearchResult {
  title: string;
  url?: string;
  domain?: string;
  snippet?: string;
}

export type ToneToolSqlCell = string | number | boolean | null;

export interface ToneToolSqlResult {
  columns: ReadonlyArray<string>;
  rows: ReadonlyArray<ReadonlyArray<ToneToolSqlCell>>;
  rowCount?: number;
}

export type ToneToolCallStatusGlyph = "spinner" | "check" | "warning" | "error" | "clock";
export type ToneToolCallBadgeTone = "success" | "danger" | "warning" | "accent" | "neutral";

export interface ToneToolCallCardCopy {
  queued: string;
  running: string;
  awaiting: string;
  success: string;
  error: string;
  cancelled: string;
  approvalReason: string;
  approve: string;
  reject: string;
  cancel: string;
  retry: string;
  copy: string;
  copied: string;
  copyJson: string;
  paramsTitle: string;
  input: string;
  output: string;
  waitingFrame: string;
  openUrl: string;
}

export interface ToolCallCardLookOptions {
  style?: Live<ViewStyle | undefined>;
}

export interface ToolCallSerializedIO {
  combined: string;
  inputStr: string | null;
  outputStr: string | null;
}

/** Header horizontal padding (`px-3.5`). */
export const TOOL_CALL_HEADER_PAD_X = 14;
/** Header vertical padding (`py-2.5`). */
export const TOOL_CALL_HEADER_PAD_Y = 10;
/** Header space-between gap (`gap-3`). */
export const TOOL_CALL_HEADER_GAP = 12;
/** Header left group gap (`gap-2`). */
export const TOOL_CALL_HEADER_LEFT_GAP = 8;
/** Status glyph size (`size={13}`). */
export const TOOL_CALL_STATUS_ICON_SIZE = 13;
/** Kind glyph size (`size={14}`). */
export const TOOL_CALL_KIND_ICON_SIZE = 14;
/** Running spinner diameter (`h-3 w-3`). */
export const TOOL_CALL_SPINNER_SIZE = 12;
/** Header right group gap (`gap-2`). */
export const TOOL_CALL_HEADER_RIGHT_GAP = 8;
/** Chevron size (`size={13}`). */
export const TOOL_CALL_CHEVRON_SIZE = 13;
/** Header touch min height (`min-h-[44px]`). */
export const TOOL_CALL_HEADER_TOUCH_MIN_HEIGHT = 44;
/** Body padding (`p-3.5`). */
export const TOOL_CALL_BODY_PAD = 14;
/** Body vertical gap (`space-y-3`). */
export const TOOL_CALL_BODY_GAP = 12;
/** Kind panel radius (`rounded-lg`). */
export const TOOL_CALL_PANEL_RADIUS = 16;
/** Panel header horizontal padding (`px-3`). */
export const TOOL_CALL_PANEL_HEADER_PAD_X = 12;
/** Panel header vertical padding (`py-1.5`). */
export const TOOL_CALL_PANEL_HEADER_PAD_Y = 6;
/** Faint `$` prompt gap (`me-1.5`). */
export const TOOL_CALL_PROMPT_GAP = 6;
/** Terminal log max height (`max-h-52`). */
export const TOOL_CALL_LOG_MAX_HEIGHT = 208;
/** Terminal log horizontal padding (`px-3`). */
export const TOOL_CALL_LOG_PAD_X = 12;
/** Terminal log vertical padding (`py-2.5`). */
export const TOOL_CALL_LOG_PAD_Y = 10;
/** Terminal log line height (`leading-5`). */
export const TOOL_CALL_LOG_LINE = 20;
/** SQL query max height (`max-h-36`). */
export const TOOL_CALL_SQL_QUERY_MAX_HEIGHT = 144;
/** SQL query vertical padding (`py-2`). */
export const TOOL_CALL_SQL_QUERY_PAD_Y = 8;
/** SQL label bar vertical padding (`py-1`). */
export const TOOL_CALL_SQL_LABEL_PAD_Y = 4;
/** SQL cell horizontal padding (`px-3`). */
export const TOOL_CALL_CELL_PAD_X = 12;
/** SQL cell vertical padding (`py-1.5`). */
export const TOOL_CALL_CELL_PAD_Y = 6;
/** SQL result max height (`max-h-52`). */
export const TOOL_CALL_SQL_MAX_HEIGHT = 208;
/** SQL table minimum column width (NSH addition for equal flex columns). */
export const TOOL_CALL_COL_MIN_WIDTH = 80;
/** SQL footer vertical padding (`py-1`). */
export const TOOL_CALL_SQL_FOOTER_PAD_Y = 4;
/** Search query chip horizontal padding (`px-2.5`). */
export const TOOL_CALL_SEARCH_PAD_X = 10;
/** Search query chip vertical padding (`py-1.5`). */
export const TOOL_CALL_SEARCH_PAD_Y = 6;
/** Search list radius (`rounded-lg`). */
export const TOOL_CALL_SEARCH_RADIUS = 16;
/** Search row horizontal padding (`px-3`). */
export const TOOL_CALL_SEARCH_ROW_PAD_X = 12;
/** Search row vertical padding (`py-2`). */
export const TOOL_CALL_SEARCH_ROW_PAD_Y = 8;
/** Search row inner gap (`space-y-0.5`). */
export const TOOL_CALL_SEARCH_ROW_GAP = 2;
/** Search title/arrow gap (`gap-2`). */
export const TOOL_CALL_SEARCH_TOP_GAP = 8;
/** Search arrow size (`size={12}`). */
export const TOOL_CALL_SEARCH_ARROW_SIZE = 12;
/** Screenshot traffic dot size (`h-2 w-2`). */
export const TOOL_CALL_TRAFFIC_DOT = 8;
/** Screenshot traffic dot gap (`gap-1`). */
export const TOOL_CALL_TRAFFIC_GAP = 4;
/** Screenshot empty frame height (`h-32`). */
export const TOOL_CALL_SHOT_EMPTY_HEIGHT = 128;
/** Screenshot image height approximation of `max-h-72` (`288`) at 4:3/16:10. */
export const TOOL_CALL_SHOT_IMAGE_HEIGHT = 240;
/** Screenshot open-link padding (`p-0.5`). */
export const TOOL_CALL_SHOT_LINK_PAD = 2;
/** Screenshot open-link arrow size (`size={12}`). */
export const TOOL_CALL_SHOT_ARROW_SIZE = 12;
/** Action row gap (`gap-2`). */
export const TOOL_CALL_ACTION_GAP = 8;
/** IO panel horizontal padding (`px-3`). */
export const TOOL_CALL_IO_PAD_X = 12;
/** IO panel vertical padding (`py-1.5`). */
export const TOOL_CALL_IO_PAD_Y = 6;
/** IO toggle chevron size (`size={12}`). */
export const TOOL_CALL_IO_CHEVRON_SIZE = 12;
/** IO toggle gap (`gap-1.5`). */
export const TOOL_CALL_IO_TOGGLE_GAP = 6;
/** IO content padding (`p-2.5`). */
export const TOOL_CALL_IO_CONTENT_PAD = 10;
/** IO grid gap (`gap-2`). */
export const TOOL_CALL_IO_GRID_GAP = 8;
/** IO block inner gap (`space-y-1`). */
export const TOOL_CALL_IO_BLOCK_GAP = 4;
/** IO block flex basis (two columns when room; NSH replacement for `sm:grid-cols-2`). */
export const TOOL_CALL_IO_BLOCK_BASIS = 200;
/** IO code well padding (`p-2`). */
export const TOOL_CALL_IO_CODE_PAD = 8;
/** IO code well max height (`max-h-36`). */
export const TOOL_CALL_IO_CODE_MAX_HEIGHT = 144;
/** JSON stringify character cap. */
export const TOOL_CALL_JSON_MAX_CHARS = 64_000;

const TOOL_CALL_MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Localized copy: `zh*` → Chinese, otherwise English. */
export function resolveToolCallCardCopy(locale?: string): ToneToolCallCardCopy {
  if (isChineseLocale(locale)) {
    return {
      queued: "排队中",
      running: "运行中",
      awaiting: "待审批",
      success: "完成",
      error: "失败",
      cancelled: "已中止",
      approvalReason: "此工具调用需要人工确认后执行。",
      approve: "批准执行",
      reject: "拒绝",
      cancel: "中止调用",
      retry: "重试",
      copy: "复制",
      copied: "已复制",
      copyJson: "复制 JSON",
      paramsTitle: "入参 / 出参 (JSON)",
      input: "输入",
      output: "输出",
      waitingFrame: "等待浏览器截图帧…",
      openUrl: "新窗口打开",
    };
  }
  return {
    queued: "Queued",
    running: "Running",
    awaiting: "Needs approval",
    success: "Done",
    error: "Error",
    cancelled: "Cancelled",
    approvalReason: "This tool call requires approval before execution.",
    approve: "Approve",
    reject: "Reject",
    cancel: "Cancel",
    retry: "Retry",
    copy: "Copy",
    copied: "Copied",
    copyJson: "Copy JSON",
    paramsTitle: "Parameters / Output (JSON)",
    input: "Input",
    output: "Output",
    waitingFrame: "Waiting for browser frame…",
    openUrl: "Open URL",
  };
}

/** Status badge label for a lifecycle status. */
export function resolveToolCallStatusLabel(status: ToneToolCallStatus, locale?: string): string {
  const copy = resolveToolCallCardCopy(locale);
  switch (status) {
    case "queued":
      return copy.queued;
    case "running":
      return copy.running;
    case "awaiting_approval":
      return copy.awaiting;
    case "success":
      return copy.success;
    case "error":
      return copy.error;
    default:
      return copy.cancelled;
  }
}

/** ToneBadge tone for a lifecycle status. */
export function resolveToolCallBadgeTone(status: ToneToolCallStatus): ToneToolCallBadgeTone {
  switch (status) {
    case "success":
      return "success";
    case "error":
      return "danger";
    case "awaiting_approval":
      return "warning";
    case "running":
      return "accent";
    default:
      return "neutral";
  }
}

/** Header status glyph for a lifecycle status. */
export function resolveToolCallStatusGlyph(status: ToneToolCallStatus): ToneToolCallStatusGlyph {
  switch (status) {
    case "running":
      return "spinner";
    case "success":
      return "check";
    case "awaiting_approval":
      return "warning";
    case "error":
      return "error";
    default:
      return "clock";
  }
}

/** Bundled icon name for a tool kind. */
export function resolveToolCallKindIcon(kind: ToneToolCallKind) {
  switch (kind) {
    case "terminal":
      return "terminal" as const;
    case "sql":
      return "database" as const;
    case "search":
      return "search" as const;
    case "screenshot":
      return "globe" as const;
    default:
      return "wrench" as const;
  }
}

/** Duration text: invalid or undefined → null; ≥1000ms → `1.23s`; else rounded ms. */
export function formatToolCallDuration(ms?: number): string | null {
  if (ms === undefined || !Number.isFinite(ms)) return null;
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
  return `${Math.round(ms)}ms`;
}

/** Exit badge text: `exit N`. */
export function formatToolCallExit(exitCode: number): string {
  return `exit ${exitCode}`;
}

/** Normalized terminal logs: string as-is; array joined with newlines; missing → empty. */
export function normalizeToolCallLogs(logs?: string | ReadonlyArray<string>): string {
  if (!logs) return "";
  return typeof logs === "string" ? logs : logs.join("\n");
}

/** Whether structured input/output JSON is available. */
export function hasToolCallStructuredIO(input: unknown, output: unknown): boolean {
  return input !== undefined || output !== undefined;
}

/** JSON stringify matching Tone's `safeAiJsonStringify`: 2-space indent, BigInt, cycles, 64k cap. */
export function safeToolCallJson(value: unknown, maxChars = TOOL_CALL_JSON_MAX_CHARS): string {
  const seen = new WeakSet<object>();
  try {
    const result = JSON.stringify(
      value,
      (_key, val: unknown) => {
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

/** Lazy structured IO payloads: `null` until opened; otherwise combined, input and output JSON. */
export function serializeToolCallIO(
  input: unknown,
  output: unknown,
  open: boolean,
): ToolCallSerializedIO | null {
  if (!open || !hasToolCallStructuredIO(input, output)) return null;
  return {
    combined: safeToolCallJson({ input, output }),
    inputStr: input !== undefined ? safeToolCallJson(input) : null,
    outputStr: output !== undefined ? safeToolCallJson(output) : null,
  };
}

/** Approval strip title: explicit reason else the localized default. */
export function resolveToolCallApprovalTitle(approvalReason: string | undefined, locale?: string): string {
  return approvalReason ?? resolveToolCallCardCopy(locale).approvalReason;
}

/** SQL footer row count label: `N rows` / `返回 N 行`. */
export function formatToolCallRowCount(count: number, locale?: string): string {
  return isChineseLocale(locale) ? `返回 ${count} 行` : `${count} rows`;
}

/** Search hit count label: `N hits` / `N 条结果`. */
export function formatToolCallHits(count: number, locale?: string): string {
  return isChineseLocale(locale) ? `${count} 条结果` : `${count} hits`;
}

/** SQL result row count (`rowCount` when defined, else `rows.length`). */
export function resolveToolCallRowCount(result: ToneToolSqlResult): number {
  return result.rowCount ?? result.rows.length;
}

/** SQL cell text: `NULL` for null, else `String(cell)`. */
export function formatToolCallSqlCell(cell: ToneToolSqlCell): string {
  return cell === null ? "NULL" : String(cell);
}

/** Safe URL for search results / screenshot links (http/https/mailto/tel or app-relative). */
export function safeToolCallHref(raw?: string | null): string | undefined {
  return sanitizeInlineReviewHref(raw);
}

/** Accessible name for the disclosure header: `Status: tool — title duration`. */
export function toolCallHeaderAriaLabel(
  toolName: string,
  status: ToneToolCallStatus,
  options: { title?: string; duration?: string | null } = {},
  locale?: string,
): string {
  const statusLabel = resolveToolCallStatusLabel(status, locale);
  const title = options.title ? ` — ${options.title}` : "";
  const duration = options.duration ? ` ${options.duration}` : "";
  return `${statusLabel}: ${toolName}${title}${duration}`;
}

/** Reactive tool call card look. */
export function toolCallCardLook(options: ToolCallCardLookOptions = {}) {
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
    get rootStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "column",
        minWidth: 0,
        borderRadius: radii().xl,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        overflow: "hidden",
        ...extra(),
      };
    },
    headerButtonStyle(hovered: boolean): ViewStyle {
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: TOOL_CALL_HEADER_GAP,
        backgroundColor: toneColor(hovered ? "tone-bg-hover" : "tone-bg-subtle"),
        paddingHorizontal: TOOL_CALL_HEADER_PAD_X,
        paddingVertical: TOOL_CALL_HEADER_PAD_Y,
        minHeight: axis.pointer ? undefined : TOOL_CALL_HEADER_TOUCH_MIN_HEIGHT,
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    get headerFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get headerLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: TOOL_CALL_HEADER_LEFT_GAP,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get statusIconWrapStyle(): ViewStyle {
      return {
        width: TOOL_CALL_STATUS_ICON_SIZE,
        height: TOOL_CALL_STATUS_ICON_SIZE,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    get kindIconWrapStyle(): ViewStyle {
      return {
        width: TOOL_CALL_KIND_ICON_SIZE,
        height: TOOL_CALL_KIND_ICON_SIZE,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    get toolNameStyle(): TextStyle {
      return {
        fontFamily: TOOL_CALL_MONO_FONT,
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
    get titleStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-muted"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get headerRightStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: TOOL_CALL_HEADER_RIGHT_GAP,
        flexShrink: 0,
      };
    },
    get durationStyle(): TextStyle {
      return {
        fontFamily: TOOL_CALL_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink-muted"),
        flexShrink: 0,
      };
    },
    get chevronWrapStyle(): ViewStyle {
      return {
        width: TOOL_CALL_CHEVRON_SIZE,
        height: TOOL_CALL_CHEVRON_SIZE,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    chevronStyle(expanded: boolean): ViewStyle {
      return {
        width: TOOL_CALL_CHEVRON_SIZE,
        height: TOOL_CALL_CHEVRON_SIZE,
        transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
        transformOrigin: "center center",
        ...transitionStyle(axis, "transform", { durationMs: micro }),
      };
    },
    get chevronTint(): string {
      return toneColor("tone-ink-faint");
    },
    statusIconTint(status: ToneToolCallStatus): string {
      switch (status) {
        case "success":
          return toneColor("tone-ink-secondary");
        case "awaiting_approval":
          return toneColor("tone-warning");
        case "error":
          return toneColor("tone-danger");
        case "running":
          return toneColor("tone-ink-muted");
        default:
          return toneColor("tone-ink-faint");
      }
    },
    get kindIconTint(): string {
      return toneColor("tone-ink-muted");
    },
    get bodyStyle(): ViewStyle {
      return {
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
      };
    },
    get contentStyle(): ViewStyle {
      return {
        padding: TOOL_CALL_BODY_PAD,
        gap: TOOL_CALL_BODY_GAP,
        flexDirection: "column",
        minWidth: 0,
      };
    },
    get panelStyle(): ViewStyle {
      return {
        borderRadius: radii().lg,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        overflow: "hidden",
      };
    },
    get recessedPanelStyle(): ViewStyle {
      return {
        ...this.panelStyle,
        backgroundColor: toneColor("tone-bg-recessed"),
      };
    },
    get panelHeaderStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: TOOL_CALL_PANEL_HEADER_PAD_X,
        paddingVertical: TOOL_CALL_PANEL_HEADER_PAD_Y,
      };
    },
    get terminalCmdRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: TOOL_CALL_PROMPT_GAP,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get promptStyle(): TextStyle {
      return {
        fontFamily: TOOL_CALL_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-faint"),
      };
    },
    get commandStyle(): TextStyle {
      return {
        fontFamily: TOOL_CALL_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get panelHeaderRightStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        flexShrink: 0,
      };
    },
    get logScrollStyle(): ViewStyle {
      return { maxHeight: TOOL_CALL_LOG_MAX_HEIGHT, width: "100%" };
    },
    get logTextStyle(): TextStyle {
      return {
        fontFamily: TOOL_CALL_MONO_FONT,
        fontSize: sm(),
        lineHeight: TOOL_CALL_LOG_LINE,
        color: toneColor("tone-ink-secondary"),
        paddingHorizontal: TOOL_CALL_LOG_PAD_X,
        paddingVertical: TOOL_CALL_LOG_PAD_Y,
      };
    },
    get sqlWrapStyle(): ViewStyle {
      return { flexDirection: "column", gap: 10, minWidth: 0 };
    },
    get searchWrapStyle(): ViewStyle {
      return { flexDirection: "column", gap: 8, minWidth: 0 };
    },
    get sqlLabelStyle(): TextStyle {
      return {
        fontFamily: TOOL_CALL_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 600,
        color: toneColor("tone-ink-faint"),
      };
    },
    get sqlQueryScrollStyle(): ViewStyle {
      return { maxHeight: TOOL_CALL_SQL_QUERY_MAX_HEIGHT, width: "100%" };
    },
    get sqlQueryTextStyle(): TextStyle {
      return {
        fontFamily: TOOL_CALL_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink"),
        paddingHorizontal: TOOL_CALL_PANEL_HEADER_PAD_X,
        paddingVertical: TOOL_CALL_SQL_QUERY_PAD_Y,
      };
    },
    get sqlTableScrollStyle(): ViewStyle {
      return { maxHeight: TOOL_CALL_SQL_MAX_HEIGHT, width: "100%" };
    },
    get sqlHeaderRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
      };
    },
    sqlDataRowStyle(hovered: boolean): ViewStyle {
      return {
        flexDirection: "row",
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
        backgroundColor: hovered ? toneColor("tone-bg-hover") : toneColor("transparent"),
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    get sqlCellStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexBasis: 0,
        minWidth: TOOL_CALL_COL_MIN_WIDTH,
        paddingHorizontal: TOOL_CALL_CELL_PAD_X,
        paddingVertical: TOOL_CALL_CELL_PAD_Y,
      };
    },
    get sqlHeaderCellStyle(): TextStyle {
      return {
        fontFamily: TOOL_CALL_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 600,
        color: toneColor("tone-ink-secondary"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    sqlCellTextStyle(nullCell: boolean): TextStyle {
      return {
        fontFamily: TOOL_CALL_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontVariant: ["tabular-nums"],
        color: toneColor(nullCell ? "tone-ink-faint" : "tone-ink"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get sqlFooterStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: TOOL_CALL_PANEL_HEADER_PAD_X,
        paddingVertical: TOOL_CALL_SQL_FOOTER_PAD_Y,
      };
    },
    get sqlFooterTextStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink-faint"),
      };
    },
    get searchQueryRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        borderRadius: radii().md,
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: TOOL_CALL_SEARCH_PAD_X,
        paddingVertical: TOOL_CALL_SEARCH_PAD_Y,
      };
    },
    get searchQueryTextStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        fontWeight: 500,
        color: toneColor("tone-ink"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get searchHitsStyle(): TextStyle {
      return {
        fontFamily: TOOL_CALL_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink-faint"),
        flexShrink: 0,
      };
    },
    get searchListStyle(): ViewStyle {
      return {
        borderRadius: radii().lg,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        overflow: "hidden",
      };
    },
    searchRowStyle(hovered: boolean): ViewStyle {
      return {
        gap: TOOL_CALL_SEARCH_ROW_GAP,
        paddingHorizontal: TOOL_CALL_SEARCH_ROW_PAD_X,
        paddingVertical: TOOL_CALL_SEARCH_ROW_PAD_Y,
        backgroundColor: hovered ? toneColor("tone-bg-hover") : toneColor("transparent"),
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    get searchDividerStyle(): ViewStyle {
      return { borderTopWidth: 1, borderTopColor: toneColor("tone-border-subtle") };
    },
    get searchRowTopStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: TOOL_CALL_SEARCH_TOP_GAP,
      };
    },
    get searchTitleStyle(): TextStyle {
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
    get searchLinkWrapStyle(): ViewStyle {
      return { flexShrink: 1, minWidth: 0, alignSelf: "flex-start" };
    },
    searchLinkTextStyle(hovered: boolean): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        fontWeight: 600,
        color: toneColor("tone-accent-ink"),
        textDecorationLine: hovered ? "underline" : "none",
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get searchLinkFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get searchArrowWrapStyle(): ViewStyle {
      return {
        width: TOOL_CALL_SEARCH_ARROW_SIZE,
        height: TOOL_CALL_SEARCH_ARROW_SIZE,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    get searchArrowTint(): string {
      return toneColor("tone-ink-faint");
    },
    get searchDomainStyle(): TextStyle {
      return {
        fontFamily: TOOL_CALL_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-faint"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get searchSnippetStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: Math.round(caption() * 1.625),
        color: toneColor("tone-ink-muted"),
        numberOfLines: 2,
        textOverflow: "ellipsis",
      };
    },
    get trafficLightsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: TOOL_CALL_TRAFFIC_GAP,
        flexShrink: 0,
      };
    },
    get trafficDotStyle(): ViewStyle {
      return {
        width: TOOL_CALL_TRAFFIC_DOT,
        height: TOOL_CALL_TRAFFIC_DOT,
        borderRadius: TOOL_CALL_TRAFFIC_DOT / 2,
        backgroundColor: toneColor("tone-border-strong"),
      };
    },
    get urlRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get urlStyle(): TextStyle {
      return {
        fontFamily: TOOL_CALL_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-secondary"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get viewportStyle(): TextStyle {
      return {
        fontFamily: TOOL_CALL_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink-faint"),
        flexShrink: 0,
      };
    },
    get shotLinkStyle(): ViewStyle {
      return {
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radii().sm,
        padding: TOOL_CALL_SHOT_LINK_PAD,
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    get shotLinkHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get shotLinkFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    shotLinkTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-muted");
    },
    get shotEmptyStyle(): ViewStyle {
      return {
        height: TOOL_CALL_SHOT_EMPTY_HEIGHT,
        alignItems: "center",
        justifyContent: "center",
      };
    },
    get shotEmptyTextStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-faint"),
      };
    },
    get screenshotImageStyle(): ImageStyle {
      return {
        width: "100%",
        height: TOOL_CALL_SHOT_IMAGE_HEIGHT,
        objectFit: "cover",
        objectPosition: "top",
      };
    },
    get actionRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: TOOL_CALL_ACTION_GAP,
      };
    },
    get errorTextStyle(): TextStyle {
      return {
        fontFamily: TOOL_CALL_MONO_FONT,
        fontSize: caption(),
        lineHeight: Math.round(caption() * 1.625),
        color: toneColor("tone-ink-secondary"),
      };
    },
    get ioPanelStyle(): ViewStyle {
      return {
        borderRadius: radii().lg,
        backgroundColor: toneColor("tone-bg-subtle"),
        overflow: "hidden",
      };
    },
    get ioHeaderStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingHorizontal: TOOL_CALL_IO_PAD_X,
        paddingVertical: TOOL_CALL_IO_PAD_Y,
      };
    },
    get ioToggleStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: TOOL_CALL_IO_TOGGLE_GAP,
        backgroundColor: toneColor("transparent"),
        padding: 0,
      };
    },
    get ioFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    ioChevronStyle(open: boolean): ViewStyle {
      return {
        transform: open ? "rotate(90deg)" : "rotate(0deg)",
        transformOrigin: "center center",
        ...transitionStyle(axis, "transform", { durationMs: micro }),
      };
    },
    ioLabelStyle(hovered: boolean): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 600,
        color: toneColor(hovered ? "tone-ink" : "tone-ink-muted"),
      };
    },
    get ioChevronTint(): string {
      return toneColor("tone-ink-muted");
    },
    get ioContentStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: TOOL_CALL_IO_GRID_GAP,
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
        padding: TOOL_CALL_IO_CONTENT_PAD,
      };
    },
    get ioBlockStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: TOOL_CALL_IO_BLOCK_BASIS,
        gap: TOOL_CALL_IO_BLOCK_GAP,
        minWidth: 0,
      };
    },
    get ioBlockLabelStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 500,
        color: toneColor("tone-ink-faint"),
      };
    },
    get ioCodeScrollStyle(): ViewStyle {
      return {
        maxHeight: TOOL_CALL_IO_CODE_MAX_HEIGHT,
        borderRadius: radii().md,
        backgroundColor: toneColor("tone-bg-surface"),
        width: "100%",
      };
    },
    get ioCodeTextStyle(): TextStyle {
      return {
        fontFamily: TOOL_CALL_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-secondary"),
        padding: TOOL_CALL_IO_CODE_PAD,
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
