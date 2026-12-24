import { expect, open, test } from "nsh/test";

test("ToneAlert renders semantic tones on the notice surface with title, body, icon and roles", async () => {
  const app = await open("./entries/alert.tsx", { colorScheme: "light", width: 900, height: 3000, platform: "linux" });
  await app.waitFor("text:Alert fixtures", { timeout: 3000 });
  await app.wait(150);

  // Surface: 1pt neutral edge, 16pt continuous corners, subtle paper, 14/10pt padding.
  const neutral = app.viewStyle("id:al-tone-neutral")!;
  expect(neutral.backgroundColor).toBe("#fafafaff");
  expect(neutral.borderColors![0]).toBe("#e8e8ebff");
  expect(neutral.borderWidths).toEqual([1, 1, 1, 1]);
  expect(neutral.cornerRadii).toEqual([16, 16, 16, 16]);
  const neutralBox = app.layout("id:al-tone-neutral")!;
  expect(neutralBox.x).toBe(20);
  expect(neutralBox.width).toBe(560);
  expect(neutralBox.height).toBeGreaterThanOrEqual(67);
  expect(neutralBox.height).toBeLessThanOrEqual(68);
  for (const tone of ["info", "success", "warning", "ai"]) {
    expect(app.viewStyle(`id:al-tone-${tone}`)!.backgroundColor).toBe("#fafafaff");
    expect(app.viewStyle(`id:al-tone-${tone}`)!.borderColors![0]).toBe("#e8e8ebff");
  }
  // Destructive (and the danger alias) uses the danger edge; only warning/destructive tint.
  const destructive = app.viewStyle("id:al-tone-destructive")!;
  expect(destructive.backgroundColor).toBe("#fafafaff");
  expect(destructive.borderColors![0]).toBe("#f4d1d2ff");
  expect(app.viewStyle("id:al-tone-danger")!.borderColors![0]).toBe("#f4d1d2ff");
  expect(app.viewStyle("id:al-tone-warning")!.borderColors![0]).toBe("#e8e8ebff");

  // Geometry: 15pt glyph at x+15, text column at x+40, title 21pt line, body 22.68pt line.
  const iconWrap = app.layout("id:al-tone-neutral-icon")!;
  expect(iconWrap.width).toBe(15);
  expect(iconWrap.height).toBe(15);
  expect(iconWrap.x).toBe(20 + 15);
  expect(iconWrap.y).toBe(99);
  const title = app.layout("id:al-tone-neutral-title")!;
  expect(title.x).toBe(20 + 40);
  expect(title.height).toBe(21);
  expect(app.layout("id:al-tone-neutral-body")!.y).toBe(title.y + 23);
  expect(app.layout("id:al-tone-neutral-body")!.height).toBe(22);
  const bodyWrap = app.layout("id:al-tone-neutral-body-wrap")!;
  expect(bodyWrap.x).toBe(60);
  expect(bodyWrap.height).toBe(45);

  // Typography: 14pt/600 tracked title (ink; danger ink for destructive), 14pt/400 secondary body.
  const neutralTitle = app.spanStyle("id:al-tone-neutral-title >> text:Neutral >> nth=0")!;
  expect(neutralTitle.fontSize).toBe(14);
  expect(neutralTitle.fontWeight).toBe(600);
  expect(neutralTitle.lineHeight).toBe(21);
  expect(neutralTitle.letterSpacing).toBeCloseTo(-0.21, 2);
  expect(neutralTitle.color).toBe("#09090bff");
  const destructiveTitle = app.spanStyle("id:al-tone-destructive-title >> text:Destructive >> nth=0")!;
  expect(destructiveTitle.color).toBe("#bf2328ff");
  expect(destructiveTitle.fontWeight).toBe(600);
  const body = app.spanStyle("id:al-tone-neutral-body >> text:Drafts save automatically after 30s idle. >> nth=0")!;
  expect(body.fontSize).toBe(14);
  expect(body.fontWeight).toBe(400);
  expect(body.lineHeight).toBeCloseTo(22.68, 2);
  expect(body.color).toBe("#323236ff");

  // Single-block alerts centre the glyph against the text; title-only is 43pt, body-only 45pt.
  const titleOnly = app.layout("id:al-title-only")!;
  const titleOnlyWrap = app.layout("id:al-title-only-body-wrap")!;
  const titleOnlyIcon = app.layout("id:al-title-only-icon")!;
  expect(titleOnly.height).toBe(43);
  expect(titleOnlyWrap.height).toBe(21);
  expect(titleOnlyIcon.width).toBe(15);
  expect(titleOnlyIcon.y).toBeGreaterThan(titleOnlyWrap.y);
  const bodyOnly = app.layout("id:al-body-only")!;
  const bodyOnlyWrap = app.layout("id:al-body-only-body-wrap")!;
  const bodyOnlyIcon = app.layout("id:al-body-only-icon")!;
  expect(bodyOnly.height).toBe(45);
  expect(bodyOnlyWrap.height).toBe(23);
  expect(bodyOnlyIcon.y).toBeGreaterThan(bodyOnlyWrap.y);

  // Roles: destructive announces as alert, live as status, static notices omit role.
  expect(app.accessibility("id:al-tone-neutral")!.role).toBeUndefined();
  expect(app.accessibility("id:al-tone-destructive")!.role).toBe("alert");
  expect(app.accessibility("id:al-tone-danger")!.role).toBe("alert");
  expect(app.accessibility("id:al-live")!.role).toBe("status");
  expect(app.accessibility("id:al-role-override")!.role).toBe("alert");
  expect(app.accessibility("id:al-role-none")!.role).toBeUndefined();
  expect(app.accessibility("id:al-labeled")!.label).toBe("Storage notice");
  expect(app.accessibility("id:al-tone-destructive")!.name).toBe(
    "Destructive handbook-v3 archived; public links paused."
  );

  // Custom glyph, JSX title/body and trailing action.
  expect(app.shows("id:al-jsx-icon-text")).toBe(true);
  expect(app.shows("id:al-jsx-title-text")).toBe(true);
  expect(app.shows("id:al-jsx-body-text")).toBe(true);
  expect(app.layout("id:al-jsx-icon")!.width).toBe(15);
  expect(app.layout("id:al-jsx-icon")!.height).toBe(15);
  expect(app.layout("id:al-jsx-action")!.height).toBe(28);
  expect(app.layout("id:al-jsx-trailing")!.width).toBe(app.layout("id:al-jsx-action")!.width);
  await app.press("id:al-jsx-action");
  await app.waitFor("text:action undo", { timeout: 2000 });
  expect(app.layout("id:al-icon-name-icon")!.width).toBe(15);
});

test("ToneAlert supports outline and soft variants across semantic tones", async () => {
  const app = await open("./entries/alert.tsx", { colorScheme: "light", width: 900, height: 3000, platform: "linux" });
  await app.waitFor("text:Alert fixtures", { timeout: 3000 });
  await app.wait(150);

  // Outline: transparent fill; destructive keeps the danger edge, others neutral.
  expect(app.viewStyle("id:al-outline-neutral")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:al-outline-neutral")!.borderColors![0]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:al-outline-destructive")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:al-outline-destructive")!.borderColors![0]).toBe("#f4d1d2ff");
  expect(app.viewStyle("id:al-outline-warning")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:al-outline-warning")!.borderColors![0]).toBe("#e8e8ebff");

  // Soft: neutral and ai stay on subtle paper (ai gets the strong edge).
  expect(app.viewStyle("id:al-soft-neutral")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:al-soft-neutral")!.borderColors![0]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:al-soft-ai")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:al-soft-ai")!.borderColors![0]).toBe("#d4d4d8ff");

  // Soft semantic fills and edges.
  const expected: ReadonlyArray<[string, string, string]> = [
    ["al-soft-info", "#f2f6fbff", "#d7e4f2ff"],
    ["al-soft-success", "#eef8f3ff", "#cde8dbff"],
    ["al-soft-warning", "#fcf8e3ff", "#eedfa4ff"],
    ["al-soft-destructive", "#fdf1f2ff", "#f4d1d2ff"],
  ];
  for (const [id, bg, edge] of expected) {
    const style = app.viewStyle(`id:${id}`)!;
    expect(style.backgroundColor).toBe(bg);
    expect(style.borderColors![0]).toBe(edge);
    expect(style.cornerRadii).toEqual([16, 16, 16, 16]);
  }
});

test("ToneAlert dismisses through a reveal collapse, honours controlled open and localises Dismiss", async () => {
  const app = await open("./entries/alert.tsx", { colorScheme: "light", width: 900, height: 3000, platform: "linux" });
  await app.waitFor("text:Alert fixtures", { timeout: 3000 });
  await app.wait(200);

  // Uncontrolled dismissible alert: 28pt ghost close at the top end, named Dismiss.
  expect(app.shows("id:al-dismiss-title")).toBe(true);
  const dismissBtn = app.accessibility("id:al-dismiss-dismiss")!;
  expect(dismissBtn.role).toBe("button");
  expect(dismissBtn.label).toBe("Dismiss");
  expect(app.layout("id:al-dismiss-dismiss")!.width).toBe(28);
  expect(app.layout("id:al-dismiss-dismiss")!.height).toBe(28);
  const alertBox = app.layout("id:al-dismiss")!;
  const dismissBox = app.layout("id:al-dismiss-dismiss")!;
  expect(dismissBox.x + dismissBox.width).toBe(alertBox.x + alertBox.width - 15);
  expect(dismissBox.y).toBe(alertBox.y + 11);
  await app.press("id:al-dismiss-dismiss");
  await app.waitUntil(() => !app.shows("id:al-dismiss-title"), { timeout: 3000 });
  expect(app.shows("id:al-dismiss")).toBe(false);
  expect(app.texts("id:al-dismiss-log")).toEqual(["dismiss open false · dismissed"]);

  // Controlled: dismiss reports but the parent owns visibility; buttons close and reopen.
  expect(app.shows("id:al-controlled-title")).toBe(true);
  await app.press("id:al-controlled-dismiss");
  await app.wait(300);
  expect(app.shows("id:al-controlled-title")).toBe(true);
  expect(app.texts("id:al-controlled-log")).toEqual(["controlled open false · dismissed"]);
  await app.press("id:al-ctrl-close");
  await app.waitUntil(() => !app.shows("id:al-controlled-title"), { timeout: 3000 });
  expect(app.shows("id:al-controlled")).toBe(false);
  await app.press("id:al-ctrl-open");
  await app.waitFor("id:al-controlled-title", { timeout: 3000 });
  expect(app.shows("id:al-controlled-title")).toBe(true);

  // Chinese dismiss label; uncontrolled press still works.
  expect(app.accessibility("id:al-zh-dismiss-dismiss")!.label).toBe("关闭提示");
  await app.press("id:al-zh-dismiss-dismiss");
  await app.waitUntil(() => !app.shows("id:al-zh-dismiss-title"), { timeout: 3000 });
  expect(app.shows("id:al-zh-dismiss")).toBe(false);
});

test("ToneAlert recolours every tone in dark and wraps in a narrow column", async () => {
  const app = await open("./entries/alert.tsx", { colorScheme: "light", width: 900, height: 3000, platform: "linux" });
  await app.waitFor("text:Alert fixtures", { timeout: 3000 });
  await app.wait(150);
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:al-tone-neutral")?.backgroundColor === "#121213ff", { timeout: 2000 });

  expect(app.viewStyle("id:al-tone-neutral")!.borderColors![0]).toBe("#262629ff");
  expect(app.viewStyle("id:al-tone-destructive")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:al-tone-destructive")!.borderColors![0]).toBe("#e5484d57");
  expect(app.viewStyle("id:al-soft-info")!.backgroundColor).toBe("#0070cc29");
  expect(app.viewStyle("id:al-soft-info")!.borderColors![0]).toBe("#0090ff57");
  expect(app.viewStyle("id:al-soft-success")!.backgroundColor).toBe("#1b7f6529");
  expect(app.viewStyle("id:al-soft-success")!.borderColors![0]).toBe("#29a38357");
  expect(app.viewStyle("id:al-soft-warning")!.backgroundColor).toBe("#ffc53d26");
  expect(app.viewStyle("id:al-soft-warning")!.borderColors![0]).toBe("#ffc53d52");
  expect(app.viewStyle("id:al-soft-destructive")!.backgroundColor).toBe("#cf2e3329");
  expect(app.viewStyle("id:al-soft-destructive")!.borderColors![0]).toBe("#e5484d57");
  expect(app.viewStyle("id:al-soft-ai")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:al-soft-ai")!.borderColors![0]).toBe("#3f3f44ff");
  expect(app.viewStyle("id:al-outline-neutral")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:al-outline-neutral")!.borderColors![0]).toBe("#262629ff");
  expect(app.spanStyle("id:al-tone-neutral-title >> text:Neutral >> nth=0")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:al-tone-destructive-title >> text:Destructive >> nth=0")!.color).toBe("#ff9592ff");
  expect(app.spanStyle("id:al-tone-neutral-body >> text:Drafts save automatically after 30s idle. >> nth=0")!.color).toBe("#d4d4d8ff");

  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:al-tone-neutral")?.backgroundColor === "#fafafaff", { timeout: 2000 });
  expect(app.viewStyle("id:al-tone-neutral")!.borderColors![0]).toBe("#e8e8ebff");
  expect(app.spanStyle("id:al-tone-neutral-title >> text:Neutral >> nth=0")!.color).toBe("#09090bff");
  expect(app.spanStyle("id:al-tone-neutral-body >> text:Drafts save automatically after 30s idle. >> nth=0")!.color).toBe("#323236ff");

  // Narrow 390pt: 358pt surface, wrapped title (3 lines) and body (7 lines), trailing stays inside the edge.
  const narrow = await open("./entries/alert-narrow.tsx", { colorScheme: "light", width: 390, height: 700, platform: "linux" });
  await narrow.waitFor("text:narrow alert fixture", { timeout: 3000 });
  await narrow.wait(150);
  const surface = narrow.layout("id:al-narrow")!;
  expect(surface.x).toBe(16);
  expect(surface.width).toBe(358);
  expect(surface.height).toBe(246);
  const narrowTitle = narrow.layout("id:al-narrow-title")!;
  expect(narrowTitle.x).toBe(56);
  expect(narrowTitle.width).toBe(180);
  expect(narrowTitle.height).toBe(63);
  const narrowBody = narrow.layout("id:al-narrow-body")!;
  expect(narrowBody.x).toBe(56);
  expect(narrowBody.width).toBe(180);
  expect(narrowBody.height).toBe(159);
  const trailing = narrow.layout("id:al-narrow-trailing")!;
  expect(trailing.x).toBe(248);
  expect(trailing.width).toBe(111);
  expect(trailing.height).toBe(28);
  expect(trailing.x + trailing.width).toBe(surface.x + surface.width - 15);
  expect(narrow.layout("id:al-narrow-action")!.width).toBe(77);
  expect(narrow.layout("id:al-narrow-dismiss")!.width).toBe(28);
  expect(narrow.accessibility("id:al-narrow-dismiss")!.label).toBe("Dismiss");
  expect(narrow.viewStyle("id:al-narrow-soft")!.backgroundColor).toBe("#eef8f3ff");
  expect(narrow.layout("id:al-narrow-soft")!.width).toBe(358);
});
