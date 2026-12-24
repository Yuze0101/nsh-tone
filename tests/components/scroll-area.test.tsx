import { expect, open, test } from "nsh/test";

test("ToneScrollArea surfaces, overlay bar, padding and vertical/horizontal scrolling", async () => {
  const app = await open("./entries/scroll-area.tsx", { colorScheme: "light", width: 900, height: 620 });
  await app.waitFor("text:ScrollArea fixtures", { timeout: 3000 });

  // Plain root: transparent, square, the native scroll fills it; 8pt content padding.
  const plain = app.layout("id:sc-plain")!;
  expect(plain.width).toBe(220);
  expect(plain.height).toBe(180);
  expect(app.viewStyle("id:sc-plain")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:sc-plain")!.borderWidths).toBeUndefined();
  expect(app.viewStyle("id:sc-plain")!.boxShadow).toBeUndefined();
  const viewport = app.layout("id:sc-plain-viewport")!;
  expect(viewport.width).toBe(220);
  expect(viewport.height).toBe(180);
  const row0 = app.layout("id:row-0")!;
  const row1 = app.layout("id:row-1")!;
  expect(row0.x).toBe(plain.x + 8);
  expect(row0.y).toBe(plain.y + 8);
  expect(row0.width).toBe(204);
  expect(row1.y).toBe(row0.y + 28);

  // Overlay bar: 12pt track inset 4pt from the right and top/bottom; tone-rail fill, 6pt radius.
  const bar = app.layout("id:sc-plain-bar")!;
  expect(bar.width).toBe(12);
  expect(bar.height).toBe(172);
  expect(bar.x + bar.width).toBe(plain.x + plain.width - 4);
  expect(bar.y).toBe(plain.y + 4);
  const barStyle = app.viewStyle("id:sc-plain-bar")!;
  expect(barStyle.backgroundColor).toBe("#09090b11");
  expect(barStyle.cornerRadii?.[0]).toBe(6);
  expect(app.accessibility("id:sc-plain-bar")!.label).toBe("Rows");

  // Outline: paper + hairline, 10pt radius, no shadow; 12pt padding inside the border.
  const outline = app.layout("id:sc-outline")!;
  expect(app.viewStyle("id:sc-outline")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:sc-outline")!.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:sc-outline")!.borderWidths?.[0]).toBe(1);
  expect(app.viewStyle("id:sc-outline")!.cornerRadii?.[0]).toBe(10);
  expect(app.viewStyle("id:sc-outline")!.boxShadow).toBeUndefined();
  const outlineRow0 = app.layout("id:outline-row-0")!;
  expect(outlineRow0.x).toBe(outline.x + 1 + 12);
  expect(outlineRow0.width).toBe(200 - 2 - 24);
  const outlineBar = app.layout("id:sc-outline-bar")!;
  expect(outlineBar.x + outlineBar.width).toBe(outline.x + outline.width - 1 - 4);
  expect(outlineBar.y).toBe(outline.y + 1 + 4);
  expect(outlineBar.height).toBe(160 - 2 - 8);
  expect(app.viewStyle("id:sc-outline-bar")!.backgroundColor).toBe("#09090b11");

  // Raised adds shadowXs; subtle uses recessed paper and hides the bar when scrollbar={false}.
  expect(app.viewStyle("id:sc-raised")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:sc-raised")!.boxShadow).toBeDefined();
  expect(app.viewStyle("id:sc-subtle")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:sc-subtle")!.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.shows("id:sc-subtle-bar")).toBe(false);

  // Wheel scrolls vertically: offset 120, rows move up under the viewport, events fire.
  await app.wheel("id:sc-plain-viewport", { y: 120 });
  await app.waitUntil(() => app.texts("id:sc-offset-y")[0] === "y:120", { timeout: 2000 });
  expect(app.texts("id:sc-events")[0]).toContain("scroll:120");
  const scrolledRow0 = app.layout("id:row-0")!;
  expect(scrolledRow0.y).toBe(row0.y - 120);
  expect(app.layout("id:row-0")!.clipped).toBe(true);
  // The scrollbar thumb still spans the viewport edge and stays inside the root.
  expect(app.layout("id:sc-plain-bar")!.x + 12).toBe(plain.x + plain.width - 4);

  // Horizontal bar sits along the bottom edge, 12pt tall and 350pt wide (360 - 2 border - 8 inset).
  const horiz = app.layout("id:sc-horiz")!;
  const hBar = app.layout("id:sc-horiz-bar")!;
  expect(hBar.height).toBe(12);
  expect(hBar.width).toBe(360 - 2 - 8);
  expect(hBar.x).toBe(horiz.x + 1 + 4);
  expect(hBar.y + hBar.height).toBe(horiz.y + horiz.height - 1 - 4);
  expect(app.viewStyle("id:sc-horiz-bar")!.backgroundColor).toBe("#09090b11");
  const col1 = app.layout("id:col-Col 1")!;
  await app.wheel("id:sc-horiz-viewport", { x: 150 });
  await app.waitUntil(() => app.texts("id:sc-offset-x")[0] === "x:150", { timeout: 2000 });
  expect(app.texts("id:sc-events")[0]).toContain("x:150");
  expect(app.layout("id:col-Col 1")!.x).toBe(col1.x - 150);
  expect(app.layout("id:col-Col 1")!.y).toBe(col1.y);
});

test("ToneScrollArea follows dark tokens and live theme switches", async () => {
  const app = await open("./entries/scroll-area.tsx", { colorScheme: "dark", width: 900, height: 620, platform: "linux" });
  await app.waitFor("text:ScrollArea fixtures", { timeout: 3000 });

  // Dark tokens: paper surfaces, border, recessed subtle, bar track from tone-rail.
  expect(app.viewStyle("id:sc-outline")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:sc-outline")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:sc-raised")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:sc-raised")!.boxShadow).toBeDefined();
  expect(app.viewStyle("id:sc-subtle")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:sc-subtle")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:sc-outline-bar")!.backgroundColor).toBe("#ffffff14");
  expect(app.viewStyle("id:sc-horiz-bar")!.backgroundColor).toBe("#ffffff14");

  // Wheel scrolling works on desktop too.
  await app.wheel("id:sc-plain-viewport", { y: 90 });
  await app.waitUntil(() => app.texts("id:sc-offset-y")[0] === "y:90", { timeout: 2000 });
  await app.hover("id:sc-plain-bar");

  // Live switch dark → light → dark restyles surfaces and bar tracks reactively.
  await app.press("id:sc-scheme");
  await app.waitUntil(() => app.viewStyle("id:sc-outline")?.backgroundColor === "#ffffffff", { timeout: 2000 });
  expect(app.viewStyle("id:sc-subtle")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:sc-outline-bar")!.backgroundColor).toBe("#09090b11");
  expect(app.viewStyle("id:sc-horiz-bar")!.backgroundColor).toBe("#09090b11");
  expect(app.viewStyle("id:sc-raised")!.borderColors?.[0]).toBe("#e8e8ebff");
  await app.press("id:sc-scheme");
  await app.waitUntil(() => app.viewStyle("id:sc-outline")?.backgroundColor === "#171719ff", { timeout: 2000 });
  expect(app.viewStyle("id:sc-outline-bar")!.backgroundColor).toBe("#ffffff14");
  expect(app.viewStyle("id:sc-subtle")!.backgroundColor).toBe("#121213ff");
});
