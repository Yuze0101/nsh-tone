import { expect, open, test } from "nsh/test";

test("ToneDensityToggle tracks, options, pressed state and controlled presses", async () => {
  const app = await open("./entries/density-toggle.tsx", { colorScheme: "light", width: 1000, height: 900 });
  const track = app.layout("id:dt-main")!;
  expect(track).toMatchObject({ width: 238, height: 40 });
  expect(app.layout("id:dt-main-item-default")).toMatchObject({ width: 73, height: 32 });
  const trackStyle = app.viewStyle("id:dt-main")!;
  expect(trackStyle.backgroundColor).toBe("#09090b0b");
  expect(trackStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(trackStyle.borderColors?.[0]).toBe("#e8e8ebff");
  const itemStyle = app.viewStyle("id:dt-main-item-default")!;
  expect(itemStyle.backgroundColor).toBe("#09090b0f");
  expect(itemStyle.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(itemStyle.borderColors?.[0]).toBe("#00000000");

  const group = app.accessibility("id:dt-main")!;
  expect(group.role).toBe("toolbar");
  expect(group.label).toBe("Interface density");
  expect(group.children.map((c) => c.label)).toEqual(["Compact", "Default", "Spacious"]);
  expect(group.children.map((c) => c.pressed)).toEqual(["false", "true", "false"]);
  expect(group.children.every((c) => c.role === "button")).toBe(true);

  // Pressing a new option emits once and updates the controlled value/pressed state.
  await app.press("id:dt-main-item-compact");
  await app.waitUntil(() => app.texts("id:dt-main-value")[0] === "main compact", { timeout: 2000 });
  expect(app.texts("id:dt-main-log")[0]).toBe("compact");
  expect(app.accessibility("id:dt-main-item-compact")!.pressed).toBe("true");
  expect(app.accessibility("id:dt-main-item-default")!.pressed).toBe("false");
  // Pressing the already-active option is a no-op (single, non-collapsible).
  await app.press("id:dt-main-item-compact");
  await app.wait(50);
  expect(app.texts("id:dt-main-log")[0]).toBe("compact");
  // External controlled changes reflect in the pressed option.
  await app.press("id:dt-set-spacious");
  await app.waitUntil(() => app.texts("id:dt-main-value")[0] === "main spacious", { timeout: 2000 });
  expect(app.accessibility("id:dt-main-item-spacious")!.pressed).toBe("true");

  // showSpacious=false: only Default then Compact, Default selected.
  const tight = app.accessibility("id:dt-nospacious")!;
  expect(tight.children.map((c) => c.label)).toEqual(["Default", "Compact"]);
  expect(tight.children[0]!.pressed).toBe("true");
  expect(app.shows("id:dt-nospacious-item-spacious")).toBe(false);
  expect(app.layout("id:dt-nospacious")).toMatchObject({ width: 156, height: 40 });
  await app.press("id:dt-nospacious-item-compact");
  await app.waitUntil(() => app.texts("id:dt-nospacious-log")[0] === "no-spacious compact · compact", { timeout: 2000 });

  // Size md uses 36pt toggles and a 44pt track; ariaLabel overrides the group name.
  expect(app.layout("id:dt-aria")).toMatchObject({ width: 260, height: 44 });
  expect(app.layout("id:dt-aria-item-default")).toMatchObject({ width: 80, height: 36 });
  expect(app.accessibility("id:dt-aria")!.label).toBe("UI density");
});

test("ToneDensityToggle zh locales, reactive options and reactive labels", async () => {
  const app = await open("./entries/density-toggle.tsx", { colorScheme: "light", width: 1000, height: 900 });
  const zh = app.accessibility("id:dt-zh")!;
  expect(zh.label).toBe("界面密度");
  expect(zh.children.map((c) => c.label)).toEqual(["紧凑", "标准", "舒展"]);
  expect(zh.children.map((c) => c.pressed)).toEqual(["false", "false", "true"]);
  await app.press("id:dt-zh-item-compact");
  await app.waitUntil(() => app.texts("id:dt-zh-log")[0] === "zh compact · compact", { timeout: 2000 });

  const zhtw = app.accessibility("id:dt-zhtw")!;
  expect(zhtw.label).toBe("界面密度");
  expect(zhtw.children.map((c) => c.label)).toEqual(["紧凑", "标准", "舒展"]);
  expect(zhtw.children[0]!.pressed).toBe("true");

  // Reactive showSpacious and locale re-render the items and group label live.
  expect(app.accessibility("id:dt-reactive")!.children.map((c) => c.label)).toEqual(["Compact", "Default", "Spacious"]);
  await app.press("id:dt-reactive-item-compact");
  await app.waitUntil(() => app.texts("id:dt-reactive-log")[0] === "reactive compact · compact", { timeout: 2000 });
  await app.press("id:dt-toggle-spacious");
  await app.waitUntil(() => app.accessibility("id:dt-reactive")!.children.length === 2, { timeout: 2000 });
  expect(app.accessibility("id:dt-reactive")!.children.map((c) => c.label)).toEqual(["Default", "Compact"]);
  expect(app.accessibility("id:dt-reactive-item-compact")!.pressed).toBe("true");
  expect(app.shows("id:dt-reactive-item-spacious")).toBe(false);
  await app.press("id:dt-toggle-locale");
  await app.waitUntil(() => app.accessibility("id:dt-reactive")!.label === "界面密度", { timeout: 2000 });
  expect(app.accessibility("id:dt-reactive")!.children.map((c) => c.label)).toEqual(["标准", "紧凑"]);
  expect(app.accessibility("id:dt-reactive-item-compact")!.pressed).toBe("true");
  await app.press("id:dt-reactive-item-default");
  await app.waitUntil(() => app.texts("id:dt-reactive-log")[0] === "reactive default · compact | default", { timeout: 2000 });
});

test("ToneDensityToggle disabled and legacy comfortable latching", async () => {
  const app = await open("./entries/density-toggle.tsx", { colorScheme: "light", width: 1000, height: 900 });
  const disabled = app.accessibility("id:dt-disabled")!;
  expect(disabled.children.every((c) => c.disabled === true)).toBe(true);
  expect(disabled.children[1]!.pressed).toBe("true");
  let code = "";
  try {
    await app.press("id:dt-disabled-item-compact");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:dt-disabled-log")[0]).toBe("disabled default · none");

  // Initial comfortable: normalized to default, no spacious, choosing default emits comfortable again.
  const comf = app.accessibility("id:dt-comfortable")!;
  expect(comf.children.map((c) => c.label)).toEqual(["Default", "Compact"]);
  expect(comf.children[0]!.pressed).toBe("true");
  await app.press("id:dt-comfortable-item-compact");
  await app.waitUntil(() => app.texts("id:dt-comfortable-log")[0] === "comfortable compact · compact", { timeout: 2000 });
  await app.press("id:dt-comfortable-item-default");
  await app.waitUntil(() => app.texts("id:dt-comfortable-log")[0] === "comfortable comfortable · compact | comfortable", { timeout: 2000 });

  // comfortable + showSpacious=true shows all three but still maps default → comfortable.
  const cs = app.accessibility("id:dt-comfortable-spacious")!;
  expect(cs.children.map((c) => c.label)).toEqual(["Compact", "Default", "Spacious"]);
  expect(cs.children[1]!.pressed).toBe("true");
  await app.press("id:dt-comfortable-spacious-item-compact");
  await app.wait(30);
  await app.press("id:dt-comfortable-spacious-item-default");
  await app.wait(30);
  await app.press("id:dt-comfortable-spacious-item-spacious");
  await app.waitUntil(() => app.texts("id:dt-comfortable-spacious-log")[0] === "cs spacious · compact | comfortable | spacious", { timeout: 2000 });

  // Seeing comfortable later latches legacy mode: spacious disappears and default emits comfortable.
  expect(app.accessibility("id:dt-latch")!.children.map((c) => c.label)).toEqual(["Compact", "Default", "Spacious"]);
  await app.press("id:dt-latch-comfortable");
  await app.waitUntil(() => app.accessibility("id:dt-latch")!.children.length === 2, { timeout: 2000 });
  expect(app.accessibility("id:dt-latch")!.children.map((c) => c.label)).toEqual(["Default", "Compact"]);
  expect(app.shows("id:dt-latch-item-spacious")).toBe(false);
  expect(app.accessibility("id:dt-latch-item-default")!.pressed).toBe("true");
  await app.press("id:dt-latch-item-compact");
  await app.waitUntil(() => app.texts("id:dt-latch-log")[0] === "latch compact · compact", { timeout: 2000 });
  await app.press("id:dt-latch-item-default");
  await app.waitUntil(() => app.texts("id:dt-latch-log")[0] === "latch comfortable · compact | comfortable", { timeout: 2000 });
});

test("ToneDensityToggle dark track and selected tokens", async () => {
  const app = await open("./entries/density-toggle.tsx", { colorScheme: "dark", width: 1000, height: 900 });
  const track = app.viewStyle("id:dt-main")!;
  expect(track.backgroundColor).toBe("#ffffff13");
  expect(track.borderColors?.[0]).toBe("#262629ff");
  expect(track.cornerRadii).toEqual([10, 10, 10, 10]);
  const item = app.viewStyle("id:dt-main-item-default")!;
  expect(item.backgroundColor).toBe("#ffffff1a");
  expect(item.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(item.borderColors?.[0]).toBe("#00000000");
  expect(app.accessibility("id:dt-main-item-default")!.pressed).toBe("true");
});
