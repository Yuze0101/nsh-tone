import { expect, open, test } from "nsh/test";

test("ToneNumberField renders label/description/error, affixes, sizes and touch geometry in light and dark", async () => {
  const app = await open("./entries/number-field.tsx", { colorScheme: "light", width: 1000, height: 760 });
  await app.waitFor("text:Number field fixtures", { timeout: 3000 });

  const texts = app.texts().join("|");
  for (const label of ["Tickets *", "Up to 10 per order", "Price", "Temperature", "Small", "Large", "Disabled", "Locked", "Free", "Quantity *"]) {
    expect(texts).toContain(label);
  }
  // Affix and button order: − $ USD + for price; right column renders + before −.
  expect(texts).toContain("Price|−|$|USD|+|Temperature|°C|+|−");

  // Spinbutton accessibility: names, values, disabled state.
  const tickets = app.accessibility("role:spinbutton[Tickets]")!;
  expect(tickets.role).toBe("spinbutton");
  expect(tickets.label).toBe("Tickets");
  expect(tickets.value).toBe("2");
  expect(tickets.disabled).toBe(false);
  expect(app.accessibility("role:spinbutton[Price]")!.value).toBe("19.95");
  const disabled = app.accessibility("role:spinbutton[Disabled]")!;
  expect(disabled.disabled).toBe(true);
  expect(disabled.value).toBe("5");
  expect(app.enabled("id:nf-disabled")).toBe(false);
  const readonly = app.accessibility("role:spinbutton[Locked]")!;
  expect(readonly.disabled).toBe(false);
  expect(readonly.value).toBe("7");
  expect(app.accessibility("role:spinbutton[Quantity]")!.value).toBe("0");

  // Geometry: sm 32 / md 36 / lg 42; touch steppers have 44pt wide hit areas.
  const basic = app.layout("id:nf-basic")!;
  expect(basic.width).toBe(220);
  expect(basic.height).toBe(36);
  expect(app.layout("id:nf-sm")!.height).toBe(32);
  expect(app.layout("id:nf-lg")!.height).toBe(42);
  const dec = app.layout("id:nf-basic-decrement")!;
  const inc = app.layout("id:nf-basic-increment")!;
  expect(Math.abs(dec.x + dec.width / 2 - (basic.x + 1 + 22))).toBeLessThan(1.5);
  expect(Math.abs(inc.x + inc.width / 2 - (basic.x + basic.width - 1 - 22))).toBeLessThan(1.5);

  // controlsRight: increment sits above decrement in a column at the right edge.
  const right = app.layout("id:nf-right")!;
  const rDec = app.layout("id:nf-right-decrement")!;
  const rInc = app.layout("id:nf-right-increment")!;
  expect(rInc.y + rInc.height / 2).toBeLessThan(rDec.y + rDec.height / 2);
  expect(Math.abs(rInc.x + rInc.width / 2 - (rDec.x + rDec.width / 2))).toBeLessThan(1);
  expect(Math.abs(rInc.x + rInc.width / 2 - (right.x + right.width - 1 - 22))).toBeLessThan(1.5);

  // Recessed well tokens, glyph/affix type and sizes.
  const view = app.viewStyle("id:nf-basic")!;
  expect(view.backgroundColor).toBe("#ffffffff");
  expect(view.borderColors?.[0]).toBe("#8c8c91ff");
  expect(view.borderWidths?.[0]).toBe(1);
  expect(view.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(view.boxShadow?.length).toBeGreaterThan(0);
  const glyph = app.spanStyle("id:nf-basic >> text:−");
  expect(glyph.fontSize).toBe(16);
  expect(glyph.fontWeight).toBe(500);
  expect(glyph.lineHeight).toBe(16);
  expect(glyph.color).toBe("#505056ff");
  expect(app.spanStyle("id:nf-sm >> text:−").fontSize).toBe(14);
  expect(app.spanStyle("id:nf-lg >> text:+").fontSize).toBe(18);
  expect(app.spanStyle("text:$").fontSize).toBe(13);
  expect(app.spanStyle("text:$").color).toBe("#505056ff");
  expect(app.spanStyle("text:USD").color).toBe("#505056ff");
  expect(app.spanStyle("text:kg").color).toBe("#505056ff");
  expect(app.viewStyle("id:nf-disabled")!.opacity).toBe(0.5);
  expect(app.viewStyle("id:nf-readonly")!.opacity).toBe(1);

  // Error state: danger edge, alert line replaces the description; clearing restores description;
  // error={true} marks danger without a message.
  expect(app.viewStyle("id:nf-invalid")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.accessibility("id:nf-invalid-error")!.role).toBe("alert");
  expect(app.texts("id:nf-invalid-error")).toEqual(["Must be positive"]);
  expect(app.shows("id:nf-invalid-description")).toBe(false);
  await app.press("id:nf-clear-error");
  await app.waitUntil(() => app.shows("id:nf-invalid-description"), { timeout: 2000 });
  expect(app.texts("id:nf-invalid-description")[0]).toBe("Whole units only");
  expect(app.shows("id:nf-invalid-error")).toBe(false);
  expect(app.viewStyle("id:nf-invalid")!.borderColors?.[0]).toBe("#8c8c91ff");
  await app.press("id:nf-flag-error");
  await app.waitUntil(() => app.viewStyle("id:nf-invalid")!.borderColors?.[0] === "#ce2d32ff", { timeout: 2000 });
  expect(app.shows("id:nf-invalid-error")).toBe(false);
  expect(app.shows("id:nf-invalid-description")).toBe(true);

  // Dark tokens update live.
  await app.press("id:nf-scheme");
  await app.waitUntil(() => app.viewStyle("id:nf-basic")!.backgroundColor === "#121213ff", { timeout: 2000 });
  expect(app.viewStyle("id:nf-basic")!.borderColors?.[0]).toBe("#6d6d73ff");
  expect(app.viewStyle("id:nf-invalid")!.borderColors?.[0]).toBe("#cb3c41ff");
  expect(app.spanStyle("id:nf-basic >> text:−").color).toBe("#b4b4baff");
  expect(app.spanStyle("text:$").color).toBe("#b4b4baff");
});

test("ToneNumberField steps, clamps, controls values and accepts localized number input", async () => {
  const app = await open("./entries/number-field.tsx", { colorScheme: "light", width: 1000, height: 760 });
  await app.waitFor("text:Number field fixtures", { timeout: 3000 });

  // Steppers: decrement to min 1, then the button is disabled and refuses presses.
  await app.press("id:nf-basic-decrement");
  await app.waitUntil(() => app.value("id:nf-basic") === "1", { timeout: 2000 });
  expect(app.texts("id:nf-changes")[0]).toBe("basic:1");
  expect(app.enabled("id:nf-basic-decrement")).toBe(false);
  let code = "";
  try {
    await app.press("id:nf-basic-decrement");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  await app.press("id:nf-basic-increment");
  await app.waitUntil(() => app.value("id:nf-basic") === "2", { timeout: 2000 });
  expect(app.texts("id:nf-changes")[0]).toBe("basic:1|basic:2");

  // Controlled value set by the app, clamped on submit, cleared by null; at max increment refuses.
  await app.press("id:nf-set-42");
  await app.waitUntil(() => app.value("id:nf-basic") === "42", { timeout: 2000 });
  expect(app.texts("id:nf-values")[0]).toContain("tickets:42");
  expect(app.texts("id:nf-changes")[0]).toBe("basic:1|basic:2");
  await app.type("id:nf-basic", "");
  expect(app.texts("id:nf-events")[0]).toContain("basic:focus");
  await app.submit("id:nf-basic");
  await app.waitUntil(() => app.value("id:nf-basic") === "10", { timeout: 2000 });
  expect(app.texts("id:nf-values")[0]).toContain("tickets:10");
  expect(app.texts("id:nf-changes")[0]!.startsWith("basic:1|basic:2|basic:10")).toBe(true);
  expect(app.texts("id:nf-submits")[0]).toBe("basic:10");
  expect(app.enabled("id:nf-basic-increment")).toBe(false);
  code = "";
  try {
    await app.press("id:nf-basic-increment");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  await app.press("id:nf-set-null");
  await app.waitUntil(() => app.value("id:nf-basic") === "", { timeout: 2000 });
  expect(app.texts("id:nf-values")[0]).toContain("tickets:null");

  // Price: step 0.05, decimal comma and full-width characters accepted; submit clamps to 0.
  await app.press("id:nf-price-increment");
  await app.waitUntil(() => app.value("id:nf-price") === "20.00", { timeout: 2000 });
  expect(app.texts("id:nf-values")[0]).toContain("price:20");
  await app.clear("id:nf-price");
  await app.waitUntil(() => app.value("id:nf-price") === "", { timeout: 2000 });
  await app.type("id:nf-price", "2,5");
  await app.waitUntil(() => app.texts("id:nf-values")[0]!.includes("price:2.5"), { timeout: 2000 });
  expect(app.value("id:nf-price")).toBe("2.5");
  await app.press("id:nf-price-increment");
  await app.waitUntil(() => app.value("id:nf-price") === "2.55", { timeout: 2000 });
  expect(app.texts("id:nf-values")[0]).toContain("price:2.55");
  await app.clear("id:nf-price");
  await app.type("id:nf-price", "－１２。５");
  await app.waitUntil(() => app.texts("id:nf-values")[0]!.includes("price:-12.5"), { timeout: 2000 });
  expect(app.value("id:nf-price")).toBe("-12.5");
  await app.submit("id:nf-price");
  await app.waitUntil(() => app.value("id:nf-price") === "0", { timeout: 2000 });
  expect(app.texts("id:nf-submits")[0]).toBe("basic:10|price:0");

  // Uncontrolled field: progressive typing reports, decimal comma parsed and stepped.
  await app.clear("id:nf-free");
  await app.type("id:nf-free", "1.25");
  await app.waitUntil(() => app.value("id:nf-free") === "1.25", { timeout: 2000 });
  expect(app.texts("id:nf-changes")[0]!.endsWith("free:null|free:1|free:1.2|free:1.25")).toBe(true);
  await app.clear("id:nf-free");
  await app.type("id:nf-free", "2,5");
  await app.waitUntil(() => app.value("id:nf-free") === "2,5", { timeout: 2000 });
  await app.press("id:nf-free-increment");
  await app.waitUntil(() => app.value("id:nf-free") === "3,0", { timeout: 2000 });
  expect(app.texts("id:nf-changes")[0]!.endsWith("free:1.25|free:null|free:2|free:2.5|free:3")).toBe(true);

  // Right-hand controls column, uncontrolled size/step and external controlled price update.
  await app.press("id:nf-right-increment");
  await app.waitUntil(() => app.value("id:nf-right") === "0.5", { timeout: 2000 });
  expect(app.texts("id:nf-changes")[0]).toContain("right:0.5");
  await app.press("id:nf-right-decrement");
  await app.waitUntil(() => app.value("id:nf-right") === "0.0", { timeout: 2000 });
  await app.press("id:nf-sm-increment");
  await app.waitUntil(() => app.value("id:nf-sm") === "1", { timeout: 2000 });
  await app.press("id:nf-lg-increment");
  await app.waitUntil(() => app.value("id:nf-lg") === "20", { timeout: 2000 });
  await app.press("id:nf-set-price");
  await app.waitUntil(() => app.value("id:nf-price") === "5.5", { timeout: 2000 });

  // Disabled and read-only fields refuse typing; their steppers are disabled.
  let message = "";
  try {
    await app.type("id:nf-disabled", "9");
  } catch (e) {
    message = String(e);
  }
  expect(message).toContain("not editable");
  expect(app.value("id:nf-disabled")).toBe("5");
  message = "";
  try {
    await app.type("id:nf-readonly", "9");
  } catch (e) {
    message = String(e);
  }
  expect(message).toContain("not editable");
  expect(app.value("id:nf-readonly")).toBe("7");
  code = "";
  try {
    await app.press("id:nf-disabled-increment");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  code = "";
  try {
    await app.press("id:nf-readonly-decrement");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
});

test("ToneNumberField keyboard stepping, focus ring, hover, blur clamp and pointer steppers on desktop", async () => {
  const app = await open("./entries/number-field.tsx", { colorScheme: "light", width: 1000, height: 760, platform: "linux" });
  await app.waitFor("text:Number field fixtures", { timeout: 3000 });

  // Pointer steppers: 28 / 32 / 38 wide centers inside the frame edges.
  const basic = app.layout("id:nf-basic")!;
  const dec = app.layout("id:nf-basic-decrement")!;
  const inc = app.layout("id:nf-basic-increment")!;
  expect(Math.abs(dec.x + dec.width / 2 - (basic.x + 1 + 16))).toBeLessThan(1.5);
  expect(Math.abs(inc.x + inc.width / 2 - (basic.x + basic.width - 1 - 16))).toBeLessThan(1.5);
  const lg = app.layout("id:nf-lg")!;
  const lgDec = app.layout("id:nf-lg-decrement")!;
  const lgInc = app.layout("id:nf-lg-increment")!;
  expect(Math.abs(lgDec.x + lgDec.width / 2 - (lg.x + 1 + 19))).toBeLessThan(1.5);
  expect(Math.abs(lgInc.x + lgInc.width / 2 - (lg.x + lg.width - 1 - 19))).toBeLessThan(1.5);
  const sm = app.layout("id:nf-sm")!;
  const smDec = app.layout("id:nf-sm-decrement")!;
  expect(Math.abs(smDec.x + smDec.width / 2 - (sm.x + 1 + 14))).toBeLessThan(1.5);

  // Focus via typing (empty text) draws the accent edge and 3pt halo.
  await app.type("id:nf-basic", "");
  await app.waitUntil(() => app.texts("id:nf-events")[0] === "basic:focus", { timeout: 2000 });
  let view = app.viewStyle("id:nf-basic")!;
  expect(view.borderColors?.[0]).toBe("#09090bff");
  expect(view.boxShadow?.length).toBe(2);
  expect(view.boxShadow?.[1]!.spread).toBe(3);

  // Spinbutton keys: Up/Down one step, Page Up/Page Down ten, clamped to 1..10.
  await app.keyboard.press("up");
  await app.waitUntil(() => app.value("id:nf-basic") === "3", { timeout: 2000 });
  await app.keyboard.press("down");
  await app.waitUntil(() => app.value("id:nf-basic") === "2", { timeout: 2000 });
  await app.keyboard.press("pageup");
  await app.waitUntil(() => app.value("id:nf-basic") === "10", { timeout: 2000 });
  await app.keyboard.press("pagedown");
  await app.waitUntil(() => app.value("id:nf-basic") === "1", { timeout: 2000 });
  expect(app.texts("id:nf-changes")[0]).toBe("basic:3|basic:2|basic:10|basic:1");

  // Typing out of range reports as typed; Tab clamps on blur, logs blur and leaves the ring.
  await app.type("id:nf-basic", "9");
  await app.waitUntil(() => app.value("id:nf-basic") === "19", { timeout: 2000 });
  expect(app.texts("id:nf-changes")[0]).toBe("basic:3|basic:2|basic:10|basic:1|basic:19");
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.value("id:nf-basic") === "10", { timeout: 2000 });
  expect(app.texts("id:nf-changes")[0]).toBe("basic:3|basic:2|basic:10|basic:1|basic:19|basic:10");
  expect(app.texts("id:nf-events")[0]).toBe("basic:focus|basic:blur");
  view = app.viewStyle("id:nf-basic")!;
  expect(view.borderColors?.[0]).toBe("#8c8c91ff");
  expect(view.boxShadow?.length).toBe(1);

  // Hover edge on the frame (suppressed on disabled); invalid focus uses the danger halo.
  await app.hover("id:nf-basic");
  await app.waitUntil(() => app.viewStyle("id:nf-basic")!.borderColors?.[0] === "#717176ff", { timeout: 2000 });
  await app.hover("id:nf-disabled");
  expect(app.viewStyle("id:nf-disabled")!.borderColors?.[0]).toBe("#8c8c91ff");
  await app.type("id:nf-invalid", "");
  await app.waitUntil(() => app.viewStyle("id:nf-invalid")!.boxShadow?.length === 2, { timeout: 2000 });
  expect(app.viewStyle("id:nf-invalid")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.viewStyle("id:nf-invalid")!.boxShadow?.[1]!.spread).toBe(3);
});
