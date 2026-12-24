import { expect, open, test } from "nsh/test";

const sleep = (ms = 200) => new Promise((r) => setTimeout(r, ms));

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/hover-card.tsx", {
    colorScheme,
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.waitFor("text:Hover card fixtures", { timeout: 3000 });
  return app;
}

function textOf(app: any, id: string): string {
  return app.texts(`id:${id}`)[0] ?? "";
}

test("ToneHoverCard opens a rich profile card on hover, stays in the card and closes on leave", async () => {
  const app = await boot();
  expect(app.shows("text:Mira Chen")).toBe(false);

  await app.hover("id:hc-profile-trigger");
  await app.waitFor("id:hc-profile", { timeout: 3000 });
  for (const s of ["MC", "Mira Chen", "Design lead · Platform", "Shanghai · 16:42 local", "1204 Followers", "Follow", "Message"]) {
    expect(app.texts().join("|")).toContain(s);
  }
  expect(textOf(app, "hc-log")).toContain("profile:true:hover");

  // Card: 256pt wide, 16pt corners, paper surface, hairline edge, 16pt padding, shadow.
  const card = app.layout("id:hc-profile")!;
  expect(card.width).toBe(256);
  const cardStyle = app.viewStyle("id:hc-profile")!;
  expect(cardStyle.backgroundColor).toBe("#ffffffff");
  expect(cardStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(cardStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(cardStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(cardStyle.boxShadow!.length).toBeGreaterThanOrEqual(1);

  // Placement: default bottom, align start, offset 6 from the trigger.
  const trigger = app.layout("id:hc-profile-trigger")!;
  expect(card.x).toBe(trigger.x);
  expect(card.y).toBe(trigger.y + trigger.height + 6);

  // Avatar tile and profile typography.
  const avatar = app.layout("id:hc-avatar")!;
  expect(avatar.width).toBe(40);
  expect(avatar.height).toBe(40);
  const avatarStyle = app.viewStyle("id:hc-avatar")!;
  expect(avatarStyle.backgroundColor).toBe("#fafafaff");
  expect(avatarStyle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(avatarStyle.cornerRadii).toEqual([20, 20, 20, 20]);
  const name = app.spanStyle("text:Mira Chen")!;
  expect(name.fontSize).toBe(15);
  expect(name.fontWeight).toBe(600);
  expect(name.color).toBe("#09090bff");
  const role = app.spanStyle("text:Design lead · Platform")!;
  expect(role.fontSize).toBe(12);
  expect(role.color).toBe("#505056ff");
  expect(app.spanStyle("text:Shapes the components teams build on. Ask about motion and type.")!.fontSize).toBe(13);
  expect(app.layout("id:hc-profile-body")!.height).toBeLessThanOrEqual(360);

  // Moving into the card keeps it open and its buttons work.
  await app.hover("id:hc-name");
  await app.wait(180);
  expect(app.shows("id:hc-profile")).toBe(true);
  await app.press("id:hc-follow");
  await app.waitFor("text:follows:1", { timeout: 3000 });
  expect(app.texts().join("|")).toContain("1205 Followers");
  expect(textOf(app, "hc-log")).toContain("followed");
  expect(textOf(app, "hc-follow")).toBe("Following");
  await app.press("id:hc-message");
  await app.waitUntil(() => textOf(app, "hc-log").includes("message"), { timeout: 3000 });
  expect(textOf(app, "hc-log")).toContain("message");

  // Leaving closes after closeDelay and reports the hover reason.
  await app.hover("id:root-title");
  await app.waitUntil(() => !app.shows("id:hc-profile"), { timeout: 3000 });
  expect(textOf(app, "hc-log")).toContain("profile:false:hover");
});

test("ToneHoverCard respects open/close delays, Escape, outside press and top/end placement", async () => {
  const app = await boot();

  // Open delay: not shown while the pointer has rested less than 280 ms.
  await app.hover("id:hc-slow-trigger");
  await app.wait(100);
  expect(app.shows("id:hc-slow")).toBe(false);
  await app.waitFor("id:hc-slow", { timeout: 3000 });
  expect(app.layout("id:hc-slow")!.width).toBe(220);
  expect(textOf(app, "hc-slow-log")).toContain("true:hover");

  // Close delay: still there 80 ms after leaving, gone after 180 ms.
  await app.hover("id:root-title");
  await app.wait(80);
  expect(app.shows("id:hc-slow")).toBe(true);
  await app.waitUntil(() => !app.shows("id:hc-slow"), { timeout: 3000 });
  expect(textOf(app, "hc-slow-log")).toContain("false:hover");

  // Move away so the pointer re-enters the trigger from outside.
  await app.hover("id:root-title");
  await app.wait(60);
  // Escape closes at once with reason cancel.
  await app.hover("id:hc-slow-trigger");
  await app.waitFor("id:hc-slow", { timeout: 3000 });
  await app.keyboard.press("Escape");
  await app.waitUntil(() => !app.shows("id:hc-slow"), { timeout: 3000 });
  expect(textOf(app, "hc-slow-log")).toContain("false:cancel");

  // A press outside closes with pressOutside and still reaches the pressed control.
  await app.hover("id:root-title");
  await app.wait(60);
  await app.hover("id:hc-slow-trigger");
  await app.waitFor("id:hc-slow", { timeout: 3000 });
  await app.press("id:hc-scheme");
  await app.waitUntil(() => !app.shows("id:hc-slow"), { timeout: 3000 });
  expect(textOf(app, "hc-slow-log")).toContain("false:pressOutside");

  // Top placement with end alignment and a 10pt offset goes above the trigger.
  await app.hover("id:hc-top-trigger");
  await app.waitFor("id:hc-top", { timeout: 3000 });
  const topTrigger = app.layout("id:hc-top-trigger")!;
  const topCard = app.layout("id:hc-top")!;
  expect(topCard.width).toBe(220);
  expect(topCard.x + topCard.width).toBe(topTrigger.x + topTrigger.width);
  expect(topTrigger.y - (topCard.y + topCard.height)).toBe(10);
  expect(textOf(app, "hc-top-log")).toContain("true:hover");
  await app.hover("id:root-title");
  await app.waitUntil(() => !app.shows("id:hc-top"), { timeout: 3000 });
});

test("ToneHoverCard caps long bodies in a scroll area and supports controlled pinning", async () => {
  const app = await boot();

  await app.hover("id:hc-long-trigger");
  await app.waitFor("id:hc-long", { timeout: 3000 });
  const body = app.layout("id:hc-long-body")!;
  expect(body.height).toBeLessThanOrEqual(160);
  expect(app.layout("id:hc-long")!.height).toBeLessThanOrEqual(196);
  const rowBefore = app.layout("id:hc-row-1")!.y;
  await app.wheel("id:hc-long-body", { y: 120 });
  await app.wait(120);
  const rowAfter = app.layout("id:hc-row-1")!.y;
  expect(rowAfter).toBeLessThan(rowBefore);
  await app.hover("id:root-title");
  await app.waitUntil(() => !app.shows("id:hc-long"), { timeout: 3000 });
  expect(textOf(app, "hc-long-log")).toContain("false:hover");

  // Controlled pin: the app keeps it open without a pointer, and closes it itself.
  await app.press("id:hc-pin-toggle");
  await app.waitFor("id:hc-pin", { timeout: 3000 });
  expect(textOf(app, "hc-pin-text")).toBe("Pinned preview");
  expect(app.layout("id:hc-pin")!.width).toBe(220);
  expect(app.layout("id:hc-pin-body")!.height).toBeLessThanOrEqual(360);
  expect(textOf(app, "hc-pin-log")).toContain("toggle:true");
  await app.hover("id:root-title");
  await app.wait(160);
  expect(app.shows("id:hc-pin")).toBe(true);
  await app.press("id:hc-pin-close");
  await app.waitUntil(() => !app.shows("id:hc-pin"), { timeout: 3000 });
  expect(textOf(app, "hc-pin-log")).toContain("app-close");

  // Hovering a controlled trigger follows onOpenChange; Escape asks to close it.
  await app.hover("id:root-title");
  await app.wait(60);
  await app.hover("id:hc-pin-trigger");
  await app.waitFor("id:hc-pin", { timeout: 3000 });
  expect(textOf(app, "hc-pin-log")).toContain("true:hover");
  await app.keyboard.press("Escape");
  await app.waitUntil(() => !app.shows("id:hc-pin"), { timeout: 3000 });
  expect(textOf(app, "hc-pin-log")).toContain("false:cancel");
});

test("ToneHoverCard reports trigger presses and recolours across light and dark schemes", async () => {
  const app = await boot();
  await app.press("id:hc-profile-trigger");
  await app.waitFor("text:events:press", { timeout: 3000 });
  // Move away so a hover opening cannot linger over the next steps.
  await app.hover("id:root-title");
  if (app.shows("id:hc-profile")) {
    await app.keyboard.press("Escape");
    await app.waitUntil(() => !app.shows("id:hc-profile"), { timeout: 3000 });
  }

  await app.press("id:hc-scheme");
  await app.wait(120);
  await app.hover("id:root-title");
  await app.wait(60);
  await app.hover("id:hc-profile-trigger");
  await app.waitFor("id:hc-profile", { timeout: 3000 });
  expect(app.viewStyle("id:hc-profile")!.backgroundColor).toBe("#1d1d20ff");
  expect(app.viewStyle("id:hc-profile")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("text:Mira Chen")!.color).toBe("#fafafaff");
  expect(app.spanStyle("text:Design lead · Platform")!.color).toBe("#b4b4baff");
  expect(app.viewStyle("id:hc-avatar")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:hc-avatar")!.borderColors?.[0]).toBe("#262629ff");

  await app.hover("id:root-title");
  await app.waitUntil(() => !app.shows("id:hc-profile"), { timeout: 3000 });
  await app.press("id:hc-scheme");
  await app.wait(120);
  await app.hover("id:root-title");
  await app.wait(60);
  await app.hover("id:hc-profile-trigger");
  await app.waitFor("id:hc-profile", { timeout: 3000 });
  expect(app.viewStyle("id:hc-profile")!.backgroundColor).toBe("#ffffffff");
  expect(app.spanStyle("text:Mira Chen")!.color).toBe("#09090bff");
  expect(app.viewStyle("id:hc-avatar")!.backgroundColor).toBe("#fafafaff");
});
