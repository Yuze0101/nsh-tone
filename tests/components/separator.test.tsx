import { expect, open, test } from "nsh/test";

test("ToneSeparator draws horizontal hairlines in three tones, thicknesses and labeled rows", async () => {
  const app = await open("./entries/separator.tsx", { colorScheme: "light", width: 800, height: 600, platform: "linux" });
  await app.waitFor("text:Separator fixtures", { timeout: 3000 });

  const def = app.viewStyle("id:sep-default")!;
  expect(def.backgroundColor).toBe("#e8e8ebff");
  expect(app.layout("id:sep-default")!).toMatchObject({ width: 300, height: 1 });
  expect(app.viewStyle("id:sep-subtle")!.backgroundColor).toBe("#09090b0e");
  expect(app.viewStyle("id:sep-strong")!.backgroundColor).toBe("#d4d4d8ff");
  expect(app.layout("id:sep-thick")!.height).toBe(2);
  // Explicit style overrides the standalone thickness.
  expect(app.layout("id:sep-styled")!.height).toBe(7);
  expect(app.viewStyle("id:sep-styled")!.backgroundColor).toBe("#d4d4d8ff");

  // Labeled row: centered label between two equal growing lines, text styled xs muted.
  const label = app.layout("id:sep-labeled-label")!;
  const start = app.layout("id:sep-labeled-line-start")!;
  const end = app.layout("id:sep-labeled-line-end")!;
  expect(start.x + start.width).toBeLessThan(label.x);
  expect(label.x + label.width).toBeLessThan(end.x);
  expect(Math.abs(start.width - end.width)).toBeLessThanOrEqual(1);
  expect(app.spanStyle("text:or continue with").color).toBe("#4c4c52ff");
  expect(app.spanStyle("text:or continue with").fontSize).toBe(12);
  expect(app.spanStyle("text:or continue with").fontWeight).toBe(500);
  expect(app.viewStyle("id:sep-labeled-line-start")!.backgroundColor).toBe("#e8e8ebff");
  expect(app.layout("id:sep-labeled-line-start")!.height).toBe(1);
  expect(app.viewStyle("id:sep-labeled-subtle-line-start")!.backgroundColor).toBe("#09090b0e");
  expect(app.layout("id:sep-labeled-subtle-line-start")!.height).toBe(2);

  // Vertical: fills the 64pt row; thickness sets width; label is ignored.
  const vert = app.layout("id:sep-vertical")!;
  expect(vert.height).toBe(64);
  expect(vert.width).toBe(1);
  expect(app.viewStyle("id:sep-vertical")!.backgroundColor).toBe("#e8e8ebff");
  expect(app.layout("id:sep-vertical-thick")!.width).toBe(3);
  expect(app.layout("id:sep-vertical-thick")!.height).toBe(64);
  expect(app.viewStyle("id:sep-vertical-thick")!.backgroundColor).toBe("#d4d4d8ff");
  // A vertical separator with a label has a height but no rendered label text.
  const vLabel = app.layout("id:sep-vertical-label")!;
  expect(vLabel.height).toBe(24);
  expect(vLabel.width).toBe(1);
  const texts = app.texts().join("|");
  expect(texts).not.toContain("ignored");
  expect(texts).toContain("or continue with");
  expect(texts).toContain("Section 分组");
});

test("ToneSeparator recolours lines and label with the scheme", async () => {
  const app = await open("./entries/separator.tsx", { colorScheme: "light", width: 800, height: 600, platform: "linux" });
  expect(app.viewStyle("id:sep-default")!.backgroundColor).toBe("#e8e8ebff");
  expect(app.viewStyle("id:sep-strong")!.backgroundColor).toBe("#d4d4d8ff");
  expect(app.spanStyle("text:or continue with").color).toBe("#4c4c52ff");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:sep-default")!.backgroundColor === "#262629ff", { timeout: 3000 });
  expect(app.viewStyle("id:sep-strong")!.backgroundColor).toBe("#3f3f44ff");
  expect(app.spanStyle("text:or continue with").color).toBe("#b4b4baff");
  expect(app.viewStyle("id:sep-vertical")!.backgroundColor).toBe("#262629ff");
});
