import { expect, open, test } from "nsh/test";

const sleep = (ms = 220) => new Promise((r) => setTimeout(r, ms));

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/drawer.tsx", {
    colorScheme,
    width: 900,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("role:dialog[Welcome drawer]", { timeout: 3000 });
  return app;
}

function textOf(app: any, id: string): string {
  return app.texts(`id:${id}`)[0] ?? "";
}

async function closeDefault(app: any) {
  await app.press("id:dr-default-close");
  await app.waitUntil(() => !app.shows("role:dialog[Welcome drawer]"), { timeout: 2000 });
}

test("ToneDrawer renders an uncontrolled bottom drawer in light with grabber, header, footer and defaults", async () => {
  const app = await boot();
  const texts = app.texts().join("|");
  for (const s of ["Welcome drawer", "Uncontrolled bottom drawer", "Start from the bottom drawer", "Got it"]) {
    expect(texts).toContain(s);
  }
  const dialog = app.accessibility("role:dialog[Welcome drawer]")!;
  expect(dialog.role).toBe("dialog");
  expect(dialog.label).toBe("Welcome drawer");
  expect(dialog.children.map((c: any) => `${c.role}:${c.label}`)).toEqual([
    "adjustable:Drawer handle",
    "button:Close",
    "button:Got it",
  ]);
  expect(app.accessibility("label:Drawer handle")!.role).toBe("adjustable");

  // Bottom-anchored panel: content spans the width inside borders + 16pt padding, footer at the bottom.
  const content = app.layout("id:dr-default-content")!;
  expect(content.x).toBe(17);
  expect(content.width).toBe(866);
  expect(content.y).toBe(765);
  expect(content.height).toBe(74);
  expect(content.y + content.height).toBeLessThanOrEqual(900);
  const title = app.layout("id:dr-default-title")!;
  const description = app.layout("id:dr-default-description")!;
  const close = app.layout("id:dr-default-close")!;
  expect(title.y).toBe(765);
  expect(title.height).toBe(20);
  expect(description.y).toBe(789);
  expect(description.height).toBe(21);
  expect(close.x).toBe(855);
  expect(close.y).toBe(765);
  expect(close.width).toBe(28);
  expect(close.height).toBe(28);
  expect(app.accessibility("id:dr-default-close")!.label).toBe("Close");

  const titleStyle = app.spanStyle("text:Welcome drawer")!;
  expect(titleStyle.fontSize).toBe(17);
  expect(titleStyle.fontWeight).toBe(600);
  expect(titleStyle.color).toBe("#09090bff");
  const descStyle = app.spanStyle("text:Uncontrolled bottom drawer")!;
  expect(descStyle.fontSize).toBe(13);
  expect(descStyle.color).toBe("#323236ff");

  const footer = app.layout("id:dr-default-footer")!;
  expect(footer.x).toBe(17);
  expect(footer.y).toBe(851);
  expect(footer.width).toBe(866);
  expect(footer.height).toBe(32);
  const ok = app.layout("id:dr-default-ok")!;
  expect(ok.x).toBe(806);
  expect(ok.width).toBe(77);
  expect(ok.height).toBe(32);
  expect(ok.x + ok.width).toBe(footer.x + footer.width);
  expect(app.viewStyle("id:dr-default-ok")!.backgroundColor).toBe("#09090bff");

  // Header close button closes and reports through onOpenChange.
  await app.press("id:dr-default-close");
  await app.waitUntil(() => !app.shows("role:dialog[Welcome drawer]"), { timeout: 2000 });
  expect(textOf(app, "dr-default-log")).toBe("default:open:false:cancel");
});

test("ToneDrawer renders a controlled icon header, body and footer actions with Escape cancel", async () => {
  const app = await boot();
  await closeDefault(app);

  await app.press("id:dr-open-share");
  await app.waitFor("role:dialog[Share note]", { timeout: 2000 });
  const texts = app.texts().join("|");
  for (const s of ["Share note", "Choose how to send it", "Ada Lovelace", "Share link expires in 24 hours.", "Cancel", "Share"]) {
    expect(texts).toContain(s);
  }
  expect(app.accessibility("role:dialog[Share note]")!.children.map((c: any) => c.label)).toEqual([
    "Drawer handle",
    "Close",
    "Cancel",
    "Share",
  ]);

  // Neutral 36pt icon tile beside title/description; body scroll viewport; fixed footer.
  const icon = app.layout("id:dr-share-icon")!;
  expect(icon.x).toBe(17);
  expect(icon.y).toBe(740);
  expect(icon.width).toBe(36);
  expect(icon.height).toBe(36);
  const iconStyle = app.viewStyle("id:dr-share-icon")!;
  expect(iconStyle.backgroundColor).toBe("#fafafaff");
  expect(iconStyle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(iconStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.layout("id:dr-share-content")!.width).toBe(866);
  expect(app.layout("id:dr-share-content")!.height).toBe(99);
  const body = app.layout("id:dr-share-body")!;
  expect(body.x).toBe(17);
  expect(body.width).toBe(866);
  expect(body.height).toBe(40);
  expect(app.layout("id:dr-share-footer")!.y).toBe(851);
  expect(app.viewStyle("id:dr-share-send")!.backgroundColor).toBe("#09090bff");

  // Escape closes a standard drawer (reason cancel, onCancel first).
  await app.keyboard.press("Escape");
  await app.waitUntil(() => !app.shows("role:dialog[Share note]"), { timeout: 2000 });
  expect(textOf(app, "dr-share-log")).toBe("share:cancel|open:false:cancel");

  // Footer Cancel and Share close the controlled drawer without a base change event.
  await app.press("id:dr-open-share");
  await app.waitFor("role:dialog[Share note]", { timeout: 2000 });
  await app.press("id:dr-share-cancel");
  await app.waitUntil(() => !app.shows("role:dialog[Share note]"), { timeout: 2000 });
  expect(textOf(app, "dr-share-log")).toBe("share:cancel|open:false:cancel|cancelled");

  await app.press("id:dr-open-share");
  await app.waitFor("role:dialog[Share note]", { timeout: 2000 });
  await app.press("id:dr-share-send");
  await app.waitUntil(() => !app.shows("role:dialog[Share note]"), { timeout: 2000 });
  expect(textOf(app, "dr-share-log")).toBe("share:cancel|open:false:cancel|cancelled|sent");
});

test("ToneDrawer caps height and scrolls long bodies, while scrollable=false keeps a plain body", async () => {
  const app = await boot();
  await closeDefault(app);

  await app.press("id:dr-open-long");
  await app.waitFor("role:dialog[Activity]", { timeout: 2000 });
  const content = app.layout("id:dr-long-content")!;
  const body = app.layout("id:dr-long-body")!;
  const footer = app.layout("id:dr-long-footer")!;
  // The 300pt cap keeps the panel on screen: content starts at y=642 and footer ends at 883.
  expect(content.y).toBe(642);
  expect(content.height).toBe(197);
  expect(body.y).toBe(699);
  expect(body.width).toBe(866);
  expect(body.height).toBe(140);
  expect(footer.y).toBe(851);
  expect(footer.y + footer.height).toBeLessThanOrEqual(900);
  expect(app.accessibility("role:dialog[Activity]")!.children.map((c: any) => c.label)).toEqual([
    "Drawer handle",
    "Close",
    "Done",
  ]);

  // Scrolling the body moves its content up inside the clipped viewport.
  const before = app.layout("text:Activity entry 1")!;
  await app.wheel("id:dr-long-body", { y: 120 });
  await sleep(350);
  const after = app.layout("text:Activity entry 1")!;
  expect(after.y).toBeLessThan(before.y);
  await app.press("id:dr-long-done");
  await app.waitUntil(() => !app.shows("role:dialog[Activity]"), { timeout: 2000 });

  // scrollable={false}: no scroll viewport wrapping; the body View sits in flow.
  await app.press("id:dr-open-static");
  await app.waitFor("role:dialog[Static body]", { timeout: 2000 });
  expect(app.layout("id:dr-static-content")!.height).toBe(74);
  const staticBody = app.layout("id:dr-static-body")!;
  expect(staticBody.y).toBe(822);
  expect(staticBody.height).toBe(17);
  expect(app.layout("id:dr-static-footer")!.y).toBe(851);
  await app.press("id:dr-static-done");
  await app.waitUntil(() => !app.shows("role:dialog[Static body]"), { timeout: 2000 });
});

test("ToneDrawer handles detents, guarded dismissal and a bare drawer fallback", async () => {
  const app = await boot();
  await closeDefault(app);

  // Detents: the grabber is adjustable and pressing it advances the rest height.
  await app.press("id:dr-open-detents");
  await app.waitFor("role:dialog[Snap drawer]", { timeout: 2000 });
  expect(app.accessibility("label:Resize drawer")!.role).toBe("adjustable");
  expect(textOf(app, "dr-detent")).toBe("detent:none");
  await app.press("label:Resize drawer");
  await app.waitUntil(() => textOf(app, "dr-detent") === "detent:large", { timeout: 2000 });
  await app.press("id:dr-detents-done");
  await app.waitUntil(() => !app.shows("role:dialog[Snap drawer]"), { timeout: 2000 });

  // Guarded: Escape is refused but reported; the header close button still closes.
  await app.press("id:dr-open-guarded");
  await app.waitFor("role:dialog[Guarded drawer]", { timeout: 2000 });
  await app.keyboard.press("Escape");
  await sleep(250);
  expect(textOf(app, "dr-guarded-log")).toBe("guarded:cancel");
  expect(app.shows("role:dialog[Guarded drawer]")).toBe(true);
  await app.press("id:dr-guarded-close");
  await app.waitUntil(() => !app.shows("role:dialog[Guarded drawer]"), { timeout: 2000 });
  expect(textOf(app, "dr-guarded-log")).toBe("guarded:cancel|open:false:cancel");

  // Bare: no title/description/close/grabber; accessible name falls back to "Drawer".
  await app.press("id:dr-open-bare");
  await app.waitFor("role:dialog[Drawer]", { timeout: 2000 });
  const bare = app.accessibility("role:dialog[Drawer]")!;
  expect(bare.label).toBe("Drawer");
  expect(bare.children.map((c: any) => `button:${c.label}`)).toEqual(["button:Done"]);
  expect(app.layout("id:dr-bare-close")).toBeNull();
  expect(app.layout("id:dr-bare-header")).toBeNull();
  expect(app.accessibility("label:Drawer handle")).toBeNull();
  expect(app.layout("id:dr-bare-body")!.y).toBe(822);
  expect(app.layout("id:dr-bare-footer")!.y).toBe(851);
  await app.press("id:dr-bare-done");
  await app.waitUntil(() => !app.shows("role:dialog[Drawer]"), { timeout: 2000 });
  expect(textOf(app, "dr-bare-log")).toBe("bare:done");
});

test("ToneDrawer closes on a downward swipe by default", async () => {
  const app = await boot();
  await closeDefault(app);
  await app.press("id:dr-open-swipe");
  await app.waitFor("role:dialog[Swipe drawer]", { timeout: 2000 });
  await app.drag("label:Drawer handle", { x: 0, y: 220 });
  await app.waitUntil(() => !app.shows("role:dialog[Swipe drawer]"), { timeout: 3000 });
  expect(textOf(app, "dr-swipe-log")).toBe("swipe:cancel|open:false:swipe");
});

test("ToneDrawer follows dark scheme tokens and recolors after a live toggle", async () => {
  const app = await boot("dark");
  expect(app.spanStyle("text:Welcome drawer")!.color).toBe("#fafafaff");
  expect(app.spanStyle("text:Uncontrolled bottom drawer")!.color).toBe("#d4d4d8ff");
  await closeDefault(app);

  await app.press("id:dr-open-share");
  await app.waitFor("role:dialog[Share note]", { timeout: 2000 });
  const darkIcon = app.viewStyle("id:dr-share-icon")!;
  expect(darkIcon.backgroundColor).toBe("#121213ff");
  expect(darkIcon.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("text:Share note")!.color).toBe("#fafafaff");
  expect(app.spanStyle("text:Choose how to send it")!.color).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:dr-share-send")!.backgroundColor).toBe("#fafafaff");
  await app.press("id:dr-share-cancel");
  await app.waitUntil(() => !app.shows("role:dialog[Share note]"), { timeout: 2000 });

  await app.press("id:dr-scheme");
  await app.waitUntil(() => app.viewStyle("id:root")!.backgroundColor === "#f4f4f5ff", { timeout: 2000 });
  await app.press("id:dr-open-share");
  await app.waitFor("role:dialog[Share note]", { timeout: 2000 });
  const lightIcon = app.viewStyle("id:dr-share-icon")!;
  expect(lightIcon.backgroundColor).toBe("#fafafaff");
  expect(lightIcon.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.spanStyle("text:Share note")!.color).toBe("#09090bff");
  expect(app.spanStyle("text:Choose how to send it")!.color).toBe("#323236ff");
  expect(app.viewStyle("id:dr-share-send")!.backgroundColor).toBe("#09090bff");
});
