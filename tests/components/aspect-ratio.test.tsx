import { expect, open, test } from "nsh/test";

test("ToneAspectRatio frames keep ratio, rounded ladder, clipping and style overrides", async () => {
  const app = await open("./entries/aspect-ratio.tsx", { colorScheme: "light", width: 1100, height: 2000 });
  const texts = app.texts().join("|");
  expect(texts).toContain("AspectRatio fixtures");
  expect(texts).toContain("4 : 3");
  expect(texts).toContain("Square");
  expect(texts).toContain("Round");
  expect(texts).toContain("AspectRatio".slice(0, 0));

  // Default ratio 16/9, full width of the 320 parent.
  const def = app.layout("id:ar-default")!;
  expect(def.width).toBe(320);
  expect(def.height).toBe(180);
  expect(app.layout("id:ar-default-child")!.width).toBe(320);
  expect(app.layout("id:ar-default-child")!.height).toBe(180);
  expect(app.viewStyle("id:ar-default")!.cornerRadii).toBeUndefined();

  // Ratio ladder: 4/3 and 1.
  expect(app.layout("id:ar-4-3")!.width).toBe(320);
  expect(app.layout("id:ar-4-3")!.height).toBe(240);
  expect(app.viewStyle("id:ar-4-3")!.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.viewStyle("id:ar-4-3")!.borderWidths?.[0]).toBe(1);
  expect(app.viewStyle("id:ar-4-3")!.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:ar-4-3")!.backgroundColor).toBe("#fafafaff");
  expect(app.layout("id:ar-square")!.height).toBe(320);
  expect(app.viewStyle("id:ar-square")!.cornerRadii).toEqual([22, 22, 22, 22]);

  // Invalid ratios fall back to 16/9.
  for (const id of ["ar-invalid", "ar-negative", "ar-nan"]) {
    const box = app.layout(`id:${id}`)!;
    expect(box.width).toBe(320);
    expect(box.height).toBe(180);
  }

  // 16/9 with md radius; relative frame anchors absolute children; overflow clips.
  expect(app.layout("id:ar-16-9")!.width).toBe(320);
  expect(app.layout("id:ar-16-9")!.height).toBe(180);
  expect(app.viewStyle("id:ar-16-9")!.cornerRadii).toEqual([10, 10, 10, 10]);
  const abs = app.layout("id:ar-abs-child")!;
  // 1pt border offsets the padding box by 1.
  expect(abs.x).toBe(app.layout("id:ar-16-9")!.x + 13);
  expect(abs.y).toBe(app.layout("id:ar-16-9")!.y + 9);
  expect(abs.width).toBe(40);
  expect(abs.height).toBe(30);
  const overflowChild = app.layout("id:ar-overflow-child")!;
  expect(overflowChild.width).toBe(400);
  expect(overflowChild.height).toBe(400);
  expect(overflowChild.clipped).toBe(true);

  // 21/9 and sm radius.
  expect(app.layout("id:ar-21-9")!.width).toBe(320);
  expect(app.layout("id:ar-21-9")!.height).toBe(137);
  expect(app.viewStyle("id:ar-21-9")!.cornerRadii).toEqual([6, 6, 6, 6]);

  // Style merges last: aspectRatio 2 → 160 high; radius 4 + padding 6.
  expect(app.layout("id:ar-style")!.width).toBe(320);
  expect(app.layout("id:ar-style")!.height).toBe(160);
  expect(app.viewStyle("id:ar-style")!.cornerRadii).toEqual([4, 4, 4, 4]);
  expect(app.layout("id:ar-style-child")!.width).toBe(308);
  expect(app.layout("id:ar-style-child")!.height).toBe(148);
  expect(app.layout("id:ar-inline")!.height).toBe(80);
  expect(app.layout("id:ar-fit")!.height).toBe(320);

  // Fit helper output.
  expect(app.texts("id:ar-fit-cover")[0]).toBe('{"width":"100%","height":"100%","objectFit":"cover"}');
  expect(app.texts("id:ar-fit-contain")[0]).toBe('{"width":"100%","height":"100%","objectFit":"contain"}');
});

test("ToneAspectRatio reacts to live ratio/rounded changes and exposes its label", async () => {
  const app = await open("./entries/aspect-ratio.tsx", { colorScheme: "light", width: 1100, height: 2000 });
  expect(app.layout("id:ar-dyn")!.height).toBe(180);
  expect(app.viewStyle("id:ar-dyn")!.cornerRadii).toBeUndefined();
  await app.press("id:ar-btn-square");
  await app.waitUntil(() => app.layout("id:ar-dyn")!.height === 320, { timeout: 5000 });
  expect(app.layout("id:ar-dyn")!.width).toBe(320);
  await app.press("id:ar-btn-round");
  await app.waitUntil(() => JSON.stringify(app.viewStyle("id:ar-dyn")!.cornerRadii) === "[22,22,22,22]", { timeout: 5000 });
  await app.press("id:ar-btn-wide");
  await app.waitUntil(() => app.layout("id:ar-dyn")!.height === 180, { timeout: 5000 });
  await app.press("id:ar-btn-round");
  await app.waitUntil(() => app.viewStyle("id:ar-dyn")!.cornerRadii === undefined, { timeout: 5000 });
  expect(app.accessibility("id:ar-dyn")!.label).toBe("Live frame");
  expect(app.accessibility("id:ar-default")!.label).toBe("Default frame");
});
