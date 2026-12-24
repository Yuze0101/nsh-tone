import { expect, open, test } from "nsh/test";

test("ToneSwitch light render, a11y, sizes and look tokens", async () => {
  const app = await open("./entries/switch.tsx", { colorScheme: "light", width: 900, height: 800 });
  const texts = app.texts().join("|");
  for (const s of ["Notifications", "Email and push", "Auto save", "Primary tone", "Locked", "Invalid *", "Label first", "Small", "Medium", "Large", "On true", "Auto false"]) {
    expect(texts).toContain(s);
  }
  const acc = app.accessibility("id:sw-controlled")!;
  expect(acc.role).toBe("switch");
  expect(acc.checked).toBe("true");
  expect(acc.label).toContain("Notifications");
  expect(acc.description).toContain("Email and push");
  expect(app.accessibility("id:sw-auto")!.checked).toBe("false");
  expect(app.accessibility("id:sw-bare")!.label).toBe("Bare switch");
  expect(app.accessibility("id:sw-disabled")!.disabled).toBe(true);
  expect(app.enabled("id:sw-disabled")).toBe(false);
  // Track sizes sm 34x18, md 40x22, lg 48x26.
  expect(app.layout("id:pv-track-sm")).toMatchObject({ width: 34, height: 18 });
  expect(app.layout("id:pv-track-accent")).toMatchObject({ width: 40, height: 22 });
  expect(app.layout("id:pv-track-lg")).toMatchObject({ width: 48, height: 26 });
  expect(app.viewStyle("id:pv-track-accent")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:pv-track-off")!.backgroundColor).toBe("#89898eff");
  expect(app.viewStyle("id:pv-track-primary")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:pv-track-accent")!.cornerRadii).toEqual([11, 11, 11, 11]);
  expect(app.viewStyle("id:pv-thumb-on")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:pv-thumb-off")!.backgroundColor).toBe("#ffffffff");
  expect(app.spanStyle("text:Notifications").color).toBe("#09090bff");
  expect(app.spanStyle("text:Email and push").color).toBe("#505056ff");
  expect(app.spanStyle("text:Locked").color).toBe("#a1a1aaff");
  // Accent tone follows the accent preset while primary stays ink.
  await app.press("id:cycle-accent");
  expect(app.viewStyle("id:pv-track-accent")!.backgroundColor).toBe("#006fcaff");
  expect(app.viewStyle("id:pv-track-primary")!.backgroundColor).toBe("#09090bff");
});

test("ToneSwitch toggles controlled/uncontrolled and refuses when disabled", async () => {
  const app = await open("./entries/switch.tsx", { colorScheme: "light", width: 900, height: 800 });
  await app.press("id:sw-controlled");
  await app.waitFor("text:On false", { timeout: 3000 });
  expect(app.accessibility("id:sw-controlled")!.checked).toBe("false");
  await app.press("id:sw-controlled");
  await app.waitFor("text:On true", { timeout: 3000 });
  expect(app.accessibility("id:sw-controlled")!.checked).toBe("true");

  await app.press("id:sw-auto");
  await app.waitFor("text:Auto true", { timeout: 3000 });
  expect(app.accessibility("id:sw-auto")!.checked).toBe("true");
  await app.press("id:sw-auto");
  await app.waitFor("text:Auto false", { timeout: 3000 });
  expect(app.accessibility("id:sw-auto")!.checked).toBe("false");

  let code = "";
  try {
    await app.press("id:sw-disabled");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
});

test("ToneSwitch follows dark scheme", async () => {
  const app = await open("./entries/switch.tsx", { colorScheme: "light", width: 900, height: 800 });
  expect(app.viewStyle("id:pv-track-off")!.backgroundColor).toBe("#89898eff");
  await app.press("id:toggle-scheme");
  expect(app.viewStyle("id:pv-track-off")!.backgroundColor).toBe("#707076ff");
  expect(app.viewStyle("id:pv-track-accent")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:pv-thumb-on")!.backgroundColor).toBe("#0a0a0bff");
  expect(app.viewStyle("id:pv-thumb-off")!.backgroundColor).toBe("#ffffffff");
  expect(app.spanStyle("text:Notifications").color).toBe("#fafafaff");
  expect(app.spanStyle("text:Email and push").color).toBe("#b4b4baff");
});
