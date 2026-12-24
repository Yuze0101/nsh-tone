import { expect, open, test } from "nsh/test";

test("ToneDropdownMenu opens a styled list, selects actions and reports items", async () => {
  const app = await open("./entries/dropdown-menu.tsx", { colorScheme: "light", width: 800, height: 700, platform: "linux" });
  await app.waitFor("text:File", { timeout: 3000 });
  await app.press("id:menu-file-trigger");
  await app.waitFor("id:menu-file-new", { timeout: 3000 });
  for (const s of ["New", "⌘N", "Open…", "⌘O", "Paste", "⌘V", "Delete"]) {
    expect(app.texts().join("|")).toContain(s);
  }
  expect(app.accessibility("role:button[File]")!.expanded).toBe(true);
  expect(app.accessibility("id:menu-file-new")!.role).toBe("menuitem");
  expect(app.accessibility("id:menu-file-new")!.disabled).toBe(false);
  expect(app.accessibility("id:menu-file-paste")!.disabled).toBe(true);
  expect(app.accessibility("id:menu-file-delete")!.role).toBe("menuitem");
  expect(app.shows("id:menu-file-separator-3")).toBe(true);
  const row = app.viewStyle("id:menu-file-new")!;
  expect(row.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.layout("id:menu-file-new")!.height).toBe(30);
  expect(app.spanStyle("text:New").color).toBe("#09090bff");
  expect(app.spanStyle("text:Delete").color).toBe("#bf2328ff");
  expect(app.spanStyle("text:Paste").color).toBe("#a1a1aaff");

  // Choosing a plain action closes the menu and reports the selection.
  await app.press("id:menu-file-new");
  await app.waitUntil(() => !app.shows("id:menu-file-new"));
  await app.waitFor("text:Picked: new", { timeout: 3000 });
  await app.waitFor("text:Log: file false select", { timeout: 3000 });
  expect(app.accessibility("role:button[File]")!.expanded).toBe(false);

  // Destructive action works the same way.
  await app.press("id:menu-file-trigger");
  await app.waitFor("id:menu-file-delete", { timeout: 3000 });
  await app.press("id:menu-file-delete");
  await app.waitUntil(() => !app.shows("id:menu-file-delete"));
  await app.waitFor("text:Picked: delete", { timeout: 3000 });

  // Escape cancels without choosing.
  await app.press("id:menu-file-trigger");
  await app.waitFor("id:menu-file-new", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:menu-file-new"));
  await app.waitFor("text:Log: file false cancel", { timeout: 3000 });
  expect(app.texts("id:picked")[0]).toBe("Picked: delete");
});

test("ToneDropdownMenu toggles checkable rows and single-choice radios", async () => {
  const app = await open("./entries/dropdown-menu.tsx", { colorScheme: "light", width: 800, height: 700, platform: "linux" });
  await app.waitFor("text:View", { timeout: 3000 });
  await app.press("id:menu-view-trigger");
  await app.waitFor("id:menu-view-sidebar", { timeout: 3000 });
  expect(app.texts().join("|")).toContain("Sort by");
  const sidebar = app.accessibility("id:menu-view-sidebar")!;
  expect(sidebar.role).toBe("menuitemcheckbox");
  expect(sidebar.checked).toBe("true");
  // keepOpen: toggling stays open and updates the checked state live.
  await app.press("id:menu-view-sidebar");
  await app.waitUntil(() => app.texts("id:state")[0].includes("Sidebar false"));
  await app.waitUntil(() => app.accessibility("id:menu-view-sidebar")!.checked === "false");
  expect(app.shows("id:menu-view-sort-date")).toBe(true);
  await app.waitFor("text:Picked: sidebar false", { timeout: 3000 });
  expect(app.texts("id:log")[0]).toBe("Log: view true triggerPress");

  await app.press("id:menu-view-minimap");
  await app.waitUntil(() => app.accessibility("id:menu-view-minimap")!.checked === "true");
  await app.waitFor("text:Picked: minimap true", { timeout: 3000 });
  expect(app.texts("id:state")[0]).toBe("Sidebar false Minimap true Sort name");

  // Single-choice radio rows: choosing closes; reopening shows the new check.
  expect(app.accessibility("id:menu-view-sort-name")!.role).toBe("menuitemradio");
  expect(app.accessibility("id:menu-view-sort-name")!.checked).toBe("true");
  expect(app.accessibility("id:menu-view-sort-date")!.checked).toBe("false");
  await app.press("id:menu-view-sort-date");
  await app.waitUntil(() => !app.shows("id:menu-view-sort-date"));
  await app.waitFor("text:Picked: sort date", { timeout: 3000 });
  await app.waitFor("text:Log: view false select", { timeout: 3000 });
  await app.press("id:menu-view-trigger");
  await app.waitFor("id:menu-view-sort-date", { timeout: 3000 });
  expect(app.accessibility("id:menu-view-sort-date")!.checked).toBe("true");
  expect(app.accessibility("id:menu-view-sort-name")!.checked).toBe("false");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:menu-view-sort-date"));
  await app.waitFor("text:Log: view false cancel", { timeout: 3000 });

  // Outside press closes a plain menu on desktop and reaches the control under it.
  await app.press("id:menu-file-trigger");
  await app.waitFor("id:menu-file-new", { timeout: 3000 });
  await app.press("id:outside");
  await app.waitUntil(() => !app.shows("id:menu-file-new"));
  await app.waitFor("text:Log: file false pressOutside", { timeout: 3000 });
  expect(app.texts("id:outside-presses")[0]).toBe("Outside: 1");
});

test("ToneDropdownMenu recolours when the scheme toggles", async () => {
  const app = await open("./entries/dropdown-menu.tsx", { colorScheme: "light", width: 800, height: 700, platform: "linux" });
  await app.waitFor("text:File", { timeout: 3000 });
  await app.press("id:menu-file-trigger");
  await app.waitFor("id:menu-file-new", { timeout: 3000 });
  expect(app.spanStyle("text:New").color).toBe("#09090bff");
  expect(app.spanStyle("text:Delete").color).toBe("#bf2328ff");
  expect(app.spanStyle("text:Paste").color).toBe("#a1a1aaff");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:menu-file-new"));
  await app.press("id:toggle-scheme");
  await app.press("id:menu-file-trigger");
  await app.waitFor("id:menu-file-new", { timeout: 3000 });
  expect(app.spanStyle("text:New").color).toBe("#fafafaff");
  expect(app.spanStyle("text:Delete").color).toBe("#ff9592ff");
  expect(app.spanStyle("text:Paste").color).toBe("#52525bff");
});
