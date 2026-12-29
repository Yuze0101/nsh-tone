import { expect, open, test } from "nsh/test";

test("ToneTabs renders a segmented track, switches tabs and reports changes", async () => {
  const app = await open("./entries/tabs.tsx", { colorScheme: "light", width: 800, height: 700, platform: "linux" });
  await app.waitFor("text:Tokens", { timeout: 3000 });
  expect(app.accessibility("role:tab[Overview]")!.selected).toBe(true);
  expect(app.accessibility("role:tab[Tokens]")!.selected).toBe(false);
  expect(app.accessibility("role:tab[Locked]")!.disabled).toBe(true);
  expect(app.accessibility("role:tabpanel[Overview]")!.role).toBe("tabpanel");
  expect(app.texts().join("|")).toContain("Overview panel");

  const list = app.viewStyle("id:tabs-seg")!;
  expect(list.backgroundColor).toBe("#f4f4f5ff");
  expect(list.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(list.borderColors?.[0]).toBe("#09090b0e");
  expect(list.borderWidths).toEqual([1, 1, 1, 1]);
  const overview = app.layout("id:tabs-seg-tab-overview")!;
  const tokens = app.layout("id:tabs-seg-tab-tokens")!;
  expect(overview.height).toBe(26);
  expect(overview.x).toBeLessThan(tokens.x);
  expect(app.spanStyle("text:Overview >> nth=0").color).toBe("#09090bff");
  expect(app.spanStyle("text:Overview >> nth=0").fontWeight).toBe(600);
  expect(app.spanStyle("text:Tokens >> nth=0").color).toBe("#4c4c52ff");
  expect(app.viewStyle("id:tabs-seg-tab-overview")!.backgroundColor).toBe("#ffffffff");

  // Press switches tab, panel and callbacks.
  await app.press("id:tabs-seg-tab-tokens");
  await app.waitFor("text:Tokens panel", { timeout: 3000 });
  expect(app.shows("text:Overview panel")).toBe(false);
  await app.waitFor("text:Log: tokens", { timeout: 3000 });
  await app.waitFor("text:Changed: tokens", { timeout: 3000 });
  expect(app.accessibility("role:tab[Tokens]")!.selected).toBe(true);
  expect(app.accessibility("role:tab[Overview]")!.selected).toBe(false);
  expect(app.spanStyle("text:Tokens >> nth=0").color).toBe("#09090bff");
  expect(app.spanStyle("text:Tokens >> nth=0").fontWeight).toBe(600);
  expect(app.spanStyle("text:Overview >> nth=0").color).toBe("#4c4c52ff");
  expect(app.viewStyle("id:tabs-seg-tab-tokens")!.backgroundColor).toBe("#ffffffff");

  // Disabled tab refuses presses.
  let code = "";
  try {
    await app.press("id:tabs-seg-tab-locked");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
});

test("ToneTabs supports underline variant, controlled value and vertical orientation", async () => {
  const app = await open("./entries/tabs.tsx", { colorScheme: "light", width: 800, height: 700, platform: "linux" });
  await app.waitFor("text:Plan", { timeout: 3000 });
  expect(app.accessibility("role:tab[Plan]")!.selected).toBe(true);
  expect(app.texts().join("|")).toContain("Plan panel");
  const underline = app.viewStyle("id:tabs-underline")!;
  expect(underline.borderWidths).toEqual([0, 0, 1, 0]);
  expect(underline.borderColors?.[0]).toBe("#09090b0e");

  // Controlled underline tabs change through the parent signal.
  await app.press("id:tabs-underline-tab-usage");
  await app.waitFor("text:Usage panel", { timeout: 3000 });
  await app.waitFor("text:Log: under usage", { timeout: 3000 });
  expect(app.accessibility("role:tab[Usage]")!.selected).toBe(true);
  expect(app.accessibility("role:tab[Plan]")!.selected).toBe(false);
  expect(app.shows("text:Plan panel")).toBe(false);
  expect(app.spanStyle("text:Usage >> nth=0").color).toBe("#09090bff");

  // Vertical list lays tabs in a column; controlled value updates the panel.
  const first = app.layout("id:tabs-vert-tab-first")!;
  const second = app.layout("id:tabs-vert-tab-second")!;
  expect(second.y).toBeGreaterThan(first.y);
  expect(second.x).toBe(first.x);
  expect(app.texts().join("|")).toContain("First panel");
  await app.press("id:tabs-vert-tab-second");
  await app.waitFor("text:Second panel", { timeout: 3000 });
  await app.waitFor("text:Log: vert second", { timeout: 3000 });
  expect(app.accessibility("role:tab[Second]")!.selected).toBe(true);
});

test("ToneTabs recolours when the scheme toggles", async () => {
  const app = await open("./entries/tabs.tsx", { colorScheme: "light", width: 800, height: 700, platform: "linux" });
  await app.waitFor("text:Overview", { timeout: 3000 });
  expect(app.viewStyle("id:tabs-seg")!.backgroundColor).toBe("#f4f4f5ff");
  expect(app.viewStyle("id:tabs-seg-tab-overview")!.backgroundColor).toBe("#ffffffff");
  expect(app.spanStyle("text:Overview >> nth=0").color).toBe("#09090bff");
  expect(app.spanStyle("text:Tokens >> nth=0").color).toBe("#4c4c52ff");
  await app.press("id:toggle-scheme");
  expect(app.viewStyle("id:tabs-seg")!.backgroundColor).toBe("#0f0f10ff");
  expect(app.viewStyle("id:tabs-seg-tab-overview")!.backgroundColor).toBe("#171719ff");
  expect(app.spanStyle("text:Overview >> nth=0").color).toBe("#fafafaff");
  expect(app.spanStyle("text:Tokens >> nth=0").color).toBe("#b4b4baff");
});
