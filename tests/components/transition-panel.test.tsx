import { expect, open, test } from "nsh/test";
import {
  TRANSITION_PANEL_EXIT_EASING,
  TRANSITION_PANEL_EXIT_MS,
  TRANSITION_PANEL_EXIT_RATIO,
  TRANSITION_PANEL_GENTLE_SPRING,
  TRANSITION_PANEL_OUT_EASING,
  TRANSITION_PANEL_REDUCED_MS,
  TRANSITION_PANEL_RTL_PREFIXES,
  TRANSITION_PANEL_TRAVEL,
  resolveTransitionPanelDirection,
  resolveTransitionPanelExitOffset,
  resolveTransitionPanelMotion,
  resolveTransitionPanelOffset,
} from "nsh-tone";

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/transition-panel.tsx", {
    colorScheme,
    width: 680,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("text:Transition panel fixtures", { timeout: 3000 });
  return app;
}

test("transition-panel constants and pure helpers resolve direction, offsets, RTL and motion specs", () => {
  // Constants mirror Tone's motion tokens.
  expect(TRANSITION_PANEL_TRAVEL).toBe(14);
  expect(TRANSITION_PANEL_EXIT_RATIO).toBe(0.65);
  expect(TRANSITION_PANEL_EXIT_MS).toBe(110);
  expect(TRANSITION_PANEL_REDUCED_MS).toBe(120);
  expect(TRANSITION_PANEL_GENTLE_SPRING).toEqual({ stiffness: 320, damping: 34, mass: 1 });
  expect(TRANSITION_PANEL_OUT_EASING).toEqual([0.23, 1, 0.32, 1]);
  expect(TRANSITION_PANEL_EXIT_EASING).toEqual([0.4, 0, 1, 1]);
  expect(TRANSITION_PANEL_RTL_PREFIXES).toEqual(["ar", "he", "iw", "fa", "ur", "ps", "sd", "ug", "yi"]);

  // Locale direction: RTL prefixes (with region/script/underscore suffixes and whitespace) vs LTR.
  expect(resolveTransitionPanelDirection(undefined)).toBe("ltr");
  expect(resolveTransitionPanelDirection(null)).toBe("ltr");
  expect(resolveTransitionPanelDirection("")).toBe("ltr");
  expect(resolveTransitionPanelDirection("en")).toBe("ltr");
  expect(resolveTransitionPanelDirection("en-US")).toBe("ltr");
  expect(resolveTransitionPanelDirection("zh-CN")).toBe("ltr");
  expect(resolveTransitionPanelDirection("zh-TW")).toBe("ltr");
  expect(resolveTransitionPanelDirection("ja")).toBe("ltr");
  expect(resolveTransitionPanelDirection("fr-FR")).toBe("ltr");
  for (const rtl of ["ar", "ar-SA", "ar_EG", "he", "he-IL", "iw", "fa-IR", "ur", "ur-PK", "ps", "sd", "ug", "yi"]) {
    expect(resolveTransitionPanelDirection(rtl)).toBe("rtl");
  }
  expect(resolveTransitionPanelDirection("  AR  ")).toBe("rtl");
  expect(resolveTransitionPanelDirection("arg")).toBe("ltr");

  // Directional offsets: 14pt forward for >= 0, -14pt for negative, mirrored in RTL.
  expect(resolveTransitionPanelOffset(undefined, undefined)).toBe(14);
  expect(resolveTransitionPanelOffset(null, null)).toBe(14);
  expect(resolveTransitionPanelOffset(1, "en")).toBe(14);
  expect(resolveTransitionPanelOffset(0, "en")).toBe(14);
  expect(resolveTransitionPanelOffset(-1, "en")).toBe(-14);
  expect(resolveTransitionPanelOffset(-0.5, "en")).toBe(-14);
  expect(resolveTransitionPanelOffset(1, "ar")).toBe(-14);
  expect(resolveTransitionPanelOffset(-1, "ar")).toBe(14);
  expect(resolveTransitionPanelOffset(1, "he-IL")).toBe(-14);
  expect(resolveTransitionPanelOffset(-1, "fa")).toBe(14);
  // NaN is not >= 0 → backward, matching Tone's `direction >= 0` check.
  expect(resolveTransitionPanelOffset(Number.NaN, "en")).toBe(-14);

  // Exit offset: -offset × 0.65.
  expect(resolveTransitionPanelExitOffset(1, "en")).toBeCloseTo(-9.1, 10);
  expect(resolveTransitionPanelExitOffset(-1, "en")).toBeCloseTo(9.1, 10);
  expect(resolveTransitionPanelExitOffset(1, "ar")).toBeCloseTo(9.1, 10);
  expect(resolveTransitionPanelExitOffset(-1, "ar")).toBeCloseTo(-9.1, 10);
  expect(resolveTransitionPanelExitOffset(undefined, undefined)).toBeCloseTo(-9.1, 10);

  // Full motion: spring entrance from offset/0 opacity, 110ms exit to -offset×0.65 on the exit curve.
  const full = resolveTransitionPanelMotion({}, 1, "en");
  expect(full.reduced).toBe(false);
  expect(full.instant).toBe(false);
  expect(full.enterFromOpacity).toBe(0);
  expect(full.enterFromX).toBe(14);
  expect(full.enterToOpacity).toBe(1);
  expect(full.enterToX).toBe(0);
  expect(full.exitToOpacity).toBe(0);
  expect(full.exitToX).toBeCloseTo(-9.1, 10);
  expect(full.enterMs).toBe(0);
  expect(full.exitMs).toBe(110);
  expect(full.spring).toEqual({ stiffness: 320, damping: 34, mass: 1 });
  expect(full.enterEasing).toEqual([0.23, 1, 0.32, 1]);
  expect(full.exitEasing).toEqual([0.4, 0, 1, 1]);
  const backwardRtl = resolveTransitionPanelMotion({}, -1, "ar");
  expect(backwardRtl.enterFromX).toBe(14);
  expect(backwardRtl.exitToX).toBeCloseTo(-9.1, 10);
  const forwardRtl = resolveTransitionPanelMotion({ reduced: false, instant: false }, 1, "ar");
  expect(forwardRtl.enterFromX).toBe(-14);
  expect(forwardRtl.exitToX).toBeCloseTo(9.1, 10);

  // Reduced motion: opacity-only 120ms fades on the out curve, no spring, no travel.
  const reduced = resolveTransitionPanelMotion({ reduced: true }, 1, "en");
  expect(reduced.reduced).toBe(true);
  expect(reduced.instant).toBe(false);
  expect(reduced.enterFromOpacity).toBe(0);
  expect(reduced.enterFromX).toBe(0);
  expect(reduced.enterToOpacity).toBe(1);
  expect(reduced.enterToX).toBe(0);
  expect(reduced.exitToOpacity).toBe(0);
  expect(reduced.exitToX).toBe(0);
  expect(reduced.enterMs).toBe(120);
  expect(reduced.exitMs).toBe(120);
  expect(reduced.spring).toBeUndefined();
  expect(reduced.enterEasing).toEqual([0.23, 1, 0.32, 1]);
  expect(reduced.exitEasing).toEqual([0.23, 1, 0.32, 1]);
  expect(resolveTransitionPanelMotion({ reduced: true }, 1, "ar").enterFromX).toBe(0);

  // Instant: zero-duration values with no spring; reduced flag mirrors Tone's resolved state.
  const instant = resolveTransitionPanelMotion({ reduced: true, instant: true }, 1, "en");
  expect(instant.reduced).toBe(true);
  expect(instant.instant).toBe(true);
  expect(instant.enterFromOpacity).toBe(1);
  expect(instant.enterFromX).toBe(0);
  expect(instant.enterToOpacity).toBe(1);
  expect(instant.enterToX).toBe(0);
  expect(instant.exitToOpacity).toBe(0);
  expect(instant.exitToX).toBe(0);
  expect(instant.enterMs).toBe(0);
  expect(instant.exitMs).toBe(0);
  expect(instant.spring).toBeUndefined();
  // Returned easing arrays are copies, safe for callers to hold.
  expect(full.enterEasing).not.toBe(TRANSITION_PANEL_OUT_EASING);
  expect(full.exitEasing).not.toBe(TRANSITION_PANEL_EXIT_EASING);
});

test("ToneTransitionPanel swaps keyed scenes, keeps entering content live and follows direction/locale", async () => {
  const app = await boot();

  // First render is settled: scene 1 is in flow at the full page height, no entrance.
  expect(app.texts("id:tp-log")[0]).toBe("page:a dir:1 locale:en count:0");
  expect(app.shows("id:tp-main-scene-1")).toBe(true);
  expect(app.shows("id:tp-main-scene-2")).toBe(false);
  expect(app.shows("id:tp-main-track")).toBe(true);
  expect(app.texts("id:tp-title-a")[0]).toBe("Page A");
  expect(app.texts("id:tp-count-a")[0]).toBe("count 0");
  expect(app.layout("id:tp-main")!.width).toBe(360);
  expect(app.layout("id:tp-main")!.height).toBe(120);
  expect(app.layout("id:tp-page-a")!.height).toBe(120);

  // Forward transition A → B: scene 1 exits and unmounts, scene 2 enters in flow at height 72.
  await app.press("id:tp-next");
  await app.waitFor("text:page:b dir:1 locale:en count:0", { timeout: 2000 });
  await app.waitUntil(() => !app.shows("id:tp-main-scene-1") && app.shows("id:tp-main-scene-2"), { timeout: 2000 });
  expect(app.shows("id:tp-page-b")).toBe(true);
  expect(app.texts("id:tp-title-b")[0]).toBe("Page B");
  expect(app.texts("id:tp-count-b")[0]).toBe("count 0");
  expect(app.layout("id:tp-main")!.height).toBe(72);
  expect(app.texts("id:tp-main").join("")).not.toContain("Page A");

  // Signals inside the snapshotted scene stay reactive while it is shown.
  await app.press("id:tp-inc");
  await app.waitFor("text:page:b dir:1 locale:en count:1", { timeout: 2000 });
  expect(app.texts("id:tp-count-b")[0]).toBe("count 1");
  expect(app.shows("id:tp-main-scene-2")).toBe(true);

  // B → C → A: new scene ids, heights follow the entering content.
  await app.press("id:tp-next");
  await app.waitFor("text:page:c dir:1 locale:en count:1", { timeout: 2000 });
  await app.waitUntil(() => !app.shows("id:tp-main-scene-2") && app.shows("id:tp-main-scene-3"), { timeout: 2000 });
  expect(app.texts("id:tp-title-c")[0]).toBe("Page C");
  expect(app.layout("id:tp-main")!.height).toBe(96);
  await app.press("id:tp-next");
  await app.waitFor("text:page:a dir:1 locale:en count:1", { timeout: 2000 });
  await app.waitUntil(() => !app.shows("id:tp-main-scene-3") && app.shows("id:tp-main-scene-4"), { timeout: 2000 });
  expect(app.texts("id:tp-title-a")[0]).toBe("Page A");
  expect(app.texts("id:tp-count-a")[0]).toBe("count 1");
  expect(app.layout("id:tp-main")!.height).toBe(120);

  // Backward direction and RTL locale still transition cleanly.
  await app.press("id:tp-dir-neg");
  await app.waitUntil(() => app.texts("id:tp-log")[0] === "page:a dir:-1 locale:en count:1", { timeout: 2000 });
  await app.press("id:tp-next");
  await app.waitFor("text:page:b dir:-1 locale:en count:1", { timeout: 2000 });
  await app.waitUntil(() => !app.shows("id:tp-main-scene-4") && app.shows("id:tp-main-scene-5"), { timeout: 2000 });
  expect(app.layout("id:tp-main")!.height).toBe(72);
  await app.press("id:tp-rtl");
  await app.waitUntil(() => app.texts("id:tp-log")[0] === "page:b dir:-1 locale:ar count:1", { timeout: 2000 });
  await app.press("id:tp-next");
  await app.waitFor("text:page:c dir:-1 locale:ar count:1", { timeout: 2000 });
  await app.waitUntil(() => !app.shows("id:tp-main-scene-5") && app.shows("id:tp-main-scene-6"), { timeout: 2000 });
  expect(app.layout("id:tp-main")!.height).toBe(96);

  // Dark scheme: text tokens inside the scene follow the ambient theme, even after remount.
  expect(app.spanStyle("id:tp-title-c >> text:Page C >> nth=0")!.color).toBe("#09090bff");
  await app.press("id:tp-toggle-scheme");
  await app.waitUntil(() => app.spanStyle("id:tp-title-c >> text:Page C >> nth=0")?.color === "#fafafaff", { timeout: 2000 });
  await app.press("id:tp-next");
  await app.waitFor("text:page:a dir:-1 locale:ar count:1", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:tp-title-a") && !app.shows("id:tp-main-scene-6"), { timeout: 2000 });
  expect(app.spanStyle("id:tp-title-a >> text:Page A >> nth=0")!.color).toBe("#fafafaff");
  expect(app.layout("id:tp-main")!.height).toBe(120);

  // RTL panel: child with direction and locale "ar", same cross-fade lifecycle.
  expect(app.texts("id:tp-rtl-panel").join("")).toContain("RTL A");
  expect(app.shows("id:tp-rtl-panel-scene-1")).toBe(true);
  await app.press("id:tp-rtl-next");
  await app.waitUntil(() => !app.shows("id:tp-rtl-panel-scene-1") && app.shows("id:tp-rtl-panel-scene-2"), { timeout: 2000 });
  expect(app.texts("id:tp-rtl-panel").join("")).toContain("RTL B");
  expect(app.texts("id:tp-rtl-panel").join("")).not.toContain("RTL A");
  expect(app.layout("id:tp-rtl-panel")!.width).toBe(280);
  expect(app.layout("id:tp-rtl-panel")!.height).toBe(60);

  // Reduced motion scope: still swaps scenes and heights with fade-only semantics.
  expect(app.texts("id:tp-reduced").join("")).toContain("Reduced A");
  expect(app.layout("id:tp-reduced")!.height).toBe(100);
  await app.press("id:tp-reduced-next");
  await app.waitFor("text:reduced:b", { timeout: 2000 });
  await app.waitUntil(() => !app.shows("id:tp-reduced-scene-1") && app.shows("id:tp-reduced-scene-2"), { timeout: 2000 });
  expect(app.texts("id:tp-reduced").join("")).toContain("Reduced B");
  expect(app.layout("id:tp-reduced")!.height).toBe(60);

  // Instant motion scope: old scene unmounts at once and the new scene appears at rest.
  expect(app.texts("id:tp-instant").join("")).toContain("Instant A");
  expect(app.layout("id:tp-instant")!.height).toBe(90);
  await app.press("id:tp-instant-next");
  await app.waitFor("text:instant:b", { timeout: 2000 });
  await app.waitUntil(() => !app.shows("id:tp-instant-scene-1") && app.shows("id:tp-instant-scene-2"), { timeout: 2000 });
  expect(app.texts("id:tp-instant").join("")).toContain("Instant B");
  expect(app.texts("id:tp-instant").join("")).not.toContain("Instant A");
  expect(app.layout("id:tp-instant")!.height).toBe(50);
});
