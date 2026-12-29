import { expect, open, test } from "nsh/test";

type Frame = { x: number; y: number; width: number; height: number };

function findA11y(nodes: any[], label: string): any {
  for (const node of nodes) {
    if (node.label === label) return node;
    const found = findA11y(node.children ?? [], label);
    if (found) return found;
  }
  return null;
}

test("ToneDatePicker renders the trigger field, labels, sizes, invalid and disabled states", async () => {
  const app = await open("./entries/date-picker.tsx", { colorScheme: "light", width: 1340, height: 1000 });
  await app.waitFor("text:DatePicker fixtures", { timeout: 3000 });

  const texts = app.texts().join("|");
  for (const s of [
    "DatePicker fixtures",
    "Due date *",
    "Oct 15, 2026",
    "Pick a due date",
    "Uncontrolled",
    "Pick a day",
    "Trip",
    "Oct 6, 2026 – Oct 14, 2026",
    "Reminder",
    "Oct 15, 2026 09:30",
    "Deadline *",
    "Choose a date",
    "Pick a deadline",
    "Locked",
    "H12 second",
    "Oct 15, 2026 15:30:45",
    "Applied",
    "Custom",
    "自定义日期",
  ]) {
    expect(texts).toContain(s);
  }

  // Trigger heights by size, label above and description below the field.
  for (const [id, width, height] of [
    ["dp-basic-trigger", 300, 36],
    ["dp-sm-trigger", 240, 32],
    ["dp-lg-trigger", 260, 42],
    ["dp-disabled-trigger", 280, 36],
  ] as const) {
    const frame = app.layout(`id:${id}`)!;
    expect(frame.width).toBe(width);
    expect(frame.height).toBe(height);
  }
  const basic = app.layout("id:dp-basic-trigger")!;
  const label = app.layout("id:dp-basic-label")!;
  const description = app.layout("id:dp-basic-description")!;
  expect(label.y + label.height).toBeLessThanOrEqual(basic.y);
  expect(description.y).toBeGreaterThanOrEqual(basic.y + basic.height);

  // Recessed trigger well, typography and placeholder ink.
  const trigger = app.viewStyle("id:dp-basic-trigger")!;
  expect(trigger.backgroundColor).toBe("#ffffffff");
  expect(trigger.borderColors).toEqual(["#8c8c91ff", "#8c8c91ff", "#8c8c91ff", "#8c8c91ff"]);
  expect(trigger.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(trigger.borderWidths).toEqual([1, 1, 1, 1]);
  expect(trigger.boxShadow?.length).toBe(1);
  const value = app.spanStyle("id:dp-basic-value >> text:Oct 15, 2026");
  expect(value.color).toBe("#09090bff");
  expect(value.fontSize).toBe(14);
  expect(value.fontWeight).toBe(400);
  expect(app.spanStyle("id:dp-sm-value >> text:Small").fontSize).toBe(13);
  expect(app.spanStyle("id:dp-lg-value >> text:Oct 15, 2026").fontSize).toBe(15);
  expect(app.spanStyle("id:dp-free-value >> text:Pick a day").color).toBe("#5e5e65ff");
  expect(app.spanStyle("id:dp-basic-label >> text:Due date *").color).toBe("#09090bff");
  expect(app.spanStyle("id:dp-basic-label >> text:Due date *").fontSize).toBe(13);
  expect(app.spanStyle("id:dp-basic-label >> text:Due date *").fontWeight).toBe(500);
  expect(app.spanStyle("id:dp-basic-description >> text:Pick a due date").color).toBe("#4c4c52ff");
  expect(app.spanStyle("id:dp-basic-description >> text:Pick a due date").fontSize).toBe(12);

  // Clear button is a 22pt circle inside the trigger's trailing padding.
  const clear = app.layout("role:button[Clear due date]")!;
  expect(clear.width).toBe(22);
  expect(clear.height).toBe(22);
  expect(clear.x).toBeGreaterThanOrEqual(basic.x);
  expect(clear.x + clear.width).toBeLessThanOrEqual(basic.x + basic.width);
  expect(clear.y).toBeGreaterThan(basic.y);
  expect(clear.y + clear.height).toBeLessThan(basic.y + basic.height);
  expect(app.layout("id:dp-basic-clear")!.width).toBe(14);

  // Accessibility: combobox names, formatted values, expanded and disabled.
  const due = app.accessibility("role:combobox[Due date]")!;
  expect(due.role).toBe("combobox");
  expect(due.value).toBe("2026/10/15");
  expect(due.expanded).toBe(false);
  expect(app.accessibility("role:combobox[Trip]")!.value).toBe("2026/10/06 - 2026/10/14");
  expect(app.accessibility("role:combobox[Reminder]")!.value).toBe("2026/10/15 09:30");
  expect(app.accessibility("role:combobox[H12 second]")!.value).toBe("2026/10/15 03:30:45 PM");
  expect(app.accessibility("id:dp-sm-trigger")!.role).toBe("combobox");
  expect(app.accessibility("id:dp-sm-trigger")!.label).toBe("Date");
  expect(app.accessibility("id:dp-lg-trigger")!.label).toBe("Date");
  expect(app.accessibility("role:combobox[Custom]")!.label).toBe("Custom");
  expect(app.accessibility("role:combobox[Custom]")!.value ?? undefined).toBe(undefined);
  const locked = app.accessibility("role:combobox[Locked]")!;
  expect(locked.disabled).toBe(true);
  expect(app.accessibility("role:button[Clear locked]")!.disabled).toBe(true);
  expect(app.viewStyle("id:dp-disabled-trigger")!.opacity).toBe(0.5);
  let code = "";
  try {
    await app.press("role:combobox[Locked]");
  } catch (error) {
    code = (error as { code?: string }).code ?? "";
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");

  // Invalid: danger border plus danger focus ring and an alert row.
  const invalid = app.viewStyle("id:dp-invalid-trigger")!;
  expect(invalid.borderColors).toEqual(["#ce2d32ff", "#ce2d32ff", "#ce2d32ff", "#ce2d32ff"]);
  expect(invalid.boxShadow?.length).toBe(2);
  expect(invalid.boxShadow![1]!.color).toBe("#ce2d322e");
  expect(app.accessibility("id:dp-invalid-error")!.role).toBe("alert");
  expect(app.texts("id:dp-invalid-error")).toEqual(["Pick a deadline"]);
  expect(app.spanStyle("id:dp-invalid-error >> text:Pick a deadline").color).toBe("#bf2328ff");
});

test("ToneDatePicker opens the Tone calendar popup, selects months, clears and works uncontrolled", async () => {
  const app = await open("./entries/date-picker.tsx", { colorScheme: "light", width: 1340, height: 1000, platform: "linux" });
  await app.waitFor("text:DatePicker fixtures", { timeout: 3000 });

  const trigger = app.layout("id:dp-basic-trigger")!;
  await app.press("role:combobox[Due date]");
  await app.waitFor("label:2026-10-15", { timeout: 3000 });
  expect(app.accessibility("role:combobox[Due date]")!.expanded).toBe(true);
  const openTrigger = app.viewStyle("id:dp-basic-trigger")!;
  expect(openTrigger.borderColors?.[0]).toBe("#09090bff");
  expect(openTrigger.boxShadow?.length).toBe(2);
  expect(openTrigger.boxShadow?.[1]!.spread).toBe(3);

  // Tone calendar grid inside the popup: 38×36 cells, 278pt wide, below the trigger.
  const day15 = app.layout("label:2026-10-15")!;
  expect(day15.width).toBe(38);
  expect(day15.height).toBe(36);
  expect(day15.y).toBeGreaterThan(trigger.y + trigger.height);
  expect(app.layout("label:2026-10-14")!.width).toBe(38);
  expect(app.viewStyle("label:2026-10-15")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("label:2026-10-15")!.cornerRadii).toEqual([10, 10, 10, 10]);
  const selectedText = app.spanStyle("label:2026-10-15 >> text:15");
  expect(selectedText.color).toBe("#ffffffff");
  expect(selectedText.fontSize).toBe(13);
  expect(selectedText.fontWeight).toBe(500);
  expect(selectedText.lineHeight).toBe(18);
  expect(app.spanStyle("label:0 >> text:Su").fontSize).toBe(12);
  expect(app.spanStyle("label:0 >> text:Su").color).toBe("#4c4c52ff");
  expect(app.spanStyle("label:2026-09-27 >> text:27").color).toBe("#5e5e65ff");
  expect(app.accessibility("label:Previous month")).not.toBeNull();
  expect(app.accessibility("label:Next month")).not.toBeNull();

  // Next month turns the popup calendar; picking a day reports, closes and formats.
  await app.press("label:Next month");
  await app.waitFor("label:2026-11-15", { timeout: 3000 });
  await app.press("label:2026-11-05");
  await app.waitUntil(() => app.texts("id:dp-basic-value")[0] === "Nov 5, 2026", { timeout: 2000 });
  expect(app.texts("id:dp-state")[0] ?? app.texts("id:dp-states")[0]).toContain('single:"2026-11-05"');
  expect(app.texts("id:dp-changes")[0]).toBe('basic:"2026-11-05"');
  expect(app.accessibility("role:combobox[Due date]")!.expanded).toBe(false);
  expect(app.accessibility("role:combobox[Due date]")!.value).toBe("2026/11/05");

  // Reopening shows the value's month with the selected day; Escape closes without a change.
  await app.press("role:combobox[Due date]");
  await app.waitFor("label:2026-11-05", { timeout: 3000 });
  expect(app.viewStyle("label:2026-11-05")!.backgroundColor).toBe("#09090bff");
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("role:combobox[Due date]")!.expanded === false, { timeout: 2000 });
  expect(app.texts("id:dp-changes")[0]).toBe('basic:"2026-11-05"');

  // Clear empties the value, shows the placeholder and removes the clear button.
  await app.press("role:button[Clear due date]");
  await app.waitUntil(() => app.texts("id:dp-basic-value")[0] === "Pick a date", { timeout: 2000 });
  expect(app.texts("id:dp-changes")[0]).toBe('basic:"2026-11-05"|basic:null');
  expect(app.texts("id:dp-states")[0]!.startsWith('single:null ')).toBe(true);
  expect(app.accessibility("role:button[Clear due date]")).toBeNull();
  await app.press("role:combobox[Due date]");
  await app.waitFor("label:2026-10-15", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("role:combobox[Due date]")!.expanded === false, { timeout: 2000 });

  // Uncontrolled: internal value updates the trigger and reopens selected.
  await app.press("role:combobox[Uncontrolled]");
  await app.waitFor("label:2026-10-15", { timeout: 3000 });
  await app.press("label:2026-10-20");
  await app.waitUntil(() => app.texts("id:dp-free-value")[0] === "Oct 20, 2026", { timeout: 2000 });
  expect(app.texts("id:dp-states")[0]).toContain('free:"2026-10-20"');
  expect(app.texts("id:dp-changes")[0]).toContain('free:"2026-10-20"');
  expect(app.accessibility("role:combobox[Uncontrolled]")!.expanded).toBe(false);
  await app.press("role:combobox[Uncontrolled]");
  await app.waitFor("label:2026-10-20", { timeout: 3000 });
  expect(app.viewStyle("label:2026-10-20")!.backgroundColor).toBe("#09090bff");
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("role:combobox[Uncontrolled]")!.expanded === false, { timeout: 2000 });

  // Custom labels draw in the popup; custom formatValue and dateFormat apply.
  await app.press("role:combobox[Custom]");
  await app.waitFor("text:十月", { timeout: 3000 });
  const popupTexts = app.texts().join("|");
  for (const s of ["十月", "2026", "日", "一", "二", "三", "四", "五", "六"]) {
    expect(popupTexts).toContain(s);
  }
  await app.press("label:2026-10-20");
  await app.waitUntil(() => app.texts("id:dp-custom-value")[0] === "on 2026-10-20", { timeout: 2000 });
  expect(app.texts("id:dp-changes")[0]).toContain('custom:"2026-10-20"');
  expect(app.accessibility("role:combobox[Custom]")!.value).toBe("2026-10-20");
});

test("ToneDatePicker picks ranges with presets, previews and clears a range", async () => {
  const app = await open("./entries/date-picker.tsx", { colorScheme: "light", width: 1340, height: 1000, platform: "linux" });
  await app.waitFor("text:DatePicker fixtures", { timeout: 3000 });

  await app.press("role:combobox[Trip]");
  await app.waitFor("role:button[This week]", { timeout: 3000 });
  const preset = app.layout("role:button[This week]")!;
  const day15 = app.layout("label:2026-10-15")!;
  expect(preset.width).toBe(148);
  expect(preset.height).toBe(48);
  expect(preset.x + preset.width).toBeLessThan(day15.x);
  expect(day15.width).toBe(38);
  expect(day15.height).toBe(36);
  const presetNode = app.accessibility("role:button[This week]")!;
  expect(presetNode.role).toBe("button");
  expect(presetNode.description).toBe("Oct 5 – 11");
  expect(app.spanStyle("text:This week").color).toBe("#09090bff");
  expect(app.spanStyle("text:This week").fontSize).toBe(13);
  expect(app.spanStyle("text:This week").fontWeight).toBe(500);
  expect(app.spanStyle("text:Oct 5 – 11").color).toBe("#4c4c52ff");
  expect(app.spanStyle("text:Oct 5 – 11").fontSize).toBe(12);
  expect(app.spanStyle("text:Oct 5 – 11").fontWeight).toBe(400);

  // Existing range: primary pills at the ends and a soft square middle.
  expect(app.viewStyle("label:2026-10-06")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("label:2026-10-06")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.viewStyle("label:2026-10-08")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("label:2026-10-08")!.cornerRadii ?? null).toBeNull();
  expect(app.spanStyle("label:2026-10-08 >> text:8").color).toBe("#09090bff");
  expect(app.viewStyle("label:2026-10-14")!.backgroundColor).toBe("#09090bff");
  expect(app.spanStyle("label:2026-10-14 >> text:14").color).toBe("#ffffffff");
  const openedA11y = app.accessibility()!;
  expect(findA11y(openedA11y.children ?? [], "2026-10-06")?.selected).toBe(true);
  expect(findA11y(openedA11y.children ?? [], "2026-10-08")?.selected).toBe(true);
  expect(findA11y(openedA11y.children ?? [], "2026-10-15")?.selected).toBe(false);

  // First press starts a new range and keeps the popup open; hover previews; second press completes and closes.
  await app.press("label:2026-10-20");
  await app.waitUntil(() => app.texts("id:dp-states")[0]!.includes('range:["2026-10-20",null]'), { timeout: 2000 });
  expect(app.texts("id:dp-starts")[0]).toBe('range:["2026-10-20",null]');
  expect(app.texts("id:dp-changes")[0]).toBe("none");
  expect(app.accessibility("role:combobox[Trip]")!.expanded).toBe(true);
  expect(app.viewStyle("label:2026-10-20")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("label:2026-10-08")!.backgroundColor ?? null).toBeNull();
  await app.hover("label:2026-10-23");
  await app.wait(80);
  expect(app.viewStyle("label:2026-10-21")!.backgroundColor).toBe("#09090b0a");
  expect(app.viewStyle("label:2026-10-21")!.cornerRadii ?? null).toBeNull();
  expect(app.viewStyle("label:2026-10-23")!.backgroundColor).toBe("#09090b0a");
  expect(app.viewStyle("label:2026-10-23")!.cornerRadii).toEqual([10, 10, 10, 10]);
  await app.press("label:2026-10-23");
  await app.waitUntil(() => app.texts("id:dp-states")[0]!.includes('range:["2026-10-20","2026-10-23"]'), { timeout: 2000 });
  expect(app.texts("id:dp-changes")[0]).toContain('range:["2026-10-20","2026-10-23"]');
  expect(app.accessibility("role:combobox[Trip]")!.expanded).toBe(false);
  expect(app.texts("id:dp-range-value")[0]).toBe("Oct 20, 2026 – Oct 23, 2026");
  expect(app.viewStyle("label:2026-10-21") ?? null).toBeNull();

  // A preset sets the range and closes; Clear empties it to the range placeholder.
  await app.press("role:combobox[Trip]");
  await app.waitFor("role:button[This week]", { timeout: 3000 });
  await app.press("role:button[This week]");
  await app.waitUntil(() => app.texts("id:dp-states")[0]!.includes('range:["2026-10-05","2026-10-11"]'), { timeout: 2000 });
  expect(app.texts("id:dp-changes")[0]).toContain('range:["2026-10-05","2026-10-11"]');
  expect(app.accessibility("role:combobox[Trip]")!.expanded).toBe(false);
  expect(app.texts("id:dp-range-value")[0]).toBe("Oct 5, 2026 – Oct 11, 2026");
  await app.press("role:button[Clear trip]");
  await app.waitUntil(() => app.texts("id:dp-range-value")[0] === "Pick a date range", { timeout: 2000 });
  expect(app.texts("id:dp-states")[0]!.includes('range:[null,null]')).toBe(true);
  expect(app.texts("id:dp-changes")[0]!.endsWith("range:[null,null]")).toBe(true);
  expect(app.accessibility("role:button[Clear trip]")).toBeNull();
});

test("ToneDatePicker edits minute and second time fields and supports controlled Apply", async () => {
  const app = await open("./entries/date-picker.tsx", { colorScheme: "light", width: 1340, height: 1000, platform: "linux" });
  await app.waitFor("text:DatePicker fixtures", { timeout: 3000 });

  // Minute precision: day picks keep the popup open; time edits report with the selected date.
  await app.press("role:combobox[Reminder]");
  await app.waitFor("id:dp-time-segment-hour", { timeout: 3000 });
  expect(app.texts("id:dp-time-segment-hour")).toEqual(["09"]);
  expect(app.texts("id:dp-time-segment-minute")).toEqual(["30"]);
  expect(app.accessibility("role:combobox[Reminder]")!.expanded).toBe(true);
  const hourStyle = app.spanStyle("id:dp-time-segment-hour >> text:09");
  expect(hourStyle.color).toBe("#09090bff");
  expect(hourStyle.fontSize).toBe(13);
  expect(hourStyle.fontWeight).toBe(500);
  expect(app.spanStyle("text:Time").color).toBe("#4c4c52ff");
  expect(app.spanStyle("text:Time").fontSize).toBe(12);
  const hourFrame = app.layout("id:dp-time-segment-hour")!;
  const labelFrame = app.layout("text:Time")!;
  expect(labelFrame.x).toBeLessThan(hourFrame.x);
  expect(hourFrame.y).toBeGreaterThan(app.layout("label:2026-10-15")!.y + 100);

  await app.press("id:dp-time-segment-hour");
  await app.waitUntil(() => app.spanStyle("id:dp-time-segment-hour >> text:09").color === "#ffffffff", { timeout: 2000 });
  await app.keyboard.press("up");
  await app.waitUntil(() => app.texts("id:dp-states")[0]!.includes('time:"2026-10-15T10:30"'), { timeout: 2000 });
  expect(app.texts("id:dp-changes")[0]).toContain('time:"2026-10-15T10:30"');
  expect(app.texts("id:dp-time-value")[0]).toBe("Oct 15, 2026 10:30");
  expect(app.accessibility("role:combobox[Reminder]")!.expanded).toBe(true);
  expect(app.accessibility("role:combobox[Reminder]")!.value).toBe("2026/10/15 10:30");
  await app.press("id:dp-time-segment-minute");
  await app.keyboard.press("up");
  await app.waitUntil(() => app.texts("id:dp-states")[0]!.includes('time:"2026-10-15T10:31"'), { timeout: 2000 });
  expect(app.texts("id:dp-changes")[0]!.endsWith('time:"2026-10-15T10:31"')).toBe(true);

  await app.press("label:2026-10-20");
  await app.waitUntil(() => app.texts("id:dp-states")[0]!.includes('time:"2026-10-20T10:31"'), { timeout: 2000 });
  expect(app.texts("id:dp-changes")[0]!.endsWith('time:"2026-10-20T10:31"')).toBe(true);
  expect(app.accessibility("role:combobox[Reminder]")!.expanded).toBe(true);
  expect(app.texts("id:dp-time-value")[0]).toBe("Oct 20, 2026 10:31");
  const changesBeforeConfirm = app.texts("id:dp-changes")[0]!;
  await app.press("label:2026-10-20");
  await app.waitUntil(() => app.accessibility("role:combobox[Reminder]")!.expanded === false, { timeout: 2000 });
  expect(app.texts("id:dp-changes")[0]).toBe(changesBeforeConfirm);

  // Second precision with h12: hour/minute/second/period segments; pressing the selected period toggles AM/PM.
  await app.press("role:combobox[H12 second]");
  await app.waitFor("id:dp-time12-segment-period", { timeout: 3000 });
  expect([
    app.texts("id:dp-time12-segment-hour")[0],
    app.texts("id:dp-time12-segment-minute")[0],
    app.texts("id:dp-time12-segment-second")[0],
    app.texts("id:dp-time12-segment-period")[0],
  ]).toEqual(["03", "30", "45", "PM"]);
  expect(app.accessibility("role:combobox[H12 second]")!.value).toBe("2026/10/15 03:30:45 PM");
  await app.press("id:dp-time12-segment-period");
  await app.wait(60);
  await app.press("id:dp-time12-segment-period");
  await app.waitUntil(() => app.texts("id:dp-time12-segment-period")[0] === "AM", { timeout: 2000 });
  expect(app.texts("id:dp-states")[0]!.includes('time12:"2026-10-15T03:30:45"')).toBe(true);
  expect(app.texts("id:dp-changes")[0]!.endsWith('time12:"2026-10-15T03:30:45"')).toBe(true);
  expect(app.texts("id:dp-time12-value")[0]).toBe("Oct 15, 2026 03:30:45");
  expect(app.accessibility("role:combobox[H12 second]")!.value).toBe("2026/10/15 03:30:45 AM");
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("role:combobox[H12 second]")!.expanded === false, { timeout: 2000 });

  // Controlled open: a pick asks to close with reason "select"; the app keeps it open until Apply.
  await app.press("role:combobox[Applied]");
  await app.waitFor("label:2026-10-15", { timeout: 3000 });
  expect(app.accessibility("role:combobox[Applied]")!.expanded).toBe(true);
  expect(app.texts("id:dp-opens")[0]).toBe("open:triggerPress");
  expect(app.accessibility("role:button[Apply]")).not.toBeNull();
  expect(app.accessibility("role:button[Cancel]")).not.toBeNull();
  await app.press("label:2026-10-20");
  await app.waitUntil(() => app.texts("id:dp-states")[0]!.includes('applied:"2026-10-20"'), { timeout: 2000 });
  expect(app.texts("id:dp-opens")[0]).toBe("open:triggerPress|close:select");
  expect(app.accessibility("role:combobox[Applied]")!.expanded).toBe(true);
  expect(app.texts("id:dp-open-value")[0]).toBe("Oct 20, 2026");
  await app.press("id:dp-open-apply");
  await app.waitUntil(() => app.accessibility("role:combobox[Applied]")!.expanded === false, { timeout: 2000 });
  expect(app.texts("id:dp-open-value")[0]).toBe("Oct 20, 2026");
  expect(app.texts("id:dp-changes")[0]!.endsWith('open:"2026-10-20"')).toBe(true);
  await app.press("role:button[Clear applied]");
  await app.waitUntil(() => app.texts("id:dp-open-value")[0] === "Pick a date", { timeout: 2000 });
  expect(app.texts("id:dp-states")[0]!.includes('applied:null')).toBe(true);
  expect(app.texts("id:dp-changes")[0]!.endsWith("open:null")).toBe(true);
});

test("ToneDatePicker follows dark tokens live across trigger, calendar, presets and time", async () => {
  const app = await open("./entries/date-picker.tsx", { colorScheme: "light", width: 1340, height: 1000, platform: "linux" });
  await app.waitFor("text:DatePicker fixtures", { timeout: 3000 });
  await app.press("id:dp-scheme");
  await app.waitUntil(() => app.viewStyle("id:dp-basic-trigger")?.backgroundColor === "#121213ff", { timeout: 2000 });

  const trigger = app.viewStyle("id:dp-basic-trigger")!;
  expect(trigger.backgroundColor).toBe("#121213ff");
  expect(trigger.borderColors?.[0]).toBe("#6d6d73ff");
  expect(trigger.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(trigger.boxShadow?.length).toBe(1);
  expect(trigger.boxShadow?.[0]!.inset).toBe(true);
  expect(app.spanStyle("id:dp-basic-value >> text:Oct 15, 2026").color).toBe("#fafafaff");
  expect(app.spanStyle("id:dp-free-value >> text:Pick a day").color).toBe("#94949bff");
  const invalid = app.viewStyle("id:dp-invalid-trigger")!;
  expect(invalid.borderColors?.[0]).toBe("#cb3c41ff");
  expect(invalid.boxShadow?.[1]!.color).toBe("#cb3c413d");
  expect(app.viewStyle("id:dp-disabled-trigger")!.opacity).toBe(0.5);

  await app.press("role:combobox[Due date]");
  await app.waitFor("label:2026-10-15", { timeout: 3000 });
  expect(app.viewStyle("label:2026-10-15")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("label:2026-10-15 >> text:15").color).toBe("#0a0a0bff");
  expect(app.spanStyle("label:2026-10-14 >> text:14").color).toBe("#fafafaff");
  expect(app.spanStyle("label:0 >> text:Su").color).toBe("#b4b4baff");
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("role:combobox[Due date]")!.expanded === false, { timeout: 2000 });

  await app.press("role:combobox[Trip]");
  await app.waitFor("role:button[This week]", { timeout: 3000 });
  expect(app.viewStyle("label:2026-10-08")!.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("text:This week").color).toBe("#fafafaff");
  expect(app.spanStyle("text:Oct 5 – 11").color).toBe("#b4b4baff");
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("role:combobox[Trip]")!.expanded === false, { timeout: 2000 });

  await app.press("role:combobox[Reminder]");
  await app.waitFor("id:dp-time-segment-hour", { timeout: 3000 });
  expect(app.spanStyle("id:dp-time-segment-hour >> text:09").color).toBe("#fafafaff");
  expect(app.spanStyle("id:dp-time-segment-hour >> text:09").fontSize).toBe(13);
  expect(app.spanStyle("text:Time").color).toBe("#b4b4baff");
});
