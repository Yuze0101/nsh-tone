import { expect, open, test } from "nsh/test";

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/command-dialog.tsx", {
    colorScheme,
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.waitFor("text:Command dialog fixtures", { timeout: 3000 });
  return app;
}

function textOf(app: any, id: string): string {
  return app.texts(`id:${id}`)[0] ?? "";
}

test("ToneCommandDialog renders a grouped palette card and selects with Return", async () => {
  const app = await boot();
  await app.press("id:cmd-open");
  await app.waitFor("role:listbox[Commands]", { timeout: 3000 });
  for (const s of ["Go to", "Go to Inbox", "⌘1", "Actions", "New Message", "Export Mailbox", "Appearance", "Dark Appearance", "Theme", "Move", "Run", "11 items"]) {
    expect(app.texts().join("|")).toContain(s);
  }
  expect(app.shows("role:option[Go to Inbox]")).toBe(true);
  expect(app.enabled("role:option[Export Mailbox]")).toBe(false);
  expect(app.texts("id:cmd-palette-footer")[0]).toContain("11 items");

  // Card geometry and surface tokens.
  const card = app.layout("id:cmd-palette-card")!;
  const cardStyle = app.viewStyle("id:cmd-palette-card")!;
  expect(card.width).toBe(512);
  expect(card.height).toBe(374);
  expect(card.x).toBe(194);
  expect(card.y).toBe(96);
  expect(cardStyle.backgroundColor).toBe("#ffffffff");
  expect(cardStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(cardStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(cardStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(cardStyle.boxShadow!.length).toBeGreaterThanOrEqual(1);
  const list = app.layout("role:listbox[Commands]")!;
  expect(list.x).toBe(195);
  expect(list.y).toBe(142);
  expect(list.width).toBe(510);
  expect(list.height).toBe(288);
  const row = app.layout("role:option[Go to Inbox]")!;
  expect(row.x).toBe(201);
  expect(row.y).toBe(172);
  expect(row.width).toBe(498);
  expect(row.height).toBe(36);
  const input = app.layout("text:Search commands…")!;
  expect(input.x).toBe(236);
  expect(input.y).toBe(111);
  expect(input.width).toBe(398);
  const close = app.layout("id:cmd-palette-close")!;
  expect(close.x).toBe(644);
  expect(close.y).toBe(105);
  expect(close.width).toBe(45);
  expect(close.height).toBe(28);
  const footer = app.layout("id:cmd-palette-footer")!;
  expect(footer.y).toBe(430);
  expect(footer.height).toBe(39);
  expect(app.spanStyle("text:Go to Inbox")!.color).toBe("#09090bff");
  expect(app.spanStyle("text:Export Mailbox")!.color).toBe("#09090bff");

  // The 288pt list scrolls its rows.
  await app.wheel("role:listbox[Commands]", { y: 120 });
  await app.wait(150);
  const scrolled = app.layout("role:option[Go to Inbox]");
  expect(scrolled === null || scrolled.y < row.y).toBe(true);
  await app.wheel("role:listbox[Commands]", { y: -120 });
  await app.wait(150);

  // Return runs the highlighted first command and closes with reason select.
  await app.keyboard.press("enter");
  await app.waitUntil(() => !app.shows("role:listbox[Commands]"), { timeout: 3000 });
  await app.waitFor("text:run:inbox", { timeout: 3000 });
  expect(textOf(app, "cmd-pick")).toContain("pick:go-inbox");
  expect(textOf(app, "cmd-log")).toContain("false:select");
});

test("ToneCommandDialog filters natively, counts matches, clears and handles empty queries", async () => {
  const app = await boot();
  await app.press("id:cmd-open");
  await app.waitFor("role:listbox[Commands]", { timeout: 3000 });

  await app.type("text:Search commands…", "theme");
  await app.waitUntil(() => !app.shows("role:option[Go to Inbox]"), { timeout: 3000 });
  expect(app.shows("role:option[Dark Appearance]")).toBe(true);
  expect(app.shows("role:option[Light Appearance]")).toBe(true);
  expect(textOf(app, "cmd-palette-footer")).toContain("2 items");
  expect(textOf(app, "cmd-query")).toContain("query:theme");

  // Clear button resets the query and count.
  await app.press("id:cmd-palette-clear");
  await app.waitFor("role:option[Go to Inbox]", { timeout: 3000 });
  expect(textOf(app, "cmd-palette-footer")).toContain("11 items");
  expect(textOf(app, "cmd-query")).toContain("query:");

  // Empty state, Escape clears query first, second Escape closes.
  await app.type("text:Search commands…", "zzz");
  await app.waitFor("text:No matching commands", { timeout: 3000 });
  expect(textOf(app, "cmd-palette-footer")).toContain("0 items");
  await app.keyboard.press("escape");
  await app.waitFor("role:option[Go to Inbox]", { timeout: 3000 });
  expect(app.shows("role:listbox[Commands]")).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("role:listbox[Commands]"), { timeout: 3000 });
  expect(textOf(app, "cmd-log")).toContain("cancel-attempt");
  expect(textOf(app, "cmd-log")).toContain("false:cancel");

  // Disabled command takes no Return; Escape leaves the palette open then closes.
  await app.press("id:cmd-open");
  await app.waitFor("role:listbox[Commands]", { timeout: 3000 });
  await app.type("text:Search commands…", "export");
  await app.waitFor("role:option[Export Mailbox]", { timeout: 3000 });
  expect(app.enabled("role:option[Export Mailbox]")).toBe(false);
  await app.keyboard.press("enter");
  await app.wait(100);
  expect(app.shows("role:listbox[Commands]")).toBe(true);
  expect(textOf(app, "cmd-run")).toBe("run:none");
  await app.keyboard.press("escape");
  await app.waitFor("role:option[Go to Inbox]", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("role:listbox[Commands]"), { timeout: 3000 });
});

test("ToneCommandDialog moves the highlight with arrows, presses rows and uses the ESC button", async () => {
  const app = await boot();
  await app.press("id:cmd-open");
  await app.waitFor("role:listbox[Commands]", { timeout: 3000 });

  await app.type("text:Search commands…", "go to");
  await app.waitUntil(() => app.count("role:option") === 4, { timeout: 3000 });
  await app.keyboard.press("down");
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.waitUntil(() => !app.shows("role:listbox[Commands]"), { timeout: 3000 });
  expect(textOf(app, "cmd-run")).toContain("archive");
  expect(textOf(app, "cmd-pick")).toContain("go-archive");

  // Pressing a row chooses it and closes.
  await app.press("id:cmd-open");
  await app.waitFor("role:listbox[Commands]", { timeout: 3000 });
  await app.press("role:option[Star Conversation]");
  await app.waitUntil(() => !app.shows("role:listbox[Commands]"), { timeout: 3000 });
  expect(textOf(app, "cmd-run")).toContain("star");
  expect(textOf(app, "cmd-pick")).toContain("star");

  // The header ESC button closes immediately with cancel.
  await app.press("id:cmd-open");
  await app.waitFor("role:listbox[Commands]", { timeout: 3000 });
  await app.press("id:cmd-palette-close");
  await app.waitUntil(() => !app.shows("role:listbox[Commands]"), { timeout: 3000 });
  expect(textOf(app, "cmd-log")).toContain("false:cancel");
});

test("ToneCommandDialog follows dark scheme tokens", async () => {
  const app = await boot("dark");
  await app.press("id:cmd-open");
  await app.waitFor("role:listbox[Commands]", { timeout: 3000 });
  const cardStyle = app.viewStyle("id:cmd-palette-card")!;
  expect(cardStyle.backgroundColor).toBe("#1d1d20ff");
  expect(cardStyle.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("text:Go to Inbox")!.color).toBe("#fafafaff");
  expect(app.spanStyle("text:/^Go to$/")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("role:option[Dark Appearance] >> text:Theme")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("text:Move")!.color).toBe("#b4b4baff");
});
