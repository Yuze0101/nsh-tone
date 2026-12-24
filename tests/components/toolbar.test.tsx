import { expect, open, test } from "nsh/test";

test("ToneToolbar renders raised/outline/ghost bars, groups, rules and controls presses", async () => {
  const app = await open("./entries/toolbar.tsx", { colorScheme: "light", width: 900, height: 620 });
  await app.waitFor("text:Toolbar fixtures", { timeout: 3000 });

  // Toolbar role and named groups in tree order; red disabled in History.
  const root = app.accessibility("id:tb-format")!;
  expect(root.role).toBe("toolbar");
  expect(root.label).toBe("Formatting");
  expect(root.children.map((c) => `${c.role}:${c.label}`)).toEqual([
    "group:History",
    "group:Marks",
    "group:Alignment",
  ]);
  expect(root.children[0].children.map((c) => `${c.label}:${c.disabled}`)).toEqual(["Undo:false", "Redo:true"]);
  expect(root.children[1].children.map((c) => `${c.label}:${c.pressed}`)).toEqual([
    "Bold:true",
    "Italic:false",
    "Underline:false",
  ]);

  // Raised default: paper surface, hairline, radius 10, shadowXs, md padding 4.
  const bar = app.viewStyle("id:tb-format")!;
  expect(bar.backgroundColor).toBe("#ffffffff");
  expect(bar.borderColors?.[0]).toBe("#e8e8ebff");
  expect(bar.cornerRadii?.[0]).toBe(10);
  expect(bar.boxShadow).toBeDefined();
  // 32pt touch sm toggles + 4pt padding + 1pt border on each side.
  expect(app.layout("id:tb-format")!.height).toBe(42);
  expect(app.layout("id:tb-undo")!.height).toBe(32);
  expect(app.layout("id:tb-undo")!.x).toBeGreaterThan(app.layout("id:tb-format")!.x);
  expect(app.layout("id:tb-bold")!.x).toBeGreaterThan(app.layout("id:tb-undo")!.x);

  // Rules: vertical hairline 1×20 (md) and 1×16 (sm), tone-border.
  expect(app.viewStyle("id:tb-rule-1")!.backgroundColor).toBe("#e8e8ebff");
  expect(app.layout("id:tb-rule-1")!.width).toBe(1);
  expect(app.layout("id:tb-rule-1")!.height).toBe(20);
  expect(app.layout("id:tb-rule-2")!.height).toBe(16);
  expect(app.layout("id:tb-rule-2")!.x).toBeGreaterThan(app.layout("id:tb-underline")!.x);
  expect(app.layout("id:tb-rule-2")!.x).toBeLessThan(app.layout("id:tb-align-left")!.x);

  // Pressing Undo clears all marks; pressing Bold when off turns it on etc.
  expect(app.accessibility("id:tb-bold")!.pressed).toBe("true");
  expect(app.viewStyle("id:tb-bold")!.backgroundColor).toBe("#09090b0f");
  await app.press("id:tb-undo");
  await app.waitUntil(() => app.texts("id:tb-marks-state")[0] === "none", { timeout: 2000 });
  expect(app.accessibility("id:tb-bold")!.pressed).toBe("false");
  expect(app.texts("id:tb-events")[0]).toBe("undo");
  await app.press("id:tb-italic");
  await app.waitUntil(() => app.accessibility("id:tb-italic")?.pressed === "true", { timeout: 2000 });
  expect(app.texts("id:tb-marks-state")[0]).toBe("italic");
  await app.press("id:tb-underline");
  await app.waitUntil(() => app.accessibility("id:tb-underline")?.pressed === "true", { timeout: 2000 });
  expect(app.texts("id:tb-marks-state")[0]).toBe("italic,underline");
  expect(app.texts("id:tb-events")[0]).toBe("undo|italic:true|underline:true");
  // Disabled Redo refuses presses and logs nothing.
  let code = "";
  try {
    await app.press("id:tb-redo");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  // Alignment: picking Center deselects Left; pressing Center again stays center silently.
  await app.press("id:tb-align-center");
  await app.waitUntil(() => app.accessibility("id:tb-align-center")?.pressed === "true", { timeout: 2000 });
  expect(app.accessibility("id:tb-align-left")!.pressed).toBe("false");
  expect(app.texts("id:tb-align-state")[0]).toBe("center");
  expect(app.texts("id:tb-events")[0]).toBe("undo|italic:true|underline:true|align:center");
  await app.press("id:tb-align-center");
  await new Promise((r) => setTimeout(r, 60));
  expect(app.texts("id:tb-events")[0]).toBe("undo|italic:true|underline:true|align:center");

  // Outline sm bar: strong hairline, no shadow, 3pt padding, sm toggle 32 → 40 tall.
  const smBar = app.viewStyle("id:tb-sm")!;
  expect(smBar.backgroundColor).toBe("#ffffffff");
  expect(smBar.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(smBar.boxShadow).toBeUndefined();
  expect(app.layout("id:tb-sm")!.height).toBe(40);
  expect(app.layout("id:tb-sm-one")!.height).toBe(32);

  // Ghost lg bar: no surface or border, 6pt padding, lg toggle 42 → 54 tall.
  const lgBar = app.viewStyle("id:tb-lg")!;
  expect(lgBar.backgroundColor).toBeUndefined();
  expect(lgBar.borderWidths).toBeUndefined();
  expect(lgBar.boxShadow).toBeUndefined();
  expect(app.layout("id:tb-lg")!.height).toBe(54);
  expect(app.layout("id:tb-lg-one")!.height).toBe(42);
  expect(app.spanStyle("text:Large").fontSize).toBe(15);

  // Base disabled toolbar: every child disabled at 45% and refusing presses.
  expect(app.accessibility("id:tb-locked")!.role).toBe("toolbar");
  expect(app.enabled("id:tb-locked-bold")).toBe(false);
  expect(app.enabled("id:tb-locked-apply")).toBe(false);
  expect(app.accessibility("id:tb-locked-bold")!.disabled).toBe(true);
  expect(app.accessibility("id:tb-locked-apply")!.disabled).toBe(true);
  expect(Math.round((app.viewStyle("id:tb-locked-bold")!.opacity ?? 1) * 100)).toBe(45);
  expect(Math.round((app.viewStyle("id:tb-locked-apply")!.opacity ?? 1) * 100)).toBe(45);
  try {
    await app.press("id:tb-locked-bold");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:tb-events")[0]).not.toContain("locked");

  // Vertical palette: column layout, stretched group, horizontal rule spans inner width.
  expect(app.viewStyle("id:tb-vertical")!.backgroundColor).toBe("#ffffffff");
  expect(app.layout("id:tb-tool-lock")!.y).toBeGreaterThan(app.layout("id:tb-tool-bookmark")!.y);
  expect(app.layout("id:tb-tool-lock")!.width).toBe(app.layout("id:tb-tool-bookmark")!.width);
  const hRule = app.layout("id:tb-rule-h")!;
  expect(hRule.height).toBe(1);
  expect(hRule.width).toBe(app.layout("id:tb-tools")!.width);
  expect(hRule.y).toBeGreaterThan(app.layout("id:tb-tool-lock")!.y);
  expect(app.layout("id:tb-clear")!.y).toBeGreaterThan(hRule.y);
  expect(app.viewStyle("id:tb-rule-h")!.backgroundColor).toBe("#e8e8ebff");
  await app.press("id:tb-tool-lock");
  await app.waitUntil(() => app.texts("id:tb-tool-state")[0] === "lock", { timeout: 2000 });
  expect(app.accessibility("id:tb-tool-bookmark")!.pressed).toBe("false");
  expect(app.accessibility("id:tb-tool-lock")!.pressed).toBe("true");
  expect(app.accessibility("id:tb-tool-bookmark")!.label).toBe("Bookmark tool");
  await app.press("id:tb-clear");
  await app.waitUntil(() => app.texts("id:tb-tool-state")[0] === "none", { timeout: 2000 });
  expect(app.accessibility("id:tb-tool-lock")!.pressed).toBe("false");

  // fullWidth + wrap in a 160pt column: bar fills the column and Gamma wraps below Alpha.
  expect(app.layout("id:tb-full")!.width).toBe(160);
  expect(app.layout("id:tb-full-c")!.y).toBeGreaterThan(app.layout("id:tb-full-a")!.y);
});

test("ToneToolbar uses keyboard roving on desktop and follows dark tokens", async () => {
  const app = await open("./entries/toolbar.tsx", { colorScheme: "dark", width: 900, height: 620, platform: "linux" });
  await app.waitFor("text:Toolbar fixtures", { timeout: 3000 });

  // Dark raised toolbar tokens and pointer metrics.
  const bar = app.viewStyle("id:tb-format")!;
  expect(bar.backgroundColor).toBe("#171719ff");
  expect(bar.borderColors?.[0]).toBe("#262629ff");
  expect(bar.boxShadow).toBeDefined();
  // 28pt pointer sm toggles + 4pt padding + 1pt border → 38.
  expect(app.layout("id:tb-format")!.height).toBe(38);
  expect(app.layout("id:tb-undo")!.height).toBe(28);
  expect(app.viewStyle("id:tb-sm")!.borderColors?.[0]).toBe("#3f3f44ff");
  expect(app.layout("id:tb-sm")!.height).toBe(36);
  expect(app.layout("id:tb-lg")!.height).toBe(50);
  expect(app.layout("id:tb-lg-one")!.height).toBe(38);
  expect(app.viewStyle("id:tb-rule-1")!.backgroundColor).toBe("#262629ff");
  expect(app.viewStyle("id:tb-vertical")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:tb-vertical")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:tb-bold")!.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("id:tb-bold >> text:Bold").color).toBe("#fafafaff");
  expect(Math.round((app.viewStyle("id:tb-locked-bold")!.opacity ?? 1) * 100)).toBe(45);

  // Tab enters the first toolbar at Undo; Right skips disabled Redo to Bold; Space toggles it off.
  await app.keyboard.press("tab");
  await app.keyboard.press("right");
  await app.keyboard.press("space");
  await app.waitUntil(() => app.accessibility("id:tb-bold")?.pressed === "false", { timeout: 2000 });
  expect(app.texts("id:tb-events")[0]).toBe("bold:false");
  expect(app.texts("id:tb-marks-state")[0]).toBe("none");

  // Right → Italic, Space → on; Right → Underline, Space → on.
  await app.keyboard.press("right");
  await app.keyboard.press("space");
  await app.waitUntil(() => app.accessibility("id:tb-italic")?.pressed === "true", { timeout: 2000 });
  await app.keyboard.press("right");
  await app.keyboard.press("space");
  await app.waitUntil(() => app.accessibility("id:tb-underline")?.pressed === "true", { timeout: 2000 });
  expect(app.texts("id:tb-marks-state")[0]).toBe("italic,underline");

  // Home jumps to Undo (first item, skipping no one) and Space presses it.
  await app.keyboard.press("home");
  await app.keyboard.press("space");
  await app.waitUntil(() => app.texts("id:tb-events")[0]?.includes("|undo") === true, { timeout: 2000 });
  expect(app.texts("id:tb-marks-state")[0]).toBe("none");

  // End jumps to the last item Center and Space selects it.
  await app.keyboard.press("end");
  await app.keyboard.press("space");
  await app.waitUntil(() => app.accessibility("id:tb-align-center")?.pressed === "true", { timeout: 2000 });
  expect(app.texts("id:tb-align-state")[0]).toBe("center");
  expect(app.texts("id:tb-events")[0]).toBe("bold:false|italic:true|underline:true|undo|align:center");

  // Tab leaves the first toolbar for the small bar, then large bar, then the vertical palette.
  await app.keyboard.press("tab");
  await app.keyboard.press("tab");
  await app.keyboard.press("tab");
  await app.keyboard.press("down");
  await app.keyboard.press("space");
  await app.waitUntil(() => app.texts("id:tb-tool-state")[0] === "lock", { timeout: 2000 });
  await app.keyboard.press("down");
  await app.keyboard.press("space");
  await app.waitUntil(() => app.texts("id:tb-tool-state")[0] === "none", { timeout: 2000 });
  expect(app.texts("id:tb-events")[0]).toContain("tool:lock");
  expect(app.texts("id:tb-events")[0]).toContain("|clear");

  // Dark press feedback updates the pressed fill.
  await app.press("id:tb-sm-two");
  await app.waitUntil(() => app.accessibility("id:tb-sm-two")?.pressed === "true", { timeout: 2000 });
  expect(app.viewStyle("id:tb-sm-two")!.backgroundColor).toBe("#ffffff1a");
});
