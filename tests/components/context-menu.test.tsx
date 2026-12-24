import { expect, open, test } from "nsh/test";

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/context-menu.tsx", {
    colorScheme,
    width: 800,
    height: 600,
    platform: "linux",
  });
  await app.waitFor("text:Context menu fixtures", { timeout: 3000 });
  return app;
}

function textOf(app: any, id: string): string {
  return app.texts(`id:${id}`)[0] ?? "";
}

test("ToneContextMenu opens on a right click with menu rows, checks and destructive actions", async () => {
  const app = await boot();
  expect(app.shows("id:cm-file-open")).toBe(false);

  await app.rightClick("id:cm-file-target");
  await app.waitFor("id:cm-file-open", { timeout: 3000 });
  for (const s of ["Open", "⌘O", "Duplicate", "Paste", "Show sidebar", "Sort by", "Name", "Date modified", "Delete"]) {
    expect(app.texts().join("|")).toContain(s);
  }
  expect(textOf(app, "cm-file-log")).toContain("true:contextMenu");
  expect(app.accessibility("id:cm-file-open")!.role).toBe("menuitem");
  expect(app.accessibility("id:cm-file-paste")!.disabled).toBe(true);
  expect(app.shows("id:cm-file-separator-3")).toBe(true);
  expect(app.accessibility("id:cm-file-sidebar")!.role).toBe("menuitemcheckbox");
  expect(app.accessibility("id:cm-file-sidebar")!.checked).toBe("true");
  expect(app.accessibility("id:cm-file-sort-name")!.role).toBe("menuitemradio");

  const row = app.layout("id:cm-file-open")!;
  expect(row.height).toBe(30);
  expect(row.width).toBe(178);
  expect(app.viewStyle("id:cm-file-open")!.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.spanStyle("text:Open").color).toBe("#09090bff");
  expect(app.spanStyle("text:Delete").color).toBe("#bf2328ff");
  expect(app.spanStyle("text:Paste").color).toBe("#a1a1aaff");
  // Popup surface: paper 192pt-min card with 16pt corners, hairline edge and shadow.
  const popup = app.viewStyle("role:menu")!;
  expect(popup.backgroundColor).toBe("#ffffffff");
  expect(popup.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(popup.borderWidths).toEqual([1, 1, 1, 1]);
  expect(popup.borderColors?.[0]).toBe("#e8e8ebff");
  expect(popup.boxShadow!.length).toBeGreaterThanOrEqual(1);
  const body = app.layout("id:cm-file-body")!;
  expect(body.width).toBe(178);
  expect(body.height).toBeLessThanOrEqual(360);

  // Choosing an action closes the menu and reports the row.
  await app.press("id:cm-file-open");
  await app.waitUntil(() => !app.shows("id:cm-file-open"), { timeout: 3000 });
  await app.waitFor("text:pick:open|picked:open", { timeout: 3000 });
  expect(textOf(app, "cm-file-log")).toContain("false:select");

  // Destructive action.
  await app.rightClick("id:cm-file-target");
  await app.waitFor("id:cm-file-delete", { timeout: 3000 });
  await app.press("id:cm-file-delete");
  await app.waitUntil(() => !app.shows("id:cm-file-delete"), { timeout: 3000 });
  expect(textOf(app, "cm-pick")).toContain("delete");
  expect(textOf(app, "cm-pick")).toContain("picked:delete");

  // Checkbox stays open; radio chooses and closes.
  await app.rightClick("id:cm-file-target");
  await app.waitFor("id:cm-file-sidebar", { timeout: 3000 });
  await app.press("id:cm-file-sidebar");
  await app.waitUntil(() => app.accessibility("id:cm-file-sidebar")!.checked === "false", { timeout: 3000 });
  expect(app.shows("id:cm-file-open")).toBe(true);
  expect(textOf(app, "cm-pick")).toContain("sidebar:false");
  await app.press("id:cm-file-sort-date");
  await app.waitUntil(() => !app.shows("id:cm-file-sort-date"), { timeout: 3000 });
  expect(textOf(app, "cm-pick")).toContain("sort:date");

  // Escape cancels without choosing.
  await app.rightClick("id:cm-file-target");
  await app.waitFor("id:cm-file-open", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cm-file-open"), { timeout: 3000 });
  expect(textOf(app, "cm-file-log")).toContain("false:cancel");
});

test("ToneContextMenu supports controlled open, disabled targets and sheet presentation", async () => {
  const app = await boot();

  // Disabled trigger ignores a right click.
  await app.rightClick("id:cm-off-target");
  await app.wait(120);
  expect(app.shows("id:cm-off-never")).toBe(false);

  // Controlled: right click follows onOpenChange and Escape asks to close.
  await app.rightClick("id:cm-pin-target");
  await app.waitFor("id:cm-pin-share", { timeout: 3000 });
  expect(textOf(app, "cm-pin-log")).toContain("true:contextMenu");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cm-pin-share"), { timeout: 3000 });
  expect(textOf(app, "cm-pin-log")).toContain("false:cancel");

  // App-owned open shows the menu below the trigger with the first item focused.
  await app.press("id:cm-pin-toggle");
  await app.waitFor("id:cm-pin-share", { timeout: 3000 });
  expect(textOf(app, "cm-pin-log")).toContain("toggle:true");
  const trigger = app.layout("id:cm-pin-target")!;
  const menu = app.layout("id:cm-pin-share")!;
  expect(menu.x).toBeGreaterThanOrEqual(trigger.x);
  expect(menu.y).toBeGreaterThanOrEqual(trigger.y + trigger.height);
  await app.press("id:cm-pin-share");
  await app.waitUntil(() => !app.shows("id:cm-pin-share"), { timeout: 3000 });
  expect(textOf(app, "cm-pin-log")).toContain("share");
  expect(textOf(app, "cm-pin-log")).toContain("false:select");

  // Forced sheet presentation opens on a right click with a pressable item.
  await app.rightClick("id:cm-sheet-target");
  await app.waitFor("id:cm-sheet-rename", { timeout: 3000 });
  expect(textOf(app, "cm-sheet-log")).toContain("true:contextMenu");
  await app.press("id:cm-sheet-rename");
  await app.waitUntil(() => !app.shows("id:cm-sheet-rename"), { timeout: 3000 });
  expect(textOf(app, "cm-sheet-log")).toContain("rename");
  await app.rightClick("id:cm-sheet-target");
  await app.waitFor("id:cm-sheet-rename", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cm-sheet-rename"), { timeout: 3000 });
  expect(textOf(app, "cm-sheet-log")).toContain("false:cancel");
});

test("ToneContextMenu caps long menus, scrolls rows and recolours with the scheme", async () => {
  const app = await boot();
  await app.rightClick("id:cm-long-target");
  await app.waitFor("id:cm-long-item-1", { timeout: 3000 });
  const body = app.layout("id:cm-long-body")!;
  expect(body.height).toBeLessThanOrEqual(140);
  expect(body.height).toBeGreaterThan(120);
  const before = app.layout("id:cm-long-item-1")!.y;
  await app.wheel("id:cm-long-body", { y: 100 });
  await app.wait(120);
  const after = app.layout("id:cm-long-item-1")!.y;
  expect(after).toBeLessThan(before);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cm-long-item-1"), { timeout: 3000 });
  expect(textOf(app, "cm-long-log")).toContain("false:cancel");

  // Dark scheme and live toggle.
  await app.press("id:cm-scheme");
  await app.wait(120);
  await app.rightClick("id:cm-file-target");
  await app.waitFor("id:cm-file-open", { timeout: 3000 });
  expect(app.spanStyle("text:Open").color).toBe("#fafafaff");
  expect(app.spanStyle("text:Delete").color).toBe("#ff9592ff");
  expect(app.spanStyle("text:Paste").color).toBe("#52525bff");
  expect(app.viewStyle("role:menu")!.backgroundColor).toBe("#1d1d20ff");
  expect(app.viewStyle("role:menu")!.borderColors?.[0]).toBe("#262629ff");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:cm-file-open"), { timeout: 3000 });
  await app.press("id:cm-scheme");
  await app.wait(120);
  await app.rightClick("id:cm-file-target");
  await app.waitFor("id:cm-file-open", { timeout: 3000 });
  expect(app.spanStyle("text:Open").color).toBe("#09090bff");
  expect(app.spanStyle("text:Delete").color).toBe("#bf2328ff");
  expect(app.viewStyle("role:menu")!.backgroundColor).toBe("#ffffffff");
});

test("ToneContextMenu opens as a sheet on a touch long press", async () => {
  const app = await open("./entries/context-menu.tsx", { colorScheme: "light", width: 390, height: 760 });
  await app.waitFor("text:Context menu fixtures", { timeout: 3000 });
  await app.longPress("id:cm-file-target");
  await app.waitFor("id:cm-file-open", { timeout: 5000 });
  expect(textOf(app, "cm-file-log")).toContain("true:longPress");
  expect(app.texts().join("|")).toContain("Show sidebar");
  const popup = app.layout("id:cm-file-open")!;
  expect(popup.y).toBeGreaterThan(300);
  await app.press("id:cm-file-open");
  await app.waitUntil(() => !app.shows("id:cm-file-open"), { timeout: 3000 });
  expect(textOf(app, "cm-pick")).toContain("picked:open");
});
