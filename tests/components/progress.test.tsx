import { expect, open, test } from "nsh/test";

test("ToneProgress renders values, max/min clamps, sizes and semantic tones", async () => {
  const app = await open("./entries/progress.tsx", { colorScheme: "light", width: 800, height: 900, platform: "linux" });
  await app.waitFor("text:Import budget 导入预算", { timeout: 3000 });
  const bar = app.accessibility("role:progressbar[Import budget]")!;
  expect(bar).not.toBeNull();
  expect(bar.role).toBe("progressbar");
  expect(app.texts().join("|")).toContain("68%");
  expect(app.spanStyle("text:Import budget 导入预算").color).toBe("#4c4c52ff");
  expect(app.spanStyle("text:68%").color).toBe("#09090bff");

  // Sizes map to bar thickness; explicit height overrides.
  expect(app.layout("id:prog-sm")!.height).toBe(4);
  expect(app.layout("id:prog-md")!.height).toBe(6);
  expect(app.layout("id:prog-lg")!.height).toBe(10);
  expect(app.layout("id:prog-height")!.height).toBe(14);

  // max converts the value to a percentage; out-of-range values clamp.
  expect(app.accessibility("role:progressbar[Steps]")!.role).toBe("progressbar");
  expect(app.texts().join("|")).toContain("30%");
  expect(app.accessibility("role:progressbar[Over]")!.role).toBe("progressbar");
  expect(app.texts().join("|")).toContain("100%");

  // Custom value label and hidden value.
  expect(app.texts().join("|")).toContain("12 of 16 MB");
  expect(app.texts("id:prog-no-value").join("|")).toBe("Quiet");

  // Indeterminate: keeps the progressbar role, shows the label and optional custom text.
  const connecting = app.accessibility("role:progressbar[Connecting]")!;
  expect(connecting.role).toBe("progressbar");
  expect(app.texts("id:prog-indeterminate").join("|")).toBe("Connecting");
  const syncing = app.accessibility("role:progressbar[Syncing]")!;
  expect(syncing.role).toBe("progressbar");
  expect(app.texts("id:prog-indeterminate-custom").join("|")).toBe("Syncing…");

  // Reactive value updates the header and accessible value.
  await app.press("id:add");
  await app.waitFor("text:Amount: 78", { timeout: 3000 });
  expect(app.accessibility("role:progressbar[Import budget]")!.role).toBe("progressbar");
  expect(app.texts().join("|")).toContain("78%");
  expect(app.shows("text:68%")).toBe(false);
});

test("ToneProgress recolours labels, values and value text when the scheme toggles", async () => {
  const app = await open("./entries/progress.tsx", { colorScheme: "light", width: 800, height: 900, platform: "linux" });
  expect(app.spanStyle("text:Import budget 导入预算").color).toBe("#4c4c52ff");
  expect(app.spanStyle("text:68%").color).toBe("#09090bff");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.spanStyle("text:Import budget 导入预算").color === "#b4b4baff", { timeout: 3000 });
  expect(app.spanStyle("text:68%").color).toBe("#fafafaff");
});
