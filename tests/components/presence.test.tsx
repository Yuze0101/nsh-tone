import { expect, open, test } from "nsh/test";
import {
  PRESENCE_COLLAPSE_ENTER_MS,
  PRESENCE_COLLAPSE_EXIT_MS,
  PRESENCE_ENTER_FRAME_MS,
  PRESENCE_EXIT_MS,
  PRESENCE_GENTLE_SPRING,
  PRESENCE_PAGE_TRAVEL,
  PRESENCE_REDUCED_MS,
  PRESENCE_TACTILE_SPRING,
  resolvePresenceMotion,
  resolvePresenceVariant,
} from "nsh-tone";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function boot(colorScheme: "light" | "dark" = "light", reducedMotion = false) {
  const app = await open("./entries/presence.tsx", {
    colorScheme,
    width: 1120,
    height: 900,
    platform: "linux",
    reducedMotion,
  });
  await app.waitFor("text:Presence fixtures", { timeout: 3000 });
  return app;
}

function logText(app: any): string {
  return app.texts("id:pr-log")[0] ?? "";
}

function logEntries(app: any): string[] {
  const text = logText(app);
  return text === "none" ? [] : text.split("|");
}

async function waitLog(app: any, entry: string, timeout = 2500) {
  await app.waitUntil(() => logEntries(app).includes(entry), { timeout });
}

test("Presence helpers: variants, channel endpoints, springs and durations", () => {
  expect(resolvePresenceVariant(undefined)).toBe("fade-scale");
  expect(resolvePresenceVariant("fade-scale")).toBe("fade-scale");
  expect(resolvePresenceVariant("slide-up")).toBe("slide-up");
  expect(resolvePresenceVariant("slide-down")).toBe("slide-down");
  expect(resolvePresenceVariant("collapse")).toBe("collapse");
  expect(resolvePresenceVariant("pop")).toBe("pop");
  expect(resolvePresenceVariant("bogus")).toBe("fade-scale");

  expect(PRESENCE_COLLAPSE_ENTER_MS).toBe(180);
  expect(PRESENCE_COLLAPSE_EXIT_MS).toBe(120);
  expect(PRESENCE_REDUCED_MS).toBe(120);
  expect(PRESENCE_EXIT_MS).toBe(110);
  expect(PRESENCE_PAGE_TRAVEL).toBe(14);
  expect(PRESENCE_ENTER_FRAME_MS).toBe(16);
  expect(PRESENCE_GENTLE_SPRING).toEqual({ stiffness: 320, damping: 34, mass: 1 });
  expect(PRESENCE_TACTILE_SPRING).toEqual({ stiffness: 500, damping: 30, mass: 0.8 });

  const fade = resolvePresenceMotion("fade-scale");
  expect(fade.variant).toBe("fade-scale");
  expect(fade.reduced).toBe(false);
  expect(fade.instant).toBe(false);
  expect(fade.enterFrom).toEqual({ opacity: 0, translateY: 10, scale: 0.96 });
  expect(fade.animate).toEqual({ opacity: 1, translateY: 0, scale: 1 });
  expect(fade.exitTo).toEqual({ opacity: 0, translateY: -6, scale: 0.97 });
  expect(fade.spring).toEqual(PRESENCE_GENTLE_SPRING);
  expect(fade.enterMs).toBe(0);
  expect(fade.exitMs).toBe(110);
  expect(resolvePresenceMotion(undefined)).toEqual(fade);
  expect(resolvePresenceMotion("fade-scale", { reduced: false, instant: false })).toEqual(fade);

  const up = resolvePresenceMotion("slide-up");
  expect(up.enterFrom).toEqual({ opacity: 0, translateY: 14, scale: 1 });
  expect(up.animate).toEqual({ opacity: 1, translateY: 0, scale: 1 });
  expect(up.exitTo).toEqual({ opacity: 0, translateY: -10, scale: 1 });
  expect(up.spring).toEqual(PRESENCE_GENTLE_SPRING);
  expect(up.exitMs).toBe(110);

  const down = resolvePresenceMotion("slide-down");
  expect(down.enterFrom).toEqual({ opacity: 0, translateY: -14, scale: 1 });
  expect(down.exitTo).toEqual({ opacity: 0, translateY: 10, scale: 1 });
  expect(down.spring).toEqual(PRESENCE_GENTLE_SPRING);

  const pop = resolvePresenceMotion("pop");
  expect(pop.enterFrom).toEqual({ opacity: 0, translateY: 0, scale: 0.9 });
  expect(pop.animate).toEqual({ opacity: 1, translateY: 0, scale: 1 });
  expect(pop.exitTo).toEqual({ opacity: 0, translateY: 0, scale: 0.92 });
  expect(pop.spring).toEqual(PRESENCE_TACTILE_SPRING);
  expect(pop.enterMs).toBe(0);
  expect(pop.exitMs).toBe(110);

  const reduced = resolvePresenceMotion("pop", { reduced: true });
  expect(reduced.reduced).toBe(true);
  expect(reduced.instant).toBe(false);
  expect(reduced.enterFrom).toEqual({ opacity: 0, translateY: 0, scale: 1 });
  expect(reduced.animate).toEqual({ opacity: 1, translateY: 0, scale: 1 });
  expect(reduced.exitTo).toEqual({ opacity: 0, translateY: 0, scale: 1 });
  expect(reduced.spring).toBeUndefined();
  expect(reduced.enterMs).toBe(120);
  expect(reduced.exitMs).toBe(120);

  const instant = resolvePresenceMotion("fade-scale", { instant: true });
  expect(instant.instant).toBe(true);
  expect(instant.reduced).toBe(true);
  expect(instant.enterFrom).toEqual({ opacity: 1, translateY: 0, scale: 1 });
  expect(instant.animate).toEqual({ opacity: 1, translateY: 0, scale: 1 });
  expect(instant.exitTo).toEqual({ opacity: 1, translateY: 0, scale: 1 });
  expect(instant.spring).toBeUndefined();
  expect(instant.enterMs).toBe(0);
  expect(instant.exitMs).toBe(0);
});

test("TonePresence enters, unmounts after exit, waits on triggerKey and survives interruption", async () => {
  const app = await boot();
  expect(app.layout("id:pr-main")).toBeNull();
  expect(app.layout("id:pr-child")).toBeNull();
  expect(logEntries(app)).toContain("rev:mount");
  expect(logEntries(app)).toContain("col:mount");
  expect(logEntries(app)).not.toContain("main:mount");

  // Enter: the child mounts and settles fully opaque.
  await app.press("id:pr-toggle");
  await app.waitUntil(() => app.layout("id:pr-main") !== null, { timeout: 2000 });
  await app.waitUntil(() => app.viewStyle("id:pr-main")?.opacity === 1, { timeout: 2000 });
  expect(app.texts("id:pr-child-title")[0]).toBe("Presence alpha");
  expect(logEntries(app).filter((e) => e === "main:mount").length).toBe(1);

  // triggerKey change: the old subtree leaves, the new key mounts fresh.
  await app.press("id:pr-key");
  await app.waitUntil(() => app.texts("id:pr-child-title")[0] === "Presence beta", { timeout: 2500 });
  await app.waitUntil(() => app.layout("id:pr-main") !== null, { timeout: 2500 });
  await app.waitUntil(() => app.viewStyle("id:pr-main")?.opacity === 1, { timeout: 2500 });
  const afterKey = logEntries(app);
  expect(afterKey).toContain("main:unmount");
  expect(afterKey.filter((e) => e === "main:mount").length).toBe(2);
  expect(afterKey.filter((e) => e === "main:unmount").length).toBe(1);
  expect(afterKey.indexOf("main:unmount")).toBeLessThan(afterKey.lastIndexOf("main:mount"));
  expect(app.texts("id:pr-child-text")[0]).toBe("beta");

  // Every motion variant can enter and leave again.
  for (const [button, variant] of [
    ["pr-v-fade", "fade"],
    ["pr-v-up", "up"],
    ["pr-v-down", "down"],
    ["pr-v-pop", "pop"],
  ] as const) {
    await app.press(button);
    await app.press("id:pr-toggle");
    await app.waitUntil(() => app.layout("id:pr-main") === null, { timeout: 2500 });
    expect(logEntries(app).filter((e) => e === "main:unmount").length).toBeGreaterThanOrEqual(2);
    await app.press("id:pr-toggle");
    await app.waitUntil(() => app.layout("id:pr-main") !== null, { timeout: 2500 });
    await app.waitUntil(() => app.viewStyle("id:pr-main")?.opacity === 1, { timeout: 2500 });
    // Variant names are exercised through the button; keep the loop value referenced.
    expect(variant.length).toBeGreaterThan(0);
  }

  // Race: hide requested mid-enter still exits and unmounts cleanly.
  await app.press("id:pr-race");
  await waitLog(app, "race:mount");
  await waitLog(app, "race:unmount");
  expect(app.layout("id:pr-race-child")).toBeNull();

  // Reverse: showing again during exit interrupts the exit and stays mounted.
  expect(app.layout("id:pr-rev-child")).not.toBeNull();
  expect(logEntries(app)).toContain("rev:mount");
  await app.press("id:pr-reverse");
  await sleep(700);
  await app.waitUntil(() => app.layout("id:pr-rev-child") !== null, { timeout: 2500 });
  await app.waitUntil(() => app.viewStyle("id:pr-rev-presence")?.opacity === 1, { timeout: 2500 });
  expect(logEntries(app)).not.toContain("rev:unmount");
});

test("ToneCollapse clips, reports settle, unmounts on exit and collapses via TonePresence", async () => {
  const app = await boot();
  // Closed by default: clipped to zero height and hidden from AT, but mounted.
  expect(app.layout("id:col-main")).toBeNull();
  expect(app.accessibility("id:col-main-text")).toBeNull();
  expect(logEntries(app)).toContain("col:mount");
  expect(logEntries(app)).not.toContain("col:unmount");
  const afterClosedY = app.layout("id:col-after")!.y;

  await app.press("id:col-toggle");
  await app.waitUntil(() => app.layout("id:col-main") !== null, { timeout: 2500 });
  await waitLog(app, "col:true");
  expect(app.viewStyle("id:col-main")?.opacity).toBe(1);
  const bodyLayout = app.layout("id:col-main-body");
  expect(bodyLayout).not.toBeNull();
  expect(bodyLayout!.height).toBeGreaterThan(24);
  const afterOpenY = app.layout("id:col-after")!.y;
  expect(afterOpenY).toBeGreaterThan(afterClosedY + 24);

  await app.press("id:col-toggle");
  await app.waitUntil(() => app.layout("id:col-main") === null, { timeout: 2500 });
  await waitLog(app, "col:false");
  expect(app.accessibility("id:col-main-text")).toBeNull();
  expect(logEntries(app)).not.toContain("col:unmount");
  expect(app.layout("id:col-after")!.y).toBe(afterClosedY);

  // unmountOnExit: absent while closed, mounted while open, removed after exit.
  expect(app.layout("id:col-u-child")).toBeNull();
  expect(logEntries(app)).not.toContain("colu:mount");
  await app.press("id:col-u-toggle");
  await app.waitUntil(() => app.layout("id:col-u-child") !== null, { timeout: 2500 });
  await waitLog(app, "colu:true");
  expect(app.viewStyle("id:col-u")?.opacity).toBe(1);

  await app.press("id:col-u-toggle");
  await app.waitUntil(() => app.layout("id:col-u-child") === null, { timeout: 2500 });
  await waitLog(app, "colu:false");
  const entries = logEntries(app);
  expect(entries).toContain("colu:unmount");
  expect(entries.indexOf("colu:unmount")).toBeLessThan(entries.indexOf("colu:false"));
  expect(logEntries(app).filter((e) => e === "colu:mount").length).toBe(1);

  // TonePresence variant="collapse" delegates to the collapse root/inner.
  expect(app.layout("id:pc-main")).toBeNull();
  await app.press("id:pc-toggle");
  await app.waitUntil(() => app.layout("id:pc-main") !== null, { timeout: 2500 });
  await app.waitUntil(() => app.viewStyle("id:pc-main")?.opacity === 1, { timeout: 2500 });
  const pcInner = app.layout("id:pc-main-inner");
  expect(pcInner).not.toBeNull();
  expect(pcInner!.height).toBeGreaterThan(24);
  expect(app.layout("id:pc-text")).not.toBeNull();
  await app.press("id:pc-toggle");
  await app.waitUntil(() => app.layout("id:pc-main") === null, { timeout: 2500 });

  // Instant scope cuts presence and collapse without animation, reporting settle.
  await app.press("id:pr-inst-toggle");
  await app.waitUntil(() => app.layout("id:pr-inst-child") !== null, { timeout: 1000 });
  expect(app.viewStyle("id:pr-inst")?.opacity).toBe(1);
  await app.press("id:pr-inst-toggle");
  await app.waitUntil(() => app.layout("id:pr-inst") === null, { timeout: 1000 });
  await app.press("id:col-inst-toggle");
  await app.waitUntil(() => app.layout("id:col-inst") !== null, { timeout: 1000 });
  await waitLog(app, "colinst:true");
  await app.press("id:col-inst-toggle");
  await app.waitUntil(() => app.layout("id:col-inst") === null, { timeout: 1000 });
  await waitLog(app, "colinst:false");
});

test("Presence and collapse honour reduced motion and dark theme tokens", async () => {
  const reduced = await boot("light", true);
  await reduced.press("id:pr-toggle");
  await reduced.waitUntil(() => reduced.layout("id:pr-main") !== null, { timeout: 2000 });
  await reduced.waitUntil(() => reduced.viewStyle("id:pr-main")?.opacity === 1, { timeout: 2000 });
  await reduced.press("id:pr-toggle");
  await reduced.waitUntil(() => reduced.layout("id:pr-main") === null, { timeout: 2000 });
  expect(reduced.layout("id:pr-main")).toBeNull();

  const reducedClosedY = reduced.layout("id:col-after")!.y;
  await reduced.press("id:col-toggle");
  await reduced.waitUntil(() => reduced.layout("id:col-main") !== null, { timeout: 2000 });
  await waitLog(reduced, "col:true");
  expect(reduced.viewStyle("id:col-main")?.opacity).toBe(1);
  expect(reduced.layout("id:col-after")!.y).toBeGreaterThan(reducedClosedY + 24);
  await reduced.press("id:col-toggle");
  await reduced.waitUntil(() => reduced.layout("id:col-main") === null, { timeout: 2000 });
  await waitLog(reduced, "col:false");

  const dark = await boot("dark");
  await dark.press("id:pr-toggle");
  await dark.waitUntil(() => dark.layout("id:pr-child") !== null, { timeout: 2000 });
  await dark.waitUntil(() => dark.viewStyle("id:pr-child")?.backgroundColor === "#171719ff", { timeout: 2000 });
  expect(dark.viewStyle("id:pr-child")?.borderColors?.[0]).toBe("#262629ff");
  expect(dark.viewStyle("id:pr-child")?.opacity).toBe(1);
  await dark.press("id:pr-toggle");
  await dark.waitUntil(() => dark.layout("id:pr-main") === null, { timeout: 2000 });

  // Switching scheme on a live fixture repaints token-coloured children.
  const live = await boot("light");
  await live.press("id:pr-toggle");
  await live.waitUntil(() => live.viewStyle("id:pr-child")?.backgroundColor === "#ffffffff", { timeout: 2000 });
  await live.press("id:pr-scheme");
  await live.waitUntil(() => live.viewStyle("id:pr-child")?.backgroundColor === "#171719ff", { timeout: 2000 });
  expect(live.viewStyle("id:pr-child")?.borderColors?.[0]).toBe("#262629ff");
});
