import { expect, open, test } from "nsh/test";
import {
  MATRIX_HEATMAP_CELL_HEIGHT,
  MATRIX_HEATMAP_CELL_MIN_WIDTH,
  MATRIX_HEATMAP_DEFAULT_WIDTH,
  MATRIX_HEATMAP_EMPTY_MIN_HEIGHT,
  MATRIX_HEATMAP_GAP,
  MATRIX_HEATMAP_HEADER_LINE_HEIGHT,
  MATRIX_HEATMAP_HEADER_PAD_BOTTOM,
  MATRIX_HEATMAP_LABEL_MAX_WIDTH,
  MATRIX_HEATMAP_LABEL_MIN_WIDTH,
  MATRIX_HEATMAP_LEVEL_COUNT,
  MATRIX_HEATMAP_OPACITIES,
  MATRIX_HEATMAP_SCROLL_PAD_BOTTOM,
  MATRIX_HEATMAP_SWATCH_HEIGHT,
  MATRIX_HEATMAP_SWATCH_WIDTH,
  computeMatrixHeatmapLayout,
  computeMatrixHeatmapRange,
  matrixHeatmapCellLabel,
  matrixHeatmapCellLookup,
  matrixHeatmapFillOpacity,
  matrixHeatmapInkToken,
  matrixHeatmapKey,
  matrixHeatmapLevel,
  matrixHeatmapLook,
  matrixHeatmapRatio,
  matrixHeatmapSeqToken,
  nextMatrixHeatmapCoord,
  resolveMatrixHeatmapCells,
  resolveMatrixHeatmapCopy,
  type ToneMatrixHeatmapCell,
} from "nsh-tone";

const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;
const closeTo = (a: number, b: number, tol = 1) => Math.abs(a - b) <= tol;

const BASIC: ToneMatrixHeatmapCell[] = [
  { x: 0, y: 0, value: 10 },
  { x: 1, y: 0, value: 40 },
  { x: 2, y: 0, value: 70, label: "peak" },
  { x: 3, y: 0, value: 100 },
  { x: 0, y: 1, value: 20 },
  { x: 1, y: 1, value: 50 },
  { x: 2, y: 1, value: 80 },
  { x: 3, y: 1, value: 60 },
  { x: 0, y: 2, value: 0 },
  { x: 1, y: 2, value: 30 },
  { x: 2, y: 2, value: 90 },
  { x: 3, y: 2, value: 35 },
];

test("matrix heatmap foundation: range, ratios, levels, fills, ink, cells, layout, keyboard and copy", () => {
  // Constants mirror Tone.
  expect(MATRIX_HEATMAP_OPACITIES).toEqual([0, 0.16, 0.36, 0.64, 0.94]);
  expect(MATRIX_HEATMAP_LEVEL_COUNT).toBe(5);
  expect(MATRIX_HEATMAP_GAP).toBe(4);
  expect(MATRIX_HEATMAP_LABEL_MIN_WIDTH).toBe(56);
  expect(MATRIX_HEATMAP_LABEL_MAX_WIDTH).toBe(84);
  expect(MATRIX_HEATMAP_CELL_MIN_WIDTH).toBe(36);
  expect(MATRIX_HEATMAP_CELL_HEIGHT).toBe(32);
  expect(MATRIX_HEATMAP_SWATCH_WIDTH).toBe(14);
  expect(MATRIX_HEATMAP_SWATCH_HEIGHT).toBe(10);
  expect(MATRIX_HEATMAP_EMPTY_MIN_HEIGHT).toBe(140);
  expect(MATRIX_HEATMAP_DEFAULT_WIDTH).toBe(480);
  expect(MATRIX_HEATMAP_HEADER_LINE_HEIGHT).toBe(20);
  expect(MATRIX_HEATMAP_HEADER_PAD_BOTTOM).toBe(4);
  expect(MATRIX_HEATMAP_SCROLL_PAD_BOTTOM).toBe(4);

  // Range: finite extent, overrides, empty and flat fallbacks.
  expect(computeMatrixHeatmapRange([])).toEqual({ lo: 0, hi: 1, span: 1 });
  expect(computeMatrixHeatmapRange([{ x: 0, y: 0, value: Number.NaN }])).toEqual({
    lo: 0,
    hi: 1,
    span: 1,
  });
  expect(
    computeMatrixHeatmapRange([
      { x: 0, y: 0, value: 5 },
      { x: 1, y: 0, value: 10 },
      { x: 2, y: 0, value: Number.NaN },
    ])
  ).toEqual({ lo: 5, hi: 10, span: 5 });
  expect(computeMatrixHeatmapRange([{ x: 0, y: 0, value: 7 }])).toEqual({
    lo: 7,
    hi: 7,
    span: 1,
  });
  expect(
    computeMatrixHeatmapRange(
      [
        { x: 0, y: 0, value: 1 },
        { x: 1, y: 0, value: 2 },
        { x: 2, y: 0, value: 3 },
      ],
      0,
      10
    )
  ).toEqual({ lo: 0, hi: 10, span: 10 });
  expect(
    computeMatrixHeatmapRange([{ x: 0, y: 0, value: 10 }], 4, undefined)
  ).toEqual({ lo: 4, hi: 10, span: 6 });
  expect(
    computeMatrixHeatmapRange([{ x: 0, y: 0, value: 10 }], undefined, 30)
  ).toEqual({ lo: 10, hi: 30, span: 20 });
  expect(
    computeMatrixHeatmapRange([{ x: 0, y: 0, value: 10 }], Number.NaN, Number.POSITIVE_INFINITY)
  ).toEqual({ lo: 10, hi: 10, span: 1 });

  // Ratio clamps to 0..1; non-finite → 0; zero span → 0.
  expect(matrixHeatmapRatio(5, 5, 5)).toBe(0);
  expect(matrixHeatmapRatio(10, 5, 5)).toBe(1);
  expect(matrixHeatmapRatio(7.5, 5, 5)).toBe(0.5);
  expect(matrixHeatmapRatio(0, 5, 5)).toBe(0);
  expect(matrixHeatmapRatio(20, 5, 5)).toBe(1);
  expect(matrixHeatmapRatio(Number.NaN, 5, 5)).toBe(0);
  expect(matrixHeatmapRatio(5, 5, 0)).toBe(0);

  // Level quantisation: floor(ratio × 4.999) clamped 0..4.
  expect(matrixHeatmapLevel(0)).toBe(0);
  expect(matrixHeatmapLevel(-0.5)).toBe(0);
  expect(matrixHeatmapLevel(Number.NaN)).toBe(0);
  expect(matrixHeatmapLevel(0.2)).toBe(0);
  expect(matrixHeatmapLevel(0.25)).toBe(1);
  expect(matrixHeatmapLevel(0.4)).toBe(1);
  expect(matrixHeatmapLevel(0.41)).toBe(2);
  expect(matrixHeatmapLevel(0.5)).toBe(2);
  expect(matrixHeatmapLevel(0.6)).toBe(2);
  expect(matrixHeatmapLevel(0.61)).toBe(3);
  expect(matrixHeatmapLevel(0.79)).toBe(3);
  expect(matrixHeatmapLevel(0.8)).toBe(3);
  expect(matrixHeatmapLevel(0.81)).toBe(4);
  expect(matrixHeatmapLevel(1)).toBe(4);
  expect(matrixHeatmapLevel(1.5)).toBe(4);

  // Fill opacity: missing → 0, ratio 0 → 0.05, else 0.1 + ratio × 0.84.
  expect(matrixHeatmapFillOpacity(false, 0.5)).toBe(0);
  expect(matrixHeatmapFillOpacity(true, 0)).toBe(0.05);
  expect(near(matrixHeatmapFillOpacity(true, 0.5), 0.52)).toBe(true);
  expect(near(matrixHeatmapFillOpacity(true, 0.25), 0.31)).toBe(true);
  expect(near(matrixHeatmapFillOpacity(true, 0.1), 0.184)).toBe(true);
  expect(near(matrixHeatmapFillOpacity(true, 1), 0.94)).toBe(true);

  // Sequential tokens for levels.
  expect(matrixHeatmapSeqToken(-1)).toBe("tone-chart-seq-1");
  expect(matrixHeatmapSeqToken(0)).toBe("tone-chart-seq-1");
  expect(matrixHeatmapSeqToken(1)).toBe("tone-chart-seq-2");
  expect(matrixHeatmapSeqToken(2)).toBe("tone-chart-seq-3");
  expect(matrixHeatmapSeqToken(3)).toBe("tone-chart-seq-4");
  expect(matrixHeatmapSeqToken(4)).toBe("tone-chart-seq-5");
  expect(matrixHeatmapSeqToken(9)).toBe("tone-chart-seq-5");

  // Ink tokens: default palette and custom colour classes.
  expect(matrixHeatmapInkToken(undefined, 0, 0.05)).toBe("tone-ink");
  expect(matrixHeatmapInkToken(undefined, 1, 0.3)).toBe("tone-ink");
  expect(matrixHeatmapInkToken(undefined, 2, 0.52)).toBe("tone-ink");
  expect(matrixHeatmapInkToken(undefined, 3, 0.7)).toBe("tone-ink-on-warning");
  expect(matrixHeatmapInkToken(undefined, 4, 0.94)).toBe("tone-ink-on-primary");
  expect(matrixHeatmapInkToken("", 4, 0.94)).toBe("tone-ink-on-primary");
  expect(matrixHeatmapInkToken("  ", 3, 0.7)).toBe("tone-ink-on-warning");
  expect(matrixHeatmapInkToken("var(--tone-chart-6)", 2, 0.55)).toBe("tone-ink");
  expect(matrixHeatmapInkToken("var(--tone-chart-6)", 2, 0.56)).toBe(
    "tone-ink-on-warning"
  );
  expect(matrixHeatmapInkToken("var(--tone-warning)", 2, 0.9)).toBe(
    "tone-ink-on-warning"
  );
  expect(matrixHeatmapInkToken("tone-warning", 2, 0.9)).toBe("tone-ink-on-warning");
  for (const c of [
    "var(--tone-chart-4)",
    "--tone-chart-5",
    "var(--tone-chart-7)",
    "var(--tone-chart-8)",
    "var(--tone-accent)",
    "var(--tone-danger)",
    "var(--tone-info)",
    "var(--tone-success)",
  ]) {
    expect(matrixHeatmapInkToken(c, 3, 0.6)).toBe("tone-ink-on-accent");
  }
  expect(matrixHeatmapInkToken("var(--tone-chart-1)", 3, 0.6)).toBe(
    "tone-ink-on-primary"
  );
  expect(matrixHeatmapInkToken("#ff0000", 3, 0.6)).toBe("tone-ink-on-primary");

  // Resolved cell map: last cell wins, non-finite kept with no fill.
  const dup: ToneMatrixHeatmapCell[] = [
    { x: 0, y: 0, value: 8 },
    { x: 1, y: 0, value: 49 },
    { x: 0, y: 0, value: 90, label: "peak" },
    { x: 2, y: 0, value: Number.NaN },
  ];
  const resolved = resolveMatrixHeatmapCells(dup, 8, 82);
  expect(resolved.size).toBe(3);
  expect(resolved.get("0:0")).toMatchObject({
    key: "0:0",
    value: 90,
    label: "peak",
    hasValue: true,
    ratio: 1,
    level: 4,
    fillOpacity: 0.94,
    inkToken: "tone-ink-on-primary",
  });
  expect(resolved.get("1:0")).toMatchObject({
    hasValue: true,
    ratio: 0.5,
    level: 2,
    inkToken: "tone-ink",
  });
  expect(near(resolved.get("1:0")!.fillOpacity, 0.52)).toBe(true);
  expect(resolved.get("2:0")).toMatchObject({
    hasValue: false,
    ratio: 0,
    level: 0,
    fillOpacity: 0,
    inkToken: "tone-ink",
  });
  expect(resolved.get("9:9")).toBeUndefined();
  // Custom colour classes drive ink at the same fill opacity.
  const accent = resolveMatrixHeatmapCells(dup, 8, 82, "var(--tone-chart-4)");
  expect(accent.get("0:0")!.inkToken).toBe("tone-ink-on-accent");
  expect(accent.get("1:0")!.inkToken).toBe("tone-ink");
  const amber = resolveMatrixHeatmapCells(dup, 8, 82, "var(--tone-chart-6)");
  expect(amber.get("0:0")!.inkToken).toBe("tone-ink-on-warning");
  const rawMap = matrixHeatmapCellLookup(dup);
  expect(rawMap.size).toBe(3);
  expect(rawMap.get("0:0")).toMatchObject({ value: 90, label: "peak" });
  expect(matrixHeatmapKey(2, 3)).toBe("2:3");

  // Layout: 726×6×5 → 84pt rows + 103pt cells, height 208.
  const wide = computeMatrixHeatmapLayout(726, 6, 5);
  expect(wide).toMatchObject({
    width: 726,
    contentWidth: 726,
    labelWidth: 84,
    gap: 4,
    headerHeight: 24,
    rowHeight: 32,
    columns: 6,
    rows: 5,
    height: 208,
  });
  expect(wide.cellWidth).toBe(103);
  expect(computeMatrixHeatmapLayout(430, 4, 3)).toMatchObject({
    labelWidth: 84,
    cellWidth: 82.5,
    contentWidth: 430,
    height: 136,
  });
  // 300pt with 6 columns: label shrinks to 60pt, cells stay 36pt.
  expect(computeMatrixHeatmapLayout(300, 6, 1)).toMatchObject({
    labelWidth: 60,
    cellWidth: 36,
    contentWidth: 300,
    height: 64,
  });
  // 320pt: label 80; 280pt: overflow at minimum 296pt content.
  expect(computeMatrixHeatmapLayout(320, 6, 1).labelWidth).toBe(80);
  const overflow = computeMatrixHeatmapLayout(280, 6, 2);
  expect(overflow.labelWidth).toBe(56);
  expect(overflow.cellWidth).toBe(36);
  expect(overflow.contentWidth).toBe(296);
  expect(overflow.height).toBe(100);
  // NaN width falls back to 480; 0 columns → empty geometry height 28.
  const fallback = computeMatrixHeatmapLayout(Number.NaN, 6, 2);
  expect(fallback.width).toBe(480);
  expect(fallback.labelWidth).toBe(84);
  expect(near(fallback.cellWidth, 62)).toBe(true);
  expect(fallback.height).toBe(100);
  expect(computeMatrixHeatmapLayout(430, 0, 0)).toMatchObject({
    labelWidth: 56,
    cellWidth: 36,
    contentWidth: 430,
    height: 28,
  });

  // Keyboard stepping: clamped arrows, Home/End, undefined for other keys.
  expect(nextMatrixHeatmapCoord(0, 0, 4, 3, "ArrowRight")).toEqual({ x: 1, y: 0 });
  expect(nextMatrixHeatmapCoord(0, 0, 4, 3, "ArrowLeft")).toEqual({ x: 0, y: 0 });
  expect(nextMatrixHeatmapCoord(0, 0, 4, 3, "ArrowDown")).toEqual({ x: 0, y: 1 });
  expect(nextMatrixHeatmapCoord(0, 0, 4, 3, "ArrowUp")).toEqual({ x: 0, y: 0 });
  expect(nextMatrixHeatmapCoord(3, 2, 4, 3, "ArrowRight")).toEqual({ x: 3, y: 2 });
  expect(nextMatrixHeatmapCoord(3, 2, 4, 3, "ArrowDown")).toEqual({ x: 3, y: 2 });
  expect(nextMatrixHeatmapCoord(2, 1, 4, 3, "Home")).toEqual({ x: 0, y: 1 });
  expect(nextMatrixHeatmapCoord(2, 1, 4, 3, "End")).toEqual({ x: 3, y: 1 });
  expect(nextMatrixHeatmapCoord(2, 1, 4, 3, "Enter")).toBeUndefined();
  expect(nextMatrixHeatmapCoord(-1, -2, 4, 3, "ArrowRight")).toEqual({ x: 1, y: 0 });
  expect(nextMatrixHeatmapCoord(-1, -2, 4, 3, "ArrowLeft")).toEqual({ x: 0, y: 0 });
  expect(nextMatrixHeatmapCoord(0, 0, 0, 3, "ArrowRight")).toBeUndefined();
  expect(nextMatrixHeatmapCoord(0, 0, 4, 0, "ArrowDown")).toBeUndefined();

  // Cell labels and localized copy.
  expect(matrixHeatmapCellLabel("Tue", "12", "86", "req")).toBe("Tue × 12: 86 req");
  expect(matrixHeatmapCellLabel("Tue", "12", "86")).toBe("Tue × 12: 86");
  expect(matrixHeatmapCellLabel("Tue", "12", "—", "req")).toBe("Tue × 12: — req");
  expect(resolveMatrixHeatmapCopy("en")).toEqual({
    gridAriaLabel: "2D matrix heatmap",
    emptyAriaLabel: "Matrix heatmap",
    emptyText: "No data",
    rowHeader: "Row",
    rangePrefix: "Range",
  });
  expect(resolveMatrixHeatmapCopy(undefined).gridAriaLabel).toBe("2D matrix heatmap");
  expect(resolveMatrixHeatmapCopy("zh")).toEqual({
    gridAriaLabel: "二维矩阵热力图",
    emptyAriaLabel: "矩阵热力图",
    emptyText: "暂无数据",
    rowHeader: "行",
    rangePrefix: "区间",
  });
  expect(resolveMatrixHeatmapCopy("zh-CN").rangePrefix).toBe("区间");

  // Look: idle range, active readout, cell labels/styles and empty copy.
  const look = matrixHeatmapLook({
    xLabels: () => ["A", "B"],
    yLabels: () => ["R1", "R2"],
    cells: () => [
      { x: 0, y: 0, value: 10 },
      { x: 1, y: 0, value: 100, label: "max" },
      { x: 0, y: 1, value: 50 },
    ],
    unitLabel: () => "ms",
    locale: () => "en",
  });
  expect(look.isEmpty()).toBe(false);
  expect(look.rangeText()).toBe("Range 10 – 100 ms");
  expect(look.range()).toEqual({ lo: 10, hi: 100, span: 90 });
  expect(look.cellAriaLabel(0, 0)).toBe("R1 × A: 10 ms");
  expect(look.cellAriaLabel(1, 0)).toBe("R1 × B: 100 ms");
  expect(look.cellAriaLabel(1, 1)).toBe("R2 × B: — ms");
  expect(look.cellValueText(1, 0)).toBe("100");
  expect(look.cellValueText(1, 1)).toBe("");
  expect(look.cellHasValue(1, 1)).toBe(false);
  expect(look.cellFill(1, 1)).toBeNull();
  expect(look.cellFillStyle(0, 0).opacity).toBeUndefined();
  expect(look.cellFillStyle(0, 0).backgroundColor).toBeDefined();
  expect(look.readoutText()).toBe("Range 10 – 100 ms");
  expect(look.activeLabel()).toBe("");
  expect(look.cellClickable(0, 0)).toBe(false);

  const hoveredLook = matrixHeatmapLook({
    xLabels: () => ["A", "B"],
    yLabels: () => ["R1", "R2"],
    cells: () => [
      { x: 0, y: 0, value: 10 },
      { x: 1, y: 0, value: 100, label: "max" },
    ],
    unitLabel: () => "ms",
    locale: () => "en",
    hovered: () => ({ x: 1, y: 0 }),
    clickable: () => true,
  });
  expect(hoveredLook.activeLabel()).toBe("R1 × B");
  expect(hoveredLook.activeValue()).toBe("100 ms");
  expect(hoveredLook.activeNote()).toBe("max");
  expect(hoveredLook.readoutText()).toBe("R1 × B · 100 ms · max");
  expect(hoveredLook.isHovered(1, 0)).toBe(true);
  expect(hoveredLook.isCrosshair(0, 0)).toBe(true);
  expect(hoveredLook.isCrosshair(1, 1)).toBe(true);
  expect(hoveredLook.isHovered(0, 0)).toBe(false);
  expect(hoveredLook.cellClickable(1, 0)).toBe(true);
  expect(hoveredLook.cellClickable(0, 1)).toBe(false);

  const outOfRange = matrixHeatmapLook({
    xLabels: () => ["A"],
    yLabels: () => ["R"],
    cells: () => [],
    hovered: () => ({ x: 5, y: 0 }),
    locale: () => "en",
  });
  expect(outOfRange.active()).toBeNull();
  expect(outOfRange.readoutText()).toBe("Range 0 – 1");

  const emptyLook = matrixHeatmapLook({
    xLabels: () => [],
    yLabels: () => ["R"],
    cells: () => [],
    locale: () => "en",
  });
  expect(emptyLook.isEmpty()).toBe(true);
  expect(emptyLook.emptyText()).toBe("No data");
  expect(emptyLook.emptyAriaLabel()).toBe("Matrix heatmap");
  const customEmpty = matrixHeatmapLook({
    xLabels: () => [],
    yLabels: () => [],
    ariaLabel: () => "Custom",
    emptyLabel: () => "Nothing",
    locale: () => "zh",
  });
  expect(customEmpty.emptyText()).toBe("Nothing");
  expect(customEmpty.emptyAriaLabel()).toBe("Custom");
  expect(customEmpty.gridAriaLabel()).toBe("Custom");
});

test("ToneMatrixHeatmap renders layout, cells, fills, legend, values, accessibility and empty states", async () => {
  const app = await open("./entries/matrix-heatmap.tsx", {
    colorScheme: "light",
    width: 960,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("id:mm-basic-grid", { timeout: 3000 });
  await app.wait(200);

  // Basic layout: 430 wide, 84pt labels, 82.5pt cells, 32pt rows, 4pt gaps.
  const scroll = app.layout("id:mm-basic-scroll")!;
  expect(scroll.width).toBe(430);
  expect(scroll.height).toBe(136);
  const grid = app.layout("id:mm-basic-grid")!;
  expect(grid.width).toBe(430);
  expect(grid.height).toBe(132);
  expect(app.layout("id:mm-basic")!.height).toBe(168);
  expect(app.layout("id:mm-basic-corner")!.width).toBe(84);
  expect(app.layout("id:mm-basic-head-row")!.height).toBe(24);
  expect(closeTo(app.layout("id:mm-basic-x-0")!.width, 82.5)).toBe(true);
  expect(app.layout("id:mm-basic-row-0")!.height).toBe(32);
  expect(app.layout("id:mm-basic-y-0")!.width).toBe(84);
  const cell00 = app.layout("id:mm-basic-cell-0-0")!;
  expect(closeTo(cell00.width, 82.5)).toBe(true);
  expect(cell00.height).toBe(32);
  expect(closeTo(cell00.x - grid.x, 88)).toBe(true);
  expect(near(cell00.y - grid.y, 28)).toBe(true);
  const cell10 = app.layout("id:mm-basic-cell-1-0")!;
  expect(closeTo(cell10.x - grid.x, 174.5)).toBe(true);
  expect(near(app.layout("id:mm-basic-cell-0-1")!.y - grid.y, 64, 0.6)).toBe(true);

  // Labels, values and idle readout.
  expect(app.texts("id:mm-basic-x-0")).toEqual(["Mon"]);
  expect(app.texts("id:mm-basic-x-1")).toEqual(["Tue"]);
  expect(app.texts("id:mm-basic-x-3")).toEqual(["Thu"]);
  expect(app.texts("id:mm-basic-y-0")).toEqual(["Search"]);
  expect(app.texts("id:mm-basic-y-1")).toEqual(["Billing"]);
  expect(app.texts("id:mm-basic-y-2")).toEqual(["Auth"]);
  expect(app.texts("id:mm-basic-range")).toEqual(["Range 0 – 100 req"]);
  expect(app.shows("id:mm-basic-active-label")).toBe(false);
  expect(app.texts("id:mm-basic-legend-lo")).toEqual(["0"]);
  expect(app.texts("id:mm-basic-legend-hi")).toEqual(["100"]);
  expect(app.texts("id:mm-basic-cell-value-0-0")).toEqual(["10"]);
  expect(app.texts("id:mm-basic-cell-value-2-0")).toEqual(["70"]);
  expect(app.texts("id:mm-basic-cell-value-3-0")).toEqual(["100"]);

  // Legend swatches: 14×10pt, r2, subtle border, sequential fills.
  const swatchLayout = app.layout("id:mm-basic-swatch-0")!;
  expect(swatchLayout.width).toBe(14);
  expect(swatchLayout.height).toBe(10);
  const swatchStyle = app.viewStyle("id:mm-basic-swatch-0")!;
  expect(swatchStyle.cornerRadii).toEqual([2, 2, 2, 2]);
  expect(swatchStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(swatchStyle.borderColors![0]).toBe("#09090b0e");
  expect(swatchStyle.backgroundColor).toBe("#09090b0b");
  const seqLight = ["#feebe7ff", "#f9c6bcff", "#ec8e7bff", "#e54d2eff", "#d13415ff"];
  seqLight.forEach((expected, lvl) => {
    expect(app.viewStyle(`id:mm-basic-swatch-fill-${lvl}`)!.backgroundColor).toBe(expected);
  });

  // Cell base style: surface-muted, 1pt subtle border, radii.sm corners.
  const baseStyle = app.viewStyle("id:mm-basic-cell-0-0")!;
  expect(baseStyle.backgroundColor).toBe("#09090b0b");
  expect(baseStyle.borderColors![0]).toBe("#09090b0e");
  expect(baseStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(baseStyle.cornerRadii).toEqual([6, 6, 6, 6]);

  // Cell fills follow the quantised sequential levels.
  const fill = (x: number, y: number) =>
    app.viewStyle(`id:mm-basic-cell-fill-${x}-${y}`)!.backgroundColor;
  expect(fill(0, 0)).toBe(seqLight[0]); // 10 → level 0
  expect(fill(1, 0)).toBe(seqLight[1]); // 40 → level 1
  expect(fill(2, 0)).toBe(seqLight[3]); // 70 → level 3
  expect(fill(3, 0)).toBe(seqLight[4]); // 100 → level 4
  expect(fill(0, 1)).toBe(seqLight[0]); // 20 → level 0
  expect(fill(1, 1)).toBe(seqLight[2]); // 50 → level 2
  expect(fill(2, 1)).toBe(seqLight[3]); // 80 → level 3
  expect(fill(3, 1)).toBe(seqLight[2]); // 60 → level 2
  expect(fill(0, 2)).toBe(seqLight[0]); // 0 → level 0
  expect(fill(1, 2)).toBe(seqLight[1]); // 30 → level 1
  expect(fill(2, 2)).toBe(seqLight[4]); // 90 → level 4
  expect(fill(3, 2)).toBe(seqLight[1]); // 35 → level 1

  // Ink: dark ink below level 4, white on-primary at level 4 (light mode).
  expect(app.spanStyle("id:mm-basic-cell-value-0-0 >> text:10")!.color).toBe("#09090bff");
  expect(app.spanStyle("id:mm-basic-cell-value-2-0 >> text:70")!.color).toBe("#09090bff");
  expect(app.spanStyle("id:mm-basic-cell-value-3-0 >> text:100")!.color).toBe("#ffffffff");

  // Custom tint: colorVar fills at 0.05 / 0.38 / 0.66 / 0.94, legend opacities.
  const tintFills = ["#ffc53dff", "#ffc53dff", "#ffc53dff", "#ffc53dff"];
  tintFills.forEach((color, x) => {
    expect(app.viewStyle(`id:mm-tint-cell-fill-${x}-0`)!.backgroundColor).toBe(color);
  });
  const tintOp = (x: number) =>
    Math.round((app.viewStyle(`id:mm-tint-cell-fill-${x}-0`)!.opacity ?? 0) * 100) / 100;
  expect(tintOp(0)).toBe(0.05);
  expect(tintOp(1)).toBe(0.38);
  expect(tintOp(2)).toBe(0.66);
  expect(tintOp(3)).toBe(0.94);
  expect(app.texts("id:mm-tint-range")).toEqual(["Range 10 – 100"]);
  expect(app.shows("id:mm-tint-swatch-fill-0")).toBe(false);
  for (let lvl = 1; lvl < 5; lvl++) {
    expect(app.viewStyle(`id:mm-tint-swatch-fill-${lvl}`)!.backgroundColor).toBe("#ffc53dff");
    expect(Math.round(app.viewStyle(`id:mm-tint-swatch-fill-${lvl}`)!.opacity! * 100) / 100).toBe(
      MATRIX_HEATMAP_OPACITIES[lvl]
    );
  }

  // Sparse: range 5–5, missing and NaN cells keep labels but no fill/value.
  expect(app.texts("id:mm-sparse-range")).toEqual(["Range 5 – 5"]);
  expect(app.texts("id:mm-sparse-cell-value-1-0")).toEqual(["5"]);
  expect(app.shows("id:mm-sparse-cell-fill-1-0")).toBe(true);
  expect(app.shows("id:mm-sparse-cell-fill-0-0")).toBe(false);
  expect(app.shows("id:mm-sparse-cell-value-0-0")).toBe(false);
  expect(app.shows("id:mm-sparse-cell-fill-0-1")).toBe(false);
  expect(app.shows("id:mm-sparse-cell-value-0-1")).toBe(false);
  expect(app.accessibility("id:mm-sparse-cell-1-0")!.label).toBe("R1 × B: 5");
  expect(app.accessibility("id:mm-sparse-cell-0-0")!.label).toBe("R1 × A: —");
  expect(app.accessibility("id:mm-sparse-cell-0-1")!.label).toBe("R2 × A: —");

  // Fixed domain 0..200: ratios halve (10 → level 0, 100 → level 2).
  expect(app.texts("id:mm-fixed-range")).toEqual(["Range 0 – 200"]);
  expect(app.viewStyle("id:mm-fixed-cell-fill-0-0")!.backgroundColor).toBe(seqLight[0]);
  expect(app.viewStyle("id:mm-fixed-cell-fill-1-0")!.backgroundColor).toBe(seqLight[2]);

  // showValues=false hides value text but keeps fills and aria labels.
  expect(app.shows("id:mm-novalues-cell-value-0-0")).toBe(false);
  expect(app.shows("id:mm-novalues-cell-fill-0-0")).toBe(true);
  expect(app.accessibility("id:mm-novalues-cell-0-0")!.label).toBe("R × A: 7");
  expect(app.texts("id:mm-novalues-range")).toEqual(["Range 7 – 7"]);

  // Custom formatter drives cells, readout and aria labels.
  expect(app.texts("id:mm-formatter-cell-value-0-0")).toEqual(["42%"]);
  expect(app.texts("id:mm-formatter-range")).toEqual(["Range 42% – 42%"]);
  expect(app.accessibility("id:mm-formatter-cell-0-0")!.label).toBe("R × A: 42%");

  // Chinese copy: range prefix, unit, grid and cell labels.
  expect(app.texts("id:mm-zh-range")).toEqual(["区间 0 – 100 次"]);
  expect(app.accessibility("id:mm-zh-grid")!.label).toBe("二维矩阵热力图");
  expect(app.accessibility("id:mm-zh-cell-0-0")!.label).toBe("行甲 × 一: 0 次");
  expect(app.accessibility("id:mm-zh-cell-0-0")!.role).toBe("cell");
  expect(app.accessibility("id:mm-zh-x-0")!.role).toBe("columnheader");
  expect(app.texts("id:mm-zh-legend-lo")).toEqual(["0"]);
  expect(app.texts("id:mm-zh-legend-hi")).toEqual(["100"]);

  // Accessibility: grid, corner, x headers, cells and selected state.
  const gridAx = app.accessibility("id:mm-basic-grid")!;
  expect(gridAx.role).toBe("grid");
  expect(gridAx.label).toBe("2D matrix heatmap");
  expect(app.accessibility("id:mm-basic-corner")!.role).toBe("columnheader");
  expect(app.accessibility("id:mm-basic-corner")!.label).toBe("Row");
  expect(app.accessibility("id:mm-basic-x-0")!.role).toBe("columnheader");
  expect(app.accessibility("id:mm-basic-head-row")!.role).toBe("row");
  expect(app.accessibility("id:mm-basic-row-0")!.role).toBe("row");
  const cellAx = app.accessibility("id:mm-basic-cell-0-0")!;
  expect(cellAx.role).toBe("cell");
  expect(cellAx.label).toBe("Search × Mon: 10 req");
  expect(cellAx.selected).toBe(false);
  expect(app.accessibility("id:mm-basic-cell-2-0")!.label).toBe("Search × Wed: 70 req");
  expect(app.accessibility("id:mm-basic-cell-0-2")!.label).toBe("Auth × Mon: 0 req");

  // Empty states: 140pt subtle box; zh and custom copy/labels.
  expect(app.shows("id:mm-empty-grid")).toBe(false);
  expect(app.texts("id:mm-empty-empty-text")).toEqual(["No data"]);
  const empty = app.layout("id:mm-empty-empty")!;
  expect(empty.width).toBe(430);
  expect(empty.height).toBe(140);
  expect(app.accessibility("id:mm-empty-empty")!.role).toBe("image");
  expect(app.accessibility("id:mm-empty-empty")!.label).toBe("Matrix heatmap");
  const emptyStyle = app.viewStyle("id:mm-empty-empty")!;
  expect(emptyStyle.backgroundColor).toBe("#fafafaff");
  expect(emptyStyle.borderColors![0]).toBe("#e8e8ebff");
  expect(emptyStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(emptyStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.texts("id:mm-empty-zh-empty-text")).toEqual(["暂无数据"]);
  expect(app.accessibility("id:mm-empty-zh-empty")!.label).toBe("矩阵热力图");
  expect(app.texts("id:mm-empty-custom-empty-text")).toEqual(["Nothing yet"]);
  expect(app.accessibility("id:mm-empty-custom-empty")!.label).toBe("Custom grid");

  // Wide grid in a 300pt wrapper: 56pt labels + 8×36pt cells = 376pt content.
  const wScroll = app.layout("id:mm-wide-scroll")!;
  const wGrid = app.layout("id:mm-wide-grid")!;
  expect(wScroll.width).toBe(300);
  expect(wScroll.height).toBe(100);
  expect(wGrid.width).toBe(376);
  expect(wGrid.height).toBe(96);
  expect(app.layout("id:mm-wide-row-0")!.width).toBe(376);
  expect(app.layout("id:mm-wide-corner")!.width).toBe(56);
  expect(app.layout("id:mm-wide-y-0")!.width).toBe(56);
  expect(app.layout("id:mm-wide-x-0")!.width).toBe(36);
  const wCell0 = app.layout("id:mm-wide-cell-0-0")!;
  const wCell1 = app.layout("id:mm-wide-cell-1-0")!;
  expect(wCell0.width).toBe(36);
  expect(near(wCell0.x - wGrid.x, 60)).toBe(true);
  expect(near(wCell1.x - wGrid.x, 100)).toBe(true);
  expect(app.texts("id:mm-wide-x-7")).toEqual(["C8"]);
  expect(app.texts("id:mm-wide-cell-value-7-1")).toEqual(["81"]);
});

test("ToneMatrixHeatmap hover readout, crosshair borders, leave and pointer click", async () => {
  const app = await open("./entries/matrix-heatmap.tsx", {
    colorScheme: "light",
    width: 960,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("id:mm-basic-cell-0-0", { timeout: 3000 });
  await app.wait(200);

  // Hover Search × Mon (10 req): readout swaps, active + crosshair borders.
  await app.hover("id:mm-basic-cell-0-0");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Search × Mon", {
    timeout: 3000,
  });
  expect(app.texts("id:mm-basic-active-value")).toEqual(["10 req"]);
  expect(app.shows("id:mm-basic-range")).toBe(false);
  expect(app.shows("id:mm-basic-active-note")).toBe(false);
  expect(app.accessibility("id:mm-basic-cell-0-0")!.selected).toBe(true);
  expect(app.accessibility("id:mm-basic-cell-1-0")!.selected).toBe(false);
  const activeBorder = app.viewStyle("id:mm-basic-cell-0-0")!.borderColors![0];
  const subtleBorder = app.viewStyle("id:mm-basic-cell-1-1")!.borderColors![0];
  const crossRow = app.viewStyle("id:mm-basic-cell-1-0")!.borderColors![0];
  const crossCol = app.viewStyle("id:mm-basic-cell-0-1")!.borderColors![0];
  expect(activeBorder).not.toBe(subtleBorder);
  expect(crossRow).toBe(crossCol);
  expect(crossRow).not.toBe(subtleBorder);
  expect(activeBorder).not.toBe(crossRow);
  expect(app.spanStyle("id:mm-basic-x-0 >> text:Mon")!.fontWeight).toBe(600);
  expect(app.spanStyle("id:mm-basic-y-0 >> text:Search")!.fontWeight).toBe(600);
  expect(app.spanStyle("id:mm-basic-x-1 >> text:Tue")!.fontWeight).toBe(500);
  expect(app.spanStyle("id:mm-basic-y-1 >> text:Billing")!.fontWeight).toBe(500);

  // Hover the labelled peak cell: note segment appears, crosshair follows.
  await app.hover("id:mm-basic-cell-2-0");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Search × Wed", {
    timeout: 3000,
  });
  expect(app.texts("id:mm-basic-active-value")).toEqual(["70 req"]);
  expect(app.texts("id:mm-basic-active-note")).toEqual(["peak"]);
  expect(app.texts("id:mm-basic-active-sep")).toEqual(["·"]);
  expect(app.accessibility("id:mm-basic-cell-2-0")!.selected).toBe(true);
  expect(app.accessibility("id:mm-basic-cell-0-0")!.selected).toBe(false);
  expect(app.viewStyle("id:mm-basic-cell-0-0")!.borderColors![0]).toBe(
    app.viewStyle("id:mm-basic-cell-2-1")!.borderColors![0]
  );
  expect(app.viewStyle("id:mm-basic-cell-1-1")!.borderColors![0]).toBe(subtleBorder);
  expect(app.viewStyle("id:mm-basic-cell-2-0")!.borderColors![0]).toBe(activeBorder);

  // Zero-value cell and unlabelled cell.
  await app.hover("id:mm-basic-cell-0-2");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Auth × Mon", {
    timeout: 3000,
  });
  expect(app.texts("id:mm-basic-active-value")).toEqual(["0 req"]);
  expect(app.shows("id:mm-basic-active-note")).toBe(false);
  await app.hover("id:mm-basic-cell-3-1");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Billing × Thu", {
    timeout: 3000,
  });
  expect(app.texts("id:mm-basic-active-value")).toEqual(["60 req"]);

  // Leaving restores the range and clears selection + borders.
  await app.hover("id:mm-title");
  await app.waitUntil(() => app.texts("id:mm-basic-range")[0] === "Range 0 – 100 req", {
    timeout: 3000,
  });
  expect(app.shows("id:mm-basic-active-label")).toBe(false);
  expect(app.accessibility("id:mm-basic-cell-3-1")!.selected).toBe(false);
  expect(app.viewStyle("id:mm-basic-cell-3-1")!.borderColors![0]).toBe(subtleBorder);

  // Pointer click logs the raw cell with axis labels and moves roving focus.
  await app.press("id:mm-basic-cell-2-1");
  await app.waitUntil(() => (app.texts("id:mm-log")[0] ?? "").includes("basic:1:2:Billing:Wed:80"), {
    timeout: 3000,
  });
  await app.press("id:mm-basic-cell-3-1");
  await app.waitUntil(
    () => (app.texts("id:mm-log")[0] ?? "").includes("basic:1:3:Billing:Thu:60"),
    { timeout: 3000 }
  );
  // Tab enters the roving cell (last clicked cell) → its focus activates it.
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Billing × Thu", {
    timeout: 3000,
  });
  expect(app.texts("id:mm-basic-active-value")).toEqual(["60 req"]);
  expect(app.accessibility("id:mm-basic-cell-3-1")!.selected).toBe(true);
  // Next Tab leaves the grid into the tint chart's roving cell.
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:mm-tint-active-label")[0] === "Load × P", {
    timeout: 3000,
  });
  expect(app.texts("id:mm-tint-active-value")).toEqual(["10"]);
  expect(app.shows("id:mm-tint-active-note")).toBe(false);
  expect(app.texts("id:mm-basic-range")).toEqual(["Range 0 – 100 req"]);
  expect(app.accessibility("id:mm-basic-cell-3-1")!.selected).toBe(false);

  // Missing cells ignore clicks; non-finite cells still fire with their raw value.
  const before = app.texts("id:mm-log")[0];
  await app.press("id:mm-sparse-cell-0-0");
  await app.wait(100);
  expect(app.texts("id:mm-log")[0]).toBe(before);
  await app.press("id:mm-sparse-cell-0-1");
  await app.waitUntil(() => (app.texts("id:mm-log")[0] ?? "").includes("sparse:1:0:R2:A:NaN"), {
    timeout: 3000,
  });
  await app.press("id:mm-wide-cell-0-0");
  await app.waitUntil(() => (app.texts("id:mm-log")[0] ?? "").includes("wide:0:0:R1:C1:10"), {
    timeout: 3000,
  });
});

test("ToneMatrixHeatmap roving keyboard focus steps cells and activates with Enter/Space", async () => {
  const app = await open("./entries/matrix-heatmap.tsx", {
    colorScheme: "light",
    width: 960,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("id:mm-basic-grid", { timeout: 3000 });
  await app.wait(200);

  // First Tab focuses the roving cell 0,0 → its focus activates the readout.
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Search × Mon", {
    timeout: 3000,
  });
  expect(app.texts("id:mm-basic-active-value")).toEqual(["10 req"]);
  expect(app.accessibility("id:mm-basic-cell-0-0")!.selected).toBe(true);

  // ArrowRight steps columns; ArrowLeft steps back.
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Search × Tue", {
    timeout: 3000,
  });
  expect(app.texts("id:mm-basic-active-value")).toEqual(["40 req"]);
  expect(app.accessibility("id:mm-basic-cell-1-0")!.selected).toBe(true);
  expect(app.accessibility("id:mm-basic-cell-0-0")!.selected).toBe(false);
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Search × Wed", {
    timeout: 3000,
  });
  expect(app.texts("id:mm-basic-active-note")).toEqual(["peak"]);
  await app.keyboard.press("left");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Search × Tue", {
    timeout: 3000,
  });

  // ArrowDown steps rows and clamps at the last row.
  await app.keyboard.press("down");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Billing × Tue", {
    timeout: 3000,
  });
  expect(app.texts("id:mm-basic-active-value")).toEqual(["50 req"]);
  await app.keyboard.press("down");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Auth × Tue", {
    timeout: 3000,
  });
  expect(app.texts("id:mm-basic-active-value")).toEqual(["30 req"]);
  await app.keyboard.press("down");
  await app.wait(100);
  expect(app.texts("id:mm-basic-active-label")[0]).toBe("Auth × Tue");

  // ArrowUp back; End/Home jump columns; Up and Left clamp at the origin.
  await app.keyboard.press("up");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Billing × Tue", {
    timeout: 3000,
  });
  await app.keyboard.press("end");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Billing × Thu", {
    timeout: 3000,
  });
  expect(app.texts("id:mm-basic-active-value")).toEqual(["60 req"]);
  await app.keyboard.press("home");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Billing × Mon", {
    timeout: 3000,
  });
  expect(app.texts("id:mm-basic-active-value")).toEqual(["20 req"]);
  await app.keyboard.press("up");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Search × Mon", {
    timeout: 3000,
  });
  await app.keyboard.press("left");
  await app.wait(100);
  expect(app.texts("id:mm-basic-active-label")[0]).toBe("Search × Mon");

  // Enter activates the focused cell exactly once.
  await app.keyboard.press("enter");
  await app.waitUntil(() => (app.texts("id:mm-log")[0] ?? "").includes("basic:0:0:Search:Mon:10"), {
    timeout: 3000,
  });
  // Space activates after stepping right.
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Search × Tue", {
    timeout: 3000,
  });
  await app.keyboard.press("space");
  await app.waitUntil(() => (app.texts("id:mm-log")[0] ?? "").includes("basic:0:1:Search:Tue:40"), {
    timeout: 3000,
  });
  const log = app.texts("id:mm-log")[0]!;
  expect((log.match(/basic:0:0:Search:Mon:10/g) ?? []).length).toBe(1);
  expect((log.match(/basic:0:1:Search:Tue:40/g) ?? []).length).toBe(1);

  // Tab leaves the grid: blur clears the readout; the next chart's roving cell focuses.
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:mm-tint-active-label")[0] === "Load × P", {
    timeout: 3000,
  });
  expect(app.texts("id:mm-basic-range")).toEqual(["Range 0 – 100 req"]);
  expect(app.accessibility("id:mm-basic-cell-1-0")!.selected).toBe(false);
});

test("ToneMatrixHeatmap dark scheme tokens, ink classes and active borders", async () => {
  const app = await open("./entries/matrix-heatmap.tsx", {
    colorScheme: "dark",
    width: 960,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("id:mm-basic-grid", { timeout: 3000 });
  await app.wait(150);

  // Dark empty box, subtle borders, sequential fills.
  const empty = app.viewStyle("id:mm-empty-empty")!;
  expect(empty.backgroundColor).toBe("#121213ff");
  expect(empty.borderColors![0]).toBe("#262629ff");
  expect(app.spanStyle("id:mm-empty-empty-text >> text:No data")!.color).toBe("#b4b4baff");
  const seqDark = ["#3b1813ff", "#6e2920ff", "#ac3928ff", "#e54d2eff", "#ff977dff"];
  seqDark.forEach((expected, lvl) => {
    expect(app.viewStyle(`id:mm-basic-swatch-fill-${lvl}`)!.backgroundColor).toBe(expected);
  });
  expect(app.viewStyle("id:mm-basic-cell-fill-0-0")!.backgroundColor).toBe(seqDark[0]);
  expect(app.viewStyle("id:mm-basic-cell-fill-3-0")!.backgroundColor).toBe(seqDark[4]);
  const subtleBorder = "#ffffff0f";
  expect(app.viewStyle("id:mm-basic-cell-3-2")!.borderColors![0]).toBe(subtleBorder);

  // Dark text tokens: range muted, headers faint/muted, legend faint.
  expect(app.spanStyle("id:mm-tint-range >> text:Range 10 – 100")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:mm-basic-x-0 >> text:Mon")!.color).toBe("#94949bff");
  expect(app.spanStyle("id:mm-basic-y-0 >> text:Search")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:mm-basic-legend-lo >> text:0")!.color).toBe("#94949bff");

  // Ink classes in dark mode: levels 0–2 ink, level 3/4 dark ink.
  expect(app.spanStyle("id:mm-basic-cell-value-0-0 >> text:10")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:mm-basic-cell-value-1-1 >> text:50")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:mm-basic-cell-value-2-0 >> text:70")!.color).toBe("#0a0a0bff");
  expect(app.spanStyle("id:mm-basic-cell-value-3-0 >> text:100")!.color).toBe("#0a0a0bff");

  // Hover peak cell: active/row/column headers turn ink, borders ink/strong.
  await app.hover("id:mm-basic-cell-2-0");
  await app.waitUntil(() => app.texts("id:mm-basic-active-label")[0] === "Search × Wed", {
    timeout: 3000,
  });
  expect(app.spanStyle("id:mm-basic-active-label >> text:Search × Wed")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:mm-basic-active-value >> text:70 req")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:mm-basic-active-note >> text:peak")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:mm-basic-x-2 >> text:Wed")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:mm-basic-x-2 >> text:Wed")!.fontWeight).toBe(600);
  expect(app.spanStyle("id:mm-basic-y-0 >> text:Search")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:mm-basic-y-0 >> text:Search")!.fontWeight).toBe(600);
  expect(app.spanStyle("id:mm-basic-x-0 >> text:Mon")!.color).toBe("#94949bff");
  const activeBorder = app.viewStyle("id:mm-basic-cell-2-0")!.borderColors![0];
  const crossBorder = app.viewStyle("id:mm-basic-cell-0-0")!.borderColors![0];
  expect(activeBorder).toBe("#fafafaff");
  expect(crossBorder).toBe("#3f3f44ff");
  expect(app.viewStyle("id:mm-basic-cell-1-1")!.borderColors![0]).toBe(subtleBorder);
  expect(app.viewStyle("id:mm-basic-cell-2-1")!.borderColors![0]).toBe(crossBorder);

  // Tint chart in dark: amber fill with forked dark ink at high opacity.
  expect(app.viewStyle("id:mm-tint-cell-fill-2-0")!.backgroundColor).toBe("#ffc53dff");
  expect(app.spanStyle("id:mm-tint-cell-value-2-0 >> text:70")!.color).toBe("#0a0a0bff");
  expect(app.spanStyle("id:mm-tint-cell-value-0-0 >> text:10")!.color).toBe("#fafafaff");
});
