import { expect, open, test } from "nsh/test";

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/table.tsx", { colorScheme, width: 900, height: 1100, platform: "linux" });
  await app.waitFor("text:Table fixtures", { timeout: 3000 });
  return app;
}

test("ToneTable renders a semantic table card with caption, header, rows, footer and selection", async () => {
  const app = await boot();
  expect(app.accessibility("role:table[Endpoint latency]")!.role).toBe("table");
  // Head cells are column headers; data cells are cells; rows are rows.
  expect(app.accessibility("id:tbl-head-row")!.role).toBe("row");
  expect(app.accessibility("id:tbl-head-row")!.children.map((c: any) => c.role)).toEqual(["columnheader", "columnheader", "columnheader", "columnheader"]);
  expect(app.accessibility("id:tbl-row-search")!.role).toBe("row");
  expect(app.accessibility("id:tbl-row-search")!.selected).toBe(true);
  expect(app.accessibility("id:tbl-row-docs")!.selected).toBe(false);
  // Geometry: wrapper card 720 wide with 1px border, 16pt corners; head/cell 4 equal columns.
  const wrapper = app.layout("id:tbl-main-wrapper")!;
  expect(wrapper.width).toBe(720);
  const wStyle = app.viewStyle("id:tbl-main-wrapper")!;
  expect(wStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(wStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(wStyle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(wStyle.backgroundColor).toBe("#ffffffff");
  const h0 = app.layout("text:Endpoint")!;
  const h3 = app.layout("text:P95")!;
  expect(h0.x).toBeLessThan(h3.x);
  // Selected row: bg-selected; unselected row transparent; hover layer not shown.
  expect(app.viewStyle("id:tbl-row-search")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:tbl-row-docs")!.backgroundColor).toBeUndefined();
  // Head: 13pt/500 ink-secondary; cell: 13pt ink-secondary, tabular; footer cell: 13pt/500 ink.
  expect(app.spanStyle("id:tbl-head >> text:Method")!.fontSize).toBe(13);
  expect(app.spanStyle("id:tbl-head >> text:Method")!.fontWeight).toBe(500);
  expect(app.spanStyle("id:tbl-head >> text:Method")!.color).toBe("#323236ff");
  expect(app.spanStyle("text:37 ms")!.fontSize).toBe(13);
  expect(app.spanStyle("text:37 ms")!.fontWeight).toBe(400);
  expect(app.spanStyle("text:37 ms")!.color).toBe("#323236ff");
  expect(app.spanStyle("text:3 endpoints")!.fontWeight).toBe(500);
  expect(app.spanStyle("text:3 endpoints")!.color).toBe("#09090bff");
  // Footer strip is subtle with a top hairline; caption sits below and is 13pt muted.
  expect(app.viewStyle("id:tbl-foot")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:tbl-foot")!.borderWidths).toEqual([1, 0, 0, 0]);
  expect(app.spanStyle("text:Endpoint latency · 接口延迟")!.fontSize).toBe(13);
  expect(app.spanStyle("text:Endpoint latency · 接口延迟")!.color).toBe("#505056ff");
  // Status badge renders in the cell.
  expect(app.texts("id:tbl-status-search").join("|")).toContain("200");
  expect(app.texts("id:tbl-status-embed").join("|")).toContain("429");
  // Row press selects and logs; prior selection clears.
  await app.press("id:tbl-row-docs");
  await app.waitFor("text:Log: pick:docs", { timeout: 3000 });
  await app.waitFor("text:Sort: none · Selected: docs", { timeout: 3000 });
  expect(app.accessibility("id:tbl-row-docs")!.selected).toBe(true);
  expect(app.accessibility("id:tbl-row-search")!.selected).toBe(false);
  expect(app.viewStyle("id:tbl-row-docs")!.backgroundColor).toBe("#09090b0f");
});

test("ToneTable sorts from header buttons and switches density paddings", async () => {
  const app = await boot();
  // Unsorted arrow is ⇅; pressing cycles asc → desc → none and reorders rows.
  expect(app.texts("id:h-endpoint-arrow")[0]).toBe("⇅");
  const firstRow = () => app.accessibility("id:tbl-body")!.children[0]?.label ?? app.texts().join("|");
  await app.press("id:h-endpoint-sort");
  await app.waitFor("text:Sort: asc · Selected: search", { timeout: 3000 });
  await app.waitFor("text:Log: sort:asc", { timeout: 3000 });
  expect(app.texts("id:h-endpoint-arrow")[0]).toBe("↑");
  // Ascending: docs, embed, search.
  let docsY = app.layout("id:tbl-row-docs")!.y;
  let embedY = app.layout("id:tbl-row-embed")!.y;
  let searchY = app.layout("id:tbl-row-search")!.y;
  expect(docsY).toBeLessThan(embedY);
  expect(embedY).toBeLessThan(searchY);
  await app.press("id:h-endpoint-sort");
  await app.waitFor("text:Sort: desc · Selected: search", { timeout: 3000 });
  await app.waitFor("text:Log: sort:desc", { timeout: 3000 });
  expect(app.texts("id:h-endpoint-arrow")[0]).toBe("↑");
  docsY = app.layout("id:tbl-row-docs")!.y;
  embedY = app.layout("id:tbl-row-embed")!.y;
  searchY = app.layout("id:tbl-row-search")!.y;
  expect(searchY).toBeLessThan(embedY);
  expect(embedY).toBeLessThan(docsY);
  await app.press("id:h-endpoint-sort");
  await app.waitFor("text:Sort: none · Selected: search", { timeout: 3000 });
  await app.waitFor("text:Log: sort:none", { timeout: 3000 });
  expect(app.texts("id:h-endpoint-arrow")[0]).toBe("⇅");
  docsY = app.layout("id:tbl-row-docs")!.y;
  searchY = app.layout("id:tbl-row-search")!.y;
  expect(docsY).toBeLessThan(searchY);

  // Density: compact px12/py8 head & px12/py6 cell; default px14/py10; spacious px16/py12 & px16/py14.
  const compactHead = app.layout("id:compact-head-name")!;
  const compactCell = app.layout("id:compact-cell-name")!;
  const defaultHead = app.layout("id:h-p95")!;
  const defaultCell = app.layout("id:tbl-p95-search")!;
  const spaciousHead = app.layout("id:spacious-head-name")!;
  const spaciousCell = app.layout("id:spacious-cell-name")!;
  expect(compactHead.height).toBeLessThan(defaultHead.height);
  expect(defaultHead.height).toBeLessThan(spaciousHead.height);
  expect(compactCell.height).toBeLessThan(defaultCell.height);
  expect(defaultCell.height).toBeLessThan(spaciousCell.height);
  // Compact table has no border; spacious table is bordered.
  expect(app.viewStyle("id:tbl-compact-wrapper")!.borderWidths).toBeUndefined();
  expect(app.viewStyle("id:tbl-compact-wrapper")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:tbl-spacious-wrapper")!.borderWidths).toEqual([1, 1, 1, 1]);
});

test("ToneTable scrolls vertically with a sticky header and horizontally with edge fades", async () => {
  const app = await boot();
  // Vertical scroll through maxHeight 120 with sticky header.
  expect(app.layout("id:tbl-scroll-scroll")!.height).toBe(120);
  expect(app.layout("id:tbl-scroll-vscroll")!.height).toBe(120);
  const headY = app.layout("id:scroll-head")!.y;
  const row0Y = app.layout("id:scroll-row-0")!.y;
  await app.wheel("id:scroll-cell-0", { y: 90 });
  await app.waitUntil(() => {
    const y = app.layout("id:scroll-row-0")?.y;
    return y === undefined || y < row0Y;
  }, { timeout: 3000 });
  expect(app.layout("id:scroll-head")!.y).toBe(headY);
  expect(app.accessibility("id:tbl-scroll")!.role).toBe("table");

  // Wide table: viewport 340, table minWidth 720 → end fade visible at rest; scrolling reveals start fade.
  expect(app.shows("id:tbl-wide-fade-end")).toBe(true);
  expect(app.shows("id:tbl-wide-fade-start")).toBe(false);
  const wideBefore = app.layout("id:wide-cell-a")!.x;
  await app.wheel("id:tbl-wide-scroll", { x: 220 });
  await app.waitUntil(() => (app.layout("id:wide-cell-a")?.x ?? wideBefore) < wideBefore, { timeout: 3000 });
  await app.waitUntil(() => app.shows("id:tbl-wide-fade-start"), { timeout: 3000 });
  expect(app.shows("id:wide-cell-a")).toBe(true);
});

test("ToneTable recolours with the dark scheme and live toggle", async () => {
  const app = await boot();
  expect(app.viewStyle("id:tbl-main-wrapper")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:tbl-main-wrapper")!.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:tbl-head")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:tbl-foot")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:tbl-row-search")!.backgroundColor).toBe("#09090b0f");
  expect(app.spanStyle("text:37 ms")!.color).toBe("#323236ff");
  expect(app.spanStyle("id:tbl-head >> text:Method")!.color).toBe("#323236ff");
  await app.press("id:toggle-scheme");
  await app.wait(120);
  expect(app.viewStyle("id:tbl-main-wrapper")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:tbl-main-wrapper")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:tbl-head")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:tbl-foot")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:tbl-row-search")!.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("text:37 ms")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:tbl-head >> text:Method")!.color).toBe("#d4d4d8ff");
  await app.press("id:toggle-scheme");
  await app.wait(120);
  expect(app.viewStyle("id:tbl-main-wrapper")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:tbl-row-search")!.backgroundColor).toBe("#09090b0f");
});
