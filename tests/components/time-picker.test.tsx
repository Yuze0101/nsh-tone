import { expect, open, test } from "nsh/test";

function textHas(app: any, needle: string) {
  return app.texts().some((t: string) => t.includes(needle));
}

test("ToneTimePicker renders the field stack, sizes, labels, errors and disabled state", async () => {
  const app = await open("./entries/time-picker.tsx", { colorScheme: "light", width: 1340, height: 1200 });
  await app.waitFor("text:TimePicker fixtures", { timeout: 3000 });

  // Copy: labels with required star, description, error message, segment values.
  const texts = app.texts().join("|");
  for (const s of [
    "TimePicker fixtures",
    "Start time *",
    "Office hours",
    "Uncontrolled",
    "Second precision",
    "H12",
    "Deadline *",
    "Pick a time",
    "Flagged",
    "Flagged by server",
    "Error flag",
    "Boolean error",
    "Locked",
    "Custom",
  ]) {
    expect(texts).toContain(s);
  }
  // An error replaces the description visually.
  expect(texts).not.toContain("Server window");

  // Frame heights by size and the label/field/description stack.
  for (const [id, width, height] of [
    ["tp-basic-field", 300, 36],
    ["tp-free-field", 300, 36],
    ["tp-sm-field", 240, 32],
    ["tp-lg-field", 260, 42],
    ["tp-disabled-field", 300, 36],
  ] as const) {
    const frame = app.layout(`id:${id}`)!;
    expect(frame.width).toBe(width);
    expect(frame.height).toBe(height);
  }
  const field = app.layout("id:tp-basic-field")!;
  const label = app.layout("id:tp-basic-label")!;
  const description = app.layout("id:tp-basic-description")!;
  expect(label.y + label.height).toBeLessThanOrEqual(field.y);
  expect(description.y).toBeGreaterThanOrEqual(field.y + field.height);

  // Error row sits below the frame and is announced as an alert.
  const invalidField = app.layout("id:tp-invalid-field")!;
  const errorRow = app.layout("id:tp-invalid-error")!;
  expect(errorRow.y).toBeGreaterThanOrEqual(invalidField.y + invalidField.height);
  expect(errorRow.height).toBe(20);
  expect(app.accessibility("role:alert[Pick a time]")).not.toBeNull();
  const errorText = app.spanStyle("id:tp-invalid-error >> text:Pick a time");
  expect(errorText.color).toBe("#bf2328ff");
  expect(errorText.fontSize).toBe(12);

  // Recessed well tokens, radius, border and trough shadow.
  const frame = app.viewStyle("id:tp-basic-field")!;
  expect(frame.backgroundColor).toBe("#ffffffff");
  expect(frame.borderColors).toEqual(["#8c8c91ff", "#8c8c91ff", "#8c8c91ff", "#8c8c91ff"]);
  expect(frame.borderWidths).toEqual([1, 1, 1, 1]);
  expect(frame.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(frame.boxShadow?.length).toBe(1);
  expect(frame.boxShadow?.[0]?.inset).toBe(false);

  // Typography per size: 13/14/15pt medium segments, ink colour.
  const hour = app.spanStyle("id:tp-basic-segment-hour >> text:09");
  expect(hour.fontSize).toBe(14);
  expect(hour.fontWeight).toBe(500);
  expect(hour.lineHeight).toBe(18);
  expect(hour.color).toBe("#09090bff");
  const small = app.spanStyle("id:tp-sm-segment-hour >> text:08");
  expect(small.fontSize).toBe(13);
  expect(small.lineHeight).toBe(18);
  const large = app.spanStyle("id:tp-lg-segment-hour >> text:20");
  expect(large.fontSize).toBe(15);
  expect(large.lineHeight).toBe(20);

  // Leading clock icon: present by default, hidden when leadingIcon is null.
  // The large fixture grows 2pt per side and has no icon, so its text sits
  // near the frame edge; the default fixture leaves room for icon + gap.
  expect(app.layout("id:tp-basic-segment-hour")!.x).toBe(60);
  expect(app.layout("id:tp-lg-segment-hour")!.x).toBe(301);

  // Disabled: half opacity and disabled accessibility state; the reader
  // name falls back label -> accessibilityLabel -> "Time".
  expect(app.viewStyle("id:tp-disabled-field")!.opacity).toBe(0.5);
  expect(app.accessibility("label:Locked")!.disabled).toBe(true);
  expect(app.accessibility("label:Start time")!.name).toBe("Start time");
  expect(app.accessibility("label:Alarm time")!.name).toBe("Alarm time");
  expect(app.accessibility("label:Uncontrolled")!.name).toBe("Uncontrolled");

  // Invalid frames: danger border from the error string, error=true and invalid.
  for (const id of ["tp-invalid-field", "tp-flagged-field", "tp-err-flag-field"]) {
    expect(app.viewStyle(`id:${id}`)!.borderColors).toEqual([
      "#ce2d32ff",
      "#ce2d32ff",
      "#ce2d32ff",
      "#ce2d32ff",
    ]);
  }
  expect(app.viewStyle("id:tp-basic-field")!.borderColors?.[0]).not.toBe("#ce2d32ff");
});

test("ToneTimePicker focuses segments with the primary pill and edits a controlled time", async () => {
  const app = await open("./entries/time-picker.tsx", { colorScheme: "light", width: 1340, height: 1200 });
  await app.waitFor("text:TimePicker fixtures", { timeout: 3000 });

  // Pressing the hour selects it: accent frame ring and white-on-primary pill.
  await app.press("id:tp-basic-segment-hour");
  await new Promise((r) => setTimeout(r, 100));
  let focused = app.viewStyle("id:tp-basic-field")!;
  expect(focused.borderColors?.[0]).toBe("#09090bff");
  expect(focused.boxShadow?.length).toBe(2);
  expect(focused.boxShadow?.[1]?.spread).toBe(3);
  expect(app.spanStyle("id:tp-basic-segment-hour >> text:09").color).toBe("#ffffffff");
  expect(app.spanStyle("id:tp-basic-segment-minute >> text:30").color).toBe("#09090bff");

  // Typing digits edits the hour (two at a time) and fires onChange.
  await app.type("label:Start time", "11");
  await app.waitUntil(() => textHas(app, "basic:11:30"), { timeout: 2000 });
  expect(textHas(app, "basic:01:30")).toBe(true);

  // Up/Down step the minute after the hour completes; Backspace resets it.
  await app.keyboard.press("ArrowDown");
  await app.waitUntil(() => textHas(app, "basic:11:29"), { timeout: 2000 });
  await app.keyboard.press("ArrowUp");
  await app.waitUntil(() => textHas(app, "basic:11:30|"), { timeout: 2000 });
  await app.press("id:tp-basic-segment-minute");
  await new Promise((r) => setTimeout(r, 80));
  await app.keyboard.press("Backspace");
  await app.waitUntil(() => textHas(app, "basic:11:00"), { timeout: 2000 });
  expect(app.spanStyle("id:tp-basic-segment-minute >> text:00").color).toBe("#ffffffff");

  // Controlled display follows the app's signal.
  expect(app.texts().filter((t: string) => t === "11").length).toBeGreaterThanOrEqual(1);
});

test("ToneTimePicker keeps uncontrolled own values and clamps min/max steps", async () => {
  const app = await open("./entries/time-picker.tsx", { colorScheme: "light", width: 1340, height: 1200 });
  await app.waitFor("text:TimePicker fixtures", { timeout: 3000 });

  // Uncontrolled field: defaultValue "14:45", steps mutate its own value.
  await app.press("id:tp-free-segment-hour");
  await new Promise((r) => setTimeout(r, 100));
  await app.keyboard.press("ArrowUp");
  await app.waitUntil(() => textHas(app, "free:15:45"), { timeout: 2000 });
  await app.keyboard.press("ArrowDown");
  await app.waitUntil(() => textHas(app, "free:15:45|free:14:45"), { timeout: 2000 });

  // Controlled bounded field: min 09:00 blocks stepping down, Up advances.
  await app.press("id:tp-bounds-segment-hour");
  await new Promise((r) => setTimeout(r, 100));
  await app.keyboard.press("ArrowDown");
  await new Promise((r) => setTimeout(r, 120));
  expect(textHas(app, "bounds:")).toBe(false);
  await app.keyboard.press("ArrowUp");
  await app.waitUntil(() => textHas(app, "bounds:10:00"), { timeout: 2000 });
  await app.keyboard.press("ArrowUp");
  await app.waitUntil(() => textHas(app, "bounds:10:00|bounds:11:00"), { timeout: 2000 });
});

test("ToneTimePicker handles h12 periods and second-precision segments", async () => {
  const app = await open("./entries/time-picker.tsx", { colorScheme: "light", width: 1340, height: 1200 });
  await app.waitFor("text:TimePicker fixtures", { timeout: 3000 });

  // H12 displays 15:30 as 03:30 PM and stepping the hour keeps PM.
  await app.press("id:tp-twelve-segment-hour");
  await new Promise((r) => setTimeout(r, 100));
  await app.keyboard.press("ArrowUp");
  await app.waitUntil(() => textHas(app, "twelve:16:30"), { timeout: 2000 });
  expect(app.spanStyle("id:tp-twelve-segment-hour >> text:04").fontSize).toBe(14);
  expect(app.spanStyle("id:tp-twelve-segment-period >> text:PM").color).toBe("#09090bff");

  // Second precision + h12 has hour, minute, second and period segments.
  await app.press("id:tp-second-segment-period");
  await new Promise((r) => setTimeout(r, 100));
  expect(app.spanStyle("id:tp-second-segment-period >> text:PM").color).toBe("#ffffffff");
  await app.keyboard.press("a");
  await app.waitUntil(() => textHas(app, "second:03:30:45"), { timeout: 2000 });
  expect(app.spanStyle("id:tp-second-segment-period >> text:AM").color).toBe("#ffffffff");
  // Minute + arrow keeps seconds intact.
  await app.press("id:tp-second-segment-minute");
  await new Promise((r) => setTimeout(r, 80));
  await app.keyboard.press("ArrowUp");
  await app.waitUntil(() => textHas(app, "second:03:31:45"), { timeout: 2000 });
});

test("ToneTimePicker danger focus, disabled edit, custom segments and dark tokens", async () => {
  const app = await open("./entries/time-picker.tsx", { colorScheme: "light", width: 1340, height: 1200 });
  await app.waitFor("text:TimePicker fixtures", { timeout: 3000 });

  // Invalid field keeps its danger border and adds the danger focus ring.
  await app.press("id:tp-invalid-segment-hour");
  await new Promise((r) => setTimeout(r, 100));
  const invalid = app.viewStyle("id:tp-invalid-field")!;
  expect(invalid.borderColors?.[0]).toBe("#ce2d32ff");
  expect(invalid.boxShadow?.length).toBe(2);
  expect(invalid.boxShadow?.[1]?.spread).toBe(3);

  // Disabled field cannot be focused or typed into.
  await app.press("id:tp-disabled-segment-hour");
  await new Promise((r) => setTimeout(r, 100));
  const locked = app.viewStyle("id:tp-disabled-field")!;
  expect(locked.borderColors?.[0]).toBe("#8c8c91ff");
  expect(locked.boxShadow?.length).toBe(1);
  let refused = "";
  try {
    await app.type("label:Locked", "12");
  } catch (e) {
    refused = String(e);
  }
  expect(refused).toContain("not editable");

  // Custom renderSegment replaces the styled segment Text.
  const custom = app.spanStyle("id:tp-custom-segment-hour >> text:07");
  expect(custom.fontWeight).toBe(700);
  expect(custom.fontSize).toBe(14);

  // Dark scheme: every token flips live.
  await app.press("id:tp-scheme");
  await app.waitUntil(() => app.viewStyle("id:tp-basic-field")?.backgroundColor === "#121213ff", { timeout: 2000 });
  const dark = app.viewStyle("id:tp-basic-field")!;
  expect(dark.borderColors?.[0]).toBe("#6d6d73ff");
  expect(dark.boxShadow?.[0]?.inset).toBe(true);
  expect(app.spanStyle("id:tp-basic-segment-hour >> text:09").color).toBe("#fafafaff");
  expect(app.spanStyle("id:tp-basic-segment-minute >> text:30").color).toBe("#fafafaff");
  expect(app.viewStyle("id:tp-disabled-field")!.opacity).toBe(0.5);
  const darkInvalid = app.viewStyle("id:tp-invalid-field")!;
  expect(darkInvalid.borderColors?.[0]).toBe("#cb3c41ff");
  expect(app.spanStyle("id:tp-invalid-error >> text:Pick a time").color).toBe("#ff9592ff");

  // Focused pill in dark: light accent frame, dark ink on light pill.
  await app.press("id:tp-basic-segment-hour");
  await new Promise((r) => setTimeout(r, 100));
  const darkFocus = app.viewStyle("id:tp-basic-field")!;
  expect(darkFocus.borderColors?.[0]).toBe("#fafafaff");
  expect(darkFocus.boxShadow?.length).toBe(2);
  expect(app.spanStyle("id:tp-basic-segment-hour >> text:09").color).toBe("#0a0a0bff");
});
