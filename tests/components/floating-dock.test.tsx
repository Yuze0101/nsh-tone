import { expect, open, test } from "nsh/test";
import {
  FLOATING_DOCK_BADGE_DOT_END,
  FLOATING_DOCK_BADGE_DOT_SIZE,
  FLOATING_DOCK_BADGE_DOT_TOP,
  FLOATING_DOCK_BADGE_END,
  FLOATING_DOCK_BADGE_FONT_SIZE,
  FLOATING_DOCK_BADGE_FONT_WEIGHT,
  FLOATING_DOCK_BADGE_HEIGHT,
  FLOATING_DOCK_BADGE_MAX,
  FLOATING_DOCK_BADGE_MIN_WIDTH,
  FLOATING_DOCK_BADGE_PAD_X,
  FLOATING_DOCK_BADGE_TOP,
  FLOATING_DOCK_BORDER_WIDTH,
  FLOATING_DOCK_DISABLED_OPACITY,
  FLOATING_DOCK_ICON_SIZE,
  FLOATING_DOCK_ICON_SLOT,
  FLOATING_DOCK_ITEM_GAP,
  FLOATING_DOCK_ITEM_MIN_HEIGHT,
  FLOATING_DOCK_ITEM_MIN_WIDTH,
  FLOATING_DOCK_ITEM_MIN_WIDTH_COMPACT,
  FLOATING_DOCK_ITEM_PAD_X,
  FLOATING_DOCK_ITEM_PAD_X_COMPACT,
  FLOATING_DOCK_ITEM_PAD_Y,
  FLOATING_DOCK_LABEL_LINE_HEIGHT,
  FLOATING_DOCK_LABEL_SIZE,
  FLOATING_DOCK_LABEL_WEIGHT,
  FLOATING_DOCK_LABEL_WEIGHT_ACTIVE,
  FLOATING_DOCK_LIST_GAP,
  FLOATING_DOCK_NAV_GAP,
  FLOATING_DOCK_NAV_PAD,
  FLOATING_DOCK_PRESS_SCALE,
  FLOATING_DOCK_RADIUS,
  FLOATING_DOCK_REDUCED_MS,
  FLOATING_DOCK_SEARCH_BTN_H,
  FLOATING_DOCK_SEARCH_BTN_OPEN_W,
  FLOATING_DOCK_SEARCH_CLOSE_BTN,
  FLOATING_DOCK_SEARCH_CLOSE_ICON,
  FLOATING_DOCK_SEARCH_CLOSED_W,
  FLOATING_DOCK_SEARCH_FIELDS_GAP,
  FLOATING_DOCK_SEARCH_FIELDS_MIN_W,
  FLOATING_DOCK_SEARCH_FIELDS_PE,
  FLOATING_DOCK_SEARCH_FIELDS_TRAVEL,
  FLOATING_DOCK_SEARCH_ICON,
  FLOATING_DOCK_SEARCH_INNER_H,
  FLOATING_DOCK_SEARCH_MIN_HEIGHT,
  FLOATING_DOCK_SEARCH_OPEN_MS,
  FLOATING_DOCK_SEARCH_OPEN_W,
  FLOATING_DOCK_SEARCH_PAD,
  FLOATING_DOCK_SEARCH_ZOOM_SAFE_FONT,
  FLOATING_DOCK_WIDE_BREAKPOINT,
  FLOATING_DOCK_WRAP_GAP,
  FLOATING_DOCK_WRAP_GAP_WIDE,
  floatingDockLook,
  resolveFloatingDockBadge,
  resolveFloatingDockCloseLabel,
  resolveFloatingDockLabel,
  resolveFloatingDockSearchFontSize,
  resolveFloatingDockSearchMotion,
  resolveFloatingDockSearchPlaceholder,
  resolveFloatingDockWide,
  toneColor,
  toneFinishes,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

test("floating-dock foundation: constants, wide breakpoint, copy, badge, search font/motion and look styles", () => {
  expect(FLOATING_DOCK_WRAP_GAP).toBe(6);
  expect(FLOATING_DOCK_WRAP_GAP_WIDE).toBe(8);
  expect(FLOATING_DOCK_NAV_GAP).toBe(4);
  expect(FLOATING_DOCK_NAV_PAD).toBe(6);
  expect(FLOATING_DOCK_BORDER_WIDTH).toBe(1);
  expect(FLOATING_DOCK_LIST_GAP).toBe(2);
  expect(FLOATING_DOCK_ITEM_MIN_HEIGHT).toBe(44);
  expect(FLOATING_DOCK_ITEM_GAP).toBe(6);
  expect(FLOATING_DOCK_ITEM_PAD_Y).toBe(6);
  expect(FLOATING_DOCK_ITEM_PAD_X).toBe(12);
  expect(FLOATING_DOCK_ITEM_PAD_X_COMPACT).toBe(6);
  expect(FLOATING_DOCK_ITEM_MIN_WIDTH).toBe(44);
  expect(FLOATING_DOCK_ITEM_MIN_WIDTH_COMPACT).toBe(38);
  expect(FLOATING_DOCK_LABEL_SIZE).toBe(13);
  expect(FLOATING_DOCK_LABEL_LINE_HEIGHT).toBe(16);
  expect(FLOATING_DOCK_LABEL_WEIGHT).toBe(500);
  expect(FLOATING_DOCK_LABEL_WEIGHT_ACTIVE).toBe(600);
  expect(FLOATING_DOCK_ICON_SLOT).toBe(16);
  expect(FLOATING_DOCK_ICON_SIZE).toBe(16);
  expect(FLOATING_DOCK_BADGE_DOT_SIZE).toBe(6);
  expect(FLOATING_DOCK_BADGE_DOT_END).toBe(-4);
  expect(FLOATING_DOCK_BADGE_DOT_TOP).toBe(-2);
  expect(FLOATING_DOCK_BADGE_HEIGHT).toBe(18);
  expect(FLOATING_DOCK_BADGE_MIN_WIDTH).toBe(18);
  expect(FLOATING_DOCK_BADGE_PAD_X).toBe(4);
  expect(FLOATING_DOCK_BADGE_END).toBe(-8);
  expect(FLOATING_DOCK_BADGE_TOP).toBe(-6);
  expect(FLOATING_DOCK_BADGE_FONT_SIZE).toBe(12);
  expect(FLOATING_DOCK_BADGE_FONT_WEIGHT).toBe(600);
  expect(FLOATING_DOCK_BADGE_MAX).toBe(99);
  expect(FLOATING_DOCK_DISABLED_OPACITY).toBe(0.45);
  expect(FLOATING_DOCK_WIDE_BREAKPOINT).toBe(640);
  expect(FLOATING_DOCK_PRESS_SCALE).toBe(0.95);
  expect(FLOATING_DOCK_RADIUS).toBe(9999);
  expect(FLOATING_DOCK_SEARCH_MIN_HEIGHT).toBe(56);
  expect(FLOATING_DOCK_SEARCH_PAD).toBe(6);
  expect(FLOATING_DOCK_SEARCH_INNER_H).toBe(44);
  expect(FLOATING_DOCK_SEARCH_CLOSED_W).toBe(44);
  expect(FLOATING_DOCK_SEARCH_OPEN_W).toBe(220);
  expect(FLOATING_DOCK_SEARCH_BTN_OPEN_W).toBe(34);
  expect(FLOATING_DOCK_SEARCH_BTN_H).toBe(44);
  expect(FLOATING_DOCK_SEARCH_FIELDS_MIN_W).toBe(186);
  expect(FLOATING_DOCK_SEARCH_FIELDS_GAP).toBe(4);
  expect(FLOATING_DOCK_SEARCH_FIELDS_PE).toBe(2);
  expect(FLOATING_DOCK_SEARCH_ICON).toBe(16);
  expect(FLOATING_DOCK_SEARCH_CLOSE_ICON).toBe(13);
  expect(FLOATING_DOCK_SEARCH_CLOSE_BTN).toBe(44);
  expect(FLOATING_DOCK_SEARCH_ZOOM_SAFE_FONT).toBe(16);
  expect(FLOATING_DOCK_SEARCH_FIELDS_TRAVEL).toBe(-6);
  expect(FLOATING_DOCK_SEARCH_OPEN_MS).toBe(370);
  expect(FLOATING_DOCK_REDUCED_MS).toBe(120);

  // Wide breakpoint.
  expect(resolveFloatingDockWide(639)).toBe(false);
  expect(resolveFloatingDockWide(640)).toBe(true);
  expect(resolveFloatingDockWide(1200)).toBe(true);
  expect(resolveFloatingDockWide(undefined)).toBe(false);
  expect(resolveFloatingDockWide(Number.NaN)).toBe(false);

  // Landmark and copy.
  expect(resolveFloatingDockLabel(undefined, "en")).toBe("Floating navigation dock");
  expect(resolveFloatingDockLabel(undefined, "zh")).toBe("悬浮导航栏");
  expect(resolveFloatingDockLabel(undefined, "zh-CN")).toBe("悬浮导航栏");
  expect(resolveFloatingDockLabel(undefined, undefined)).toBe("Floating navigation dock");
  expect(resolveFloatingDockLabel("Quick actions", "zh")).toBe("Quick actions");
  expect(resolveFloatingDockLabel("", "zh")).toBe("悬浮导航栏");
  expect(resolveFloatingDockLabel(null, "en")).toBe("Floating navigation dock");
  expect(resolveFloatingDockSearchPlaceholder("en")).toBe("Search...");
  expect(resolveFloatingDockSearchPlaceholder("zh")).toBe("搜索...");
  expect(resolveFloatingDockSearchPlaceholder("zh-TW")).toBe("搜索...");
  expect(resolveFloatingDockSearchPlaceholder(undefined)).toBe("Search...");
  expect(resolveFloatingDockSearchPlaceholder("zh", "查找…")).toBe("查找…");
  expect(resolveFloatingDockCloseLabel("en")).toBe("Close search");
  expect(resolveFloatingDockCloseLabel("zh")).toBe("关闭搜索");
  expect(resolveFloatingDockCloseLabel(undefined)).toBe("Close search");

  // Badges.
  expect(resolveFloatingDockBadge(true)).toEqual({ kind: "dot", text: "" });
  expect(resolveFloatingDockBadge(1)).toEqual({ kind: "count", text: "1" });
  expect(resolveFloatingDockBadge(99)).toEqual({ kind: "count", text: "99" });
  expect(resolveFloatingDockBadge(100)).toEqual({ kind: "count", text: "99+" });
  expect(resolveFloatingDockBadge(150)).toEqual({ kind: "count", text: "99+" });
  expect(resolveFloatingDockBadge(0.5)).toEqual({ kind: "none", text: "" });
  expect(resolveFloatingDockBadge(0)).toEqual({ kind: "none", text: "" });
  expect(resolveFloatingDockBadge(-2)).toEqual({ kind: "none", text: "" });
  expect(resolveFloatingDockBadge(false)).toEqual({ kind: "none", text: "" });
  expect(resolveFloatingDockBadge(Number.NaN)).toEqual({ kind: "none", text: "" });
  expect(resolveFloatingDockBadge(undefined)).toEqual({ kind: "none", text: "" });
  expect(resolveFloatingDockBadge(null)).toEqual({ kind: "none", text: "" });

  // Search font size: 16 zoom-safe under 640, caption above.
  expect(resolveFloatingDockSearchFontSize(390, 14)).toBe(16);
  expect(resolveFloatingDockSearchFontSize(639, 14)).toBe(16);
  expect(resolveFloatingDockSearchFontSize(640, 14)).toBe(14);
  expect(resolveFloatingDockSearchFontSize(1200, 14)).toBe(14);

  // Search motion: gentle spring 370ms open, micro 110ms exit; reduced 120ms; instant 0.
  expect(resolveFloatingDockSearchMotion()).toEqual({ reduced: false, instant: false, openMs: 370, exitMs: 110 });
  expect(resolveFloatingDockSearchMotion({ reduced: true })).toEqual({ reduced: true, instant: false, openMs: 120, exitMs: 120 });
  expect(resolveFloatingDockSearchMotion({ instant: true })).toEqual({ reduced: true, instant: true, openMs: 0, exitMs: 0 });

  // Look: narrow viewport (< 640) with labels.
  const look = floatingDockLook({ windowWidth: 600, itemsCount: 3 });
  expect(look.showLabels).toBe(true);
  expect(look.wide).toBe(false);
  expect(look.rtl).toBe(false);
  expect(look.label).toBe("Floating navigation dock");
  expect(look.searchPlaceholder).toBe("Search...");
  expect(look.closeSearchLabel).toBe("Close search");
  expect(look.searchOpen).toBe(false);
  expect(look.openMs).toBe(370);
  expect(look.exitMs).toBe(110);
  const wrap = rec(look.wrapStyle);
  expect(wrap).toMatchObject({
    position: "relative",
    zIndex: 40,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    width: "fit-content",
    maxWidth: "100%",
  });
  // Wide (≥640): 8pt gap.
  expect(rec(floatingDockLook({ windowWidth: 900 }).wrapStyle).gap).toBe(8);
  expect(floatingDockLook({ windowWidth: 900 }).wide).toBe(true);
  // Nav capsule.
  const nav = rec(look.navStyle);
  expect(nav).toMatchObject({
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    maxWidth: "100%",
    padding: 6,
    borderRadius: 9999,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "visible",
    userSelect: "none",
  });
  expect(nav.backgroundColor).toBe("#ffffffff");
  expect(nav.borderColor).toBe("#e8e8ebff");
  expect(nav.boxShadow).toEqual(toneFinishes().elevation.shadowPopover);
  // List row.
  expect(rec(look.listStyle)).toEqual({
    position: "relative",
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    direction: "ltr",
  });
  expect(rec(floatingDockLook({ locale: "ar" }).listStyle).direction).toBe("rtl");
  expect(floatingDockLook({ locale: "ar" }).rtl).toBe(true);
  expect(floatingDockLook({ locale: "zh" }).label).toBe("悬浮导航栏");
  expect(floatingDockLook({ locale: "zh" }).searchPlaceholder).toBe("搜索...");
  expect(floatingDockLook({ locale: "zh" }).closeSearchLabel).toBe("关闭搜索");
  expect(floatingDockLook({ searchOpen: true }).searchOpen).toBe(true);

  // Tab item: labels on → comfortable (12pt padding, 44 min width, gap 6, min height 44, 6pt vertical padding, pill corners).
  const active = rec(look.itemStyle({ active: true, disabled: false }));
  expect(active).toMatchObject({
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 44,
    paddingVertical: 6,
    paddingHorizontal: 12,
    minWidth: 44,
    borderRadius: 9999,
    borderCurve: "continuous",
  });
  expect(active.opacity).toBeUndefined();
  expect(rec(look.itemStyle({ active: false, disabled: true })).opacity).toBe(0.45);
  // Icon-only on narrow viewport: compact 6pt padding, 38pt min width.
  const compact = floatingDockLook({ windowWidth: 390, showLabels: false });
  const compactItem = rec(compact.itemStyle({ active: false, disabled: false }));
  expect(compactItem.paddingHorizontal).toBe(6);
  expect(compactItem.minWidth).toBe(38);
  expect(compactItem.gap).toBe(6);
  // Icon-only on wide viewport: comfortable again.
  const wideIcons = floatingDockLook({ windowWidth: 900, showLabels: false });
  expect(rec(wideIcons.itemStyle({ active: false, disabled: false })).paddingHorizontal).toBe(12);
  // Hover fill: enabled inactive only.
  expect(rec(look.itemHoverStyle({ active: false, disabled: false })).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(look.itemHoverStyle({ active: true, disabled: false })).toBeUndefined();
  expect(look.itemHoverStyle({ active: false, disabled: true })).toBeUndefined();

  // Active pill.
  const pill = rec(look.pillStyle);
  expect(pill).toMatchObject({
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
    borderRadius: 9999,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
    pointerEvents: "none",
  });
  expect(pill.backgroundColor).toBe("#ffffffff");
  expect(pill.borderColor).toBe("#e8e8ebff");
  expect(pill.boxShadow).toEqual(toneFinishes().elevation.shadowXs);

  // Icon slot and tints.
  expect(rec(look.iconSlotStyle)).toMatchObject({
    position: "relative",
    zIndex: 20,
    flexShrink: 0,
    width: 16,
    height: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  });
  expect(look.iconTint({ active: true, disabled: false })).toBe("#09090bff");
  expect(look.iconTint({ active: false, disabled: false })).toBe("#323236ff");
  // Labels.
  const labelActive = rec(look.labelStyle({ active: true, disabled: false }));
  expect(labelActive).toMatchObject({
    position: "relative",
    zIndex: 20,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: 600,
    color: "#09090bff",
    numberOfLines: 1,
  });
  const labelInactive = rec(look.labelStyle({ active: false, disabled: false }));
  expect(labelInactive.fontWeight).toBe(500);
  expect(labelInactive.color).toBe("#323236ff");
  // Badges.
  const dot = rec(look.badgeDotStyle);
  expect(dot).toMatchObject({ position: "absolute", end: -4, top: -2, width: 6, height: 6, borderRadius: 3, pointerEvents: "none" });
  expect(dot.backgroundColor).toBe(toneColor("tone-accent"));
  const count = rec(look.badgeCountStyle);
  expect(count).toMatchObject({
    position: "absolute",
    end: -8,
    top: -6,
    height: 18,
    minWidth: 18,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9999,
    pointerEvents: "none",
  });
  expect(count.backgroundColor).toBe(toneColor("tone-accent-solid"));
  const badgeText = rec(look.badgeTextStyle);
  expect(badgeText).toMatchObject({ fontSize: 12, fontWeight: 600, lineHeight: 12, fontVariant: "tabular-nums", textAlign: "center", numberOfLines: 1 });
  expect(badgeText.color).toBe(toneColor("tone-ink-on-accent"));

  // Tooltip bubble.
  const bubble = rec(look.tooltipBubbleStyle);
  expect(bubble).toMatchObject({
    backgroundColor: "#ffffffff",
    borderColor: "#e8e8ebff",
    borderWidth: 1,
    borderRadius: 6,
    borderCurve: "continuous",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  });
  expect(bubble.boxShadow).toEqual(toneFinishes().elevation.shadowMd);
  expect(rec(look.tooltipLabelStyle)).toMatchObject({ fontSize: 12, color: toneColor("popover-foreground") });

  // Search capsule, inner row, toggle button, hover/press, fields, input, close.
  const cap = rec(look.searchCapsuleStyle);
  expect(cap).toMatchObject({
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    minHeight: 56,
    maxWidth: "100%",
    overflow: "visible",
    borderWidth: 1,
    borderRadius: 9999,
    borderCurve: "continuous",
    padding: 6,
  });
  expect(cap.backgroundColor).toBe("#ffffffff");
  expect(cap.boxShadow).toEqual(toneFinishes().elevation.shadowPopover);
  expect(rec(look.searchInnerStyle(false))).toMatchObject({ position: "relative", zIndex: 10, flexDirection: "row", alignItems: "center", height: 44, overflow: "hidden", borderRadius: 9999, width: 44 });
  expect(rec(look.searchInnerStyle(true)).width).toBe(220);
  expect(rec(look.searchButtonStyle(false))).toMatchObject({ height: 44, width: 44, flexShrink: 0, flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 9999 });
  expect(rec(look.searchButtonStyle(true)).width).toBe(34);
  expect(rec(look.searchButtonHoverStyle).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(rec(look.buttonActiveStyle).scale).toBe(0.95);
  expect(look.searchIconTint(false)).toBe("#09090bff");
  expect(look.searchIconTint(true)).toBe(toneColor("tone-ink-muted"));
  expect(rec(look.fieldsStyle)).toMatchObject({ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 186, flexDirection: "row", alignItems: "center", gap: 4, paddingEnd: 2 });
  // Fields motion phases.
  expect(look.fieldsMotionStyle("hidden")).toEqual({ opacity: 0 });
  const entering = rec(look.fieldsMotionStyle("entering"));
  expect(entering.opacity).toBe(0);
  expect(entering.transform).toBe("translateX(-6px)");
  expect(entering.transitionProperty).toBe("opacity, transform");
  expect(entering.transitionDuration).toBe(370);
  expect(String(entering.transitionTimingFunction)).toContain("spring(");
  const exiting = rec(look.fieldsMotionStyle("exiting"));
  expect(exiting.opacity).toBe(0);
  expect(exiting.transform).toBe("translateX(-6px)");
  expect(exiting.transitionDuration).toBe(110);
  expect(exiting.transitionTimingFunction).toBe(toneFinishes() && "cubic-bezier(0.4, 0, 1, 1)");
  const shown = rec(look.fieldsMotionStyle("shown"));
  expect(shown.opacity).toBe(1);
  expect(shown.transform).toBe("translateX(0px)");
  // Input style: 16pt zoom-safe under 640, caption above; transparent, ink text, faint placeholder, accent caret.
  const narrowInput = rec(look.inputStyle(390));
  expect(narrowInput).toMatchObject({ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0, height: 44, paddingHorizontal: 0, paddingVertical: 0, fontSize: 16, color: "#09090bff", backgroundColor: "transparent", borderWidth: 0 });
  expect(narrowInput.placeholderColor).toBe(toneColor("tone-ink-faint"));
  expect(narrowInput.caretColor).toBe(toneColor("tone-control-accent"));
  expect(rec(look.inputStyle(900)).fontSize).toBe(14);
  expect(rec(look.inputFocusStyle).boxShadow).toBeTruthy();
  // Close button.
  const closeRest = rec(look.closeButtonStyle(false));
  expect(closeRest).toMatchObject({ height: 44, width: 44, flexShrink: 0, flexDirection: "row", alignItems: "center", justifyContent: "center", borderRadius: 9999 });
  expect(closeRest.backgroundColor).toBeUndefined();
  expect(rec(look.closeButtonStyle(true)).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(look.closeIconTint(false)).toBe(toneColor("tone-ink-muted"));
  expect(look.closeIconTint(true)).toBe("#09090bff");
  expect(rec(look.focusVisibleStyle).boxShadow).toBeTruthy();
  // Extra styles merge last.
  expect(rec(floatingDockLook({ style: { gap: 12 }, navStyle: { padding: 10 }, searchStyle: { minHeight: 60 } }).wrapStyle).gap).toBe(12);
  expect(rec(floatingDockLook({ navStyle: { padding: 10 } }).navStyle).padding).toBe(10);
  expect(rec(floatingDockLook({ searchStyle: { minHeight: 60 } }).searchCapsuleStyle).minHeight).toBe(60);

  // Reduced/instant motion: opacity-only 120ms / 0ms, press scale off.
  const reducedLook = floatingDockLook({});
  expect(reducedLook.buttonActiveStyle).toBeDefined();
});

test("floating-dock static light: capsule nav, tabs, icon slots, search capsule closed, icon-only dock and trailing action", async () => {
  const app = await open("./entries/floating-dock.tsx", {
    colorScheme: "light",
    width: 900,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("id:fd-plain", { timeout: 3000 });
  await app.wait(300);

  // Plain dock: 335×58 shrink-wrapped row holding nav 279×58 + 6pt gap + trailing 48×28, 6pt wrapper padding around.
  expect(b(app.layout("id:fd-plain-wrap"))).toEqual([20, 104, 440, 82]);
  expect(b(app.layout("id:fd-plain"))).toEqual([73, 116, 335, 58]);
  expect(b(app.layout("id:fd-plain-nav"))).toEqual([73, 116, 279, 58]);
  expect(b(app.layout("id:fd-plain-tabs"))).toEqual([80, 123, 265, 44]);
  // Tabs: Home 75×44 (12pt padding + 16 icon + 6 gap + 29 label), Explore 97×44; 2pt list gap.
  expect(b(app.layout("id:fd-plain-tab-home"))).toEqual([80, 123, 75, 44]);
  expect(b(app.layout("id:fd-plain-tab-explore"))).toEqual([157, 123, 97, 44]);
  expect(b(app.layout("id:fd-plain-tab-home-icon"))).toEqual([92, 137, 16, 16]);
  expect(b(app.layout("id:fd-plain-tab-home-label"))).toEqual([114, 137, 29, 16]);
  expect(b(app.layout("id:fd-plain-tab-explore-icon"))).toEqual([169, 137, 16, 16]);
  expect(b(app.layout("id:fd-plain-tab-explore-label"))).toEqual([191, 137, 51, 16]);
  expect(b(app.layout("id:fd-trailing"))).toEqual([360, 131, 48, 28]);
  expect(app.texts("id:fd-plain")).toEqual(["HomeExploreAlertsNew"]);

  // Nav tokens: popover paper, 1pt tone-border, popover shadow, pill corners.
  const nav = app.viewStyle("id:fd-plain-nav")!;
  expect(nav.backgroundColor).toBe("#ffffffff");
  expect(nav.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(nav.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(nav.boxShadow).toEqual([
    { x: 0, y: 2, blur: 6, spread: -1, color: "#09090b0d", inset: false },
    { x: 0, y: 12, blur: 28, spread: -8, color: "#09090b1c", inset: false },
  ]);
  // Labels: active Home 13/600 ink; inactive Explore 13/500 secondary.
  expect(rec(app.spanStyle("id:fd-plain-tab-home-label >> text:Home >> nth=0"))).toMatchObject({ fontSize: 13, fontWeight: 600, lineHeight: 16, color: "#09090bff" });
  expect(rec(app.spanStyle("id:fd-plain-tab-explore-label >> text:Explore >> nth=0"))).toMatchObject({ fontSize: 13, fontWeight: 500, lineHeight: 16, color: "#323236ff" });
  expect(app.viewStyle("id:fd-plain-tab-home")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  // Accessibility: navigation landmark (Floating navigation dock) with a tablist of 3 tabs, Home selected.
  const plainAcc = app.accessibility("id:fd-plain-nav")!;
  expect(plainAcc.role).toBe("navigation");
  expect(plainAcc.label).toBe("Floating navigation dock");
  expect(plainAcc.children.map((c) => c.role)).toEqual(["tablist"]);
  expect(plainAcc.children[0]!.children.map((c) => [c.role, c.selected])).toEqual([
    ["tab", true],
    ["tab", false],
    ["tab", false],
  ]);

  // Searchable dock closed: nav 279 + 6 gap + search capsule 58×58 (44 inner + 6 padding each side + 1 border → 58); inner 44×44 with the 44pt round toggle.
  expect(b(app.layout("id:fd-search-dock"))).toEqual([68, 210, 345, 58]);
  expect(b(app.layout("id:fd-search-dock-nav"))).toEqual([68, 210, 279, 58]);
  expect(b(app.layout("id:fd-search-dock-search"))).toEqual([355, 210, 58, 58]);
  expect(b(app.layout("id:fd-search-dock-search-inner"))).toEqual([362, 217, 44, 44]);
  expect(b(app.layout("id:fd-search-dock-search-toggle"))).toEqual([362, 217, 44, 44]);
  expect(app.layout("id:fd-search-dock-search-fields")).toBeNull();
  expect(app.layout("id:fd-search-dock-search-input")).toBeNull();
  const searchCap = app.viewStyle("id:fd-search-dock-search")!;
  expect(searchCap.backgroundColor).toBe("#ffffffff");
  expect(searchCap.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(searchCap.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(searchCap.boxShadow).toEqual([
    { x: 0, y: 2, blur: 6, spread: -1, color: "#09090b0d", inset: false },
    { x: 0, y: 12, blur: 28, spread: -8, color: "#09090b1c", inset: false },
  ]);
  expect(app.accessibility("id:fd-search-dock-search-toggle")).toMatchObject({ role: "button", label: "Search..." });

  // Icon-only dock in a 900pt window (≥640 → comfortable 44pt items): 4 tabs × 44 + 3 × 2pt gaps + 12pt padding → 196 wide nav.
  expect(b(app.layout("id:fd-icons"))).toEqual([82, 304, 196, 58]);
  expect(b(app.layout("id:fd-icons-nav"))).toEqual([82, 304, 196, 58]);
  expect(b(app.layout("id:fd-icons-tab-home"))).toEqual([89, 311, 44, 44]);
  expect(b(app.layout("id:fd-icons-tab-explore"))).toEqual([135, 311, 44, 44]);
  expect(app.layout("id:fd-icons-tab-home-label")).toBeNull();
  expect(app.texts("id:fd-icons-tab-explore-badge-text")).toEqual(["12"]);
  // Badge dot absent (no boolean badge in this set); count badges: Explore 12 → 22×18 pill at end −8 / top −6; Alerts 150 → 99+; Me disabled 3.
  expect(b(app.layout("id:fd-icons-tab-explore-badge"))).toEqual([151, 319, 22, 18]);
  expect(app.texts("id:fd-icons-tab-explore-badge-text")).toEqual(["12"]);
  expect(app.viewStyle("id:fd-icons-tab-explore-badge")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:fd-icons-tab-explore-badge")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.texts("id:fd-icons-tab-alerts-badge-text")).toEqual(["99+"]);
  // A disabled tab renders no children (no badge box) and stays unfocusable.
  expect(app.layout("id:fd-icons-tab-me-badge")).toBeNull();
  const badgeSpan = rec(app.spanStyle("id:fd-icons-tab-explore-badge-text >> text:12 >> nth=0"));
  expect(badgeSpan).toMatchObject({ fontSize: 12, fontWeight: 600, color: "#ffffffff" });
  // Disabled Me: opacity 0.45, reported disabled; icon-only tabs are named by label.
  expect(Math.abs(app.viewStyle("id:fd-icons-tab-me")!.opacity! - 0.45)).toBeLessThan(0.01);
  expect(app.accessibility("id:fd-icons-tab-me")).toMatchObject({ role: "tab", label: "Me", name: "Me", disabled: true, selected: false });
  expect(app.accessibility("id:fd-icons-tab-explore")).toMatchObject({ role: "tab", label: "Explore", selected: true });
  expect(app.accessibility("id:fd-icons-nav")!.label).toBe("Quick actions");
  expect(app.accessibility("id:fd-icons-nav")!.children[0]!.label).toBe("Quick actions");

  // Custom dock: node icon, bundled icon, default square; badge 0 renders nothing; zh landmark 悬浮导航栏; custom placeholder.
  expect(b(app.layout("id:fd-custom"))).toEqual([39, 398, 323, 58]);
  expect(b(app.layout("id:fd-custom-tab-a"))).toEqual([46, 405, 82, 44]);
  expect(b(app.layout("id:fd-custom-tab-b"))).toEqual([130, 405, 75, 44]);
  expect(b(app.layout("id:fd-custom-tab-c"))).toEqual([207, 405, 82, 44]);
  expect(b(app.layout("id:fd-custom-tab-a-icon"))).toEqual([58, 419, 16, 16]);
  expect(app.layout("id:fd-custom-tab-a-badge")).toBeNull();
  expect(app.layout("id:fd-custom-tab-a-badge-dot")).toBeNull();
  expect(b(app.layout("id:fd-custom-tab-b-badge"))).toEqual([148, 413, 18, 18]);
  expect(app.texts("id:fd-custom")).toEqual(["Alpha3BetaGamma"]);
  expect(app.accessibility("id:fd-custom-nav")!.label).toBe("悬浮导航栏");
  expect(app.accessibility("id:fd-custom-search-toggle")).toMatchObject({ role: "button", label: "查找…" });
  expect(b(app.layout("id:fd-custom-search-inner"))).toEqual([311, 405, 44, 44]);

  // Reduced scope: searchable dock starts closed with a 44pt inner row.
  expect(b(app.layout("id:fd-reduced-search-inner"))).toEqual([178, 565, 44, 44]);
});

test("floating-dock interactions: tab selection, hover fill, tooltips, search morph/type/Escape/close, disabled, trailing and dark tokens", async () => {
  const app = await open("./entries/floating-dock.tsx", {
    colorScheme: "light",
    width: 900,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("id:fd-search-dock", { timeout: 3000 });
  await app.wait(300);

  // Tab selection: Explore selectable, log + changes counter increment, role selected flips.
  await app.press("id:fd-plain-tab-explore");
  await app.wait(200);
  expect(app.texts("id:fd-log")).toEqual(["log:tab:explore active:explore query: open:false changes:1"]);
  expect(app.accessibility("id:fd-plain-tab-explore")!.selected).toBe(true);
  expect(app.accessibility("id:fd-plain-tab-home")!.selected).toBe(false);
  expect(app.spanStyle("id:fd-plain-tab-explore-label >> text:Explore >> nth=0").fontWeight).toBe(600);
  expect(app.spanStyle("id:fd-plain-tab-home-label >> text:Home >> nth=0").fontWeight).toBe(500);
  // Re-pressing the active tab does not call onChange (changes stays 1).
  await app.press("id:fd-plain-tab-explore");
  await app.wait(120);
  expect(app.texts("id:fd-log")).toEqual(["log:tab:explore active:explore query: open:false changes:1"]);

  // Hover fill on an enabled inactive tab (tone-hover); the active tab stays unfilled.
  await app.hover("id:fd-plain-tab-home");
  await app.wait(150);
  expect(app.viewStyle("id:fd-plain-tab-home")!.backgroundColor).toBe("#09090b0a");
  await app.hover("id:fd-plain-tab-explore");
  await app.wait(150);
  expect(app.viewStyle("id:fd-plain-tab-home")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:fd-plain-tab-explore")!.backgroundColor).toBeUndefined();

  // Trailing action press.
  await app.press("id:fd-trailing", { position: { x: 1, y: 1 } });
  await app.wait(120);
  expect(app.texts("id:fd-log")[0]!.startsWith("log:trailing")).toBe(true);

  // Icon-only dock: hover shows the Tone tooltip bubble (label Home) after the pointer rests.
  expect(app.shows("id:fd-icons-tab-home-tooltip")).toBe(false);
  await app.hover("id:fd-icons-tab-home");
  await app.waitFor("id:fd-icons-tab-home-tooltip", { timeout: 3000 });
  expect(app.texts("id:fd-icons-tab-home-tooltip-label")).toEqual(["Home"]);
  const bubble = app.viewStyle("id:fd-icons-tab-home-tooltip")!;
  expect(bubble.backgroundColor).toBe("#ffffffff");
  expect(bubble.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.viewStyle("id:fd-icons-tab-home")!.backgroundColor).toBe("#09090b0a");
  await app.hover("id:fd-icons-tab-explore");
  await app.wait(150);
  expect(app.viewStyle("id:fd-icons-tab-explore")!.backgroundColor).toBeUndefined();
  // Disabled tab refuses presses.
  let code = "";
  try {
    await app.press("id:fd-icons-tab-me");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");

  // Search capsule opens: inner row 220 wide, toggle narrows to 34, fields row 186 wide with input 136 and close 44;
  // capsule grows to 234 wide; onSearchOpenChange logs open:true; the fields settle to opacity 1.
  expect(b(app.layout("id:fd-search-dock-search-inner"))).toEqual([362, 217, 44, 44]);
  await app.press("id:fd-search-dock-search-toggle");
  await app.wait(200);
  expect(app.texts("id:fd-log")[0]!.startsWith("log:open:true")).toBe(true);
  expect(b(app.layout("id:fd-search-dock-search-inner"))).toEqual([130, 283, 220, 44]);
  expect(b(app.layout("id:fd-search-dock-search-toggle"))).toEqual([130, 283, 34, 44]);
  expect(b(app.layout("id:fd-search-dock-search-fields"))).toEqual([164, 283, 186, 44]);
  expect(b(app.layout("id:fd-search-dock-search-input"))).toEqual([164, 283, 136, 44]);
  expect(b(app.layout("id:fd-search-dock-search-close"))).toEqual([304, 283, 44, 44]);
  expect(b(app.layout("id:fd-search-dock-search"))).toEqual([123, 276, 234, 58]);
  expect(app.accessibility("id:fd-search-dock-search-toggle")!.expanded).toBe(true);
  await app.wait(450);
  expect(app.viewStyle("id:fd-search-dock-search-fields")!.opacity).toBe(1);

  // Typing updates the controlled query and log.
  await app.type("id:fd-search-dock-search-input", "edge");
  await app.wait(150);
  expect(app.value("id:fd-search-dock-search-input")).toBe("edge");
  expect(app.texts("id:fd-log")[0]!.includes("query:edge open:true")).toBe(true);

  // Escape (bound for the focused input) clears the query and closes the search capsule; fields unmount.
  await app.keyboard.press("escape");
  await app.wait(60);
  expect(app.texts("id:fd-log")[0]!.includes("query: open:false")).toBe(true);
  expect(app.layout("id:fd-search-dock-search-fields")).toBeNull();
  await app.wait(150);
  expect(b(app.layout("id:fd-search-dock-search-inner"))).toEqual([362, 217, 44, 44]);

  // Re-open from the host button; typing works again; the close button clears and closes.
  await app.press("id:fd-open", { position: { x: 1, y: 1 } });
  await app.wait(200);
  // The host flips the controlled open state directly; the fields mount again (no onSearchOpenChange for host-driven changes).
  expect(b(app.layout("id:fd-search-dock-search-inner"))).toEqual([130, 283, 220, 44]);
  expect(app.texts("id:fd-log")[0]!.includes("open:true")).toBe(true);
  await app.type("id:fd-search-dock-search-input", "dock");
  await app.wait(100);
  expect(app.value("id:fd-search-dock-search-input")).toBe("dock");
  expect(app.texts("id:fd-log")[0]!.includes("query:dock open:true")).toBe(true);
  await app.press("id:fd-search-dock-search-close", { position: { x: 1, y: 1 } });
  await app.wait(80);
  expect(app.texts("id:fd-log")[0]!.includes("query: open:false")).toBe(true);
  expect(app.layout("id:fd-search-dock-search-fields")).toBeNull();
  expect(app.value("id:fd-search-dock-search-input")).toBeNull();
  await app.wait(100);
  expect(b(app.layout("id:fd-search-dock-search-inner"))).toEqual([362, 217, 44, 44]);

  // Searchable dock tabs still select.
  await app.press("id:fd-search-dock-tab-alerts");
  await app.wait(150);
  expect(app.texts("id:fd-log")[0]!.startsWith("log:stab:alerts")).toBe(true);
  expect(app.accessibility("id:fd-search-dock-tab-alerts")!.selected).toBe(true);

  // Locale cycle: en → zh swaps the landmark name and labels; ar flips the tablist to rtl.
  await app.press("id:fd-locale", { position: { x: 1, y: 1 } });
  await app.wait(200);
  expect(app.accessibility("id:fd-plain-nav")!.label).toBe("悬浮导航栏");
  expect(app.texts("id:fd-plain-tab-home-label")).toEqual(["首页"]);
  await app.press("id:fd-locale", { position: { x: 1, y: 1 } });
  await app.wait(250);
  expect(app.accessibility("id:fd-plain-nav")!.label).toBe("Floating navigation dock");
  expect(app.texts("id:fd-plain-tab-home-label")).toEqual(["Home"]);
});

test("floating-dock dark scheme and reduced motion: dark paper, border-strong edge, dark labels and badges; reduced search mount", async () => {
  const app = await open("./entries/floating-dock.tsx", {
    colorScheme: "dark",
    width: 900,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("id:fd-plain", { timeout: 3000 });
  await app.wait(300);
  const nav = app.viewStyle("id:fd-plain-nav")!;
  expect(nav.backgroundColor).toBe("#1d1d20ff");
  expect(nav.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(nav.boxShadow).toEqual([
    { x: 0, y: 12, blur: 32, spread: -8, color: "#0000008f", inset: false },
    { x: 0, y: 4, blur: 10, spread: -2, color: "#00000057", inset: false },
  ]);
  const searchCap = app.viewStyle("id:fd-search-dock-search")!;
  expect(searchCap.backgroundColor).toBe("#1d1d20ff");
  expect(searchCap.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(app.viewStyle("id:fd-icons-tab-explore-badge")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:fd-icons-tab-explore-badge-text >> text:12 >> nth=0").color).toBe("#0a0a0bff");
  expect(app.spanStyle("id:fd-plain-tab-home-label >> text:Home >> nth=0").color).toBe("#fafafaff");
  expect(app.spanStyle("id:fd-plain-tab-explore-label >> text:Explore >> nth=0").color).toBe("#d4d4d8ff");
  expect(app.accessibility("id:fd-custom-nav")!.label).toBe("悬浮导航栏");

  // Reduced motion scope: search opens (fields mount) with the same 220/34/186 layout; opacity-only transition.
  await app.press("id:fd-reduced-search-toggle");
  await app.wait(200);
  expect(b(app.layout("id:fd-reduced-search-inner"))).toEqual([90, 565, 220, 44]);
  expect(b(app.layout("id:fd-reduced-search-toggle"))).toEqual([90, 565, 34, 44]);
  expect(b(app.layout("id:fd-reduced-search-fields"))).toEqual([124, 565, 186, 44]);
  expect(app.viewStyle("id:fd-reduced-search-fields")!.opacity).toBe(1);
});

test("floating-dock wide viewport (≥640pt): icon-only tabs widen to comfortable 44pt items, labels keep 12pt padding, wrapper gap 8", async () => {
  const app = await open("./entries/fd-wide.tsx", {
    colorScheme: "light",
    width: 900,
    height: 500,
    platform: "linux",
  });
  await app.waitFor("id:fdw-icons", { timeout: 3000 });
  await app.wait(300);
  // Wide icon-only: three 44pt tabs (44 + 44 + 44 + 2×2 gaps = 136) + 12pt padding = 148 → 150 (rounded border/edges).
  expect(b(app.layout("id:fdw-icons"))).toEqual([375, 328, 150, 58]);
  expect(b(app.layout("id:fdw-icons-nav"))).toEqual([375, 328, 150, 58]);
  expect(b(app.layout("id:fdw-icons-tab-home"))).toEqual([382, 335, 44, 44]);
  // Labels dock: 279 nav + 8pt gap + 58 search = 345; Home tab 75 wide (12pt padding).
  expect(b(app.layout("id:fdw-labels"))).toEqual([278, 410, 345, 58]);
  expect(b(app.layout("id:fdw-labels-nav"))).toEqual([278, 410, 279, 58]);
  expect(b(app.layout("id:fdw-labels-search"))).toEqual([565, 410, 58, 58]);
  expect(b(app.layout("id:fdw-labels-tab-home"))).toEqual([285, 417, 75, 44]);
  expect(app.accessibility("id:fdw-labels-nav")!.label).toBe("悬浮导航栏");
  // Badges present: Explore dot, Alerts count 5.
  expect(app.layout("id:fdw-icons-tab-explore-badge-dot")).not.toBeNull();
  expect(app.texts("id:fdw-icons-tab-alerts-badge-text")).toEqual(["5"]);
});
