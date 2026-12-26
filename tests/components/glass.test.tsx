import { expect, open, test } from "nsh/test";
import {
  GLASS_BACKDROP_PROBE_BLUR,
  GLASS_GLINT_CENTER,
  GLASS_GLINT_HOVER_FADE,
  GLASS_GLINT_HOVER_OPACITY,
  GLASS_GLINT_HOVER_RADIUS,
  GLASS_GLINT_MODES,
  GLASS_GLINT_PRESS_FADE,
  GLASS_GLINT_PRESS_OPACITY,
  GLASS_GLINT_PRESS_RADIUS,
  GLASS_MEDIA_BLUR_PX,
  GLASS_MEDIA_SATURATE,
  GLASS_MEDIA_STOPS,
  GLASS_MEDIA_STOP_BLUR,
  GLASS_PRESS_SCALE,
  GLASS_RADII,
  GLASS_TIERS,
  TONE_GLASS_CLARITY_STOPS,
  glassBackdropSupported,
  glassGlintAllowsHover,
  glassGlintAllowsPress,
  glassGlintBackground,
  glassLook,
  resolveGlassGlintPoint,
  resolveGlassMediaOptics,
  resolveGlassRadius,
  resolveGlassRole,
  resolveGlassSurfaceStyle,
  resolveGlassTier,
  resolveToneGlassOptics,
  toneColor,
  toneFinishes,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

test("glass foundation: constants, clarity optics, radii, roles, glint helpers and look styles", () => {
  // Constants.
  expect(GLASS_TIERS).toEqual(["bar", "floating"]);
  expect(GLASS_RADII).toEqual(["none", "md", "lg", "xl", "pill"]);
  expect(GLASS_GLINT_MODES).toEqual(["press", "hover", "both"]);
  expect(GLASS_PRESS_SCALE).toBe(0.98);
  expect(GLASS_GLINT_HOVER_OPACITY).toBe(0.55);
  expect(GLASS_GLINT_PRESS_OPACITY).toBe(1);
  expect(GLASS_GLINT_HOVER_RADIUS).toBe(170);
  expect(GLASS_GLINT_PRESS_RADIUS).toBe(180);
  expect(GLASS_GLINT_HOVER_FADE).toBe(68);
  expect(GLASS_GLINT_PRESS_FADE).toBe(64);
  expect(GLASS_GLINT_CENTER).toBe(50);
  expect(GLASS_BACKDROP_PROBE_BLUR).toBe(1);
  expect(GLASS_MEDIA_BLUR_PX).toBe(16);
  expect(GLASS_MEDIA_SATURATE).toBe("145%");
  expect(GLASS_MEDIA_STOPS).toEqual({
    clear: { blurPx: 12, saturate: "135%" },
    frosted: { blurPx: 22, saturate: "155%" },
    tinted: { blurPx: 26, saturate: "140%" },
  });
  expect(GLASS_MEDIA_STOP_BLUR).toEqual({ clear: 8, regular: 16, frosted: 22, solid: 0 });

  // Clarity optics (port of Tone's resolveToneGlassOptics).
  const clearOptics = resolveToneGlassOptics(0);
  expect(clearOptics).toEqual({
    frost: 0,
    clarity: "clear",
    blurPx: 4,
    saturate: 1.65,
    tintPercent: 14,
    darkTintPercent: 12,
    rimOpacity: 0.92,
    barBlurPx: 8,
    barTintPercent: 26,
    sheenPercent: 36,
    refractionScale: 0,
    dispersionPx: 0,
  });
  const mid = resolveToneGlassOptics(50);
  expect(mid.frost).toBe(50);
  expect(mid.clarity).toBe("regular");
  expect(mid.blurPx).toBe(16);
  expect(mid.tintPercent).toBe(50);
  expect(mid.saturate).toBe(2.1);
  expect(mid.barBlurPx).toBe(20);
  expect(resolveToneGlassOptics(21).clarity).toBe("clear");
  expect(resolveToneGlassOptics(22).clarity).toBe("regular");
  expect(resolveToneGlassOptics(51).clarity).toBe("regular");
  expect(resolveToneGlassOptics(52).clarity).toBe("frosted");
  expect(resolveToneGlassOptics(79).clarity).toBe("frosted");
  expect(resolveToneGlassOptics(80).clarity).toBe("tinted");
  expect(resolveToneGlassOptics(100).clarity).toBe("tinted");
  expect(resolveToneGlassOptics(100).blurPx).toBe(28);
  expect(resolveToneGlassOptics(100).barBlurPx).toBe(32);
  expect(resolveToneGlassOptics(100).barTintPercent).toBe(94);
  expect(resolveToneGlassOptics(100).sheenPercent).toBe(14);
  expect(resolveToneGlassOptics(-10).frost).toBe(0);
  expect(resolveToneGlassOptics(150).frost).toBe(100);
  expect(resolveToneGlassOptics(Number.NaN).frost).toBe(0);
  expect(TONE_GLASS_CLARITY_STOPS.map((s) => [s.id, s.frost, s.clarity])).toEqual([
    ["clear", 10, "clear"],
    ["regular", 35, "regular"],
    ["frosted", 68, "frosted"],
    ["tinted", 92, "tinted"],
  ]);
  expect(TONE_GLASS_CLARITY_STOPS[2]!.blurPx).toBe(20);
  expect(TONE_GLASS_CLARITY_STOPS[3]!.saturate).toBeCloseTo(1.76, 2);

  // Tier, radius and media optics.
  expect(resolveGlassTier("bar")).toBe("bar");
  expect(resolveGlassTier("floating")).toBe("floating");
  expect(resolveGlassTier(undefined)).toBe("floating");
  expect(resolveGlassRadius({ sm: 6, md: 10, lg: 16, xl: 22 }, "none")).toBe(0);
  expect(resolveGlassRadius({ sm: 6, md: 10, lg: 16, xl: 22 }, "md")).toBe(10);
  expect(resolveGlassRadius({ sm: 6, md: 10, lg: 16, xl: 22 }, "lg")).toBe(16);
  expect(resolveGlassRadius({ sm: 6, md: 10, lg: 16, xl: 22 }, "xl")).toBe(22);
  expect(resolveGlassRadius({ sm: 6, md: 10, lg: 16, xl: 22 }, "pill")).toBe(9999);
  expect(resolveGlassRadius({ sm: 6, md: 10, lg: 16, xl: 22 })).toBe(22);
  expect(resolveGlassMediaOptics()).toEqual({ blurPx: 16, saturate: "145%" });
  expect(resolveGlassMediaOptics("clear")).toEqual({ blurPx: 12, saturate: "135%" });
  expect(resolveGlassMediaOptics("frosted")).toEqual({ blurPx: 22, saturate: "155%" });
  expect(resolveGlassMediaOptics("tinted")).toEqual({ blurPx: 26, saturate: "140%" });
  expect(glassBackdropSupported()).toBe(true);

  // Glint modes.
  expect(glassGlintAllowsHover("press")).toBe(false);
  expect(glassGlintAllowsHover("hover")).toBe(true);
  expect(glassGlintAllowsHover("both")).toBe(true);
  expect(glassGlintAllowsPress("press")).toBe(true);
  expect(glassGlintAllowsPress("hover")).toBe(false);
  expect(glassGlintAllowsPress("both")).toBe(true);

  // Glint points and gradients.
  expect(resolveGlassGlintPoint({ x: 80, y: 20 }, 100, 40)).toEqual({ x: 80, y: 50 });
  expect(resolveGlassGlintPoint({ x: 59, y: 9 }, 100, 40)).toEqual({ x: 59, y: 22.5 });
  expect(resolveGlassGlintPoint({ x: -5, y: 100 }, 100, 40)).toEqual({ x: 0, y: 100 });
  expect(resolveGlassGlintPoint({ x: 200, y: 60 }, 100, 40)).toEqual({ x: 100, y: 100 });
  expect(resolveGlassGlintPoint(null, 100, 40)).toEqual({ x: 50, y: 50 });
  expect(resolveGlassGlintPoint({ x: 10, y: 10 }, 0, 0)).toEqual({ x: 50, y: 50 });
  const hoverGrad = glassGlintBackground({ x: 30, y: 40, press: false });
  expect(hoverGrad).toContain("radial-gradient(circle at 30% 40%");
  expect(hoverGrad).toContain(toneColor("tone-glass-glint"));
  expect(hoverGrad).toContain(" 0%, transparent 68%)");
  const pressGrad = glassGlintBackground({ x: 50, y: 50, press: true });
  expect(pressGrad).toContain("radial-gradient(circle at 50% 50%");
  expect(pressGrad).toContain(toneColor("tone-glass-press-glow"));
  expect(pressGrad).toContain(" 0%, transparent 64%)");

  // Host roles.
  expect(resolveGlassRole(undefined, false)).toBeUndefined();
  expect(resolveGlassRole("div", true)).toBe("button");
  expect(resolveGlassRole("div", false)).toBeUndefined();
  expect(resolveGlassRole("header", false)).toBe("header");
  expect(resolveGlassRole("nav", false)).toBe("navigation");
  expect(resolveGlassRole("section", false)).toBe("region");
  expect(resolveGlassRole("article", false)).toBe("region");
  expect(resolveGlassRole("aside", false)).toBe("region");
  expect(resolveGlassRole("footer", false)).toBe("region");
  expect(resolveGlassRole("button", false)).toBe("button");

  // Surface styles (pure, light).
  const barSurface = resolveGlassSurfaceStyle({ tier: "bar", media: false, dark: false, backdropSupported: true });
  expect(barSurface).toEqual({
    backgroundColor: "#ffffffff",
    borderColor: toneColor("tone-rail"),
    boxShadow: toneFinishes().glass.barShadow,
  });
  const floatSurface = resolveGlassSurfaceStyle({ tier: "floating", media: false, dark: false, backdropSupported: true });
  expect(floatSurface.backgroundColor).toBe("#ffffffff");
  expect(floatSurface.borderColor).toBe("#e8e8ebff");
  expect(floatSurface.boxShadow).toBe(toneFinishes().elevation.shadowPopover);
  expect(floatSurface.backdropFilter).toBeUndefined();
  const floatDark = resolveGlassSurfaceStyle({ tier: "floating", media: false, dark: true, backdropSupported: true });
  expect(floatDark.borderColor).toBe("#3f3f44");
  const mediaSurface = resolveGlassSurfaceStyle({
    tier: "floating",
    media: true,
    clarity: undefined,
    dark: false,
    backdropSupported: true,
  });
  expect(mediaSurface.backgroundColor).toBe("rgba(255, 255, 255, 0.66)");
  expect(mediaSurface.borderColor).toBe("rgba(9, 9, 11, 0.14)");
  expect(mediaSurface.boxShadow).toBe(toneFinishes().glass.media.shadow);
  expect(mediaSurface.backdropFilter).toBe("blur(16pt) saturate(145%)");
  const mediaClear = resolveGlassSurfaceStyle({
    tier: "floating",
    media: true,
    clarity: "clear",
    dark: false,
    backdropSupported: true,
  });
  expect(mediaClear.backgroundColor).toBe("rgba(255, 255, 255, 0.42)");
  expect(mediaClear.backdropFilter).toBe("blur(12pt) saturate(135%)");
  const mediaFrosted = resolveGlassSurfaceStyle({
    tier: "floating",
    media: true,
    clarity: "frosted",
    dark: false,
    backdropSupported: true,
  });
  expect(mediaFrosted.backgroundColor).toBe("rgba(255, 255, 255, 0.7)");
  expect(mediaFrosted.backdropFilter).toBe("blur(22pt) saturate(155%)");
  const mediaTinted = resolveGlassSurfaceStyle({
    tier: "floating",
    media: true,
    clarity: "tinted",
    dark: false,
    backdropSupported: true,
  });
  expect(mediaTinted.backgroundColor).toBe("rgba(255, 255, 255, 0.72)");
  expect(mediaTinted.backdropFilter).toBe("blur(26pt) saturate(140%)");
  const fallback = resolveGlassSurfaceStyle({
    tier: "floating",
    media: true,
    clarity: "clear",
    dark: false,
    backdropSupported: false,
  });
  expect(fallback.backgroundColor).toBe("#ffffffff");
  expect(fallback.borderColor).toBe("#e8e8ebff");
  expect(fallback.backdropFilter).toBeUndefined();

  // Reactive look (light tokens): bar solid with rail edge and bar hairline shadow, floating popover paper.
  const look = glassLook();
  expect(look.tier).toBe("floating");
  expect(look.media).toBe(false);
  expect(look.rounded).toBe("xl");
  expect(look.interactive).toBe(false);
  expect(look.glintMode).toBe("press");
  expect(look.motionActive).toBe(false);
  const root = rec(look.rootStyle(false));
  expect(root.position).toBe("relative");
  expect(root.borderWidth).toBe(1);
  expect(root.overflow).toBe("hidden");
  expect(root.borderRadius).toBe(22);
  expect(root.borderCurve).toBe("continuous");
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.borderColor).toBe("#e8e8ebff");
  expect(root.boxShadow).toBeTruthy();
  expect(root.scale).toBeUndefined();
  expect(root.transitionProperty).toBeUndefined();
  expect(look.ink).toBe("#09090bff");
  expect(look.mediaBackdropFilter).toBe("blur(16pt) saturate(145%)");

  const barLook = glassLook({ tier: "bar", rounded: "none" });
  const barRoot = rec(barLook.rootStyle(false));
  expect(barRoot.borderRadius).toBeUndefined();
  expect(barRoot.backgroundColor).toBe("#ffffffff");
  expect(barRoot.borderColor).toBe("#09090b11");
  expect(barRoot.boxShadow).toBeTruthy();
  let callable = false;
  try {
    barRoot.boxShadow[0].x;
    callable = true;
  } catch {
    callable = false;
  }
  expect(callable).toBe(true);

  const mediaLook = glassLook({ media: true, rounded: "pill", clarity: "clear" });
  const mediaRoot = rec(mediaLook.rootStyle(false));
  expect(mediaRoot.borderRadius).toBe(9999);
  expect(mediaRoot.backgroundColor).toBe("rgba(255, 255, 255, 0.42)");
  expect(mediaRoot.backdropFilter).toBe("blur(12pt) saturate(135%)");
  expect(mediaLook.mediaBackdropFilter).toBe("blur(12pt) saturate(135%)");

  const interactiveLook = glassLook({ interactive: true, rounded: "md" });
  expect(interactiveLook.motionActive).toBe(true);
  const interactiveRoot = rec(interactiveLook.rootStyle(false));
  expect(interactiveRoot.borderRadius).toBe(10);
  expect(interactiveRoot.transitionProperty).toBe("transform, background-color, border-color, box-shadow");
  expect(interactiveRoot.transitionDuration).toBe(230);
  expect(interactiveRoot.transitionTimingFunction).toContain("cubic-bezier");
  expect(interactiveRoot.scale).toBeUndefined();
  const pressedRoot = rec(interactiveLook.rootStyle(true));
  expect(pressedRoot.scale).toBe(0.98);
  expect(pressedRoot.transitionDuration).toBe(90);

  const idleGlint = rec(interactiveLook.glintStyle({ x: 50, y: 50, opacity: 0, press: false }));
  expect(idleGlint.position).toBe("absolute");
  expect(idleGlint.left).toBe(0);
  expect(idleGlint.right).toBe(0);
  expect(idleGlint.top).toBe(0);
  expect(idleGlint.bottom).toBe(0);
  expect(idleGlint.pointerEvents).toBe("none");
  expect(idleGlint.backgroundImage).toContain("radial-gradient(circle at 50% 50%");
  expect(idleGlint.opacity).toBe(0);
  expect(idleGlint.transitionProperty).toBe("opacity");
  expect(idleGlint.transitionDuration).toBe(220);
  expect(rec(interactiveLook.glintStyle({ x: 25, y: 60, opacity: 0.55, press: false })).backgroundImage).toContain(
    toneColor("tone-glass-glint"),
  );
  expect(rec(interactiveLook.glintStyle({ x: 25, y: 60, opacity: 1, press: true })).backgroundImage).toContain(
    toneColor("tone-glass-press-glow"),
  );
});

test("glass static: bar, floating, radius ladder, media clarity, host roles and interactive glint chrome", async () => {
  const app = await open("./entries/glass.tsx", {
    colorScheme: "light",
    width: 500,
    height: 1600,
    platform: "linux",
  });
  await app.waitFor("id:gl-bar", { timeout: 3000 });
  await app.wait(300);

  expect(b(app.layout("id:gl-bar"))).toEqual([20, 20, 360, 35]);
  expect(b(app.layout("id:gl-float"))).toEqual([20, 71, 320, 31]);
  expect(b(app.layout("id:gl-xl"))).toEqual([20, 118, 320, 50]);
  expect(b(app.layout("id:gl-media"))).toEqual([20, 184, 154, 31]);
  expect(b(app.layout("id:gl-clear"))).toEqual([20, 231, 69, 31]);
  expect(b(app.layout("id:gl-frosted"))).toEqual([20, 278, 84, 31]);
  expect(b(app.layout("id:gl-tinted"))).toEqual([20, 325, 77, 31]);
  expect(b(app.layout("id:gl-int"))).toEqual([20, 372, 161, 30]);
  expect(b(app.layout("id:gl-int-glint"))).toEqual([21, 373, 159, 28]);
  expect(b(app.layout("id:gl-int-press"))).toEqual([20, 439, 240, 43]);
  expect(b(app.layout("id:gl-int-press-glint"))).toEqual([21, 440, 238, 41]);
  expect(b(app.layout("id:gl-btn"))).toEqual([20, 498, 115, 30]);
  expect(b(app.layout("id:gl-header"))).toEqual([20, 544, 240, 31]);
  expect(b(app.layout("id:gl-nav"))).toEqual([20, 591, 240, 31]);
  expect(b(app.layout("id:gl-section"))).toEqual([20, 638, 240, 43]);
  expect(app.texts("id:gl-bar-text")).toEqual(["bar · solid"]);
  expect(app.texts("id:gl-log")).toEqual(["none"]);

  // Accessibility roles: plain vs interactive vs as-button, header, navigation, region.
  expect(app.accessibility("id:gl-int")).toMatchObject({ role: "button", label: "Interactive glass pill" });
  expect(app.accessibility("id:gl-int-press")!.role).toBeUndefined();
  expect(app.accessibility("id:gl-btn")).toMatchObject({ role: "button", label: "Enter media" });
  expect(app.accessibility("id:gl-header")!.role).toBe("header");
  expect(app.accessibility("id:gl-nav")!.role).toBe("navigation");
  expect(app.accessibility("id:gl-section")!.role).toBe("region");
  expect(app.accessibility("id:gl-bar")!.role).toBeUndefined();

  // Light tokens: bar solid paper + rail edge + hairline; floating popover paper + border + popover shadow.
  const barStyle = app.viewStyle("id:gl-bar")!;
  expect(barStyle.backgroundColor).toBe("#ffffffff");
  expect(barStyle.borderColors).toEqual(["#09090b11", "#09090b11", "#09090b11", "#09090b11"]);
  expect(barStyle.cornerRadii).toBeUndefined();
  expect(barStyle.boxShadow).toEqual([{ x: 0, y: 1, blur: 0, spread: 0, color: "#09090b0a", inset: false }]);
  const floatStyle = app.viewStyle("id:gl-float")!;
  expect(floatStyle.backgroundColor).toBe("#ffffffff");
  expect(floatStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(floatStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(floatStyle.boxShadow).toEqual([
    { x: 0, y: 2, blur: 6, spread: -1, color: "#09090b0d", inset: false },
    { x: 0, y: 12, blur: 28, spread: -8, color: "#09090b1c", inset: false },
  ]);
  const xlStyle = app.viewStyle("id:gl-xl")!;
  expect(xlStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(xlStyle.boxShadow).toEqual(floatStyle.boxShadow);
  const mediaStyle = app.viewStyle("id:gl-media")!;
  expect(mediaStyle.backgroundColor).toBe("#ffffffff");
  expect(mediaStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(mediaStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.viewStyle("id:gl-clear")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:gl-frosted")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:gl-tinted")!.backgroundColor).toBe("#ffffffff");
  const intStyle = app.viewStyle("id:gl-int")!;
  expect(intStyle.backgroundColor).toBe("#ffffffff");
  expect(intStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(intStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.viewStyle("id:gl-int-glint")!.opacity).toBe(0);
  expect(app.viewStyle("id:gl-int-press")!.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.viewStyle("id:gl-int-press-glint")!.opacity).toBe(0);
  expect(app.viewStyle("id:gl-btn")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.viewStyle("id:gl-section")!.cornerRadii).toEqual([16, 16, 16, 16]);
});

test("glass interactions: hover glint, press glow and scale, press-only mode, press callback and reset", async () => {
  const app = await open("./entries/glass.tsx", {
    colorScheme: "light",
    width: 500,
    height: 1600,
    platform: "linux",
  });
  await app.waitFor("id:gl-int", { timeout: 3000 });
  await app.wait(300);

  // At rest no glint.
  expect(app.viewStyle("id:gl-int-glint")!.opacity).toBe(0);
  // Hover (both mode) fades the glint to 0.55 without scaling.
  await app.hover("id:gl-int");
  await app.waitUntil(
    () => Math.abs(app.viewStyle("id:gl-int-glint")!.opacity - 0.55) < 0.01,
    { timeout: 2000 },
  );
  expect(rec(app.viewStyle("id:gl-int")).scale).toBeUndefined();

  // Pressing logs the press; holding scales the surface 0.98 and raises the press glow to 1.
  await app.dragAndHold("id:gl-int", { x: 0, y: 0 });
  await app.waitUntil(() => app.viewStyle("id:gl-int-glint")!.opacity === 1, { timeout: 2000 });
  await app.drop();
  await app.waitUntil(
    () => Math.abs(app.viewStyle("id:gl-int-glint")!.opacity - 0.55) < 0.02,
    { timeout: 2000 },
  );
  expect(app.texts("id:gl-log")).toEqual(["press:1"]);

  // Press-only mode ignores hover; the as="button" host fires its press callback.
  await app.hover("id:gl-int-press");
  await app.wait(250);
  expect(app.viewStyle("id:gl-int-press-glint")!.opacity).toBe(0);
  await app.press("id:gl-btn");
  await app.waitUntil(() => app.texts("id:gl-log")[0] === "button", { timeout: 2000 });
});

test("glass dark theme: bar solid, floating popover with strong edge, media fallback and hover glow", async () => {
  const app = await open("./entries/glass.tsx", {
    colorScheme: "dark",
    width: 500,
    height: 1600,
    platform: "linux",
  });
  await app.waitFor("id:gl-bar", { timeout: 3000 });
  await app.wait(300);

  const barStyle = app.viewStyle("id:gl-bar")!;
  expect(barStyle.backgroundColor).toBe("#0a0a0bff");
  expect(barStyle.borderColors).toEqual(["#ffffff14", "#ffffff14", "#ffffff14", "#ffffff14"]);
  expect(barStyle.boxShadow).toEqual([{ x: 0, y: 1, blur: 0, spread: 0, color: "#ffffff0f", inset: false }]);
  const floatStyle = app.viewStyle("id:gl-float")!;
  expect(floatStyle.backgroundColor).toBe("#1d1d20ff");
  expect(floatStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(floatStyle.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(floatStyle.boxShadow).toEqual([
    { x: 0, y: 12, blur: 32, spread: -8, color: "#0000008f", inset: false },
    { x: 0, y: 4, blur: 10, spread: -2, color: "#00000057", inset: false },
  ]);
  const xlStyle = app.viewStyle("id:gl-xl")!;
  expect(xlStyle.backgroundColor).toBe("#1d1d20ff");
  expect(xlStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(xlStyle.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  const mediaStyle = app.viewStyle("id:gl-media")!;
  expect(mediaStyle.backgroundColor).toBe("#1d1d20ff");
  expect(mediaStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
});
