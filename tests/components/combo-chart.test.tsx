import { expect, open, test } from "nsh/test";
import {
  COMBO_CHART_DEFAULT_HEIGHT,
  COMBO_CHART_DEFAULT_WIDTH,
  COMBO_CHART_MIN_PLOT,
  COMBO_CHART_TIP_WIDTH,
  buildComboReadout,
  comboBarRects,
  comboChartLook,
  comboGroupStart,
  comboLeftY,
  comboLineColorIndex,
  comboLinePoints,
  comboRightY,
  comboSlotCenterX,
  comboSlotStart,
  computeComboAxisScale,
  computeComboChartLayout,
  drawComboChart,
  resolveChartColor,
  resolveComboHoverSlot,
  resolveComboSeries,
  type ToneBarSeries,
  type ToneChartSeries,
} from "nsh-tone";

const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;

function expectNear(actual: number[], expected: number[], eps = 1e-6) {
  expect(actual.length).toBe(expected.length);
  actual.forEach((v, i) => {
    expect(near(v, expected[i]!, eps)).toBe(true);
  });
}

const BASIC_BARS: ToneBarSeries[] = [
  { id: "revenue", label: "Revenue", data: [120, 180, 150, 210] },
  { id: "cost", label: "Cost", data: [80, 110, 95, 130] },
];
const BASIC_LINES: ToneChartSeries[] = [
  { id: "margin", label: "Margin", data: [22, 28, 25, 34] },
];
const STACK_BARS: ToneBarSeries[] = [
  { id: "core", label: "Core", data: [20, 35, 45] },
  { id: "edge", label: "Edge", data: [15, 25, 30] },
];
const STACK_LINES: ToneChartSeries[] = [{ id: "rate", label: "Rate", data: [40, 55, 60] }];

test("combo chart foundation: dual-axis scales, series colours, layout, bar/line geometry and readout", () => {
  expect(COMBO_CHART_DEFAULT_HEIGHT).toBe(240);
  expect(COMBO_CHART_DEFAULT_WIDTH).toBe(480);
  expect(COMBO_CHART_MIN_PLOT).toBe(80);
  expect(COMBO_CHART_TIP_WIDTH).toBe(176);

  // --- Axis scales ---
  // Left (includeZero): bars 80..210 → 0..250 step 50.
  const left = computeComboAxisScale([120, 180, 150, 210, 80, 110, 95, 130], true);
  expect(left.minVal).toBe(0);
  expect(left.maxVal).toBe(250);
  expect(left.span).toBe(250);
  expect(left.ticks).toEqual([0, 50, 100, 150, 200, 250]);

  // Right (!includeZero): 22..34 pads 8%/10% → 20..40 step 5.
  const right = computeComboAxisScale([22, 28, 25, 34], false);
  expect(right.minVal).toBe(20);
  expect(right.maxVal).toBe(40);
  expect(right.span).toBe(20);
  expect(right.ticks).toEqual([20, 25, 30, 35, 40]);

  // Empty domain → [0, 100] step 20 either way.
  expect(computeComboAxisScale([], true).ticks).toEqual([0, 20, 40, 60, 80, 100]);
  expect(computeComboAxisScale([], false).ticks).toEqual([0, 20, 40, 60, 80, 100]);

  // Mixed negatives: -40..60 pads to -48..70 → -60..80 step 20.
  const mixed = computeComboAxisScale([-40, 25, 60], true);
  expect(mixed.minVal).toBe(-60);
  expect(mixed.maxVal).toBe(80);
  expect(mixed.span).toBe(140);
  expect(mixed.ticks).toEqual([-60, -40, -20, 0, 20, 40, 60, 80]);

  // Constant non-zero without zero: 5 pads to 4.6..5.5 → 4.6..5.6 step 0.2.
  const constant = computeComboAxisScale([5, 5], false);
  expect(near(constant.minVal, 4.6)).toBe(true);
  expect(near(constant.maxVal, 5.6)).toBe(true);
  expect(near(constant.span, 1)).toBe(true);
  expectNear(constant.ticks, [4.6, 4.8, 5, 5.2, 5.4, 5.6]);

  // All negative with includeZero: -40..0 pads below → -50..0 step 10.
  const neg = computeComboAxisScale([-40, -20], true);
  expect(neg.minVal).toBe(-50);
  expect(neg.maxVal).toBe(0);
  expect(neg.ticks).toEqual([-50, -40, -30, -20, -10, 0]);

  // Non-finite values are ignored: [NaN, 10, Infinity] → 0..12 step 2.
  const filtered = computeComboAxisScale([Number.NaN, 10, Number.POSITIVE_INFINITY], true);
  expect(filtered.minVal).toBe(0);
  expect(filtered.maxVal).toBe(12);
  expect(filtered.ticks).toEqual([0, 2, 4, 6, 8, 10, 12]);

  // --- Line colour index shift ---
  expect(comboLineColorIndex(2, 0)).toBe(2);
  expect(comboLineColorIndex(1, 0)).toBe(3);
  expect(comboLineColorIndex(1, 1)).toBe(2);
  expect(comboLineColorIndex(0, 0)).toBe(0);
  expect(comboLineColorIndex(0, 1)).toBe(3);
  expect(comboLineColorIndex(3, 0)).toBe(3);
  expect(comboLineColorIndex(4, 2)).toBe(6);

  // --- Series colours ---
  const resolved = resolveComboSeries(
    [{ id: "a", label: "A", data: [1] }, { id: "b", label: "B", data: [2], colorVar: "#123456" }],
    [
      { id: "l1", label: "L1", data: [1] },
      { id: "l2", label: "L2", data: [2], colorVar: "tone-danger" },
    ]
  );
  expect(resolved.bars[0]!.color).toBe(resolveChartColor(0));
  expect(resolved.bars[1]!.color).toBe("#123456");
  expect(resolved.lines[0]!.color).toBe(resolveChartColor(2));
  expect(resolved.lines[1]!.color).toBe(resolveChartColor(0, "tone-danger"));
  expect(resolved.bars.map((b) => `${b.kind}:${b.rawIndex}`)).toEqual(["bar:0", "bar:1"]);
  expect(resolved.lines.map((l) => `${l.kind}:${l.rawIndex}`)).toEqual(["line:0", "line:1"]);
  // One bar + first line shifts to chart-4 (index 3).
  const oneBar = resolveComboSeries(
    [{ id: "a", label: "A", data: [1] }],
    [{ id: "l1", label: "L1", data: [1] }, { id: "l2", label: "L2", data: [2] }]
  );
  expect(oneBar.lines[0]!.color).toBe(resolveChartColor(3));
  expect(oneBar.lines[1]!.color).toBe(resolveChartColor(2));

  // --- Layout: 430×240 basic, no axis labels ---
  const layout = computeComboChartLayout({
    width: 430,
    height: 240,
    labels: ["Q1", "Q2", "Q3", "Q4"],
    visibleBars: BASIC_BARS,
    visibleLines: BASIC_LINES,
  });
  expect(layout.width).toBe(430);
  expect(layout.height).toBe(240);
  expect(layout.padTop).toBe(14);
  expect(layout.padBottom).toBe(28);
  expect(layout.padLeft).toBe(48);
  expect(layout.padRight).toBe(48);
  expect(layout.plotW).toBe(334);
  expect(layout.plotH).toBe(198);
  expect(layout.count).toBe(4);
  expect(layout.slotW).toBe(83.5);
  expect(layout.labelStep).toBe(1);
  expect(layout.hasBars).toBe(true);
  expect(layout.hasLines).toBe(true);
  expect(layout.barCount).toBe(2);
  expect(layout.barGap).toBe(3);
  expect(layout.barW).toBe(28);
  expect(layout.barGroupSpan).toBe(59);
  expect(layout.stacked).toBe(false);
  expect(layout.barRadius).toBe(4);
  expect(layout.leftZeroY).toBe(212);
  expect(layout.leftScale.ticks).toEqual([0, 50, 100, 150, 200, 250]);
  expect(layout.rightScale.ticks).toEqual([20, 25, 30, 35, 40]);

  // Axis captions raise the top padding to 22 (plot height 190, zero stays at 212).
  const labelled = computeComboChartLayout({
    width: 430,
    height: 240,
    labels: ["Q1", "Q2", "Q3", "Q4"],
    visibleBars: BASIC_BARS,
    visibleLines: BASIC_LINES,
    leftAxisLabel: "Revenue",
    rightAxisLabel: "Margin %",
  });
  expect(labelled.padTop).toBe(22);
  expect(labelled.plotH).toBe(190);
  expect(labelled.leftZeroY).toBe(212);

  // No lines → right padding 16 and no right ticks.
  const noLines = computeComboChartLayout({
    width: 430,
    height: 240,
    labels: ["Q1", "Q2"],
    visibleBars: [{ id: "s", label: "S", data: [10, 20] }],
    visibleLines: [],
  });
  expect(noLines.hasLines).toBe(false);
  expect(noLines.padRight).toBe(16);
  expect(noLines.plotW).toBe(366);

  // Stacked: 56% of slot clamped to 40pt, no gap, left domain = per-label sums.
  const stacked = computeComboChartLayout({
    width: 430,
    height: 220,
    labels: ["A", "B", "C"],
    visibleBars: STACK_BARS,
    visibleLines: STACK_LINES,
    stackedBars: true,
  });
  expect(stacked.stacked).toBe(true);
  expect(stacked.padTop).toBe(14);
  expect(stacked.plotH).toBe(178);
  expect(stacked.slotW).toBeCloseTo(334 / 3, 5);
  expect(stacked.barW).toBe(40);
  expect(stacked.barGap).toBe(0);
  expect(stacked.barGroupSpan).toBe(40);
  expect(stacked.leftScale.ticks).toEqual([0, 20, 40, 60, 80, 100]);
  expect(stacked.rightScale.minVal).toBe(35);
  expect(stacked.rightScale.maxVal).toBe(65);
  expect(stacked.rightScale.ticks).toEqual([35, 40, 45, 50, 55, 60, 65]);

  // Twelve labels at 430 with bars only: label step 3; two grouped bars clamp to 7.65.
  const dense = computeComboChartLayout({
    width: 430,
    height: 240,
    labels: Array.from({ length: 12 }, (_, i) => `M${i + 1}`),
    visibleBars: [
      { id: "a", label: "A", data: Array.from({ length: 12 }, (_, i) => i + 1) },
      { id: "b", label: "B", data: Array.from({ length: 12 }, (_, i) => 12 - i) },
    ],
    visibleLines: [],
  });
  expect(dense.plotW).toBe(366);
  expect(dense.labelStep).toBe(3);
  expect(near(dense.slotW, 30.5)).toBe(true);
  expect(near(dense.barW, (30.5 - 12.2 - 3) / 2)).toBe(true);

  // Tiny slots clamp bar width to 4pt and span exceeds the slot.
  const crowded = computeComboChartLayout({
    width: 200,
    height: 240,
    labels: Array.from({ length: 20 }, (_, i) => `${i}`),
    visibleBars: [
      { id: "a", label: "A", data: Array.from({ length: 20 }, (_, i) => i + 1) },
      { id: "b", label: "B", data: Array.from({ length: 20 }, (_, i) => 20 - i) },
    ],
    visibleLines: [],
  });
  expect(crowded.plotW).toBe(136);
  expect(crowded.barW).toBe(4);
  expect(crowded.barGroupSpan).toBe(4 * 2 + 3);

  // Invalid width/height fall back to 480×240; custom bar radius clamps later.
  const fallback = computeComboChartLayout({
    width: Number.NaN,
    height: 0,
    labels: ["A"],
    visibleBars: BASIC_BARS,
    visibleLines: [],
    barRadius: 12,
  });
  expect(fallback.width).toBe(480);
  expect(fallback.height).toBe(240);
  expect(fallback.plotW).toBe(416);
  expect(fallback.barRadius).toBe(12);

  // --- Geometry helpers (basic 430×240 layout) ---
  expect(comboSlotStart(layout, 0)).toBe(48);
  expect(comboSlotStart(layout, 2)).toBe(215);
  expect(comboSlotCenterX(layout, 0)).toBe(89.75);
  expect(comboSlotCenterX(layout, 3)).toBe(340.25);
  expect(comboGroupStart(layout, 0)).toBe(60.25);
  expect(comboGroupStart(layout, 1)).toBe(143.75);
  expect(comboLeftY(layout, 0)).toBe(212);
  expect(comboLeftY(layout, 250)).toBe(14);
  expect(comboLeftY(layout, 125)).toBe(113);
  expect(near(comboLeftY(layout, 120), 116.96)).toBe(true);
  expect(Number.isNaN(comboLeftY(layout, Number.NaN))).toBe(true);
  expect(comboRightY(layout, 20)).toBe(212);
  expect(comboRightY(layout, 40)).toBe(14);
  expect(comboRightY(layout, 30)).toBe(113);
  expect(Number.isNaN(comboRightY(layout, Number.POSITIVE_INFINITY))).toBe(true);

  // --- Hover slot resolution with ±12pt tolerance and clamping ---
  expect(resolveComboHoverSlot(35, layout)).toBeNull();
  expect(resolveComboHoverSlot(36, layout)).toBe(0);
  expect(resolveComboHoverSlot(47.9, layout)).toBe(0);
  expect(resolveComboHoverSlot(48, layout)).toBe(0);
  expect(resolveComboHoverSlot(89.75, layout)).toBe(0);
  expect(resolveComboHoverSlot(131.49, layout)).toBe(0);
  expect(resolveComboHoverSlot(131.5, layout)).toBe(1);
  expect(resolveComboHoverSlot(256.75, layout)).toBe(2);
  expect(resolveComboHoverSlot(381.9, layout)).toBe(3);
  expect(resolveComboHoverSlot(382, layout)).toBe(3);
  expect(resolveComboHoverSlot(394, layout)).toBe(3);
  expect(resolveComboHoverSlot(394.1, layout)).toBeNull();
  expect(resolveComboHoverSlot(Number.NaN, layout)).toBeNull();

  // --- Grouped bar rects ---
  const bars = BASIC_BARS.map((s, i) => ({ ...s, color: i === 0 ? "#111111" : "#222222" }));
  const rects = comboBarRects(layout, bars, null);
  expect(rects.length).toBe(8);
  expect(rects[0]).toMatchObject({
    category: 0,
    seriesIndex: 0,
    id: "revenue",
    x: 60.25,
    width: 28,
    radius: 4,
    color: "#111111",
    opacity: 0.88,
    dimmed: false,
  });
  expectNear([rects[0]!.y, rects[0]!.height], [116.96, 95.04]);
  expect(rects[1]).toMatchObject({ id: "cost", x: 91.25, color: "#222222" });
  expectNear([rects[1]!.y, rects[1]!.height], [148.64, 63.36]);
  // Hovering slot 1 dims every other slot to 0.42.
  const dim = comboBarRects(layout, bars, 1);
  expect(dim.filter((r) => r.dimmed).map((r) => r.category)).toEqual([0, 0, 2, 2, 3, 3]);
  expect(dim[0]!.opacity).toBe(0.42);
  expect(dim[2]!.opacity).toBe(0.88);
  expect(dim[2]!.dimmed).toBe(false);
  expect(dim[3]!.opacity).toBe(0.88);
  expect(dim[4]!.opacity).toBe(0.42);
  // Custom radius clamps to half the bar width.
  const round = comboBarRects(layout, [{ ...bars[0]!, color: "#111111" }], null);
  expect(round.length).toBe(4);
  expect(round[0]!.radius).toBe(4);
  const bigRad = computeComboChartLayout({
    width: 430,
    height: 240,
    labels: ["Q1", "Q2"],
    visibleBars: [{ id: "a", label: "A", data: [1, 2] }],
    visibleLines: [],
    barRadius: 50,
  });
  const clamped = comboBarRects(bigRad, [{ ...bars[0]!, color: "#111111" }], null);
  expect(clamped[0]!.radius).toBe(14);

  // Negative grouped bars: below-zero bars start at zero and extend downward.
  const negLayout = computeComboChartLayout({
    width: 430,
    height: 240,
    labels: ["A", "B"],
    visibleBars: [{ id: "d", label: "D", data: [10, -8] }],
    visibleLines: [],
  });
  expect(negLayout.leftScale.minVal).toBe(-10);
  expect(negLayout.leftScale.maxVal).toBe(15);
  expect(negLayout.leftScale.ticks).toEqual([-10, -5, 0, 5, 10, 15]);
  expect(near(negLayout.leftZeroY, 132.8)).toBe(true);
  const negRects = comboBarRects(
    negLayout,
    [{ id: "d", label: "D", data: [10, -8], color: "#111111" }],
    null
  );
  expect(negRects.length).toBe(2);
  expect(near(negRects[0]!.x, 125.5)).toBe(true);
  expectNear([negRects[0]!.y, negRects[0]!.height], [53.6, 79.2]);
  expectNear([negRects[1]!.x, negRects[1]!.y, negRects[1]!.height], [308.5, 132.8, 63.36]);

  // Zero-height bars keep a 2pt minimum; non-finite values are skipped.
  const zeroLayout = computeComboChartLayout({
    width: 430,
    height: 240,
    labels: ["A", "B"],
    visibleBars: [{ id: "z", label: "Z", data: [0, 10] }],
    visibleLines: [],
  });
  const zeroRects = comboBarRects(
    zeroLayout,
    [{ id: "z", label: "Z", data: [0, 10], color: "#111111" }],
    null
  );
  expect(zeroRects.length).toBe(2);
  expect(zeroRects[0]!.height).toBe(2);
  expect(near(zeroRects[0]!.y, zeroLayout.leftZeroY)).toBe(true);
  const sparse = comboBarRects(
    layout,
    [{ id: "x", label: "X", data: [Number.NaN, 5], color: "#111111" }],
    null
  );
  expect(sparse.map((r) => r.category)).toEqual([1]);
  expect(comboBarRects(layout, [], 0)).toEqual([]);

  // --- Stacked bar rects ---
  const stackColored = STACK_BARS.map((s, i) => ({ ...s, color: i === 0 ? "#111111" : "#222222" }));
  const stackedRects = comboBarRects(stacked, stackColored, null);
  expect(stackedRects.length).toBe(6);
  expect(stackedRects[0]).toMatchObject({
    category: 0,
    seriesIndex: 0,
    id: "core",
    width: 40,
    radius: 1.5,
    opacity: 0.9,
  });
  expectNear(
    [stackedRects[0]!.x, stackedRects[0]!.y, stackedRects[0]!.height],
    [48 + (334 / 3 - 40) / 2, 156.4, 35.6]
  );
  expect(stackedRects[1]).toMatchObject({ id: "edge", radius: 4 });
  expectNear(
    [stackedRects[1]!.x, stackedRects[1]!.y, stackedRects[1]!.height],
    [48 + (334 / 3 - 40) / 2, 129.7, 26.7]
  );
  const stackedHover = comboBarRects(stacked, stackColored, 1);
  expect(stackedHover[0]!.opacity).toBe(0.42);
  expect(stackedHover[0]!.dimmed).toBe(true);
  expect(stackedHover[2]!.opacity).toBe(0.9);
  expect(stackedHover[2]!.dimmed).toBe(false);

  // --- Line points on the right axis ---
  const pts = comboLinePoints(layout, BASIC_LINES[0]!);
  expect(pts.map((p) => p.x)).toEqual([89.75, 173.25, 256.75, 340.25]);
  expectNear(
    pts.map((p) => p.y),
    [192.2, 132.8, 162.5, 73.4]
  );
  const gapPts = comboLinePoints(layout, { id: "g", label: "G", data: [22, Number.NaN, 25] });
  expect(gapPts.length).toBe(3);
  expect(Number.isNaN(gapPts[1]!.y)).toBe(true);
  expect(near(gapPts[2]!.y, 162.5)).toBe(true);

  // --- Readout ---
  expect(buildComboReadout(0, ["Q1", "Q2"], BASIC_BARS, BASIC_LINES)).toBe(
    "Q1: Revenue 120, Cost 80, Margin 22"
  );
  const pct = (v: number) => `${v}%`;
  expect(buildComboReadout(2, ["Q1", "Q2", "Q3"], BASIC_BARS, BASIC_LINES, undefined, pct)).toBe(
    "Q3: Revenue 150, Cost 95, Margin 25%"
  );
  expect(buildComboReadout(null, ["Q1"], BASIC_BARS, BASIC_LINES)).toBe("");
  expect(buildComboReadout(9, ["Q1"], BASIC_BARS, BASIC_LINES)).toBe("");
  expect(buildComboReadout(0, [], BASIC_BARS, BASIC_LINES)).toBe("");
  expect(
    buildComboReadout(
      1,
      ["A", "B"],
      [{ id: "only", label: "Only", data: [5] }],
      BASIC_LINES,
      (v) => `#${v}`,
      pct
    )
  ).toBe("B: Margin 28%");
});

test("drawComboChart paints dual-axis grid, hover band, grouped/stacked bars, lines, points, reference lines and crosshair", () => {
  const palette = {
    gridLine: "#cccccc",
    hover: "#eeeeee",
    surface: "#ffffff",
    referenceLine: "#bbbbbb",
    crosshair: "#444444",
  };
  const makeCx = () => {
    const calls: any[] = [];
    const cx: any = {
      fillStyle: "" as any,
      strokeStyle: "" as any,
      lineWidth: 0,
      lineCap: "butt",
      lineJoin: "miter",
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
      arc(x: number, y: number, r: number, a0: number, a1: number) {
        calls.push(["arc", x, y, r, a0, a1]);
      },
      stroke(path?: unknown) {
        calls.push([
          "stroke",
          this.strokeStyle,
          this.lineWidth,
          this.lineCap,
          [...this.dash],
          path !== undefined,
        ]);
      },
      setLineDash(d: number[]) {
        this.dash = d;
      },
      roundRect(x: number, y: number, w: number, h: number, r: number) {
        calls.push(["roundRect", x, y, w, h, r]);
      },
      fill() {
        calls.push(["fill", this.fillStyle, this.globalAlpha]);
      },
    };
    return { cx, calls };
  };

  const layout = computeComboChartLayout({
    width: 430,
    height: 240,
    labels: ["Q1", "Q2", "Q3", "Q4"],
    visibleBars: BASIC_BARS,
    visibleLines: BASIC_LINES,
  });
  const bars = [
    { ...BASIC_BARS[0]!, color: "#111111" },
    { ...BASIC_BARS[1]!, color: "#222222" },
  ];
  const lines = [{ ...BASIC_LINES[0]!, color: "#333333" }];

  // --- Grouped bars + line, no hover ---
  {
    const { cx, calls } = makeCx();
    drawComboChart(cx, {
      layout,
      bars,
      lines,
      curve: "smooth",
      showGrid: true,
      hoverIdx: null,
      palette,
    });
    expect(calls[0]).toEqual(["save"]);
    expect(calls.at(-1)).toEqual(["restore", 1]);
    // Six horizontal grid strokes at the left ticks.
    const grid = calls.filter((c) => c[0] === "stroke" && c[1] === "#cccccc");
    expect(grid.length).toBe(6);
    grid.forEach((g) => {
      expect(g[2]).toBe(1);
      expect(g[3]).toBe("butt");
      expect(g[5]).toBe(false);
    });
    const gridMoves = calls
      .filter(
        (c, i) =>
          c[0] === "moveTo" &&
          i + 2 < calls.length &&
          calls[i + 1]?.[0] === "lineTo" &&
          calls[i + 2]?.[0] === "stroke" &&
          calls[i + 2]?.[1] === "#cccccc"
      )
      .slice(0, 6);
    expectNear(
      gridMoves.map((m) => m[2]),
      [212, 172.4, 132.8, 93.2, 53.6, 14]
    );
    expect(gridMoves.every((m) => m[1] === 48)).toBe(true);
    const gridLines = calls.filter((c) => c[0] === "lineTo" && c[1] === 382);
    expect(gridLines.length).toBeGreaterThanOrEqual(6);
    // No hover band / crosshair when nothing is hovered.
    expect(calls.filter((c) => c[0] === "roundRect" && c[5] === 6).length).toBe(0);
    expect(calls.filter((c) => c[0] === "arc").length).toBe(0);
    // Eight grouped bars: radius 4, alpha 0.88, alternating colours.
    const rounds = calls.filter((c) => c[0] === "roundRect");
    expect(rounds.length).toBe(8);
    expect(rounds.every((r) => r[5] === 4)).toBe(true);
    expectNear(
      [rounds[0]![1], rounds[0]![2], rounds[0]![3], rounds[0]![4]],
      [60.25, 116.96, 28, 95.04]
    );
    expectNear(
      [rounds[1]![1], rounds[1]![2], rounds[1]![3], rounds[1]![4]],
      [91.25, 148.64, 28, 63.36]
    );
    const fills = calls.filter((c) => c[0] === "fill");
    expect(fills.length).toBe(8);
    expect(fills.map((f) => `${f[1]}:${f[2]}`)).toEqual([
      "#111111:0.88",
      "#222222:0.88",
      "#111111:0.88",
      "#222222:0.88",
      "#111111:0.88",
      "#222222:0.88",
      "#111111:0.88",
      "#222222:0.88",
    ]);
    // Single line path stroke: 2pt, round caps/joins, no dash, Path2D argument.
    const lineStrokes = calls.filter((c) => c[0] === "stroke" && c[1] === "#333333");
    expect(lineStrokes.length).toBe(1);
    expect(lineStrokes[0]).toEqual(["stroke", "#333333", 2, "round", [], true]);
  }

  // --- Hovered Q3: slot band, dimmed bars, crosshair and active line dot ---
  {
    const { cx, calls } = makeCx();
    drawComboChart(cx, {
      layout,
      bars,
      lines,
      curve: "smooth",
      showGrid: false,
      hoverIdx: 2,
      palette,
    });
    expect(calls.filter((c) => c[0] === "stroke" && c[1] === "#cccccc").length).toBe(0);
    const bands = calls.filter((c) => c[0] === "roundRect" && c[5] === 6);
    expect(bands.length).toBe(1);
    expectNear([bands[0][1], bands[0][2], bands[0][3], bands[0][4]], [217, 14, 79.5, 198]);
    const bandFill = calls.find((c) => c[0] === "fill");
    expect(bandFill).toEqual(["fill", "#eeeeee", 1]);
    const rounds = calls.filter((c) => c[0] === "roundRect" && c[5] === 4);
    expect(rounds.length).toBe(8);
    const fills = calls.filter((c) => c[0] === "fill");
    expect(fills.slice(1, 9).map((f) => `${f[1]}:${f[2]}`)).toEqual([
      "#111111:0.42",
      "#222222:0.42",
      "#111111:0.42",
      "#222222:0.42",
      "#111111:0.88",
      "#222222:0.88",
      "#111111:0.42",
      "#222222:0.42",
    ]);
    // Crosshair dash [3,3] at slot centre from padTop to bottom.
    const cross = calls.filter((c) => c[0] === "stroke" && c[1] === "#444444");
    expect(cross.length).toBe(1);
    expect(cross[0][2]).toBe(1);
    expect(cross[0][4]).toEqual([3, 3]);
    const crossMove = calls.find((c) => c[0] === "moveTo" && c[1] === 256.75 && c[2] === 14);
    const crossLine = calls.find((c) => c[0] === "lineTo" && c[1] === 256.75 && c[2] === 212);
    expect(crossMove).toBeDefined();
    expect(crossLine).toBeDefined();
    // Active dot at Q3 margin (25 → y 162.5) with surface fill + 2pt line stroke.
    const arcs = calls.filter((c) => c[0] === "arc");
    expect(arcs.length).toBe(1);
    expectNear([arcs[0][1], arcs[0][2], arcs[0][3]], [256.75, 162.5, 4]);
    const dotFill = calls.filter((c) => c[0] === "fill").at(-1);
    expect(dotFill).toEqual(["fill", "#ffffff", 1]);
    const dotStroke = calls.filter((c) => c[0] === "stroke" && c[1] === "#333333" && c[2] === 2);
    expect(dotStroke.length).toBe(2); // line path + dot ring
    expect(dotStroke[1]).toEqual(["stroke", "#333333", 2, "butt", [], false]);
  }

  // --- Dashed lines ---
  {
    const { cx, calls } = makeCx();
    drawComboChart(cx, {
      layout,
      bars,
      lines: [{ ...lines[0]!, dashed: true }],
      curve: "linear",
      showGrid: false,
      hoverIdx: null,
      palette,
    });
    const lineStroke = calls.find((c) => c[0] === "stroke" && c[1] === "#333333");
    expect(lineStroke?.[4]).toEqual([4, 4]);
  }

  // --- Stacked bars: 0.9 alpha, 1.5pt inner radius, last bar radius 4 ---
  {
    const stackLayout = computeComboChartLayout({
      width: 430,
      height: 220,
      labels: ["A", "B", "C"],
      visibleBars: STACK_BARS,
      visibleLines: STACK_LINES,
      stackedBars: true,
    });
    const { cx, calls } = makeCx();
    drawComboChart(cx, {
      layout: stackLayout,
      bars: [
        { ...STACK_BARS[0]!, color: "#111111" },
        { ...STACK_BARS[1]!, color: "#222222" },
      ],
      lines: [],
      curve: "smooth",
      showGrid: false,
      hoverIdx: null,
      palette,
    });
    const rounds = calls.filter((c) => c[0] === "roundRect");
    expect(rounds.length).toBe(6);
    expect(rounds.slice(0, 2).map((r) => r[5])).toEqual([1.5, 4]);
    const groupX = 48 + (334 / 3 - 40) / 2;
    expectNear([rounds[0][1], rounds[0][2], rounds[0][3], rounds[0][4]], [groupX, 156.4, 40, 35.6]);
    expectNear([rounds[1][1], rounds[1][2], rounds[1][3], rounds[1][4]], [groupX, 129.7, 40, 26.7]);
    const fills = calls.filter((c) => c[0] === "fill");
    expect(fills.map((f) => `${f[1]}:${f[2]}`)).toEqual([
      "#111111:0.9",
      "#222222:0.9",
      "#111111:0.9",
      "#222222:0.9",
      "#111111:0.9",
      "#222222:0.9",
    ]);
    // No line strokes when there are no visible lines.
    expect(calls.filter((c) => c[0] === "stroke").length).toBe(0);
  }

  // --- Single-point line → 4pt dot with 2pt surface ring ---
  {
    const single = computeComboChartLayout({
      width: 430,
      height: 200,
      labels: ["Only"],
      visibleBars: [],
      visibleLines: [{ id: "v", label: "V", data: [42] }],
    });
    expect(single.hasBars).toBe(false);
    expect(single.hasLines).toBe(true);
    expect(single.rightScale.ticks).toEqual([38, 40, 42, 44, 46, 48]);
    const { cx, calls } = makeCx();
    drawComboChart(cx, {
      layout: single,
      bars: [],
      lines: [{ id: "v", label: "V", data: [42], color: "#333333" }],
      curve: "smooth",
      showGrid: false,
      hoverIdx: null,
      palette,
    });
    const arcs = calls.filter((c) => c[0] === "arc");
    expect(arcs.length).toBe(1);
    expectNear([arcs[0][1], arcs[0][2], arcs[0][3]], [215, 108.8, 4]);
    expect(calls.filter((c) => c[0] === "fill")).toEqual([["fill", "#333333", 1]]);
    expect(calls.filter((c) => c[0] === "stroke")).toEqual([
      ["stroke", "#ffffff", 2, "butt", [], false],
    ]);
  }

  // --- Reference lines bound to left/right axes + custom colours ---
  {
    const refs = [
      { value: 120, label: "Left target" },
      { value: 25, axis: "right" as const, label: "Right target", colorVar: "danger" },
      { value: 130, colorVar: "override", dashed: false },
    ];
    const refLayout = computeComboChartLayout({
      width: 430,
      height: 240,
      labels: ["Q1", "Q2"],
      visibleBars: [{ id: "rev", label: "Rev", data: [100, 150] }],
      visibleLines: [{ id: "rate", label: "Rate", data: [20, 30] }],
      referenceLines: refs,
    });
    expect(refLayout.leftScale.ticks).toEqual([0, 50, 100, 150, 200]);
    expect(refLayout.rightScale.ticks).toEqual([18, 20, 22, 24, 26, 28, 30, 32]);
    const { cx, calls } = makeCx();
    drawComboChart(cx, {
      layout: refLayout,
      bars: [{ id: "rev", label: "Rev", data: [100, 150], color: "#111111" }],
      lines: [{ id: "rate", label: "Rate", data: [20, 30], color: "#333333" }],
      curve: "smooth",
      showGrid: false,
      hoverIdx: 1,
      referenceLines: refs,
      palette,
      resolveOverride: (v: string) => (v === "danger" ? "#3366ff" : v === "override" ? "#abcdef" : "#000000"),
    });
    const refStrokes = calls.filter(
      (c) =>
        c[0] === "stroke" && (c[1] === "#bbbbbb" || c[1] === "#3366ff" || c[1] === "#abcdef")
    );
    expect(refStrokes.length).toBe(3);
    expect(refStrokes[0]).toEqual(["stroke", "#bbbbbb", 1.25, "butt", [4, 3], false]);
    expect(refStrokes[1]).toEqual(["stroke", "#3366ff", 1.25, "butt", [4, 3], false]);
    expect(refStrokes[2]).toEqual(["stroke", "#abcdef", 1.25, "butt", [], false]);
    const refMoves = refStrokes.map((s) => calls[calls.indexOf(s) - 2]);
    expectNear(
      refMoves.map((m) => m[2]),
      [93.2, 113, 83.3]
    );
    expect(refMoves.every((m) => m[1] === 48)).toBe(true);
    // Crosshair at Q2 centre (298.5) and active dot at rate 30.
    const cross = calls.filter((c) => c[0] === "stroke" && c[1] === "#444444");
    expect(cross.length).toBe(1);
    expect(cross[0][4]).toEqual([3, 3]);
    const arcs = calls.filter((c) => c[0] === "arc");
    expect(arcs.length).toBe(1);
    expectNear([arcs[0][1], arcs[0][2], arcs[0][3]], [298.5, 14 + 198 - (12 / 14) * 198, 4]);
  }

  // --- No bars → grid from right ticks ---
  {
    const lineOnly = computeComboChartLayout({
      width: 430,
      height: 240,
      labels: ["Jan", "Feb"],
      visibleBars: [],
      visibleLines: [{ id: "a", label: "A", data: [100, 200] }],
    });
    expect(lineOnly.hasBars).toBe(false);
    expect(lineOnly.rightScale.ticks).toEqual([80, 100, 120, 140, 160, 180, 200, 220]);
    const { cx, calls } = makeCx();
    drawComboChart(cx, {
      layout: lineOnly,
      bars: [],
      lines: [{ id: "a", label: "A", data: [100, 200], color: "#333333" }],
      curve: "step",
      showGrid: true,
      hoverIdx: null,
      palette,
    });
    const grid = calls.filter((c) => c[0] === "stroke" && c[1] === "#cccccc");
    expect(grid.length).toBe(8);
    const gridMoves = calls
      .filter(
        (c, i) =>
          c[0] === "moveTo" &&
          calls[i + 1]?.[0] === "lineTo" &&
          calls[i + 2]?.[0] === "stroke" &&
          calls[i + 2]?.[1] === "#cccccc"
      )
      .slice(0, 8);
    // rightY(tick) with right scale 80..220 over plotH 198 from top 14.
    expectNear(
      gridMoves.map((m) => m[2]),
      [80, 100, 120, 140, 160, 180, 200, 220].map(
        (t) => 14 + 198 - ((t - 80) / 140) * 198
      )
    );
  }

  // --- Invalid viewport guard ---
  {
    const { cx, calls } = makeCx();
    drawComboChart(cx, {
      layout: { ...layout, width: 0 },
      bars,
      lines,
      curve: "smooth",
      showGrid: true,
      hoverIdx: null,
      palette,
    });
    expect(calls).toEqual([]);
  }

  // --- Look draw wrapper scales the canvas and delegates ---
  {
    const look = comboChartLook({
      width: () => 430,
      height: () => 240,
      labels: () => ["Q1", "Q2", "Q3", "Q4"],
      barSeries: () => BASIC_BARS,
      lineSeries: () => BASIC_LINES,
      showGrid: () => false,
    });
    const { cx, calls } = makeCx();
    cx.scale = (sx: number, sy: number) => {
      calls.push(["scale", sx, sy]);
    };
    look.draw(cx, 860, 480);
    expect(calls[0]).toEqual(["save"]);
    expect(calls[1]).toEqual(["scale", 2, 2]);
    expect(calls.at(-1)).toEqual(["restore", 1]);
    expect(calls.some((c) => c[0] === "stroke" && c[1] !== "#cccccc")).toBe(true);
  }
});

test("ToneComboChart renders legend, ticks, captions, categories, reference labels and empty states", async () => {
  const app = await open("./entries/combo-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 2200,
    platform: "linux",
  });
  await app.waitFor("id:cm-basic-plot", { timeout: 3000 });
  await app.wait(200);

  // Basic: 430×240 wrap, full-size plot overlay, 22pt top padding with captions.
  const wrap = app.layout("id:cm-basic-plot-wrap")!;
  expect(wrap.width).toBe(430);
  expect(wrap.height).toBe(240);
  const plot = app.layout("id:cm-basic-plot")!;
  expect(plot.x - wrap.x).toBe(0);
  expect(plot.y - wrap.y).toBe(0);
  expect(plot.width).toBe(430);
  expect(plot.height).toBe(240);
  expect(app.shows("id:cm-basic-canvas")).toBe(true);
  expect(app.texts("id:cm-basic-axis-left")).toEqual(["Revenue"]);
  expect(app.texts("id:cm-basic-axis-right")).toEqual(["Margin %"]);
  // Left 0..250 step 50, right 20..40 step 5.
  expect(app.texts("id:cm-basic-ltick-0")).toEqual(["0"]);
  expect(app.texts("id:cm-basic-ltick-1")).toEqual(["50"]);
  expect(app.texts("id:cm-basic-ltick-5")).toEqual(["250"]);
  expect(app.shows("id:cm-basic-ltick-6")).toBe(false);
  expect(app.texts("id:cm-basic-rtick-0")).toEqual(["20"]);
  expect(app.texts("id:cm-basic-rtick-4")).toEqual(["40"]);
  expect(app.shows("id:cm-basic-rtick-5")).toBe(false);
  expect(app.texts("id:cm-basic-category-0")).toEqual(["Q1"]);
  expect(app.texts("id:cm-basic-category-1")).toEqual(["Q2"]);
  expect(app.texts("id:cm-basic-category-3")).toEqual(["Q4"]);
  expect(app.texts("id:cm-basic-live")[0] ?? "").toBe("");
  expect(app.shows("id:cm-basic-tooltip")).toBe(false);
  expect(app.shows("id:cm-basic-ref-label-0")).toBe(false);

  // Legend: bar dots (8×8 r2) then line marker (12×2 r1), default chart colours.
  expect(app.texts("id:cm-basic-legend-revenue")).toEqual(["Revenue"]);
  expect(app.texts("id:cm-basic-legend-cost")).toEqual(["Cost"]);
  expect(app.texts("id:cm-basic-legend-margin")).toEqual(["Margin"]);
  expect(app.accessibility("id:cm-basic-legend-revenue")!.role).toBe("button");
  expect(app.accessibility("id:cm-basic-legend-revenue")!.label).toBe("Revenue");
  expect(app.accessibility("id:cm-basic-legend-revenue")!.pressed).toBe("true");
  const revMark = app.layout("id:cm-basic-legend-marker-revenue")!;
  expect(revMark.width).toBe(8);
  expect(revMark.height).toBe(8);
  let markStyle = app.viewStyle("id:cm-basic-legend-marker-revenue")!;
  expect(markStyle.cornerRadii).toEqual([2, 2, 2, 2]);
  expect(markStyle.backgroundColor).toBe(resolveChartColor(0));
  expect(app.viewStyle("id:cm-basic-legend-marker-cost")!.backgroundColor).toBe(
    resolveChartColor(1)
  );
  const lineMark = app.layout("id:cm-basic-legend-marker-margin")!;
  expect(lineMark.width).toBe(12);
  expect(lineMark.height).toBe(2);
  markStyle = app.viewStyle("id:cm-basic-legend-marker-margin")!;
  expect(markStyle.cornerRadii).toEqual([1, 1, 1, 1]);
  expect(markStyle.backgroundColor).toBe(resolveChartColor(2));

  // Stacked: no captions, 220 height, 0..100 left and 35..65 right ticks.
  expect(app.layout("id:cm-stacked-plot-wrap")!.height).toBe(220);
  expect(app.shows("id:cm-stacked-axis-left")).toBe(false);
  expect(app.shows("id:cm-stacked-axis-right")).toBe(false);
  expect(app.texts("id:cm-stacked-ltick-0")).toEqual(["0"]);
  expect(app.texts("id:cm-stacked-ltick-5")).toEqual(["100"]);
  expect(app.texts("id:cm-stacked-rtick-0")).toEqual(["35"]);
  expect(app.texts("id:cm-stacked-rtick-6")).toEqual(["65"]);
  expect(app.texts("id:cm-stacked-category-0")).toEqual(["A"]);
  expect(app.texts("id:cm-stacked-category-2")).toEqual(["C"]);
  expect(app.texts("id:cm-stacked-legend-core")).toEqual(["Core"]);
  expect(app.texts("id:cm-stacked-legend-edge")).toEqual(["Edge"]);
  expect(app.texts("id:cm-stacked-legend-rate")).toEqual(["Rate"]);

  // Lines only: no left ticks, grid follows the right scale.
  expect(app.layout("id:cm-lineonly-plot-wrap")!.height).toBe(240);
  expect(app.shows("id:cm-lineonly-ltick-0")).toBe(false);
  expect(app.texts("id:cm-lineonly-rtick-0")).toEqual(["50"]);
  expect(app.texts("id:cm-lineonly-rtick-4")).toEqual(["250"]);
  expect(app.shows("id:cm-lineonly-axis-left")).toBe(false);
  expect(app.shows("id:cm-lineonly-axis-right")).toBe(false);
  expect(app.texts("id:cm-lineonly-category-0")).toEqual(["Jan"]);
  expect(app.texts("id:cm-lineonly-category-2")).toEqual(["Mar"]);
  expect(app.texts("id:cm-lineonly-legend-latency")).toEqual(["Latency"]);
  expect(app.texts("id:cm-lineonly-legend-p95")).toEqual(["P95"]);

  // Bars only: right caption hidden even if provided, no right ticks.
  expect(app.layout("id:cm-nolines-plot-wrap")!.height).toBe(160);
  expect(app.shows("id:cm-nolines-rtick-0")).toBe(false);
  expect(app.shows("id:cm-nolines-axis-right")).toBe(false);
  expect(app.shows("id:cm-nolines-axis-left")).toBe(false);
  expect(app.texts("id:cm-nolines-ltick-0")).toEqual(["0"]);
  expect(app.texts("id:cm-nolines-ltick-5")).toEqual(["25"]);
  expect(app.texts("id:cm-nolines-legend-s")).toEqual(["S"]);

  // Reference labels: only labelled lines get text; legend hidden when showLegend=false.
  expect(app.texts("id:cm-refs-ref-label-0")).toEqual(["Left target"]);
  expect(app.texts("id:cm-refs-ref-label-1")).toEqual(["Right target"]);
  expect(app.shows("id:cm-refs-ref-label-2")).toBe(false);
  expect(app.shows("id:cm-refs-legend")).toBe(false);
  expect(app.texts("id:cm-refs-ltick-0")).toEqual(["0"]);
  expect(app.texts("id:cm-refs-ltick-4")).toEqual(["200"]);
  expect(app.texts("id:cm-refs-rtick-0")).toEqual(["18"]);
  expect(app.texts("id:cm-refs-rtick-7")).toEqual(["32"]);
  expect(app.texts("id:cm-refs-category-0")).toEqual(["Q1"]);

  // Single point: only right ticks 38..48.
  expect(app.shows("id:cm-single-ltick-0")).toBe(false);
  expect(app.texts("id:cm-single-rtick-0")).toEqual(["38"]);
  expect(app.texts("id:cm-single-rtick-5")).toEqual(["48"]);
  expect(app.texts("id:cm-single-category-0")).toEqual(["Only"]);

  // Linear curve: fractional right ticks format with one decimal (span 3).
  expect(app.texts("id:cm-linear-ltick-0")).toEqual(["0"]);
  expect(app.texts("id:cm-linear-ltick-4")).toEqual(["4"]);
  expect(app.texts("id:cm-linear-rtick-0")).toEqual(["0.5"]);
  expect(app.texts("id:cm-linear-rtick-6")).toEqual(["3.5"]);

  expect(app.shows("id:cm-nogrid-plot")).toBe(true);

  // Accessibility: plot overlay role image with label and empty description.
  const plotA11y = app.accessibility("id:cm-basic-plot")!;
  expect(plotA11y.role).toBe("image");
  expect(plotA11y.label).toBe("Dual-axis combination chart");
  expect(plotA11y.description ?? "").toBe("");

  // Empty states: zh/en/custom labels, 110pt boxes, subtle fill + border + 16pt radius.
  expect(app.texts("id:cm-empty-empty-text")).toEqual(["No data"]);
  expect(app.texts("id:cm-empty-zh-empty-text")).toEqual(["暂无数据"]);
  expect(app.texts("id:cm-empty-custom-empty-text")).toEqual(["Nothing yet"]);
  expect(app.layout("id:cm-empty-empty")!.height).toBe(110);
  expect(app.layout("id:cm-empty-empty")!.width).toBe(430);
  expect(app.accessibility("id:cm-empty-empty")!.role).toBe("image");
  expect(app.accessibility("id:cm-empty-empty")!.label).toBe(
    "Dual-axis combination chart"
  );
  const emptyStyle = app.viewStyle("id:cm-empty-empty")!;
  expect(emptyStyle.backgroundColor).toBe("#fafafaff");
  expect(emptyStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(emptyStyle.borderColors![0]).toBe("#e8e8ebff");
  expect(emptyStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.shows("id:cm-empty-plot")).toBe(false);
});

test("ToneComboChart keyboard stepping, activation, pointer hover/tap and tooltip positioning", async () => {
  const app = await open("./entries/combo-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 2200,
    platform: "linux",
  });
  await app.waitFor("id:cm-kbd-plot", { timeout: 3000 });
  await app.wait(150);

  // First Tab focuses the keyboard chart plot; focus selects the first category.
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:cm-kbd-live")[0] === "K1: B 10, L 5", {
    timeout: 3000,
  });
  expect(app.shows("id:cm-kbd-tooltip")).toBe(true);
  expect(app.texts("id:cm-kbd-tooltip-label")).toEqual(["K1"]);
  expect(app.texts("id:cm-kbd-tooltip-value-b")).toEqual(["10"]);
  expect(app.texts("id:cm-kbd-tooltip-value-l")).toEqual(["5"]);
  expect(app.accessibility("id:cm-kbd-plot")!.role).toBe("image");
  expect(app.accessibility("id:cm-kbd-plot")!.label).toBe("Keyboard combo");
  expect(app.accessibility("id:cm-kbd-plot")!.description).toBe("K1: B 10, L 5");

  // Arrows step and clamp; End/Home jump; Escape clears; Left from null picks last.
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:cm-kbd-live")[0] === "K2: B 20, L 10", {
    timeout: 3000,
  });
  expect(app.texts("id:cm-kbd-tooltip-label")).toEqual(["K2"]);
  await app.keyboard.press("left");
  await app.waitUntil(() => app.texts("id:cm-kbd-live")[0] === "K1: B 10, L 5", {
    timeout: 3000,
  });
  await app.keyboard.press("left");
  await app.wait(80);
  expect(app.texts("id:cm-kbd-live")[0]).toBe("K1: B 10, L 5");
  await app.keyboard.press("end");
  await app.waitUntil(() => app.texts("id:cm-kbd-live")[0] === "K3: B 30, L 15", {
    timeout: 3000,
  });
  await app.keyboard.press("home");
  await app.waitUntil(() => app.texts("id:cm-kbd-live")[0] === "K1: B 10, L 5", {
    timeout: 3000,
  });
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cm-kbd-tooltip"), { timeout: 3000 });
  expect(app.texts("id:cm-kbd-live")[0] ?? "").toBe("");
  await app.keyboard.press("left");
  await app.waitUntil(() => app.texts("id:cm-kbd-live")[0] === "K3: B 30, L 15", {
    timeout: 3000,
  });

  // Enter and Space fire onPointClick exactly once with bars + lines values.
  await app.keyboard.press("enter");
  await app.waitUntil(() => (app.texts("id:cm-log")[0] ?? "").includes("kbd:2:K3:"), {
    timeout: 3000,
  });
  await app.keyboard.press("left");
  await app.waitUntil(() => app.texts("id:cm-kbd-live")[0] === "K2: B 20, L 10", {
    timeout: 3000,
  });
  await app.keyboard.press("space");
  await app.waitUntil(() => (app.texts("id:cm-log")[0] ?? "").includes("kbd:1:K2:"), {
    timeout: 3000,
  });
  const kbdLog = app.texts("id:cm-log")[0]!;
  expect(kbdLog).toContain('kbd:2:K3:{"b":30,"l":15}');
  expect(kbdLog).toContain('kbd:1:K2:{"b":20,"l":10}');
  expect((kbdLog.match(/kbd:2:K3:/g) ?? []).length).toBe(1);
  expect((kbdLog.match(/kbd:1:K2:/g) ?? []).length).toBe(1);

  // Pointer tap in Q1: readout, all three values, 176pt tooltip 102pt from the left.
  await app.press("id:cm-basic-plot", { position: { x: 89.75, y: 100 } });
  await app.waitUntil(
    () => app.texts("id:cm-basic-live")[0] === "Q1: Revenue 120, Cost 80, Margin 22%",
    { timeout: 3000 }
  );
  expect(app.texts("id:cm-basic-tooltip-label")).toEqual(["Q1"]);
  expect(app.texts("id:cm-basic-tooltip-value-revenue")).toEqual(["120"]);
  expect(app.texts("id:cm-basic-tooltip-value-cost")).toEqual(["80"]);
  expect(app.texts("id:cm-basic-tooltip-value-margin")).toEqual(["22%"]);
  expect(app.shows("id:cm-basic-tooltip-row-revenue")).toBe(true);
  expect(app.shows("id:cm-basic-tooltip-row-cost")).toBe(true);
  expect(app.shows("id:cm-basic-tooltip-row-margin")).toBe(true);
  expect(app.accessibility("id:cm-basic-plot")!.description).toBe(
    "Q1: Revenue 120, Cost 80, Margin 22%"
  );
  let tip = app.layout("id:cm-basic-tooltip")!;
  let wrapNow = app.layout("id:cm-basic-plot-wrap")!;
  expect(Math.round(tip.x - wrapNow.x)).toBe(102);
  expect(Math.round(tip.y - wrapNow.y)).toBe(10);
  expect(tip.width).toBe(176);
  expect(app.texts("id:cm-log")[0]).toContain(
    'basic:0:Q1:{"revenue":120,"cost":80,"margin":22}'
  );

  // Tap Q4 (right half): tooltip flips left of the slot → 152pt from the left.
  await app.press("id:cm-basic-plot", { position: { x: 340.25, y: 100 } });
  await app.waitUntil(
    () => app.texts("id:cm-basic-live")[0] === "Q4: Revenue 210, Cost 130, Margin 34%",
    { timeout: 3000 }
  );
  expect(app.texts("id:cm-basic-tooltip-label")).toEqual(["Q4"]);
  expect(app.texts("id:cm-basic-tooltip-value-margin")).toEqual(["34%"]);
  tip = app.layout("id:cm-basic-tooltip")!;
  wrapNow = app.layout("id:cm-basic-plot-wrap")!;
  expect(Math.round(tip.x - wrapNow.x)).toBe(152);
  expect(app.texts("id:cm-log")[0]).toContain(
    'basic:3:Q4:{"revenue":210,"cost":130,"margin":34}'
  );

  // Mouse hover at the plot centre resolves slot 2 (Q3); leaving clears it.
  await app.hover("id:cm-basic-plot");
  await app.waitUntil(
    () => app.texts("id:cm-basic-live")[0] === "Q3: Revenue 150, Cost 95, Margin 25%",
    { timeout: 3000 }
  );
  expect(app.texts("id:cm-basic-tooltip-label")).toEqual(["Q3"]);
  tip = app.layout("id:cm-basic-tooltip")!;
  wrapNow = app.layout("id:cm-basic-plot-wrap")!;
  expect(Math.round(tip.x - wrapNow.x)).toBe(69);
  await app.hover("id:cm-log");
  await app.waitUntil(() => !app.shows("id:cm-basic-tooltip"), { timeout: 3000 });
  expect(app.texts("id:cm-basic-live")[0] ?? "").toBe("");

  // Stacked: slot 1 centre → B with bars and line formatted separately.
  await app.press("id:cm-stacked-plot", { position: { x: 215, y: 80 } });
  await app.waitUntil(
    () => app.texts("id:cm-stacked-live")[0] === "B: Core 35, Edge 25, Rate 55%",
    { timeout: 3000 }
  );
  expect(app.texts("id:cm-stacked-tooltip-label")).toEqual(["B"]);
  expect(app.texts("id:cm-stacked-tooltip-value-core")).toEqual(["35"]);
  expect(app.texts("id:cm-stacked-tooltip-value-edge")).toEqual(["25"]);
  expect(app.texts("id:cm-stacked-tooltip-value-rate")).toEqual(["55%"]);
  const sWrap = app.layout("id:cm-stacked-plot-wrap")!;
  const sTip = app.layout("id:cm-stacked-tooltip")!;
  expect(Math.round(sTip.x - sWrap.x)).toBe(227);
  expect(app.texts("id:cm-log")[0]).toContain(
    'stacked:1:B:{"core":35,"edge":25,"rate":55}'
  );

  // Reference chart: Q1 at slot centre 131.5 → tooltip 144pt from the left.
  await app.press("id:cm-refs-plot", { position: { x: 131.5, y: 80 } });
  await app.waitUntil(() => app.texts("id:cm-refs-live")[0] === "Q1: Rev 100, Rate 20", {
    timeout: 3000,
  });
  const rWrap = app.layout("id:cm-refs-plot-wrap")!;
  const rTip = app.layout("id:cm-refs-tooltip")!;
  expect(Math.round(rTip.x - rWrap.x)).toBe(144);
  expect(app.texts("id:cm-log")[0]).toContain('refs:0:Q1:{"rev":100,"rate":20}');
});

test("ToneComboChart legend toggles bars and lines and keeps one series", async () => {
  const app = await open("./entries/combo-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 2200,
    platform: "linux",
  });
  await app.waitFor("id:cm-basic-legend-revenue", { timeout: 3000 });
  await app.wait(150);

  expect(app.accessibility("id:cm-basic-legend-revenue")!.pressed).toBe("true");
  expect(app.accessibility("id:cm-basic-legend-cost")!.pressed).toBe("true");
  expect(app.accessibility("id:cm-basic-legend-margin")!.pressed).toBe("true");
  await app.press("id:cm-basic-plot", { position: { x: 89.75, y: 100 } });
  await app.waitUntil(
    () => app.texts("id:cm-basic-live")[0] === "Q1: Revenue 120, Cost 80, Margin 22%",
    { timeout: 3000 }
  );

  // Hide Cost → row gone, readout drops Cost.
  await app.press("id:cm-basic-legend-cost");
  await app.waitUntil(
    () => app.accessibility("id:cm-basic-legend-cost")!.pressed === "false",
    { timeout: 3000 }
  );
  await app.waitUntil(
    () => app.texts("id:cm-basic-live")[0] === "Q1: Revenue 120, Margin 22%",
    { timeout: 3000 }
  );
  expect(app.shows("id:cm-basic-tooltip-row-cost")).toBe(false);
  expect(app.shows("id:cm-basic-tooltip-row-revenue")).toBe(true);
  expect(app.shows("id:cm-basic-tooltip-row-margin")).toBe(true);

  // Hide Revenue → only the line remains.
  await app.press("id:cm-basic-legend-revenue");
  await app.waitUntil(
    () => app.accessibility("id:cm-basic-legend-revenue")!.pressed === "false",
    { timeout: 3000 }
  );
  await app.waitUntil(() => app.texts("id:cm-basic-live")[0] === "Q1: Margin 22%", {
    timeout: 3000,
  });
  expect(app.shows("id:cm-basic-tooltip-row-revenue")).toBe(false);
  expect(app.texts("id:cm-basic-tooltip-value-margin")).toEqual(["22%"]);

  // Hiding the last visible series is blocked.
  await app.press("id:cm-basic-legend-margin");
  await app.wait(120);
  expect(app.accessibility("id:cm-basic-legend-margin")!.pressed).toBe("true");

  // Re-show Cost then Revenue → full readout returns.
  await app.press("id:cm-basic-legend-cost");
  await app.waitUntil(
    () => app.texts("id:cm-basic-live")[0] === "Q1: Cost 80, Margin 22%",
    { timeout: 3000 }
  );
  await app.press("id:cm-basic-legend-revenue");
  await app.waitUntil(
    () => app.texts("id:cm-basic-live")[0] === "Q1: Revenue 120, Cost 80, Margin 22%",
    { timeout: 3000 }
  );
  expect(app.accessibility("id:cm-basic-legend-revenue")!.pressed).toBe("true");
  expect(app.accessibility("id:cm-basic-legend-cost")!.pressed).toBe("true");

  // Stacked: hiding both bars keeps the line and switches the grid to the
  // right axis (left ticks disappear); hiding the last visible series is blocked.
  expect(app.accessibility("id:cm-stacked-legend-core")!.pressed).toBe("true");
  await app.press("id:cm-stacked-plot", { position: { x: 215, y: 80 } });
  await app.waitUntil(
    () => app.texts("id:cm-stacked-live")[0] === "B: Core 35, Edge 25, Rate 55%",
    { timeout: 3000 }
  );
  await app.press("id:cm-stacked-legend-core");
  await app.waitUntil(
    () => app.texts("id:cm-stacked-live")[0] === "B: Edge 25, Rate 55%",
    { timeout: 3000 }
  );
  expect(app.shows("id:cm-stacked-tooltip-row-core")).toBe(false);
  expect(app.shows("id:cm-stacked-tooltip-row-rate")).toBe(true);
  expect(app.shows("id:cm-stacked-ltick-0")).toBe(true);

  await app.press("id:cm-stacked-legend-edge");
  await app.waitUntil(
    () => app.texts("id:cm-stacked-live")[0] === "B: Rate 55%",
    { timeout: 3000 }
  );
  expect(app.shows("id:cm-stacked-ltick-0")).toBe(false);
  expect(app.texts("id:cm-stacked-rtick-0")).toEqual(["35"]);
  expect(app.accessibility("id:cm-stacked-legend-edge")!.pressed).toBe("false");

  // With only Rate visible, hiding it is blocked.
  await app.press("id:cm-stacked-legend-rate");
  await app.wait(120);
  expect(app.accessibility("id:cm-stacked-legend-rate")!.pressed).toBe("true");
});

test("ToneChartSyncProvider syncs combo charts and honours controlled index", async () => {
  const app = await open("./entries/combo-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 2200,
    platform: "linux",
  });
  await app.waitFor("id:cm-sync-a-plot", { timeout: 3000 });
  await app.wait(150);

  // Uncontrolled pair: tap A at index 3 (slot centre 48 + 3.5×66.8 = 281.8).
  await app.press("id:cm-sync-a-plot", { position: { x: 281.8, y: 70 } });
  await app.waitUntil(
    () =>
      app.texts("id:cm-sync-a-live")[0] === "04: P95 54, P50 32, Rate 40" &&
      app.texts("id:cm-sync-b-live")[0] === "04: Ops 80, SLA 20%",
    { timeout: 3000 }
  );
  expect(app.texts("id:cm-sync-a-tooltip-label")).toEqual(["04"]);
  expect(app.texts("id:cm-sync-b-tooltip-label")).toEqual(["04"]);
  expect(app.texts("id:cm-sync-b-tooltip-value-sla")).toEqual(["20%"]);
  expect(app.texts("id:cm-sync-log")[0]).toBe(
    'sync-a:3:04:{"p95":54,"p50":32,"rate":40}'
  );

  // Tap B at index 1 (148.2) syncs the other way.
  await app.press("id:cm-sync-b-plot", { position: { x: 148.2, y: 70 } });
  await app.waitUntil(
    () =>
      app.texts("id:cm-sync-a-live")[0] === "02: P95 70, P50 40, Rate 20" &&
      app.texts("id:cm-sync-b-live")[0] === "02: Ops 40, SLA 10%",
    { timeout: 3000 }
  );
  expect(app.texts("id:cm-sync-a-tooltip-label")).toEqual(["02"]);
  expect(app.texts("id:cm-sync-log")[0]).toContain('sync-b:1:02:{"ops":40,"sla":10}');

  // Hovering the middle of B (x = 215 → slot 2) syncs both to 03.
  await app.hover("id:cm-sync-b-plot");
  await app.waitUntil(
    () =>
      app.texts("id:cm-sync-a-live")[0] === "03: P95 62, P50 36, Rate 30" &&
      app.texts("id:cm-sync-b-live")[0] === "03: Ops 60, SLA 15%",
    { timeout: 3000 }
  );
  expect(app.shows("id:cm-sync-a-tooltip")).toBe(true);
  await app.hover("id:cm-sync-log");
  await app.waitUntil(
    () => !app.shows("id:cm-sync-a-tooltip") && !app.shows("id:cm-sync-b-tooltip"),
    { timeout: 3000 }
  );

  // Controlled pair: starts empty; Pin 04 sets index 3 on both charts.
  expect(app.texts("id:cm-ctl-a-live")[0] ?? "").toBe("");
  await app.press("id:cm-pin");
  await app.waitUntil(
    () =>
      app.texts("id:cm-ctl-a-live")[0] === "04: A 4, LA 20" &&
      app.texts("id:cm-ctl-b-live")[0] === "04: B 40, LB 40%",
    { timeout: 3000 }
  );
  expect(app.texts("id:cm-ctl-a-tooltip-label")).toEqual(["04"]);
  expect(app.texts("id:cm-ctl-b-tooltip-value-lb")).toEqual(["40%"]);

  // Reset clears both readouts and tooltips.
  await app.press("id:cm-reset");
  await app.waitUntil(
    () => (app.texts("id:cm-ctl-a-live")[0] ?? "") === "" && !app.shows("id:cm-ctl-a-tooltip"),
    { timeout: 3000 }
  );
  expect(app.texts("id:cm-ctl-b-live")[0] ?? "").toBe("");

  // Tap chart A at index 2 (x = 215) updates the controlled index.
  await app.press("id:cm-ctl-a-plot", { position: { x: 215, y: 60 } });
  await app.waitUntil(
    () =>
      app.texts("id:cm-ctl-a-live")[0] === "03: A 3, LA 15" &&
      app.texts("id:cm-ctl-b-live")[0] === "03: B 30, LB 60%",
    { timeout: 3000 }
  );
  expect(app.texts("id:cm-ctl-log")[0]).toBe('ctl-a:2:03:{"a":3,"la":15}');
  await app.press("id:cm-reset");
  await app.waitUntil(() => (app.texts("id:cm-ctl-a-live")[0] ?? "") === "", { timeout: 3000 });
  // Tap chart B at index 4 (348.6) syncs.
  await app.press("id:cm-ctl-b-plot", { position: { x: 348.6, y: 60 } });
  await app.waitUntil(
    () =>
      app.texts("id:cm-ctl-a-live")[0] === "05: A 5, LA 25" &&
      app.texts("id:cm-ctl-b-live")[0] === "05: B 50, LB 20%",
    { timeout: 3000 }
  );
  expect(app.texts("id:cm-ctl-log")[0]).toContain('ctl-b:4:05:{"b":50,"lb":20}');
});

test("ToneComboChart dark scheme tokens and state styling", async () => {
  const app = await open("./entries/combo-chart.tsx", {
    colorScheme: "dark",
    width: 960,
    height: 2200,
    platform: "linux",
  });
  await app.waitFor("id:cm-basic-plot", { timeout: 3000 });
  await app.wait(150);

  // Empty box and ticks/categories/legend adopt dark tokens.
  const empty = app.viewStyle("id:cm-empty-empty")!;
  expect(empty.backgroundColor).toBe("#121213ff");
  expect(empty.borderColors![0]).toBe("#262629ff");
  expect(app.spanStyle("id:cm-basic-ltick-0 >> text:0")!.color).toBe("#94949bff");
  expect(app.spanStyle("id:cm-basic-rtick-0 >> text:20")!.color).toBe("#94949bff");
  expect(app.spanStyle("id:cm-basic-category-0 >> text:Q1")!.color).toBe("#94949bff");
  expect(app.spanStyle("id:cm-basic-legend-revenue >> text:Revenue")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:cm-refs-ref-label-0 >> text:Left target")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:cm-refs-ref-label-1 >> text:Right target")!.color).toBe(
    "#cb3c41ff"
  );

  // Active category turns ink + 600; tooltip text uses dark ink/muted/secondary.
  await app.press("id:cm-basic-plot", { position: { x: 89.75, y: 100 } });
  await app.waitUntil(
    () => app.texts("id:cm-basic-live")[0] === "Q1: Revenue 120, Cost 80, Margin 22%",
    { timeout: 3000 }
  );
  expect(app.spanStyle("id:cm-basic-category-0 >> text:Q1")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:cm-basic-category-0 >> text:Q1")!.fontWeight).toBe(600);
  expect(app.spanStyle("id:cm-basic-category-1 >> text:Q2")!.fontWeight).toBe(400);
  expect(app.spanStyle("id:cm-basic-tooltip-label >> text:Q1")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:cm-basic-tooltip-value-revenue >> text:120")!.color).toBe("#fafafaff");

  // Hidden legend item dims to 0.42.
  await app.press("id:cm-basic-legend-cost");
  await app.waitUntil(
    () => app.accessibility("id:cm-basic-legend-cost")!.pressed === "false",
    { timeout: 3000 }
  );
  const hiddenStyle = app.viewStyle("id:cm-basic-legend-cost")!;
  expect(Math.round((hiddenStyle.opacity ?? 1) * 100) / 100).toBe(0.42);
  expect(app.texts("id:cm-stacked-legend-core")).toEqual(["Core"]);
});
