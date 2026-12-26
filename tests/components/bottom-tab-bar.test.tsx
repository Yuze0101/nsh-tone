import { expect, open, test } from "nsh/test";
import {
  BOTTOM_TAB_BAR_BADGE_DOT_END,
  BOTTOM_TAB_BAR_BADGE_DOT_SIZE,
  BOTTOM_TAB_BAR_BADGE_DOT_TOP,
  BOTTOM_TAB_BAR_BADGE_END,
  BOTTOM_TAB_BAR_BADGE_FONT_SIZE,
  BOTTOM_TAB_BAR_BADGE_FONT_WEIGHT,
  BOTTOM_TAB_BAR_BADGE_HEIGHT,
  BOTTOM_TAB_BAR_BADGE_MAX,
  BOTTOM_TAB_BAR_BADGE_MIN_WIDTH,
  BOTTOM_TAB_BAR_BADGE_PAD_X,
  BOTTOM_TAB_BAR_BADGE_TOP,
  BOTTOM_TAB_BAR_DEFAULT_POSITION,
  BOTTOM_TAB_BAR_DISABLED_OPACITY,
  BOTTOM_TAB_BAR_FIXED,
  BOTTOM_TAB_BAR_GAP,
  BOTTOM_TAB_BAR_ICON_BOX,
  BOTTOM_TAB_BAR_ICON_SIZE,
  BOTTOM_TAB_BAR_ITEM_GAP,
  BOTTOM_TAB_BAR_ITEM_MIN_HEIGHT,
  BOTTOM_TAB_BAR_ITEM_PAD_X,
  BOTTOM_TAB_BAR_ITEM_PAD_Y,
  BOTTOM_TAB_BAR_LABEL_LINE_HEIGHT,
  BOTTOM_TAB_BAR_LABEL_SIZE,
  BOTTOM_TAB_BAR_LABEL_WEIGHT,
  BOTTOM_TAB_BAR_LABEL_WEIGHT_ACTIVE,
  BOTTOM_TAB_BAR_MAX_WIDTH,
  BOTTOM_TAB_BAR_PAD,
  BOTTOM_TAB_BAR_POSITIONS,
  BOTTOM_TAB_BAR_SPACE,
  BOTTOM_TAB_BAR_SPRING,
  BOTTOM_TAB_BAR_WRAP_PAD_BOTTOM,
  BOTTOM_TAB_BAR_WRAP_PAD_TOP,
  BOTTOM_TAB_BAR_WRAP_PAD_X,
  bottomTabBarBottomPadding,
  bottomTabBarLook,
  bottomTabBarSidePadding,
  resolveBottomTabBarBadge,
  resolveBottomTabBarDirection,
  resolveBottomTabBarLabel,
  resolveBottomTabBarPosition,
  toneColor,
  toneFinishes,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};
const findNode = (n: any, id: string): any => {
  if (n.testID === id) return n;
  for (const c of n.children ?? []) {
    const r = findNode(c, id);
    if (r) return r;
  }
  return null;
};

test("bottom-tab-bar foundation: constants, position, label, direction, badge, padding and look styles", () => {
  expect(BOTTOM_TAB_BAR_DEFAULT_POSITION).toBe("sticky");
  expect(BOTTOM_TAB_BAR_FIXED).toBe("fixed");
  expect(BOTTOM_TAB_BAR_POSITIONS).toEqual(["fixed", "sticky", "static"]);
  expect(BOTTOM_TAB_BAR_MAX_WIDTH).toBe(380);
  expect(BOTTOM_TAB_BAR_SPACE).toBe(6);
  expect(BOTTOM_TAB_BAR_PAD).toBe(6);
  expect(BOTTOM_TAB_BAR_GAP).toBe(4);
  expect(BOTTOM_TAB_BAR_ITEM_MIN_HEIGHT).toBe(44);
  expect(BOTTOM_TAB_BAR_ITEM_PAD_X).toBe(4);
  expect(BOTTOM_TAB_BAR_ITEM_PAD_Y).toBe(4);
  expect(BOTTOM_TAB_BAR_ITEM_GAP).toBe(2);
  expect(BOTTOM_TAB_BAR_ICON_BOX).toBe(20);
  expect(BOTTOM_TAB_BAR_ICON_SIZE).toBe(16);
  expect(BOTTOM_TAB_BAR_LABEL_SIZE).toBe(13);
  expect(BOTTOM_TAB_BAR_LABEL_LINE_HEIGHT).toBe(16);
  expect(BOTTOM_TAB_BAR_LABEL_WEIGHT).toBe(500);
  expect(BOTTOM_TAB_BAR_LABEL_WEIGHT_ACTIVE).toBe(600);
  expect(BOTTOM_TAB_BAR_BADGE_DOT_SIZE).toBe(6);
  expect(BOTTOM_TAB_BAR_BADGE_DOT_END).toBe(-4);
  expect(BOTTOM_TAB_BAR_BADGE_DOT_TOP).toBe(-2);
  expect(BOTTOM_TAB_BAR_BADGE_HEIGHT).toBe(18);
  expect(BOTTOM_TAB_BAR_BADGE_MIN_WIDTH).toBe(18);
  expect(BOTTOM_TAB_BAR_BADGE_PAD_X).toBe(4);
  expect(BOTTOM_TAB_BAR_BADGE_END).toBe(-10);
  expect(BOTTOM_TAB_BAR_BADGE_TOP).toBe(-6);
  expect(BOTTOM_TAB_BAR_BADGE_FONT_SIZE).toBe(12);
  expect(BOTTOM_TAB_BAR_BADGE_FONT_WEIGHT).toBe(600);
  expect(BOTTOM_TAB_BAR_BADGE_MAX).toBe(99);
  expect(BOTTOM_TAB_BAR_DISABLED_OPACITY).toBe(0.45);
  expect(BOTTOM_TAB_BAR_WRAP_PAD_TOP).toBe(6);
  expect(BOTTOM_TAB_BAR_WRAP_PAD_X).toBe(12);
  expect(BOTTOM_TAB_BAR_WRAP_PAD_BOTTOM).toBe(10);
  expect(BOTTOM_TAB_BAR_SPRING).toEqual({ stiffness: 520, damping: 38, mass: 0.9 });

  // Position normalization: fixed/sticky/static; unknown → sticky.
  expect(resolveBottomTabBarPosition("fixed")).toBe("fixed");
  expect(resolveBottomTabBarPosition("sticky")).toBe("sticky");
  expect(resolveBottomTabBarPosition("static")).toBe("static");
  expect(resolveBottomTabBarPosition(undefined)).toBe("sticky");
  expect(resolveBottomTabBarPosition("absolute")).toBe("sticky");

  // Landmark name: explicit wins, else 主导航 / Main navigation.
  expect(resolveBottomTabBarLabel(undefined, "en")).toBe("Main navigation");
  expect(resolveBottomTabBarLabel(undefined, "zh")).toBe("主导航");
  expect(resolveBottomTabBarLabel(undefined, "zh-TW")).toBe("主导航");
  expect(resolveBottomTabBarLabel(undefined, undefined)).toBe("Main navigation");
  expect(resolveBottomTabBarLabel("Sections", "zh")).toBe("Sections");
  expect(resolveBottomTabBarLabel("", "zh")).toBe("主导航");
  expect(resolveBottomTabBarLabel(null, "en")).toBe("Main navigation");

  // Direction.
  expect(resolveBottomTabBarDirection("en")).toBe("ltr");
  expect(resolveBottomTabBarDirection("zh")).toBe("ltr");
  expect(resolveBottomTabBarDirection("ar")).toBe("rtl");
  expect(resolveBottomTabBarDirection("he-IL")).toBe("rtl");
  expect(resolveBottomTabBarDirection(undefined)).toBe("ltr");

  // Badges: true → dot; positive → count (`99+` past 99); 0 / false / negative / NaN / undefined → none.
  expect(resolveBottomTabBarBadge(true)).toEqual({ kind: "dot", text: "" });
  expect(resolveBottomTabBarBadge(1)).toEqual({ kind: "count", text: "1" });
  expect(resolveBottomTabBarBadge(12)).toEqual({ kind: "count", text: "12" });
  expect(resolveBottomTabBarBadge(99)).toEqual({ kind: "count", text: "99" });
  expect(resolveBottomTabBarBadge(100)).toEqual({ kind: "count", text: "99+" });
  expect(resolveBottomTabBarBadge(150)).toEqual({ kind: "count", text: "99+" });
  expect(resolveBottomTabBarBadge(0.5)).toEqual({ kind: "none", text: "" });
  expect(resolveBottomTabBarBadge(0)).toEqual({ kind: "none", text: "" });
  expect(resolveBottomTabBarBadge(-3)).toEqual({ kind: "none", text: "" });
  expect(resolveBottomTabBarBadge(false)).toEqual({ kind: "none", text: "" });
  expect(resolveBottomTabBarBadge(Number.NaN)).toEqual({ kind: "none", text: "" });
  expect(resolveBottomTabBarBadge(undefined)).toEqual({ kind: "none", text: "" });
  expect(resolveBottomTabBarBadge(null)).toEqual({ kind: "none", text: "" });

  // Safe padding floors.
  expect(bottomTabBarSidePadding(undefined)).toBe(12);
  expect(bottomTabBarSidePadding(0)).toBe(12);
  expect(bottomTabBarSidePadding(8)).toBe(12);
  expect(bottomTabBarSidePadding(20)).toBe(20);
  expect(bottomTabBarSidePadding(Number.NaN)).toBe(12);
  expect(bottomTabBarBottomPadding(undefined)).toBe(10);
  expect(bottomTabBarBottomPadding(0)).toBe(10);
  expect(bottomTabBarBottomPadding(6)).toBe(10);
  expect(bottomTabBarBottomPadding(34)).toBe(34);

  // Look: default sticky.
  const look = bottomTabBarLook();
  expect(look.position).toBe("sticky");
  expect(look.rtl).toBe(false);
  expect(look.label).toBe("Main navigation");
  expect(look.showEdge).toBe(true);
  expect(look.isFixed).toBe(false);
  expect(look.pillMotion).toBe(true);
  const wrap = rec(look.wrapStyle);
  expect(wrap).toMatchObject({
    flexDirection: "row",
    justifyContent: "center",
    width: "100%",
    pointerEvents: "none",
    paddingTop: 6,
    paddingLeft: 12,
    paddingRight: 12,
    paddingBottom: 10,
    position: "sticky",
    bottom: 0,
    zIndex: 40,
  });
  expect(wrap.top).toBeUndefined();
  // Fixed → Overlay layer at the root bottom; wrapper itself relative (no fixed positioning, TONE-021).
  const fixed = bottomTabBarLook({ position: BOTTOM_TAB_BAR_FIXED });
  expect(fixed.position).toBe(BOTTOM_TAB_BAR_FIXED);
  expect(fixed.isFixed).toBe(true);
  expect(fixed.showEdge).toBe(true);
  expect(rec(fixed.wrapStyle).position).toBe("relative");
  expect(rec(fixed.overlayStyle)).toEqual({ left: 0, right: 0, bottom: 0 });
  // Static → relative, no edge layer.
  const still = bottomTabBarLook({ position: "static" });
  expect(still.position).toBe("static");
  expect(rec(still.wrapStyle).position).toBe("relative");
  expect(rec(still.wrapStyle).zIndex).toBeUndefined();
  expect(rec(still.wrapStyle).bottom).toBeUndefined();
  expect(still.showEdge).toBe(false);

  // Nav capsule: popover paper, 1pt border, popover shadow, pill corners, 6pt padding, 380 max width, 56 min height, overflow visible.
  const nav = rec(look.navStyle);
  expect(nav).toMatchObject({
    position: "relative",
    zIndex: 1,
    pointerEvents: "auto",
    width: "100%",
    maxWidth: 380,
    minHeight: 56,
    padding: 6,
    borderRadius: 9999,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "visible",
  });
  expect(nav.backgroundColor).toBe("#ffffffff");
  expect(nav.borderColor).toBe("#e8e8ebff");
  expect(nav.boxShadow).toEqual(toneFinishes().elevation.shadowPopover);

  // List grid: equal columns, 4pt gap, direction, z 10.
  expect(rec(bottomTabBarLook({ itemsCount: 4 }).listStyle)).toEqual({
    position: "relative",
    zIndex: 10,
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: 4,
    alignItems: "stretch",
    width: "100%",
    direction: "ltr",
  });
  expect(rec(bottomTabBarLook({ itemsCount: 0 }).listStyle).gridTemplateColumns).toBe("repeat(1, minmax(0, 1fr))");
  expect(rec(bottomTabBarLook({ itemsCount: 3, locale: "ar" }).listStyle).direction).toBe("rtl");
  expect(bottomTabBarLook({ itemsCount: 3, locale: "ar" }).rtl).toBe(true);

  // Item: 44pt min height column, pill corners, 4x4 padding, 2 gap, overflow not hidden.
  const itemActive = rec(look.itemStyle({ active: true, disabled: false }));
  expect(itemActive).toMatchObject({
    position: "relative",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    gap: 2,
    paddingHorizontal: 4,
    paddingVertical: 4,
    borderRadius: 9999,
    borderCurve: "continuous",
  });
  expect(itemActive.opacity).toBeUndefined();
  expect(rec(look.itemStyle({ active: false, disabled: true })).opacity).toBe(0.45);

  // Active pill (indicator): solid paper surface light, tone-border edge, shadowXs, pill corners, pointer transparent.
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

  // Icon box, tints, labels.
  expect(rec(look.iconBoxStyle)).toMatchObject({ position: "relative", width: 20, height: 20, alignItems: "center", justifyContent: "center", overflow: "visible" });
  expect(look.iconTint({ active: true, disabled: false })).toBe("#09090bff");
  expect(look.iconTint({ active: false, disabled: false })).toBe("#323236ff");
  const activeLabel = rec(look.labelStyle({ active: true, disabled: false }));
  expect(activeLabel).toMatchObject({
    position: "relative",
    maxWidth: "100%",
    fontSize: 13,
    lineHeight: 16,
    fontWeight: 600,
    color: "#09090bff",
    textAlign: "center",
    numberOfLines: 1,
    textOverflow: "ellipsis",
  });
  const inactiveLabel = rec(look.labelStyle({ active: false, disabled: false }));
  expect(inactiveLabel.fontWeight).toBe(500);
  expect(inactiveLabel.color).toBe("#323236ff");

  // Badges: dot and count pill.
  const dot = rec(look.badgeDotStyle);
  expect(dot).toMatchObject({ position: "absolute", end: -4, top: -2, width: 6, height: 6, borderRadius: 3, pointerEvents: "none" });
  expect(dot.backgroundColor).toBe(toneColor("tone-accent"));
  const count = rec(look.badgeCountStyle);
  expect(count).toMatchObject({
    position: "absolute",
    end: -10,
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
  expect(rec(look.focusVisibleStyle).boxShadow).toBeTruthy();

  // Edge feather layer: absolute fill behind the capsule; platform-dependent wash vs slices.
  const edge = rec(look.edgeLayerStyle);
  expect(edge).toMatchObject({ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" });
  if (look.edgeSliceCount > 0) {
    expect(look.edgeSliceCount).toBe(4);
    expect(edge.backgroundImage).toBeUndefined();
  } else {
    expect(String(edge.backgroundImage)).toContain("linear-gradient");
  }
  const slice = rec(look.edgeSliceStyle(0));
  expect(slice).toMatchObject({ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, pointerEvents: "none" });
  expect(String(slice.backdropFilter)).toContain("blur(");
  expect(String(slice.maskImage)).toContain("linear-gradient");
  expect(rec(look.edgeSliceStyle(99)).backdropFilter).toBeTruthy();
  // Extra style merges last.
  expect(rec(bottomTabBarLook({ style: { paddingLeft: 30 } }).wrapStyle).paddingLeft).toBe(30);
});

test("bottom-tab-bar static light: sticky capsule inside phone frame, tabs grid, icons, badges, labels and a11y", async () => {
  const app = await open("./entries/bottom-tab-bar.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1000,
    platform: "linux",
  });
  await app.waitFor("id:btb-sticky", { timeout: 3000 });
  await app.wait(300);

  // Phone frame 360×300, scrolled to its bottom: wrapper 358×76 pinned at the frame's bottom (117+300-76-1=340).
  expect(b(app.layout("id:btb-frame"))).toEqual([20, 117, 360, 300]);
  expect(b(app.layout("id:btb-sticky"))).toEqual([21, 340, 358, 76]);
  expect(b(app.layout("id:btb-sticky-edge"))).toEqual([21, 340, 358, 76]);
  // Capsule 334×60 inside 12pt side padding and 6/10 wrappers; tabs grid 320×46 (6pt padding).
  expect(b(app.layout("id:btb-sticky-nav"))).toEqual([33, 346, 334, 60]);
  expect(b(app.layout("id:btb-sticky-tabs"))).toEqual([40, 353, 320, 46]);
  // Four equal columns with 4pt gaps: 77pt each.
  expect(b(app.layout("id:btb-sticky-tab-home"))).toEqual([40, 353, 77, 46]);
  expect(b(app.layout("id:btb-sticky-tab-explore"))).toEqual([121, 353, 77, 46]);
  expect(b(app.layout("id:btb-sticky-tab-inbox"))![0]).toBe(202);
  expect(b(app.layout("id:btb-sticky-tab-me"))![2]).toBe(77);
  // Tab internals: 20pt icon box centred at the top, label 13pt below.
  expect(b(app.layout("id:btb-sticky-tab-home-icon"))).toEqual([69, 357, 20, 20]);
  expect(b(app.layout("id:btb-sticky-tab-home-label"))).toEqual([64, 379, 29, 16]);
  // Boolean badge → 6pt dot at the icon box's end (−4pt) and top (−2pt).
  expect(b(app.layout("id:btb-sticky-tab-explore-badge-dot"))).toEqual([168, 355, 6, 6]);
  // Numeric badge → 18pt count pill at end −10pt, top −6pt, 12pt text inside.
  expect(b(app.layout("id:btb-sticky-tab-inbox-badge"))).toEqual([239, 351, 22, 18]);
  expect(b(app.layout("id:btb-sticky-tab-inbox-badge-text"))).toEqual([243, 354, 14, 12]);
  expect(app.texts("id:btb-sticky")).toEqual(["HomeExplore12InboxMe"]);

  // Tokens: popover capsule with 1pt tone-border, popover shadow, pill corners.
  const navStyle = app.viewStyle("id:btb-sticky-nav")!;
  expect(navStyle.backgroundColor).toBe("#ffffffff");
  expect(navStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(navStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(navStyle.boxShadow).toEqual([
    { x: 0, y: 2, blur: 6, spread: -1, color: "#09090b0d", inset: false },
    { x: 0, y: 12, blur: 28, spread: -8, color: "#09090b1c", inset: false },
  ]);
  // Labels: active Home 13/600 ink; inactive Explore 13/500 secondary; badge text 12/600 on-accent tabular.
  const homeSpan = rec(app.spanStyle("id:btb-sticky-tab-home-label >> text:Home >> nth=0"));
  expect(homeSpan).toMatchObject({ fontSize: 13, fontWeight: 600, lineHeight: 16, color: "#09090bff" });
  const exploreSpan = rec(app.spanStyle("id:btb-sticky-tab-explore-label >> text:Explore >> nth=0"));
  expect(exploreSpan).toMatchObject({ fontSize: 13, fontWeight: 500, color: "#323236ff" });
  const badgeSpan = rec(app.spanStyle("id:btb-sticky-tab-inbox-badge-text >> text:12 >> nth=0"));
  expect(badgeSpan).toMatchObject({ fontSize: 12, fontWeight: 600, color: "#ffffffff" });
  // Dot is accent (ink in light), count pill is accent-solid.
  expect(app.viewStyle("id:btb-sticky-tab-explore-badge-dot")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:btb-sticky-tab-explore-badge-dot")!.cornerRadii).toEqual([3, 3, 3, 3]);
  expect(app.viewStyle("id:btb-sticky-tab-inbox-badge")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:btb-sticky-tab-inbox-badge")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);

  // Accessibility: navigation landmark named Main navigation containing a tablist of 4 tabs; badge text joins the name.
  const navAcc = app.accessibility("id:btb-sticky-nav")!;
  expect(navAcc.role).toBe("navigation");
  expect(navAcc.label).toBe("Main navigation");
  expect(navAcc.children.map((c) => c.role)).toEqual(["tablist"]);
  const tabsAcc = navAcc.children[0]!;
  expect(tabsAcc.children.map((c) => [c.role, c.selected, c.disabled])).toEqual([
    ["tab", true, false],
    ["tab", false, false],
    ["tab", false, false],
    ["tab", false, false],
  ]);
  expect(app.accessibility("id:btb-sticky-tab-home")).toMatchObject({ role: "tab", name: "Home", selected: true, disabled: false });
  expect(app.accessibility("id:btb-sticky-tab-explore")).toMatchObject({ role: "tab", name: "Explore", selected: false, disabled: false });
  expect(app.accessibility("id:btb-sticky-edge")).toBeNull();

  // Static standalone (no frame, no edge layer): wrapper 400×76, capsule 376×60, tabs 362×46.
  expect(b(app.layout("id:btb-static"))).toEqual([20, 429, 400, 76]);
  expect(app.layout("id:btb-static-edge")).toBeNull();
  expect(b(app.layout("id:btb-static-nav"))).toEqual([32, 435, 376, 60]);
  expect(b(app.layout("id:btb-static-tabs"))).toEqual([39, 442, 362, 46]);
  // 4 columns: 87.5 → 88 / 87 / 88 / 87 layout.
  expect(b(app.layout("id:btb-static-tab-home"))![2]).toBe(88);
  expect(b(app.layout("id:btb-static-tab-me"))![2]).toBe(87);
  // badge 0 on Explore renders no dot/no pill; badge 150 clamps to 99+; disabled Me dims to 0.45 and is reported disabled.
  expect(app.layout("id:btb-static-tab-explore-badge-dot")).toBeNull();
  expect(app.layout("id:btb-static-tab-explore-badge")).toBeNull();
  expect(app.texts("id:btb-static-tab-inbox-badge-text")).toEqual(["99+"]);
  expect(Math.abs(app.viewStyle("id:btb-static-tab-me")!.opacity! - 0.45)).toBeLessThan(0.01);
  expect(app.accessibility("id:btb-static-tab-me")).toMatchObject({ role: "tab", disabled: true, selected: false });
  // Custom ariaLabel "Sections".
  expect(app.accessibility("id:btb-static-nav")).toMatchObject({ role: "navigation", label: "Sections" });
  // Custom icon node (Home renders the caller's ToneIcon, tinted secondary) and default label.
  expect(app.texts("id:btb-static")).toEqual(["Home99+InboxExplore3Me"]);

  // Aria variant with locale zh: landmark 主导航, 320 wide.
  expect(app.accessibility("id:btb-aria-nav")).toMatchObject({ role: "navigation", label: "主导航" });
  expect(b(app.layout("id:btb-aria"))).toEqual([20, 517, 320, 76]);
  expect(b(app.layout("id:btb-aria-nav"))).toEqual([32, 523, 296, 60]);
});

test("bottom-tab-bar interactions and dark theme: selection, traveling pill, disabled refusal, sticky scroll, locale, dark tokens", async () => {
  const app = await open("./entries/bottom-tab-bar.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1000,
    platform: "linux",
  });
  await app.waitFor("id:btb-sticky", { timeout: 3000 });
  await app.wait(300);

  // Initial pill indicator sits on Home.
  const tabsBefore = findNode(app.layoutTree()[0], "btb-sticky-tabs");
  expect(tabsBefore.children[0].frame.x).toBe(40);
  expect(tabsBefore.children[0].frame.width).toBe(77);

  // Press Inbox: onChange logs tab:inbox, selection moves, labels restyle, pill travels to the Inbox tab.
  await app.press("id:btb-sticky-tab-inbox");
  await app.wait(200);
  expect(app.texts("id:btb-log")).toEqual(["log:tab:inbox"]);
  expect(app.accessibility("id:btb-sticky-tab-inbox")!.selected).toBe(true);
  expect(app.accessibility("id:btb-sticky-tab-home")!.selected).toBe(false);
  expect(app.spanStyle("id:btb-sticky-tab-inbox-label >> text:Inbox >> nth=0").fontWeight).toBe(600);
  expect(app.spanStyle("id:btb-sticky-tab-home-label >> text:Home >> nth=0").fontWeight).toBe(500);
  await app.wait(350);
  const tabsAfter = findNode(app.layoutTree()[0], "btb-sticky-tabs");
  expect(tabsAfter.children[0].frame.x).toBe(202);
  expect(tabsAfter.children[0].frame.y).toBe(353);
  expect(tabsAfter.children[0].frame.width).toBe(77);
  expect(tabsAfter.children[0].frame.height).toBe(46);

  // Disabled tab refuses presses (ERR_NSH_TEST_DISABLED) and does not change the log.
  let code = "";
  try {
    await app.press("id:btb-static-tab-me");
  } catch (e) {
    code = String((e as { code?: string }).code ?? e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:btb-log")).toEqual(["log:tab:inbox"]);

  // Static bar: pressing Home selects it and logs; Explore keeps its 0 badge (none).
  await app.press("id:btb-static-tab-home");
  await app.wait(150);
  expect(app.texts("id:btb-log")).toEqual(["log:tab:static:home"]);
  expect(app.accessibility("id:btb-static-tab-home")!.selected).toBe(true);
  expect(app.accessibility("id:btb-static-tab-explore")!.selected).toBe(false);

  // Sticky: scrolling content keeps the capsule at the bottom of the phone frame.
  const before = b(app.layout("id:btb-sticky"));
  await app.scroll("id:btb-scroll", 200);
  await app.wait(300);
  expect(b(app.layout("id:btb-sticky"))).toEqual(before);
  expect(b(app.layout("id:btb-sticky"))[1] + b(app.layout("id:btb-sticky"))[3]).toBe(117 + 300 - 1);

  // Locale: zh landmark name 主导航, row direction ltr; ar landmark falls back to English and row flips to rtl.
  await app.press("id:btb-locale");
  await app.wait(200);
  expect(app.accessibility("id:btb-sticky-nav")!.label).toBe("主导航");
  expect(app.texts("id:btb-tick")).toEqual(["1"]);
  expect(b(app.layout("id:btb-sticky-tab-home"))[0]).toBe(40);
  await app.press("id:btb-locale");
  await app.wait(200);
  expect(app.accessibility("id:btb-sticky-nav")!.label).toBe("Main navigation");
  // ar → rtl: the row flips (Home at the right end, Me at the left).
  expect(b(app.layout("id:btb-sticky-tab-home"))[0]).toBe(283);
  expect(b(app.layout("id:btb-sticky-tab-me"))[0]).toBe(40);
  // Reset restores active/static/log.
  await app.press("id:btb-reset");
  await app.wait(200);
  expect(app.texts("id:btb-log")).toEqual(["log:none"]);
  expect(app.accessibility("id:btb-sticky-tab-home")!.selected).toBe(true);
  expect(app.accessibility("id:btb-static-tab-explore")!.selected).toBe(true);
});

test("bottom-tab-bar dark scheme: dark capsule paper, border-strong edge, dark popover shadow and labels", async () => {
  const app = await open("./entries/bottom-tab-bar.tsx", {
    colorScheme: "dark",
    width: 900,
    height: 1000,
    platform: "linux",
  });
  await app.waitFor("id:btb-sticky", { timeout: 3000 });
  await app.wait(300);
  const nav = app.viewStyle("id:btb-sticky-nav")!;
  expect(nav.backgroundColor).toBe("#1d1d20ff");
  expect(nav.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(nav.boxShadow).toEqual([
    { x: 0, y: 12, blur: 32, spread: -8, color: "#0000008f", inset: false },
    { x: 0, y: 4, blur: 10, spread: -2, color: "#00000057", inset: false },
  ]);
  // Off-white accent dot/count in dark, on-accent text dark; labels ink/secondary.
  expect(app.viewStyle("id:btb-sticky-tab-explore-badge-dot")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:btb-sticky-tab-inbox-badge")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:btb-sticky-tab-inbox-badge-text >> text:12 >> nth=0").color).toBe("#0a0a0bff");
  expect(app.spanStyle("id:btb-sticky-tab-home-label >> text:Home >> nth=0").color).toBe("#fafafaff");
  expect(app.spanStyle("id:btb-sticky-tab-explore-label >> text:Explore >> nth=0").color).toBe("#d4d4d8ff");
});

test("bottom-tab-bar fixed: Overlay dock at the root bottom, capsule centred at the 380pt cap", async () => {
  const app = await open("./entries/btb-fixed.tsx", {
    colorScheme: "light",
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.waitFor("id:btb-fixed", { timeout: 3000 });
  await app.wait(300);
  // Overlay spans the root bottom: 76pt tall (6 top + 60 capsule + 10 bottom), 900 wide at y 624.
  expect(b(app.layout("id:btb-fixed-overlay"))).toEqual([0, 624, 900, 76]);
  expect(b(app.layout("id:btb-fixed"))).toEqual([0, 624, 900, 76]);
  // Capsule is 380 wide (the max-width cap), centred: x 260, 60pt tall.
  expect(b(app.layout("id:btb-fixed-nav"))).toEqual([260, 630, 380, 60]);
  expect(b(app.layout("id:btb-fixed-tabs"))).toEqual([267, 637, 366, 46]);
  // Three columns: 119 / 119 / 120.
  expect(b(app.layout("id:btb-fixed-tab-home"))![2]).toBe(119);
  // Edge feather spans the overlay.
  expect(b(app.layout("id:btb-fixed-edge"))).toEqual([0, 624, 900, 76]);
  // Pressing a tab inside the Overlay selects it and logs.
  await app.press("id:btb-fixed-tab-explore");
  await app.wait(200);
  expect(app.texts("id:btb-fixed-log")).toEqual(["explore"]);
  expect(app.accessibility("id:btb-fixed-tab-explore")!.selected).toBe(true);
  expect(app.accessibility("id:btb-fixed-tab-home")!.selected).toBe(false);
});
