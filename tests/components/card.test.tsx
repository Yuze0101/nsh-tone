import { expect, open, test } from "nsh/test";

test("ToneCard renders raised, outline, subtle and ghost surfaces with header and footer", async () => {
  const app = await open("./entries/card.tsx", { colorScheme: "light", width: 800, height: 800, platform: "linux" });
  await app.waitFor("text:Design tokens", { timeout: 3000 });

  const raised = app.viewStyle("id:card-raised")!;
  expect(raised.backgroundColor).toBe("#ffffffff");
  expect(raised.borderColors?.[0]).toBe("#e8e8ebff");
  expect(raised.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(raised.boxShadow).toBeDefined();
  expect(app.spanStyle("text:Design tokens").color).toBe("#09090bff");
  expect(app.spanStyle("text:Design tokens").fontSize).toBe(15);
  expect(app.spanStyle("text:Design tokens").fontWeight).toBe(600);
  expect(app.spanStyle("text:362 classified tokens").color).toBe("#505056ff");
  expect(app.spanStyle("text:362 classified tokens").fontSize).toBe(13);
  expect(app.layout("id:card-raised-icon")!.width).toBe(36);
  expect(app.layout("id:card-raised-icon")!.height).toBe(36);
  expect(app.shows("id:card-raised-header")).toBe(true);
  expect(app.shows("id:card-raised-footer")).toBe(true);
  expect(app.shows("id:card-raised-divider")).toBe(true);
  expect(app.texts().join("|")).toContain("Live");

  const outline = app.viewStyle("id:card-outline")!;
  expect(outline.backgroundColor).toBe("#ffffffff");
  expect(outline.borderColors?.[0]).toBe("#e8e8ebff");
  expect(outline.boxShadow).toBeUndefined();

  const subtle = app.viewStyle("id:card-subtle")!;
  expect(subtle.backgroundColor).toBe("#fafafaff");
  expect(subtle.boxShadow).toBeUndefined();

  const ghost = app.viewStyle("id:card-ghost")!;
  expect(ghost.backgroundColor).toBeUndefined();
  expect(ghost.borderWidths).toBeUndefined();

  // Explicit padding indents header and body; footerDivider false hides the hairline.
  const cardBox = app.layout("id:card-padding")!;
  const titleBox = app.layout("id:card-padding-title")!;
  expect(Math.round(titleBox.x - cardBox.x)).toBe(25);
  expect(app.shows("id:card-padding-divider")).toBe(false);
  expect(app.shows("id:card-padding-footer")).toBe(true);
});

test("ToneCard pressable cards report presses and refuse when disabled", async () => {
  const app = await open("./entries/card.tsx", { colorScheme: "light", width: 800, height: 800, platform: "linux" });
  await app.waitFor("text:Pressable card", { timeout: 3000 });
  const pressNode = app.accessibility("id:card-press")!;
  expect(pressNode.role).toBe("button");
  expect(pressNode.name).toContain("Pressable card");
  await app.press("id:card-press");
  await app.waitFor("text:Presses: 1", { timeout: 3000 });
  await app.press("id:card-press");
  await app.waitFor("text:Presses: 2", { timeout: 3000 });
  await app.press("id:card-ghost-press");
  await app.waitFor("text:Presses: 12", { timeout: 3000 });

  const disabledNode = app.accessibility("id:card-disabled")!;
  expect(disabledNode.role).toBe("button");
  expect(disabledNode.disabled).toBe(true);
  expect(Math.round((app.viewStyle("id:card-disabled")!.opacity ?? 1) * 100)).toBe(45);
  let code = "";
  try {
    await app.press("id:card-disabled");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
});

test("ToneCard recolours surfaces and text when the scheme toggles", async () => {
  const app = await open("./entries/card.tsx", { colorScheme: "light", width: 800, height: 800, platform: "linux" });
  expect(app.viewStyle("id:card-raised")!.backgroundColor).toBe("#ffffffff");
  expect(app.spanStyle("text:Design tokens").color).toBe("#09090bff");
  expect(app.spanStyle("text:362 classified tokens").color).toBe("#505056ff");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:card-raised")!.backgroundColor === "#171719ff", { timeout: 3000 });
  expect(app.spanStyle("text:Design tokens").color).toBe("#fafafaff");
  expect(app.spanStyle("text:362 classified tokens").color).toBe("#b4b4baff");
  expect(app.viewStyle("id:card-raised")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:card-subtle")!.backgroundColor).toBe("#121213ff");
});
