import { expect, open, test } from "nsh/test";
import {
  buildChartBaselineAreaPath,
  buildChartCurvePath,
  buildChartPointClickPayload,
  buildChartReadout,
  buildChartStackAreaPath,
  chartLabelStep,
  chartTickStep,
  computeLineAreaChartLayout,
  drawLineAreaChart,
  lineAreaChartY,
  chartTooltipMetrics,
  chartXLabelAlign,
  chartXLabelVisible,
  clampChartTipLeft,
  computeChartDomain,
  computeChartStackBounds,
  defaultChartValueFormatter,
  formatDefaultChartYTick,
  nextChartHoverIndex,
  niceChartScale,
  resolveChartCopy,
  resolveChartCurve,
  resolveChartHoverIndex,
  toggleChartSeriesVisibility,
} from "nsh-tone";

test("chart foundation: scales, ticks, curves, areas, hover and legend helpers", () => {
  // Locale copy.
  expect(resolveChartCopy("en")).toEqual({ noData: "No data", total: "Total" });
  expect(resolveChartCopy("zh")).toEqual({ noData: "暂无数据", total: "合计" });
  expect(resolveChartCopy("zh-TW")).toEqual({ noData: "暂无数据", total: "合计" });

  // Curve resolution: explicit curve wins, else smooth flag.
  expect(resolveChartCurve(undefined, true)).toBe("smooth");
  expect(resolveChartCurve(undefined, false)).toBe("linear");
  expect(resolveChartCurve("step", true)).toBe("step");
  expect(resolveChartCurve("linear", true)).toBe("linear");

  // Nice tick step thresholds (sqrt 50 / sqrt 10 / sqrt 2).
  expect(chartTickStep(0, 1, 4)).toBe(0.2);
  expect(chartTickStep(0, 22, 4)).toBe(5);
  expect(chartTickStep(0, 100, 4)).toBe(20);
  expect(niceChartScale(0, 0.968, 4)).toEqual({
    min: 0,
    max: 1,
    ticks: [0, 0.2, 0.4, 0.6, 0.8, 1],
  });
  expect(niceChartScale(-49.25, 48.5, 4)).toEqual({
    min: -60,
    max: 60,
    ticks: [-60, -40, -20, 0, 20, 40, 60],
  });

  // Y tick formatting: decimals by span, compact at >= 1000, U+2212 negatives.
  expect(formatDefaultChartYTick(0, 1)).toBe("0");
  expect(formatDefaultChartYTick(0.2, 1)).toBe("0.2");
  expect(formatDefaultChartYTick(1, 1)).toBe("1");
  expect(formatDefaultChartYTick(1000, 4000)).toBe("1K");
  expect(formatDefaultChartYTick(2500, 4000)).toBe("2.5K");
  expect(formatDefaultChartYTick(-1000, 2000)).toBe("−1K");
  expect(formatDefaultChartYTick(0.00125, 0.01)).toBe("0.001");
  expect(defaultChartValueFormatter(1234.5)).toBe("1,234.5");
  expect(defaultChartValueFormatter(-12.3)).toBe("−12.3");

  // Domains: decimal series, negative series, stacked sums, empty default.
  const decimal = computeChartDomain({
    labelCount: 4,
    visible: [{ id: "rate", label: "Rate", data: [0.12, 0.34, 0.56, 0.88] }],
  });
  expect(decimal).toEqual({ min: 0, max: 1, span: 1, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] });
  const neg = computeChartDomain({
    labelCount: 4,
    visible: [{ id: "d", label: "Delta", data: [-45, -10, 15, 40] }],
  });
  expect(neg).toEqual({ min: -60, max: 60, span: 120, ticks: [-60, -40, -20, 0, 20, 40, 60] });
  const stacked = computeChartDomain({
    labelCount: 3,
    stacked: true,
    visible: [
      { id: "core", label: "Core", data: [20, 35, 45] },
      { id: "edge", label: "Edge", data: [15, 25, 30] },
    ],
  });
  expect(stacked).toEqual({ min: 0, max: 100, span: 100, ticks: [0, 20, 40, 60, 80, 100] });
  const empty = computeChartDomain({ labelCount: 0, visible: [] });
  expect(empty).toEqual({ min: 0, max: 100, span: 100, ticks: [0, 20, 40, 60, 80, 100] });
  // Reference lines / bands extend the domain.
  const withRef = computeChartDomain({
    labelCount: 2,
    visible: [{ id: "s", label: "S", data: [10, 20] }],
    referenceLines: [{ value: 90 }],
    thresholdBands: [{ from: -10, to: 5 }],
  });
  expect(withRef.min).toBeLessThanOrEqual(-10);
  expect(withRef.max).toBeGreaterThanOrEqual(90);

  // Stacked bounds: positives stack above 0, negatives below 0.
  const bounds = computeChartStackBounds(
    [
      { id: "a", label: "A", data: [10, -5, 20] },
      { id: "b", label: "B", data: [5, -3, 4] },
    ],
    3
  );
  expect(bounds[0]).toEqual({ bases: [0, 0, 0], tops: [10, -5, 20] });
  expect(bounds[1]).toEqual({ bases: [10, -5, 20], tops: [15, -8, 24] });
  // Shorter series keep their own length.
  expect(computeChartStackBounds([{ id: "s", label: "S", data: [1, 2] }], 4)[0]).toEqual({
    bases: [0, 0],
    tops: [1, 2],
  });

  // SVG path builders: linear, step-after, smooth monotone, NaN subpaths.
  const pts = [
    { x: 0, y: 10 },
    { x: 10, y: 0 },
    { x: 20, y: 5 },
  ];
  expect(buildChartCurvePath(pts, "linear")).toBe("M 0 10 L 10 0 L 20 5");
  expect(buildChartCurvePath(pts, "step")).toBe("M 0 10 L 10 10 L 10 0 L 20 0 L 20 5");
  expect(buildChartCurvePath(pts.slice(0, 2), "smooth")).toBe("M 0 10 L 10 0");
  const smooth = buildChartCurvePath(pts, "smooth");
  expect(smooth.startsWith("M 0 10 C ")).toBe(true);
  expect(smooth.endsWith("20 5")).toBe(true);
  expect(smooth.includes("C ")).toBe(true);
  expect(buildChartCurvePath([], "linear")).toBe("");
  expect(
    buildChartCurvePath(
      [
        { x: 0, y: 10 },
        { x: 10, y: Number.NaN },
        { x: 20, y: 5 },
        { x: 30, y: 0 },
      ],
      "linear"
    )
  ).toBe("M 0 10 M 20 5 L 30 0");

  // Baseline and stacked area paths close back to the base curve.
  expect(buildChartBaselineAreaPath(pts, 20, "linear")).toBe(
    "M 0 10 L 10 0 L 20 5 L 20 20 L 0 20 Z"
  );
  expect(
    buildChartStackAreaPath(
      [
        { x: 0, y: 5 },
        { x: 10, y: 15 },
      ],
      [
        { x: 0, y: 0 },
        { x: 10, y: 10 },
      ],
      "linear"
    )
  ).toBe("M 0 5 L 10 15 L 10 10 L 0 0 Z");

  // Hover index resolution and keyboard stepping.
  expect(resolveChartHoverIndex(0, 366, 5)).toBe(0);
  expect(resolveChartHoverIndex(366, 366, 5)).toBe(4);
  expect(resolveChartHoverIndex(274.5, 366, 5)).toBe(3);
  expect(resolveChartHoverIndex(-10, 366, 5)).toBe(0);
  expect(resolveChartHoverIndex(-30, 366, 5)).toBeNull();
  expect(resolveChartHoverIndex(400, 366, 5)).toBeNull();
  expect(resolveChartHoverIndex(10, 366, 1)).toBe(0);
  expect(resolveChartHoverIndex(10, 366, 0)).toBeNull();
  expect(nextChartHoverIndex(null, 5, "ArrowRight")).toBe(0);
  expect(nextChartHoverIndex(0, 5, "ArrowLeft")).toBe(0);
  expect(nextChartHoverIndex(4, 5, "ArrowRight")).toBe(4);
  expect(nextChartHoverIndex(null, 5, "ArrowLeft")).toBe(4);
  expect(nextChartHoverIndex(2, 5, "Home")).toBe(0);
  expect(nextChartHoverIndex(2, 5, "End")).toBe(4);
  expect(nextChartHoverIndex(2, 5, "Escape")).toBeNull();
  expect(nextChartHoverIndex(2, 5, "a")).toBeUndefined();
  expect(nextChartHoverIndex(2, 0, "ArrowRight")).toBeUndefined();

  // Legend toggle keeps at least one series visible.
  const series = [{ id: "a" }, { id: "b" }, { id: "c" }];
  let hidden: Set<string> = new Set();
  hidden = toggleChartSeriesVisibility(hidden, series, "a");
  expect([...hidden]).toEqual(["a"]);
  hidden = toggleChartSeriesVisibility(hidden, series, "b");
  expect([...hidden]).toEqual(["a", "b"]);
  hidden = toggleChartSeriesVisibility(hidden, series, "c");
  expect([...hidden]).toEqual(["a", "b"]);
  hidden = toggleChartSeriesVisibility(hidden, series, "a");
  expect([...hidden]).toEqual(["b"]);
  expect([...toggleChartSeriesVisibility(new Set(), [{ id: "only" }], "only")]).toEqual([]);

  // Point payload, readout and tooltip metrics.
  const payload = buildChartPointClickPayload(1, ["A", "B"], [
    { id: "x", label: "X", data: [1, 2] },
    { id: "y", label: "Y", data: [3] },
  ]);
  expect(payload).toEqual({ index: 1, label: "B", values: { x: 2 } });
  expect(
    buildChartReadout(1, ["A", "B"], [
      { id: "x", label: "X", data: [1, 2] },
      { id: "y", label: "Y", data: [3] },
    ])
  ).toBe("B: X 2");
  expect(buildChartReadout(null, ["A"], [])).toBe("");
  expect(clampChartTipLeft(100, 48, 376, 440, 164)).toBe(112);
  expect(clampChartTipLeft(400, 48, 376, 440, 164)).toBe(224);
  expect(clampChartTipLeft(20, 48, 376, 440, 164)).toBe(32);
  expect(clampChartTipLeft(100, 48, 376, 150, 134)).toBe(8);
  expect(chartTooltipMetrics(440, 224, 100, 48, 376)).toEqual({
    width: 164,
    left: 112,
    top: 10,
    maxHeight: 208,
  });
  expect(chartTooltipMetrics(440, 224, null, 48, 376)).toEqual({
    width: 164,
    left: 8,
    top: 10,
    maxHeight: 208,
  });
  expect(chartTooltipMetrics(150, 60, 50, 48, 80)).toEqual({
    width: 134,
    left: 8,
    top: 6,
    maxHeight: 72,
  });

  // X label thinning and alignment.
  expect(chartLabelStep(12, 376)).toBe(3);
  expect(chartLabelStep(5, 366)).toBe(1);
  expect(chartLabelStep(20, 216)).toBe(7);
  expect(chartXLabelVisible(0, 12, 3)).toBe(true);
  expect(chartXLabelVisible(1, 12, 3)).toBe(false);
  expect(chartXLabelVisible(11, 12, 3)).toBe(true);
  expect(chartXLabelVisible(2, 5, 1)).toBe(true);
  expect(chartXLabelAlign(0, 5)).toBe("left");
  expect(chartXLabelAlign(2, 5)).toBe("center");
  expect(chartXLabelAlign(4, 5)).toBe("right");
  expect(chartXLabelAlign(0, 1)).toBe("left");
});

test("ToneLineAreaChart renders layout, ticks, labels, legend and empty states", async () => {
  const app = await open("./entries/line-area-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 3000,
    platform: "linux",
  });
  await app.waitFor("id:lc-keys-plot", { timeout: 3000 });
  await app.wait(200);

  // Plot geometry: wrapper 430x224, plot overlay 366x182 inset 48/14.
  const wrap = app.layout("id:lc-keys-plot-wrap")!;
  expect(wrap.width).toBe(430);
  expect(wrap.height).toBe(224);
  const plot = app.layout("id:lc-keys-plot")!;
  expect(plot.x - wrap.x).toBe(48);
  expect(plot.y - wrap.y).toBe(14);
  expect(plot.width).toBe(366);
  expect(plot.height).toBe(182);

  // Keys chart ticks (0..50 by 10) and labels.
  expect(app.texts("id:lc-keys-tick-0")).toEqual(["0"]);
  expect(app.texts("id:lc-keys-tick-3")).toEqual(["30"]);
  expect(app.texts("id:lc-keys-tick-5")).toEqual(["50"]);
  expect(app.texts("id:lc-keys-x-0")).toEqual(["A"]);
  expect(app.texts("id:lc-keys-x-4")).toEqual(["E"]);
  expect(app.texts("id:lc-keys-band-label-0")).toEqual(["Band"]);
  expect(app.texts("id:lc-keys-ref-label-0")).toEqual(["Ref"]);

  // Decimal ticks preserved for the conversion chart.
  expect(app.texts("id:lc-main-tick-0")).toEqual(["0"]);
  expect(app.texts("id:lc-main-tick-1")).toEqual(["0.2"]);
  expect(app.texts("id:lc-main-tick-5")).toEqual(["1"]);
  // Negative ticks use U+2212 and a zero line.
  expect(app.texts("id:lc-neg-tick-0")).toEqual(["−60"]);
  expect(app.texts("id:lc-neg-tick-3")).toEqual(["0"]);
  expect(app.texts("id:lc-neg-tick-6")).toEqual(["60"]);
  // Stacked domain and zh copy.
  expect(app.texts("id:lc-stacked-tick-5")).toEqual(["100"]);
  expect(app.texts("id:lc-stacked-band-label-0")).toEqual(["目标带"]);
  expect(app.texts("id:lc-stacked-ref-label-0")).toEqual(["基线"]);
  // Compact and custom tick formats.
  expect(app.texts("id:lc-compact-tick-1")).toEqual(["1K"]);
  expect(app.texts("id:lc-compact-tick-4")).toEqual(["4K"]);
  expect(app.texts("id:lc-yfmt-tick-1")).toEqual(["50 ms"]);

  // Accessibility tree: plot image, legend toggle buttons.
  const plotA11y = app.accessibility("id:lc-main-plot")!;
  expect(plotA11y.role).toBe("image");
  expect(plotA11y.label).toBe("Conversion chart");
  const legend = app.accessibility("id:lc-main-legend-rate")!;
  expect(legend.role).toBe("button");
  expect(legend.label).toBe("Conversion");
  expect(legend.pressed).toBe("true");

  // Empty states in zh/en/custom, 120pt box with subtle fill + border + 16pt radius.
  expect(app.texts("id:lc-empty-zh-empty-text")).toEqual(["暂无数据"]);
  expect(app.texts("id:lc-empty-en-empty-text")).toEqual(["No data"]);
  expect(app.texts("id:lc-empty-custom-empty-text")).toEqual(["Nothing yet"]);
  const emptyStyle = app.viewStyle("id:lc-empty-zh-empty")!;
  expect(app.layout("id:lc-empty-zh-empty")!.height).toBe(120);
  expect(emptyStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(emptyStyle.borderColors![0]).toBe("#e8e8ebff");
  expect(emptyStyle.backgroundColor).toBe("#fafafaff");
  expect(emptyStyle.cornerRadii).toEqual([16, 16, 16, 16]);

  // All charts rendered.
  for (const id of ["lc-linear-plot", "lc-step-plot", "lc-compact-plot", "lc-yfmt-plot", "lc-grid-off-plot", "lc-single-plot"]) {
    expect(app.shows(`id:${id}`)).toBe(true);
  }
});

test("drawLineAreaChart paints bands, grid, gradients, curves, reference lines and hover", () => {
  const calls: any[] = [];
  const makeCx = () => {
    const cx: any = {
      fillStyle: "" as any,
      strokeStyle: "",
      lineWidth: 0,
      lineCap: "",
      lineJoin: "",
      dash: [] as number[],
      save() {
        calls.push(["save"]);
      },
      restore() {
        calls.push(["restore"]);
      },
      scale(x: number, y: number) {
        calls.push(["scale", x, y]);
      },
      fillRect(x: number, y: number, w: number, h: number) {
        calls.push(["fillRect", x, y, w, h, this.fillStyle]);
      },
      beginPath() {
        calls.push(["beginPath"]);
      },
      moveTo(x: number, y: number) {
        calls.push(["moveTo", x, y]);
      },
      lineTo(x: number, y: number) {
        calls.push(["lineTo", x, y]);
      },
      stroke() {
        calls.push(["stroke", this.strokeStyle, this.lineWidth, [...this.dash]]);
      },
      fill() {
        calls.push(["fill", this.fillStyle]);
      },
      arc(x: number, y: number, r: number) {
        calls.push(["arc", x, y, r]);
      },
      setLineDash(d: number[]) {
        this.dash = d;
      },
      createLinearGradient(x0: number, y0: number, x1: number, y1: number) {
        const stops: Array<[number, string]> = [];
        calls.push(["gradient", x0, y0, x1, y1]);
        return {
          stops,
          addColorStop(offset: number, color: string) {
            stops.push([offset, color]);
          },
        };
      },
    };
    return cx;
  };

  const labels = ["A", "B", "C"];
  const series = [
    { id: "a", label: "A", data: [10, 20, 30], area: true },
    { id: "b", label: "B", data: [5, 15, 25], dashed: true },
  ];
  const palette = {
    gridLine: "#cccccc",
    zeroLine: "#dddddd",
    crosshair: "#eeeeee",
    surface: "#ffffff",
    band: "#aaaaaa",
    referenceLine: "#bbbbbb",
  };
  const layout = computeLineAreaChartLayout({
    width: 440,
    height: 224,
    labels,
    visible: series,
    referenceLines: [{ value: 20, label: "Ref" }],
    thresholdBands: [{ from: 5, to: 10, label: "Band" }],
  });
  const y = (v: number) => lineAreaChartY(layout, v);
  expect(layout.ticks).toEqual([0, 10, 20, 30, 40]);
  expect(y(40)).toBe(14);
  expect(y(0)).toBe(196);
  expect(layout.xs).toEqual([48, 236, 424]);

  drawLineAreaChart(makeCx(), {
    layout,
    series,
    colors: ["#111111", "#222222"],
    visibleIds: new Set(["a", "b"]),
    stacked: false,
    curve: "linear",
    showGrid: true,
    hoverIdx: 1,
    referenceLines: [{ value: 20, label: "Ref" }],
    thresholdBands: [{ from: 5, to: 10, label: "Band" }],
    palette,
  });

  // Save/restore wrap the drawing.
  expect(calls[0]).toEqual(["save"]);
  expect(calls.at(-1)).toEqual(["restore"]);

  // Threshold band first: fillRect at y(10)..y(5) with 9% band colour.
  expect(calls[1]).toEqual(["fillRect", 48, 150.5, 376, 22.75, "rgba(170, 170, 170, 0.09)"]);

  // Grid lines for all five ticks in order.
  const gridStrokes = calls.filter((c) => c[0] === "stroke" && c[1] === "#cccccc");
  expect(gridStrokes.length).toBe(5);
  expect(gridStrokes.map((s) => s[2])).toEqual([1, 1, 1, 1, 1]);

  // Area gradient for series a: stops 0.14 -> 0 over the plot height.
  const gradCall = calls.find((c) => c[0] === "gradient");
  expect(gradCall).toEqual(["gradient", 0, 14, 0, 196]);
  const fills = calls.filter((c) => c[0] === "fill");
  expect(fills.length).toBe(5); // area fill + halo + dot per visible series
  expect(fills[0][1].stops).toEqual([
    [0, "rgba(17, 17, 17, 0.14)"],
    [1, "rgba(17, 17, 17, 0)"],
  ]);

  // Curves: first series 2pt solid, second 1.75pt dashed [4,4].
  const lineA = calls.find((c) => c[0] === "stroke" && c[1] === "#111111");
  expect(lineA?.[2]).toBe(2);
  expect(lineA?.[3]).toEqual([]);
  const lineB = calls.find((c) => c[0] === "stroke" && c[1] === "#222222");
  expect(lineB?.[2]).toBe(1.75);
  expect(lineB?.[3]).toEqual([4, 4]);

  // Reference line over the series.
  const refLine = calls.find((c) => c[0] === "stroke" && c[1] === "#bbbbbb");
  expect(refLine?.[2]).toBe(1.25);
  expect(refLine?.[3]).toEqual([4, 3]);

  // Crosshair at index 1 (x=236) plus halo + ringed dot per visible series.
  const cross = calls.find((c) => c[0] === "stroke" && c[1] === "#eeeeee");
  expect(cross?.[3]).toEqual([3, 3]);
  const arcs = calls.filter((c) => c[0] === "arc");
  expect(arcs).toEqual([
    ["arc", 236, y(20), 8.5],
    ["arc", 236, y(20), 4.25],
    ["arc", 236, y(15), 8.5],
    ["arc", 236, y(15), 4.25],
  ]);

  // Single-point chart draws the 4pt marker; hidden series adds no hover dots.
  calls.length = 0;
  const singleLayout = computeLineAreaChartLayout({
    width: 440,
    height: 224,
    labels: ["Today"],
    visible: [{ id: "p99", label: "P99", data: [42] }],
  });
  expect(singleLayout.xs).toEqual([236]);
  drawLineAreaChart(makeCx(), {
    layout: singleLayout,
    series: [
      { id: "p99", label: "P99", data: [42] },
      { id: "hidden", label: "Hidden", data: [10] },
    ],
    colors: ["#111111", "#222222"],
    visibleIds: new Set(["p99"]),
    stacked: false,
    curve: "smooth",
    showGrid: false,
    hoverIdx: 0,
    palette,
  });
  const singleArcs = calls.filter((c) => c[0] === "arc");
  expect(singleArcs[0]).toEqual(["arc", 236, lineAreaChartY(singleLayout, 42), 4]);
  // No grid lines when showGrid is false and domain does not cross zero.
  expect(calls.filter((c) => c[0] === "stroke" && c[1] === "#cccccc").length).toBe(0);
  // Only the visible series gets a hover halo/dot (plus the marker arc = 3 arcs total).
  expect(singleArcs.length).toBe(3);

  // Stacked area draws the stack gradient and hover dots at stacked tops.
  calls.length = 0;
  const stackedSeries = [
    { id: "core", label: "Core", data: [20, 35, 45] },
    { id: "edge", label: "Edge", data: [15, 25, 30] },
  ];
  const stackedLayout = computeLineAreaChartLayout({
    width: 440,
    height: 224,
    labels: ["1", "2", "3"],
    visible: stackedSeries,
    stacked: true,
  });
  drawLineAreaChart(makeCx(), {
    layout: stackedLayout,
    series: stackedSeries,
    colors: ["#111111", "#222222"],
    visibleIds: new Set(["core", "edge"]),
    stacked: true,
    curve: "linear",
    showGrid: false,
    hoverIdx: 2,
    palette,
  });
  const stackedGradients = calls.filter((c) => c[0] === "gradient");
  expect(stackedGradients.length).toBe(2);
  expect(calls.filter((c) => c[0] === "fill")[0][1].stops).toEqual([
    [0, "rgba(17, 17, 17, 0.24)"],
    [1, "rgba(17, 17, 17, 0.04)"],
  ]);
  const stackedArcs = calls.filter((c) => c[0] === "arc");
  expect(stackedArcs).toEqual([
    ["arc", stackedLayout.xs[2], lineAreaChartY(stackedLayout, 45), 8.5],
    ["arc", stackedLayout.xs[2], lineAreaChartY(stackedLayout, 45), 4.25],
    ["arc", stackedLayout.xs[2], lineAreaChartY(stackedLayout, 75), 8.5],
    ["arc", stackedLayout.xs[2], lineAreaChartY(stackedLayout, 75), 4.25],
  ]);
});

test("ToneLineAreaChart keyboard stepping, activation, pointer tap and hover tooltip", async () => {
  const app = await open("./entries/line-area-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 3000,
    platform: "linux",
  });
  await app.waitFor("id:lc-keys-plot", { timeout: 3000 });
  await app.wait(150);

  // First Tab focuses the keys chart plot; focus selects index 0.
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:lc-keys-live")[0] === "A: Primary 10, Secondary 5", {
    timeout: 3000,
  });
  expect(app.shows("id:lc-keys-tooltip")).toBe(true);
  expect(app.texts("id:lc-keys-tooltip-label")).toEqual(["A"]);
  expect(app.texts("id:lc-keys-tooltip-value-primary")).toEqual(["10"]);
  expect(app.texts("id:lc-keys-tooltip-value-secondary")).toEqual(["5"]);
  expect(app.shows("id:lc-keys-tooltip-total")).toBe(false);
  expect(app.accessibility("id:lc-keys-plot")!.description).toBe("A: Primary 10, Secondary 5");
  expect(app.spanStyle("id:lc-keys-x-0 >> text:A")!.fontWeight).toBe(600);
  expect(app.spanStyle("id:lc-keys-x-1 >> text:B")!.fontWeight).toBe(400);

  // ArrowRight → B, tooltip sits right of the crosshair (x offset 151.5 → 152).
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:lc-keys-live")[0] === "B: Primary 20, Secondary 15", {
    timeout: 3000,
  });
  expect(app.texts("id:lc-keys-tooltip-label")).toEqual(["B"]);
  const wrap = app.layout("id:lc-keys-plot-wrap")!;
  let tip = app.layout("id:lc-keys-tooltip")!;
  expect(Math.round(tip.x - wrap.x)).toBe(152);
  expect(Math.round(tip.y - wrap.y)).toBe(10);
  expect(tip.width).toBe(164);
  expect(app.spanStyle("id:lc-keys-x-1 >> text:B")!.fontWeight).toBe(600);

  // End → E, tooltip flips to the left side of the crosshair (238).
  await app.keyboard.press("end");
  await app.waitUntil(() => app.texts("id:lc-keys-live")[0] === "E: Primary 40, Secondary 30", {
    timeout: 3000,
  });
  tip = app.layout("id:lc-keys-tooltip")!;
  expect(Math.round(tip.x - wrap.x)).toBe(238);

  // Home → A; Left at 0 stays; Escape hides the tooltip; Left from null picks E.
  await app.keyboard.press("home");
  await app.waitUntil(() => app.texts("id:lc-keys-live")[0] === "A: Primary 10, Secondary 5", {
    timeout: 3000,
  });
  await app.keyboard.press("left");
  await app.wait(80);
  expect(app.texts("id:lc-keys-live")[0]).toBe("A: Primary 10, Secondary 5");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:lc-keys-tooltip"), { timeout: 3000 });
  expect(app.texts("id:lc-keys-live")[0] ?? "").toBe("");
  await app.keyboard.press("left");
  await app.waitUntil(() => app.texts("id:lc-keys-live")[0] === "E: Primary 40, Secondary 30", {
    timeout: 3000,
  });
  await app.keyboard.press("home");
  await app.waitUntil(() => app.texts("id:lc-keys-live")[0] === "A: Primary 10, Secondary 5", {
    timeout: 3000,
  });

  // Enter and Space activate the hovered point exactly once each.
  await app.keyboard.press("enter");
  await app.waitUntil(() => (app.texts("id:lc-log")[0] ?? "").includes("keys:0:A:"), {
    timeout: 3000,
  });
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:lc-keys-live")[0] === "B: Primary 20, Secondary 15", {
    timeout: 3000,
  });
  await app.keyboard.press("space");
  await app.waitUntil(() => (app.texts("id:lc-log")[0] ?? "").includes("keys:1:B:"), {
    timeout: 3000,
  });
  const keyLog = app.texts("id:lc-log")[0]!;
  expect(keyLog).toContain('keys:0:A:{"primary":10,"secondary":5}');
  expect(keyLog).toContain('keys:1:B:{"primary":20,"secondary":15}');
  expect((keyLog.match(/keys:0:A:/g) ?? []).length).toBe(1);
  expect((keyLog.match(/keys:1:B:/g) ?? []).length).toBe(1);

  // Pointer tap at index 3 (x = 274.5) resolves the exact index without jumping to 0.
  await app.press("id:lc-keys-plot", { position: { x: 274.5, y: 90 } });
  await app.waitUntil(() => app.texts("id:lc-keys-live")[0] === "D: Primary 25, Secondary 18", {
    timeout: 3000,
  });
  expect(app.texts("id:lc-keys-tooltip-label")).toEqual(["D"]);
  const tapLog = app.texts("id:lc-log")[0]!;
  expect(tapLog).toContain('keys:3:D:{"primary":25,"secondary":18}');
  expect((tapLog.match(/keys:0:A:/g) ?? []).length).toBe(1);
  expect((tapLog.match(/keys:3:D:/g) ?? []).length).toBe(1);

  // Hover: centre of the conversion plot rounds to Q3; leaving clears the tooltip.
  await app.hover("id:lc-main-plot");
  await app.waitUntil(() => app.texts("id:lc-main-live")[0] === "Q3: Conversion 56%, Target 60%", {
    timeout: 3000,
  });
  expect(app.texts("id:lc-main-tooltip-label")).toEqual(["Q3"]);
  expect(app.texts("id:lc-main-tooltip-value-rate")).toEqual(["56%"]);
  expect(app.texts("id:lc-main-tooltip-value-target")).toEqual(["60%"]);
  await app.hover("id:lc-log");
  await app.waitUntil(() => !app.shows("id:lc-main-tooltip"), { timeout: 3000 });
  expect(app.texts("id:lc-main-live")[0] ?? "").toBe("");

  // Clicking the conversion chart logs raw values for visible series.
  await app.press("id:lc-main-plot", { position: { x: 10, y: 60 } });
  await app.waitUntil(() => (app.texts("id:lc-log")[0] ?? "").includes('main:0:Q1:{"rate":0.12,"target":0.3}'), {
    timeout: 3000,
  });
  expect(app.texts("id:lc-main-live")[0]).toBe("Q1: Conversion 12%, Target 30%");

  // Single point marker activates at index 0 with its own payload.
  await app.press("id:lc-single-plot", { position: { x: 183, y: 60 } });
  await app.waitUntil(() => app.texts("id:lc-single-live")[0] === "Today: P99 42", { timeout: 3000 });
  expect(app.texts("id:lc-single-tooltip-label")).toEqual(["Today"]);
  expect(app.texts("id:lc-single-tooltip-value-p99")).toEqual(["42"]);
  expect(app.texts("id:lc-log")[0]).toContain('single:0:Today:{"p99":42}');
});

test("ToneLineAreaChart legend toggles series visibility and stacked totals", async () => {
  const app = await open("./entries/line-area-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 3000,
    platform: "linux",
  });
  await app.waitFor("id:lc-main-legend-rate", { timeout: 3000 });
  await app.wait(150);

  // Both main series are visible initially.
  expect(app.accessibility("id:lc-main-legend-rate")!.pressed).toBe("true");
  expect(app.accessibility("id:lc-main-legend-target")!.pressed).toBe("true");
  expect(app.texts("id:lc-main-legend-rate")).toEqual(["Conversion"]);
  expect(app.texts("id:lc-main-legend-target")).toEqual(["Target"]);

  // Hover Q2 (x = 122) shows both values; hide Target → only Conversion.
  await app.press("id:lc-main-plot", { position: { x: 122, y: 70 } });
  await app.waitUntil(() => app.texts("id:lc-main-live")[0] === "Q2: Conversion 34%, Target 45%", {
    timeout: 3000,
  });
  await app.press("id:lc-main-legend-target");
  await app.waitUntil(() => app.accessibility("id:lc-main-legend-target")!.pressed === "false", {
    timeout: 3000,
  });
  expect(app.accessibility("id:lc-main-legend-rate")!.pressed).toBe("true");
  await app.press("id:lc-main-plot", { position: { x: 122, y: 70 } });
  await app.waitUntil(() => app.texts("id:lc-main-live")[0] === "Q2: Conversion 34%", {
    timeout: 3000,
  });
  expect(app.shows("id:lc-main-tooltip-row-target")).toBe(false);
  expect(app.shows("id:lc-main-tooltip-row-rate")).toBe(true);
  expect(app.texts("id:lc-main-tooltip-value-rate")).toEqual(["34%"]);

  // Hiding the last visible series is blocked.
  await app.press("id:lc-main-legend-rate");
  await app.wait(120);
  expect(app.accessibility("id:lc-main-legend-rate")!.pressed).toBe("true");

  // Show Target again.
  await app.press("id:lc-main-legend-target");
  await app.waitUntil(() => app.accessibility("id:lc-main-legend-target")!.pressed === "true", {
    timeout: 3000,
  });
  await app.press("id:lc-main-plot", { position: { x: 122, y: 70 } });
  await app.waitUntil(() => app.texts("id:lc-main-live")[0] === "Q2: Conversion 34%, Target 45%", {
    timeout: 3000,
  });

  // Stacked chart: hover 3月 (x = 366) shows rows + 合计 total 75.
  await app.press("id:lc-stacked-plot", { position: { x: 360, y: 60 } });
  await app.waitUntil(() => app.texts("id:lc-stacked-live")[0] === "3月: 核心 45, 边缘 30", {
    timeout: 3000,
  });
  expect(app.shows("id:lc-stacked-tooltip-total")).toBe(true);
  expect(app.texts("id:lc-stacked-tooltip-total-value")).toEqual(["75"]);
  expect(app.texts("id:lc-stacked-tooltip-label")).toEqual(["3月"]);
  expect(app.texts("id:lc-stacked-tick-5")).toEqual(["100"]);

  // Hide 边缘: only 核心 remains, total row hides, domain rescales (ref 50 + band 60 → 0..80).
  await app.press("id:lc-stacked-legend-edge");
  await app.waitUntil(() => app.accessibility("id:lc-stacked-legend-edge")!.pressed === "false", {
    timeout: 3000,
  });
  await app.waitUntil(
    () => app.texts("id:lc-stacked-tick-4")[0] === "80" && !app.shows("id:lc-stacked-tick-5"),
    { timeout: 3000 }
  );
  await app.press("id:lc-stacked-plot", { position: { x: 360, y: 60 } });
  await app.waitUntil(() => app.shows("id:lc-stacked-tooltip-total") === false, { timeout: 3000 });
  expect(app.texts("id:lc-stacked-live")[0]).toBe("3月: 核心 45");
  expect(app.shows("id:lc-stacked-tooltip-row-edge")).toBe(false);

  // Show 边缘 again: total row returns and domain scales back to 0..100.
  await app.press("id:lc-stacked-legend-edge");
  await app.waitUntil(() => app.texts("id:lc-stacked-tick-5")[0] === "100", { timeout: 3000 });
  await app.press("id:lc-stacked-plot", { position: { x: 360, y: 60 } });
  await app.waitUntil(() => app.shows("id:lc-stacked-tooltip-total") === true, { timeout: 3000 });
  expect(app.texts("id:lc-stacked-tooltip-total-value")).toEqual(["75"]);
});

test("ToneChartSyncProvider shares hover across charts and honours controlled index", async () => {
  const app = await open("./entries/line-area-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 3000,
    platform: "linux",
  });
  await app.waitFor("id:lc-sync-a-plot", { timeout: 3000 });
  await app.wait(150);

  // Uncontrolled sync pair: click chart A at index 3 (x = 274.5) syncs both.
  await app.press("id:lc-sync-a-plot", { position: { x: 274.5, y: 70 } });
  await app.waitUntil(
    () =>
      app.texts("id:lc-sync-a-live")[0] === "04: P95 54, P50 32" &&
      app.texts("id:lc-sync-b-live")[0] === "04: OPS 80",
    { timeout: 3000 }
  );
  expect(app.texts("id:lc-sync-a-tooltip-label")).toEqual(["04"]);
  expect(app.texts("id:lc-sync-b-tooltip-label")).toEqual(["04"]);
  expect(app.texts("id:lc-sync-b-tooltip-value-ops")).toEqual(["80"]);
  expect(app.texts("id:lc-sync-log")[0]).toBe('sync-a:3:04:{"p95":54,"p50":32}');

  // Click chart B at index 1 (x = 91.5) syncs the other way.
  await app.press("id:lc-sync-b-plot", { position: { x: 91.5, y: 70 } });
  await app.waitUntil(
    () =>
      app.texts("id:lc-sync-a-live")[0] === "02: P95 70, P50 40" &&
      app.texts("id:lc-sync-b-live")[0] === "02: OPS 40",
    { timeout: 3000 }
  );
  expect(app.texts("id:lc-sync-a-tooltip-label")).toEqual(["02"]);
  expect(app.texts("id:lc-sync-log")[0]).toContain('sync-b:1:02:{"ops":40}');

  // Hovering the middle of chart B (index 2) also drives chart A's crosshair.
  await app.hover("id:lc-sync-b-plot");
  await app.waitUntil(
    () =>
      app.texts("id:lc-sync-a-live")[0] === "03: P95 62, P50 36" &&
      app.texts("id:lc-sync-b-live")[0] === "03: OPS 60",
    { timeout: 3000 }
  );
  await app.hover("id:lc-sync-log");
  await app.waitUntil(() => !app.shows("id:lc-sync-a-tooltip") && !app.shows("id:lc-sync-b-tooltip"), {
    timeout: 3000,
  });

  // Controlled pair: starts empty; Pin 04 sets index 3 on both charts.
  expect(app.texts("id:lc-ctl-a-live")[0] ?? "").toBe("");
  await app.press("id:lc-pin");
  await app.waitUntil(
    () =>
      app.texts("id:lc-ctl-a-live")[0] === "04: A 4" &&
      app.texts("id:lc-ctl-b-live")[0] === "04: B 40",
    { timeout: 3000 }
  );
  expect(app.texts("id:lc-ctl-a-tooltip-label")).toEqual(["04"]);
  expect(app.texts("id:lc-ctl-b-tooltip-label")).toEqual(["04"]);
  expect(app.texts("id:lc-ctl-b-tooltip-value-b")).toEqual(["40"]);

  // Reset clears both readouts and tooltips.
  await app.press("id:lc-reset");
  await app.waitUntil(
    () => (app.texts("id:lc-ctl-a-live")[0] ?? "") === "" && !app.shows("id:lc-ctl-a-tooltip"),
    { timeout: 3000 }
  );
  expect(app.texts("id:lc-ctl-b-live")[0] ?? "").toBe("");

  // Interacting with controlled chart A updates the controlled index (03).
  await app.press("id:lc-ctl-a-plot", { position: { x: 183, y: 60 } });
  await app.waitUntil(
    () =>
      app.texts("id:lc-ctl-a-live")[0] === "03: A 3" &&
      app.texts("id:lc-ctl-b-live")[0] === "03: B 30",
    { timeout: 3000 }
  );
  expect(app.texts("id:lc-ctl-log")[0]).toBe('ctl-a:2:03:{"a":3}');
  await app.press("id:lc-reset");
  await app.waitUntil(() => (app.texts("id:lc-ctl-a-live")[0] ?? "") === "", { timeout: 3000 });
  // Interacting with controlled chart B likewise syncs (05).
  await app.press("id:lc-ctl-b-plot", { position: { x: 360, y: 60 } });
  await app.waitUntil(
    () =>
      app.texts("id:lc-ctl-a-live")[0] === "05: A 5" &&
      app.texts("id:lc-ctl-b-live")[0] === "05: B 50",
    { timeout: 3000 }
  );
  expect(app.texts("id:lc-ctl-log")[0]).toContain('ctl-b:4:05:{"b":50}');
});

test("ToneLineAreaChart dark scheme tokens and curve variants", async () => {
  const app = await open("./entries/line-area-chart.tsx", {
    colorScheme: "dark",
    width: 960,
    height: 3000,
    platform: "linux",
  });
  await app.waitFor("id:lc-keys-plot", { timeout: 3000 });
  await app.wait(150);

  // Dark tokens: empty box uses dark subtle fill and border; axis ticks use dark faint.
  const empty = app.viewStyle("id:lc-empty-zh-empty")!;
  expect(empty.backgroundColor).toBe("#121213ff");
  expect(empty.borderColors![0]).toBe("#262629ff");
  const tick = app.spanStyle("id:lc-keys-tick-0 >> text:0")!;
  expect(tick.color).toBe("#94949bff");
  expect(app.spanStyle("id:lc-keys-x-0 >> text:A")!.color).toBe("#94949bff");

  // Interaction still works in dark mode; active x label turns ink.
  await app.press("id:lc-linear-plot", { position: { x: 183, y: 60 } });
  await app.waitUntil(() => app.texts("id:lc-linear-live")[0] === "B: S 30", { timeout: 3000 });
  expect(app.texts("id:lc-linear-tooltip-label")).toEqual(["B"]);
  expect(app.spanStyle("id:lc-linear-x-1 >> text:B")!.fontWeight).toBe(600);

  // Linear/step curves render their plots and tooltips too.
  await app.press("id:lc-step-plot", { position: { x: 10, y: 60 } });
  await app.waitUntil(() => app.texts("id:lc-step-live")[0] === "A: S 10", { timeout: 3000 });
  expect(app.texts("id:lc-step-tooltip-label")).toEqual(["A"]);

  // Grid-off chart still focuses/activates via keyboard.
  await app.press("id:lc-grid-off-plot", { position: { x: 360, y: 60 } });
  await app.waitUntil(() => app.texts("id:lc-grid-off-live")[0] === "C: S 30", { timeout: 3000 });
});
