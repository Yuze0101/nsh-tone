import { expect, open, test } from "nsh/test";

test("ToneButton variants, sizes, icons and palette resolve in light", async () => {
  const app = await open("./entries/button.tsx", { colorScheme: "light", width: 900, height: 500 });
  const texts = app.texts().join("|");
  for (const label of ["Primary", "Accent", "Secondary", "Ghost", "Delete", "Link", "Disabled", "Selected", "XS", "SM", "MD", "LG", "Search docs", "Saving", "Running", "Full width", "Busy", "Pressed 0"]) {
    expect(texts).toContain(label);
  }
  expect(app.viewStyle("id:btn-primary")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:btn-destructive")!.backgroundColor).toBe("#ce2d32ff");
  expect(app.viewStyle("id:btn-secondary")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:btn-secondary")!.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:btn-ghost")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:btn-link")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:btn-selected")!.backgroundColor).toBe("#09090b0f");
  expect(Math.round((app.viewStyle("id:btn-disabled")!.opacity ?? 1) * 100)).toBe(45);

  // Size ladder on touch (headless iOS): full control heights (xs/sm 32, md 36, lg 42).
  for (const [id, h] of [["btn-xs", 32], ["btn-sm", 32], ["btn-md", 36], ["btn-lg", 42], ["btn-icon", 36], ["btn-icon-sm", 32], ["btn-icon-lg", 42]] as const) {
    const box = app.layout(`id:${id}`);
    expect(box).not.toBeNull();
    expect(box!.height).toBe(h);
    if (id.startsWith("btn-icon")) expect(box!.width).toBe(h);
  }
  expect(app.spanStyle("text:Primary").color).toBe("#ffffffff");
  expect(app.spanStyle("text:Saving").color).toBe("#ffffffff");
  expect(app.spanStyle("text:Secondary").color).toBe("#09090bff");
  expect(app.spanStyle("text:Ghost").color).toBe("#323236ff");
  expect(app.spanStyle("text:Primary").fontSize).toBe(14);
  expect(app.spanStyle("text:SM").fontSize).toBe(13);
  expect(app.spanStyle("text:LG").fontSize).toBe(15);
  expect(app.spanStyle("text:Primary").fontWeight).toBe(600);
  expect(app.spanStyle("text:Secondary").fontWeight).toBe(500);
});

test("ToneButton presses, disabled/loading/busy semantics and accessibility", async () => {
  const app = await open("./entries/button.tsx", { colorScheme: "light", width: 900, height: 500 });
  await app.press("id:btn-primary");
  await app.press("id:btn-primary");
  await app.waitFor("text:Pressed 2", { timeout: 3000 });
  expect(app.texts("id:presses")[0]).toBe("Pressed 2");

  expect(app.enabled("id:btn-disabled")).toBe(false);
  let disabledCode = "";
  try {
    await app.press("id:btn-disabled");
  } catch (e) {
    disabledCode = String((e as { code?: string }).code ?? e);
  }
  expect(disabledCode).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:presses")[0]).toBe("Pressed 2");

  // Loading refuses presses, stays undimmed (opacity 1), shows spinner + label.
  expect(app.enabled("id:btn-loading")).toBe(false);
  let loadingCode = "";
  try {
    await app.press("id:btn-loading");
  } catch (e) {
    loadingCode = String((e as { code?: string }).code ?? e);
  }
  expect(loadingCode).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:presses")[0]).toBe("Pressed 2");
  expect(app.viewStyle("id:btn-loading")!.opacity ?? 1).toBe(1);
  expect(app.texts().join("|")).toContain("Saving");

  const iconA11y = app.accessibility("id:btn-icon");
  expect(iconA11y).not.toBeNull();
  expect(iconA11y!.role).toBe("button");
  expect(iconA11y!.label).toBe("Search");
  const primaryA11y = app.accessibility("id:btn-primary");
  expect(primaryA11y!.role).toBe("button");
  expect(primaryA11y!.label).toBe("Primary");
  const loadingA11y = app.accessibility("id:btn-loading");
  expect(loadingA11y!.busy).toBe(true);
  expect(loadingA11y!.disabled).toBe(true);
  const selectedA11y = app.accessibility("id:btn-selected");
  expect(selectedA11y!.selected).toBe(true);
  // Busy alias behaves like loading.
  expect(app.enabled("id:btn-busy")).toBe(false);
});

test("ToneButton follows light/dark scheme switches and dark palette", async () => {
  const app = await open("./entries/button.tsx", { colorScheme: "light", width: 900, height: 500 });
  expect(app.viewStyle("id:btn-primary")!.backgroundColor).toBe("#09090bff");
  await app.press("id:btn-scheme");
  await app.waitFor("text:dark", { timeout: 3000 });
  expect(app.viewStyle("id:btn-primary")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:btn-secondary")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:btn-secondary")!.borderColors?.[0]).toBe("#3f3f44ff");
  expect(app.viewStyle("id:btn-selected")!.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("text:Primary").color).toBe("#0a0a0bff");
  expect(app.spanStyle("text:Ghost").color).toBe("#d4d4d8ff");
});

test("ToneButton desktop pointer sizes are 4pt shorter than touch", async () => {
  const app = await open("./entries/button.tsx", { colorScheme: "light", width: 900, height: 500, platform: "macos" });
  for (const [id, h] of [["btn-xs", 28], ["btn-sm", 28], ["btn-md", 32], ["btn-lg", 38], ["btn-icon", 32], ["btn-icon-sm", 28], ["btn-icon-lg", 38]] as const) {
    const box = app.layout(`id:${id}`);
    expect(box).not.toBeNull();
    expect(box!.height).toBe(h);
    if (id.startsWith("btn-icon")) expect(box!.width).toBe(h);
  }
});
