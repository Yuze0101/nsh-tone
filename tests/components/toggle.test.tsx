import { expect, open, test } from "nsh/test";

test("ToneToggle presses, controlled/uncontrolled values, styles and sizes", async () => {
  const app = await open("./entries/toggle.tsx", { colorScheme: "light", width: 900, height: 500 });
  await app.waitFor("text:Toggle fixtures", { timeout: 3000 });

  // Toggle role/pressed state and controlled value changes.
  const bold = app.accessibility("id:toggle-bold")!;
  expect(bold.role).toBe("button");
  expect(bold.pressed).toBe("false");
  expect(bold.label).toBe("Bold");
  expect(app.viewStyle("id:toggle-bold")!.backgroundColor).toBeUndefined();
  expect(app.spanStyle("text:Bold").color).toBe("#505056ff");

  await app.press("id:toggle-bold");
  await app.waitUntil(() => app.accessibility("id:toggle-bold")?.pressed === "true", { timeout: 2000 });
  expect(app.texts("id:bold-state")[0]).toBe("true");
  expect(app.texts("id:events")[0]).toBe("bold:true|bold2:true");
  expect(app.viewStyle("id:toggle-bold")!.backgroundColor).toBe("#09090b0f");
  expect(app.spanStyle("text:Bold").color).toBe("#09090bff");

  await app.press("id:toggle-bold");
  await app.waitUntil(() => app.accessibility("id:toggle-bold")?.pressed === "false", { timeout: 2000 });
  expect(app.texts("id:bold-state")[0]).toBe("false");
  expect(app.texts("id:events")[0]).toBe("bold:true|bold2:true|bold:false|bold2:false");
  expect(app.viewStyle("id:toggle-bold")!.backgroundColor).toBeUndefined();

  // Uncontrolled defaultPressed + icon/label: starts on, press flips off.
  expect(app.accessibility("id:toggle-icon-label")!.pressed).toBe("true");
  expect(app.viewStyle("id:toggle-icon-label")!.backgroundColor).toBe("#09090b0f");
  await app.press("id:toggle-icon-label");
  await app.waitUntil(() => app.accessibility("id:toggle-icon-label")?.pressed === "false", { timeout: 2000 });
  expect(app.viewStyle("id:toggle-icon-label")!.backgroundColor).toBeUndefined();
  await app.press("id:toggle-fav");
  await app.waitUntil(() => app.accessibility("id:toggle-fav")?.pressed === "false", { timeout: 2000 });
  expect(app.texts("id:events")[0]).toContain("fav:false");

  // Variants: outline off is raised paper; outline on takes selected fill + hover border.
  expect(app.viewStyle("id:toggle-outline")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:toggle-outline")!.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:toggle-outline-on")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:toggle-outline-on")!.borderColors?.[0]).toBe("#717176ff");

  // Sizes on touch (headless default): heights 32/36/42; labels wider than tall; icons square.
  expect(app.layout("id:toggle-sm")!.height).toBe(32);
  expect(app.layout("id:toggle-md")!.height).toBe(36);
  expect(app.layout("id:toggle-lg")!.height).toBe(42);
  for (const id of ["toggle-icon", "toggle-icon-sm", "toggle-icon-lg"]) {
    const box = app.layout(`id:${id}`)!;
    expect(box.width).toBe(box.height);
  }
  expect(app.layout("id:toggle-md")!.width).toBeGreaterThan(36);
  expect(app.spanStyle("text:Small").fontSize).toBe(13);
  expect(app.spanStyle("text:Medium").fontSize).toBe(14);
  expect(app.spanStyle("text:Large").fontSize).toBe(15);
  expect(app.spanStyle("text:Medium").fontWeight).toBe(500);
  expect(app.accessibility("id:toggle-icon")!.label).toBe("Bookmark");
  expect(app.accessibility("id:toggle-icon-sm")!.label).toBe("Lock");

  // Disabled: 45% opacity, refuses presses, no callback.
  expect(app.enabled("id:toggle-disabled")).toBe(false);
  expect(Math.round((app.viewStyle("id:toggle-disabled")!.opacity ?? 1) * 100)).toBe(45);
  let code = "";
  try {
    await app.press("id:toggle-disabled");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:events")[0]).not.toContain("disabled:");
});

test("ToneToggle uses desktop pointer sizes and follows dark tokens", async () => {
  const app = await open("./entries/toggle.tsx", { colorScheme: "dark", width: 900, height: 500, platform: "linux" });
  await app.waitFor("text:Toggle fixtures", { timeout: 3000 });
  // Pointer heights: sm 28, md 32, lg 38.
  expect(app.layout("id:toggle-sm")!.height).toBe(28);
  expect(app.layout("id:toggle-md")!.height).toBe(32);
  expect(app.layout("id:toggle-lg")!.height).toBe(38);
  const icon = app.layout("id:toggle-icon")!;
  expect(icon.width).toBe(32);
  expect(icon.height).toBe(32);

  expect(app.viewStyle("id:toggle-bold")!.backgroundColor).toBeUndefined();
  expect(app.spanStyle("text:Bold").color).toBe("#b4b4baff");
  expect(app.viewStyle("id:toggle-outline")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:toggle-outline")!.borderColors?.[0]).toBe("#3f3f44ff");
  expect(app.viewStyle("id:toggle-outline-on")!.backgroundColor).toBe("#ffffff1a");
  expect(app.viewStyle("id:toggle-outline-on")!.borderColors?.[0]).toBe("#86868dff");

  await app.press("id:toggle-bold");
  await app.waitUntil(() => app.accessibility("id:toggle-bold")?.pressed === "true", { timeout: 2000 });
  expect(app.viewStyle("id:toggle-bold")!.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("text:Bold").color).toBe("#fafafaff");
});
