import { expect, open, test } from "nsh/test";
import {
  REASONING_PANEL_BODY_PAD_X,
  REASONING_PANEL_BODY_PAD_Y,
  REASONING_PANEL_CAPTION_LEADING,
  REASONING_PANEL_CLOSE_DELAY_MS,
  REASONING_PANEL_HEADER_GAP,
  REASONING_PANEL_HEADER_ICON_GAP,
  REASONING_PANEL_HEADER_PAD_X,
  REASONING_PANEL_HEADER_PAD_Y,
  REASONING_PANEL_MAX_HEIGHT,
  REASONING_PANEL_MIN_ELAPSED,
  REASONING_PANEL_RAIL_GAP,
  REASONING_PANEL_RAIL_INDENT,
  REASONING_PANEL_RAIL_RULE,
  REASONING_PANEL_RELAXED_LEADING,
  REASONING_PANEL_STEP_GAP,
  REASONING_PANEL_STEP_NUMBER_GAP,
  REASONING_PANEL_TICK_MS,
  REASONING_PANEL_TOUCH_TARGET,
  formatReasoningHeaderLabel,
  formatReasoningSeconds,
  reasoningElapsedAt,
  reasoningHasContent,
  reasoningHasSteps,
  reasoningPanelLook,
  reasoningStartMs,
  reasoningStepNumber,
  resolveReasoningPanelAutoTransition,
  resolveReasoningPanelCopy,
  resolveReasoningPanelDuration,
  resolveReasoningPanelInitialOpen,
  resolveReasoningPanelOpen,
  resolveReasoningPanelStatus,
  resolveReasoningPanelTitle,
  resolveReasoningPanelVariant,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;

test("reasoning panel foundation: constants, copy, transitions, elapsed and look styles", () => {
  // Constants.
  expect(REASONING_PANEL_MAX_HEIGHT).toBe(360);
  expect(REASONING_PANEL_CLOSE_DELAY_MS).toBe(240);
  expect(REASONING_PANEL_TICK_MS).toBe(100);
  expect(REASONING_PANEL_MIN_ELAPSED).toBe(0.1);
  expect(REASONING_PANEL_HEADER_PAD_X).toBe(14);
  expect(REASONING_PANEL_HEADER_PAD_Y).toBe(10);
  expect(REASONING_PANEL_HEADER_GAP).toBe(12);
  expect(REASONING_PANEL_HEADER_ICON_GAP).toBe(8);
  expect(REASONING_PANEL_BODY_PAD_X).toBe(16);
  expect(REASONING_PANEL_BODY_PAD_Y).toBe(12);
  expect(REASONING_PANEL_RAIL_GAP).toBe(8);
  expect(REASONING_PANEL_RAIL_RULE).toBe(2);
  expect(REASONING_PANEL_RAIL_INDENT).toBe(14);
  expect(REASONING_PANEL_STEP_GAP).toBe(6);
  expect(REASONING_PANEL_STEP_NUMBER_GAP).toBe(6);
  expect(REASONING_PANEL_TOUCH_TARGET).toBe(44);
  expect(REASONING_PANEL_CAPTION_LEADING).toBe(1.5);
  expect(REASONING_PANEL_RELAXED_LEADING).toBe(1.625);

  // Status, duration and seconds formatting.
  expect(resolveReasoningPanelStatus("thinking")).toBe("thinking");
  expect(resolveReasoningPanelStatus("done")).toBe("done");
  expect(resolveReasoningPanelStatus(undefined)).toBe("done");
  expect(resolveReasoningPanelStatus(null)).toBe("done");
  expect(resolveReasoningPanelStatus("bogus")).toBe("done");
  expect(resolveReasoningPanelDuration()).toBe(0);
  expect(resolveReasoningPanelDuration(1.8)).toBe(1.8);
  expect(resolveReasoningPanelDuration(-2)).toBe(0);
  expect(resolveReasoningPanelDuration(Number.NaN)).toBe(0);
  expect(resolveReasoningPanelDuration(Number.POSITIVE_INFINITY)).toBe(0);
  expect(formatReasoningSeconds(0)).toBe("0.0");
  expect(formatReasoningSeconds(1.84)).toBe("1.8");
  expect(formatReasoningSeconds(12.36)).toBe("12.4");
  expect(formatReasoningSeconds(-1)).toBe("0.0");
  expect(formatReasoningSeconds(Number.NaN)).toBe("0.0");

  // Copy: English default, Chinese for any zh* tag.
  const EN = {
    thinkingPrefix: "Reasoning",
    thinkingSeparator: " · ",
    thinkingSuffix: "s",
    donePrefix: "Thought for",
    doneSeparator: " ",
    doneSuffix: "s",
  };
  const ZH = {
    thinkingPrefix: "深度推理中",
    thinkingSeparator: " · ",
    thinkingSuffix: "s",
    donePrefix: "已思考",
    doneSeparator: " ",
    doneSuffix: " 秒",
  };
  expect(resolveReasoningPanelCopy()).toEqual(EN);
  expect(resolveReasoningPanelCopy("en")).toEqual(EN);
  expect(resolveReasoningPanelCopy("zh")).toEqual(ZH);
  expect(resolveReasoningPanelCopy("zh-CN")).toEqual(ZH);
  expect(resolveReasoningPanelCopy("ZH-TW")).toEqual(ZH);

  // Header labels.
  expect(formatReasoningHeaderLabel("thinking", 1.8, "en")).toBe("Reasoning · 1.8s");
  expect(formatReasoningHeaderLabel("done", 1.8, "en")).toBe("Thought for 1.8s");
  expect(formatReasoningHeaderLabel("done", 1.8)).toBe("Thought for 1.8s");
  expect(formatReasoningHeaderLabel("thinking", 0.4, "zh")).toBe("深度推理中 · 0.4s");
  expect(formatReasoningHeaderLabel("done", 12.3, "zh-CN")).toBe("已思考 12.3 秒");
  expect(formatReasoningHeaderLabel("bogus", -3, "en")).toBe("Thought for 0.0s");

  // Title override wins (including an empty string).
  expect(resolveReasoningPanelTitle("Reviewed 3 sources", "done", 5, "en")).toBe("Reviewed 3 sources");
  expect(resolveReasoningPanelTitle("", "done", 5, "en")).toBe("");
  expect(resolveReasoningPanelTitle(undefined, "thinking", 0.25, "en")).toBe("Reasoning · 0.3s");

  // Initial / controlled open state.
  expect(resolveReasoningPanelInitialOpen(undefined, "thinking")).toBe(true);
  expect(resolveReasoningPanelInitialOpen(undefined, "done")).toBe(false);
  expect(resolveReasoningPanelInitialOpen(false, "thinking")).toBe(false);
  expect(resolveReasoningPanelInitialOpen(true, "done")).toBe(true);
  expect(resolveReasoningPanelOpen(undefined, true)).toBe(true);
  expect(resolveReasoningPanelOpen(false, true)).toBe(false);
  expect(resolveReasoningPanelOpen(true, false)).toBe(true);

  // Status transitions: done → thinking opens, thinking → done schedules close.
  expect(resolveReasoningPanelAutoTransition("done", "thinking")).toBe("open");
  expect(resolveReasoningPanelAutoTransition("thinking", "done")).toBe("close");
  expect(resolveReasoningPanelAutoTransition("thinking", "thinking")).toBe("none");
  expect(resolveReasoningPanelAutoTransition("done", "done")).toBe("none");

  // Elapsed timer helpers.
  expect(reasoningStartMs(10000, 1.8)).toBe(8200);
  expect(reasoningStartMs(5000, undefined)).toBe(5000);
  expect(reasoningStartMs(5000, -4)).toBe(5000);
  expect(reasoningElapsedAt(8200, 10000)).toBe(1.8);
  expect(reasoningElapsedAt(0, 50)).toBe(0.1);
  expect(reasoningElapsedAt(0, 250)).toBe(0.25);
  expect(reasoningElapsedAt(Number.NaN, 250)).toBe(0.1);

  // Steps / content guards and step numbers.
  expect(reasoningHasSteps()).toBe(false);
  expect(reasoningHasSteps([])).toBe(false);
  expect(reasoningHasSteps(["a"])).toBe(true);
  expect(reasoningHasContent()).toBe(false);
  expect(reasoningHasContent(null)).toBe(false);
  expect(reasoningHasContent("")).toBe(false);
  expect(reasoningHasContent(false)).toBe(false);
  expect(reasoningHasContent(0)).toBe(false);
  expect(reasoningHasContent("note")).toBe(true);
  expect(reasoningHasContent({ type: "View" })).toBe(true);
  expect(reasoningStepNumber(0)).toBe("01.");
  expect(reasoningStepNumber(9)).toBe("10.");
  expect(reasoningStepNumber(99)).toBe("100.");

  // Look styles (light tokens).
  const look = reasoningPanelLook({ style: { marginTop: 4 } });
  const root = rec(look.rootStyle);
  expect(root.width).toBe("100%");
  expect(root.flexDirection).toBe("column");
  expect(root.minWidth).toBe(0);
  expect(root.borderRadius).toBe(22);
  expect(root.borderWidth).toBe(1);
  expect(root.borderColor).toBe("#e8e8ebff");
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.marginTop).toBe(4);
  const header = rec(look.headerStyle);
  expect(header.width).toBe("100%");
  expect(header.flexDirection).toBe("row");
  expect(header.justifyContent).toBe("space-between");
  expect(header.alignItems).toBe("center");
  expect(header.gap).toBe(12);
  expect(header.paddingHorizontal).toBe(14);
  expect(header.paddingVertical).toBe(10);
  expect(header.backgroundColor).toBe("transparent");
  expect(header.transitionProperty).toContain("background-color");
  expect(String(rec(look.headerFocusVisibleStyle).boxShadow)).toContain("0 0");
  const left = rec(look.headerLeftStyle);
  expect(left.flexDirection).toBe("row");
  expect(left.gap).toBe(8);
  expect(left.flexGrow).toBe(1);
  expect(left.flexShrink).toBe(1);
  const iconBox = rec(look.statusIconStyle);
  expect(iconBox.width).toBe(14);
  expect(iconBox.height).toBe(14);
  expect(iconBox.flexShrink).toBe(0);
  const thinkingLabel = rec(look.headerLabelStyle("thinking"));
  expect(thinkingLabel.fontSize).toBe(14);
  expect(thinkingLabel.fontWeight).toBe(500);
  expect(thinkingLabel.lineHeight).toBe(21);
  expect(thinkingLabel.color).toBe("#4c4c52ff");
  expect(thinkingLabel.fontVariant).toEqual(["tabular-nums"]);
  expect(thinkingLabel.numberOfLines).toBe(1);
  expect(thinkingLabel.textOverflow).toBe("ellipsis");
  expect(rec(look.headerLabelStyle("done")).color).toBe("#323236ff");
  const chevronOpen = rec(look.chevronStyle(true));
  expect(chevronOpen.transform).toBe("rotate(180deg)");
  expect(chevronOpen.transitionProperty).toBe("transform");
  expect(rec(look.chevronStyle(false)).transform).toBe("rotate(0deg)");
  const panel = rec(look.panelStyle);
  expect(panel.borderTopWidth).toBe(1);
  expect(panel.borderTopColor).toBe("#09090b0e");
  const scroll = rec(look.scrollStyle);
  expect(scroll.maxHeight).toBe(360);
  expect(scroll.width).toBe("100%");
  const body = rec(look.bodyStyle);
  expect(body.paddingHorizontal).toBe(16);
  expect(body.paddingVertical).toBe(12);
  const rail = rec(look.railStyle);
  expect(rail.flexDirection).toBe("column");
  expect(rail.gap).toBe(8);
  expect(rail.borderStartWidth).toBe(2);
  expect(rail.borderStartColor).toBe("#e8e8ebff");
  expect(rail.paddingStart).toBe(14);
  expect(rec(look.stepsStyle).gap).toBe(6);
  expect(rec(look.stepRowStyle).alignItems).toBe("baseline");
  expect(rec(look.stepRowStyle).flexDirection).toBe("row");
  const num = rec(look.stepNumberStyle);
  expect(num.fontSize).toBe(14);
  expect(num.fontWeight).toBe(400);
  expect(num.lineHeight).toBe(23);
  expect(num.color).toBe("#5e5e65ff");
  expect(num.marginEnd).toBe(6);
  expect(num.fontVariant).toEqual(["tabular-nums"]);
  const step = rec(look.stepTextStyle);
  expect(step.fontSize).toBe(14);
  expect(step.lineHeight).toBe(23);
  expect(step.color).toBe("#4c4c52ff");
  const contentText = rec(look.contentTextStyle);
  expect(contentText.fontSize).toBe(14);
  expect(contentText.lineHeight).toBe(23);
  expect(contentText.color).toBe("#4c4c52ff");
  expect(rec(look.contentStyle).flexDirection).toBe("column");
  expect(look.mutedInk).toBe("#4c4c52ff");
  expect(look.faintInk).toBe("#5e5e65ff");
});

test("ToneReasoningPanel renders the done, title, localized, content and empty variants", async () => {
  const app = await open("./entries/reasoning-panel.tsx", { colorScheme: "light", width: 560, height: 1600, platform: "linux" });
  await app.waitFor("id:rp-done-header", { timeout: 3000 });
  await app.wait(300);

  // Done panel: card, header row, check glyph, label, chevron, revealed body and numbered steps.
  expect(app.layout("id:rp-done")).toMatchObject({ x: 16, y: 16, width: 528, height: 149 });
  const rootStyle = app.viewStyle("id:rp-done")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(rootStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(rootStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(app.layout("id:rp-done-header")).toMatchObject({ x: 17, y: 17, width: 526, height: 41 });
  expect(app.layout("id:rp-done-header-left")).toMatchObject({ x: 31, y: 27, width: 472, height: 21 });
  expect(app.layout("id:rp-done-done-icon")).toMatchObject({ x: 31, y: 31, width: 14, height: 14 });
  expect(app.layout("id:rp-done-label")).toMatchObject({ x: 53, y: 27, width: 124, height: 21 });
  expect(app.layout("id:rp-done-chevron")).toMatchObject({ x: 515, y: 31, width: 14, height: 14 });
  expect(app.shows("id:rp-done-done-icon")).toBe(true);
  expect(app.shows("id:rp-done-spinner")).toBe(false);
  expect(app.texts("id:rp-done-label")).toEqual(["Thought for 1.8s"]);
  const headerAcc = app.accessibility("id:rp-done-header")!;
  expect(headerAcc.role).toBe("button");
  expect(headerAcc.name).toBe("Thought for 1.8s");
  expect(headerAcc.expanded).toBe(true);
  expect(app.accessibility("id:rp-done-done-icon")!.name).toBe("");
  const doneLabel = app.spanStyle("id:rp-done-label >> text:Thought for 1.8s")!;
  expect(doneLabel.fontSize).toBe(14);
  expect(doneLabel.fontWeight).toBe(500);
  expect(doneLabel.lineHeight).toBe(21);
  expect(doneLabel.color).toBe("#323236ff");

  // Revealed body: subtle top edge, 16/12 padding, 2pt rail border, 14pt start indent, numbered rows.
  expect(app.layout("id:rp-done-panel")).toMatchObject({ x: 17, y: 58, width: 526, height: 106 });
  const panelStyle = app.viewStyle("id:rp-done-panel")!;
  expect(panelStyle.borderWidths).toEqual([1, 0, 0, 0]);
  expect(panelStyle.borderColors![0]).toBe("#09090b0e");
  expect(app.layout("id:rp-done-scroll")).toMatchObject({ x: 17, y: 59, width: 526, height: 105 });
  expect(app.layout("id:rp-done-body")).toMatchObject({ x: 17, y: 59, width: 526, height: 105 });
  expect(app.layout("id:rp-done-rail")).toMatchObject({ x: 33, y: 71, width: 494, height: 81 });
  const railStyle = app.viewStyle("id:rp-done-rail")!;
  expect(railStyle.borderWidths).toEqual([0, 0, 0, 2]);
  expect(railStyle.borderColors![3]).toBe("#e8e8ebff");
  expect(app.layout("id:rp-done-steps")).toMatchObject({ x: 49, y: 71, width: 478, height: 81 });
  expect(app.layout("id:rp-done-step-0")).toMatchObject({ x: 49, y: 71, width: 478, height: 23 });
  expect(app.layout("id:rp-done-step-0-number")).toMatchObject({ x: 49, y: 71, width: 24, height: 23 });
  expect(app.layout("id:rp-done-step-1")).toMatchObject({ x: 49, y: 100, width: 478, height: 23 });
  expect(app.layout("id:rp-done-step-1-text")).toMatchObject({ x: 79, y: 100, width: 316, height: 23 });
  expect(app.texts("id:rp-done-step-0-number")).toEqual(["01."]);
  expect(app.texts("id:rp-done-step-1-number")).toEqual(["02."]);
  expect(app.texts("id:rp-done-step-2-number")).toEqual(["03."]);
  expect(app.texts("id:rp-done-step-0-text")).toEqual(["Load handbook-v3.md revision log"]);
  expect(app.texts("id:rp-done-step-2-text")).toEqual(["Synthesize review summary and rollout notes"]);
  const stepNum = app.spanStyle("id:rp-done-step-0-number >> text:01.")!;
  expect(stepNum.fontSize).toBe(14);
  expect(stepNum.fontWeight).toBe(400);
  expect(stepNum.lineHeight).toBe(23);
  expect(stepNum.color).toBe("#5e5e65ff");
  const stepText = app.spanStyle(
    "id:rp-done-step-0-text >> text:Load handbook-v3.md revision log",
  )!;
  expect(stepText.fontSize).toBe(14);
  expect(stepText.fontWeight).toBe(400);
  expect(stepText.lineHeight).toBe(23);
  expect(stepText.color).toBe("#4c4c52ff");
  expect(app.shows("id:rp-done-content")).toBe(false);
  expect(app.shows("id:rp-done-content-text")).toBe(false);

  // Title override + defaultOpen false: collapsed at first, opens on header press.
  expect(app.texts("id:rp-title-label")).toEqual(["Reviewed 3 sources"]);
  expect(app.layout("id:rp-title")).toMatchObject({ x: 16, y: 181, width: 528, height: 43 });
  expect(app.shows("id:rp-title-panel")).toBe(false);
  expect(app.accessibility("id:rp-title-header")!.expanded).toBe(false);
  await app.press("id:rp-title-header");
  await app.waitUntil(() => app.shows("id:rp-title-panel"), { timeout: 2000 });
  expect(app.accessibility("id:rp-title-header")!.expanded).toBe(true);
  expect(app.texts("id:rp-title-label")).toEqual(["Reviewed 3 sources"]);
  expect(app.texts("id:rp-title-step-0-text")).toEqual(["Checked source"]);
  expect(app.texts("id:rp-title-content-text")).toEqual(["Done in 5s"]);
  const titleContent = app.spanStyle("id:rp-title-content-text >> text:Done in 5s")!;
  expect(titleContent.fontSize).toBe(14);
  expect(titleContent.lineHeight).toBe(23);
  expect(titleContent.color).toBe("#4c4c52ff");

  // Chinese locale: label + steps + string content.
  expect(app.texts("id:rp-zh-label")).toEqual(["已思考 12.3 秒"]);
  const zhLabel = app.spanStyle("id:rp-zh-label >> text:已思考 12.3 秒")!;
  expect(zhLabel.fontSize).toBe(14);
  expect(zhLabel.fontWeight).toBe(500);
  expect(zhLabel.color).toBe("#323236ff");
  expect(app.texts("id:rp-zh-step-0-number")).toEqual(["01."]);
  expect(app.texts("id:rp-zh-step-1-number")).toEqual(["02."]);
  expect(app.texts("id:rp-zh-step-0-text")).toEqual(["读取 handbook-v3.md 修订记录"]);
  expect(app.texts("id:rp-zh-step-1-text")).toEqual(["核对 sync-protocol.ts 游标上限规则"]);
  expect(app.texts("id:rp-zh-content-text")).toEqual(["已核对全部 46 个工作区的同步记录。"]);
  const zhContent = app.spanStyle(
    "id:rp-zh-content-text >> text:已核对全部 46 个工作区的同步记录。",
  )!;
  expect(zhContent.fontSize).toBe(14);
  expect(zhContent.lineHeight).toBe(23);
  expect(zhContent.color).toBe("#4c4c52ff");

  // JSX content slot without steps.
  expect(app.texts("id:rp-jsx-label")).toEqual(["Thought for 0.5s"]);
  expect(app.shows("id:rp-jsx-steps")).toBe(false);
  expect(app.shows("id:rp-jsx-content")).toBe(true);
  expect(app.shows("id:rp-jsx-inner")).toBe(true);
  expect(app.texts("id:rp-jsx-text")).toEqual(["Custom note"]);

  // Empty body: panel open with neither steps nor content.
  expect(app.texts("id:rp-empty-label")).toEqual(["Thought for 3.0s"]);
  expect(app.shows("id:rp-empty-panel")).toBe(true);
  expect(app.shows("id:rp-empty-steps")).toBe(false);
  expect(app.shows("id:rp-empty-content")).toBe(false);
  expect(app.shows("id:rp-empty-content-text")).toBe(false);
});

test("ToneReasoningPanel ticks elapsed while thinking, toggles, and auto opens/closes unless controlled", async () => {
  const app = await open("./entries/reasoning-panel.tsx", { colorScheme: "light", width: 560, height: 1600, platform: "linux" });
  await app.waitFor("id:rp-think-header", { timeout: 3000 });

  // Thinking: spinner shown, check hidden, live elapsed label, open by default, muted label.
  expect(app.shows("id:rp-think-spinner")).toBe(true);
  expect(app.shows("id:rp-think-done-icon")).toBe(false);
  expect(app.shows("id:rp-think-panel")).toBe(true);
  expect(app.texts("id:rp-think-status")).toEqual(["thinking"]);
  const firstLabel = app.texts("id:rp-think-label")[0]!;
  expect(firstLabel.startsWith("Reasoning · ")).toBe(true);
  const firstSeconds = Number(firstLabel.replace("Reasoning · ", "").replace("s", ""));
  expect(Number.isFinite(firstSeconds)).toBe(true);
  const thinkAcc = app.accessibility("id:rp-think-header")!;
  expect(thinkAcc.role).toBe("button");
  expect(thinkAcc.expanded).toBe(true);
  expect(thinkAcc.name.startsWith("Reasoning · ")).toBe(true);
  await app.wait(350);
  const tickLabel = app.texts("id:rp-think-label")[0]!;
  expect(tickLabel.startsWith("Reasoning · ")).toBe(true);
  const tickSeconds = Number(tickLabel.replace("Reasoning · ", "").replace("s", ""));
  expect(tickSeconds).toBeGreaterThan(firstSeconds + 0.15);

  // Header press closes (uncontrolled) and reports onOpenChange.
  await app.press("id:rp-think-header");
  await app.waitUntil(() => !app.shows("id:rp-think-panel"), { timeout: 2000 });
  expect(app.texts("id:rp-think-log")).toEqual(["false"]);
  expect(app.accessibility("id:rp-think-header")!.expanded).toBe(false);

  // Manual open again, then done: label settles to "Thought for 0.0s", check swaps in, auto close after delay.
  await app.press("id:rp-think-header");
  await app.waitUntil(() => app.shows("id:rp-think-panel"), { timeout: 2000 });
  expect(app.texts("id:rp-think-log")).toEqual(["false,true"]);
  await app.press("id:rp-think-toggle");
  await app.waitFor("text:done", { timeout: 2000 });
  expect(app.texts("id:rp-think-label")).toEqual(["Thought for 0.0s"]);
  expect(app.shows("id:rp-think-spinner")).toBe(false);
  expect(app.shows("id:rp-think-done-icon")).toBe(true);
  await app.waitUntil(() => !app.shows("id:rp-think-panel"), { timeout: 2000 });
  expect(app.texts("id:rp-think-log")).toEqual(["false,true"]);
  await app.wait(REASONING_PANEL_CLOSE_DELAY_MS + 100);
  expect(app.shows("id:rp-think-panel")).toBe(false);

  // Back to thinking: auto opens, spins and ticks again; onOpenChange untouched by auto transitions.
  await app.press("id:rp-think-toggle");
  await app.waitFor("text:thinking", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:rp-think-panel"), { timeout: 2000 });
  expect(app.shows("id:rp-think-spinner")).toBe(true);
  expect(app.texts("id:rp-think-log")).toEqual(["false,true"]);
  const reopened = app.texts("id:rp-think-label")[0]!;
  expect(reopened.startsWith("Reasoning · ")).toBe(true);
  await app.wait(350);
  const reopenedLater = app.texts("id:rp-think-label")[0]!;
  expect(
    Number(reopenedLater.replace("Reasoning · ", "").replace("s", "")),
  ).toBeGreaterThan(Number(reopened.replace("Reasoning · ", "").replace("s", "")) + 0.15);

  // Done again: delayed auto collapse without onOpenChange.
  await app.press("id:rp-think-toggle");
  await app.waitFor("text:done", { timeout: 2000 });
  await app.waitUntil(() => !app.shows("id:rp-think-panel"), { timeout: 2000 });
  expect(app.texts("id:rp-think-log")).toEqual(["false,true"]);

  // Controlled panel: open prop wins over defaultOpen, only onOpenChange reports presses, no auto transitions.
  expect(app.texts("id:rp-ctrl-label")).toEqual(["Controlled run"]);
  expect(app.shows("id:rp-ctrl-panel")).toBe(false);
  expect(app.accessibility("id:rp-ctrl-header")!.expanded).toBe(false);
  await app.press("id:rp-ctrl-header");
  await app.waitFor("text:true", { timeout: 2000 });
  expect(app.texts("id:rp-ctrl-log")).toEqual(["true"]);
  expect(app.shows("id:rp-ctrl-panel")).toBe(false);
  expect(app.accessibility("id:rp-ctrl-header")!.expanded).toBe(false);
  await app.press("id:rp-ctrl-open-toggle");
  await app.waitUntil(() => app.shows("id:rp-ctrl-panel"), { timeout: 2000 });
  expect(app.accessibility("id:rp-ctrl-header")!.expanded).toBe(true);
  expect(app.texts("id:rp-ctrl-step-0-text")).toEqual(["Controlled step"]);
  expect(app.texts("id:rp-ctrl-log")).toEqual(["true"]);
  await app.press("id:rp-ctrl-status-toggle");
  await app.waitFor("text:ctrl:done", { timeout: 2000 });
  await app.wait(REASONING_PANEL_CLOSE_DELAY_MS + 150);
  expect(app.shows("id:rp-ctrl-panel")).toBe(true);
  await app.press("id:rp-ctrl-status-toggle");
  await app.waitFor("text:ctrl:thinking", { timeout: 2000 });
  expect(app.texts("id:rp-ctrl-label")).toEqual(["Controlled run"]);
  expect(app.texts("id:rp-ctrl-log")).toEqual(["true"]);
  await app.press("id:rp-ctrl-header");
  await app.waitFor("text:true,false", { timeout: 2000 });
  expect(app.shows("id:rp-ctrl-panel")).toBe(true);
  expect(app.accessibility("id:rp-ctrl-header")!.expanded).toBe(true);
  await app.press("id:rp-ctrl-open-toggle");
  await app.waitUntil(() => !app.shows("id:rp-ctrl-panel"), { timeout: 2000 });
  expect(app.accessibility("id:rp-ctrl-header")!.expanded).toBe(false);
});

test("ToneReasoningPanel resolves dark-theme tokens", async () => {
  const app = await open("./entries/reasoning-panel.tsx", { colorScheme: "dark", width: 560, height: 1600, platform: "linux" });
  await app.waitFor("id:rp-done-header", { timeout: 3000 });
  await app.wait(200);
  const rootStyle = app.viewStyle("id:rp-done")!;
  expect(rootStyle.backgroundColor).toBe("#171719ff");
  expect(rootStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(rootStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  const doneLabel = app.spanStyle("id:rp-done-label >> text:Thought for 1.8s")!;
  expect(doneLabel.color).toBe("#d4d4d8ff");
  const stepNum = app.spanStyle("id:rp-done-step-0-number >> text:01.")!;
  expect(stepNum.color).toBe("#94949bff");
  const stepText = app.spanStyle(
    "id:rp-done-step-0-text >> text:Load handbook-v3.md revision log",
  )!;
  expect(stepText.color).toBe("#b4b4baff");
  const panelStyle = app.viewStyle("id:rp-done-panel")!;
  expect(panelStyle.borderColors![0]).toBe("#ffffff0f");
  const railStyle = app.viewStyle("id:rp-done-rail")!;
  expect(railStyle.borderColors![3]).toBe("#262629ff");
});

test("ToneReasoningPanel plain variant drops the card frame and uses secondary text", async () => {
  expect(resolveReasoningPanelVariant("plain")).toBe("plain");
  expect(resolveReasoningPanelVariant("card")).toBe("card");
  expect(resolveReasoningPanelVariant(undefined)).toBe("card");
  expect(resolveReasoningPanelVariant("bogus")).toBe("card");
  const plainLook = reasoningPanelLook({ variant: () => "plain" });
  expect(rec(plainLook.rootStyle).borderWidth).toBeUndefined();
  expect(rec(plainLook.rootStyle).borderRadius).toBeUndefined();
  expect(rec(plainLook.rootStyle).backgroundColor).toBe("transparent");
  expect(rec(plainLook.panelStyle).borderTopWidth).toBeUndefined();
  expect(rec(plainLook.bodyStyle).paddingHorizontal).toBeUndefined();
  expect(rec(plainLook.railStyle).borderStartWidth).toBeUndefined();
  expect(rec(plainLook.railStyle).paddingStart).toBeUndefined();
  expect(rec(plainLook.headerStyle).paddingHorizontal).toBe(0);
  expect(rec(plainLook.headerStyle).paddingVertical).toBe(6);

  const app = await open("./entries/reasoning-panel.tsx", { colorScheme: "light", width: 560, height: 1800, platform: "linux" });
  await app.waitFor("id:rp-plain-header", { timeout: 3000 });
  await app.wait(200);
  const root = app.viewStyle("id:rp-plain")!;
  expect(root.borderWidths ?? [0, 0, 0, 0]).toEqual([0, 0, 0, 0]);
  expect(root.cornerRadii ?? [0, 0, 0, 0]).toEqual([0, 0, 0, 0]);
  expect(root.backgroundColor ?? "#00000000").toBe("#00000000");
  const panel = app.viewStyle("id:rp-plain-panel")!;
  expect(panel.borderWidths ?? [0, 0, 0, 0]).toEqual([0, 0, 0, 0]);
  const rail = app.viewStyle("id:rp-plain-rail")!;
  expect(rail.borderWidths ?? [0, 0, 0, 0]).toEqual([0, 0, 0, 0]);
  expect(app.texts("id:rp-plain-label")).toEqual(["Thought"]);
  expect(app.spanStyle("id:rp-plain-markdown >> text:Inline reasoning note with ")?.color).toBe("#323236ff");
  expect(app.spanStyle("id:rp-plain-markdown >> text:secondary")?.color).toBe("#323236ff");
});
