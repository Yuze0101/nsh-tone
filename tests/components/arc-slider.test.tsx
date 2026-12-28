import { expect, open, test } from "nsh/test";
import {
  ARC_SLIDER_ACTIVE_MIN_RATIO,
  ARC_SLIDER_BOTTOM_CENTER_Y,
  ARC_SLIDER_CENTER_X,
  ARC_SLIDER_DEFAULT_STROKE_WIDTH,
  ARC_SLIDER_DEFAULT_TICKS,
  ARC_SLIDER_DEFAULT_WIDTH,
  ARC_SLIDER_FULL_SWEEP_DEG,
  ARC_SLIDER_HALF_SWEEP_DEG,
  ARC_SLIDER_ICON_GAP,
  ARC_SLIDER_MAJOR_TICK_EVERY,
  ARC_SLIDER_RADIUS,
  ARC_SLIDER_TACTILE_SPRING,
  ARC_SLIDER_THUMB_SIZE,
  ARC_SLIDER_TICK_MAJOR_ALPHA,
  ARC_SLIDER_TICK_MAJOR_OUTER_OFFSET,
  ARC_SLIDER_TICK_MAJOR_WIDTH,
  ARC_SLIDER_TICK_MINOR_ALPHA,
  ARC_SLIDER_TICK_MINOR_OUTER_OFFSET,
  ARC_SLIDER_TICK_MINOR_WIDTH,
  ARC_SLIDER_TOOLTIP_ENTER_SCALE,
  ARC_SLIDER_TOOLTIP_ENTER_Y,
  ARC_SLIDER_TOOLTIP_EXIT_MS,
  ARC_SLIDER_TOOLTIP_EXIT_SCALE,
  ARC_SLIDER_TOOLTIP_EXIT_Y,
  ARC_SLIDER_TOOLTIP_OFFSET,
  ARC_SLIDER_TOOLTIP_REDUCED_MS,
  ARC_SLIDER_TOP_CENTER_Y,
  ARC_SLIDER_VIEWBOX_HEIGHT,
  ARC_SLIDER_VIEWBOX_WIDTH,
  ARC_SLIDER_WARM_STOPS,
  arcSliderPointOnArc,
  arcSliderPointToRatio,
  arcSliderTicks,
  arcSliderValueFromPoint,
  degToRad,
  resolveArcSliderArc,
  resolveArcSliderDefaultLabel,
  resolveArcSliderTone,
  snapArcSliderValue,
} from "nsh-tone";

async function boot(colorScheme: "light" | "dark" = "light", reducedMotion = false) {
  const app = await open("./entries/arc-slider.tsx", {
    colorScheme,
    width: 1000,
    height: 900,
    platform: "linux",
    reducedMotion,
  });
  await app.waitFor("text:ArcSlider fixtures", { timeout: 3000 });
  return app;
}

function logText(app: any): string {
  return app.texts("id:as-log")[0] ?? "";
}

function entries(app: any): string[] {
  const text = logText(app);
  return text === "none" ? [] : text.split("|");
}

test("Arc slider helpers: geometry, snapping, point mapping, ticks and constants", () => {
  expect(ARC_SLIDER_VIEWBOX_WIDTH).toBe(240);
  expect(ARC_SLIDER_VIEWBOX_HEIGHT).toBe(68);
  expect(ARC_SLIDER_CENTER_X).toBe(120);
  expect(ARC_SLIDER_RADIUS).toBe(148);
  expect(ARC_SLIDER_HALF_SWEEP_DEG).toBe(38);
  expect(ARC_SLIDER_FULL_SWEEP_DEG).toBe(76);
  expect(ARC_SLIDER_BOTTOM_CENTER_Y).toBe(-102);
  expect(ARC_SLIDER_TOP_CENTER_Y).toBe(170);
  expect(ARC_SLIDER_DEFAULT_WIDTH).toBe(240);
  expect(ARC_SLIDER_DEFAULT_STROKE_WIDTH).toBe(5.5);
  expect(ARC_SLIDER_DEFAULT_TICKS).toBe(21);
  expect(ARC_SLIDER_THUMB_SIZE).toBe(18);
  expect(ARC_SLIDER_TICK_MAJOR_OUTER_OFFSET).toBe(15);
  expect(ARC_SLIDER_TICK_MINOR_OUTER_OFFSET).toBe(12.5);
  expect(ARC_SLIDER_TICK_MAJOR_WIDTH).toBe(1.15);
  expect(ARC_SLIDER_TICK_MINOR_WIDTH).toBe(0.9);
  expect(ARC_SLIDER_TICK_MAJOR_ALPHA).toBe(0.72);
  expect(ARC_SLIDER_TICK_MINOR_ALPHA).toBe(0.42);
  expect(ARC_SLIDER_MAJOR_TICK_EVERY).toBe(5);
  expect(ARC_SLIDER_ACTIVE_MIN_RATIO).toBe(0.005);
  expect(ARC_SLIDER_ICON_GAP).toBe(8);
  expect(ARC_SLIDER_TOOLTIP_OFFSET).toBe(14);
  expect(ARC_SLIDER_TOOLTIP_ENTER_SCALE).toBe(0.84);
  expect(ARC_SLIDER_TOOLTIP_ENTER_Y).toBe(4);
  expect(ARC_SLIDER_TOOLTIP_EXIT_SCALE).toBe(0.88);
  expect(ARC_SLIDER_TOOLTIP_EXIT_Y).toBe(3);
  expect(ARC_SLIDER_TOOLTIP_EXIT_MS).toBe(110);
  expect(ARC_SLIDER_TOOLTIP_REDUCED_MS).toBe(120);
  expect(ARC_SLIDER_TACTILE_SPRING).toEqual({ stiffness: 500, damping: 30, mass: 0.8 });
  expect(ARC_SLIDER_WARM_STOPS).toEqual([
    { offset: 0, alpha: 0.38 },
    { offset: 0.65, alpha: 0.68 },
    { offset: 1, alpha: 0.96 },
  ]);

  expect(degToRad(0)).toBe(0);
  expect(degToRad(180)).toBeCloseTo(Math.PI, 10);
  expect(degToRad(90)).toBeCloseTo(Math.PI / 2, 10);

  // Snapping: nearest step, clamp, decimals, non-positive step falls back to 1.
  expect(snapArcSliderValue(72.4, 0, 100, 1)).toBe(72);
  expect(snapArcSliderValue(72.5, 0, 100, 1)).toBe(73);
  expect(snapArcSliderValue(-5, 0, 100, 1)).toBe(0);
  expect(snapArcSliderValue(140, 0, 100, 1)).toBe(100);
  expect(snapArcSliderValue(0.34, 0, 1, 0.1)).toBe(0.3);
  expect(snapArcSliderValue(0.35, 0, 1, 0.1)).toBe(0.3);
  expect(snapArcSliderValue(0.36, 0, 1, 0.1)).toBe(0.4);
  expect(snapArcSliderValue(0.96, 0, 1, 0.1)).toBe(1);
  expect(snapArcSliderValue(12.4, 10, 20, 2.5)).toBe(12.5);
  expect(snapArcSliderValue(14.9, 10, 20, 2.5)).toBe(15);
  expect(snapArcSliderValue(2.6, 0, 10, 0)).toBe(3);
  expect(snapArcSliderValue(2.6, 0, 10, -2)).toBe(3);

  expect(resolveArcSliderArc("top")).toBe("top");
  expect(resolveArcSliderArc("bottom")).toBe("bottom");
  expect(resolveArcSliderArc(undefined)).toBe("bottom");
  expect(resolveArcSliderArc("side")).toBe("bottom");
  expect(resolveArcSliderTone("accent")).toBe("accent");
  expect(resolveArcSliderTone("warm")).toBe("warm");
  expect(resolveArcSliderTone("primary")).toBe("primary");
  expect(resolveArcSliderTone(undefined)).toBe("primary");
  expect(resolveArcSliderTone("danger")).toBe("primary");
  expect(resolveArcSliderDefaultLabel("zh-CN")).toBe("弧形滑块");
  expect(resolveArcSliderDefaultLabel("zh-TW")).toBe("弧形滑块");
  expect(resolveArcSliderDefaultLabel("en")).toBe("Arc slider");
  expect(resolveArcSliderDefaultLabel(undefined)).toBe("Arc slider");

  // Bottom arc: ends at 128° / 52°, bottom centre at 90° (y 46).
  const b0 = arcSliderPointOnArc(0, "bottom");
  expect(b0.angleDeg).toBe(128);
  expect(b0.tangentDeg).toBe(38);
  expect(b0.x).toBeCloseTo(28.88, 1);
  expect(b0.y).toBeCloseTo(14.63, 1);
  const bMid = arcSliderPointOnArc(0.5, "bottom");
  expect(bMid.angleDeg).toBe(90);
  expect(bMid.tangentDeg).toBe(0);
  expect(bMid.x).toBeCloseTo(120, 8);
  expect(bMid.y).toBeCloseTo(46, 8);
  const b1 = arcSliderPointOnArc(1, "bottom");
  expect(b1.angleDeg).toBe(52);
  expect(b1.tangentDeg).toBe(-38);
  expect(b1.x).toBeCloseTo(211.12, 1);
  expect(b1.y).toBeCloseTo(14.63, 1);
  // Top arch: ends at -128° / -52°, top centre at -90° (y 22).
  const t0 = arcSliderPointOnArc(0, "top");
  expect(t0.angleDeg).toBe(-128);
  expect(t0.tangentDeg).toBe(-38);
  expect(t0.x).toBeCloseTo(28.88, 1);
  expect(t0.y).toBeCloseTo(53.37, 1);
  const tMid = arcSliderPointOnArc(0.5, "top");
  expect(tMid.angleDeg).toBe(-90);
  expect(tMid.tangentDeg).toBe(0);
  expect(tMid.x).toBeCloseTo(120, 8);
  expect(tMid.y).toBeCloseTo(22, 8);
  const t1 = arcSliderPointOnArc(1, "top");
  expect(t1.angleDeg).toBe(-52);
  expect(t1.tangentDeg).toBe(38);
  expect(t1.x).toBeCloseTo(211.12, 1);
  expect(t1.y).toBeCloseTo(53.37, 1);
  expect(arcSliderPointOnArc(0, "bottom", 157).x).toBeCloseTo(120 - 157 * Math.cos(degToRad(52)), 6);

  // Point → ratio: centre is 0.5 on both arcs; ends and wrong-side points saturate.
  expect(arcSliderPointToRatio(120, 34, "bottom")).toBeCloseTo(0.5, 6);
  expect(arcSliderPointToRatio(120, 34, "top")).toBeCloseTo(0.5, 6);
  expect(arcSliderPointToRatio(b0.x, b0.y, "bottom")).toBeCloseTo(0, 6);
  expect(arcSliderPointToRatio(b1.x, b1.y, "bottom")).toBeCloseTo(1, 6);
  expect(arcSliderPointToRatio(t0.x, t0.y, "top")).toBeCloseTo(0, 6);
  expect(arcSliderPointToRatio(t1.x, t1.y, "top")).toBeCloseTo(1, 6);
  expect(arcSliderPointToRatio(0, 0, "bottom")).toBe(0);
  expect(arcSliderPointToRatio(240, 0, "bottom")).toBe(1);
  expect(arcSliderPointToRatio(0, -10, "bottom")).toBe(0);
  expect(arcSliderPointToRatio(200, -10, "bottom")).toBe(1);
  expect(arcSliderPointToRatio(0, 68, "top")).toBe(0);
  expect(arcSliderPointToRatio(240, 68, "top")).toBe(1);
  expect(arcSliderPointToRatio(10, 68, "top")).toBe(0);
  expect(arcSliderPointToRatio(230, 68, "top")).toBe(1);

  // Point → value: centre 50, ends min/max, step snapping, max <= min spans 100.
  expect(arcSliderValueFromPoint(120, 34, "bottom", 0, 100, 1)).toBe(50);
  expect(arcSliderValueFromPoint(120, 34, "top", 0, 100, 1)).toBe(50);
  expect(arcSliderValueFromPoint(160, 34, "bottom", 0, 100, 1)).toBe(72);
  expect(arcSliderValueFromPoint(160, 34, "top", 0, 100, 5)).toBe(70);
  expect(arcSliderValueFromPoint(90, 34, "bottom", 0, 1, 0.1)).toBe(0.3);
  expect(arcSliderValueFromPoint(b0.x, b0.y, "bottom", 0, 100, 5)).toBe(0);
  expect(arcSliderValueFromPoint(b1.x, b1.y, "bottom", 0, 100, 5)).toBe(100);
  expect(arcSliderValueFromPoint(120, 34, "bottom", 10, 20, 2)).toBe(16);
  expect(arcSliderValueFromPoint(120, 34, "bottom", 5, 5, 1)).toBe(5);

  // Ticks: <=1 hides; majors every 5th plus both ends; active up to ratio + 0.005.
  expect(arcSliderTicks("bottom", 0.5, 0)).toEqual([]);
  expect(arcSliderTicks("bottom", 0.5, 1)).toEqual([]);
  const ticks21 = arcSliderTicks("bottom", 0.5, 21);
  expect(ticks21.length).toBe(21);
  expect(ticks21.map((t) => t.major)).toEqual([
    true, false, false, false, false, true, false, false, false, false, true, false, false, false, false,
    true, false, false, false, false, true,
  ]);
  expect(ticks21.filter((t) => t.active).length).toBe(11);
  expect(ticks21[10].active).toBe(true);
  expect(ticks21[11].active).toBe(false);
  expect(arcSliderTicks("bottom", 1, 21).every((t) => t.active)).toBe(true);
  const ticks13 = arcSliderTicks("top", 0.25, 13);
  expect(ticks13.length).toBe(13);
  expect(ticks13[0].major).toBe(true);
  expect(ticks13[12].major).toBe(true);
  expect(ticks13[5].major).toBe(true);
  expect(ticks13[10].major).toBe(true);
  // Major tick extends farther than a minor one at the same t.
  const full21 = arcSliderTicks("bottom", 0, 21);
  const dist = (tk: { x1: number; y1: number; x2: number; y2: number }) =>
    Math.hypot(tk.x2 - tk.x1, tk.y2 - tk.y1);
  expect(dist(full21[0])).toBeCloseTo(ARC_SLIDER_TICK_MAJOR_OUTER_OFFSET - 9, 6);
  expect(dist(full21[1])).toBeCloseTo(ARC_SLIDER_TICK_MINOR_OUTER_OFFSET - 9, 6);
});

test("ToneArcSlider renders arcs, thumbs, icons and accessible adjustable values", async () => {
  const app = await boot();
  const main = app.layout("id:as-main")!;
  expect(main).not.toBeNull();
  expect(main.width).toBe(240);
  expect(main.height).toBeCloseTo(68, 1);
  const top = app.layout("id:as-top")!;
  expect(top.width).toBe(220);
  expect(top.height).toBeCloseTo(63, 0);
  expect(app.layout("id:as-main-canvas")).toMatchObject({ width: 240, height: 68 });

  // Thumb at 72 % sits on the bottom arc point (percentage left/top).
  const pt72 = arcSliderPointOnArc(0.72, "bottom");
  const thumb = app.layout("id:as-main-thumb")!;
  expect(thumb.width).toBe(18);
  expect(thumb.height).toBe(18);
  expect(thumb.x).toBeCloseTo(main.x + pt72.x, 0);
  expect(thumb.y).toBeCloseTo(main.y + pt72.y, 0);
  expect(app.viewStyle("id:as-main-thumb")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:as-main-thumb")!.borderColors?.[0]).toBe("#09090b14");

  // Endpoint icons flank the slider (first slider in DOM order is kb; main has built-in names).
  const start = app.layout("id:as-main-start")!;
  const end = app.layout("id:as-main-end")!;
  expect(start).not.toBeNull();
  expect(end).not.toBeNull();
  expect(start.x).toBeLessThan(main.x);
  expect(end.x).toBeGreaterThan(main.x + main.width);
  expect(app.layout("id:as-warm-start")).not.toBeNull();
  expect(app.layout("id:as-warm-end")).not.toBeNull();
  expect(app.accessibility("id:as-main-start")).toBeNull();

  // Accessible role/label/value/description/disabled state.
  const a11y = app.accessibility("id:as-main")!;
  expect(a11y.role).toBe("adjustable");
  expect(a11y.label).toBe("Brightness");
  expect(a11y.value).toBe("72%");
  expect(a11y.disabled).toBe(false);
  expect(app.accessibility("id:as-top")!.value).toBe("30");
  expect(app.accessibility("id:as-top")!.label).toBe("Tilt");
  expect(app.accessibility("id:as-warm")!.value).toBe("30%");
  expect(app.accessibility("id:as-kb")!.value).toBe("20");
  const invalid = app.accessibility("id:as-invalid")!;
  expect(invalid.label).toBe("Limit");
  expect(invalid.value).toBe("85");
  expect(invalid.description).toBe("Out of range");
  const disabled = app.accessibility("id:as-disabled")!;
  expect(disabled.disabled).toBe(true);
  expect(disabled.value).toBe("40");
  const readonly = app.accessibility("id:as-readonly")!;
  expect(readonly.disabled).toBe(false);
  expect(readonly.value).toBe("45");
});

test("ToneArcSlider pointer press, drag, tooltip and release update values and snap", async () => {
  const app = await boot();
  const main = app.layout("id:as-main")!;
  // Press at the middle of the box maps to 50 % and moves the thumb down to the arc bottom.
  await app.press("id:as-main");
  expect(entries(app).at(-1)).toBe("main:50");
  expect(app.accessibility("id:as-main")!.value).toBe("50%");
  const pt50 = arcSliderPointOnArc(0.5, "bottom");
  expect(app.layout("id:as-main-thumb")!.x).toBeCloseTo(main.x + pt50.x, 0);
  expect(app.layout("id:as-main-thumb")!.y).toBeCloseTo(main.y + pt50.y, 0);

  // Drag right 40pt from centre → ~71.6 % → snapped 72; tooltip shows the formatted value.
  await app.dragAndHold("id:as-main", { x: 40 });
  expect(entries(app).at(-1)).toBe("main:72");
  await app.waitUntil(() => app.layout("id:as-main-tooltip") !== null, { timeout: 2000 });
  expect(app.texts("id:as-main-tooltip-text")[0]).toBe("72%");
  // No-backdrop platforms (linux headless fixture) keep the drag lens solid (Tone `[data-tone-surface="solid"]`):
  // thumb paper with the stronger control border; translucent 78% + blur only where backdrops draw.
  const dragStyle = app.viewStyle("id:as-main-thumb")!;
  expect(dragStyle.backgroundColor).toBe("#ffffffff");
  expect(dragStyle.borderColors?.[0]).toBe("#8c8c91ff");
  expect(app.accessibility("id:as-main")!.value).toBe("72%");
  await app.drop();
  await app.waitUntil(() => app.layout("id:as-main-tooltip") === null, { timeout: 2500 });
  await app.waitUntil(() => app.viewStyle("id:as-main-thumb")!.backgroundColor === "#ffffffff", {
    timeout: 1000,
  });
  expect(entries(app).at(-1)).toBe("main:72");

  // Top arch (220pt wide): centre → 50; drag right 40pt → 73.4 % snapped to step 5 → 75.
  await app.press("id:as-top");
  expect(entries(app).at(-1)).toBe("top:50");
  await app.drag("id:as-top", { x: 40 });
  expect(entries(app).at(-1)).toBe("top:75");
  expect(app.layout("id:as-top-tooltip")).toBeNull();

  // Warm decimal slider: centre → 0.5; drag left 30pt → ~0.336 snapped to 0.1 → 0.3, tooltip 30%.
  await app.press("id:as-warm");
  expect(entries(app).at(-1)).toBe("warm:0.5");
  expect(app.accessibility("id:as-warm")!.value).toBe("50%");
  await app.dragAndHold("id:as-warm", { x: -30 });
  expect(entries(app).at(-1)).toBe("warm:0.3");
  await app.waitUntil(() => app.layout("id:as-warm-tooltip") !== null, { timeout: 2000 });
  expect(app.texts("id:as-warm-tooltip-text")[0]).toBe("30%");
  await app.drop();
  await app.waitUntil(() => app.layout("id:as-warm-tooltip") === null, { timeout: 2500 });

  // A disabled slider ignores presses and readOnly ignores presses too.
  const before = logText(app);
  try {
    await app.press("id:as-disabled");
  } catch {
    // A platform that refuses presses on disabled views rejects with ERR_NSH_TEST_DISABLED.
  }
  await app.press("id:as-readonly");
  expect(logText(app)).toBe(before);
  expect(app.accessibility("id:as-disabled")!.value).toBe("40");
  expect(app.accessibility("id:as-readonly")!.value).toBe("45");

  // Invalid is still adjustable (red track styling only).
  await app.press("id:as-invalid");
  expect(entries(app).at(-1)).toBe("invalid:50");
  // Disabled slider reports disabled and remains at its value.
  expect(app.accessibility("id:as-disabled")!.value).toBe("40");
});

test("ToneArcSlider keyboard stepping, readOnly/disabled gating, form value and instant tooltip", async () => {
  const app = await boot();
  // First focusable slider is the keyboard fixture.
  await app.keyboard.press("tab");
  expect(app.viewStyle("id:as-kb")!.boxShadow?.length ?? 0).toBeGreaterThan(0);
  await app.keyboard.press("right");
  await app.keyboard.press("up");
  await app.keyboard.press("left");
  await app.keyboard.press("down");
  await app.keyboard.press("pageup");
  await app.keyboard.press("pagedown");
  await app.keyboard.press("end");
  await app.keyboard.press("home");
  expect(entries(app)).toEqual([
    "kb:22",
    "kb:24",
    "kb:22",
    "kb:20",
    "kb:30",
    "kb:20",
    "kb:100",
    "kb:0",
  ]);
  expect(app.accessibility("id:as-kb")!.value).toBe("0");

  // Tab through main, top, warm and invalid to readOnly (disabled is skipped).
  for (let i = 0; i < 5; i++) await app.keyboard.press("tab");
  await app.keyboard.press("right");
  await app.keyboard.press("end");
  expect(entries(app).length).toBe(8);
  expect(app.accessibility("id:as-readonly")!.value).toBe("45");

  // Form registration: pressed value flows into values.brightness on submit (instant scope tooltip works too).
  await app.press("id:as-form-slider");
  expect(app.accessibility("id:as-form-slider")!.value).toBe("50%");
  await app.dragAndHold("id:as-form-slider", { x: 20 });
  expect(app.accessibility("id:as-form-slider")!.value).toBe("60%");
  await app.waitUntil(() => app.layout("id:as-form-slider-tooltip") !== null, { timeout: 1000 });
  expect(app.texts("id:as-form-slider-tooltip-text")[0]).toBe("60%");
  await app.drop();
  await app.waitUntil(() => app.layout("id:as-form-slider-tooltip") === null, { timeout: 1000 });
  await app.press("id:as-form-submit");
  expect(entries(app).at(-1)).toBe("form:60");
  expect(entries(app).filter((e) => e.startsWith("form:")).length).toBe(1);
});

test("ToneArcSlider honours reduced motion tooltip fade and dark theme thumb tokens", async () => {
  const reduced = await boot("light", true);
  await reduced.dragAndHold("id:as-main", { x: 40 });
  await reduced.waitUntil(() => reduced.layout("id:as-main-tooltip") !== null, { timeout: 2000 });
  expect(reduced.texts("id:as-main-tooltip-text")[0]).toBe("72%");
  await reduced.drop();
  await reduced.waitUntil(() => reduced.layout("id:as-main-tooltip") === null, { timeout: 2500 });

  const dark = await boot("dark");
  const thumb = dark.viewStyle("id:as-main-thumb")!;
  expect(thumb.backgroundColor).toBe("#27272aff");
  expect(thumb.borderColors?.[0]).toBe("#ffffff24");
  const root = dark.viewStyle("id:as-main")!;
  expect(root.opacity).toBe(1);
  await dark.dragAndHold("id:as-main", { x: 40 });
  await dark.waitUntil(() => dark.viewStyle("id:as-main-thumb")?.borderColors?.[0] === "#86868dff", {
    timeout: 2000,
  });
  expect(dark.viewStyle("id:as-main-thumb")!.backgroundColor).toBe("#27272aff");
  await dark.drop();
  await dark.waitUntil(() => dark.viewStyle("id:as-main-thumb")?.borderColors?.[0] === "#ffffff24", {
    timeout: 1000,
  });
  expect(dark.viewStyle("id:as-disabled")!.opacity).toBeCloseTo(0.45, 2);
});
