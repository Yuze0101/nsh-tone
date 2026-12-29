import { expect, open, test } from "nsh/test";
import {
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
  toneColor,
} from "nsh-tone";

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

test("tool call card foundation: constants, copy, helpers, JSON serialization and look styles", () => {
  // Constants.
  expect(TOOL_CALL_HEADER_PAD_X).toBe(14);
  expect(TOOL_CALL_HEADER_PAD_Y).toBe(10);
  expect(TOOL_CALL_HEADER_GAP).toBe(12);
  expect(TOOL_CALL_HEADER_LEFT_GAP).toBe(8);
  expect(TOOL_CALL_STATUS_ICON_SIZE).toBe(13);
  expect(TOOL_CALL_KIND_ICON_SIZE).toBe(14);
  expect(TOOL_CALL_SPINNER_SIZE).toBe(12);
  expect(TOOL_CALL_HEADER_RIGHT_GAP).toBe(8);
  expect(TOOL_CALL_CHEVRON_SIZE).toBe(13);
  expect(TOOL_CALL_HEADER_TOUCH_MIN_HEIGHT).toBe(44);
  expect(TOOL_CALL_BODY_PAD).toBe(14);
  expect(TOOL_CALL_BODY_GAP).toBe(12);
  expect(TOOL_CALL_PANEL_RADIUS).toBe(16);
  expect(TOOL_CALL_PANEL_HEADER_PAD_X).toBe(12);
  expect(TOOL_CALL_PANEL_HEADER_PAD_Y).toBe(6);
  expect(TOOL_CALL_PROMPT_GAP).toBe(6);
  expect(TOOL_CALL_LOG_MAX_HEIGHT).toBe(208);
  expect(TOOL_CALL_LOG_PAD_X).toBe(12);
  expect(TOOL_CALL_LOG_PAD_Y).toBe(10);
  expect(TOOL_CALL_LOG_LINE).toBe(20);
  expect(TOOL_CALL_SQL_QUERY_MAX_HEIGHT).toBe(144);
  expect(TOOL_CALL_SQL_QUERY_PAD_Y).toBe(8);
  expect(TOOL_CALL_SQL_LABEL_PAD_Y).toBe(4);
  expect(TOOL_CALL_CELL_PAD_X).toBe(12);
  expect(TOOL_CALL_CELL_PAD_Y).toBe(6);
  expect(TOOL_CALL_SQL_MAX_HEIGHT).toBe(208);
  expect(TOOL_CALL_COL_MIN_WIDTH).toBe(80);
  expect(TOOL_CALL_SQL_FOOTER_PAD_Y).toBe(4);
  expect(TOOL_CALL_SEARCH_PAD_X).toBe(10);
  expect(TOOL_CALL_SEARCH_PAD_Y).toBe(6);
  expect(TOOL_CALL_SEARCH_RADIUS).toBe(16);
  expect(TOOL_CALL_SEARCH_ROW_PAD_X).toBe(12);
  expect(TOOL_CALL_SEARCH_ROW_PAD_Y).toBe(8);
  expect(TOOL_CALL_SEARCH_ROW_GAP).toBe(2);
  expect(TOOL_CALL_SEARCH_TOP_GAP).toBe(8);
  expect(TOOL_CALL_SEARCH_ARROW_SIZE).toBe(12);
  expect(TOOL_CALL_TRAFFIC_DOT).toBe(8);
  expect(TOOL_CALL_TRAFFIC_GAP).toBe(4);
  expect(TOOL_CALL_SHOT_EMPTY_HEIGHT).toBe(128);
  expect(TOOL_CALL_SHOT_IMAGE_HEIGHT).toBe(240);
  expect(TOOL_CALL_SHOT_LINK_PAD).toBe(2);
  expect(TOOL_CALL_SHOT_ARROW_SIZE).toBe(12);
  expect(TOOL_CALL_ACTION_GAP).toBe(8);
  expect(TOOL_CALL_IO_PAD_X).toBe(12);
  expect(TOOL_CALL_IO_PAD_Y).toBe(6);
  expect(TOOL_CALL_IO_CHEVRON_SIZE).toBe(12);
  expect(TOOL_CALL_IO_TOGGLE_GAP).toBe(6);
  expect(TOOL_CALL_IO_CONTENT_PAD).toBe(10);
  expect(TOOL_CALL_IO_GRID_GAP).toBe(8);
  expect(TOOL_CALL_IO_BLOCK_GAP).toBe(4);
  expect(TOOL_CALL_IO_BLOCK_BASIS).toBe(200);
  expect(TOOL_CALL_IO_CODE_PAD).toBe(8);
  expect(TOOL_CALL_IO_CODE_MAX_HEIGHT).toBe(144);
  expect(TOOL_CALL_JSON_MAX_CHARS).toBe(64_000);

  // Copy.
  expect(resolveToolCallCardCopy()).toEqual({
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
  });
  expect(resolveToolCallCardCopy("zh")).toEqual({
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
  });
  expect(resolveToolCallCardCopy("zh-CN").retry).toBe("重试");

  // Status labels, tones and glyphs.
  expect(resolveToolCallStatusLabel("queued")).toBe("Queued");
  expect(resolveToolCallStatusLabel("running")).toBe("Running");
  expect(resolveToolCallStatusLabel("awaiting_approval")).toBe("Needs approval");
  expect(resolveToolCallStatusLabel("success")).toBe("Done");
  expect(resolveToolCallStatusLabel("error")).toBe("Error");
  expect(resolveToolCallStatusLabel("cancelled")).toBe("Cancelled");
  expect(resolveToolCallStatusLabel("success", "zh")).toBe("完成");
  expect(resolveToolCallStatusLabel("running", "zh")).toBe("运行中");
  expect(resolveToolCallStatusLabel("awaiting_approval", "zh")).toBe("待审批");
  expect(resolveToolCallStatusLabel("queued", "zh")).toBe("排队中");
  expect(resolveToolCallStatusLabel("error", "zh")).toBe("失败");
  expect(resolveToolCallStatusLabel("cancelled", "zh")).toBe("已中止");
  expect(resolveToolCallBadgeTone("success")).toBe("success");
  expect(resolveToolCallBadgeTone("error")).toBe("danger");
  expect(resolveToolCallBadgeTone("awaiting_approval")).toBe("warning");
  expect(resolveToolCallBadgeTone("running")).toBe("accent");
  expect(resolveToolCallBadgeTone("queued")).toBe("neutral");
  expect(resolveToolCallBadgeTone("cancelled")).toBe("neutral");
  expect(resolveToolCallStatusGlyph("running")).toBe("spinner");
  expect(resolveToolCallStatusGlyph("success")).toBe("check");
  expect(resolveToolCallStatusGlyph("awaiting_approval")).toBe("warning");
  expect(resolveToolCallStatusGlyph("error")).toBe("error");
  expect(resolveToolCallStatusGlyph("queued")).toBe("clock");
  expect(resolveToolCallStatusGlyph("cancelled")).toBe("clock");

  // Kind icons.
  expect(resolveToolCallKindIcon("terminal")).toBe("terminal");
  expect(resolveToolCallKindIcon("sql")).toBe("database");
  expect(resolveToolCallKindIcon("search")).toBe("search");
  expect(resolveToolCallKindIcon("screenshot")).toBe("globe");
  expect(resolveToolCallKindIcon("generic")).toBe("wrench");

  // Duration, exit, logs, row counts and SQL cells.
  expect(formatToolCallDuration(undefined)).toBeNull();
  expect(formatToolCallDuration(Number.NaN)).toBeNull();
  expect(formatToolCallDuration(84)).toBe("84ms");
  expect(formatToolCallDuration(84.6)).toBe("85ms");
  expect(formatToolCallDuration(999)).toBe("999ms");
  expect(formatToolCallDuration(1000)).toBe("1.00s");
  expect(formatToolCallDuration(1234)).toBe("1.23s");
  expect(formatToolCallDuration(0)).toBe("0ms");
  expect(formatToolCallExit(0)).toBe("exit 0");
  expect(formatToolCallExit(2)).toBe("exit 2");
  expect(normalizeToolCallLogs(undefined)).toBe("");
  expect(normalizeToolCallLogs("")).toBe("");
  expect(normalizeToolCallLogs("a\nb")).toBe("a\nb");
  expect(normalizeToolCallLogs(["a", "b", "c"])).toBe("a\nb\nc");
  expect(formatToolCallRowCount(3, "en")).toBe("3 rows");
  expect(formatToolCallRowCount(3, "zh")).toBe("返回 3 行");
  expect(formatToolCallHits(4, "en")).toBe("4 hits");
  expect(formatToolCallHits(4, "zh")).toBe("4 条结果");
  expect(resolveToolCallRowCount({ columns: ["a"], rows: [[1], [2]] })).toBe(2);
  expect(resolveToolCallRowCount({ columns: ["a"], rows: [[1]], rowCount: 9 })).toBe(9);
  expect(resolveToolCallRowCount({ columns: ["a"], rows: [[1]], rowCount: 0 })).toBe(0);
  expect(formatToolCallSqlCell(null)).toBe("NULL");
  expect(formatToolCallSqlCell(214)).toBe("214");
  expect(formatToolCallSqlCell("0.08%")).toBe("0.08%");
  expect(formatToolCallSqlCell(true)).toBe("true");
  expect(formatToolCallSqlCell(false)).toBe("false");

  // Structured IO and safe JSON.
  expect(hasToolCallStructuredIO(undefined, undefined)).toBe(false);
  expect(hasToolCallStructuredIO(0, undefined)).toBe(true);
  expect(hasToolCallStructuredIO(undefined, null)).toBe(true);
  expect(safeToolCallJson({ a: 1 })).toBe('{\n  "a": 1\n}');
  expect(safeToolCallJson(undefined)).toBe("undefined");
  expect(safeToolCallJson(10n)).toBe('"10n"');
  const cyclic: Record<string, unknown> = { a: 1 };
  cyclic.self = cyclic;
  expect(safeToolCallJson(cyclic)).toBe('{\n  "a": 1,\n  "self": "[Circular]"\n}');
  const truncated = safeToolCallJson({ text: "abcdefghij" }, 12);
  expect(truncated.startsWith('{\n  "text')).toBe(true);
  expect(truncated).toContain("… [truncated ");
  expect(truncated).toContain(" chars]");
  expect(serializeToolCallIO({ a: 1 }, { b: 2 }, false)).toBeNull();
  expect(serializeToolCallIO(undefined, undefined, true)).toBeNull();
  const io = serializeToolCallIO({ a: 1 }, { b: 2 }, true)!;
  expect(io.inputStr).toBe('{\n  "a": 1\n}');
  expect(io.outputStr).toBe('{\n  "b": 2\n}');
  expect(io.combined).toBe('{\n  "input": {\n    "a": 1\n  },\n  "output": {\n    "b": 2\n  }\n}');
  const onlyInput = serializeToolCallIO({ a: 1 }, undefined, true)!;
  expect(onlyInput.inputStr).toBe('{\n  "a": 1\n}');
  expect(onlyInput.outputStr).toBeNull();

  // Approval title, safe hrefs and header aria labels.
  expect(resolveToolCallApprovalTitle(undefined, "en")).toBe(
    "This tool call requires approval before execution.",
  );
  expect(resolveToolCallApprovalTitle(undefined, "zh")).toBe("此工具调用需要人工确认后执行。");
  expect(resolveToolCallApprovalTitle("Ship it", "zh")).toBe("Ship it");
  expect(safeToolCallHref("https://tonenote.app/docs")).toBe("https://tonenote.app/docs");
  expect(safeToolCallHref("http://example.com")).toBe("http://example.com");
  expect(safeToolCallHref("mailto:a@b.co")).toBe("mailto:a@b.co");
  expect(safeToolCallHref("/relative/path")).toBe("/relative/path");
  expect(safeToolCallHref("javascript:alert(1)")).toBeUndefined();
  expect(safeToolCallHref("data:text/html,x")).toBeUndefined();
  expect(safeToolCallHref("//evil.example")).toBeUndefined();
  expect(safeToolCallHref(undefined)).toBeUndefined();
  expect(toolCallHeaderAriaLabel("run_command", "success", { title: "Verify", duration: "612ms" }, "en")).toBe(
    "Done: run_command — Verify 612ms",
  );
  expect(toolCallHeaderAriaLabel("render_pdf", "queued", { duration: "0ms" }, "en")).toBe(
    "Queued: render_pdf 0ms",
  );
  expect(toolCallHeaderAriaLabel("run_command", "success", {}, "zh")).toBe("完成: run_command");

  // Look styles (light tokens).
  const look = toolCallCardLook({ style: { marginTop: 2 } });
  const root = rec(look.rootStyle);
  expect(root.width).toBe("100%");
  expect(root.flexDirection).toBe("column");
  expect(root.minWidth).toBe(0);
  expect(root.borderRadius).toBe(22);
  expect(root.borderWidth).toBe(1);
  expect(root.borderColor).toBe("#e8e8ebff");
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.overflow).toBe("hidden");
  expect(root.marginTop).toBe(2);
  const header = rec(look.headerButtonStyle(false));
  expect(header.width).toBe("100%");
  expect(header.flexDirection).toBe("row");
  expect(header.alignItems).toBe("center");
  expect(header.justifyContent).toBe("space-between");
  expect(header.gap).toBe(12);
  expect(header.backgroundColor).toBe("#fafafaff");
  expect(header.paddingHorizontal).toBe(14);
  expect(header.paddingVertical).toBe(10);
  expect([44, undefined]).toContain(header.minHeight);
  expect(header.transitionProperty).toBe("background-color");
  expect(rec(look.headerButtonStyle(true)).backgroundColor).toBe("#09090b0a");
  expect(String(rec(look.headerFocusVisibleStyle).boxShadow)).toContain("0 0");
  const headerLeft = rec(look.headerLeftStyle);
  expect(headerLeft.flexDirection).toBe("row");
  expect(headerLeft.alignItems).toBe("center");
  expect(headerLeft.gap).toBe(8);
  expect(headerLeft.flexGrow).toBe(1);
  expect(headerLeft.flexShrink).toBe(1);
  expect(headerLeft.minWidth).toBe(0);
  expect(rec(look.statusIconWrapStyle).width).toBe(13);
  expect(rec(look.statusIconWrapStyle).height).toBe(13);
  expect(rec(look.statusIconWrapStyle).flexShrink).toBe(0);
  expect(rec(look.kindIconWrapStyle).width).toBe(14);
  expect(rec(look.kindIconWrapStyle).height).toBe(14);
  expect(rec(look.kindIconWrapStyle).flexShrink).toBe(0);
  const toolName = rec(look.toolNameStyle);
  expect(toolName.fontFamily).toContain("ui-monospace");
  expect(toolName.fontSize).toBe(14);
  expect(toolName.lineHeight).toBe(21);
  expect(toolName.fontWeight).toBe(600);
  expect(toolName.color).toBe("#09090bff");
  expect(toolName.flexShrink).toBe(1);
  expect(toolName.minWidth).toBe(0);
  expect(toolName.numberOfLines).toBe(1);
  expect(toolName.textOverflow).toBe("ellipsis");
  const title = rec(look.titleStyle);
  expect(title.fontSize).toBe(13);
  expect(title.lineHeight).toBe(19.5);
  expect(title.color).toBe("#4c4c52ff");
  expect(title.numberOfLines).toBe(1);
  expect(title.textOverflow).toBe("ellipsis");
  const headerRight = rec(look.headerRightStyle);
  expect(headerRight.flexDirection).toBe("row");
  expect(headerRight.alignItems).toBe("center");
  expect(headerRight.gap).toBe(8);
  expect(headerRight.flexShrink).toBe(0);
  const duration = rec(look.durationStyle);
  expect(duration.fontFamily).toContain("ui-monospace");
  expect(duration.fontSize).toBe(13);
  expect(duration.lineHeight).toBe(19.5);
  expect(duration.fontVariant).toEqual(["tabular-nums"]);
  expect(duration.color).toBe("#4c4c52ff");
  expect(duration.flexShrink).toBe(0);
  expect(rec(look.chevronWrapStyle).width).toBe(13);
  expect(rec(look.chevronWrapStyle).height).toBe(13);
  const chevronOff = rec(look.chevronStyle(false));
  expect(chevronOff.transform).toBe("rotate(0deg)");
  expect(chevronOff.transformOrigin).toBe("center center");
  expect(chevronOff.transitionProperty).toBe("transform");
  expect(rec(look.chevronStyle(true)).transform).toBe("rotate(180deg)");
  expect(look.chevronTint).toBe("#5e5e65ff");
  expect(look.statusIconTint("success")).toBe("#323236ff");
  expect(look.statusIconTint("awaiting_approval")).toBe(toneColor("tone-warning"));
  expect(look.statusIconTint("error")).toBe(toneColor("tone-danger"));
  expect(look.statusIconTint("running")).toBe("#4c4c52ff");
  expect(look.statusIconTint("queued")).toBe("#5e5e65ff");
  expect(look.statusIconTint("cancelled")).toBe("#5e5e65ff");
  expect(look.kindIconTint).toBe("#4c4c52ff");
  expect(rec(look.bodyStyle).borderTopWidth).toBe(1);
  expect(rec(look.bodyStyle).borderTopColor).toBe("#09090b0e");
  const content = rec(look.contentStyle);
  expect(content.padding).toBe(14);
  expect(content.gap).toBe(12);
  expect(content.flexDirection).toBe("column");
  expect(content.minWidth).toBe(0);
  const panel = rec(look.panelStyle);
  expect(panel.borderRadius).toBe(16);
  expect(panel.borderWidth).toBe(1);
  expect(panel.borderColor).toBe("#e8e8ebff");
  expect(panel.overflow).toBe("hidden");
  const recessed = rec(look.recessedPanelStyle);
  expect(recessed.backgroundColor).toBe("#f4f4f5ff");
  expect(recessed.borderRadius).toBe(16);
  const panelHeader = rec(look.panelHeaderStyle);
  expect(panelHeader.flexDirection).toBe("row");
  expect(panelHeader.alignItems).toBe("center");
  expect(panelHeader.justifyContent).toBe("space-between");
  expect(panelHeader.gap).toBe(8);
  expect(panelHeader.borderBottomWidth).toBe(1);
  expect(panelHeader.borderBottomColor).toBe("#09090b0e");
  expect(panelHeader.backgroundColor).toBe("#fafafaff");
  expect(panelHeader.paddingHorizontal).toBe(12);
  expect(panelHeader.paddingVertical).toBe(6);
  const cmdRow = rec(look.terminalCmdRowStyle);
  expect(cmdRow.flexDirection).toBe("row");
  expect(cmdRow.alignItems).toBe("center");
  expect(cmdRow.gap).toBe(6);
  expect(cmdRow.flexGrow).toBe(1);
  expect(cmdRow.flexShrink).toBe(1);
  expect(cmdRow.minWidth).toBe(0);
  const prompt = rec(look.promptStyle);
  expect(prompt.fontFamily).toContain("ui-monospace");
  expect(prompt.fontSize).toBe(13);
  expect(prompt.lineHeight).toBe(19.5);
  expect(prompt.color).toBe("#5e5e65ff");
  const command = rec(look.commandStyle);
  expect(command.fontFamily).toContain("ui-monospace");
  expect(command.fontSize).toBe(13);
  expect(command.lineHeight).toBe(19.5);
  expect(command.color).toBe("#09090bff");
  expect(command.flexShrink).toBe(1);
  expect(command.minWidth).toBe(0);
  expect(command.numberOfLines).toBe(1);
  expect(command.textOverflow).toBe("ellipsis");
  const panelRight = rec(look.panelHeaderRightStyle);
  expect(panelRight.flexDirection).toBe("row");
  expect(panelRight.alignItems).toBe("center");
  expect(panelRight.gap).toBe(6);
  expect(panelRight.flexShrink).toBe(0);
  expect(rec(look.logScrollStyle).maxHeight).toBe(208);
  expect(rec(look.logScrollStyle).width).toBe("100%");
  const logText = rec(look.logTextStyle);
  expect(logText.fontFamily).toContain("ui-monospace");
  expect(logText.fontSize).toBe(13);
  expect(logText.lineHeight).toBe(20);
  expect(logText.color).toBe("#323236ff");
  expect(logText.paddingHorizontal).toBe(12);
  expect(logText.paddingVertical).toBe(10);
  const sqlWrap = rec(look.sqlWrapStyle);
  expect(sqlWrap.flexDirection).toBe("column");
  expect(sqlWrap.gap).toBe(10);
  const searchWrap = rec(look.searchWrapStyle);
  expect(searchWrap.flexDirection).toBe("column");
  expect(searchWrap.gap).toBe(8);
  const sqlLabel = rec(look.sqlLabelStyle);
  expect(sqlLabel.fontFamily).toContain("ui-monospace");
  expect(sqlLabel.fontSize).toBe(13);
  expect(sqlLabel.fontWeight).toBe(600);
  expect(sqlLabel.color).toBe("#5e5e65ff");
  expect(rec(look.sqlQueryScrollStyle).maxHeight).toBe(144);
  const sqlQuery = rec(look.sqlQueryTextStyle);
  expect(sqlQuery.fontFamily).toContain("ui-monospace");
  expect(sqlQuery.fontSize).toBe(13);
  expect(sqlQuery.lineHeight).toBe(19.5);
  expect(sqlQuery.color).toBe("#09090bff");
  expect(sqlQuery.paddingHorizontal).toBe(12);
  expect(sqlQuery.paddingVertical).toBe(8);
  expect(rec(look.sqlTableScrollStyle).maxHeight).toBe(208);
  const sqlHead = rec(look.sqlHeaderRowStyle);
  expect(sqlHead.flexDirection).toBe("row");
  expect(sqlHead.borderBottomWidth).toBe(1);
  expect(sqlHead.borderBottomColor).toBe("#e8e8ebff");
  expect(sqlHead.backgroundColor).toBe("#fafafaff");
  const sqlRow = rec(look.sqlDataRowStyle(false));
  expect(sqlRow.flexDirection).toBe("row");
  expect(sqlRow.borderTopWidth).toBe(1);
  expect(sqlRow.borderTopColor).toBe("#09090b0e");
  expect(sqlRow.backgroundColor).toBe(toneColor("transparent"));
  expect(sqlRow.transitionProperty).toBe("background-color");
  expect(rec(look.sqlDataRowStyle(true)).backgroundColor).toBe("#09090b0a");
  const cell = rec(look.sqlCellStyle);
  expect(cell.flexGrow).toBe(1);
  expect(cell.flexBasis).toBe(0);
  expect(cell.minWidth).toBe(80);
  expect(cell.paddingHorizontal).toBe(12);
  expect(cell.paddingVertical).toBe(6);
  const headCell = rec(look.sqlHeaderCellStyle);
  expect(headCell.fontFamily).toContain("ui-monospace");
  expect(headCell.fontSize).toBe(13);
  expect(headCell.fontWeight).toBe(600);
  expect(headCell.color).toBe("#323236ff");
  expect(headCell.numberOfLines).toBe(1);
  expect(rec(look.sqlCellTextStyle(false)).color).toBe("#09090bff");
  expect(rec(look.sqlCellTextStyle(false)).fontVariant).toEqual(["tabular-nums"]);
  expect(rec(look.sqlCellTextStyle(true)).color).toBe("#5e5e65ff");
  const sqlFooter = rec(look.sqlFooterStyle);
  expect(sqlFooter.flexDirection).toBe("row");
  expect(sqlFooter.alignItems).toBe("center");
  expect(sqlFooter.justifyContent).toBe("space-between");
  expect(sqlFooter.borderTopWidth).toBe(1);
  expect(sqlFooter.borderTopColor).toBe("#09090b0e");
  expect(sqlFooter.backgroundColor).toBe("#fafafaff");
  expect(sqlFooter.paddingHorizontal).toBe(12);
  expect(sqlFooter.paddingVertical).toBe(4);
  const footerText = rec(look.sqlFooterTextStyle);
  expect(footerText.fontSize).toBe(13);
  expect(footerText.lineHeight).toBe(19.5);
  expect(footerText.fontVariant).toEqual(["tabular-nums"]);
  expect(footerText.color).toBe("#5e5e65ff");
  const searchQueryRow = rec(look.searchQueryRowStyle);
  expect(searchQueryRow.flexDirection).toBe("row");
  expect(searchQueryRow.alignItems).toBe("center");
  expect(searchQueryRow.justifyContent).toBe("space-between");
  expect(searchQueryRow.gap).toBe(8);
  expect(searchQueryRow.borderRadius).toBe(10);
  expect(searchQueryRow.backgroundColor).toBe("#fafafaff");
  expect(searchQueryRow.paddingHorizontal).toBe(10);
  expect(searchQueryRow.paddingVertical).toBe(6);
  const searchQueryText = rec(look.searchQueryTextStyle);
  expect(searchQueryText.fontSize).toBe(14);
  expect(searchQueryText.lineHeight).toBe(21);
  expect(searchQueryText.fontWeight).toBe(500);
  expect(searchQueryText.color).toBe("#09090bff");
  expect(searchQueryText.numberOfLines).toBe(1);
  expect(searchQueryText.textOverflow).toBe("ellipsis");
  const hits = rec(look.searchHitsStyle);
  expect(hits.fontFamily).toContain("ui-monospace");
  expect(hits.fontSize).toBe(13);
  expect(hits.fontVariant).toEqual(["tabular-nums"]);
  expect(hits.color).toBe("#5e5e65ff");
  expect(hits.flexShrink).toBe(0);
  const searchList = rec(look.searchListStyle);
  expect(searchList.borderRadius).toBe(16);
  expect(searchList.borderWidth).toBe(1);
  expect(searchList.borderColor).toBe("#e8e8ebff");
  expect(searchList.overflow).toBe("hidden");
  const searchRow = rec(look.searchRowStyle(false));
  expect(searchRow.gap).toBe(2);
  expect(searchRow.paddingHorizontal).toBe(12);
  expect(searchRow.paddingVertical).toBe(8);
  expect(searchRow.backgroundColor).toBe(toneColor("transparent"));
  expect(searchRow.transitionProperty).toBe("background-color");
  expect(rec(look.searchRowStyle(true)).backgroundColor).toBe("#09090b0a");
  expect(rec(look.searchDividerStyle).borderTopColor).toBe("#09090b0e");
  const searchTop = rec(look.searchRowTopStyle);
  expect(searchTop.flexDirection).toBe("row");
  expect(searchTop.alignItems).toBe("center");
  expect(searchTop.justifyContent).toBe("space-between");
  expect(searchTop.gap).toBe(8);
  const searchTitle = rec(look.searchTitleStyle);
  expect(searchTitle.fontSize).toBe(14);
  expect(searchTitle.fontWeight).toBe(600);
  expect(searchTitle.color).toBe("#09090bff");
  expect(searchTitle.numberOfLines).toBe(1);
  const linkWrap = rec(look.searchLinkWrapStyle);
  expect(linkWrap.flexShrink).toBe(1);
  expect(linkWrap.minWidth).toBe(0);
  expect(linkWrap.alignSelf).toBe("flex-start");
  const linkText = rec(look.searchLinkTextStyle(false));
  expect(linkText.fontSize).toBe(14);
  expect(linkText.fontWeight).toBe(600);
  expect(linkText.color).toBe(toneColor("tone-accent-ink"));
  expect(linkText.textDecorationLine).toBe("none");
  expect(rec(look.searchLinkTextStyle(true)).textDecorationLine).toBe("underline");
  expect(String(rec(look.searchLinkFocusVisibleStyle).boxShadow)).toContain("0 0");
  expect(rec(look.searchArrowWrapStyle).width).toBe(12);
  expect(rec(look.searchArrowWrapStyle).height).toBe(12);
  expect(look.searchArrowTint).toBe("#5e5e65ff");
  const domain = rec(look.searchDomainStyle);
  expect(domain.fontFamily).toContain("ui-monospace");
  expect(domain.fontSize).toBe(13);
  expect(domain.color).toBe("#5e5e65ff");
  const snippet = rec(look.searchSnippetStyle);
  expect(snippet.fontSize).toBe(14);
  expect(snippet.lineHeight).toBe(23);
  expect(snippet.color).toBe("#4c4c52ff");
  expect(snippet.numberOfLines).toBe(2);
  expect(rec(look.trafficLightsStyle).gap).toBe(4);
  expect(rec(look.trafficLightsStyle).flexDirection).toBe("row");
  const dot = rec(look.trafficDotStyle);
  expect(dot.width).toBe(8);
  expect(dot.height).toBe(8);
  expect(dot.borderRadius).toBe(4);
  expect(dot.backgroundColor).toBe("#d4d4d8ff");
  const urlRow = rec(look.urlRowStyle);
  expect(urlRow.flexDirection).toBe("row");
  expect(urlRow.gap).toBe(8);
  expect(urlRow.minWidth).toBe(0);
  const urlStyle = rec(look.urlStyle);
  expect(urlStyle.fontFamily).toContain("ui-monospace");
  expect(urlStyle.fontSize).toBe(13);
  expect(urlStyle.color).toBe("#323236ff");
  expect(urlStyle.numberOfLines).toBe(1);
  const viewport = rec(look.viewportStyle);
  expect(viewport.fontFamily).toContain("ui-monospace");
  expect(viewport.fontSize).toBe(13);
  expect(viewport.fontVariant).toEqual(["tabular-nums"]);
  expect(viewport.color).toBe("#5e5e65ff");
  const shotLink = rec(look.shotLinkStyle);
  expect(shotLink.alignItems).toBe("center");
  expect(shotLink.justifyContent).toBe("center");
  expect(shotLink.borderRadius).toBe(6);
  expect(shotLink.padding).toBe(2);
  expect(shotLink.transitionProperty).toBe("background-color");
  expect(rec(look.shotLinkHoverStyle).backgroundColor).toBe("#09090b0a");
  expect(String(rec(look.shotLinkFocusVisibleStyle).boxShadow)).toContain("0 0");
  expect(look.shotLinkTint(false)).toBe("#4c4c52ff");
  expect(look.shotLinkTint(true)).toBe("#09090bff");
  expect(rec(look.shotEmptyStyle).height).toBe(128);
  expect(rec(look.shotEmptyStyle).alignItems).toBe("center");
  expect(rec(look.shotEmptyStyle).justifyContent).toBe("center");
  expect(rec(look.shotEmptyTextStyle).color).toBe("#5e5e65ff");
  const image = rec(look.screenshotImageStyle);
  expect(image.width).toBe("100%");
  expect(image.height).toBe(240);
  expect(image.objectFit).toBe("cover");
  expect(image.objectPosition).toBe("top");
  const actionRow = rec(look.actionRowStyle);
  expect(actionRow.flexDirection).toBe("row");
  expect(actionRow.flexWrap).toBe("wrap");
  expect(actionRow.justifyContent).toBe("flex-end");
  expect(actionRow.gap).toBe(8);
  const errorText = rec(look.errorTextStyle);
  expect(errorText.fontFamily).toContain("ui-monospace");
  expect(errorText.fontSize).toBe(14);
  expect(errorText.lineHeight).toBe(23);
  expect(errorText.color).toBe("#323236ff");
  const ioPanel = rec(look.ioPanelStyle);
  expect(ioPanel.borderRadius).toBe(16);
  expect(ioPanel.backgroundColor).toBe("#fafafaff");
  expect(ioPanel.overflow).toBe("hidden");
  const ioHeader = rec(look.ioHeaderStyle);
  expect(ioHeader.flexDirection).toBe("row");
  expect(ioHeader.alignItems).toBe("center");
  expect(ioHeader.justifyContent).toBe("space-between");
  expect(ioHeader.gap).toBe(8);
  expect(ioHeader.paddingHorizontal).toBe(12);
  expect(ioHeader.paddingVertical).toBe(6);
  const ioToggle = rec(look.ioToggleStyle);
  expect(ioToggle.flexDirection).toBe("row");
  expect(ioToggle.alignItems).toBe("center");
  expect(ioToggle.gap).toBe(6);
  expect(ioToggle.backgroundColor).toBe(toneColor("transparent"));
  expect(ioToggle.padding).toBe(0);
  expect(String(rec(look.ioFocusVisibleStyle).boxShadow)).toContain("0 0");
  const ioChevron = rec(look.ioChevronStyle(false));
  expect(ioChevron.transform).toBe("rotate(0deg)");
  expect(ioChevron.transformOrigin).toBe("center center");
  expect(ioChevron.transitionProperty).toBe("transform");
  expect(rec(look.ioChevronStyle(true)).transform).toBe("rotate(90deg)");
  const ioLabel = rec(look.ioLabelStyle(false));
  expect(ioLabel.fontSize).toBe(13);
  expect(ioLabel.lineHeight).toBe(19.5);
  expect(ioLabel.fontWeight).toBe(600);
  expect(ioLabel.color).toBe("#4c4c52ff");
  expect(rec(look.ioLabelStyle(true)).color).toBe("#09090bff");
  expect(look.ioChevronTint).toBe("#4c4c52ff");
  const ioContent = rec(look.ioContentStyle);
  expect(ioContent.flexDirection).toBe("row");
  expect(ioContent.flexWrap).toBe("wrap");
  expect(ioContent.gap).toBe(8);
  expect(ioContent.borderTopWidth).toBe(1);
  expect(ioContent.borderTopColor).toBe("#09090b0e");
  expect(ioContent.padding).toBe(10);
  const ioBlock = rec(look.ioBlockStyle);
  expect(ioBlock.flexGrow).toBe(1);
  expect(ioBlock.flexShrink).toBe(1);
  expect(ioBlock.flexBasis).toBe(200);
  expect(ioBlock.gap).toBe(4);
  expect(ioBlock.minWidth).toBe(0);
  const ioBlockLabel = rec(look.ioBlockLabelStyle);
  expect(ioBlockLabel.fontSize).toBe(13);
  expect(ioBlockLabel.fontWeight).toBe(500);
  expect(ioBlockLabel.color).toBe("#5e5e65ff");
  const ioScroll = rec(look.ioCodeScrollStyle);
  expect(ioScroll.maxHeight).toBe(144);
  expect(ioScroll.borderRadius).toBe(10);
  expect(ioScroll.backgroundColor).toBe("#ffffffff");
  expect(ioScroll.width).toBe("100%");
  const ioCode = rec(look.ioCodeTextStyle);
  expect(ioCode.fontFamily).toContain("ui-monospace");
  expect(ioCode.fontSize).toBe(13);
  expect(ioCode.lineHeight).toBe(19.5);
  expect(ioCode.color).toBe("#323236ff");
  expect(ioCode.padding).toBe(8);
  expect(look.ink).toBe("#09090bff");
  expect(look.mutedInk).toBe("#4c4c52ff");
  expect(look.faintInk).toBe("#5e5e65ff");
});

test("tool call card static: terminal, SQL and search layouts", async () => {
  const app = await open("./entries/tool-call-card.tsx", {
    colorScheme: "light",
    width: 800,
    height: 5200,
    platform: "linux",
  });
  await app.waitFor("id:tc-main-header", { timeout: 3000 });
  await app.wait(400);

  // Terminal success card.
  expect(b(app.layout("id:tc-main"))).toEqual([16, 16, 640, 196]);
  expect(b(app.layout("id:tc-main-header"))).toEqual([17, 17, 638, 42]);
  expect(b(app.layout("id:tc-main-header-left"))).toEqual([31, 28, 488, 21]);
  expect(b(app.layout("id:tc-main-status-icon"))).toEqual([31, 32, 13, 13]);
  expect(b(app.layout("id:tc-main-kind-icon"))).toEqual([52, 31, 14, 14]);
  expect(b(app.layout("id:tc-main-tool-name"))).toEqual([74, 28, 85, 21]);
  expect(b(app.layout("id:tc-main-title"))).toEqual([167, 28, 208, 20]);
  expect(b(app.layout("id:tc-main-header-right"))).toEqual([531, 27, 110, 22]);
  expect(b(app.layout("id:tc-main-status-badge"))).toEqual([531, 27, 45, 22]);
  expect(b(app.layout("id:tc-main-duration"))).toEqual([584, 28, 36, 20]);
  expect(b(app.layout("id:tc-main-chevron"))).toEqual([628, 32, 13, 13]);
  expect(b(app.layout("id:tc-main-body"))).toEqual([17, 59, 638, 152]);
  expect(b(app.layout("id:tc-main-content"))).toEqual([17, 60, 638, 151]);
  expect(b(app.layout("id:tc-main-terminal"))).toEqual([31, 74, 610, 123]);
  expect(b(app.layout("id:tc-main-terminal-header"))).toEqual([32, 75, 608, 41]);
  expect(b(app.layout("id:tc-main-terminal-cmd"))).toEqual([44, 85, 437, 20]);
  expect(b(app.layout("id:tc-main-terminal-prompt"))).toEqual([44, 85, 8, 20]);
  expect(b(app.layout("id:tc-main-terminal-command"))).toEqual([58, 85, 244, 20]);
  expect(b(app.layout("id:tc-main-terminal-actions"))).toEqual([489, 81, 139, 28]);
  expect(b(app.layout("id:tc-main-exit-badge"))).toEqual([489, 81, 58, 22]);
  expect(b(app.layout("id:tc-main-copy"))).toEqual([553, 81, 75, 28]);
  expect(b(app.layout("id:tc-main-log-scroll"))).toEqual([32, 116, 608, 80]);
  expect(b(app.layout("id:tc-main-log"))).toEqual([32, 116, 608, 80]);
  expect(app.texts("id:tc-main-tool-name")).toEqual(["run_command"]);
  expect(app.texts("id:tc-main-title")).toEqual(["Verify handbook-v3 link graph"]);
  expect(app.texts("id:tc-main-status-badge")).toEqual(["Done"]);
  expect(app.texts("id:tc-main-duration")).toEqual(["612ms"]);
  expect(app.texts("id:tc-main-terminal-prompt")).toEqual(["$"]);
  expect(app.texts("id:tc-main-terminal-command")).toEqual(["tonenote audit --space handbook-v3"]);
  expect(app.texts("id:tc-main-exit-badge")).toEqual(["exit 0"]);
  expect(app.texts("id:tc-main-log")).toEqual([
    "✓ Loaded 148 markdown documents from spaces/handbook-v3\n✓ Verified 412 internal cross-references within 37 ms P95\n✓ All bilingual glossary entries match glossary.json",
  ]);
  expect(app.accessibility("id:tc-main-header")!.label).toBe(
    "Done: run_command — Verify handbook-v3 link graph 612ms",
  );
  expect(app.accessibility("id:tc-main-header")!.expanded).toBe(true);
  expect(app.accessibility("id:tc-main-copy")!.label).toBe("Copy");
  const rootStyle = app.viewStyle("id:tc-main")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(rootStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(rootStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.viewStyle("id:tc-main-header")!.backgroundColor).toBe("#fafafaff");
  const bodyStyle = app.viewStyle("id:tc-main-body")!;
  expect(bodyStyle.borderWidths).toEqual([1, 0, 0, 0]);
  expect(bodyStyle.borderColors![0]).toBe("#09090b0e");
  const terminalStyle = app.viewStyle("id:tc-main-terminal")!;
  expect(terminalStyle.backgroundColor).toBe("#f4f4f5ff");
  expect(terminalStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(terminalStyle.borderWidths).toEqual([1, 1, 1, 1]);
  const termHeader = app.viewStyle("id:tc-main-terminal-header")!;
  expect(termHeader.backgroundColor).toBe("#fafafaff");
  expect(termHeader.borderWidths).toEqual([0, 0, 1, 0]);
  expect(termHeader.borderColors![2]).toBe("#09090b0e");
  const exitBadge = app.viewStyle("id:tc-main-exit-badge")!;
  expect(exitBadge.backgroundColor).toBe("#156f571f");
  expect(exitBadge.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(spa(app, "tc-main-tool-name")).toEqual(["#09090bff", 14, 600, 21]);
  expect(spa(app, "tc-main-title")).toEqual(["#4c4c52ff", 13, 400, 19.5]);
  expect(spa(app, "tc-main-duration")).toEqual(["#4c4c52ff", 13, 400, 19.5]);
  expect(spa(app, "tc-main-terminal-prompt")).toEqual(["#5e5e65ff", 13, 400, 19.5]);
  expect(spa(app, "tc-main-terminal-command")).toEqual(["#09090bff", 13, 400, 19.5]);
  expect(spa(app, "tc-main-log")).toEqual(["#323236ff", 13, 400, 20]);

  // SQL card.
  expect(b(app.layout("id:tc-sql"))).toEqual([16, 228, 640, 322]);
  expect(b(app.layout("id:tc-sql-header"))).toEqual([17, 229, 638, 42]);
  expect(b(app.layout("id:tc-sql-body"))).toEqual([17, 271, 638, 278]);
  expect(b(app.layout("id:tc-sql-content"))).toEqual([17, 272, 638, 277]);
  expect(b(app.layout("id:tc-sql-sql"))).toEqual([31, 286, 610, 249]);
  expect(b(app.layout("id:tc-sql-sql-query-panel"))).toEqual([31, 286, 610, 79]);
  expect(b(app.layout("id:tc-sql-sql-query-header"))).toEqual([32, 287, 608, 41]);
  expect(b(app.layout("id:tc-sql-sql-label"))).toEqual([44, 297, 22, 20]);
  expect(b(app.layout("id:tc-sql-sql-copy"))).toEqual([553, 293, 75, 28]);
  expect(b(app.layout("id:tc-sql-sql-query-scroll"))).toEqual([32, 328, 608, 36]);
  expect(b(app.layout("id:tc-sql-sql-query"))).toEqual([32, 328, 608, 36]);
  expect(b(app.layout("id:tc-sql-sql-table-panel"))).toEqual([31, 375, 610, 160]);
  expect(b(app.layout("id:tc-sql-sql-table-scroll"))).toEqual([32, 376, 608, 130]);
  expect(b(app.layout("id:tc-sql-sql-table"))).toEqual([32, 376, 608, 130]);
  expect(b(app.layout("id:tc-sql-sql-head"))).toEqual([32, 376, 608, 32]);
  expect(b(app.layout("id:tc-sql-sql-col-0"))).toEqual([44, 382, 179, 19]);
  expect(b(app.layout("id:tc-sql-sql-col-1"))).toEqual([247, 382, 178, 19]);
  expect(b(app.layout("id:tc-sql-sql-col-2"))).toEqual([449, 382, 179, 19]);
  expect(b(app.layout("id:tc-sql-sql-row-0"))).toEqual([32, 408, 608, 33]);
  expect(b(app.layout("id:tc-sql-sql-row-1"))).toEqual([32, 441, 608, 32]);
  expect(b(app.layout("id:tc-sql-sql-row-2"))).toEqual([32, 473, 608, 33]);
  expect(b(app.layout("id:tc-sql-sql-cell-0-0"))).toEqual([44, 415, 179, 20]);
  expect(b(app.layout("id:tc-sql-sql-cell-0-1"))).toEqual([247, 415, 178, 20]);
  expect(b(app.layout("id:tc-sql-sql-cell-2-2"))).toEqual([449, 480, 179, 20]);
  expect(b(app.layout("id:tc-sql-sql-footer"))).toEqual([32, 506, 608, 28]);
  expect(b(app.layout("id:tc-sql-sql-rows"))).toEqual([44, 511, 43, 19]);
  expect(b(app.layout("id:tc-sql-sql-cols"))).toEqual([585, 511, 43, 19]);
  expect(app.texts("id:tc-sql-sql-label")).toEqual(["SQL"]);
  expect(app.texts("id:tc-sql-sql-query")).toEqual([
    "SELECT route, p95_ms, error_rate FROM docs_metrics ORDER BY p95_ms DESC LIMIT 3;",
  ]);
  expect(app.texts("id:tc-sql-sql-col-0")).toEqual(["route"]);
  expect(app.texts("id:tc-sql-sql-col-1")).toEqual(["p95_ms"]);
  expect(app.texts("id:tc-sql-sql-col-2")).toEqual(["error_rate"]);
  expect(app.texts("id:tc-sql-sql-cell-0-0")).toEqual(["/v1/reports/2026-q3/export"]);
  expect(app.texts("id:tc-sql-sql-cell-0-1")).toEqual(["214"]);
  expect(app.texts("id:tc-sql-sql-cell-2-2")).toEqual(["NULL"]);
  expect(app.texts("id:tc-sql-sql-rows")).toEqual(["3 rows"]);
  expect(app.texts("id:tc-sql-sql-cols")).toEqual(["3 cols"]);
  expect(app.viewStyle("id:tc-sql-sql-query-panel")!.backgroundColor).toBe("#f4f4f5ff");
  expect(app.viewStyle("id:tc-sql-sql-query-panel")!.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.viewStyle("id:tc-sql-sql-table-panel")!.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.viewStyle("id:tc-sql-sql-head")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:tc-sql-sql-head")!.borderColors![2]).toBe("#e8e8ebff");
  const row0Style = app.viewStyle("id:tc-sql-sql-row-0")!;
  expect(row0Style.borderColors![0]).toBe("#09090b0e");
  expect(row0Style.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:tc-sql-sql-footer")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:tc-sql-sql-footer")!.borderColors![0]).toBe("#09090b0e");
  expect(spa(app, "tc-sql-sql-label")).toEqual(["#5e5e65ff", 13, 600, 19.5]);
  expect(spa(app, "tc-sql-sql-query")).toEqual(["#09090bff", 13, 400, 19.5]);
  expect(spa(app, "tc-sql-sql-col-0")).toEqual(["#323236ff", 13, 600, 19.5]);
  expect(spa(app, "tc-sql-sql-rows")).toEqual(["#5e5e65ff", 13, 400, 19.5]);
  expect(spa(app, "tc-sql-sql-cell-2-2")).toEqual(["#5e5e65ff", 13, 400, 19.5]);

  // Search card.
  expect(b(app.layout("id:tc-search"))).toEqual([16, 566, 640, 499]);
  expect(b(app.layout("id:tc-search-header"))).toEqual([17, 567, 638, 42]);
  expect(b(app.layout("id:tc-search-body"))).toEqual([17, 609, 638, 455]);
  expect(b(app.layout("id:tc-search-content"))).toEqual([17, 610, 638, 454]);
  expect(b(app.layout("id:tc-search-search"))).toEqual([31, 624, 610, 426]);
  expect(b(app.layout("id:tc-search-search-query"))).toEqual([31, 624, 610, 33]);
  expect(b(app.layout("id:tc-search-search-query-text"))).toEqual([41, 630, 293, 21]);
  expect(b(app.layout("id:tc-search-search-hits"))).toEqual([588, 631, 43, 19]);
  expect(b(app.layout("id:tc-search-search-results"))).toEqual([31, 665, 610, 385]);
  expect(b(app.layout("id:tc-search-search-result-0"))).toEqual([32, 666, 608, 107]);
  expect(b(app.layout("id:tc-search-search-top-0"))).toEqual([44, 674, 584, 21]);
  expect(b(app.layout("id:tc-search-search-title-0"))).toEqual([44, 674, 224, 21]);
  expect(b(app.layout("id:tc-search-search-arrow-0"))).toEqual([616, 679, 12, 12]);
  expect(b(app.layout("id:tc-search-search-domain-0"))).toEqual([44, 697, 584, 20]);
  expect(b(app.layout("id:tc-search-search-snippet-0"))).toEqual([44, 719, 584, 46]);
  expect(b(app.layout("id:tc-search-search-divider-1"))).toEqual([32, 773, 608, 1]);
  expect(b(app.layout("id:tc-search-search-result-1"))).toEqual([32, 774, 608, 83]);
  expect(b(app.layout("id:tc-search-search-result-2"))).toEqual([32, 858, 608, 107]);
  expect(b(app.layout("id:tc-search-search-title-2"))).toEqual([44, 866, 147, 21]);
  expect(app.layout("id:tc-search-search-arrow-2")).toBeNull();
  expect(b(app.layout("id:tc-search-search-result-3"))).toEqual([32, 966, 608, 83]);
  expect(b(app.layout("id:tc-search-search-title-3"))).toEqual([44, 974, 108, 21]);
  expect(app.texts("id:tc-search-search-query-text")).toEqual(["“keyset cursor reconnect debounce 90s”"]);
  expect(app.texts("id:tc-search-search-hits")).toEqual(["4 hits"]);
  expect(app.texts("id:tc-search-search-title-0")).toEqual(["Doc Sync Spec v3.4 — ToneNote"]);
  expect(app.texts("id:tc-search-search-title-2")).toEqual(["Unsafe Link Example"]);
  expect(app.texts("id:tc-search-search-title-3")).toEqual(["No Link Result"]);
  expect(app.texts("id:tc-search-search-domain-0")).toEqual(["tonenote.app"]);
  expect(app.texts("id:tc-search-search-snippet-0")).toEqual([
    "List endpoints return opaque keyset cursors capped at 100 rows and sorted by updated_at desc.",
  ]);
  expect(app.accessibility("id:tc-search-search-title-0")!.role).toBe("link");
  expect(app.accessibility("id:tc-search-search-title-0")!.label).toBe("Doc Sync Spec v3.4 — ToneNote");
  expect(app.accessibility("id:tc-search-search-title-2")!.role).not.toBe("link");
  expect(app.viewStyle("id:tc-search-search-query")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:tc-search-search-query")!.cornerRadii).toEqual([10, 10, 10, 10]);
  const searchListStyle = app.viewStyle("id:tc-search-search-results")!;
  expect(searchListStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(searchListStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.viewStyle("id:tc-search-search-divider-1")!.borderColors![0]).toBe("#09090b0e");
  expect(spa(app, "tc-search-search-hits")).toEqual(["#5e5e65ff", 13, 400, 19.5]);
  expect(spa(app, "tc-search-search-title-0")).toEqual(["#09090bff", 14, 600, 21]);
  expect(spa(app, "tc-search-search-snippet-0")).toEqual(["#4c4c52ff", 14, 400, 23]);
});

test("tool call card static: screenshot, generic IO, approval, error, cancelled, queued, controlled and zh", async () => {
  const app = await open("./entries/tool-call-card.tsx", {
    colorScheme: "light",
    width: 800,
    height: 5200,
    platform: "linux",
  });
  await app.waitFor("id:tc-shot-header", { timeout: 3000 });
  await app.wait(400);

  // Screenshot with image.
  expect(b(app.layout("id:tc-shot"))).toEqual([16, 1081, 640, 348]);
  expect(b(app.layout("id:tc-shot-header"))).toEqual([17, 1082, 638, 42]);
  expect(b(app.layout("id:tc-shot-body"))).toEqual([17, 1124, 638, 304]);
  expect(b(app.layout("id:tc-shot-screenshot"))).toEqual([31, 1139, 610, 275]);
  expect(b(app.layout("id:tc-shot-screenshot-header"))).toEqual([32, 1140, 608, 33]);
  expect(b(app.layout("id:tc-shot-screenshot-url-row"))).toEqual([44, 1146, 482, 20]);
  expect(b(app.layout("id:tc-shot-screenshot-dots"))).toEqual([44, 1152, 32, 8]);
  expect(b(app.layout("id:tc-shot-screenshot-url"))).toEqual([84, 1146, 229, 20]);
  expect(b(app.layout("id:tc-shot-screenshot-actions"))).toEqual([534, 1146, 94, 20]);
  expect(b(app.layout("id:tc-shot-screenshot-viewport"))).toEqual([534, 1146, 72, 20]);
  expect(b(app.layout("id:tc-shot-screenshot-open"))).toEqual([612, 1148, 16, 16]);
  expect(b(app.layout("id:tc-shot-screenshot-image"))).toEqual([32, 1173, 608, 240]);
  expect(app.layout("id:tc-shot-screenshot-empty")).toBeNull();
  expect(app.texts("id:tc-shot-screenshot-url")).toEqual(["https://tonenote.app/handbook/v3"]);
  expect(app.texts("id:tc-shot-screenshot-viewport")).toEqual(["1440 × 900"]);
  expect(app.accessibility("id:tc-shot-screenshot-open")!.label).toBe("Open URL");
  expect(app.accessibility("id:tc-shot-screenshot-open")!.role).toBe("link");
  expect(app.accessibility("id:tc-shot-screenshot-image")!.label).toBe(
    "ToneNote handbook screenshot preview",
  );
  expect(app.viewStyle("id:tc-shot-screenshot")!.backgroundColor).toBe("#f4f4f5ff");
  expect(app.viewStyle("id:tc-shot-screenshot")!.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.viewStyle("id:tc-shot-screenshot-header")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:tc-shot-screenshot-header")!.borderColors![2]).toBe("#09090b0e");
  expect(app.viewStyle("id:tc-shot-screenshot-open")!.cornerRadii).toEqual([6, 6, 6, 6]);

  // Screenshot running without an image: waiting frame + Cancel action.
  expect(b(app.layout("id:tc-shot-waiting"))).toEqual([16, 1445, 640, 275]);
  expect(b(app.layout("id:tc-shot-waiting-header"))).toEqual([17, 1446, 638, 42]);
  expect(b(app.layout("id:tc-shot-waiting-status-badge"))).toEqual([555, 1456, 65, 22]);
  expect(b(app.layout("id:tc-shot-waiting-screenshot-url"))).toEqual([84, 1510, 79, 19]);
  expect(b(app.layout("id:tc-shot-waiting-screenshot-empty"))).toEqual([32, 1536, 608, 128]);
  expect(b(app.layout("id:tc-shot-waiting-screenshot-empty-text"))).toEqual([243, 1590, 186, 20]);
  expect(b(app.layout("id:tc-shot-waiting-actions"))).toEqual([31, 1677, 610, 28]);
  expect(b(app.layout("id:tc-shot-waiting-cancel"))).toEqual([552, 1677, 89, 28]);
  expect(app.texts("id:tc-shot-waiting-status-badge")).toEqual(["Running"]);
  expect(app.texts("id:tc-shot-waiting-screenshot-url")).toEqual(["about:blank"]);
  expect(app.texts("id:tc-shot-waiting-screenshot-empty-text")).toEqual(["Waiting for browser frame…"]);
  expect(app.texts("id:tc-shot-waiting-cancel")).toEqual(["Cancel"]);
  expect(app.accessibility("id:tc-shot-waiting-header")!.label).toBe(
    "Running: browser_capture",
  );

  // Generic card with lazy JSON IO (collapsed).
  expect(b(app.layout("id:tc-generic"))).toEqual([16, 1736, 640, 105]);
  expect(b(app.layout("id:tc-generic-header"))).toEqual([17, 1737, 638, 42]);
  expect(b(app.layout("id:tc-generic-body"))).toEqual([17, 1779, 638, 61]);
  expect(b(app.layout("id:tc-generic-content"))).toEqual([17, 1780, 638, 60]);
  expect(b(app.layout("id:tc-generic-io"))).toEqual([31, 1794, 610, 32]);
  expect(b(app.layout("id:tc-generic-io-header"))).toEqual([31, 1794, 610, 32]);
  expect(b(app.layout("id:tc-generic-io-toggle"))).toEqual([43, 1800, 204, 20]);
  expect(b(app.layout("id:tc-generic-io-chevron"))).toEqual([43, 1804, 12, 12]);
  expect(b(app.layout("id:tc-generic-io-label"))).toEqual([61, 1800, 186, 20]);
  expect(app.layout("id:tc-generic-io-copy")).toBeNull();
  expect(app.layout("id:tc-generic-io-content")).toBeNull();
  expect(app.texts("id:tc-generic-io-label")).toEqual(["Parameters / Output (JSON)"]);
  expect(app.accessibility("id:tc-generic-io-toggle")!.label).toBe("Parameters / Output (JSON)");
  expect(app.accessibility("id:tc-generic-io-toggle")!.expanded).toBe(false);
  expect(app.viewStyle("id:tc-generic-io")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:tc-generic-io")!.cornerRadii).toEqual([16, 16, 16, 16]);

  // Approval card (default reason) and custom reason.
  expect(b(app.layout("id:tc-approval"))).toEqual([16, 1857, 640, 179]);
  expect(b(app.layout("id:tc-approval-header"))).toEqual([17, 1858, 638, 42]);
  expect(b(app.layout("id:tc-approval-status-badge"))).toEqual([472, 1868, 111, 22]);
  expect(b(app.layout("id:tc-approval-body"))).toEqual([17, 1900, 638, 135]);
  expect(b(app.layout("id:tc-approval-content"))).toEqual([17, 1901, 638, 134]);
  expect(b(app.layout("id:tc-approval-approval"))).toEqual([31, 1915, 610, 106]);
  expect(b(app.layout("id:tc-approval-custom"))).toEqual([16, 2052, 640, 180]);
  expect(b(app.layout("id:tc-approval-custom-approval"))).toEqual([31, 2110, 610, 107]);
  expect(app.texts("id:tc-approval-status-badge")).toEqual(["Needs approval"]);
  expect(app.texts("id:tc-approval-approval-title")).toEqual([
    "This tool call requires approval before execution.",
  ]);
  expect(app.texts("id:tc-approval-approval-approve")).toEqual(["Approve"]);
  expect(app.texts("id:tc-approval-approval-decline")).toEqual(["Reject"]);
  expect(app.texts("id:tc-approval-custom-approval-title")).toEqual([
    "Deploys to production require sign-off.",
  ]);
  expect(app.texts("id:tc-approval-custom-approval-decline")).toEqual(["Reject"]);
  expect(app.viewStyle("id:tc-approval-status-badge")!.backgroundColor).toBe("#8a4f001f");

  // Error card: 1.20s duration, exit badge, error alert and Retry action.
  expect(b(app.layout("id:tc-error"))).toEqual([16, 2248, 640, 158]);
  expect(b(app.layout("id:tc-error-status-badge"))).toEqual([525, 2259, 51, 22]);
  expect(b(app.layout("id:tc-error-duration"))).toEqual([584, 2260, 36, 19]);
  expect(b(app.layout("id:tc-error-actions"))).toEqual([31, 2306, 610, 28]);
  expect(b(app.layout("id:tc-error-retry"))).toEqual([559, 2306, 82, 28]);
  expect(b(app.layout("id:tc-error-error"))).toEqual([31, 2346, 610, 45]);
  expect(app.texts("id:tc-error-status-badge")).toEqual(["Error"]);
  expect(app.texts("id:tc-error-duration")).toEqual(["1.20s"]);
  expect(app.texts("id:tc-error-error-text")).toEqual(["Command failed with exit code 2"]);
  expect(app.texts("id:tc-error-retry")).toEqual(["Retry"]);
  expect(app.viewStyle("id:tc-error-error")!.borderColors).toEqual([
    "#f4d1d2ff",
    "#f4d1d2ff",
    "#f4d1d2ff",
    "#f4d1d2ff",
  ]);
  expect(app.accessibility("id:tc-error-error")!.role).toBe("alert");
  expect(spa(app, "tc-error-error-text")).toEqual(["#323236ff", 14, 400, 23]);

  // Cancelled terminal card: neutral badge, no copy/log, Retry action.
  expect(b(app.layout("id:tc-cancelled"))).toEqual([16, 2422, 640, 147]);
  expect(b(app.layout("id:tc-cancelled-status-badge"))).toEqual([542, 2433, 78, 22]);
  expect(b(app.layout("id:tc-cancelled-actions"))).toEqual([31, 2526, 610, 28]);
  expect(b(app.layout("id:tc-cancelled-retry"))).toEqual([559, 2526, 82, 28]);
  expect(app.layout("id:tc-cancelled-terminal-copy")).toBeNull();
  expect(app.layout("id:tc-cancelled-terminal-log-scroll")).toBeNull();
  expect(app.texts("id:tc-cancelled-status-badge")).toEqual(["Cancelled"]);
  expect(app.texts("id:tc-cancelled-terminal-command")).toEqual(["run_command"]);
  expect(app.viewStyle("id:tc-cancelled-status-badge")!.backgroundColor).toBe("#09090b0b");
  expect(app.viewStyle("id:tc-cancelled-status-badge")!.borderColors).toEqual([
    "#e8e8ebff",
    "#e8e8ebff",
    "#e8e8ebff",
    "#e8e8ebff",
  ]);

  // Queued collapsed card: 0ms duration, neutral badge, body hidden until pressed.
  expect(b(app.layout("id:tc-queued"))).toEqual([16, 2585, 640, 44]);
  expect(b(app.layout("id:tc-queued-header"))).toEqual([17, 2586, 638, 42]);
  expect(b(app.layout("id:tc-queued-status-badge"))).toEqual([532, 2596, 58, 22]);
  expect(b(app.layout("id:tc-queued-duration"))).toEqual([598, 2597, 22, 20]);
  expect(app.layout("id:tc-queued-body")).toBeNull();
  expect(app.texts("id:tc-queued-status-badge")).toEqual(["Queued"]);
  expect(app.texts("id:tc-queued-duration")).toEqual(["0ms"]);
  expect(app.accessibility("id:tc-queued-header")!.label).toBe("Queued: render_pdf 0ms");
  expect(app.accessibility("id:tc-queued-header")!.expanded).toBe(false);

  // Controlled collapsed card.
  expect(b(app.layout("id:tc-ctl"))).toEqual([16, 2645, 640, 44]);
  expect(b(app.layout("id:tc-ctl-header"))).toEqual([17, 2646, 638, 42]);
  expect(app.layout("id:tc-ctl-body")).toBeNull();
  expect(app.accessibility("id:tc-ctl-header")!.expanded).toBe(false);

  // zh cards: labels, approval copy, IO copy.
  expect(app.texts("id:tc-zh-status-badge")).toEqual(["运行中"]);
  expect(app.accessibility("id:tc-zh-copy")!.label).toBe("复制");
  expect(app.texts("id:tc-zh-cancel")).toEqual(["中止调用"]);
  expect(app.texts("id:tc-zh-approval-status-badge")).toEqual(["待审批"]);
  expect(app.texts("id:tc-zh-approval-approval-title")).toEqual(["此工具调用需要人工确认后执行。"]);
  expect(app.texts("id:tc-zh-approval-approval-approve")).toEqual(["批准执行"]);
  expect(app.texts("id:tc-zh-approval-approval-decline")).toEqual(["拒绝"]);
  expect(app.texts("id:tc-zh-approval-io-label")).toEqual(["入参 / 出参 (JSON)"]);
  expect(app.accessibility("id:tc-zh-approval-io-toggle")!.label).toBe("入参 / 出参 (JSON)");
});

test("tool call card interactions: collapse, copy, row hover, search hover, lazy JSON, approval, retry, cancel and controlled expand", async () => {
  const app = await open("./entries/tool-call-card.tsx", {
    colorScheme: "light",
    width: 800,
    height: 5200,
    platform: "linux",
  });
  await app.waitFor("id:tc-main-header", { timeout: 3000 });
  await app.wait(400);

  // Header disclosure collapses and re-expands, logging onExpandedChange.
  await app.press("id:tc-main-header");
  await app.waitUntil(() => !app.shows("id:tc-main-body"), { timeout: 2000 });
  expect(app.accessibility("id:tc-main-header")!.expanded).toBe(false);
  expect(b(app.layout("id:tc-main"))).toEqual([16, 16, 640, 44]);
  expect(b(app.layout("id:tc-main-header"))).toEqual([17, 17, 638, 42]);
  expect(app.texts("id:tc-log")).toEqual(["cancel:0|retry:0|approve:0|reject:0|expand:main:false|ctl:false"]);
  await app.press("id:tc-main-header");
  await app.waitUntil(() => app.shows("id:tc-main-body"), { timeout: 2000 });
  expect(app.accessibility("id:tc-main-header")!.expanded).toBe(true);
  expect(app.texts("id:tc-log")).toEqual(["cancel:0|retry:0|approve:0|reject:0|expand:main:true|ctl:false"]);

  // Terminal copy label flips.
  await app.press("id:tc-main-copy");
  await app.waitUntil(() => app.texts("id:tc-main-copy")[0] === "Copied", { timeout: 2000 });

  // SQL row hover paints hover fill; SQL copy flips.
  await app.hover("id:tc-sql-sql-row-1");
  await app.waitUntil(() => app.viewStyle("id:tc-sql-sql-row-1")?.backgroundColor === "#09090b0a", {
    timeout: 2000,
  });
  expect(app.viewStyle("id:tc-sql-sql-row-1")!.borderColors![0]).toBe("#09090b0e");
  await app.press("id:tc-sql-sql-copy");
  await app.waitUntil(() => app.texts("id:tc-sql-sql-copy")[0] === "Copied", { timeout: 2000 });

  // Search result row hover paints hover fill.
  await app.hover("id:tc-search-search-result-0");
  await app.waitUntil(
    () => app.viewStyle("id:tc-search-search-result-0")?.backgroundColor === "#09090b0a",
    { timeout: 2000 },
  );

  // Lazy JSON: opens with Copy JSON, two side-by-side blocks and pretty JSON; closes cleanly.
  await app.press("id:tc-generic-io-toggle");
  await app.waitUntil(() => app.shows("id:tc-generic-io-content"), { timeout: 2000 });
  await app.wait(150);
  expect(app.accessibility("id:tc-generic-io-toggle")!.expanded).toBe(true);
  expect(b(app.layout("id:tc-generic-io-content"))).toEqual([31, 1834, 610, 158]);
  expect(b(app.layout("id:tc-generic-io-input-block"))).toEqual([41, 1845, 291, 137]);
  expect(b(app.layout("id:tc-generic-io-output-block"))).toEqual([340, 1845, 291, 137]);
  expect(b(app.layout("id:tc-generic-io-copy"))).toEqual([518, 1800, 111, 28]);
  expect(b(app.layout("id:tc-generic"))).toEqual([16, 1736, 640, 271]);
  expect(app.texts("id:tc-generic-io-input-label")).toEqual(["Input"]);
  expect(app.texts("id:tc-generic-io-output-label")).toEqual(["Output"]);
  expect(app.texts("id:tc-generic-io-input")).toEqual([
    '{\n  "space": "handbook-v3",\n  "region": "global",\n  "canaryPercent": 25\n}',
  ]);
  expect(app.texts("id:tc-generic-io-output")).toEqual([
    '{\n  "revision": "rev-8421",\n  "healthy": true,\n  "edgePops": 312\n}',
  ]);
  const ioContent = app.viewStyle("id:tc-generic-io-content")!;
  expect(ioContent.borderWidths).toEqual([1, 0, 0, 0]);
  expect(ioContent.borderColors![0]).toBe("#09090b0e");
  expect(app.viewStyle("id:tc-generic-io-input-scroll")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:tc-generic-io-input-scroll")!.cornerRadii).toEqual([10, 10, 10, 10]);
  await app.press("id:tc-generic-io-copy");
  await app.waitUntil(() => app.texts("id:tc-generic-io-copy")[0] === "Copied", { timeout: 2000 });
  await app.press("id:tc-generic-io-toggle");
  await app.waitUntil(() => !app.shows("id:tc-generic-io-content"), { timeout: 2000 });
  expect(app.accessibility("id:tc-generic-io-toggle")!.expanded).toBe(false);
  expect(app.shows("id:tc-generic-io-copy")).toBe(false);

  // Approval strip actions fire callbacks.
  await app.press("id:tc-approval-approval-approve");
  await app.waitUntil(() => app.texts("id:tc-log")[0]?.includes("approve:1") === true, { timeout: 2000 });
  await app.press("id:tc-approval-custom-approval-decline");
  await app.waitUntil(() => app.texts("id:tc-log")[0]?.includes("reject:1") === true, { timeout: 2000 });

  // Retry on error and cancelled cards.
  await app.press("id:tc-error-retry");
  await app.waitUntil(() => app.texts("id:tc-log")[0]?.includes("retry:1") === true, { timeout: 2000 });
  await app.press("id:tc-cancelled-retry");
  await app.waitUntil(() => app.texts("id:tc-log")[0]?.includes("retry:2") === true, { timeout: 2000 });

  // Cancel on running screenshot and on an expanded queued card.
  await app.press("id:tc-shot-waiting-cancel");
  await app.waitUntil(() => app.texts("id:tc-log")[0]?.includes("cancel:1") === true, { timeout: 2000 });
  await app.press("id:tc-queued-header");
  await app.waitUntil(() => app.shows("id:tc-queued-body"), { timeout: 2000 });
  await app.wait(150);
  expect(app.shows("id:tc-queued-actions")).toBe(true);
  expect(b(app.layout("id:tc-queued-actions"))).toEqual([31, 2643, 610, 28]);
  expect(app.texts("id:tc-queued-cancel")).toEqual(["Cancel"]);
  await app.press("id:tc-queued-cancel");
  await app.waitUntil(() => app.texts("id:tc-log")[0]?.includes("cancel:2") === true, { timeout: 2000 });

  // Controlled card ignores header presses until the external signal expands it.
  await app.press("id:tc-ctl-header");
  await app.wait(150);
  expect(app.shows("id:tc-ctl-body")).toBe(false);
  await app.press("id:tc-ctl-toggle");
  await app.waitUntil(() => app.shows("id:tc-ctl-body"), { timeout: 2000 });
  await app.press("id:tc-ctl-header");
  await app.wait(150);
  expect(app.shows("id:tc-ctl-body")).toBe(true);
  expect(app.shows("id:tc-ctl-io")).toBe(true);
  expect(app.texts("id:tc-log")[0]).toContain("ctl:true");

  // zh approval IO opens with localized labels and pretty JSON; approve and cancel fire.
  await app.press("id:tc-zh-approval-io-toggle");
  await app.waitUntil(() => app.shows("id:tc-zh-approval-io-content"), { timeout: 2000 });
  expect(app.texts("id:tc-zh-approval-io-input-label")).toEqual(["输入"]);
  expect(app.accessibility("id:tc-zh-approval-io-copy")!.label).toBe("复制 JSON");
  expect(app.texts("id:tc-zh-approval-io-input")).toEqual([
    '{\n  "to": "lin@tonenote.app",\n  "template": "release-summary"\n}',
  ]);
  await app.press("id:tc-zh-approval-approval-approve");
  await app.waitUntil(() => app.texts("id:tc-log")[0]?.includes("approve:2") === true, { timeout: 2000 });
  await app.press("id:tc-zh-cancel");
  await app.waitUntil(() => app.texts("id:tc-log")[0]?.includes("cancel:3") === true, { timeout: 2000 });
  expect(app.texts("id:tc-log")).toEqual([
    "cancel:3|retry:2|approve:2|reject:1|expand:main:true|ctl:true",
  ]);
});

test("tool call card dark theme: panel, recessed panels, subtle headers, footer and text tokens", async () => {
  const app = await open("./entries/tool-call-card.tsx", {
    colorScheme: "dark",
    width: 800,
    height: 5200,
    platform: "linux",
  });
  await app.waitFor("id:tc-main-header", { timeout: 3000 });
  await app.wait(400);
  await app.press("id:tc-generic-io-toggle");
  await app.waitUntil(() => app.shows("id:tc-generic-io-content"), { timeout: 2000 });
  await app.wait(150);

  const rootStyle = app.viewStyle("id:tc-main")!;
  expect(rootStyle.backgroundColor).toBe("#171719ff");
  expect(rootStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(rootStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  const header = app.viewStyle("id:tc-main-header")!.backgroundColor;
  const termHeader = app.viewStyle("id:tc-main-terminal-header")!.backgroundColor;
  const sqlHead = app.viewStyle("id:tc-sql-sql-head")!.backgroundColor;
  const sqlFooter = app.viewStyle("id:tc-sql-sql-footer")!.backgroundColor;
  const io = app.viewStyle("id:tc-generic-io")!.backgroundColor;
  expect(typeof header).toBe("string");
  expect(header).toBeTruthy();
  expect(header).not.toBe("#fafafaff");
  expect(termHeader).toBe(header);
  expect(sqlHead).toBe(header);
  expect(sqlFooter).toBe(header);
  expect(io).toBe(header);
  const terminal = app.viewStyle("id:tc-main-terminal")!;
  expect(terminal.backgroundColor).toBe("#0f0f10ff");
  expect(terminal.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(terminal.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(app.viewStyle("id:tc-main-terminal-header")!.borderColors![2]).toBe("#ffffff0f");
  expect(app.viewStyle("id:tc-main-body")!.borderColors![0]).toBe("#ffffff0f");
  expect(app.viewStyle("id:tc-sql-sql-head")!.borderColors![2]).toBe("#262629ff");
  expect(app.viewStyle("id:tc-sql-sql-footer")!.borderColors![0]).toBe("#ffffff0f");
  expect(app.viewStyle("id:tc-generic-io")!.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.viewStyle("id:tc-generic-io-content")!.borderColors![0]).toBe("#ffffff0f");
  const ioScroll = app.viewStyle("id:tc-generic-io-input-scroll")!;
  expect(ioScroll.backgroundColor).toBe("#171719ff");
  expect(ioScroll.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(spa(app, "tc-main-tool-name")).toEqual(["#fafafaff", 14, 600, 21]);
  expect(spa(app, "tc-main-title")).toEqual(["#b4b4baff", 13, 400, 19.5]);
  expect(spa(app, "tc-main-duration")).toEqual(["#b4b4baff", 13, 400, 19.5]);
  expect(spa(app, "tc-main-terminal-command")).toEqual(["#fafafaff", 13, 400, 19.5]);
  expect(spa(app, "tc-main-log")).toEqual(["#d4d4d8ff", 13, 400, 20]);
  expect(spa(app, "tc-generic-io-label")).toEqual(["#b4b4baff", 13, 600, 19.5]);
});
