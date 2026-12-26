/**
 * ToneToolCallCard — Tone UI's structured tool-execution card on NSH Views,
 * `nsh` Scroll / Image, `nsh/base` Button / Link, ToneBadge, ToneAlert,
 * ToneApprovalCard, ToneButton, ToneCopyButton, ToneSpinner, ToneIcon and
 * `signal` (bucket B).
 *
 * A `surface` panel (22pt corners, 1pt `tone-border`, clipped) with a
 * full-width subtle disclosure header (status glyph, kind glyph, mono tool
 * name, optional title, status badge, optional duration and rotating
 * chevron). Expanded, a subtle-ruled body swaps on `kind`: terminal (prompt
 * `$` + command, exit badge, Copy, capped log scroll), sql (query panel +
 * Copy, result table with footer row/col counts), search (query chip + hit
 * count, linked result rows with domain and two-line snippet), screenshot
 * (traffic dots, url, viewport label, open link, cover image or waiting
 * frame) or generic (nothing kind-specific). Any kind can also show a
 * medium-risk approval strip (awaiting approval), Cancel / Retry actions,
 * a destructive error alert and a lazy JSON Parameters / Output panel.
 *
 * NSH deviations are documented in `docs-site/src/content/api/tool-call-card.*.md`:
 * expand/collapse and the JSON reveal are instant (no ToneCollapse), the
 * chevron rotation is a micro transform, the approval strip reuses
 * `ToneApprovalCard`, table columns share equal flex widths with an 80pt
 * floor instead of intrinsic sizing, the title is always shown (no `sm`
 * breakpoint hiding), the screenshot image is a 240pt cover image instead of
 * an intrinsic `max-h-72` image, and `className` / `class` / `testID` /
 * `style` are NSH additions.
 */
import {
  Image,
  locale as nshLocale,
  Scroll,
  signal,
  Text,
  View,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Button, Link } from "nsh/base";
import {
  formatToolCallDuration,
  formatToolCallExit,
  formatToolCallHits,
  formatToolCallRowCount,
  formatToolCallSqlCell,
  hasToolCallStructuredIO,
  normalizeToolCallLogs,
  resolveToolCallApprovalTitle,
  resolveToolCallBadgeTone,
  resolveToolCallCardCopy,
  resolveToolCallKindIcon,
  resolveToolCallRowCount,
  resolveToolCallStatusGlyph,
  resolveToolCallStatusLabel,
  safeToolCallHref,
  serializeToolCallIO,
  toolCallCardLook,
  toolCallHeaderAriaLabel,
  type ToneToolCallCardCopy,
  type ToneToolCallKind,
  type ToneToolCallStatus,
  type ToneToolSearchResult,
  type ToneToolSqlResult,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";
import { ToneAlert } from "./alert";
import { ToneApprovalCard } from "./approval-card";
import { ToneBadge } from "./badge";
import { ToneButton } from "./button";
import { ToneCopyButton } from "./copy-button";
import { ToneSpinner } from "./spinner";

export {
  TOOL_CALL_ACTION_GAP,
  TOOL_CALL_BODY_GAP,
  TOOL_CALL_BODY_PAD,
  TOOL_CALL_CELL_PAD_X,
  TOOL_CALL_CELL_PAD_Y,
  TOOL_CALL_CHEVRON_SIZE,
  TOOL_CALL_COL_MIN_WIDTH,
  TOOL_CALL_HEADER_GAP,
  TOOL_CALL_HEADER_LEFT_GAP,
  TOOL_CALL_HEADER_PAD_X,
  TOOL_CALL_HEADER_PAD_Y,
  TOOL_CALL_HEADER_RIGHT_GAP,
  TOOL_CALL_HEADER_TOUCH_MIN_HEIGHT,
  TOOL_CALL_IO_BLOCK_BASIS,
  TOOL_CALL_IO_BLOCK_GAP,
  TOOL_CALL_IO_CHEVRON_SIZE,
  TOOL_CALL_IO_CODE_MAX_HEIGHT,
  TOOL_CALL_IO_CODE_PAD,
  TOOL_CALL_IO_CONTENT_PAD,
  TOOL_CALL_IO_GRID_GAP,
  TOOL_CALL_IO_PAD_X,
  TOOL_CALL_IO_PAD_Y,
  TOOL_CALL_IO_TOGGLE_GAP,
  TOOL_CALL_JSON_MAX_CHARS,
  TOOL_CALL_KIND_ICON_SIZE,
  TOOL_CALL_LOG_LINE,
  TOOL_CALL_LOG_MAX_HEIGHT,
  TOOL_CALL_LOG_PAD_X,
  TOOL_CALL_LOG_PAD_Y,
  TOOL_CALL_PANEL_HEADER_PAD_X,
  TOOL_CALL_PANEL_HEADER_PAD_Y,
  TOOL_CALL_PANEL_RADIUS,
  TOOL_CALL_PROMPT_GAP,
  TOOL_CALL_SEARCH_ARROW_SIZE,
  TOOL_CALL_SEARCH_PAD_X,
  TOOL_CALL_SEARCH_PAD_Y,
  TOOL_CALL_SEARCH_RADIUS,
  TOOL_CALL_SEARCH_ROW_GAP,
  TOOL_CALL_SEARCH_ROW_PAD_X,
  TOOL_CALL_SEARCH_ROW_PAD_Y,
  TOOL_CALL_SEARCH_TOP_GAP,
  TOOL_CALL_SHOT_ARROW_SIZE,
  TOOL_CALL_SHOT_EMPTY_HEIGHT,
  TOOL_CALL_SHOT_IMAGE_HEIGHT,
  TOOL_CALL_SHOT_LINK_PAD,
  TOOL_CALL_SPINNER_SIZE,
  TOOL_CALL_SQL_FOOTER_PAD_Y,
  TOOL_CALL_SQL_LABEL_PAD_Y,
  TOOL_CALL_SQL_MAX_HEIGHT,
  TOOL_CALL_SQL_QUERY_MAX_HEIGHT,
  TOOL_CALL_SQL_QUERY_PAD_Y,
  TOOL_CALL_STATUS_ICON_SIZE,
  TOOL_CALL_TRAFFIC_DOT,
  TOOL_CALL_TRAFFIC_GAP,
  formatToolCallDuration,
  formatToolCallExit,
  formatToolCallHits,
  formatToolCallRowCount,
  formatToolCallSqlCell,
  hasToolCallStructuredIO,
  normalizeToolCallLogs,
  resolveToolCallApprovalTitle,
  resolveToolCallBadgeTone,
  resolveToolCallCardCopy,
  resolveToolCallKindIcon,
  resolveToolCallRowCount,
  resolveToolCallStatusGlyph,
  resolveToolCallStatusLabel,
  safeToolCallHref,
  safeToolCallJson,
  serializeToolCallIO,
  toolCallCardLook,
  toolCallHeaderAriaLabel,
} from "../looks";
export type {
  ToneToolCallBadgeTone,
  ToneToolCallCardCopy,
  ToneToolCallKind,
  ToneToolCallStatus,
  ToneToolCallStatusGlyph,
  ToneToolSearchResult,
  ToneToolSqlCell,
  ToneToolSqlResult,
  ToolCallCardLookOptions,
  ToolCallSerializedIO,
} from "../looks";

export interface ToneToolCallCardProps {
  /** Result layout: `generic` (default), `terminal`, `sql`, `search` or `screenshot`. */
  kind?: ToneToolCallKind;
  /** Invoked tool identifier rendered mono in the header. */
  toolName: string;
  /** Optional secondary title beside the tool name. */
  title?: string;
  /** Lifecycle status driving glyph, badge and available actions. */
  status: ToneToolCallStatus;
  /** Execution duration in ms (`84ms`, `1.20s`). */
  durationMs?: number;
  /** Terminal command (defaults to `toolName`). */
  command?: string;
  /** Terminal output: a string or lines joined with newlines. */
  logs?: string | ReadonlyArray<string>;
  /** Terminal exit code badge (`exit N`). */
  exitCode?: number;
  /** SQL query rendered above the result table. */
  query?: string;
  /** SQL result columns/rows and optional row count override. */
  sqlResult?: ToneToolSqlResult;
  /** Search query chip text. */
  searchQuery?: string;
  /** Search result entries. */
  searchResults?: ReadonlyArray<ToneToolSearchResult>;
  /** Screenshot page URL. */
  url?: string;
  /** Screenshot image source (data URI, asset or URL). */
  imageSrc?: string;
  /** Screenshot image alt / accessible label. */
  imageAlt?: string;
  /** Screenshot viewport label (e.g. `1440 × 900`). */
  viewportLabel?: string;
  /** Structured input payload (lazy JSON panel). */
  input?: unknown;
  /** Structured output payload (lazy JSON panel). */
  output?: unknown;
  /** Error text shown in a destructive alert. */
  error?: string;
  /** Optional approval prompt when `status === "awaiting_approval"`. */
  approvalReason?: string;
  onApprove?: () => void;
  onReject?: () => void;
  /** Cancel callback for `running` / `queued` calls. */
  onCancel?: () => void;
  /** Retry callback for `error` / `cancelled` calls. */
  onRetry?: () => void;
  /** Expand the body at first (default `true`). */
  defaultExpanded?: boolean;
  /** Controlled expanded state. */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Copy locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: string;
  /** Extra classes for the root panel. */
  className?: string;
  /** Extra classes for the root panel (alias of `className`). */
  class?: string;
  /** Root testID; slot suffixes listed in the API docs. */
  testID?: string;
  /** Extra root style merged last. */
  style?: ViewStyle;
}

/**
 * ToneToolCallCard: expandable tool-execution card with terminal, SQL,
 * search, screenshot and generic bodies, approval strip, actions, error
 * alert and lazy JSON input/output.
 */
export function ToneToolCallCard(props: ToneToolCallCardProps): JSX.Element {
  const kind = props.kind ?? "generic";
  const status = props.status;
  const internalExpanded = signal(props.defaultExpanded ?? true);
  const ioOpen = signal(false);
  const hoveredHeader = signal(false);
  const hoveredRow = signal<string | null>(null);
  const hoveredResult = signal<string | null>(null);
  const hoveredLink = signal<string | null>(null);
  const hoveredIo = signal(false);
  const hoveredShotLink = signal(false);

  const look = toolCallCardLook({ style: () => props.style });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedLocale = (): string => String(props.locale ?? nshLocale() ?? "en");
  const copy = (): ToneToolCallCardCopy => resolveToolCallCardCopy(resolvedLocale());
  const isExpanded = (): boolean => props.expanded ?? internalExpanded();
  const duration = () => formatToolCallDuration(props.durationMs);

  const toggleExpanded = () => {
    const next = !isExpanded();
    if (props.expanded === undefined) internalExpanded.set(next);
    props.onExpandedChange?.(next);
  };

  const renderStatusGlyph = (): JSX.Element | null => {
    switch (resolveToolCallStatusGlyph(status)) {
      case "spinner":
        return <ToneSpinner size={12} tone="muted" />;
      case "check":
        return (
          <ToneIcon
            name="check"
            size={13}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={look.statusIconTint(status)}
          />
        );
      case "warning":
        return (
          <ToneIcon
            name="triangle-alert"
            size={13}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={look.statusIconTint(status)}
          />
        );
      case "error":
        return (
          <ToneIcon
            name="circle-x"
            size={13}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={look.statusIconTint(status)}
          />
        );
      default:
        return (
          <ToneIcon
            name="clock"
            size={13}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={look.statusIconTint(status)}
          />
        );
    }
  };

  const renderTerminal = (): JSX.Element => {
    const logs = normalizeToolCallLogs(props.logs);
    const command = props.command ?? props.toolName;
    return (
      <View testID={base("terminal")} style={look.recessedPanelStyle}>
        <View testID={base("terminal-header")} style={look.panelHeaderStyle}>
          <View testID={base("terminal-cmd")} style={look.terminalCmdRowStyle}>
            <Text testID={base("terminal-prompt")} style={look.promptStyle}>
              $
            </Text>
            <Text testID={base("terminal-command")} style={look.commandStyle}>
              {command}
            </Text>
          </View>
          <View testID={base("terminal-actions")} style={look.panelHeaderRightStyle}>
            {props.exitCode !== undefined ? (
              <ToneBadge
                testID={base("exit-badge")}
                tone={props.exitCode === 0 ? "success" : "danger"}
                label={formatToolCallExit(props.exitCode)}
              />
            ) : null}
            {logs || props.command ? (
              <ToneCopyButton
                testID={base("copy")}
                text={logs || props.command || ""}
                label={copy().copy}
                copiedLabel={copy().copied}
                variant="ghost"
                size="sm"
              />
            ) : null}
          </View>
        </View>
        {logs ? (
          <Scroll testID={base("log-scroll")} style={look.logScrollStyle}>
            <Text testID={base("log")} style={look.logTextStyle}>
              {logs}
            </Text>
          </Scroll>
        ) : null}
      </View>
    );
  };

  const renderSql = (): JSX.Element => {
    const result: ToneToolSqlResult | undefined = props.sqlResult;
    return (
      <View testID={base("sql")} style={look.sqlWrapStyle}>
        {props.query ? (
          <View testID={base("sql-query-panel")} style={look.recessedPanelStyle}>
            <View testID={base("sql-query-header")} style={look.panelHeaderStyle}>
              <Text testID={base("sql-label")} style={look.sqlLabelStyle}>
                SQL
              </Text>
              <View style={look.panelHeaderRightStyle}>
                <ToneCopyButton
                  testID={base("sql-copy")}
                  text={props.query}
                  label={copy().copy}
                  copiedLabel={copy().copied}
                  variant="ghost"
                  size="sm"
                />
              </View>
            </View>
            <Scroll testID={base("sql-query-scroll")} style={look.sqlQueryScrollStyle}>
              <Text testID={base("sql-query")} style={look.sqlQueryTextStyle}>
                {props.query}
              </Text>
            </Scroll>
          </View>
        ) : null}
        {result && result.columns.length > 0 ? (
          <View testID={base("sql-table-panel")} style={look.panelStyle}>
            <Scroll testID={base("sql-table-scroll")} style={look.sqlTableScrollStyle}>
              <View testID={base("sql-table")} style={{ width: "100%", flexDirection: "column" }}>
                <View testID={base("sql-head")} style={look.sqlHeaderRowStyle}>
                  {result.columns.map((col, i) => (
                    <View style={look.sqlCellStyle}>
                      <Text testID={base(`sql-col-${i}`)} style={look.sqlHeaderCellStyle}>
                        {col}
                      </Text>
                    </View>
                  ))}
                </View>
                {result.rows.map((row, r) => {
                  const hovered = hoveredRow() === String(r);
                  return (
                    <View
                      testID={base(`sql-row-${r}`)}
                      style={look.sqlDataRowStyle(hovered)}
                      onMouseEnter={() => hoveredRow.set(String(r))}
                      onMouseLeave={() => {
                        if (hoveredRow() === String(r)) hoveredRow.set(null);
                      }}
                    >
                      {row.map((cell, c) => (
                        <View style={look.sqlCellStyle}>
                          <Text
                            testID={base(`sql-cell-${r}-${c}`)}
                            style={look.sqlCellTextStyle(cell === null)}
                          >
                            {formatToolCallSqlCell(cell)}
                          </Text>
                        </View>
                      ))}
                    </View>
                  );
                })}
              </View>
            </Scroll>
            <View testID={base("sql-footer")} style={look.sqlFooterStyle}>
              <Text testID={base("sql-rows")} style={look.sqlFooterTextStyle}>
                {formatToolCallRowCount(resolveToolCallRowCount(result), resolvedLocale())}
              </Text>
              <Text testID={base("sql-cols")} style={look.sqlFooterTextStyle}>
                {`${result.columns.length} cols`}
              </Text>
            </View>
          </View>
        ) : null}
      </View>
    );
  };

  const renderSearchResult = (res: ToneToolSearchResult, idx: number): JSX.Element => {
    const safeUrl = safeToolCallHref(res.url);
    const hovered = hoveredResult() === String(idx);
    const linkHovered = hoveredLink() === String(idx);
    return (
      <View>
        {idx > 0 ? (
          <View testID={base(`search-divider-${idx}`)} style={look.searchDividerStyle} />
        ) : null}
        <View
          testID={base(`search-result-${idx}`)}
          style={look.searchRowStyle(hovered)}
          onMouseEnter={() => hoveredResult.set(String(idx))}
          onMouseLeave={() => {
            if (hoveredResult() === String(idx)) hoveredResult.set(null);
          }}
        >
          <View testID={base(`search-top-${idx}`)} style={look.searchRowTopStyle}>
            {safeUrl ? (
              <Link
                testID={base(`search-title-${idx}`)}
                href={safeUrl}
                openWith="system"
                accessibilityLabel={res.title}
                style={look.searchLinkWrapStyle}
                focusVisibleStyle={look.searchLinkFocusVisibleStyle}
                onMouseEnter={() => hoveredLink.set(String(idx))}
                onMouseLeave={() => {
                  if (hoveredLink() === String(idx)) hoveredLink.set(null);
                }}
              >
                <Text style={look.searchLinkTextStyle(linkHovered)}>{res.title}</Text>
              </Link>
            ) : (
              <Text testID={base(`search-title-${idx}`)} style={look.searchTitleStyle}>
                {res.title}
              </Text>
            )}
            {safeUrl ? (
              <View
                testID={base(`search-arrow-${idx}`)}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={look.searchArrowWrapStyle}
              >
                <ToneIcon
                  name="arrow-up-right"
                  size={12}
                  strokeWidth={TONE_ICON_STROKE}
                  absoluteStrokeWidth
                  tint={look.searchArrowTint}
                />
              </View>
            ) : null}
          </View>
          {res.domain ? (
            <Text testID={base(`search-domain-${idx}`)} style={look.searchDomainStyle}>
              {res.domain}
            </Text>
          ) : null}
          {res.snippet ? (
            <Text testID={base(`search-snippet-${idx}`)} style={look.searchSnippetStyle}>
              {res.snippet}
            </Text>
          ) : null}
        </View>
      </View>
    );
  };

  const renderSearch = (): JSX.Element => {
    const results = props.searchResults;
    return (
      <View testID={base("search")} style={look.searchWrapStyle}>
        {props.searchQuery ? (
          <View testID={base("search-query")} style={look.searchQueryRowStyle}>
            <Text testID={base("search-query-text")} style={look.searchQueryTextStyle}>
              {`“${props.searchQuery}”`}
            </Text>
            {results ? (
              <Text testID={base("search-hits")} style={look.searchHitsStyle}>
                {formatToolCallHits(results.length, resolvedLocale())}
              </Text>
            ) : null}
          </View>
        ) : null}
        {results && results.length > 0 ? (
          <View testID={base("search-results")} style={look.searchListStyle}>
            {results.map((res, idx) => renderSearchResult(res, idx))}
          </View>
        ) : null}
      </View>
    );
  };

  const renderScreenshot = (): JSX.Element => {
    const safeUrl = safeToolCallHref(props.url);
    const shotLinkHovered = hoveredShotLink();
    return (
      <View testID={base("screenshot")} style={look.recessedPanelStyle}>
        <View testID={base("screenshot-header")} style={look.panelHeaderStyle}>
          <View testID={base("screenshot-url-row")} style={look.urlRowStyle}>
            <View
              testID={base("screenshot-dots")}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={look.trafficLightsStyle}
            >
              <View style={look.trafficDotStyle} />
              <View style={look.trafficDotStyle} />
              <View style={look.trafficDotStyle} />
            </View>
            <Text testID={base("screenshot-url")} style={look.urlStyle}>
              {props.url ?? "about:blank"}
            </Text>
          </View>
          <View testID={base("screenshot-actions")} style={look.panelHeaderRightStyle}>
            {props.viewportLabel ? (
              <Text testID={base("screenshot-viewport")} style={look.viewportStyle}>
                {props.viewportLabel}
              </Text>
            ) : null}
            {safeUrl ? (
              <Link
                testID={base("screenshot-open")}
                href={safeUrl}
                openWith="system"
                accessibilityLabel={copy().openUrl}
                style={look.shotLinkStyle}
                hoverStyle={look.shotLinkHoverStyle}
                focusVisibleStyle={look.shotLinkFocusVisibleStyle}
                onMouseEnter={() => hoveredShotLink.set(true)}
                onMouseLeave={() => hoveredShotLink.set(false)}
              >
                <ToneIcon
                  name="arrow-up-right"
                  size={12}
                  strokeWidth={TONE_ICON_STROKE}
                  absoluteStrokeWidth
                  tint={look.shotLinkTint(shotLinkHovered)}
                />
              </Link>
            ) : null}
          </View>
        </View>
        {props.imageSrc ? (
          <Image
            testID={base("screenshot-image")}
            src={props.imageSrc}
            accessibilityLabel={props.imageAlt ?? props.title ?? props.toolName}
            style={look.screenshotImageStyle}
          />
        ) : (
          <View testID={base("screenshot-empty")} style={look.shotEmptyStyle}>
            <Text testID={base("screenshot-empty-text")} style={look.shotEmptyTextStyle}>
              {copy().waitingFrame}
            </Text>
          </View>
        )}
      </View>
    );
  };

  const renderIO = (): JSX.Element | null => {
    if (!hasToolCallStructuredIO(props.input, props.output)) return null;
    const open = ioOpen();
    const ioHovered = hoveredIo();
    const serialized = serializeToolCallIO(props.input, props.output, open);
    return (
      <View testID={base("io")} style={look.ioPanelStyle}>
        <View testID={base("io-header")} style={look.ioHeaderStyle}>
          <Button
            testID={base("io-toggle")}
            accessibilityLabel={copy().paramsTitle}
            expanded={open}
            style={look.ioToggleStyle}
            focusVisibleStyle={look.ioFocusVisibleStyle}
            onMouseEnter={() => hoveredIo.set(true)}
            onMouseLeave={() => hoveredIo.set(false)}
            onPress={() => ioOpen.set(!open)}
          >
            <View
              testID={base("io-chevron")}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={look.ioChevronStyle(open)}
            >
              <ToneIcon
                name="chevron-right"
                size={12}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={look.ioChevronTint}
              />
            </View>
            <Text testID={base("io-label")} style={look.ioLabelStyle(ioHovered)}>
              {copy().paramsTitle}
            </Text>
          </Button>
          {serialized ? (
            <ToneCopyButton
              testID={base("io-copy")}
              text={serialized.combined}
              label={copy().copyJson}
              copiedLabel={copy().copied}
              variant="ghost"
              size="sm"
            />
          ) : null}
        </View>
        {serialized ? (
          <View testID={base("io-content")} style={look.ioContentStyle}>
            {serialized.inputStr !== null ? (
              <View testID={base("io-input-block")} style={look.ioBlockStyle}>
                <Text testID={base("io-input-label")} style={look.ioBlockLabelStyle}>
                  {copy().input}
                </Text>
                <Scroll testID={base("io-input-scroll")} style={look.ioCodeScrollStyle}>
                  <Text testID={base("io-input")} style={look.ioCodeTextStyle}>
                    {serialized.inputStr}
                  </Text>
                </Scroll>
              </View>
            ) : null}
            {serialized.outputStr !== null ? (
              <View testID={base("io-output-block")} style={look.ioBlockStyle}>
                <Text testID={base("io-output-label")} style={look.ioBlockLabelStyle}>
                  {copy().output}
                </Text>
                <Scroll testID={base("io-output-scroll")} style={look.ioCodeScrollStyle}>
                  <Text testID={base("io-output")} style={look.ioCodeTextStyle}>
                    {serialized.outputStr}
                  </Text>
                </Scroll>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    );
  };

  const kindIcon = resolveToolCallKindIcon(kind);
  const canCancel = (status === "running" || status === "queued") && props.onCancel !== undefined;
  const canRetry = (status === "error" || status === "cancelled") && props.onRetry !== undefined;
  const showApproval =
    status === "awaiting_approval" &&
    (props.onApprove !== undefined || props.onReject !== undefined || props.approvalReason !== undefined);

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <Button
        testID={base("header")}
        accessibilityLabel={toolCallHeaderAriaLabel(
          props.toolName,
          status,
          { title: props.title, duration: duration() },
          resolvedLocale(),
        )}
        expanded={isExpanded()}
        style={look.headerButtonStyle(hoveredHeader())}
        focusVisibleStyle={look.headerFocusVisibleStyle}
        onMouseEnter={() => hoveredHeader.set(true)}
        onMouseLeave={() => hoveredHeader.set(false)}
        onPress={toggleExpanded}
      >
        <View testID={base("header-left")} style={look.headerLeftStyle}>
          <View
            testID={base("status-icon")}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={look.statusIconWrapStyle}
          >
            {renderStatusGlyph()}
          </View>
          <View
            testID={base("kind-icon")}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={look.kindIconWrapStyle}
          >
            <ToneIcon
              name={kindIcon}
              size={14}
              strokeWidth={TONE_ICON_STROKE}
              absoluteStrokeWidth
              tint={look.kindIconTint}
            />
          </View>
          <Text testID={base("tool-name")} style={look.toolNameStyle}>
            {props.toolName}
          </Text>
          {props.title ? (
            <Text testID={base("title")} style={look.titleStyle}>
              {props.title}
            </Text>
          ) : null}
        </View>
        <View testID={base("header-right")} style={look.headerRightStyle}>
          <ToneBadge
            testID={base("status-badge")}
            tone={resolveToolCallBadgeTone(status)}
            label={resolveToolCallStatusLabel(status, resolvedLocale())}
          />
          {duration() !== null ? (
            <Text testID={base("duration")} style={look.durationStyle}>
              {duration()}
            </Text>
          ) : null}
          <View
            testID={base("chevron")}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={look.chevronWrapStyle}
          >
            <View style={look.chevronStyle(isExpanded())}>
              <ToneIcon
                name="chevron-down"
                size={13}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={look.chevronTint}
              />
            </View>
          </View>
        </View>
      </Button>

      {isExpanded() ? (
        <View testID={base("body")} style={look.bodyStyle}>
          <View testID={base("content")} style={look.contentStyle}>
            {kind === "terminal" ? renderTerminal() : null}
            {kind === "sql" ? renderSql() : null}
            {kind === "search" ? renderSearch() : null}
            {kind === "screenshot" ? renderScreenshot() : null}

            {showApproval ? (
              <ToneApprovalCard
                testID={base("approval")}
                title={resolveToolCallApprovalTitle(props.approvalReason, resolvedLocale())}
                riskLevel="medium"
                status="pending"
                onApprove={props.onApprove}
                onReject={props.onReject ? () => props.onReject?.() : undefined}
                approveLabel={copy().approve}
                rejectLabel={copy().reject}
                locale={resolvedLocale()}
              />
            ) : null}

            {canCancel || canRetry ? (
              <View testID={base("actions")} style={look.actionRowStyle}>
                {canCancel ? (
                  <ToneButton
                    testID={base("cancel")}
                    variant="secondary"
                    size="sm"
                    icon="square"
                    label={copy().cancel}
                    onPress={() => props.onCancel?.()}
                  />
                ) : null}
                {canRetry ? (
                  <ToneButton
                    testID={base("retry")}
                    variant="secondary"
                    size="sm"
                    icon="refresh-cw"
                    label={copy().retry}
                    onPress={() => props.onRetry?.()}
                  />
                ) : null}
              </View>
            ) : null}

            {props.error ? (
              <ToneAlert testID={base("error")} tone="destructive" locale={resolvedLocale()}>
                <Text testID={base("error-text")} style={look.errorTextStyle}>
                  {props.error}
                </Text>
              </ToneAlert>
            ) : null}

            {renderIO()}
          </View>
        </View>
      ) : null}
    </View>
  );
}

export const ToolCallCard = ToneToolCallCard;
export type ToolCallCardProps = ToneToolCallCardProps;
export default ToneToolCallCard;
