import { expect, open, test } from "nsh/test";

test("light: button, field, popup، menu and overlay looks use Tone tokens", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1000, height: 2200 });
  const primary = app.viewStyle("id:btn-primary")!;
  expect(primary.backgroundColor).toBe("#09090bff");
  expect(primary.cornerRadii).toEqual([6, 6, 6, 6]);
  const secondary = app.viewStyle("id:btn-secondary")!;
  expect(secondary.backgroundColor).toBe("#ffffffff");
  expect(secondary.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(secondary.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.viewStyle("id:btn-ghost")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:btn-destructive")!.backgroundColor).toBe("#ce2d32ff");
  expect(app.viewStyle("id:btn-accent")!.backgroundColor).toBe("#09090bff");
  const disabled = app.viewStyle("id:btn-disabled")!;
  expect(Math.round((disabled.opacity ?? 0) * 100)).toBe(45);
  const selected = app.viewStyle("id:btn-selected")!;
  expect(selected.backgroundColor).toBe("#09090b0f");
  expect(app.spanStyle("text:Save >> nth=0").color).toBe("#ffffffff");
  expect(app.spanStyle("text:Back").color).toBe("#09090bff");
  expect(app.spanStyle("text:Delete").color).toBe("#ffffffff");

  const input = app.viewStyle("id:input")!;
  expect(input.backgroundColor).toBe("#ffffffff");
  expect(input.borderColors?.[0]).toBe("#8c8c91ff");
  expect(app.viewStyle("id:field")).not.toBeNull();
  expect(app.value("id:input")).toBe("hello");
  expect(app.spanStyle("text:Name").fontSize).toBe(13);

  const picker = app.viewStyle("id:picker")!;
  expect(picker.backgroundColor).toBe("#ffffffff");
  expect(picker.cornerRadii).toEqual([10, 10, 10, 10]);
  const popup = app.viewStyle("id:listbox-popup")!;
  expect(popup.backgroundColor).toBe("#ffffffff");
  expect(popup.cornerRadii).toEqual([10, 10, 10, 10]);
  const option = app.viewStyle("id:listbox-option")!;
  expect(option.backgroundColor).toBe("#09090b0f");

  const checkbox = app.viewStyle("id:checkbox")!;
  expect(checkbox).not.toBeNull();
  expect(app.spanStyle("text:Remember").color).toBe("#09090bff");

  const progress = app.viewStyle("id:progress")!;
  expect(progress).not.toBeNull();
  const card = app.viewStyle("id:card")!;
  expect(card.backgroundColor).toBe("#ffffffff");
  expect(card.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(card.borderColors?.[0]).toBe("#e8e8ebff");
  const inset = app.viewStyle("id:inset")!;
  expect(inset.backgroundColor).toBe("#f4f4f5ff");
  const row = app.viewStyle("id:row")!;
  expect(row.backgroundColor).toBe("#09090b0f");
  const popover = app.viewStyle("id:popover")!;
  expect(popover.backgroundColor).toBe("#ffffffff");
  const dialog = app.viewStyle("id:dialog")!;
  expect(dialog.backgroundColor).toBe("#ffffffff");
  expect(dialog.cornerRadii).toEqual([16, 16, 16, 16]);
  const sheet = app.viewStyle("id:sheet")!;
  expect(sheet.cornerRadii).toEqual([16, 16, 0, 0]);
  expect(app.viewStyle("id:toast")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:glass")!.backgroundColor).toBe("#ffffffa8");
  expect(app.spanStyle("text:Dialog").fontWeight).toBe(600);
  expect(app.spanStyle("text:Body").color).toBe("#323236ff");
});

test("switch, tabs and accordion interact and keep look colours", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1000, height: 2200 });
  await app.press("id:checkbox");
  expect(app.viewStyle("id:checkbox")).not.toBeNull();
  await app.press("id:switch");
  expect(app.viewStyle("id:switch")).not.toBeNull();
  expect(app.spanStyle("text:First").color).toBe("#09090bff");
  expect(app.spanStyle("text:Second").color).toBe("#505056ff");
  await app.press("id:tab-b");
  expect(app.spanStyle("text:Second").color).toBe("#09090bff");
  await app.press("id:acc-trigger");
  await app.waitFor("text:Panel body");
  // Second press collapses via the trigger.
  expect(app.texts()).toContain("Details");
});

test("dark: look surfaces follow the dark palette", async () => {
  const app = await open("./App.tsx", { colorScheme: "dark", width: 1000, height: 2200 });
  expect(app.viewStyle("id:btn-primary")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:btn-secondary")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:btn-secondary")!.borderColors?.[0]).toBe("#3f3f44ff");
  expect(app.viewStyle("id:input")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:card")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:card")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:popover")!.backgroundColor).toBe("#1d1d20ff");
  expect(app.spanStyle("text:Save >> nth=0").color).toBe("#0a0a0bff");
  expect(app.spanStyle("text:Body").color).toBe("#d4d4d8ff");
});
