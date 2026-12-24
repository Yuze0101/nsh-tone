import { expect, open, test } from "nsh/test";

test("ToneFontSizeControl segmented steps, layout, controlled presses and theme scale", async () => {
  const app = await open("./entries/font-size-control.tsx", { colorScheme: "light", width: 1000, height: 1000 });
  const track = app.layout("id:fs-main")!;
  expect(track).toMatchObject({ width: 218, height: 40 });
  expect(app.layout("id:fs-main-item-15")).toMatchObject({ width: 51, height: 32 });
  const trackStyle = app.viewStyle("id:fs-main")!;
  expect(trackStyle.backgroundColor).toBe("#09090b0b");
  expect(trackStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(trackStyle.borderColors?.[0]).toBe("#e8e8ebff");
  const group = app.accessibility("id:fs-main")!;
  expect(group.role).toBe("toolbar");
  expect(group.label).toBe("UI font size");
  expect(group.children.map((c) => c.label)).toEqual(["13px", "14px", "15px", "16px"]);
  expect(group.children.map((c) => c.pressed)).toEqual(["false", "false", "true", "false"]);
  expect(app.texts("id:fs-scale")[0]).toBe("base 15 · ui 15");

  // Pressing a new step emits once, updates pressed state and the bound theme scope.
  await app.press("id:fs-main-item-14");
  await app.waitUntil(() => app.texts("id:fs-main-value")[0] === "main 14", { timeout: 2000 });
  expect(app.texts("id:fs-main-log")[0]).toBe("14");
  expect(app.texts("id:fs-scale")[0]).toBe("base 14 · ui 14");
  expect(app.accessibility("id:fs-main-item-14")!.pressed).toBe("true");
  expect(app.accessibility("id:fs-main-item-15")!.pressed).toBe("false");
  await app.press("id:fs-main-item-14");
  await app.wait(50);
  expect(app.texts("id:fs-main-log")[0]).toBe("14");
  // External controlled updates follow into pressed state and metrics.
  await app.press("id:fs-set-13");
  await app.waitUntil(() => app.texts("id:fs-main-value")[0] === "main 13", { timeout: 2000 });
  expect(app.texts("id:fs-scale")[0]).toBe("base 13 · ui 13");
  expect(app.accessibility("id:fs-main-item-13")!.pressed).toBe("true");
  await app.press("id:fs-set-16");
  await app.waitUntil(() => app.texts("id:fs-main-value")[0] === "main 16", { timeout: 2000 });
  expect(app.accessibility("id:fs-main-item-16")!.pressed).toBe("true");

  // controlSize md and custom steps.
  expect(app.layout("id:fs-md")).toMatchObject({ width: 242, height: 44 });
  expect(app.layout("id:fs-md-item-14")).toMatchObject({ width: 57, height: 36 });
  expect(app.accessibility("id:fs-md")!.children.map((c) => c.pressed)).toEqual(["false", "true", "false", "false"]);
  expect(app.layout("id:fs-custom")).toMatchObject({ width: 165, height: 40 });
  const custom = app.accessibility("id:fs-custom")!;
  expect(custom.children.map((c) => c.label)).toEqual(["12px", "14px", "18px"]);
  expect(custom.children[1]!.pressed).toBe("true");
  await app.press("id:fs-custom-item-18");
  await app.waitUntil(() => app.texts("id:fs-custom-log")[0] === "custom 18 · 18", { timeout: 2000 });

  // Disabled segmented: all options disabled and presses refused.
  const disabled = app.accessibility("id:fs-disabled")!;
  expect(disabled.children.every((c) => c.disabled === true)).toBe(true);
  let code = "";
  try {
    await app.press("id:fs-disabled-item-14");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:fs-disabled-log")[0]).toBe("disabled 15 · none");
});

test("ToneFontSizeControl stepper A-/readout/A+ behavior and edge disabling", async () => {
  const app = await open("./entries/font-size-control.tsx", { colorScheme: "light", width: 1000, height: 1000 });
  const stepper = app.layout("id:fs-stepper")!;
  expect(stepper).toMatchObject({ width: 110, height: 34 });
  expect(app.layout("id:fs-stepper-dec")).toMatchObject({ width: 28, height: 28 });
  expect(app.layout("id:fs-stepper-inc")).toMatchObject({ width: 28, height: 28 });
  expect(app.layout("id:fs-stepper-value")).toMatchObject({ width: 40, height: 16 });
  expect(app.texts("id:fs-stepper")).toEqual(["A-14pxA+"]);
  const group = app.accessibility("id:fs-stepper")!;
  expect(group.role).toBe("group");
  expect(group.label).toBe("UI font size");
  expect(group.children.map((c) => c.label)).toEqual(["Decrease font size", "Increase font size"]);
  expect(group.children.map((c) => c.disabled)).toEqual([false, false]);

  await app.press("id:fs-stepper-dec");
  await app.waitUntil(() => app.texts("id:fs-stepper-value")[0] === "13px", { timeout: 2000 });
  expect(app.texts("id:fs-stepper-log")[0]).toBe("stepper 13 · 13");
  expect(app.accessibility("id:fs-stepper-dec")!.disabled).toBe(true);
  let code = "";
  try {
    await app.press("id:fs-stepper-dec");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:fs-stepper-log")[0]).toBe("stepper 13 · 13");
  await app.press("id:fs-stepper-inc");
  await app.wait(30);
  await app.press("id:fs-stepper-inc");
  await app.wait(30);
  await app.press("id:fs-stepper-inc");
  await app.waitUntil(() => app.texts("id:fs-stepper-value")[0] === "16px", { timeout: 2000 });
  expect(app.texts("id:fs-stepper-log")[0]).toBe("stepper 16 · 13 | 14 | 15 | 16");
  expect(app.accessibility("id:fs-stepper-inc")!.disabled).toBe(true);
  try {
    await app.press("id:fs-stepper-inc");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");

  // Disabled stepper: both buttons disabled, presses refused, log untouched.
  const sd = app.accessibility("id:fs-stepper-disabled")!;
  expect(sd.children.map((c) => c.disabled)).toEqual([true, true]);
  try {
    await app.press("id:fs-stepper-disabled-inc");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:fs-stepper-disabled-log")[0]).toBe("sd 15 · none");

  // Custom steps: 16 → 12 → 16.
  expect(app.texts("id:fs-stepper-custom")).toEqual(["A-16pxA+"]);
  await app.press("id:fs-stepper-custom-dec");
  await app.waitUntil(() => app.texts("id:fs-stepper-custom-log")[0] === "sc 12 · 12", { timeout: 2000 });
  await app.press("id:fs-stepper-custom-inc");
  await app.waitUntil(() => app.texts("id:fs-stepper-custom-log")[0] === "sc 16 · 12 | 16", { timeout: 2000 });

  // Off-step size (15 not in [13,14,18]) clamps its index to 0: A- disabled, A+ → steps[1] (14).
  const off = app.accessibility("id:fs-stepper-off")!;
  expect(off.children.map((c) => c.disabled)).toEqual([true, false]);
  await app.press("id:fs-stepper-off-inc");
  await app.waitUntil(() => app.texts("id:fs-stepper-off-log")[0] === "so 14 · 14", { timeout: 2000 });
});

test("ToneFontSizeControl zh locales, aria overrides and reactive locale", async () => {
  const app = await open("./entries/font-size-control.tsx", { colorScheme: "light", width: 1000, height: 1000 });
  const zh = app.accessibility("id:fs-zh-seg")!;
  expect(zh.label).toBe("界面字号");
  expect(zh.children.map((c) => c.label)).toEqual(["13px", "14px", "15px", "16px"]);
  expect(zh.children.map((c) => c.pressed)).toEqual(["true", "false", "false", "false"]);
  await app.press("id:fs-zh-seg-item-16");
  await app.waitUntil(() => app.texts("id:fs-zh-log")[0] === "zh 16 · 16", { timeout: 2000 });
  const zhStep = app.accessibility("id:fs-zh-stepper")!;
  expect(zhStep.label).toBe("界面字号");
  expect(zhStep.children.map((c) => c.label)).toEqual(["减小字号", "增大字号"]);
  expect(app.accessibility("id:fs-aria")!.label).toBe("Reading size");
  expect(app.accessibility("id:fs-aria-stepper")!.label).toBe("Reading size stepper");

  // Reactive locale: group label re-renders while pressed state and value survive.
  expect(app.accessibility("id:fs-reactive")!.label).toBe("UI font size");
  expect(app.accessibility("id:fs-reactive-item-14")!.pressed).toBe("true");
  await app.press("id:fs-toggle-locale");
  await app.waitUntil(() => app.accessibility("id:fs-reactive")!.label === "界面字号", { timeout: 2000 });
  expect(app.accessibility("id:fs-reactive-item-14")!.pressed).toBe("true");
  await app.press("id:fs-reactive-item-16");
  await app.waitUntil(() => app.texts("id:fs-reactive-log")[0] === "reactive 16 · 16", { timeout: 2000 });
});

test("ToneFontSizeControl stepper look tokens in light and dark", async () => {
  const app = await open("./entries/font-size-control.tsx", { colorScheme: "light", width: 1000, height: 1000 });
  expect(app.texts("id:fs-look")[0]).toBe(
    "13/500/#09090bff/40|12/600/#323236ff|28x28|4/2/#e8e8ebff/#fafafaff"
  );
  const lightSpan = app.spanStyle("text:21px")!;
  expect(lightSpan.fontSize).toBe(13);
  expect(lightSpan.fontWeight).toBe(500);
  expect(lightSpan.color).toBe("#09090bff");
  const lightGroup = app.viewStyle("id:fs-stepper")!;
  expect(lightGroup.backgroundColor).toBe("#fafafaff");
  expect(lightGroup.borderColors?.[0]).toBe("#e8e8ebff");
  expect(lightGroup.cornerRadii).toEqual([10, 10, 10, 10]);

  const dark = await open("./entries/font-size-control.tsx", { colorScheme: "dark", width: 1000, height: 1000 });
  expect(dark.texts("id:fs-look")[0]).toBe(
    "13/500/#fafafaff/40|12/600/#d4d4d8ff|28x28|4/2/#262629ff/#121213ff"
  );
  const darkSpan = dark.spanStyle("text:21px")!;
  expect(darkSpan.color).toBe("#fafafaff");
  expect(darkSpan.fontSize).toBe(13);
  expect(darkSpan.fontWeight).toBe(500);
  const darkGroup = dark.viewStyle("id:fs-stepper")!;
  expect(darkGroup.backgroundColor).toBe("#121213ff");
  expect(darkGroup.borderColors?.[0]).toBe("#262629ff");
  expect(darkGroup.cornerRadii).toEqual([10, 10, 10, 10]);
});
