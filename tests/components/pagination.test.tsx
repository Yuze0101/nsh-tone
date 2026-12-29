import { expect, open, test } from "nsh/test";

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/pagination.tsx", {
    colorScheme,
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.waitFor("text:Pagination fixtures", { timeout: 3000 });
  return app;
}

function textOf(app: any, id: string): string {
  return app.texts(`id:${id}`)[0] ?? "";
}

test("TonePagination renders the Tone bar with rows, page size, ellipses and pager controls", async () => {
  const app = await boot();
  expect(app.accessibility("role:navigation[Results pages]")!.role).toBe("navigation");
  expect(textOf(app, "pg-main-total")).toBe("238 rows");
  expect(app.texts("id:pg-main-total").length).toBe(1);
  for (const s of ["238 rows", "Rows", "10", "1", "2", "3", "4", "5", "12"]) {
    expect(app.texts().join("|")).toContain(s);
  }
  // Page 1 of 12 with siblingCount 1: 1..5, right ellipsis, 12.
  expect(app.shows("id:pg-main-page-1")).toBe(true);
  expect(app.shows("id:pg-main-page-5")).toBe(true);
  expect(app.shows("id:pg-main-page-6")).toBe(false);
  expect(app.shows("id:pg-main-ellipsis-right")).toBe(true);
  expect(app.shows("id:pg-main-ellipsis-left")).toBe(false);
  expect(app.shows("id:pg-main-page-12")).toBe(true);

  // Current page: aria-current page, selected pill, ink/600 label.
  const current = app.accessibility("id:pg-main-page-1")!;
  expect(current.role).toBe("button");
  expect(current.label).toBe("Page 1");
  expect(current.current).toBe("page");
  expect(app.accessibility("id:pg-main-page-2")!.current ?? null).toBeNull();
  const currentBox = app.layout("id:pg-main-page-1")!;
  expect(currentBox.height).toBe(32);
  expect(currentBox.width).toBe(32);
  expect(app.viewStyle("id:pg-main-page-1")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.viewStyle("id:pg-main-page-1")!.backgroundColor).toBe("#09090b0f");
  expect(app.spanStyle("id:pg-main-page-1 >> text:/^1$/")!.color).toBe("#09090bff");
  expect(app.spanStyle("id:pg-main-page-1 >> text:/^1$/")!.fontWeight).toBe(600);
  expect(app.spanStyle("id:pg-main-page-2 >> text:/^2$/")!.color).toBe("#323236ff");
  expect(app.spanStyle("id:pg-main-page-2 >> text:/^2$/")!.fontWeight).toBe(500);
  expect(app.viewStyle("id:pg-main-page-2")!.backgroundColor).toBeUndefined();
  // First/Previous disabled on page 1; Next/Last enabled.
  expect(app.enabled("id:pg-main-first")).toBe(false);
  expect(app.enabled("id:pg-main-previous")).toBe(false);
  expect(app.enabled("id:pg-main-next")).toBe(true);
  expect(app.enabled("id:pg-main-last")).toBe(true);
  const first = app.layout("id:pg-main-first")!;
  expect(first.width).toBe(32);
  expect(first.height).toBe(32);
  expect(app.viewStyle("id:pg-main-first")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.spanStyle("id:pg-main-first >> text:«")!.color).toBe("#323236ff");
  expect(app.spanStyle("id:pg-main-ellipsis-right >> text:…")!.color).toBe("#5e5e65ff");
  const ellipsis = app.layout("id:pg-main-ellipsis-right")!;
  expect(ellipsis.width).toBe(28);
  expect(ellipsis.height).toBe(32);
  // Left info sits before the pager.
  const total = app.layout("id:pg-main-total")!;
  const pagerFirst = app.layout("id:pg-main-first")!;
  expect(pagerFirst.x).toBeGreaterThan(total.x + total.width);
});

test("TonePagination reports presses and follows the controlled page", async () => {
  const app = await boot();
  await app.press("id:pg-main-next");
  await app.waitFor("text:page:2 size:10", { timeout: 3000 });
  expect(textOf(app, "pg-log")).toBe("log:page:2");
  expect(app.accessibility("id:pg-main-page-2")!.current).toBe("page");
  expect(app.accessibility("id:pg-main-page-1")!.current ?? null).toBeNull();
  await app.press("id:pg-main-page-4");
  await app.waitFor("text:page:4 size:10", { timeout: 3000 });
  expect(textOf(app, "pg-log")).toBe("log:page:2|page:4");
  await app.press("id:pg-main-last");
  await app.waitFor("text:page:12 size:10", { timeout: 3000 });
  expect(app.enabled("id:pg-main-next")).toBe(false);
  expect(app.enabled("id:pg-main-last")).toBe(false);
  expect(app.enabled("id:pg-main-previous")).toBe(true);
  expect(app.enabled("id:pg-main-first")).toBe(true);
  // Middle range: 1, ellipsis-left, 11, 12? page 12 -> [1, …, 8, 9, 10, 11, 12].
  expect(app.shows("id:pg-main-ellipsis-left")).toBe(true);
  expect(app.shows("id:pg-main-page-8")).toBe(true);
  expect(app.shows("id:pg-main-page-12")).toBe(true);
  await app.press("id:pg-main-page-12");
  await app.wait(80);
  expect(textOf(app, "pg-log")).toBe("log:page:2|page:4|page:12");
  await app.press("id:pg-main-first");
  await app.waitFor("text:page:1 size:10", { timeout: 3000 });
  expect(app.enabled("id:pg-main-previous")).toBe(false);
  await expect(() => app.press("id:pg-main-previous")).rejects.toMatchObject({ code: "ERR_NSH_TEST_DISABLED" });
  expect(textOf(app, "pg-log")).toBe("log:page:2|page:4|page:12|page:1");
  // Jump to middle page 6 via app: [1, …, 5, 6, 7, …, 12].
  await app.press("id:pg-jump");
  await app.waitFor("text:page:6 size:10", { timeout: 3000 });
  expect(app.shows("id:pg-main-ellipsis-left")).toBe(true);
  expect(app.shows("id:pg-main-ellipsis-right")).toBe(true);
  expect(app.shows("id:pg-main-page-5")).toBe(true);
  expect(app.shows("id:pg-main-page-7")).toBe(true);
  expect(app.shows("id:pg-main-page-4")).toBe(false);
  expect(app.shows("id:pg-main-page-8")).toBe(false);
  // The per-page picker reports the chosen size.
  await app.press("id:pg-main-size");
  await app.waitFor("label:25", { timeout: 3000 });
  await app.press("label:25");
  await app.waitUntil(() => textOf(app, "pg-size-log").includes("size:25"), { timeout: 3000 });
  expect(textOf(app, "pg-main-state")).toBe("page:6 size:25");
});

test("TonePagination supports compact, no numbers, siblingCount 0, clamped pages and disabled bars", async () => {
  const app = await boot();
  // Compact: counter and four arrows only.
  expect(textOf(app, "pg-compact-counter")).toBe("6 / 12");
  expect(app.accessibility("id:pg-compact-counter")!.label).toBe("6 / 12");
  expect(app.shows("id:pg-compact-page-6")).toBe(false);
  await app.press("id:pg-compact-next");
  await app.waitFor("text:compact:7", { timeout: 3000 });
  expect(textOf(app, "pg-compact-counter")).toBe("7 / 12");
  await app.press("id:pg-compact-last");
  await app.waitFor("text:compact:12", { timeout: 3000 });
  expect(app.enabled("id:pg-compact-next")).toBe(false);
  await app.press("id:pg-compact-previous");
  await app.waitFor("text:compact:11", { timeout: 3000 });
  await app.press("id:pg-compact-first");
  await app.waitFor("text:compact:1", { timeout: 3000 });
  expect(app.enabled("id:pg-compact-previous")).toBe(false);

  // showPageNumbers=false in default variant hides pages but keeps counter.
  expect(textOf(app, "pg-small-counter")).toBe("3 / 4");
  expect(app.shows("id:pg-small-page-3")).toBe(false);
  expect(app.shows("id:pg-small-ellipsis-left")).toBe(false);

  // siblingCount 0 on 100 pages, page 6: 1, ellipsis-left, 6, ellipsis-right, 100.
  expect(app.shows("id:pg-big-page-1")).toBe(true);
  expect(app.shows("id:pg-big-page-6")).toBe(true);
  expect(app.shows("id:pg-big-page-100")).toBe(true);
  expect(app.shows("id:pg-big-ellipsis-left")).toBe(true);
  expect(app.shows("id:pg-big-ellipsis-right")).toBe(true);
  expect(app.shows("id:pg-big-page-5")).toBe(false);
  expect(app.shows("id:pg-big-page-7")).toBe(false);

  // Out-of-range page clamps to the last page.
  expect(textOf(app, "pg-edge-state")).toBe("edge:99");
  expect(app.accessibility("id:pg-edge-page-5")!.current).toBe("page");
  expect(app.shows("id:pg-edge-page-4")).toBe(true);
  expect(app.enabled("id:pg-edge-next")).toBe(false);
  await app.press("id:pg-edge-page-2");
  await app.waitFor("text:edge:2", { timeout: 3000 });

  // Disabled bar: opacity .6 and no item pressable.
  expect(app.viewStyle("id:pg-off")!.opacity).toBeCloseTo(0.6, 5);
  expect(app.enabled("id:pg-off-first")).toBe(false);
  expect(app.enabled("id:pg-off-page-4")).toBe(false);
  expect(app.enabled("id:pg-off-next")).toBe(false);
  expect(app.enabled("id:pg-off-size")).toBe(false);
  let offCode = "";
  try {
    await app.press("id:pg-off-page-3");
  } catch (e: any) {
    offCode = e.code;
  }
  expect(offCode).toBe("ERR_NSH_TEST_DISABLED");
  expect(textOf(app, "pg-log")).toBe("log:none");
});

test("TonePagination recolours with dark scheme and live toggle", async () => {
  const app = await boot();
  expect(app.spanStyle("id:pg-main-page-1 >> text:/^1$/")!.color).toBe("#09090bff");
  expect(app.spanStyle("id:pg-main-page-2 >> text:/^2$/")!.color).toBe("#323236ff");
  expect(app.viewStyle("id:pg-main-page-1")!.backgroundColor).toBe("#09090b0f");
  await app.press("id:pg-scheme");
  await app.wait(120);
  expect(app.spanStyle("id:pg-main-page-1 >> text:/^1$/")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:pg-main-page-2 >> text:/^2$/")!.color).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:pg-main-page-1")!.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("id:pg-main-ellipsis-right >> text:…")!.color).toBe("#94949bff");
  expect(app.spanStyle("id:pg-main-first >> text:«")!.color).toBe("#d4d4d8ff");
  await app.press("id:pg-scheme");
  await app.wait(120);
  expect(app.spanStyle("id:pg-main-page-1 >> text:/^1$/")!.color).toBe("#09090bff");
  expect(app.viewStyle("id:pg-main-page-1")!.backgroundColor).toBe("#09090b0f");
});
