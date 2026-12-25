import { expect, open, test } from "nsh/test";
import {
  PROGRESS_RING_DRAWER_EASING,
  PROGRESS_RING_END_ANGLE,
  PROGRESS_RING_INDETERMINATE_ARC_RATIO,
  PROGRESS_RING_INDETERMINATE_OFFSET_RATIO,
  PROGRESS_RING_INDETERMINATE_TRACK_ALPHA,
  PROGRESS_RING_INLINE_GAP,
  PROGRESS_RING_METRICS,
  PROGRESS_RING_ORBIT_ANGLE,
  PROGRESS_RING_ROLL_MS,
  PROGRESS_RING_SPIN_MS,
  PROGRESS_RING_START_ANGLE,
  PROGRESS_RING_STROKE_MAP,
  PROGRESS_RING_TRACK_TOKEN,
  progressRingCircumference,
  progressRingMetric,
  progressRingRadius,
  progressRingReadoutText,
  progressRingStrokeToken,
  progressRingTargetOffset,
  resolveProgressRingLabel,
  resolveProgressRingProgress,
  resolveProgressRingSize,
  resolveProgressRingStroke,
  resolveProgressRingTone,
  resolveProgressRingValueText,
} from "nsh-tone";

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/progress-ring.tsx", {
    colorScheme,
    width: 620,
    height: 1000,
    platform: "linux",
  });
  await app.waitFor("text:Progress ring fixtures", { timeout: 3000 });
  return app;
}

test("progress-ring constants and pure helpers resolve sizes, metrics, progress, tones and labels", () => {
  // Optical presets and stroke/readout tokens.
  expect(PROGRESS_RING_METRICS.xs).toEqual({ px: 16, stroke: 1.5, labelKey: "xs" });
  expect(PROGRESS_RING_METRICS.sm).toEqual({ px: 24, stroke: 1.5, labelKey: "xs" });
  expect(PROGRESS_RING_METRICS.md).toEqual({ px: 42, stroke: 2, labelKey: "sm" });
  expect(PROGRESS_RING_METRICS.lg).toEqual({ px: 64, stroke: 2.5, labelKey: "caption" });
  expect(resolveProgressRingSize(undefined)).toBe("md");
  expect(resolveProgressRingSize("xs")).toBe("xs");
  expect(resolveProgressRingSize("xl")).toBe("md");
  expect(progressRingMetric("lg").px).toBe(64);
  expect(progressRingMetric("bogus").px).toBe(42);
  expect(resolveProgressRingStroke("xs")).toBe(1.5);
  expect(resolveProgressRingStroke("xs", undefined)).toBe(1.5);
  expect(resolveProgressRingStroke("xs", null)).toBe(1.5);
  expect(resolveProgressRingStroke("lg", 4)).toBe(4);

  // Radius floor, circumference and target offsets.
  expect(progressRingRadius(16, 1.5)).toBe(7.25);
  expect(progressRingRadius(42, 2)).toBe(20);
  expect(progressRingRadius(2, 4)).toBe(1);
  const c = progressRingCircumference(20);
  expect(c).toBeCloseTo(2 * Math.PI * 20, 10);
  expect(progressRingTargetOffset(c, 0, false)).toBeCloseTo(c, 10);
  expect(progressRingTargetOffset(c, 25, false)).toBeCloseTo(c * 0.75, 10);
  expect(progressRingTargetOffset(c, 100, false)).toBeCloseTo(0, 10);
  expect(progressRingTargetOffset(c, 150, false)).toBeCloseTo(0, 10);
  expect(progressRingTargetOffset(c, -10, false)).toBeCloseTo(c, 10);
  expect(progressRingTargetOffset(c, 25, true)).toBeCloseTo(c * 0.75, 10);
  expect(PROGRESS_RING_INDETERMINATE_OFFSET_RATIO).toBe(0.75);
  expect(PROGRESS_RING_INDETERMINATE_ARC_RATIO).toBe(0.25);
  expect(PROGRESS_RING_INDETERMINATE_TRACK_ALPHA).toBe(0.2);
  expect(PROGRESS_RING_TRACK_TOKEN).toBe("tone-bg-muted");
  expect(PROGRESS_RING_INLINE_GAP).toBe(6);

  // Angles and motion tokens.
  expect(PROGRESS_RING_START_ANGLE).toBe(-Math.PI / 2);
  expect(PROGRESS_RING_END_ANGLE).toBeCloseTo(Math.PI * 1.5, 10);
  expect(PROGRESS_RING_ORBIT_ANGLE).toBeCloseTo(Math.PI / 2, 10);
  expect(PROGRESS_RING_ROLL_MS).toBe(440);
  expect(PROGRESS_RING_SPIN_MS).toBe(650);
  expect(PROGRESS_RING_DRAWER_EASING).toEqual([0.32, 0.72, 0, 1]);

  // Progress resolution: clamping, non-finite values and non-positive max.
  expect(resolveProgressRingProgress(65, 100)).toEqual({ max: 100, value: 65, pct: 65, roundedPct: 65 });
  expect(resolveProgressRingProgress(30, 60)).toEqual({ max: 60, value: 30, pct: 50, roundedPct: 50 });
  expect(resolveProgressRingProgress(150, 100)).toEqual({ max: 100, value: 100, pct: 100, roundedPct: 100 });
  expect(resolveProgressRingProgress(-5, 100)).toEqual({ max: 100, value: 0, pct: 0, roundedPct: 0 });
  expect(resolveProgressRingProgress(30, 0)).toEqual({ max: 100, value: 30, pct: 30, roundedPct: 30 });
  expect(resolveProgressRingProgress(30, -4)).toEqual({ max: 100, value: 30, pct: 30, roundedPct: 30 });
  expect(resolveProgressRingProgress(30, Number.NaN)).toEqual({ max: 100, value: 30, pct: 30, roundedPct: 30 });
  expect(resolveProgressRingProgress(Number.NaN, 100)).toEqual({ max: 100, value: 0, pct: 0, roundedPct: 0 });
  expect(resolveProgressRingProgress(2, 3).roundedPct).toBe(67);
  expect(resolveProgressRingProgress().roundedPct).toBe(0);

  // Threshold semantics: completion >=75 success, >=40 warning, else destructive.
  expect(resolveProgressRingTone("completion", 75)).toBe("success");
  expect(resolveProgressRingTone("completion", 74.9)).toBe("warning");
  expect(resolveProgressRingTone("completion", 40)).toBe("warning");
  expect(resolveProgressRingTone("completion", 39.9)).toBe("destructive");
  // Usage >=90 destructive, >=70 warning, else success.
  expect(resolveProgressRingTone("usage", 90)).toBe("destructive");
  expect(resolveProgressRingTone("usage", 89.9)).toBe("warning");
  expect(resolveProgressRingTone("usage", 70)).toBe("warning");
  expect(resolveProgressRingTone("usage", 69.9)).toBe("success");
  // Direct tones pass through; undefined/unknown falls back to neutral.
  for (const t of ["neutral", "accent", "info", "success", "warning", "destructive", "ai"] as const) {
    expect(resolveProgressRingTone(t, 50)).toBe(t);
  }
  expect(resolveProgressRingTone(undefined, 50)).toBe("neutral");
  expect(resolveProgressRingTone("nope" as never, 50)).toBe("neutral");

  // Stroke tokens: neutral and ai use primary ink; destructive uses danger.
  expect(PROGRESS_RING_STROKE_MAP).toEqual({
    neutral: "tone-primary",
    accent: "tone-accent",
    info: "tone-info",
    success: "tone-success",
    warning: "tone-warning",
    destructive: "tone-danger",
    ai: "tone-primary",
  });
  expect(progressRingStrokeToken("neutral")).toBe("tone-primary");
  expect(progressRingStrokeToken("destructive")).toBe("tone-danger");
  expect(progressRingStrokeToken("ai")).toBe("tone-primary");

  // Localized labels and value text.
  expect(resolveProgressRingLabel(undefined, "en")).toBe("Progress");
  expect(resolveProgressRingLabel(undefined, "zh")).toBe("进度");
  expect(resolveProgressRingLabel(undefined, "zh-TW")).toBe("进度");
  expect(resolveProgressRingLabel(undefined, undefined)).toBe("Progress");
  expect(resolveProgressRingLabel("Upload", "zh")).toBe("Upload");
  const p = resolveProgressRingProgress(65, 100);
  expect(resolveProgressRingValueText(p, false, "en")).toBe("65%");
  expect(resolveProgressRingValueText(p, false, "zh")).toBe("65%");
  expect(resolveProgressRingValueText(p, true, "en")).toBe("In progress");
  expect(resolveProgressRingValueText(p, true, "zh-CN")).toBe("进行中");
  expect(progressRingReadoutText(p)).toBe("65%");
});

test("ToneProgressRing renders sizes, inline/centered readouts, accessibility and formats", async () => {
  const app = await boot();

  // Accessibility tree: progressbar role, localized names and value texts.
  const main = app.accessibility("id:pr-main")!;
  expect(main.role).toBe("progressbar");
  expect(main.label).toBe("Upload progress");
  expect(main.value).toBe("65%");
  expect(app.accessibility("id:pr-quiet")!.value).toBe("60%");
  expect(app.accessibility("id:pr-default")!.label).toBe("Progress");
  expect(app.accessibility("id:pr-default")!.value).toBe("70%");
  expect(app.accessibility("id:pr-zh")!.label).toBe("进度");
  expect(app.accessibility("id:pr-zh")!.value).toBe("42%");
  expect(app.accessibility("id:pr-override")!.label).toBe("Overridden name");
  expect(app.accessibility("id:pr-override")!.value).toBe("10%");
  expect(app.accessibility("id:pr-indet")!.label).toBe("Syncing");
  expect(app.accessibility("id:pr-indet")!.value).toBe("In progress");
  const indetZh = app.accessibility("id:pr-indet-zh")!;
  expect(indetZh.label).toBe("进度");
  expect(indetZh.value).toBe("进行中");
  expect(app.accessibility("id:pr-reduced-indet")!.value).toBe("In progress");
  expect(app.accessibility("id:pr-clamp-high")!.value).toBe("100%");
  expect(app.accessibility("id:pr-clamp-low")!.value).toBe("0%");
  expect(app.accessibility("id:pr-badmax")!.value).toBe("30%");
  expect(app.accessibility("id:pr-nan")!.value).toBe("0%");
  expect(app.accessibility("id:pr-custom-max")!.value).toBe("50%");
  expect(app.accessibility("role:progressbar[Upload progress]")!.role).toBe("progressbar");

  // Ring boxes + canvases: 16 / 24 / 42 / 64pt squares.
  expect(app.layout("id:pr-xs-ring")).toMatchObject({ width: 16, height: 16 });
  expect(app.layout("id:pr-xs-canvas")).toMatchObject({ width: 16, height: 16 });
  expect(app.layout("id:pr-sm-ring")).toMatchObject({ width: 24, height: 24 });
  expect(app.layout("id:pr-sm-canvas")).toMatchObject({ width: 24, height: 24 });
  expect(app.layout("id:pr-main-ring")).toMatchObject({ width: 42, height: 42 });
  expect(app.layout("id:pr-main-canvas")).toMatchObject({ width: 42, height: 42 });
  expect(app.layout("id:pr-lg-ring")).toMatchObject({ width: 64, height: 64 });
  expect(app.layout("id:pr-lg-canvas")).toMatchObject({ width: 64, height: 64 });
  expect(app.accessibility("id:pr-main-canvas")).toBeNull();

  // Small readouts sit inline beside the ring with a 6pt gap; no overlay.
  expect(app.shows("id:pr-xs-readout")).toBe(true);
  expect(app.shows("id:pr-xs-overlay")).toBe(false);
  expect(app.texts("id:pr-xs-readout")[0]).toBe("40%");
  expect(app.texts("id:pr-sm-readout")[0]).toBe("100%");
  const xsRing = app.layout("id:pr-xs-ring")!;
  const xsReadout = app.layout("id:pr-xs-readout")!;
  expect(xsReadout.x).toBeGreaterThanOrEqual(xsRing.x + xsRing.width + PROGRESS_RING_INLINE_GAP - 1);
  expect(xsReadout.x).toBeLessThanOrEqual(xsRing.x + xsRing.width + PROGRESS_RING_INLINE_GAP + 1);
  expect(Math.abs(xsReadout.y + xsReadout.height / 2 - (xsRing.y + xsRing.height / 2))).toBeLessThanOrEqual(1);
  expect(app.layout("id:pr-xs")!.width).toBeGreaterThan(16);
  // Readout type scale: xs 12, sm 12, md 13, lg 14, 600 ink.
  const xsStyle = app.spanStyle("id:pr-xs >> text:40% >> nth=0")!;
  expect(xsStyle.fontSize).toBe(12);
  expect(xsStyle.fontWeight).toBe(600);
  expect(xsStyle.lineHeight).toBe(12);
  expect(xsStyle.color).toBe("#09090bff");
  expect(app.spanStyle("id:pr-sm >> text:100% >> nth=0")!.fontSize).toBe(12);
  const mdStyle = app.spanStyle("id:pr-main >> text:65% >> nth=0")!;
  expect(mdStyle.fontSize).toBe(13);
  expect(mdStyle.fontWeight).toBe(600);
  expect(mdStyle.color).toBe("#09090bff");
  const lgStyle = app.spanStyle("id:pr-lg >> text:65% >> nth=0")!;
  expect(lgStyle.fontSize).toBe(14);
  expect(lgStyle.lineHeight).toBe(14);

  // Large/medium readouts are absolutely centered over the ring.
  expect(app.shows("id:pr-main-overlay")).toBe(true);
  expect(app.shows("id:pr-lg-overlay")).toBe(true);
  expect(app.texts("id:pr-main-readout")[0]).toBe("65%");
  expect(app.texts("id:pr-lg-readout")[0]).toBe("65%");
  const mdRing = app.layout("id:pr-main-ring")!;
  const mdOverlay = app.layout("id:pr-main-overlay")!;
  const mdReadout = app.layout("id:pr-main-readout")!;
  expect(mdOverlay.x).toBe(mdRing.x);
  expect(mdOverlay.y).toBe(mdRing.y);
  expect(mdOverlay.width).toBe(42);
  expect(mdOverlay.height).toBe(42);
  expect(Math.abs(mdReadout.x + mdReadout.width / 2 - (mdRing.x + mdRing.width / 2))).toBeLessThanOrEqual(1);
  expect(Math.abs(mdReadout.y + mdReadout.height / 2 - (mdRing.y + mdRing.height / 2))).toBeLessThanOrEqual(1);
  const lgRing = app.layout("id:pr-lg-ring")!;
  const lgReadout = app.layout("id:pr-lg-readout")!;
  expect(Math.abs(lgReadout.x + lgReadout.width / 2 - (lgRing.x + lgRing.width / 2))).toBeLessThanOrEqual(1);
  expect(Math.abs(lgReadout.y + lgReadout.height / 2 - (lgRing.y + lgRing.height / 2))).toBeLessThanOrEqual(1);

  // No readout without showValue/children, while indeterminate, or when formatValue returns null.
  expect(app.shows("id:pr-quiet-readout")).toBe(false);
  expect(app.shows("id:pr-quiet-overlay")).toBe(false);
  expect(app.layout("id:pr-quiet")!.width).toBe(42);
  expect(app.shows("id:pr-indet-readout")).toBe(false);
  expect(app.shows("id:pr-indet-overlay")).toBe(false);
  expect(app.shows("id:pr-format-null-readout")).toBe(false);
  expect(app.layout("id:pr-format-null")!.width).toBe(24);

  // Custom formatter, string children, JSX children (custom wrapper) and custom max.
  expect(app.texts("id:pr-format-readout")[0]).toBe("1234.5 / 2000 · 62%");
  expect(app.texts("id:pr-child-text-readout")[0]).toBe("8/10");
  expect(app.shows("id:pr-child-node-readout")).toBe(true);
  expect(app.texts("id:pr-child-node-text")[0]).toBe("CUSTOM");
  expect(app.texts("id:pr-custom-max-readout")[0]).toBe("50%");
  expect(app.texts("id:pr-reduced-readout")[0]).toBe("50%");
  expect(app.texts("id:pr-instant-readout")[0]).toBe("75%");

  // Reactive value changes: bump 65 → 90, clamp at 100, reset to 0.
  await app.press("id:pr-bump");
  await app.waitFor("text:main:90", { timeout: 2000 });
  expect(app.texts("id:pr-main-readout")[0]).toBe("90%");
  expect(app.accessibility("id:pr-main")!.value).toBe("90%");
  await app.press("id:pr-bump");
  await app.waitFor("text:main:115", { timeout: 2000 });
  expect(app.texts("id:pr-main-readout")[0]).toBe("100%");
  expect(app.accessibility("id:pr-main")!.value).toBe("100%");
  expect(app.layout("id:pr-main-ring")).toMatchObject({ width: 42, height: 42 });
  await app.press("id:pr-reset");
  await app.waitFor("text:main:0", { timeout: 2000 });
  expect(app.texts("id:pr-main-readout")[0]).toBe("0%");
  expect(app.accessibility("id:pr-main")!.value).toBe("0%");
  expect(app.layout("id:pr-main-ring")).toMatchObject({ width: 42, height: 42 });
});

test("ToneProgressRing follows the dark scheme for readout ink and stays live", async () => {
  const app = await boot();
  expect(app.spanStyle("id:pr-main >> text:65% >> nth=0")!.color).toBe("#09090bff");
  expect(app.spanStyle("id:pr-xs >> text:40% >> nth=0")!.color).toBe("#09090bff");
  await app.press("id:pr-toggle-scheme");
  await app.wait(150);
  expect(app.spanStyle("id:pr-main >> text:65% >> nth=0")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:pr-xs >> text:40% >> nth=0")!.color).toBe("#fafafaff");
  // Value changes still clamp and report in dark mode.
  await app.press("id:pr-bump");
  await app.waitFor("text:main:90", { timeout: 2000 });
  expect(app.texts("id:pr-main-readout")[0]).toBe("90%");
  expect(app.accessibility("id:pr-main")!.value).toBe("90%");
  await app.press("id:pr-toggle-scheme");
  await app.wait(150);
  expect(app.spanStyle("id:pr-main >> text:90% >> nth=0")!.color).toBe("#09090bff");
});
