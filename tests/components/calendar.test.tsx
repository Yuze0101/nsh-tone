import { expect, open, test } from "nsh/test";

type Frame = { x: number; y: number; width: number; height: number };

function findLayoutNode(nodes: any[], testID: string): any {
  for (const node of nodes) {
    if (node.testID === testID) return node;
    const found = findLayoutNode(node.children ?? [], testID);
    if (found) return found;
  }
  return null;
}

function framesMatching(node: any, width: number, height: number): Frame[] {
  const out: Frame[] = [];
  const walk = (n: any) => {
    const f = n.frame as Frame | undefined;
    if (n.type === "view" && f && Math.abs(f.width - width) < 0.01 && Math.abs(f.height - height) < 0.01) {
      out.push(f);
    }
    for (const child of n.children ?? []) walk(child);
  };
  walk(node);
  return out;
}

function localISO(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

test("ToneCalendar draws Tone frames, grid geometry, header, labels and states", async () => {
  const app = await open("./entries/calendar.tsx", { colorScheme: "light", width: 1100, height: 1700 });
  await app.waitFor("text:Calendar fixtures", { timeout: 3000 });

  // Card frame: paper surface, 16pt radius, hairline border and soft shadow; plain drops the frame.
  const basic = app.layout("id:cal-basic")!;
  expect(basic.width).toBe(304);
  expect(basic.height).toBe(296);
  const card = app.viewStyle("id:cal-basic")!;
  expect(card.backgroundColor).toBe("#ffffffff");
  expect(card.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(card.borderWidths).toEqual([1, 1, 1, 1]);
  expect(card.borderColors?.[0]).toBe("#e8e8ebff");
  expect(card.boxShadow?.length).toBeGreaterThan(0);

  const plain = app.layout("id:cal-plain")!;
  expect(plain.width).toBe(304);
  expect(plain.height).toBe(270);
  const plainStyle = app.viewStyle("id:cal-plain")!;
  expect(plainStyle.backgroundColor ?? null).toBeNull();
  expect(plainStyle.cornerRadii ?? null).toBeNull();
  expect(plainStyle.borderWidths ?? null).toBeNull();
  expect(plainStyle.boxShadow ?? null).toBeNull();

  // Month grid, weekday ordering, multi-month width and localized/custom labels.
  expect(app.texts("id:cal-basic")[0]).toBe(
    "October2026SuMoTuWeThFrSa2728293012345678910111213141516171819202122232425262728293031",
  );
  expect(app.texts("id:cal-disabled")[0]!.startsWith("October2026MoTuWeThFrSaSu")).toBe(true);
  expect(app.texts("id:cal-multi")[0]!.startsWith("OctoberNovemberSuMoTuWeThFrSa")).toBe(true);
  expect(app.texts("id:cal-custom")[0]!.startsWith("十月2026日一二三四五六")).toBe(true);

  // Header: arrows in 76pt hit areas (68pt content + 4pt padding each side), four 36pt-tall children.
  const basicNode = findLayoutNode(app.layoutTree(), "cal-basic");
  const header = basicNode.children.find((c: any) => c.children?.length === 4 && c.frame.height === 36);
  expect(header.frame.x).toBe(basic.x + 13);
  expect(header.frame.width).toBe(278);
  expect(header.children.map((c: any) => c.frame.height)).toEqual([36, 36, 36, 36]);
  expect(header.children[0].frame.width).toBe(76);
  expect(header.children[3].frame.width).toBe(76);
  expect(header.children[0].frame.x).toBe(header.frame.x);
  expect(header.children[3].frame.x + header.children[3].frame.width).toBe(header.frame.x + header.frame.width);
  expect(header.children[1].frame.x).toBeGreaterThan(header.children[0].frame.x + header.children[0].frame.width);
  expect(header.children[2].frame.x).toBeGreaterThan(header.children[1].frame.x + header.children[1].frame.width);

  // Grid: seven 38×36 columns with 2pt gaps; weekdays + 5 October weeks = 42 cells.
  const cells = framesMatching(basicNode, 38, 36);
  expect(cells.length).toBe(42);
  const firstRow = cells.filter((c) => Math.abs(c.y - cells[0]!.y) < 0.01).sort((a, b) => a.x - b.x);
  expect(firstRow.length).toBe(7);
  expect(firstRow.map((c) => Math.round(c.x - firstRow[0]!.x))).toEqual([0, 40, 80, 120, 160, 200, 240]);

  // Multi-month fills 590pt and shows two weekday rows; each month gets 278pt.
  const multi = app.layout("id:cal-multi")!;
  expect(multi.width).toBe(590);
  expect(multi.height).toBe(296);
  const multiA11y = app.accessibility("id:cal-multi")!;
  expect(multiA11y.children!.filter((c) => c.role === "columnheader").length).toBe(14);
  expect(multiA11y.children!.filter((c) => c.role === "header").map((c) => c.label)).toEqual(["10 2026", "11 2026"]);

  // Accessibility: labelled root, arrows, weekdays, ISO day labels and selected day.
  const a11y = app.accessibility("id:cal-basic")!;
  expect(a11y.label).toBe("Pick a date");
  expect(a11y.children!.find((c) => c.label === "Previous month")?.role).toBe("button");
  expect(a11y.children!.find((c) => c.label === "Next month")?.role).toBe("button");
  expect(a11y.children!.filter((c) => c.role === "columnheader").map((c) => c.label)).toEqual(["0", "1", "2", "3", "4", "5", "6"]);
  expect(a11y.children!.find((c) => c.label === "2026-10-15")?.selected).toBe(true);
  expect(a11y.children!.find((c) => c.label === "2026-10-14")?.selected).toBe(false);

  // Tokens: selected primary with on-primary digits and 10pt radius; muted weekday; faint outside.
  const selectedStyle = app.viewStyle("id:cal-basic >> label:2026-10-15")!;
  expect(selectedStyle.backgroundColor).toBe("#09090bff");
  expect(selectedStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  const selectedText = app.spanStyle("id:cal-basic >> label:2026-10-15 >> text:15");
  expect(selectedText.color).toBe("#ffffffff");
  expect(selectedText.fontSize).toBe(13);
  expect(selectedText.fontWeight).toBe(500);
  expect(selectedText.lineHeight).toBe(18);
  expect(app.viewStyle("id:cal-basic >> label:2026-10-14")!.backgroundColor ?? null).toBeNull();
  expect(app.spanStyle("id:cal-basic >> label:2026-10-14 >> text:14").color).toBe("#09090bff");
  expect(app.spanStyle("id:cal-basic >> label:2026-09-27 >> text:27").color).toBe("#64646bff");
  const weekday = app.spanStyle("id:cal-basic >> label:0 >> text:Su");
  expect(weekday.color).toBe("#505056ff");
  expect(weekday.fontSize).toBe(12);
  expect(weekday.fontWeight).toBe(500);

  // Today (the current month's calendar opens on the engine's today): bolder digit and one 4pt accent dot.
  const now = new Date();
  const todayISO = localISO(now);
  const todayA11y = app.accessibility("id:cal-today")!;
  expect(todayA11y.children!.find((c) => c.label === todayISO)?.role).toBe("button");
  expect(app.spanStyle(`id:cal-today >> label:${todayISO} >> text:${now.getDate()}`).fontWeight).toBe(600);
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-`;
  const otherDay = todayA11y.children!.find((c) => c.label !== todayISO && c.label?.startsWith(monthPrefix) && c.role === "button")!;
  expect(app.spanStyle(`id:cal-today >> label:${otherDay.label} >> text:${Number(otherDay.label!.slice(-2))}`).fontWeight).toBe(500);
  const todayNode = findLayoutNode(app.layoutTree(), "cal-today");
  const dots = framesMatching(todayNode, 4, 4);
  expect(dots.length).toBe(1);
  const todayCell = app.layout(`id:cal-today >> label:${todayISO}`)!;
  expect(dots[0]!.x).toBeGreaterThanOrEqual(todayCell.x);
  expect(dots[0]!.x + 4).toBeLessThanOrEqual(todayCell.x + todayCell.width);
  expect(dots[0]!.y).toBeGreaterThan(todayCell.y + todayCell.height / 2);
  expect(dots[0]!.y + 4).toBeLessThanOrEqual(todayCell.y + todayCell.height);

  // Matchers: weekend array, before/after object, function predicate and from/to interval.
  const disabledA11y = app.accessibility("id:cal-disabled")!;
  expect(disabledA11y.children!.find((c) => c.label === "2026-10-03")?.disabled).toBe(true);
  expect(disabledA11y.children!.find((c) => c.label === "2026-10-04")?.disabled).toBe(true);
  expect(disabledA11y.children!.find((c) => c.label === "2026-10-05")?.disabled).toBe(false);
  const customA11y = app.accessibility("id:cal-custom")!;
  expect(customA11y.children!.find((c) => c.role === "button" && c.label === "上一月")).toBeTruthy();
  expect(customA11y.children!.find((c) => c.role === "button" && c.label === "下一月")).toBeTruthy();
  expect(customA11y.children!.find((c) => c.label === "2026-10-20")?.disabled).toBe(false);
  expect(customA11y.children!.find((c) => c.label === "2026-10-21")?.disabled).toBe(true);
  const fnA11y = app.accessibility("id:cal-fn")!;
  expect(fnA11y.children!.find((c) => c.label === "2026-10-13")?.disabled).toBe(true);
  expect(fnA11y.children!.find((c) => c.label === "2026-10-14")?.disabled).toBe(false);
  const fromToA11y = app.accessibility("id:cal-fromto")!;
  expect(["2026-10-09", "2026-10-10", "2026-10-11", "2026-10-12", "2026-10-13"].map((d) => fromToA11y.children!.find((c) => c.label === d)?.disabled)).toEqual([
    false,
    true,
    true,
    true,
    false,
  ]);

  // Custom renderItem draws all item content while Tone cells and states stay.
  const renderTexts = app.texts("id:cal-render")[0]!;
  expect(renderTexts.startsWith("<M102026>")).toBe(true);
  expect(renderTexts).toContain("★");
  expect(app.spanStyle("id:cal-render >> label:2026-10-15 >> text:★").color).toBe("#ffffffff");
  expect(app.viewStyle("id:cal-render >> label:2026-10-15")!.backgroundColor).toBe("#09090bff");
});

test("ToneCalendar picks dates and ranges, turns months and picks months and years", async () => {
  const app = await open("./entries/calendar.tsx", { colorScheme: "light", width: 1100, height: 1700, platform: "linux" });
  await app.waitFor("text:Calendar fixtures", { timeout: 3000 });

  // Single date: press moves selection and reports; hover keeps the primary selection.
  await app.press("id:cal-basic >> label:2026-10-20");
  await app.waitUntil(() => app.texts("id:cal-state")[0]!.startsWith("single:2026-10-20"), { timeout: 2000 });
  expect(app.texts("id:cal-changes")[0]).toBe("basic:2026-10-20");
  expect(app.viewStyle("id:cal-basic >> label:2026-10-20")!.backgroundColor).toBe("#09090bff");
  expect(app.spanStyle("id:cal-basic >> label:2026-10-20 >> text:20").color).toBe("#ffffffff");
  expect(app.viewStyle("id:cal-basic >> label:2026-10-15")!.backgroundColor ?? null).toBeNull();
  await app.hover("id:cal-basic >> label:2026-10-20");
  await app.wait(80);
  expect(app.viewStyle("id:cal-basic >> label:2026-10-20")!.backgroundColor).toBe("#09090bff");
  expect(app.spanStyle("id:cal-basic >> label:2026-10-20 >> text:20").color).toBe("#ffffffff");

  // Previous / Next turn the shown month without changing the value; the selected day stays marked.
  await app.press("id:cal-basic >> label:Next month");
  await app.waitUntil(() => app.texts("id:cal-basic")[0]!.startsWith("November2026"), { timeout: 2000 });
  expect(app.texts("id:cal-state")[0]!.startsWith("single:2026-10-20")).toBe(true);
  expect(app.viewStyle("id:cal-basic >> label:2026-11-20")!.backgroundColor ?? null).toBeNull();
  await app.press("id:cal-basic >> label:Previous month");
  await app.waitUntil(() => app.texts("id:cal-basic")[0]!.startsWith("October2026"), { timeout: 2000 });
  expect(app.viewStyle("id:cal-basic >> label:2026-10-20")!.backgroundColor).toBe("#09090bff");

  // Month view: toggle opens twelve months with the shown one selected; picking September returns to its days.
  await app.press("id:cal-basic >> label:10");
  await app.waitUntil(() => app.accessibility("id:cal-basic")!.children!.some((c) => c.role === "button" && c.label === "9"), { timeout: 2000 });
  let acc = app.accessibility("id:cal-basic")!;
  expect(acc.children!.find((c) => c.label === "10" && c.role === "button")!.selected).toBe(true);
  expect(acc.children!.filter((c) => c.role === "button" && /^\d+$/.test(c.label ?? "") && Number(c.label) >= 1 && Number(c.label) <= 12).length).toBe(13);
  expect(acc.children!.filter((c) => c.role === "button" && c.selected).length).toBe(2);
  await app.press("id:cal-basic >> label:9");
  await app.waitUntil(() => app.texts("id:cal-basic")[0]!.startsWith("September2026"), { timeout: 2000 });
  expect(app.texts("id:cal-state")[0]!.startsWith("single:2026-10-20")).toBe(true);

  // Year view: year toggle opens 20 years around the shown year; Next / Previous page by twenty; picking 2027 returns to days.
  await app.press("id:cal-basic >> label:2026");
  await app.waitUntil(() => app.accessibility("id:cal-basic")!.children!.some((c) => c.role === "button" && c.label === "2016"), { timeout: 2000 });
  acc = app.accessibility("id:cal-basic")!;
  expect(acc.children!.filter((c) => c.role === "button" && c.selected).length).toBe(2);
  expect(acc.children!.some((c) => c.label === "2036" && c.role === "button")).toBe(false);
  await app.press("id:cal-basic >> label:Next month");
  await app.waitUntil(() => app.accessibility("id:cal-basic")!.children!.some((c) => c.label === "2036"), { timeout: 2000 });
  acc = app.accessibility("id:cal-basic")!;
  expect(acc.children!.some((c) => c.label === "2055")).toBe(true);
  expect(acc.children!.some((c) => c.label === "2026" && c.role === "button")).toBe(true);
  expect(acc.children!.find((c) => c.label === "2026" && c.role === "button")!.selected).toBe(true);
  expect(acc.children!.filter((c) => c.role === "button" && c.selected).length).toBe(1);
  await app.press("id:cal-basic >> label:Previous month");
  await app.waitUntil(() => app.accessibility("id:cal-basic")!.children!.some((c) => c.label === "2016"), { timeout: 2000 });
  await app.press("id:cal-basic >> label:2027");
  await app.waitUntil(() => app.texts("id:cal-basic")[0]!.startsWith("September2027"), { timeout: 2000 });
  expect(app.texts("id:cal-state")[0]!.startsWith("single:2026-10-20")).toBe(true);
  await app.press("id:cal-basic >> label:2027-09-21");
  await app.waitUntil(() => app.texts("id:cal-state")[0]!.startsWith("single:2027-09-21"), { timeout: 2000 });
  expect(app.texts("id:cal-changes")[0]).toBe("basic:2026-10-20|basic:2027-09-21");
  expect(app.viewStyle("id:cal-basic >> label:2027-09-21")!.backgroundColor).toBe("#09090bff");

  // Range: start / end are primary pills, middles are a soft square band.
  expect(app.viewStyle("id:cal-range >> label:2026-10-06")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:cal-range >> label:2026-10-06")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.viewStyle("id:cal-range >> label:2026-10-08")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:cal-range >> label:2026-10-08")!.cornerRadii ?? null).toBeNull();
  expect(app.spanStyle("id:cal-range >> label:2026-10-08 >> text:8").color).toBe("#09090bff");
  expect(app.viewStyle("id:cal-range >> label:2026-10-14")!.backgroundColor).toBe("#09090bff");
  expect(app.spanStyle("id:cal-range >> label:2026-10-14 >> text:14").color).toBe("#ffffffff");
  const rangeA11y = app.accessibility("id:cal-range")!;
  expect(["2026-10-05", "2026-10-06", "2026-10-08", "2026-10-14", "2026-10-15"].map((d) => rangeA11y.children!.find((c) => c.label === d)?.selected)).toEqual([
    false,
    true,
    true,
    true,
    false,
  ]);

  const changesBeforeRange = app.texts("id:cal-changes")[0]!;
  await app.press("id:cal-range >> label:2026-10-20");
  await app.waitUntil(() => app.texts("id:cal-state")[0]!.includes('range:["2026-10-20",null]'), { timeout: 2000 });
  expect(app.texts("id:cal-starts")[0]).toBe('range:["2026-10-20",null]');
  expect(app.texts("id:cal-changes")[0]).toBe(changesBeforeRange);
  expect(app.viewStyle("id:cal-range >> label:2026-10-20")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:cal-range >> label:2026-10-08")!.backgroundColor ?? null).toBeNull();

  // Hover previews the half range: middles soft hover squares, the hovered end pill.
  await app.hover("id:cal-range >> label:2026-10-23");
  await app.wait(80);
  expect(app.viewStyle("id:cal-range >> label:2026-10-21")!.backgroundColor).toBe("#09090b0a");
  expect(app.viewStyle("id:cal-range >> label:2026-10-21")!.cornerRadii ?? null).toBeNull();
  expect(app.viewStyle("id:cal-range >> label:2026-10-22")!.backgroundColor).toBe("#09090b0a");
  expect(app.viewStyle("id:cal-range >> label:2026-10-23")!.backgroundColor).toBe("#09090b0a");
  expect(app.viewStyle("id:cal-range >> label:2026-10-23")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.viewStyle("id:cal-range >> label:2026-10-24")!.backgroundColor ?? null).toBeNull();
  expect(app.spanStyle("id:cal-range >> label:2026-10-22 >> text:22").color).toBe("#09090bff");

  await app.press("id:cal-range >> label:2026-10-23");
  await app.waitUntil(() => app.texts("id:cal-state")[0]!.includes('range:["2026-10-20","2026-10-23"]'), { timeout: 2000 });
  expect(app.texts("id:cal-changes")[0]!.endsWith('range:["2026-10-20","2026-10-23"]')).toBe(true);
  expect(app.texts("id:cal-starts")[0]).toBe('range:["2026-10-20",null]');
  expect(app.viewStyle("id:cal-range >> label:2026-10-20")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:cal-range >> label:2026-10-21")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:cal-range >> label:2026-10-21")!.cornerRadii ?? null).toBeNull();
  expect(app.viewStyle("id:cal-range >> label:2026-10-22")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:cal-range >> label:2026-10-23")!.backgroundColor).toBe("#09090bff");
  expect(app.spanStyle("id:cal-range >> label:2026-10-23 >> text:23").color).toBe("#ffffffff");
  expect(app.spanStyle("id:cal-range >> label:2026-10-21 >> text:21").color).toBe("#09090bff");
  expect(app.viewStyle("id:cal-range >> label:2026-10-24")!.backgroundColor ?? null).toBeNull();

  // An earlier day starts a fresh range; the second press completes it.
  const changesBeforeSecond = app.texts("id:cal-changes")[0]!;
  await app.press("id:cal-range >> label:2026-10-18");
  await app.waitUntil(() => app.texts("id:cal-state")[0]!.includes('range:["2026-10-18",null]'), { timeout: 2000 });
  expect(app.texts("id:cal-starts")[0]).toBe('range:["2026-10-20",null]|range:["2026-10-18",null]');
  expect(app.texts("id:cal-changes")[0]).toBe(changesBeforeSecond);
  await app.press("id:cal-range >> label:2026-10-22");
  await app.waitUntil(() => app.texts("id:cal-state")[0]!.includes('range:["2026-10-18","2026-10-22"]'), { timeout: 2000 });
  expect(app.texts("id:cal-changes")[0]!.endsWith('range:["2026-10-18","2026-10-22"]')).toBe(true);
  expect(app.viewStyle("id:cal-range >> label:2026-10-19")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:cal-range >> label:2026-10-20")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:cal-range >> label:2026-10-21")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:cal-range >> label:2026-10-22")!.backgroundColor).toBe("#09090bff");

  // Disabled days refuse presses and leave the value alone; enabled days still report.
  for (const [sel, enabledSel, expectedChanges] of [
    ["id:cal-disabled >> label:2026-10-03", "id:cal-disabled >> label:2026-10-15", "disabled:2026-10-15"],
    ["id:cal-fn >> label:2026-10-13", "id:cal-fn >> label:2026-10-15", "fn:2026-10-15"],
    ["id:cal-fromto >> label:2026-10-11", "id:cal-fromto >> label:2026-10-13", "fromto:2026-10-13"],
    ["id:cal-custom >> label:2026-10-21", "id:cal-custom >> label:2026-10-20", "custom:2026-10-20"],
  ] as const) {
    const before = app.texts("id:cal-changes")[0]!;
    let code = "";
    try {
      await app.press(sel);
    } catch (error) {
      code = (error as { code?: string }).code ?? "";
    }
    expect(code).toBe("ERR_NSH_TEST_DISABLED");
    expect(app.texts("id:cal-changes")[0]).toBe(before);
    await app.press(enabledSel);
    await app.waitUntil(() => (app.texts("id:cal-changes")[0] ?? "").endsWith(expectedChanges), { timeout: 2000 });
  }

  // Custom renderItem arrows navigate and its cells still report picks and show selected styling.
  await app.press("id:cal-render >> label:Next month");
  await app.waitUntil(() => app.texts("id:cal-render")[0]!.startsWith("<M112026>"), { timeout: 2000 });
  await app.press("id:cal-render >> label:Previous month");
  await app.waitUntil(() => app.texts("id:cal-render")[0]!.startsWith("<M102026>"), { timeout: 2000 });
  await app.press("id:cal-render >> label:2026-10-16");
  await app.waitUntil(() => (app.texts("id:cal-changes")[0] ?? "").endsWith("render:2026-10-16"), { timeout: 2000 });
  expect(app.viewStyle("id:cal-render >> label:2026-10-16")!.backgroundColor).toBe("#09090bff");
  expect(app.spanStyle("id:cal-render >> label:2026-10-16 >> text:16").color).toBe("#ffffffff");
  expect(app.viewStyle("id:cal-render >> label:2026-10-15")!.backgroundColor ?? null).toBeNull();
});

test("ToneCalendar handles keyboard day moves, month paging, week ends and year jumps", async () => {
  const app = await open("./entries/calendar-keyboard.tsx", { colorScheme: "light", width: 700, height: 700, platform: "linux" });
  await app.waitFor("text:October", { timeout: 3000 });
  expect(app.texts("id:kb-state")[0]).toBe("2026-10-15|none");

  // Five Tab stops: Previous, month toggle, year toggle, Next, then the day grid on the selected day.
  for (let i = 0; i < 5; i++) await app.keyboard.press("tab");
  expect(app.texts("id:kb-state")[0]).toBe("2026-10-15|none");
  await app.keyboard.press("right");
  await app.keyboard.press("space");
  await app.waitUntil(() => app.texts("id:kb-state")[0] === "2026-10-16|2026-10-16", { timeout: 2000 });

  // Page Down moves the cursor a month and turns the calendar; Enter picks it.
  await app.keyboard.press("pagedown");
  await app.waitUntil(() => app.texts("id:kb")[0]!.startsWith("November2026"), { timeout: 2000 });
  expect(app.texts("id:kb-state")[0]).toBe("2026-10-16|2026-10-16");
  await app.keyboard.press("enter");
  await app.waitUntil(() => app.texts("id:kb-state")[0] === "2026-11-16|2026-10-16|2026-11-16", { timeout: 2000 });

  // Home / End move to the week's Sunday / Saturday; Space picks each.
  await app.keyboard.press("home");
  await app.keyboard.press("space");
  await app.waitUntil(() => app.texts("id:kb-state")[0] === "2026-11-15|2026-10-16|2026-11-16|2026-11-15", { timeout: 2000 });
  await app.keyboard.press("end");
  await app.keyboard.press("space");
  await app.waitUntil(
    () => app.texts("id:kb-state")[0] === "2026-11-21|2026-10-16|2026-11-16|2026-11-15|2026-11-21",
    { timeout: 2000 },
  );

  // Shift+Page Up jumps a year without picking; Shift+Page Down returns to 2026.
  await app.keyboard.press("shift+pageup");
  await app.waitUntil(() => app.texts("id:kb")[0]!.startsWith("November2025"), { timeout: 2000 });
  expect(app.texts("id:kb-state")[0]).toBe("2026-11-21|2026-10-16|2026-11-16|2026-11-15|2026-11-21");
  await app.keyboard.press("shift+pagedown");
  await app.waitUntil(() => app.texts("id:kb")[0]!.startsWith("November2026"), { timeout: 2000 });
  expect(app.texts("id:kb-state")[0]).toBe("2026-11-21|2026-10-16|2026-11-16|2026-11-15|2026-11-21");
});

test("ToneCalendar follows dark tokens live", async () => {
  const app = await open("./entries/calendar.tsx", { colorScheme: "light", width: 1100, height: 1700, platform: "linux" });
  await app.waitFor("text:Calendar fixtures", { timeout: 3000 });
  await app.press("id:cal-scheme");
  await app.waitUntil(() => app.viewStyle("id:cal-basic")?.backgroundColor === "#171719ff", { timeout: 2000 });

  const card = app.viewStyle("id:cal-basic")!;
  expect(card.backgroundColor).toBe("#171719ff");
  expect(card.borderColors?.[0]).toBe("#262629ff");
  expect(card.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(card.boxShadow?.length).toBeGreaterThan(0);
  expect(app.viewStyle("id:cal-basic >> label:2026-10-15")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:cal-basic >> label:2026-10-15 >> text:15").color).toBe("#0a0a0bff");
  expect(app.spanStyle("id:cal-basic >> label:2026-10-14 >> text:14").color).toBe("#fafafaff");
  expect(app.spanStyle("id:cal-basic >> label:0 >> text:Su").color).toBe("#b4b4baff");
  expect(app.spanStyle("id:cal-basic >> label:2026-09-27 >> text:27").color).toBe("#94949bff");
  expect(app.viewStyle("id:cal-range >> label:2026-10-06")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:cal-range >> label:2026-10-08")!.backgroundColor).toBe("#ffffff1a");
  expect(app.viewStyle("id:cal-range >> label:2026-10-08")!.cornerRadii ?? null).toBeNull();
  expect(app.spanStyle("id:cal-range >> label:2026-10-08 >> text:8").color).toBe("#fafafaff");
  expect(app.spanStyle("id:cal-range >> label:2026-10-06 >> text:6").color).toBe("#0a0a0bff");
  await app.hover("id:cal-range >> label:2026-10-06");
  await app.wait(80);
  expect(app.viewStyle("id:cal-range >> label:2026-10-06")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:cal-range >> label:2026-10-06 >> text:6").color).toBe("#0a0a0bff");
});
