import { expect, open, test } from "nsh/test";

test("ToneCheckboxGroup light structure, accessibility, typography and tokens", async () => {
  const app = await open("./entries/checkbox-group.tsx", { colorScheme: "light", width: 900, height: 1900 });
  const texts = app.texts().join("|");
  for (const s of [
    "Notification channels", "Doc sync", "Changes to shared docs", "Mentions", "Release digest",
    "Locked", "Disabled option", "Sync scope", "Offline cache", "128 MB", "Realtime", "Live",
    "Backup", "Daily", "Destinations", "Archive", "Mirror", "Pick at least one destination",
    "Channels row", "Email", "Push", "SMS", "Plan cards", "Starter", "Pro", "Team",
    "Uncontrolled", "Disabled group", "Required picks *", "Visible label", "Choice", "同步", "渠道",
  ]) {
    expect(texts).toContain(s);
  }

  const channels = app.accessibility("id:cg-channels")!;
  expect(channels.role).toBe("group");
  expect(channels.label).toBe("Notification channels");
  expect(channels.children!.length).toBe(4);
  expect(channels.disabled).toBe(false);
  const sync = app.accessibility("id:cg-sync")!;
  expect(sync.role).toBe("checkbox");
  expect(sync.checked).toBe("true");
  expect(sync.label).toBe("Doc sync");
  expect(sync.description).toContain("Changes to shared docs");
  expect(app.accessibility("id:cg-mentions")!.checked).toBe("true");
  expect(app.accessibility("id:cg-digest")!.checked).toBe("false");
  expect(app.accessibility("id:cg-locked")!.disabled).toBe(true);
  expect(app.enabled("id:cg-sync")).toBe(true);
  expect(app.enabled("id:cg-locked")).toBe(false);

  expect(app.accessibility("id:cg-disabled")!.disabled).toBe(true);
  expect(app.accessibility("id:cg-d1")!.checked).toBe("true");
  expect(app.accessibility("id:cg-d1")!.disabled).toBe(true);
  expect(app.enabled("id:cg-d1")).toBe(false);
  expect(app.enabled("id:cg-d2")).toBe(false);

  const cards = app.accessibility("id:cg-cards")!;
  expect(cards.role).toBe("group");
  expect(cards.label).toBe("Sync scope");
  expect(cards.children!.length).toBe(3);
  const offline = app.accessibility("id:cg-c-offline")!;
  expect(offline.role).toBe("checkbox");
  expect(offline.checked).toBe("true");
  expect(offline.label).toBe("Offline cache");
  expect(offline.description).toContain("Keep recent notes on device");
  expect(app.accessibility("id:cg-c-realtime")!.checked).toBe("false");
  expect(app.accessibility("id:cg-c-backup")!.disabled).toBe(true);
  expect(app.enabled("id:cg-c-backup")).toBe(false);
  expect(app.accessibility("id:cg-ce-a")!.checked).toBe("true");
  expect(app.accessibility("id:cg-ce-b")!.checked).toBe("false");

  // Group label and list label typography.
  const groupLabel = app.spanStyle("text:Notification channels");
  expect(groupLabel.fontSize).toBe(14);
  expect(groupLabel.fontWeight).toBe(500);
  expect(groupLabel.color).toBe("#323236ff");
  const docLabel = app.spanStyle("text:Doc sync");
  expect(docLabel.fontSize).toBe(14);
  expect(docLabel.fontWeight).toBe(500);
  expect(docLabel.color).toBe("#09090bff");
  const digestLabel = app.spanStyle("text:Release digest");
  expect(digestLabel.fontWeight).toBe(400);
  expect(app.spanStyle("text:Locked").color).toBe("#a1a1aaff");
  const desc = app.spanStyle("text:Changes to shared docs");
  expect(desc.fontSize).toBe(14);
  expect(desc.fontWeight).toBe(400);
  expect(desc.color).toBe("#4c4c52ff");
  expect(app.spanStyle("text:Offline cache").fontWeight).toBe(500);
  expect(app.spanStyle("text:128 MB").fontSize).toBe(13);
  expect(app.spanStyle("text:128 MB").color).toBe("#4c4c52ff");

  // Card tiles: selected accent-border + selected fill; idle surface + border; disabled 45%.
  const sel = app.viewStyle("id:cg-c-offline")!;
  expect(sel.backgroundColor).toBe("#09090b0f");
  expect(sel.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(sel.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(sel.borderWidths).toEqual([1, 1, 1, 1]);
  const idle = app.viewStyle("id:cg-c-realtime")!;
  expect(idle.backgroundColor).toBe("#ffffffff");
  expect(idle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:cg-c-backup")!.opacity).toBeLessThan(0.5);
  // Card indicator boxes: checked accent, unchecked error edge, checked error fill.
  expect(app.viewStyle("id:cg-c-offline-indicator")!.backgroundColor).toBe("#09090bff");
  expect(app.layout("id:cg-c-offline-indicator")!.width).toBe(16);
  expect(app.layout("id:cg-c-offline-mark")!.width).toBe(11);
  expect(app.viewStyle("id:cg-ce-a")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.viewStyle("id:cg-ce-a")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:cg-ce-b")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.viewStyle("id:cg-ce-a-indicator")!.backgroundColor).toBe("#ce2d32ff");
  expect(app.viewStyle("id:cg-ce-b-indicator")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:cg-ce-b-indicator")!.borderColors?.[0]).toBe("#ce2d32ff");
  const err = app.spanStyle("text:Pick at least one destination");
  expect(err.color).toBe("#bf2328ff");
  expect(err.fontSize).toBe(13);
  expect(err.fontWeight).toBe(500);

  // List rows and cards meet the 44pt touch floor.
  expect(app.layout("id:cg-digest")!.height).toBeGreaterThanOrEqual(44);
  expect(app.layout("id:cg-sync")!.height).toBeGreaterThanOrEqual(44);
  expect(app.layout("id:cg-c-backup")!.height).toBeGreaterThanOrEqual(44);
});

test("ToneCheckboxGroup errors, required, aria aliases and locales", async () => {
  const app = await open("./entries/checkbox-group.tsx", { colorScheme: "light", width: 900, height: 1900 });
  const alert = app.accessibility("id:cg-cards-error-error")!;
  expect(alert.role).toBe("alert");
  expect(app.count("role:alert")).toBe(1);
  expect(app.accessibility("id:cg-cards-error")!.description).toBe("Pick at least one destination");
  expect(app.accessibility("id:cg-bool-error")!.label).toBe("Required channels");
  expect(app.accessibility("id:cg-aria-invalid")!.label).toBe("Kebab choices");
  expect(app.accessibility("id:cg-aria")!.label).toBe("Custom choices");
  expect(app.accessibility("id:cg-required")!.label).toBe("Required picks");
  expect(app.spanStyle("text:Required picks *").color).toBe("#323236ff");
  expect(app.spanStyle("text:Required picks *").fontSize).toBe(14);
  expect(app.accessibility("id:cg-zh")!.label).toBe("复选框组");
  expect(app.accessibility("id:cg-zh-tw")!.label).toBe("渠道");
  expect(app.accessibility("id:cg-zh-tw")!.children![0]!.checked).toBe("true");
  expect(app.spanStyle("text:渠道").color).toBe("#323236ff");
});

test("ToneCheckboxGroup toggles controlled, uncontrolled and disabled options", async () => {
  const app = await open("./entries/checkbox-group.tsx", { colorScheme: "light", width: 900, height: 1900 });

  await app.press("id:cg-digest");
  await app.waitFor("text:Channels sync,mentions,digest · log start | sync+mentions+digest", { timeout: 3000 });
  expect(app.accessibility("id:cg-digest")!.checked).toBe("true");
  await app.press("id:cg-sync");
  await app.waitFor("text:Channels mentions,digest · log start | sync+mentions+digest | mentions+digest", { timeout: 3000 });
  expect(app.accessibility("id:cg-sync")!.checked).toBe("false");
  await app.press("id:cg-sync");
  await app.waitFor("text:Channels mentions,digest,sync · log start | sync+mentions+digest | mentions+digest | mentions+digest+sync", { timeout: 3000 });
  expect(app.accessibility("id:cg-sync")!.checked).toBe("true");

  await app.press("id:cg-c-realtime");
  await app.waitFor("text:Scope offline,realtime · log start | offline+realtime", { timeout: 3000 });
  expect(app.viewStyle("id:cg-c-realtime")!.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:cg-c-realtime")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:cg-c-realtime-indicator")!.backgroundColor).toBe("#09090bff");
  await app.press("id:cg-c-offline");
  await app.waitFor("text:Scope realtime · log start | offline+realtime | realtime", { timeout: 3000 });
  expect(app.viewStyle("id:cg-c-offline")!.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:cg-c-offline")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:cg-c-offline-indicator")!.backgroundColor).toBe("#ffffffff");

  for (const id of ["cg-locked", "cg-c-backup", "cg-d1", "cg-d2"]) {
    let code = "";
    try {
      await app.press(`id:${id}`);
    } catch (e) {
      code = String((e as { code?: string }).code ?? e);
    }
    expect(code).toBe("ERR_NSH_TEST_DISABLED");
  }

  await app.press("id:cg-u-a");
  await app.waitFor("text:Uncontrolled b,a · log b | b+a", { timeout: 3000 });
  expect(app.accessibility("id:cg-u-a")!.checked).toBe("true");
  await app.press("id:cg-u-b");
  await app.waitFor("text:Uncontrolled a · log b | b+a | a", { timeout: 3000 });
  expect(app.accessibility("id:cg-u-b")!.checked).toBe("false");
  await app.press("id:cg-u-a");
  await app.waitFor("text:Uncontrolled  · log b | b+a | a | none", { timeout: 3000 });
  expect(app.accessibility("id:cg-u-a")!.checked).toBe("false");

  await app.press("id:cg-h-y");
  expect(app.accessibility("id:cg-h-y")!.checked).toBe("true");
  await app.press("id:cg-ce-b");
  expect(app.accessibility("id:cg-ce-b")!.checked).toBe("true");
  expect(app.viewStyle("id:cg-ce-b")!.borderColors?.[0]).toBe("#ce2d32ff");
  await app.press("id:cg-bool-one");
  expect(app.accessibility("id:cg-bool-one")!.checked).toBe("true");
  await app.press("id:cg-r");
  expect(app.accessibility("id:cg-r")!.checked).toBe("true");
  await app.press("id:cg-z");
  expect(app.accessibility("id:cg-z")!.checked).toBe("true");
});

test("ToneCheckboxGroup horizontal rows/cards and dark scheme", async () => {
  const app = await open("./entries/checkbox-group.tsx", { colorScheme: "light", width: 900, height: 1900 });
  const hx = app.layout("id:cg-h-x")!;
  const hy = app.layout("id:cg-h-y")!;
  const hz = app.layout("id:cg-h-z")!;
  expect(hy.y).toBe(hx.y);
  expect(hz.y).toBe(hx.y);
  expect(hy.x).toBe(hx.x + hx.width + 20);
  expect(hz.x).toBe(hy.x + hy.width + 20);
  const p1 = app.layout("id:cg-pc-1")!;
  const p2 = app.layout("id:cg-pc-2")!;
  const p3 = app.layout("id:cg-pc-3")!;
  expect(p2.y).toBe(p1.y);
  expect(p3.y).toBe(p1.y);
  expect(p2.x).toBe(p1.x + p1.width + 8);
  expect(p3.x).toBe(p2.x + p2.width + 8);
  expect(Math.abs(p1.width - p2.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(p2.width - p3.width)).toBeLessThanOrEqual(1);
  expect(p1.width).toBeGreaterThanOrEqual(280);
  expect(p3.x + p3.width).toBe(880);

  await app.press("id:toggle-scheme");
  expect(app.spanStyle("text:Notification channels").color).toBe("#d4d4d8ff");
  expect(app.spanStyle("text:Doc sync").color).toBe("#fafafaff");
  expect(app.spanStyle("text:Locked").color).toBe("#52525bff");
  expect(app.spanStyle("text:Changes to shared docs").color).toBe("#b4b4baff");
  expect(app.spanStyle("text:128 MB").color).toBe("#b4b4baff");
  expect(app.spanStyle("text:Pick at least one destination").color).toBe("#ff9592ff");
  const sel = app.viewStyle("id:cg-c-offline")!;
  expect(sel.backgroundColor).toBe("#ffffff1a");
  expect(sel.borderColors?.[0]).toBe("#fafafa33");
  expect(app.viewStyle("id:cg-c-offline-indicator")!.backgroundColor).toBe("#fafafaff");
  const idle = app.viewStyle("id:cg-c-realtime")!;
  expect(idle.backgroundColor).toBe("#171719ff");
  expect(idle.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:cg-c-backup")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:cg-c-backup")!.opacity).toBeLessThan(0.5);
  expect(app.viewStyle("id:cg-ce-a")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:cg-ce-a")!.borderColors?.[0]).toBe("#cb3c41ff");
  expect(app.viewStyle("id:cg-ce-a-indicator")!.backgroundColor).toBe("#c6292eff");
  expect(app.viewStyle("id:cg-ce-b-indicator")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:cg-ce-b-indicator")!.borderColors?.[0]).toBe("#c6292eff");
});
