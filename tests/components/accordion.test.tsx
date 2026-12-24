import { expect, open, test } from "nsh/test";

test("ToneAccordion opens one section at a time with turning chevrons and callbacks", async () => {
  const app = await open("./entries/accordion.tsx", { colorScheme: "light", width: 800, height: 900, platform: "linux" });
  await app.waitFor("text:Design tokens", { timeout: 3000 });
  expect(app.texts().join("|")).toContain("Tokens body");
  expect(app.shows("text:Motion body")).toBe(false);
  expect(app.accessibility("role:button[Design tokens]")!.expanded).toBe(true);
  expect(app.accessibility("role:button[Motion physics]")!.expanded).toBe(false);
  expect(app.accessibility("role:button[Locked section]")!.disabled).toBe(true);

  const trigger = app.viewStyle("id:acc-single-trigger-tokens")!;
  expect(trigger.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.layout("id:acc-single-trigger-tokens")!.height).toBeGreaterThanOrEqual(36);
  expect(app.spanStyle("text:Design tokens").color).toBe("#09090bff");
  expect(app.spanStyle("text:Design tokens").fontWeight).toBe(500);

  // Opening the second section closes the first in single mode.
  await app.press("id:acc-single-trigger-motion");
  await app.waitFor("text:Motion body", { timeout: 3000 });
  await app.waitUntil(() => !app.shows("text:Tokens body"), { timeout: 3000 });
  expect(app.accessibility("role:button[Motion physics]")!.expanded).toBe(true);
  expect(app.accessibility("role:button[Design tokens]")!.expanded).toBe(false);
  await app.waitFor("text:Log: motion", { timeout: 3000 });
  await app.waitFor("text:Changed: motion", { timeout: 3000 });

  // Pressing the open section closes it (collapsible default).
  await app.press("id:acc-single-trigger-motion");
  await app.waitUntil(() => !app.shows("text:Motion body"), { timeout: 3000 });
  await app.waitFor("text:Log: ", { timeout: 3000 });

  // Disabled row refuses presses.
  let code = "";
  try {
    await app.press("id:acc-single-trigger-locked");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
});

test("ToneAccordion supports multiple open sections and a non-collapsible single section", async () => {
  const app = await open("./entries/accordion.tsx", { colorScheme: "light", width: 800, height: 900, platform: "linux" });
  await app.waitFor("text:First layer", { timeout: 3000 });
  expect(app.shows("text:One body")).toBe(false);
  await app.press("id:acc-multi-trigger-one");
  await app.waitFor("text:One body", { timeout: 3000 });
  await app.press("id:acc-multi-trigger-two");
  await app.waitFor("text:Two body", { timeout: 3000 });
  expect(app.shows("text:One body")).toBe(true);
  expect(app.accessibility("role:button[First layer]")!.expanded).toBe(true);
  expect(app.accessibility("role:button[Second layer]")!.expanded).toBe(true);

  // Non-collapsible keeps its open section open.
  expect(app.shows("text:Only body")).toBe(true);
  await app.press("id:acc-keep-trigger-only");
  expect(app.shows("text:Only body")).toBe(true);
  expect(app.accessibility("role:button[Always open]")!.expanded).toBe(true);
});

test("ToneAccordion supports controlled value, root disabled and theme recolouring", async () => {
  const app = await open("./entries/accordion.tsx", { colorScheme: "light", width: 800, height: 900, platform: "linux" });
  await app.waitFor("text:Controlled A", { timeout: 3000 });
  expect(app.shows("text:First body")).toBe(true);
  expect(app.accessibility("role:button[Controlled A]")!.expanded).toBe(true);
  await app.press("id:acc-controlled-trigger-second");
  await app.waitFor("text:Second body", { timeout: 3000 });
  await app.waitFor("text:Log: ctrl second", { timeout: 3000 });
  expect(app.shows("text:First body")).toBe(false);
  expect(app.accessibility("role:button[Controlled B]")!.expanded).toBe(true);

  // Root disabled: trigger dims and refuses.
  expect(app.accessibility("role:button[Off whole]")!.disabled).toBe(true);
  expect(Math.round((app.viewStyle("id:acc-disabled-trigger-x")!.opacity ?? 1) * 100)).toBe(45);
  let code = "";
  try {
    await app.press("id:acc-disabled-trigger-x");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");

  // Light -> dark recolours labels and panels.
  expect(app.spanStyle("text:Controlled A").color).toBe("#09090bff");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.spanStyle("text:Controlled A").color === "#fafafaff", { timeout: 3000 });
  expect(app.spanStyle("text:Controlled A").color).toBe("#fafafaff");
});
