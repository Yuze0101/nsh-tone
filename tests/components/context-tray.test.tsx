import { expect, open, test } from "nsh/test";
import {
  CONTEXT_TRAY_BAR_HEIGHT,
  CONTEXT_TRAY_BULLET_OFFSET,
  CONTEXT_TRAY_BULLET_SIZE,
  CONTEXT_TRAY_CATEGORIES,
  CONTEXT_TRAY_CHECK_OFFSET,
  CONTEXT_TRAY_DANGER_PCT,
  CONTEXT_TRAY_DETAIL_GAP,
  CONTEXT_TRAY_DISABLED_OPACITY,
  CONTEXT_TRAY_DOT_SIZE,
  CONTEXT_TRAY_EMPTY_PAD_Y,
  CONTEXT_TRAY_FOOTER_GAP,
  CONTEXT_TRAY_FOOTER_PAD_X,
  CONTEXT_TRAY_FOOTER_PAD_Y,
  CONTEXT_TRAY_HEADER_GAP,
  CONTEXT_TRAY_HEADER_PAD_X,
  CONTEXT_TRAY_HEADER_PAD_Y,
  CONTEXT_TRAY_HEADER_ROW_GAP,
  CONTEXT_TRAY_ICON_SIZE,
  CONTEXT_TRAY_LIST_MAX_HEIGHT,
  CONTEXT_TRAY_LIST_PAD_X,
  CONTEXT_TRAY_LIST_PAD_Y,
  CONTEXT_TRAY_PIN_SIZE,
  CONTEXT_TRAY_PIN_WRAP,
  CONTEXT_TRAY_REMOVE_ICON_SIZE,
  CONTEXT_TRAY_REMOVE_RADIUS,
  CONTEXT_TRAY_REMOVE_SIZE,
  CONTEXT_TRAY_ROW_GAP,
  CONTEXT_TRAY_ROW_PAD_X,
  CONTEXT_TRAY_ROW_PAD_Y,
  CONTEXT_TRAY_ROW_RADIUS,
  CONTEXT_TRAY_SHARE_GAP,
  CONTEXT_TRAY_SHARE_HEIGHT,
  CONTEXT_TRAY_SHARE_MIN_PCT,
  CONTEXT_TRAY_SHARE_WIDTH,
  CONTEXT_TRAY_TOKEN_GAP,
  CONTEXT_TRAY_WARNING_PCT,
  contextTrayCategoryColor,
  contextTrayCategoryColorToken,
  contextTrayItemSharePct,
  contextTrayLook,
  contextTrayRemoveLabel,
  contextTrayToggleLabel,
  formatContextTrayBudget,
  formatContextTrayPruneLabel,
  isContextItemEnabled,
  resolveContextCategoryLabel,
  resolveContextTrayBudgetColorToken,
  resolveContextTrayCopy,
  resolveContextTrayFilterOptions,
  resolveContextTraySegments,
  resolveContextTrayTitle,
  resolveContextTrayVisibleItems,
  summarizeContextTray,
  toneColor,
} from "nsh-tone";
import type { ToneContextItem } from "nsh-tone";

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

const ITEMS: ToneContextItem[] = [
  { id: "sys", category: "system", label: "Rules", tokens: 6400, enabled: true, pinned: true, priority: "high" },
  { id: "f1", category: "file", label: "Spec", tokens: 28600, enabled: true, priority: "high" },
  { id: "hist", category: "history", label: "History", tokens: 46200, enabled: true, priority: "normal" },
  { id: "tool", category: "tool", label: "Audit log", tokens: 18400, enabled: true, priority: "low" },
  { id: "tool2", category: "tool", label: "Pinned low", tokens: 2000, priority: "low", pinned: true },
  { id: "off", category: "file", label: "Disabled", tokens: 60000, enabled: false, priority: "low" },
];

test("context tray foundation: constants, copy, summary, budget, segments, filters, labels and look styles", () => {
  // Constants.
  expect(CONTEXT_TRAY_HEADER_PAD_X).toBe(16);
  expect(CONTEXT_TRAY_HEADER_PAD_Y).toBe(14);
  expect(CONTEXT_TRAY_HEADER_GAP).toBe(12);
  expect(CONTEXT_TRAY_HEADER_ROW_GAP).toBe(8);
  expect(CONTEXT_TRAY_ICON_SIZE).toBe(14);
  expect(CONTEXT_TRAY_BAR_HEIGHT).toBe(8);
  expect(CONTEXT_TRAY_LIST_PAD_X).toBe(8);
  expect(CONTEXT_TRAY_LIST_PAD_Y).toBe(4);
  expect(CONTEXT_TRAY_LIST_MAX_HEIGHT).toBe(288);
  expect(CONTEXT_TRAY_ROW_PAD_X).toBe(8);
  expect(CONTEXT_TRAY_ROW_PAD_Y).toBe(8);
  expect(CONTEXT_TRAY_ROW_GAP).toBe(10);
  expect(CONTEXT_TRAY_ROW_RADIUS).toBe(10);
  expect(CONTEXT_TRAY_CHECK_OFFSET).toBe(2);
  expect(CONTEXT_TRAY_BULLET_SIZE).toBe(8);
  expect(CONTEXT_TRAY_BULLET_OFFSET).toBe(6);
  expect(CONTEXT_TRAY_DOT_SIZE).toBe(6);
  expect(CONTEXT_TRAY_PIN_SIZE).toBe(11);
  expect(CONTEXT_TRAY_PIN_WRAP).toBe(11);
  expect(CONTEXT_TRAY_DETAIL_GAP).toBe(2);
  expect(CONTEXT_TRAY_SHARE_GAP).toBe(6);
  expect(CONTEXT_TRAY_SHARE_WIDTH).toBe(96);
  expect(CONTEXT_TRAY_SHARE_HEIGHT).toBe(4);
  expect(CONTEXT_TRAY_SHARE_MIN_PCT).toBe(2);
  expect(CONTEXT_TRAY_TOKEN_GAP).toBe(6);
  expect(CONTEXT_TRAY_REMOVE_SIZE).toBe(24);
  expect(CONTEXT_TRAY_REMOVE_RADIUS).toBe(6);
  expect(CONTEXT_TRAY_REMOVE_ICON_SIZE).toBe(12);
  expect(CONTEXT_TRAY_FOOTER_PAD_X).toBe(16);
  expect(CONTEXT_TRAY_FOOTER_PAD_Y).toBe(10);
  expect(CONTEXT_TRAY_FOOTER_GAP).toBe(8);
  expect(CONTEXT_TRAY_EMPTY_PAD_Y).toBe(16);
  expect(CONTEXT_TRAY_DANGER_PCT).toBe(85);
  expect(CONTEXT_TRAY_WARNING_PCT).toBe(68);
  expect(CONTEXT_TRAY_DISABLED_OPACITY).toBe(0.5);
  expect(CONTEXT_TRAY_CATEGORIES).toEqual(["system", "file", "history", "tool"]);

  // Copy.
  expect(resolveContextTrayCopy()).toEqual({
    title: "Context Budget & Sources",
    all: "All",
    system: "System",
    file: "File",
    history: "History",
    tool: "Tool",
    filterAria: "Filter context by category",
    noItems: "No context items in this category",
    low: "Low",
    prune: "Prune low-priority",
    compact: "Compact context",
    disable: "Disable",
    enable: "Enable",
    remove: "Remove",
  });
  expect(resolveContextTrayCopy("zh")).toEqual({
    title: "上下文预算与来源",
    all: "全部",
    system: "系统",
    file: "文件",
    history: "历史",
    tool: "工具",
    filterAria: "按上下文类别筛选",
    noItems: "当前分类暂无上下文条目",
    low: "低优",
    prune: "清理低优先级",
    compact: "压缩上下文",
    disable: "停用",
    enable: "启用",
    remove: "移除",
  });
  expect(resolveContextTrayCopy("zh-CN").compact).toBe("压缩上下文");
  expect(resolveContextTrayTitle(undefined)).toBe("Context Budget & Sources");
  expect(resolveContextTrayTitle(undefined, "zh")).toBe("上下文预算与来源");
  expect(resolveContextTrayTitle("Context window")).toBe("Context window");
  expect(resolveContextCategoryLabel("system")).toBe("System");
  expect(resolveContextCategoryLabel("file")).toBe("File");
  expect(resolveContextCategoryLabel("history")).toBe("History");
  expect(resolveContextCategoryLabel("tool")).toBe("Tool");
  expect(resolveContextCategoryLabel("tool", "zh")).toBe("工具");

  // Category colours.
  expect(contextTrayCategoryColorToken("system")).toBe("tone-chart-1");
  expect(contextTrayCategoryColorToken("file")).toBe("tone-chart-4");
  expect(contextTrayCategoryColorToken("history")).toBe("tone-chart-2");
  expect(contextTrayCategoryColorToken("tool")).toBe("tone-chart-7");
  expect(contextTrayCategoryColor("system")).toBe(toneColor("tone-chart-1"));
  expect(contextTrayCategoryColor("file")).toBe("#e54d2eff");
  expect(contextTrayCategoryColor("history")).toBe("#52525bff");
  expect(contextTrayCategoryColor("tool")).toBe("#5b5bd6ff");

  // Labels.
  expect(contextTrayToggleLabel("History", true)).toBe("Disable History");
  expect(contextTrayToggleLabel("History", false)).toBe("Enable History");
  expect(contextTrayToggleLabel("历史", true, "zh")).toBe("停用 历史");
  expect(contextTrayToggleLabel("历史", false, "zh")).toBe("启用 历史");
  expect(contextTrayRemoveLabel("History")).toBe("Remove History");
  expect(contextTrayRemoveLabel("历史", "zh")).toBe("移除 历史");
  expect(formatContextTrayPruneLabel(0)).toBe("Prune low-priority");
  expect(formatContextTrayPruneLabel(1)).toBe("Prune low-priority (1)");
  expect(formatContextTrayPruneLabel(0, "zh")).toBe("清理低优先级");
  expect(formatContextTrayPruneLabel(2, "zh")).toBe("清理低优先级 (2)");
  expect(isContextItemEnabled({ enabled: true })).toBe(true);
  expect(isContextItemEnabled({})).toBe(true);
  expect(isContextItemEnabled({ enabled: false })).toBe(false);

  // Summary: enabled items only, low-priority count excludes pinned/disabled.
  const summary = summarizeContextTray(ITEMS, 128000);
  expect(summary.activeTokens).toBe(101600);
  expect(summary.byCategory).toEqual({ system: 6400, file: 28600, history: 46200, tool: 20400 });
  expect(summary.pct).toBe(79);
  expect(summary.lowPriorityCount).toBe(1);
  expect(summarizeContextTray([], 128000)).toEqual({
    activeTokens: 0,
    byCategory: { system: 0, file: 0, history: 0, tool: 0 },
    pct: 0,
    lowPriorityCount: 0,
  });
  expect(summarizeContextTray([{ id: "x", category: "file", label: "X", tokens: 200000 }], 128000).pct).toBe(100);
  expect(summarizeContextTray([{ id: "x", category: "file", label: "X", tokens: 10 }], 0).pct).toBe(100);
  expect(summarizeContextTray([{ id: "x", category: "file", label: "X", tokens: 10 }], Number.NaN).pct).toBe(100);
  expect(summarizeContextTray([{ id: "x", category: "file", label: "X", tokens: Number.NaN }], 128000).activeTokens).toBe(0);
  expect(summarizeContextTray([{ id: "x", category: "history", label: "X", tokens: 10, enabled: false }], 128000).activeTokens).toBe(0);
  const pinnedLow = summarizeContextTray(
    [
      { id: "a", category: "tool", label: "A", tokens: 100, priority: "low", pinned: true },
      { id: "b", category: "tool", label: "B", tokens: 100, priority: "low", enabled: false },
      { id: "c", category: "tool", label: "C", tokens: 100, priority: "low" },
    ],
    1000,
  );
  expect(pinnedLow.lowPriorityCount).toBe(1);
  expect(pinnedLow.pct).toBe(20);

  // Budget text and colour token.
  expect(formatContextTrayBudget(99600, 128000, 78)).toBe("99.6k / 128k (78%)");
  expect(formatContextTrayBudget(101600, 128000, 79)).toBe("102k / 128k (79%)");
  expect(formatContextTrayBudget(0, 128000, 0)).toBe("0 / 128k (0%)");
  expect(resolveContextTrayBudgetColorToken(0)).toBe("tone-ink-secondary");
  expect(resolveContextTrayBudgetColorToken(67)).toBe("tone-ink-secondary");
  expect(resolveContextTrayBudgetColorToken(68)).toBe("tone-warning-ink");
  expect(resolveContextTrayBudgetColorToken(84)).toBe("tone-warning-ink");
  expect(resolveContextTrayBudgetColorToken(85)).toBe("tone-danger-ink");
  expect(resolveContextTrayBudgetColorToken(100)).toBe("tone-danger-ink");

  // Segments: order and clamped per-category ratios.
  expect(resolveContextTraySegments(summary, 128000)).toEqual([
    { category: "system", ratio: 0.05, colorToken: "tone-chart-1" },
    { category: "file", ratio: 0.2234375, colorToken: "tone-chart-4" },
    { category: "history", ratio: 0.3609375, colorToken: "tone-chart-2" },
    { category: "tool", ratio: 0.159375, colorToken: "tone-chart-7" },
  ]);
  const overflow = resolveContextTraySegments(
    { activeTokens: 500, byCategory: { system: 300, file: 200, history: 0, tool: 0 }, pct: 100, lowPriorityCount: 0 },
    100,
  );
  expect(overflow.map((s) => s.ratio)).toEqual([1, 1, 0, 0]);
  expect(resolveContextTraySegments(summary, 0)[0]!.ratio).toBe(1);

  // Visible items and filter options.
  expect(resolveContextTrayVisibleItems(ITEMS, "all").length).toBe(6);
  expect(resolveContextTrayVisibleItems(ITEMS, "file").map((i) => i.id)).toEqual(["f1", "off"]);
  expect(resolveContextTrayVisibleItems(ITEMS, "tool").map((i) => i.id)).toEqual(["tool", "tool2"]);
  expect(resolveContextTrayVisibleItems(ITEMS, "history").map((i) => i.id)).toEqual(["hist"]);
  expect(resolveContextTrayFilterOptions(ITEMS, summary, "en")).toEqual([
    { value: "all", label: "All 6" },
    { value: "system", label: "System 6.4k", category: "system" },
    { value: "file", label: "File 28.6k", category: "file" },
    { value: "history", label: "History 46.2k", category: "history" },
    { value: "tool", label: "Tool 20.4k", category: "tool" },
  ]);
  expect(resolveContextTrayFilterOptions(ITEMS, summary, "zh").map((o) => o.label)).toEqual([
    "全部 6",
    "系统 6.4k",
    "文件 28.6k",
    "历史 46.2k",
    "工具 20.4k",
  ]);
  expect(resolveContextTrayFilterOptions([ITEMS[0]!], summarizeContextTray([ITEMS[0]!], 128000), "en")).toEqual([
    { value: "all", label: "All 1" },
    { value: "system", label: "System 6.4k", category: "system" },
  ]);

  // Share percent clamp (2..100).
  expect(contextTrayItemSharePct(6400, 128000)).toBe(5);
  expect(contextTrayItemSharePct(0, 128000)).toBe(2);
  expect(contextTrayItemSharePct(1, 128000)).toBe(2);
  expect(contextTrayItemSharePct(128000, 128000)).toBe(100);
  expect(contextTrayItemSharePct(200000, 128000)).toBe(100);
  expect(contextTrayItemSharePct(46200, 128000)).toBe(36);
  expect(contextTrayItemSharePct(Number.NaN, 128000)).toBe(2);

  // Look styles (light tokens).
  const look = contextTrayLook({ style: { marginTop: 2 } });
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
  const header = rec(look.headerStyle);
  expect(header.paddingHorizontal).toBe(16);
  expect(header.paddingVertical).toBe(14);
  expect(header.gap).toBe(12);
  expect(header.borderBottomWidth).toBe(1);
  expect(header.borderBottomColor).toBe("#e8e8ebff");
  const headerRow = rec(look.headerRowStyle);
  expect(headerRow.flexDirection).toBe("row");
  expect(headerRow.alignItems).toBe("center");
  expect(headerRow.justifyContent).toBe("space-between");
  expect(headerRow.gap).toBe(8);
  const headerLeft = rec(look.headerLeftStyle);
  expect(headerLeft.flexDirection).toBe("row");
  expect(headerLeft.alignItems).toBe("center");
  expect(headerLeft.gap).toBe(8);
  expect(headerLeft.flexGrow).toBe(1);
  expect(headerLeft.flexShrink).toBe(1);
  expect(headerLeft.minWidth).toBe(0);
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
  const budgetWarn = rec(look.budgetStyle(70));
  expect(budgetWarn.fontFamily).toContain("ui-monospace");
  expect(budgetWarn.fontSize).toBe(13);
  expect(budgetWarn.lineHeight).toBe(19.5);
  expect(budgetWarn.fontWeight).toBe(600);
  expect(budgetWarn.fontVariant).toEqual(["tabular-nums"]);
  expect(budgetWarn.color).toBe("#8a4f00ff");
  expect(budgetWarn.flexShrink).toBe(0);
  expect(rec(look.budgetStyle(90)).color).toBe("#bf2328ff");
  expect(rec(look.budgetStyle(40)).color).toBe("#323236ff");
  const bar = rec(look.barTrackStyle);
  expect(bar.flexDirection).toBe("row");
  expect(bar.width).toBe("100%");
  expect(bar.height).toBe(8);
  expect(bar.borderRadius).toBe(9999);
  expect(bar.backgroundColor).toBe("#09090b0b");
  expect(bar.overflow).toBe("hidden");
  const seg = rec(look.segmentStyle("file"));
  expect(seg.height).toBe("100%");
  expect(seg.backgroundColor).toBe("#e54d2eff");
  expect(seg.flexShrink).toBe(0);
  const segDot = rec(look.segDotStyleFor("history"));
  expect(segDot.width).toBe(6);
  expect(segDot.height).toBe(6);
  expect(segDot.borderRadius).toBe(3);
  expect(segDot.backgroundColor).toBe("#52525bff");
  const list = rec(look.listStyle);
  expect(list.maxHeight).toBe(288);
  expect(list.paddingHorizontal).toBe(8);
  expect(list.paddingVertical).toBe(4);
  const row = rec(look.itemRowStyle(false, true, true));
  expect(row.flexDirection).toBe("row");
  expect(row.alignItems).toBe("center");
  expect(row.justifyContent).toBe("space-between");
  expect(row.gap).toBe(10);
  expect(row.borderRadius).toBe(10);
  expect(row.paddingHorizontal).toBe(8);
  expect(row.paddingVertical).toBe(8);
  expect(row.borderTopWidth).toBe(0);
  expect(row.backgroundColor).toBe(toneColor("transparent"));
  expect(row.opacity).toBe(1);
  expect(row.transitionProperty).toBe("background-color, opacity");
  const rowNext = rec(look.itemRowStyle(false, true, false));
  expect(rowNext.borderTopWidth).toBe(1);
  expect(rowNext.borderTopColor).toBe("#09090b0e");
  expect(rec(look.itemRowStyle(true, true, false)).backgroundColor).toBe("#09090b0a");
  expect(rec(look.itemRowStyle(false, false, true)).opacity).toBe(0.5);
  const left = rec(look.itemLeftStyle);
  expect(left.flexDirection).toBe("row");
  expect(left.alignItems).toBe("flex-start");
  expect(left.gap).toBe(10);
  expect(left.flexGrow).toBe(1);
  expect(left.flexShrink).toBe(1);
  expect(left.minWidth).toBe(0);
  expect(rec(look.checkboxWrapStyle).marginTop).toBe(2);
  expect(rec(look.checkboxWrapStyle).flexShrink).toBe(0);
  const bullet = rec(look.bulletStyle("tool"));
  expect(bullet.width).toBe(8);
  expect(bullet.height).toBe(8);
  expect(bullet.borderRadius).toBe(4);
  expect(bullet.marginTop).toBe(6);
  expect(bullet.backgroundColor).toBe("#5b5bd6ff");
  expect(bullet.flexShrink).toBe(0);
  const textCol = rec(look.itemTextStyle);
  expect(textCol.flexGrow).toBe(1);
  expect(textCol.flexShrink).toBe(1);
  expect(textCol.minWidth).toBe(0);
  const titleRow = rec(look.itemTitleRowStyle);
  expect(titleRow.flexDirection).toBe("row");
  expect(titleRow.alignItems).toBe("center");
  expect(titleRow.gap).toBe(6);
  expect(titleRow.minWidth).toBe(0);
  const dot = rec(look.categoryDotStyle("system"));
  expect(dot.width).toBe(6);
  expect(dot.height).toBe(6);
  expect(dot.borderRadius).toBe(3);
  expect(dot.backgroundColor).toBe("#09090bff");
  expect(dot.flexShrink).toBe(0);
  const label = rec(look.itemLabelStyle(false));
  expect(label.fontSize).toBe(14);
  expect(label.lineHeight).toBe(21);
  expect(label.fontWeight).toBe(500);
  expect(label.color).toBe("#09090bff");
  expect(label.textDecorationLine).toBe("none");
  expect(label.numberOfLines).toBe(1);
  expect(label.textOverflow).toBe("ellipsis");
  expect(rec(look.itemLabelStyle(true)).textDecorationLine).toBe("line-through");
  expect(rec(look.pinWrapStyle).width).toBe(11);
  expect(rec(look.pinWrapStyle).height).toBe(11);
  expect(look.pinTint).toBe("#4c4c52ff");
  const detail = rec(look.detailStyle);
  expect(detail.fontFamily).toContain("ui-monospace");
  expect(detail.fontSize).toBe(13);
  expect(detail.lineHeight).toBe(19.5);
  expect(detail.marginTop).toBe(2);
  expect(detail.color).toBe("#4c4c52ff");
  expect(detail.numberOfLines).toBe(1);
  const shareTrack = rec(look.shareTrackStyle);
  expect(shareTrack.marginTop).toBe(6);
  expect(shareTrack.width).toBe(96);
  expect(shareTrack.height).toBe(4);
  expect(shareTrack.borderRadius).toBe(9999);
  expect(shareTrack.backgroundColor).toBe("#09090b0b");
  expect(shareTrack.overflow).toBe("hidden");
  const shareFill = rec(look.shareFillStyle("history", 36));
  expect(shareFill.width).toBe("100%");
  expect(shareFill.height).toBe("100%");
  expect(shareFill.borderRadius).toBe(9999);
  expect(shareFill.backgroundColor).toBe("#52525bff");
  expect(shareFill.transform).toBe("scaleX(0.36)");
  expect(shareFill.transformOrigin).toBe("left center");
  expect(rec(look.shareFillStyle("system", 150)).transform).toBe("scaleX(1)");
  expect(rec(look.shareFillStyle("system", -5)).transform).toBe("scaleX(0)");
  const right = rec(look.itemRightStyle);
  expect(right.flexDirection).toBe("row");
  expect(right.alignItems).toBe("center");
  expect(right.gap).toBe(6);
  expect(right.flexShrink).toBe(0);
  const tokens = rec(look.tokensStyle);
  expect(tokens.fontFamily).toContain("ui-monospace");
  expect(tokens.fontSize).toBe(13);
  expect(tokens.lineHeight).toBe(19.5);
  expect(tokens.fontWeight).toBe(500);
  expect(tokens.fontVariant).toEqual(["tabular-nums"]);
  expect(tokens.color).toBe("#323236ff");
  const remove = rec(look.removeButtonStyle(false));
  expect(remove.width).toBe(24);
  expect(remove.height).toBe(24);
  expect(remove.borderRadius).toBe(6);
  expect(remove.alignItems).toBe("center");
  expect(remove.justifyContent).toBe("center");
  expect(remove.backgroundColor).toBe(toneColor("transparent"));
  expect(remove.transitionProperty).toBe("background-color, color");
  expect(rec(look.removeButtonStyle(true)).backgroundColor).toBe("#fdf1f2ff");
  expect(String(rec(look.removeFocusVisibleStyle).boxShadow)).toContain("0 0");
  expect(look.removeTint(false)).toBe("#5e5e65ff");
  expect(look.removeTint(true)).toBe("#bf2328ff");
  expect([10, undefined]).toContain(look.removeHitSlop);
  const emptyWrap = rec(look.emptyWrapStyle);
  expect(emptyWrap.alignItems).toBe("center");
  expect(emptyWrap.paddingVertical).toBe(16);
  const emptyText = rec(look.emptyTextStyle);
  expect(emptyText.fontSize).toBe(13);
  expect(emptyText.lineHeight).toBe(19.5);
  expect(emptyText.color).toBe("#4c4c52ff");
  expect(emptyText.textAlign).toBe("center");
  const footer = rec(look.footerStyle);
  expect(footer.flexDirection).toBe("row");
  expect(footer.flexWrap).toBe("wrap");
  expect(footer.alignItems).toBe("center");
  expect(footer.justifyContent).toBe("space-between");
  expect(footer.gap).toBe(8);
  expect(footer.borderTopWidth).toBe(1);
  expect(footer.borderTopColor).toBe("#e8e8ebff");
  expect(footer.backgroundColor).toBe("#fafafaff");
  expect(footer.paddingHorizontal).toBe(16);
  expect(footer.paddingVertical).toBe(10);
  expect(rec(look.footerSpacerStyle).flexGrow).toBe(1);
  expect(rec(look.footerSpacerStyle).minWidth).toBe(1);
  expect(look.ink).toBe("#09090bff");
  expect(look.mutedInk).toBe("#4c4c52ff");
  expect(look.faintInk).toBe("#5e5e65ff");
});

test("context tray static: main layout, header budget, segments, filter, rows and footer", async () => {
  const app = await open("./entries/context-tray.tsx", {
    colorScheme: "light",
    width: 800,
    height: 4200,
    platform: "linux",
  });
  await app.waitFor("id:ctx-main-header", { timeout: 3000 });
  await app.wait(400);

  expect(b(app.layout("id:ctx-main"))).toEqual([16, 16, 520, 455]);
  expect(b(app.layout("id:ctx-main-header"))).toEqual([17, 17, 518, 118]);
  expect(b(app.layout("id:ctx-main-header-row"))).toEqual([33, 31, 486, 21]);
  expect(b(app.layout("id:ctx-main-header-left"))).toEqual([33, 31, 349, 21]);
  expect(b(app.layout("id:ctx-main-icon"))).toEqual([33, 35, 14, 14]);
  expect(b(app.layout("id:ctx-main-title"))).toEqual([55, 31, 108, 21]);
  expect(b(app.layout("id:ctx-main-budget"))).toEqual([390, 32, 129, 19]);
  expect(b(app.layout("id:ctx-main-bar"))).toEqual([33, 64, 486, 8]);
  expect(b(app.layout("id:ctx-main-segment-system"))).toEqual([33, 64, 24, 8]);
  expect(b(app.layout("id:ctx-main-segment-file"))).toEqual([57, 64, 109, 8]);
  expect(b(app.layout("id:ctx-main-segment-history"))).toEqual([166, 64, 175, 8]);
  expect(b(app.layout("id:ctx-main-segment-tool"))).toEqual([341, 64, 70, 8]);
  expect(b(app.layout("id:ctx-main-filter"))).toEqual([33, 84, 486, 36]);
  expect(b(app.layout("id:ctx-main-filter-item-all"))).toEqual([33, 86, 60, 32]);
  expect(b(app.layout("id:ctx-main-filter-item-system"))).toEqual([95, 86, 115, 32]);
  expect(b(app.layout("id:ctx-main-filter-item-file"))).toEqual([212, 86, 108, 32]);
  expect(b(app.layout("id:ctx-main-filter-item-history"))).toEqual([322, 86, 129, 32]);
  expect(b(app.layout("id:ctx-main-filter-item-tool"))).toEqual([453, 86, 108, 32]);
  expect(b(app.layout("id:ctx-main-list"))).toEqual([17, 135, 518, 286]);
  expect(b(app.layout("id:ctx-main-list-content"))).toEqual([25, 139, 502, 278]);
  expect(b(app.layout("id:ctx-main-item-sys"))).toEqual([25, 139, 502, 69]);
  expect(b(app.layout("id:ctx-main-item-sys-left"))).toEqual([33, 147, 447, 53]);
  expect(b(app.layout("id:ctx-main-check-wrap-sys"))).toEqual([33, 149, 26, 20]);
  expect(b(app.layout("id:ctx-main-check-sys"))).toEqual([33, 149, 26, 20]);
  expect(b(app.layout("id:ctx-main-item-sys-text"))).toEqual([69, 147, 411, 53]);
  expect(b(app.layout("id:ctx-main-item-sys-title-row"))).toEqual([69, 147, 411, 21]);
  expect(b(app.layout("id:ctx-main-item-sys-dot"))).toEqual([69, 155, 6, 6]);
  expect(b(app.layout("id:ctx-main-item-sys-label"))).toEqual([81, 147, 201, 21]);
  expect(b(app.layout("id:ctx-main-pin-sys"))).toEqual([288, 152, 11, 11]);
  expect(app.layout("id:ctx-main-low-sys")).toBeNull();
  expect(b(app.layout("id:ctx-main-item-sys-detail"))).toEqual([69, 170, 411, 20]);
  expect(b(app.layout("id:ctx-main-item-sys-share"))).toEqual([69, 196, 96, 4]);
  expect(b(app.layout("id:ctx-main-item-sys-share-fill"))).toEqual([69, 196, 96, 4]);
  expect(b(app.layout("id:ctx-main-item-sys-right"))).toEqual([490, 164, 29, 19]);
  expect(b(app.layout("id:ctx-main-tokens-sys"))).toEqual([490, 164, 29, 19]);
  expect(app.layout("id:ctx-main-remove-sys")).toBeNull();
  expect(b(app.layout("id:ctx-main-item-f1"))).toEqual([25, 208, 502, 69]);
  expect(b(app.layout("id:ctx-main-item-f1-label"))).toEqual([81, 217, 193, 21]);
  expect(b(app.layout("id:ctx-main-item-f1-detail"))).toEqual([69, 240, 374, 19]);
  expect(b(app.layout("id:ctx-main-item-f1-share-fill"))).toEqual([69, 265, 96, 4]);
  expect(b(app.layout("id:ctx-main-tokens-f1"))).toEqual([453, 233, 36, 20]);
  expect(b(app.layout("id:ctx-main-remove-f1"))).toEqual([495, 231, 24, 24]);
  expect(b(app.layout("id:ctx-main-item-hist"))).toEqual([25, 277, 502, 70]);
  expect(b(app.layout("id:ctx-main-item-hist-label"))).toEqual([81, 286, 193, 21]);
  expect(b(app.layout("id:ctx-main-item-hist-share-fill"))).toEqual([69, 335, 96, 4]);
  expect(b(app.layout("id:ctx-main-tokens-hist"))).toEqual([453, 303, 36, 19]);
  expect(b(app.layout("id:ctx-main-remove-hist"))).toEqual([495, 300, 24, 24]);
  expect(b(app.layout("id:ctx-main-item-tool"))).toEqual([25, 347, 502, 70]);
  expect(b(app.layout("id:ctx-main-item-tool-label"))).toEqual([81, 356, 108, 21]);
  expect(b(app.layout("id:ctx-main-low-tool"))).toEqual([195, 356, 38, 22]);
  expect(b(app.layout("id:ctx-main-item-tool-detail"))).toEqual([69, 380, 374, 19]);
  expect(b(app.layout("id:ctx-main-remove-tool"))).toEqual([495, 370, 24, 24]);
  expect(b(app.layout("id:ctx-main-footer"))).toEqual([17, 421, 518, 49]);
  expect(b(app.layout("id:ctx-main-prune"))).toEqual([33, 432, 204, 28]);
  expect(b(app.layout("id:ctx-main-compact"))).toEqual([365, 432, 154, 28]);

  expect(app.texts("id:ctx-main-title")).toEqual(["Context window"]);
  expect(app.texts("id:ctx-main-budget")).toEqual(["99.6k / 128k (78%)"]);
  expect(app.texts("id:ctx-main-filter-item-all")[0]).toContain("All 4");
  expect(app.texts("id:ctx-main-filter-item-system")[0]).toContain("System 6.4k");
  expect(app.texts("id:ctx-main-filter-item-file")[0]).toContain("File 28.6k");
  expect(app.texts("id:ctx-main-filter-item-history")[0]).toContain("History 46.2k");
  expect(app.texts("id:ctx-main-filter-item-tool")[0]).toContain("Tool 18.4k");
  expect(app.texts("id:ctx-main-item-sys-label")).toEqual(["Workspace rules & glossary"]);
  expect(app.texts("id:ctx-main-item-sys-detail")).toEqual(["docs-rules.md · pinned"]);
  expect(app.texts("id:ctx-main-tokens-sys")).toEqual(["6.4k"]);
  expect(app.texts("id:ctx-main-low-tool")).toEqual(["Low"]);
  expect(app.texts("id:ctx-main-prune")).toEqual(["Prune low-priority (1)"]);
  expect(app.texts("id:ctx-main-compact")).toEqual(["Compact context"]);
  expect(app.texts("id:ctx-main-status")).toEqual(["sys:on|f1:on|hist:on|tool:on"]);
  expect(app.texts("id:ctx-main-log")).toEqual(["compact:0|prune:0|remove:none|compacting:false"]);
  expect(app.accessibility("id:ctx-main-filter")!.label).toBe("Filter context by category");
  expect(app.accessibility("id:ctx-main-check-sys")!.label).toBe("Disable Workspace rules & glossary");
  expect(app.accessibility("id:ctx-main-check-sys")!.checked).toBe("true");
  expect(app.accessibility("id:ctx-main-remove-f1")!.label).toBe("Remove handbook/sync-protocol.md");

  const rootStyle = app.viewStyle("id:ctx-main")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(rootStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(rootStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(rootStyle.boxShadow).toBeTruthy();
  const headerStyle = app.viewStyle("id:ctx-main-header")!;
  expect(headerStyle.borderWidths).toEqual([0, 0, 1, 0]);
  expect(headerStyle.borderColors![2]).toBe("#e8e8ebff");
  const barStyle = app.viewStyle("id:ctx-main-bar")!;
  expect(barStyle.backgroundColor).toBe("#09090b0b");
  expect(barStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.viewStyle("id:ctx-main-segment-system")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:ctx-main-segment-file")!.backgroundColor).toBe("#e54d2eff");
  expect(app.viewStyle("id:ctx-main-segment-history")!.backgroundColor).toBe("#52525bff");
  expect(app.viewStyle("id:ctx-main-segment-tool")!.backgroundColor).toBe("#5b5bd6ff");
  expect(app.viewStyle("id:ctx-main-item-sys")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.viewStyle("id:ctx-main-item-sys")!.borderWidths).toBeUndefined();
  const f1Style = app.viewStyle("id:ctx-main-item-f1")!;
  expect(f1Style.borderWidths).toEqual([1, 0, 0, 0]);
  expect(f1Style.borderColors![0]).toBe("#09090b0e");
  expect(app.viewStyle("id:ctx-main-item-sys-share")!.backgroundColor).toBe("#09090b0b");
  expect(app.viewStyle("id:ctx-main-item-sys-share")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.viewStyle("id:ctx-main-item-sys-share-fill")!.backgroundColor).toBe("#09090bff");
  const footerStyle = app.viewStyle("id:ctx-main-footer")!;
  expect(footerStyle.backgroundColor).toBe("#fafafaff");
  expect(footerStyle.borderWidths).toEqual([1, 0, 0, 0]);
  expect(footerStyle.borderColors![0]).toBe("#e8e8ebff");
  const pruneStyle = app.viewStyle("id:ctx-main-prune")!;
  expect(pruneStyle.backgroundColor).toBe("#ffffffff");
  expect(pruneStyle.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(pruneStyle.borderColors).toEqual(["#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff"]);
  const compactStyle = app.viewStyle("id:ctx-main-compact")!;
  expect(compactStyle.backgroundColor).toBe("#09090bff");
  expect(compactStyle.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(spa(app, "ctx-main-title")).toEqual(["#09090bff", 14, 600, 21]);
  expect(spa(app, "ctx-main-budget")).toEqual(["#8a4f00ff", 13, 600, 19.5]);
  expect(spa(app, "ctx-main-item-sys-label")).toEqual(["#09090bff", 14, 500, 21]);
  expect(spa(app, "ctx-main-item-sys-detail")).toEqual(["#4c4c52ff", 13, 400, 19.5]);
  expect(spa(app, "ctx-main-tokens-sys")).toEqual(["#323236ff", 13, 500, 19.5]);
});

test("context tray static: read-only bullets, compacting footer, zh labels and budget levels", async () => {
  const app = await open("./entries/context-tray.tsx", {
    colorScheme: "light",
    width: 800,
    height: 4200,
    platform: "linux",
  });
  await app.waitFor("id:ctx-readonly-header", { timeout: 3000 });
  await app.wait(400);

  // Read-only tray: no checkboxes, no remove buttons, no footer; bullet dot instead.
  expect(b(app.layout("id:ctx-readonly"))).toEqual([16, 572, 520, 406]);
  expect(b(app.layout("id:ctx-readonly-header"))).toEqual([17, 573, 518, 118]);
  expect(app.layout("id:ctx-readonly-footer")).toBeNull();
  expect(app.shows("id:ctx-readonly-check-sys")).toBe(false);
  expect(app.shows("id:ctx-readonly-remove-f1")).toBe(false);
  expect(b(app.layout("id:ctx-readonly-bullet-sys"))).toEqual([33, 709, 8, 8]);
  const bulletStyle = app.viewStyle("id:ctx-readonly-bullet-sys")!;
  expect(bulletStyle.backgroundColor).toBe("#09090bff");
  expect(bulletStyle.cornerRadii).toEqual([4, 4, 4, 4]);
  expect(b(app.layout("id:ctx-readonly-item-sys"))).toEqual([25, 695, 502, 68]);
  expect(b(app.layout("id:ctx-readonly-item-sys-left"))).toEqual([33, 703, 447, 52]);
  expect(app.texts("id:ctx-readonly-title")).toEqual(["Context Budget & Sources"]);
  expect(app.texts("id:ctx-readonly-budget")).toEqual(["99.6k / 128k (78%)"]);

  // Compacting tray: only a compact action; loading state disables the button and marks it busy.
  expect(b(app.layout("id:ctx-compacting"))).toEqual([16, 994, 520, 272]);
  expect(b(app.layout("id:ctx-compacting-header"))).toEqual([17, 995, 518, 118]);
  expect(b(app.layout("id:ctx-compacting-list"))).toEqual([17, 1113, 518, 103]);
  expect(b(app.layout("id:ctx-compacting-footer"))).toEqual([17, 1216, 518, 49]);
  expect(app.shows("id:ctx-compacting-prune")).toBe(false);
  expect(b(app.layout("id:ctx-compacting-compact"))).toEqual([365, 1227, 154, 28]);
  const compactAcc = app.accessibility("id:ctx-compacting-compact")!;
  expect(compactAcc.label).toBe("Compact context");
  expect(compactAcc.busy).toBe(true);
  expect(compactAcc.disabled).toBe(true);
  expect(app.texts("id:ctx-compacting-compact")).toEqual(["Compact context"]);
  expect(app.texts("id:ctx-compacting-title")).toEqual(["Context Budget & Sources"]);
  expect(app.texts("id:ctx-compacting-budget")).toEqual(["52.6k / 128k (41%)"]);

  // zh tray labels and callbacks.
  expect(b(app.layout("id:ctx-zh"))).toEqual([16, 1282, 520, 316]);
  expect(b(app.layout("id:ctx-zh-header"))).toEqual([17, 1283, 518, 118]);
  expect(app.texts("id:ctx-zh-title")).toEqual(["上下文预算与来源"]);
  expect(app.texts("id:ctx-zh-budget")).toEqual(["52.6k / 128k (41%)"]);
  expect(app.texts("id:ctx-zh-filter-item-all")[0]).toContain("全部 2");
  expect(app.texts("id:ctx-zh-filter-item-system")[0]).toContain("系统 6.4k");
  expect(app.texts("id:ctx-zh-filter-item-history")[0]).toContain("历史 46.2k");
  expect(app.accessibility("id:ctx-zh-filter")!.label).toBe("按上下文类别筛选");
  expect(app.texts("id:ctx-zh-low-hist")).toEqual(["低优"]);
  expect(app.texts("id:ctx-zh-prune")).toEqual(["清理低优先级 (1)"]);
  expect(app.texts("id:ctx-zh-compact")).toEqual(["压缩上下文"]);
  expect(app.accessibility("id:ctx-zh-check-sys")!.label).toBe("停用 空间写作规范与术语约束");
  expect(app.accessibility("id:ctx-zh-remove-hist")!.label).toBe("移除 历史审校讨论 (18 轮)");
  expect(app.shows("id:ctx-zh-pin-sys")).toBe(true);
  expect(app.shows("id:ctx-zh-remove-sys")).toBe(false);
  expect(app.texts("id:ctx-zh-item-sys-detail")).toEqual(["docs-rules.md · 已固定"]);

  // Budget thresholds: 70% warning-ink, 94% danger-ink.
  expect(b(app.layout("id:ctx-warn"))).toEqual([16, 1614, 520, 223]);
  expect(app.texts("id:ctx-warn-title")).toEqual(["Warn budget"]);
  expect(app.texts("id:ctx-warn-budget")).toEqual(["90.0k / 128k (70%)"]);
  expect(spa(app, "ctx-warn-budget")).toEqual(["#8a4f00ff", 13, 600, 19.5]);
  expect(b(app.layout("id:ctx-danger"))).toEqual([16, 1853, 520, 223]);
  expect(app.texts("id:ctx-danger-title")).toEqual(["Danger budget"]);
  expect(app.texts("id:ctx-danger-budget")).toEqual(["120k / 128k (94%)"]);
  expect(spa(app, "ctx-danger-budget")).toEqual(["#bf2328ff", 13, 600, 19.5]);
  expect(app.viewStyle("id:ctx-warn-item-w1")).not.toBeNull();
});

test("context tray interactions: toggle, hover, filter, prune, remove-to-empty, reset and compact", async () => {
  const app = await open("./entries/context-tray.tsx", {
    colorScheme: "light",
    width: 800,
    height: 4200,
    platform: "linux",
  });
  await app.waitFor("id:ctx-main-header", { timeout: 3000 });
  await app.wait(400);

  // Toggling a checkbox off dims the row, strikes the label, zeroes its segment and updates budget/filter.
  await app.press("id:ctx-main-check-hist");
  await app.waitUntil(() => (app.texts("id:ctx-main-status")[0] ?? "").includes("hist:off"), {
    timeout: 2000,
  });
  await app.wait(100);
  expect(app.texts("id:ctx-main-budget")).toEqual(["53.4k / 128k (42%)"]);
  expect(app.spanStyle("id:ctx-main-item-hist-label >> text:Review history (18 turns)")!.lineThrough).toBe(
    true,
  );
  expect(app.viewStyle("id:ctx-main-item-hist")!.opacity).toBe(0.5);
  expect(app.accessibility("id:ctx-main-check-hist")!.label).toBe("Enable Review history (18 turns)");
  expect(app.accessibility("id:ctx-main-check-hist")!.checked).toBe("false");
  expect(app.layout("id:ctx-main-segment-history")).toBeNull();
  expect(app.viewStyle("id:ctx-main-item-hist-share-fill")!.backgroundColor).toBe("#52525bff");
  expect(app.texts("id:ctx-main-filter-item-history")[0]).toContain("History 0");
  expect(app.texts("id:ctx-main-prune")).toEqual(["Prune low-priority (1)"]);
  await app.press("id:ctx-main-check-hist");
  await app.waitUntil(() => (app.texts("id:ctx-main-status")[0] ?? "").includes("hist:on"), {
    timeout: 2000,
  });
  expect(app.texts("id:ctx-main-budget")).toEqual(["99.6k / 128k (78%)"]);

  // Row hover paints hover fill; remove hover paints danger-soft.
  await app.hover("id:ctx-main-item-f1");
  await app.waitUntil(() => app.viewStyle("id:ctx-main-item-f1")?.backgroundColor === "#09090b0a", {
    timeout: 2000,
  });
  expect(app.viewStyle("id:ctx-main-item-f1")!.borderColors![0]).toBe("#09090b0e");
  await app.hover("id:ctx-main-remove-f1");
  await app.waitUntil(() => app.viewStyle("id:ctx-main-remove-f1")?.backgroundColor === "#fdf1f2ff", {
    timeout: 2000,
  });

  // Filtering to History shows only that row and shrinks the list/root.
  await app.press("id:ctx-main-filter-item-history");
  await app.waitUntil(() => !app.shows("id:ctx-main-item-f1") && app.shows("id:ctx-main-item-hist"), {
    timeout: 2000,
  });
  await app.wait(150);
  expect(b(app.layout("id:ctx-main-item-hist"))).toEqual([25, 139, 502, 69]);
  expect(app.shows("id:ctx-main-item-sys")).toBe(false);
  expect(app.shows("id:ctx-main-item-tool")).toBe(false);
  expect(b(app.layout("id:ctx-main-list"))).toEqual([17, 135, 518, 77]);
  expect(b(app.layout("id:ctx-main"))).toEqual([16, 16, 520, 246]);
  await app.press("id:ctx-main-filter-item-all");
  await app.waitUntil(() => app.shows("id:ctx-main-item-f1"), { timeout: 2000 });

  // Prune removes the unpinned low-priority item and recomputes summary/filter/label.
  await app.press("id:ctx-main-prune");
  await app.waitUntil(() => !app.shows("id:ctx-main-item-tool"), { timeout: 2000 });
  await app.wait(150);
  expect(app.texts("id:ctx-main-log")).toEqual(["compact:0|prune:1|remove:none|compacting:false"]);
  expect(app.texts("id:ctx-main-status")).toEqual(["sys:on|f1:on|hist:on"]);
  expect(app.texts("id:ctx-main-budget")).toEqual(["81.2k / 128k (63%)"]);
  expect(app.texts("id:ctx-main-prune")).toEqual(["Prune low-priority"]);
  expect(b(app.layout("id:ctx-main"))).toEqual([16, 16, 520, 385]);
  expect(app.shows("id:ctx-main-filter-item-tool")).toBe(false);
  expect(app.texts("id:ctx-main-filter-item-all")[0]).toContain("All 3");

  // Reset, filter Tool, then remove its only row: the empty message shows inline.
  await app.press("id:ctx-main-reset");
  await app.waitUntil(() => app.shows("id:ctx-main-item-tool"), { timeout: 2000 });
  await app.press("id:ctx-main-filter-item-tool");
  await app.waitUntil(() => !app.shows("id:ctx-main-item-sys") && app.shows("id:ctx-main-item-tool"), {
    timeout: 2000,
  });
  await app.press("id:ctx-main-remove-tool");
  await app.waitUntil(() => app.shows("id:ctx-main-empty"), { timeout: 2000 });
  await app.wait(150);
  expect(app.texts("id:ctx-main-empty-text")).toEqual(["No context items in this category"]);
  expect(b(app.layout("id:ctx-main-list"))).toEqual([17, 135, 518, 60]);
  expect(b(app.layout("id:ctx-main"))).toEqual([16, 16, 520, 229]);
  expect(app.texts("id:ctx-main-log")).toEqual(["compact:0|prune:1|remove:tool|compacting:false"]);
  expect(app.shows("id:ctx-main-filter-item-tool")).toBe(false);

  // Back to All, press Compact: button turns busy/disabled until the callback clears.
  await app.press("id:ctx-main-filter-item-all");
  await app.waitUntil(() => app.shows("id:ctx-main-item-sys"), { timeout: 2000 });
  await app.press("id:ctx-main-compact");
  await app.waitUntil(
    () => app.texts("id:ctx-main-log")[0] === "compact:1|prune:1|remove:tool|compacting:true",
    { timeout: 2000 },
  );
  const busyAcc = app.accessibility("id:ctx-main-compact")!;
  expect(busyAcc.busy).toBe(true);
  expect(busyAcc.disabled).toBe(true);
  await app.waitUntil(
    () => app.texts("id:ctx-main-log")[0] === "compact:1|prune:1|remove:tool|compacting:false",
    { timeout: 2000 },
  );
  const doneAcc = app.accessibility("id:ctx-main-compact")!;
  expect(doneAcc.busy).toBe(false);
  expect(doneAcc.disabled).toBe(false);
  expect(app.texts("id:ctx-main-compact")).toEqual(["Compact context"]);
});

test("context tray dark theme: card, bar segments, rows, share bar, footer and text tokens", async () => {
  const app = await open("./entries/context-tray.tsx", {
    colorScheme: "dark",
    width: 800,
    height: 4200,
    platform: "linux",
  });
  await app.waitFor("id:ctx-main-header", { timeout: 3000 });
  await app.wait(400);

  const rootStyle = app.viewStyle("id:ctx-main")!;
  expect(rootStyle.backgroundColor).toBe("#171719ff");
  expect(rootStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(rootStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(rootStyle.boxShadow).toBeTruthy();
  expect(app.viewStyle("id:ctx-main-header")!.borderColors![2]).toBe("#262629ff");
  expect(app.viewStyle("id:ctx-main-bar")!.backgroundColor).toBe("#ffffff13");
  expect(app.viewStyle("id:ctx-main-segment-system")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:ctx-main-segment-file")!.backgroundColor).toBe("#e54d2eff");
  expect(app.viewStyle("id:ctx-main-segment-history")!.backgroundColor).toBe("#a1a1aaff");
  expect(app.viewStyle("id:ctx-main-segment-tool")!.backgroundColor).toBe("#5b5bd6ff");
  const f1Style = app.viewStyle("id:ctx-main-item-f1")!;
  expect(f1Style.borderColors![0]).toBe("#ffffff0f");
  expect(f1Style.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.viewStyle("id:ctx-main-item-sys-share")!.backgroundColor).toBe("#ffffff13");
  expect(app.viewStyle("id:ctx-main-item-sys-share-fill")!.backgroundColor).toBe("#fafafaff");
  const footerStyle = app.viewStyle("id:ctx-main-footer")!;
  expect(typeof footerStyle.backgroundColor).toBe("string");
  expect(footerStyle.backgroundColor).toBeTruthy();
  expect(footerStyle.backgroundColor).not.toBe("#fafafaff");
  expect(footerStyle.borderColors![0]).toBe("#262629ff");
  expect(spa(app, "ctx-main-title")).toEqual(["#fafafaff", 14, 600, 21]);
  expect(spa(app, "ctx-main-budget")).toEqual(["#ffca16ff", 13, 600, 19.5]);
  expect(spa(app, "ctx-main-item-sys-label")).toEqual(["#fafafaff", 14, 500, 21]);
  expect(spa(app, "ctx-main-item-sys-detail")).toEqual(["#b4b4baff", 13, 400, 19.5]);
  expect(spa(app, "ctx-main-tokens-sys")).toEqual(["#d4d4d8ff", 13, 500, 19.5]);
});
