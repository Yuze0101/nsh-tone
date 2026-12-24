import { expect, open, test } from "nsh/test";

test("ToneRadioGroup & ToneRadio render light tokens, sizes and accessibility", async () => {
  const app = await open("./entries/radio-group.tsx", { colorScheme: "light", width: 900, height: 1500 });
  const texts = app.texts().join("|");
  for (const s of ["Plan *", "Choose a plan", "Basic", "Pro", "$12/mo", "Region *", "Pick a region", "Europe", "Orientation", "Card plans", "Starter", "Disabled group", "Standalone", "Checked", "Invalid", "Plan pro", "Free a", "Card pro", "Standalone false"]) {
    expect(texts).toContain(s);
  }
  const pro = app.accessibility("id:rg-plan-pro")!;
  expect(pro.role).toBe("radio");
  expect(pro.checked).toBe("true");
  expect(pro.label).toContain("Pro");
  expect(pro.description).toContain("For growing teams");
  expect(app.accessibility("id:rg-plan-basic")!.checked).toBe("false");
  expect(app.accessibility("id:rg-plan-team")!.disabled).toBe(true);
  expect(app.accessibility("id:rg-o-x")!.checked).toBe("true");
  expect(app.accessibility("id:rg-u-a")!.checked).toBe("true");
  expect(app.accessibility("id:rg-d1")!.disabled).toBe(true);
  expect(app.accessibility("id:r-standalone")!.role).toBe("radio");
  expect(app.accessibility("id:r-standalone")!.checked).toBe("false");
  expect(app.accessibility("id:r-checked")!.checked).toBe("true");
  expect(app.accessibility("id:r-bare")!.label).toBe("Bare radio");
  expect(app.accessibility("id:r-disabled")!.disabled).toBe(true);
  expect(app.enabled("id:rg-plan-team")).toBe(false);
  expect(app.enabled("id:rg-d1")).toBe(false);
  // Indicator tokens via indicator/dot testIDs.
  expect(app.viewStyle("id:rg-plan-pro-indicator")!.borderColors?.[0]).toBe("#09090bff");
  expect(app.viewStyle("id:rg-plan-pro-dot")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:rg-plan-basic-indicator")!.borderColors?.[0]).toBe("#8c8c91ff");
  expect(app.viewStyle("id:rg-plan-basic-dot")!.opacity).toBe(0);
  expect(app.viewStyle("id:r-invalid-indicator")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.viewStyle("id:r-invalid-dot")!.backgroundColor).toBe("#ce2d32ff");
  // Ring sizes sm/md/lg = 14/16/20.
  expect(app.layout("id:r-sm-indicator")!.width).toBe(14);
  expect(app.layout("id:r-md-indicator")!.width).toBe(16);
  expect(app.layout("id:r-lg-indicator")!.width).toBe(20);
  // Cards: selected uses accent border + subtle fill; unselected uses border.
  expect(app.viewStyle("id:rg-card-pro")!.borderColors?.[0]).toBe("#09090bff");
  expect(app.viewStyle("id:rg-card-pro")!.backgroundColor).toBe("#f4f4f5ff");
  expect(app.viewStyle("id:rg-card-basic")!.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:rg-card-basic")!.backgroundColor).toBe("#ffffffff");
  expect(app.spanStyle("text:Plan *").color).toBe("#09090bff");
  expect(app.spanStyle("text:Pick a region").color).toBe("#bf2328ff");
});

test("ToneRadioGroup & ToneRadio selection interactions", async () => {
  const app = await open("./entries/radio-group.tsx", { colorScheme: "light", width: 900, height: 1500 });
  await app.press("id:rg-plan-basic");
  await app.waitFor("text:Plan basic", { timeout: 3000 });
  expect(app.accessibility("id:rg-plan-basic")!.checked).toBe("true");
  expect(app.accessibility("id:rg-plan-pro")!.checked).toBe("false");
  expect(app.viewStyle("id:rg-plan-basic-dot")!.backgroundColor).toBe("#09090bff");
  await app.press("id:rg-plan-pro");
  await app.waitFor("text:Plan pro", { timeout: 3000 });

  await app.press("id:rg-u-b");
  await app.waitFor("text:Free b", { timeout: 3000 });
  expect(app.accessibility("id:rg-u-b")!.checked).toBe("true");
  expect(app.accessibility("id:rg-u-a")!.checked).toBe("false");
  await app.press("id:rg-u-b");
  expect(app.accessibility("id:rg-u-b")!.checked).toBe("true");

  await app.press("id:rg-card-basic");
  await app.waitFor("text:Card basic", { timeout: 3000 });
  expect(app.viewStyle("id:rg-card-basic")!.borderColors?.[0]).toBe("#09090bff");

  await app.press("id:r-standalone");
  await app.waitFor("text:Standalone true", { timeout: 3000 });
  expect(app.accessibility("id:r-standalone")!.checked).toBe("true");

  for (const id of ["rg-plan-team", "rg-card-team", "rg-d1", "r-disabled"]) {
    let code = "";
    try {
      await app.press(`id:${id}`);
    } catch (e) {
      code = String((e as { code?: string }).code ?? e);
    }
    expect(code).toBe("ERR_NSH_TEST_DISABLED");
  }
});

test("ToneRadioGroup & ToneRadio follow dark scheme", async () => {
  const app = await open("./entries/radio-group.tsx", { colorScheme: "light", width: 900, height: 1500 });
  expect(app.viewStyle("id:rg-plan-pro-indicator")!.borderColors?.[0]).toBe("#09090bff");
  await app.press("id:toggle-scheme");
  expect(app.viewStyle("id:rg-plan-pro-indicator")!.borderColors?.[0]).toBe("#fafafaff");
  expect(app.viewStyle("id:rg-plan-pro-dot")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:rg-plan-basic-indicator")!.borderColors?.[0]).toBe("#6d6d73ff");
  expect(app.viewStyle("id:rg-card-pro")!.borderColors?.[0]).toBe("#fafafaff");
  expect(app.viewStyle("id:rg-card-pro")!.backgroundColor).toBe("#fafafa1a");
  expect(app.viewStyle("id:rg-card-basic")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:rg-card-basic")!.backgroundColor).toBe("#171719ff");
  expect(app.spanStyle("text:Plan *").color).toBe("#fafafaff");
});
