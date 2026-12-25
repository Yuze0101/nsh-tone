import { expect, open, test } from "nsh/test";
import {
  PAGE_TRANSITION_BACK_EXIT,
  PAGE_TRANSITION_ENTER_EASING,
  PAGE_TRANSITION_ENTER_MS,
  PAGE_TRANSITION_EXIT_EASING,
  PAGE_TRANSITION_EXIT_MS,
  PAGE_TRANSITION_FORWARD_EXIT,
  PAGE_TRANSITION_KINDS,
  PAGE_TRANSITION_REDUCED_EASING,
  PAGE_TRANSITION_REDUCED_MS,
  PAGE_TRANSITION_TRAVEL,
  resolvePageTransitionDirection,
  resolvePageTransitionExit,
  resolvePageTransitionKind,
  resolvePageTransitionMode,
  resolvePageTransitionMotion,
  resolvePageTransitionTravel,
  resolveToneNavDirection,
  splitToneNavSegments,
  startToneViewTransition,
} from "nsh-tone";

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/page-transition.tsx", {
    colorScheme,
    width: 680,
    height: 1150,
    platform: "linux",
  });
  await app.waitFor("text:Page transition fixtures", { timeout: 3000 });
  return app;
}

test("page-transition constants, nav direction, spatial travel, motion specs and view-transition helper", async () => {
  // Constants mirror Tone's motion tokens and derived distances.
  expect(PAGE_TRANSITION_KINDS).toEqual(["sibling", "forward", "back", "fade", "none"]);
  expect(PAGE_TRANSITION_TRAVEL).toBe(14);
  expect(PAGE_TRANSITION_FORWARD_EXIT).toBe(-6);
  expect(PAGE_TRANSITION_BACK_EXIT).toBe(10);
  expect(PAGE_TRANSITION_ENTER_MS).toBe(180);
  expect(PAGE_TRANSITION_EXIT_MS).toBe(120);
  expect(PAGE_TRANSITION_REDUCED_MS).toBe(120);
  expect(PAGE_TRANSITION_ENTER_EASING).toEqual([0.23, 1, 0.32, 1]);
  expect(PAGE_TRANSITION_EXIT_EASING).toEqual([0.4, 0, 1, 1]);
  expect(PAGE_TRANSITION_REDUCED_EASING).toEqual([0.23, 1, 0.32, 1]);

  // Path splitting: query/hash stripped, locale prefixes stripped, empty segments dropped.
  expect(splitToneNavSegments("/")).toEqual([]);
  expect(splitToneNavSegments("")).toEqual([]);
  expect(splitToneNavSegments("/en")).toEqual([]);
  expect(splitToneNavSegments("/en/")).toEqual([]);
  expect(splitToneNavSegments("/zh-tw")).toEqual([]);
  expect(splitToneNavSegments("/ar")).toEqual([]);
  expect(splitToneNavSegments("/en/docs")).toEqual(["docs"]);
  expect(splitToneNavSegments("/zh-TW/guide/intro?x=1#top")).toEqual(["guide", "intro"]);
  expect(splitToneNavSegments("/EN/Docs/a")).toEqual(["Docs", "a"]);
  expect(splitToneNavSegments("/system/button")).toEqual(["system", "button"]);
  expect(splitToneNavSegments("/arabic/page")).toEqual(["arabic", "page"]);
  expect(splitToneNavSegments("/arg")).toEqual(["arg"]);
  expect(splitToneNavSegments("docs/a")).toEqual(["docs", "a"]);
  expect(splitToneNavSegments("/?a=1")).toEqual([]);
  expect(splitToneNavSegments("/en/docs/")).toEqual(["docs"]);

  // Navigation direction: sections, depth and locale/query handling.
  expect(resolveToneNavDirection("/", "/system")).toBe("sibling");
  expect(resolveToneNavDirection("/system", "/")).toBe("sibling");
  expect(resolveToneNavDirection("/system", "/components/button")).toBe("sibling");
  expect(resolveToneNavDirection("/components", "/components/button")).toBe("forward");
  expect(resolveToneNavDirection("/components/button", "/components/button/icon")).toBe("forward");
  expect(resolveToneNavDirection("/components/button/icon", "/components/button")).toBe("back");
  expect(resolveToneNavDirection("/components/button/icon", "/components")).toBe("back");
  expect(resolveToneNavDirection("/components/button", "/components/select")).toBe("sibling");
  expect(resolveToneNavDirection("/components/button", "/system")).toBe("sibling");
  expect(resolveToneNavDirection("/en/components", "/en/components/button")).toBe("forward");
  expect(resolveToneNavDirection("/zh/components/button", "/zh/components")).toBe("back");
  expect(resolveToneNavDirection("/docs", "/en/docs/a")).toBe("forward");
  expect(resolveToneNavDirection("/en/components/a", "/components/b")).toBe("sibling");
  expect(resolveToneNavDirection("/docs/a?x=1", "/docs/a/b#y")).toBe("forward");
  expect(resolveToneNavDirection("/Docs/a", "/docs/a/b")).toBe("sibling");

  // Resolvers and locale direction.
  expect(resolvePageTransitionKind(undefined)).toBe("sibling");
  expect(resolvePageTransitionKind("forward")).toBe("forward");
  expect(resolvePageTransitionKind("back")).toBe("back");
  expect(resolvePageTransitionKind("fade")).toBe("fade");
  expect(resolvePageTransitionKind("none")).toBe("none");
  expect(resolvePageTransitionKind("bogus")).toBe("sibling");
  expect(resolvePageTransitionMode(undefined)).toBe("enter");
  expect(resolvePageTransitionMode("presence")).toBe("presence");
  expect(resolvePageTransitionMode("bogus")).toBe("enter");
  expect(resolvePageTransitionDirection(undefined)).toBe("ltr");
  expect(resolvePageTransitionDirection("en")).toBe("ltr");
  expect(resolvePageTransitionDirection("ar")).toBe("rtl");
  expect(resolvePageTransitionDirection("he-IL")).toBe("rtl");
  expect(resolvePageTransitionDirection("fa")).toBe("rtl");

  // Travel and exit offsets per kind, direction, locale and motion state.
  expect(resolvePageTransitionTravel("sibling", {}, "en")).toBe(0);
  expect(resolvePageTransitionTravel("fade", {}, "en")).toBe(0);
  expect(resolvePageTransitionTravel("none", {}, "en")).toBe(0);
  expect(resolvePageTransitionTravel("forward", {}, "en")).toBe(14);
  expect(resolvePageTransitionTravel("forward", {}, "ar")).toBe(-14);
  expect(resolvePageTransitionTravel("back", {}, "en")).toBe(-14);
  expect(resolvePageTransitionTravel("back", {}, "ar")).toBe(14);
  expect(resolvePageTransitionTravel("forward", { reduced: true }, "en")).toBe(0);
  expect(resolvePageTransitionTravel("forward", { instant: true }, "en")).toBe(0);
  expect(resolvePageTransitionExit("sibling", {}, "en")).toBe(0);
  expect(resolvePageTransitionExit("fade", {}, "en")).toBe(0);
  expect(resolvePageTransitionExit("none", {}, "en")).toBe(0);
  expect(resolvePageTransitionExit("forward", {}, "en")).toBe(-6);
  expect(resolvePageTransitionExit("forward", {}, "ar")).toBe(6);
  expect(resolvePageTransitionExit("back", {}, "en")).toBe(10);
  expect(resolvePageTransitionExit("back", {}, "ar")).toBe(-10);
  expect(resolvePageTransitionExit("forward", { reduced: true }, "en")).toBe(0);
  expect(resolvePageTransitionExit("forward", { instant: true }, "en")).toBe(0);

  // Full forward spec: 14pt enter over 180ms out curve, -6pt exit over 120ms exit curve.
  const forward = resolvePageTransitionMotion("forward", {}, "en");
  expect(forward.kind).toBe("forward");
  expect(forward.cut).toBe(false);
  expect(forward.reduced).toBe(false);
  expect(forward.instant).toBe(false);
  expect(forward.enterFromOpacity).toBe(0);
  expect(forward.enterFromX).toBe(14);
  expect(forward.enterToOpacity).toBe(1);
  expect(forward.enterToX).toBe(0);
  expect(forward.exitToOpacity).toBe(0);
  expect(forward.exitToX).toBe(-6);
  expect(forward.enterMs).toBe(180);
  expect(forward.exitMs).toBe(120);
  expect(forward.enterEasing).toEqual([0.23, 1, 0.32, 1]);
  expect(forward.exitEasing).toEqual([0.4, 0, 1, 1]);
  const backRtl = resolvePageTransitionMotion("back", {}, "ar");
  expect(backRtl.enterFromX).toBe(14);
  expect(backRtl.exitToX).toBe(-10);
  const sibling = resolvePageTransitionMotion("sibling", {}, "en");
  expect(sibling.cut).toBe(false);
  expect(sibling.enterFromX).toBe(0);
  expect(sibling.exitToX).toBe(0);
  expect(sibling.enterMs).toBe(180);
  expect(sibling.exitMs).toBe(120);
  expect(sibling.enterEasing).toEqual([0.23, 1, 0.32, 1]);
  expect(sibling.exitEasing).toEqual([0.4, 0, 1, 1]);
  const fade = resolvePageTransitionMotion("fade", {}, "en");
  expect(fade.enterFromX).toBe(0);
  expect(fade.exitToX).toBe(0);

  // Reduced motion: opacity-only 120ms fades on the out curve both ways.
  const reduced = resolvePageTransitionMotion("forward", { reduced: true }, "en");
  expect(reduced.cut).toBe(false);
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
  expect(reduced.enterEasing).toEqual([0.23, 1, 0.32, 1]);
  expect(reduced.exitEasing).toEqual([0.23, 1, 0.32, 1]);

  // Instant motion and kind "none" cut with no animation.
  const instant = resolvePageTransitionMotion("forward", { instant: true }, "en");
  expect(instant.cut).toBe(true);
  expect(instant.instant).toBe(true);
  expect(instant.reduced).toBe(true);
  expect(instant.enterFromOpacity).toBe(1);
  expect(instant.enterFromX).toBe(0);
  expect(instant.enterToOpacity).toBe(1);
  expect(instant.enterToX).toBe(0);
  expect(instant.exitToOpacity).toBe(0);
  expect(instant.exitToX).toBe(0);
  expect(instant.enterMs).toBe(0);
  expect(instant.exitMs).toBe(0);
  const none = resolvePageTransitionMotion("none", {}, "en");
  expect(none.cut).toBe(true);
  expect(none.instant).toBe(false);
  expect(none.reduced).toBe(false);
  expect(none.enterFromOpacity).toBe(1);
  expect(none.enterFromX).toBe(0);
  expect(none.exitToX).toBe(0);
  expect(none.enterMs).toBe(0);
  expect(none.exitMs).toBe(0);
  // Returned easing arrays are copies.
  expect(forward.enterEasing).not.toBe(PAGE_TRANSITION_ENTER_EASING);
  expect(forward.exitEasing).not.toBe(PAGE_TRANSITION_EXIT_EASING);
  expect(reduced.enterEasing).not.toBe(PAGE_TRANSITION_REDUCED_EASING);

  // startToneViewTransition: NSH has no browser View Transitions → synchronous update, null handle.
  let calls = 0;
  expect(startToneViewTransition(() => { calls++; })).toBe(null);
  expect(calls).toBe(1);
  expect(startToneViewTransition(() => { calls++; }, { kind: "forward", types: ["forward"] })).toBe(null);
  expect(calls).toBe(2);
  expect(startToneViewTransition(() => { calls++; }, { kind: "none" })).toBe(null);
  expect(calls).toBe(3);
  let asyncDone = false;
  const pending = Promise.resolve().then(() => {
    asyncDone = true;
  });
  expect(startToneViewTransition(() => pending)).toBe(null);
  expect(asyncDone).toBe(false);
  await pending;
  expect(asyncDone).toBe(true);
});

test("TonePageTransition renders keyed pages with enter/presence/none/reduced/instant modes and the transition hook", async () => {
  const app = await boot();

  // First render is settled for every panel, with the root filling the parent width at content height.
  expect(app.texts("id:pt-log")[0]).toBe("enter:a kind:sibling count:0");
  expect(app.texts("id:pt-presence-log")[0]).toBe("presence:a kind:sibling mode:presence");
  expect(app.texts("id:pt-none-log")[0]).toBe("none:a");
  expect(app.texts("id:pt-reduced-log")[0]).toBe("reduced:a");
  expect(app.texts("id:pt-pred-log")[0]).toBe("pred:a");
  expect(app.texts("id:pt-instant-log")[0]).toBe("instant:a");
  expect(app.layout("id:pt-enter")!.width).toBe(360);
  expect(app.layout("id:pt-enter")!.height).toBe(100);
  expect(app.layout("id:pt-presence")!.height).toBe(110);
  expect(app.layout("id:pt-none")!.height).toBe(90);
  expect(app.layout("id:pt-reduced")!.height).toBe(84);
  expect(app.layout("id:pt-presence-reduced")!.height).toBe(76);
  expect(app.layout("id:pt-instant")!.height).toBe(80);
  expect(app.texts("id:pt-enter-a-title")[0]).toBe("Enter A");
  expect(app.texts("id:pt-enter-a-count")[0]).toBe("count 0");
  expect(app.shows("id:pt-presence-a")).toBe(true);
  expect(app.shows("id:pt-none-a")).toBe(true);
  expect(app.shows("id:pt-reduced-a")).toBe(true);
  expect(app.shows("id:pt-pred-a")).toBe(true);
  expect(app.shows("id:pt-instant-a")).toBe(true);

  // useToneViewTransition: unsupported on NSH, reduced flag follows the ambient scope, start runs update once.
  expect(app.texts("id:vt-normal-log")[0]).toBe("none:0");
  expect(app.texts("id:vt-normal-info")[0]).toBe("supported:false reduced:false");
  expect(app.texts("id:vt-reduced-info")[0]).toBe("supported:false reduced:true");
  await app.press("id:vt-normal-start");
  await app.waitFor("text:null:1", { timeout: 2000 });
  expect(app.texts("id:vt-normal-log")[0]).toBe("null:1");
  await app.press("id:vt-reduced-start");
  await app.waitUntil(() => app.texts("id:vt-reduced-log")[0] === "null:1", { timeout: 2000 });

  // Enter mode: signals inside mounted pages stay live; key changes swap content and follow the new height.
  await app.press("id:pt-inc");
  await app.waitUntil(() => app.texts("id:pt-log")[0] === "enter:a kind:sibling count:1", { timeout: 2000 });
  expect(app.texts("id:pt-enter-a-count")[0]).toBe("count 1");
  await app.press("id:pt-enter-next");
  await app.waitFor("text:enter:b kind:sibling count:1", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-enter-b") && !app.shows("id:pt-enter-a"), { timeout: 2000 });
  expect(app.texts("id:pt-enter-b-title")[0]).toBe("Enter B");
  expect(app.texts("id:pt-enter-b-count")[0]).toBe("count 1");
  expect(app.layout("id:pt-enter")!.height).toBe(70);
  await app.press("id:pt-inc");
  await app.waitUntil(() => app.texts("id:pt-enter-b-count")[0] === "count 2", { timeout: 2000 });
  await app.press("id:pt-enter-next");
  await app.waitFor("text:enter:c kind:sibling count:2", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-enter-c") && !app.shows("id:pt-enter-b"), { timeout: 2000 });
  expect(app.texts("id:pt-enter-c-title")[0]).toBe("Enter C");
  expect(app.layout("id:pt-enter")!.height).toBe(90);
  await app.press("id:pt-enter-next");
  await app.waitFor("text:enter:a kind:sibling count:2", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-enter-a") && !app.shows("id:pt-enter-c"), { timeout: 2000 });
  expect(app.layout("id:pt-enter")!.height).toBe(100);
  expect(app.texts("id:pt-enter-a-count")[0]).toBe("count 2");

  // Kind changes: forward, back, fade all keep swapping keyed pages (and heights).
  await app.press("id:pt-enter-kind");
  await app.waitUntil(() => app.texts("id:pt-log")[0] === "enter:a kind:forward count:2", { timeout: 2000 });
  await app.press("id:pt-enter-next");
  await app.waitFor("text:enter:b kind:forward count:2", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-enter-b") && !app.shows("id:pt-enter-a"), { timeout: 2000 });
  expect(app.layout("id:pt-enter")!.height).toBe(70);
  await app.press("id:pt-enter-kind");
  await app.waitUntil(() => app.texts("id:pt-log")[0] === "enter:b kind:back count:2", { timeout: 2000 });
  await app.press("id:pt-enter-next");
  await app.waitFor("text:enter:c kind:back count:2", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-enter-c") && !app.shows("id:pt-enter-b"), { timeout: 2000 });
  expect(app.layout("id:pt-enter")!.height).toBe(90);
  await app.press("id:pt-enter-kind");
  await app.waitUntil(() => app.texts("id:pt-log")[0] === "enter:c kind:fade count:2", { timeout: 2000 });
  await app.press("id:pt-enter-next");
  await app.waitFor("text:enter:a kind:fade count:2", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-enter-a") && !app.shows("id:pt-enter-c"), { timeout: 2000 });
  await app.press("id:pt-enter-kind");
  await app.waitUntil(() => app.texts("id:pt-log")[0] === "enter:a kind:sibling count:2", { timeout: 2000 });

  // Dark scheme: text tokens inside a mounted page follow the ambient theme even after remounts and kind changes.
  expect(app.spanStyle("id:pt-enter-a-title >> text:Enter A >> nth=0")!.color).toBe("#09090bff");
  await app.press("id:pt-toggle-scheme");
  await app.waitUntil(() => app.spanStyle("id:pt-enter-a-title >> text:Enter A >> nth=0")?.color === "#fafafaff", { timeout: 2000 });
  await app.press("id:pt-enter-next");
  await app.waitFor("text:enter:b kind:sibling count:2", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-enter-b") && !app.shows("id:pt-enter-a"), { timeout: 2000 });
  expect(app.spanStyle("id:pt-enter-b-title >> text:Enter B >> nth=0")!.color).toBe("#fafafaff");
  expect(app.layout("id:pt-enter")!.height).toBe(70);

  // Presence mode (wait): old page exits first, then the new page mounts and enters.
  await app.press("id:pt-presence-next");
  await app.waitFor("text:presence:b kind:sibling mode:presence", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-presence-b") && !app.shows("id:pt-presence-a"), { timeout: 2500 });
  expect(app.texts("id:pt-presence-b-title")[0]).toBe("Presence B");
  expect(app.layout("id:pt-presence")!.height).toBe(64);
  await app.press("id:pt-presence-next");
  await app.waitFor("text:presence:c kind:sibling mode:presence", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-presence-c") && !app.shows("id:pt-presence-b"), { timeout: 2500 });
  expect(app.layout("id:pt-presence")!.height).toBe(88);
  await app.press("id:pt-presence-kind");
  await app.waitUntil(() => app.texts("id:pt-presence-log")[0] === "presence:c kind:forward mode:presence", { timeout: 2000 });
  await app.press("id:pt-presence-next");
  await app.waitFor("text:presence:a kind:forward mode:presence", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-presence-a") && !app.shows("id:pt-presence-c"), { timeout: 2500 });
  expect(app.layout("id:pt-presence")!.height).toBe(110);
  // Switching the same panel to mode="enter" swaps immediately without waiting for an exit.
  await app.press("id:pt-presence-mode");
  await app.waitUntil(() => app.texts("id:pt-presence-log")[0] === "presence:a kind:forward mode:enter", { timeout: 2000 });
  await app.press("id:pt-presence-next");
  await app.waitFor("text:presence:b kind:forward mode:enter", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-presence-b") && !app.shows("id:pt-presence-a"), { timeout: 2000 });
  expect(app.layout("id:pt-presence")!.height).toBe(64);
  await app.press("id:pt-presence-mode");
  await app.press("id:pt-presence-next");
  await app.waitFor("text:presence:c kind:forward mode:presence", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-presence-c") && !app.shows("id:pt-presence-b"), { timeout: 2500 });

  // kind="none": plain container, content swaps and height follows.
  await app.press("id:pt-none-next");
  await app.waitFor("text:none:b", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-none-b") && !app.shows("id:pt-none-a"), { timeout: 2000 });
  expect(app.layout("id:pt-none")!.height).toBe(54);

  // Reduced scope: forward/back become opacity fades; both enter and presence modes swap cleanly.
  await app.press("id:pt-reduced-next");
  await app.waitFor("text:reduced:b", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-reduced-b") && !app.shows("id:pt-reduced-a"), { timeout: 2500 });
  expect(app.layout("id:pt-reduced")!.height).toBe(60);
  await app.press("id:pt-pred-next");
  await app.waitFor("text:pred:b", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-pred-b") && !app.shows("id:pt-pred-a"), { timeout: 2500 });
  expect(app.layout("id:pt-presence-reduced")!.height).toBe(44);

  // Instant scope: cut container — old page gone at once, new page shown at rest.
  await app.press("id:pt-instant-next");
  await app.waitFor("text:instant:b", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:pt-instant-b") && !app.shows("id:pt-instant-a"), { timeout: 2000 });
  expect(app.layout("id:pt-instant")!.height).toBe(50);
});
