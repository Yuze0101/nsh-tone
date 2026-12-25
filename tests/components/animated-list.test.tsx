import { expect, open, test } from "nsh/test";
import {
  ANIMATED_LIST_EXIT_EASING,
  ANIMATED_LIST_EXIT_MS,
  ANIMATED_LIST_GENTLE_SPRING,
  ANIMATED_LIST_OUT_EASING,
  ANIMATED_LIST_REDUCED_MS,
  ANIMATED_LIST_STAGGER_BASE_MS,
  ANIMATED_LIST_STAGGER_MAX_MS,
  ANIMATED_LIST_STAGGER_TIGHT_MS,
  resolveAnimatedListMotion,
  resolveAnimatedListItemKey,
  resolveAnimatedListItemLabel,
  resolveAnimatedListStaggerMs,
} from "nsh-tone";

test("animated-list constants, stagger, motion specs and key resolution are pure", () => {
  expect(ANIMATED_LIST_STAGGER_TIGHT_MS).toBe(25);
  expect(ANIMATED_LIST_STAGGER_BASE_MS).toBe(40);
  expect(ANIMATED_LIST_STAGGER_MAX_MS).toBe(160);
  expect(ANIMATED_LIST_EXIT_MS).toBe(110);
  expect(ANIMATED_LIST_REDUCED_MS).toBe(120);
  expect(ANIMATED_LIST_GENTLE_SPRING).toEqual({ stiffness: 320, damping: 34, mass: 1 });
  expect(ANIMATED_LIST_OUT_EASING).toEqual([0.23, 1, 0.32, 1]);
  expect(ANIMATED_LIST_EXIT_EASING).toEqual([0.4, 0, 1, 1]);

  // Bounded stagger: 40ms base, capped at 160ms; tight 25ms step; invalid inputs give 0.
  expect(resolveAnimatedListStaggerMs(0)).toBe(0);
  expect(resolveAnimatedListStaggerMs(-2)).toBe(0);
  expect(resolveAnimatedListStaggerMs(Number.NaN)).toBe(0);
  expect(resolveAnimatedListStaggerMs(0.5)).toBe(20);
  expect(resolveAnimatedListStaggerMs(1)).toBe(40);
  expect(resolveAnimatedListStaggerMs(2)).toBe(80);
  expect(resolveAnimatedListStaggerMs(3)).toBe(120);
  expect(resolveAnimatedListStaggerMs(4)).toBe(160);
  expect(resolveAnimatedListStaggerMs(5)).toBe(160);
  expect(resolveAnimatedListStaggerMs(100)).toBe(160);
  expect(resolveAnimatedListStaggerMs(1, 25, 160)).toBe(25);
  expect(resolveAnimatedListStaggerMs(6, 25, 160)).toBe(150);
  expect(resolveAnimatedListStaggerMs(7, 25, 160)).toBe(160);
  expect(resolveAnimatedListStaggerMs(3, 50, 100)).toBe(100);
  expect(resolveAnimatedListStaggerMs(3, 0, 160)).toBe(0);
  expect(resolveAnimatedListStaggerMs(3, 40, 0)).toBe(0);
  expect(resolveAnimatedListStaggerMs(3, Number.POSITIVE_INFINITY, 160)).toBe(0);

  // Full motion: opacity 0→1, y 6→0, scale 0.98→1 on the gentle spring; exit 110ms to y −4 / scale 0.98.
  const full = resolveAnimatedListMotion({}, 0);
  expect(full.reduced).toBe(false);
  expect(full.instant).toBe(false);
  expect(full.layout).toBe(true);
  expect(full.enterFrom).toEqual({ opacity: 0, translateY: 6, scale: 0.98 });
  expect(full.enterTo).toEqual({ opacity: 1, translateY: 0, scale: 1 });
  expect(full.exitTo).toEqual({ opacity: 0, translateY: -4, scale: 0.98 });
  expect(full.spring).toEqual({ stiffness: 320, damping: 34, mass: 1 });
  expect(full.enterMs).toBe(0);
  expect(full.exitMs).toBe(110);
  expect(full.enterDelayMs).toBe(0);
  expect(full.enterEasing).toEqual([0.23, 1, 0.32, 1]);
  expect(full.exitEasing).toEqual([0.4, 0, 1, 1]);
  expect(resolveAnimatedListMotion({ reduced: false, instant: false }, 2).enterDelayMs).toBe(80);
  expect(resolveAnimatedListMotion({}, 10).enterDelayMs).toBe(160);
  expect(resolveAnimatedListMotion({}, -1).enterDelayMs).toBe(0);

  // Reduced motion: 120ms opacity-only fades on the out curve, no spring, no travel/scale, no layout, no delay.
  const reduced = resolveAnimatedListMotion({ reduced: true }, 3);
  expect(reduced.reduced).toBe(true);
  expect(reduced.instant).toBe(false);
  expect(reduced.layout).toBe(false);
  expect(reduced.enterFrom).toEqual({ opacity: 0, translateY: 0, scale: 1 });
  expect(reduced.enterTo).toEqual({ opacity: 1, translateY: 0, scale: 1 });
  expect(reduced.exitTo).toEqual({ opacity: 0, translateY: 0, scale: 1 });
  expect(reduced.spring).toBeUndefined();
  expect(reduced.enterMs).toBe(120);
  expect(reduced.exitMs).toBe(120);
  expect(reduced.enterDelayMs).toBe(0);
  expect(reduced.enterEasing).toEqual([0.23, 1, 0.32, 1]);
  expect(reduced.exitEasing).toEqual([0.23, 1, 0.32, 1]);

  // Instant: rest values, 0ms, no spring, no layout; reduced flag mirrors Tone's resolved mode.
  const instant = resolveAnimatedListMotion({ reduced: true, instant: true }, 2);
  expect(instant.reduced).toBe(true);
  expect(instant.instant).toBe(true);
  expect(instant.layout).toBe(false);
  expect(instant.enterFrom).toEqual({ opacity: 1, translateY: 0, scale: 1 });
  expect(instant.enterTo).toEqual({ opacity: 1, translateY: 0, scale: 1 });
  expect(instant.exitTo).toEqual({ opacity: 1, translateY: 0, scale: 1 });
  expect(instant.spring).toBeUndefined();
  expect(instant.enterMs).toBe(0);
  expect(instant.exitMs).toBe(0);
  expect(instant.enterDelayMs).toBe(0);

  // Key resolution: keyOf typed by value, primitives by value, objects by identity, null distinct.
  const a = { id: 1 };
  const b = { id: 1 };
  expect(resolveAnimatedListItemKey({ id: 7 }, 0, (item) => item.id)).toBe("number:7");
  expect(resolveAnimatedListItemKey({ id: "7" }, 0, (item) => item.id)).toBe("string:7");
  expect(resolveAnimatedListItemKey({ id: 7 }, 5, (item) => item.id)).toBe("number:7");
  expect(resolveAnimatedListItemKey("x", 0)).toBe("string:x");
  expect(resolveAnimatedListItemKey("x", 9)).toBe("string:x");
  expect(resolveAnimatedListItemKey(1, 0)).toBe("number:1");
  expect(resolveAnimatedListItemKey(true, 0)).toBe("boolean:true");
  expect(resolveAnimatedListItemKey(null, 0)).toBe("null");
  expect(resolveAnimatedListItemKey(a, 0)).toBe(resolveAnimatedListItemKey(a, 4));
  expect(resolveAnimatedListItemKey(a, 0)).not.toBe(resolveAnimatedListItemKey(b, 0));
  expect(resolveAnimatedListItemLabel({ id: "alpha" }, 2, (item) => item.id)).toBe("alpha");
  expect(resolveAnimatedListItemLabel("x", 3)).toBe("x");
  expect(resolveAnimatedListItemLabel(a, 3)).toBe("3");
});

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/animated-list.tsx", {
    colorScheme,
    width: 680,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("text:Animated list fixtures", { timeout: 3000 });
  return app;
}

test("ToneAnimatedList animates enter/exit with popLayout, stagger, scopes and static items", async () => {
  const app = await boot();
  const y = (id: string) => app.layout(`id:${id}`)?.y;
  const h = (id: string) => app.layout(`id:${id}`)?.height;

  // Initial rows appear settled (initial={false}): two 44pt rows with a 6pt gap.
  expect(app.shows("id:al-basic-item-alpha")).toBe(true);
  expect(app.shows("id:al-basic-item-beta")).toBe(true);
  expect(app.texts("id:al-basic-label-alpha")[0]).toBe("alpha.tsx");
  expect(app.texts("id:al-basic-label-beta")[0]).toBe("beta.tsx");
  expect(app.texts("id:al-basic-meta-alpha")[0]).toBe("8.6 KB · count 0");
  expect(h("al-basic-item-alpha")).toBe(44);
  expect(h("al-basic-item-beta")).toBe(44);
  const baseY = y("al-basic-item-alpha")!;
  expect(y("al-basic-item-beta")).toBe(baseY + 50);
  expect(h("al-basic")! >= 94).toBe(true);

  // Insert at the top: the new row enters and siblings glide down one row pitch.
  await app.press("id:al-add-top");
  await app.waitFor("text:gamma-1.tsx", { timeout: 2000 });
  await app.waitUntil(
    () =>
      y("al-basic-item-gamma-1") === baseY &&
      y("al-basic-item-alpha") === baseY + 50 &&
      y("al-basic-item-beta") === baseY + 100,
    { timeout: 2000 },
  );
  expect(app.texts("id:al-basic-meta-gamma-1")[0]).toBe("3.8 KB · count 0");
  expect(app.shows("id:al-basic-content-gamma-1")).toBe(true);

  // Signals read inside row content stay live across rows and later data updates.
  await app.press("id:al-inc");
  await app.waitUntil(
    () =>
      app.texts("id:al-basic-meta-gamma-1")[0] === "3.8 KB · count 1" &&
      app.texts("id:al-basic-meta-alpha")[0] === "8.6 KB · count 1" &&
      app.texts("id:al-basic-meta-beta")[0] === "7.4 KB · count 1",
    { timeout: 2000 },
  );
  await app.press("id:al-update-alpha");
  await app.waitUntil(() => app.texts("id:al-basic-label-alpha")[0] === "alpha-v2.tsx", { timeout: 2000 });
  expect(app.texts("id:al-basic-meta-alpha")[0]).toBe("9.1 KB · count 1");
  expect(app.shows("id:al-basic-item-alpha")).toBe(true);

  // Row-internal remove: alpha pops out of layout (still mounted while exiting),
  // beta closes the gap, alpha unmounts after its 110ms exit.
  await app.press("id:al-basic-remove-alpha");
  await app.waitUntil(() => !app.layout("id:al-basic-item-alpha"), { timeout: 2000 });
  await app.waitUntil(
    () =>
      y("al-basic-item-gamma-1") === baseY &&
      y("al-basic-item-beta") === baseY + 50 &&
      h("al-basic-item-beta") === 44,
    { timeout: 2000 },
  );

  // Reordering moves kept rows through layout animation without recreating them.
  await app.press("id:al-reorder");
  await app.waitUntil(
    () =>
      y("al-basic-item-beta") === baseY &&
      y("al-basic-item-gamma-1") === baseY + 50,
    { timeout: 2000 },
  );
  expect(app.texts("id:al-basic-label-beta")[0]).toBe("beta.tsx");

  // Remove beta via the external button; its row exits while gamma-1 settles to the top.
  await app.press("id:al-remove-beta");
  try {
    await app.waitUntil(() => !app.layout("id:al-basic-item-beta"), { timeout: 2000 });
  } catch {
    throw new Error("DBG beta " + JSON.stringify({ layout: app.layout("id:al-basic-item-beta"), shows: app.shows("id:al-basic-item-beta") }));
  }
  try {
    await app.waitUntil(() => y("al-basic-item-gamma-1") === baseY, { timeout: 2000 });
  } catch {
    throw new Error("DBG gamma " + JSON.stringify({ y: y("al-basic-item-gamma-1"), baseY, layout: app.layout("id:al-basic-item-gamma-1") }));
  }

  // Tokens inside captured row content follow the ambient color scheme, including new rows.
  expect(
    app.spanStyle("id:al-basic-label-gamma-1 >> text:gamma-1.tsx >> nth=0")!.color,
  ).toBe("#09090bff");
  await app.press("id:al-toggle-scheme");
  await app.waitUntil(
    () => app.spanStyle("id:al-basic-label-gamma-1 >> text:gamma-1.tsx >> nth=0")?.color === "#fafafaff",
    { timeout: 2000 },
  );
  await app.press("id:al-add-top");
  await app.waitFor("text:gamma-2.tsx", { timeout: 2000 });
  await app.waitUntil(
    () => app.spanStyle("id:al-basic-label-gamma-2 >> text:gamma-2.tsx >> nth=0")?.color === "#fafafaff",
    { timeout: 2000 },
  );

  // Stagger: inserting two rows at once keeps order and settles their staggered entrances.
  expect(app.shows("id:al-stagger-item-s1")).toBe(true);
  const stagY = y("al-stagger-item-s1")!;
  await app.press("id:al-stagger-add");
  await app.waitFor("text:stagger-2", { timeout: 2000 });
  await app.waitUntil(
    () =>
      app.texts("id:al-stagger-label-s2")[0] === "stagger-2" &&
      app.texts("id:al-stagger-label-s3")[0] === "stagger-3" &&
      y("al-stagger-item-s2") === stagY &&
      y("al-stagger-item-s3") === stagY + 42 &&
      y("al-stagger-item-s1") === stagY + 84,
    { timeout: 2000 },
  );

  // Reduced motion scope: exiting rows remain for the 120ms fade, then leave; new rows fade in.
  const redY = y("al-reduced-item-r1")!;
  expect(y("al-reduced-item-r2")).toBe(redY + 42);
  await app.press("id:al-reduced-remove");
  await app.waitUntil(() => !app.layout("id:al-reduced-item-r1"), { timeout: 2000 });
  await app.waitUntil(() => y("al-reduced-item-r2") === redY, { timeout: 2000 });
  await app.press("id:al-reduced-add");
  await app.waitFor("text:reduced-3", { timeout: 2000 });
  await app.waitUntil(
    () =>
      y("al-reduced-item-r3") === redY &&
      y("al-reduced-item-r2") === redY + 42 &&
      app.texts("id:al-reduced-label-r3")[0] === "reduced-3",
    { timeout: 2000 },
  );

  // Instant scope: removal drops the row at once, the sibling jumps to the top, insertion mounts at rest.
  const instY = y("al-instant-item-i1")!;
  expect(y("al-instant-item-i2")).toBe(instY + 42);
  await app.press("id:al-instant-remove");
  await app.waitUntil(
    () => !app.layout("id:al-instant-item-i1") && y("al-instant-item-i2") === instY,
    { timeout: 2000 },
  );
  expect(h("al-instant-item-i2")).toBe(36);
  await app.press("id:al-instant-add");
  await app.waitFor("text:instant-3", { timeout: 2000 });
  await app.waitUntil(
    () =>
      y("al-instant-item-i3") === instY &&
      y("al-instant-item-i2") === instY + 42 &&
      app.texts("id:al-instant-label-i3")[0] === "instant-3",
    { timeout: 2000 },
  );

  // Static children mode: first wave is settled, later mounts appear, removals are immediate.
  expect(app.shows("id:al-static-item-st1")).toBe(true);
  expect(app.shows("id:al-static-item-st2")).toBe(true);
  expect(h("al-static-item-st1")).toBe(36);
  const statY = y("al-static-item-st1")!;
  expect(y("al-static-item-st2")).toBe(statY + 42);
  await app.press("id:al-static-add");
  await app.waitFor("text:static-0", { timeout: 2000 });
  await app.waitUntil(
    () =>
      app.shows("id:al-static-item-st0") &&
      y("al-static-item-st0") === statY &&
      y("al-static-item-st1") === statY + 42 &&
      y("al-static-item-st2") === statY + 84,
    { timeout: 2000 },
  );
  await app.press("id:al-static-remove");
  await app.waitUntil(() => !app.shows("id:al-static-item-st2"), { timeout: 2000 });
  await app.waitUntil(
    () =>
      y("al-static-item-st0") === statY &&
      y("al-static-item-st1") === statY + 42 &&
      app.texts("id:al-static-label-st1")[0] === "static-1",
    { timeout: 2000 },
  );

  // Standalone ToneAnimatedItem (outside a list) enters on mount, accepts layoutId and staggerIndex.
  expect(app.shows("id:al-solo")).toBe(false);
  await app.press("id:al-solo-toggle");
  await app.waitFor("text:Standalone item", { timeout: 2000 });
  expect(app.shows("id:al-solo")).toBe(true);
  expect(h("al-solo")).toBe(40);
  expect(app.texts("id:al-solo-label")[0]).toBe("Standalone item");
  await app.press("id:al-solo-toggle");
  await app.waitUntil(() => !app.shows("id:al-solo"), { timeout: 2000 });
});
