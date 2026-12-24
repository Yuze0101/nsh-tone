import { expect, open, test } from "nsh/test";

test("ToneInputGroup frame, addons, ToneInput borderless fill and typing", async () => {
  const app = await open("./entries/input-group.tsx", { colorScheme: "light", width: 900, height: 800 });
  const group = app.layout("id:ig-url")!;
  expect(group).toMatchObject({ width: 860, height: 36 });
  const groupStyle = app.viewStyle("id:ig-url")!;
  expect(groupStyle.backgroundColor).toBe("#ffffffff");
  expect(groupStyle.borderColors?.[0]).toBe("#8c8c91ff");
  expect(groupStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(groupStyle.boxShadow?.length).toBe(1);
  expect(groupStyle.boxShadow?.[0]).toMatchObject({ x: 0, y: 1, blur: 2, spread: 0, color: "#09090b06", inset: false });
  const a11y = app.accessibility("id:ig-url")!;
  expect(a11y.role).toBe("group");
  expect(a11y.label).toBe("Workspace URL");
  expect(a11y.children.map((c) => c.label)).toEqual(["Subdomain"]);

  // Addon strips hug the inner edges with 9pt outer corners and 1pt dividers.
  const start = app.layout("id:ig-url-start")!;
  const input = app.layout("id:ig-url-input")!;
  const end = app.layout("id:ig-url-end")!;
  expect(start).toMatchObject({ x: 21, y: 54, width: 79, height: 34 });
  expect(input).toMatchObject({ x: 100, y: 54, width: 665, height: 34 });
  expect(end).toMatchObject({ x: 765, y: 54, width: 114, height: 34 });
  expect(start.x + start.width).toBe(input.x);
  expect(input.x + input.width).toBe(end.x);
  expect(end.x + end.width).toBe(879);
  const startStyle = app.viewStyle("id:ig-url-start")!;
  expect(startStyle.backgroundColor).toBe("#fafafaff");
  expect(startStyle.cornerRadii).toEqual([9, 0, 0, 9]);
  expect(startStyle.borderWidths).toEqual([0, 1, 0, 0]);
  expect(startStyle.borderColors?.[0]).toBe("#e8e8ebff");
  const endStyle = app.viewStyle("id:ig-url-end")!;
  expect(endStyle.cornerRadii).toEqual([0, 9, 9, 0]);
  expect(endStyle.borderWidths).toEqual([0, 0, 0, 1]);
  // Inner ToneInput drops its own well: no background, border or shadow.
  const inputStyle = app.viewStyle("id:ig-url-input")!;
  expect(inputStyle.backgroundColor).toBeUndefined();
  expect(inputStyle.borderColors).toBeUndefined();
  expect(inputStyle.boxShadow).toBeUndefined();
  expect(app.spanStyle("text:https://")!.fontSize).toBe(13);
  expect(app.spanStyle("text:https://")!.fontWeight).toBe(500);
  expect(app.spanStyle("text:https://")!.color).toBe("#505056ff");

  // Second group uses uncontrolled defaultValue and reader labels.
  expect(app.accessibility("id:ig-money")!.label).toBe("Price");
  expect(app.accessibility("id:ig-money-input")!.label).toBe("Amount");
  expect(app.value("id:ig-money-input")).toBe("483.90");
  expect(app.texts().join("|")).toContain("USD");

  // Typing inside the group updates the controlled signal/mirror/log.
  expect(app.value("id:ig-url-input")).toBe("handbook");
  await app.type("id:ig-url-input", "-docs");
  await app.waitUntil(() => app.texts("id:ig-url-mirror")[0] === "url handbook-docs", { timeout: 2000 });
  expect(app.value("id:ig-url-input")).toBe("handbook-docs");
  expect(app.texts("id:ig-url-log")[0]).toContain("handbook-docs");
  // Focus draws the accent focus-within edge and halo on the frame.
  const focusStyle = app.viewStyle("id:ig-url")!;
  expect(focusStyle.borderColors?.[0]).toBe("#09090bff");
  expect(focusStyle.boxShadow?.length).toBe(2);
  expect(focusStyle.boxShadow?.[1]).toMatchObject({ spread: 3, color: "#09090b29", inset: false });
});

test("ToneInputGroup sizes, invalid ring and inner input inheritance", async () => {
  const app = await open("./entries/input-group.tsx", { colorScheme: "light", width: 900, height: 800 });
  expect(app.layout("id:ig-sm")).toMatchObject({ width: 240, height: 32 });
  expect(app.layout("id:ig-sm-input")).toMatchObject({ height: 30 });
  expect(app.layout("id:ig-lg")).toMatchObject({ width: 240, height: 42 });
  expect(app.layout("id:ig-lg-input")).toMatchObject({ height: 40 });
  expect(app.spanStyle("text:SM://")!.fontSize).toBe(12);
  expect(app.spanStyle("text:LG://")!.fontSize).toBe(14);
  expect(app.spanStyle("text:https://")!.fontSize).toBe(13);
  expect(app.value("id:ig-sm-input")).toBe("small");
  expect(app.value("id:ig-lg-input")).toBe("large");
  await app.type("id:ig-sm-input", "!");
  await app.type("id:ig-lg-input", "!");
  await app.waitUntil(() => app.value("id:ig-sm-input") === "small!" && app.value("id:ig-lg-input") === "large!", { timeout: 2000 });

  // Invalid group: danger edge at rest, danger focus ring after focusing the inner input.
  const invalid = app.viewStyle("id:ig-invalid")!;
  expect(invalid.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.accessibility("id:ig-invalid")!.label).toBe("Invalid handle");
  expect(app.value("id:ig-invalid-input")).toBe("bad value");
  await app.type("id:ig-invalid-input", "!");
  await app.waitUntil(() => app.value("id:ig-invalid-input") === "bad value!", { timeout: 2000 });
  const invalidFocus = app.viewStyle("id:ig-invalid")!;
  expect(invalidFocus.borderColors?.[0]).toBe("#ce2d32ff");
  expect(invalidFocus.boxShadow?.length).toBe(2);
});

test("ToneInputGroupButton side alignment, presses and group disabled", async () => {
  const app = await open("./entries/input-group.tsx", { colorScheme: "light", width: 900, height: 800 });
  const copy = app.layout("id:ig-copy")!;
  expect(copy).toMatchObject({ x: 805, y: 339, width: 74, height: 34 });
  const copyStyle = app.viewStyle("id:ig-copy")!;
  expect(copyStyle.backgroundColor).toBe("#fafafaff");
  expect(copyStyle.cornerRadii).toEqual([0, 9, 9, 0]);
  expect(copyStyle.borderWidths).toEqual([0, 0, 0, 1]);
  expect(copyStyle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.accessibility("id:ig-copy")!.role).toBe("button");
  expect(app.accessibility("id:ig-copy")!.label).toBe("Copy");
  expect(app.spanStyle("text:Copy")!.fontSize).toBe(13);
  expect(app.spanStyle("text:Copy")!.fontWeight).toBe(500);
  expect(app.spanStyle("text:Copy")!.color).toBe("#323236ff");
  expect(app.layout("id:ig-button-input")).toMatchObject({ x: 21, width: 784, height: 34 });

  // Leading button uses inline-start alignment (divider on its end, start corners rounded).
  const prefill = app.layout("id:ig-prefill")!;
  expect(prefill).toMatchObject({ x: 21, width: 76, height: 34 });
  const prefillStyle = app.viewStyle("id:ig-prefill")!;
  expect(prefillStyle.cornerRadii).toEqual([9, 0, 0, 9]);
  expect(prefillStyle.borderWidths).toEqual([0, 1, 0, 0]);

  expect(app.texts("id:ig-counts")[0]).toBe("copies 0 · firsts 0");
  await app.press("id:ig-copy");
  await app.press("id:ig-prefill");
  await app.waitUntil(() => app.texts("id:ig-counts")[0] === "copies 1 · firsts 1", { timeout: 2000 });

  // Disabled group dims to 50%, marks input/button disabled and refuses button presses.
  const dis = app.accessibility("id:ig-disabled")!;
  expect(dis.disabled).toBe(true);
  expect(dis.children.map((c) => c.label)).toEqual(["Locked amount", "Apply"]);
  expect(dis.children.every((c) => c.disabled === true)).toBe(true);
  expect(app.enabled("id:ig-disabled-input")).toBe(false);
  expect(app.viewStyle("id:ig-disabled")!.opacity).toBe(0.5);
  const disBtn = app.viewStyle("id:ig-disabled-btn")!;
  expect(disBtn.opacity).toBe(1);
  expect(Math.round((disBtn.effectiveOpacity ?? 1) * 100)).toBe(50);
  let code = "";
  try {
    await app.press("id:ig-disabled-btn");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:ig-counts")[0]).toBe("copies 1 · firsts 1");
  expect(app.value("id:ig-disabled-input")).toBe("10.00");
});

test("ToneInputGroup dark tokens", async () => {
  const app = await open("./entries/input-group.tsx", { colorScheme: "dark", width: 900, height: 800 });
  const group = app.viewStyle("id:ig-url")!;
  expect(group.backgroundColor).toBe("#121213ff");
  expect(group.borderColors?.[0]).toBe("#6d6d73ff");
  expect(group.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(group.boxShadow?.[0]).toMatchObject({ inset: true, color: "#0000003d" });
  const addon = app.viewStyle("id:ig-url-start")!;
  expect(addon.backgroundColor).toBe("#121213ff");
  expect(addon.borderColors?.[0]).toBe("#262629ff");
  expect(addon.cornerRadii).toEqual([9, 0, 0, 9]);
  const button = app.viewStyle("id:ig-copy")!;
  expect(button.backgroundColor).toBe("#121213ff");
  expect(button.borderColors?.[0]).toBe("#262629ff");
  expect(button.cornerRadii).toEqual([0, 9, 9, 0]);
  expect(app.spanStyle("text:https://")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("text:https://")!.fontSize).toBe(13);
  expect(app.spanStyle("text:https://")!.fontWeight).toBe(500);
  expect(app.spanStyle("text:Copy")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("text:Copy")!.fontSize).toBe(13);
  expect(app.spanStyle("text:Copy")!.fontWeight).toBe(500);
  expect(app.viewStyle("id:ig-url-input")!.backgroundColor).toBeUndefined();
});
