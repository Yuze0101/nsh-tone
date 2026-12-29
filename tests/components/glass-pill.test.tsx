import { expect, open, test } from "nsh/test";
import {
  GLASS_PILL_BADGE_FONT_SIZE,
  GLASS_PILL_BADGE_FONT_WEIGHT,
  GLASS_PILL_BADGE_PAD_X,
  GLASS_PILL_BADGE_PAD_Y,
  GLASS_PILL_BADGE_RADIUS,
  GLASS_PILL_GAP,
  GLASS_PILL_PAD_X,
  GLASS_PILL_PAD_Y,
  GLASS_PILL_RING_WIDTH,
  glassPillLook,
  glassPillRingShadow,
  isGlassPillBadgeText,
  toneColor,
  toneFinishes,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

test("glass-pill foundation: constants, badge helpers, ring shadow and look styles", () => {
  expect(GLASS_PILL_PAD_X).toBe(14);
  expect(GLASS_PILL_PAD_Y).toBe(6);
  expect(GLASS_PILL_GAP).toBe(8);
  expect(GLASS_PILL_BADGE_PAD_X).toBe(6);
  expect(GLASS_PILL_BADGE_PAD_Y).toBe(2);
  expect(GLASS_PILL_BADGE_RADIUS).toBe(9999);
  expect(GLASS_PILL_BADGE_FONT_SIZE).toBe(12);
  expect(GLASS_PILL_BADGE_FONT_WEIGHT).toBe(500);
  expect(GLASS_PILL_RING_WIDTH).toBe(1);

  // Badge text detection: only strings and numbers take the plain chip.
  expect(isGlassPillBadgeText("New")).toBe(true);
  expect(isGlassPillBadgeText(12)).toBe(true);
  expect(isGlassPillBadgeText(0)).toBe(true);
  expect(isGlassPillBadgeText("")).toBe(true);
  expect(isGlassPillBadgeText(null)).toBe(false);
  expect(isGlassPillBadgeText(undefined)).toBe(false);
  expect(isGlassPillBadgeText(false)).toBe(false);
  expect(isGlassPillBadgeText({})).toBe(false);

  // Selected ring composition.
  expect(glassPillRingShadow("0 2px 6px #000", "#09090b")).toBe("0 2px 6px #000, 0 0 0 1px #09090b");
  expect(glassPillRingShadow(undefined, "#09090b")).toBe("0 0 0 1px #09090b");
  expect(glassPillRingShadow("", "#123456")).toBe("0 0 0 1px #123456");

  // Reactive look (light): floating pill glass with row layout and token-driven badge.
  const look = glassPillLook();
  const root = rec(look.rootStyle(false));
  expect(root.flexDirection).toBe("row");
  expect(root.alignItems).toBe("center");
  expect(root.alignSelf).toBe("flex-start");
  expect(root.gap).toBe(8);
  expect(root.paddingHorizontal).toBe(14);
  expect(root.paddingVertical).toBe(6);
  expect(root.borderRadius).toBe(9999);
  expect(root.borderCurve).toBe("continuous");
  expect(root.borderWidth).toBe(1);
  expect(root.overflow).toBe("hidden");
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.borderColor).toBe("#e8e8ebff");
  expect(root.boxShadow).toBe(toneFinishes().elevation.shadowPopover);
  expect(root.position).toBe("relative");
  expect(root.scale).toBeUndefined();

  // Interactive adds the press transition; pressed scales 0.98 at 90ms; release 230ms.
  const interactive = glassPillLook({ interactive: true });
  const iRoot = rec(interactive.rootStyle(false));
  expect(iRoot.transitionProperty).toBe("transform, background-color, border-color, box-shadow");
  expect(iRoot.transitionDuration).toBe(230);
  expect(rec(interactive.rootStyle(true)).scale).toBe(0.98);
  expect(rec(interactive.rootStyle(true)).transitionDuration).toBe(90);

  // Selected adds the 1pt accent ring after the glass shadow.
  const selectedLook = glassPillLook({ selected: true });
  const sRoot = rec(selectedLook.rootStyle(false));
  expect(sRoot.boxShadow).toBe(`${toneFinishes().elevation.shadowPopover}, 0 0 0 1px ${toneColor("tone-accent")}`);
  expect(selectedLook.accent).toBe(toneColor("tone-accent"));
  expect(selectedLook.ink).toBe("#09090bff");
  expect(selectedLook.dark).toBe(false);
  expect(rec(selectedLook.focusVisibleStyle()).boxShadow).toBeTruthy();

  // Media frosted + clarity passes through to the glass surface.
  const media = glassPillLook({ media: true, clarity: "frosted", interactive: true });
  const mRoot = rec(media.rootStyle(false));
  expect(mRoot.backgroundColor).toBe("rgba(255, 255, 255, 0.7)");
  expect(mRoot.backdropFilter).toBe("blur(22pt) saturate(155%)");
  expect(mRoot.borderRadius).toBe(9999);
  const clear = glassPillLook({ media: true, clarity: "clear" });
  expect(rec(clear.rootStyle(false)).backdropFilter).toBe("blur(12pt) saturate(135%)");

  // Bar tier pill.
  const bar = glassPillLook({ tier: "bar" });
  const bRoot = rec(bar.rootStyle(false));
  expect(bRoot.backgroundColor).toBe("#f4f4f5ff");
  expect(bRoot.borderColor).toBe("#09090b11");
  expect(bRoot.boxShadow).toBe(toneFinishes().glass.barShadow);
  expect(bRoot.borderRadius).toBe(9999);

  // Extra style merges last.
  const styled = glassPillLook({ style: { opacity: 0.9, paddingHorizontal: 20 } });
  const stRoot = rec(styled.rootStyle(false));
  expect(stRoot.opacity).toBe(0.9);
  expect(stRoot.paddingHorizontal).toBe(20);

  // Slots: icon row, label, badge chip, custom badge slot.
  const icon = rec(look.iconSlotStyle());
  expect(icon.flexDirection).toBe("row");
  expect(icon.alignItems).toBe("center");
  expect(icon.flexShrink).toBe(0);
  const label = rec(look.labelStyle());
  expect(label.fontSize).toBe(15);
  expect(label.lineHeight).toBe(23);
  expect(label.fontWeight).toBe(500);
  expect(label.color).toBe("#09090bff");
  const badge = rec(look.badgeStyle());
  expect(badge.flexDirection).toBe("row");
  expect(badge.alignItems).toBe("center");
  expect(badge.flexShrink).toBe(0);
  expect(badge.alignSelf).toBe("center");
  expect(badge.borderRadius).toBe(9999);
  expect(badge.paddingHorizontal).toBe(6);
  expect(badge.paddingVertical).toBe(2);
  expect(badge.backgroundColor).toBe(toneColor("tone-accent-soft"));
  const badgeText = rec(look.badgeTextStyle());
  expect(badgeText.fontSize).toBe(12);
  expect(badgeText.lineHeight).toBe(12);
  expect(badgeText.fontWeight).toBe(500);
  expect(badgeText.color).toBe(toneColor("tone-accent-ink"));
  const slot = rec(look.badgeSlotStyle());
  expect(slot.flexDirection).toBe("row");
  expect(slot.alignItems).toBe("center");
  expect(slot.flexShrink).toBe(0);
});

test("glass-pill static light: capsules, icon slot, label, badge chip, custom badge, tiers and roles", async () => {
  const app = await open("./entries/glass-pill.tsx", {
    colorScheme: "light",
    width: 640,
    height: 460,
    platform: "linux",
  });
  await app.waitFor("id:gp-optics", { timeout: 3000 });
  await app.wait(300);

  // Geometry: capsule heights are 37 (23 label line + 12 padding + 2 border), 14pt icon slot, 8pt gaps.
  expect(b(app.layout("id:gp-optics"))).toEqual([20, 20, 151, 37]);
  expect(b(app.layout("id:gp-optics-icon"))).toEqual([35, 32, 14, 14]);
  expect(b(app.layout("id:gp-optics-label"))).toEqual([57, 27, 99, 23]);
  expect(b(app.layout("id:gp-optics-glint"))).toEqual([21, 21, 149, 35]);
  expect(b(app.layout("id:gp-search"))).toEqual([181, 20, 198, 37]);
  expect(b(app.layout("id:gp-search-icon"))).toEqual([196, 32, 14, 14]);
  expect(b(app.layout("id:gp-search-label"))).toEqual([218, 27, 99, 23]);
  expect(b(app.layout("id:gp-search-badge"))).toEqual([325, 30, 39, 18]);
  expect(b(app.layout("id:gp-live"))).toEqual([389, 20, 145, 37]);
  expect(b(app.layout("id:gp-live-badge"))).toEqual([487, 31, 32, 16]);
  expect(b(app.layout("id:gp-live-badge-text"))).toEqual([493, 33, 20, 12]);
  expect(b(app.layout("id:gp-plain"))).toEqual([20, 71, 113, 37]);
  expect(b(app.layout("id:gp-plain-label"))).toEqual([35, 78, 83, 23]);
  expect(b(app.layout("id:gp-badge-num"))).toEqual([143, 71, 114, 37]);
  expect(b(app.layout("id:gp-badge-num-badge"))).toEqual([216, 82, 26, 16]);
  expect(b(app.layout("id:gp-badge-num-badge-text"))).toEqual([222, 84, 14, 12]);
  expect(b(app.layout("id:gp-media"))).toEqual([267, 71, 160, 37]);
  expect(b(app.layout("id:gp-bar"))).toEqual([20, 122, 130, 37]);
  expect(b(app.layout("id:gp-custom-badge"))).toEqual([160, 122, 177, 37]);
  expect(b(app.layout("id:gp-custom-badge-badge"))).toEqual([282, 133, 40, 15]);
  expect(b(app.layout("id:gp-label-only"))).toEqual([347, 122, 72, 37]);
  expect(app.texts("id:gp-log")).toEqual(["none"]);
  expect(app.texts("id:gp-tab")).toEqual(["optics"]);

  // Accessibility: pressable pills are buttons named by their text; plain pills are plain groups.
  expect(app.accessibility("id:gp-optics")).toMatchObject({ role: "button", name: "Optics Layer" });
  expect(app.accessibility("id:gp-live")).toMatchObject({ role: "button", name: "Live Sync New" });
  expect(app.accessibility("id:gp-media")).toMatchObject({ role: "button", name: "Media pill Live" });
  expect(app.accessibility("id:gp-plain")!.role).toBeUndefined();
  expect(app.accessibility("id:gp-plain")!.name).toBe("Plain pill");
  expect(app.accessibility("id:gp-label-only")!.name).toBe("Named pill");

  // Tokens: floating pill paper, selected accent ring, accent-soft badge chip, ink text.
  const optics = app.viewStyle("id:gp-optics")!;
  expect(optics.backgroundColor).toBe("#ffffffff");
  expect(optics.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(optics.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(optics.boxShadow).toEqual([
    { x: 0, y: 2, blur: 6, spread: -1, color: "#09090b0d", inset: false },
    { x: 0, y: 12, blur: 28, spread: -8, color: "#09090b1c", inset: false },
    { x: 0, y: 0, blur: 0, spread: 1, color: "#09090bff", inset: false },
  ]);
  const search = app.viewStyle("id:gp-search")!;
  expect(search.boxShadow).toEqual(rec(optics).boxShadow.slice(0, 2));
  const live = app.viewStyle("id:gp-live")!;
  expect(live.backgroundColor).toBe("#ffffffff");
  expect(live.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(live.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(live.boxShadow).toEqual(rec(optics).boxShadow.slice(0, 2));
  const badge = app.viewStyle("id:gp-live-badge")!;
  expect(badge.backgroundColor).toBe("#f4f4f5ff");
  expect(badge.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  const badgeSpan = app.spanStyle("id:gp-live-badge-text >> text:New")!;
  expect([badgeSpan.color, badgeSpan.fontSize, badgeSpan.fontWeight, badgeSpan.lineHeight]).toEqual([
    "#09090bff",
    12,
    500,
    12,
  ]);
  const labelSpan = app.spanStyle("id:gp-optics-label >> text:Optics Layer")!;
  expect([labelSpan.color, labelSpan.fontSize, labelSpan.fontWeight, labelSpan.lineHeight]).toEqual([
    "#09090bff",
    15,
    500,
    23,
  ]);
  // Media pill falls back to opaque popover paper where no backdrop draws (linux headless).
  const media = app.viewStyle("id:gp-media")!;
  expect(media.backgroundColor).toBe("#ffffffff");
  expect(media.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  // Bar-tier pill uses the chrome bar paper but keeps pill corners.
  const bar = app.viewStyle("id:gp-bar")!;
  expect(bar.backgroundColor).toBe("#f4f4f5ff");
  expect(bar.borderColors).toEqual(["#09090b11", "#09090b11", "#09090b11", "#09090b11"]);
  expect(bar.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(bar.boxShadow).toEqual([{ x: 0, y: 1, blur: 0, spread: 0, color: "#09090b0a", inset: false }]);
  // Glint layers idle at opacity 0; plain pill has none.
  expect(app.viewStyle("id:gp-optics-glint")!.opacity).toBe(0);
  expect(app.viewStyle("id:gp-live-glint")!.opacity).toBe(0);
  expect(app.layout("id:gp-plain-glint")).toBeNull();
});

test("glass-pill interactions: select capsules, hover glint on both mode, press count and keyboard", async () => {
  const app = await open("./entries/glass-pill.tsx", {
    colorScheme: "light",
    width: 640,
    height: 460,
    platform: "linux",
  });
  await app.waitFor("id:gp-optics", { timeout: 3000 });
  await app.wait(300);

  // Selecting another capsule moves the accent ring and updates the log.
  await app.press("id:gp-search");
  await app.waitUntil(() => app.texts("id:gp-log")[0] === "search", { timeout: 2000 });
  expect(app.texts("id:gp-tab")).toEqual(["search"]);
  expect(rec(app.viewStyle("id:gp-search")).boxShadow.length).toBe(3);
  expect(rec(app.viewStyle("id:gp-optics")).boxShadow.length).toBe(2);
  await app.press("id:gp-live");
  await app.waitUntil(() => app.texts("id:gp-log")[0] === "live", { timeout: 2000 });
  expect(app.texts("id:gp-tab")).toEqual(["live"]);

  // Hover glint on a `both`-mode pill rises to 0.55 and clears on leave.
  expect(app.viewStyle("id:gp-live-glint")!.opacity).toBe(0);
  await app.hover("id:gp-live");
  await app.waitUntil(
    () => Math.abs(app.viewStyle("id:gp-live-glint")!.opacity - 0.55) < 0.02,
    { timeout: 2000 },
  );
  // Press-only pill ignores hover.
  await app.hover("id:gp-search");
  await app.wait(250);
  expect(app.viewStyle("id:gp-search-glint")!.opacity).toBe(0);

  // Pressing the media pill fires its callback; holding raises the press glow to 1.
  await app.dragAndHold("id:gp-media", { x: 0, y: 0 });
  await app.waitUntil(() => app.viewStyle("id:gp-media-glint")!.opacity === 1, { timeout: 2000 });
  await app.drop();
  await app.waitUntil(() => app.viewStyle("id:gp-media-glint")!.opacity < 0.01, { timeout: 2000 });
  expect(app.texts("id:gp-log")).toEqual(["media"]);
});

test("glass-pill dark theme: popover paper, strong edge, accent-soft badge and accent ring", async () => {
  const app = await open("./entries/glass-pill.tsx", {
    colorScheme: "dark",
    width: 640,
    height: 460,
    platform: "linux",
  });
  await app.waitFor("id:gp-optics", { timeout: 3000 });
  await app.wait(300);

  const optics = app.viewStyle("id:gp-optics")!;
  expect(optics.backgroundColor).toBe("#1d1d20ff");
  expect(optics.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(optics.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(optics.boxShadow).toEqual([
    { x: 0, y: 12, blur: 32, spread: -8, color: "#0000008f", inset: false },
    { x: 0, y: 4, blur: 10, spread: -2, color: "#00000057", inset: false },
    { x: 0, y: 0, blur: 0, spread: 1, color: "#fafafaff", inset: false },
  ]);
  const badge = app.viewStyle("id:gp-live-badge")!;
  expect(badge.backgroundColor).toBe("#fafafa1a");
  expect(badge.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  const badgeSpan = app.spanStyle("id:gp-live-badge-text >> text:New")!;
  expect([badgeSpan.color, badgeSpan.fontSize, badgeSpan.fontWeight, badgeSpan.lineHeight]).toEqual([
    "#fafafaff",
    12,
    500,
    12,
  ]);
});
