import { expect, open, test } from "nsh/test";
import {
  clampTourStep,
  resolveTourBox,
  resolveTourCardWidth,
  resolveTourCopy,
  resolveTourCounter,
  resolveTourDialogLabel,
  resolveTourLayout,
  resolveTourSpotlightRadius,
  resolveTourStepLabel,
  TOUR_ACTIONS_GAP,
  TOUR_CARD_ENTER_SCALE,
  TOUR_CARD_ENTER_Y,
  TOUR_CARD_EXIT_SCALE,
  TOUR_CARD_EXIT_Y,
  TOUR_CARD_INNER_GAP,
  TOUR_CARD_PADDING,
  TOUR_CARD_PLACEMENT_GAP,
  TOUR_CARD_WIDTH,
  TOUR_COUNTER_GAP,
  TOUR_DESCRIPTION_LEADING,
  TOUR_DOT_ACTIVE_WIDTH,
  TOUR_DOT_HEIGHT,
  TOUR_DOT_PAD_X,
  TOUR_DOT_SIZE,
  TOUR_DOT_TRANSITION_MS,
  TOUR_DOTS_GAP,
  TOUR_ENTER_MS,
  TOUR_ESTIMATED_CARD_HEIGHT,
  TOUR_EXIT_MS,
  TOUR_FOOTER_GAP,
  TOUR_HEADER_GAP,
  TOUR_MAX_SPOTLIGHT_RADIUS,
  TOUR_MIN_CARD_HEIGHT,
  TOUR_REDUCED_MS,
  TOUR_SPOTLIGHT_PADDING,
  TOUR_SPRING_SNAPPY,
  TOUR_TITLE_TRACKING,
  TOUR_VIEWPORT_GUTTER,
} from "nsh-tone";

async function boot(colorScheme: "light" | "dark" = "light", width = 1000, height = 900, reducedMotion = false) {
  const app = await open("./entries/tour.tsx", {
    colorScheme,
    width,
    height,
    platform: "linux",
    reducedMotion,
  });
  await app.waitFor("text:Tour fixtures", { timeout: 3000 });
  return app;
}

function logText(app: any): string {
  return app.texts("id:tour-log")[0] ?? "";
}

function logEntries(app: any): string[] {
  const text = logText(app);
  return text === "none" ? [] : text.split("|");
}

test("Tour helpers: constants, clamping, width, box clipping, radius, layout placement, copy", () => {
  expect(TOUR_CARD_WIDTH).toBe(340);
  expect(TOUR_VIEWPORT_GUTTER).toBe(16);
  expect(TOUR_CARD_PLACEMENT_GAP).toBe(14);
  expect(TOUR_SPOTLIGHT_PADDING).toBe(8);
  expect(TOUR_ESTIMATED_CARD_HEIGHT).toBe(180);
  expect(TOUR_MIN_CARD_HEIGHT).toBe(120);
  expect(TOUR_MAX_SPOTLIGHT_RADIUS).toBe(12);
  expect(TOUR_ENTER_MS).toBe(220);
  expect(TOUR_EXIT_MS).toBe(110);
  expect(TOUR_REDUCED_MS).toBe(120);
  expect(TOUR_CARD_ENTER_SCALE).toBe(0.96);
  expect(TOUR_CARD_ENTER_Y).toBe(6);
  expect(TOUR_CARD_EXIT_SCALE).toBe(0.97);
  expect(TOUR_CARD_EXIT_Y).toBe(4);
  expect(TOUR_SPRING_SNAPPY).toEqual({ stiffness: 520, damping: 38, mass: 0.9 });
  expect(TOUR_CARD_PADDING).toBe(16);
  expect(TOUR_CARD_INNER_GAP).toBe(12);
  expect(TOUR_HEADER_GAP).toBe(12);
  expect(TOUR_COUNTER_GAP).toBe(4);
  expect(TOUR_FOOTER_GAP).toBe(8);
  expect(TOUR_ACTIONS_GAP).toBe(6);
  expect(TOUR_DOTS_GAP).toBe(4);
  expect(TOUR_DOT_SIZE).toBe(6);
  expect(TOUR_DOT_ACTIVE_WIDTH).toBe(16);
  expect(TOUR_DOT_HEIGHT).toBe(20);
  expect(TOUR_DOT_PAD_X).toBe(2);
  expect(TOUR_DOT_TRANSITION_MS).toBe(160);
  expect(TOUR_DESCRIPTION_LEADING).toBe(1.625);
  expect(TOUR_TITLE_TRACKING).toBe(-0.015);

  expect(clampTourStep(-3, 4)).toBe(0);
  expect(clampTourStep(0, 4)).toBe(0);
  expect(clampTourStep(2.9, 4)).toBe(2);
  expect(clampTourStep(9, 4)).toBe(3);
  expect(clampTourStep(Number.NaN, 4)).toBe(0);
  expect(clampTourStep(3, 0)).toBe(0);
  expect(clampTourStep(1, 1)).toBe(0);

  expect(resolveTourCardWidth(1280)).toBe(340);
  expect(resolveTourCardWidth(372)).toBe(340);
  expect(resolveTourCardWidth(360)).toBe(328);
  expect(resolveTourCardWidth(400)).toBe(340);
  expect(resolveTourCardWidth(20)).toBe(0);
  expect(resolveTourCardWidth(Number.NaN)).toBe(340);

  // Spotlight box: padding 8, clipped to the viewport on every side.
  expect(resolveTourBox({ x: 100, y: 100, width: 50, height: 30 }, 8, { width: 800, height: 600 })).toEqual({
    x: 92,
    y: 92,
    width: 66,
    height: 46,
  });
  expect(resolveTourBox({ x: 2, y: 3, width: 20, height: 10 }, 8, { width: 800, height: 600 })).toEqual({
    x: 0,
    y: 0,
    width: 30,
    height: 21,
  });
  expect(resolveTourBox({ x: 790, y: 590, width: 20, height: 20 }, 8, { width: 800, height: 600 })).toEqual({
    x: 782,
    y: 582,
    width: 18,
    height: 18,
  });
  expect(resolveTourBox({ x: 900, y: 700, width: 10, height: 10 }, 8, { width: 800, height: 600 })).toEqual({
    x: 892,
    y: 692,
    width: 0,
    height: 0,
  });
  expect(resolveTourBox({ x: 10, y: 10, width: 20, height: 20 }, 0, { width: 100, height: 100 })).toEqual({
    x: 10,
    y: 10,
    width: 20,
    height: 20,
  });
  expect(resolveTourBox({ x: 10, y: 10, width: 20, height: 20 })).toEqual({
    x: 2,
    y: 2,
    width: 36,
    height: 36,
  });

  expect(resolveTourSpotlightRadius(null)).toBe(0);
  expect(resolveTourSpotlightRadius({ width: 200, height: 120 })).toBe(12);
  expect(resolveTourSpotlightRadius({ width: 10, height: 40 })).toBe(5);
  expect(resolveTourSpotlightRadius({ width: 30, height: 8 })).toBe(4);
  expect(resolveTourSpotlightRadius({ width: 0, height: 0 })).toBe(0);

  const vp = { width: 1000, height: 900 };
  // No target: centered and clamped to the 16pt gutter.
  expect(resolveTourLayout({ box: null, viewport: vp, cardWidth: 340, cardHeight: 200 })).toEqual({
    top: 350,
    left: 330,
    width: 340,
  });
  const tiny = resolveTourLayout({
    box: null,
    viewport: { width: 420, height: 300 },
    cardWidth: 388,
    cardHeight: 500,
  });
  expect(tiny.left).toBe(16);
  expect(tiny.top).toBe(16);

  const rightBox = { x: 100, y: 100, width: 100, height: 60 };
  expect(
    resolveTourLayout({ box: rightBox, viewport: vp, cardWidth: 340, cardHeight: 200, placement: "right" })
  ).toEqual({ top: 30, left: 214, width: 340 });
  // Right requested but no room: falls back below (centered, clamped to maxLeft).
  const rightFallback = resolveTourLayout({
    box: { x: 800, y: 100, width: 100, height: 60 },
    viewport: vp,
    cardWidth: 340,
    cardHeight: 200,
    placement: "right",
  });
  expect(rightFallback).toEqual({ top: 174, left: 644, width: 340 });

  // Left placement fits with the card flush to the 14pt gap.
  expect(
    resolveTourLayout({
      box: { x: 600, y: 100, width: 100, height: 60 },
      viewport: vp,
      cardWidth: 340,
      cardHeight: 200,
      placement: "left",
    })
  ).toEqual({ top: 30, left: 246, width: 340 });
});

test("Tour helpers: layout placement, copy and counters", () => {
  const vp = { width: 1000, height: 900 };
  const leftLayout = resolveTourLayout({
    box: { x: 600, y: 100, width: 100, height: 60 },
    viewport: vp,
    cardWidth: 340,
    cardHeight: 200,
    placement: "left",
  });
  expect(leftLayout).toEqual({ top: 30, left: 246, width: 340 });

  // Bottom target with no placement preference and no room below: flips above.
  const bottomBox = { x: 400, y: 760, width: 200, height: 80 };
  expect(
    resolveTourLayout({ box: bottomBox, viewport: vp, cardWidth: 340, cardHeight: 200 })
  ).toEqual({ top: 546, left: 330, width: 340 });
  expect(
    resolveTourLayout({ box: bottomBox, viewport: vp, cardWidth: 340, cardHeight: 200, placement: "top" })
  ).toEqual({ top: 546, left: 330, width: 340 });
  // placement="bottom" keeps the below side even when it must clamp to maxTop.
  expect(
    resolveTourLayout({ box: bottomBox, viewport: vp, cardWidth: 340, cardHeight: 200, placement: "bottom" })
  ).toEqual({ top: 684, left: 330, width: 340 });

  // Centering clamps to the horizontal gutter on both sides.
  const leftNear = resolveTourLayout({
    box: { x: 10, y: 100, width: 40, height: 40 },
    viewport: vp,
    cardWidth: 340,
    cardHeight: 200,
  });
  expect(leftNear).toEqual({ top: 154, left: 16, width: 340 });
  const rightNear = resolveTourLayout({
    box: { x: 940, y: 100, width: 40, height: 40 },
    viewport: vp,
    cardWidth: 340,
    cardHeight: 200,
  });
  expect(rightNear).toEqual({ top: 154, left: 644, width: 340 });

  // Estimated height floors at 120 when the measured height is unknown or small.
  expect(
    resolveTourLayout({
      box: bottomBox,
      viewport: vp,
      cardWidth: 340,
      cardHeight: 40,
      placement: "top",
    })
  ).toEqual({ top: 626, left: 330, width: 340 });
  expect(
    resolveTourLayout({
      box: { x: 400, y: 10, width: 200, height: 40 },
      viewport: vp,
      cardWidth: 340,
      cardHeight: 300,
      placement: "top",
    })
  ).toEqual({ top: 16, left: 330, width: 340 });
  // Right/left centering clamps near the bottom.
  expect(
    resolveTourLayout({
      box: { x: 100, y: 820, width: 100, height: 60 },
      viewport: vp,
      cardWidth: 340,
      cardHeight: 200,
      placement: "right",
    })
  ).toEqual({ top: 684, left: 214, width: 340 });
  // Top placement with room below: placement "top" forces above even when below fits.
  expect(
    resolveTourLayout({
      box: { x: 100, y: 100, width: 100, height: 60 },
      viewport: vp,
      cardWidth: 340,
      cardHeight: 200,
      placement: "top",
    })
  ).toEqual({ top: 16, left: 16, width: 340 });

  const en = resolveTourCopy("en");
  expect(en).toEqual({
    tourLabel: "Feature tour",
    stepsLabel: "Tour steps",
    closeLabel: "Close tour",
    skipLabel: "Skip",
    backLabel: "Back",
    nextLabel: "Next",
    doneLabel: "Done",
  });
  expect(resolveTourCopy("en", "Later").skipLabel).toBe("Later");
  expect(resolveTourCopy(undefined).doneLabel).toBe("Done");
  const zh = resolveTourCopy("zh-CN");
  expect(zh).toEqual({
    tourLabel: "功能导览",
    stepsLabel: "导览步骤",
    closeLabel: "关闭导览",
    skipLabel: "跳过",
    backLabel: "上一步",
    nextLabel: "下一步",
    doneLabel: "完成",
  });
  expect(resolveTourCopy("zh-TW", "稍后").skipLabel).toBe("稍后");

  expect(resolveTourDialogLabel("Welcome", "en")).toBe("Welcome");
  expect(resolveTourDialogLabel(undefined, "en")).toBe("Feature tour");
  expect(resolveTourDialogLabel("", "en")).toBe("Feature tour");
  expect(resolveTourDialogLabel(undefined, "zh-CN")).toBe("功能导览");

  expect(resolveTourCounter(0, 4)).toBe("1 / 4");
  expect(resolveTourCounter(3, 4)).toBe("4 / 4");
  expect(resolveTourCounter(-2, 4)).toBe("1 / 4");
  expect(resolveTourCounter(9, 4)).toBe("4 / 4");
  expect(resolveTourCounter(0, 0)).toBe("1 / 0");
  expect(resolveTourStepLabel(0, "en")).toBe("Go to step 1");
  expect(resolveTourStepLabel(2, "en")).toBe("Go to step 3");
  expect(resolveTourStepLabel(0, "zh-CN")).toBe("跳转到第 1 步");
  expect(resolveTourStepLabel(3, "zh-TW")).toBe("跳转到第 4 步");
});

test("ToneTour renders the spotlight, glass card, dots, buttons and placement states", async () => {
  const app = await boot();
  await app.press("id:tour-open");
  await app.waitFor("id:tour-main-card", { timeout: 3000 });
  await app.waitFor("id:tour-main-spotlight", { timeout: 3000 });

  // Dialog semantics: full-window modal named after the active step title.
  const dialog = app.accessibility("role:dialog")!;
  expect(dialog).not.toBeNull();
  expect(dialog.label).toBe("Welcome to the tour");
  const root = app.layout("id:tour-main-root")!;
  expect(root.width).toBe(1000);
  expect(root.height).toBe(900);
  const layer = app.layout("id:tour-main-layer")!;
  expect(layer).toMatchObject({ x: 0, y: 0, width: 1000, height: 900 });

  // Spotlight follows the ViewRef target (function target) plus 8pt padding.
  const target = app.layout("id:tour-target-profile")!;
  const spotlight = app.layout("id:tour-main-spotlight")!;
  expect(spotlight.x).toBeCloseTo(target.x - 8, 0);
  expect(spotlight.y).toBeCloseTo(target.y - 8, 0);
  expect(spotlight.width).toBeCloseTo(target.width + 16, 0);
  expect(spotlight.height).toBeCloseTo(target.height + 16, 0);
  const spotStyle = app.viewStyle("id:tour-main-spotlight")!;
  expect(spotStyle.borderColors?.[0]).toBe("#09090bff");
  expect(spotStyle.borderWidths?.[0]).toBe(1);
  expect(spotStyle.cornerRadii).toEqual([12, 12, 12, 12]);
  expect(spotStyle.boxShadow).toBeDefined();

  // Four scrim slabs cover everything outside the spotlight; press catcher is transparent.
  for (const i of [0, 1, 2, 3]) {
    const slab = app.viewStyle(`id:tour-main-scrim-slab-${i}`)!;
    expect(slab.backgroundColor).toBe("#09090b3d");
  }
  expect(app.viewStyle("id:tour-main-scrim")!.backgroundColor ?? "transparent").toBe("transparent");
  const topSlab = app.layout("id:tour-main-scrim-slab-0")!;
  expect(topSlab.x).toBe(0);
  expect(topSlab.y).toBe(0);
  expect(topSlab.width).toBe(1000);
  expect(topSlab.height).toBeCloseTo(spotlight.y, 0);
  const leftSlab = app.layout("id:tour-main-scrim-slab-2")!;
  expect(leftSlab.x).toBe(0);
  expect(leftSlab.y).toBeCloseTo(spotlight.y, 0);
  expect(leftSlab.width).toBeCloseTo(spotlight.x, 0);
  expect(leftSlab.height).toBeCloseTo(spotlight.height, 0);

  // Card: glass floating surface at xl corners, 340pt wide, below the spotlight.
  const card = app.layout("id:tour-main-card")!;
  expect(card.width).toBe(340);
  const cardStyle = app.viewStyle("id:tour-main-card")!;
  expect(cardStyle.backgroundColor).toBe("#ffffffff");
  expect(cardStyle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(cardStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(cardStyle.boxShadow).toBeDefined();
  const boxBottom = spotlight.y + spotlight.height;
  const boxCenter = spotlight.x + spotlight.width / 2;
  const maxLeft = 1000 - 16 - 340;
  const expectedLeft = Math.min(Math.max(16, boxCenter - 170), maxLeft);
  await app.waitUntil(() => {
    const c = app.layout("id:tour-main-card");
    return !!c && Math.abs(c.x - expectedLeft) <= 1 && Math.abs(c.y - (boxBottom + 14)) <= 1;
  }, { timeout: 2000 });

  // Header: counter, 15pt semibold title, close control.
  expect(app.texts("id:tour-main-counter")[0]).toBe("1 / 4");
  expect(app.texts("id:tour-main-title")[0]).toBe("Welcome to the tour");
  expect(app.texts("id:tour-main-description")[0]).toBe(
    "Spotlight focuses the profile card; the card sits below it."
  );
  expect(app.spanStyle("id:tour-main-counter >> text:1 / 4 >> nth=0")).toMatchObject({
    fontSize: 12,
    fontWeight: 500,
    color: "#505056ff",
  });
  expect(
    app.spanStyle("id:tour-main-title >> text:Welcome to the tour >> nth=0")
  ).toMatchObject({ fontSize: 15, fontWeight: 600, color: "#09090bff" });
  expect(
    app.spanStyle(
      "id:tour-main-description >> text:Spotlight focuses the profile card; the card sits below it. >> nth=0"
    )
  ).toMatchObject({ fontSize: 14, color: "#323236ff" });

  const close = app.accessibility("id:tour-main-close")!;
  expect(close.role).toBe("button");
  expect(close.label).toBe("Close tour");
  expect(app.layout("id:tour-main-close")!.height).toBe(28);

  // Footer buttons: Skip ghost, no Back on first step, primary Next with icon.
  expect(app.texts("id:tour-main-skip")[0]).toBe("Skip");
  expect(app.layout("id:tour-main-back")).toBeNull();
  expect(app.texts("id:tour-main-next-text")[0]).toBe("Next");
  expect(app.layout("id:tour-main-next-icon")).toMatchObject({ width: 13, height: 13 });
  expect(app.viewStyle("id:tour-main-next")!.backgroundColor).toBe("#09090bff");
  expect(app.spanStyle("id:tour-main-next-text >> text:Next >> nth=0")!.color).toBe("#ffffffff");
  expect(app.viewStyle("id:tour-main-skip")!.backgroundColor ?? "transparent").toBe("transparent");

  // Dots: 4 buttons, active ink pill 16×6, inactive 6×6 border-strong, current="step".
  const dots = app.accessibility("id:tour-main-dots")!;
  expect(dots.role).toBe("group");
  expect(dots.label).toBe("Tour steps");
  for (let i = 0; i < 4; i += 1) {
    const dot = app.accessibility(`id:tour-main-dot-${i}`)!;
    expect(dot.role).toBe("button");
    expect(dot.label).toBe(`Go to step ${i + 1}`);
    expect(dot.current).toBe(i === 0 ? "step" : undefined);
  }
  expect(app.layout("id:tour-main-dot-0")!.height).toBe(20);
  expect(app.layout("id:tour-main-dot-mark-0")!).toMatchObject({ width: 16, height: 6 });
  expect(app.layout("id:tour-main-dot-mark-1")!).toMatchObject({ width: 6, height: 6 });
  expect(app.viewStyle("id:tour-main-dot-mark-0")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:tour-main-dot-mark-1")!.backgroundColor).toBe("#d4d4d8ff");

  // Right arrow: step 2, left placement of the 160×100 right-hand target.
  await app.keyboard.press("right");
  await app.waitFor("text:Side placement", { timeout: 2000 });
  expect(logEntries(app)).toContain("step:1");
  expect(app.texts("id:tour-main-counter")[0]).toBe("2 / 4");
  await app.waitUntil(() => {
    const s = app.layout("id:tour-main-spotlight");
    return !!s && s.x === 732 && s.y === 172 && s.width === 176 && s.height === 116;
  }, { timeout: 2000 });
  const sideSpot = app.layout("id:tour-main-spotlight")!;
  expect(sideSpot).toMatchObject({ x: 732, y: 172, width: 176, height: 116 });
  await app.waitUntil(() => {
    const c = app.layout("id:tour-main-card");
    return !!c && Math.abs(c.x - 378) <= 1;
  }, { timeout: 2000 });
  const sideCard = app.layout("id:tour-main-card")!;
  const sideCenter = sideSpot.y + sideSpot.height / 2;
  const sideCardCenter = sideCard.y + sideCard.height / 2;
  expect(Math.abs(sideCardCenter - sideCenter)).toBeLessThanOrEqual(2);
  expect(app.texts("id:tour-main-back-text")[0]).toBe("Back");
  expect(app.layout("id:tour-main-back-icon")).toMatchObject({ width: 13, height: 13 });
  expect(app.accessibility("id:tour-main-dot-1")!.current).toBe("step");
  expect(app.accessibility("id:tour-main-dot-0")!.current).toBeUndefined();

  // Right arrow: step 3 above the bottom target with a JSX description.
  await app.keyboard.press("right");
  await app.waitFor("text:Above the bottom target", { timeout: 2000 });
  expect(app.texts("id:tour-jsx-desc")[0]).toBe("Custom description node for the bottom target.");
  await app.waitUntil(() => {
    const s = app.layout("id:tour-main-spotlight");
    return !!s && s.x === 352 && s.y === 612 && s.width === 216 && s.height === 96;
  }, { timeout: 2000 });
  const bottomSpot = app.layout("id:tour-main-spotlight")!;
  expect(bottomSpot).toMatchObject({ x: 352, y: 612, width: 216, height: 96 });
  await app.waitUntil(() => {
    const c = app.layout("id:tour-main-card");
    return !!c && Math.abs(c.x - 290) <= 1 && Math.abs(c.y + c.height - (612 - 14)) <= 1;
  }, { timeout: 2000 });

  // Right arrow: step 4 no target: centered card, JSX title, Done, no Skip, no spotlight.
  await app.keyboard.press("right");
  await app.waitFor("text:Ready to finish", { timeout: 2000 });
  await app.waitUntil(() => !app.layout("id:tour-main-spotlight"), { timeout: 2000 });
  expect(app.layout("id:tour-main-scrim-slab-0")).toBeNull();
  expect(app.viewStyle("id:tour-main-scrim")!.backgroundColor).toBe("#09090b3d");
  expect(app.texts("id:tour-main-next-text")[0]).toBe("Done");
  expect(app.layout("id:tour-main-next-icon")).toBeNull();
  expect(app.layout("id:tour-main-skip")).toBeNull();
  expect(app.accessibility("id:tour-main-dot-3")!.current).toBe("step");
  expect(app.accessibility("role:dialog")!.label).toBe("Feature tour");
  await app.waitUntil(() => {
    const c = app.layout("id:tour-main-card");
    return !!c && Math.abs(c.x + c.width / 2 - 500) <= 1 && Math.abs(c.y + c.height / 2 - 450) <= 1;
  }, { timeout: 2000 });
  // Left arrow returns to the bottom target step.
  await app.keyboard.press("left");
  await app.waitFor("text:Above the bottom target", { timeout: 2000 });
  expect(logEntries(app)).toContain("step:2");

  // Dots jump directly (dot 2 → step index 1).
  await app.press("id:tour-main-dot-1");
  await app.waitFor("text:Side placement", { timeout: 2000 });
  expect(app.texts("id:tour-main-counter")[0]).toBe("2 / 4");
  await app.press("id:tour-main-dot-0");
  await app.waitFor("text:Welcome to the tour", { timeout: 2000 });
  expect(app.texts("id:tour-main-counter")[0]).toBe("1 / 4");

  // Pressing the card body does not close; pressing the scrim outside does.
  const before = logEntries(app).length;
  await app.press("id:tour-main-card", { position: { x: 2, y: 2 } });
  await app.wait(80);
  expect(logEntries(app).length).toBe(before);
  expect(app.shows("role:dialog")).toBe(true);
  await app.press("id:tour-main-scrim", { position: { x: 8, y: 8 } });
  await app.waitUntil(() => !app.shows("role:dialog"), { timeout: 2000 });
  expect(logEntries(app).slice(-1)[0]).toBe("openA:false");

  // Reopen in zh: localized buttons, labels and dots; Finish at the end.
  await app.press("id:tour-open-zh");
  await app.waitFor("role:dialog[Welcome to the tour]", { timeout: 3000 });
  expect(app.texts("id:tour-main-next-text")[0]).toBe("下一步");
  expect(app.texts("id:tour-main-skip")[0]).toBe("跳过");
  expect(app.accessibility("id:tour-main-close")!.label).toBe("关闭导览");
  expect(app.accessibility("id:tour-main-dots")!.label).toBe("导览步骤");
  expect(app.accessibility("id:tour-main-dot-0")!.label).toBe("跳转到第 1 步");
  await app.keyboard.press("right");
  await app.waitFor("text:Side placement", { timeout: 2000 });
  expect(app.texts("id:tour-main-back-text")[0]).toBe("上一步");
  await app.press("id:tour-main-dot-3");
  await app.waitFor("text:Ready to finish", { timeout: 2000 });
  expect(app.texts("id:tour-main-next-text")[0]).toBe("完成");
  await app.press("id:tour-main-next");
  await app.waitUntil(() => !app.shows("role:dialog"), { timeout: 2000 });
  const tail = logEntries(app).slice(-2);
  expect(tail).toEqual(["finish", "openA:false"]);

  // Close button and Escape both request close; open state is controlled by the parent.
  // Reopening an uncontrolled tour resumes at its last step, so jump back to step 1 first.
  await app.press("id:tour-open");
  await app.waitFor("id:tour-main-card", { timeout: 3000 });
  await app.waitFor("id:tour-main-dot-0", { timeout: 3000 });
  await app.press("id:tour-main-dot-0");
  await app.waitFor("role:dialog[Welcome to the tour]", { timeout: 3000 });
  await app.press("id:tour-main-close");
  await app.waitUntil(() => !app.shows("role:dialog"), { timeout: 2000 });
  expect(logEntries(app).slice(-1)[0]).toBe("openA:false");
  await app.press("id:tour-open");
  await app.waitFor("role:dialog[Welcome to the tour]", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("role:dialog"), { timeout: 2000 });
  expect(logEntries(app).slice(-1)[0]).toBe("openA:false");

  // Skip closes on an early step and calls onSkip before onOpenChange(false).
  await app.press("id:tour-open");
  await app.waitFor("role:dialog[Welcome to the tour]", { timeout: 3000 });
  await app.press("id:tour-main-skip");
  await app.waitUntil(() => !app.shows("role:dialog"), { timeout: 2000 });
  expect(logEntries(app).slice(-2)).toEqual(["skip", "openA:false"]);
});

test("ToneTour controlled step, custom skip label, no close button and padding 0", async () => {
  const app = await boot();
  await app.press("id:tour-open-b");
  await app.waitFor("role:dialog[Controlled one]", { timeout: 3000 });
  await app.waitFor("id:tour-b-spotlight", { timeout: 3000 });
  // Rect target with spotlightPadding 0: spotlight equals the target rect.
  const target = app.layout("id:tour-target-profile"); // unrelated target for sanity
  expect(target).not.toBeNull();
  const spot = app.layout("id:tour-b-spotlight")!;
  expect(spot).toMatchObject({ x: 80, y: 420, width: 180, height: 70 });
  const card = app.layout("id:tour-b-card")!;
  expect(card.width).toBe(340);
  await app.waitUntil(() => Math.abs(app.layout("id:tour-b-card")!.x - (80 + 180 + 14)) <= 1, {
    timeout: 2000,
  });
  const placed = app.layout("id:tour-b-card")!;
  expect(placed.x).toBeCloseTo(274, 1);
  const spotCenter = 420 + 70 / 2;
  expect(Math.abs(placed.y + placed.height / 2 - spotCenter)).toBeLessThanOrEqual(2);
  // No close button; custom skip label; no Back on the first controlled step.
  expect(app.layout("id:tour-b-close")).toBeNull();
  expect(app.texts("id:tour-b-skip")[0]).toBe("Skip intro");
  expect(app.layout("id:tour-b-back")).toBeNull();
  expect(app.texts("id:tour-b-next-text")[0]).toBe("Next");
  expect(app.texts("id:tour-b-counter")[0]).toBe("1 / 2");

  // Next updates the controlled parent through onStepChange; step 2 centers.
  await app.press("id:tour-b-next");
  await app.waitFor("role:dialog[Controlled two]", { timeout: 2000 });
  expect(logEntries(app)).toContain("bstep:1");
  expect(app.layout("id:tour-b-spotlight")).toBeNull();
  expect(app.layout("id:tour-b-skip")).toBeNull();
  expect(app.texts("id:tour-b-next-text")[0]).toBe("Done");
  expect(app.texts("id:tour-b-back-text")[0]).toBe("Back");
  await app.press("id:tour-b-back");
  await app.waitFor("role:dialog[Controlled one]", { timeout: 2000 });
  expect(logEntries(app)).toContain("bstep:0");
  expect(app.texts("id:tour-b-skip")[0]).toBe("Skip intro");

  // Dot jump also goes through step; Skip calls bskip then closes.
  await app.press("id:tour-b-dot-1");
  await app.waitFor("role:dialog[Controlled two]", { timeout: 2000 });
  await app.press("id:tour-b-back");
  await app.waitFor("role:dialog[Controlled one]", { timeout: 2000 });
  await app.press("id:tour-b-skip");
  await app.waitUntil(() => !app.shows("role:dialog"), { timeout: 2000 });
  expect(logEntries(app).slice(-2)).toEqual(["bskip", "openB:false"]);

  // Done on the last step calls onFinish then onOpenChange(false).
  await app.press("id:tour-open-b");
  await app.waitFor("role:dialog[Controlled one]", { timeout: 3000 });
  await app.press("id:tour-b-dot-1");
  await app.waitFor("role:dialog[Controlled two]", { timeout: 2000 });
  await app.press("id:tour-b-next");
  await app.waitUntil(() => !app.shows("role:dialog"), { timeout: 2000 });
  expect(logEntries(app).slice(-2)).toEqual(["bfinish", "openB:false"]);
});

test("ToneTour follows the dark palette and reduced-motion clamp on a narrow viewport", async () => {
  const app = await boot("dark", 360, 640, true);
  await app.press("id:tour-open");
  await app.waitFor("id:tour-main-card", { timeout: 3000 });
  await app.waitFor("id:tour-main-spotlight", { timeout: 3000 });
  // Card width clamps to min(340, 360 - 32) = 328 and stays inside the 16pt gutter.
  const card = app.layout("id:tour-main-card")!;
  expect(card.width).toBe(328);
  expect(card.x).toBeGreaterThanOrEqual(15);
  expect(card.x + card.width).toBeLessThanOrEqual(360 - 15);
  const cardStyle = app.viewStyle("id:tour-main-card")!;
  expect(cardStyle.backgroundColor).toBe("#1d1d20ff");
  expect(cardStyle.borderColors?.[0]).toBe("#3f3f44ff");
  expect(cardStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(app.spanStyle("id:tour-main-title >> text:Welcome to the tour >> nth=0")!.color).toBe("#fafafaff");
  expect(
    app.spanStyle(
      "id:tour-main-description >> text:Spotlight focuses the profile card; the card sits below it. >> nth=0"
    )!.color
  ).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:tour-main-counter >> text:1 / 4 >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.viewStyle("id:tour-main-dot-mark-0")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:tour-main-dot-mark-1")!.backgroundColor).toBe("#3f3f44ff");
  for (const i of [0, 1, 2, 3]) {
    expect(app.viewStyle(`id:tour-main-scrim-slab-${i}`)!.backgroundColor).toBe("#00000094");
  }
  expect(app.viewStyle("id:tour-main-spotlight")!.borderColors?.[0]).toBe("#fafafaff");
  expect(app.viewStyle("id:tour-main-next")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:tour-main-next-text >> text:Next >> nth=0")!.color).toBe("#0a0a0bff");

  // Last step on a narrow viewport centers within the gutter with the clamped width.
  await app.press("id:tour-main-dot-3");
  await app.waitFor("text:Ready to finish", { timeout: 2000 });
  const centered = app.layout("id:tour-main-card")!;
  expect(centered.width).toBe(328);
  expect(centered.x).toBeGreaterThanOrEqual(15);
  expect(centered.x + centered.width).toBeLessThanOrEqual(360 - 15);
  expect(centered.y).toBeGreaterThanOrEqual(15);
  expect(centered.y + centered.height).toBeLessThanOrEqual(640 - 15);
  expect(app.viewStyle("id:tour-main-scrim")!.backgroundColor).toBe("#00000094");
  // Reduced motion still closes the tour (fade 120ms) and restores the app.
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("role:dialog"), { timeout: 2000 });
  expect(logEntries(app).slice(-1)[0]).toBe("openA:false");
});
