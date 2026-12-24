import { expect, open, test } from "nsh/test";

test("ToneCopyButton copies text, flips to Copied/Copy failed and announces state", async () => {
  const app = await open("./entries/copy-button.tsx", { colorScheme: "light", width: 900, height: 500 });
  await app.waitFor("text:CopyButton fixtures", { timeout: 3000 });

  // Idle rendering: secondary default, ghost variant, icon-only square, disabled.
  expect(app.viewStyle("id:copy-default")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:copy-default")!.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:copy-custom")!.backgroundColor).toBeUndefined();
  const iconBox = app.layout("id:copy-icon")!;
  expect(iconBox.width).toBe(iconBox.height);
  expect(app.enabled("id:copy-disabled")).toBe(false);
  expect(app.accessibility("id:copy-default")!.role).toBe("button");
  expect(app.accessibility("id:copy-default")!.label).toBe("Copy");
  expect(app.accessibility("id:copy-icon")!.label).toBe("Copy token");
  expect(app.texts().join("|")).toContain("Copy command");

  // Default copy: clipboard receives text, label/name becomes Copied, callbacks fire, then resets.
  await app.press("id:copy-default");
  await app.waitUntil(() => app.accessibility("id:copy-default")?.label === "Copied", { timeout: 2000 });
  expect(app.clipboardItem()?.text).toBe("https://tone.example/docs");
  expect(app.texts("id:copy-default")[0]).toBe("Copied");
  expect(app.texts("id:events")[0]).toBe("status:copied|copied:https://tone.example/docs");
  await app.waitUntil(() => app.accessibility("id:copy-default")?.label === "Copy", { timeout: 2000 });
  expect(app.texts("id:copy-default")[0]).toBe("Copy");
  expect(app.texts("id:events")[0]).toBe("status:copied|copied:https://tone.example/docs|status:idle");

  // Custom label / copied label + ghost small variant.
  await app.press("id:copy-custom");
  await app.waitUntil(() => app.texts("id:copy-custom")[0] === "Command copied", { timeout: 2000 });
  expect(app.clipboardItem()?.text).toBe("npm install nsh-tone");
  await app.waitUntil(() => app.texts("id:copy-custom")[0] === "Copy command", { timeout: 2000 });

  // Icon-only: no visible text, constant custom reader name, still copies.
  expect(app.texts("id:copy-icon").join("")).toBe("");
  await app.press("id:copy-icon");
  await app.waitUntil(() => app.accessibility("id:copy-icon")?.busy === false && app.clipboardItem()?.text === "token-123", { timeout: 2000 });
  expect(app.accessibility("id:copy-icon")!.label).toBe("Copy token");
  expect(app.texts("id:copy-icon").join("")).toBe("");

  // Disabled refuses presses and leaves the clipboard alone.
  let disabledCode = "";
  try {
    await app.press("id:copy-disabled");
  } catch (e) {
    disabledCode = String((e as { code?: string }).code ?? e);
  }
  expect(disabledCode).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.clipboardItem()?.text).toBe("token-123");

  // Failed write (resolved "failed"): error label + onError + reset; clipboard unchanged.
  await app.press("id:copy-fail");
  await app.waitUntil(() => app.texts("id:copy-fail")[0] === "Clipboard blocked", { timeout: 2000 });
  expect(app.texts("id:events")[0]).toContain("error:clipboard write failed");
  expect(app.clipboardItem()?.text).toBe("token-123");
  await app.waitUntil(() => app.texts("id:copy-fail")[0] === "Copy", { timeout: 2000 });

  // Rejected write: default "Copy failed" label and reason forwarding.
  await app.press("id:copy-reject");
  await app.waitUntil(() => app.texts("id:copy-reject")[0] === "Copy failed", { timeout: 2000 });
  expect(app.texts("id:events")[0]).toContain("reject:denied");
  await app.waitUntil(() => app.texts("id:copy-reject")[0] === "Copy", { timeout: 2000 });

  // Live text prop: copies the current value each press.
  await app.press("id:copy-live");
  await app.waitUntil(() => app.clipboardItem()?.text === "first-value", { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:copy-live")[0] === "Copy", { timeout: 2000 });
  await app.press("id:set-text");
  await app.press("id:copy-live");
  await app.waitUntil(() => app.clipboardItem()?.text === "second-value", { timeout: 2000 });
  expect(app.texts("id:events")[0]).toContain("live:first-value");
  expect(app.texts("id:events")[0]).toContain("live:second-value");
});

test("ToneCopyButton follows light/dark tokens", async () => {
  const app = await open("./entries/copy-button.tsx", { colorScheme: "light", width: 900, height: 500 });
  expect(app.viewStyle("id:copy-default")!.backgroundColor).toBe("#ffffffff");
  expect(app.spanStyle("text:Copy command").color).toBe("#323236ff");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:copy-default")!.backgroundColor === "#171719ff", { timeout: 3000 });
  expect(app.viewStyle("id:copy-default")!.borderColors?.[0]).toBe("#3f3f44ff");
  expect(app.spanStyle("text:Copy command").color).toBe("#d4d4d8ff");
  // Primary copy button remains primary in dark and copies in dark.
  expect(app.viewStyle("id:copy-scheme")!.backgroundColor).toBe("#fafafaff");
  await app.press("id:copy-scheme");
  await app.waitUntil(() => app.clipboardItem()?.text === "scheme", { timeout: 2000 });
});
