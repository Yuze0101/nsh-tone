import { expect, open, test } from "nsh/test";

test("ToneToggleGroup single, collapsible, multiple, controlled and disabled groups", async () => {
  const app = await open("./entries/toggle-group.tsx", { colorScheme: "light", width: 900, height: 620 });
  await app.waitFor("text:ToggleGroup fixtures", { timeout: 3000 });

  // Root toolbar/track: recessed muted pill for the ghost default, labelled.
  const root = app.accessibility("id:tg-align")!;
  expect(root.role).toBe("toolbar");
  expect(root.label).toBe("Text alignment");
  expect(root.children.map((c) => c.label)).toEqual(["Left", "Center", "Right", "Justify"]);
  expect(app.viewStyle("id:tg-align")!.backgroundColor).toBe("#09090b0b");
  expect(app.viewStyle("id:tg-align")!.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:tg-align")!.borderWidths?.[0]).toBe(1);
  expect(app.viewStyle("id:tg-align")!.cornerRadii?.[0]).toBe(10);
  // 36px md toggle + 3px padding + 1px border on each side.
  expect(app.layout("id:tg-align")!.height).toBe(44);
  expect(app.layout("id:tg-align-item-left")!.height).toBe(36);
  expect(app.layout("id:tg-align-item-center")!.x).toBeGreaterThan(app.layout("id:tg-align-item-left")!.x);

  // Single uncontrolled: default center pressed; right press moves selection.
  expect(app.accessibility("id:tg-align-item-center")!.pressed).toBe("true");
  expect(app.accessibility("id:tg-align-item-left")!.pressed).toBe("false");
  expect(app.accessibility("id:tg-align-item-center")!.label).toBe("Center");
  expect(app.viewStyle("id:tg-align-item-center")!.backgroundColor).toBe("#09090b0f");
  expect(app.spanStyle("text:Center").color).toBe("#09090bff");
  expect(app.spanStyle("text:Left").color).toBe("#4c4c52ff");

  await app.press("id:tg-align-item-right");
  await app.waitUntil(() => app.accessibility("id:tg-align-item-right")?.pressed === "true", { timeout: 2000 });
  expect(app.accessibility("id:tg-align-item-center")!.pressed).toBe("false");
  expect(app.texts("id:align-value")[0]).toBe("right");
  expect(app.texts("id:align-events")[0]).toBe("right|v:right");
  expect(app.viewStyle("id:tg-align-item-center")!.backgroundColor).toBeUndefined();
  expect(app.spanStyle("text:Center").color).toBe("#4c4c52ff");
  expect(app.spanStyle("text:Right").color).toBe("#09090bff");

  // Single non-collapsible: pressing the selected toggle keeps it and emits nothing.
  await app.press("id:tg-align-item-right");
  await new Promise((r) => setTimeout(r, 80));
  expect(app.accessibility("id:tg-align-item-right")!.pressed).toBe("true");
  expect(app.texts("id:align-events")[0]).toBe("right|v:right");

  // Per-item disabled: refuses press.
  expect(app.enabled("id:tg-align-item-justify")).toBe(false);
  let code = "";
  try {
    await app.press("id:tg-align-item-justify");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:align-events")[0]).toBe("right|v:right");

  // Collapsible single + outline: pressing the active toggle clears to "".
  expect(app.accessibility("id:tg-col-item-bold")!.pressed).toBe("true");
  expect(app.viewStyle("id:tg-col")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:tg-col-item-bold")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:tg-col-item-italic")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:tg-col-item-italic")!.borderColors?.[0]).toBe("#d4d4d8ff");
  await app.press("id:tg-col-item-bold");
  await app.waitUntil(() => app.accessibility("id:tg-col-item-bold")?.pressed === "false", { timeout: 2000 });
  expect(app.texts("id:col-value")[0]).toBeUndefined();
  expect(app.texts("id:col-events")[0]).toBe("clear");
  await app.press("id:tg-col-item-italic");
  await app.waitUntil(() => app.accessibility("id:tg-col-item-italic")?.pressed === "true", { timeout: 2000 });
  expect(app.texts("id:col-value")[0]).toBe("italic");
  expect(app.texts("id:col-events")[0]).toBe("clear|italic");

  // Multiple: array value grows and shrinks, empty allowed.
  expect(app.accessibility("id:tg-fmt-item-bold")!.pressed).toBe("true");
  expect(app.accessibility("id:tg-fmt-item-italic")!.pressed).toBe("false");
  await app.press("id:tg-fmt-item-italic");
  await app.waitUntil(() => app.accessibility("id:tg-fmt-item-italic")?.pressed === "true", { timeout: 2000 });
  expect(app.texts("id:fmt-events")[0]).toBe('["bold","italic"]');
  await app.press("id:tg-fmt-item-underline");
  await app.waitUntil(() => app.accessibility("id:tg-fmt-item-underline")?.pressed === "true", { timeout: 2000 });
  expect(app.texts("id:fmt-events")[0]).toBe('["bold","italic","underline"]');
  await app.press("id:tg-fmt-item-bold");
  await app.waitUntil(() => app.accessibility("id:tg-fmt-item-bold")?.pressed === "false", { timeout: 2000 });
  expect(app.texts("id:fmt-events")[0]).toBe('["italic","underline"]');
  expect(app.viewStyle("id:tg-fmt-item-italic")!.backgroundColor).toBe("#09090b0f");
  await app.press("id:tg-fmt-item-italic");
  await app.waitUntil(() => app.accessibility("id:tg-fmt-item-italic")?.pressed === "false", { timeout: 2000 });
  expect(app.texts("id:fmt-events")[0]).toBe('["underline"]');

  // Controlled: parent signal mirrors the emitted value.
  expect(app.accessibility("id:tg-ctl-item-day")!.pressed).toBe("true");
  await app.press("id:tg-ctl-item-week");
  await app.waitUntil(() => app.accessibility("id:tg-ctl-item-week")?.pressed === "true", { timeout: 2000 });
  expect(app.accessibility("id:tg-ctl-item-day")!.pressed).toBe("false");
  expect(app.texts("id:ctl-events")[0]).toBe("week");
  await app.press("id:tg-ctl-item-month");
  await app.waitUntil(() => app.accessibility("id:tg-ctl-item-month")?.pressed === "true", { timeout: 2000 });
  expect(app.texts("id:ctl-events")[0]).toBe("week|month");

  // Controlled refusal: emits but stays on the fixed value.
  expect(app.accessibility("id:tg-hold-item-one")!.pressed).toBe("true");
  await app.press("id:tg-hold-item-two");
  await app.waitUntil(() => app.texts("id:hold-events")[0] === "two", { timeout: 2000 });
  expect(app.accessibility("id:tg-hold-item-one")!.pressed).toBe("true");
  expect(app.accessibility("id:tg-hold-item-two")!.pressed).toBe("false");

  // Whole group disabled: every toggle 45% and press-refusing.
  expect(app.enabled("id:tg-disabled-item-a")).toBe(false);
  expect(app.enabled("id:tg-disabled-item-b")).toBe(false);
  expect(Math.round((app.viewStyle("id:tg-disabled-item-a")!.opacity ?? 1) * 100)).toBe(45);
  try {
    await app.press("id:tg-disabled-item-b");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:own-events")[0]).toBeUndefined();

  // Icon-only outline items keep square hit targets and reader labels.
  expect(app.accessibility("id:tg-icons-item-bookmark")!.label).toBe("Bookmark");
  expect(app.accessibility("id:tg-icons-item-heart")!.label).toBe("Favorite");
  expect(app.enabled("id:tg-icons-item-heart")).toBe(false);
  const bookmark = app.layout("id:tg-icons-item-bookmark")!;
  expect(bookmark.width).toBe(bookmark.height);
  expect(app.viewStyle("id:tg-icons-item-lock")!.backgroundColor).toBe("#ffffffff");
  await app.press("id:tg-icons-item-lock");
  await app.waitUntil(() => app.accessibility("id:tg-icons-item-lock")?.pressed === "true", { timeout: 2000 });
  expect(app.viewStyle("id:tg-icons-item-lock")!.backgroundColor).toBe("#09090b0f");

  // Touch sizes (headless): sm 32, lg 42; track adds padding around each row.
  expect(app.layout("id:tg-sm-item-a")!.height).toBe(32);
  expect(app.layout("id:tg-lg-item-a")!.height).toBe(42);
  expect(app.layout("id:tg-sm")!.height).toBeGreaterThan(32);
  expect(app.layout("id:tg-lg")!.height).toBeGreaterThan(42);
  expect(app.layout("id:tg-sm-item-b")!.x).toBeGreaterThan(app.layout("id:tg-sm-item-a")!.x);
  expect(app.spanStyle("text:Small A").fontSize).toBe(13);
  expect(app.spanStyle("text:Large A").fontSize).toBe(15);

  // Vertical orientation stacks children.
  expect(app.layout("id:tg-vertical-item-middle")!.y).toBeGreaterThan(app.layout("id:tg-vertical-item-top")!.y);
  expect(app.layout("id:tg-vertical-item-bottom")!.y).toBeGreaterThan(app.layout("id:tg-vertical-item-middle")!.y);
  expect(app.accessibility("id:tg-vertical-item-middle")!.pressed).toBe("true");
});

test("ToneToggleGroup uses desktop pointer sizes and follows dark tokens", async () => {
  const app = await open("./entries/toggle-group.tsx", { colorScheme: "dark", width: 900, height: 620, platform: "linux" });
  await app.waitFor("text:ToggleGroup fixtures", { timeout: 3000 });
  expect(app.layout("id:tg-sm-item-a")!.height).toBe(28);
  expect(app.layout("id:tg-lg-item-a")!.height).toBe(38);
  const bookmark = app.layout("id:tg-icons-item-bookmark")!;
  expect(bookmark.width).toBe(32);
  expect(bookmark.height).toBe(32);

  // Dark ghost track + selected fill, on/off ink.
  expect(app.viewStyle("id:tg-align")!.backgroundColor).toBe("#ffffff13");
  expect(app.viewStyle("id:tg-align-item-center")!.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("text:Center").color).toBe("#fafafaff");
  expect(app.spanStyle("text:Left").color).toBe("#b4b4baff");
  expect(app.viewStyle("id:tg-col")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:tg-col-item-bold")!.backgroundColor).toBe("#ffffff1a");
  expect(app.viewStyle("id:tg-col-item-italic")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:tg-col-item-italic")!.borderColors?.[0]).toBe("#3f3f44ff");

  await app.press("id:tg-align-item-left");
  await app.waitUntil(() => app.accessibility("id:tg-align-item-left")?.pressed === "true", { timeout: 2000 });
  expect(app.viewStyle("id:tg-align-item-left")!.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("text:Left").color).toBe("#fafafaff");

  await app.press("id:tg-fmt-item-italic");
  await app.waitUntil(() => app.accessibility("id:tg-fmt-item-italic")?.pressed === "true", { timeout: 2000 });
  expect(app.texts("id:fmt-events")[0]).toBe('["bold","italic"]');
  expect(Math.round((app.viewStyle("id:tg-disabled-item-a")!.opacity ?? 1) * 100)).toBe(45);
});
