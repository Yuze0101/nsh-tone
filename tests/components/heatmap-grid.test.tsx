import { expect, open, test } from "nsh/test";
import {
  HEATMAP_ACTIVE_SCALE,
  HEATMAP_CELL_GAP,
  HEATMAP_CELL_SIZE,
  HEATMAP_EMPTY_MIN_HEIGHT,
  HEATMAP_LEVEL_COUNT,
  HEATMAP_OPACITIES,
  HEATMAP_SWATCH_SIZE,
  computeHeatmapStats,
  computeHeatmapWeekGrid,
  heatmapCellCount,
  heatmapCellLevel,
  heatmapGridHeight,
  heatmapGridWidth,
  heatmapLeadOffset,
  heatmapLevelColorToken,
  nextHeatmapIndex,
  resolveHeatmapGridCopy,
} from "nsh-tone";

const BASIC = [
  { date: "2026-01-01", count: 4, label: "Release" },
  { date: "2026-01-02", count: 0 },
  { date: "2026-01-03", count: 0, label: "Quiet" },
  { date: "2026-01-04", count: 1 },
  { date: "2026-01-05", count: 2, label: "Review" },
  { date: "2026-01-06", count: 3 },
  { date: "2026-01-07", count: 4 },
  { date: "2026-01-08", count: 0 },
  { date: "2026-01-09", count: 2 },
  { date: "2026-01-10", count: 4 },
];

test("heatmap grid foundation: stats, levels, colours, calendar grid, keyboard and copy", () => {
  // Constants mirror Tone.
  expect(HEATMAP_OPACITIES).toEqual([0, 0.16, 0.36, 0.64, 0.94]);
  expect(HEATMAP_LEVEL_COUNT).toBe(5);
  expect(HEATMAP_CELL_SIZE).toBe(12);
  expect(HEATMAP_CELL_GAP).toBe(4);
  expect(HEATMAP_SWATCH_SIZE).toBe(10);
  expect(HEATMAP_ACTIVE_SCALE).toBe(1.18);
  expect(HEATMAP_EMPTY_MIN_HEIGHT).toBe(120);
  expect(heatmapGridHeight()).toBe(108);
  expect(heatmapGridWidth(1)).toBe(12);
  expect(heatmapGridWidth(2)).toBe(28);
  expect(heatmapGridWidth(10)).toBe(156);
  expect(heatmapGridWidth(0)).toBe(0);
  expect(heatmapGridWidth(-3)).toBe(0);

  // Count clamping.
  expect(heatmapCellCount(5)).toBe(5);
  expect(heatmapCellCount(-3)).toBe(0);
  expect(heatmapCellCount(Number.NaN)).toBe(0);
  expect(heatmapCellCount(Number.POSITIVE_INFINITY)).toBe(0);

  // Stats: max starts at 1, total sums clamped counts, counts array parallel to data.
  const stats = computeHeatmapStats(BASIC);
  expect(stats.maxCount).toBe(4);
  expect(stats.totalCount).toBe(20);
  expect(stats.counts).toEqual([4, 0, 0, 1, 2, 3, 4, 0, 2, 4]);
  expect(computeHeatmapStats([])).toEqual({ maxCount: 1, totalCount: 0, counts: [] });
  const bad = computeHeatmapStats([
    { date: "a", count: Number.NaN },
    { date: "b", count: -3 },
    { date: "c", count: 5 },
  ]);
  expect(bad).toEqual({ maxCount: 5, totalCount: 5, counts: [0, 0, 5] });
  const zeros = computeHeatmapStats([{ date: "a", count: 0 }]);
  expect(zeros.maxCount).toBe(1);

  // Levels: 0 at ≤ 0, then ratio thresholds 0.25 / 0.5 / 0.78.
  expect(heatmapCellLevel(0, 100)).toBe(0);
  expect(heatmapCellLevel(-5, 100)).toBe(0);
  expect(heatmapCellLevel(1, 100)).toBe(1);
  expect(heatmapCellLevel(25, 100)).toBe(1);
  expect(heatmapCellLevel(26, 100)).toBe(2);
  expect(heatmapCellLevel(50, 100)).toBe(2);
  expect(heatmapCellLevel(51, 100)).toBe(3);
  expect(heatmapCellLevel(78, 100)).toBe(3);
  expect(heatmapCellLevel(79, 100)).toBe(4);
  expect(heatmapCellLevel(100, 100)).toBe(4);
  expect(heatmapCellLevel(1, 4)).toBe(1);
  expect(heatmapCellLevel(4, 4)).toBe(4);
  expect(heatmapCellLevel(5, 0)).toBe(4); // maxCount floor of 1

  // Level tokens: 0 → null, levels 1..4 → seq-2..seq-5.
  expect(heatmapLevelColorToken(0)).toBeNull();
  expect(heatmapLevelColorToken(-1)).toBeNull();
  expect(heatmapLevelColorToken(1)).toBe("tone-chart-seq-2");
  expect(heatmapLevelColorToken(2)).toBe("tone-chart-seq-3");
  expect(heatmapLevelColorToken(3)).toBe("tone-chart-seq-4");
  expect(heatmapLevelColorToken(4)).toBe("tone-chart-seq-5");
  expect(heatmapLevelColorToken(9)).toBe("tone-chart-seq-5");

  // Leading weekday offset: UTC weekday of the first ISO date (0 = Sunday), else 0.
  expect(heatmapLeadOffset(BASIC)).toBe(4); // 2026-01-01 is a Thursday
  expect(heatmapLeadOffset([{ date: "2026-01-04", count: 1 }])).toBe(0); // Sunday
  expect(heatmapLeadOffset([{ date: "2026-01-05", count: 1 }])).toBe(1); // Monday
  expect(heatmapLeadOffset([{ date: "2026-01-10", count: 1 }])).toBe(6); // Saturday
  expect(heatmapLeadOffset([{ date: "01/01/2026", count: 1 }])).toBe(0);
  expect(heatmapLeadOffset([])).toBe(0);

  // Week grid: 7 rows × weekCount columns, column-major from the padded lead.
  const grid = computeHeatmapWeekGrid(BASIC);
  expect(grid.leadOffset).toBe(4);
  expect(grid.weekCount).toBe(2);
  expect(grid.rows.length).toBe(7);
  expect(grid.rows.every((r) => r.length === 2)).toBe(true);
  // Column 0: rows 0..3 padded (Sun..Wed), Thu/Fri/Sat hold idx 0..2.
  expect(grid.rows[0]![0]).toBeNull();
  expect(grid.rows[3]![0]).toBeNull();
  expect(grid.rows[4]![0]).toMatchObject({ idx: 0 });
  expect(grid.rows[5]![0]).toMatchObject({ idx: 1 });
  expect(grid.rows[6]![0]).toMatchObject({ idx: 2 });
  // Column 1: Sun..Sat hold idx 3..9.
  expect(grid.rows[0]![1]).toMatchObject({ idx: 3 });
  expect(grid.rows[1]![1]).toMatchObject({ idx: 4 });
  expect(grid.rows[2]![1]).toMatchObject({ idx: 5 });
  expect(grid.rows[3]![1]).toMatchObject({ idx: 6 });
  expect(grid.rows[4]![1]).toMatchObject({ idx: 7 });
  expect(grid.rows[5]![1]).toMatchObject({ idx: 8 });
  expect(grid.rows[6]![1]).toMatchObject({ idx: 9 });
  expect(grid.rows[6]![1]!.cell.date).toBe("2026-01-10");
  // 60 days from Thursday → 4 + 60 = 64 padded → 10 weeks.
  const big = computeHeatmapWeekGrid(Array.from({ length: 60 }, (_, i) => ({ date: `d${i}`, count: i })));
  expect(big.leadOffset).toBe(0);
  expect(big.weekCount).toBe(9);
  expect(computeHeatmapWeekGrid([])).toEqual({ rows: [], weekCount: 0, leadOffset: 0 });
  // Single Sunday cell: one week, top-left cell.
  const one = computeHeatmapWeekGrid([{ date: "2026-01-04", count: 2 }]);
  expect(one.weekCount).toBe(1);
  expect(one.rows[0]![0]).toMatchObject({ idx: 0 });
  expect(one.rows[1]![0]).toBeNull();

  // Keyboard stepping: ±1 day, ±7 weeks, Home/End, clamped.
  expect(nextHeatmapIndex(0, 10, "ArrowDown")).toBe(1);
  expect(nextHeatmapIndex(0, 10, "ArrowUp")).toBe(0);
  expect(nextHeatmapIndex(0, 10, "ArrowRight")).toBe(7);
  expect(nextHeatmapIndex(0, 10, "ArrowLeft")).toBe(0);
  expect(nextHeatmapIndex(9, 10, "ArrowDown")).toBe(9);
  expect(nextHeatmapIndex(9, 10, "ArrowRight")).toBe(9);
  expect(nextHeatmapIndex(9, 10, "ArrowLeft")).toBe(2);
  expect(nextHeatmapIndex(3, 10, "ArrowRight")).toBe(9);
  expect(nextHeatmapIndex(3, 10, "ArrowUp")).toBe(2);
  expect(nextHeatmapIndex(5, 10, "Home")).toBe(0);
  expect(nextHeatmapIndex(2, 10, "End")).toBe(9);
  expect(nextHeatmapIndex(2, 10, "Escape")).toBeUndefined();
  expect(nextHeatmapIndex(2, 10, "Enter")).toBeUndefined();
  expect(nextHeatmapIndex(0, 0, "ArrowDown")).toBeUndefined();

  // Copy.
  expect(resolveHeatmapGridCopy("en")).toEqual({
    ariaLabel: "Activity heatmap",
    noData: "No data",
    unit: "events",
    less: "Less",
    more: "More",
  });
  expect(resolveHeatmapGridCopy(undefined).ariaLabel).toBe("Activity heatmap");
  expect(resolveHeatmapGridCopy("zh")).toEqual({
    ariaLabel: "活动热力图",
    noData: "暂无数据",
    unit: "次活动",
    less: "少",
    more: "多",
  });
  expect(resolveHeatmapGridCopy("zh-TW").less).toBe("少");
});

test("ToneHeatmapGrid renders calendar grid, summary, legend, levels, empty states and accessibility", async () => {
  const app = await open("./entries/heatmap-grid.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("id:hm-basic-grid", { timeout: 3000 });
  await app.wait(200);

  // Header: idle total 20 + unit; Less/More legend with five swatches.
  expect(app.texts("id:hm-basic-summary")).toEqual(["20"]);
  expect(app.texts("id:hm-basic-summary-unit")).toEqual(["events"]);
  expect(app.shows("id:hm-basic-summary-date")).toBe(false);
  expect(app.texts("id:hm-basic-legend-less")).toEqual(["Less"]);
  expect(app.texts("id:hm-basic-legend-more")).toEqual(["More"]);
  for (let lvl = 0; lvl < 5; lvl++) {
    const sw = app.layout(`id:hm-basic-swatch-${lvl}`)!;
    expect(sw.width).toBe(10);
    expect(sw.height).toBe(10);
  }
  const sw0 = app.viewStyle("id:hm-basic-swatch-0")!.backgroundColor;
  const sw1 = app.viewStyle("id:hm-basic-swatch-1")!.backgroundColor;
  const sw2 = app.viewStyle("id:hm-basic-swatch-2")!.backgroundColor;
  const sw4 = app.viewStyle("id:hm-basic-swatch-4")!.backgroundColor;
  expect(sw0).toBeDefined();
  expect(sw1).toBeDefined();
  expect(sw1).not.toBe(sw0);
  expect(sw2).not.toBe(sw1);
  expect(sw4).not.toBe(sw2);
  // Swatch radius = 0.35 × small radius (sm 6 → rounded 2).
  expect(app.viewStyle("id:hm-basic-swatch-1")!.cornerRadii!.every((r) => r === 2)).toBe(true);
  expect(app.viewStyle("id:hm-basic-swatch-1")!.borderWidths).toEqual([1, 1, 1, 1]);

  // Grid geometry: 2 weeks → 28×108; cells 12×12 at 16pt pitch.
  const grid = app.layout("id:hm-basic-grid")!;
  expect(grid.width).toBe(28);
  expect(grid.height).toBe(108);
  const row0 = app.layout("id:hm-basic-row-0")!;
  expect(row0.height).toBe(12);
  expect(row0.width).toBe(28);
  const c0 = app.layout("id:hm-basic-cell-0")!;
  const c1 = app.layout("id:hm-basic-cell-1")!;
  const c3 = app.layout("id:hm-basic-cell-3")!;
  const c9 = app.layout("id:hm-basic-cell-9")!;
  expect(c0.width).toBe(12);
  expect(c0.height).toBe(12);
  // idx 0 is Thursday (row 4) in week 0; idx 3 is Sunday (row 0) in week 1; idx 9 is Saturday (row 6) week 1.
  expect(Math.round(c0.x - grid.x)).toBe(0);
  expect(Math.round(c0.y - grid.y)).toBe(64);
  expect(Math.round(c1.y - grid.y)).toBe(80);
  expect(Math.round(c3.x - grid.x)).toBe(16);
  expect(Math.round(c3.y - grid.y)).toBe(0);
  expect(Math.round(c9.x - grid.x)).toBe(16);
  expect(Math.round(c9.y - grid.y)).toBe(96);
  // Padded lead cells exist (4 pads in week 0: rows 0..3) and are hidden from a11y.
  expect(app.layout("id:hm-basic-pad-0-0")!.width).toBe(12);
  expect(app.accessibility("id:hm-basic-pad-0-0")).toBeNull();
  expect((app.accessibility()?.children ?? []).length).toBeGreaterThan(0);

  // Level fills: 4 → seq-5 (idx 0), 0 → none (idx 1), 1 → seq-2 (idx 3), 2 → seq-3 (idx 4), 3 → seq-4 (idx 5).
  expect(app.shows("id:hm-basic-cell-fill-0")).toBe(true);
  expect(app.shows("id:hm-basic-cell-fill-1")).toBe(false);
  expect(app.shows("id:hm-basic-cell-fill-2")).toBe(false);
  expect(app.shows("id:hm-basic-cell-fill-3")).toBe(true);
  expect(app.shows("id:hm-basic-cell-fill-4")).toBe(true);
  expect(app.shows("id:hm-basic-cell-fill-5")).toBe(true);
  const fill4 = app.viewStyle("id:hm-basic-cell-fill-0")!.backgroundColor;
  const fill1 = app.viewStyle("id:hm-basic-cell-fill-3")!.backgroundColor;
  const fill2 = app.viewStyle("id:hm-basic-cell-fill-4")!.backgroundColor;
  const fill3 = app.viewStyle("id:hm-basic-cell-fill-5")!.backgroundColor;
  expect(fill4).toBe(sw4);
  expect(fill1).toBe(sw1);
  expect(fill2).toBe(sw2);
  expect(fill3).toBe(app.viewStyle("id:hm-basic-swatch-3")!.backgroundColor);
  expect(new Set([fill4, fill1, fill2, fill3]).size).toBe(4);
  // Base cell: surface-muted fill + subtle border, half-radius corners.
  const cellStyle = app.viewStyle("id:hm-basic-cell-0")!;
  expect(cellStyle.backgroundColor).toBe(sw0);
  expect(cellStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(cellStyle.cornerRadii!.every((r) => r === 3)).toBe(true);

  // Accessibility: grid with label; cells as role cell with count/unit labels and selected state.
  const gridAx = app.accessibility("id:hm-basic-grid")!;
  expect(gridAx.role).toBe("grid");
  expect(gridAx.label).toBe("Activity heatmap");
  const cell0Ax = app.accessibility("id:hm-basic-cell-0")!;
  expect(cell0Ax.role).toBe("cell");
  expect(cell0Ax.label).toBe("2026-01-01: 4 events");
  expect(cell0Ax.selected).toBe(false);
  expect(app.accessibility("id:hm-basic-cell-1")!.label).toBe("2026-01-02: 0 events");

  // Hover cell 0: summary swaps to "4 events · date · label"; active border + selected state.
  await app.hover("id:hm-basic-cell-0");
  await app.waitUntil(() => app.texts("id:hm-basic-summary")[0] === "4 events", { timeout: 3000 });
  expect(app.texts("id:hm-basic-summary-sep")).toEqual(["·"]);
  expect(app.texts("id:hm-basic-summary-date")).toEqual(["2026-01-01"]);
  expect(app.texts("id:hm-basic-summary-label")).toEqual(["Release"]);
  expect(app.shows("id:hm-basic-summary-unit")).toBe(false);
  expect(app.accessibility("id:hm-basic-cell-0")!.selected).toBe(true);
  const activeStyle = app.viewStyle("id:hm-basic-cell-0")!;
  expect(activeStyle.borderColors![0]).not.toBe(app.viewStyle("id:hm-basic-cell-1")!.borderColors![0]);
  expect(app.spanStyle("id:hm-basic-summary-date >> text:2026-01-01")!.fontFamily).toContain("monospace");

  // Hover a zero-count labelled cell and a mid-count cell.
  await app.hover("id:hm-basic-cell-2");
  await app.waitUntil(() => app.texts("id:hm-basic-summary")[0] === "0 events", { timeout: 3000 });
  expect(app.texts("id:hm-basic-summary-date")).toEqual(["2026-01-03"]);
  expect(app.texts("id:hm-basic-summary-label")).toEqual(["Quiet"]);
  expect(app.accessibility("id:hm-basic-cell-0")!.selected).toBe(false);
  expect(app.accessibility("id:hm-basic-cell-2")!.selected).toBe(true);
  await app.hover("id:hm-basic-cell-4");
  await app.waitUntil(() => app.texts("id:hm-basic-summary")[0] === "2 events", { timeout: 3000 });
  expect(app.texts("id:hm-basic-summary-date")).toEqual(["2026-01-05"]);
  expect(app.texts("id:hm-basic-summary-label")).toEqual(["Review"]);

  // Hover an unlabelled cell: no label row.
  await app.hover("id:hm-basic-cell-3");
  await app.waitUntil(() => app.texts("id:hm-basic-summary")[0] === "1 events", { timeout: 3000 });
  expect(app.texts("id:hm-basic-summary-date")).toEqual(["2026-01-04"]);
  expect(app.shows("id:hm-basic-summary-label")).toBe(false);
  expect(app.shows("id:hm-basic-summary-label-sep")).toBe(false);

  // Leaving restores the total.
  await app.hover("id:hm-title");
  await app.waitUntil(() => app.texts("id:hm-basic-summary")[0] === "20", { timeout: 3000 });
  expect(app.texts("id:hm-basic-summary-unit")).toEqual(["events"]);
  expect(app.shows("id:hm-basic-summary-date")).toBe(false);
  expect(app.accessibility("id:hm-basic-cell-3")!.selected).toBe(false);

  // Chinese copy: 次活动, 少/多, aria label; hover shows "1 次活动".
  expect(app.texts("id:hm-zh-summary")).toEqual(["6"]);
  expect(app.texts("id:hm-zh-summary-unit")).toEqual(["次活动"]);
  expect(app.texts("id:hm-zh-legend-less")).toEqual(["少"]);
  expect(app.texts("id:hm-zh-legend-more")).toEqual(["多"]);
  expect(app.accessibility("id:hm-zh-grid")!.label).toBe("活动热力图");
  expect(app.accessibility("id:hm-zh-cell-0")!.label).toBe("2026-01-01: 1 次活动");
  await app.hover("id:hm-zh-cell-1");
  await app.waitUntil(() => app.texts("id:hm-zh-summary")[0] === "2 次活动", { timeout: 3000 });
  expect(app.texts("id:hm-zh-summary-date")).toEqual(["2026-01-02"]);

  // Custom unit label.
  expect(app.texts("id:hm-unit-summary")).toEqual(["5"]);
  expect(app.texts("id:hm-unit-summary-unit")).toEqual(["commits"]);
  expect(app.accessibility("id:hm-unit-cell-0")!.label).toBe("2026-01-01: 2 commits");
  await app.hover("id:hm-unit-cell-0");
  await app.waitUntil(() => app.texts("id:hm-unit-summary")[0] === "2 commits", { timeout: 3000 });
  expect(app.texts("id:hm-unit-summary-label")).toEqual(["Fix"]);

  // Non-finite / negative counts: total 5, accessibility labels clamped to 0, level only on the 5.
  expect(app.texts("id:hm-bad-summary")).toEqual(["5"]);
  expect(app.accessibility("id:hm-bad-cell-0")!.label).toBe("2026-01-01: 0 events");
  expect(app.accessibility("id:hm-bad-cell-1")!.label).toBe("2026-01-02: 0 events");
  expect(app.shows("id:hm-bad-cell-fill-0")).toBe(false);
  expect(app.shows("id:hm-bad-cell-fill-1")).toBe(false);
  expect(app.shows("id:hm-bad-cell-fill-2")).toBe(true);

  // Empty states: bordered subtle box, min height 120, role image.
  expect(app.shows("id:hm-empty-grid")).toBe(false);
  expect(app.texts("id:hm-empty-empty-text")).toEqual(["No data"]);
  const empty = app.layout("id:hm-empty-empty")!;
  expect(empty.width).toBe(360);
  expect(empty.height).toBe(120);
  const emptyStyle = app.viewStyle("id:hm-empty-empty")!;
  expect(emptyStyle.backgroundColor).toBe("#fafafaff");
  expect(emptyStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(emptyStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.accessibility("id:hm-empty-empty")!.role).toBe("image");
  expect(app.accessibility("id:hm-empty-empty")!.label).toBe("Activity heatmap");
  expect(app.texts("id:hm-empty-zh-empty-text")).toEqual(["暂无记录"]);
  expect(app.accessibility("id:hm-empty-zh-empty")!.label).toBe("活动热力图");
  expect(app.layout("id:hm-empty-zh-empty")!.width).toBe(320);

  // Big grid inside a 120pt viewport: 10 weeks → 156pt grid, horizontally scrollable; total 174.
  const scroll = app.layout("id:hm-big-scroll")!;
  const bigGrid = app.layout("id:hm-big-grid")!;
  expect(scroll.width).toBe(120);
  expect(bigGrid.width).toBe(156);
  expect(bigGrid.height).toBe(108);
  expect(Math.round(bigGrid.x - scroll.x)).toBe(0);
  expect(app.texts("id:hm-big-summary")).toEqual(["174"]);
  expect(app.layout("id:hm-big-row-0")!.width).toBe(156);
});

test("ToneHeatmapGrid keyboard roving focus steps days/weeks and updates the readout", async () => {
  const app = await open("./entries/heatmap-grid.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("id:hm-basic-grid", { timeout: 3000 });
  await app.wait(200);

  // First Tab lands on the roving cell (index 0) → focus activates it.
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:hm-basic-summary")[0] === "4 events", { timeout: 3000 });
  expect(app.texts("id:hm-basic-summary-date")).toEqual(["2026-01-01"]);
  expect(app.texts("id:hm-basic-summary-label")).toEqual(["Release"]);
  expect(app.accessibility("id:hm-basic-cell-0")!.selected).toBe(true);

  // ArrowDown → next day (idx 1, unlabelled zero).
  await app.keyboard.press("down");
  await app.waitUntil(() => app.texts("id:hm-basic-summary-date")[0] === "2026-01-02", {
    timeout: 3000,
  });
  expect(app.texts("id:hm-basic-summary")[0]).toBe("0 events");
  expect(app.accessibility("id:hm-basic-cell-1")!.selected).toBe(true);
  expect(app.accessibility("id:hm-basic-cell-0")!.selected).toBe(false);

  // ArrowDown twice → idx 3 (1 event), ArrowRight → +7 → idx 9 clipped? 3+7 = 9, 2026-01-10 unlabelled.
  await app.keyboard.press("down");
  await app.waitUntil(() => app.texts("id:hm-basic-summary-date")[0] === "2026-01-03", {
    timeout: 3000,
  });
  expect(app.texts("id:hm-basic-summary-label")).toEqual(["Quiet"]);
  await app.keyboard.press("down");
  await app.waitUntil(() => app.texts("id:hm-basic-summary-date")[0] === "2026-01-04", {
    timeout: 3000,
  });
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:hm-basic-summary-date")[0] === "2026-01-10", {
    timeout: 3000,
  });
  expect(app.texts("id:hm-basic-summary")[0]).toBe("4 events");
  expect(app.shows("id:hm-basic-summary-label")).toBe(false);

  // Right at the last cell stays; Left steps back one week (−7 → idx 2).
  await app.keyboard.press("right");
  await app.wait(80);
  expect(app.texts("id:hm-basic-summary-date")[0]).toBe("2026-01-10");
  await app.keyboard.press("left");
  await app.waitUntil(() => app.texts("id:hm-basic-summary-date")[0] === "2026-01-03", {
    timeout: 3000,
  });
  expect(app.texts("id:hm-basic-summary-label")).toEqual(["Quiet"]);

  // Left again clips to idx 0; Up at idx 0 stays; End jumps to idx 9; Home back to idx 0.
  await app.keyboard.press("left");
  await app.waitUntil(() => app.texts("id:hm-basic-summary-date")[0] === "2026-01-01", {
    timeout: 3000,
  });
  await app.keyboard.press("up");
  await app.wait(80);
  expect(app.texts("id:hm-basic-summary-date")[0]).toBe("2026-01-01");
  await app.keyboard.press("end");
  await app.waitUntil(() => app.texts("id:hm-basic-summary-date")[0] === "2026-01-10", {
    timeout: 3000,
  });
  await app.keyboard.press("home");
  await app.waitUntil(() => app.texts("id:hm-basic-summary-date")[0] === "2026-01-01", {
    timeout: 3000,
  });
  // Down at idx 0 goes to idx 1, then Tab leaves the grid: blur restores total and the next chart's
  // roving cell takes focus (zh cell 0 → "1 次活动").
  await app.keyboard.press("down");
  await app.waitUntil(() => app.texts("id:hm-basic-summary-date")[0] === "2026-01-02", {
    timeout: 3000,
  });
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:hm-zh-summary")[0] === "1 次活动", { timeout: 3000 });
  expect(app.texts("id:hm-basic-summary")[0]).toBe("20");
  expect(app.shows("id:hm-basic-summary-date")).toBe(false);
  expect(app.accessibility("id:hm-basic-cell-1")!.selected).toBe(false);
});

test("ToneHeatmapGrid dark scheme tokens and active styles", async () => {
  const app = await open("./entries/heatmap-grid.tsx", {
    colorScheme: "dark",
    width: 900,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("id:hm-basic-grid", { timeout: 3000 });
  await app.wait(150);

  expect(app.viewStyle("id:hm-empty-empty")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:hm-empty-empty")!.borderColors![0]).toBe("#262629ff");
  expect(app.spanStyle("id:hm-basic-summary >> text:20")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:hm-basic-summary-unit >> text:events")!.color).toBe("#d4d4d8ff");

  await app.hover("id:hm-basic-cell-0");
  await app.waitUntil(() => app.texts("id:hm-basic-summary")[0] === "4 events", { timeout: 3000 });
  expect(app.spanStyle("id:hm-basic-summary >> text:4 events")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:hm-basic-summary-date >> text:2026-01-01")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:hm-basic-summary-label >> text:Release")!.color).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:hm-basic-cell-0")!.borderColors![0]).toBe("#fafafaff");
  expect(app.viewStyle("id:hm-basic-cell-1")!.borderColors![0]).toBe("#ffffff0f");
  expect(app.accessibility("id:hm-basic-cell-0")!.selected).toBe(true);
});
