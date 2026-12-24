import { expect, open, test } from "nsh/test";

test("ToneInlineEdit rest state, size ladder, labels and pencil cues", async () => {
  const app = await open("./entries/inline-edit.tsx", { colorScheme: "light", width: 1100, height: 1500 });
  const texts = app.texts().join("|");
  for (const label of ["Q3 Infrastructure Roadmap", "Initial value", "enter me", "stay", "original", "blur me", "stay open", "Required", "必填项", "Locked value", "Read only", "No cue", "Small", "Medium", "Large", "Display", "Nothing here", "Ship"]) {
    expect(texts).toContain(label);
  }
  // Size ladder: sm 13/400, md 14/400, lg 17/600/-0.255, display 25/600/-0.6.
  const sm = app.spanStyle("text:Small")!;
  expect(sm.fontSize).toBe(13);
  expect(sm.fontWeight).toBe(400);
  expect(sm.lineHeight).toBeCloseTo(17.94, 1);
  expect(sm.color).toBe("#09090bff");
  const md = app.spanStyle("text:Medium")!;
  expect(md.fontSize).toBe(14);
  expect(md.fontWeight).toBe(400);
  expect(md.lineHeight).toBeCloseTo(23.1, 1);
  const lg = app.spanStyle("text:Large")!;
  expect(lg.fontSize).toBe(17);
  expect(lg.fontWeight).toBe(600);
  expect(lg.lineHeight).toBeCloseTo(23.46, 1);
  expect(lg.letterSpacing).toBeCloseTo(-0.255, 2);
  const disp = app.spanStyle("text:Display")!;
  expect(disp.fontSize).toBe(25);
  expect(disp.fontWeight).toBe(600);
  expect(disp.lineHeight).toBeCloseTo(30.5, 1);
  expect(disp.letterSpacing).toBeCloseTo(-0.6, 2);
  // Rest triggers: transparent border, radius 10, height by size.
  const trg = app.viewStyle("id:ie-md")!;
  expect(trg.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(trg.borderColors?.[0]).toBe("#00000000");
  expect(trg.backgroundColor).toBeUndefined();
  expect(app.layout("id:ie-sm")!.height).toBe(24);
  expect(app.layout("id:ie-md")!.height).toBe(33);
  expect(app.layout("id:ie-lg")!.height).toBe(33);
  expect(app.layout("id:ie-display")!.height).toBe(40);
  // Empty placeholders use ink-faint; filled text ink.
  expect(app.spanStyle("text:Required")!.color).toBe("#64646bff");
  expect(app.spanStyle("text:Nothing here")!.color).toBe("#64646bff");
  expect(app.spanStyle("text:Small")!.color).toBe("#09090bff");
  // Disabled is dimmed and refuses presses; readOnly keeps rest state but does not edit.
  expect(Math.round((app.viewStyle("id:ie-disabled")!.opacity ?? 1) * 100)).toBe(45);
  expect(app.enabled("id:ie-disabled")).toBe(false);
  let disabledCode = "";
  try {
    await app.press("id:ie-disabled");
  } catch (e) {
    disabledCode = String((e as { code?: string }).code ?? e);
  }
  expect(disabledCode).toBe("ERR_NSH_TEST_DISABLED");
  await app.press("id:ie-readonly");
  await app.wait(80);
  expect(app.shows("id:ie-readonly-save")).toBe(false);
  expect(app.accessibility("id:ie-readonly")!.label).toBe("Click to edit: Read only");
  expect(app.accessibility("id:ie-readonly")!.disabled).toBe(false);
  // Pencil cue: shown on touch by default, hidden for showEditIcon=false and on readOnly/disabled.
  expect(app.shows("id:ie-default-pencil")).toBe(true);
  expect(app.shows("id:ie-noicon-pencil")).toBe(false);
  expect(app.shows("id:ie-readonly-pencil")).toBe(false);
  expect(app.shows("id:ie-disabled-pencil")).toBe(false);
  // Accessibility labels.
  expect(app.accessibility("id:ie-title")!.role).toBe("button");
  expect(app.accessibility("id:ie-title")!.label).toBe("Click to edit: Q3 Infrastructure Roadmap");
  expect(app.accessibility("id:ie-aria")!.label).toBe("Task name: Ship");
  expect(app.accessibility("id:ie-empty")!.label).toBe("Click to edit: Required");
  expect(app.accessibility("id:ie-zh-empty")!.label).toBe("点击编辑：必填项");
  expect(app.accessibility("id:ie-disabled")!.disabled).toBe(true);
});

test("ToneInlineEdit single-line edit, validation, trim, controlled sync and keys", async () => {
  const app = await open("./entries/inline-edit.tsx", { colorScheme: "light", width: 1100, height: 1500 });
  // Controlled title: select-all replaces draft; parent value unchanged until save.
  await app.press("id:ie-title");
  await app.waitFor("id:ie-title-save", { timeout: 3000 });
  expect(app.layout("id:ie-title")!.height).toBe(33);
  expect(app.viewStyle("id:ie-title")!.borderColors?.[0]).toBe("#09090bff");
  expect(app.viewStyle("id:ie-title")!.backgroundColor).toBe("#ffffffff");
  const saveBtn = app.layout("id:ie-title-save")!;
  expect(saveBtn.width).toBe(44);
  expect(saveBtn.height).toBe(44);
  expect(app.layout("id:ie-title-cancel")!.width).toBe(44);
  expect(app.accessibility("id:ie-title-cancel")!.label).toBe("Cancel");
  expect(app.accessibility("id:ie-title-save")!.label).toBe("Save");
  expect(app.accessibility("id:ie-title")!.label).toBe("Edit text");
  await app.type("id:ie-title", "ab");
  expect(app.texts("id:ie-title-value")[0]).toBe("Title Q3 Infrastructure Roadmap");
  await app.press("id:ie-title-save");
  await app.waitFor("id:ie-title-error", { timeout: 3000 });
  expect(app.texts("id:ie-title-error").join("")).toBe("Title needs at least 3 chars");
  expect(app.accessibility("id:ie-title-error")!.role).toBe("alert");
  expect(app.viewStyle("id:ie-title")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.shows("id:ie-title-save")).toBe(true);
  await app.type("id:ie-title", "c");
  await app.wait(50);
  expect(app.shows("id:ie-title-error")).toBe(false);
  expect(app.viewStyle("id:ie-title")!.borderColors?.[0]).toBe("#09090bff");
  await app.press("id:ie-title-save");
  await app.waitFor("text:Title abc", { timeout: 3000 });
  expect(app.texts("id:ie-log")[0]).toContain("title:save:abc");
  expect(app.accessibility("id:ie-title")!.label).toBe("Click to edit: abc");

  // Uncontrolled default appends at the end, calls onChange per keystroke, saves via button.
  await app.press("id:ie-default");
  await app.waitFor("id:ie-default-save", { timeout: 3000 });
  await app.type("id:ie-default", "!");
  expect(app.texts("id:ie-log")[0]).toContain("default:change:Initial value!");
  await app.press("id:ie-default-save");
  await app.waitFor("text:Initial value!", { timeout: 3000 });
  expect(app.texts("id:ie-log")[0]).toContain("default:save:Initial value!");

  // Single-line Enter commits and trims by default.
  await app.press("id:ie-enter");
  await app.waitFor("id:ie-enter-save", { timeout: 3000 });
  await app.type("id:ie-enter", "  trimmed  ");
  await app.keyboard.press("enter");
  await app.waitUntil(() => !app.shows("id:ie-enter-save"), { timeout: 3000 });
  expect(app.texts("id:ie-log")[0]).toContain("enter:save:trimmed");
  expect(app.texts("id:ie-enter-text")[0]).toBe("trimmed");

  // trim={false} preserves surrounding spaces.
  await app.press("id:ie-notrim");
  await app.waitFor("id:ie-notrim-save", { timeout: 3000 });
  await app.type("id:ie-notrim", "  y  ");
  await app.press("id:ie-notrim-save");
  await app.waitUntil(() => !app.shows("id:ie-notrim-save"), { timeout: 3000 });
  expect(app.texts("id:ie-log")[0]).toContain("notrim:save:  y  ");

  // Escape cancels and restores the trigger; Cancel button does the same.
  await app.press("id:ie-esc");
  await app.waitFor("id:ie-esc-save", { timeout: 3000 });
  await app.type("id:ie-esc", "!");
  await app.keyboard.press("Escape");
  await app.waitUntil(() => !app.shows("id:ie-esc-save"), { timeout: 3000 });
  expect(app.texts("id:ie-esc-text")[0]).toBe("stay");
  expect(app.texts("id:ie-log")[0]).toContain("esc:cancel");
  expect(app.accessibility("id:ie-esc")!.label).toBe("Click to edit: stay");
  await app.press("id:ie-cancel");
  await app.waitFor("id:ie-cancel-save", { timeout: 3000 });
  await app.type("id:ie-cancel", "!");
  await app.press("id:ie-cancel-cancel");
  await app.waitUntil(() => !app.shows("id:ie-cancel-save"), { timeout: 3000 });
  expect(app.texts("id:ie-cancel-text")[0]).toBe("original");
  expect(app.texts("id:ie-log")[0]).toContain("cancel:cancel");
  expect(app.texts("id:ie-log")[0]).not.toContain("cancel:save");
  expect(app.texts("id:ie-log")[0]).toContain("esc:editing:false");

  // Controlled + external value sync while resting.
  await app.press("id:ie-set-title");
  await app.waitFor("text:Title External title", { timeout: 3000 });
  expect(app.accessibility("id:ie-title")!.label).toBe("Click to edit: External title");

  // maxLength caps input; IME composition guards Enter and commits through onChange.
  await app.press("id:ie-max");
  await app.waitFor("id:ie-max-save", { timeout: 3000 });
  await app.type("id:ie-max", "defgh");
  await app.press("id:ie-max-save");
  await app.waitUntil(() => !app.shows("id:ie-max-save"), { timeout: 3000 });
  expect(app.texts("id:ie-max-text")[0]).toBe("abcde");
  expect(app.texts("id:ie-log")[0]).toContain("max:save:abcde");
  await app.press("id:ie-ime");
  await app.waitFor("id:ie-ime-save", { timeout: 3000 });
  await app.compose("id:ie-ime", "ni");
  await app.keyboard.press("enter");
  await app.wait(100);
  expect(app.shows("id:ie-ime-save")).toBe(true);
  await app.compose("id:ie-ime", "");
  await app.wait(50);
  await app.type("id:ie-ime", "hao");
  await app.press("id:ie-ime-save");
  await app.waitUntil(() => !app.shows("id:ie-ime-save"), { timeout: 3000 });
  expect(app.texts("id:ie-ime-text")[0]).toBe("nihao");
  expect(app.texts("id:ie-log")[0]).toContain("ime:save:nihao");
});

test("ToneInlineEdit multiline rows, auto-grow, blur rules and Enter shortcuts", async () => {
  const app = await open("./entries/inline-edit.tsx", { colorScheme: "light", width: 1100, height: 1500 });
  // Multiline rows=2 sets the initial minimum height; content grows the input.
  await app.press("id:ie-multi");
  await app.waitFor("id:ie-multi-save", { timeout: 3000 });
  expect(app.layout("id:ie-multi")!.height).toBe(57);
  expect(app.texts("id:ie-multi-controls").join("|")).toContain("⌘/Ctrl+↵ save · Esc cancel");
  const h0 = app.layout("id:ie-multi")!.height;
  await app.type("id:ie-multi", "\nline3\nline4");
  await app.waitUntil(() => app.layout("id:ie-multi")!.height > h0 + 30, { timeout: 3000 });
  const h1 = app.layout("id:ie-multi")!.height;
  expect(h1).toBeGreaterThan(95);
  await app.keyboard.press("mod+enter");
  await app.waitUntil(() => !app.shows("id:ie-multi-save"), { timeout: 3000 });
  expect(app.texts("id:ie-log")[0]).toContain("multi:save:Line one\nLine two\nline3\nline4");

  // submitOnEnter: Enter commits, Shift+Enter inserts a newline first.
  await app.press("id:ie-multi-enter");
  await app.waitFor("id:ie-multi-enter-save", { timeout: 3000 });
  expect(app.texts("id:ie-multi-enter-controls").join("|")).toContain("↵ save · ⇧↵ newline");
  await app.type("id:ie-multi-enter", " now");
  await app.keyboard.press("shift+enter");
  await app.type("id:ie-multi-enter", "second");
  expect(app.layout("id:ie-multi-enter")!.height).toBeGreaterThan(45);
  await app.keyboard.press("enter");
  await app.waitUntil(() => !app.shows("id:ie-multi-enter-save"), { timeout: 3000 });
  expect(app.texts("id:ie-log")[0]).toContain("multienter:save:Enter saves now\nsecond");

  // showControls=false: no buttons; a validation error still shows the alert row and pressing Cmd/Ctrl+Enter can retry.
  await app.press("id:ie-multi-nocontrols");
  await app.waitFor("id:ie-multi-nocontrols-edit", { timeout: 3000 });
  expect(app.shows("id:ie-multi-nocontrols-controls")).toBe(false);
  expect(app.shows("id:ie-multi-nocontrols-save")).toBe(false);
  expect(app.shows("id:ie-multi-nocontrols-pencil")).toBe(false);
  await app.keyboard.press("mod+enter");
  await app.waitFor("id:ie-multi-nocontrols-error", { timeout: 3000 });
  expect(app.texts("id:ie-multi-nocontrols-error").join("")).toBe("Needs 4 chars");
  expect(app.shows("id:ie-multi-nocontrols-controls")).toBe(true);
  expect(app.shows("id:ie-multi-nocontrols-save")).toBe(false);
  await app.type("id:ie-multi-nocontrols", "d");
  await app.wait(50);
  expect(app.shows("id:ie-multi-nocontrols-error")).toBe(false);
  await app.keyboard.press("mod+enter");
  await app.waitUntil(() => !app.shows("id:ie-multi-nocontrols-edit"), { timeout: 3000 });
  expect(app.texts("id:ie-log")[0]).toContain("multinocontrols:save:abcd");

  // Empty guard: English and Chinese messages; typing clears the error and saves.
  await app.press("id:ie-empty");
  await app.waitFor("id:ie-empty-save", { timeout: 3000 });
  await app.press("id:ie-empty-save");
  await app.waitFor("id:ie-empty-error", { timeout: 3000 });
  expect(app.texts("id:ie-empty-error").join("")).toBe("Value cannot be empty");
  await app.type("id:ie-empty", "ok");
  await app.press("id:ie-empty-save");
  await app.waitUntil(() => !app.shows("id:ie-empty-save"), { timeout: 3000 });
  expect(app.texts("id:ie-empty-text")[0]).toBe("ok");
  await app.press("id:ie-zh-empty");
  await app.waitFor("id:ie-zh-empty-save", { timeout: 3000 });
  expect(app.accessibility("id:ie-zh-empty")!.label).toBe("编辑内容");
  expect(app.accessibility("id:ie-zh-empty-save")!.label).toBe("保存");
  expect(app.accessibility("id:ie-zh-empty-cancel")!.label).toBe("取消");
  await app.press("id:ie-zh-empty-save");
  await app.waitFor("id:ie-zh-empty-error", { timeout: 3000 });
  expect(app.texts("id:ie-zh-empty-error").join("")).toBe("内容不能为空");
  await app.press("id:ie-zh-empty-cancel");
  await app.waitUntil(() => !app.shows("id:ie-zh-empty-save"), { timeout: 3000 });

  // submitOnBlur defaults to true: focusing another edit commits; false keeps editing.
  await app.press("id:ie-blur");
  await app.waitFor("id:ie-blur-edit", { timeout: 3000 });
  await app.type("id:ie-blur", "!");
  await app.press("id:ie-noblur");
  await app.waitFor("id:ie-noblur-edit", { timeout: 3000 });
  await app.waitUntil(() => app.texts("id:ie-log")[0].includes("blur:save:blur me!"), { timeout: 3000 });
  expect(app.shows("id:ie-blur-edit")).toBe(false);
  expect(app.texts("id:ie-blur-text")[0]).toBe("blur me!");
  await app.type("id:ie-noblur", "!");
  await app.press("id:ie-default");
  await app.waitFor("id:ie-default-save", { timeout: 3000 });
  await app.wait(150);
  expect(app.shows("id:ie-noblur-edit")).toBe(true);
  expect(app.accessibility("id:ie-noblur")!.label).toBe("Edit text");
  expect(app.texts("id:ie-log")[0]).not.toContain("noblur:save");
});

test("ToneInlineEdit async save locks with a spinner, resolves and shows rejection errors", async () => {
  const app = await open("./entries/inline-edit.tsx", { colorScheme: "light", width: 1100, height: 1500 });
  await app.press("id:ie-async");
  await app.waitFor("id:ie-async-save", { timeout: 3000 });
  await app.type("id:ie-async", " 1");
  await app.press("id:ie-async-save");
  await app.waitFor("id:ie-async-pending", { timeout: 3000 });
  expect(app.shows("id:ie-async-spinner")).toBe(true);
  expect(app.enabled("id:ie-async-save")).toBe(false);
  expect(app.enabled("id:ie-async-cancel")).toBe(false);
  expect(app.enabled("id:ie-async")).toBe(false);
  expect(app.shows("id:ie-async-save")).toBe(true);
  await app.press("id:ie-async-resolve");
  await app.waitUntil(() => !app.shows("id:ie-async-save"), { timeout: 3000 });
  expect(app.texts("id:ie-async-text")[0]).toBe("retry 1");
  expect(app.texts("id:ie-log")[0]).toContain("async:save:retry 1");

  await app.press("id:ie-async");
  await app.waitFor("id:ie-async-save", { timeout: 3000 });
  await app.type("id:ie-async", " 2");
  await app.press("id:ie-async-save");
  await app.waitFor("id:ie-async-pending", { timeout: 3000 });
  await app.press("id:ie-async-reject");
  await app.waitFor("id:ie-async-error", { timeout: 3000 });
  expect(app.texts("id:ie-async-error").join("")).toBe("Network down");
  expect(app.shows("id:ie-async-save")).toBe(true);
  expect(app.enabled("id:ie-async-save")).toBe(true);
  expect(app.enabled("id:ie-async")).toBe(true);
  expect(app.viewStyle("id:ie-async")!.borderColors?.[0]).toBe("#ce2d32ff");
  await app.type("id:ie-async", "!");
  await app.wait(50);
  expect(app.shows("id:ie-async-error")).toBe(false);
  expect(app.viewStyle("id:ie-async")!.borderColors?.[0]).toBe("#09090bff");
  await app.press("id:ie-async-save");
  await app.waitFor("id:ie-async-pending", { timeout: 3000 });
  await app.press("id:ie-async-resolve");
  await app.waitUntil(() => !app.shows("id:ie-async-save"), { timeout: 3000 });
  expect(app.texts("id:ie-async-text")[0]).toBe("retry 1 2!");
});

test("ToneInlineEdit dark palette and pointer-sized controls", async () => {
  const app = await open("./entries/inline-edit.tsx", { colorScheme: "light", width: 1100, height: 1500 });
  await app.press("id:ie-scheme");
  await app.waitFor("text:dark", { timeout: 3000 });
  expect(app.spanStyle("text:Medium")!.color).toBe("#fafafaff");
  expect(app.spanStyle("text:Required")!.color).toBe("#94949bff");
  await app.press("id:ie-default");
  await app.waitFor("id:ie-default-save", { timeout: 3000 });
  expect(app.viewStyle("id:ie-default")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:ie-default")!.borderColors?.[0]).toBe("#fafafaff");
  expect(app.viewStyle("id:ie-default-save")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:ie-default-cancel")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:ie-default-cancel")!.borderColors?.[0]).toBe("#262629ff");
  await app.press("id:ie-default-save");
  await app.waitUntil(() => !app.shows("id:ie-default-save"), { timeout: 3000 });

  const desk = await open("./entries/inline-edit.tsx", { colorScheme: "light", width: 1100, height: 1500, platform: "macos" });
  // Pointer: edit cue appears on hover/focus only; controls shrink to 24pt.
  expect(desk.shows("id:ie-default-pencil")).toBe(false);
  expect(desk.shows("id:ie-noicon-pencil")).toBe(false);
  await desk.press("id:ie-default");
  await desk.waitFor("id:ie-default-save", { timeout: 3000 });
  const save = desk.layout("id:ie-default-save")!;
  expect(save.width).toBe(24);
  expect(save.height).toBe(24);
  expect(desk.layout("id:ie-default-cancel")!.width).toBe(24);
  expect(desk.layout("id:ie-default")!.height).toBe(33);
  await desk.keyboard.press("Escape");
  await desk.waitUntil(() => !desk.shows("id:ie-default-save"), { timeout: 3000 });
  expect(desk.shows("id:ie-default-pencil")).toBe(true);
});
