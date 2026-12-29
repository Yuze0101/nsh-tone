import { expect, open, test } from "nsh/test";

test("ToneCallout renders six semantic tones on the notice paper with labels, citations and roles", async () => {
  const app = await open("./entries/callout.tsx", { colorScheme: "light", width: 900, height: 4200, platform: "linux" });
  await app.waitFor("text:Callout fixtures", { timeout: 3000 });
  await app.wait(300);

  // Shared paper: 1pt neutral edge on all sides, 16pt continuous corners, subtle fill, 14/10pt padding.
  const neutral = app.viewStyle("id:co-tone-neutral")!;
  expect(neutral.backgroundColor).toBe("#fafafaff");
  expect(neutral.borderWidths).toEqual([1, 1, 1, 1]);
  expect(neutral.borderColors![0]).toBe("#e8e8ebff");
  expect(neutral.cornerRadii).toEqual([16, 16, 16, 16]);
  const neutralBox = app.layout("id:co-tone-neutral")!;
  expect(neutralBox.x).toBe(20);
  expect(neutralBox.width).toBe(560);
  expect(neutralBox.height).toBe(122);
  for (const tone of ["info", "success", "warning", "ai"]) {
    expect(app.viewStyle(`id:co-tone-${tone}`)!.backgroundColor).toBe("#fafafaff");
    expect(app.viewStyle(`id:co-tone-${tone}`)!.borderColors![0]).toBe("#e8e8ebff");
  }
  // Destructive, danger alias and the variant alias take the danger edge.
  expect(app.viewStyle("id:co-tone-destructive")!.borderColors![0]).toBe("#f4d1d2ff");
  expect(app.viewStyle("id:co-tone-destructive")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:co-tone-danger")!.borderColors![0]).toBe("#f4d1d2ff");
  expect(app.viewStyle("id:co-variant")!.borderColors![0]).toBe("#f4d1d2ff");
  expect(app.viewStyle("id:co-tone-warning")!.borderColors![0]).toBe("#e8e8ebff");

  // Default localized headings, one per tone.
  expect(app.texts("id:co-tone-neutral-title")).toEqual(["Note"]);
  expect(app.texts("id:co-tone-info-title")).toEqual(["Info"]);
  expect(app.texts("id:co-tone-success-title")).toEqual(["Tip"]);
  expect(app.texts("id:co-tone-warning-title")).toEqual(["Warning"]);
  expect(app.texts("id:co-tone-destructive-title")).toEqual(["Critical"]);
  expect(app.texts("id:co-tone-danger-title")).toEqual(["Critical"]);
  expect(app.texts("id:co-tone-ai-title")).toEqual(["AI Note"]);
  expect(app.texts("id:co-variant-title")).toEqual(["Critical"]);
  expect(app.texts("id:co-zh-neutral-title")).toEqual(["备注"]);
  expect(app.texts("id:co-zh-ai-title")).toEqual(["智能建议"]);

  // Geometry (neutral): 15pt glyph 2pt down, title row, 6pt-inset body, 8pt-gapped cite.
  const icon = app.layout("id:co-tone-neutral-icon")!;
  expect(icon.width).toBe(15);
  expect(icon.height).toBe(15);
  expect(icon.x).toBe(35);
  expect(icon.y).toBe(196);
  const title = app.layout("id:co-tone-neutral-title")!;
  expect(title.x).toBe(60);
  expect(title.y).toBe(194);
  expect(title.width).toBe(505);
  expect(title.height).toBe(21);
  const bodyWrap = app.layout("id:co-tone-neutral-body-wrap")!;
  expect(bodyWrap.x).toBe(60);
  expect(bodyWrap.y).toBe(215);
  expect(bodyWrap.width).toBe(505);
  expect(bodyWrap.height).toBe(79);
  const body = app.layout("id:co-tone-neutral-body")!;
  expect(body.x).toBe(60);
  expect(body.y).toBe(221);
  expect(body.width).toBe(505);
  expect(body.height).toBe(46);
  const cite = app.layout("id:co-tone-neutral-cite")!;
  expect(cite.x).toBe(60);
  expect(cite.y).toBe(275);
  expect(cite.width).toBe(505);
  expect(cite.height).toBe(19);

  // Typography: 14/600 tracked title, 14/400 body at body leading, 13/500 muted upright cite.
  const titleStyle = app.spanStyle("id:co-tone-neutral-title >> text:Note >> nth=0")!;
  expect(titleStyle.fontSize).toBe(14);
  expect(titleStyle.fontWeight).toBe(600);
  expect(titleStyle.lineHeight).toBe(21);
  expect(titleStyle.letterSpacing).toBeCloseTo(-0.21, 2);
  expect(titleStyle.color).toBe("#09090bff");
  expect(app.spanStyle("id:co-tone-destructive-title >> text:Critical >> nth=0")!.color).toBe("#bf2328ff");
  const bodyStyle = app.spanStyle(
    "id:co-tone-neutral-body >> text:Only measurable latency belongs in an SLO and every assumption needs a benchmark. >> nth=0"
  )!;
  expect(bodyStyle.fontSize).toBe(14);
  expect(bodyStyle.fontWeight).toBe(400);
  expect(bodyStyle.lineHeight).toBeCloseTo(22.68, 2);
  expect(bodyStyle.color).toBe("#323236ff");
  const citeStyle = app.spanStyle("text:— Release Runbook · v2.4")!;
  expect(citeStyle.fontSize).toBe(13);
  expect(citeStyle.fontWeight).toBe(500);
  expect(citeStyle.lineHeight).toBeCloseTo(19.5, 1);
  expect(citeStyle.color).toBe("#4c4c52ff");
  expect(citeStyle.italic).toBe(false);

  // Roles and names: destructive/danger/variant alert, static callouts omit role; labels compose.
  expect(app.accessibility("id:co-tone-neutral")!.role).toBeUndefined();
  expect(app.accessibility("id:co-tone-info")!.role).toBeUndefined();
  expect(app.accessibility("id:co-tone-destructive")!.role).toBe("alert");
  expect(app.accessibility("id:co-tone-danger")!.role).toBe("alert");
  expect(app.accessibility("id:co-variant")!.role).toBe("alert");
  expect(app.accessibility("id:co-tone-neutral")!.name).toBe(
    "Note Only measurable latency belongs in an SLO and every assumption needs a benchmark. — Release Runbook · v2.4"
  );
  expect(app.accessibility("id:co-role-override")!.role).toBe("alert");
  expect(app.accessibility("id:co-role-none")!.role).toBeUndefined();
  expect(app.accessibility("id:co-labeled")!.label).toBe("Design note");
  expect(app.layout("id:co-tone-info")!.height).toBe(94);
  expect(app.layout("id:co-tone-warning")!.height).toBe(71);
  expect(app.layout("id:co-tone-destructive")!.height).toBe(72);
  expect(app.layout("id:co-icon-name-icon")!.width).toBe(15);
});

test("ToneCallout supports untitled rows, citations, custom JSX, actions and dismiss collapse", async () => {
  const app = await open("./entries/callout.tsx", { colorScheme: "light", width: 900, height: 4200, platform: "linux" });
  await app.waitFor("text:Callout fixtures", { timeout: 3000 });
  await app.wait(300);

  // Untitled (title=null): top-aligned 10pt row with the glyph 2.125pt down and the body taking the width.
  const plain = app.layout("id:co-no-title")!;
  expect(plain.height).toBe(45);
  expect(plain.width).toBe(560);
  expect(app.layout("id:co-no-title-icon")).toMatchObject({ x: 35, y: 952, width: 15, height: 15 });
  expect(app.layout("id:co-no-title-body-wrap")).toMatchObject({ x: 60, y: 950, width: 505, height: 23 });
  expect(app.layout("id:co-no-title-body")).toMatchObject({ x: 60, y: 950, width: 505, height: 23 });
  expect(app.accessibility("id:co-no-title")!.role).toBeUndefined();
  expect(app.accessibility("id:co-no-title")!.name).toBe("Only measurable latency belongs in an SLO.");
  expect(app.texts("id:co-no-title-cite-cite")).toEqual(["— Runbook"]);
  expect(app.layout("id:co-no-title-cite")!.height).toBe(72);

  // Untitled dismissible: 28×28 close at the row end; pressing collapses the whole callout.
  expect(app.layout("id:co-no-title-dismiss")!.height).toBe(50);
  const plainDismiss = app.accessibility("id:co-no-title-dismiss-dismiss")!;
  expect(plainDismiss.role).toBe("button");
  expect(plainDismiss.label).toBe("Dismiss callout");
  expect(app.layout("id:co-no-title-dismiss-dismiss")).toMatchObject({ x: 537, y: 1003, width: 28, height: 28 });

  // Header action: 62×28 at the trailing edge, title stays at x=60, pressing logs.
  expect(app.layout("id:co-action")!.height).toBe(102);
  expect(app.layout("id:co-action-title")).toMatchObject({ x: 60, y: 1224, width: 435, height: 21 });
  expect(app.layout("id:co-action-trailing")).toMatchObject({ x: 503, y: 1220, width: 62, height: 28 });
  expect(app.layout("id:co-action-btn")).toMatchObject({ width: 62, height: 28 });
  await app.press("id:co-action-btn");
  await app.waitUntil(() => app.texts("id:co-action-log")[0] === "action apply", { timeout: 2000 });

  // Custom JSX glyph/title/body/citation/action.
  expect(app.shows("id:co-jsx-icon-text")).toBe(true);
  expect(app.shows("id:co-jsx-title-text")).toBe(true);
  expect(app.shows("id:co-jsx-body-text")).toBe(true);
  expect(app.shows("id:co-jsx-cite-text")).toBe(true);
  expect(app.layout("id:co-jsx-icon")).toMatchObject({ x: 35, y: 1332, width: 15, height: 15 });
  expect(app.layout("id:co-jsx-action")).toMatchObject({ x: 510, y: 1330, width: 55, height: 28 });
  expect(app.layout("id:co-jsx-cite")!.height).toBe(19);
  expect(app.accessibility("id:co-jsx")!.name).toBe("Rich heading Swap Rich body content — Handbook");
  await app.press("id:co-jsx-action");
  await app.waitUntil(() => app.texts("id:co-action-log")[0] === "action swap", { timeout: 2000 });
  expect(app.shows("id:co-cite-jsx-text")).toBe(true);
  expect(app.layout("id:co-cite-jsx-cite")!.height).toBe(19);

  // Titled dismiss: 28×28 close centred in the 28pt title row, label Dismiss callout, log on dismiss.
  expect(app.layout("id:co-dismiss")!.height).toBe(79);
  expect(app.layout("id:co-dismiss-title")).toMatchObject({ x: 60, y: 1549, width: 469, height: 21 });
  expect(app.layout("id:co-dismiss-dismiss")).toMatchObject({ x: 537, y: 1545, width: 28, height: 28 });
  expect(app.layout("id:co-dismiss-body")).toMatchObject({ x: 60, y: 1579, width: 505, height: 23 });
  expect(app.accessibility("id:co-dismiss-dismiss")!.label).toBe("Dismiss callout");
  await app.press("id:co-dismiss-dismiss");
  await app.waitUntil(() => !app.shows("id:co-dismiss-title"), { timeout: 3000 });
  expect(app.shows("id:co-dismiss")).toBe(false);
  expect(app.texts("id:co-dismiss-log")).toEqual(["dismiss dismissed"]);

  // Untitled dismiss logs separately and collapses too.
  await app.press("id:co-no-title-dismiss-dismiss");
  await app.waitUntil(() => !app.shows("id:co-no-title-dismiss-body"), { timeout: 3000 });
  expect(app.shows("id:co-no-title-dismiss")).toBe(false);
  expect(app.texts("id:co-dismiss-log")).toEqual(["dismiss plain dismissed"]);
});

test("ToneCallout toggles collapsible bodies, honours controlled open and reports changes", async () => {
  const app = await open("./entries/callout.tsx", { colorScheme: "light", width: 900, height: 4200, platform: "linux" });
  await app.waitFor("text:Callout fixtures", { timeout: 3000 });
  await app.wait(300);

  // Uncontrolled collapsible: trigger spans the title slot with −4/−2 margins and a trailing chevron.
  const trigger = app.accessibility("id:co-collapse-trigger")!;
  expect(trigger.role).toBe("button");
  expect(trigger.name).toBe("Collapsible callout");
  expect(trigger.expanded).toBe(true);
  expect(app.layout("id:co-collapse-trigger")).toMatchObject({ x: 56, y: 1789, width: 513, height: 25 });
  expect(app.layout("id:co-collapse-title")).toMatchObject({ x: 60, y: 1791, width: 483, height: 21 });
  expect(app.layout("id:co-collapse-chevron")).toMatchObject({ x: 551, y: 1795, width: 14, height: 14 });
  expect(app.layout("id:co-collapse-body-wrap")).toMatchObject({ x: 60, y: 1812, width: 505, height: 29 });
  expect(app.layout("id:co-collapse-body")).toMatchObject({ x: 60, y: 1818, width: 505, height: 23 });
  expect(app.layout("id:co-collapse")!.height).toBe(72);

  await app.press("id:co-collapse-trigger");
  await app.waitUntil(() => !app.shows("id:co-collapse-body"), { timeout: 3000 });
  expect(app.texts("id:co-collapse-log")).toEqual(["collapse open false"]);
  expect(app.accessibility("id:co-collapse-trigger")!.expanded).toBe(false);
  expect(app.layout("id:co-collapse")!.height).toBe(43);
  await app.press("id:co-collapse-trigger");
  await app.waitFor("id:co-collapse-body", { timeout: 3000 });
  expect(app.texts("id:co-collapse-log")).toEqual(["collapse open true"]);
  expect(app.accessibility("id:co-collapse-trigger")!.expanded).toBe(true);
  await app.wait(500);
  expect(app.layout("id:co-collapse")!.height).toBeGreaterThanOrEqual(71);
  expect(app.layout("id:co-collapse")!.height).toBeLessThanOrEqual(72);

  // Starts closed: no body in the tree, 43pt header only, opens on trigger press.
  expect(app.shows("id:co-collapse-closed-body")).toBe(false);
  expect(app.layout("id:co-collapse-closed")!.height).toBe(43);
  expect(app.accessibility("id:co-collapse-closed-trigger")!.expanded).toBe(false);
  await app.press("id:co-collapse-closed-trigger");
  await app.waitFor("id:co-collapse-closed-body", { timeout: 3000 });
  expect(app.accessibility("id:co-collapse-closed-trigger")!.expanded).toBe(true);
  await app.wait(500);
  expect(app.layout("id:co-collapse-closed")!.height).toBeGreaterThanOrEqual(71);
  expect(app.layout("id:co-collapse-closed")!.height).toBeLessThanOrEqual(72);

  // Controlled: trigger press reports but the parent owns open; close/open buttons drive the body.
  expect(app.accessibility("id:co-collapse-controlled-trigger")!.expanded).toBe(true);
  await app.press("id:co-collapse-controlled-trigger");
  await app.wait(300);
  expect(app.texts("id:co-controlled-log")).toEqual(["controlled open false"]);
  expect(app.shows("id:co-collapse-controlled-body")).toBe(true);
  expect(app.accessibility("id:co-collapse-controlled-trigger")!.expanded).toBe(true);
  await app.press("id:co-ctrl-close");
  await app.waitUntil(() => !app.shows("id:co-collapse-controlled-body"), { timeout: 3000 });
  expect(app.layout("id:co-collapse-controlled")!.height).toBe(43);
  await app.press("id:co-collapse-controlled-trigger");
  await app.wait(300);
  expect(app.texts("id:co-controlled-log")).toEqual(["controlled open true"]);
  expect(app.shows("id:co-collapse-controlled-body")).toBe(false);
  await app.press("id:co-ctrl-open");
  await app.waitFor("id:co-collapse-controlled-body", { timeout: 3000 });
  await app.wait(500);
  expect(app.layout("id:co-collapse-controlled")!.height).toBeGreaterThanOrEqual(71);
  expect(app.layout("id:co-collapse-controlled")!.height).toBeLessThanOrEqual(72);
});

test("ToneCallout recolours in dark and wraps with trigger, actions and citation in a narrow column", async () => {
  const app = await open("./entries/callout.tsx", { colorScheme: "light", width: 900, height: 4200, platform: "linux" });
  await app.waitFor("text:Callout fixtures", { timeout: 3000 });
  await app.wait(300);
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:co-tone-neutral")?.backgroundColor === "#121213ff", { timeout: 2000 });
  expect(app.viewStyle("id:co-tone-neutral")!.borderColors![0]).toBe("#262629ff");
  expect(app.viewStyle("id:co-tone-destructive")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:co-tone-destructive")!.borderColors![0]).toBe("#e5484d57");
  expect(app.viewStyle("id:co-tone-warning")!.borderColors![0]).toBe("#262629ff");
  expect(app.spanStyle("id:co-tone-neutral-title >> text:Note >> nth=0")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:co-tone-destructive-title >> text:Critical >> nth=0")!.color).toBe("#ff9592ff");
  expect(
    app.spanStyle(
      "id:co-tone-neutral-body >> text:Only measurable latency belongs in an SLO and every assumption needs a benchmark. >> nth=0"
    )!.color
  ).toBe("#d4d4d8ff");
  expect(app.spanStyle("text:— Release Runbook · v2.4")!.color).toBe("#b4b4baff");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:co-tone-neutral")?.backgroundColor === "#fafafaff", { timeout: 2000 });
  expect(app.viewStyle("id:co-tone-neutral")!.borderColors![0]).toBe("#e8e8ebff");
  expect(app.spanStyle("id:co-tone-neutral-title >> text:Note >> nth=0")!.color).toBe("#09090bff");
  expect(
    app.spanStyle(
      "id:co-tone-neutral-body >> text:Only measurable latency belongs in an SLO and every assumption needs a benchmark. >> nth=0"
    )!.color
  ).toBe("#323236ff");
  expect(app.spanStyle("text:— Release Runbook · v2.4")!.color).toBe("#4c4c52ff");

  // Narrow 390pt: title wraps inside the trigger beside the trailing action and dismiss; body and cite fill 303pt.
  const narrow = await open("./entries/callout-narrow.tsx", { colorScheme: "light", width: 390, height: 900, platform: "linux" });
  await narrow.waitFor("text:narrow callout fixture", { timeout: 3000 });
  await narrow.wait(300);
  expect(narrow.layout("id:co-narrow")).toMatchObject({ x: 16, y: 16, width: 358, height: 166 });
  expect(narrow.layout("id:co-narrow-icon")).toMatchObject({ x: 31, y: 29, width: 15, height: 15 });
  expect(narrow.layout("id:co-narrow-title")).toMatchObject({ x: 56, y: 27, width: 179, height: 42 });
  expect(narrow.layout("id:co-narrow-trigger")).toMatchObject({ x: 52, y: 25, width: 209, height: 46 });
  expect(narrow.layout("id:co-narrow-chevron")).toMatchObject({ x: 243, y: 41, width: 14, height: 14 });
  expect(narrow.layout("id:co-narrow-trailing")).toMatchObject({ x: 265, y: 34, width: 94, height: 28 });
  expect(narrow.layout("id:co-narrow-action")).toMatchObject({ x: 265, y: 34, width: 62, height: 28 });
  expect(narrow.layout("id:co-narrow-dismiss")).toMatchObject({ x: 331, y: 34, width: 28, height: 28 });
  expect(narrow.layout("id:co-narrow-body-wrap")).toMatchObject({ x: 56, y: 69, width: 303, height: 102 });
  expect(narrow.layout("id:co-narrow-body")).toMatchObject({ x: 56, y: 75, width: 303, height: 68 });
  expect(narrow.layout("id:co-narrow-cite")).toMatchObject({ x: 56, y: 151, width: 303, height: 20 });
  expect(narrow.layout("id:co-narrow-plain")).toMatchObject({ x: 16, y: 194, width: 358, height: 44 });
  expect(narrow.layout("id:co-narrow-plain-icon")).toMatchObject({ x: 31, y: 207, width: 15, height: 15 });
  expect(narrow.layout("id:co-narrow-plain-body-wrap")).toMatchObject({ x: 56, y: 205, width: 303, height: 22 });

  // Collapsible + dismissible together: trigger hides body and cite, dismiss still collapses the whole card.
  expect(narrow.accessibility("id:co-narrow-trigger")!.expanded).toBe(true);
  expect(narrow.accessibility("id:co-narrow-dismiss")!.label).toBe("Dismiss callout");
  await narrow.press("id:co-narrow-trigger");
  await narrow.waitUntil(() => !narrow.shows("id:co-narrow-body"), { timeout: 3000 });
  expect(narrow.layout("id:co-narrow")!.height).toBeLessThan(166);
  expect(narrow.shows("id:co-narrow-cite")).toBe(false);
  expect(narrow.accessibility("id:co-narrow-trigger")!.expanded).toBe(false);
  await narrow.press("id:co-narrow-dismiss");
  await narrow.waitUntil(() => !narrow.shows("id:co-narrow-title"), { timeout: 3000 });
  expect(narrow.shows("id:co-narrow")).toBe(false);
});
