import { expect, open, test } from "nsh/test";

test("ToneBanner renders edge-to-edge tones with inline title/body, roles and actions", async () => {
  const app = await open("./entries/banner.tsx", { colorScheme: "light", width: 900, height: 2400, platform: "linux" });
  await app.waitFor("text:Banner fixtures", { timeout: 3000 });
  await app.wait(200);

  // Surface: full-width bar, 1pt top and bottom edges only, subtle paper, no corners.
  const neutral = app.viewStyle("id:bn-tone-neutral")!;
  expect(neutral.backgroundColor).toBe("#fafafaff");
  expect(neutral.borderColors![0]).toBe("#e8e8ebff");
  expect(neutral.borderWidths).toEqual([1, 0, 1, 0]);
  const neutralBox = app.layout("id:bn-tone-neutral")!;
  expect(neutralBox.x).toBe(20);
  expect(neutralBox.width).toBe(560);
  expect(neutralBox.height).toBe(42);
  for (const tone of ["info", "success", "warning", "ai"]) {
    expect(app.viewStyle(`id:bn-tone-${tone}`)!.backgroundColor).toBe("#fafafaff");
    expect(app.viewStyle(`id:bn-tone-${tone}`)!.borderColors![0]).toBe("#e8e8ebff");
  }
  // Destructive (and the danger alias) swaps to the danger edge; warning stays neutral paper.
  expect(app.viewStyle("id:bn-tone-destructive")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:bn-tone-destructive")!.borderColors![0]).toBe("#f4d1d2ff");
  expect(app.viewStyle("id:bn-tone-danger")!.borderColors![0]).toBe("#f4d1d2ff");
  expect(app.viewStyle("id:bn-tone-warning")!.borderColors![0]).toBe("#e8e8ebff");

  // Geometry: 15pt glyph at x+16, baseline copy row after a 10pt gap, 8pt title/body gap.
  const iconWrap = app.layout("id:bn-tone-neutral-icon")!;
  expect(iconWrap.width).toBe(15);
  expect(iconWrap.height).toBe(15);
  expect(iconWrap.x).toBe(20 + 16);
  expect(iconWrap.y).toBe(99);
  const title = app.layout("id:bn-tone-neutral-title")!;
  expect(title.x).toBe(20 + 16 + 15 + 10);
  expect(title.height).toBe(20);
  const body = app.layout("id:bn-tone-neutral-body")!;
  expect(body.x).toBe(title.x + title.width + 8);
  expect(body.height).toBe(19);
  const copy = app.layout("id:bn-tone-neutral-copy")!;
  expect(copy.x).toBe(61);
  expect(copy.width).toBe(503);
  expect(copy.height).toBe(20);

  // Typography: 14pt/600 title at 1.45em (20.3), 14pt/400 body at 1.375em (19.25).
  const neutralTitle = app.spanStyle("id:bn-tone-neutral-title >> text:Neutral >> nth=0")!;
  expect(neutralTitle.fontSize).toBe(14);
  expect(neutralTitle.fontWeight).toBe(600);
  expect(neutralTitle.lineHeight).toBeCloseTo(20.3, 1);
  expect(neutralTitle.letterSpacing).toBe(0);
  expect(neutralTitle.color).toBe("#09090bff");
  const destructiveTitle = app.spanStyle("id:bn-tone-destructive-title >> text:Destructive >> nth=0")!;
  expect(destructiveTitle.color).toBe("#bf2328ff");
  expect(destructiveTitle.fontWeight).toBe(600);
  const neutralBody = app.spanStyle(
    "id:bn-tone-neutral-body >> text:Maintenance window Sunday 02:00–02:15. >> nth=0"
  )!;
  expect(neutralBody.fontSize).toBe(14);
  expect(neutralBody.fontWeight).toBe(400);
  expect(neutralBody.lineHeight).toBeCloseTo(19.25, 2);
  expect(neutralBody.color).toBe("#323236ff");

  // Sizes: sm uses 6pt vertical padding; title-only and body-only keep the md bar height.
  expect(app.layout("id:bn-sm")!.height).toBe(35);
  expect(app.layout("id:bn-title-only")!.height).toBe(42);
  expect(app.layout("id:bn-body-only")!.height).toBe(41);

  // Roles: destructive alerts, titled banners are named regions, untitled static banners omit role.
  expect(app.accessibility("id:bn-tone-neutral")!.role).toBe("region");
  expect(app.accessibility("id:bn-tone-neutral")!.label).toBe("Neutral");
  expect(app.accessibility("id:bn-tone-destructive")!.role).toBe("alert");
  expect(app.accessibility("id:bn-tone-destructive")!.label).toBe("Destructive");
  expect(app.accessibility("id:bn-tone-danger")!.role).toBe("alert");
  expect(app.accessibility("id:bn-body-only")!.role).toBeUndefined();
  expect(app.accessibility("id:bn-body-only")!.name).toBe("Body only banner without a title.");
  expect(app.accessibility("id:bn-jsx")!.role).toBe("region");
  expect(app.accessibility("id:bn-jsx")!.label).toBe("Announcement banner");
  expect(app.accessibility("id:bn-zh-region")!.label).toBe("系统通知横幅");
  expect(app.accessibility("id:bn-labeled")!.label).toBe("Release notice");
  expect(app.accessibility("id:bn-role-override")!.role).toBe("alert");
  expect(app.accessibility("id:bn-role-none")!.role).toBeUndefined();

  // Custom glyph, JSX title/body and trailing action.
  expect(app.shows("id:bn-jsx-icon-text")).toBe(true);
  expect(app.shows("id:bn-jsx-title-text")).toBe(true);
  expect(app.shows("id:bn-jsx-body-text")).toBe(true);
  expect(app.layout("id:bn-jsx-icon")!.width).toBe(15);
  expect(app.layout("id:bn-jsx-icon")!.height).toBe(15);
  expect(app.layout("id:bn-jsx-action")!.height).toBe(28);
  expect(app.layout("id:bn-jsx-trailing")!.width).toBe(app.layout("id:bn-jsx-action")!.width);
  await app.press("id:bn-jsx-action");
  await app.waitFor("text:action details", { timeout: 2000 });
  expect(app.layout("id:bn-icon-name-icon")!.width).toBe(15);
});

test("ToneBanner supports accent and solid variants across semantic tones", async () => {
  const app = await open("./entries/banner.tsx", { colorScheme: "light", width: 900, height: 2400, platform: "linux" });
  await app.waitFor("text:Banner fixtures", { timeout: 3000 });
  await app.wait(200);

  // Accent: semantic soft fills and edges; neutral/ai recessed with strong edge.
  const accent: ReadonlyArray<[string, string, string]> = [
    ["bn-accent-neutral", "#f4f4f5ff", "#d4d4d8ff"],
    ["bn-accent-info", "#f2f6fbff", "#d7e4f2ff"],
    ["bn-accent-success", "#eef8f3ff", "#cde8dbff"],
    ["bn-accent-warning", "#fcf8e3ff", "#eedfa4ff"],
    ["bn-accent-destructive", "#fdf1f2ff", "#f4d1d2ff"],
    ["bn-accent-ai", "#f4f4f5ff", "#d4d4d8ff"],
  ];
  for (const [id, bg, edge] of accent) {
    const style = app.viewStyle(`id:${id}`)!;
    expect(style.backgroundColor).toBe(bg);
    expect(style.borderColors![0]).toBe(edge);
    expect(style.borderWidths).toEqual([1, 0, 1, 0]);
  }

  // Solid: primary fill / on-primary ink; destructive danger-solid; transparent edge.
  expect(app.viewStyle("id:bn-solid-neutral")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:bn-solid-neutral")!.borderColors![0]).toBe("#00000000");
  expect(app.viewStyle("id:bn-solid-destructive")!.backgroundColor).toBe("#ce2d32ff");
  expect(app.viewStyle("id:bn-solid-destructive")!.borderColors![0]).toBe("#00000000");
  for (const tone of ["info", "success", "warning", "ai"]) {
    expect(app.viewStyle(`id:bn-solid-${tone}`)!.backgroundColor).toBe("#09090bff");
  }
  expect(app.spanStyle("id:bn-solid-neutral-title >> text:Solid Neutral >> nth=0")!.color).toBe("#ffffffff");
  expect(
    app.spanStyle("id:bn-solid-neutral-body >> text:Maintenance window Sunday 02:00–02:15. >> nth=0")!.color
  ).toBe("#ffffffff");
  expect(
    app.spanStyle("id:bn-solid-destructive-title >> text:Solid Destructive >> nth=0")!.color
  ).toBe("#ffffffff");
  expect(app.viewStyle("id:bn-solid-dismiss")!.backgroundColor).toBe("#09090bff");
});

test("ToneBanner dismisses through a reveal collapse, honours controlled open and localises Dismiss", async () => {
  const app = await open("./entries/banner.tsx", { colorScheme: "light", width: 900, height: 2400, platform: "linux" });
  await app.waitFor("text:Banner fixtures", { timeout: 3000 });
  await app.wait(200);

  // Uncontrolled dismissible banner: 28pt ghost close at the trailing edge, named Dismiss banner.
  expect(app.shows("id:bn-dismiss-title")).toBe(true);
  const dismissBtn = app.accessibility("id:bn-dismiss-dismiss")!;
  expect(dismissBtn.role).toBe("button");
  expect(dismissBtn.label).toBe("Dismiss banner");
  const dismissBox = app.layout("id:bn-dismiss-dismiss")!;
  expect(dismissBox.width).toBe(28);
  expect(dismissBox.height).toBe(28);
  const bannerBox = app.layout("id:bn-dismiss")!;
  expect(dismissBox.x + dismissBox.width).toBe(bannerBox.x + bannerBox.width - 16);
  expect(Math.abs(dismissBox.y + dismissBox.height / 2 - (bannerBox.y + bannerBox.height / 2))).toBeLessThanOrEqual(1);
  await app.press("id:bn-dismiss-dismiss");
  await app.waitUntil(() => !app.shows("id:bn-dismiss-title"), { timeout: 3000 });
  expect(app.shows("id:bn-dismiss")).toBe(false);
  expect(app.texts("id:bn-dismiss-log")).toEqual(["dismiss open false · dismissed"]);

  // Controlled: dismiss reports but the parent owns visibility; buttons close and reopen.
  expect(app.shows("id:bn-controlled-title")).toBe(true);
  await app.press("id:bn-controlled-dismiss");
  await app.wait(300);
  expect(app.shows("id:bn-controlled-title")).toBe(true);
  expect(app.texts("id:bn-controlled-log")).toEqual(["controlled open false · dismissed"]);
  await app.press("id:bn-ctrl-close");
  await app.waitUntil(() => !app.shows("id:bn-controlled-title"), { timeout: 3000 });
  expect(app.shows("id:bn-controlled")).toBe(false);
  await app.press("id:bn-ctrl-open");
  await app.waitFor("id:bn-controlled-title", { timeout: 3000 });
  expect(app.shows("id:bn-controlled-title")).toBe(true);

  // Chinese dismiss label; uncontrolled press still works.
  expect(app.accessibility("id:bn-zh-dismiss-dismiss")!.label).toBe("关闭横幅");
  await app.press("id:bn-zh-dismiss-dismiss");
  await app.waitUntil(() => !app.shows("id:bn-zh-dismiss-title"), { timeout: 3000 });
  expect(app.shows("id:bn-zh-dismiss")).toBe(false);

  // Solid banner dismiss button keeps the 28×28 target and uses the on-primary glyph.
  expect(app.accessibility("id:bn-solid-dismiss-dismiss")!.label).toBe("Dismiss banner");
  expect(app.layout("id:bn-solid-dismiss-dismiss")!.width).toBe(28);
  await app.press("id:bn-solid-dismiss-dismiss");
  await app.waitUntil(() => !app.shows("id:bn-solid-dismiss-title"), { timeout: 3000 });
  expect(app.shows("id:bn-solid-dismiss")).toBe(false);
});

test("ToneBanner recolours in dark, wraps in a narrow column and stays sticky while scrolling", async () => {
  const app = await open("./entries/banner.tsx", { colorScheme: "light", width: 900, height: 2400, platform: "linux" });
  await app.waitFor("text:Banner fixtures", { timeout: 3000 });
  await app.wait(200);
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:bn-tone-neutral")?.backgroundColor === "#121213ff", { timeout: 2000 });

  expect(app.viewStyle("id:bn-tone-neutral")!.borderColors![0]).toBe("#262629ff");
  expect(app.viewStyle("id:bn-tone-destructive")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:bn-tone-destructive")!.borderColors![0]).toBe("#e5484d57");
  expect(app.viewStyle("id:bn-accent-neutral")!.backgroundColor).toBe("#0f0f10ff");
  expect(app.viewStyle("id:bn-accent-neutral")!.borderColors![0]).toBe("#3f3f44ff");
  expect(app.viewStyle("id:bn-accent-info")!.backgroundColor).toBe("#0070cc29");
  expect(app.viewStyle("id:bn-accent-info")!.borderColors![0]).toBe("#0090ff57");
  expect(app.viewStyle("id:bn-solid-neutral")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:bn-solid-destructive")!.backgroundColor).toBe("#c6292eff");
  expect(app.viewStyle("id:bn-solid-dismiss")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:bn-tone-neutral-title >> text:Neutral >> nth=0")!.color).toBe("#fafafaff");
  expect(
    app.spanStyle("id:bn-tone-neutral-body >> text:Maintenance window Sunday 02:00–02:15. >> nth=0")!.color
  ).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:bn-tone-destructive-title >> text:Destructive >> nth=0")!.color).toBe("#ff9592ff");

  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:bn-tone-neutral")?.backgroundColor === "#fafafaff", { timeout: 2000 });
  expect(app.viewStyle("id:bn-tone-neutral")!.borderColors![0]).toBe("#e8e8ebff");
  expect(app.spanStyle("id:bn-tone-neutral-title >> text:Neutral >> nth=0")!.color).toBe("#09090bff");

  // Narrow 390pt: the leading row shrinks beside the trailing actions and the body wraps at 180pt.
  const narrow = await open("./entries/banner-narrow.tsx", { colorScheme: "light", width: 390, height: 700, platform: "linux" });
  await narrow.waitFor("text:narrow banner fixture", { timeout: 3000 });
  await narrow.wait(200);
  const surface = narrow.layout("id:bn-narrow")!;
  expect(surface.x).toBe(16);
  expect(surface.width).toBe(358);
  expect(surface.height).toBe(121);
  const narrowTitle = narrow.layout("id:bn-narrow-title")!;
  expect(narrowTitle.x).toBe(57);
  expect(narrowTitle.width).toBe(147);
  expect(narrowTitle.height).toBe(20);
  const narrowBody = narrow.layout("id:bn-narrow-body")!;
  expect(narrowBody.x).toBe(57);
  expect(narrowBody.width).toBe(180);
  expect(narrowBody.height).toBe(77);
  const trailing = narrow.layout("id:bn-narrow-trailing")!;
  expect(trailing.x).toBe(253);
  expect(trailing.width).toBe(105);
  expect(trailing.height).toBe(28);
  expect(trailing.x + trailing.width).toBe(surface.x + surface.width - 16);
  expect(narrow.layout("id:bn-narrow-action")!.width).toBe(69);
  expect(narrow.layout("id:bn-narrow-dismiss")!.width).toBe(28);
  expect(narrow.accessibility("id:bn-narrow-dismiss")!.label).toBe("Dismiss banner");
  expect(narrow.viewStyle("id:bn-narrow-accent")!.backgroundColor).toBe("#eef8f3ff");
  expect(narrow.layout("id:bn-narrow-accent")!.width).toBe(358);

  // Sticky: the banner pins to the scroll viewport's top edge once the page scrolls.
  const before = narrow.layout("id:bn-sticky")!;
  expect(before.y).toBe(16);
  const wrapper = narrow.layout("id:bn-sticky-wrap")!;
  expect(wrapper.width).toBe(358);
  await narrow.wheel("id:bn-narrow-page", { y: 300 });
  await narrow.wait(300);
  expect(narrow.layout("id:bn-sticky")!.y).toBe(0);
  expect(narrow.layout("id:bn-sticky")!.hidden).toBe(false);
  expect(narrow.layout("id:bn-narrow")!.y).toBeLessThan(0);
});
