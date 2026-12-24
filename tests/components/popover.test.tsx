import { expect, open, test } from "nsh/test";

test("TonePopover renders a card anchored to its trigger in light", async () => {
  const app = await open("./entries/popover.tsx", { colorScheme: "light", width: 900, height: 900 });
  await app.waitFor("text:Open card", { timeout: 3000 });
  expect(app.shows("id:pop-basic")).toBe(false);
  await app.press("id:pop-basic-trigger");
  await app.waitFor("id:pop-basic", { timeout: 3000 });
  for (const s of ["Dimensions", "Set the layout constraints", "Width 100%", "Height Auto", "Done"]) {
    expect(app.texts().join("|")).toContain(s);
  }
  const trigger = app.accessibility("role:button[Open card]")!;
  expect(trigger.expanded).toBe(true);
  const card = app.viewStyle("id:pop-basic")!;
  expect(card.backgroundColor).toBe("#ffffffff");
  expect(card.borderColors?.[0]).toBe("#e8e8ebff");
  expect(card.cornerRadii).toEqual([10, 10, 10, 10]);
  const triggerBox = app.layout("id:pop-basic-trigger")!;
  const cardBox = app.layout("id:pop-basic")!;
  expect(cardBox.y).toBeGreaterThanOrEqual(triggerBox.y + triggerBox.height);
  expect(cardBox.x).toBeGreaterThanOrEqual(0);
  expect(cardBox.x + cardBox.width).toBeLessThanOrEqual(900);
  expect(app.texts("id:log")[0]).toBe("Log: basic true triggerPress");
  // Footer action closes the controlled popover.
  await app.press("id:pop-basic-done");
  await app.waitUntil(() => !app.shows("id:pop-basic"));
  await app.waitFor("text:Log: done", { timeout: 3000 });
  expect(app.accessibility("role:button[Open card]")!.expanded).toBe(false);
});

test("TonePopover closes on Escape, outside press and its close button; places on request", async () => {
  const app = await open("./entries/popover.tsx", { colorScheme: "light", width: 900, height: 900, platform: "linux" });
  await app.waitFor("text:Open card", { timeout: 3000 });

  // Escape cancels the controlled card.
  await app.press("id:pop-basic-trigger");
  await app.waitFor("id:pop-basic", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:pop-basic"));
  await app.waitFor("text:Log: basic false cancel", { timeout: 3000 });
  expect(app.texts("id:cancels")[0]).toBe("Cancels: 1");

  // Uncontrolled popover closes on an outside press (which also reaches the button on desktop).
  await app.press("id:pop-plain-trigger");
  await app.waitFor("text:Plain popover body", { timeout: 3000 });
  expect(app.accessibility("role:button[Plain popover]")!.expanded).toBe(true);
  await app.press("id:outside");
  await app.waitUntil(() => !app.shows("text:Plain popover body"));
  await app.waitFor("text:Log: plain false pressOutside", { timeout: 3000 });
  expect(app.texts("id:outside-presses")[0]).toBe("Outside: 1");

  // Close button closes an uncontrolled popover and reports reason cancel.
  await app.press("id:pop-close-trigger");
  await app.waitFor("id:pop-close", { timeout: 3000 });
  for (const s of ["Notifications", "Manage alerts", "All caught up"]) {
    expect(app.texts().join("|")).toContain(s);
  }
  expect(app.shows("role:button[Close]")).toBe(true);
  await app.press("id:pop-close-close");
  await app.waitUntil(() => !app.shows("id:pop-close"));
  await app.waitFor("text:Log: close false cancel", { timeout: 3000 });

  // Requested placement and width: opens to the right of the trigger at 200pt.
  await app.press("id:pop-pos-trigger");
  await app.waitFor("id:pop-pos", { timeout: 3000 });
  await app.waitUntil(() => app.texts("id:position")[0] === "Position: right");
  expect(app.layout("id:pop-pos")!.width).toBe(200);
  const triggerBox = app.layout("id:pop-pos-trigger")!;
  const cardBox = app.layout("id:pop-pos")!;
  expect(cardBox.x).toBeGreaterThanOrEqual(triggerBox.x + triggerBox.width + 12);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:pop-pos"));
  await app.waitFor("text:Log: pos false cancel", { timeout: 3000 });
});

test("TonePopover recolours when the scheme toggles", async () => {
  const app = await open("./entries/popover.tsx", { colorScheme: "light", width: 900, height: 900 });
  await app.waitFor("text:Open card", { timeout: 3000 });
  await app.press("id:pop-basic-trigger");
  await app.waitFor("id:pop-basic", { timeout: 3000 });
  expect(app.viewStyle("id:pop-basic")!.backgroundColor).toBe("#ffffffff");
  expect(app.spanStyle("text:Dimensions").color).toBe("#09090bff");
  await app.press("id:pop-basic-done");
  await app.waitUntil(() => !app.shows("id:pop-basic"));
  await app.press("id:toggle-scheme");
  await app.press("id:pop-basic-trigger");
  await app.waitFor("id:pop-basic", { timeout: 3000 });
  expect(app.viewStyle("id:pop-basic")!.backgroundColor).toBe("#1d1d20ff");
  expect(app.viewStyle("id:pop-basic")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("text:Dimensions").color).toBe("#fafafaff");
});
