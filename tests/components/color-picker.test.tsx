import { expect, open, test } from "nsh/test";

function textHas(app: any, needle: string) {
  return app.texts().some((t: string) => t.includes(needle));
}

function colorChanges(app: any): string {
  return app.texts("id:cp-changes")[0] ?? "";
}

function colorEnds(app: any): string {
  return app.texts("id:cp-ends")[0] ?? "";
}

test("ToneColorPicker renders the field stack, sizes, labels, errors and disabled state", async () => {
  const app = await open("./entries/color-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("text:ColorPicker fixtures", { timeout: 3000 });

  const texts = app.texts().join("|");
  for (const s of [
    "ColorPicker fixtures",
    "Accent *",
    "#3b82f6",
    "Brand color",
    "Uncontrolled",
    "#123456",
    "Controlled open",
    "#8b5cf6",
    "OKLCH",
    "#0ea5e9",
    "No alpha",
    "Sampler",
    "Deadline *",
    "Pick a color",
    "Flagged",
    "Flagged by server",
    "Locked",
    "#333333",
    "rebeccapurple",
    "Custom trigger",
    "Choose color",
    "Custom text",
    "Color #123456",
  ]) {
    expect(texts).toContain(s);
  }
  // Error replaces the invalid field's description; opaque hex suffix trimmed.
  expect(texts).not.toContain("Server window");

  // Trigger heights by size and label/trigger/error stack.
  for (const [id, width, height] of [
    ["cp-basic-trigger", 300, 36],
    ["cp-free-trigger", 300, 36],
    ["cp-sm-trigger", 240, 32],
    ["cp-lg-trigger", 260, 42],
    ["cp-invalid-trigger", 300, 36],
    ["cp-disabled-trigger", 300, 36],
  ] as const) {
    const frame = app.layout(`id:${id}`)!;
    expect(frame.width).toBe(width);
    expect(frame.height).toBe(height);
  }
  const trigger = app.layout("id:cp-basic-trigger")!;
  const label = app.layout("id:cp-basic-label")!;
  const description = app.layout("id:cp-basic-description")!;
  expect(label.y + label.height).toBeLessThanOrEqual(trigger.y);
  expect(description.y).toBeGreaterThanOrEqual(trigger.y + trigger.height);

  // Swatch and value typography on the trigger.
  const swatch = app.layout("id:cp-basic-swatch")!;
  expect(swatch.x).toBe(35);
  expect(swatch.width).toBe(16);
  expect(swatch.height).toBe(16);
  expect(app.layout("id:cp-basic-value")!.x).toBe(59);
  const swatchStyle = app.viewStyle("id:cp-basic-swatch")!;
  expect(swatchStyle.backgroundColor).toBe("#3b82f6ff");
  expect(swatchStyle.cornerRadii).toEqual([4, 4, 4, 4]);
  expect(swatchStyle.borderColors?.[0]).toBe("#8c8c91ff");
  const valueStyle = app.spanStyle("id:cp-basic-value >> text:#3b82f6");
  expect(valueStyle.color).toBe("#09090bff");
  expect(valueStyle.fontSize).toBe(14);

  // Label, description and error text tokens.
  const labelStyle = app.spanStyle("id:cp-basic-label >> text:Accent *");
  expect(labelStyle.fontSize).toBe(13);
  expect(labelStyle.fontWeight).toBe(500);
  expect(labelStyle.color).toBe("#09090bff");
  // The invalid fixture hides its description; flagged shows a muted description.
  const flagDesc = app.spanStyle("id:cp-flagged-description >> text:Flagged by server");
  expect(flagDesc.fontSize).toBe(12);
  expect(flagDesc.fontWeight).toBe(400);
  expect(flagDesc.color).toBe("#505056ff");

  // Error row: below the trigger, alert role, danger-ink 12pt text.
  const invalidTrigger = app.layout("id:cp-invalid-trigger")!;
  const errorRow = app.layout("id:cp-invalid-error")!;
  expect(errorRow.y).toBeGreaterThanOrEqual(invalidTrigger.y + invalidTrigger.height);
  expect(errorRow.height).toBeGreaterThanOrEqual(19);
  expect(app.accessibility("role:alert[Pick a color]")).not.toBeNull();
  const errorStyle = app.spanStyle("id:cp-invalid-error >> text:Pick a color");
  expect(errorStyle.color).toBe("#bf2328ff");
  expect(errorStyle.fontSize).toBe(12);
  expect(app.layout("id:cp-invalid-description")).toBeNull();

  // Recessed trigger well, hover/focus tokens, invalid danger ring, disabled 50%.
  const frame = app.viewStyle("id:cp-basic-trigger")!;
  expect(frame.backgroundColor).toBe("#ffffffff");
  expect(frame.borderColors).toEqual(["#8c8c91ff", "#8c8c91ff", "#8c8c91ff", "#8c8c91ff"]);
  expect(frame.borderWidths).toEqual([1, 1, 1, 1]);
  expect(frame.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(frame.boxShadow?.length).toBe(1);
  expect(frame.boxShadow?.[0]?.inset).toBe(false);
  for (const id of ["cp-invalid-trigger", "cp-flagged-trigger"]) {
    const style = app.viewStyle(`id:${id}`)!;
    expect(style.borderColors?.[0]).toBe("#ce2d32ff");
    expect(style.boxShadow?.length).toBe(2);
    expect(style.boxShadow?.[1]?.spread).toBe(3);
    expect(style.boxShadow?.[1]?.color).toBe("#ce2d322e");
  }
  const locked = app.viewStyle("id:cp-disabled-trigger")!;
  expect(locked.opacity).toBe(0.5);
  expect(locked.backgroundColor).toBe("#ffffffff");
  expect(locked.boxShadow?.length).toBe(1);

  // Combobox semantics: name fallbacks, value, expanded, disabled.
  const basicA11y = app.accessibility("id:cp-basic-trigger")!;
  expect(basicA11y.role).toBe("combobox");
  expect(basicA11y.label).toBe("Accent");
  expect(basicA11y.value).toBe("#3b82f6");
  expect(basicA11y.expanded).toBe(false);
  expect(app.accessibility("id:cp-a11y-trigger")!.label).toBe("Alarm color");
  expect(app.accessibility("id:cp-a11y-trigger")!.value).toBe("rebeccapurple");
  expect(app.accessibility("id:cp-sm-trigger")!.label).toBe("Color");
  expect(app.accessibility("id:cp-sm-trigger")!.value).toBe("#ef4444");
  expect(app.accessibility("id:cp-lg-trigger")!.value).toBe("#22c55e");
  expect(app.accessibility("id:cp-disabled-trigger")!.disabled).toBe(true);
  expect(app.accessibility("id:cp-custom-value")!.label ?? app.texts("id:cp-custom-value")[0]).toBe("Color #123456");
  expect(app.layout("id:cp-trigger-button")!.height).toBe(28);
});

test("ToneColorPicker opens the popover panel with Tone layout, tokens and preset states", async () => {
  const app = await open("./entries/color-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("text:ColorPicker fixtures", { timeout: 3000 });

  await app.press("id:cp-basic-trigger");
  await app.waitFor("id:cp-basic-popup", { timeout: 2000 });
  expect(app.accessibility("id:cp-basic-trigger")!.expanded).toBe(true);
  const openTrigger = app.viewStyle("id:cp-basic-trigger")!;
  expect(openTrigger.borderColors?.[0]).toBe("#09090bff");
  expect(openTrigger.boxShadow?.length).toBe(2);
  expect(openTrigger.boxShadow?.[1]?.spread).toBe(3);
  expect(openTrigger.boxShadow?.[1]?.color).toBe("#09090b29");

  // Popup paper card: 288×334 (262pt inner column), popover tokens.
  const popup = app.layout("id:cp-basic-popup")!;
  expect(popup.x).toBe(20);
  expect(popup.y).toBe(122);
  expect(popup.width).toBe(288);
  expect(popup.height).toBe(334);
  const popupStyle = app.viewStyle("id:cp-basic-popup")!;
  expect(popupStyle.backgroundColor).toBe("#ffffffff");
  expect(popupStyle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(popupStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(popupStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(popupStyle.boxShadow?.length).toBe(2);

  // Inner column geometry: area, slider rows, color row, presets.
  for (const [id, x, y, w, h] of [
    ["cp-basic-area", 33, 135, 262, 160],
    ["cp-basic-hue", 51, 305, 190, 26],
    ["cp-basic-hue-field", 249, 305, 46, 26],
    ["cp-basic-alpha", 51, 341, 190, 26],
    ["cp-basic-alpha-field", 249, 341, 46, 26],
    ["cp-basic-preview", 33, 377, 32, 32],
    ["cp-basic-color-field", 73, 377, 222, 32],
    ["cp-basic-presets", 33, 419, 262, 24],
    ["cp-basic-preset-0", 33, 419, 24, 24],
    ["cp-basic-preset-1", 63, 419, 24, 24],
  ] as const) {
    const box = app.layout(`id:${id}`)!;
    expect([id, box.x, box.y, box.width, box.height]).toEqual([id, x, y, w, h]);
  }
  const hLabel = app.spanStyle("id:cp-basic-hue-label >> text:H");
  expect(hLabel.fontSize).toBe(11);
  expect(hLabel.fontWeight).toBe(600);
  expect(hLabel.color).toBe("#505056ff");
  expect(app.spanStyle("id:cp-basic-alpha-label >> text:A").color).toBe("#505056ff");

  // Field wells: 26pt channel fields, 32pt color field, border-control/input.
  for (const id of ["cp-basic-hue-field", "cp-basic-alpha-field"]) {
    const s = app.viewStyle(`id:${id}`)!;
    expect(s.backgroundColor).toBe("#ffffffff");
    expect(s.borderColors?.[0]).toBe("#8c8c91ff");
    expect(s.cornerRadii).toEqual([6, 6, 6, 6]);
  }
  const colorField = app.viewStyle("id:cp-basic-color-field")!;
  expect(colorField.backgroundColor).toBe("#ffffffff");
  expect(colorField.borderColors?.[0]).toBe("#8c8c91ff");
  expect(colorField.cornerRadii).toEqual([8, 8, 8, 8]);

  // Presets: selected swatch ring + check, others plain; accessible selected.
  const selectedSwatch = app.viewStyle("id:cp-basic-preset-0")!;
  expect(selectedSwatch.borderWidths).toEqual([2, 2, 2, 2]);
  expect(selectedSwatch.borderColors?.[0]).toBe("#09090bff");
  expect(selectedSwatch.cornerRadii).toEqual([6, 6, 6, 6]);
  const plainSwatch = app.viewStyle("id:cp-basic-preset-1")!;
  expect(plainSwatch.borderWidths).toEqual([1, 1, 1, 1]);
  expect(plainSwatch.borderColors?.[0]).toBe("#8c8c91ff");
  expect(app.viewStyle("id:cp-basic-preset-0-check")!.opacity).toBe(1);
  expect(app.viewStyle("id:cp-basic-preset-1-check")!.opacity).toBe(0);
  expect(app.accessibility("id:cp-basic-preset-0")!.selected).toBe(true);
  expect(app.accessibility("id:cp-basic-preset-1")!.selected).toBe(false);
  expect(app.accessibility("id:cp-basic-popup")!.role).toBe("group");
  expect(app.accessibility("id:cp-basic-popup")!.label).toBe("Accent picker");

  // Reader parts: adjustable area and sliders with values; fields labelled.
  const area = app.accessibility("label:Saturation and brightness")!;
  expect(area.role).toBe("adjustable");
  expect(area.value).toBe("#3b82f6");
  expect(app.accessibility("label:Hue")!.role).toBe("adjustable");
  expect(app.accessibility("label:Hue")!.value).toBe("217");
  expect(app.accessibility("label:Alpha")!.role).toBe("adjustable");
  expect(app.accessibility("label:Alpha")!.value).toBe("100");
  expect(app.accessibility("label:Accent value")!.label).toBe("Accent value");
  expect(app.accessibility("label:Hue value")!.label).toBe("Hue value");
  expect(app.accessibility("label:Alpha value")!.label).toBe("Alpha value");
});

test("ToneColorPicker picks presets, edits fields and drags the hue slider", async () => {
  const app = await open("./entries/color-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("text:ColorPicker fixtures", { timeout: 3000 });
  await app.press("id:cp-basic-trigger");
  await app.waitFor("id:cp-basic-popup", { timeout: 2000 });

  // Preset press: change + end, trigger value/swatch/a11y, selection moves.
  await app.press("id:cp-basic-preset-1");
  await app.waitUntil(() => textHas(app, "basic:#ef4444ff>#ef4444"), { timeout: 2000 });
  expect(colorChanges(app)).toBe("basic:#ef4444ff>#ef4444");
  expect(colorEnds(app)).toBe("basic:#ef4444ff>#ef4444");
  expect(app.texts("id:cp-basic-value")[0]).toBe("#ef4444");
  expect(app.viewStyle("id:cp-basic-swatch")!.backgroundColor).toBe("#ef4444ff");
  expect(app.accessibility("id:cp-basic-trigger")!.value).toBe("#ef4444");
  expect(app.accessibility("id:cp-basic-trigger")!.expanded).toBe(true);
  expect(app.viewStyle("id:cp-basic-preset-0")!.borderWidths).toEqual([1, 1, 1, 1]);
  expect(app.viewStyle("id:cp-basic-preset-1")!.borderWidths).toEqual([2, 2, 2, 2]);
  expect(app.viewStyle("id:cp-basic-preset-0-check")!.opacity).toBe(0);
  expect(app.viewStyle("id:cp-basic-preset-1-check")!.opacity).toBe(1);
  expect(app.accessibility("id:cp-basic-preset-1")!.selected).toBe(true);

  // Whole-color field: clear, type #00ff00, submit commits the color.
  await app.clear("id:cp-basic-color-field");
  expect(app.value("id:cp-basic-color-field")).toBe("");
  await app.type("id:cp-basic-color-field", "#00ff00");
  expect(app.value("id:cp-basic-color-field")).toBe("#00ff00");
  await app.submit("id:cp-basic-color-field");
  await app.waitUntil(() => textHas(app, "basic:#00ff00ff>#00ff00"), { timeout: 2000 });
  expect(app.texts("id:cp-basic-value")[0]).toBe("#00ff00");
  expect(app.viewStyle("id:cp-basic-swatch")!.backgroundColor).toBe("#00ff00ff");
  expect(app.accessibility("id:cp-basic-trigger")!.expanded).toBe(true);

  // Hue channel field: typing 240 drives the color to blue.
  await app.clear("id:cp-basic-hue-field");
  await app.type("id:cp-basic-hue-field", "240");
  await app.waitUntil(() => textHas(app, "basic:#0000ffff>#0000ff"), { timeout: 2000 });
  expect(app.texts("id:cp-basic-value")[0]).toBe("#0000ff");
  expect(app.value("id:cp-basic-hue-field")).toBe("240");

  // Alpha channel field: 50% yields 8-digit hex and a translucent swatch.
  await app.clear("id:cp-basic-alpha-field");
  await app.type("id:cp-basic-alpha-field", "50");
  await app.waitUntil(() => textHas(app, "basic:#0000ff80>#0000ff80"), { timeout: 2000 });
  expect(app.texts("id:cp-basic-value")[0]).toBe("#0000ff80");
  expect(app.viewStyle("id:cp-basic-swatch")!.backgroundColor).toBe("#0000ff80");
  expect(app.value("id:cp-basic-alpha-field")).toBe("50");
  expect(app.accessibility("id:cp-basic-trigger")!.expanded).toBe(true);

  // Pointer drag along the hue slider reports a stream of changes and one end.
  await app.press("id:cp-basic-preset-1");
  await app.waitUntil(() => app.texts("id:cp-basic-value")[0] === "#ef4444", { timeout: 2000 });
  const beforeDrag = colorChanges(app);
  const beforeEnds = colorEnds(app);
  await app.drag("label:Hue", { x: 40, y: 0 });
  await app.waitUntil(() => app.texts("id:cp-basic-value")[0] !== "#ef4444", { timeout: 2000 });
  const afterDrag = colorChanges(app);
  const afterValue = app.texts("id:cp-basic-value")[0]!;
  expect(afterDrag.startsWith(beforeDrag)).toBe(true);
  expect(afterDrag.length).toBeGreaterThan(beforeDrag.length);
  expect(colorEnds(app).length).toBeGreaterThan(beforeEnds.length);
  expect(colorEnds(app).endsWith(`>${afterValue}`)).toBe(true);
});

test("ToneColorPicker keyboard opens from the trigger and drives area and sliders", async () => {
  const app = await open("./entries/color-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("text:ColorPicker fixtures", { timeout: 3000 });

  // Tab: first the toggle button, then the basic trigger (focus-visible ring).
  await app.keyboard.press("tab");
  await app.keyboard.press("tab");
  let triggerStyle = app.viewStyle("id:cp-basic-trigger")!;
  expect(triggerStyle.borderColors?.[0]).toBe("#09090bff");
  expect(triggerStyle.boxShadow?.length).toBe(2);
  expect(triggerStyle.boxShadow?.[1]?.spread).toBe(3);

  // Enter opens; Escape closes and returns focus to the trigger.
  await app.keyboard.press("enter");
  await app.waitFor("id:cp-basic-popup", { timeout: 2000 });
  expect(app.accessibility("id:cp-basic-trigger")!.expanded).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:cp-basic-popup") === null, { timeout: 2000 });
  expect(app.accessibility("id:cp-basic-trigger")!.expanded).toBe(false);
  triggerStyle = app.viewStyle("id:cp-basic-trigger")!;
  expect(triggerStyle.borderColors?.[0]).toBe("#09090bff");

  // Space and ArrowDown also toggle the popup open.
  await app.keyboard.press("space");
  await app.waitUntil(() => app.layout("id:cp-basic-popup") !== null, { timeout: 2000 });
  expect(app.accessibility("id:cp-basic-trigger")!.expanded).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:cp-basic-popup") === null, { timeout: 2000 });
  await app.keyboard.press("arrowdown");
  await app.waitUntil(() => app.layout("id:cp-basic-popup") !== null, { timeout: 2000 });
  expect(app.accessibility("id:cp-basic-trigger")!.expanded).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:cp-basic-popup") === null, { timeout: 2000 });

  // Tab into the popup: first the area thumb, then the hue slider thumb.
  await app.keyboard.press("enter");
  await app.waitFor("id:cp-basic-popup", { timeout: 2000 });
  await app.keyboard.press("tab");
  await app.keyboard.press("arrowright");
  await app.waitUntil(() => textHas(app, "basic:#3980f6ff>#3980f6"), { timeout: 2000 });
  expect(app.texts("id:cp-basic-value")[0]).toBe("#3980f6");
  await app.keyboard.press("tab");
  await app.keyboard.press("arrowright");
  await app.waitUntil(() => textHas(app, "basic:#397ef6ff>#397ef6"), { timeout: 2000 });
  expect(app.texts("id:cp-basic-value")[0]).toBe("#397ef6");
});

test("ToneColorPicker format, alpha toggle, eyedropper and custom trigger", async () => {
  const app = await open("./entries/color-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("text:ColorPicker fixtures", { timeout: 3000 });

  // OKLCH format: field writes oklch, trigger shows the controlled value.
  await app.press("id:cp-format-trigger");
  await app.waitFor("id:cp-format-popup", { timeout: 2000 });
  expect(app.value("id:cp-format-color-field")).toBe("oklch(68.5% 0.148 237.3)");
  expect(app.texts("id:cp-format-value")[0]).toBe("#0ea5e9");
  await app.press("id:cp-format-preset-1");
  await app.waitUntil(() => textHas(app, "format:#ef4444ff>oklch(63.7% 0.208 25.3)"), { timeout: 2000 });
  expect(app.texts("id:cp-format-value")[0]).toBe("oklch(63.7% 0.208 25.3)");
  expect(app.value("id:cp-format-color-field")).toBe("oklch(63.7% 0.208 25.3)");
  expect(app.accessibility("id:cp-format-trigger")!.expanded).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:cp-format-popup") === null, { timeout: 2000 });

  // showAlpha=false removes the alpha row (238pt popup without presets).
  await app.press("id:cp-noalpha-trigger");
  await app.waitFor("id:cp-noalpha-popup", { timeout: 2000 });
  expect(app.layout("id:cp-noalpha-popup")!.height).toBe(264);
  expect(app.layout("id:cp-noalpha-alpha")).toBeNull();
  expect(app.layout("id:cp-noalpha-alpha-field")).toBeNull();
  const noAlphaColor = app.layout("id:cp-noalpha-color-field")!;
  expect([noAlphaColor.x, noAlphaColor.width]).toEqual([621, 222]);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:cp-noalpha-popup") === null, { timeout: 2000 });

  // Eyedropper option adds a 32pt button; Linux has no eyedropper, so disabled.
  await app.press("id:cp-eyedrop-trigger");
  await app.waitFor("id:cp-eyedrop-popup", { timeout: 2000 });
  expect(app.layout("id:cp-eyedrop-popup")!.height).toBe(300);
  const ed = app.layout("id:cp-eyedrop-eyedropper")!;
  expect([ed.width, ed.height]).toEqual([32, 32]);
  expect(app.accessibility("id:cp-eyedrop-eyedropper")!.role).toBe("button");
  expect(app.accessibility("id:cp-eyedrop-eyedropper")!.disabled).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:cp-eyedrop-popup") === null, { timeout: 2000 });

  // Custom trigger: base Popover gives it expanded state and press toggling.
  const customButton = app.accessibility("id:cp-trigger-button")!;
  expect(customButton.role).toBe("button");
  expect(customButton.expanded).toBe(false);
  await app.press("id:cp-trigger-button");
  await app.waitFor("id:cp-trigger-popup", { timeout: 2000 });
  expect(app.accessibility("id:cp-trigger-button")!.expanded).toBe(true);
  await app.press("id:cp-trigger-preset-2");
  await app.waitUntil(() => textHas(app, "trigger:#22c55eff>#22c55e"), { timeout: 2000 });
  expect(app.layout("id:cp-trigger-popup")).not.toBeNull();
  await app.press("id:cp-trigger-button");
  await app.waitUntil(() => app.layout("id:cp-trigger-popup") === null, { timeout: 2000 });
  expect(app.accessibility("id:cp-trigger-button")!.expanded).toBe(false);
});

test("ToneColorPicker controlled open, invalid focus, disabled and dark tokens", async () => {
  const app = await open("./entries/color-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("text:ColorPicker fixtures", { timeout: 3000 });

  // Controlled open logs trigger/escape/outside reasons; selection stays open.
  await app.press("id:cp-open-trigger");
  await app.waitFor("id:cp-open-popup", { timeout: 2000 });
  expect(app.texts("id:cp-opens")[0]).toBe("open:triggerPress");
  await app.press("id:cp-open-preset-1");
  await app.waitUntil(() => textHas(app, "open:#ef4444ff>#ef4444"), { timeout: 2000 });
  expect(app.texts("id:cp-open-value")[0]).toBe("#ef4444");
  expect(app.accessibility("id:cp-open-trigger")!.expanded).toBe(true);
  expect(app.texts("id:cp-opens")[0]).toBe("open:triggerPress");
  await app.press("id:cp-open-trigger");
  await app.waitUntil(() => app.layout("id:cp-open-popup") === null, { timeout: 2000 });
  expect(app.texts("id:cp-opens")[0]).toBe("open:triggerPress|close:triggerPress");
  await app.press("id:cp-open-trigger");
  await app.waitFor("id:cp-open-popup", { timeout: 2000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:cp-open-popup") === null, { timeout: 2000 });
  expect(app.texts("id:cp-opens")[0]).toBe("open:triggerPress|close:triggerPress|open:triggerPress|close:cancel");
  await app.press("id:cp-open-trigger");
  await app.waitFor("id:cp-open-popup", { timeout: 2000 });
  await app.press("id:cp-basic-trigger");
  await app.waitUntil(() => app.layout("id:cp-open-popup") === null, { timeout: 2000 });
  expect(app.texts("id:cp-opens")[0]).toBe(
    "open:triggerPress|close:triggerPress|open:triggerPress|close:cancel|open:triggerPress|close:pressOutside",
  );
  await app.waitFor("id:cp-basic-popup", { timeout: 2000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:cp-basic-popup") === null, { timeout: 2000 });

  // Invalid trigger while open keeps the danger border and adds its ring.
  await app.press("id:cp-invalid-trigger");
  await app.waitFor("id:cp-invalid-popup", { timeout: 2000 });
  expect(app.accessibility("id:cp-invalid-trigger")!.expanded).toBe(true);
  let danger = app.viewStyle("id:cp-invalid-trigger")!;
  expect(danger.borderColors?.[0]).toBe("#ce2d32ff");
  expect(danger.boxShadow?.length).toBe(2);
  expect(danger.boxShadow?.[1]?.spread).toBe(3);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:cp-invalid-popup") === null, { timeout: 2000 });

  // Disabled trigger refuses the press, stays closed and reports disabled.
  let disabledCode = "";
  try {
    await app.press("id:cp-disabled-trigger");
  } catch (e: any) {
    disabledCode = e?.code ?? "";
  }
  expect(disabledCode).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.accessibility("id:cp-disabled-trigger")!.disabled).toBe(true);
  expect(app.accessibility("id:cp-disabled-trigger")!.expanded).toBe(false);
  expect(app.layout("id:cp-disabled-popup")).toBeNull();

  // Dark scheme: popup, fields, labels, swatches and trigger tokens flip live.
  await app.press("id:cp-scheme");
  await app.waitUntil(() => app.viewStyle("id:cp-basic-trigger")?.backgroundColor === "#121213ff", { timeout: 2000 });
  await app.press("id:cp-basic-trigger");
  await app.waitFor("id:cp-basic-popup", { timeout: 2000 });
  const darkPopup = app.viewStyle("id:cp-basic-popup")!;
  expect(darkPopup.backgroundColor).toBe("#1d1d20ff");
  expect(darkPopup.borderColors?.[0]).toBe("#262629ff");
  expect(darkPopup.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(darkPopup.boxShadow?.length).toBe(2);
  const darkTrigger = app.viewStyle("id:cp-basic-trigger")!;
  expect(darkTrigger.backgroundColor).toBe("#121213ff");
  expect(darkTrigger.borderColors?.[0]).toBe("#fafafaff");
  expect(darkTrigger.boxShadow?.length).toBe(2);
  expect(darkTrigger.boxShadow?.[1]?.color).toBe("#fafafa38");
  expect(app.spanStyle("id:cp-basic-hue-label >> text:H").color).toBe("#b4b4baff");
  expect(app.spanStyle("id:cp-basic-value >> text:#3b82f6").color).toBe("#fafafaff");
  for (const id of ["cp-basic-hue-field", "cp-basic-alpha-field", "cp-basic-color-field"]) {
    const field = app.viewStyle(`id:${id}`)!;
    expect(field.backgroundColor).toBe("#121213ff");
    expect(field.borderColors?.[0]).toBe("#6d6d73ff");
  }
  const darkSelected = app.viewStyle("id:cp-basic-preset-0")!;
  expect(darkSelected.borderWidths).toEqual([2, 2, 2, 2]);
  expect(darkSelected.borderColors?.[0]).toBe("#fafafaff");
  const darkPlain = app.viewStyle("id:cp-basic-preset-1")!;
  expect(darkPlain.borderWidths).toEqual([1, 1, 1, 1]);
  expect(darkPlain.borderColors?.[0]).toBe("#6d6d73ff");
  const darkLocked = app.viewStyle("id:cp-disabled-trigger")!;
  expect(darkLocked.opacity).toBe(0.5);
  expect(darkLocked.backgroundColor).toBe("#121213ff");
  expect(darkLocked.borderColors?.[0]).toBe("#6d6d73ff");
  const darkInvalid = app.viewStyle("id:cp-invalid-trigger")!;
  expect(darkInvalid.backgroundColor).toBe("#121213ff");
  expect(darkInvalid.borderColors?.[0]).toBe("#cb3c41ff");
  expect(darkInvalid.boxShadow?.[1]?.color).toBe("#cb3c413d");
  expect(app.spanStyle("id:cp-invalid-error >> text:Pick a color").color).toBe("#ff9592ff");
});
