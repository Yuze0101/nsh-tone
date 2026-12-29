import { expect, open, test } from "nsh/test";

test("ToneInput well, sizes, icons, label/description/error in light", async () => {
  const app = await open("./entries/input.tsx", { colorScheme: "light", width: 900, height: 800 });
  const texts = app.texts().join("|");
  for (const s of ["Display name", "Shown on your profile", "Uncontrolled", "Email <工作邮箱> *", "Enter a valid email", "Disabled", "Cannot edit", "Password", "Inline", "Small", "Medium", "Large", "IME search", "Basic Tone"]) {
    expect(texts).toContain(s);
  }
  const basic = app.viewStyle("id:input-basic")!;
  expect(basic).not.toBeNull();
  expect(basic.backgroundColor).toBe("#ffffffff");
  expect(basic.borderColors?.[0]).toBe("#8c8c91ff");
  expect(app.value("id:input-basic")).toBe("Tone");
  expect(app.viewStyle("id:input-invalid")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.viewStyle("id:input-ghost")!.backgroundColor).toBeUndefined();
  expect(app.enabled("id:input-disabled")).toBe(false);
  expect(app.enabled("id:input-basic")).toBe(true);
  expect(app.value("id:input-disabled")).toBe("locked");
  expect(app.value("id:input-password")).toBe("secret");
  // Sizes on touch: 32 / 36 / 42.
  for (const [id, h] of [["input-sm", 32], ["input-md", 36], ["input-lg", 42]] as const) {
    expect(app.layout(`id:${id}`)!.height).toBe(h);
  }
  expect(app.spanStyle("text:Display name").fontSize).toBe(13);
  expect(app.spanStyle("text:Shown on your profile").color).toBe("#4c4c52ff");
  expect(app.spanStyle("text:Enter a valid email").color).toBe("#bf2328ff");
});

test("ToneInput typing, clear, password toggle, disabled input", async () => {
  const app = await open("./entries/input.tsx", { colorScheme: "light", width: 900, height: 800 });
  await app.type("id:input-basic", "X");
  expect(app.value("id:input-basic")).toBe("ToneX");
  await app.waitFor("text:Basic ToneX", { timeout: 3000 });
  await app.press("id:input-basic-clear");
  await app.waitFor("text:Basic ", { timeout: 3000 });
  expect(app.value("id:input-basic")).toBe("");
  expect(app.layout("id:input-basic-clear")).toBeNull();

  // Uncontrolled clear calls onClear and empties the input.
  expect(app.value("id:input-uncontrolled")).toBe("seed");
  await app.press("id:input-uncontrolled-clear");
  await app.waitFor("text:Cleared 1", { timeout: 3000 });
  expect(app.value("id:input-uncontrolled")).toBe("");

  // Password toggle swaps show/hide label.
  expect(app.accessibility("id:input-password-toggle-password")!.label).toBe("Show password");
  await app.press("id:input-password-toggle-password");
  await app.waitFor("role:button[Hide password]", { timeout: 3000 });
  expect(app.accessibility("id:input-password-toggle-password")!.label).toBe("Hide password");
  expect(app.value("id:input-password")).toBe("secret");

  // Disabled: not enabled and reported disabled to assistive tech.
  expect(app.enabled("id:input-disabled")).toBe(false);
  expect(app.accessibility("id:input-disabled")!.disabled).toBe(true);
  expect(app.value("id:input-disabled")).toBe("locked");
});

test("ToneInput IME composition guard suppresses submit while composing", async () => {
  const app = await open("./entries/input.tsx", { colorScheme: "light", width: 900, height: 800 });
  await app.compose("id:input-ime", "teng");
  await app.waitFor("text:Compose true:teng · Submit 0", { timeout: 3000 });
  expect(app.texts("id:ime-state")[0]).toBe("Compose true:teng · Submit 0");
  await app.compose("id:input-ime", "");
  await app.waitFor("text:Compose false: · Submit 0", { timeout: 3000 });
  await app.submit("id:input-ime");
  await app.waitFor("text:Compose false: · Submit 1", { timeout: 3000 });
  expect(app.texts("id:ime-state")[0]).toBe("Compose false: · Submit 1");
});

test("ToneInput follows dark scheme", async () => {
  const app = await open("./entries/input.tsx", { colorScheme: "light", width: 900, height: 800 });
  expect(app.viewStyle("id:input-basic")!.backgroundColor).toBe("#ffffffff");
  await app.press("id:toggle-scheme");
  expect(app.viewStyle("id:input-basic")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:input-basic")!.borderColors?.[0]).toBe("#6d6d73ff");
  expect(app.spanStyle("text:Display name").color).toBe("#fafafaff");
});
