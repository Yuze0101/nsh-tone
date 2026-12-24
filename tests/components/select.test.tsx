import { expect, open, test } from "nsh/test";

test("ToneSelect renders trigger, labels, error and placeholder in light", async () => {
  const app = await open("./entries/select.tsx", { colorScheme: "light", width: 900, height: 1100 });
  const texts = app.texts().join("|");
  for (const s of ["Plan *", "Choose a plan", "Pro", "Uncontrolled", "Alpha", "Food", "Apple", "Region *", "Pick a region", "Locked", "Europe", "Empty placeholder", "Small", "Plan pro", "Free a", "Food apple"]) {
    expect(texts).toContain(s);
  }
  expect(app.texts("id:sel-plan-label")[0]).toBe("Pro");
  expect(app.texts("id:sel-default-label")[0]).toBe("Alpha");
  expect(app.texts("id:sel-empty-label")[0]).toBe("Empty placeholder");
  expect(app.texts("id:sel-sm-label")[0]).toBe("Small");
  expect(app.texts("id:sel-lg-label")[0]).toBe("United States");
  const planBg = app.viewStyle("id:sel-plan")!;
  expect(planBg).not.toBeNull();
  expect(app.spanStyle("text:Plan *").color).toBe("#09090bff");
  expect(app.spanStyle("text:Pick a region >> nth=1").color).toBe("#bf2328ff");
  const aria = app.accessibility()!;
  expect(aria.children[0]!.role).toBe("combobox");
  expect(aria.children[0]!.label).toBe("Plan");
  expect(aria.children[0]!.value).toBe("Pro");
  expect(aria.children[0]!.expanded).toBe(false);
  expect(app.accessibility("role:combobox[Food]")!.value).toBe("Apple");
  expect(app.accessibility("role:combobox[Region]")!.value).toBe("Pick a region");
  expect(app.accessibility("role:alert")!.name).toBe("Pick a region");
  expect(app.accessibility("role:button[Clear]")).not.toBeNull();
  expect(app.enabled("role:combobox[Locked]")).toBe(false);
  // Trigger well tokens.
  const t = app.viewStyle("id:sel-plan-trigger")!;
  expect(t).not.toBeNull();
  expect(t.backgroundColor).toBe("#ffffffff");
  expect(t.borderColors?.[0]).toBe("#8c8c91ff");
  expect(t.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.layout("id:sel-plan-trigger")!.height).toBe(36);
  expect(app.layout("id:sel-sm-trigger")!.height).toBe(32);
  expect(app.layout("id:sel-lg-trigger")!.height).toBe(42);
});

test("ToneSelect opens, searches, selects and clears", async () => {
  const app = await open("./entries/select.tsx", { colorScheme: "light", width: 900, height: 1100 });
  // Plan select: open, pick Basic.
  await app.press("role:combobox[Plan]");
  await app.waitFor("text:Basic", { timeout: 3000 });
  expect(app.accessibility("role:combobox[Plan]")!.expanded).toBe(true);
  await app.press("text:Basic");
  await app.waitFor("text:Plan basic", { timeout: 3000 });
  expect(app.accessibility("role:combobox[Plan]")!.value).toBe("Basic");
  expect(app.texts("id:sel-plan-label")[0]).toBe("Basic");

  // Uncontrolled select: pick Beta.
  await app.press("role:combobox[Uncontrolled]");
  await app.waitFor("text:Beta", { timeout: 3000 });
  await app.press("text:Beta");
  await app.waitFor("text:Free b", { timeout: 3000 });
  expect(app.texts("id:sel-default-label")[0]).toBe("Beta");

  // Searchable select: filter and choose Carrot, then clear.
  await app.press("role:combobox[Food]");
  await app.waitFor("id:sel-search-search", { timeout: 3000 });
  await app.type("id:sel-search-search", "car");
  await app.press("text:Carrot");
  await app.waitFor("text:Food carrot", { timeout: 3000 });
  expect(app.texts("id:sel-search-label")[0]).toBe("Carrot");
  await app.press("role:button[Clear]");
  await app.waitFor("text:Food null", { timeout: 3000 });
  expect(app.texts("id:sel-search-label")[0]).toBe("Pick a food");

  // Disabled refuses opening.
  let code = "";
  try {
    await app.press("role:combobox[Locked]");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
});

test("ToneSelect follows dark scheme", async () => {
  const app = await open("./entries/select.tsx", { colorScheme: "light", width: 900, height: 1100 });
  expect(app.viewStyle("id:sel-plan-trigger")!.backgroundColor).toBe("#ffffffff");
  await app.press("id:toggle-scheme");
  expect(app.viewStyle("id:sel-plan-trigger")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:sel-plan-trigger")!.borderColors?.[0]).toBe("#6d6d73ff");
  expect(app.spanStyle("text:Plan *").color).toBe("#fafafaff");
});
