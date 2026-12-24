import { expect, open, test } from "nsh/test";

const sleep = (ms = 200) => new Promise((r) => setTimeout(r, ms));

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/confirm-dialog.tsx", {
    colorScheme,
    width: 900,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("role:alertdialog[Delete note?]", { timeout: 3000 });
  return app;
}

function textOf(app: any, id: string): string {
  return app.texts(`id:${id}`)[0] ?? "";
}

test("ToneConfirmDialog renders a destructive uncontrolled alertdialog with icon tile, footer and safe defaults", async () => {
  const app = await boot();
  const texts = app.texts().join("|");
  for (const s of ["Delete note?", "This action cannot be undone.", "Cancel", "Delete"]) {
    expect(texts).toContain(s);
  }
  const dialog = app.accessibility("role:alertdialog[Delete note?]")!;
  expect(dialog.role).toBe("alertdialog");
  expect(dialog.label).toBe("Delete note?");
  expect(dialog.description).toBe("This action cannot be undone.");
  expect(dialog.children.map((c: any) => c.label)).toEqual(["Cancel", "Delete"]);
  expect(app.shows("role:button[Close]")).toBe(false);

  // Card: 360pt sm card, 16pt corners, paper/scrim tokens, shadow, centered at 900×900.
  const card = app.layout("id:cd-default-card")!;
  expect(card.x).toBe(270);
  expect(card.y).toBe(385);
  expect(card.width).toBe(360);
  expect(card.height).toBe(130);
  const cardStyle = app.viewStyle("id:cd-default-card")!;
  expect(cardStyle.backgroundColor).toBe("#ffffffff");
  expect(cardStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(cardStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(cardStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(cardStyle.boxShadow!.length).toBeGreaterThanOrEqual(1);

  // Danger icon tile 36×36 + title/description column beside it.
  const icon = app.layout("id:cd-default-icon")!;
  expect(icon.x).toBe(291);
  expect(icon.y).toBe(406);
  expect(icon.width).toBe(36);
  expect(icon.height).toBe(36);
  const iconStyle = app.viewStyle("id:cd-default-icon")!;
  expect(iconStyle.backgroundColor).toBe("#fdf1f2ff");
  expect(iconStyle.borderColors?.[0]).toBe("#f4d1d2ff");
  expect(iconStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.layout("id:cd-default-copy")!.x).toBe(339);
  expect(app.layout("id:cd-default-title")!.x).toBe(339);
  expect(app.layout("id:cd-default-title")!.y).toBe(407);
  expect(app.layout("id:cd-default-description")!.y).toBe(433);
  const title = app.spanStyle("text:Delete note?")!;
  expect(title.fontSize).toBe(17);
  expect(title.fontWeight).toBe(600);
  expect(title.color).toBe("#09090bff");
  const description = app.spanStyle("text:This action cannot be undone.")!;
  expect(description.fontSize).toBe(13);
  expect(description.color).toBe("#323236ff");

  // Footer: 28pt ghost Cancel (auto-focused, safe default) + destructive Delete, trailing aligned.
  const footer = app.layout("id:cd-default-footer")!;
  expect(footer.x).toBe(291);
  expect(footer.y).toBe(466);
  expect(footer.width).toBe(318);
  expect(footer.height).toBe(28);
  const cancel = app.layout("id:cd-default-cancel")!;
  const confirm = app.layout("id:cd-default-confirm")!;
  expect(cancel.height).toBe(28);
  expect(confirm.height).toBe(28);
  expect(cancel.x + cancel.width + 8).toBe(confirm.x);
  expect(confirm.x + confirm.width).toBe(card.x + card.width - 21);
  expect(confirm.y).toBe(cancel.y);
  expect(app.viewStyle("id:cd-default-confirm")!.backgroundColor).toBe("#ce2d32ff");
  expect(app.viewStyle("id:cd-default-cancel")!.boxShadow!.length).toBeGreaterThanOrEqual(3);

  // Defaults: a backdrop press is not allowed to close (but reports cancel); Cancel closes.
  await app.press("id:cd-default-backdrop", { position: { x: 5, y: 5 } });
  await sleep(250);
  expect(textOf(app, "cd-default-log")).toBe("default:cancel");
  expect(app.shows("role:alertdialog[Delete note?]")).toBe(true);
  await app.press("id:cd-default-cancel");
  await app.waitUntil(() => !app.shows("role:alertdialog[Delete note?]"), { timeout: 2000 });
  expect(textOf(app, "cd-default-log")).toBe("default:cancel|cancel|open:false:cancel");
});

test("ToneConfirmDialog controlled neutral, custom icon, loading and disabled gating", async () => {
  const app = await boot();
  await app.press("id:cd-default-cancel");
  await app.waitUntil(() => !app.shows("role:alertdialog[Delete note?]"), { timeout: 2000 });

  // Neutral controlled dialog with body detail, no icon, primary confirmation.
  await app.press("id:cd-open-basic");
  await app.waitFor("role:alertdialog[Archive project?]", { timeout: 2000 });
  expect(app.accessibility("role:alertdialog[Archive project?]")!.description).toBe("You can restore it from the archive.");
  expect(app.texts().join("|")).toContain("12 files and 3 boards will be archived.");
  expect(app.layout("id:cd-basic-icon")).toBeNull();
  const card = app.layout("id:cd-basic-card")!;
  expect(card.width).toBe(360);
  expect(card.height).toBe(158);
  expect(app.layout("id:cd-basic-body")!.height).toBe(16);
  expect(app.spanStyle("text:12 files and 3 boards will be archived.")!.color).toBe("#323236ff");
  expect(app.viewStyle("id:cd-basic-confirm")!.backgroundColor).toBe("#09090bff");
  const footer = app.layout("id:cd-basic-footer")!;
  expect(footer.y).toBe(480);
  expect(footer.x + footer.width).toBe(card.x + card.width - 21);

  // Cancel closes and reports cancel + open change; reopen and confirm.
  await app.press("id:cd-basic-cancel");
  await app.waitUntil(() => !app.shows("role:alertdialog[Archive project?]"), { timeout: 2000 });
  expect(textOf(app, "cd-basic-log")).toBe("basic:cancel|open:false:cancel");
  await app.press("id:cd-open-basic");
  await app.waitFor("role:alertdialog[Archive project?]", { timeout: 2000 });
  await app.press("id:cd-basic-confirm");
  await app.waitUntil(() => !app.shows("role:alertdialog[Archive project?]"), { timeout: 2000 });
  expect(textOf(app, "cd-basic-log")).toBe("basic:cancel|open:false:cancel|confirm|open:false:confirm");

  // No-cancel variant: neutral subtle icon tile, only the confirm action remains.
  await app.press("id:cd-open-nocancel");
  await app.waitFor("role:alertdialog[Continue?]", { timeout: 2000 });
  expect(app.layout("id:cd-nocancel-cancel")).toBeNull();
  expect(app.accessibility("role:alertdialog[Continue?]")!.children.map((c: any) => c.label)).toEqual(["Continue"]);
  const neutralIcon = app.layout("id:cd-nocancel-icon")!;
  expect(neutralIcon.width).toBe(36);
  expect(neutralIcon.height).toBe(36);
  const neutralIconStyle = app.viewStyle("id:cd-nocancel-icon")!;
  expect(neutralIconStyle.backgroundColor).toBe("#fafafaff");
  expect(neutralIconStyle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(neutralIconStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  await app.press("id:cd-nocancel-confirm");
  await app.waitUntil(() => !app.shows("role:alertdialog[Continue?]"), { timeout: 2000 });
  expect(textOf(app, "cd-nocancel-log")).toBe("nocancel:confirm|open:false:confirm");

  // Loading: Confirm shows busy + disabled, refuses presses; Cancel still closes.
  await app.press("id:cd-open-loading");
  await app.waitFor("role:alertdialog[Export notes?]", { timeout: 2000 });
  const busy = app.accessibility("id:cd-loading-confirm")!;
  expect(busy.disabled).toBe(true);
  expect(busy.busy).toBe(true);
  expect(app.accessibility("id:cd-loading-cancel")!.disabled).toBe(false);
  let code = "";
  try {
    await app.press("id:cd-loading-confirm");
  } catch (e: any) {
    code = e?.code ?? String(e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(textOf(app, "cd-loading-log")).toBe("loading:none");
  expect(app.shows("role:alertdialog[Export notes?]")).toBe(true);
  await app.press("id:cd-loading-cancel");
  await app.waitUntil(() => !app.shows("role:alertdialog[Export notes?]"), { timeout: 2000 });
  expect(textOf(app, "cd-loading-log")).toBe("loading:cancel|open:false:cancel");

  // Disabled confirm: disabled true, busy false, press refused, dialog stays open.
  await app.press("id:cd-open-disabled");
  await app.waitFor("role:alertdialog[Sync changes?]", { timeout: 2000 });
  const disabled = app.accessibility("id:cd-disabled-confirm")!;
  expect(disabled.disabled).toBe(true);
  expect(disabled.busy).toBe(false);
  let code2 = "";
  try {
    await app.press("id:cd-disabled-confirm");
  } catch (e: any) {
    code2 = e?.code ?? String(e);
  }
  expect(code2).toBe("ERR_NSH_TEST_DISABLED");
  expect(textOf(app, "cd-disabled-log")).toBe("disabled:none");
  expect(app.shows("role:alertdialog[Sync changes?]")).toBe(true);
  await app.press("id:cd-disabled-cancel");
  await app.waitUntil(() => !app.shows("role:alertdialog[Sync changes?]"), { timeout: 2000 });
  expect(textOf(app, "cd-disabled-log")).toBe("disabled:cancel|open:false:cancel");
});

test("ToneConfirmDialog dismissal paths, sizes and Escape/backdrop configuration", async () => {
  const app = await boot();
  await app.press("id:cd-default-cancel");
  await app.waitUntil(() => !app.shows("role:alertdialog[Delete note?]"), { timeout: 2000 });

  // md width 440; opt-in backdrop press cancels and closes with backdropPress.
  await app.press("id:cd-open-backdrop");
  await app.waitFor("role:alertdialog[Publish release?]", { timeout: 2000 });
  expect(app.layout("id:cd-backdrop-card")!.width).toBe(440);
  await app.press("id:cd-backdrop-backdrop", { position: { x: 5, y: 5 } });
  await app.waitUntil(() => !app.shows("role:alertdialog[Publish release?]"), { timeout: 2000 });
  expect(textOf(app, "cd-backdrop-log")).toBe("backdrop:cancel|open:false:backdropPress");

  // Reopen and Escape: default closeOnEscape cancels.
  await app.press("id:cd-open-backdrop");
  await app.waitFor("role:alertdialog[Publish release?]", { timeout: 2000 });
  await app.keyboard.press("Escape");
  await app.waitUntil(() => !app.shows("role:alertdialog[Publish release?]"), { timeout: 2000 });
  expect(textOf(app, "cd-backdrop-log")).toBe("backdrop:cancel|open:false:backdropPress|cancel|open:false:cancel");

  // closeOnEscape=false: Escape reports an attempt but leaves the dialog open; Cancel closes.
  await app.press("id:cd-open-escape");
  await app.waitFor("role:alertdialog[Sign out?]", { timeout: 2000 });
  await app.keyboard.press("Escape");
  await sleep(250);
  expect(textOf(app, "cd-escape-log")).toBe("escape:cancel");
  expect(app.shows("role:alertdialog[Sign out?]")).toBe(true);
  await app.press("id:cd-escape-cancel");
  await app.waitUntil(() => !app.shows("role:alertdialog[Sign out?]"), { timeout: 2000 });
  expect(textOf(app, "cd-escape-log")).toBe("escape:cancel|cancel|open:false:cancel");

  // lg width 560 with destructive tile + body; Escape closes it by default.
  await app.press("id:cd-open-wide");
  await app.waitFor("role:alertdialog[Replace existing file?]", { timeout: 2000 });
  const wide = app.layout("id:cd-wide-card")!;
  expect(wide.x).toBe(170);
  expect(wide.width).toBe(560);
  expect(app.layout("id:cd-wide-body")!.width).toBe(518);
  expect(app.texts().join("|")).toContain("quarterly-report.pdf · 2.4 MB");
  expect(app.viewStyle("id:cd-wide-icon")!.backgroundColor).toBe("#fdf1f2ff");
  expect(app.viewStyle("id:cd-wide-confirm")!.backgroundColor).toBe("#ce2d32ff");
  await app.keyboard.press("Escape");
  await app.waitUntil(() => !app.shows("role:alertdialog[Replace existing file?]"), { timeout: 2000 });
  expect(textOf(app, "cd-wide-log")).toBe("wide:cancel|open:false:cancel");
});

test("ToneConfirmDialog follows the dark scheme", async () => {
  const app = await boot("dark");
  const card = app.viewStyle("id:cd-default-card")!;
  expect(card.backgroundColor).toBe("#1d1d20ff");
  expect(card.borderColors?.[0]).toBe("#262629ff");
  expect(card.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(card.boxShadow!.length).toBeGreaterThanOrEqual(1);
  expect(app.spanStyle("text:Delete note?")!.color).toBe("#fafafaff");
  expect(app.spanStyle("text:This action cannot be undone.")!.color).toBe("#d4d4d8ff");
  const icon = app.viewStyle("id:cd-default-icon")!;
  expect(icon.backgroundColor).toBe("#cf2e3329");
  expect(icon.borderColors?.[0]).toBe("#e5484d57");
  expect(app.viewStyle("id:cd-default-confirm")!.backgroundColor).toBe("#c6292eff");
  await app.press("id:cd-default-cancel");
  await app.waitUntil(() => !app.shows("role:alertdialog[Delete note?]"), { timeout: 2000 });
  expect(textOf(app, "cd-default-log")).toBe("default:cancel|open:false:cancel");
});

test("ToneConfirmDialog confirms an uncontrolled dialog and recolors after a live scheme toggle", async () => {
  const app = await boot("light");
  await app.press("id:cd-default-confirm");
  await app.waitUntil(() => !app.shows("role:alertdialog[Delete note?]"), { timeout: 2000 });
  expect(textOf(app, "cd-default-log")).toBe("default:confirm|open:false:confirm");

  await app.press("id:cd-scheme");
  await app.waitUntil(() => app.viewStyle("id:root")!.backgroundColor === "#0a0a0bff", { timeout: 2000 });
  await app.press("id:cd-open-basic");
  await app.waitFor("role:alertdialog[Archive project?]", { timeout: 2000 });
  const card = app.viewStyle("id:cd-basic-card")!;
  expect(card.backgroundColor).toBe("#1d1d20ff");
  expect(card.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("text:Archive project?")!.color).toBe("#fafafaff");
  expect(app.spanStyle("text:You can restore it from the archive.")!.color).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:cd-basic-confirm")!.backgroundColor).toBe("#fafafaff");
  await app.press("id:cd-basic-cancel");
  await app.waitUntil(() => !app.shows("role:alertdialog[Archive project?]"), { timeout: 2000 });
  expect(textOf(app, "cd-basic-log")).toBe("basic:cancel|open:false:cancel");
});
