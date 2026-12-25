import { expect, open, test } from "nsh/test";
import {
  BAR_CHART_DEFAULT_HEIGHT,
  BAR_CHART_HORIZONTAL_MIN_HEIGHT,
  BAR_CHART_TIP_WIDTH,
  barChartGroupStart,
  barChartSlotStart,
  barChartValueToPos,
  computeBarChartLayout,
  computeBarStackLabels,
  computeBarTotal,
  drawBarChart,
  formatDefaultChartYTick,
  nextChartHoverIndex,
  resolveBarChartHeight,
  resolveBarHoverSlot,
} from "nsh-tone";

test("bar chart foundation: heights, stacked/normalized segments, totals, layout and slots", () => {
  // Height resolution: explicit wins; vertical 224; horizontal max(180, rows×40+40).
  expect(resolveBarChartHeight(undefined, "vertical", 4)).toBe(BAR_CHART_DEFAULT_HEIGHT);
  expect(resolveBarChartHeight(undefined, "horizontal", 4)).toBe(200);
  expect(resolveBarChartHeight(undefined, "horizontal", 2)).toBe(BAR_CHART_HORIZONTAL_MIN_HEIGHT);
  expect(resolveBarChartHeight(undefined, "horizontal", 10)).toBe(440);
  expect(resolveBarChartHeight(300, "vertical", 4)).toBe(300);
  expect(resolveBarChartHeight(Number.NaN, "vertical", 4)).toBe(224);
  expect(resolveBarChartHeight(-5, "horizontal", 4)).toBe(200);

  // Stacked segments: positives stack above 0, negatives below; last positive flag.
  const stacked = computeBarStackLabels(
    [
      { id: "a", label: "A", data: [10, -5, 20] },
      { id: "b", label: "B", data: [5, -3, 4] },
    ],
    3,
    false
  );
  expect(stacked[0]).toMatchObject({
    index: 0,
    posAcc: 15,
    negAcc: 0,
    catPosTotal: 15,
  });
  expect(stacked[0]!.segments).toEqual([
    { id: "a", raw: 10, plotVal: 10, from: 0, to: 10, isLastPositive: false },
    { id: "b", raw: 5, plotVal: 5, from: 10, to: 15, isLastPositive: true },
  ]);
  expect(stacked[1]!.segments).toEqual([
    { id: "a", raw: -5, plotVal: -5, from: 0, to: -5, isLastPositive: false },
    { id: "b", raw: -3, plotVal: -3, from: -5, to: -8, isLastPositive: false },
  ]);
  expect(stacked[1]).toMatchObject({ posAcc: 0, negAcc: -8 });
  expect(stacked[2]!.segments).toEqual([
    { id: "a", raw: 20, plotVal: 20, from: 0, to: 20, isLastPositive: false },
    { id: "b", raw: 4, plotVal: 4, from: 20, to: 24, isLastPositive: true },
  ]);

  // Normalized segments: positive shares of the label's positive total; zero/negative skipped.
  const norm = computeBarStackLabels(
    [
      { id: "cloud", label: "Cloud", data: [60, 72] },
      { id: "edge", label: "Edge", data: [30, 18] },
      { id: "other", label: "Other", data: [10, 10] },
    ],
    2,
    true
  );
  expect(norm[0]!.catPosTotal).toBe(100);
  expect(norm[0]!.segments).toEqual([
    { id: "cloud", raw: 60, plotVal: 60, from: 0, to: 60, isLastPositive: false },
    { id: "edge", raw: 30, plotVal: 30, from: 60, to: 90, isLastPositive: false },
    { id: "other", raw: 10, plotVal: 10, from: 90, to: 100, isLastPositive: true },
  ]);
  expect(norm[1]!.segments.map((s) => `${s?.id}:${s?.plotVal}:${s?.isLastPositive}`)).toEqual([
    "cloud:72:false",
    "edge:18:false",
    "other:10:true",
  ]);
  const zeroNorm = computeBarStackLabels(
    [
      { id: "a", label: "A", data: [0] },
      { id: "b", label: "B", data: [-5] },
    ],
    1,
    true
  );
  expect(zeroNorm[0]!.segments).toEqual([null, null]);
  expect(zeroNorm[0]!.catPosTotal).toBe(0);
  // Short series: missing values produce null segments and zero totals.
  const short = computeBarStackLabels([{ id: "a", label: "A", data: [1, 2] }], 3, false);
  expect(short[2]!.segments).toEqual([null]);
  expect(short[2]!.posAcc).toBe(0);

  // Stacked tooltip totals: raw sum or positive-only when normalized.
  const totalSeries = [
    { id: "a", label: "A", data: [10, -5] },
    { id: "b", label: "B", data: [5, 2] },
  ];
  expect(computeBarTotal(totalSeries, 0, false)).toBe(15);
  expect(computeBarTotal(totalSeries, 1, false)).toBe(-3);
  expect(computeBarTotal(totalSeries, 0, true)).toBe(15);
  expect(computeBarTotal(totalSeries, 1, true)).toBe(2);

  // Vertical layout: 430×224, 48/16/16/26 padding, 366×182 plot, 91.5 slots.
  const basic = computeBarChartLayout({
    width: 430,
    height: 224,
    labels: ["Q1", "Q2", "Q3", "Q4"],
    visible: [
      { id: "revenue", label: "Revenue", data: [120, 180, 150, 210] },
      { id: "cost", label: "Cost", data: [80, 110, 95, 130] },
    ],
    referenceLines: [{ value: 200 }],
    thresholdBands: [{ from: 100, to: 150 }],
  });
  expect(basic.horizontal).toBe(false);
  expect(basic.padLeft).toBe(48);
  expect(basic.padTop).toBe(16);
  expect(basic.padRight).toBe(16);
  expect(basic.padBottom).toBe(26);
  expect(basic.plotW).toBe(366);
  expect(basic.plotH).toBe(182);
  expect(basic.ticks).toEqual([0, 50, 100, 150, 200, 250]);
  expect(basic.minVal).toBe(0);
  expect(basic.maxVal).toBe(250);
  expect(basic.span).toBe(250);
  expect(basic.slotSize).toBe(91.5);
  expect(basic.barGap).toBe(3);
  expect(basic.barSize).toBe(32.25);
  expect(basic.groupSpan).toBe(67.5);
  expect(basic.labelStep).toBe(1);
  expect(basic.zeroPos).toBe(198);
  expect(basic.tickPositions.map((p) => Math.round(p * 10) / 10)).toEqual([
    198, 161.6, 125.2, 88.8, 52.4, 16,
  ]);
  expect(barChartValueToPos(basic, 0)).toBe(198);
  expect(barChartValueToPos(basic, 250)).toBe(16);
  expect(barChartSlotStart(basic, 2)).toBe(231);
  expect(barChartGroupStart(basic, 2)).toBe(231 + (91.5 - 67.5) / 2);

  // Stacked layout: 44pt bars (62% of slot clamped), normalized domain 0..100 with 25% ticks.
  const stackedLayout = computeBarChartLayout({
    width: 430,
    height: 224,
    labels: ["A", "B", "C"],
    visible: [
      { id: "core", label: "Core", data: [20, 35, 45] },
      { id: "edge", label: "Edge", data: [15, 25, 30] },
    ],
    stacked: true,
    referenceLines: [{ value: 50 }],
    thresholdBands: [{ from: 20, to: 60 }],
  });
  expect(stackedLayout.stacked).toBe(true);
  expect(stackedLayout.ticks).toEqual([0, 20, 40, 60, 80, 100]);
  expect(stackedLayout.slotSize).toBe(122);
  expect(stackedLayout.barSize).toBe(44);
  expect(stackedLayout.barGap).toBe(0);
  expect(stackedLayout.stackedLabels?.map((l) => l.posAcc)).toEqual([35, 60, 75]);
  const normLayout = computeBarChartLayout({
    width: 430,
    height: 224,
    labels: ["FY24", "FY25"],
    visible: [
      { id: "cloud", label: "Cloud", data: [60, 72] },
      { id: "edge", label: "Edge", data: [30, 18] },
      { id: "other", label: "Other", data: [10, 10] },
    ],
    normalized: true,
  });
  expect(normLayout.stacked).toBe(true);
  expect(normLayout.normalized).toBe(true);
  expect(normLayout.minVal).toBe(0);
  expect(normLayout.maxVal).toBe(100);
  expect(normLayout.ticks).toEqual([0, 25, 50, 75, 100]);
  expect(normLayout.slotSize).toBe(183);
  expect(normLayout.barSize).toBe(44);
  expect(normLayout.stackedLabels?.[0]!.segments.map((s) => s?.plotVal)).toEqual([60, 30, 10]);

  // Horizontal layout: 76pt label gutter, default height 200, 158pt plot, 39.5pt rows.
  const horiz = computeBarChartLayout({
    width: 430,
    labels: ["Search", "Billing", "Auth", "Gateway-Edge-01"],
    visible: [{ id: "p95", label: "P95", data: [120, 90, 60, 150] }],
    orientation: "horizontal",
  });
  expect(horiz.horizontal).toBe(true);
  expect(horiz.height).toBe(200);
  expect(horiz.padLeft).toBe(76);
  expect(horiz.padTop).toBe(16);
  expect(horiz.padBottom).toBe(26);
  expect(horiz.plotW).toBe(338);
  expect(horiz.plotH).toBe(158);
  expect(horiz.slotSize).toBe(39.5);
  expect(horiz.barSize).toBeCloseTo(25.28, 5);
  expect(horiz.ticks).toEqual([0, 50, 100, 150, 200]);
  expect(horiz.tickPositions).toEqual([76, 160.5, 245, 329.5, 414]);
  expect(horiz.zeroPos).toBe(76);
  expect(barChartValueToPos(horiz, 200)).toBe(414);

  // Bar domain rules: negative values pad 8% below, positive-only max.
  const neg = computeBarChartLayout({
    width: 430,
    height: 200,
    labels: ["A", "B", "C"],
    visible: [{ id: "delta", label: "Delta", data: [-40, 25, 60] }],
  });
  expect(neg.ticks).toEqual([-60, -40, -20, 0, 20, 40, 60, 80]);
  expect(neg.minVal).toBe(-60);
  expect(neg.maxVal).toBe(80);

  // Bar tick formatting uses ASCII minus; value formatter keeps U+2212.
  expect(formatDefaultChartYTick(-40, 140, true)).toBe("-40");
  expect(formatDefaultChartYTick(-2000, 4000, true)).toBe("-2K");
  expect(formatDefaultChartYTick(-40, 140, false)).toBe("−40");

  // Keyboard stepping adds ArrowDown/ArrowUp when verticalKeys is on.
  expect(nextChartHoverIndex(null, 4, "ArrowDown", true)).toBe(0);
  expect(nextChartHoverIndex(1, 4, "ArrowDown", true)).toBe(2);
  expect(nextChartHoverIndex(1, 4, "ArrowUp", true)).toBe(0);
  expect(nextChartHoverIndex(0, 4, "ArrowUp", true)).toBe(0);
  expect(nextChartHoverIndex(null, 4, "ArrowUp", true)).toBe(3);
  expect(nextChartHoverIndex(1, 4, "ArrowDown", false)).toBeUndefined();
  expect(nextChartHoverIndex(1, 4, "ArrowUp", false)).toBeUndefined();
  expect(nextChartHoverIndex(1, 4, "End", true)).toBe(3);

  // Slot resolution: slots cover the plot, ±12pt tolerance, clamp at edges.
  expect(resolveBarHoverSlot(0, 91.5, 4)).toBe(0);
  expect(resolveBarHoverSlot(91.4, 91.5, 4)).toBe(0);
  expect(resolveBarHoverSlot(91.5, 91.5, 4)).toBe(1);
  expect(resolveBarHoverSlot(365.9, 91.5, 4)).toBe(3);
  expect(resolveBarHoverSlot(378, 91.5, 4)).toBe(3);
  expect(resolveBarHoverSlot(378.1, 91.5, 4)).toBeNull();
  expect(resolveBarHoverSlot(-12, 91.5, 4)).toBe(0);
  expect(resolveBarHoverSlot(-12.1, 91.5, 4)).toBeNull();
  expect(resolveBarHoverSlot(10, 0, 4)).toBeNull();
  expect(resolveBarHoverSlot(10, 91.5, 0)).toBeNull();
});

test("drawBarChart paints bands, grid/zero, hover highlight, grouped/stacked bars, pills and reference lines", () => {
  const palette = {
    gridLine: "#cccccc",
    zeroLine: "#dddddd",
    surface: "#ffffff",
    hover: "#eeeeee",
    band: "#aaaaaa",
    referenceLine: "#bbbbbb",
  };
  const makeCx = () => {
    const calls: any[] = [];
    const cx: any = {
      fillStyle: "" as any,
      strokeStyle: "",
      lineWidth: 0,
      globalAlpha: 1,
      dash: [] as number[],
      save() {
        calls.push(["save"]);
      },
      restore() {
        calls.push(["restore", this.globalAlpha]);
      },
      beginPath() {},
      moveTo(x: number, y: number) {
        calls.push(["moveTo", x, y]);
      },
      lineTo(x: number, y: number) {
        calls.push(["lineTo", x, y]);
      },
      stroke() {
        calls.push(["stroke", this.strokeStyle, this.lineWidth, [...this.dash]]);
      },
      setLineDash(d: number[]) {
        this.dash = d;
      },
      roundRect(x: number, y: number, w: number, h: number, r: number) {
        calls.push(["roundRect", x, y, w, h, r]);
      },
      fillRect(x: number, y: number, w: number, h: number) {
        calls.push(["fillRect", x, y, w, h, this.fillStyle, this.globalAlpha]);
      },
      fill() {
        calls.push(["fill", this.fillStyle, this.globalAlpha]);
      },
    };
    return { cx, calls };
  };
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
  const expectNear = (actual: any[], expected: number[]) => {
    expect(actual.length).toBe(expected.length);
    actual.forEach((v, i) => expect(near(v, expected[i]!)).toBe(true));
  };

  // --- Vertical grouped bars with hover on Q2 ---
  const series = [
    { id: "revenue", label: "Revenue", data: [120, 180, 150, 210] },
    { id: "cost", label: "Cost", data: [80, 110, 95, 130] },
  ];
  const layout = computeBarChartLayout({
    width: 430,
    height: 224,
    labels: ["Q1", "Q2", "Q3", "Q4"],
    visible: series,
    referenceLines: [{ value: 200 }],
    thresholdBands: [{ from: 100, to: 150 }],
  });
  {
    const { cx, calls } = makeCx();
    drawBarChart(cx, {
      layout,
      series: [
        { ...series[0]!, color: "#111111" },
        { ...series[1]!, color: "#222222" },
      ],
      hoverIdx: 1,
      showGrid: true,
      showValues: false,
      referenceLines: [{ value: 200 }],
      thresholdBands: [{ from: 100, to: 150 }],
      palette,
    });
    expect(calls[0]).toEqual(["save"]);
    expect(calls.at(-1)).toEqual(["restore", 1]);
    const pos = (v: number) => barChartValueToPos(layout, v);
    // Band first.
    const band = calls[1];
    expect(band[0]).toBe("fillRect");
    expectNear([band[1], band[2], band[3], band[4]], [48, pos(150), 366, pos(100) - pos(150)]);
    expect(band[5]).toBe("rgba(170, 170, 170, 0.09)");
    // Six horizontal grid lines.
    const gridStrokes = calls.filter((c) => c[0] === "stroke" && c[1] === "#cccccc");
    expect(gridStrokes.length).toBe(6);
    const moveTos = calls.filter((c) => c[0] === "moveTo").slice(0, 6);
    expectNear(moveTos.map((c) => c[2]), layout.tickPositions);
    expect(moveTos.every((c) => c[1] === 48)).toBe(true);
    const lineTos = calls.filter((c) => c[0] === "lineTo").slice(0, 6);
    expect(lineTos.every((c) => c[1] === 414)).toBe(true);
    // Hover highlight: Q2 slot inset 2pt, radius 6.
    const r6 = calls.filter((c) => c[0] === "roundRect" && c[5] === 6);
    expect(r6.length).toBe(1);
    expectNear([r6[0][1], r6[0][2], r6[0][3], r6[0][4]], [48 + 91.5 + 2, 16, 91.5 - 4, 182]);
    // Grouped bars: 8 rects (4 categories × 2 series) radius 4; non-hovered slots dim to 0.42.
    const barRects = calls.filter((c) => c[0] === "roundRect" && c[5] === 4);
    expect(barRects.length).toBe(8);
    const g0 = barChartGroupStart(layout, 0);
    const g1 = barChartGroupStart(layout, 1);
    const g2 = barChartGroupStart(layout, 2);
    const g3 = barChartGroupStart(layout, 3);
    const nearRect = (rect: any[], x: number, y: number, w: number, h: number) => {
      expectNear([rect[1], rect[2], rect[3], rect[4]], [x, y, w, h]);
    };
    nearRect(barRects[0], g0, pos(120), 32.25, layout.zeroPos - pos(120));
    nearRect(barRects[1], g0 + 32.25 + 3, pos(80), 32.25, layout.zeroPos - pos(80));
    nearRect(barRects[2], g1, pos(180), 32.25, layout.zeroPos - pos(180));
    nearRect(barRects[3], g1 + 32.25 + 3, pos(110), 32.25, layout.zeroPos - pos(110));
    nearRect(barRects[4], g2, pos(150), 32.25, layout.zeroPos - pos(150));
    nearRect(barRects[5], g2 + 32.25 + 3, pos(95), 32.25, layout.zeroPos - pos(95));
    nearRect(barRects[6], g3, pos(210), 32.25, layout.zeroPos - pos(210));
    nearRect(barRects[7], g3 + 32.25 + 3, pos(130), 32.25, layout.zeroPos - pos(130));
    const fills = calls.filter((c) => c[0] === "fill");
    expect(fills.length).toBe(9); // hover + 8 bars
    expect(fills[0]).toEqual(["fill", "#eeeeee", 1]);
    expect(fills.slice(1).map((f) => `${f[1]}:${f[2]}`)).toEqual([
      "#111111:0.42",
      "#222222:0.42",
      "#111111:1",
      "#222222:1",
      "#111111:0.42",
      "#222222:0.42",
      "#111111:0.42",
      "#222222:0.42",
    ]);
    // Reference line over the bars.
    const refStroke = calls.find((c) => c[0] === "stroke" && c[1] === "#bbbbbb");
    expect(refStroke?.[2]).toBe(1.25);
    expect(refStroke?.[3]).toEqual([4, 3]);
    const refMove = calls[calls.indexOf(refStroke!) - 2];
    const refLine = calls[calls.indexOf(refStroke!) - 1];
    expect(refMove[0]).toBe("moveTo");
    expectNear([refMove[1], refMove[2]], [48, pos(200)]);
    expectNear([refLine[1], refLine[2]], [414, pos(200)]);
  }

  // --- Stacked normalized bars with pills + override band colour ---
  const normSeries = [
    { id: "cloud", label: "Cloud", data: [60, 72] },
    { id: "edge", label: "Edge", data: [30, 18] },
    { id: "other", label: "Other", data: [10, 10] },
  ];
  const normLayout = computeBarChartLayout({
    width: 430,
    height: 224,
    labels: ["FY24", "FY25"],
    visible: normSeries,
    normalized: true,
  });
  {
    const { cx, calls } = makeCx();
    drawBarChart(cx, {
      layout: normLayout,
      series: [
        { ...normSeries[0]!, color: "#111111" },
        { ...normSeries[1]!, color: "#222222" },
        { ...normSeries[2]!, color: "#333333" },
      ],
      hoverIdx: null,
      showGrid: false,
      showValues: true,
      thresholdBands: [{ from: 50, to: 75, colorVar: "custom" }],
      palette,
      resolveOverride: (v) => (v === "custom" ? "#336699" : "#000000"),
    });
    const pos = (v: number) => barChartValueToPos(normLayout, v);
    // No grid strokes when showGrid is off and domain does not cross zero.
    expect(calls.filter((c) => c[0] === "stroke").length).toBe(0);
    const band = calls.find((c) => c[0] === "fillRect");
    expectNear([band[1], band[2], band[3], band[4]], [48, pos(75), 366, pos(50) - pos(75)]);
    expect(band[5]).toBe("rgba(51, 102, 153, 0.09)");
    // 6 bars then 4 pills (square fills have radius 4 or 1.5; pills are 36×18 r4).
    const rects = calls.filter((c) => c[0] === "roundRect");
    expect(rects.length).toBe(10);
    const barRects = rects.slice(0, 6);
    expect(barRects.map((r) => r[5])).toEqual([1.5, 1.5, 4, 1.5, 1.5, 4]);
    const g0 = barChartGroupStart(normLayout, 0);
    const g1 = barChartGroupStart(normLayout, 1);
    expectNear([barRects[0][1], barRects[0][2], barRects[0][3], barRects[0][4]], [g0, pos(60), 44, pos(0) - pos(60)]);
    expectNear([barRects[1][1], barRects[1][2], barRects[1][3], barRects[1][4]], [g0, pos(90), 44, pos(60) - pos(90)]);
    expectNear([barRects[2][1], barRects[2][2], barRects[2][3], barRects[2][4]], [g0, pos(100), 44, pos(90) - pos(100)]);
    expectNear([barRects[3][1], barRects[3][2], barRects[3][3], barRects[3][4]], [g1, pos(72), 44, pos(0) - pos(72)]);
    expectNear([barRects[4][2], barRects[4][4]], [pos(90), pos(72) - pos(90)]);
    expectNear([barRects[5][2], barRects[5][4]], [pos(100), pos(90) - pos(100)]);
    const pills = rects.slice(6);
    pills.forEach((p) => {
      expect(p[3]).toBe(36);
      expect(p[4]).toBe(18);
      expect(p[5]).toBe(4);
    });
    // Pill centres: FY24 cloud/edge (10% other is too thin), FY25 cloud/edge.
    expectNear([pills[0][1], pills[0][2]], [g0 + 22 - 18, (pos(60) + pos(0)) / 2 - 9]);
    expectNear([pills[1][1], pills[1][2]], [g0 + 22 - 18, (pos(90) + pos(60)) / 2 - 9]);
    expectNear([pills[2][1], pills[2][2]], [g1 + 22 - 18, (pos(72) + pos(0)) / 2 - 9]);
    expectNear([pills[3][1], pills[3][2]], [g1 + 22 - 18, (pos(90) + pos(72)) / 2 - 9]);
    const fills = calls.filter((c) => c[0] === "fill");
    expect(fills.map((f) => f[1])).toEqual([
      "#111111",
      "#222222",
      "#333333",
      "#111111",
      "#222222",
      "#333333",
      "rgba(255, 255, 255, 0.86)",
      "rgba(255, 255, 255, 0.86)",
      "rgba(255, 255, 255, 0.86)",
      "rgba(255, 255, 255, 0.86)",
    ]);
  }

  // --- Horizontal bars: vertical grid, vertical band/reference lines, hover row ---
  const horiz = computeBarChartLayout({
    width: 430,
    labels: ["Search", "Billing", "Auth", "Gateway-Edge-01"],
    visible: [{ id: "p95", label: "P95", data: [120, 90, 60, 150] }],
    orientation: "horizontal",
    referenceLines: [{ value: 100 }],
    thresholdBands: [{ from: 50, to: 100 }],
  });
  {
    const { cx, calls } = makeCx();
    drawBarChart(cx, {
      layout: horiz,
      series: [{ id: "p95", label: "P95", data: [120, 90, 60, 150], color: "#111111" }],
      hoverIdx: 0,
      showGrid: true,
      showValues: false,
      referenceLines: [{ value: 100 }],
      thresholdBands: [{ from: 50, to: 100 }],
      palette,
    });
    const pos = (v: number) => barChartValueToPos(horiz, v);
    const band = calls.find((c) => c[0] === "fillRect");
    expectNear([band[1], band[2], band[3], band[4]], [pos(50), 16, pos(100) - pos(50), 158]);
    // Vertical grid lines at tick positions.
    const moveTos = calls.filter((c) => c[0] === "moveTo").slice(0, 5);
    expectNear(moveTos.map((c) => c[1]), horiz.tickPositions);
    expect(moveTos.every((c) => c[2] === 16)).toBe(true);
    const lineTos = calls.filter((c) => c[0] === "lineTo").slice(0, 5);
    expect(lineTos.every((c) => c[2] === 174)).toBe(true);
    // Hover row 0.
    const r6 = calls.find((c) => c[0] === "roundRect" && c[5] === 6);
    expectNear([r6[1], r6[2], r6[3], r6[4]], [76, 18, 338, 35.5]);
    // Bars: 4 horizontal rounded bars.
    const bars = calls.filter((c) => c[0] === "roundRect" && c[5] === 4);
    expect(bars.length).toBe(4);
    const g0 = barChartGroupStart(horiz, 0);
    const g1 = barChartGroupStart(horiz, 1);
    expectNear([bars[0][1], bars[0][2], bars[0][3], bars[0][4]], [76, g0, pos(120) - 76, 25.28]);
    expectNear([bars[1][1], bars[1][2], bars[1][3]], [76, g1, pos(90) - 76]);
    // Vertical reference line.
    const refStroke = calls.find((c) => c[0] === "stroke" && c[1] === "#bbbbbb");
    const refMove = calls[calls.indexOf(refStroke!) - 2];
    const refLine = calls[calls.indexOf(refStroke!) - 1];
    expectNear([refMove[1], refMove[2]], [pos(100), 16]);
    expectNear([refLine[1], refLine[2]], [pos(100), 174]);
    expect(refStroke[3]).toEqual([4, 3]);
  }

  // --- Negative domain: zero line uses the strong palette colour ---
  const negLayout = computeBarChartLayout({
    width: 430,
    height: 200,
    labels: ["A", "B", "C"],
    visible: [{ id: "delta", label: "Delta", data: [-40, 25, 60] }],
  });
  {
    const { cx, calls } = makeCx();
    drawBarChart(cx, {
      layout: negLayout,
      series: [{ id: "delta", label: "Delta", data: [-40, 25, 60], color: "#111111" }],
      hoverIdx: null,
      showGrid: true,
      showValues: false,
      palette,
    });
    const strokes = calls.filter((c) => c[0] === "stroke" && c[1] !== undefined);
    expect(strokes.filter((c) => c[1] === "#dddddd").length).toBe(1);
    expect(strokes.filter((c) => c[1] === "#cccccc").length).toBe(7);
    // Negative first bar grows downward from zero.
    const bars = calls.filter((c) => c[0] === "roundRect" && c[5] === 4);
    expect(bars.length).toBe(3);
    expect(near(bars[0][2], negLayout.zeroPos)).toBe(true);
    expect(near(bars[0][4], barChartValueToPos(negLayout, -40) - negLayout.zeroPos)).toBe(true);
    expect(near(bars[1][2], barChartValueToPos(negLayout, 25))).toBe(true);
    expect(near(bars[1][4] + bars[1][2], negLayout.zeroPos)).toBe(true);
    // Last bar is last positive segment (all bars have radius 4 here).
    expect(barChartSlotStart(negLayout, 1)).toBe(48 + 366 / 3);
  }
});

test("ToneBarChart renders layout, ticks, categories, values, legend and empty states", async () => {
  const app = await open("./entries/bar-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 2600,
    platform: "linux",
  });
  await app.waitFor("id:bc-basic-plot", { timeout: 3000 });
  await app.wait(200);

  // Basic: wrapper 430×224, plot overlay 366×182 inset 48/16.
  const wrap = app.layout("id:bc-basic-plot-wrap")!;
  expect(wrap.width).toBe(430);
  expect(wrap.height).toBe(224);
  const plot = app.layout("id:bc-basic-plot")!;
  expect(plot.x - wrap.x).toBe(48);
  expect(plot.y - wrap.y).toBe(16);
  expect(plot.width).toBe(366);
  expect(plot.height).toBe(182);
  expect(app.texts("id:bc-basic-tick-0")).toEqual(["0"]);
  expect(app.texts("id:bc-basic-tick-1")).toEqual(["50"]);
  expect(app.texts("id:bc-basic-tick-5")).toEqual(["250"]);
  expect(app.texts("id:bc-basic-category-0")).toEqual(["Q1"]);
  expect(app.texts("id:bc-basic-category-3")).toEqual(["Q4"]);
  expect(app.texts("id:bc-basic-band-label-0")).toEqual(["Band"]);
  expect(app.texts("id:bc-basic-ref-label-0")).toEqual(["Target"]);
  expect(app.shows("id:bc-basic-value-0-revenue")).toBe(false);

  // Legend chart: alpha/beta toggle buttons and 0..30 ticks.
  expect(app.texts("id:bc-legend-legend-alpha")).toEqual(["Alpha"]);
  expect(app.texts("id:bc-legend-legend-beta")).toEqual(["Beta"]);
  expect(app.texts("id:bc-legend-legend-alpha").length).toBe(1);
  expect(app.accessibility("id:bc-legend-legend-alpha")!.role).toBe("button");
  expect(app.accessibility("id:bc-legend-legend-alpha")!.label).toBe("Alpha");
  expect(app.accessibility("id:bc-legend-legend-alpha")!.pressed).toBe("true");
  expect(app.texts("id:bc-legend-tick-0")).toEqual(["0"]);
  expect(app.texts("id:bc-legend-tick-6")).toEqual(["30"]);

  // Stacked: totals 35/60/75, zh band/ref labels and 0..100 ticks.
  expect(app.texts("id:bc-stacked-tick-5")).toEqual(["100"]);
  expect(app.texts("id:bc-stacked-total-0")).toEqual(["35"]);
  expect(app.texts("id:bc-stacked-total-1")).toEqual(["60"]);
  expect(app.texts("id:bc-stacked-total-2")).toEqual(["75"]);
  expect(app.texts("id:bc-stacked-band-label-0")).toEqual(["目标带"]);
  expect(app.texts("id:bc-stacked-ref-label-0")).toEqual(["基线"]);
  expect(app.texts("id:bc-stacked-legend-core")).toEqual(["核心"]);
  expect(app.texts("id:bc-stacked-legend-edge")).toEqual(["边缘"]);

  // Normalized: percent ticks and pills only on segments tall enough (≥24pt).
  expect(app.texts("id:bc-norm-tick-0")).toEqual(["0%"]);
  expect(app.texts("id:bc-norm-tick-1")).toEqual(["25%"]);
  expect(app.texts("id:bc-norm-tick-2")).toEqual(["50%"]);
  expect(app.texts("id:bc-norm-tick-3")).toEqual(["75%"]);
  expect(app.texts("id:bc-norm-tick-4")).toEqual(["100%"]);
  expect(app.texts("id:bc-norm-pill-0-cloud")).toEqual(["60%"]);
  expect(app.texts("id:bc-norm-pill-0-edge")).toEqual(["30%"]);
  expect(app.shows("id:bc-norm-pill-0-other")).toBe(false);
  expect(app.texts("id:bc-norm-pill-1-cloud")).toEqual(["72%"]);
  expect(app.texts("id:bc-norm-pill-1-edge")).toEqual(["18%"]);
  expect(app.shows("id:bc-norm-pill-1-other")).toBe(false);
  expect(app.texts("id:bc-norm-legend-other")).toEqual(["Other"]);

  // Horizontal: default height 200, 76pt gutter, rows, truncated long label.
  const hWrap = app.layout("id:bc-horiz-plot-wrap")!;
  expect(hWrap.width).toBe(430);
  expect(hWrap.height).toBe(200);
  const hPlot = app.layout("id:bc-horiz-plot")!;
  expect(hPlot.x - hWrap.x).toBe(76);
  expect(hPlot.y - hWrap.y).toBe(16);
  expect(hPlot.width).toBe(338);
  expect(hPlot.height).toBe(158);
  expect(app.texts("id:bc-horiz-tick-0")).toEqual(["0"]);
  expect(app.texts("id:bc-horiz-tick-4")).toEqual(["200"]);
  expect(app.texts("id:bc-horiz-category-0")).toEqual(["Search"]);
  expect(app.texts("id:bc-horiz-category-2")).toEqual(["Auth"]);
  expect(app.texts("id:bc-horiz-category-3")).toEqual(["Gateway-E…"]);
  expect(app.texts("id:bc-horiz-value-0-p95")).toEqual(["120"]);
  expect(app.texts("id:bc-horiz-value-2-p95")).toEqual(["60"]);

  // Negative bars: ASCII minus ticks, U+2212 direct value labels.
  expect(app.texts("id:bc-neg-tick-0")).toEqual(["-60"]);
  expect(app.texts("id:bc-neg-tick-1")).toEqual(["-40"]);
  expect(app.texts("id:bc-neg-tick-3")).toEqual(["0"]);
  expect(app.texts("id:bc-neg-tick-7")).toEqual(["80"]);
  expect(app.texts("id:bc-neg-value-0-delta")).toEqual(["−40"]);
  expect(app.texts("id:bc-neg-value-1-delta")).toEqual(["25"]);
  expect(app.texts("id:bc-neg-value-2-delta")).toEqual(["60"]);

  // Accessibility: plot image label; legend toggle state.
  expect(app.accessibility("id:bc-basic-plot")!.role).toBe("image");
  expect(app.accessibility("id:bc-basic-plot")!.label).toBe("Basic bars");
  expect(app.accessibility("id:bc-norm-legend-cloud")!.pressed).toBe("true");

  // Empty states in zh/en/custom, 110pt box with subtle fill + border + 16pt radius.
  expect(app.texts("id:bc-empty-zh-empty-text")).toEqual(["暂无数据"]);
  expect(app.texts("id:bc-empty-en-empty-text")).toEqual(["No data"]);
  expect(app.texts("id:bc-empty-custom-empty-text")).toEqual(["Nothing yet"]);
  expect(app.layout("id:bc-empty-zh-empty")!.height).toBe(110);
  const emptyStyle = app.viewStyle("id:bc-empty-zh-empty")!;
  expect(emptyStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(emptyStyle.borderColors![0]).toBe("#e8e8ebff");
  expect(emptyStyle.backgroundColor).toBe("#fafafaff");
  expect(emptyStyle.cornerRadii).toEqual([16, 16, 16, 16]);

  // Grid-off and custom-radius charts render.
  expect(app.shows("id:bc-grid-off-plot")).toBe(true);
  expect(app.shows("id:bc-radius-plot")).toBe(true);
});

test("ToneBarChart keyboard stepping, activation, pointer tap and tooltip positioning", async () => {
  const app = await open("./entries/bar-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 2600,
    platform: "linux",
  });
  await app.waitFor("id:bc-basic-plot", { timeout: 3000 });
  await app.wait(150);

  // First Tab focuses the basic chart plot; focus selects the first category.
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:bc-basic-live")[0] === "Q1: Revenue 120, Cost 80", {
    timeout: 3000,
  });
  expect(app.shows("id:bc-basic-tooltip")).toBe(true);
  expect(app.texts("id:bc-basic-tooltip-label")).toEqual(["Q1"]);
  expect(app.texts("id:bc-basic-tooltip-value-revenue")).toEqual(["120"]);
  expect(app.texts("id:bc-basic-tooltip-value-cost")).toEqual(["80"]);
  expect(app.shows("id:bc-basic-tooltip-total")).toBe(false);
  expect(app.accessibility("id:bc-basic-plot")!.description).toBe("Q1: Revenue 120, Cost 80");

  // ArrowRight → Q2, tooltip right of the slot (197.25 → 197), 10pt down, 168 wide.
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:bc-basic-live")[0] === "Q2: Revenue 180, Cost 110", {
    timeout: 3000,
  });
  expect(app.texts("id:bc-basic-tooltip-label")).toEqual(["Q2"]);
  const wrap = app.layout("id:bc-basic-plot-wrap")!;
  let tip = app.layout("id:bc-basic-tooltip")!;
  expect(Math.round(tip.x - wrap.x)).toBe(197);
  expect(Math.round(tip.y - wrap.y)).toBe(10);
  expect(tip.width).toBe(168);

  // ArrowDown steps forward, ArrowUp back (bar vertical keys).
  await app.keyboard.press("down");
  await app.waitUntil(() => app.texts("id:bc-basic-live")[0] === "Q3: Revenue 150, Cost 95", {
    timeout: 3000,
  });
  expect(app.texts("id:bc-basic-tooltip-label")).toEqual(["Q3"]);
  await app.keyboard.press("up");
  await app.waitUntil(() => app.texts("id:bc-basic-live")[0] === "Q2: Revenue 180, Cost 110", {
    timeout: 3000,
  });
  await app.keyboard.press("left");
  await app.waitUntil(() => app.texts("id:bc-basic-live")[0] === "Q1: Revenue 120, Cost 80", {
    timeout: 3000,
  });
  await app.keyboard.press("left");
  await app.wait(80);
  expect(app.texts("id:bc-basic-live")[0]).toBe("Q1: Revenue 120, Cost 80");
  await app.keyboard.press("end");
  await app.waitUntil(() => app.texts("id:bc-basic-live")[0] === "Q4: Revenue 210, Cost 130", {
    timeout: 3000,
  });
  // Last category flips the tooltip to the left side (188.25 → 188).
  tip = app.layout("id:bc-basic-tooltip")!;
  expect(Math.round(tip.x - wrap.x)).toBe(188);

  // Escape hides the tooltip and clears the readout; Left from null picks the last.
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:bc-basic-tooltip"), { timeout: 3000 });
  expect(app.texts("id:bc-basic-live")[0] ?? "").toBe("");
  await app.keyboard.press("left");
  await app.waitUntil(() => app.texts("id:bc-basic-live")[0] === "Q4: Revenue 210, Cost 130", {
    timeout: 3000,
  });
  await app.keyboard.press("home");
  await app.waitUntil(() => app.texts("id:bc-basic-live")[0] === "Q1: Revenue 120, Cost 80", {
    timeout: 3000,
  });

  // Enter / Space activate the hovered category exactly once each.
  await app.keyboard.press("enter");
  await app.waitUntil(() => (app.texts("id:bc-log")[0] ?? "").includes("basic:0:Q1:"), {
    timeout: 3000,
  });
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:bc-basic-live")[0] === "Q2: Revenue 180, Cost 110", {
    timeout: 3000,
  });
  await app.keyboard.press("space");
  await app.waitUntil(() => (app.texts("id:bc-log")[0] ?? "").includes("basic:1:Q2:"), {
    timeout: 3000,
  });
  const keyLog = app.texts("id:bc-log")[0]!;
  expect(keyLog).toContain('basic:0:Q1:{"revenue":120,"cost":80}');
  expect(keyLog).toContain('basic:1:Q2:{"revenue":180,"cost":110}');
  expect((keyLog.match(/basic:0:Q1:/g) ?? []).length).toBe(1);
  expect((keyLog.match(/basic:1:Q2:/g) ?? []).length).toBe(1);

  // Pointer tap in Q3 (slot 91.5, centre 2.5×91.5 = 228.75) resolves exact index.
  await app.press("id:bc-basic-plot", { position: { x: 228.75, y: 80 } });
  await app.waitUntil(() => app.texts("id:bc-basic-live")[0] === "Q3: Revenue 150, Cost 95", {
    timeout: 3000,
  });
  expect(app.texts("id:bc-basic-tooltip-label")).toEqual(["Q3"]);
  const tapLog = app.texts("id:bc-log")[0]!;
  expect(tapLog).toContain('basic:2:Q3:{"revenue":150,"cost":95}');
  expect((tapLog.match(/basic:0:Q1:/g) ?? []).length).toBe(1);
  expect((tapLog.match(/basic:2:Q3:/g) ?? []).length).toBe(1);

  // Hover moves to the centre of the legend chart plot (slot 122 → Tue); leaving clears.
  await app.hover("id:bc-legend-plot");
  await app.waitUntil(() => app.texts("id:bc-legend-live")[0] === "Tue: Alpha 18, Beta 14", {
    timeout: 3000,
  });
  expect(app.texts("id:bc-legend-tooltip-label")).toEqual(["Tue"]);
  await app.hover("id:bc-log");
  await app.waitUntil(() => !app.shows("id:bc-legend-tooltip"), { timeout: 3000 });
  expect(app.texts("id:bc-legend-live")[0] ?? "").toBe("");

  // Stacked bars: hover C shows rows + 合计 total 75 and activates.
  await app.press("id:bc-stacked-plot", { position: { x: 305, y: 80 } });
  await app.waitUntil(() => app.texts("id:bc-stacked-live")[0] === "C: 核心 45, 边缘 30", {
    timeout: 3000,
  });
  expect(app.shows("id:bc-stacked-tooltip-total")).toBe(true);
  expect(app.texts("id:bc-stacked-tooltip-total-value")).toEqual(["75"]);
  expect(app.texts("id:bc-stacked-tooltip-label")).toEqual(["C"]);
  expect(app.texts("id:bc-log")[0]).toContain('stacked:2:C:{"core":45,"edge":30}');

  // Normalized: FY24 click logs raw values and shows the raw positive Total (100).
  await app.press("id:bc-norm-plot", { position: { x: 91.5, y: 80 } });
  await app.waitUntil(() => app.texts("id:bc-norm-live")[0] === "FY24: Cloud 60, Edge 30, Other 10", {
    timeout: 3000,
  });
  expect(app.shows("id:bc-norm-tooltip-total")).toBe(true);
  expect(app.texts("id:bc-norm-tooltip-total-value")).toEqual(["100"]);
  expect(app.texts("id:bc-log")[0]).toContain('norm:0:FY24:{"cloud":60,"edge":30,"other":10}');

  // Horizontal bars: rows resolve on local Y; tooltip top tracks the row, left clamps.
  await app.press("id:bc-horiz-plot", { position: { x: 100, y: 98.75 } });
  await app.waitUntil(() => app.texts("id:bc-horiz-live")[0] === "Auth: P95 60", { timeout: 3000 });
  expect(app.texts("id:bc-horiz-tooltip-label")).toEqual(["Auth"]);
  const hWrap = app.layout("id:bc-horiz-plot-wrap")!;
  const hTip = app.layout("id:bc-horiz-tooltip")!;
  expect(Math.round(hTip.x - hWrap.x)).toBe(254);
  expect(Math.round(hTip.y - hWrap.y)).toBe(95);
  expect(app.texts("id:bc-log")[0]).toContain('horiz:2:Auth:{"p95":60}');
  // Long horizontal label activates with its raw name in the payload.
  await app.press("id:bc-horiz-plot", { position: { x: 100, y: 138.25 } });
  await app.waitUntil(() => app.texts("id:bc-horiz-live")[0] === "Gateway-Edge-01: P95 150", {
    timeout: 3000,
  });
  expect(app.texts("id:bc-horiz-tooltip-label")).toEqual(["Gateway-Edge-01"]);
  const hWrap2 = app.layout("id:bc-horiz-plot-wrap")!;
  expect(Math.round(app.layout("id:bc-horiz-tooltip")!.y - hWrap2.y)).toBe(112);
  expect(app.texts("id:bc-log")[0]).toContain('horiz:3:Gateway-Edge-01:{"p95":150}');
});

test("ToneBarChart legend toggles visibility and keeps one series", async () => {
  const app = await open("./entries/bar-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 2600,
    platform: "linux",
  });
  await app.waitFor("id:bc-legend-legend-alpha", { timeout: 3000 });
  await app.wait(150);

  expect(app.accessibility("id:bc-legend-legend-alpha")!.pressed).toBe("true");
  expect(app.accessibility("id:bc-legend-legend-beta")!.pressed).toBe("true");
  await app.press("id:bc-legend-plot", { position: { x: 183, y: 80 } });
  await app.waitUntil(() => app.texts("id:bc-legend-live")[0] === "Tue: Alpha 18, Beta 14", {
    timeout: 3000,
  });

  // Hide Beta → row gone, single-series readout; Alpha stays.
  await app.press("id:bc-legend-legend-beta");
  await app.waitUntil(() => app.accessibility("id:bc-legend-legend-beta")!.pressed === "false", {
    timeout: 3000,
  });
  await app.press("id:bc-legend-plot", { position: { x: 183, y: 80 } });
  await app.waitUntil(() => app.texts("id:bc-legend-live")[0] === "Tue: Alpha 18", { timeout: 3000 });
  expect(app.shows("id:bc-legend-tooltip-row-beta")).toBe(false);
  expect(app.shows("id:bc-legend-tooltip-row-alpha")).toBe(true);
  expect(app.texts("id:bc-legend-tooltip-value-alpha")).toEqual(["18"]);

  // Hiding the last visible series is blocked.
  await app.press("id:bc-legend-legend-alpha");
  await app.wait(120);
  expect(app.accessibility("id:bc-legend-legend-alpha")!.pressed).toBe("true");

  // Show Beta again → both rows return.
  await app.press("id:bc-legend-legend-beta");
  await app.waitUntil(() => app.accessibility("id:bc-legend-legend-beta")!.pressed === "true", {
    timeout: 3000,
  });
  await app.press("id:bc-legend-plot", { position: { x: 183, y: 80 } });
  await app.waitUntil(() => app.texts("id:bc-legend-live")[0] === "Tue: Alpha 18, Beta 14", {
    timeout: 3000,
  });
  expect(app.shows("id:bc-legend-tooltip-row-beta")).toBe(true);
});

test("ToneChartSyncProvider syncs bar charts and honours controlled index", async () => {
  const app = await open("./entries/bar-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 2600,
    platform: "linux",
  });
  await app.waitFor("id:bc-sync-a-plot", { timeout: 3000 });
  await app.wait(150);

  // Uncontrolled sync pair: click chart A at index 3 (slot 73.2, centre 256.2).
  await app.press("id:bc-sync-a-plot", { position: { x: 256.2, y: 70 } });
  await app.waitUntil(
    () =>
      app.texts("id:bc-sync-a-live")[0] === "04: P95 54, P50 32" &&
      app.texts("id:bc-sync-b-live")[0] === "04: OPS 80",
    { timeout: 3000 }
  );
  expect(app.texts("id:bc-sync-a-tooltip-label")).toEqual(["04"]);
  expect(app.texts("id:bc-sync-b-tooltip-label")).toEqual(["04"]);
  expect(app.texts("id:bc-sync-b-tooltip-value-ops")).toEqual(["80"]);
  expect(app.texts("id:bc-sync-log")[0]).toBe('sync-a:3:04:{"p95":54,"p50":32}');

  // Click chart B at index 1 (109.8) syncs the other way.
  await app.press("id:bc-sync-b-plot", { position: { x: 109.8, y: 70 } });
  await app.waitUntil(
    () =>
      app.texts("id:bc-sync-a-live")[0] === "02: P95 70, P50 40" &&
      app.texts("id:bc-sync-b-live")[0] === "02: OPS 40",
    { timeout: 3000 }
  );
  expect(app.texts("id:bc-sync-a-tooltip-label")).toEqual(["02"]);
  expect(app.texts("id:bc-sync-log")[0]).toContain('sync-b:1:02:{"ops":40}');

  // Hovering the middle of chart B syncs both to index 2.
  await app.hover("id:bc-sync-b-plot");
  await app.waitUntil(
    () =>
      app.texts("id:bc-sync-a-live")[0] === "03: P95 62, P50 36" &&
      app.texts("id:bc-sync-b-live")[0] === "03: OPS 60",
    { timeout: 3000 }
  );
  await app.hover("id:bc-sync-log");
  await app.waitUntil(() => !app.shows("id:bc-sync-a-tooltip") && !app.shows("id:bc-sync-b-tooltip"), {
    timeout: 3000,
  });

  // Controlled pair: starts empty; Pin 04 sets index 3 on both charts.
  expect(app.texts("id:bc-ctl-a-live")[0] ?? "").toBe("");
  await app.press("id:bc-pin");
  await app.waitUntil(
    () =>
      app.texts("id:bc-ctl-a-live")[0] === "04: A 4" &&
      app.texts("id:bc-ctl-b-live")[0] === "04: B 40",
    { timeout: 3000 }
  );
  expect(app.texts("id:bc-ctl-a-tooltip-label")).toEqual(["04"]);
  expect(app.texts("id:bc-ctl-b-tooltip-value-b")).toEqual(["40"]);

  // Reset clears both readouts and tooltips.
  await app.press("id:bc-reset");
  await app.waitUntil(
    () => (app.texts("id:bc-ctl-a-live")[0] ?? "") === "" && !app.shows("id:bc-ctl-a-tooltip"),
    { timeout: 3000 }
  );
  expect(app.texts("id:bc-ctl-b-live")[0] ?? "").toBe("");

  // Chart A click updates the controlled index (index 2 at x=183).
  await app.press("id:bc-ctl-a-plot", { position: { x: 183, y: 60 } });
  await app.waitUntil(
    () =>
      app.texts("id:bc-ctl-a-live")[0] === "03: A 3" &&
      app.texts("id:bc-ctl-b-live")[0] === "03: B 30",
    { timeout: 3000 }
  );
  expect(app.texts("id:bc-ctl-log")[0]).toBe('ctl-a:2:03:{"a":3}');
  await app.press("id:bc-reset");
  await app.waitUntil(() => (app.texts("id:bc-ctl-a-live")[0] ?? "") === "", { timeout: 3000 });
  // Chart B click syncs (index 4 at x=329.4).
  await app.press("id:bc-ctl-b-plot", { position: { x: 329.4, y: 60 } });
  await app.waitUntil(
    () =>
      app.texts("id:bc-ctl-a-live")[0] === "05: A 5" &&
      app.texts("id:bc-ctl-b-live")[0] === "05: B 50",
    { timeout: 3000 }
  );
  expect(app.texts("id:bc-ctl-log")[0]).toContain('ctl-b:4:05:{"b":50}');
});

test("ToneBarChart dark scheme tokens and state styling", async () => {
  const app = await open("./entries/bar-chart.tsx", {
    colorScheme: "dark",
    width: 960,
    height: 2600,
    platform: "linux",
  });
  await app.waitFor("id:bc-basic-plot", { timeout: 3000 });
  await app.wait(150);

  const empty = app.viewStyle("id:bc-empty-zh-empty")!;
  expect(empty.backgroundColor).toBe("#121213ff");
  expect(empty.borderColors![0]).toBe("#262629ff");
  expect(app.spanStyle("id:bc-basic-tick-0 >> text:0")!.color).toBe("#94949bff");
  expect(app.spanStyle("id:bc-basic-category-0 >> text:Q1")!.color).toBe("#94949bff");
  expect(app.spanStyle("id:bc-neg-value-0-delta >> text:−40")!.color).toBe("#d4d4d8ff");

  // Active category turns ink + 600 in dark mode; tooltip works.
  await app.press("id:bc-basic-plot", { position: { x: 228.75, y: 80 } });
  await app.waitUntil(() => app.texts("id:bc-basic-live")[0] === "Q3: Revenue 150, Cost 95", {
    timeout: 3000,
  });
  expect(app.spanStyle("id:bc-basic-category-2 >> text:Q3")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:bc-basic-category-2 >> text:Q3")!.fontWeight).toBe(600);
  expect(app.spanStyle("id:bc-basic-category-0 >> text:Q1")!.fontWeight).toBe(400);

  // Horizontal dark: value labels use dark secondary ink and activate.
  expect(app.spanStyle("id:bc-horiz-value-2-p95 >> text:60")!.color).toBe("#d4d4d8ff");
  await app.press("id:bc-horiz-plot", { position: { x: 100, y: 98.75 } });
  await app.waitUntil(() => app.texts("id:bc-horiz-live")[0] === "Auth: P95 60", { timeout: 3000 });
  expect(app.texts("id:bc-stacked-legend-core")).toEqual(["核心"]);
});
