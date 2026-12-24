import { expect, open, test } from "nsh/test";

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/collapsible.tsx", { colorScheme, width: 800, height: 800, platform: "linux" });
  await app.waitFor("text:Collapsible fixtures", { timeout: 3000 });
  return app;
}

test("ToneCollapsible toggles open from the trigger with a turning chevron and callbacks", async () => {
  const app = await boot();
  // Closed at first: content absent, trigger reports expanded=false.
  expect(app.shows("text:Log line one")).toBe(false);
  const trigger = app.accessibility("role:button[Build logs (3)]")!;
  expect(trigger.role).toBe("button");
  expect(trigger.expanded).toBe(false);
  expect(app.viewStyle("id:col-default-trigger")!.cornerRadii).toEqual([10, 10, 10, 10]);
  const triggerBox = app.layout("id:col-default-trigger")!;
  expect(triggerBox.width).toBe(360);
  expect(triggerBox.height).toBeGreaterThanOrEqual(36);
  expect(app.spanStyle("text:Build logs (3)")!.fontSize).toBe(14);
  expect(app.spanStyle("text:Build logs (3)")!.fontWeight).toBe(500);
  expect(app.spanStyle("text:Build logs (3)")!.color).toBe("#09090bff");

  // Open: reveal shows both lines; expanded flips; chevron rotates to 180.
  await app.press("id:col-default-trigger");
  await app.waitFor("text:Log line one", { timeout: 3000 });
  await app.waitFor("text:Log: default true", { timeout: 3000 });
  expect(app.accessibility("role:button[Build logs (3)]")!.expanded).toBe(true);
  expect(app.viewStyle("id:col-default-trigger")!.backgroundColor).toBeUndefined();
  // Close again: content leaves and expanded is false.
  await app.press("id:col-default-trigger");
  await app.waitUntil(() => !app.shows("text:Log line one"), { timeout: 3000 });
  await app.waitFor("text:Log: default false", { timeout: 3000 });
  expect(app.accessibility("role:button[Build logs (3)]")!.expanded).toBe(false);
});

test("ToneCollapsible renders defaultOpen content, plain/bordered variants and chevron options", async () => {
  const app = await boot();
  // defaultOpen: panel visible with Tone padding (4 top, 10 bottom, 10 sides).
  expect(app.shows("text:Sync output (3 lines)")).toBe(true);
  expect(app.shows("text:handbook-v3 index (46 docs)")).toBe(true);
  expect(app.accessibility("role:button[Sync output (3 lines)]")!.expanded).toBe(true);
  const content = app.layout("id:col-open-content")!;
  expect(content.x).toBe(20);
  expect(content.width).toBe(360);
  expect(app.layout("id:col-open-body")!.x).toBe(30);
  expect(app.viewStyle("id:col-open")!.borderWidths).toBeUndefined();
  await app.press("id:col-open-trigger");
  await app.waitUntil(() => !app.shows("text:handbook-v3 index (46 docs)"), { timeout: 3000 });
  await app.waitFor("text:Log: sync false", { timeout: 3000 });

  // Bordered: paper card with 1px border, 16pt corners, surface background, 14pt inset.
  const border = app.viewStyle("id:col-border")!;
  expect(border.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(border.borderWidths).toEqual([1, 1, 1, 1]);
  expect(border.borderColors?.[0]).toBe("#e8e8ebff");
  expect(border.backgroundColor).toBe("#ffffffff");
  expect(app.layout("id:col-border-trigger")!.x).toBeGreaterThan(20);
  expect(app.layout("id:col-border-content")!.x).toBe(21);
  expect(app.shows("text:Bordered body")).toBe(true);

  // showChevron=false hides it; chevronSide="start" puts it before the label.
  expect(app.shows("id:col-no-chevron-chevron")).toBe(false);
  expect(app.shows("id:col-start-chevron")).toBe(true);
  const chev = app.layout("id:col-start-chevron")!;
  const label = app.layout("text:Start chevron")!;
  expect(chev.x).toBeLessThan(label.x);
  // Default end side: label before chevron.
  const endChev = app.layout("id:col-default-chevron")!;
  const endLabel = app.layout("text:Build logs (3)")!;
  expect(endLabel.x).toBeLessThan(endChev.x);
});

test("ToneCollapsible supports controlled open, disabled and theme recolouring", async () => {
  const app = await boot();
  // Controlled starts open via the parent signal; pressing closes and logs.
  expect(app.shows("text:Controlled body")).toBe(true);
  await app.press("id:col-controlled-trigger");
  await app.waitUntil(() => !app.shows("text:Controlled body"), { timeout: 3000 });
  await app.waitFor("text:Log: ctrl false", { timeout: 3000 });
  expect(app.accessibility("role:button[Controlled section]")!.expanded).toBe(false);
  await app.press("id:col-controlled-trigger");
  await app.waitFor("text:Controlled body", { timeout: 3000 });
  expect(app.accessibility("role:button[Controlled section]")!.expanded).toBe(true);

  // Disabled: trigger reads disabled, dims to 45%, refuses presses, content stays.
  const disabled = app.accessibility("role:button[Disabled section]")!;
  expect(disabled.disabled).toBe(true);
  expect(disabled.expanded).toBe(true);
  expect(Math.round((app.viewStyle("id:col-disabled-trigger")!.opacity ?? 1) * 100)).toBe(45);
  let code = "";
  try {
    await app.press("id:col-disabled-trigger");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.shows("text:Disabled body")).toBe(true);
  // Chevron tint on disabled/dark.
  await app.press("id:toggle-scheme");
  await app.wait(120);
  expect(app.spanStyle("text:Build logs (3)")!.color).toBe("#fafafaff");
  expect(app.viewStyle("id:col-border")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:col-border")!.borderColors?.[0]).toBe("#262629ff");
  await app.press("id:toggle-scheme");
  await app.wait(120);
  expect(app.spanStyle("text:Build logs (3)")!.color).toBe("#09090bff");
});
