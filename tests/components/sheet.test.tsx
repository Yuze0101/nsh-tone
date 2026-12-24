import { expect, open, test } from "nsh/test";

test("ToneSheet renders an uncontrolled bottom sheet in light", async () => {
  const app = await open("./entries/sheet.tsx", { colorScheme: "light", width: 900, height: 1100 });
  await app.waitFor("role:dialog[Welcome sheet]", { timeout: 3000 });
  const texts = app.texts().join("|");
  for (const s of ["Welcome sheet", "Uncontrolled sheet", "Start with the sheet", "Got it"]) {
    expect(texts).toContain(s);
  }
  expect(app.accessibility("role:dialog[Welcome sheet]")!.role).toBe("dialog");
  expect(app.shows("role:button[Close]")).toBe(true);
  expect(app.accessibility("label:Sheet handle")!.role).toBe("adjustable");
  // The bottom panel spans the width, inset by its border and padding.
  const content = app.layout("id:sheet-default-content")!;
  expect(content.x).toBe(17);
  expect(content.width).toBe(866);
  expect(content.y).toBeGreaterThan(800);
  expect(content.y + content.height).toBeLessThanOrEqual(1100);
  // Close button closes it and reports through onOpenChange.
  await app.press("role:button[Close]");
  await app.waitUntil(() => !app.shows("role:dialog[Welcome sheet]"));
  await app.waitFor("text:Log: default false cancel", { timeout: 3000 });
  expect(app.texts("id:cancels")[0]).toBe("Cancels: 0");
});

test("ToneSheet handles sides, Escape, footer actions and detents", async () => {
  const app = await open("./entries/sheet.tsx", { colorScheme: "light", width: 900, height: 1100 });
  await app.waitFor("role:dialog[Welcome sheet]", { timeout: 3000 });
  await app.press("role:button[Close]");
  await app.waitUntil(() => !app.shows("role:dialog[Welcome sheet]"));

  // Bottom sheet: Escape cancels through onCancel and onOpenChange.
  await app.press("id:open-bottom");
  await app.waitFor("role:dialog[Filters]", { timeout: 3000 });
  for (const s of ["Filters", "Refine the list", "Sort by recent", "Only starred", "Cancel", "Apply"]) {
    expect(app.texts().join("|")).toContain(s);
  }
  expect(app.layout("id:sheet-bottom-content")!.width).toBe(866);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("role:dialog[Filters]"));
  await app.waitFor("text:Log: bottom false cancel", { timeout: 3000 });
  expect(app.texts("id:cancels")[0]).toBe("Cancels: 1");

  // Footer Cancel closes without a base change event; Apply reports.
  await app.press("id:open-bottom");
  await app.waitFor("role:dialog[Filters]", { timeout: 3000 });
  await app.press("id:sheet-bottom-cancel");
  await app.waitUntil(() => !app.shows("role:dialog[Filters]"));
  await app.waitFor("text:Log: bottom cancelled", { timeout: 3000 });
  await app.press("id:open-bottom");
  await app.waitFor("role:dialog[Filters]", { timeout: 3000 });
  await app.press("id:sheet-bottom-apply");
  await app.waitUntil(() => !app.shows("role:dialog[Filters]"));
  await app.waitFor("text:Log: applied", { timeout: 3000 });

  // Right side sheet: 320pt wide, pinned to the trailing edge.
  await app.press("id:open-right");
  await app.waitFor("role:dialog[Details]", { timeout: 3000 });
  expect(app.texts().join("|")).toContain("Owner · Ada");
  const side = app.layout("id:sheet-right-content")!;
  expect(side.x).toBe(597);
  expect(side.width).toBe(286);
  expect(app.accessibility("label:Sheet handle")).toBeNull();
  await app.press("id:sheet-right-done");
  await app.waitUntil(() => !app.shows("role:dialog[Details]"));
  await app.waitFor("text:Log: right done", { timeout: 3000 });

  // Guarded sheet refuses Escape (onCancel still counts), closes by its header button.
  await app.press("id:open-guarded");
  await app.waitFor("role:dialog[Guarded]", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.texts("id:cancels")[0] === "Cancels: 2");
  expect(app.shows("role:dialog[Guarded]")).toBe(true);
  await app.press("id:sheet-guarded-close");
  await app.waitUntil(() => !app.shows("role:dialog[Guarded]"));

  // Detents: the handle is an adjustable stopping at the next detent.
  await app.press("id:open-detents");
  await app.waitFor("role:dialog[Detents]", { timeout: 3000 });
  expect(app.accessibility("label:Resize sheet")!.role).toBe("adjustable");
  await app.press("label:Resize sheet");
  await app.waitUntil(() => app.texts("id:detent")[0] === "Detent: large");
  await app.press("id:sheet-detents-close");
  await app.waitUntil(() => !app.shows("role:dialog[Detents]"));
});

test("ToneSheet follows dark scheme and theme toggles", async () => {
  const app = await open("./entries/sheet.tsx", { colorScheme: "dark", width: 900, height: 1100 });
  await app.waitFor("role:dialog[Welcome sheet]", { timeout: 3000 });
  expect(app.spanStyle("text:Welcome sheet").color).toBe("#fafafaff");
  await app.press("role:button[Close]");
  await app.waitUntil(() => !app.shows("role:dialog[Welcome sheet]"));
  await app.press("id:toggle-scheme");
  await app.press("id:open-bottom");
  await app.waitFor("role:dialog[Filters]", { timeout: 3000 });
  expect(app.spanStyle("text:Filters").color).toBe("#09090bff");
});
