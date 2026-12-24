import { expect, open, test } from "nsh/test";

test("ToneCombobox renders labels, chips, error and placeholder in light", async () => {
  const app = await open("./entries/combobox.tsx", { colorScheme: "light", width: 900, height: 1200 });
  const texts = app.texts().join("|");
  for (const s of [
    "Framework *",
    "Pick one",
    "Uncontrolled",
    "Tags",
    "Design",
    "Code",
    "Food",
    "Remote",
    "Region *",
    "Pick a region",
    "Locked",
    "Framework react",
    "Free b",
    "Tags design,code",
    "Food ",
    "Remote none",
  ]) {
    expect(texts).toContain(s);
  }
  expect(app.accessibility("role:combobox[Framework]")!.value).toBe("React");
  expect(app.accessibility("role:combobox[Uncontrolled]")!.value).toBe("Beta");
  expect(app.accessibility("role:combobox[Tags]")!.value).toBe("Design, Code");
  expect(app.accessibility("role:combobox[Food]")!.value ?? "").toBe("");
  expect(app.accessibility("role:combobox[Region]")!.value ?? "").toBe("");
  expect(app.accessibility("role:combobox[Locked]")!.value).toBe("Europe");
  expect(app.accessibility("role:combobox[Framework]")!.expanded).toBe(false);
  expect(app.accessibility("role:alert")!.name).toBe("Pick a region");
  expect(app.enabled("role:combobox[Locked]")).toBe(false);
  expect(app.enabled("role:combobox[Framework]")).toBe(true);
  // Root well tokens and sizes.
  const well = app.viewStyle("id:cb-fw")!;
  expect(well).not.toBeNull();
  expect(well.backgroundColor).toBe("#ffffffff");
  expect(well.borderColors?.[0]).toBe("#8c8c91ff");
  expect(well.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.layout("id:cb-fw")!.height).toBe(36);
  expect(app.layout("id:cb-tags")!.height).toBe(36);
  expect(app.layout("id:cb-sm")!.height).toBe(32);
  expect(app.layout("id:cb-lg")!.height).toBe(42);
  expect(app.spanStyle("text:Framework *").color).toBe("#09090bff");
});

test("ToneCombobox filters, selects, clears and searches remotely", async () => {
  const app = await open("./entries/combobox.tsx", { colorScheme: "light", width: 900, height: 1200 });

  // Controlled single: type to filter (keywords included), pick Vue.
  await app.type("id:cb-fw-input", "vu");
  await app.waitFor("role:option[Vue]", { timeout: 3000 });
  expect(app.shows("role:option[React]")).toBe(false);
  await app.press("role:option[Vue]");
  await app.waitFor("text:Framework vue", { timeout: 3000 });
  expect(app.accessibility("role:combobox[Framework]")!.value).toBe("Vue");
  await app.waitUntil(() => !app.shows("role:option[React]"));
  // Clear returns to placeholder and reports an empty value.
  await app.press("role:button[Clear] >> nth=0");
  await app.waitUntil(() => app.texts("id:fw-mirror")[0] === "Framework ");
  expect(app.accessibility("role:combobox[Framework]")!.value ?? "").toBe("");
  expect(app.count("role:button[Clear]")).toBe(1); // only Tags still has a value

  // Uncontrolled single: open by press and choose Gamma.
  await app.press("id:cb-free-input");
  await app.waitFor("role:option[Gamma]", { timeout: 3000 });
  await app.press("role:option[Gamma]");
  await app.waitFor("text:Free c", { timeout: 3000 });
  expect(app.accessibility("role:combobox[Uncontrolled]")!.value).toBe("Gamma");
  await app.waitUntil(() => !app.shows("role:option[Alpha]"));

  // Multiple: toggling keeps the list open, chips collapse to +N, Clear empties all.
  await app.press("id:cb-tags-input");
  await app.waitFor("role:option[Test]", { timeout: 3000 });
  await app.press("role:option[Test]");
  await app.waitFor("text:Tags design,code,test", { timeout: 3000 });
  expect(app.shows("role:option[Design]")).toBe(true);
  expect(app.texts("id:cb-tags").join("|")).toContain("+1");
  expect(app.texts("id:cb-tags").join("|")).not.toContain("Test");
  expect(app.enabled("role:option[Ship]")).toBe(false);
  // Headless runs are touch screens: the open list is a sheet over the field,
  // so close it before pressing the field's Clear button.
  await app.back();
  await app.waitUntil(() => !app.shows("role:option[Design]"));
  await app.press("role:button[Clear] >> nth=0");
  await app.waitUntil(() => app.texts("id:tags-mirror")[0] === "Tags ");
  expect(app.accessibility("role:combobox[Tags]")!.value ?? "").toBe("");

  // Grouped single: filter to Carrot, choose, then clear.
  await app.press("id:cb-food-input");
  await app.waitFor("role:option[Apple]", { timeout: 3000 });
  expect(app.shows("text:Fruit")).toBe(true);
  await app.type("id:cb-food-input", "car");
  await app.waitUntil(() => app.count("role:option") === 1);
  expect(app.shows("role:option[Carrot]")).toBe(true);
  expect(app.shows("role:option[Apple]")).toBe(false);
  await app.press("role:option[Carrot]");
  await app.waitFor("text:Food carrot", { timeout: 3000 });
  expect(app.accessibility("role:combobox[Food]")!.value).toBe("Carrot");
  await app.waitUntil(() => !app.shows("role:option[Carrot]"));
  await app.press("role:button[Clear] >> nth=0");
  await app.waitUntil(() => app.texts("id:food-mirror")[0] === "Food ");

  // Remote search: filterable false keeps every item and reports the query.
  await app.press("id:cb-remote-input");
  await app.waitFor("role:option[Gamma]", { timeout: 3000 });
  await app.type("id:cb-remote-input", "al");
  await app.waitFor("text:Remote al", { timeout: 3000 });
  expect(app.shows("role:option[Gamma]")).toBe(true);
  expect(app.shows("role:option[Alpha]")).toBe(true);
  await app.back();
  await app.waitUntil(() => !app.shows("role:option[Gamma]"));

  // Disabled refuses opening.
  let code = "";
  try {
    await app.press("role:combobox[Locked]");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
});

test("ToneCombobox follows dark scheme", async () => {
  const app = await open("./entries/combobox.tsx", { colorScheme: "light", width: 900, height: 1200 });
  expect(app.viewStyle("id:cb-fw")!.backgroundColor).toBe("#ffffffff");
  await app.press("id:toggle-scheme");
  expect(app.viewStyle("id:cb-fw")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:cb-fw")!.borderColors?.[0]).toBe("#6d6d73ff");
  expect(app.spanStyle("text:Framework *").color).toBe("#fafafaff");
});
