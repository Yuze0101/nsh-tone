import { expect, open, test } from "nsh/test";
import {
  applyMentionText,
  capMentionItems,
  detectMentionTriggerMatch,
  filterMentionItems,
  formatMentionInsertText,
  isMentionBoundary,
  MENTION_INPUT_DEFAULT_ROWS,
  MENTION_INPUT_MAX_SUGGESTIONS,
  MENTION_INPUT_OPTION_MIN_HEIGHT_TOUCH,
  MENTION_INPUT_POPUP_EXIT_MS,
  MENTION_INPUT_POPUP_EXIT_SCALE,
  MENTION_INPUT_POPUP_EXIT_TRAVEL,
  MENTION_INPUT_POPUP_ENTER_SCALE,
  MENTION_INPUT_POPUP_HEADER_HEIGHT,
  MENTION_INPUT_POPUP_MAX_LIST_HEIGHT,
  MENTION_INPUT_POPUP_MIN_LIST_HEIGHT,
  MENTION_INPUT_POPUP_OFFSET,
  MENTION_INPUT_POPUP_REDUCED_MS,
  MENTION_INPUT_POPUP_SPRING,
  MENTION_INPUT_POPUP_TRAVEL,
  MENTION_INPUT_POPUP_WIDTH,
  MENTION_INPUT_TRIGGERS,
  nextMentionActiveIndex,
  nextMentionCaret,
  resolveMentionEmptyLabel,
  resolveMentionHeaderLabel,
  resolveMentionListboxLabel,
  resolveMentionPlaceholder,
  resolveMentionPopupListHeight,
  resolveMentionPopupWidth,
  safeMentionActiveIndex,
} from "nsh-tone";

async function boot(colorScheme: "light" | "dark" = "light", reducedMotion = false) {
  const app = await open("./entries/mention-input.tsx", {
    colorScheme,
    width: 1000,
    height: 1100,
    platform: "linux",
    reducedMotion,
  });
  await app.waitFor("text:MentionInput fixtures", { timeout: 3000 });
  return app;
}

function entries(app: any, id: string): string[] {
  const text = app.texts(`id:${id}`)[0] ?? "none";
  return text === "none" ? [] : text.split("|");
}

function waitPopup(app: any, id: string, open: boolean, timeout = 2500) {
  return app.waitUntil(() => (app.layout(`id:${id}`) !== null) === open, { timeout });
}

test("Mention input helpers: trigger detection, filtering, insertion, active index, sizing and labels", () => {
  expect(MENTION_INPUT_TRIGGERS).toEqual(["@", "#", "/"]);
  expect(MENTION_INPUT_DEFAULT_ROWS).toBe(3);
  expect(MENTION_INPUT_MAX_SUGGESTIONS).toBe(8);
  expect(MENTION_INPUT_POPUP_WIDTH).toBe(272);
  expect(MENTION_INPUT_POPUP_OFFSET).toBe(6);
  expect(MENTION_INPUT_POPUP_MAX_LIST_HEIGHT).toBe(224);
  expect(MENTION_INPUT_POPUP_MIN_LIST_HEIGHT).toBe(88);
  expect(MENTION_INPUT_POPUP_HEADER_HEIGHT).toBe(34);
  expect(MENTION_INPUT_POPUP_ENTER_SCALE).toBe(0.96);
  expect(MENTION_INPUT_POPUP_EXIT_SCALE).toBe(0.97);
  expect(MENTION_INPUT_POPUP_TRAVEL).toBe(5);
  expect(MENTION_INPUT_POPUP_EXIT_TRAVEL).toBe(3);
  expect(MENTION_INPUT_POPUP_EXIT_MS).toBe(110);
  expect(MENTION_INPUT_POPUP_REDUCED_MS).toBe(120);
  expect(MENTION_INPUT_POPUP_SPRING).toEqual({ stiffness: 520, damping: 38, mass: 0.9 });
  expect(MENTION_INPUT_OPTION_MIN_HEIGHT_TOUCH).toBe(44);

  expect(isMentionBoundary(undefined)).toBe(true);
  expect(isMentionBoundary(" ")).toBe(true);
  expect(isMentionBoundary("\n")).toBe(true);
  expect(isMentionBoundary("(")).toBe(true);
  expect(isMentionBoundary("（")).toBe(true);
  expect(isMentionBoundary("，")).toBe(true);
  expect(isMentionBoundary("「")).toBe(true);
  expect(isMentionBoundary("a")).toBe(false);
  expect(isMentionBoundary("）")).toBe(false);

  // Trigger detection: start of text, after boundary, query, whitespace stop, invalid boundary.
  expect(detectMentionTriggerMatch("@", 1, ["@"])).toEqual({ trigger: "@", query: "", start: 0, end: 1 });
  expect(detectMentionTriggerMatch("hello @li", 9, ["@"])).toEqual({
    trigger: "@",
    query: "li",
    start: 6,
    end: 9,
  });
  expect(detectMentionTriggerMatch("hi@", 3, ["@"])).toBeNull();
  expect(detectMentionTriggerMatch("hi @", 4, ["@"])).toEqual({ trigger: "@", query: "", start: 3, end: 4 });
  expect(detectMentionTriggerMatch("(#top", 5, ["@", "#", "/"])).toEqual({
    trigger: "#",
    query: "top",
    start: 1,
    end: 5,
  });
  expect(detectMentionTriggerMatch("hello @li world", 14, ["@"])).toBeNull();
  expect(detectMentionTriggerMatch("line1\n@ma", 9, ["@"])).toEqual({
    trigger: "@",
    query: "ma",
    start: 6,
    end: 9,
  });
  expect(detectMentionTriggerMatch("（@li", 4, ["@"])).toEqual({
    trigger: "@",
    query: "li",
    start: 1,
    end: 4,
  });
  expect(detectMentionTriggerMatch("hello @li", 6, ["@"])).toBeNull();
  expect(detectMentionTriggerMatch("hello @li", 0, ["@"])).toBeNull();
  expect(detectMentionTriggerMatch("hello @li", 9, [])).toBeNull();
  expect(detectMentionTriggerMatch("hello @li", 99, ["@"])).toEqual({
    trigger: "@",
    query: "li",
    start: 6,
    end: 9,
  });
  // Bounded trigger earlier in the same token works; an embedded one does not.
  expect(detectMentionTriggerMatch("@foo /bar", 9, ["@", "/"])).toEqual({
    trigger: "/",
    query: "bar",
    start: 5,
    end: 9,
  });
  expect(detectMentionTriggerMatch("@foo/bar", 8, ["@", "/"])).toBeNull();

  const pool = [
    { id: "a", label: "Lin Zhixia", trigger: "@", description: "Design", keywords: ["tokens", "UI"] },
    { id: "b", label: "Zhou Mingyuan", trigger: "@", value: "zhou", group: "People" },
    { id: "c", label: "edge-wal", trigger: "#", description: "WAL", group: "Topics" },
    { id: "d", label: "General", description: "all triggers" },
    { id: "e", label: "disabled", trigger: "@", disabled: true },
    { id: "f", label: "another", trigger: "@" },
  ];
  expect(filterMentionItems(pool, "@", "").map((i) => i.id)).toEqual(["a", "b", "d", "e", "f"]);
  expect(filterMentionItems(pool, "@", "LIN").map((i) => i.id)).toEqual(["a"]);
  expect(filterMentionItems(pool, "@", "zhou").map((i) => i.id)).toEqual(["b"]);
  expect(filterMentionItems(pool, "@", "design").map((i) => i.id)).toEqual(["a"]);
  expect(filterMentionItems(pool, "@", "UI").map((i) => i.id)).toEqual(["a"]);
  expect(filterMentionItems(pool, "#", "wal").map((i) => i.id)).toEqual(["c"]);
  expect(filterMentionItems(pool, "#", "all").map((i) => i.id)).toEqual(["d"]);
  expect(filterMentionItems(pool, "@", "", 2).map((i) => i.id)).toEqual(["a", "b"]);
  expect(filterMentionItems(pool, "@", "", 0)).toEqual([]);
  expect(capMentionItems([1, 2, 3, 4], 2)).toEqual([1, 2]);
  expect(capMentionItems([1, 2, 3], -1)).toEqual([]);

  expect(formatMentionInsertText({ label: "Lin Zhixia" }, "@")).toBe("@Lin Zhixia ");
  expect(formatMentionInsertText({ label: "Lin Zhixia", value: "lin" }, "#")).toBe("#lin ");
  expect(
    formatMentionInsertText({ label: "Boost" }, "!", (item, trigger) => `<${trigger}${item.label}>`)
  ).toBe("<!Boost>");

  expect(applyMentionText("hello @li", { start: 6, end: 9 }, "@Lin Zhixia ")).toEqual({
    value: "hello @Lin Zhixia ",
    caret: 18,
  });
  expect(applyMentionText("@li tail", { start: 0, end: 3 }, "@Lin ")).toEqual({
    value: "@Lin  tail",
    caret: 5,
  });
  expect(applyMentionText("abc", { start: 99, end: 120 }, "x")).toEqual({ value: "abcx", caret: 4 });

  const nav = [{ id: "0" }, { id: "1" }, { id: "2", disabled: true }, { id: "3" }];
  expect(nextMentionActiveIndex(0, nav, 1)).toBe(1);
  expect(nextMentionActiveIndex(1, nav, 1)).toBe(3);
  expect(nextMentionActiveIndex(3, nav, 1)).toBe(0);
  expect(nextMentionActiveIndex(0, nav, -1)).toBe(3);
  expect(nextMentionActiveIndex(3, nav, -1)).toBe(1);
  expect(nextMentionActiveIndex(0, [{ disabled: true }, { disabled: true }], 1)).toBe(0);
  expect(nextMentionActiveIndex(0, [], 1)).toBe(-1);
  expect(safeMentionActiveIndex(0, 0)).toBe(-1);
  expect(safeMentionActiveIndex(5, 3)).toBe(2);
  expect(safeMentionActiveIndex(-3, 3)).toBe(0);

  expect(resolveMentionPlaceholder("en")).toBe("Type @ to mention, # for tags, or / for commands...");
  expect(resolveMentionPlaceholder("zh-CN")).toBe(
    "输入内容，键入 @ 提及成员、# 关联话题或 / 执行命令..."
  );
  expect(resolveMentionPlaceholder("en", "Custom")).toBe("Custom");
  expect(resolveMentionEmptyLabel("en")).toBe("No matches");
  expect(resolveMentionEmptyLabel("zh-TW")).toBe("无匹配建议");
  expect(resolveMentionEmptyLabel("en", "Nothing")).toBe("Nothing");
  expect(resolveMentionHeaderLabel("", "en")).toBe("Suggestions");
  expect(resolveMentionHeaderLabel("", "zh-CN")).toBe("选择联想项");
  expect(resolveMentionHeaderLabel("li", "en")).toBe("li");
  expect(resolveMentionListboxLabel("en")).toBe("Mention suggestions");
  expect(resolveMentionListboxLabel("zh")).toBe("提及建议列表");

  expect(resolveMentionPopupListHeight(258)).toBe(224);
  expect(resolveMentionPopupListHeight(400)).toBe(224);
  expect(resolveMentionPopupListHeight(150)).toBe(116);
  expect(resolveMentionPopupListHeight(90)).toBe(88);
  expect(resolveMentionPopupListHeight(Number.NaN)).toBe(224);
  expect(resolveMentionPopupWidth(390)).toBe(272);
  expect(resolveMentionPopupWidth(250)).toBe(234);
  expect(resolveMentionPopupWidth(100)).toBe(84);
  expect(resolveMentionPopupWidth(0)).toBe(272);

  expect(nextMentionCaret("hello ", "hello @", 6)).toBe(7);
  expect(nextMentionCaret("hello @l", "hello @li", 8)).toBe(9);
  expect(nextMentionCaret("hello @li ", "hello @l ", 9)).toBe(8);
  expect(nextMentionCaret("abc", "abc", 99)).toBe(3);
  expect(nextMentionCaret("abc def", "abc Xdef", 4)).toBe(5);
});

test("ToneMentionInput renders well, states, placeholders, form errors and trigger context", async () => {
  const app = await boot();
  expect(app.value("id:mi-main")).toBe("hello ");
  expect(app.value("id:mi-single")).toBe("");
  expect(app.value("id:mi-invalid")).toBe("locked");
  expect(app.value("id:mi-disabled")).toBe("@lin");
  expect(app.value("id:mi-readonly")).toBe("read only");

  const mainStyle = app.viewStyle("id:mi-main")!;
  expect(mainStyle.backgroundColor).toBe("#ffffffff");
  expect(mainStyle.borderColors?.[0]).toBe("#8c8c91ff");
  const mainLayout = app.layout("id:mi-main")!;
  expect(mainLayout.width).toBe(520);
  expect(mainLayout.height).toBeGreaterThan(60);
  const singleLayout = app.layout("id:mi-single")!;
  expect(singleLayout.width).toBe(320);
  expect(singleLayout.height).toBe(32);

  const mainA11y = app.accessibility("id:mi-main")!;
  expect(mainA11y.role).toBe("combobox");
  expect(mainA11y.label).toBe("Message");
  expect(mainA11y.expanded).toBe(false);
  expect(mainA11y.disabled).toBe(false);

  const invalid = app.accessibility("id:mi-invalid")!;
  expect(invalid.description).toContain("Name is required");
  expect(app.texts("id:mi-invalid-error-text")).toEqual(["Name is required"]);
  expect(app.viewStyle("id:mi-invalid")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.accessibility("id:mi-invalid-error")!.role).toBe("alert");

  expect(app.accessibility("id:mi-disabled")!.disabled).toBe(true);
  expect(app.accessibility("id:mi-disabled")!.disabled).toBe(true);
  expect(app.accessibility("id:mi-readonly")!.disabled).toBe(false);

  // Locale placeholder becomes the default accessible name; explicit labels win.
  const zhA11y = app.accessibility("id:mi-zh")!;
  expect(zhA11y.label).toBe("输入内容，键入 @ 提及成员、# 关联话题或 / 执行命令...");
  expect(app.value("id:mi-zh")).toBe("@zz");
  expect(app.accessibility("id:mi-main")!.label).toBe("Message");

  // Form context error shows inline error and marks invalid outside a field.
  expect(app.texts("id:mi-form-err-input-error-text")).toEqual(["Fix mentions"]);
  expect(app.accessibility("id:mi-form-err-input")!.description).toContain("Fix mentions");
  expect(app.viewStyle("id:mi-form-input")!.borderColors?.[0]).toBe("#8c8c91ff");
});

test("ToneMentionInput opens the caret popup, filters, selects by pointer, groups and dismisses", async () => {
  const app = await boot();
  await app.type("id:mi-main", "@");
  await app.waitFor("id:mi-main-popup", { timeout: 3000 });
  expect(app.value("id:mi-main")).toBe("hello @");
  expect(app.accessibility("id:mi-main")!.expanded).toBe(true);
  expect(app.layout("id:mi-main-popup")!.width).toBe(272);
  expect(app.texts("id:mi-main-header-glyph")).toEqual(["@"]);
  expect(app.texts("id:mi-main-header-label")).toEqual(["Suggestions"]);
  expect(app.texts("id:mi-main-header-hint")).toEqual(["↑↓ · ↵"]);
  expect(app.texts("id:mi-main-listbox")[0] ?? "").not.toBe("");

  // Groups and rows: u1, u2, u3 (disabled), g1; icon/avatar/meta/description slots.
  expect(app.texts("id:mi-main-group-0")).toEqual(["People"]);
  expect(app.texts("id:mi-main-group-3")).toEqual(["General"]);
  expect(app.texts("id:mi-main-option-u1-label")).toEqual(["Lin Zhixia"]);
  expect(app.texts("id:mi-main-option-u1-desc")).toEqual(["Design Systems"]);
  expect(app.texts("id:mi-main-option-u1-meta")).toEqual(["@lin"]);
  expect(app.layout("id:mi-main-option-u1-icon")).not.toBeNull();
  expect(app.layout("id:mi-main-option-u2-avatar")).not.toBeNull();
  expect(app.accessibility("id:mi-main-option-u1")!.role).toBe("option");
  expect(app.accessibility("id:mi-main-option-u1")!.selected).toBe(true);
  expect(app.accessibility("id:mi-main-option-u2")!.selected).toBe(false);
  expect(app.accessibility("id:mi-main-option-u3")!.disabled).toBe(true);

  // Disabled option cannot be pressed and keeps the popup open.
  let disabledRejected = false;
  try {
    await app.press("id:mi-main-option-u3");
  } catch {
    disabledRejected = true;
  }
  expect(disabledRejected).toBe(true);
  expect(app.value("id:mi-main")).toBe("hello @");
  expect(app.layout("id:mi-main-popup")).not.toBeNull();
  expect(app.texts("id:mi-selection")).toEqual(["none"]);

  // Pressing an option inserts the token, restores the caret and closes.
  await app.press("id:mi-main-option-u1");
  await waitPopup(app, "mi-main-popup", false);
  expect(app.value("id:mi-main")).toBe("hello @Lin Zhixia ");
  expect(app.texts("id:mi-selection")).toEqual(["@u1||@Lin Zhixia |6|18"]);
  expect(app.accessibility("id:mi-main")!.expanded).toBe(false);

  // Filter query and empty state.
  await app.type("id:mi-main", "@zz");
  await app.waitFor("id:mi-main-popup", { timeout: 3000 });
  expect(app.texts("id:mi-main-header-label")).toEqual(["zz"]);
  expect(app.texts("id:mi-main-empty")).toEqual(["No matches"]);
  expect(app.layout("id:mi-main-option-u1")).toBeNull();
  // Escape closes the card without editing the text.
  await app.keyboard.press("escape");
  await waitPopup(app, "mi-main-popup", false);
  expect(app.value("id:mi-main")).toBe("hello @Lin Zhixia @zz");

  // A new token with query "li" filters by label; pressing u1 replaces only that token.
  await app.type("id:mi-main", " @li");
  await app.waitFor("id:mi-main-popup", { timeout: 3000 });
  expect(app.layout("id:mi-main-option-u1")).not.toBeNull();
  expect(app.layout("id:mi-main-option-u2")).toBeNull();
  await app.press("id:mi-main-option-u1");
  await waitPopup(app, "mi-main-popup", false);
  expect(app.value("id:mi-main")).toBe("hello @Lin Zhixia @zz @Lin Zhixia ");

  // Outside press closes the popup and still reaches the outside target.
  await app.type("id:mi-main", "@");
  await app.waitFor("id:mi-main-popup", { timeout: 3000 });
  await app.press("id:mi-outside");
  await waitPopup(app, "mi-main-popup", false);
  expect(entries(app, "mi-log")).toContain("outside");

  // Hash trigger shows only topic rows plus the universal item.
  await app.type("id:mi-main", " #");
  await app.waitFor("id:mi-main-popup", { timeout: 3000 });
  expect(app.layout("id:mi-main-option-t1")).not.toBeNull();
  expect(app.layout("id:mi-main-option-u1")).toBeNull();
  expect(app.texts("id:mi-main-option-t1-label")).toEqual(["edge-wal"]);
  expect(app.texts("id:mi-main-group-0")).toEqual(["Topics"]);
  await app.press("id:mi-main-option-t1");
  await waitPopup(app, "mi-main-popup", false);
  expect(app.value("id:mi-main")).toBe("hello @Lin Zhixia @zz @Lin Zhixia @ #edge-wal ");
});

test("ToneMentionInput keyboard navigation, Tab/Enter selection, single-line submit and form values", async () => {
  const app = await boot();
  await app.type("id:mi-main", "@");
  await app.waitFor("id:mi-main-popup", { timeout: 3000 });
  expect(app.accessibility("id:mi-main-option-u1")!.selected).toBe(true);
  await app.keyboard.press("down");
  expect(app.accessibility("id:mi-main-option-u2")!.selected).toBe(true);
  await app.keyboard.press("down");
  // u3 is disabled, next active is the universal item (g1, index 3).
  expect(app.accessibility("id:mi-main-option-g1")!.selected).toBe(true);
  await app.keyboard.press("up");
  expect(app.accessibility("id:mi-main-option-u2")!.selected).toBe(true);
  await app.keyboard.press("up");
  expect(app.accessibility("id:mi-main-option-u1")!.selected).toBe(true);
  await app.keyboard.press("up");
  // Wraps backward from the first row to the last (g1).
  expect(app.accessibility("id:mi-main-option-g1")!.selected).toBe(true);
  await app.keyboard.press("down");
  expect(app.accessibility("id:mi-main-option-u1")!.selected).toBe(true);
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await waitPopup(app, "mi-main-popup", false);
  expect(app.value("id:mi-main")).toBe("hello @Zhou Mingyuan ");
  expect(app.texts("id:mi-selection")).toEqual(["@u2||@Zhou Mingyuan |6|21"]);

  // Tab while the popup is open selects the active option instead of moving focus.
  await app.type("id:mi-main", "/");
  await app.waitFor("id:mi-main-popup", { timeout: 3000 });
  expect(app.texts("id:mi-main-group-0")).toEqual(["Commands"]);
  await app.keyboard.press("down");
  await app.keyboard.press("tab");
  await waitPopup(app, "mi-main-popup", false);
  expect(app.value("id:mi-main")).toBe("hello @Zhou Mingyuan /deploy ");

  // Single-line: Enter submits when the popup is closed; with a popup open it selects instead.
  await app.type("id:mi-single", "draft");
  await app.keyboard.press("enter");
  expect(app.texts("id:mi-submitted")).toEqual(["single:draft"]);
  await app.type("id:mi-single", " @");
  await app.waitFor("id:mi-single-popup", { timeout: 3000 });
  await app.keyboard.press("enter");
  await waitPopup(app, "mi-single-popup", false);
  expect(app.value("id:mi-single")).toBe("draft @Lin Zhixia ");
  expect(app.texts("id:mi-submitted")).toEqual(["single:draft"]);
  await app.keyboard.press("enter");
  expect(app.texts("id:mi-submitted")).toEqual(["single:draft @Lin Zhixia "]);

  // Multiline: Enter in the open list is selection, mod+enter submits when closed.
  await app.type("id:mi-main", "@");
  await app.waitFor("id:mi-main-popup", { timeout: 3000 });
  await app.keyboard.press("mod+enter");
  await waitPopup(app, "mi-main-popup", false);
  expect(app.value("id:mi-main")).toBe("hello @Zhou Mingyuan /deploy @Lin Zhixia ");
  expect(app.texts("id:mi-submitted")).toEqual(["single:draft @Lin Zhixia "]);
  await app.keyboard.press("mod+enter");
  expect(app.texts("id:mi-submitted")).toEqual(["main:hello @Zhou Mingyuan /deploy @Lin Zhixia "]);

  // Dynamic provider, custom trigger/format and form registration.
  await app.type("id:mi-dynamic", "%");
  await app.waitFor("id:mi-dynamic-popup", { timeout: 3000 });
  expect(app.texts("id:mi-dynamic-option-d1-label")).toEqual(["result-%"]);
  expect(app.layout("id:mi-dynamic-option-u1")).toBeNull();
  await app.press("id:mi-dynamic-option-d1");
  await waitPopup(app, "mi-dynamic-popup", false);
  expect(app.value("id:mi-dynamic")).toBe("%result-% ");

  await app.type("id:mi-custom", "!");
  await app.waitFor("id:mi-custom-popup", { timeout: 3000 });
  await app.press("id:mi-custom-option-x1");
  await waitPopup(app, "mi-custom-popup", false);
  expect(app.value("id:mi-custom")).toBe("[Boost] ");

  await app.type("id:mi-form-input", "@");
  await app.waitFor("id:mi-form-input-popup", { timeout: 3000 });
  await app.press("id:mi-form-input-option-u1");
  await waitPopup(app, "mi-form-input-popup", false);
  await app.press("id:mi-form-submit");
  await app.waitFor("id:mi-form-input", { timeout: 3000 });
  expect(entries(app, "mi-log")).toContain("form:hi @Lin Zhixia ");

  // Read-only and disabled inputs ignore typing.
  try {
    await app.type("id:mi-readonly", "X");
  } catch {
    // Some platforms refuse focusing a read-only field; either way it stays unchanged.
  }
  expect(app.value("id:mi-readonly")).toBe("read only");
  try {
    await app.type("id:mi-disabled", "X");
  } catch {
    // Disabled fields refuse focus/presses.
  }
  expect(app.value("id:mi-disabled")).toBe("@lin");
});

test("ToneMentionInput guards IME composition, supports reduce motion and dark tokens", async () => {
  const app = await boot("light", true);
  await app.type("id:mi-main", "@");
  await app.waitFor("id:mi-main-popup", { timeout: 3000 });
  // During IME composition the popup closes and trigger detection is suspended.
  await app.compose("id:mi-main", "li");
  await waitPopup(app, "mi-main-popup", false);
  expect(app.value("id:mi-main")).toBe("hello @");
  // Ending the composition resumes detection on the existing "@" token.
  await app.compose("id:mi-main", "");
  await app.waitFor("id:mi-main-popup", { timeout: 3000 });
  expect(app.texts("id:mi-main-header-label")).toEqual(["Suggestions"]);
  await app.type("id:mi-main", "li");
  await app.waitUntil(() => app.texts("id:mi-main-header-label")[0] === "li", { timeout: 2000 });
  expect(app.value("id:mi-main")).toBe("hello @li");
  expect(app.layout("id:mi-main-option-u1")).not.toBeNull();
  await app.press("id:mi-main-option-u1");
  await waitPopup(app, "mi-main-popup", false);
  expect(app.value("id:mi-main")).toBe("hello @Lin Zhixia ");

  const dark = await boot("dark");
  expect(dark.viewStyle("id:mi-main")!.backgroundColor).toBe("#121213ff");
  expect(dark.viewStyle("id:mi-main")!.borderColors?.[0]).toBe("#6d6d73ff");
  await dark.type("id:mi-main", "@");
  await dark.waitFor("id:mi-main-popup", { timeout: 3000 });
  const popup = dark.viewStyle("id:mi-main-popup")!;
  expect(popup.backgroundColor).toBeDefined();
  expect(popup.borderColors?.[0]).toBeDefined();
  expect(popup.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(dark.layout("id:mi-main-popup")!.width).toBe(272);
  await dark.keyboard.press("escape");
  await waitPopup(dark, "mi-main-popup", false);
});
