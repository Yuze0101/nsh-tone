import { expect, open, test } from "nsh/test";

test("ToneDialog renders an uncontrolled open card in light with tone tokens", async () => {
  const app = await open("./entries/dialog.tsx", { colorScheme: "light", width: 900, height: 1100 });
  await app.waitFor("role:dialog[Welcome]", { timeout: 3000 });
  const texts = app.texts().join("|");
  for (const s of ["Welcome", "Uncontrolled dialog", "Start here", "Got it"]) {
    expect(texts).toContain(s);
  }
  const node = app.accessibility("role:dialog[Welcome]")!;
  expect(node.role).toBe("dialog");
  expect(node.description).toBe("Uncontrolled dialog");
  expect(app.shows("role:button[Close]")).toBe(true);
  const card = app.viewStyle("id:dlg-default-card")!;
  expect(card).not.toBeNull();
  expect(card.backgroundColor).toBe("#ffffffff");
  expect(card.borderColors?.[0]).toBe("#e8e8ebff");
  expect(card.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.layout("id:dlg-default-card")!.width).toBe(440);
  // The close button closes it and reports through onOpenChange.
  await app.press("role:button[Close]");
  await app.waitUntil(() => !app.shows("role:dialog[Welcome]"));
  await app.waitFor("text:Log: default false cancel", { timeout: 3000 });
});

test("ToneDialog opens controlled dialogs, handles Escape, backdrop and alertdialog", async () => {
  const app = await open("./entries/dialog.tsx", { colorScheme: "light", width: 900, height: 1100 });
  await app.waitFor("role:dialog[Welcome]", { timeout: 3000 });
  await app.press("role:button[Close]");
  await app.waitUntil(() => !app.shows("role:dialog[Welcome]"));

  // Basic controlled dialog: header, body, footer and close button.
  await app.press("id:open-basic");
  await app.waitFor("role:dialog[Edit profile]", { timeout: 3000 });
  expect(app.accessibility("role:dialog[Edit profile]")!.description).toBe("Make changes to your profile here.");
  for (const s of ["Edit profile", "Make changes to your profile here.", "Profile settings", "Shown in the body slot.", "Cancel", "Save"]) {
    expect(app.texts().join("|")).toContain(s);
  }
  expect(app.layout("id:dlg-basic-card")!.width).toBe(440);
  await app.press("id:dlg-basic-cancel");
  await app.waitUntil(() => !app.shows("role:dialog[Edit profile]"));

  // Escape cancels the basic dialog (onCancel + onOpenChange reason cancel).
  await app.press("id:open-basic");
  await app.waitFor("role:dialog[Edit profile]", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("role:dialog[Edit profile]"));
  await app.waitFor("text:Log: basic false cancel", { timeout: 3000 });
  expect(app.texts("id:cancels")[0]).toBe("Cancels: 1");

  // Alertdialog: role, description, no close button, sm width, backdrop press cancels.
  await app.press("id:open-confirm");
  await app.waitFor("role:alertdialog[Delete note?]", { timeout: 3000 });
  expect(app.accessibility("role:alertdialog[Delete note?]")!.description).toBe("This can't be undone.");
  expect(app.texts().join("|")).toContain("Delete permanently?");
  expect(app.shows("role:button[Close]")).toBe(false);
  expect(app.layout("id:dlg-confirm-card")!.width).toBe(360);
  await app.press("id:dlg-confirm-backdrop", { position: { x: 5, y: 5 } });
  await app.waitUntil(() => !app.shows("role:alertdialog[Delete note?]"));
  await app.waitFor("text:Log: confirm false backdropPress", { timeout: 3000 });
  expect(app.texts("id:cancels")[0]).toBe("Cancels: 2");

  // Delete action in the footer closes it and reports.
  await app.press("id:open-confirm");
  await app.waitFor("role:alertdialog[Delete note?]", { timeout: 3000 });
  await app.press("id:dlg-confirm-delete");
  await app.waitUntil(() => !app.shows("role:alertdialog[Delete note?]"));
  await app.waitFor("text:Log: deleted", { timeout: 3000 });

  // Wide dialog: lg width, Escape refused while closeOnEscape=false, Close button works.
  await app.press("id:open-wide");
  await app.waitFor("role:dialog[Wide dialog]", { timeout: 3000 });
  expect(app.layout("id:dlg-wide-card")!.width).toBe(560);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.texts("id:cancels")[0] === "Cancels: 3");
  expect(app.shows("role:dialog[Wide dialog]")).toBe(true);
  await app.press("id:dlg-wide-close");
  await app.waitUntil(() => !app.shows("role:dialog[Wide dialog]"));
});

test("ToneDialog follows dark scheme", async () => {
  const app = await open("./entries/dialog.tsx", { colorScheme: "dark", width: 900, height: 1100 });
  await app.waitFor("role:dialog[Welcome]", { timeout: 3000 });
  const card = app.viewStyle("id:dlg-default-card")!;
  expect(card.backgroundColor).toBe("#1d1d20ff");
  expect(card.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("text:Welcome").color).toBe("#fafafaff");
});

test("ToneDialog card recolours when the scheme toggles after mount", async () => {
  const app = await open("./entries/dialog.tsx", { colorScheme: "light", width: 900, height: 1100 });
  await app.waitFor("role:dialog[Welcome]", { timeout: 3000 });
  expect(app.viewStyle("id:dlg-default-card")!.backgroundColor).toBe("#ffffffff");
  await app.press("role:button[Close]");
  await app.waitUntil(() => !app.shows("role:dialog[Welcome]"));
  await app.press("id:toggle-scheme");
  await app.press("id:open-basic");
  await app.waitFor("role:dialog[Edit profile]", { timeout: 3000 });
  expect(app.viewStyle("id:dlg-basic-card")!.backgroundColor).toBe("#1d1d20ff");
  expect(app.viewStyle("id:dlg-basic-card")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("text:Edit profile").color).toBe("#fafafaff");
});
