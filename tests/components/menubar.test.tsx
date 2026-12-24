import { expect, open, test } from "nsh/test";

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/menubar.tsx", {
    colorScheme,
    width: 900,
    height: 600,
    platform: "linux",
  });
  await app.waitFor("text:Menubar fixtures", { timeout: 3000 });
  return app;
}

function textOf(app: any, id: string): string {
  return app.texts(`id:${id}`)[0] ?? "";
}

test("ToneMenubar starts with its default menu open and selects rows from the styled popup", async () => {
  const app = await boot();
  await app.waitFor("id:mb-file-new", { timeout: 3000 });
  expect(app.accessibility("role:button[File]")!.expanded).toBe(true);
  expect(app.accessibility("role:button[Edit]")!.expanded).toBe(false);
  expect(app.accessibility("role:toolbar[Menubar]")!.role).toBe("toolbar");
  for (const s of ["New", "⌘N", "Open…", "⌘O", "Show sidebar", "Export", "Delete"]) {
    expect(app.texts().join("|")).toContain(s);
  }
  expect(app.accessibility("id:mb-file-new")!.role).toBe("menuitem");
  expect(app.accessibility("id:mb-file-sidebar")!.role).toBe("menuitemcheckbox");
  expect(app.accessibility("id:mb-file-sidebar")!.checked).toBe("true");
  expect(app.enabled("id:mb-file-export")).toBe(false);
  expect(app.shows("id:mb-file-separator-2")).toBe(true);

  // Popup surface and rows.
  const popup = app.viewStyle("role:menu")!;
  expect(popup.backgroundColor).toBe("#ffffffff");
  expect(popup.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(popup.borderWidths).toEqual([1, 1, 1, 1]);
  expect(popup.borderColors?.[0]).toBe("#e8e8ebff");
  expect(popup.boxShadow!.length).toBeGreaterThanOrEqual(1);
  const body = app.layout("id:mb-file-body")!;
  expect(body.width).toBe(178);
  expect(body.height).toBeLessThanOrEqual(360);
  const row = app.layout("id:mb-file-new")!;
  expect(row.width).toBe(178);
  expect(row.height).toBe(30);
  expect(app.viewStyle("id:mb-file-new")!.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.spanStyle("text:New").color).toBe("#09090bff");
  expect(app.spanStyle("text:Delete").color).toBe("#bf2328ff");
  expect(app.spanStyle("text:Export").color).toBe("#a1a1aaff");

  // Trigger geometry and open/closed states.
  const trigger = app.viewStyle("id:mb-trigger-file")!;
  expect(app.layout("id:mb-trigger-file")!.height).toBe(32);
  expect(trigger.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.spanStyle("text:/^File$/")!.fontSize).toBe(13);
  expect(app.spanStyle("text:/^File$/")!.fontWeight).toBe(500);
  expect(app.spanStyle("text:/^File$/")!.color).toBe("#09090bff");
  expect(app.spanStyle("text:/^Edit$/")!.color).toBe("#323236ff");
  const triggerBox = app.layout("id:mb-trigger-file")!;
  expect(row.y).toBeGreaterThanOrEqual(triggerBox.y + triggerBox.height + 6);
  expect(row.x).toBe(triggerBox.x + 7);

  // Checkbox keeps the menu open; rows report selection and destructive delete closes.
  await app.press("id:mb-file-sidebar");
  await app.waitUntil(() => app.accessibility("id:mb-file-sidebar")!.checked === "false", { timeout: 3000 });
  await app.waitFor("text:run:sidebar:false", { timeout: 3000 });
  expect(app.shows("id:mb-file-new")).toBe(true);
  expect(textOf(app, "mb-pick-log")).toContain("file/sidebar");
  await app.press("id:mb-file-delete");
  await app.waitUntil(() => !app.shows("id:mb-file-new"), { timeout: 3000 });
  expect(textOf(app, "mb-pick-log")).toContain("file/delete");
  expect(textOf(app, "mb-run-log")).toContain("delete");
  expect(textOf(app, "mb-open-log")).toContain("file:false:select");
  expect(app.accessibility("role:button[File]")!.expanded).toBe(false);
});

test("ToneMenubar switches menus, supports radios, Escape, outside press and disabled titles", async () => {
  const app = await boot();
  await app.waitFor("id:mb-file-new", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:mb-file-new"), { timeout: 3000 });

  // Pressing Edit opens it; Undo is disabled and radios are exposed.
  await app.press("id:mb-trigger-edit");
  await app.waitFor("id:mb-edit-undo", { timeout: 3000 });
  expect(textOf(app, "mb-open-log")).toContain("edit:true:triggerPress");
  expect(app.enabled("id:mb-edit-undo")).toBe(false);
  expect(app.accessibility("id:mb-edit-sort-name")!.role).toBe("menuitemradio");
  expect(app.accessibility("id:mb-edit-sort-name")!.checked).toBe("true");
  expect(app.shows("id:mb-file-new")).toBe(false);
  await app.press("id:mb-edit-sort-date");
  await app.waitUntil(() => !app.shows("id:mb-edit-sort-date"), { timeout: 3000 });
  expect(textOf(app, "mb-pick-log")).toContain("edit/sort-date");
  expect(textOf(app, "mb-run-log")).toContain("run:sort:date");

  // Opening Edit again shows the new radio checked; Escape cancels.
  await app.press("id:mb-trigger-edit");
  await app.waitFor("id:mb-edit-sort-date", { timeout: 3000 });
  expect(app.accessibility("id:mb-edit-sort-date")!.checked).toBe("true");
  expect(app.accessibility("id:mb-edit-sort-name")!.checked).toBe("false");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:mb-edit-sort-date"), { timeout: 3000 });
  expect(textOf(app, "mb-open-log")).toContain("edit:false:cancel");

  // Outside press closes the menu and reaches the control under it.
  await app.press("id:mb-trigger-edit");
  await app.waitFor("id:mb-edit-undo", { timeout: 3000 });
  await app.press("id:mb-outside");
  await app.waitUntil(() => !app.shows("id:mb-edit-undo"), { timeout: 3000 });
  expect(textOf(app, "mb-open-log")).toContain("edit:false:pressOutside");
  expect(textOf(app, "mb-run-log")).toContain("outside");

  // Disabled menu title and disabled bar ignore presses.
  expect(app.enabled("id:mb-trigger-view")).toBe(false);
  await expect(() => app.press("id:mb-trigger-view")).rejects.toMatchObject({ code: "ERR_NSH_TEST_DISABLED" });
  expect(app.accessibility("role:toolbar[Window menu]")!.role).toBe("toolbar");
  expect(app.enabled("id:mb-off-trigger-window")).toBe(false);
  expect(textOf(app, "mb-off-log")).toBe("off:none");
});

test("ToneMenubar switches open menus on hover and moves between titles with the keyboard", async () => {
  const app = await boot();
  await app.waitFor("id:mb-file-new", { timeout: 3000 });

  // Hovering Edit while File is open switches the open menu.
  await app.hover("id:mb-trigger-edit");
  await app.waitFor("id:mb-edit-undo", { timeout: 3000 });
  expect(app.shows("id:mb-file-new")).toBe(false);
  expect(app.accessibility("role:button[Edit]")!.expanded).toBe(true);
  // Hovering Help switches again.
  await app.hover("id:mb-trigger-help");
  await app.waitFor("id:mb-help-docs", { timeout: 3000 });
  expect(app.shows("id:mb-edit-undo")).toBe(false);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:mb-help-docs"), { timeout: 3000 });

  // With no menu open, hovering a title does not open anything.
  await app.hover("id:mb-trigger-file");
  await app.wait(150);
  expect(app.shows("id:mb-file-new")).toBe(false);
  // Move the pointer off the bar before the keyboard-driven opening.
  await app.hover("id:root-title");
  await app.wait(60);

  // The toolbar is one Tab stop: Tab focuses File, Enter opens it, Escape closes it;
  // Right moves to Edit (skipping the disabled View) and Enter opens Edit.
  await app.keyboard.press("tab");
  await app.keyboard.press("enter");
  await app.waitFor("id:mb-file-new", { timeout: 3000 });
  expect(textOf(app, "mb-open-log")).toContain("file:true:triggerPress");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:mb-file-new"), { timeout: 3000 });
  await app.keyboard.press("tab");
  await app.keyboard.press("right");
  await app.keyboard.press("enter");
  await app.waitFor("id:mb-edit-undo", { timeout: 3000 });
  expect(textOf(app, "mb-open-log")).toContain("edit:true:triggerPress");
});

test("ToneMenubar follows dark scheme tokens and recolours after toggling", async () => {
  const app = await boot();
  await app.waitFor("id:mb-file-new", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:mb-file-new"), { timeout: 3000 });

  await app.press("id:mb-scheme");
  await app.wait(120);
  await app.press("id:mb-trigger-file");
  await app.waitFor("id:mb-file-new", { timeout: 3000 });
  expect(app.viewStyle("role:menu")!.backgroundColor).toBe("#1d1d20ff");
  expect(app.viewStyle("role:menu")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("text:New").color).toBe("#fafafaff");
  expect(app.spanStyle("text:Delete").color).toBe("#ff9592ff");
  expect(app.spanStyle("text:Export").color).toBe("#52525bff");
  expect(app.spanStyle("text:/^File$/")!.color).toBe("#fafafaff");
  expect(app.spanStyle("text:/^Edit$/")!.color).toBe("#d4d4d8ff");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:mb-file-new"), { timeout: 3000 });
  await app.press("id:mb-scheme");
  await app.wait(120);
  await app.press("id:mb-trigger-file");
  await app.waitFor("id:mb-file-new", { timeout: 3000 });
  expect(app.viewStyle("role:menu")!.backgroundColor).toBe("#ffffffff");
  expect(app.spanStyle("text:/^File$/")!.color).toBe("#09090bff");
  expect(app.spanStyle("text:/^Edit$/")!.color).toBe("#323236ff");
});
