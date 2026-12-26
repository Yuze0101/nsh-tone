import { expect, open, test } from "nsh/test";
import {
  DYNAMIC_PILL_CHEVRON,
  DYNAMIC_PILL_COLLAPSED_RADIUS,
  DYNAMIC_PILL_EXIT_MS,
  DYNAMIC_PILL_EXIT_SCALE,
  DYNAMIC_PILL_EXPANDED_WIDTH,
  DYNAMIC_PILL_GLYPH,
  DYNAMIC_PILL_GLYPH_ALERT,
  DYNAMIC_PILL_GLYPH_ALERT_COMPACT,
  DYNAMIC_PILL_GLYPH_BADGE,
  DYNAMIC_PILL_GLYPH_COMPACT,
  DYNAMIC_PILL_GLYPH_ICON,
  DYNAMIC_PILL_GLYPH_ICON_COMPACT,
  DYNAMIC_PILL_HEADING_TRACKING,
  DYNAMIC_PILL_IDLE_DOT,
  DYNAMIC_PILL_MORPH_MS,
  DYNAMIC_PILL_PAD_X,
  DYNAMIC_PILL_PAD_Y,
  DYNAMIC_PILL_PANEL_GAP,
  DYNAMIC_PILL_PANEL_PAD_BOTTOM,
  DYNAMIC_PILL_PANEL_PAD_TOP,
  DYNAMIC_PILL_PANEL_PAD_X,
  DYNAMIC_PILL_PROGRESS_H,
  DYNAMIC_PILL_PROGRESS_MS,
  DYNAMIC_PILL_QUEUE_BTN,
  DYNAMIC_PILL_QUEUE_CHIP_PAD_X,
  DYNAMIC_PILL_QUEUE_CHIP_PAD_Y,
  DYNAMIC_PILL_QUEUE_DIVIDER_PAD,
  DYNAMIC_PILL_QUEUE_GAP,
  DYNAMIC_PILL_QUEUE_HEADER_PT,
  DYNAMIC_PILL_QUEUE_ICON,
  DYNAMIC_PILL_QUEUE_LIST_MAX_H,
  DYNAMIC_PILL_QUEUE_ROW_GAP,
  DYNAMIC_PILL_QUEUE_ROW_GLYPH,
  DYNAMIC_PILL_QUEUE_ROW_PAD_X,
  DYNAMIC_PILL_QUEUE_ROW_PAD_Y,
  DYNAMIC_PILL_REDUCED_MS,
  DYNAMIC_PILL_ROW_GAP,
  DYNAMIC_PILL_SNAPPY_SPRING,
  DYNAMIC_PILL_SPINNER,
  DYNAMIC_PILL_SPINNER_COMPACT,
  DYNAMIC_PILL_TRAVEL,
  canDynamicPillExpand,
  clampDynamicPillProgress,
  dynamicPillLook,
  isDynamicPillDismissibleStatus,
  resolveDynamicPillCopy,
  resolveDynamicPillMotion,
  resolveDynamicPillProgressToken,
  resolveDynamicPillQueueIndex,
  resolveDynamicPillTransform,
  shouldDynamicPillAutoDismiss,
  wrapDynamicPillQueueIndex,
  toneColor,
  toneFinishes,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

test("dynamic-pill foundation: constants, progress, expansion, queue, copy, motion and look styles", () => {
  expect(DYNAMIC_PILL_EXPANDED_WIDTH).toBe(360);
  expect(DYNAMIC_PILL_PAD_X).toBe(16);
  expect(DYNAMIC_PILL_PAD_Y).toBe(10);
  expect(DYNAMIC_PILL_ROW_GAP).toBe(8);
  expect(DYNAMIC_PILL_GLYPH).toBe(20);
  expect(DYNAMIC_PILL_GLYPH_BADGE).toBe(18);
  expect(DYNAMIC_PILL_GLYPH_COMPACT).toBe(16);
  expect(DYNAMIC_PILL_GLYPH_ICON).toBe(11);
  expect(DYNAMIC_PILL_GLYPH_ICON_COMPACT).toBe(10);
  expect(DYNAMIC_PILL_GLYPH_ALERT).toBe(12);
  expect(DYNAMIC_PILL_GLYPH_ALERT_COMPACT).toBe(10);
  expect(DYNAMIC_PILL_SPINNER).toBe(14);
  expect(DYNAMIC_PILL_SPINNER_COMPACT).toBe(12);
  expect(DYNAMIC_PILL_IDLE_DOT).toBe(8);
  expect(DYNAMIC_PILL_COLLAPSED_RADIUS).toBe(9999);
  expect(DYNAMIC_PILL_PROGRESS_H).toBe(2);
  expect(DYNAMIC_PILL_CHEVRON).toBe(13);
  expect(DYNAMIC_PILL_QUEUE_BTN).toBe(20);
  expect(DYNAMIC_PILL_QUEUE_ICON).toBe(12);
  expect(DYNAMIC_PILL_QUEUE_CHIP_PAD_X).toBe(6);
  expect(DYNAMIC_PILL_QUEUE_CHIP_PAD_Y).toBe(2);
  expect(DYNAMIC_PILL_QUEUE_DIVIDER_PAD).toBe(6);
  expect(DYNAMIC_PILL_QUEUE_GAP).toBe(4);
  expect(DYNAMIC_PILL_PANEL_PAD_X).toBe(16);
  expect(DYNAMIC_PILL_PANEL_PAD_TOP).toBe(12);
  expect(DYNAMIC_PILL_PANEL_PAD_BOTTOM).toBe(14);
  expect(DYNAMIC_PILL_PANEL_GAP).toBe(10);
  expect(DYNAMIC_PILL_QUEUE_LIST_MAX_H).toBe(176);
  expect(DYNAMIC_PILL_QUEUE_ROW_PAD_X).toBe(8);
  expect(DYNAMIC_PILL_QUEUE_ROW_PAD_Y).toBe(6);
  expect(DYNAMIC_PILL_QUEUE_ROW_GAP).toBe(8);
  expect(DYNAMIC_PILL_QUEUE_ROW_GLYPH).toBe(16);
  expect(DYNAMIC_PILL_QUEUE_HEADER_PT).toBe(10);
  expect(DYNAMIC_PILL_HEADING_TRACKING).toBe(-0.015);
  expect(DYNAMIC_PILL_EXIT_SCALE).toBe(0.94);
  expect(DYNAMIC_PILL_TRAVEL).toBe(6);
  expect(DYNAMIC_PILL_MORPH_MS).toBe(160);
  expect(DYNAMIC_PILL_EXIT_MS).toBe(110);
  expect(DYNAMIC_PILL_PROGRESS_MS).toBe(220);
  expect(DYNAMIC_PILL_REDUCED_MS).toBe(120);
  expect(DYNAMIC_PILL_SNAPPY_SPRING).toEqual({ stiffness: 520, damping: 38, mass: 0.9 });

  // Progress clamping.
  expect(clampDynamicPillProgress(undefined)).toBeNull();
  expect(clampDynamicPillProgress(Number.NaN)).toBeNull();
  expect(clampDynamicPillProgress(Number.POSITIVE_INFINITY)).toBeNull();
  expect(clampDynamicPillProgress(-10)).toBe(0);
  expect(clampDynamicPillProgress(0)).toBe(0);
  expect(clampDynamicPillProgress(62.4)).toBe(62);
  expect(clampDynamicPillProgress(62.5)).toBe(63);
  expect(clampDynamicPillProgress(150)).toBe(100);

  // Expansion rule.
  expect(canDynamicPillExpand(false, false, 1, false)).toBe(false);
  expect(canDynamicPillExpand(false, false, 1, true)).toBe(true);
  expect(canDynamicPillExpand(true, false, 1, false)).toBe(true);
  expect(canDynamicPillExpand(false, true, 1, false)).toBe(true);
  expect(canDynamicPillExpand(false, false, 2, false)).toBe(true);
  expect(canDynamicPillExpand(false, false, 0, false)).toBe(false);

  // Dismissal rules.
  expect(isDynamicPillDismissibleStatus("idle")).toBe(true);
  expect(isDynamicPillDismissibleStatus("success")).toBe(true);
  expect(isDynamicPillDismissibleStatus("loading")).toBe(false);
  expect(isDynamicPillDismissibleStatus("error")).toBe(false);
  expect(shouldDynamicPillAutoDismiss("success", 300, false, false, false)).toBe(true);
  expect(shouldDynamicPillAutoDismiss("idle", 300, false, false, false)).toBe(true);
  expect(shouldDynamicPillAutoDismiss("loading", 300, false, false, false)).toBe(false);
  expect(shouldDynamicPillAutoDismiss("error", 300, false, false, false)).toBe(false);
  expect(shouldDynamicPillAutoDismiss("success", 300, true, false, false)).toBe(false);
  expect(shouldDynamicPillAutoDismiss("success", 300, false, true, false)).toBe(false);
  expect(shouldDynamicPillAutoDismiss("success", 300, false, false, true)).toBe(false);
  expect(shouldDynamicPillAutoDismiss("success", undefined, false, false, false)).toBe(false);
  expect(shouldDynamicPillAutoDismiss("success", 0, false, false, false)).toBe(false);
  expect(shouldDynamicPillAutoDismiss("success", -5, false, false, false)).toBe(false);

  // Progress tokens.
  expect(resolveDynamicPillProgressToken("error")).toBe("tone-danger");
  expect(resolveDynamicPillProgressToken("success")).toBe("tone-success");
  expect(resolveDynamicPillProgressToken("loading")).toBe("tone-accent");
  expect(resolveDynamicPillProgressToken("idle")).toBe("tone-accent");

  // Queue index resolution and wrapping.
  expect(resolveDynamicPillQueueIndex(0, undefined, [], 0)).toBe(-1);
  expect(resolveDynamicPillQueueIndex(3, undefined, ["a", "b", "c"], 0)).toBe(0);
  expect(resolveDynamicPillQueueIndex(3, undefined, ["a", "b", "c"], 2)).toBe(2);
  expect(resolveDynamicPillQueueIndex(3, undefined, ["a", "b", "c"], 7)).toBe(2);
  expect(resolveDynamicPillQueueIndex(3, "b", ["a", "b", "c"], 0)).toBe(1);
  expect(resolveDynamicPillQueueIndex(3, "missing", ["a", "b", "c"], 2)).toBe(0);
  expect(wrapDynamicPillQueueIndex(0, 3)).toBe(0);
  expect(wrapDynamicPillQueueIndex(3, 3)).toBe(0);
  expect(wrapDynamicPillQueueIndex(-1, 3)).toBe(2);
  expect(wrapDynamicPillQueueIndex(4, 3)).toBe(1);
  expect(wrapDynamicPillQueueIndex(0, 0)).toBeNull();

  // Copy.
  const en = resolveDynamicPillCopy("en");
  expect(en.isZh).toBe(false);
  expect(en.expand).toBe("Expand status details");
  expect(en.collapse).toBe("Collapse status details");
  expect(en.previous).toBe("Previous task");
  expect(en.next).toBe("Next task");
  expect(en.queueTitle(3)).toBe("Task Queue (3)");
  const zh = resolveDynamicPillCopy("zh-CN");
  expect(zh.isZh).toBe(true);
  expect(zh.expand).toBe("展开状态详情");
  expect(zh.collapse).toBe("收起状态详情");
  expect(zh.previous).toBe("上一个任务");
  expect(zh.next).toBe("下一个任务");
  expect(zh.queueTitle(2)).toBe("任务队列 (2)");

  // Motion specs.
  expect(resolveDynamicPillMotion({})).toEqual({
    reduced: false,
    instant: false,
    enterMs: 370,
    exitMs: 110,
    progressMs: 220,
    radiusMs: 160,
  });
  expect(resolveDynamicPillMotion({ reduced: true })).toEqual({
    reduced: true,
    instant: false,
    enterMs: 120,
    exitMs: 120,
    progressMs: 120,
    radiusMs: 120,
  });
  expect(resolveDynamicPillMotion({ reduced: true, instant: true })).toEqual({
    reduced: true,
    instant: true,
    enterMs: 0,
    exitMs: 0,
    progressMs: 0,
    radiusMs: 0,
  });
  expect(resolveDynamicPillTransform("top")).toEqual({ y: -6, scale: 0.94 });
  expect(resolveDynamicPillTransform("bottom")).toEqual({ y: 6, scale: 0.94 });
  expect(resolveDynamicPillTransform("inline")).toEqual({ y: 6, scale: 0.94 });

  // Look: collapsed pill, expanded pill, glyphs, label, progress, chevron, pager, panel.
  const collapsed = dynamicPillLook();
  expect(collapsed.position).toBe("inline");
  expect(collapsed.expanded).toBe(false);
  const pill = rec(collapsed.pillStyle());
  expect(pill.backgroundColor).toBe("#ffffffff");
  expect(pill.borderWidth).toBe(1);
  expect(pill.borderColor).toBe("#e8e8ebff");
  expect(pill.borderCurve).toBe("continuous");
  expect(pill.borderRadius).toBe(9999);
  expect(pill.boxShadow).toBe(toneFinishes().elevation.shadowPopover);
  expect(pill.width).toBeUndefined();
  expect(pill.transitionProperty).toBe("border-radius");
  expect(pill.transitionDuration).toBe(160);
  const expanded = dynamicPillLook({ expanded: true });
  const ep = rec(expanded.pillStyle());
  expect(ep.width).toBe(360);
  expect(ep.maxWidth).toBe("100%");
  expect(ep.borderRadius).toBe(22);
  const styled = rec(dynamicPillLook({ style: { alignSelf: "flex-start" } }).pillStyle());
  expect(styled.alignSelf).toBe("flex-start");

  const row = rec(collapsed.rowStyle);
  expect(row.flexDirection).toBe("row");
  expect(row.alignItems).toBe("center");
  expect(row.gap).toBe(8);
  expect(row.paddingHorizontal).toBe(16);
  expect(row.paddingVertical).toBe(10);
  expect(rec(collapsed.toggleStyle).flexGrow).toBe(1);
  expect(rec(collapsed.glyphWrapStyle).width).toBe(20);
  expect(rec(collapsed.glyphWrapStyle).borderRadius).toBe(9999);
  expect(rec(collapsed.idleDotStyle).width).toBe(8);
  expect(rec(collapsed.idleDotStyle).backgroundColor).toBe(toneColor("tone-ink-muted"));
  const okBadge = rec(collapsed.glyphBadgeStyle("success", false));
  expect(okBadge.width).toBe(18);
  expect(okBadge.backgroundColor).toBe(toneColor("tone-success-soft"));
  const errBadge = rec(collapsed.glyphBadgeStyle("error", true));
  expect(errBadge.width).toBe(16);
  expect(errBadge.backgroundColor).toBe(toneColor("tone-danger-soft"));
  expect(collapsed.glyphIconTint("success")).toBe(toneColor("tone-success-ink"));
  expect(collapsed.glyphIconTint("error")).toBe(toneColor("tone-danger-ink"));
  expect(collapsed.glyphIconTint("loading")).toBe(toneColor("tone-accent-ink"));
  expect(collapsed.glyphIconTint("idle")).toBe(toneColor("tone-ink-secondary"));

  const label = rec(collapsed.labelStyle);
  expect(label.fontSize).toBe(13);
  expect(label.fontWeight).toBe(500);
  expect(label.color).toBe("#09090bff");
  expect(Number(label.letterSpacing.toFixed(3))).toBe(-0.195);
  expect(rec(collapsed.detailStyle).fontSize).toBe(13);
  expect(rec(collapsed.detailStyle).color).toBe(toneColor("tone-ink-muted"));
  expect(rec(collapsed.percentStyle(false)).fontWeight).toBe(400);
  expect(rec(collapsed.percentStyle(true)).fontWeight).toBe(500);
  expect(rec(collapsed.percentStyle(true)).color).toBe(toneColor("tone-ink-secondary"));
  expect(rec(collapsed.chevronWrapStyle).marginLeft).toBe("auto");
  expect(rec(collapsed.chevronStyle(false)).transform).toBe("rotate(0deg)");
  expect(rec(collapsed.chevronStyle(true)).transform).toBe("rotate(180deg)");
  expect(rec(collapsed.chevronStyle(true)).transitionTimingFunction).toContain("spring(520");
  expect(collapsed.chevronTint).toBe(toneColor("tone-ink-faint"));

  const pager = rec(collapsed.queuePagerStyle);
  expect(pager.flexDirection).toBe("row");
  expect(pager.gap).toBe(4);
  expect(pager.borderLeftWidth).toBe(1);
  expect(pager.paddingLeft).toBe(6);
  expect(rec(collapsed.queueChipStyle).backgroundColor).toBe(toneColor("tone-bg-subtle"));
  expect(rec(collapsed.queueButtonStyle(false)).width).toBe(20);
  expect(rec(collapsed.queueButtonStyle(true)).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(collapsed.queueButtonTint(false)).toBe(toneColor("tone-ink-muted"));
  expect(collapsed.queueButtonTint(true)).toBe(toneColor("tone-ink"));

  const track = rec(collapsed.progressTrackStyle);
  expect(track.height).toBe(2);
  expect(track.backgroundColor).toBe(toneColor("tone-border-subtle"));
  const fill62 = rec(collapsed.progressFillStyle(62, "loading"));
  expect(fill62.backgroundColor).toBe(toneColor("tone-accent"));
  expect(fill62.transform).toBe("scaleX(0.62)");
  expect(fill62.transformOrigin).toBe("left center");
  expect(fill62.transitionProperty).toBe("transform");
  expect(fill62.transitionDuration).toBe(220);
  expect(rec(collapsed.progressFillStyle(150, "error")).transform).toBe("scaleX(1)");
  expect(rec(collapsed.progressFillStyle(150, "error")).backgroundColor).toBe(toneColor("tone-danger"));
  expect(rec(collapsed.progressFillStyle(-4, "success")).transform).toBe("scaleX(0)");
  expect(rec(collapsed.progressFillStyle(50, "success")).backgroundColor).toBe(toneColor("tone-success"));
  const rtlLook = dynamicPillLook({ locale: "ar" });
  expect(rec(rtlLook.progressFillStyle(50, "loading")).transformOrigin).toBe("right center");

  const panel = rec(collapsed.panelStyle);
  expect(panel.borderTopWidth).toBe(1);
  expect(panel.borderTopColor).toBe(toneColor("tone-border-subtle"));
  expect(panel.paddingHorizontal).toBe(16);
  expect(panel.paddingTop).toBe(12);
  expect(panel.paddingBottom).toBe(14);
  expect(panel.gap).toBe(10);
  expect(rec(collapsed.queueSectionStyle).paddingTop).toBe(10);
  expect(rec(collapsed.queueListStyle).maxHeight).toBe(176);
  const rowCur = rec(collapsed.queueRowStyle(true, false));
  expect(rowCur.borderColor).toBe(toneColor("tone-border"));
  expect(rowCur.backgroundColor).toBe(toneColor("tone-bg-selected"));
  const rowHov = rec(collapsed.queueRowStyle(false, true));
  expect(rowHov.borderColor).toBe("#00000000");
  expect(rowHov.backgroundColor).toBe(toneColor("tone-bg-hover"));

  // Pill motion styles: inline/bottom +6, top −6, gentle spring enter, exit curve exit.
  const inlineEnter = rec(collapsed.pillMotionStyle("entering"));
  expect(inlineEnter.opacity).toBe(0);
  expect(inlineEnter.transform).toBe("translateY(6px) scale(0.94)");
  expect(inlineEnter.transitionTimingFunction).toContain("spring(320");
  const inlineShown = rec(collapsed.pillMotionStyle("shown"));
  expect(inlineShown.opacity).toBe(1);
  expect(inlineShown.transform).toBe("translateY(0px) scale(1)");
  expect(rec(collapsed.pillMotionStyle("exiting")).transitionTimingFunction).toContain("cubic-bezier(0.4, 0, 1, 1)");
  expect(rec(collapsed.pillMotionStyle("exiting")).transitionDuration).toBe(110);
  expect(rec(collapsed.pillMotionStyle("hidden")).opacity).toBe(0);
  const topLook = dynamicPillLook({ position: "top" });
  expect(rec(topLook.pillMotionStyle("entering")).transform).toBe("translateY(-6px) scale(0.94)");
  expect(rec(topLook.pillMotionStyle("exiting")).transform).toBe("translateY(-6px) scale(0.94)");
  const bottomLook = dynamicPillLook({ position: "bottom" });
  expect(rec(bottomLook.pillMotionStyle("entering")).transform).toBe("translateY(6px) scale(0.94)");
  const topLayer = rec(topLook.floatingLayerStyle);
  expect(topLayer.top).toBe(14);
  expect(topLayer.bottom).toBeUndefined();
  expect(topLayer.left).toBe(0);
  expect(topLayer.right).toBe(0);
  expect(topLayer.alignItems).toBe("center");
  expect(topLayer.paddingHorizontal).toBe(16);
  expect(topLayer.zIndex).toBe(70);
  expect(topLayer.pointerEvents).toBe("box-none");
  const bottomLayerStyle = rec(bottomLook.floatingLayerStyle);
  expect(bottomLayerStyle.bottom).toBe(16);
  expect(bottomLayerStyle.top).toBeUndefined();
});

test("dynamic-pill static light: collapsed loading pill, plain idle pill, custom icon and queue host", async () => {
  const app = await open("./entries/dynamic-pill.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1000,
    platform: "linux",
  });
  await app.waitFor("id:dp-main", { timeout: 3000 });
  await app.wait(400);

  // Loading pill: 399×52 (row 397×48 inside the 1pt border), spinner 14pt in a 20pt glyph circle.
  expect(b(app.layout("id:dp-main"))).toEqual([20, 121, 399, 52]);
  expect(b(app.layout("id:dp-main-row"))).toEqual([21, 122, 397, 48]);
  expect(b(app.layout("id:dp-main-toggle"))).toEqual([37, 136, 295, 20]);
  expect(b(app.layout("id:dp-main-glyph"))).toEqual([37, 136, 20, 20]);
  expect(b(app.layout("id:dp-main-spinner"))).toEqual([37, 139, 14, 14]);
  expect(b(app.layout("id:dp-main-label"))).toEqual([65, 137, 172, 18]);
  expect(b(app.layout("id:dp-main-detail"))).toEqual([245, 137, 36, 18]);
  expect(b(app.layout("id:dp-main-percent"))).toEqual([289, 137, 22, 18]);
  expect(b(app.layout("id:dp-main-chevron-wrap"))).toEqual([319, 140, 13, 13]);
  expect(b(app.layout("id:dp-main-action"))).toEqual([340, 132, 62, 28]);
  // The 2pt hairline sits under the row and the fill spans the full inner width (scaleX 0.62).
  expect(b(app.layout("id:dp-main-hairline"))).toEqual([21, 170, 397, 2]);
  expect(b(app.layout("id:dp-main-progress-fill"))).toEqual([21, 170, 397, 2]);
  expect(app.layout("id:dp-main-panel")).toBeNull();
  expect(app.texts("id:dp-main")).toEqual(["Syncing 46 workspaces...37 ms62%Retry"]);
  expect(app.texts("id:dp-status-line")).toEqual(["loading · expanded:false · none"]);

  // Tokens: floating paper, pill corners, border, popover shadow; hairline track and accent fill.
  const main = app.viewStyle("id:dp-main")!;
  expect(main.backgroundColor).toBe("#ffffffff");
  expect(main.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(main.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(main.boxShadow).toEqual([
    { x: 0, y: 2, blur: 6, spread: -1, color: "#09090b0d", inset: false },
    { x: 0, y: 12, blur: 28, spread: -8, color: "#09090b1c", inset: false },
  ]);
  expect(app.viewStyle("id:dp-main-hairline")!.backgroundColor).toBe("#09090b0e");
  expect(app.viewStyle("id:dp-main-progress-fill")!.backgroundColor).toBe("#09090bff");

  // Accessibility: status row live region, expandable button with aria-expanded, progressbar loading.
  expect(app.accessibility("id:dp-main-row")).toMatchObject({ role: "status" });
  expect(app.accessibility("id:dp-main-toggle")).toMatchObject({
    role: "button",
    label: "Expand status details",
    expanded: false,
  });
  expect(app.accessibility("id:dp-main-toggle")!.children.map((c: any) => `${c.role}:${c.busy}`)).toEqual([
    "progressbar:true",
  ]);

  // Plain idle pill: no expandable content → disabled toggle (no chevron), idle dot 8pt, 42pt tall.
  expect(b(app.layout("id:dp-plain"))).toEqual([20, 245, 148, 42]);
  expect(b(app.layout("id:dp-plain-idle-dot"))).toEqual([43, 262, 8, 8]);
  expect(app.accessibility("id:dp-plain-toggle")).toMatchObject({ role: "button", disabled: true });
  expect(app.accessibility("id:dp-plain-toggle")!.label).toBeUndefined();
  expect(app.layout("id:dp-plain-chevron-wrap")).toBeNull();

  // Custom idle icon replaces the dot.
  expect(app.layout("id:dp-icon-idle-dot")).toBeNull();
  expect(b(app.layout("id:dp-icon-node"))).toEqual([44, 315, 7, 14]);
  expect(app.texts("id:dp-icon")).toEqual(["★Custom icon"]);

  // Queue host collapsed: pager chip 1/3 with 20pt prev/next buttons and divider.
  expect(b(app.layout("id:dp-queue"))).toEqual([20, 187, 397, 44]);
  expect(b(app.layout("id:dp-queue-queue-chip"))).toEqual([318, 198, 34, 20]);
  expect(b(app.layout("id:dp-queue-queue-prev"))).toEqual([356, 198, 20, 20]);
  expect(b(app.layout("id:dp-queue-queue-next"))).toEqual([380, 198, 20, 20]);
  expect(app.texts("id:dp-queue-queue-chip-text")).toEqual(["1/3"]);
  expect(app.accessibility("id:dp-queue-queue-prev")!.label).toBe("Previous task");
  expect(app.accessibility("id:dp-queue-queue-next")!.label).toBe("Next task");
  // Chip token: subtle fill #fafafaff (muted), 6pt corners.
  expect(app.viewStyle("id:dp-queue-queue-chip")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:dp-queue-queue-chip")!.cornerRadii).toEqual([6, 6, 6, 6]);
});

test("dynamic-pill interactions: expand/collapse with Escape, queue paging and rows, locale, auto-dismiss, status glyphs", async () => {
  const app = await open("./entries/dynamic-pill.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1000,
    platform: "linux",
  });
  await app.waitFor("id:dp-main", { timeout: 3000 });
  await app.wait(300);

  // Expanding morphs the capsule to 360×134 with an xl-radius panel: summary, progress bar, content.
  await app.press("id:dp-main-toggle");
  await app.waitFor("id:dp-main-panel-body", { timeout: 3000 });
  await app.wait(400);
  expect(b(app.layout("id:dp-main"))).toEqual([20, 121, 360, 134]);
  expect(app.viewStyle("id:dp-main")!.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(b(app.layout("id:dp-main-panel-body"))).toEqual([21, 170, 358, 84]);
  expect(b(app.layout("id:dp-main-panel-summary"))).toEqual([37, 183, 326, 18]);
  expect(b(app.layout("id:dp-main-panel-progress"))).toEqual([37, 211, 326, 2]);
  expect(b(app.layout("id:dp-main-expanded-content"))).toEqual([37, 223, 326, 17]);
  expect(app.texts("id:dp-main-panel-percent")).toEqual(["62%"]);
  expect(app.texts("id:dp-main-expanded-content")).toEqual(["46 / 46 workspaces synced"]);
  expect(app.texts("id:dp-status-line")).toEqual(["loading · expanded:true · toggle:true"]);
  expect(app.accessibility("id:dp-main-toggle")).toMatchObject({
    role: "button",
    label: "Collapse status details",
    expanded: true,
  });
  expect(app.accessibility("id:dp-main-panel-progress")).toMatchObject({
    role: "progressbar",
    label: "Progress",
    value: "62%",
  });
  // Collapsed inline detail / percent / hairline hide while expanded.
  expect(app.layout("id:dp-main-hairline")).toBeNull();
  expect(app.layout("id:dp-main-detail")).toBeNull();
  expect(app.layout("id:dp-main-percent")).toBeNull();

  // Escape collapses the expanded panel back to the 399×52 capsule.
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:dp-main-panel-body") === null, { timeout: 3000 });
  expect(app.layout("id:dp-main")!.width).toBe(399);
  expect(app.texts("id:dp-status-line")).toEqual(["loading · expanded:false · toggle:false"]);
  expect(app.layout("id:dp-main-hairline")).not.toBeNull();

  // Queue paging: next → item B (success, 2/3), prev wraps to C (error), row press selects item.
  await app.press("id:dp-queue-toggle");
  await app.waitFor("id:dp-queue-panel-body", { timeout: 3000 });
  await app.wait(300);
  expect(app.texts("id:dp-queue-queue-title")).toEqual(["Task Queue (3)"]);
  expect(b(app.layout("id:dp-queue-queue-row-a"))).toEqual([37, 318, 326, 50]);
  expect(b(app.layout("id:dp-queue-queue-row-b"))).toEqual([37, 372, 326, 50]);
  expect(b(app.layout("id:dp-queue-queue-row-c"))).toEqual([37, 426, 326, 50]);
  expect(app.accessibility("id:dp-queue-queue-row-b")).toMatchObject({
    role: "button",
    label: "Indexed workspace B 41 ms 100%",
  });
  await app.press("id:dp-queue-queue-next");
  await app.waitUntil(() => app.texts("id:dp-status-line")[0]!.includes("queue:b"), { timeout: 3000 });
  expect(app.texts("id:dp-queue-queue-chip-text")).toEqual(["2/3"]);
  expect(app.accessibility("id:dp-queue-queue-row-b")!.selected).toBe(true);
  expect(app.accessibility("id:dp-queue-queue-row-a")!.selected).toBe(false);
  await app.press("id:dp-queue-queue-prev");
  await app.waitUntil(() => app.texts("id:dp-status-line")[0]!.includes("queue:a"), { timeout: 3000 });
  expect(app.texts("id:dp-queue-queue-chip-text")).toEqual(["1/3"]);
  await app.press("id:dp-queue-queue-row-c");
  await app.waitUntil(() => app.texts("id:dp-status-line")[0]!.includes("queue:c"), { timeout: 3000 });
  expect(app.texts("id:dp-queue-queue-chip-text")).toEqual(["3/3"]);
  // Queue item C is an error: the capsule glyph switches to the danger badge and the progress hides (no progress passed).
  expect(app.layout("id:dp-queue-glyph-badge")).not.toBeNull();
  expect(app.viewStyle("id:dp-queue-glyph-badge")!.backgroundColor).toBe("#fdf1f2ff");

  // Locale switch: zh labels for expand, previous, and custom content.
  await app.press("id:dp-toggle-locale", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:dp-main")[0]!.startsWith("正在同步"), { timeout: 3000 });
  expect(app.accessibility("id:dp-main-toggle")!.label).toBe("展开状态详情");
  expect(app.accessibility("id:dp-queue-queue-prev")!.label).toBe("上一个任务");
  expect(app.texts("id:dp-queue-queue-title")).toEqual(["任务队列 (3)"]);
  expect(app.texts("id:dp-action")).toEqual(["重试"]);
  await app.press("id:dp-action");
  await app.waitUntil(() => app.texts("id:dp-status-line")[0]!.endsWith("action"), { timeout: 3000 });

  // Status switch idle: no spinner, action still present; idle dot glyph.
  await app.press("id:dp-queue-toggle");
  await app.wait(300);
  await app.press("id:dp-set-idle", { position: { x: 1, y: 1 } });
  await app.wait(300);
  expect(app.layout("id:dp-main-idle-dot")).not.toBeNull();
  expect(app.layout("id:dp-main-spinner")).toBeNull();
  expect(app.texts("id:dp-main")).toEqual(["同步服务待命37 ms62%重试"]);

  // Auto-dismiss: switching to success with a 300ms delay dismisses the pill after the countdown and fires onDismiss.
  await app.press("id:dp-toggle-locale", { position: { x: 1, y: 1 } });
  await app.press("id:dp-toggle-auto", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:dp-dismissed")[0] === "dismissed:1", { timeout: 3000 });
  expect(app.layout("id:dp-auto")).toBeNull();
});

test("dynamic-pill floating positions and dark theme: top expanded / bottom error over Overlay layers", async () => {
  const app = await open("./entries/dynamic-pill-float.tsx", {
    colorScheme: "light",
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.waitFor("id:dpf-top", { timeout: 3000 });
  await app.wait(400);

  // Top: expanded success pill 360 wide centred at the top (14pt inset), 22pt corners.
  expect(b(app.layout("id:dpf-top"))).toEqual([270, 14, 360, 116]);
  expect(b(app.layout("id:dpf-top-layer"))).toEqual([0, 14, 900, 116]);
  expect(b(app.layout("id:dpf-top-panel-body"))).toEqual([271, 55, 358, 74]);
  expect(app.viewStyle("id:dpf-top")!.cornerRadii).toEqual([22, 22, 22, 22]);
  // Bottom: collapsed error pill 301×44, bottom inset 16 → y 640, danger badge 18pt.
  expect(b(app.layout("id:dpf-bottom"))).toEqual([300, 640, 301, 44]);
  expect(b(app.layout("id:dpf-bottom-layer"))).toEqual([0, 640, 900, 44]);
  expect(b(app.layout("id:dpf-bottom-glyph-badge"))).toEqual([318, 652, 18, 18]);
  expect(app.viewStyle("id:dpf-bottom-glyph-badge")!.backgroundColor).toBe("#fdf1f2ff");
  expect(app.viewStyle("id:dpf-bottom")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  // Toggling bottom off removes its layer from the accessibility tree too.
  await app.press("id:dpf-toggle-bottom", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.layout("id:dpf-bottom") === null, { timeout: 3000 });
  expect(app.layout("id:dpf-bottom-layer")).toBeNull();

  // Dark scheme: dark popover paper with strong edge, dark danger-soft badge.
  const dark = await open("./entries/dynamic-pill-float.tsx", {
    colorScheme: "dark",
    width: 900,
    height: 700,
    platform: "linux",
  });
  await dark.waitFor("id:dpf-top", { timeout: 3000 });
  await dark.wait(400);
  const top = dark.viewStyle("id:dpf-top")!;
  expect(top.backgroundColor).toBe("#1d1d20ff");
  expect(top.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(top.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(top.boxShadow).toEqual([
    { x: 0, y: 12, blur: 32, spread: -8, color: "#0000008f", inset: false },
    { x: 0, y: 4, blur: 10, spread: -2, color: "#00000057", inset: false },
  ]);
  expect(dark.viewStyle("id:dpf-bottom-glyph-badge")!.backgroundColor).toBe("#cf2e3329");
});
