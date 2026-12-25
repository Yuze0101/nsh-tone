import { expect, open, test } from "nsh/test";
import {
  clampVirtualGridColumnWidth,
  compareVirtualGridValues,
  formatVirtualGridNumber,
  nextVirtualGridSort,
  resolveVirtualGridColumnWidth,
  resolveVirtualGridCopy,
  resolveVirtualGridFilterSummary,
  resolveVirtualGridFilteredRows,
  resolveVirtualGridInitialSort,
  resolveVirtualGridPinning,
  resolveVirtualGridRowId,
  resolveVirtualGridRows,
  resolveVirtualGridSort,
  stringifyVirtualGridValue,
  toggleVirtualGridPin,
  virtualGridColumnLabel,
  virtualGridColumnValue,
  virtualGridColumnsWidth,
} from "nsh-tone";
import type { ToneVirtualGridColumn } from "nsh-tone";

interface Row extends Record<string, unknown> {
  id: string;
  name: string;
  count: number;
  group: string;
}

const ROWS: Row[] = [
  { id: "r1", name: "beta", count: 20, group: "b" },
  { id: "r2", name: "alpha", count: 5, group: "a" },
  { id: "r3", name: "gamma", count: 11, group: "b" },
];

const COLS: ToneVirtualGridColumn<Row>[] = [
  { id: "name", header: "Name", accessorKey: "name", size: 140 },
  { id: "count", header: "Count", accessorKey: "count", size: 200, minSize: 100, maxSize: 300, numeric: true, footer: "Sum" },
  { id: "group", header: "Group", accessorKey: "group", size: 120 },
];

async function boot(colorScheme: "light" | "dark" = "light", width = 800, height = 2400) {
  const app = await open("./entries/virtual-data-grid.tsx", {
    colorScheme,
    width,
    height,
    platform: "linux",
  });
  await app.waitFor("text:Virtual data grid fixtures", { timeout: 5000 });
  return app;
}

test("virtual data grid pure helpers resolve ids, values, bounds, sorting, filtering, pinning and copy", () => {
  expect(resolveVirtualGridRowId({ id: "a" }, 0)).toBe("a");
  expect(resolveVirtualGridRowId({ name: "x" }, 3)).toBe("3");
  expect(resolveVirtualGridRowId({ id: "a" }, 0, (row) => `id:${row.id}`)).toBe("id:a");
  expect(virtualGridColumnValue(COLS[0]!, ROWS[0]!, 0)).toBe("beta");
  expect(virtualGridColumnValue(COLS[2]!, ROWS[0]!, 0)).toBe("b");
  expect(virtualGridColumnValue({ id: "g", header: "G", accessorFn: (row) => row.group.toUpperCase() }, ROWS[0]!, 0)).toBe("B");
  expect(virtualGridColumnValue({ id: "x", header: "X", accessorKey: undefined }, { x: 7 } as unknown as Row, 0)).toBe(7);
  expect(stringifyVirtualGridValue(null, "—")).toBe("—");
  expect(stringifyVirtualGridValue(undefined, "—")).toBe("—");
  expect(stringifyVirtualGridValue(12)).toBe("12");
  expect(stringifyVirtualGridValue({ a: 1 })).toBe('{"a":1}');
  expect(virtualGridColumnLabel(COLS[1]!)).toBe("Count");
  expect(virtualGridColumnLabel({ id: "custom", header: {} })).toBe("custom");

  expect(clampVirtualGridColumnWidth(40)).toBe(84);
  expect(clampVirtualGridColumnWidth(999)).toBe(520);
  expect(clampVirtualGridColumnWidth(160)).toBe(160);
  expect(resolveVirtualGridColumnWidth(COLS[0]!)).toBe(140);
  expect(resolveVirtualGridColumnWidth(COLS[1]!, { count: 900 })).toBe(300);
  expect(resolveVirtualGridColumnWidth(COLS[1]!, { count: 20 })).toBe(100);
  expect(resolveVirtualGridColumnWidth(COLS[1]!, { count: 180 })).toBe(180);
  expect(virtualGridColumnsWidth(COLS, {})).toBe(460);

  expect(compareVirtualGridValues(1, 2)).toBeLessThan(0);
  expect(compareVirtualGridValues(2, 2)).toBe(0);
  expect(compareVirtualGridValues("a", "b")).toBeLessThan(0);
  expect(compareVirtualGridValues(false, true)).toBeLessThan(0);
  expect(compareVirtualGridValues(null, 1)).toBeGreaterThan(0);
  expect(compareVirtualGridValues(1, null)).toBeLessThan(0);
  expect(compareVirtualGridValues(Number.NaN, 2)).toBeGreaterThan(0);

  expect(resolveVirtualGridInitialSort([])).toBeNull();
  expect(resolveVirtualGridInitialSort([{ id: "count", desc: true }])).toEqual({ id: "count", dir: "desc" });
  expect(nextVirtualGridSort(null, "count")).toEqual({ id: "count", dir: "asc" });
  expect(nextVirtualGridSort({ id: "count", dir: "asc" }, "count")).toEqual({ id: "count", dir: "desc" });
  expect(nextVirtualGridSort({ id: "count", dir: "desc" }, "count")).toBeNull();
  expect(nextVirtualGridSort({ id: "name", dir: "desc" }, "count")).toEqual({ id: "count", dir: "asc" });

  expect(resolveVirtualGridPinning({ left: ["name"], right: ["count", "name"] })).toEqual({ start: ["name"], end: ["count"] });
  expect(toggleVirtualGridPin({ start: [], end: [] }, "name")).toEqual({ start: ["name"], end: [] });
  expect(toggleVirtualGridPin({ start: ["name"], end: [] }, "name")).toEqual({ start: [], end: ["name"] });
  expect(toggleVirtualGridPin({ start: [], end: ["name"] }, "name")).toEqual({ start: [], end: [] });

  // Filtering: query matches any column, column filters include exact options/text.
  expect(resolveVirtualGridFilteredRows(ROWS, COLS, {}).map((entry) => entry.id)).toEqual(["r1", "r2", "r3"]);
  expect(resolveVirtualGridFilteredRows(ROWS, COLS, { query: "alp" }).map((entry) => entry.id)).toEqual(["r2"]);
  expect(resolveVirtualGridFilteredRows(ROWS, COLS, { columnFilters: { group: "b" } }).map((entry) => entry.id)).toEqual(["r1", "r3"]);
  expect(resolveVirtualGridFilteredRows(ROWS, COLS, { columnFilters: { group: ["a", "b"] } }).map((entry) => entry.id)).toEqual(["r1", "r2", "r3"]);
  expect(resolveVirtualGridFilteredRows(ROWS, COLS, { columnFilters: { name: "ga" } }).map((entry) => entry.id)).toEqual(["r3"]);
  expect(resolveVirtualGridFilteredRows(ROWS, COLS, { query: "a", columnFilters: { group: "b" } }).map((entry) => entry.id)).toEqual(["r1", "r3"]);
  const originalIndexRows = resolveVirtualGridFilteredRows(ROWS, COLS, { query: "gamma" });
  expect(originalIndexRows[0]!.index).toBe(2);
  expect(originalIndexRows[0]!.row).toBe(ROWS[2]);

  expect(resolveVirtualGridRows(ROWS, COLS, { sort: { id: "count", dir: "asc" } }).map((entry) => entry.id)).toEqual(["r2", "r3", "r1"]);
  expect(resolveVirtualGridRows(ROWS, COLS, { sort: { id: "count", dir: "desc" } }).map((entry) => entry.id)).toEqual(["r1", "r3", "r2"]);
  expect(resolveVirtualGridSort(ROWS, COLS, { id: "name", dir: "asc" }).map((entry) => entry.id)).toEqual(["r2", "r1", "r3"]);
  expect(resolveVirtualGridSort(ROWS, COLS, { id: "missing", dir: "desc" }).map((entry) => entry.id)).toEqual(["r1", "r2", "r3"]);
  expect(resolveVirtualGridRows(ROWS, COLS, { query: "a", sort: { id: "count", dir: "desc" } }).map((entry) => entry.id)).toEqual(["r1", "r3", "r2"]);

  const statusCol: ToneVirtualGridColumn<Row> = {
    id: "group",
    header: "Group",
    filterOptions: [
      { value: "a", label: "Alpha" },
      { value: "b", label: "Beta" },
      { value: "c", label: "Gamma" },
    ],
  };
  expect(resolveVirtualGridFilterSummary(statusCol, ["b", "c"])).toBe("Beta, Gamma");
  expect(resolveVirtualGridFilterSummary(statusCol, ["a", "b", "c"])).toBe("Alpha, Beta +1");
  expect(resolveVirtualGridFilterSummary(statusCol, "raw")).toBe("raw");

  expect(formatVirtualGridNumber(2048, "en")).toBe("2,048");
  expect(formatVirtualGridNumber(2048, "zh")).toBe("2,048");
  expect(resolveVirtualGridCopy("en").rows).toBe("rows");
  expect(resolveVirtualGridCopy("en").filterRowsPlaceholder("2")).toBe("Filter 2 rows...");
  expect(resolveVirtualGridCopy("zh").rows).toBe("行");
  expect(resolveVirtualGridCopy("zh-CN").filterAria).toBe("筛选数据表");
  expect(resolveVirtualGridCopy("en").filterAria).toBe("Filter data grid");
  expect(resolveVirtualGridCopy("fr").filterAria).toBe("Filter data grid");
});

test("ToneVirtualDataGrid renders a virtualized desktop grid with pinned columns, footer and sub-row", async () => {
  const app = await boot();
  await app.wait(200);
  const texts = () => app.texts().join("|");
  // Toolbar count and search placeholder / aria label.
  expect(app.texts("id:grid-count")[0]).toBe("2,048 rows");
  const gridA11y = app.accessibility("id:grid-grid")!;
  expect(gridA11y.role).toBe("grid");
  expect(gridA11y.label).toBe("Filter data grid");
  // First rows render and the initial expanded sub-row appears.
  expect(app.shows("id:grid-row-node-1")).toBe(true);
  expect(app.shows("id:grid-row-node-2")).toBe(true);
  expect(app.shows("id:grid-subrow-node-2")).toBe(true);
  expect(app.texts("id:grid-subrow-node-2")[0]).toBe("Details for node-2 in sin-edge");
  expect(app.texts("id:grid-cell-latencyMs-node-1")[0]).toBe("12ms");
  // Pinned left id/utility and pinned right status stay still while the grid scrolls horizontally.
  const idBefore = app.layout("id:grid-cell-id-node-1")!;
  const checkBefore = app.layout("id:grid-check-node-1")!;
  const statusBefore = app.layout("id:grid-cell-status-node-1")!;
  const regionBefore = app.layout("id:grid-cell-region-node-1")!;
  await app.scroll("id:grid-hscroll", 120);
  await app.wait(160);
  const idAfter = app.layout("id:grid-cell-id-node-1")!;
  const checkAfter = app.layout("id:grid-check-node-1")!;
  const statusAfter = app.layout("id:grid-cell-status-node-1")!;
  const regionAfter = app.layout("id:grid-cell-region-node-1")!;
  expect(checkAfter.x).toBe(checkBefore.x);
  expect(idAfter.x).toBe(idBefore.x);
  expect(statusAfter.x).toBe(statusBefore.x);
  expect(regionAfter.x).toBeLessThan(regionBefore.x);
  // Footer with filtered rows and pinned alignment.
  expect(app.shows("id:grid-footer")).toBe(true);
  expect(app.texts("id:grid-footer-requests")[0]).toBe(String(ROWS_TOTAL_REQUESTS));
  expect(app.texts("id:grid-footer-latencyMs")[0]).toBe("avg 34ms");
  // Vertical virtualization: scrolling the list swaps rendered rows.
  expect(app.shows("id:grid-row-node-1")).toBe(true);
  await app.scroll("id:grid-vlist", 400);
  await app.waitUntil(() => app.shows("id:grid-row-node-15"), { timeout: 3000 });
  expect(app.shows("id:grid-row-node-1")).toBe(false);
  // Restore vertical position.
  await app.scroll("id:grid-vlist", -400);
  await app.waitUntil(() => app.shows("id:grid-row-node-1"), { timeout: 3000 });
});

function fixtureStats(predicate: (index: number) => boolean) {
  let requests = 0;
  let latency = 0;
  let count = 0;
  for (let i = 0; i < 2048; i++) {
    if (!predicate(i)) continue;
    count++;
    requests += 1000 + i * 17;
    latency += 12 + (i % 45);
  }
  return { count, requests, latency, avgLatency: count === 0 ? 0 : Math.round(latency / count) };
}

const ROWS_TOTAL_REQUESTS = fixtureStats(() => true).requests;

test("ToneVirtualDataGrid filters by search and column filters, updates chips/footer and resets", async () => {
  const app = await boot();
  await app.wait(150);
  // Global search narrows rows, count, active chip and footer summary.
  await app.type("id:grid-search", "hkg-edge");
  const hkg = fixtureStats((i) => i % 4 === 0);
  await app.waitUntil(() => app.texts("id:grid-count")[0] === "512 / 2,048 rows", { timeout: 3000 });
  expect(app.texts("id:grid-footer-requests")[0]).toBe(String(hkg.requests));
  expect(app.texts("id:grid-footer-latencyMs")[0]).toBe(`avg ${hkg.avgLatency}ms`);
  expect(app.shows("id:grid-filter-chip-global")).toBe(true);
  expect(app.texts("id:grid-filter-chip-global").join("|")).toContain("hkg-edge");
  await app.press("id:grid-filter-chip-remove-global");
  await app.waitUntil(() => app.texts("id:grid-count")[0] === "2,048 rows", { timeout: 3000 });
  expect(app.shows("id:grid-active-filters")).toBe(false);
  expect(app.texts("id:grid-footer-requests")[0]).toBe(String(ROWS_TOTAL_REQUESTS));

  // Status multi-select filter popover (degraded = i % 7 === 0).
  await app.press("id:grid-filter-status");
  await app.waitFor("id:grid-filter-popover-status", { timeout: 3000 });
  await app.press("id:grid-filter-opt-status-degraded");
  const degraded = fixtureStats((i) => i % 7 === 0);
  await app.waitUntil(
    () => app.texts("id:grid-count")[0] === `${degraded.count} / 2,048 rows`,
    { timeout: 3000 }
  );
  expect(app.texts("id:grid-footer-requests")[0]).toBe(String(degraded.requests));
  expect(app.texts("id:grid-filter-chip-status").join("|")).toContain("Degraded");
  await app.press("id:grid-filter-status");
  await app.waitUntil(() => !app.shows("id:grid-filter-popover-status"), { timeout: 3000 });

  // Text column filter intersects with the status option filter.
  await app.press("id:grid-filter-service");
  await app.waitFor("id:grid-filter-popover-service", { timeout: 3000 });
  await app.type("id:grid-filter-input-service", "auth");
  const both = fixtureStats((i) => i % 7 === 0 && i % 4 === 1);
  await app.waitUntil(
    () => app.texts("id:grid-count")[0] === `${both.count} / 2,048 rows`,
    { timeout: 3000 }
  );
  expect(app.texts("id:grid-filter-chip-service").join("|")).toContain("auth");
  expect(app.texts("id:grid-footer-requests")[0]).toBe(String(both.requests));
  await app.press("id:grid-filter-service");
  await app.waitUntil(() => !app.shows("id:grid-filter-popover-service"), { timeout: 3000 });

  // Clear all filters from the chip bar.
  expect(app.shows("id:grid-clear-filters")).toBe(true);
  await app.press("id:grid-clear-filters");
  await app.waitUntil(() => app.texts("id:grid-count")[0] === "2,048 rows", { timeout: 3000 });
  expect(app.shows("id:grid-active-filters")).toBe(false);
  expect(app.value("id:grid-search")).toBe("");

  // Search with no matches shows the empty state and its reset action restores rows.
  await app.type("id:grid-search", "zzzz-no-match");
  await app.waitFor("id:grid-empty", { timeout: 3000 });
  expect(app.texts("id:grid-empty").join("|")).toContain("No matching rows");
  expect(app.shows("id:grid-reset-filters")).toBe(true);
  await app.press("id:grid-reset-filters");
  await app.waitUntil(() => app.shows("id:grid-row-node-1"), { timeout: 3000 });
  expect(app.shows("id:grid-empty")).toBe(false);

  // Search clear button resets the query.
  await app.type("id:grid-search", "fra-edge");
  await app.waitUntil(() => app.texts("id:grid-count")[0] === "512 / 2,048 rows", { timeout: 3000 });
  await app.press("id:grid-search-clear");
  await app.waitUntil(() => app.texts("id:grid-count")[0] === "2,048 rows", { timeout: 3000 });
});

test("ToneVirtualDataGrid cycles sorting asc/desc/none and reorders virtual rows", async () => {
  const app = await boot();
  await app.wait(150);
  expect(app.accessibility("id:grid-sort-latencyMs")!.label).toBe("Latency, not sorted");
  expect(app.shows("id:grid-row-node-1")).toBe(true);
  expect(app.shows("id:grid-row-node-45")).toBe(false);

  await app.press("id:grid-sort-latencyMs");
  await app.waitUntil(
    () => app.accessibility("id:grid-sort-latencyMs")!.label === "Latency, sorted ascending",
    { timeout: 3000 }
  );
  await app.wait(80);
  expect(app.layout("id:grid-row-node-1")!.y).toBeLessThan(app.layout("id:grid-row-node-46")!.y);

  await app.press("id:grid-sort-latencyMs");
  await app.waitUntil(
    () => app.accessibility("id:grid-sort-latencyMs")!.label === "Latency, sorted descending",
    { timeout: 3000 }
  );
  await app.waitUntil(() => app.shows("id:grid-row-node-45"), { timeout: 3000 });
  expect(app.texts("id:grid-cell-latencyMs-node-45")[0]).toBe("56ms");
  expect(app.shows("id:grid-row-node-1")).toBe(false);

  await app.press("id:grid-sort-latencyMs");
  await app.waitUntil(() => app.accessibility("id:grid-sort-latencyMs")!.label === "Latency, not sorted", { timeout: 3000 });
  await app.waitUntil(() => app.shows("id:grid-row-node-1"), { timeout: 3000 });
  expect(app.shows("id:grid-row-node-45")).toBe(false);
});

test("ToneVirtualDataGrid resizes by keyboard and drag, cycles pinning and toggles column visibility", async () => {
  const app = await boot();
  await app.wait(150);
  // Keyboard resize on the adjustable handle (8pt steps, 32pt with Shift, Home resets).
  expect(app.layout("id:grid-header-service")!.width).toBe(160);
  await app.press("id:grid-resize-service");
  await app.keyboard.press("right");
  await app.waitUntil(() => app.layout("id:grid-header-service")!.width === 168, { timeout: 3000 });
  await app.keyboard.press("shift+right");
  await app.waitUntil(() => app.layout("id:grid-header-service")!.width === 200, { timeout: 3000 });
  await app.keyboard.press("left");
  await app.waitUntil(() => app.layout("id:grid-header-service")!.width === 192, { timeout: 3000 });
  await app.keyboard.press("home");
  await app.waitUntil(() => app.layout("id:grid-header-service")!.width === 160, { timeout: 3000 });
  // Pointer drag resizes the column by the drag delta.
  await app.drag("id:grid-resize-service", { x: 24 });
  await app.waitUntil(() => app.layout("id:grid-header-service")!.width > 160, { timeout: 3000 });
  expect(app.layout("id:grid-header-service")!.width).toBeLessThan(220);
  await app.press("id:grid-resize-service");
  await app.keyboard.press("home");
  await app.waitUntil(() => app.layout("id:grid-header-service")!.width === 160, { timeout: 3000 });

  // Pinning cycle on Region: unpinned -> start -> end -> unpinned while scrolled.
  expect(app.layout("id:grid-cell-region-node-1")!.x).toBe(401);
  await app.scroll("id:grid-hscroll", 120);
  await app.waitUntil(() => app.layout("id:grid-cell-region-node-1")!.x === 281, { timeout: 3000 });
  expect(app.accessibility("id:grid-pin-region")!.selected).toBe(false);
  await app.press("id:grid-pin-region");
  await app.waitUntil(() => app.layout("id:grid-cell-region-node-1")!.x === 241, { timeout: 3000 });
  expect(app.accessibility("id:grid-pin-region")!.selected).toBe(true);
  expect(app.accessibility("id:grid-pin-region")!.label).toBe("Unpin column");
  await app.press("id:grid-pin-region");
  await app.waitUntil(
    () =>
      app.layout("id:grid-cell-region-node-1")!.x + app.layout("id:grid-cell-region-node-1")!.width ===
      app.layout("id:grid-cell-status-node-1")!.x,
    { timeout: 3000 }
  );
  expect(app.layout("id:grid-cell-region-node-1")!.x).toBe(509);
  await app.press("id:grid-pin-region");
  await app.waitUntil(
    () => app.layout("id:grid-cell-region-node-1")!.x === 281,
    { timeout: 3000 }
  );
  expect(app.accessibility("id:grid-pin-region")!.selected).toBe(false);
  await app.scroll("id:grid-hscroll", -120);
  await app.waitUntil(() => app.layout("id:grid-cell-region-node-1")!.x === 401, { timeout: 3000 });

  // Column visibility popover: hide several, protect the last visible, reset restores.
  await app.press("id:grid-columns-button");
  await app.waitFor("id:grid-columns-popover", { timeout: 3000 });
  await app.press("id:grid-column-toggle-service");
  await app.waitUntil(() => !app.shows("id:grid-header-service"), { timeout: 3000 });
  await app.press("id:grid-column-toggle-region");
  await app.press("id:grid-column-toggle-latencyMs");
  await app.press("id:grid-column-toggle-requests");
  await app.press("id:grid-column-toggle-status");
  await app.waitUntil(() => !app.shows("id:grid-header-status"), { timeout: 3000 });
  expect(app.shows("id:grid-header-id")).toBe(true);
  expect(app.enabled("id:grid-column-toggle-id")).toBe(false);
  expect(app.enabled("id:grid-column-toggle-service")).toBe(true);
  expect(app.accessibility("id:grid-column-toggle-id")!.checked).toBe("true");
  await app.press("id:grid-column-toggle-service");
  await app.waitUntil(() => app.enabled("id:grid-column-toggle-id"), { timeout: 3000 });
  await app.press("id:grid-columns-reset");
  await app.waitUntil(
    () => app.shows("id:grid-header-service") && app.shows("id:grid-header-status"),
    { timeout: 3000 }
  );
  await app.press("id:grid-columns-button");
  await app.waitUntil(() => !app.shows("id:grid-columns-popover"), { timeout: 3000 });
});

test("ToneVirtualDataGrid selects rows with floating bar actions, expands sub-rows and navigates by keyboard", async () => {
  const app = await boot();
  await app.wait(150);
  // Row checkbox selection, floating bar count/label and controlled callback.
  await app.press("id:grid-check-node-1");
  await app.waitUntil(() => app.texts("id:selection-log")[0] === "node-1", { timeout: 3000 });
  await app.waitFor("id:grid-selection-bar-count-value", { timeout: 3000 });
  expect(app.texts("id:grid-selection-bar-count-value")[0]).toBe("1");
  expect(app.texts("id:grid-selection-bar-label")[0]).toBe("selected");
  expect(app.accessibility("id:grid-check-node-1")!.checked).toBe("true");

  // Header select-all toggles all filtered rows and back off.
  await app.press("id:grid-select-all");
  await app.waitUntil(() => app.texts("id:grid-selection-bar-count-value")[0] === "2048", { timeout: 3000 });
  expect(app.texts("id:selection-log")[0]!.startsWith("node-1,node-2")).toBe(true);
  await app.press("id:grid-select-all");
  await app.waitUntil(() => app.texts("id:selection-log")[0] === "", { timeout: 3000 });
  await app.waitUntil(() => !app.shows("id:grid-selection-bar"), { timeout: 3000 });
  expect(app.accessibility("id:grid-check-node-1")!.checked).toBe("false");

  // External controlled clear and bulk action clearing.
  await app.press("id:grid-check-node-2");
  await app.waitUntil(() => app.texts("id:selection-log")[0] === "node-2", { timeout: 3000 });
  await app.press("id:external-clear");
  await app.waitUntil(() => !app.shows("id:grid-selection-bar"), { timeout: 3000 });
  expect(app.accessibility("id:grid-check-node-2")!.checked).toBe("false");
  await app.press("id:grid-check-node-3");
  await app.waitUntil(() => app.texts("id:selection-log")[0] === "node-3", { timeout: 3000 });
  await app.press("id:bulk-archive");
  await app.waitUntil(() => app.texts("id:selection-log")[0] === "archived:node-3", { timeout: 3000 });
  await app.waitUntil(() => !app.shows("id:grid-selection-bar"), { timeout: 3000 });

  // Row click focuses the row; keyboard navigation, expand/collapse and selection.
  await app.press("id:grid-cell-service-node-1");
  await app.waitUntil(() => app.texts("id:row-log")[0] === "clicked:node-1", { timeout: 3000 });
  await app.keyboard.press("down");
  await app.wait(60);
  await app.keyboard.press("left");
  await app.waitUntil(() => !app.shows("id:grid-subrow-node-2"), { timeout: 3000 });
  await app.keyboard.press("right");
  await app.waitUntil(() => app.shows("id:grid-subrow-node-2"), { timeout: 3000 });
  await app.keyboard.press("space");
  await app.waitUntil(() => app.texts("id:selection-log")[0] === "node-2", { timeout: 3000 });
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.waitUntil(() => app.texts("id:row-log")[0] === "clicked:node-3", { timeout: 3000 });

  // End jumps to the last virtual row (focus pending across virtualization).
  await app.keyboard.press("end");
  await app.waitUntil(() => app.shows("id:grid-row-node-2048"), { timeout: 4000 });
  await app.keyboard.press("up");
  await app.waitUntil(() => app.shows("id:grid-row-node-2047"), { timeout: 4000 });
  await app.keyboard.press("space");
  await app.waitUntil(() => app.texts("id:selection-log")[0] === "node-2,node-2047", { timeout: 4000 });
  // Home returns focus to the first row and Enter fires row click there.
  await app.keyboard.press("home");
  await app.waitUntil(() => app.shows("id:grid-row-node-1"), { timeout: 4000 });
  await app.keyboard.press("enter");
  await app.waitUntil(() => app.texts("id:row-log")[0] === "clicked:node-1", { timeout: 3000 });

  // Expand button collapses and re-expands the selected row's sub-row.
  await app.press("id:grid-expand-node-2");
  await app.waitUntil(() => !app.shows("id:grid-subrow-node-2"), { timeout: 3000 });
  await app.press("id:grid-expand-node-2");
  await app.waitUntil(() => app.shows("id:grid-subrow-node-2"), { timeout: 3000 });
});

test("ToneVirtualDataGrid loading skeletons, empty states, mobile cards and custom mobile rendering work", async () => {
  const app = await boot();
  await app.wait(150);
  // Loading skeleton rows (zh locale) and busy semantics.
  expect(app.shows("id:loading-grid-skeleton-row-0")).toBe(true);
  expect(app.shows("id:loading-grid-skeleton-row-3")).toBe(true);
  expect(app.shows("id:loading-grid-skeleton-row-4")).toBe(false);
  expect(app.texts("id:loading-grid-count")[0]).toBe("加载中...");
  expect(app.accessibility("id:loading-grid-skeleton")!.busy).toBe(true);

  // Empty states in en and zh, custom and default copy.
  expect(app.shows("id:empty-grid-empty")).toBe(true);
  expect(app.texts("id:empty-grid-empty").join("|")).toContain("Nothing here");
  expect(app.texts("id:empty-grid-empty").join("|")).toContain("Add a node to begin.");
  expect(app.shows("id:empty-zh-empty")).toBe(true);
  expect(app.texts("id:empty-zh-empty").join("|")).toContain("暂无数据");

  // Forced mobile cards: primary/secondary fields, hideOnMobile, sub-row.
  expect(app.shows("id:mobile-grid-mobile-list")).toBe(true);
  await app.waitFor("id:mobile-grid-mobile-card-node-1", { timeout: 3000 });
  const card1 = app.texts("id:mobile-grid-mobile-card-node-1").join("|");
  expect(card1).toContain("node-1");
  expect(card1).toContain("hkg-edge");
  expect(card1).toContain("Latency");
  expect(card1).toContain("12ms");
  expect(card1).toContain("Status");
  expect(card1).toContain("degraded");
  expect(card1).not.toContain("Requests");
  expect(app.texts("id:mobile-grid-mobile-card-node-2").join("|")).toContain("Mobile details node-2");
  await app.press("id:mobile-grid-expand-node-2");
  await app.waitUntil(() => !app.shows("id:mobile-grid-subrow-node-2"), { timeout: 3000 });
  await app.press("id:mobile-grid-expand-node-2");
  await app.waitUntil(() => app.shows("id:mobile-grid-subrow-node-2"), { timeout: 3000 });
  await app.press("id:mobile-grid-mobile-card-node-1");
  await app.waitUntil(() => app.texts("id:row-log")[0] === "mobile:node-1", { timeout: 3000 });

  // Mobile selection bar: select one, select all results, clear all.
  await app.press("id:mobile-grid-check-node-1");
  await app.waitUntil(() => app.texts("id:mobile-grid-mobile-select-count")[0] === "1 selected", { timeout: 3000 });
  expect(app.texts("id:mobile-grid-selection-bar-count-value")[0]).toBe("1");
  await app.press("id:mobile-grid-mobile-select-all");
  await app.waitUntil(() => app.texts("id:mobile-grid-mobile-select-count")[0] === "12 selected", { timeout: 3000 });
  await app.press("id:mobile-grid-mobile-select-all");
  await app.waitUntil(() => app.texts("id:mobile-grid-selection-bar-count-value")[0] === "0", { timeout: 3000 });
  expect(app.shows("id:mobile-grid-mobile-select-count")).toBe(false);

  // Custom mobile card renderer.
  expect(app.texts("id:custom-card-node-1")[0]).toBe("Custom 1: node-1");
  expect(app.texts("id:custom-card-node-3")[0]).toBe("Custom 3: node-3");
});

test("ToneVirtualDataGrid follows a narrow viewport to mobile cards and dark scheme tokens", async () => {
  const narrow = await boot("dark", 700, 2400);
  await narrow.wait(150);
  // Width below 768 switches the main grid to mobile cards.
  expect(narrow.shows("id:grid-mobile-list")).toBe(true);
  expect(narrow.shows("id:grid-grid")).toBe(false);
  await narrow.waitFor("id:grid-mobile-card-node-1", { timeout: 3000 });
  expect(narrow.texts("id:grid-mobile-card-node-2").join("|")).toContain("Details for node-2 in sin-edge");
  expect(narrow.viewStyle("id:grid-surface")?.backgroundColor).toBeUndefined();
  await narrow.press("id:grid-check-node-1");
  await narrow.waitUntil(() => narrow.texts("id:selection-log")[0] === "node-1", { timeout: 3000 });
  await narrow.press("id:grid-mobile-card-node-1");
  await narrow.waitUntil(() => narrow.texts("id:row-log")[0] === "clicked:node-1", { timeout: 3000 });

  // Dark scheme surface tokens on the desktop grid (boot wide with dark, then flip).
  const app = await boot("dark", 800, 2400);
  await app.wait(150);
  expect(app.viewStyle("id:grid-surface")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:grid-surface")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("id:grid-header-latencyMs >> text:Latency")!.fontSize).toBe(13);
  expect(app.spanStyle("id:grid-header-latencyMs >> text:Latency")!.fontWeight).toBe(500);
  expect(app.spanStyle("id:grid-cell-latencyMs-node-1 >> text:12ms")!.fontSize).toBe(12);
  expect(app.spanStyle("id:grid-cell-latencyMs-node-1 >> text:12ms")!.fontWeight).toBe(400);
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:grid-surface")!.backgroundColor === "#ffffffff", { timeout: 3000 });
  expect(app.viewStyle("id:grid-surface")!.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.spanStyle("id:grid-cell-latencyMs-node-1 >> text:12ms")!.color).toBe("#09090bff");
  // Restore dark.
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:grid-surface")!.backgroundColor === "#171719ff", { timeout: 3000 });
});
