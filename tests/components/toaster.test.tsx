import { expect, open, test } from "nsh/test";

test("ToneToaster shows a kind-styled toast, runs its action and closes via the button", async () => {
  const app = await open("./entries/toaster.tsx", { colorScheme: "light", width: 800, height: 600, platform: "linux" });
  await app.waitFor("id:toaster", { timeout: 3000 });

  await app.press("id:fire-success");
  await app.waitFor("text:Saved", { timeout: 3000 });
  expect(app.shows("text:Theme changes applied live.")).toBe(true);
  const card = app.viewStyle("id:toaster-toast-saved")!;
  expect(card.backgroundColor).toBe("#ffffffff");
  expect(card.borderColors?.[0]).toBe("#e8e8ebff");
  expect(card.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.spanStyle("text:Saved").color).toBe("#09090bff");
  expect(app.spanStyle("text:Saved").fontWeight).toBe(600);
  expect(app.spanStyle("text:Theme changes applied live.").color).toBe("#4c4c52ff");
  expect(app.layout("id:toaster-toast-saved-icon")!.width).toBe(18);
  expect(app.layout("id:toaster-toast-saved")!.width).toBe(340);
  expect(app.accessibility("role:status[Saved. Theme changes applied live.]")).not.toBeNull();

  // Action runs, then the toast exits and reports dismissal.
  await app.press("id:toaster-toast-saved-action");
  await app.waitFor("text:Action: Undo saved", { timeout: 3000 });
  await app.waitFor("text:Dismissed: saved", { timeout: 3000 });
  expect(app.shows("text:Theme changes applied live.")).toBe(false);

  // Danger kind is an alert and the close button dismisses it.
  await app.press("id:fire-danger");
  await app.waitFor("text:Upload failed", { timeout: 3000 });
  expect(app.accessibility("role:alert[Upload failed. Check your connection.]")!.role).toBe("alert");
  expect(app.shows("id:toaster-toast-failed-close")).toBe(true);
  await app.press("id:toaster-toast-failed-close");
  await app.waitFor("text:Dismissed: failed", { timeout: 3000 });
  expect(app.shows("text:Upload failed")).toBe(false);

  // Non-dismissible loading toast has no close button; dismiss all clears it.
  await app.press("id:fire-loading");
  await app.waitFor("text:Importing…", { timeout: 3000 });
  expect(app.shows("id:toaster-toast-loading-close")).toBe(false);
  await app.press("id:dismiss-all");
  await app.waitFor("text:Dismissed: loading", { timeout: 3000 });
  expect(app.shows("text:Importing…")).toBe(false);
});

test("ToneToaster updates a toast in place and recolours with the scheme", async () => {
  const app = await open("./entries/toaster.tsx", { colorScheme: "light", width: 800, height: 600, platform: "linux" });
  await app.press("id:fire-success");
  await app.waitFor("text:Saved", { timeout: 3000 });
  await app.press("id:update-saved");
  await app.waitFor("text:Updated title", { timeout: 3000 });
  expect(app.shows("text:New body")).toBe(true);
  expect(app.shows("text:Saved")).toBe(false);
  expect(app.spanStyle("text:Updated title").color).toBe("#09090bff");
  expect(app.spanStyle("text:New body").color).toBe("#4c4c52ff");

  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.spanStyle("text:Updated title").color === "#fafafaff", { timeout: 3000 });
  expect(app.viewStyle("id:toaster-toast-saved")!.backgroundColor).toBe("#1d1d20ff");
  expect(app.viewStyle("id:toaster-toast-saved")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("text:New body").color).toBe("#b4b4baff");
  await app.press("id:dismiss-all");
  await app.waitFor("text:Dismissed: saved", { timeout: 3000 });
});

test("ToneToaster auto-dismisses after its duration and Escape closes the newest toast", async () => {
  const app = await open("./entries/toaster.tsx", { colorScheme: "light", width: 800, height: 600, platform: "linux" });
  await app.press("id:fire-auto");
  await app.waitFor("text:Auto dismiss", { timeout: 3000 });
  await app.waitFor("text:Dismissed: auto", { timeout: 5000 });
  expect(app.shows("text:Auto dismiss")).toBe(false);

  await app.press("id:fire-info");
  await app.waitFor("text:Heads up", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitFor("text:Dismissed: info", { timeout: 3000 });
  expect(app.shows("text:Heads up")).toBe(false);
});
