import { expect, open, test } from "nsh/test";
import {
  FUNNEL_CHART_BODY_GAP,
  FUNNEL_CHART_BODY_PAD,
  FUNNEL_CHART_COMPARE_TRACK_HEIGHT,
  FUNNEL_CHART_DIM_OPACITY,
  FUNNEL_CHART_EMPTY_MIN_HEIGHT,
  FUNNEL_CHART_LEGEND_DOT_SIZE,
  FUNNEL_CHART_LEGEND_GAP,
  FUNNEL_CHART_LIST_GAP,
  FUNNEL_CHART_MIN_BAR_PCT,
  FUNNEL_CHART_PRIMARY_TRACK_HEIGHT,
  FUNNEL_CHART_ROOT_GAP,
  FUNNEL_CHART_STEP_PAD_LEFT,
  formatFunnelPercent,
  formatFunnelValue,
  funnelBarWidthPct,
  funnelChartLook,
  funnelFirstValue,
  funnelHasCompare,
  funnelMaxValue,
  funnelPercentDecimals,
  funnelStageCompare,
  funnelStageSafeValue,
  resolveChartColor,
  resolveFunnelChartCopy,
  resolveFunnelStages,
  type ToneFunnelStage,
} from "nsh-tone";

const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;
const closeTo = (a: number, b: number, tol = 1) => Math.abs(a - b) <= tol;

const BASIC: ToneFunnelStage[] = [
  { id: "visit", label: "Visited", value: 1000 },
  { id: "signup", label: "Signed up", value: 620, detail: "step 2" },
  { id: "trial", label: "Started trial", value: 310 },
  { id: "paid", label: "Paid", value: 124 },
];

const COMPARE: ToneFunnelStage[] = [
  { id: "a", label: "Awareness", value: 500, compareValue: 400, detail: "all users", colorVar: "tone-chart-5" },
  { id: "b", label: "Intent", value: 220, compareValue: 260 },
  { id: "c", label: "Purchase", value: 60 },
];

test("funnel chart foundation: clamping, max/first, widths, rates, stages, formatting, copy and look", () => {
  // Constants mirror Tone.
  expect(FUNNEL_CHART_MIN_BAR_PCT).toBe(3);
  expect(FUNNEL_CHART_DIM_OPACITY).toBe(0.52);
  expect(FUNNEL_CHART_PRIMARY_TRACK_HEIGHT).toBe(24);
  expect(FUNNEL_CHART_COMPARE_TRACK_HEIGHT).toBe(8);
  expect(FUNNEL_CHART_BODY_PAD).toBe(8);
  expect(FUNNEL_CHART_BODY_GAP).toBe(6);
  expect(FUNNEL_CHART_LIST_GAP).toBe(8);
  expect(FUNNEL_CHART_ROOT_GAP).toBe(10);
  expect(FUNNEL_CHART_LEGEND_GAP).toBe(16);
  expect(FUNNEL_CHART_LEGEND_DOT_SIZE).toBe(8);
  expect(FUNNEL_CHART_STEP_PAD_LEFT).toBe(24);
  expect(FUNNEL_CHART_EMPTY_MIN_HEIGHT).toBe(140);

  // Value / compare clamping.
  expect(funnelStageSafeValue(5)).toBe(5);
  expect(funnelStageSafeValue(-3)).toBe(0);
  expect(funnelStageSafeValue(Number.NaN)).toBe(0);
  expect(funnelStageSafeValue(Number.POSITIVE_INFINITY)).toBe(0);
  expect(funnelStageCompare({ id: "a", label: "A", value: 1 })).toBeNull();
  expect(funnelStageCompare({ id: "a", label: "A", value: 1, compareValue: 10 })).toBe(10);
  expect(funnelStageCompare({ id: "a", label: "A", value: 1, compareValue: -2 })).toBe(0);
  expect(
    funnelStageCompare({ id: "a", label: "A", value: 1, compareValue: Number.NaN })
  ).toBeNull();
  expect(
    funnelStageCompare({ id: "a", label: "A", value: 1, compareValue: Number.POSITIVE_INFINITY })
  ).toBeNull();

  // Compare presence: defined compareValue (even non-finite) enables the legend.
  expect(funnelHasCompare([])).toBe(false);
  expect(funnelHasCompare([{ id: "a", label: "A", value: 1 }])).toBe(false);
  expect(funnelHasCompare([{ id: "a", label: "A", value: 1, compareValue: Number.NaN }])).toBe(
    true
  );
  expect(funnelHasCompare([{ id: "a", label: "A", value: 1, compareValue: 5 }])).toBe(true);

  // Max starts at 1 and includes finite compares; first value clamps to ≥0.
  expect(funnelMaxValue([])).toBe(1);
  expect(funnelMaxValue([{ id: "a", label: "A", value: 0.5 }])).toBe(1);
  expect(
    funnelMaxValue([
      { id: "a", label: "A", value: 100 },
      { id: "b", label: "B", value: 620 },
      { id: "c", label: "C", value: -50 },
      { id: "d", label: "D", value: Number.NaN },
    ])
  ).toBe(620);
  expect(
    funnelMaxValue([
      { id: "a", label: "A", value: 10, compareValue: 75 },
      { id: "b", label: "B", value: 20, compareValue: Number.NaN },
      { id: "c", label: "C", value: 30, compareValue: -5 },
    ])
  ).toBe(75);
  expect(funnelFirstValue([])).toBe(0);
  expect(funnelFirstValue(BASIC)).toBe(1000);
  expect(funnelFirstValue([{ id: "a", label: "A", value: -10 }])).toBe(0);
  expect(funnelFirstValue([{ id: "a", label: "A", value: Number.NaN }])).toBe(0);

  // Bar widths: 3% floor for positive values, 0% for zero/negative.
  expect(funnelBarWidthPct(0, 100)).toBe(0);
  expect(funnelBarWidthPct(-5, 100)).toBe(0);
  expect(funnelBarWidthPct(10, 1000)).toBe(3);
  expect(funnelBarWidthPct(1, 1000)).toBe(3);
  expect(funnelBarWidthPct(50, 100)).toBe(50);
  expect(funnelBarWidthPct(100, 100)).toBe(100);

  // Resolved stages: basic funnel (max 1000, first 1000).
  const stages = resolveFunnelStages(BASIC);
  expect(stages.map((s) => s.index)).toEqual([0, 1, 2, 3]);
  expect(stages[0]).toMatchObject({
    id: "visit",
    value: 1000,
    compare: null,
    stepRate: 1,
    overallRate: 1,
    widthPct: 100,
    comparePct: null,
    color: resolveChartColor(0),
    compareColor: resolveChartColor(1),
  });
  expect(stages[1]).toMatchObject({
    id: "signup",
    value: 620,
    detail: "step 2",
    stepRate: 0.62,
    overallRate: 0.62,
    widthPct: 62,
    comparePct: null,
    color: resolveChartColor(1),
  });
  expect(stages[2]).toMatchObject({ value: 310, stepRate: 0.5, overallRate: 0.31, widthPct: 31 });
  expect(stages[3]).toMatchObject({ value: 124, widthPct: 12.4 });
  expect(near(stages[3]!.stepRate, 0.4)).toBe(true);
  expect(near(stages[3]!.overallRate, 0.124)).toBe(true);
  expect(stages[3]!.color).toBe(resolveChartColor(3));
  expect(stages[0]!.detail).toBe("");
  expect(stages[3]!.compare).toBeNull();

  // Comparison funnel: max 500, compare widths 80/52, stage colorVar override.
  const compared = resolveFunnelStages(COMPARE);
  expect(compared[0]).toMatchObject({
    value: 500,
    compare: 400,
    widthPct: 100,
    comparePct: 80,
    color: resolveChartColor(0, "tone-chart-5"),
    compareColor: resolveChartColor(1),
  });
  expect(compared[1]).toMatchObject({
    value: 220,
    compare: 260,
    widthPct: 44,
    comparePct: 52,
    color: resolveChartColor(1),
  });
  expect(compared[2]).toMatchObject({ value: 60, compare: null, widthPct: 12, comparePct: null });
  expect(near(compared[1]!.stepRate, 220 / 500)).toBe(true);
  expect(near(compared[2]!.stepRate, 60 / 220)).toBe(true);

  // Edge cases: zero/negative/NaN values, zero first, compare 0 and NaN, growth >100%.
  const edge = resolveFunnelStages([
    { id: "zero", label: "Zero", value: 0 },
    { id: "neg", label: "Neg", value: -5, compareValue: Number.NaN },
    { id: "nan", label: "NaN", value: Number.NaN },
    { id: "mid", label: "Mid", value: 80, compareValue: 0 },
    { id: "grow", label: "Grow", value: 160, compareValue: 200 },
  ]);
  expect(funnelMaxValue([
    { id: "zero", label: "Zero", value: 0 },
    { id: "neg", label: "Neg", value: -5, compareValue: Number.NaN },
    { id: "nan", label: "NaN", value: Number.NaN },
    { id: "mid", label: "Mid", value: 80, compareValue: 0 },
    { id: "grow", label: "Grow", value: 160, compareValue: 200 },
  ])).toBe(200);
  expect(edge[0]).toMatchObject({ value: 0, overallRate: 0, stepRate: 1, widthPct: 0 });
  expect(edge[1]).toMatchObject({ value: 0, compare: null, comparePct: null, stepRate: 0 });
  expect(edge[2]).toMatchObject({ value: 0, overallRate: 0, stepRate: 0, widthPct: 0 });
  expect(edge[3]).toMatchObject({ value: 80, compare: 0, comparePct: 0, widthPct: 40, stepRate: 0 });
  expect(edge[4]).toMatchObject({
    value: 160,
    compare: 200,
    comparePct: 100,
    widthPct: 80,
    stepRate: 2,
  });
  expect(edge.every((s) => s.overallRate === 0)).toBe(true);

  // Percent formatting: 0 decimals at 100%, 1 decimal otherwise (including small values).
  expect(funnelPercentDecimals(1)).toBe(0);
  expect(funnelPercentDecimals(0.62)).toBe(1);
  expect(funnelPercentDecimals(0.05)).toBe(1);
  expect(funnelPercentDecimals(0)).toBe(1);
  expect(funnelPercentDecimals(2)).toBe(1);
  expect(formatFunnelPercent(1)).toBe("100%");
  expect(formatFunnelPercent(0.62)).toBe("62.0%");
  expect(formatFunnelPercent(0.124)).toBe("12.4%");
  expect(formatFunnelPercent(0.05)).toBe("5.0%");
  expect(formatFunnelPercent(0)).toBe("0.0%");
  expect(formatFunnelPercent(2)).toBe("200.0%");
  expect(formatFunnelPercent(0.1)).toBe("10.0%");
  expect(formatFunnelPercent(0.62, "zh")).toBe("62.0%");

  // Value formatting.
  expect(formatFunnelValue(1234)).toBe("1,234");
  expect(formatFunnelValue(1234, undefined, "en")).toBe("1,234");
  expect(formatFunnelValue(40, (v) => `$${v}k`)).toBe("$40k");

  // Copy: en/zh defaults.
  expect(resolveFunnelChartCopy("en")).toEqual({
    ariaLabel: "Conversion funnel chart",
    emptyText: "No data",
    current: "Current",
    comparison: "Comparison",
    vs: "vs",
    stepRetention: "Step retention",
  });
  expect(resolveFunnelChartCopy(undefined).current).toBe("Current");
  expect(resolveFunnelChartCopy("zh")).toEqual({
    ariaLabel: "转化漏斗图",
    emptyText: "暂无数据",
    current: "当前周期",
    comparison: "对比基线",
    vs: "对比",
    stepRetention: "步间留存",
  });
  expect(resolveFunnelChartCopy("zh-CN").vs).toBe("对比");

  // Look: resolved getters, dimming, labels, widths and empty copy.
  const look = funnelChartLook({
    stages: () => COMPARE,
    locale: () => "en",
    valueFormatter: () => (v: number) => `$${v}`,
    hoveredId: () => "b",
    clickable: () => true,
  });
  expect(look.isEmpty()).toBe(false);
  expect(look.hasCompare()).toBe(true);
  expect(look.stageList().length).toBe(3);
  expect(look.formatValue(500)).toBe("$500");
  expect(look.formatPercent(0.44)).toBe("44.0%");
  expect(look.isDimmed(0)).toBe(true);
  expect(look.isDimmed(1)).toBe(false);
  expect(look.isDimmed(2)).toBe(true);
  expect(look.bodyStyle(0).opacity).toBe(0.52);
  expect(look.bodyStyle(1).opacity).toBe(1);
  expect(look.bodyStyle(1).cursor).toBe("pointer");
  expect(look.barStyle(0).width).toBe("100%");
  expect(look.barStyle(1).width).toBe("44%");
  expect(look.barStyle(1).backgroundColor).toBe(resolveChartColor(1));
  expect(look.compareBarStyle(0).width).toBe("80%");
  expect(look.compareBarStyle(0).backgroundColor).toBe(resolveChartColor(1));
  expect(look.legend()).toMatchObject({
    primaryLabel: "Current",
    compareLabel: "Comparison",
    primaryColor: resolveChartColor(0),
    compareColor: resolveChartColor(1),
  });

  const custom = funnelChartLook({
    stages: () => [{ id: "x", label: "X", value: 1 }],
    primaryLabel: () => "This week",
    compareLabel: () => "Last week",
    showStepRates: () => false,
    showOverallRates: () => false,
    hoveredId: () => null,
    locale: () => "zh",
  });
  expect(custom.legend().primaryLabel).toBe("This week");
  expect(custom.legend().compareLabel).toBe("Last week");
  expect(custom.showStepRates()).toBe(false);
  expect(custom.showOverallRates()).toBe(false);
  expect(custom.hasCompare()).toBe(false);
  expect(custom.isDimmed(0)).toBe(false);
  expect(custom.bodyStyle(0).cursor).toBeUndefined();
  expect(custom.ariaLabel()).toBe("转化漏斗图");

  const emptyLook = funnelChartLook({ stages: () => [], locale: () => "en" });
  expect(emptyLook.isEmpty()).toBe(true);
  expect(emptyLook.emptyText()).toBe("No data");
  expect(emptyLook.ariaLabel()).toBe("Conversion funnel chart");
  const customEmpty = funnelChartLook({
    stages: () => [],
    ariaLabel: () => "Custom funnel",
    emptyLabel: () => "Nothing yet",
    locale: () => "zh",
  });
  expect(customEmpty.emptyText()).toBe("Nothing yet");
  expect(customEmpty.ariaLabel()).toBe("Custom funnel");
});

test("ToneFunnelChart renders stages, rates, tracks, legend, custom labels, formatting, zh and empty states", async () => {
  const app = await open("./entries/funnel-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 1500,
    platform: "linux",
  });
  await app.waitFor("id:fn-basic-body-0", { timeout: 3000 });
  await app.wait(200);

  // Basic funnel: region, no legend, stage texts, badges, step rows.
  const basicRoot = app.layout("id:fn-basic")!;
  expect(basicRoot.width).toBe(430);
  expect(app.accessibility("id:fn-basic")!.role).toBe("region");
  expect(app.accessibility("id:fn-basic")!.label).toBe("Conversion funnel chart");
  expect(app.shows("id:fn-basic-legend")).toBe(false);
  expect(app.shows("id:fn-basic-legend-primary-label")).toBe(false);
  expect(app.texts("id:fn-basic-index-0")).toEqual(["01"]);
  expect(app.texts("id:fn-basic-index-3")).toEqual(["04"]);
  expect(app.texts("id:fn-basic-label-0")).toEqual(["Visited"]);
  expect(app.texts("id:fn-basic-label-1")).toEqual(["Signed up"]);
  expect(app.texts("id:fn-basic-detail-1")).toEqual(["step 2"]);
  expect(app.shows("id:fn-basic-detail-0")).toBe(false);
  expect(app.texts("id:fn-basic-value-0")).toEqual(["1,000"]);
  expect(app.texts("id:fn-basic-value-1")).toEqual(["620"]);
  expect(app.texts("id:fn-basic-value-3")).toEqual(["124"]);
  expect(app.shows("id:fn-basic-compare-0")).toBe(false);
  expect(app.texts("id:fn-basic-overall-text-0")).toEqual(["100%"]);
  expect(app.texts("id:fn-basic-overall-text-1")).toEqual(["62.0%"]);
  expect(app.texts("id:fn-basic-overall-text-2")).toEqual(["31.0%"]);
  expect(app.texts("id:fn-basic-overall-text-3")).toEqual(["12.4%"]);
  expect(app.shows("id:fn-basic-step-0")).toBe(false);
  expect(app.texts("id:fn-basic-step-icon-1")).toEqual(["↓"]);
  expect(app.texts("id:fn-basic-step-label-1")).toEqual(["Step retention"]);
  expect(app.texts("id:fn-basic-step-rate-1")).toEqual(["62.0%"]);
  expect(app.texts("id:fn-basic-step-rate-2")).toEqual(["50.0%"]);
  expect(app.texts("id:fn-basic-step-rate-3")).toEqual(["40.0%"]);
  expect(app.accessibility("id:fn-basic-body-0")!.role).toBe("button");

  // Layout: 8pt padded body, 24pt primary track spanning 414pt, percent bars.
  const body0 = app.layout("id:fn-basic-body-0")!;
  expect(body0.width).toBe(430);
  expect(body0.height).toBe(70);
  const track0 = app.layout("id:fn-basic-track-0")!;
  expect(track0.width).toBe(414);
  expect(track0.height).toBe(24);
  expect(Math.round(track0.x - body0.x)).toBe(8);
  expect(Math.round(track0.y - body0.y)).toBe(38);
  const bar0 = app.layout("id:fn-basic-bar-0")!;
  expect(bar0.height).toBe(24);
  expect(closeTo(bar0.width, 414)).toBe(true);
  expect(Math.round(bar0.x - track0.x)).toBe(0);
  expect(closeTo(app.layout("id:fn-basic-bar-1")!.width, 414 * 0.62)).toBe(true);
  expect(closeTo(app.layout("id:fn-basic-bar-2")!.width, 414 * 0.31)).toBe(true);
  expect(closeTo(app.layout("id:fn-basic-bar-3")!.width, 414 * 0.124)).toBe(true);
  // Chart colour cycle on the bars (light tokens).
  expect(app.viewStyle("id:fn-basic-bar-0")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:fn-basic-bar-1")!.backgroundColor).toBe("#52525bff");
  expect(app.viewStyle("id:fn-basic-bar-2")!.backgroundColor).toBe("#8c8c91ff");
  expect(app.viewStyle("id:fn-basic-bar-3")!.backgroundColor).toBe("#e54d2eff");
  // Track base uses surface-muted; bars rounded to radii.md (10).
  expect(app.viewStyle("id:fn-basic-track-0")!.backgroundColor).toBe("#09090b0b");
  expect(app.viewStyle("id:fn-basic-track-0")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.viewStyle("id:fn-basic-bar-0")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.viewStyle("id:fn-basic-body-0")!.cornerRadii).toEqual([16, 16, 16, 16]);

  // Comparison: legend dots/labels, colorVar override, compare tracks and texts.
  expect(app.shows("id:fn-compare-legend")).toBe(true);
  expect(app.texts("id:fn-compare-legend-primary-label")).toEqual(["Current"]);
  expect(app.texts("id:fn-compare-legend-compare-label")).toEqual(["Comparison"]);
  const pdot = app.layout("id:fn-compare-legend-primary-dot")!;
  expect(pdot.width).toBe(8);
  expect(pdot.height).toBe(8);
  expect(app.viewStyle("id:fn-compare-legend-primary-dot")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:fn-compare-legend-primary-dot")!.cornerRadii).toEqual([2, 2, 2, 2]);
  expect(app.viewStyle("id:fn-compare-legend-compare-dot")!.backgroundColor).toBe("#52525bff");
  expect(app.texts("id:fn-compare-compare-0")).toEqual(["vs 400"]);
  expect(app.texts("id:fn-compare-compare-1")).toEqual(["vs 260"]);
  expect(app.shows("id:fn-compare-compare-2")).toBe(false);
  expect(app.texts("id:fn-compare-detail-0")).toEqual(["all users"]);
  expect(app.texts("id:fn-compare-overall-text-0")).toEqual(["100%"]);
  expect(app.texts("id:fn-compare-overall-text-1")).toEqual(["44.0%"]);
  expect(app.texts("id:fn-compare-overall-text-2")).toEqual(["12.0%"]);
  expect(app.texts("id:fn-compare-step-rate-1")).toEqual(["44.0%"]);
  expect(app.texts("id:fn-compare-step-rate-2")).toEqual(["27.3%"]);
  expect(app.viewStyle("id:fn-compare-bar-0")!.backgroundColor).toBe("#29a383ff");
  expect(app.viewStyle("id:fn-compare-bar-1")!.backgroundColor).toBe("#52525bff");
  expect(app.viewStyle("id:fn-compare-bar-2")!.backgroundColor).toBe("#8c8c91ff");
  expect(closeTo(app.layout("id:fn-compare-bar-1")!.width, 414 * 0.44)).toBe(true);
  expect(closeTo(app.layout("id:fn-compare-bar-2")!.width, 414 * 0.12)).toBe(true);
  // Compare tracks: 8pt pills with chart-2 bars at 80% / 52%; none on the last stage.
  const ctrack0 = app.layout("id:fn-compare-compare-track-0")!;
  expect(ctrack0.height).toBe(8);
  expect(ctrack0.width).toBe(414);
  expect(app.layout("id:fn-compare-compare-bar-0")!.height).toBe(8);
  expect(closeTo(app.layout("id:fn-compare-compare-bar-0")!.width, 414 * 0.8)).toBe(true);
  expect(closeTo(app.layout("id:fn-compare-compare-bar-1")!.width, 414 * 0.52)).toBe(true);
  expect(app.viewStyle("id:fn-compare-compare-bar-0")!.backgroundColor).toBe("#52525bff");
  expect(app.shows("id:fn-compare-compare-track-2")).toBe(false);
  expect(app.shows("id:fn-compare-compare-bar-2")).toBe(false);
  // Compare track sits 4pt below the primary track inside the body.
  const track0c = app.layout("id:fn-compare-track-0")!;
  expect(Math.round(ctrack0.y - track0c.y)).toBe(28);

  // Custom labels + rates off: labels applied, no step rows or badges, static rows.
  expect(app.texts("id:fn-custom-labels-legend-primary-label")).toEqual(["This week"]);
  expect(app.texts("id:fn-custom-labels-legend-compare-label")).toEqual(["Last week"]);
  expect(app.texts("id:fn-custom-labels-compare-0")).toEqual(["vs 30"]);
  expect(app.texts("id:fn-custom-labels-compare-1")).toEqual(["vs 10"]);
  expect(app.shows("id:fn-custom-labels-step-1")).toBe(false);
  expect(app.shows("id:fn-custom-labels-overall-0")).toBe(false);
  expect(app.shows("id:fn-custom-labels-overall-1")).toBe(false);
  expect(app.texts("id:fn-custom-labels-value-0")).toEqual(["50"]);
  expect(closeTo(app.layout("id:fn-custom-labels-bar-1")!.width, 414 * 0.4)).toBe(true);
  expect(app.accessibility("id:fn-custom-labels-body-0")!.role).not.toBe("button");

  // Value formatter and percentages for a 50% second stage.
  expect(app.texts("id:fn-fmt-value-0")).toEqual(["$40k"]);
  expect(app.texts("id:fn-fmt-value-1")).toEqual(["$20k"]);
  expect(app.shows("id:fn-fmt-compare-0")).toBe(false);
  expect(app.texts("id:fn-fmt-step-rate-1")).toEqual(["50.0%"]);
  expect(app.texts("id:fn-fmt-overall-text-1")).toEqual(["50.0%"]);
  expect(closeTo(app.layout("id:fn-fmt-bar-1")!.width, 414 * 0.5)).toBe(true);
  expect(app.accessibility("id:fn-fmt-body-0")!.role).not.toBe("button");

  // Chinese copy: region label, legend, vs prefix, step label and rates.
  expect(app.accessibility("id:fn-zh")!.role).toBe("region");
  expect(app.accessibility("id:fn-zh")!.label).toBe("转化漏斗图");
  expect(app.texts("id:fn-zh-legend-primary-label")).toEqual(["当前周期"]);
  expect(app.texts("id:fn-zh-legend-compare-label")).toEqual(["对比基线"]);
  expect(app.texts("id:fn-zh-compare-0")).toEqual(["对比 30"]);
  expect(app.texts("id:fn-zh-step-label-1")).toEqual(["步间留存"]);
  expect(app.texts("id:fn-zh-step-rate-1")).toEqual(["45.0%"]);
  expect(app.texts("id:fn-zh-overall-text-0")).toEqual(["100%"]);
  expect(app.texts("id:fn-zh-overall-text-1")).toEqual(["45.0%"]);
  expect(app.texts("id:fn-zh-value-0")).toEqual(["100"]);
  expect(app.texts("id:fn-zh-value-1")).toEqual(["45"]);

  // 3% floor and >100% step rate.
  expect(closeTo(app.layout("id:fn-floor-bar-0")!.width, 414 * (1000 / 1500))).toBe(true);
  expect(closeTo(app.layout("id:fn-floor-bar-1")!.width, 414 * 0.03)).toBe(true);
  expect(closeTo(app.layout("id:fn-floor-bar-2")!.width, 414)).toBe(true);
  expect(app.texts("id:fn-floor-step-rate-1")).toEqual(["1.0%"]);
  expect(app.texts("id:fn-floor-step-rate-2")).toEqual(["15,000.0%"]);
  expect(app.texts("id:fn-floor-overall-text-2")).toEqual(["150.0%"]);

  // Empty states: 140pt subtle box, image role, en/zh/custom copy.
  expect(app.shows("id:fn-empty-body-0")).toBe(false);
  expect(app.texts("id:fn-empty-empty-text")).toEqual(["No data"]);
  const empty = app.layout("id:fn-empty-empty")!;
  expect(empty.width).toBe(430);
  expect(empty.height).toBe(140);
  expect(app.accessibility("id:fn-empty-empty")!.role).toBe("image");
  expect(app.accessibility("id:fn-empty-empty")!.label).toBe("Conversion funnel chart");
  const emptyStyle = app.viewStyle("id:fn-empty-empty")!;
  expect(emptyStyle.backgroundColor).toBe("#fafafaff");
  expect(emptyStyle.borderColors![0]).toBe("#e8e8ebff");
  expect(emptyStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(emptyStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.texts("id:fn-empty-zh-empty-text")).toEqual(["暂无数据"]);
  expect(app.accessibility("id:fn-empty-zh-empty")!.label).toBe("转化漏斗图");
  expect(app.texts("id:fn-empty-custom-empty-text")).toEqual(["Nothing yet"]);
  expect(app.accessibility("id:fn-empty-custom-empty")!.label).toBe("Custom funnel");
});

test("ToneFunnelChart hover dimming, pointer clicks and keyboard focus activation", async () => {
  const app = await open("./entries/funnel-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 1500,
    platform: "linux",
  });
  await app.waitFor("id:fn-basic-body-0", { timeout: 3000 });
  await app.wait(200);

  const opacity = (id: string) =>
    Math.round((app.viewStyle(id)!.opacity ?? 1) * 100) / 100;

  // Hover stage 1 → it stays opaque, every other stage dims to 0.52.
  await app.hover("id:fn-basic-body-1");
  await app.waitUntil(() => opacity("id:fn-basic-body-0") === 0.52, { timeout: 3000 });
  expect(opacity("id:fn-basic-body-1")).toBe(1);
  expect(opacity("id:fn-basic-body-2")).toBe(0.52);
  expect(opacity("id:fn-basic-body-3")).toBe(0.52);

  // Moving to stage 3 moves the highlight.
  await app.hover("id:fn-basic-body-3");
  await app.waitUntil(() => opacity("id:fn-basic-body-3") === 1, { timeout: 3000 });
  expect(opacity("id:fn-basic-body-1")).toBe(0.52);
  expect(opacity("id:fn-basic-body-2")).toBe(0.52);

  // Leaving the chart root restores every stage.
  await app.hover("id:fn-title");
  await app.waitUntil(() => opacity("id:fn-basic-body-0") === 1, { timeout: 3000 });
  expect(opacity("id:fn-basic-body-1")).toBe(1);
  expect(opacity("id:fn-basic-body-3")).toBe(1);

  // Pointer press on clickable stages fires with the raw stage and index.
  await app.press("id:fn-basic-body-3");
  await app.waitUntil(
    () => (app.texts("id:fn-log")[0] ?? "").includes("basic:3:paid:Paid:124"),
    { timeout: 3000 }
  );
  await app.press("id:fn-compare-body-1");
  await app.waitUntil(
    () => (app.texts("id:fn-log")[0] ?? "").includes("compare:1:b:Intent:220"),
    { timeout: 3000 }
  );
  // Static stages (no onStageClick) do not log.
  const before = app.texts("id:fn-log")[0];
  await app.press("id:fn-fmt-body-0");
  await app.wait(100);
  expect(app.texts("id:fn-log")[0]).toBe(before);

  // Keyboard: fresh run; Tab enters the first clickable stage and highlights it.
  await app.hover("id:fn-title");
  const app2 = await open("./entries/funnel-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 1500,
    platform: "linux",
  });
  await app2.waitFor("id:fn-basic-body-0", { timeout: 3000 });
  await app2.wait(200);
  const opacity2 = (id: string) =>
    Math.round((app2.viewStyle(id)!.opacity ?? 1) * 100) / 100;

  await app2.keyboard.press("tab");
  await app2.waitUntil(() => opacity2("id:fn-basic-body-1") === 0.52, { timeout: 3000 });
  expect(opacity2("id:fn-basic-body-0")).toBe(1);
  await app2.keyboard.press("tab");
  await app2.waitUntil(() => opacity2("id:fn-basic-body-1") === 1, { timeout: 3000 });
  expect(opacity2("id:fn-basic-body-0")).toBe(0.52);

  // Enter activates the focused stage once; Space activates it again.
  await app2.keyboard.press("enter");
  await app2.waitUntil(
    () => (app2.texts("id:fn-log")[0] ?? "").includes("basic:1:signup:Signed up:620"),
    { timeout: 3000 }
  );
  await app2.keyboard.press("space");
  await app2.waitUntil(
    () => (app2.texts("id:fn-log")[0] ?? "").split("basic:1:signup:Signed up:620").length === 3,
    { timeout: 3000 }
  );
  await app2.keyboard.press("tab");
  await app2.waitUntil(() => opacity2("id:fn-basic-body-2") === 1, { timeout: 3000 });
  await app2.keyboard.press("enter");
  await app2.waitUntil(
    () => (app2.texts("id:fn-log")[0] ?? "").includes("basic:2:trial:Started trial:310"),
    { timeout: 3000 }
  );

  // Tab past the last basic stage clears its highlight and focuses the compare funnel.
  await app2.keyboard.press("tab");
  await app2.waitUntil(() => opacity2("id:fn-basic-body-3") === 1, { timeout: 3000 });
  expect(opacity2("id:fn-basic-body-2")).toBe(0.52);
  await app2.keyboard.press("tab");
  await app2.waitUntil(
    () =>
      opacity2("id:fn-compare-body-0") === 1 &&
      opacity2("id:fn-compare-body-1") === 0.52,
    { timeout: 3000 }
  );
  expect(opacity2("id:fn-basic-body-0")).toBe(1);
  expect(opacity2("id:fn-basic-body-1")).toBe(1);
  expect(opacity2("id:fn-basic-body-3")).toBe(1);
  await app2.keyboard.press("space");
  await app2.waitUntil(
    () => (app2.texts("id:fn-log")[0] ?? "").includes("compare:0:a:Awareness:500"),
    { timeout: 3000 }
  );
});

test("ToneFunnelChart dark scheme tokens, bar colours and dimmed state", async () => {
  const app = await open("./entries/funnel-chart.tsx", {
    colorScheme: "dark",
    width: 960,
    height: 1500,
    platform: "linux",
  });
  await app.waitFor("id:fn-basic-body-0", { timeout: 3000 });
  await app.wait(150);

  // Empty box dark tokens.
  const empty = app.viewStyle("id:fn-empty-empty")!;
  expect(empty.backgroundColor).toBe("#121213ff");
  expect(empty.borderColors![0]).toBe("#262629ff");
  expect(app.spanStyle("id:fn-empty-empty-text >> text:No data")!.color).toBe("#b4b4baff");

  // Dark chart palette on bars, compare bars and legend dots.
  expect(app.viewStyle("id:fn-basic-bar-0")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:fn-basic-bar-1")!.backgroundColor).toBe("#a1a1aaff");
  expect(app.viewStyle("id:fn-basic-bar-2")!.backgroundColor).toBe("#71717aff");
  expect(app.viewStyle("id:fn-compare-bar-0")!.backgroundColor).toBe("#29a383ff");
  expect(app.viewStyle("id:fn-compare-compare-bar-0")!.backgroundColor).toBe("#a1a1aaff");
  expect(app.viewStyle("id:fn-compare-legend-primary-dot")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:fn-compare-legend-compare-dot")!.backgroundColor).toBe("#a1a1aaff");

  // Text tokens: faint index/detail/compare/step label, muted empty, secondary badge/step rate.
  expect(app.spanStyle("id:fn-basic-index-0 >> text:01")!.color).toBe("#94949bff");
  expect(app.spanStyle("id:fn-basic-label-0 >> text:Visited")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:fn-basic-detail-1 >> text:step 2")!.color).toBe("#94949bff");
  expect(app.spanStyle("id:fn-basic-value-0 >> text:1,000")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:fn-compare-compare-0 >> text:vs 400")!.color).toBe("#94949bff");
  expect(app.spanStyle("id:fn-basic-overall-text-0 >> text:100%")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:fn-basic-step-label-1 >> text:Step retention")!.color).toBe("#94949bff");
  expect(app.spanStyle("id:fn-basic-step-rate-1 >> text:62.0%")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:fn-basic-step-icon-1 >> text:↓")!.color).toBe("#94949bff");
  expect(app.spanStyle("id:fn-compare-legend-primary-label >> text:Current")!.color).toBe(
    "#d4d4d8ff"
  );

  // Badge uses the dark subtle surface + border; track uses surface-muted.
  const badge = app.viewStyle("id:fn-basic-overall-0")!;
  expect(badge.backgroundColor).toBe("#121213ff");
  expect(badge.borderColors![0]).toBe("#262629ff");
  expect(badge.cornerRadii).toEqual([6, 6, 6, 6]);

  // Hover dimming uses the 0.52 opacity in dark mode too.
  await app.hover("id:fn-basic-body-2");
  await app.waitUntil(
    () => Math.round((app.viewStyle("id:fn-basic-body-0")!.opacity ?? 1) * 100) / 100 === 0.52,
    { timeout: 3000 }
  );
  expect(Math.round((app.viewStyle("id:fn-basic-body-2")!.opacity ?? 1) * 100) / 100).toBe(1);
});
