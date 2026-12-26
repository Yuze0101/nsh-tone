import { expect, open, test } from "nsh/test";
import {
  SELECTION_TOOLBAR_ACTION_GAP,
  SELECTION_TOOLBAR_ACTION_H,
  SELECTION_TOOLBAR_ACTION_PAD_X,
  SELECTION_TOOLBAR_ACTIONS_SCALE,
  SELECTION_TOOLBAR_DEFAULT_OFFSET,
  SELECTION_TOOLBAR_DIVIDER_H,
  SELECTION_TOOLBAR_DIVIDER_MX,
  SELECTION_TOOLBAR_DIVIDER_W,
  SELECTION_TOOLBAR_ENTER_SCALE,
  SELECTION_TOOLBAR_ENTER_TRAVEL,
  SELECTION_TOOLBAR_EXIT_MS,
  SELECTION_TOOLBAR_EXIT_TRAVEL,
  SELECTION_TOOLBAR_GAP,
  SELECTION_TOOLBAR_INNER_EXIT_MS,
  SELECTION_TOOLBAR_INPUT_BTN,
  SELECTION_TOOLBAR_INPUT_GAP,
  SELECTION_TOOLBAR_INPUT_H,
  SELECTION_TOOLBAR_INPUT_ICON,
  SELECTION_TOOLBAR_INPUT_NARROW,
  SELECTION_TOOLBAR_INPUT_PAD_X,
  SELECTION_TOOLBAR_INPUT_SCALE,
  SELECTION_TOOLBAR_INPUT_W,
  SELECTION_TOOLBAR_INPUT_W_WIDE,
  SELECTION_TOOLBAR_MARGIN,
  SELECTION_TOOLBAR_PAD,
  SELECTION_TOOLBAR_REDUCED_MS,
  SELECTION_TOOLBAR_SNAPPY_MS,
  SELECTION_TOOLBAR_SNAPPY_SPRING,
  SELECTION_TOOLBAR_SUBMIT_H,
  SELECTION_TOOLBAR_SUBMIT_ICON,
  SELECTION_TOOLBAR_SUBMIT_PAD_X,
  acceptSelectionText,
  resolveSelectionCanSubmit,
  resolveSelectionInputWidth,
  resolveSelectionMinLength,
  resolveSelectionMotion,
  resolveSelectionOffset,
  resolveSelectionToolbarCopy,
  resolveSelectionToolbarTravel,
  selectionMeetsMinLength,
  selectionToolbarLook,
  shouldShowSelectionToolbar,
  toneColor,
  toneFinishes,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

test("selection-toolbar foundation: constants, selection gating, copy, motion and look styles", () => {
  expect(SELECTION_TOOLBAR_DEFAULT_OFFSET).toBe(10);
  expect(SELECTION_TOOLBAR_MARGIN).toBe(12);
  expect(SELECTION_TOOLBAR_PAD).toBe(4);
  expect(SELECTION_TOOLBAR_GAP).toBe(2);
  expect(SELECTION_TOOLBAR_ACTION_H).toBe(28);
  expect(SELECTION_TOOLBAR_ACTION_PAD_X).toBe(10);
  expect(SELECTION_TOOLBAR_ACTION_GAP).toBe(6);
  expect(SELECTION_TOOLBAR_DIVIDER_W).toBe(1);
  expect(SELECTION_TOOLBAR_DIVIDER_H).toBe(16);
  expect(SELECTION_TOOLBAR_DIVIDER_MX).toBe(2);
  expect(SELECTION_TOOLBAR_INPUT_BTN).toBe(28);
  expect(SELECTION_TOOLBAR_INPUT_ICON).toBe(13);
  expect(SELECTION_TOOLBAR_INPUT_H).toBe(28);
  expect(SELECTION_TOOLBAR_INPUT_W).toBe(200);
  expect(SELECTION_TOOLBAR_INPUT_W_WIDE).toBe(240);
  expect(SELECTION_TOOLBAR_INPUT_NARROW).toBe(640);
  expect(SELECTION_TOOLBAR_INPUT_PAD_X).toBe(4);
  expect(SELECTION_TOOLBAR_INPUT_GAP).toBe(6);
  expect(SELECTION_TOOLBAR_SUBMIT_H).toBe(28);
  expect(SELECTION_TOOLBAR_SUBMIT_PAD_X).toBe(10);
  expect(SELECTION_TOOLBAR_SUBMIT_ICON).toBe(11);
  expect(SELECTION_TOOLBAR_ENTER_SCALE).toBe(0.96);
  expect(SELECTION_TOOLBAR_ENTER_TRAVEL).toBe(5);
  expect(SELECTION_TOOLBAR_EXIT_TRAVEL).toBe(4);
  expect(SELECTION_TOOLBAR_ACTIONS_SCALE).toBe(0.97);
  expect(SELECTION_TOOLBAR_INPUT_SCALE).toBe(0.96);
  expect(SELECTION_TOOLBAR_SNAPPY_MS).toBe(240);
  expect(SELECTION_TOOLBAR_EXIT_MS).toBe(110);
  expect(SELECTION_TOOLBAR_INNER_EXIT_MS).toBe(75);
  expect(SELECTION_TOOLBAR_REDUCED_MS).toBe(120);
  expect(SELECTION_TOOLBAR_SNAPPY_SPRING).toEqual({ stiffness: 520, damping: 38, mass: 0.9 });

  // Selection gating.
  expect(selectionMeetsMinLength("abc", 1)).toBe(true);
  expect(selectionMeetsMinLength("  a  ", 1)).toBe(true);
  expect(selectionMeetsMinLength("   ", 1)).toBe(false);
  expect(selectionMeetsMinLength("ab", 3)).toBe(false);
  expect(selectionMeetsMinLength("abc", 3)).toBe(true);
  expect(selectionMeetsMinLength("", 0)).toBe(true);
  expect(selectionMeetsMinLength("abc", 10)).toBe(false);
  expect(acceptSelectionText("  hello  ", 1)).toBe("hello");
  expect(acceptSelectionText("  hello  ", 6)).toBeNull();
  expect(acceptSelectionText("", 0)).toBe("");
  expect(acceptSelectionText("ab", 3)).toBeNull();
  expect(resolveSelectionMinLength(3)).toBe(3);
  expect(resolveSelectionMinLength(0)).toBe(0);
  expect(resolveSelectionMinLength(-1)).toBe(1);
  expect(resolveSelectionMinLength(Number.NaN)).toBe(1);
  expect(resolveSelectionMinLength(undefined)).toBe(1);
  expect(resolveSelectionOffset(14)).toBe(14);
  expect(resolveSelectionOffset(0)).toBe(0);
  expect(resolveSelectionOffset(-5)).toBe(10);
  expect(resolveSelectionOffset(Number.POSITIVE_INFINITY)).toBe(10);
  expect(resolveSelectionOffset(undefined)).toBe(10);
  expect(shouldShowSelectionToolbar(false, "hello", 1, false, true, false)).toBe(true);
  expect(shouldShowSelectionToolbar(true, "hello", 1, false, true, false)).toBe(false);
  expect(shouldShowSelectionToolbar(false, "hello", 10, false, true, false)).toBe(false);
  expect(shouldShowSelectionToolbar(false, "hello", 1, true, true, false)).toBe(false);
  expect(shouldShowSelectionToolbar(false, "hello", 1, false, false, false)).toBe(false);
  expect(shouldShowSelectionToolbar(false, "", 1, false, false, false)).toBe(false);
  expect(shouldShowSelectionToolbar(false, "", 1, false, false, true)).toBe(true);
  expect(shouldShowSelectionToolbar(true, "hello", 1, false, true, true)).toBe(false);
  expect(resolveSelectionCanSubmit("x")).toBe(true);
  expect(resolveSelectionCanSubmit("   ")).toBe(false);
  expect(resolveSelectionCanSubmit("")).toBe(false);
  expect(resolveSelectionInputWidth(500)).toBe(200);
  expect(resolveSelectionInputWidth(SELECTION_TOOLBAR_INPUT_NARROW)).toBe(240);
  expect(resolveSelectionInputWidth(1200)).toBe(240);

  // Copy.
  const en = resolveSelectionToolbarCopy("en");
  expect(en.isZh).toBe(false);
  expect(en.ariaLabel).toBe("Text selection actions");
  expect(en.backLabel).toBe("Back to actions");
  expect(en.fallbackSubmit).toBe("Apply");
  expect(en.placeholderFor("Ask")).toBe("Ask...");
  const zh = resolveSelectionToolbarCopy("zh-CN");
  expect(zh.isZh).toBe(true);
  expect(zh.ariaLabel).toBe("文本选区快捷操作");
  expect(zh.backLabel).toBe("返回操作条");
  expect(zh.fallbackSubmit).toBe("发送");
  expect(zh.placeholderFor("解释")).toBe("输入解释指令...");

  // Motion specs.
  expect(resolveSelectionMotion({})).toEqual({
    reduced: false,
    instant: false,
    enterMs: 240,
    exitMs: 110,
    innerExitMs: 75,
  });
  expect(resolveSelectionMotion({ reduced: true })).toEqual({
    reduced: true,
    instant: false,
    enterMs: 120,
    exitMs: 120,
    innerExitMs: 120,
  });
  expect(resolveSelectionMotion({ reduced: true, instant: true })).toEqual({
    reduced: true,
    instant: true,
    enterMs: 0,
    exitMs: 0,
    innerExitMs: 0,
  });
  expect(resolveSelectionToolbarTravel("top", "enter")).toBe(5);
  expect(resolveSelectionToolbarTravel("top", "exit")).toBe(4);
  expect(resolveSelectionToolbarTravel("bottom", "enter")).toBe(-5);
  expect(resolveSelectionToolbarTravel("bottom", "exit")).toBe(-4);

  // Look: capsule, action buttons, divider, input mode, motion styles.
  const look = selectionToolbarLook();
  expect(look.placement).toBe("bottom");
  expect(look.copy.ariaLabel).toBe("Text selection actions");
  const bar = rec(look.barStyle);
  expect(bar.flexDirection).toBe("row");
  expect(bar.alignItems).toBe("center");
  expect(bar.gap).toBe(2);
  expect(bar.padding).toBe(4);
  expect(rec(look.actionsRowStyle).gap).toBe(2);
  expect(rec(look.inputRowStyle).gap).toBe(6);
  expect(rec(look.inputRowStyle).paddingEnd).toBe(2);
  const act = rec(look.actionButtonStyle(false, false));
  expect(act.height).toBe(28);
  expect(act.gap).toBe(6);
  expect(act.paddingHorizontal).toBe(10);
  expect(act.borderRadius).toBe(6);
  expect(act.opacity).toBeUndefined();
  expect(rec(look.actionButtonStyle(true, true)).opacity).toBe(0.45);
  expect(look.actionHoverStyle(false, false)!.backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(look.actionHoverStyle(true, false)!.backgroundColor).toBe(toneColor("tone-danger-soft"));
  expect(look.actionHoverStyle(false, true)).toBeUndefined();
  const label = rec(look.actionLabelStyle(false));
  expect(label.fontSize).toBe(13);
  expect(label.fontWeight).toBe(500);
  expect(label.color).toBe(toneColor("tone-ink"));
  expect(rec(look.actionLabelStyle(true)).color).toBe(toneColor("tone-danger-ink"));
  expect(look.actionIconTint(false)).toBe(toneColor("tone-ink"));
  expect(look.actionIconTint(true)).toBe(toneColor("tone-danger-ink"));
  expect(rec(look.shortcutStyle).marginStart).toBe(2);
  const div = rec(look.dividerStyle);
  expect(div.width).toBe(1);
  expect(div.height).toBe(16);
  expect(div.backgroundColor).toBe(toneColor("tone-border"));
  expect(div.marginHorizontal).toBe(2);

  const back = rec(look.backButtonStyle(false));
  expect(back.width).toBe(28);
  expect(back.height).toBe(28);
  expect(back.borderRadius).toBe(6);
  expect(rec(look.backButtonStyle(true)).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(look.backIconTint(false)).toBe(toneColor("tone-ink-muted"));
  expect(look.backIconTint(true)).toBe(toneColor("tone-ink"));
  expect(look.inputIconTint).toBe(toneColor("tone-accent-ink"));

  const narrow = rec(look.inputStyle(500));
  expect(narrow.height).toBe(28);
  expect(narrow.width).toBe(200);
  expect(narrow.fontSize).toBe(16);
  expect(narrow.color).toBe(toneColor("tone-ink"));
  expect(narrow.placeholderColor).toBe(toneColor("tone-ink-faint"));
  expect(narrow.backgroundColor).toBe("transparent");
  const wide = rec(look.inputStyle(1000));
  expect(wide.width).toBe(240);
  expect(wide.fontSize).toBe(13);
  expect(rec(look.inputFocusStyle).boxShadow).toBeTruthy();
  const submit = rec(look.submitButtonStyle);
  expect(submit.height).toBe(28);
  expect(submit.paddingHorizontal).toBe(10);
  expect(submit.flexShrink).toBe(0);
  expect(rec(look.submitTextStyle).color).toBe(toneColor("tone-ink-on-primary"));
  expect(rec(look.submitTextStyle).fontWeight).toBe(600);

  // Motion styles: top placement travels +5 enter / +4 exit; bottom the reverse; reduced/instant.
  const enterTop = rec(look.barMotionStyle("entering", "top"));
  expect(enterTop.opacity).toBe(0);
  expect(enterTop.transform).toBe("translateY(5px) scale(0.96)");
  expect(enterTop.transitionTimingFunction).toContain("spring(520");
  expect(rec(look.barMotionStyle("shown", "top")).transform).toBe("translateY(0px) scale(1)");
  expect(rec(look.barMotionStyle("shown", "top")).opacity).toBe(1);
  const exitTop = rec(look.barMotionStyle("exiting", "top"));
  expect(exitTop.opacity).toBe(0);
  expect(exitTop.transform).toBe("translateY(4px) scale(0.96)");
  expect(exitTop.transitionDuration).toBe(110);
  expect(exitTop.transitionTimingFunction).toContain("cubic-bezier(0.4, 0, 1, 1)");
  expect(rec(look.barMotionStyle("entering", "bottom")).transform).toBe("translateY(-5px) scale(0.96)");
  expect(rec(look.barMotionStyle("exiting", "bottom")).transform).toBe("translateY(-4px) scale(0.96)");
  expect(rec(look.barMotionStyle("hidden", "bottom")).opacity).toBe(0);
  // Inner rows: actions scale 0.97, input scale 0.96; enter snappy, exit 75ms out curve.
  const actEnter = rec(look.actionsRowMotionStyle("entering"));
  expect(actEnter.transform).toBe("scale(0.97)");
  expect(actEnter.transitionTimingFunction).toContain("spring(520");
  const actExit = rec(look.actionsRowMotionStyle("exiting"));
  expect(actExit.transform).toBe("scale(0.97)");
  expect(actExit.transitionDuration).toBe(75);
  expect(actExit.transitionTimingFunction).toContain("cubic-bezier(0.23, 1, 0.32, 1)");
  expect(rec(look.inputRowMotionStyle("entering")).transform).toBe("scale(0.96)");
  expect(rec(look.actionsRowMotionStyle("shown")).transform).toBe("scale(1)");
  expect(rec(look.overlayChildStyle).zIndex).toBe(60);
  void toneFinishes;
});

test("selection-toolbar external selection: toolbar layout, actions, divider, shortcut, destructive and disabled", async () => {
  const app = await open("./entries/selection-toolbar.tsx", {
    colorScheme: "light",
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.waitFor("id:st-root", { timeout: 3000 });
  await app.wait(200);

  // Controlled selection above its box: toolbar 443×38 centred over the selection box at y=220 with a 14pt offset.
  await app.press("id:st-set-long", { position: { x: 1, y: 1 } });
  await app.waitFor("id:st-ext-bar", { timeout: 3000 });
  await app.wait(400);
  expect(b(app.layout("id:st-ext-bar"))).toEqual([12, 168, 463, 38]);
  expect(b(app.layout("id:st-ext-actions"))).toEqual([17, 173, 453, 28]);
  expect(b(app.layout("id:st-ext-action-copy"))).toEqual([17, 173, 69, 28]);
  expect(b(app.layout("id:st-ext-action-highlight"))).toEqual([88, 173, 105, 28]);
  expect(b(app.layout("id:st-ext-action-explain"))).toEqual([195, 173, 118, 28]);
  expect(b(app.layout("id:st-ext-shortcut-explain"))).toEqual([284, 173, 19, 18]);
  expect(b(app.layout("id:st-ext-divider-rename"))).toEqual([317, 179, 1, 16]);
  expect(b(app.layout("id:st-ext-action-rename"))).toEqual([322, 173, 83, 28]);
  expect(b(app.layout("id:st-ext-action-delete"))).toEqual([407, 173, 63, 28]);
  expect(app.texts("id:st-ext-actions")).toEqual(["CopyHighlightExplainERenameDelete"]);
  // Toolbar role + accessible name; actions are buttons named by their label.
  expect(app.accessibility("id:st-ext-bar")).toMatchObject({ role: "toolbar", label: "Text selection actions" });
  expect(app.accessibility("id:st-ext-action-copy")).toMatchObject({ role: "button", label: "Copy" });
  expect(app.accessibility("id:st-ext-action-delete")).toMatchObject({ role: "button", label: "Delete" });
  // Action label tokens and corner radii (28pt tall, 6pt corners).
  expect(app.viewStyle("id:st-ext-action-copy")!.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.spanStyle("id:st-ext-action-copy >> text:Copy >> nth=0")!.color).toBe("#09090bff");
  // Destructive action uses dangerous ink; segment texts.
  expect(app.spanStyle("id:st-ext-action-delete >> text:Delete >> nth=0")!.color).toBe(toneColor("tone-danger-ink"));
  expect(app.viewStyle("id:st-ext-action-delete")!.opacity).toBe(1);
  expect(app.viewStyle("id:st-ext-divider-rename")!.backgroundColor).toBe(toneColor("tone-border"));

  // Dragging selection stays hidden; below minLength (2 < 3) stays hidden; empty hides.
  await app.press("id:st-set-drag", { position: { x: 1, y: 1 } });
  await app.wait(400);
  expect(app.layout("id:st-ext-bar")).toBeNull();
  await app.press("id:st-set-short", { position: { x: 1, y: 1 } });
  await app.wait(400);
  expect(app.layout("id:st-ext-bar")).toBeNull();
  await app.press("id:st-clear-ext", { position: { x: 1, y: 1 } });
  await app.wait(400);
  expect(app.layout("id:st-ext-bar")).toBeNull();

  // Disabled toolbar never shows even with a selection.
  await app.press("id:st-set-long", { position: { x: 1, y: 1 } });
  await app.waitFor("id:st-ext-bar", { timeout: 3000 });
  expect(app.layout("id:st-disabled-bar")).toBeNull();

  // The always-on narrow toolbar (200 wide) renders above its selection box.
  expect(b(app.layout("id:st-always-bar"))).toEqual([75, 472, 131, 38]);
  expect(app.texts("id:st-always-actions")).toEqual(["CopyRename"]);
  expect(app.layout("id:st-always-divider-rename")).not.toBeNull();
});

test("selection-toolbar interactions: action callbacks, clearOnAction, inline input morph, submit, Escape and outside press", async () => {
  const app = await open("./entries/selection-toolbar.tsx", {
    colorScheme: "light",
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.waitFor("id:st-root", { timeout: 3000 });
  await app.wait(200);

  // External selection with clearOnAction: pressing Highlight reports and clears the toolbar run.
  await app.press("id:st-set-long", { position: { x: 1, y: 1 } });
  await app.waitFor("id:st-ext-bar", { timeout: 3000 });
  await app.press("id:st-ext-action-highlight");
  await app.waitUntil(() => app.texts("id:st-highlighted")[0]!.length > "highlighted:".length, { timeout: 2000 });
  expect(app.texts("id:st-highlighted")).toEqual(["highlighted:Release digest across 12 edge nodes"]);
  expect(app.texts("id:st-log")).toEqual(['log:highlight -> "Release digest across 12 edge nodes"']);

  // Disabled destructive action refuses presses; enabling lets it fire.
  await app.press("id:st-toggle-disabled", { position: { x: 1, y: 1 } });
  await app.wait(200);
  expect(app.accessibility("id:st-ext-action-delete")!.disabled).toBe(true);
  expect(Math.abs(rec(app.viewStyle("id:st-ext-action-delete")).opacity - 0.45)).toBeLessThan(0.01);
  await app.press("id:st-ext-action-delete", { position: { x: 1, y: 1 } }).catch(() => {});
  await app.wait(200);
  expect(app.texts("id:st-log")).toEqual(['log:highlight -> "Release digest across 12 edge nodes"']);
  await app.press("id:st-toggle-disabled", { position: { x: 1, y: 1 } });
  await app.wait(200);
  await app.press("id:st-ext-action-delete");
  await app.waitUntil(() => app.texts("id:st-log")[0]!.startsWith("log:delete"), { timeout: 2000 });

  // Drag-select in the selectable host: toolbar appears above the selection box.
  await app.press("id:st-clear-ext", { position: { x: 1, y: 1 } });
  await app.wait(300);
  await app.drag("id:st-main-host", { x: 100, y: 12 });
  await app.waitFor("id:st-main-bar", { timeout: 3000 });
  await app.wait(300);
  const host = b(app.layout("id:st-main-host"))!;
  expect(host).toEqual([20, 178, 420, 102]);
  expect(b(app.layout("id:st-main-bar"))).toEqual([12, 171, 463, 38]);
  expect(app.texts("id:st-main-actions")).toEqual(["CopyHighlightExplainERenameDelete"]);

  // Rename (inline input): capsule morphs to 367×38 with back 28, input 240, apply 75 disabled; field focused.
  await app.press("id:st-main-action-rename");
  await app.waitFor("id:st-main-input-row", { timeout: 3000 });
  await app.wait(400);
  expect(b(app.layout("id:st-main-bar"))).toEqual([36, 171, 387, 38]);
  expect(app.layout("id:st-main-actions")).toBeNull();
  expect(b(app.layout("id:st-main-input-row"))).toEqual([41, 176, 377, 28]);
  expect(b(app.layout("id:st-main-input-back"))).toEqual([41, 176, 28, 28]);
  expect(b(app.layout("id:st-main-input-icon"))).toEqual([75, 183, 14, 14]);
  expect(b(app.layout("id:st-main-input"))).toEqual([95, 176, 240, 28]);
  expect(b(app.layout("id:st-main-submit"))).toEqual([341, 176, 75, 28]);
  expect(app.value("id:st-main-input")).toBe("");
  expect(app.accessibility("id:st-main-input-back")).toMatchObject({ role: "button", label: "Back to actions" });
  expect(app.accessibility("id:st-main-submit")).toMatchObject({ role: "button", label: "Apply", disabled: true });
  expect(app.texts("id:st-main-bar")).toEqual(["Apply"]);

  // Typing enables Apply; Escape in the focused field leaves input mode back to the actions row.
  await app.type("id:st-main-input", "Release headline");
  await app.wait(200);
  expect(app.value("id:st-main-input")).toBe("Release headline");
  expect(app.accessibility("id:st-main-submit")!.disabled).toBe(false);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:st-main-actions") !== null, { timeout: 3000 });
  expect(app.layout("id:st-main-input-row")).toBeNull();
  expect(app.texts("id:st-main-actions")).toEqual(["CopyHighlightExplainERenameDelete"]);

  // Re-enter input mode, clear the value, type and submit with Enter: callback receives trimmed input and selection text; toolbar closes.
  await app.press("id:st-main-action-rename");
  await app.waitFor("id:st-main-input-row", { timeout: 3000 });
  await app.wait(200);
  await app.type("id:st-main-input", "  Ship v2  ");
  await app.wait(200);
  await app.keyboard.press("enter");
  await app.waitUntil(() => app.layout("id:st-main-bar") === null, { timeout: 3000 });
  expect(app.texts("id:st-inline-log")[0]).toMatch(/^inline:\s*Ship v2 -> "/);

  // Host selection still live after submit (clearOnAction off): drag again, run a regular action, toolbar stays anchored.
  await app.drag("id:st-main-host", { x: 100, y: 12 });
  await app.waitFor("id:st-main-bar", { timeout: 3000 });
  await app.wait(300);
  await app.press("id:st-main-action-copy");
  await app.waitUntil(() => app.texts("id:st-log")[0]!.startsWith("log:copy ->"), { timeout: 3000 });
  expect(app.layout("id:st-main-bar")).not.toBeNull();

  // zh locale: toolbar name, action labels and inline input chrome localize (返回操作条 / 发送 / placeholder).
  await app.press("id:st-clear-ext", { position: { x: 1, y: 1 } });
  await app.press("id:st-locale", { position: { x: 1, y: 1 } });
  await app.press("id:st-set-long", { position: { x: 1, y: 1 } });
  await app.waitFor("id:st-ext-bar", { timeout: 3000 });
  await app.wait(300);
  expect(app.accessibility("id:st-ext-bar")!.label).toBe("文本选区快捷操作");
  expect(app.texts("id:st-ext-actions")).toEqual(["复制标注AI 解释E重命名删除"]);
  expect(b(app.layout("id:st-ext-action-copy"))).toEqual([38, 173, 55, 28]);
  await app.press("id:st-ext-action-rename");
  await app.waitFor("id:st-ext-input-row", { timeout: 3000 });
  await app.wait(300);
  expect(b(app.layout("id:st-ext-bar"))).toEqual([17, 168, 366, 38]);
  expect(app.accessibility("id:st-ext-input-back")!.label).toBe("返回操作条");
  expect(app.accessibility("id:st-ext-input")!.label).toBe("输入新标题");
  expect(app.accessibility("id:st-ext-submit")).toMatchObject({ label: "发送", disabled: true });
  expect(app.texts("id:st-ext-submit")).toEqual(["发送"]);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:st-ext-actions") !== null, { timeout: 3000 });

  // Always-on narrow toolbar's Rename opens its input mode with the narrow 200pt field and default placeholder/submit.
  await app.press("id:st-always-action-rename");
  await app.waitFor("id:st-always-input-row", { timeout: 3000 });
  await app.wait(300);
  const alwaysInput = b(app.layout("id:st-always-input"));
  expect(alwaysInput[2]).toBe(240);
  expect(alwaysInput[3]).toBe(28);
  expect(app.accessibility("id:st-always-input")!.label).toBe("Rename...");
  expect(app.texts("id:st-always-submit")).toEqual(["Apply"]);
});
