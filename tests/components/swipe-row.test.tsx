import { expect, open, test, type TouchAction } from "nsh/test";
import {
  SWIPE_ROW_ACTION_FONT_SIZE,
  SWIPE_ROW_ACTION_FONT_WEIGHT,
  SWIPE_ROW_ACTION_GAP,
  SWIPE_ROW_ACTION_HOVER_OPACITY,
  SWIPE_ROW_ACTION_PAD_X,
  SWIPE_ROW_CLOSE_FLICK_VELOCITY,
  SWIPE_ROW_CLOSE_RATIO,
  SWIPE_ROW_DEFAULT_ACTION_WIDTH,
  SWIPE_ROW_DRAG_ELASTIC,
  SWIPE_ROW_DRAG_SLOP,
  SWIPE_ROW_ICON_SIZE,
  SWIPE_ROW_MIN_ACTION_HEIGHT,
  SWIPE_ROW_OPEN_FLICK_VELOCITY,
  SWIPE_ROW_OPEN_RATIO,
  SWIPE_ROW_OPACITY_FULL,
  SWIPE_ROW_OPACITY_START,
  SWIPE_ROW_OUT_EASING,
  SWIPE_ROW_RAIL_RADIUS_INSET,
  SWIPE_ROW_REDUCED_MS,
  SWIPE_ROW_RELEASE_PROJECTION_S,
  SWIPE_ROW_SPRING,
  SWIPE_ROW_TRANSITION_MS,
  clampSwipeRowDrag,
  focusRing,
  resolveSwipeRowActionWidth,
  resolveSwipeRowDirSign,
  resolveSwipeRowDirection,
  resolveSwipeRowKeyAction,
  resolveSwipeRowMotion,
  resolveSwipeRowRailOpacity,
  resolveSwipeRowRailWidth,
  resolveSwipeRowRelease,
  resolveSwipeRowRoleDescription,
  resolveSwipeRowSide,
  resolveSwipeRowTargetLogical,
  resolveSwipeRowTargetX,
  swipeRowLook,
  swipeRowRailOpacity,
  toneColor,
  type SwipeRowSide,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

/** A slow drag with pauses, so the release velocity is ~0: only the projected offset decides the snap. */
function slowDrag(target: string, dx: number, step = 4, pause = 60, startX = 100, y = 20): TouchAction[] {
  const n = Math.max(1, Math.round(Math.abs(dx) / step));
  const s = dx / n;
  const actions: TouchAction[] = [{ type: "down", target, position: { x: startX, y } }];
  for (let i = 1; i <= n; i++) {
    actions.push({ type: "move", position: { x: startX + s * i, y } });
    actions.push({ type: "pause", duration: pause });
  }
  actions.push({ type: "pause", duration: 150 });
  actions.push({ type: "up" });
  return actions;
}

test("swipe-row foundation: constants, thresholds, direction, keyboard, motion and look styles", () => {
  expect(SWIPE_ROW_DEFAULT_ACTION_WIDTH).toBe(72);
  expect(SWIPE_ROW_MIN_ACTION_HEIGHT).toBe(44);
  expect(SWIPE_ROW_ACTION_PAD_X).toBe(8);
  expect(SWIPE_ROW_ACTION_GAP).toBe(4);
  expect(SWIPE_ROW_ICON_SIZE).toBe(16);
  expect(SWIPE_ROW_ACTION_FONT_SIZE).toBe(13);
  expect(SWIPE_ROW_ACTION_FONT_WEIGHT).toBe(500);
  expect(SWIPE_ROW_ACTION_HOVER_OPACITY).toBe(0.9);
  expect(SWIPE_ROW_OPACITY_START).toBe(1);
  expect(SWIPE_ROW_OPACITY_FULL).toBe(12);
  expect(SWIPE_ROW_OPEN_RATIO).toBe(0.42);
  expect(SWIPE_ROW_CLOSE_RATIO).toBe(0.25);
  expect(SWIPE_ROW_RELEASE_PROJECTION_S).toBe(0.12);
  expect(SWIPE_ROW_OPEN_FLICK_VELOCITY).toBe(280);
  expect(SWIPE_ROW_CLOSE_FLICK_VELOCITY).toBe(240);
  expect(SWIPE_ROW_DRAG_ELASTIC).toBe(0.1);
  expect(SWIPE_ROW_DRAG_SLOP).toBe(6);
  expect(SWIPE_ROW_REDUCED_MS).toBe(120);
  expect(SWIPE_ROW_TRANSITION_MS).toBe(110);
  expect(SWIPE_ROW_RAIL_RADIUS_INSET).toBe(1);
  expect(SWIPE_ROW_OUT_EASING).toEqual([0.23, 1, 0.32, 1]);
  expect(SWIPE_ROW_SPRING).toEqual({ stiffness: 520, damping: 38, mass: 0.9 });

  // Direction, dirSign and role description.
  expect(resolveSwipeRowDirection("en")).toBe("ltr");
  expect(resolveSwipeRowDirection("zh-CN")).toBe("ltr");
  expect(resolveSwipeRowDirection("ar")).toBe("rtl");
  expect(resolveSwipeRowDirection("he-IL")).toBe("rtl");
  expect(resolveSwipeRowDirection("fa")).toBe("rtl");
  expect(resolveSwipeRowDirection(undefined)).toBe("ltr");
  expect(resolveSwipeRowDirection(null)).toBe("ltr");
  expect(resolveSwipeRowDirSign("en")).toBe(1);
  expect(resolveSwipeRowDirSign("ar")).toBe(-1);
  expect(resolveSwipeRowRoleDescription("en")).toBe("Swipeable row");
  expect(resolveSwipeRowRoleDescription("zh")).toBe("可滑动行");
  expect(resolveSwipeRowRoleDescription("zh-CN")).toBe("可滑动行");
  expect(resolveSwipeRowRoleDescription(undefined)).toBe("Swipeable row");

  // Widths.
  expect(resolveSwipeRowActionWidth(undefined)).toBe(72);
  expect(resolveSwipeRowActionWidth(null)).toBe(72);
  expect(resolveSwipeRowActionWidth(-4)).toBe(72);
  expect(resolveSwipeRowActionWidth(Number.NaN)).toBe(72);
  expect(resolveSwipeRowActionWidth(Infinity)).toBe(72);
  expect(resolveSwipeRowActionWidth(0)).toBe(0);
  expect(resolveSwipeRowActionWidth(56)).toBe(56);
  expect(resolveSwipeRowRailWidth(2, 72)).toBe(144);
  expect(resolveSwipeRowRailWidth(0, 72)).toBe(0);
  expect(resolveSwipeRowRailWidth(-1, 72)).toBe(0);
  expect(resolveSwipeRowRailWidth(2.7, 56)).toBe(112);
  expect(resolveSwipeRowRailWidth(2, -3)).toBe(144);

  // Effective side.
  expect(resolveSwipeRowSide("right", false, 144, 72)).toBe("right");
  expect(resolveSwipeRowSide("left", false, 144, 72)).toBe("left");
  expect(resolveSwipeRowSide("right", false, 0, 0)).toBe(null);
  expect(resolveSwipeRowSide("left", false, 0, 72)).toBe(null);
  expect(resolveSwipeRowSide(null, false, 144, 72)).toBe(null);
  expect(resolveSwipeRowSide("right", true, 144, 72)).toBe(null);

  // Rail opacity ramp: 0 within 1pt, 1 from 12pt, linear between; open side pinned to 1.
  expect(swipeRowRailOpacity("trailing", 0)).toBe(0);
  expect(swipeRowRailOpacity("trailing", -1)).toBe(0);
  expect(swipeRowRailOpacity("trailing", -12)).toBe(1);
  expect(swipeRowRailOpacity("trailing", -40)).toBe(1);
  expect(swipeRowRailOpacity("trailing", -6.5)).toBeCloseTo(0.5, 6);
  expect(swipeRowRailOpacity("leading", 0)).toBe(0);
  expect(swipeRowRailOpacity("leading", 1)).toBe(0);
  expect(swipeRowRailOpacity("leading", 12)).toBe(1);
  expect(swipeRowRailOpacity("leading", 30)).toBe(1);
  expect(swipeRowRailOpacity("leading", 6.5)).toBeCloseTo(0.5, 6);
  expect(swipeRowRailOpacity("trailing", Number.NaN)).toBe(0);
  expect(resolveSwipeRowRailOpacity("trailing", "right", 0)).toBe(1);
  expect(resolveSwipeRowRailOpacity("leading", "left", 0)).toBe(1);
  expect(resolveSwipeRowRailOpacity("trailing", "left", -4)).toBeCloseTo(0.272727, 5);
  expect(resolveSwipeRowRailOpacity("leading", "right", 0)).toBe(0);

  // Targets: logical and physical.
  expect(resolveSwipeRowTargetLogical(null, 144, 72)).toBe(0);
  expect(resolveSwipeRowTargetLogical("right", 144, 72)).toBe(-72);
  expect(resolveSwipeRowTargetLogical("left", 144, 72)).toBe(144);
  expect(resolveSwipeRowTargetX("right", 144, 72, 1)).toBe(-72);
  expect(resolveSwipeRowTargetX("left", 144, 72, 1)).toBe(144);
  expect(resolveSwipeRowTargetX(null, 144, 72, 1)).toBe(0);
  expect(resolveSwipeRowTargetX("right", 144, 72, -1)).toBe(72);
  expect(resolveSwipeRowTargetX("left", 144, 72, -1)).toBe(-144);

  // Elastic drag constraint.
  expect(clampSwipeRowDrag(-40, 144, 72)).toBe(-40);
  expect(clampSwipeRowDrag(40, 144, 72)).toBe(40);
  expect(clampSwipeRowDrag(-72, 144, 72)).toBe(-72);
  expect(clampSwipeRowDrag(-102, 144, 72)).toBeCloseTo(-75, 6);
  expect(clampSwipeRowDrag(174, 144, 72)).toBeCloseTo(147, 6);
  expect(clampSwipeRowDrag(200, 144, 0, 0.1)).toBeCloseTo(149.6, 6);
  expect(clampSwipeRowDrag(56, 0, 144, 0.1)).toBeCloseTo(5.6, 6);
  expect(clampSwipeRowDrag(-200, 0, 0, 0.1)).toBeCloseTo(-20, 6);
  expect(clampSwipeRowDrag(Number.NaN, 144, 72)).toBe(0);

  // Release rules (projection 0.12s).
  const rel = (openedSide: SwipeRowSide | null, logicalOffset: number, logicalVelocity: number, lw = 144, rw = 144) =>
    resolveSwipeRowRelease({ openedSide, logicalOffset, logicalVelocity, leftWidth: lw, rightWidth: rw });
  // Closed: projected past 42% of the rail (60.48 of 144), or a flick past 280pt/s.
  expect(rel(null, -60, 0)).toBe(null);
  expect(rel(null, -61, 0)).toBe("right");
  expect(rel(null, 0, -281)).toBe("right");
  expect(rel(null, 0, -280)).toBe(null);
  expect(rel(null, 60, 0)).toBe(null);
  expect(rel(null, 61, 0)).toBe("left");
  expect(rel(null, 0, 281)).toBe("left");
  expect(rel(null, 0, 300)).toBe("left");
  // Velocity projection: -30 with -400 pt/s projects -78 → right.
  expect(rel(null, -30, -400)).toBe("right");
  expect(rel(null, 65, 0, 0, 0)).toBe(null);
  expect(rel(null, -65, 0, 0, 0)).toBe(null);
  // Open right: close past 25% back (36 of 144) or a flick past +240.
  expect(rel("right", 30, 0)).toBe("right");
  expect(rel("right", 37, 0)).toBe(null);
  expect(rel("right", 0, 241)).toBe(null);
  expect(rel("right", 0, 240)).toBe("right");
  // Open right dragged toward leading past the left rail's 42%: switches to left.
  expect(rel("right", 144 + 61, 0)).toBe("left");
  expect(rel("right", 144 + 60, 0)).toBe(null);
  // Open left mirrors.
  expect(rel("left", -30, 0)).toBe("left");
  expect(rel("left", -37, 0)).toBe(null);
  expect(rel("left", 0, -241)).toBe(null);
  expect(rel("left", 0, -240)).toBe("left");
  expect(rel("left", -144 - 61, 0)).toBe("right");
  expect(rel("left", -144 - 60, 0)).toBe(null);

  // Keyboard resolution: LTR trailing key ArrowLeft, leading key ArrowRight; RTL mirrored; Escape closes.
  const key = (k: string, openedSide: SwipeRowSide | null, rtl = false, lw = 0, rw = 144) =>
    resolveSwipeRowKeyAction(k, { openedSide, rtl, leftWidth: lw, rightWidth: rw });
  expect(key("ArrowLeft", null)).toEqual({ handled: true, next: "right" });
  expect(key("ArrowLeft", "right")).toEqual({ handled: false });
  expect(key("ArrowLeft", "left")).toEqual({ handled: true, next: null, focusRow: true });
  expect(key("ArrowRight", null, false, 0, 144)).toEqual({ handled: false });
  expect(key("ArrowRight", null, false, 144, 72)).toEqual({ handled: true, next: "left" });
  expect(key("ArrowRight", "right")).toEqual({ handled: true, next: null, focusRow: true });
  expect(key("ArrowRight", "left")).toEqual({ handled: false });
  expect(key("Escape", "right")).toEqual({ handled: true, next: null, focusRow: true });
  expect(key("Escape", "left")).toEqual({ handled: true, next: null, focusRow: true });
  expect(key("Escape", null)).toEqual({ handled: false });
  expect(key("Enter", "right")).toEqual({ handled: false });
  expect(key("Tab", "right")).toEqual({ handled: false });
  // RTL: trailing opens/closes with ArrowRight, leading with ArrowLeft.
  expect(key("ArrowRight", null, true)).toEqual({ handled: true, next: "right" });
  expect(key("ArrowRight", "right", true)).toEqual({ handled: false });
  expect(key("ArrowLeft", "right", true)).toEqual({ handled: true, next: null, focusRow: true });
  expect(key("ArrowLeft", null, true, 0, 144)).toEqual({ handled: false });
  expect(key("ArrowLeft", null, true, 144, 72)).toEqual({ handled: true, next: "left" });
  expect(key("ArrowLeft", "left", true)).toEqual({ handled: false });
  expect(key("ArrowRight", "left", true)).toEqual({ handled: true, next: null, focusRow: true });
  expect(key("ArrowRight", null, true, 0, 0)).toEqual({ handled: false });

  // Motion specs.
  expect(resolveSwipeRowMotion()).toEqual({
    mode: "spring",
    reduced: false,
    instant: false,
    spring: { stiffness: 520, damping: 38, mass: 0.9 },
    durationMs: 240,
    easingPoints: [0.23, 1, 0.32, 1],
  });
  expect(resolveSwipeRowMotion({ reduced: true })).toEqual({
    mode: "timing",
    reduced: true,
    instant: false,
    durationMs: 120,
    easingPoints: [0.23, 1, 0.32, 1],
  });
  expect(resolveSwipeRowMotion({ instant: true })).toEqual({
    mode: "instant",
    reduced: true,
    instant: true,
    durationMs: 0,
    easingPoints: [0, 0, 1, 1],
  });
  expect(resolveSwipeRowMotion({ reduced: true, instant: true }).mode).toBe("instant");

  // Look styles (light tokens).
  const look = swipeRowLook();
  expect(look.rtl).toBe(false);
  expect(look.dirSign).toBe(1);
  expect(look.direction).toBe("ltr");
  expect(look.actionWidth).toBe(72);
  expect(look.motion.mode).toBe("spring");
  expect(look.roleDescription).toBe("Swipeable row");
  const container = rec(look.containerStyle);
  expect(container).toMatchObject({
    position: "relative",
    overflow: "hidden",
    borderRadius: 22,
    borderCurve: "continuous",
    borderWidth: 1,
    direction: "ltr",
  });
  expect(container.borderColor).toBe(toneColor("tone-border"));
  expect(container.backgroundColor).toBe(toneColor("tone-bg-surface"));
  expect(rec(look.foregroundStyle)).toMatchObject({
    position: "relative",
    zIndex: 10,
    width: "100%",
  });
  expect(rec(look.foregroundStyle).backgroundColor).toBe(toneColor("tone-bg-surface"));
  expect(rec(look.focusStyle).boxShadow).toBe(focusRing());
  expect(rec(look.dismissStyle)).toEqual({ width: 0, height: 0 });
  // Rails: 1pt insets, z 0, width, start/end corners radii.xl − 1, pointer events only when open.
  const railLeadClosed = rec(look.railStyle("leading", 144, false));
  expect(railLeadClosed).toMatchObject({
    position: "absolute",
    top: 1,
    bottom: 1,
    start: 1,
    borderTopStartRadius: 21,
    borderBottomStartRadius: 21,
    zIndex: 0,
    width: 144,
    flexDirection: "row",
    alignItems: "stretch",
    overflow: "hidden",
    borderCurve: "continuous",
    pointerEvents: "none",
  });
  expect(railLeadClosed.end).toBeUndefined();
  expect(rec(look.railStyle("leading", 144, true)).pointerEvents).toBe("auto");
  const railTrail = rec(look.railStyle("trailing", 72, true));
  expect(railTrail).toMatchObject({
    position: "absolute",
    top: 1,
    bottom: 1,
    end: 1,
    borderTopEndRadius: 21,
    borderBottomEndRadius: 21,
    zIndex: 0,
    width: 72,
    pointerEvents: "auto",
  });
  expect(railTrail.start).toBeUndefined();
  expect(railTrail.borderTopStartRadius).toBeUndefined();
  expect(rec(look.railStyle("trailing", 72, false)).pointerEvents).toBe("none");
  expect(rec(look.railStyle("trailing", -5, false)).width).toBe(0);

  // Action buttons: tones, layout, hover and focus.
  const neutral = rec(look.actionStyle("trailing"));
  expect(neutral).toMatchObject({
    width: 72,
    minHeight: 44,
    flexShrink: 0,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: 8,
    transitionProperty: "opacity",
    transitionDuration: 110,
    transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
  });
  expect(neutral.backgroundColor).toBe(toneColor("tone-bg-muted"));
  expect(rec(look.actionStyle("leading")).backgroundColor).toBe(toneColor("tone-primary"));
  expect(rec(look.actionStyle("trailing", { tone: "accent" })).backgroundColor).toBe(toneColor("tone-primary"));
  expect(rec(look.actionStyle("leading", { tone: "destructive" })).backgroundColor).toBe(toneColor("tone-danger-solid"));
  expect(rec(look.actionStyle("leading", { tone: "neutral" })).backgroundColor).toBe(toneColor("tone-bg-muted"));
  expect(rec(look.actionHoverStyle).opacity).toBe(0.9);
  expect(rec(look.actionFocusStyle).boxShadow).toBe(focusRing());
  expect(rec(look.actionContentStyle)).toEqual({ width: "100%", alignItems: "center", justifyContent: "center", gap: 4 });
  expect(rec(look.actionIconStyle)).toEqual({ width: 16, height: 16, flexShrink: 0, alignItems: "center", justifyContent: "center" });
  const labelTrail = rec(look.actionLabelStyle("trailing"));
  expect(labelTrail).toMatchObject({
    fontSize: 13,
    fontWeight: 500,
    numberOfLines: 1,
    textOverflow: "ellipsis",
    textAlign: "center",
    maxWidth: "100%",
  });
  expect(labelTrail.color).toBe(toneColor("tone-ink"));
  expect(rec(look.actionLabelStyle("leading")).color).toBe(toneColor("tone-ink-on-primary"));
  expect(rec(look.actionLabelStyle("trailing", { tone: "destructive" })).color).toBe(toneColor("tone-ink-on-danger"));
  expect(rec(look.actionLabelStyle("leading", { tone: "neutral" })).color).toBe(toneColor("tone-ink"));
  expect(look.actionTint("trailing")).toBe(toneColor("tone-ink"));
  expect(look.actionTint("leading")).toBe(toneColor("tone-ink-on-primary"));
  expect(look.actionTint("trailing", { tone: "destructive" })).toBe(toneColor("tone-ink-on-danger"));
  expect(look.actionBackground("trailing")).toBe(toneColor("tone-bg-muted"));
  expect(look.actionBackground("leading")).toBe(toneColor("tone-primary"));
  expect(look.actionBackground("trailing", { tone: "destructive" })).toBe(toneColor("tone-danger-solid"));

  // RTL look, custom action width, custom style merged last.
  const rtl = swipeRowLook({ locale: "ar" });
  expect(rtl.rtl).toBe(true);
  expect(rtl.dirSign).toBe(-1);
  expect(rtl.direction).toBe("rtl");
  expect(rtl.roleDescription).toBe("Swipeable row");
  expect(rec(rtl.containerStyle).direction).toBe("rtl");
  expect(rec(rtl.containerStyle).borderRadius).toBe(22);
  expect(rec(rtl.railStyle("trailing", 144, true)).end).toBe(1);
  expect(rec(rtl.railStyle("trailing", 144, true)).borderTopEndRadius).toBe(21);
  const zh = swipeRowLook({ locale: "zh-CN" });
  expect(zh.roleDescription).toBe("可滑动行");
  expect(zh.rtl).toBe(false);
  const narrow = swipeRowLook({ actionWidth: 56, style: { borderWidth: 2, borderRadius: 18 } });
  expect(narrow.actionWidth).toBe(56);
  expect(rec(narrow.actionStyle("trailing")).width).toBe(56);
  expect(rec(narrow.containerStyle).borderWidth).toBe(2);
  expect(rec(narrow.containerStyle).borderRadius).toBe(18);
});

test("swipe-row static light: row cards, rails, action tones, icons, labels and a11y", async () => {
  const app = await open("./entries/swipe-row.tsx", { colorScheme: "light", width: 900, height: 1500, platform: "linux" });
  await app.waitFor("id:sr-root", { timeout: 3000 });
  await app.wait(300);

  // Main trailing-only row: 340pt card at (20,144), 61pt tall; foreground fills the inner 338×59; trailing rail 2×72 at the end, 1pt inset.
  expect(b(app.layout("id:sr-main"))).toEqual([20, 144, 340, 61]);
  expect(b(app.layout("id:sr-main-foreground"))).toEqual([21, 145, 338, 59]);
  expect(b(app.layout("id:sr-main-trailing"))).toEqual([214, 146, 144, 57]);
  expect(b(app.layout("id:sr-main-action-archive"))).toEqual([214, 146, 72, 57]);
  expect(b(app.layout("id:sr-main-action-delete"))).toEqual([286, 146, 72, 57]);
  // Icon 16×16 centred above the 13pt/500 single-line label with the 4pt gap.
  expect(b(app.layout("id:sr-main-action-archive-icon"))).toEqual([242, 157, 16, 16]);
  expect(b(app.layout("id:sr-main-action-archive-label"))).toEqual([225, 177, 51, 15]);
  expect(app.layout("id:sr-main-leading")).toBeNull();
  // Card tokens: 22pt continuous corners, 1pt tone-border, surface fill.
  const card = app.viewStyle("id:sr-main")!;
  expect(card.backgroundColor).toBe("#ffffffff");
  expect(card.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(card.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(card.borderWidths).toEqual([1, 1, 1, 1]);
  const fg = app.viewStyle("id:sr-main-foreground")!;
  expect(fg.backgroundColor).toBe("#ffffffff");
  // Rail corner radii: trailing keeps the end corners 21pt; the foreground covers the start.
  expect(app.viewStyle("id:sr-main-trailing")!.cornerRadii).toEqual([0, 21, 21, 0]);

  // Action tones: Archive accent (tone-primary fill, on-primary 13pt/500 label), Delete destructive (tone-danger-solid, on-danger label).
  expect(app.viewStyle("id:sr-main-action-archive")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:sr-main-action-delete")!.backgroundColor).toBe("#ce2d32ff");
  const archiveLabel = app.spanStyle("id:sr-main-action-archive >> text:Archive");
  expect(archiveLabel.color).toBe("#ffffffff");
  expect(archiveLabel.fontSize).toBe(13);
  expect(archiveLabel.fontWeight).toBe(500);
  expect(app.spanStyle("id:sr-main-action-delete >> text:Delete").color).toBe("#ffffffff");
  expect(app.spanStyle("id:sr-both-leading-action-read >> text:Read").color).toBe("#09090bff");
  expect(app.spanStyle("id:sr-neutral-action-flag >> text:Flag").color).toBe("#09090bff");

  // Closed rails/actions are hidden from accessibility and disabled (refuse presses).
  expect(app.accessibility("id:sr-main-trailing")).toBeNull();
  expect(app.accessibility("id:sr-both-leading")).toBeNull();
  expect(app.enabled("id:sr-main-action-archive")).toBe(false);
  expect(app.enabled("id:sr-main-action-delete")).toBe(false);
  let closed = "";
  try {
    await app.press("id:sr-main-action-archive");
  } catch (e) {
    closed = String((e as { code?: string }).code ?? e);
  }
  expect(closed).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:sr-log")).toEqual(["none"]);

  // Foreground group: role group, composed name from child texts, description "Swipeable row"; plain row has no group role.
  expect(app.accessibility("id:sr-main-foreground")).toMatchObject({
    role: "group",
    name: "Release v1.0 12 assets synced to edge 2m",
    disabled: false,
    description: "Swipeable row",
  });
  expect(app.accessibility("id:sr-plain-foreground")).toMatchObject({ name: "Plain row", disabled: false });
  expect(app.accessibility("id:sr-plain-foreground")!.role).toBeUndefined();
  // Disabled row: exposes disabled, refuses presses; still a group with actions.
  expect(app.accessibility("id:sr-disabled-foreground")).toMatchObject({
    role: "group",
    disabled: true,
    description: "Swipeable row",
  });
  expect(app.enabled("id:sr-disabled-foreground")).toBe(false);
  // No-action rows render no rails at all; the disabled row still lays out its rail behind the foreground.
  expect(app.layout("id:sr-plain-trailing")).toBeNull();
  expect(app.layout("id:sr-plain-leading")).toBeNull();
  expect(b(app.layout("id:sr-disabled-trailing"))).toEqual([286, 291, 72, 39]);

  // Both-sides row: leading rail at the start (2×72), trailing at the end (72), with the end corner radii only.
  expect(b(app.layout("id:sr-both"))).toEqual([20, 217, 340, 60]);
  expect(b(app.layout("id:sr-both-leading"))).toEqual([22, 219, 144, 56]);
  expect(b(app.layout("id:sr-both-leading-action-pin"))).toEqual([22, 219, 72, 56]);
  expect(b(app.layout("id:sr-both-leading-action-read"))).toEqual([94, 219, 72, 56]);
  expect(b(app.layout("id:sr-both-trailing"))).toEqual([286, 219, 72, 56]);
  expect(app.viewStyle("id:sr-both-leading")!.cornerRadii).toEqual([21, 0, 0, 21]);
  expect(app.viewStyle("id:sr-both-trailing")!.cornerRadii).toEqual([0, 21, 21, 0]);
  // Leading defaults to accent (Pin); explicit neutral Read uses p-muted fill; trailing Delete is destructive.
  expect(app.viewStyle("id:sr-both-leading-action-pin")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:sr-both-leading-action-read")!.backgroundColor).toBe("#09090b0b");
  expect(app.viewStyle("id:sr-both-action-delete")!.backgroundColor).toBe("#ce2d32ff");

  // Controlled row initially open at rest: its action is enabled and exposed; trailing rail visible to a11y.
  expect(app.accessibility("id:sr-ctrl-init-trailing")).toMatchObject({
    children: [{ role: "button", label: "Archive", disabled: false }],
  });
  expect(app.enabled("id:sr-ctrl-init-action-archive")).toBe(true);

  // Narrow rows: custom 56pt action width → two 56pt actions at 246 and 302 in the 112pt rail.
  expect(b(app.layout("id:sr-narrow-trailing"))).toEqual([246, 780, 112, 39]);
  expect(b(app.layout("id:sr-narrow-action-archive"))).toEqual([246, 780, 56, 44]);
  expect(b(app.layout("id:sr-narrow-action-delete"))).toEqual([302, 780, 56, 44]);
  expect(b(app.layout("id:sr-narrow-action-archive"))[1]).toBe(780);
  expect(app.layout("id:sr-narrow-action-archive")!.height).toBeGreaterThanOrEqual(44);

  // Single neutral trailing action with a custom icon node: bookmark 16pt box next to the label.
  expect(b(app.layout("id:sr-neutral-action-flag"))).toEqual([286, 835, 72, 44]);
  expect(b(app.layout("id:sr-neutral-action-flag-icon"))).toEqual([314, 839, 16, 16]);
  expect(app.viewStyle("id:sr-neutral-action-flag")!.backgroundColor).toBe("#09090b0b");

  // RTL row (locale="ar"): the writing direction flips the rails — trailing at the start (x 22), leading at the end (x 286) — and the action order inside the trailing rail.
  expect(b(app.layout("id:sr-rtl-trailing"))).toEqual([22, 726, 144, 38]);
  expect(b(app.layout("id:sr-rtl-leading"))).toEqual([286, 726, 72, 38]);
  expect(app.viewStyle("id:sr-rtl-trailing")!.cornerRadii).toEqual([21, 0, 0, 21]);
  expect(app.viewStyle("id:sr-rtl-leading")!.cornerRadii).toEqual([0, 21, 21, 0]);
  expect(app.layout("id:sr-rtl-action-delete")!.x).toBe(22);
  expect(app.layout("id:sr-rtl-action-archive")!.x).toBe(94);
  expect(app.layout("id:sr-rtl-leading-action-pin")!.x).toBe(286);
});

test("swipe-row interactions: drag thresholds, flicks, action press, sibling close, outside press, controlled and disabled", async () => {
  const app = await open("./entries/swipe-row.tsx", { colorScheme: "light", width: 900, height: 1500, platform: "linux" });
  await app.waitFor("id:sr-root", { timeout: 3000 });
  await app.wait(300);
  const lifecycle = () => app.texts("id:sr-lifecycle")[0];
  const last = () => lifecycle().split("|").slice(-1)[0];
  const log = () => app.texts("id:sr-log")[0];

  // ---1. Drag thresholds on main (trailing rail 144pt → open past 60.48pt projected, close past 36pt back).
  // Slow drag -58 (projects -58 > -60.48, ~0 velocity) stays closed.
  await app.touch([{ id: 1, actions: slowDrag("id:sr-main-foreground", -58) }]);
  await app.wait(500);
  expect(last()).toBe("main:null");
  expect(app.accessibility("id:sr-main-trailing")).toBeNull();
  // Slow drag -62 opens trailing.
  await app.touch([{ id: 1, actions: slowDrag("id:sr-main-foreground", -62) }]);
  await app.wait(500);
  expect(last()).toBe("main:right");
  // The open rail is exposed to accessibility, its actions enabled, and it keeps its end corner radii.
  expect(app.accessibility("id:sr-main-trailing")).toMatchObject({
    children: [
      { role: "button", label: "Archive", disabled: false },
      { role: "button", label: "Delete", disabled: false },
    ],
  });
  expect(app.enabled("id:sr-main-action-archive")).toBe(true);
  // Hover dims an action to 0.9.
  await app.hover("id:sr-main-action-archive");
  await app.wait(150);
  expect(Math.abs(app.viewStyle("id:sr-main-action-archive")!.opacity! - 0.9)).toBeLessThan(0.01);
  // Open row: slow drag +34 (projects -110, not past +36) stays open; slow drag +38 closes.
  await app.touch([{ id: 1, actions: slowDrag("id:sr-main-foreground", 34) }]);
  await app.wait(500);
  expect(last()).toBe("main:right");
  await app.touch([{ id: 1, actions: slowDrag("id:sr-main-foreground", 38) }]);
  await app.wait(500);
  expect(last()).toBe("main:null");
  expect(app.accessibility("id:sr-main-trailing")).toBeNull();
  // Fast flick closed: three quick -10 moves (≈ -500pt/s) open trailing; quick +20 flick closes the open row.
  await app.touch([{ id: 1, actions: [
    { type: "down", target: "id:sr-main-foreground", position: { x: 100, y: 20 } },
    { type: "move", position: { x: 90, y: 20 } },
    { type: "move", position: { x: 80, y: 20 } },
    { type: "move", position: { x: 70, y: 20 } },
    { type: "up" },
  ] }]);
  await app.wait(500);
  expect(last()).toBe("main:right");
  await app.touch([{ id: 1, actions: [
    { type: "down", target: "id:sr-main-foreground", position: { x: 100, y: 20 } },
    { type: "move", position: { x: 110, y: 20 } },
    { type: "move", position: { x: 120, y: 20 } },
    { type: "up" },
  ] }]);
  await app.wait(500);
  expect(last()).toBe("main:null");
  // Vertical drags are ignored (no horizontal intent).
  await app.dragAndHold("id:sr-main-foreground", { x: 0, y: -60 });
  await app.wait(100);
  await app.drop();
  await app.wait(400);
  expect(last()).toBe("main:null");
  // Inertia: dragAndHold -100 (≈ -600pt/s) opens; a held release settles at rest.
  await app.dragAndHold("id:sr-main-foreground", { x: -100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(500);
  expect(last()).toBe("main:right");

  // ---2. Picking an action closes the row first and fires its callback.
  await app.press("id:sr-main-action-delete");
  await app.wait(400);
  expect(log()).toBe("delete");
  expect(last()).toBe("main:null");
  expect(app.accessibility("id:sr-main-trailing")).toBeNull();

  // ---3. Foreground press while open closes; the press on the foreground still reports nothing.
  await app.dragAndHold("id:sr-main-foreground", { x: -100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(500);
  expect(last()).toBe("main:right");
  await app.press("id:sr-main-foreground", { position: { x: 100, y: 20 } });
  await app.wait(400);
  expect(last()).toBe("main:null");
  // Pressing outside the row closes it through the anchored overlay, and the pressed target still gets its press.
  await app.dragAndHold("id:sr-main-foreground", { x: -100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(500);
  expect(last()).toBe("main:right");
  await app.press("id:sr-other");
  await app.wait(400);
  expect(last()).toBe("main:null");
  expect(log()).toBe("delete|other");
  // A touch down outside closes it too.
  await app.dragAndHold("id:sr-main-foreground", { x: -100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(500);
  await app.touch([{ id: 1, actions: [{ type: "down", target: "id:sr-other", position: { x: 20, y: 10 } }, { type: "up" }] }]);
  await app.wait(400);
  expect(last()).toBe("main:null");

  // ---4. Leading rail (both row: 2 leading, 1 trailing): thresholds 60.48 open, 36 close; open-left → drag far right switches to trailing.
  await app.touch([{ id: 1, actions: slowDrag("id:sr-both-foreground", 58) }]);
  await app.wait(500);
  expect(last()).toBe("both:null");
  await app.touch([{ id: 1, actions: slowDrag("id:sr-both-foreground", 64) }]);
  await app.wait(500);
  expect(last()).toBe("both:left");
  expect(app.accessibility("id:sr-both-leading")).toMatchObject({
    children: [
      { role: "button", label: "Pin", disabled: false },
      { role: "button", label: "Read", disabled: false },
    ],
  });
  expect(app.accessibility("id:sr-both-trailing")).toBeNull();
  // Open left: slow drag -34 stays (not past -36); slow drag -38 closes.
  await app.touch([{ id: 1, actions: slowDrag("id:sr-both-foreground", -34) }]);
  await app.wait(500);
  expect(last()).toBe("both:left");
  await app.touch([{ id: 1, actions: slowDrag("id:sr-both-foreground", -38) }]);
  await app.wait(500);
  expect(last()).toBe("both:null");
  // Leading action press: Pin fires and row closes.
  await app.touch([{ id: 1, actions: slowDrag("id:sr-both-foreground", 64) }]);
  await app.wait(500);
  expect(last()).toBe("both:left");
  await app.press("id:sr-both-leading-action-pin");
  await app.wait(400);
  expect(log()).toBe("delete|other|pin");
  expect(last()).toBe("both:null");

  // ---5. Sibling rows: opening one closes the other; the open row's action fires.
  await app.dragAndHold("id:sr-sib-a-foreground", { x: -100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(500);
  expect(lifecycle().endsWith("sib-a:right")).toBe(true);
  await app.dragAndHold("id:sr-sib-b-foreground", { x: -100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(500);
  expect(lifecycle().endsWith("sib-a:null|sib-b:right")).toBe(true);
  expect(app.accessibility("id:sr-sib-a-trailing")).toBeNull();
  expect(app.accessibility("id:sr-sib-b-trailing")).not.toBeNull();
  await app.press("id:sr-sib-b-action-archive");
  await app.wait(400);
  expect(log()).toBe("delete|other|pin|sib-b");
  expect(lifecycle().endsWith("sib-b:null")).toBe(true);

  // ---6. Controlled row: external openedSide changes animate to the side; an unsupported side is ignored.
  await app.press("id:sr-ctrl-right");
  await app.wait(500);
  expect(app.accessibility("id:sr-ctrl-trailing")).not.toBeNull();
  expect(app.enabled("id:sr-ctrl-action-archive")).toBe(true);
  await app.press("id:sr-ctrl-none");
  await app.wait(500);
  expect(lifecycle().endsWith("ctrl:null")).toBe(true);
  expect(app.accessibility("id:sr-ctrl-trailing")).toBeNull();
  // Row 5 has no leading actions: a "left" value keeps it closed.
  await app.press("id:sr-ctrl-left");
  await app.wait(400);
  expect(app.accessibility("id:sr-ctrl-trailing")).toBeNull();
  expect(app.enabled("id:sr-ctrl-action-archive")).toBe(false);

  // ---7. Disabled row: refuses presses/drags and reports disabled. Toggling disabled on the open main closes it.
  let disabledErr = "";
  try {
    await app.press("id:sr-disabled-foreground");
  } catch (e) {
    disabledErr = String((e as { code?: string }).code ?? e);
  }
  expect(disabledErr).toBe("ERR_NSH_TEST_DISABLED");
  await app.dragAndHold("id:sr-main-foreground", { x: -100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(500);
  expect(last()).toBe("main:right");
  await app.press("id:sr-disabled-toggle");
  await app.wait(400);
  expect(last()).toBe("main:null");
  expect(app.accessibility("id:sr-main-foreground")).toMatchObject({ role: "group", disabled: true });
  expect(app.enabled("id:sr-main-foreground")).toBe(false);
  await app.dragAndHold("id:sr-main-foreground", { x: -100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(400);
  expect(last()).toBe("main:null");
  await app.press("id:sr-disabled-toggle");
  await app.wait(300);
  await app.press("id:sr-reset");
  await app.wait(200);

}, 90000);

test("swipe-row keyboard and RTL: focus halo, arrows open/close, Escape, revealed rail stops, locale flip", async () => {
  const app = await open("./entries/swipe-row.tsx", { colorScheme: "light", width: 900, height: 1500, platform: "linux" });
  await app.waitFor("id:sr-root", { timeout: 3000 });
  await app.wait(300);
  const lifecycle = () => app.texts("id:sr-lifecycle")[0];
  const last = () => lifecycle().split("|").slice(-1)[0];
  const log = () => app.texts("id:sr-log")[0];
  // ---8. Keyboard: Tab reaches the foreground group (after the 6 toolbar buttons), focus draws the Tone halo.
  await app.press("id:sr-reset", { position: { x: 2, y: 2 } });
  for (let i = 0; i < 7; i++) await app.keyboard.press("tab");
  await app.wait(40);
  expect(Array.isArray(app.viewStyle("id:sr-main-foreground")!.boxShadow)).toBe(true);
  // ArrowLeft opens trailing; the row keeps the focus ring; ArrowRight closes it; ArrowLeft reopens; Escape closes.
  await app.keyboard.press("left");
  await app.wait(450);
  expect(last()).toBe("main:right");
  expect(Array.isArray(app.viewStyle("id:sr-main-foreground")!.boxShadow)).toBe(true);
  await app.keyboard.press("right");
  await app.wait(450);
  expect(last()).toBe("main:null");
  expect(Array.isArray(app.viewStyle("id:sr-main-foreground")!.boxShadow)).toBe(true);
  await app.keyboard.press("left");
  await app.wait(450);
  expect(last()).toBe("main:right");
  await app.keyboard.press("escape");
  await app.wait(450);
  expect(last()).toBe("main:null");
  // Tab to the both row (one Tab later, 8th stop): ArrowRight opens leading, ArrowLeft closes it, Escape closes the open side.
  await app.keyboard.press("tab");
  await app.wait(40);
  expect(Array.isArray(app.viewStyle("id:sr-both-foreground")!.boxShadow)).toBe(true);
  await app.keyboard.press("right");
  await app.wait(450);
  expect(last()).toBe("both:left");
  await app.keyboard.press("left");
  await app.wait(450);
  expect(last()).toBe("both:null");
  await app.keyboard.press("right");
  await app.wait(450);
  expect(last()).toBe("both:left");
  await app.keyboard.press("escape");
  await app.wait(450);
  expect(last()).toBe("both:null");
  // Shift+Tab moves backwards: the both row → main row.
  await app.keyboard.press("shift+tab");
  await app.wait(40);
  expect(Array.isArray(app.viewStyle("id:sr-main-foreground")!.boxShadow)).toBe(true);
  // Open main by key, Shift+Tab lands on the revealed Delete then Archive actions; Enter picks Archive (closes + logs).
  await app.keyboard.press("left");
  await app.wait(450);
  expect(last()).toBe("main:right");
  await app.keyboard.press("shift+tab");
  await app.wait(40);
  expect(Array.isArray(app.viewStyle("id:sr-main-action-delete")!.boxShadow)).toBe(true);
  await app.keyboard.press("shift+tab");
  await app.wait(40);
  expect(Array.isArray(app.viewStyle("id:sr-main-action-archive")!.boxShadow)).toBe(true);
  await app.keyboard.press("enter");
  await app.wait(300);
  expect(log()).toBe("archive");
  expect(last()).toBe("main:null");

  // ---9. RTL row: dragging physically toward the start opens trailing; the keyboard mirrors (ArrowRight opens trailing, ArrowLeft opens leading).
  await app.press("id:sr-reset", { position: { x: 2, y: 2 } });
  await app.dragAndHold("id:sr-rtl-foreground", { x: 100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(500);
  expect(app.accessibility("id:sr-rtl-trailing")).toMatchObject({
    children: [
      { role: "button", label: "أرشفة", disabled: false },
      { role: "button", label: "حذف", disabled: false },
    ],
  });
  expect(app.accessibility("id:sr-rtl-leading")).toBeNull();
  // Flick the other way on RTL (physical left) opens the leading rail.
  await app.touch([{ id: 1, actions: [
    { type: "down", target: "id:sr-rtl-foreground", position: { x: 100, y: 20 } },
    { type: "move", position: { x: 90, y: 20 } },
    { type: "move", position: { x: 80, y: 20 } },
    { type: "move", position: { x: 70, y: 20 } },
    { type: "up" },
  ] }]);
  await app.wait(500);
  expect(app.accessibility("id:sr-rtl-leading")).toMatchObject({
    children: [{ role: "button", label: "تثبيت", disabled: false }],
  });
  // RTL keyboard: tab to the RTL row (15th stop), ArrowRight opens trailing, ArrowRight closes, ArrowLeft opens leading, Escape closes.
  await app.press("id:sr-reset", { position: { x: 2, y: 2 } });
  for (let i = 0; i < 15; i++) await app.keyboard.press("tab");
  await app.wait(40);
  expect(Array.isArray(app.viewStyle("id:sr-rtl-foreground")!.boxShadow)).toBe(true);
  await app.keyboard.press("right");
  await app.wait(450);
  expect(app.accessibility("id:sr-rtl-trailing")).not.toBeNull();
  // In RTL the trailing arrow opens and the leading arrow closes: ArrowLeft closes the trailing rail.
  await app.keyboard.press("left");
  await app.wait(450);
  expect(app.accessibility("id:sr-rtl-trailing")).toBeNull();
  // ArrowLeft again opens the leading rail; ArrowRight closes it; ArrowRight reopens trailing; Escape closes it.
  await app.keyboard.press("left");
  await app.wait(450);
  expect(app.accessibility("id:sr-rtl-leading")).not.toBeNull();
  await app.keyboard.press("right");
  await app.wait(450);
  expect(app.accessibility("id:sr-rtl-leading")).toBeNull();
  await app.keyboard.press("right");
  await app.wait(450);
  expect(app.accessibility("id:sr-rtl-trailing")).not.toBeNull();
  await app.keyboard.press("escape");
  await app.wait(450);
  expect(app.accessibility("id:sr-rtl-trailing")).toBeNull();
  // No stray callbacks beyond the reset.
  await app.press("id:sr-reset");
  await app.wait(150);
  expect(lifecycle()).toBe("none");
}, 60000);

test("swipe-row scopes, reduced/instant motion, locale switch and dark scheme", async () => {
  // Reduced-motion scope: dragging snaps by the 120ms out tween (settled shortly after release).
  const app = await open("./entries/swipe-row.tsx", { colorScheme: "light", width: 900, height: 1500, platform: "linux" });
  await app.waitFor("id:sr-root", { timeout: 3000 });
  await app.wait(300);
  await app.dragAndHold("id:sr-reduced-foreground", { x: -100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(200);
  expect(app.accessibility("id:sr-reduced-trailing")).not.toBeNull();
  // Instant-motion scope: the snap is set at once (visible right after release).
  await app.dragAndHold("id:sr-instant-foreground", { x: -100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(30);
  expect(app.accessibility("id:sr-instant-trailing")).not.toBeNull();
  // The instant row is the next Tab stop? No: verify its action is enabled right away too.
  expect(app.enabled("id:sr-instant-action-delete")).toBe(true);
  await app.press("id:sr-instant-action-delete");
  await app.wait(300);
  expect(app.texts("id:sr-log")[0]).toBe("instant-delete");
  expect(app.accessibility("id:sr-instant-trailing")).toBeNull();

  // Locale switch to Arabic flips the main row's rails (RTL direction on the card) live.
  expect(app.layout("id:sr-main-trailing")!.x).toBe(214);
  await app.press("id:sr-locale");
  await app.wait(250);
  expect(app.layout("id:sr-main-trailing")!.x).toBe(22);
  expect(app.viewStyle("id:sr-main-trailing")!.cornerRadii).toEqual([21, 0, 0, 21]);
  // In RTL, dragging physically right reveals the trailing actions.
  await app.touch([{ id: 1, actions: slowDrag("id:sr-main-foreground", 64, 4, 60, 100, 20) }]);
  await app.wait(500);
  expect(app.texts("id:sr-lifecycle")[0].endsWith("main:right")).toBe(true);
  await app.press("id:sr-locale");
  await app.wait(250);
  expect(app.layout("id:sr-main-trailing")!.x).toBe(214);

  // Dark scheme: dark card surface, dark border, dark neutral fill / accent / destructive tones and inks.
  const dark = await open("./entries/swipe-row.tsx", { colorScheme: "dark", width: 900, height: 1500, platform: "linux" });
  await dark.waitFor("id:sr-root", { timeout: 3000 });
  await dark.wait(300);
  const card = dark.viewStyle("id:sr-main")!;
  expect(card.backgroundColor).toBe("#171719ff");
  expect(card.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(card.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(dark.viewStyle("id:sr-main-foreground")!.backgroundColor).toBe("#171719ff");
  // Accent fills with tone-primary (dark: #fafafa) and an on-primary label (#0a0a0b); destructive uses #c6292e; neutral uses white@7.5%.
  expect(dark.viewStyle("id:sr-main-action-archive")!.backgroundColor).toBe("#fafafaff");
  expect(dark.spanStyle("id:sr-main-action-archive >> text:Archive").color).toBe("#0a0a0bff");
  expect(dark.viewStyle("id:sr-main-action-delete")!.backgroundColor).toBe("#c6292eff");
  expect(dark.spanStyle("id:sr-main-action-delete >> text:Delete").color).toBe("#ffffffff");
  expect(dark.viewStyle("id:sr-both-leading-action-read")!.backgroundColor).toBe("#ffffff13");
  expect(dark.spanStyle("id:sr-both-leading-action-read >> text:Read").color).toBe("#fafafaff");
  expect(dark.viewStyle("id:sr-neutral-action-flag")!.backgroundColor).toBe("#ffffff13");
  expect(dark.spanStyle("id:sr-neutral-action-flag >> text:Flag").color).toBe("#fafafaff");
  // Dragging works in dark too: open and check the revealed rail a11y.
  await dark.dragAndHold("id:sr-main-foreground", { x: -100, y: 0 });
  await dark.wait(100);
  await dark.drop();
  await dark.wait(500);
  expect(dark.accessibility("id:sr-main-trailing")).toMatchObject({
    children: [
      { role: "button", label: "Archive", disabled: false },
      { role: "button", label: "Delete", disabled: false },
    ],
  });
});
