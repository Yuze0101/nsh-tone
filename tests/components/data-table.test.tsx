import { expect, open, test } from "nsh/test";

async function boot(colorScheme: "light" | "dark" = "light", width = 900, height = 3200) {
  const app = await open("./entries/data-table.tsx", { colorScheme, width, height, platform: "linux" });
  await app.waitFor("text:Data table fixtures", { timeout: 5000 });
  return app;
}

test("ToneDataTable styles the NSH DataTable card, toolbar, header and cells", async () => {
  const app = await boot();
  await app.wait(200);
  // Paper card surface: 720 wide outer, 16pt corners, 1px border, card fill and shadow.
  const main = app.layout("id:dt-main")!;
  expect(main.width).toBe(720);
  const surface = app.viewStyle("id:dt-main-surface")!;
  expect(surface.backgroundColor).toBe("#ffffffff");
  expect(surface.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(surface.borderWidths).toEqual([1, 1, 1, 1]);
  expect(surface.borderColors?.[0]).toBe("#e8e8ebff");
  expect(surface.boxShadow?.length).toBeGreaterThan(0);
  // NSH DataTable: header 36 + 5 rows of 40pt; table sits inside the card.
  const table = app.layout("id:dt-main-table")!;
  expect(table.x).toBe(21);
  expect(table.width).toBe(718);
  expect(table.height).toBe(236);
  // Grid semantics, label and cells.
  const grid = app.accessibility("role:grid[Endpoints]")!;
  expect(grid.role).toBe("grid");
  expect(grid.label).toBe("Endpoints");
  expect(grid.children?.[0]?.name).toContain("/v1/search POST 200 84 ms us Open");
  expect(app.texts("id:dt-main-cell-search-name")[0]).toBe("/v1/search");
  expect(app.texts("id:dt-status-search")[0]).toBe("200");
  expect(app.texts("id:dt-status-embeddings")[0]).toBe("429");
  // Cell and header typography: 14pt/400 ink-secondary tabular body, 13pt/500 header.
  expect(app.spanStyle("id:dt-main-surface >> text:84 ms").fontSize).toBe(14);
  expect(app.spanStyle("id:dt-main-surface >> text:84 ms").fontWeight).toBe(400);
  expect(app.spanStyle("id:dt-main-surface >> text:84 ms").color).toBe("#323236ff");
  expect(app.spanStyle("id:dt-main-surface >> text:Endpoint").fontSize).toBe(13);
  expect(app.spanStyle("id:dt-main-surface >> text:Endpoint").fontWeight).toBe(500);
  expect(app.spanStyle("id:dt-main-surface >> text:Endpoint").color).toBe("#323236ff");
  // Geometry: select column 44, 12pt cell padding, right-aligned P95 sits at the end.
  const headerName = app.layout("id:dt-main-header-name")!;
  expect(headerName.x).toBe(77);
  expect(app.layout("id:dt-main-cell-search-name")!.x).toBe(77);
  expect(app.layout("id:dt-main-cell-search-p95")!.x).toBeGreaterThan(app.layout("id:dt-status-search")!.x);
  expect(app.layout("id:dt-main-cell-search-p95")!.x).toBeGreaterThan(450);
  // Sort buttons from NSH DataTable for sortable columns only.
  expect(app.layout("id:sort:name")!.width).toBe(20);
  expect(app.layout("id:sort:p95")!.width).toBe(20);
  expect(app.shows("id:dt-main-columns")).toBe(true);
  expect(app.shows("id:dt-main-reset-filters")).toBe(false);
  // Toolbar search input and facet combobox.
  expect(app.layout("id:dt-main-search")!.width).toBeGreaterThan(150);
  expect(app.texts("id:dt-main-pagination").join("|")).toContain("12 rows");
  // Region is visible at a >=768pt viewport; dark scheme flips the theme tokens live.
  expect(app.shows("id:dt-main-header-region")).toBe(true);
  await app.press("id:dt-toggle-scheme");
  await app.wait(180);
  expect(app.viewStyle("id:dt-main-surface")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:dt-main-surface")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("id:dt-main-surface >> text:84 ms").color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:dt-main-surface >> text:Endpoint").color).toBe("#d4d4d8ff");
  await app.press("id:dt-toggle-scheme");
  await app.wait(180);
  expect(app.spanStyle("id:dt-main-surface >> text:84 ms").color).toBe("#323236ff");
});

test("ToneDataTable hides hideBelowMd columns under 768pt and keeps the scroll layout", async () => {
  const app = await boot("light", 700, 3200);
  await app.wait(250);
  expect(app.shows("id:dt-main-header-region")).toBe(false);
  expect(app.shows("id:dt-main-header-name")).toBe(true);
  expect(app.shows("id:dt-main-cards")).toBe(false);
  // Columns popover can hide and restore a column; the last visible is protected.
  await app.press("id:dt-cols-columns");
  await app.waitFor("id:dt-cols-columns-popover", { timeout: 3000 });
  await app.press("id:dt-cols-col-cmethod");
  await app.waitUntil(() => !app.shows("id:dt-cols-header-cmethod"), { timeout: 3000 });
  expect(app.shows("id:dt-cols-header-cename")).toBe(true);
  await app.waitUntil(() => app.texts().join("|").includes("Columns 3/4"), { timeout: 3000 });
  await app.press("id:dt-cols-col-cename");
  await app.waitUntil(() => !app.shows("id:dt-cols-header-cename"), { timeout: 3000 });
  await app.press("id:dt-cols-col-cstatus");
  await app.waitUntil(() => !app.shows("id:dt-cols-header-cstatus"), { timeout: 3000 });
  expect(app.enabled("id:dt-cols-col-cregion")).toBe(false);
  await app.press("id:dt-cols-col-reset");
  await app.waitUntil(() => app.shows("id:dt-cols-header-cmethod") && app.shows("id:dt-cols-header-cename"), { timeout: 3000 });
  expect(app.enabled("id:dt-cols-col-cregion")).toBe(true);
});

test("ToneDataTable sorts, paginates, searches and resets filters", async () => {
  const app = await boot();
  // Page 1 of 3 shows 5 rows; next/prev/page pills drive pagination.
  expect(app.layout("id:dt-main-table")!.height).toBe(236);
  await app.press("id:dt-main-pagination-next");
  await app.waitFor("text:page:2", { timeout: 3000 });
  await app.waitUntil(() => app.shows("id:dt-main-cell-audio-name"), { timeout: 3000 });
  expect(app.shows("id:dt-main-cell-search-name")).toBe(false);
  await app.press("id:dt-main-pagination-page-1");
  await app.waitFor("text:page:1", { timeout: 3000 });
  await app.waitUntil(() => app.shows("id:dt-main-cell-search-name"), { timeout: 3000 });

  // Sort cycle asc -> desc -> none reorders rows locally.
  await app.press("id:sort:name");
  await app.waitFor("text:sort:name:asc", { timeout: 3000 });
  await app.waitUntil(() => app.shows("id:dt-main-cell-audio-name"), { timeout: 3000 });
  expect(app.layout("id:dt-main-cell-audio-name")!.y).toBeLessThan(app.layout("id:dt-main-cell-billing-name")!.y);
  await app.press("id:sort:name");
  await app.waitFor("text:sort:name:desc", { timeout: 3000 });
  await app.waitUntil(() => app.shows("id:dt-main-cell-search-name"), { timeout: 3000 });
  expect(app.layout("id:dt-main-cell-search-name")!.y).toBeLessThan(app.layout("id:dt-main-cell-models-name")!.y);
  await app.press("id:sort:name");
  await app.waitFor("text:sort:none", { timeout: 3000 });
  await app.waitUntil(() => app.shows("id:dt-main-cell-search-name"), { timeout: 3000 });
  expect(app.layout("id:dt-main-cell-search-name")!.y).toBeLessThan(app.layout("id:dt-main-cell-embeddings-name")!.y);

  // Facet filter GET narrows rows and total to 7; reset button appears.
  await app.press("id:dt-main-facet-method");
  await app.waitFor("role:option[GET]", { timeout: 3000 });
  await app.press("role:option[GET]");
  await app.waitUntil(() => !app.shows("id:dt-main-cell-search-name") && app.shows("id:dt-main-cell-models-name"), { timeout: 3000 });
  await app.back();
  await app.waitUntil(() => !app.shows("role:option[POST]"), { timeout: 3000 });
  expect(app.texts("id:dt-main-pagination").join("|")).toContain("7 rows");
  expect(app.shows("id:dt-main-reset-filters")).toBe(true);

  // Search narrows within the facet filter; clearing restores.
  await app.type("id:dt-main-search", "billing");
  await app.waitUntil(() => app.shows("id:dt-main-cell-billing-name"), { timeout: 3000 });
  expect(app.shows("id:dt-main-cell-files-name")).toBe(false);
  await app.press("id:dt-main-search-clear");
  await app.waitUntil(() => app.shows("id:dt-main-cell-files-name"), { timeout: 3000 });

  // Reset filters clears facet + query and returns to page 1.
  await app.press("id:dt-main-reset-filters");
  await app.waitUntil(() => app.shows("id:dt-main-cell-search-name") && app.shows("id:dt-main-cell-embeddings-name"), { timeout: 3000 });
  expect(app.shows("id:dt-main-reset-filters")).toBe(false);
  expect(app.texts("id:dt-main-pagination").join("|")).toContain("12 rows");
});

test("ToneDataTable selects rows with checkboxes, bulk actions and row clicks", async () => {
  const app = await boot();
  // Row checkbox selects without firing onRowClick.
  await app.press("id:dt-main-check-search");
  await app.waitFor("text:selected:search", { timeout: 3000 });
  expect(app.accessibility("id:dt-main-check-search")!.checked).toBe("true");
  expect(app.shows("id:dt-main-selection-bar")).toBe(true);
  expect(app.texts("id:dt-main-selection-count")[0]).toBe("1 selected");
  expect(app.layout("id:dt-main-table")!.height).toBe(236);
  await app.press("id:dt-main-check-embeddings");
  await app.waitFor("text:selected:search,embeddings", { timeout: 3000 });
  expect(app.texts("id:dt-main-selection-count")[0]).toBe("2 selected");
  await app.press("id:dt-bulk-archive");
  await app.waitFor("text:bulk:search,embeddings", { timeout: 3000 });
  // Clear selection bar button.
  await app.press("id:dt-main-clear-selection");
  await app.waitFor("text:selected:none", { timeout: 3000 });
  expect(app.shows("id:dt-main-selection-bar")).toBe(false);
  // Select all page checks the page rows, then clears them.
  await app.press("id:dt-main-select-all");
  await app.waitFor("text:selected:search,embeddings,models,chat,files", { timeout: 3000 });
  expect(app.texts("id:dt-main-selection-count")[0]).toBe("5 selected");
  await app.press("id:dt-main-select-all");
  await app.waitFor("text:selected:none", { timeout: 3000 });
  // Row press fires onRowClick; an action button in a cell does not bubble to the row.
  await app.press("id:dt-main-cell-models-name");
  await app.waitFor("text:row:models", { timeout: 3000 });
  await app.press("id:dt-action-chat");
  await app.waitFor("text:open:chat", { timeout: 3000 });
  expect(app.texts("id:dt-main-log")[0]).toBe("open:chat");
});

test("ToneDataTable renders skeleton, error, empty and mobile card states", async () => {
  const app = await boot();
  // Loading: header titles + 2 skeleton rows (pageSize 2).
  expect(app.shows("id:dt-loading-skeleton-header")).toBe(true);
  expect(app.texts("id:dt-loading-skeleton-head-lname")[0]).toBe("Endpoint");
  expect(app.texts("id:dt-loading-skeleton-head-lstatus")[0]).toBe("Status");
  expect(app.layout("id:dt-loading-skeleton-row-0")!.height).toBe(40);
  expect(app.shows("id:dt-loading-skeleton-row-1")).toBe(true);
  expect(app.shows("id:dt-loading-skeleton-row-2")).toBe(false);
  // Error: alert block, retry callback and localized default message.
  expect(app.accessibility("id:dt-error-error")!.role).toBe("alert");
  expect(app.texts().join("|")).toContain("Network timeout");
  await app.press("id:dt-error-retry");
  await app.waitFor("text:retry", { timeout: 3000 });
  expect(app.texts().join("|")).toContain("数据加载失败，请稍后重试");
  // Empty: title, description and action.
  expect(app.shows("id:dt-empty")).toBe(true);
  expect(app.texts().join("|")).toContain("No endpoints yet");
  expect(app.texts().join("|")).toContain("Try another filter");
  await app.press("id:dt-empty-action");
  await app.waitFor("text:empty-action", { timeout: 3000 });

  // Cards: select-page header, total, details and action buttons.
  expect(app.shows("id:dt-cards-cards")).toBe(true);
  expect(app.texts("id:dt-cards-total-cards")[0]).toBe("3 items");
  expect(app.layout("id:dt-cards-card-search")!.width).toBe(360);
  expect(app.texts("id:dt-cards-badge-embed")[0]).toBe("429");
  await app.press("id:dt-cards-check-embed");
  await app.waitFor("text:selected:embed", { timeout: 3000 });
  expect(app.accessibility("id:dt-cards-check-embed")!.checked).toBe("true");
  await app.press("id:dt-cards-action-search");
  await app.waitFor("text:open:search", { timeout: 3000 });
  expect(app.texts("id:dt-cards-log")[0]).toBe("open:search");
  await app.press("id:dt-cards-card-search");
  await app.waitFor("text:row:search", { timeout: 3000 });
  await app.press("id:dt-cards-select-page");
  await app.waitUntil(() => app.texts("id:dt-cards-log")[0]!.startsWith("selected:"), { timeout: 3000 });
  expect(app.texts("id:dt-cards-log")[0]).toContain("search");
  expect(app.texts("id:dt-cards-log")[0]).toContain("embed");
  expect(app.texts("id:dt-cards-log")[0]).toContain("models");
});

test("ToneDataTable controlled props and manual mode follow the owner", async () => {
  const app = await boot();
  // Controlled pagination: initial page 1 shows Ada and Ben; next goes to page 2.
  expect(app.texts("id:dt-ctl-cell-b-cname")[0]).toBe("Ben");
  expect(app.texts("id:dt-ctl-selection-count")[0]).toBe("1 selected");
  expect(app.accessibility("id:dt-ctl-check-b")!.checked).toBe("true");
  await app.press("id:dt-ctl-pagination-next");
  await app.waitFor("text:page:2", { timeout: 3000 });
  await app.waitUntil(() => app.shows("id:dt-ctl-cell-c-cname"), { timeout: 3000 });
  expect(app.shows("id:dt-ctl-cell-a-cname")).toBe(false);
  // Controlled selection: external toggle adds d while page 2 shows its checkbox.
  await app.press("id:dt-ctl-toggle-d");
  await app.waitUntil(() => app.texts("id:dt-ctl-selection-count")[0] === "2 selected", { timeout: 3000 });
  expect(app.accessibility("id:dt-ctl-check-d")!.checked).toBe("true");
  await app.press("id:dt-ctl-pagination-page-1");
  await app.waitFor("text:page:1", { timeout: 3000 });
  await app.waitUntil(() => app.shows("id:dt-ctl-cell-a-cname"), { timeout: 3000 });
  // Controlled search changes from outside, then clearing the input calls back.
  await app.press("id:dt-ctl-query-be");
  await app.waitUntil(() => app.shows("id:dt-ctl-cell-b-cname") && !app.shows("id:dt-ctl-cell-a-cname"), { timeout: 3000 });
  expect(app.value("id:dt-ctl-search")).toBe("be");
  await app.press("id:dt-ctl-search-clear");
  await app.waitUntil(() => app.shows("id:dt-ctl-cell-a-cname"), { timeout: 3000 });
  expect(app.value("id:dt-ctl-search")).toBe("");
  // Controlled sort: asc then desc reorder the page.
  await app.press("id:sort:cname");
  await app.waitFor("text:sort:cname:asc", { timeout: 3000 });
  await app.waitUntil(() => app.shows("id:dt-ctl-cell-a-cname"), { timeout: 3000 });
  expect(app.layout("id:dt-ctl-cell-a-cname")!.y).toBeLessThan(app.layout("id:dt-ctl-cell-b-cname")!.y);
  await app.press("id:sort:cname");
  await app.waitFor("text:sort:cname:desc", { timeout: 3000 });
  await app.waitUntil(() => app.shows("id:dt-ctl-cell-d-cname"), { timeout: 3000 });
  expect(app.layout("id:dt-ctl-cell-d-cname")!.y).toBeLessThan(app.layout("id:dt-ctl-cell-c-cname")!.y);
  // Manual mode: page 2 of 12 rows at 5 per page, local sort ignored but reported.
  expect(app.layout("id:dt-manual-table")!.height).toBe(236);
  expect(app.shows("id:dt-manual-cell-a-mname")).toBe(true);
  expect(app.texts("id:dt-manual-pagination").join("|")).toContain("12 rows");
  expect(app.accessibility("id:dt-manual-pagination-page-2")!.current).toBe("page");
  await app.press("id:sort:mname");
  await app.waitFor("text:sort:mname:asc", { timeout: 3000 });
  await app.waitUntil(() => app.shows("id:dt-manual-cell-a-mname"), { timeout: 3000 });
  expect(app.layout("id:dt-manual-cell-a-mname")!.y).toBeLessThan(app.layout("id:dt-manual-cell-b-mname")!.y);
  // Density drives NSH DataTable header and row heights: 32/40, 36/40? compact 32+2*32=96, default 36+2*40=116, spacious 44+2*48=140.
  expect(app.layout("id:dt-density-table")!.height).toBe(116);
  await app.press("id:dt-density-compact");
  await app.waitUntil(() => app.layout("id:dt-density-table")?.height === 96, { timeout: 3000 });
  await app.press("id:dt-density-spacious");
  await app.waitUntil(() => app.layout("id:dt-density-table")?.height === 140, { timeout: 3000 });
  await app.press("id:dt-density-default");
  await app.waitUntil(() => app.layout("id:dt-density-table")?.height === 116, { timeout: 3000 });
});
