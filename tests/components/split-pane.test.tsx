import { expect, open, test } from "nsh/test";
import {
  ToneSplitPane,
  SPLIT_PANE_COLLAPSE_BUTTON_SIZE,
  SPLIT_PANE_DEFAULT_RATIO,
  SPLIT_PANE_DEFAULT_RATIO_THREE,
  SPLIT_PANE_DEFAULT_THIRD_RATIO,
  SPLIT_PANE_DIVIDER_HIT,
  SPLIT_PANE_DIVIDER_WIDTH,
  SPLIT_PANE_HANDLE_HEIGHT,
  SPLIT_PANE_HANDLE_WIDTH,
  SPLIT_PANE_KEY_STEP,
  SPLIT_PANE_MIN_FIRST_PX,
  SPLIT_PANE_MIN_RATIO,
  SPLIT_PANE_MIN_SECOND_PX,
  SPLIT_PANE_MIN_THIRD_PX,
  SPLIT_PANE_STACK_BELOW,
  canCollapseSplitPaneFirst,
  canCollapseSplitPaneTrailing,
  clampSplitPaneRatio,
  clampSplitPaneThirdRatio,
  formatSplitPanePct,
  resolveSplitPaneDefaultRatio,
  resolveSplitPaneDirection,
  resolveSplitPaneLabels,
  resolveSplitPaneRestoreLabel,
  resolveSplitPaneWidths,
  splitPaneLook,
  splitPaneMaxFirstRatio,
  splitPaneMaxThirdRatio,
  splitPaneStepForKey,
  splitPaneThirdStepForKey,
} from "nsh-tone";

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/split-pane.tsx", {
    colorScheme,
    width: 800,
    height: 2200,
    platform: "linux",
  });
  await app.waitFor("text:SplitPane fixtures", { timeout: 3000 });
  await app.wait(200);
  return app;
}

function logText(app: any): string {
  return app.texts("id:sp-log")[0] ?? "";
}

function entries(app: any): string[] {
  const text = logText(app);
  return text === "none" ? [] : text.split("|");
}

test("split pane foundation: constants, clamping, labels, widths, keyboard steps and look styles", () => {
  expect(SPLIT_PANE_DEFAULT_RATIO).toBe(0.42);
  expect(SPLIT_PANE_DEFAULT_RATIO_THREE).toBe(0.24);
  expect(SPLIT_PANE_DEFAULT_THIRD_RATIO).toBe(0.26);
  expect(SPLIT_PANE_STACK_BELOW).toBe(600);
  expect(SPLIT_PANE_MIN_RATIO).toBe(0.1);
  expect(SPLIT_PANE_MIN_FIRST_PX).toBe(150);
  expect(SPLIT_PANE_MIN_SECOND_PX).toBe(150);
  expect(SPLIT_PANE_MIN_THIRD_PX).toBe(160);
  expect(SPLIT_PANE_DIVIDER_WIDTH).toBe(1);
  expect(SPLIT_PANE_DIVIDER_HIT).toBe(12);
  expect(SPLIT_PANE_HANDLE_WIDTH).toBe(14);
  expect(SPLIT_PANE_HANDLE_HEIGHT).toBe(28);
  expect(SPLIT_PANE_COLLAPSE_BUTTON_SIZE).toBe(20);
  expect(SPLIT_PANE_KEY_STEP).toBe(0.02);
  expect(typeof ToneSplitPane).toBe("function");

  // Defaults: 2-pane 0.42, 3-pane 0.24, explicit wins.
  expect(resolveSplitPaneDefaultRatio(undefined, false)).toBe(0.42);
  expect(resolveSplitPaneDefaultRatio(undefined, true)).toBe(0.24);
  expect(resolveSplitPaneDefaultRatio(0.3, true)).toBe(0.3);

  // First-ratio bounds: 0.1..0.9 for 2 panes; 0.1..max(0.2, 0.85 - third) with a third.
  expect(splitPaneMaxFirstRatio(0.26, false)).toBe(0.9);
  expect(splitPaneMaxFirstRatio(0.26, true)).toBeCloseTo(0.59, 5);
  expect(splitPaneMaxFirstRatio(0.8, true)).toBeCloseTo(0.2, 5);
  expect(clampSplitPaneRatio(0.05)).toBe(0.1);
  expect(clampSplitPaneRatio(1)).toBe(0.9);
  expect(clampSplitPaneRatio(0.42)).toBe(0.42);
  expect(clampSplitPaneRatio(0.7, { hasThird: true, thirdRatio: 0.26 })).toBeCloseTo(0.59, 5);
  expect(clampSplitPaneRatio(0.05, { hasThird: true, thirdRatio: 0.26 })).toBe(0.1);

  // Third-ratio bounds: 0.12 .. max(0.15, 0.85 - first).
  expect(splitPaneMaxThirdRatio(0.3)).toBeCloseTo(0.55, 5);
  expect(splitPaneMaxThirdRatio(0.8)).toBe(0.15);
  expect(clampSplitPaneThirdRatio(0.05, 0.24)).toBe(0.12);
  expect(clampSplitPaneThirdRatio(0.9, 0.24)).toBeCloseTo(0.61, 5);
  expect(clampSplitPaneThirdRatio(0.9, 0.8)).toBe(0.15);
  expect(clampSplitPaneThirdRatio(0.26, 0.24)).toBe(0.26);

  // Widths: percentages with one decimal, second takes the remainder.
  const two = resolveSplitPaneWidths({ ratio: 0.42, thirdRatio: 0.26 });
  expect(two).toMatchObject({ firstPct: 42, secondPct: 58, thirdPct: 0, first: "42%", second: "58%", third: "0%" });
  const three = resolveSplitPaneWidths({ ratio: 0.24, thirdRatio: 0.26, hasThird: true });
  expect(three).toMatchObject({ firstPct: 24, secondPct: 50, thirdPct: 26, first: "24%", second: "50%", third: "26%" });
  expect(resolveSplitPaneWidths({ ratio: 0.42, thirdRatio: 0.26, collapsed: "first" })).toMatchObject({
    firstPct: 0,
    secondPct: 100,
    first: "0%",
    second: "100%",
  });
  expect(resolveSplitPaneWidths({ ratio: 0.42, thirdRatio: 0.26, collapsed: "second" })).toMatchObject({
    firstPct: 100,
    secondPct: 0,
  });
  expect(
    resolveSplitPaneWidths({ ratio: 0.24, thirdRatio: 0.26, hasThird: true, collapsed: "third" })
  ).toMatchObject({ firstPct: 24, secondPct: 76, thirdPct: 0 });
  expect(formatSplitPanePct(33.333)).toBe("33.3%");
  expect(formatSplitPanePct(120)).toBe("100%");

  // Labels: zh* → Chinese, else English.
  expect(resolveSplitPaneLabels("en").resize).toBe("Resize split pane");
  expect(resolveSplitPaneLabels("zh-CN").resize).toBe("调整分栏宽度");
  expect(resolveSplitPaneLabels("zh-TW").collapseFirst).toBe("折叠左侧面板");
  expect(resolveSplitPaneLabels("en").collapseTrailing).toBe("Collapse trailing pane");
  expect(resolveSplitPaneLabels(undefined).restoreFirst).toBe("Restore first pane");
  expect(resolveSplitPaneRestoreLabel("first", resolveSplitPaneLabels("en"), { firstLabel: "Navigator" })).toBe("Navigator");
  expect(resolveSplitPaneRestoreLabel("first", resolveSplitPaneLabels("en"))).toBe("Show left pane");
  expect(resolveSplitPaneRestoreLabel("second", resolveSplitPaneLabels("en"))).toBe("Show right pane");
  expect(resolveSplitPaneRestoreLabel("third", resolveSplitPaneLabels("zh"))).toBe("展开右侧栏");

  // Collapsible flags.
  expect(canCollapseSplitPaneFirst(true)).toBe(true);
  expect(canCollapseSplitPaneFirst("first")).toBe(true);
  expect(canCollapseSplitPaneFirst("second")).toBe(false);
  expect(canCollapseSplitPaneTrailing("second", false)).toBe(true);
  expect(canCollapseSplitPaneTrailing("first", false)).toBe(false);
  expect(canCollapseSplitPaneTrailing("both", true, "third")).toBe(true);
  expect(canCollapseSplitPaneTrailing(true, true, "third")).toBe(true);
  expect(canCollapseSplitPaneTrailing("first", true, "third")).toBe(false);

  // Keyboard steps per direction.
  expect(splitPaneStepForKey("ArrowRight", "horizontal", 0.42)).toBe(0.44);
  expect(splitPaneStepForKey("ArrowLeft", "horizontal", 0.42)).toBe(0.4);
  expect(splitPaneStepForKey("ArrowRight", "vertical", 0.42)).toBeNull();
  expect(splitPaneStepForKey("ArrowDown", "vertical", 0.42)).toBe(0.44);
  expect(splitPaneStepForKey("ArrowLeft", "horizontal", 0.1)).toBe(0.1);
  expect(splitPaneStepForKey("End", "horizontal", 0.42, { hasThird: true, thirdRatio: 0.26 })).toBeCloseTo(0.59, 5);
  expect(splitPaneStepForKey("Home", "horizontal", 0.42)).toBe(0.1);
  expect(splitPaneThirdStepForKey("ArrowRight", "horizontal", 0.26, 0.24)).toBe(0.28);
  expect(splitPaneThirdStepForKey("End", "horizontal", 0.26, 0.8)).toBe(0.15);

  // Stack direction: horizontal falls to vertical below stackBelow.
  expect(resolveSplitPaneDirection("horizontal", 599, 600)).toBe("vertical");
  expect(resolveSplitPaneDirection("horizontal", 600, 600)).toBe("horizontal");
  expect(resolveSplitPaneDirection("vertical", 200, 600)).toBe("vertical");
  expect(resolveSplitPaneDirection("horizontal", 0, 600)).toBe("horizontal");

  // Look styles: root frame, panes, divider, handle, collapse button, restore pill.
  const look = splitPaneLook({ direction: "horizontal" });
  expect(look.rootStyle).toMatchObject({
    flexDirection: "row",
    width: "100%",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e8e8ebff",
    backgroundColor: "#ffffffff",
    borderRadius: 22,
  });
  expect(look.paneStyle("42%", 150)).toMatchObject({ width: "42%", minWidth: 150, flexShrink: 0, overflow: "hidden" });
  expect(look.dividerStyle).toMatchObject({ width: 1, alignSelf: "stretch", backgroundColor: "#e8e8ebff", cursor: "col-resize" });
  expect(look.dividerHitSlop).toEqual({ left: 5.5, right: 5.5 });
  expect(look.handleStyle).toMatchObject({
    width: 14,
    height: 28,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: "#e8e8ebff",
    backgroundColor: "#ffffffff",
  });
  expect(look.gripBarStyle).toMatchObject({ width: 1.5, height: 6 });
  expect(look.collapseButtonStyle).toMatchObject({
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: "#e8e8ebff",
    backgroundColor: "#ffffffff",
  });
  expect(look.restoreButtonStyle).toMatchObject({
    minHeight: 28,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: "#e8e8ebff",
    backgroundColor: "#ffffffff",
  });
  expect(look.restoreTextStyle).toMatchObject({ fontWeight: 500, color: "#09090bff", numberOfLines: 1 });
  // Vertical variants swap axes.
  const vl = splitPaneLook({ direction: "vertical" });
  expect(vl.rootStyle).toMatchObject({ flexDirection: "column" });
  expect(vl.paneStyle("40%", 150)).toMatchObject({ height: "40%", minHeight: 150 });
  expect(vl.dividerStyle).toMatchObject({ height: 1, alignSelf: "stretch", cursor: "row-resize" });
  expect(vl.handleStyle).toMatchObject({ width: 28, height: 14 });
  expect(vl.gripBarStyle).toMatchObject({ width: 6, height: 1.5 });
});

test("ToneSplitPane renders two/three panes, dividers, handles, a11y and collapse buttons in light", async () => {
  const app = await boot();
  const main = app.layout("id:sp-main")!;
  const innerW = main.width - 2;
  expect(main.height).toBe(140);
  const first = app.layout("id:sp-main-first")!;
  const second = app.layout("id:sp-main-second")!;
  const divider = app.layout("id:sp-main-divider")!;
  // 42 / 58 split: first ≈ 42% of the inner width, divider 1pt, second the rest.
  expect(Math.abs(first.width - innerW * 0.42)).toBeLessThanOrEqual(1);
  expect(divider.width).toBe(1);
  expect(divider.x).toBeCloseTo(first.x + first.width, 1);
  expect(second.x).toBeCloseTo(divider.x + 1, 1);
  expect(Math.abs(first.width + 1 + second.width - innerW)).toBeLessThanOrEqual(1);
  expect(first.height).toBe(main.height - 2);
  // Root: surface, 1pt border, 22pt continuous corners.
  const root = app.viewStyle("id:sp-main")!;
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.borderColors?.[0]).toBe("#e8e8ebff");
  expect(root.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(app.viewStyle("id:sp-main-divider")!.backgroundColor).toBe("#e8e8ebff");
  // Handle pill: 14×28, pill corners, paper fill, shadowXs, two grip bars.
  const handle = app.layout("id:sp-main-divider-handle")!;
  expect(handle.width).toBe(14);
  expect(handle.height).toBe(28);
  expect(Math.abs(handle.x + handle.width / 2 - (divider.x + 0.5))).toBeLessThanOrEqual(1);
  const handleStyle = app.viewStyle("id:sp-main-divider-handle")!;
  expect(handleStyle.backgroundColor).toBe("#ffffffff");
  expect(handleStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(handleStyle.boxShadow?.length ?? 0).toBeGreaterThan(0);
  // Divider a11y: adjustable, label, value.
  const divA11y = app.accessibility("id:sp-main-divider")!;
  expect(divA11y.role).toBe("adjustable");
  expect(divA11y.label).toBe("Resize split pane");
  expect(divA11y.value).toBe("42%");
  // Pane text visible.
  expect(app.texts("id:sp-main-first-text")).toEqual(["First pane"]);
  expect(app.texts("id:sp-main-second-text")).toEqual(["Second pane"]);

  // Collapse buttons: 20×20 at the divider top, stacked with a gap.
  const cf = app.layout("id:sp-main-collapse-first")!;
  const ct = app.layout("id:sp-main-collapse-trailing")!;
  expect(cf.width).toBe(20);
  expect(cf.height).toBe(20);
  expect(Math.abs(cf.x + 10 - (divider.x + 0.5))).toBeLessThanOrEqual(1);
  expect(cf.y).toBe(divider.y + 8);
  expect(ct.y).toBeGreaterThan(cf.y + 20);
  expect(app.accessibility("id:sp-main-collapse-first")!.label).toBe("Collapse first pane");
  expect(app.accessibility("id:sp-main-collapse-trailing")!.label).toBe("Collapse trailing pane");

  // Three panes: 24% / 50% / 26% with two dividers and a secondary handle.
  const three = app.layout("id:sp-three")!;
  const tInner = three.width - 2;
  const t1 = app.layout("id:sp-three-first")!;
  const t2 = app.layout("id:sp-three-second")!;
  const t3 = app.layout("id:sp-three-third")!;
  expect(Math.abs(t1.width - tInner * 0.24)).toBeLessThanOrEqual(1);
  expect(Math.abs(t2.width - tInner * 0.5)).toBeLessThanOrEqual(1);
  expect(Math.abs(t3.width - tInner * 0.26)).toBeLessThanOrEqual(1);
  expect(app.layout("id:sp-three-divider")!.width).toBe(1);
  expect(app.layout("id:sp-three-divider-secondary")!.width).toBe(1);
  expect(app.layout("id:sp-three-divider-handle-secondary")!.width).toBe(14);
  expect(app.accessibility("id:sp-three-divider-secondary")!.value).toBe("26%");
  // In a 3-pane split only the first-pane collapse sits on the primary divider; the inspector collapses from the secondary divider.
  expect(app.layout("id:sp-three-collapse-first")).not.toBeNull();
  expect(app.layout("id:sp-three-collapse-trailing")).not.toBeNull();
  expect(app.texts("id:sp-three-third-text")).toEqual(["Inspector"]);
});

test("ToneSplitPane divider drag, double press reset and keyboard stepping update ratio", async () => {
  const app = await boot();
  const main = app.layout("id:sp-main")!;
  const innerW = main.width - 2;

  // Drag right ~40pt on the 640-wide container: ratio grows toward 0.48 and onRatioChange fires.
  await app.drag("id:sp-main-divider", { x: 40 });
  await app.waitUntil(() => entries(app).some((e) => e.startsWith("main:")), { timeout: 2000 });
  await app.wait(60);
  const lastAfterDrag = entries(app).filter((e) => e.startsWith("main:")).at(-1)!;
  const dragged = Number(lastAfterDrag.split(":")[1]);
  expect(dragged).toBeGreaterThan(0.45);
  expect(dragged).toBeLessThan(0.49);
  expect(Math.abs(app.layout("id:sp-main-first")!.width / innerW - dragged)).toBeLessThan(0.006);
  expect(app.accessibility("id:sp-main-divider")!.value).toBe(`${Math.round(dragged * 100)}%`);
  expect(app.layout("id:sp-main-divider")!.x).toBeCloseTo(
    app.layout("id:sp-main-first")!.x + app.layout("id:sp-main-first")!.width,
    1
  );

  // Clamp: a huge left drag stops at ratio 0.1 (the pane keeps its 150pt min width).
  await app.drag("id:sp-main-divider", { x: -700 });
  await app.waitUntil(
    () => entries(app).filter((e) => e.startsWith("main:")).at(-1) === "main:0.10",
    { timeout: 2000 }
  );
  await app.wait(50);
  expect(entries(app).filter((e) => e.startsWith("main:")).at(-1)).toBe("main:0.10");
  expect(app.layout("id:sp-main-first")!.width).toBe(150);
  expect(app.accessibility("id:sp-main-divider")!.value).toBe("10%");

  // Double press resets the ratio to the default 0.42.
  await app.press("id:sp-main-divider");
  await app.press("id:sp-main-divider");
  await app.waitUntil(
    () => entries(app).filter((e) => e.startsWith("main:")).at(-1) === "main:0.42",
    { timeout: 2000 }
  );
  expect(Math.abs(app.layout("id:sp-main-first")!.width - innerW * 0.42)).toBeLessThanOrEqual(1);
  expect(app.accessibility("id:sp-main-divider")!.value).toBe("42%");

  // Keyboard: Tab focuses the divider (focus ring), then ArrowRight / ArrowLeft step ±0.02.
  let focused = false;
  for (let i = 0; i < 8; i++) {
    await app.keyboard.press("tab");
    await app.wait(20);
    if ((app.viewStyle("id:sp-main-divider")?.boxShadow?.length ?? 0) > 0) {
      focused = true;
      break;
    }
  }
  expect(focused).toBe(true);
  await app.keyboard.press("right");
  await app.wait(40);
  expect(entries(app).filter((e) => e.startsWith("main:")).at(-1)).toBe("main:0.44");
  await app.keyboard.press("left");
  await app.wait(40);
  await app.keyboard.press("home");
  await app.wait(40);
  expect(entries(app).filter((e) => e.startsWith("main:")).at(-1)).toBe("main:0.10");
  await app.keyboard.press("end");
  await app.wait(40);
  expect(entries(app).filter((e) => e.startsWith("main:")).at(-1)).toBe("main:0.90");
  expect(Math.abs(app.layout("id:sp-main-first")!.width - innerW * 0.9)).toBeLessThanOrEqual(1);
  // Vertical arrow keys do not step a horizontal divider; a double press resets again.
  await app.keyboard.press("up");
  await app.wait(30);
  expect(entries(app).filter((e) => e.startsWith("main:")).at(-1)).toBe("main:0.90");
  await app.press("id:sp-main-divider");
  await app.press("id:sp-main-divider");
  await app.waitUntil(
    () => entries(app).filter((e) => e.startsWith("main:")).at(-1) === "main:0.42",
    { timeout: 2000 }
  );

  // Secondary divider drags the third ratio left: ratio shrinks below 0.26.
  await app.drag("id:sp-three-divider-secondary", { x: -30 });
  await app.waitUntil(() => entries(app).some((e) => e.startsWith("three-r3:")), { timeout: 2000 });
  await app.wait(60);
  const r3 = Number(entries(app).filter((e) => e.startsWith("three-r3:")).at(-1)!.split(":")[1]);
  expect(r3).toBeGreaterThanOrEqual(0.2);
  expect(r3).toBeLessThan(0.26);
  expect(app.accessibility("id:sp-three-divider-secondary")!.value).toBe(`${Math.round(r3 * 100)}%`);
});

test("ToneSplitPane optional visibility props hide arrows/restore/handle and reveal the handle on hover", async () => {
  const app = await boot();

  // Bare split: collapse arrows and handle hidden; divider still drags.
  expect(app.layout("id:sp-bare-collapse-trailing")).toBeNull();
  expect(app.layout("id:sp-bare-divider-handle")).toBeNull();
  const bare = app.layout("id:sp-bare")!;
  const innerW = bare.width - 2;
  await app.drag("id:sp-bare-divider", { x: 60 });
  await app.wait(80);
  const bareFirst = app.layout("id:sp-bare-first")!;
  expect(Math.abs(bareFirst.width / innerW - 0.42)).toBeGreaterThan(0.03);

  // External collapse hides the second pane and renders no restore pill.
  await app.press("id:sp-bare-btn-collapse");
  await app.waitUntil(() => app.layout("id:sp-bare-second") === null, { timeout: 2000 });
  expect(app.layout("id:sp-bare-restore")).toBeNull();
  expect(app.layout("id:sp-bare-restore-anchor")).toBeNull();
  await app.press("id:sp-bare-btn-collapse");
  await app.waitUntil(() => app.layout("id:sp-bare-second") !== null, { timeout: 2000 });
  expect(app.layout("id:sp-bare-restore")).toBeNull();

  // Hover-reveal: handle absent until its divider is hovered, then 14x28, hidden again after leaving.
  expect(app.layout("id:sp-hover-divider-handle")).toBeNull();
  const dividerBg = app.viewStyle("id:sp-hover-divider")!.backgroundColor;
  await app.hover("id:sp-hover-divider");
  await app.waitFor("id:sp-hover-divider-handle", { timeout: 2000 });
  expect(app.layout("id:sp-hover-divider-handle")!.width).toBe(14);
  expect(app.layout("id:sp-hover-divider-handle")!.height).toBe(28);
  // No hover recolor: divider fill and handle border keep their idle color.
  expect(app.viewStyle("id:sp-hover-divider")!.backgroundColor).toBe(dividerBg);
  expect(app.viewStyle("id:sp-hover-divider-handle")!.borderColors?.[0]).toBe(dividerBg);
  await app.hover("id:sp-root");
  await app.waitUntil(() => app.layout("id:sp-hover-divider-handle") === null, { timeout: 2000 });
});

test("ToneSplitPane collapses and restores panes, handles vertical/narrow stacking and controlled props", async () => {
  const app = await boot();

  // Collapse first pane: it disappears, the restore pill shows top-left with firstLabel.
  await app.press("id:sp-main-collapse-first");
  await app.waitUntil(() => app.layout("id:sp-main-first") === null, { timeout: 2000 });
  expect(app.layout("id:sp-main-second")!.width).toBeCloseTo(app.layout("id:sp-main")!.width - 2, 0);
  expect(app.texts("id:sp-main-restore-label")).toEqual(["Navigator"]);
  const mainRoot = app.layout("id:sp-main")!;
  const restore = app.layout("id:sp-main-restore")!;
  expect(restore.x).toBeCloseTo(mainRoot.x + 1 + 12, 0);
  expect(restore.y).toBeCloseTo(mainRoot.y + 1 + 12, 0);
  expect(restore.height).toBe(28);
  expect(entries(app).at(-1)).toBe("collapse:first");
  expect(app.viewStyle("id:sp-main-restore")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  // Restore pill brings the pane back.
  await app.press("id:sp-main-restore");
  await app.waitUntil(() => app.layout("id:sp-main-first") !== null, { timeout: 2000 });
  expect(entries(app).at(-1)).toBe("collapse:none");
  expect(app.layout("id:sp-main-restore")).toBeNull();
  expect(app.texts("id:sp-main-first-text")).toEqual(["First pane"]);

  // Collapse trailing pane in the 2-pane split: second pane gone, restore pill top-right, localized default label.
  await app.press("id:sp-main-collapse-trailing");
  await app.waitUntil(() => app.layout("id:sp-main-second") === null, { timeout: 2000 });
  expect(app.layout("id:sp-main-first")!.width).toBeCloseTo(app.layout("id:sp-main")!.width - 2, 0);
  expect(app.texts("id:sp-main-restore-label")).toEqual(["Show right pane"]);
  const restoreRight = app.layout("id:sp-main-restore")!;
  expect(restoreRight.x + restoreRight.width).toBeCloseTo(mainRoot.x + mainRoot.width - 1 - 12, 0);
  await app.press("id:sp-main-restore");
  await app.waitUntil(() => app.layout("id:sp-main-second") !== null, { timeout: 2000 });

  // Three-pane: collapse the inspector from the secondary divider; thirdLabel shows on the restore pill.
  await app.press("id:sp-three-collapse-trailing");
  await app.waitUntil(() => app.layout("id:sp-three-third") === null, { timeout: 2000 });
  expect(app.layout("id:sp-three-second")!.width).toBeGreaterThan(app.layout("id:sp-three")!.width * 0.6);
  expect(app.texts("id:sp-three-restore-label")).toEqual(["Inspector"]);
  await app.press("id:sp-three-restore");
  await app.waitUntil(() => app.layout("id:sp-three-third") !== null, { timeout: 2000 });
  expect(
    Math.abs(app.layout("id:sp-three-third")!.width - (app.layout("id:sp-three")!.width - 2) * 0.26)
  ).toBeLessThanOrEqual(1);

  // Vertical direction: panes stack in a column and drag along y changes ratio.
  const vert = app.layout("id:sp-vert")!;
  expect(app.layout("id:sp-vert-first")!.width).toBe(vert.width - 2);
  expect(app.layout("id:sp-vert-divider")!.height).toBe(1);
  expect(app.layout("id:sp-vert-divider-handle")!.width).toBe(28);
  expect(app.layout("id:sp-vert-divider-handle")!.height).toBe(14);
  await app.drag("id:sp-vert-divider", { x: 0, y: 24 });
  await app.waitUntil(() => entries(app).some((e) => e.startsWith("vert:")), { timeout: 2000 });
  const vertRatio = Number(entries(app).filter((e) => e.startsWith("vert:")).at(-1)!.split(":")[1]);
  expect(vertRatio).toBeGreaterThan(0.42);
  expect(vertRatio).toBeLessThan(0.6);
  expect(Math.abs(app.layout("id:sp-vert-first")!.height / (vert.height - 2) - vertRatio)).toBeLessThan(0.01);

  // Narrow stackBelow: 300pt container < 600 stacks vertically and drags along y.
  const narrow = app.layout("id:sp-narrow")!;
  expect(app.layout("id:sp-narrow-first")!.width).toBe(narrow.width - 2);
  expect(Math.abs(app.layout("id:sp-narrow-first")!.height - (narrow.height - 2) * 0.4)).toBeLessThanOrEqual(1);
  expect(app.layout("id:sp-narrow-divider")!.height).toBe(1);
  expect(app.layout("id:sp-narrow-divider-handle")!.width).toBe(28);
  await app.drag("id:sp-narrow-divider", { x: 0, y: 20 });
  await app.waitUntil(() => entries(app).some((e) => e.startsWith("narrow:")), { timeout: 2000 });
  const narrowRatio = Number(entries(app).filter((e) => e.startsWith("narrow:")).at(-1)!.split(":")[1]);
  expect(narrowRatio).toBeGreaterThan(0.4);
  expect(narrowRatio).toBeLessThan(0.6);

  // Controlled: external ratio / thirdRatio / collapsed props drive the layout.
  const ctl = app.layout("id:sp-ctl")!;
  expect(Math.abs(app.layout("id:sp-ctl-first")!.width - (ctl.width - 2) * 0.5)).toBeLessThanOrEqual(1);
  expect(Math.abs(app.layout("id:sp-ctl-third")!.width - (ctl.width - 2) * 0.3)).toBeLessThanOrEqual(1);
  await app.press("id:sp-ctl-btn-ratio");
  await app.waitUntil(() => app.layout("id:sp-ctl-first")!.width > (ctl.width - 2) * 0.5, { timeout: 2000 });
  // 0.65 clamps to maxR1 = 0.85 − thirdRatio 0.3 = 0.55.
  expect(Math.abs(app.layout("id:sp-ctl-first")!.width - (ctl.width - 2) * 0.55)).toBeLessThanOrEqual(1);
  expect(app.accessibility("id:sp-ctl-divider")!.value).toBe("55%");
  // Third ratio 0.3 → 0.2; the pane keeps its 160pt min width, the reader value shows 20%.
  expect(app.accessibility("id:sp-ctl-divider-secondary")!.value).toBe("20%");
  await app.press("id:sp-ctl-btn-third");
  await app.waitUntil(() => app.layout("id:sp-ctl-third")!.width <= 160, { timeout: 2000 });
  expect(app.layout("id:sp-ctl-third")!.width).toBe(160);
  expect(app.accessibility("id:sp-ctl-divider-secondary")!.value).toBe("20%");
  await app.press("id:sp-ctl-btn-collapse");
  await app.waitUntil(() => app.layout("id:sp-ctl-first") === null, { timeout: 2000 });
  expect(app.texts("id:sp-ctl-restore-label")).toEqual(["Left"]);
  // The restore pill reports "none" and the controlled parent re-expands the pane.
  await app.press("id:sp-ctl-restore");
  await app.waitUntil(() => app.layout("id:sp-ctl-first") !== null, { timeout: 2000 });
  expect(entries(app)).toContain("ctl-collapse:none");
  // The internal collapse button on the controlled divider reports "first" through onCollapsedChange too.
  await app.press("id:sp-ctl-collapse-first");
  await app.waitUntil(() => app.layout("id:sp-ctl-first") === null, { timeout: 2000 });
  expect(entries(app)).toContain("ctl-collapse:first");
  await app.press("id:sp-ctl-restore");
  await app.waitUntil(() => app.layout("id:sp-ctl-first") !== null, { timeout: 2000 });
});

test("ToneSplitPane follows zh locale copy and dark theme tokens", async () => {
  const light = await boot();
  // zh labels on divider, collapse buttons, and restore pill.
  await light.press("id:sp-zh");
  await light.waitUntil(() => light.accessibility("id:sp-three-divider")!.label === "调整分栏宽度", {
    timeout: 2000,
  });
  expect(light.accessibility("id:sp-three-divider-secondary")!.label).toBe("调整分栏宽度");
  expect(light.accessibility("id:sp-three-collapse-first")!.label).toBe("折叠左侧面板");
  expect(light.accessibility("id:sp-three-collapse-trailing")!.label).toBe("折叠右侧面板");
  await light.press("id:sp-main-collapse-first");
  await light.waitUntil(() => light.texts("id:sp-main-restore-label")[0] === "Navigator", { timeout: 2000 });
  // Without a firstLabel the Chinese default shows ("展开右侧栏" for a collapsed trailing pane in 2-pane).
  await light.press("id:sp-three-collapse-trailing");
  await light.waitUntil(() => light.texts("id:sp-three-restore-label")[0] === "Inspector", { timeout: 2000 });

  // Dark tokens.
  const dark = await boot("dark");
  const root = dark.viewStyle("id:sp-main")!;
  expect(root.backgroundColor).toBe("#171719ff");
  expect(root.borderColors?.[0]).toBe("#262629ff");
  expect(dark.viewStyle("id:sp-main-divider")!.backgroundColor).toBe("#262629ff");
  const handle = dark.viewStyle("id:sp-main-divider-handle")!;
  expect(handle.backgroundColor).toBe("#171719ff");
  expect(handle.borderColors?.[0]).toBe("#262629ff");
  expect(handle.boxShadow?.length ?? 0).toBeGreaterThan(0);
  const collapse = dark.viewStyle("id:sp-main-collapse-first")!;
  expect(collapse.backgroundColor).toBe("#171719ff");
  expect(collapse.borderColors?.[0]).toBe("#262629ff");
  // Restore pill also uses dark surface / border / shadowSm.
  await dark.press("id:sp-main-collapse-first");
  await dark.waitUntil(() => dark.viewStyle("id:sp-main-restore") !== null, { timeout: 2000 });
  const restore = dark.viewStyle("id:sp-main-restore")!;
  expect(restore.backgroundColor).toBe("#171719ff");
  expect(restore.borderColors?.[0]).toBe("#262629ff");
  expect(restore.boxShadow?.length ?? 0).toBeGreaterThan(0);
  expect(dark.spanStyle("id:sp-main-restore-label >> text:Navigator")!.color).toBe("#fafafaff");
});
