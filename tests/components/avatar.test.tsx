import { expect, open, test } from "nsh/test";
import {
  avatarSizeSpec,
  extractToneAvatarInitials,
  hashToneAvatarSeed,
  mixToneColor,
  resolveAvatarGroupOverflow,
  resolveAvatarGroupSize,
  resolveAvatarSeed,
  resolveAvatarShape,
  resolveAvatarSize,
  resolveAvatarStatus,
  resolveAvatarStatusLabel,
  resolveToneAvatarOrb,
  TONE_AVATAR_GROUP_OVERLAP,
  TONE_AVATAR_METRICS,
  TONE_AVATAR_ORBS,
  TONE_AVATAR_STATUS_RING,
  TONE_AVATAR_STATUS_TOKENS,
  toneColor,
} from "nsh-tone";

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/avatar.tsx", {
    colorScheme,
    width: 800,
    height: 620,
    platform: "linux",
  });
  await app.waitFor("text:Avatar fixtures", { timeout: 3000 });
  return app;
}

test("avatar pure helpers resolve sizes, seeds, orbs, initials, labels and groups", () => {
  expect(TONE_AVATAR_ORBS).toHaveLength(8);
  expect(TONE_AVATAR_METRICS.xs).toEqual({
    key: "xs",
    box: 24,
    fontSizeKey: "xs",
    dot: 6,
    dotInset: 0,
    squircleRadiusKey: "sm",
  });
  expect(TONE_AVATAR_METRICS.sm.box).toBe(28);
  expect(TONE_AVATAR_METRICS.md.box).toBe(32);
  expect(TONE_AVATAR_METRICS.lg.box).toBe(40);
  expect(TONE_AVATAR_METRICS.xl).toEqual({
    key: "xl",
    box: 48,
    fontSizeKey: "base",
    dot: 12,
    dotInset: 2,
    squircleRadiusKey: "xl",
  });
  expect(TONE_AVATAR_GROUP_OVERLAP).toBe(6);
  expect(TONE_AVATAR_STATUS_RING).toBe(1.5);
  expect(TONE_AVATAR_STATUS_TOKENS).toEqual({
    online: "tone-success",
    busy: "tone-danger",
    away: "tone-warning",
    offline: "tone-ink-faint",
  });

  expect(resolveAvatarSize(undefined)).toBe("md");
  expect(resolveAvatarSize("xs")).toBe("xs");
  expect(resolveAvatarSize("xl")).toBe("xl");
  expect(resolveAvatarSize("huge")).toBe("md");
  expect(avatarSizeSpec("lg").box).toBe(40);
  expect(avatarSizeSpec("bogus").key).toBe("md");
  expect(resolveAvatarShape(undefined)).toBe("circle");
  expect(resolveAvatarShape("squircle")).toBe("squircle");
  expect(resolveAvatarShape("rounded")).toBe("circle");
  expect(resolveAvatarStatus("busy")).toBe("busy");
  expect(resolveAvatarStatus("sleeping")).toBeUndefined();
  expect(resolveAvatarStatus(undefined)).toBeUndefined();
  expect(resolveAvatarGroupSize(undefined)).toBe("sm");
  expect(resolveAvatarGroupSize("lg")).toBe("lg");
  expect(resolveAvatarGroupSize("xl")).toBe("sm");

  // Seed normalization + FNV-1a hash
  expect(resolveAvatarSeed(undefined, "  Alex Chen ")).toBe("alex chen");
  expect(resolveAvatarSeed(" Orbit ", "Alex Chen")).toBe("orbit");
  expect(hashToneAvatarSeed("alex chen")).toBe(hashToneAvatarSeed("alex chen"));
  expect(hashToneAvatarSeed("alex chen")).not.toBe(hashToneAvatarSeed("maya lin"));
  expect(hashToneAvatarSeed("")).toBe(2166136261);

  // Deterministic orb resolution (empty falls back to "tone")
  const orb = resolveToneAvatarOrb("Orbit");
  expect(orb).toEqual(resolveToneAvatarOrb("orbit"));
  expect(orb.orbIndex).toBeGreaterThanOrEqual(0);
  expect(orb.orbIndex).toBeLessThan(8);
  expect(orb.hueToken).toBe(TONE_AVATAR_ORBS[orb.orbIndex]!.hueToken);
  expect(orb.accentToken).toBe(TONE_AVATAR_ORBS[orb.orbIndex]!.accentToken);
  expect(orb.cx1).toBeGreaterThanOrEqual(22);
  expect(orb.cx1).toBeLessThan(40);
  expect(orb.cy1).toBeGreaterThanOrEqual(20);
  expect(orb.cy1).toBeLessThan(38);
  expect(orb.cx2).toBeGreaterThanOrEqual(68);
  expect(orb.cx2).toBeLessThan(84);
  expect(orb.cy2).toBeGreaterThanOrEqual(66);
  expect(orb.cy2).toBeLessThan(84);
  expect(resolveToneAvatarOrb("")).toEqual(resolveToneAvatarOrb("tone"));
  expect(resolveToneAvatarOrb("   ")).toEqual(resolveToneAvatarOrb("tone"));
  expect(resolveToneAvatarOrb("alex chen").orbIndex).not.toBe(resolveToneAvatarOrb("maya lin").orbIndex);

  // Initials: Latin compact/full, camel caps, CJK compact/full, empty
  expect(extractToneAvatarInitials("Alex Chen", false)).toBe("AC");
  expect(extractToneAvatarInitials("Alex Chen", true)).toBe("A");
  expect(extractToneAvatarInitials("Ada Lovelace", false)).toBe("AL");
  expect(extractToneAvatarInitials("huacnlee", false)).toBe("HU");
  expect(extractToneAvatarInitials("ToneUI", false)).toBe("TU");
  expect(extractToneAvatarInitials("mary-jane_watson", false)).toBe("MW");
  expect(extractToneAvatarInitials("沈清音", false)).toBe("清音");
  expect(extractToneAvatarInitials("沈清音", true)).toBe("音");
  expect(extractToneAvatarInitials("周明远", false)).toBe("明远");
  expect(extractToneAvatarInitials("许清", false)).toBe("许清");
  expect(extractToneAvatarInitials("  ", false)).toBe("");
  expect(extractToneAvatarInitials("  ", true)).toBe("");

  // Status labels across locales; override wins; base zh-TW falls back
  expect(resolveAvatarStatusLabel("online", "en")).toBe("Online");
  expect(resolveAvatarStatusLabel("online", "zh")).toBe("在线");
  expect(resolveAvatarStatusLabel("busy", "zh-CN")).toBe("忙碌");
  expect(resolveAvatarStatusLabel("away", "zh_TW")).toBe("離開");
  expect(resolveAvatarStatusLabel("offline", "ja")).toBe("オフライン");
  expect(resolveAvatarStatusLabel("busy", "ko")).toBe("바쁨");
  expect(resolveAvatarStatusLabel("away", "fr")).toBe("Absent");
  expect(resolveAvatarStatusLabel("online", "de")).toBe("Online");
  expect(resolveAvatarStatusLabel("offline", "es")).toBe("Desconectado");
  expect(resolveAvatarStatusLabel("busy", "pt")).toBe("Ocupado");
  expect(resolveAvatarStatusLabel("away", "ar")).toBe("غير متواجد");
  expect(resolveAvatarStatusLabel("online", "xx")).toBe("Online");
  expect(resolveAvatarStatusLabel("online", undefined)).toBe("Online");
  expect(resolveAvatarStatusLabel("online", "zh", "Available")).toBe("Available");
  expect(resolveAvatarStatusLabel("online", "zh", "")).toBe("在线");

  // Group overflow
  expect(resolveAvatarGroupOverflow(6, 4)).toEqual({ shown: 4, extra: 2 });
  expect(resolveAvatarGroupOverflow(3)).toEqual({ shown: 3, extra: 0 });
  expect(resolveAvatarGroupOverflow(3, 10)).toEqual({ shown: 3, extra: 0 });
  expect(resolveAvatarGroupOverflow(5, 0)).toEqual({ shown: 0, extra: 5 });
  expect(resolveAvatarGroupOverflow(5, -2)).toEqual({ shown: 0, extra: 5 });
  expect(resolveAvatarGroupOverflow(5, 2.9)).toEqual({ shown: 2, extra: 3 });
  expect(resolveAvatarGroupOverflow(5, Number.NaN)).toEqual({ shown: 4, extra: 1 });
  expect(resolveAvatarGroupOverflow(0)).toEqual({ shown: 0, extra: 0 });

  // Color mixing: opaque hex, alpha blend, invalid passthrough
  expect(mixToneColor("#000000ff", "#ffffffff", 0.42)).toBe("#6b6b6b");
  expect(mixToneColor("#000000", "#ffffff", 0)).toBe("#000000");
  expect(mixToneColor("#000000", "#ffffff", 1)).toBe("#ffffff");
  expect(mixToneColor("#00000080", "#ffffff80", 0.5)).toBe("rgba(128, 128, 128, 0.502)");
  expect(mixToneColor("not-a-color", "#123456", 0.5)).toBe("#123456");
});

test("ToneAvatar renders sizes, initials, shapes and ambient orb fallback", async () => {
  const app = await boot();

  // Every orb palette token resolves in the active theme (no transparent fallbacks).
  for (const orb of TONE_AVATAR_ORBS) {
    expect(toneColor(orb.hueToken)).not.toBe("#00000000");
    expect(toneColor(orb.accentToken)).not.toBe("#00000000");
  }

  // Five sizes: 24 / 28 / 32 / 40 / 48pt root + frame boxes.
  expect(app.layout("id:av-xs")).toMatchObject({ width: 24, height: 24 });
  expect(app.layout("id:av-sm")).toMatchObject({ width: 28, height: 28 });
  expect(app.layout("id:av-md")).toMatchObject({ width: 32, height: 32 });
  expect(app.layout("id:av-lg")).toMatchObject({ width: 40, height: 40 });
  expect(app.layout("id:av-xl")).toMatchObject({ width: 48, height: 48 });
  expect(app.layout("id:av-md-box")).toMatchObject({ width: 32, height: 32 });

  // Initials: compact for xs/sm, full for md, explicit compact for md
  expect(app.texts("id:av-xs-initials")[0]).toBe("A");
  expect(app.texts("id:av-sm-initials")[0]).toBe("A");
  expect(app.texts("id:av-md-initials")[0]).toBe("AC");
  expect(app.texts("id:av-compact-initials")[0]).toBe("A");
  expect(app.texts("id:av-cjk-initials")[0]).toBe("清音");
  expect(app.texts("id:av-cjk-compact-initials")[0]).toBe("音");
  expect(app.texts("id:av-ada-initials")[0]).toBe("AL");
  expect(app.texts("id:av-single-initials")[0]).toBe("HU");
  expect(app.texts("id:av-camel-initials")[0]).toBe("TU");

  // Initials typography: 12 / 12 / 13 / 14 / 15pt at 500 weight
  expect(app.spanStyle("id:av-xs-initials >> text:A")).toMatchObject({ fontSize: 12, fontWeight: 500 });
  expect(app.spanStyle("id:av-sm-initials >> text:A")).toMatchObject({ fontSize: 12, fontWeight: 500 });
  expect(app.spanStyle("id:av-md-initials >> text:AC")).toMatchObject({ fontSize: 13, fontWeight: 500 });
  expect(app.spanStyle("id:av-lg-initials >> text:AC")).toMatchObject({ fontSize: 14, fontWeight: 500 });
  expect(app.spanStyle("id:av-xl-initials >> text:AC")).toMatchObject({ fontSize: 15, fontWeight: 500 });

  // Circles use half the box; squircles use the scoped radius axis (6 / 10 / 16 / 22)
  expect(app.viewStyle("id:av-md-box")!.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.viewStyle("id:av-squircle-box")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.viewStyle("id:av-squircle-lg-box")!.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.viewStyle("id:av-squircle-xl-box")!.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(app.viewStyle("id:av-md-box")!.borderWidths).toEqual([1, 1, 1, 1]);

  // Orbit palette is deterministic per seed and shared across names with the same seed
  expect(app.viewStyle("id:av-seed-a-box")!.backgroundColor).toBe(
    app.viewStyle("id:av-seed-b-box")!.backgroundColor
  );
  expect(app.viewStyle("id:av-seed-a-box")!.backgroundColor).toBe(
    app.viewStyle("id:av-seed-c-box")!.backgroundColor
  );
  expect(app.spanStyle("id:av-seed-a-initials >> text:AC")!.color).toBe(
    app.spanStyle("id:av-seed-b-initials >> text:ML")!.color
  );
  expect(app.spanStyle("id:av-seed-a-initials >> text:AC")!.color).not.toBe(
    app.spanStyle("id:av-md-initials >> text:AC")!.color
  );

  // showInitials false paints the orbit disc (two radial gradients, ring, dot)
  expect(app.shows("id:av-no-initials-initials")).toBe(false);
  expect(app.shows("id:av-no-initials-ambient")).toBe(true);
  expect(app.viewStyle("id:av-no-initials-ambient")!.backgroundColor).toBeUndefined();
  expect(app.layout("id:av-no-initials-ambient")).toMatchObject({ width: 32, height: 32 });
  expect(app.viewStyle("id:av-no-initials-ambient-ring")!.borderWidths).toEqual([1, 1, 1, 1]);
  expect(app.viewStyle("id:av-no-initials-ambient-ring")!.borderColors![0]).toMatch(/^#/);
  expect(app.viewStyle("id:av-no-initials-ambient-dot")!.backgroundColor).toMatch(/^#[0-9a-f]{8}$/);
  expect(app.layout("id:av-no-initials-ambient-ring")).toMatchObject({ width: 19, height: 19 });
  expect(app.layout("id:av-no-initials-ambient-dot")!.width).toBeGreaterThan(2);
  expect(app.shows("id:av-empty-initials")).toBe(false);
  expect(app.shows("id:av-empty-ambient")).toBe(true);

  // Root accessibility: role image, name label
  expect(app.accessibility("id:av-md")).toMatchObject({ role: "image", label: "Alex Chen" });
  expect(app.accessibility("id:av-aria")).toMatchObject({ role: "image", label: "Aria lead" });
  expect(app.accessibility("id:av-aria-tw")).toMatchObject({ role: "image", label: "TW lead" });
  expect(app.accessibility("id:av-label-override")).toMatchObject({ role: "image", label: "Team lead" });
});

test("ToneAvatar presence dots, localized labels, photos and group stack", async () => {
  const app = await boot();

  // Presence dots: sizes, colors, labels
  expect(app.layout("id:av-status-xs-status")).toMatchObject({ width: 6, height: 6 });
  expect(app.layout("id:av-status-sm-status")).toMatchObject({ width: 8, height: 8 });
  expect(app.layout("id:av-online-status")).toMatchObject({ width: 8, height: 8 });
  expect(app.layout("id:av-status-lg-status")).toMatchObject({ width: 10, height: 10 });
  expect(app.layout("id:av-status-xl-status")).toMatchObject({ width: 12, height: 12 });
  expect(app.layout("id:av-md-status")).toBeNull();
  expect(app.viewStyle("id:av-online-status")!.backgroundColor).toBe("#1a7e64ff");
  expect(app.viewStyle("id:av-busy-status")!.backgroundColor).toBe("#ce2d32ff");
  expect(app.viewStyle("id:av-away-status")!.backgroundColor).toBe("#b87700ff");
  expect(app.viewStyle("id:av-offline-status")!.backgroundColor).toBe("#5e5e65ff");
  expect(app.viewStyle("id:av-online-status")!.boxShadow).toBeDefined();

  expect(app.accessibility("id:av-online")!.label).toBe("Online User, Online");
  expect(app.accessibility("id:av-busy")!.label).toBe("Busy User, Busy");
  expect(app.accessibility("id:av-away")!.label).toBe("Away User, Away");
  expect(app.accessibility("id:av-offline")!.label).toBe("Offline User, Offline");
  expect(app.accessibility("id:av-status-label")!.label).toBe("Busy User, In a meeting");
  expect(app.accessibility("id:av-status-zh")!.label).toBe("沈清音, 在线");
  expect(app.accessibility("id:av-status-ja")!.label).toBe("Alex Chen, 離席中");
  expect(app.accessibility("id:av-label-override")!.label).toBe("Team lead");

  // While the photo loads (headless never fires onLoad) the image is transparent
  // over the fallback; when it fails, the Image unmounts and the fallback stays.
  expect(app.shows("id:av-photo-image")).toBe(true);
  expect(app.viewStyle("id:av-photo-image")!.opacity).toBe(0);
  expect(app.shows("id:av-photo-initials")).toBe(true);
  expect(app.texts("id:av-photo-initials")[0]).toBe("PU");
  expect(app.accessibility("id:av-photo")!.label).toBe("Photo User, Online");

  await app.failImages("https://example.com/missing.png");
  await app.waitUntil(() => !app.shows("id:av-missing-image"), { timeout: 3000 });
  expect(app.shows("id:av-missing-initials")).toBe(true);
  expect(app.texts("id:av-missing-initials")[0]).toBe("MU");

  // Avatar group: overlap 6pt, ring, compact initials, +N overflow
  expect(app.layout("id:ag-item-0")).toMatchObject({ width: 28, height: 28 });
  const x0 = app.layout("id:ag-item-0")!.x;
  const x1 = app.layout("id:ag-item-1")!.x;
  const x2 = app.layout("id:ag-item-2")!.x;
  const overflow = app.layout("id:ag-overflow")!;
  expect(x1 - x0).toBe(28 - TONE_AVATAR_GROUP_OVERLAP);
  expect(x2 - x1).toBe(28 - TONE_AVATAR_GROUP_OVERLAP);
  expect(overflow.x - app.layout("id:ag-item-3")!.x).toBe(28 - TONE_AVATAR_GROUP_OVERLAP);
  expect(overflow).toMatchObject({ width: 28, height: 28 });
  expect(app.texts("id:ag")[0]).toContain("+2");
  expect(app.texts("id:ag-avatar-0-initials")[0]).toBe("A");
  expect(app.texts("id:ag-avatar-2-initials")[0]).toBe("音");
  expect(app.texts("id:ag-avatar-3-initials")[0]).toBe("D");
  expect(app.shows("id:ag-avatar-4")).toBe(false);
  expect(app.viewStyle("id:ag-item-1")!.boxShadow).toMatchObject([
    { spread: 2, color: "#ffffffff", inset: false },
  ]);
  expect(app.spanStyle("id:ag-overflow >> text:+2")).toMatchObject({
    fontSize: 12,
    fontWeight: 500,
  });

  // No overflow when items fit; default group size is sm (28) and the second
  // item with showInitials false paints the ambient disc.
  expect(app.layout("id:ag-two-avatar-0-box")).toMatchObject({ width: 28, height: 28 });
  expect(app.shows("id:ag-two-overflow")).toBe(false);
  expect(app.shows("id:ag-two-avatar-1-ambient")).toBe(true);
  expect(app.shows("id:ag-none-overflow")).toBe(false);

  // Labelled group exposes role group; squircle items use radius; lg compact initials
  expect(app.accessibility("id:ag-labeled")).toMatchObject({
    role: "group",
    label: "Project members",
  });
  expect(app.viewStyle("id:ag-labeled-avatar-0-box")!.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.texts("id:ag-labeled-overflow")[0]).toBe("+4");
  expect(app.texts("id:ag-labeled-avatar-0-initials")[0]).toBe("A");
});

test("ToneAvatar reacts to prop changes and recolours with the scheme", async () => {
  const app = await boot();

  // Initial reactive state
  expect(app.texts("id:av-reactive-initials")[0]).toBe("AC");
  expect(app.accessibility("id:av-reactive")!.label).toBe("Alex Chen, Online");
  expect(app.layout("id:av-reactive")).toMatchObject({ width: 32, height: 32 });

  // Toggle initials off -> ambient disc; back on -> initials
  await app.press("id:av-toggle-initials");
  await app.waitUntil(() => app.shows("id:av-reactive-show-ambient"), { timeout: 2000 });
  expect(app.shows("id:av-reactive-show-initials")).toBe(false);
  await app.press("id:av-toggle-initials");
  await app.waitUntil(() => app.shows("id:av-reactive-show-initials"), { timeout: 2000 });

  // Cycle name/status/size
  await app.press("id:av-cycle");
  await app.waitFor("text:Ada Lovelace|busy|lg|true", { timeout: 2000 });
  expect(app.texts("id:av-reactive-initials")[0]).toBe("AL");
  expect(app.accessibility("id:av-reactive")!.label).toBe("Ada Lovelace, Busy");
  expect(app.layout("id:av-reactive")).toMatchObject({ width: 40, height: 40 });
  expect(app.viewStyle("id:av-reactive-status")!.backgroundColor).toBe("#ce2d32ff");

  // Light -> dark recolours orb tint, border, initials, status and overlap ring
  const lightBox = app.viewStyle("id:av-md-box")!.backgroundColor;
  const lightInitials = app.spanStyle("id:av-md-initials >> text:AC")!.color;
  const lightRing = app.viewStyle("id:ag-item-1")!.boxShadow?.[0]?.color;
  await app.press("id:av-scheme");
  await app.waitUntil(
    () => app.viewStyle("id:av-online-status")?.backgroundColor === "#237f66ff",
    { timeout: 3000 }
  );
  expect(app.viewStyle("id:av-md-box")!.backgroundColor).not.toBe(lightBox);
  expect(app.spanStyle("id:av-md-initials >> text:AC")!.color).not.toBe(lightInitials);
  expect(app.viewStyle("id:ag-item-1")!.boxShadow?.[0]?.color).not.toBe(lightRing);
  expect(app.viewStyle("id:av-online-status")!.backgroundColor).toBe("#237f66ff");
});
