import { expect, open, test } from "nsh/test";
import {
  AGENT_PLAN_ADD_GAP,
  AGENT_PLAN_ADD_PAD_X,
  AGENT_PLAN_ADD_PAD_Y,
  AGENT_PLAN_BODY_PAD,
  AGENT_PLAN_CHECK_SIZE,
  AGENT_PLAN_DETAIL_GAP,
  AGENT_PLAN_HEADER_GAP,
  AGENT_PLAN_HEADER_LEFT_GAP,
  AGENT_PLAN_HEADER_PAD_X,
  AGENT_PLAN_HEADER_PAD_Y,
  AGENT_PLAN_HEADER_ROW_GAP,
  AGENT_PLAN_ICON_SIZE,
  AGENT_PLAN_INDICATOR_GAP,
  AGENT_PLAN_INDICATOR_MARGIN_TOP,
  AGENT_PLAN_INDICATOR_SIZE,
  AGENT_PLAN_PLUS_SIZE,
  AGENT_PLAN_PROGRESS_HEIGHT,
  AGENT_PLAN_REMOVE_ICON_SIZE,
  AGENT_PLAN_REMOVE_PAD,
  AGENT_PLAN_REMOVE_TOUCH_OPACITY,
  AGENT_PLAN_SPINNER_SIZE,
  AGENT_PLAN_STEP_GAP,
  AGENT_PLAN_STEP_PAD_X,
  AGENT_PLAN_STEP_PAD_Y,
  AGENT_PLAN_TITLE_GAP,
  agentPlanCardLook,
  agentPlanDoneCount,
  formatAgentPlanProgress,
  isAgentPlanStepStruck,
  resolveAgentPlanCardCopy,
  resolveAgentPlanCardTitle,
  resolveAgentPlanProgress,
  resolveAgentPlanStepLabel,
  resolveAgentPlanStepStatusLabel,
  toneColor,
} from "nsh-tone";
import type { ToneAgentPlanStep } from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): { x: number; y: number; w: number; h: number } => {
  const r = l as { x: number; y: number; width: number; height: number };
  return { x: r.x, y: r.y, w: r.width, h: r.height };
};
const sp = (app: any, id: string) => {
  const s = app.spanStyle(`id:${id} >> text:${app.texts(`id:${id}`)[0]}`);
  return s
    ? {
        color: s.color,
        fontSize: s.fontSize,
        fontWeight: s.fontWeight,
        lineHeight: s.lineHeight,
        lineThrough: !!s.lineThrough,
      }
    : null;
};

const STEPS: ToneAgentPlanStep[] = [
  { id: "1", title: "Fetch handbook-v3 revision snapshot", status: "done" },
  {
    id: "2",
    title: "Verify cursor cap & reconnect debounce",
    detail: "Keeps at most 100 keyset rows and waits 90s before reconnecting.",
    status: "in_progress",
  },
  { id: "3", title: "Audit 148 docs external links", status: "pending" },
  { id: "4", title: "Publish changelog draft", status: "skipped" },
];

test("agent plan card foundation: constants, copy, progress, labels and look styles", () => {
  // Constants.
  expect(AGENT_PLAN_HEADER_PAD_X).toBe(16);
  expect(AGENT_PLAN_HEADER_PAD_Y).toBe(12);
  expect(AGENT_PLAN_HEADER_GAP).toBe(10);
  expect(AGENT_PLAN_HEADER_ROW_GAP).toBe(12);
  expect(AGENT_PLAN_HEADER_LEFT_GAP).toBe(8);
  expect(AGENT_PLAN_ICON_SIZE).toBe(14);
  expect(AGENT_PLAN_PROGRESS_HEIGHT).toBe(4);
  expect(AGENT_PLAN_BODY_PAD).toBe(8);
  expect(AGENT_PLAN_STEP_GAP).toBe(10);
  expect(AGENT_PLAN_STEP_PAD_X).toBe(10);
  expect(AGENT_PLAN_STEP_PAD_Y).toBe(8);
  expect(AGENT_PLAN_INDICATOR_SIZE).toBe(16);
  expect(AGENT_PLAN_INDICATOR_MARGIN_TOP).toBe(2);
  expect(AGENT_PLAN_CHECK_SIZE).toBe(10);
  expect(AGENT_PLAN_SPINNER_SIZE).toBe(12);
  expect(AGENT_PLAN_INDICATOR_GAP).toBe(10);
  expect(AGENT_PLAN_TITLE_GAP).toBe(8);
  expect(AGENT_PLAN_DETAIL_GAP).toBe(2);
  expect(AGENT_PLAN_REMOVE_ICON_SIZE).toBe(12);
  expect(AGENT_PLAN_REMOVE_PAD).toBe(4);
  expect(AGENT_PLAN_ADD_PAD_X).toBe(12);
  expect(AGENT_PLAN_ADD_PAD_Y).toBe(8);
  expect(AGENT_PLAN_ADD_GAP).toBe(8);
  expect(AGENT_PLAN_PLUS_SIZE).toBe(13);
  expect(AGENT_PLAN_REMOVE_TOUCH_OPACITY).toBe(0.85);

  // Copy.
  expect(resolveAgentPlanCardCopy()).toEqual({
    defaultTitle: "Execution Plan",
    running: "Running",
    pending: "Pending",
    inProgress: "Running",
    done: "Done",
    skipped: "Skipped",
    addPlaceholder: "Add a plan step and press Enter...",
    add: "Add",
    removeStep: "Remove step",
  });
  expect(resolveAgentPlanCardCopy("zh")).toEqual({
    defaultTitle: "执行计划",
    running: "执行中",
    pending: "待办",
    inProgress: "执行中",
    done: "已完成",
    skipped: "已跳过",
    addPlaceholder: "添加新执行步骤，回车确认...",
    add: "添加",
    removeStep: "移除步骤",
  });
  expect(resolveAgentPlanCardCopy("zh-CN").add).toBe("添加");
  expect(resolveAgentPlanCardCopy("en").add).toBe("Add");

  // Title resolution.
  expect(resolveAgentPlanCardTitle(undefined)).toBe("Execution Plan");
  expect(resolveAgentPlanCardTitle(undefined, "zh")).toBe("执行计划");
  expect(resolveAgentPlanCardTitle("Release Plan")).toBe("Release Plan");
  expect(resolveAgentPlanCardTitle("发布计划", "zh-CN")).toBe("发布计划");

  // Progress.
  expect(agentPlanDoneCount(STEPS)).toBe(1);
  expect(resolveAgentPlanProgress(STEPS)).toEqual({ done: 1, total: 4, pct: 25 });
  expect(resolveAgentPlanProgress([])).toEqual({ done: 0, total: 0, pct: 0 });
  expect(resolveAgentPlanProgress(STEPS.slice(0, 3))).toEqual({ done: 1, total: 3, pct: 33 });
  expect(
    resolveAgentPlanProgress([
      { id: "a", title: "A", status: "done" },
      { id: "b", title: "B", status: "done" },
    ]),
  ).toEqual({ done: 2, total: 2, pct: 100 });
  expect(
    resolveAgentPlanProgress([
      { id: "a", title: "A", status: "skipped" },
      { id: "b", title: "B", status: "in_progress" },
      { id: "c", title: "C", status: "pending" },
    ]),
  ).toEqual({ done: 0, total: 3, pct: 0 });
  expect(formatAgentPlanProgress(1, 4)).toBe("1 / 4");
  expect(formatAgentPlanProgress(0, 0)).toBe("0 / 0");
  expect(formatAgentPlanProgress(2, 2)).toBe("2 / 2");

  // Struck statuses and labels.
  expect(isAgentPlanStepStruck("done")).toBe(true);
  expect(isAgentPlanStepStruck("skipped")).toBe(true);
  expect(isAgentPlanStepStruck("pending")).toBe(false);
  expect(isAgentPlanStepStruck("in_progress")).toBe(false);
  expect(resolveAgentPlanStepStatusLabel("pending")).toBe("Pending");
  expect(resolveAgentPlanStepStatusLabel("in_progress")).toBe("Running");
  expect(resolveAgentPlanStepStatusLabel("done")).toBe("Done");
  expect(resolveAgentPlanStepStatusLabel("skipped")).toBe("Skipped");
  expect(resolveAgentPlanStepStatusLabel("done", "zh")).toBe("已完成");
  expect(resolveAgentPlanStepLabel(STEPS[0]!)).toBe("Done: Fetch handbook-v3 revision snapshot");
  expect(resolveAgentPlanStepLabel(STEPS[1]!)).toBe(
    "Running: Verify cursor cap & reconnect debounce — Keeps at most 100 keyset rows and waits 90s before reconnecting.",
  );
  expect(resolveAgentPlanStepLabel(STEPS[2]!, "zh-CN")).toBe("待办: Audit 148 docs external links");

  // Look styles (light tokens).
  const look = agentPlanCardLook({ style: { marginTop: 2 } });
  const root = rec(look.rootStyle);
  expect(root.borderRadius).toBe(22);
  expect(root.borderWidth).toBe(1);
  expect(root.borderColor).toBe("#e8e8ebff");
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.overflow).toBe("hidden");
  expect(root.marginTop).toBe(2);
  const header = rec(look.headerStyle);
  expect(header.paddingHorizontal).toBe(16);
  expect(header.paddingVertical).toBe(12);
  expect(header.gap).toBe(10);
  expect(header.borderBottomWidth).toBe(1);
  expect(header.borderBottomColor).toBe("#e8e8ebff");
  const headerRow = rec(look.headerRowStyle);
  expect(headerRow.flexDirection).toBe("row");
  expect(headerRow.alignItems).toBe("center");
  expect(headerRow.justifyContent).toBe("space-between");
  expect(headerRow.gap).toBe(12);
  expect(headerRow.minWidth).toBe(0);
  const headerLeft = rec(look.headerLeftStyle);
  expect(headerLeft.flexDirection).toBe("row");
  expect(headerLeft.alignItems).toBe("center");
  expect(headerLeft.gap).toBe(8);
  expect(headerLeft.flexGrow).toBe(1);
  expect(headerLeft.flexShrink).toBe(1);
  expect(headerLeft.minWidth).toBe(0);
  const iconWrap = rec(look.layersIconWrapStyle);
  expect(iconWrap.width).toBe(14);
  expect(iconWrap.height).toBe(14);
  expect(iconWrap.alignItems).toBe("center");
  expect(iconWrap.justifyContent).toBe("center");
  expect(iconWrap.flexShrink).toBe(0);
  expect(look.layersIconTint).toBe("#4c4c52ff");
  const title = rec(look.titleStyle);
  expect(title.fontSize).toBe(14);
  expect(title.lineHeight).toBe(21);
  expect(title.fontWeight).toBe(600);
  expect(title.color).toBe("#09090bff");
  expect(title.flexGrow).toBe(1);
  expect(title.flexShrink).toBe(1);
  expect(title.minWidth).toBe(0);
  expect(title.numberOfLines).toBe(1);
  expect(title.textOverflow).toBe("ellipsis");
  const count = rec(look.countStyle);
  expect(count.fontFamily).toContain("ui-monospace");
  expect(count.fontSize).toBe(13);
  expect(count.lineHeight).toBe(19.5);
  expect(count.color).toBe("#4c4c52ff");
  expect(count.fontVariant).toEqual(["tabular-nums"]);
  expect(count.flexShrink).toBe(0);
  const track = rec(look.trackStyle);
  expect(track.width).toBe("100%");
  expect(track.height).toBe(4);
  expect(track.borderRadius).toBe(9999);
  expect(track.backgroundColor).toBe("#09090b0b");
  expect(track.overflow).toBe("hidden");
  const fill = rec(look.fillStyle(25));
  expect(fill.width).toBe("100%");
  expect(fill.height).toBe(4);
  expect(fill.borderRadius).toBe(9999);
  expect(fill.backgroundColor).toBe("#09090bff");
  expect(fill.transform).toBe("scaleX(0.25)");
  expect(fill.transformOrigin).toBe("left center");
  expect(fill.transitionProperty).toBe("transform");
  expect(rec(look.fillStyle(0)).transform).toBe("scaleX(0)");
  expect(rec(look.fillStyle(100)).transform).toBe("scaleX(1)");
  expect(rec(look.fillStyle(-20)).transform).toBe("scaleX(0)");
  expect(rec(look.fillStyle(140)).transform).toBe("scaleX(1)");
  expect(rec(look.fillStyle(33)).transform).toBe("scaleX(0.33)");
  expect(rec(look.bodyStyle).padding).toBe(8);

  const rowPending = rec(look.stepRowStyle("pending"));
  expect(rowPending.flexDirection).toBe("row");
  expect(rowPending.alignItems).toBe("flex-start");
  expect(rowPending.justifyContent).toBe("space-between");
  expect(rowPending.gap).toBe(10);
  expect(rowPending.borderRadius).toBe(16);
  expect(rowPending.borderWidth).toBe(1);
  expect(rowPending.paddingHorizontal).toBe(10);
  expect(rowPending.paddingVertical).toBe(8);
  expect(rowPending.backgroundColor).toBe(toneColor("transparent"));
  expect(rowPending.borderColor).toBe(toneColor("transparent"));
  expect(rowPending.transitionProperty).toBe("background-color, border-color");
  const rowRunning = rec(look.stepRowStyle("in_progress"));
  expect(rowRunning.backgroundColor).toBe("#fafafaff");
  expect(rowRunning.borderColor).toBe("#e8e8ebff");
  expect(rec(look.stepRowStyle("in_progress", true)).backgroundColor).toBe("#09090b0a");
  expect(rec(look.stepRowStyle("done", true)).backgroundColor).toBe("#09090b0a");
  expect(rec(look.stepHoverStyle).backgroundColor).toBe("#09090b0a");

  const toggle = rec(look.stepToggleStyle);
  expect(toggle.flexDirection).toBe("row");
  expect(toggle.alignItems).toBe("flex-start");
  expect(toggle.gap).toBe(10);
  expect(toggle.flexGrow).toBe(1);
  expect(toggle.flexShrink).toBe(1);
  expect(toggle.minWidth).toBe(0);
  expect(toggle.backgroundColor).toBe("transparent");
  expect(toggle.padding).toBe(0);
  expect(String(rec(look.stepToggleFocusVisibleStyle).boxShadow)).toContain("0 0");

  const indPending = rec(look.indicatorWrapStyle("pending"));
  expect(indPending.width).toBe(16);
  expect(indPending.height).toBe(16);
  expect(indPending.marginTop).toBe(2);
  expect(indPending.borderRadius).toBe(8);
  expect(indPending.borderWidth).toBe(1);
  expect(indPending.alignItems).toBe("center");
  expect(indPending.justifyContent).toBe("center");
  expect(indPending.flexShrink).toBe(0);
  expect(indPending.borderColor).toBe("#d4d4d8ff");
  expect(indPending.backgroundColor).toBe(toneColor("transparent"));
  expect(indPending.transitionProperty).toBe("border-color, background-color");
  const indRunning = rec(look.indicatorWrapStyle("in_progress"));
  expect(indRunning.borderColor).toBe("#09090bff");
  expect(indRunning.backgroundColor).toBe(toneColor("transparent"));
  const indDone = rec(look.indicatorWrapStyle("done"));
  expect(indDone.borderColor).toBe("#09090bff");
  expect(indDone.backgroundColor).toBe("#09090bff");
  const indSkipped = rec(look.indicatorWrapStyle("skipped"));
  expect(indSkipped.borderColor).toBe("#d4d4d8ff");
  expect(look.indicatorCheckTint).toBe(toneColor("tone-ink-on-primary"));
  expect(rec(look.spinnerStyle).alignSelf).toBe("center");

  const textWrap = rec(look.stepTextWrapStyle);
  expect(textWrap.flexGrow).toBe(1);
  expect(textWrap.flexShrink).toBe(1);
  expect(textWrap.minWidth).toBe(0);
  const titleRow = rec(look.stepTitleRowStyle);
  expect(titleRow.flexDirection).toBe("row");
  expect(titleRow.flexWrap).toBe("wrap");
  expect(titleRow.alignItems).toBe("center");
  expect(titleRow.gap).toBe(8);
  expect(titleRow.minWidth).toBe(0);
  const stepTitlePending = rec(look.stepTitleStyle("pending"));
  expect(stepTitlePending.fontSize).toBe(14);
  expect(stepTitlePending.lineHeight).toBe(21);
  expect(stepTitlePending.fontWeight).toBe(500);
  expect(stepTitlePending.color).toBe("#09090bff");
  expect(stepTitlePending.textDecorationLine).toBe("none");
  expect(stepTitlePending.transitionProperty).toBe("color");
  expect(rec(look.stepTitleStyle("in_progress")).textDecorationLine).toBe("none");
  const stepTitleDone = rec(look.stepTitleStyle("done"));
  expect(stepTitleDone.color).toBe("#5e5e65ff");
  expect(stepTitleDone.textDecorationLine).toBe("line-through");
  const stepTitleSkipped = rec(look.stepTitleStyle("skipped"));
  expect(stepTitleSkipped.color).toBe("#5e5e65ff");
  expect(stepTitleSkipped.textDecorationLine).toBe("line-through");
  const runningLabel = rec(look.runningLabelStyle);
  expect(runningLabel.fontSize).toBe(13);
  expect(runningLabel.lineHeight).toBe(19.5);
  expect(runningLabel.fontWeight).toBe(500);
  expect(runningLabel.color).toBe("#4c4c52ff");
  const detail = rec(look.stepDetailStyle);
  expect(detail.fontSize).toBe(14);
  expect(detail.lineHeight).toBe(21);
  expect(detail.marginTop).toBe(2);
  expect(detail.color).toBe("#4c4c52ff");

  const removeIdle = rec(look.removeButtonStyle(false, false));
  expect(removeIdle.alignItems).toBe("center");
  expect(removeIdle.justifyContent).toBe("center");
  expect(removeIdle.flexShrink).toBe(0);
  expect(removeIdle.borderRadius).toBe(6);
  expect(removeIdle.padding).toBe(4);
  expect(removeIdle.backgroundColor).toBe(toneColor("transparent"));
  expect([0, AGENT_PLAN_REMOVE_TOUCH_OPACITY]).toContain(removeIdle.opacity);
  expect(removeIdle.transitionProperty).toBe("background-color, opacity");
  expect(rec(look.removeButtonStyle(true, false)).opacity).toBe(1);
  expect(rec(look.removeButtonStyle(false, true)).backgroundColor).toBe("#09090b0a");
  expect(rec(look.removeButtonStyle(true, true)).backgroundColor).toBe("#09090b0a");
  expect(rec(look.removeButtonStyle(true, true)).opacity).toBe(1);
  expect(rec(look.removeButtonHoverStyle).backgroundColor).toBe("#09090b0a");
  const removeFocus = rec(look.removeButtonFocusVisibleStyle);
  expect(String(removeFocus.boxShadow)).toContain("0 0");
  expect(removeFocus.opacity).toBe(1);
  expect(look.removeIconTint(false)).toBe("#5e5e65ff");
  expect(look.removeIconTint(true)).toBe("#09090bff");

  const addRow = rec(look.addRowStyle);
  expect(addRow.flexDirection).toBe("row");
  expect(addRow.alignItems).toBe("center");
  expect(addRow.gap).toBe(8);
  expect(addRow.borderTopWidth).toBe(1);
  expect(addRow.borderTopColor).toBe("#09090b0e");
  expect(addRow.backgroundColor).toBe("#fafafaff");
  expect(addRow.paddingHorizontal).toBe(12);
  expect(addRow.paddingVertical).toBe(8);
  const addInput = rec(look.addInputWrapperStyle);
  expect(addInput.flexGrow).toBe(1);
  expect(addInput.flexShrink).toBe(1);
  expect(addInput.minWidth).toBe(0);
  expect(look.ink).toBe("#09090bff");
  expect(look.mutedInk).toBe("#4c4c52ff");
  expect(look.faintInk).toBe("#5e5e65ff");
});

test("agent plan card static: header progress, status rows, default/zh titles and empty plan", async () => {
  const app = await open("./entries/agent-plan-card.tsx", {
    colorScheme: "light",
    width: 600,
    height: 1600,
    platform: "linux",
  });
  await app.waitFor("id:ap-main-header", { timeout: 3000 });
  await app.wait(250);

  // Main card geometry.
  expect(b(app.layout("id:ap-main"))).toEqual({ x: 16, y: 16, w: 448, h: 278 });
  expect(b(app.layout("id:ap-main-header"))).toEqual({ x: 17, y: 17, w: 446, h: 60 });
  expect(b(app.layout("id:ap-main-header-row"))).toEqual({ x: 33, y: 29, w: 414, h: 21 });
  expect(b(app.layout("id:ap-main-header-left"))).toEqual({ x: 33, y: 29, w: 366, h: 21 });
  expect(b(app.layout("id:ap-main-icon"))).toEqual({ x: 33, y: 33, w: 14, h: 14 });
  expect(b(app.layout("id:ap-main-title"))).toEqual({ x: 55, y: 29, w: 344, h: 21 });
  expect(app.texts("id:ap-main-title")).toEqual(["Execution Plan"]);
  expect(b(app.layout("id:ap-main-progress"))).toEqual({ x: 411, y: 30, w: 36, h: 19 });
  expect(app.texts("id:ap-main-progress")).toEqual(["1 / 4"]);
  expect(b(app.layout("id:ap-main-progress-track"))).toEqual({ x: 33, y: 60, w: 414, h: 4 });
  expect(b(app.layout("id:ap-main-progress-fill"))).toEqual({ x: 33, y: 60, w: 414, h: 4 });
  expect(b(app.layout("id:ap-main-body"))).toEqual({ x: 17, y: 77, w: 446, h: 216 });
  expect(b(app.layout("id:ap-main-step-1"))).toEqual({ x: 25, y: 85, w: 430, h: 39 });
  expect(b(app.layout("id:ap-main-step-1-toggle"))).toEqual({ x: 36, y: 94, w: 408, h: 21 });
  expect(b(app.layout("id:ap-main-step-1-indicator"))).toEqual({ x: 36, y: 96, w: 16, h: 16 });
  expect(b(app.layout("id:ap-main-step-1-text"))).toEqual({ x: 62, y: 94, w: 382, h: 21 });
  expect(b(app.layout("id:ap-main-step-1-title-row"))).toEqual({ x: 62, y: 94, w: 382, h: 21 });
  expect(b(app.layout("id:ap-main-step-1-title"))).toEqual({ x: 62, y: 94, w: 270, h: 21 });
  expect(b(app.layout("id:ap-main-step-2"))).toEqual({ x: 25, y: 124, w: 430, h: 83 });
  expect(b(app.layout("id:ap-main-step-2-indicator"))).toEqual({ x: 36, y: 135, w: 16, h: 16 });
  expect(b(app.layout("id:ap-main-step-2-spinner"))).toEqual({ x: 38, y: 137, w: 12, h: 12 });
  expect(b(app.layout("id:ap-main-step-2-spinner-ring"))).toEqual({ x: 38, y: 137, w: 12, h: 12 });
  expect(b(app.layout("id:ap-main-step-2-title-row"))).toEqual({ x: 62, y: 133, w: 382, h: 21 });
  expect(b(app.layout("id:ap-main-step-2-title"))).toEqual({ x: 62, y: 133, w: 293, h: 21 });
  expect(app.texts("id:ap-main-step-2-title")).toEqual(["Verify cursor cap & reconnect debounce"]);
  expect(b(app.layout("id:ap-main-step-2-running"))).toEqual({ x: 363, y: 134, w: 51, h: 19 });
  expect(app.texts("id:ap-main-step-2-running")).toEqual(["Running"]);
  expect(b(app.layout("id:ap-main-step-2-detail"))).toEqual({ x: 62, y: 156, w: 382, h: 42 });
  expect(app.texts("id:ap-main-step-2-detail")).toEqual([
    "Keeps at most 100 keyset rows and waits 90s before reconnecting.",
  ]);
  expect(b(app.layout("id:ap-main-step-3"))).toEqual({ x: 25, y: 207, w: 430, h: 39 });
  expect(b(app.layout("id:ap-main-step-3-title"))).toEqual({ x: 62, y: 216, w: 224, h: 21 });
  expect(b(app.layout("id:ap-main-step-4"))).toEqual({ x: 25, y: 246, w: 430, h: 39 });
  expect(b(app.layout("id:ap-main-step-4-title"))).toEqual({ x: 62, y: 255, w: 178, h: 21 });
  expect(app.texts("id:ap-main-step-3-title")).toEqual(["Audit 148 docs external links"]);
  expect(app.texts("id:ap-main-step-4-title")).toEqual(["Publish changelog draft"]);
  expect(app.texts("id:ap-main-log")).toEqual(["none x0"]);

  // Accessibility labels: status word plus title and optional detail.
  expect(app.accessibility("id:ap-main-step-1-toggle")!.label).toBe(
    "Done: Fetch handbook-v3 revision snapshot",
  );
  expect(app.accessibility("id:ap-main-step-2-toggle")!.label).toBe(
    "Running: Verify cursor cap & reconnect debounce — Keeps at most 100 keyset rows and waits 90s before reconnecting.",
  );
  expect(app.accessibility("id:ap-main-step-3-toggle")!.label).toBe(
    "Pending: Audit 148 docs external links",
  );
  expect(app.accessibility("id:ap-main-step-4-toggle")!.label).toBe(
    "Skipped: Publish changelog draft",
  );

  // Light visual tokens.
  const rootStyle = app.viewStyle("id:ap-main")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(rootStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(rootStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  const headerStyle = app.viewStyle("id:ap-main-header")!;
  expect(headerStyle.borderWidths).toEqual([0, 0, 1, 0]);
  expect(headerStyle.borderColors![2]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:ap-main-progress-track")?.backgroundColor).toBe("#09090b0b");
  expect(app.viewStyle("id:ap-main-progress-track")?.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.viewStyle("id:ap-main-progress-fill")?.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:ap-main-progress-fill")?.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  const row1Style = app.viewStyle("id:ap-main-step-1")!;
  expect(row1Style.backgroundColor).toBeUndefined();
  expect(row1Style.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(row1Style.borderColors).toEqual(["#00000000", "#00000000", "#00000000", "#00000000"]);
  const row2Style = app.viewStyle("id:ap-main-step-2")!;
  expect(row2Style.backgroundColor).toBe("#fafafaff");
  expect(row2Style.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  const ind1Style = app.viewStyle("id:ap-main-step-1-indicator")!;
  expect(ind1Style.backgroundColor).toBe("#09090bff");
  expect(ind1Style.borderColors).toEqual(["#09090bff", "#09090bff", "#09090bff", "#09090bff"]);
  expect(ind1Style.cornerRadii).toEqual([8, 8, 8, 8]);
  const ind2Style = app.viewStyle("id:ap-main-step-2-indicator")!;
  expect(ind2Style.backgroundColor).toBeUndefined();
  expect(ind2Style.borderColors).toEqual(["#09090bff", "#09090bff", "#09090bff", "#09090bff"]);
  const ind3Style = app.viewStyle("id:ap-main-step-3-indicator")!;
  expect(ind3Style.backgroundColor).toBeUndefined();
  expect(ind3Style.borderColors).toEqual(["#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff"]);

  // Text spans.
  expect(sp(app, "ap-main-title")).toEqual({
    color: "#09090bff",
    fontSize: 14,
    fontWeight: 600,
    lineHeight: 21,
    lineThrough: false,
  });
  expect(sp(app, "ap-main-progress")).toEqual({
    color: "#4c4c52ff",
    fontSize: 13,
    fontWeight: 400,
    lineHeight: 19.5,
    lineThrough: false,
  });
  expect(sp(app, "ap-main-step-1-title")).toEqual({
    color: "#5e5e65ff",
    fontSize: 14,
    fontWeight: 500,
    lineHeight: 21,
    lineThrough: true,
  });
  expect(sp(app, "ap-main-step-2-title")).toEqual({
    color: "#09090bff",
    fontSize: 14,
    fontWeight: 500,
    lineHeight: 21,
    lineThrough: false,
  });
  expect(sp(app, "ap-main-step-3-title")).toEqual({
    color: "#09090bff",
    fontSize: 14,
    fontWeight: 500,
    lineHeight: 21,
    lineThrough: false,
  });
  expect(sp(app, "ap-main-step-4-title")).toEqual({
    color: "#5e5e65ff",
    fontSize: 14,
    fontWeight: 500,
    lineHeight: 21,
    lineThrough: true,
  });
  expect(sp(app, "ap-main-step-2-running")).toEqual({
    color: "#4c4c52ff",
    fontSize: 13,
    fontWeight: 500,
    lineHeight: 19.5,
    lineThrough: false,
  });
  expect(sp(app, "ap-main-step-2-detail")).toEqual({
    color: "#4c4c52ff",
    fontSize: 14,
    fontWeight: 400,
    lineHeight: 21,
    lineThrough: false,
  });

  // Non-editable plans show neither remove buttons nor the add row.
  expect(app.shows("id:ap-main-step-1-remove")).toBe(false);
  expect(app.shows("id:ap-main-add-row")).toBe(false);

  // Default en title with two steps: 1 / 2.
  expect(b(app.layout("id:ap-default"))).toEqual({ x: 16, y: 334, w: 448, h: 156 });
  expect(app.texts("id:ap-default-title")).toEqual(["Execution Plan"]);
  expect(app.texts("id:ap-default-progress")).toEqual(["1 / 2"]);
  expect(b(app.layout("id:ap-default-progress-track"))).toEqual({ x: 33, y: 378, w: 414, h: 4 });
  expect(b(app.layout("id:ap-default-progress-fill"))).toEqual({ x: 33, y: 378, w: 414, h: 4 });
  expect(b(app.layout("id:ap-default-step-a"))).toEqual({ x: 25, y: 403, w: 430, h: 39 });
  expect(b(app.layout("id:ap-default-step-b"))).toEqual({ x: 25, y: 442, w: 430, h: 39 });

  // Chinese locale: default title, Running label and localized accessible names.
  expect(b(app.layout("id:ap-zh"))).toEqual({ x: 16, y: 510, w: 448, h: 195 });
  expect(app.texts("id:ap-zh-title")).toEqual(["执行计划"]);
  expect(app.texts("id:ap-zh-progress")).toEqual(["1 / 3"]);
  expect(app.texts("id:ap-zh-step-2-running")).toEqual(["执行中"]);
  expect(app.accessibility("id:ap-zh-step-1-toggle")!.label).toBe("已完成: 拉取 handbook-v3 修订快照");
  expect(app.accessibility("id:ap-zh-step-2-toggle")!.label).toBe("执行中: 校验游标分页与离线防抖规则");
  expect(app.accessibility("id:ap-zh-step-3-toggle")!.label).toBe("待办: 核对 148 份文档外链完整性");

  // Empty plan still renders the header with 0 / 0 and an 8pt-padded empty body.
  expect(b(app.layout("id:ap-empty"))).toEqual({ x: 16, y: 998, w: 448, h: 78 });
  expect(app.texts("id:ap-empty-title")).toEqual(["Execution Plan"]);
  expect(app.texts("id:ap-empty-progress")).toEqual(["0 / 0"]);
  expect(b(app.layout("id:ap-empty-progress-fill"))).toEqual({ x: 33, y: 1042, w: 414, h: 4 });
  expect(b(app.layout("id:ap-empty-body"))).toEqual({ x: 17, y: 1059, w: 446, h: 16 });
});

test("agent plan card interactions: toggle callback, hover reveal, add via Enter/button and remove", async () => {
  const app = await open("./entries/agent-plan-card.tsx", {
    colorScheme: "light",
    width: 600,
    height: 1600,
    platform: "linux",
  });
  await app.waitFor("id:ap-edit-header", { timeout: 3000 });
  await app.wait(200);

  // Non-editable row toggle still invokes onToggleStep with the step id.
  await app.press("id:ap-main-step-1-toggle");
  await app.waitUntil(() => app.texts("id:ap-main-log")[0] === "1 x1", { timeout: 2000 });
  await app.press("id:ap-main-step-2-toggle");
  await app.waitUntil(() => app.texts("id:ap-main-log")[0] === "2 x2", { timeout: 2000 });

  // Editable fixture geometry and initial controls.
  expect(b(app.layout("id:ap-edit"))).toEqual({ x: 16, y: 725, w: 448, h: 232 });
  expect(b(app.layout("id:ap-edit-header"))).toEqual({ x: 17, y: 726, w: 446, h: 60 });
  expect(b(app.layout("id:ap-edit-body"))).toEqual({ x: 17, y: 786, w: 446, h: 117 });
  expect(b(app.layout("id:ap-edit-step-e1"))).toEqual({ x: 25, y: 794, w: 430, h: 39 });
  expect(b(app.layout("id:ap-edit-step-e2"))).toEqual({ x: 25, y: 833, w: 430, h: 62 });
  expect(b(app.layout("id:ap-edit-step-e1-remove"))).toEqual({ x: 424, y: 803, w: 20, h: 20 });
  expect(app.viewStyle("id:ap-edit-step-e1-remove")!.opacity).toBe(0);
  expect(app.accessibility("id:ap-edit-step-e1-remove")!.label).toBe("Remove step");
  expect(b(app.layout("id:ap-edit-add-row"))).toEqual({ x: 17, y: 903, w: 446, h: 53 });
  expect(b(app.layout("id:ap-edit-input"))).toEqual({ x: 29, y: 912, w: 346, h: 36 });
  expect(b(app.layout("id:ap-edit-add"))).toEqual({ x: 383, y: 916, w: 68, h: 28 });
  expect(app.accessibility("id:ap-edit-add")!.label).toBe("Add");
  expect(app.accessibility("id:ap-edit-input")!.label).toBe("Add a plan step and press Enter...");
  expect(app.enabled("id:ap-edit-add")).toBe(false);
  expect(app.texts("id:ap-edit-log")).toEqual(["e1:done | e2:in_progress"]);
  const addRowStyle = app.viewStyle("id:ap-edit-add-row")!;
  expect(addRowStyle.backgroundColor).toBe("#fafafaff");
  expect(addRowStyle.borderWidths).toEqual([1, 0, 0, 0]);
  expect(addRowStyle.borderColors![0]).toBe("#09090b0e");

  // Hovering a row paints the hover fill and reveals its remove button.
  await app.hover("id:ap-edit-step-e1");
  await app.waitUntil(() => app.viewStyle("id:ap-edit-step-e1")?.backgroundColor === "#09090b0a", {
    timeout: 2000,
  });
  await app.waitUntil(() => (app.viewStyle("id:ap-edit-step-e1-remove")?.opacity ?? 0) === 1, {
    timeout: 2000,
  });
  expect(app.viewStyle("id:ap-edit-step-e1-remove")!.opacity).toBe(1);
  await app.hover("id:ap-edit-step-e1-remove");
  await app.waitUntil(
    () => app.viewStyle("id:ap-edit-step-e1-remove")?.backgroundColor === "#09090b0a",
    { timeout: 2000 },
  );

  // Pressing a step toggle cycles its status and updates count, fill and struck style.
  await app.press("id:ap-edit-step-e2-toggle");
  await app.waitUntil(() => app.texts("id:ap-edit-log")[0] === "e1:done | e2:done", { timeout: 2000 });
  expect(app.texts("id:ap-edit-progress")).toEqual(["2 / 2"]);
  expect(sp(app, "ap-edit-step-e2-title")).toEqual({
    color: "#5e5e65ff",
    fontSize: 14,
    fontWeight: 500,
    lineHeight: 21,
    lineThrough: true,
  });
  await app.press("id:ap-edit-step-e2-toggle");
  await app.waitUntil(() => app.texts("id:ap-edit-log")[0] === "e1:done | e2:pending", { timeout: 2000 });
  expect(app.texts("id:ap-edit-progress")).toEqual(["1 / 2"]);
  expect(sp(app, "ap-edit-step-e2-title")!.lineThrough).toBe(false);

  // Typing enables the Add button; Enter submits the trimmed title and clears the field.
  await app.type("id:ap-edit-input", "  Write release notes  ");
  await app.waitUntil(() => app.enabled("id:ap-edit-add"), { timeout: 2000 });
  expect(app.enabled("id:ap-edit-add")).toBe(true);
  await app.keyboard.press("enter");
  await app.waitUntil(
    () => app.texts("id:ap-edit-log")[0] === "e1:done | e2:pending | n3:pending",
    { timeout: 2000 },
  );
  expect(app.texts("id:ap-edit-step-n3-title")).toEqual(["Write release notes"]);
  expect(app.value("id:ap-edit-input")).toBe("");
  expect(app.texts("id:ap-edit-progress")).toEqual(["1 / 3"]);
  expect(app.enabled("id:ap-edit-add")).toBe(false);

  // The Add button submits the typed title as well.
  await app.type("id:ap-edit-input", "Ship build");
  await app.press("id:ap-edit-add");
  await app.waitUntil(
    () => app.texts("id:ap-edit-log")[0] === "e1:done | e2:pending | n3:pending | n4:pending",
    { timeout: 2000 },
  );
  expect(app.texts("id:ap-edit-step-n4-title")).toEqual(["Ship build"]);
  expect(app.value("id:ap-edit-input")).toBe("");
  expect(app.texts("id:ap-edit-progress")).toEqual(["1 / 4"]);

  // Remove hides the row, filters the list and recomputes progress.
  await app.hover("id:ap-edit-step-e1");
  await app.press("id:ap-edit-step-e1-remove");
  await app.waitUntil(() => app.shows("id:ap-edit-step-e1") === false, { timeout: 2000 });
  expect(app.texts("id:ap-edit-log")).toEqual(["e2:pending | n3:pending | n4:pending"]);
  expect(app.texts("id:ap-edit-progress")).toEqual(["0 / 3"]);
});

test("agent plan card dark theme: surface, hairline fills, status tokens and hover", async () => {
  const app = await open("./entries/agent-plan-card.tsx", {
    colorScheme: "dark",
    width: 600,
    height: 1600,
    platform: "linux",
  });
  await app.waitFor("id:ap-main-header", { timeout: 3000 });
  await app.wait(250);

  const rootStyle = app.viewStyle("id:ap-main")!;
  expect(rootStyle.backgroundColor).toBe("#171719ff");
  expect(rootStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(rootStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  const headerStyle = app.viewStyle("id:ap-main-header")!;
  expect(headerStyle.borderWidths).toEqual([0, 0, 1, 0]);
  expect(headerStyle.borderColors![2]).toBe("#262629ff");
  expect(app.viewStyle("id:ap-main-progress-track")?.backgroundColor).toBe("#ffffff13");
  expect(app.viewStyle("id:ap-main-progress-fill")?.backgroundColor).toBe("#fafafaff");

  const row1Style = app.viewStyle("id:ap-main-step-1")!;
  expect(row1Style.backgroundColor).toBeUndefined();
  expect(row1Style.borderColors).toEqual(["#00000000", "#00000000", "#00000000", "#00000000"]);
  const row2Bg = app.viewStyle("id:ap-main-step-2")?.backgroundColor;
  expect(typeof row2Bg).toBe("string");
  expect(row2Bg).toBeTruthy();
  expect(row2Bg).not.toBe("#fafafaff");
  expect(row2Bg).not.toBe("#ffffffff");
  expect(app.viewStyle("id:ap-main-step-2")?.borderColors).toEqual([
    "#262629ff",
    "#262629ff",
    "#262629ff",
    "#262629ff",
  ]);
  const ind1Style = app.viewStyle("id:ap-main-step-1-indicator")!;
  expect(ind1Style.backgroundColor).toBe("#fafafaff");
  expect(ind1Style.borderColors).toEqual(["#fafafaff", "#fafafaff", "#fafafaff", "#fafafaff"]);
  const ind2Style = app.viewStyle("id:ap-main-step-2-indicator")!;
  expect(ind2Style.backgroundColor).toBeUndefined();
  expect(ind2Style.borderColors).toEqual(["#fafafaff", "#fafafaff", "#fafafaff", "#fafafaff"]);
  const ind3Style = app.viewStyle("id:ap-main-step-3-indicator")!;
  expect(ind3Style.backgroundColor).toBeUndefined();
  expect(ind3Style.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);

  expect(sp(app, "ap-main-title")!.color).toBe("#fafafaff");
  expect(sp(app, "ap-main-progress")!.color).toBe("#b4b4baff");
  expect(sp(app, "ap-main-step-1-title")).toEqual({
    color: "#94949bff",
    fontSize: 14,
    fontWeight: 500,
    lineHeight: 21,
    lineThrough: true,
  });
  expect(sp(app, "ap-main-step-3-title")!.color).toBe("#fafafaff");
  expect(sp(app, "ap-main-step-2-running")!.color).toBe("#b4b4baff");
  expect(sp(app, "ap-main-step-2-detail")!.color).toBe("#b4b4baff");

  const addRowStyle = app.viewStyle("id:ap-edit-add-row")!;
  expect(addRowStyle.backgroundColor).toBe(row2Bg);
  expect(addRowStyle.borderWidths).toEqual([1, 0, 0, 0]);
  expect(addRowStyle.borderColors![0]).toBe("#ffffff0f");

  await app.hover("id:ap-main-step-3");
  await app.waitUntil(() => app.viewStyle("id:ap-main-step-3")?.backgroundColor === "#ffffff11", {
    timeout: 2000,
  });
  expect(app.viewStyle("id:ap-main-step-3")!.backgroundColor).toBe("#ffffff11");
});
