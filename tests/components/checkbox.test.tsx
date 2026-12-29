import { expect, open, test } from "nsh/test";

test("ToneCheckbox light states, labels, indicator tokens and sizes", async () => {
  const app = await open("./entries/checkbox.tsx", { colorScheme: "light", width: 900, height: 700 });
  const texts = app.texts().join("|");
  for (const s of ["Notifications", "Email and push", "Mixed selection", "Auto save", "Terms *", "Must accept", "Locked", "Small", "Medium", "Large", "Checked true", "Mixed indeterminate", "Auto false"]) {
    expect(texts).toContain(s);
  }
  const acc = app.accessibility("id:cb-controlled")!;
  expect(acc.role).toBe("checkbox");
  expect(acc.checked).toBe("true");
  expect(acc.label ?? acc.name).toContain("Notifications");
  expect(acc.description).toContain("Email and push");
  expect(app.accessibility("id:cb-mixed")!.checked).toBe("mixed");
  expect(app.accessibility("id:cb-uncontrolled")!.checked).toBe("false");
  expect(app.accessibility("id:cb-bare")!.label).toBe("Select row");
  expect(app.accessibility("id:cb-disabled")!.disabled).toBe(true);
  expect(app.enabled("id:cb-disabled")).toBe(false);
  expect(app.spanStyle("text:Notifications").color).toBe("#09090bff");
  expect(app.spanStyle("text:Email and push").color).toBe("#4c4c52ff");
  expect(app.spanStyle("text:Locked").color).toBe("#a1a1aaff");
  // Indicator tokens via look previews.
  expect(app.viewStyle("id:ind-accent")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:ind-invalid")!.backgroundColor).toBe("#ce2d32ff");
  expect(app.viewStyle("id:ind-unchecked")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:ind-unchecked")!.borderColors?.[0]).toBe("#8c8c91ff");
  expect(app.layout("id:ind-sm")!.width).toBe(14);
  expect(app.layout("id:ind-unchecked")!.width).toBe(16);
  expect(app.layout("id:ind-lg")!.width).toBe(20);
  // Touch rows are 44pt tall.
  expect(app.layout("id:cb-controlled")!.height).toBeGreaterThanOrEqual(44);
  expect(app.enabled("id:cb-invalid")).toBe(true);
});

test("ToneCheckbox presses toggle controlled, indeterminate and uncontrolled states", async () => {
  const app = await open("./entries/checkbox.tsx", { colorScheme: "light", width: 900, height: 700 });
  await app.press("id:cb-controlled");
  await app.waitFor("text:Checked false", { timeout: 3000 });
  expect(app.accessibility("id:cb-controlled")!.checked).toBe("false");
  await app.press("id:cb-controlled");
  await app.waitFor("text:Checked true", { timeout: 3000 });

  await app.press("id:cb-mixed");
  await app.waitFor("text:Mixed true", { timeout: 3000 });
  expect(app.accessibility("id:cb-mixed")!.checked).toBe("true");

  await app.press("id:cb-uncontrolled");
  await app.waitFor("text:Auto true", { timeout: 3000 });
  expect(app.accessibility("id:cb-uncontrolled")!.checked).toBe("true");
  await app.press("id:cb-uncontrolled");
  await app.waitFor("text:Auto false", { timeout: 3000 });

  let code = "";
  try {
    await app.press("id:cb-disabled");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
});

test("ToneCheckbox follows dark scheme", async () => {
  const app = await open("./entries/checkbox.tsx", { colorScheme: "light", width: 900, height: 700 });
  expect(app.viewStyle("id:ind-accent")!.backgroundColor).toBe("#09090bff");
  await app.press("id:toggle-scheme");
  expect(app.viewStyle("id:ind-accent")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:ind-invalid")!.backgroundColor).toBe("#c6292eff");
  expect(app.viewStyle("id:ind-unchecked")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:ind-unchecked")!.borderColors?.[0]).toBe("#6d6d73ff");
  expect(app.spanStyle("text:Notifications").color).toBe("#fafafaff");
  expect(app.spanStyle("text:Email and push").color).toBe("#b4b4baff");
});
