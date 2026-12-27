import { expect, open, test } from "nsh/test";

test("ToneKbd renders single and combined keycaps with variants and sizes", async () => {
  const app = await open("./entries/kbd.tsx", { colorScheme: "light", width: 800, height: 400, platform: "linux" });
  await app.waitFor("text:Esc", { timeout: 3000 });

  const cap = app.viewStyle("id:kbd-single-cap-0")!;
  expect(cap.backgroundColor).toBe("#ffffffff");
  expect(cap.borderColors?.[0]).toBe("#e8e8ebff");
  expect(cap.borderWidths).toEqual([1, 1, 1, 1]);
  expect(cap.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(cap.boxShadow).toBeDefined();
  expect(app.layout("id:kbd-single-cap-0")!.height).toBe(22);
  expect(app.spanStyle("text:Esc >> nth=0").color).toBe("#323236ff");
  expect(app.spanStyle("text:Esc >> nth=0").fontSize).toBe(12);
  expect(app.spanStyle("text:Esc >> nth=0").fontWeight).toBe(500);
  expect(app.spanStyle("text:Esc >> nth=0").fontFamily).toContain("Tone Sans");

  // Combined keys render separate caps; the row groups into one reader label.
  expect(app.layout("id:kbd-combo-cap-0")!.width).toBeGreaterThanOrEqual(22);
  expect(app.layout("id:kbd-combo-cap-1")!.height).toBe(22);
  expect(app.layout("id:kbd-combo-cap-0")!.x).toBeLessThan(app.layout("id:kbd-combo-cap-1")!.x);
  const combo = app.accessibility("id:kbd-combo")!;
  expect(combo.label).toBe("⌘ K");
  // Separator text between keys, custom reader label wins.
  const texts = app.texts().join("|");
  expect(texts).toContain("⌘");
  expect(texts).toContain("Ctrl");
  expect(texts).toContain("+");
  expect(app.viewStyle("id:kbd-ctrl-sep-0")).not.toBeNull();
  expect(app.spanStyle("text:+ >> nth=0").color).toBe("#505056ff");
  expect(app.accessibility("id:kbd-ctrl")!.label).toBe("Command Shift K");

  // Outline and flat variants.
  const outline = app.viewStyle("id:kbd-outline-cap-0")!;
  expect(outline.backgroundColor).toBeUndefined();
  expect(outline.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(outline.boxShadow).toBeUndefined();
  const flat = app.viewStyle("id:kbd-flat-cap-0")!;
  expect(flat.backgroundColor).toBe("#09090b0b");
  expect(flat.borderWidths).toBeUndefined();
  expect(app.spanStyle("text:Tab").color).toBe("#505056ff");
  // Plain variant: no chrome (transparent, no border, auto height), faint kbd text (Tone's ToneKbd variant="plain").
  const plain = app.viewStyle("id:kbd-plain-cap-0")!;
  expect(plain.backgroundColor).toBeUndefined();
  expect(plain.borderWidths).toBeUndefined();
  expect(plain.boxShadow).toBeUndefined();
  expect(app.layout("id:kbd-plain-cap-0")!.height).toBeLessThan(18);
  expect(app.spanStyle("text:⌘K").color).toBe("#64646bff");
  expect(app.spanStyle("text:⌘K").fontSize).toBe(12);
  expect(app.spanStyle("text:⌘K").fontWeight).toBe(500);

  // Sizes: 18 / 26pt caps with 11 / 13pt text.
  expect(app.layout("id:kbd-sm-cap-0")!.height).toBe(18);
  expect(app.spanStyle("text:A").fontSize).toBe(11);
  expect(app.layout("id:kbd-lg-cap-0")!.height).toBe(26);
  expect(app.spanStyle("text:Esc >> nth=1").fontSize).toBe(13);
});

test("ToneKbd recolours caps and text when the scheme toggles", async () => {
  const app = await open("./entries/kbd.tsx", { colorScheme: "light", width: 800, height: 400, platform: "linux" });
  expect(app.viewStyle("id:kbd-single-cap-0")!.backgroundColor).toBe("#ffffffff");
  expect(app.spanStyle("text:Esc >> nth=0").color).toBe("#323236ff");
  expect(app.viewStyle("id:kbd-flat-cap-0")!.backgroundColor).toBe("#09090b0b");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:kbd-single-cap-0")!.backgroundColor === "#171719ff", { timeout: 3000 });
  expect(app.viewStyle("id:kbd-single-cap-0")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("text:Esc >> nth=0").color).toBe("#d4d4d8ff");
  expect(app.spanStyle("text:Tab").color).toBe("#b4b4baff");
  expect(app.viewStyle("id:kbd-outline-cap-0")!.borderColors?.[0]).toBe("#3f3f44ff");
});
