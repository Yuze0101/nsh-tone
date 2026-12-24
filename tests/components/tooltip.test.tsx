import { expect, open, test } from "nsh/test";

test("ToneTooltip shows a bubble on hover with Tone tokens and placement", async () => {
  const app = await open("./entries/tooltip.tsx", { colorScheme: "light", width: 700, height: 500, platform: "linux" });
  await app.waitFor("text:Copy", { timeout: 3000 });
  expect(app.shows("text:Copy link")).toBe(false);

  // Top placement (default), label + shortcut.
  await app.hover("id:tip-copy-btn");
  await app.waitFor("id:tip-copy", { timeout: 3000 });
  expect(app.texts().join("|")).toContain("Copy link");
  expect(app.texts().join("|")).toContain("⌘C");
  const bubble = app.viewStyle("id:tip-copy")!;
  expect(bubble.backgroundColor).toBe("#ffffffff");
  expect(bubble.borderColors?.[0]).toBe("#e8e8ebff");
  expect(bubble.cornerRadii).toEqual([6, 6, 6, 6]);
  const triggerBox = app.layout("id:tip-copy-btn")!;
  const bubbleBox = app.layout("id:tip-copy")!;
  expect(bubbleBox.y + bubbleBox.height).toBeLessThanOrEqual(triggerBox.y);
  expect(app.shows("id:tip-copy-trigger")).toBe(true);

  // Bottom placement with offset 10.
  await app.hover("id:tip-del-btn");
  await app.waitFor("text:Delete forever", { timeout: 3000 });
  const delTrigger = app.layout("id:tip-del-btn")!;
  const delBubble = app.layout("id:tip-del")!;
  expect(delBubble.y).toBeGreaterThanOrEqual(delTrigger.y + delTrigger.height + 10);

  // Rich custom content.
  await app.hover("id:tip-rich-btn");
  await app.waitFor("text:Shipped yesterday", { timeout: 3000 });
  expect(app.texts().join("|")).toContain("Arriving Friday");

  // Disabled never shows on hover.
  await app.hover("id:tip-off-btn");
  await app.wait(250);
  expect(app.shows("text:Never shown")).toBe(false);
});

test("ToneTooltip follows focus and controlled open state", async () => {
  const app = await open("./entries/tooltip.tsx", { colorScheme: "light", width: 700, height: 500, platform: "linux" });
  await app.waitFor("text:Copy", { timeout: 3000 });

  // Keyboard focus shows the tooltip at once; moving focus switches it.
  await app.keyboard.press("tab");
  await app.waitFor("text:Copy link", { timeout: 3000 });
  await app.keyboard.press("tab");
  await app.waitFor("text:Delete forever", { timeout: 3000 });
  await app.waitUntil(() => !app.shows("text:Copy link"));

  // Controlled: the app can pin it open without a pointer.
  await app.press("id:toggle-pin");
  await app.waitFor("text:Pinned hint", { timeout: 3000 });
  await app.waitFor("text:Log: pin toggle true", { timeout: 3000 });
  await app.press("id:toggle-pin");
  await app.waitUntil(() => !app.shows("text:Pinned hint"));
  await app.waitFor("text:Log: pin toggle false", { timeout: 3000 });

  // Controlled hover reports open/close with reason hover.
  await app.hover("id:tip-pin-btn");
  await app.waitFor("text:Log: pin true hover", { timeout: 3000 });
  await app.hover("id:root-title");
  await app.waitUntil(() => !app.shows("text:Pinned hint"));
  await app.waitFor("text:Log: pin false hover", { timeout: 3000 });
});

test("ToneTooltip recolours when the scheme toggles", async () => {
  const app = await open("./entries/tooltip.tsx", { colorScheme: "light", width: 700, height: 500, platform: "linux" });
  await app.waitFor("text:Copy", { timeout: 3000 });
  await app.hover("id:tip-copy-btn");
  await app.waitFor("id:tip-copy", { timeout: 3000 });
  expect(app.viewStyle("id:tip-copy")!.backgroundColor).toBe("#ffffffff");
  expect(app.spanStyle("text:Copy link").color).toBe("#09090bff");
  await app.hover("id:root-title");
  await app.waitUntil(() => !app.shows("id:tip-copy"));
  await app.press("id:toggle-scheme");
  await app.hover("id:tip-copy-btn");
  await app.waitFor("id:tip-copy", { timeout: 3000 });
  expect(app.viewStyle("id:tip-copy")!.backgroundColor).toBe("#1d1d20ff");
  expect(app.viewStyle("id:tip-copy")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("text:Copy link").color).toBe("#fafafaff");
});
