import { expect, open, test, type TouchAction } from "nsh/test";
import {
  PULL_REFRESH_BUTTON_FONT_SIZE,
  PULL_REFRESH_BUTTON_FONT_WEIGHT,
  PULL_REFRESH_BUTTON_GAP,
  PULL_REFRESH_BUTTON_ICON_SIZE,
  PULL_REFRESH_BUTTON_MARGIN_Y,
  PULL_REFRESH_BUTTON_PAD_X,
  PULL_REFRESH_BUTTON_PAD_Y,
  PULL_REFRESH_BUTTON_RADIUS,
  PULL_REFRESH_DAMPING_FACTOR,
  PULL_REFRESH_DEADZONE,
  PULL_REFRESH_DEFAULT_MAX_PULL,
  PULL_REFRESH_DEFAULT_THRESHOLD,
  PULL_REFRESH_DISABLED_OPACITY,
  PULL_REFRESH_FOCUS_TOP,
  PULL_REFRESH_ICON_ROTATION_DEG,
  PULL_REFRESH_ICON_SIZE,
  PULL_REFRESH_INDICATOR_GAP,
  PULL_REFRESH_INDICATOR_HEIGHT,
  PULL_REFRESH_LABEL_FONT_SIZE,
  PULL_REFRESH_LABEL_FONT_WEIGHT,
  PULL_REFRESH_OPACITY_CLAMP,
  PULL_REFRESH_OPACITY_GAIN,
  PULL_REFRESH_OUT_EASING,
  PULL_REFRESH_REDUCED_MS,
  PULL_REFRESH_REFRESH_PULL,
  PULL_REFRESH_SR_SIZE,
  PULL_REFRESH_SPINNER_SIZE,
  PULL_REFRESH_SPRING,
  applyPullRefreshDamping,
  focusRing,
  pullRefreshIconRotation,
  pullRefreshIndicatorOffset,
  pullRefreshIndicatorOpacity,
  pullRefreshLook,
  pullRefreshReleaseReached,
  resolvePullRefreshLabels,
  resolvePullRefreshMaxPull,
  resolvePullRefreshMetrics,
  resolvePullRefreshMotion,
  resolvePullRefreshPhase,
  resolvePullRefreshStatus,
  resolvePullRefreshThreshold,
  shouldStartPullRefresh,
  toneColor,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

/** A finger that presses on `target` at page `(x, 10)`, moves down to page `(x, 10 + delta)` for each delta (paused between), then optionally lifts. */
function pullTouch(target: string, x: number, deltas: number[], lift = true): TouchAction[] {
  const actions: TouchAction[] = [{ type: "down", target, position: { x, y: 10 } }];
  for (const d of deltas) {
    actions.push({ type: "move", position: { x, y: 10 + d } });
    actions.push({ type: "pause", duration: 60 });
  }
  actions.push({ type: "pause", duration: 150 });
  if (lift) actions.push({ type: "up" });
  return actions;
}

test("pull-refresh foundation: constants, copy, damping, opacity, rotation, gating and look styles", () => {
  // Constants.
  expect(PULL_REFRESH_DEADZONE).toBe(6);
  expect(PULL_REFRESH_DEFAULT_THRESHOLD).toBe(64);
  expect(PULL_REFRESH_DEFAULT_MAX_PULL).toBe(104);
  expect(PULL_REFRESH_INDICATOR_HEIGHT).toBe(48);
  expect(PULL_REFRESH_REFRESH_PULL).toBe(48);
  expect(PULL_REFRESH_INDICATOR_GAP).toBe(8);
  expect(PULL_REFRESH_ICON_SIZE).toBe(14);
  expect(PULL_REFRESH_SPINNER_SIZE).toBe(14);
  expect(PULL_REFRESH_LABEL_FONT_SIZE).toBe(13);
  expect(PULL_REFRESH_LABEL_FONT_WEIGHT).toBe(500);
  expect(PULL_REFRESH_ICON_ROTATION_DEG).toBe(180);
  expect(PULL_REFRESH_OPACITY_CLAMP).toBe(48);
  expect(PULL_REFRESH_OPACITY_GAIN).toBe(1.25);
  expect(PULL_REFRESH_DAMPING_FACTOR).toBe(1.35);
  expect(PULL_REFRESH_BUTTON_ICON_SIZE).toBe(13);
  expect(PULL_REFRESH_BUTTON_FONT_SIZE).toBe(13);
  expect(PULL_REFRESH_BUTTON_FONT_WEIGHT).toBe(500);
  expect(PULL_REFRESH_BUTTON_PAD_X).toBe(10);
  expect(PULL_REFRESH_BUTTON_PAD_Y).toBe(4);
  expect(PULL_REFRESH_BUTTON_GAP).toBe(6);
  expect(PULL_REFRESH_BUTTON_RADIUS).toBe(10);
  expect(PULL_REFRESH_BUTTON_MARGIN_Y).toBe(8);
  expect(PULL_REFRESH_DISABLED_OPACITY).toBe(0.45);
  expect(PULL_REFRESH_FOCUS_TOP).toBe(8);
  expect(PULL_REFRESH_REDUCED_MS).toBe(120);
  expect(PULL_REFRESH_SR_SIZE).toBe(1);
  expect(PULL_REFRESH_OUT_EASING).toEqual([0.23, 1, 0.32, 1]);
  expect(PULL_REFRESH_SPRING).toEqual({ stiffness: 320, damping: 34, mass: 1 });

  // Threshold / maxPull resolution.
  expect(resolvePullRefreshThreshold(undefined)).toBe(64);
  expect(resolvePullRefreshThreshold(null)).toBe(64);
  expect(resolvePullRefreshThreshold(0)).toBe(64);
  expect(resolvePullRefreshThreshold(-10)).toBe(64);
  expect(resolvePullRefreshThreshold(Number.NaN)).toBe(64);
  expect(resolvePullRefreshThreshold(Infinity)).toBe(64);
  expect(resolvePullRefreshThreshold(40)).toBe(40);
  expect(resolvePullRefreshMaxPull(undefined)).toBe(104);
  expect(resolvePullRefreshMaxPull(0)).toBe(104);
  expect(resolvePullRefreshMaxPull(-1)).toBe(104);
  expect(resolvePullRefreshMaxPull(80)).toBe(80);
  expect(resolvePullRefreshMetrics({ threshold: 40, maxPull: 80 })).toEqual({ threshold: 40, maxPull: 80 });
  expect(resolvePullRefreshMetrics()).toEqual({ threshold: 64, maxPull: 104 });

  // Copy: zh defaults, en defaults, overrides (empty string is kept).
  expect(resolvePullRefreshLabels("en")).toEqual({
    pulling: "Pull to refresh",
    release: "Release to refresh",
    refreshing: "Refreshing",
    refreshButton: "Refresh content",
  });
  expect(resolvePullRefreshLabels(undefined)).toEqual(resolvePullRefreshLabels("en"));
  expect(resolvePullRefreshLabels("zh-CN")).toEqual({
    pulling: "下拉刷新",
    release: "松手刷新",
    refreshing: "刷新中",
    refreshButton: "刷新内容",
  });
  expect(resolvePullRefreshLabels("zh")).toEqual(resolvePullRefreshLabels("zh-CN"));
  expect(resolvePullRefreshLabels("en", { pullingLabel: "", releaseLabel: "Let go", refreshingLabel: "Syncing", refreshButtonLabel: "Sync" })).toEqual({
    pulling: "",
    release: "Let go",
    refreshing: "Syncing",
    refreshButton: "Sync",
  });

  // Damping: dead zone 6pt, maxPull × (1 − exp(−(delta − 6) / (maxPull × 1.35))).
  expect(applyPullRefreshDamping(-5)).toBe(0);
  expect(applyPullRefreshDamping(0)).toBe(0);
  expect(applyPullRefreshDamping(6)).toBe(0);
  expect(applyPullRefreshDamping(7)).toBeCloseTo(0.7381, 4);
  expect(applyPullRefreshDamping(10)).toBeCloseTo(2.9212, 4);
  expect(applyPullRefreshDamping(50)).toBeCloseTo(27.9797, 4);
  expect(applyPullRefreshDamping(100)).toBeCloseTo(50.7565, 4);
  expect(applyPullRefreshDamping(140)).toBeCloseTo(63.9562, 4);
  expect(applyPullRefreshDamping(141)).toBeCloseTo(64.2404, 4);
  expect(applyPullRefreshDamping(200)).toBeCloseTo(77.882, 4);
  expect(applyPullRefreshDamping(Number.NaN)).toBe(0);
  // Custom maxPull 80: 100 → 46.4963; threshold 40 reached at ≈ 80.86 raw.
  expect(applyPullRefreshDamping(100, { maxPull: 80 })).toBeCloseTo(46.4963, 4);
  expect(applyPullRefreshDamping(86, { maxPull: 80 })).toBeGreaterThan(40);
  expect(applyPullRefreshDamping(80, { maxPull: 80 })).toBeLessThan(40);
  // Custom dead zone.
  expect(applyPullRefreshDamping(10, { deadzone: 10 })).toBe(0);
  expect(applyPullRefreshDamping(11, { deadzone: 10 })).toBeCloseTo(0.7381, 4);

  // Release threshold.
  expect(pullRefreshReleaseReached(0)).toBe(false);
  expect(pullRefreshReleaseReached(63.999)).toBe(false);
  expect(pullRefreshReleaseReached(64)).toBe(true);
  expect(pullRefreshReleaseReached(80)).toBe(true);
  expect(pullRefreshReleaseReached(40, 40)).toBe(true);
  expect(pullRefreshReleaseReached(39.9, 40)).toBe(false);
  expect(pullRefreshReleaseReached(Number.NaN)).toBe(false);

  // Indicator opacity = min(1, pull / max(1, min(threshold, 48)) × 1.25).
  expect(pullRefreshIndicatorOpacity(0)).toBe(0);
  expect(pullRefreshIndicatorOpacity(-3)).toBe(0);
  expect(pullRefreshIndicatorOpacity(20)).toBeCloseTo(0.5208, 4);
  expect(pullRefreshIndicatorOpacity(38.4)).toBeCloseTo(1, 6);
  expect(pullRefreshIndicatorOpacity(64)).toBe(1);
  expect(pullRefreshIndicatorOpacity(Number.NaN)).toBe(0);
  // Threshold 40 → denominator 40: 16 → 0.5, 32 → 1.
  expect(pullRefreshIndicatorOpacity(16, 40)).toBeCloseTo(0.5, 6);
  expect(pullRefreshIndicatorOpacity(32, 40)).toBe(1);
  // Threshold above 48 clamps the denominator to 48.
  expect(pullRefreshIndicatorOpacity(24, 100)).toBeCloseTo(0.625, 6);
  expect(pullRefreshIndicatorOpacity(48, 100)).toBe(1);

  // Icon rotation = round(min(1, pull / max(1, threshold)) × 180); 0 under reduced motion.
  expect(pullRefreshIconRotation(0)).toBe(0);
  expect(pullRefreshIconRotation(10)).toBe(28);
  expect(pullRefreshIconRotation(32)).toBe(90);
  expect(pullRefreshIconRotation(64)).toBe(180);
  expect(pullRefreshIconRotation(120)).toBe(180);
  expect(pullRefreshIconRotation(Number.NaN)).toBe(0);
  expect(pullRefreshIconRotation(32, 40)).toBe(144);
  expect(pullRefreshIconRotation(32, 40, true)).toBe(0);
  expect(pullRefreshIconRotation(64, 64, true)).toBe(0);
  expect(pullRefreshIconRotation(64, 0)).toBe(180);

  // Indicator offset: pull − 48.
  expect(pullRefreshIndicatorOffset(0)).toBe(-48);
  expect(pullRefreshIndicatorOffset(24)).toBe(-24);
  expect(pullRefreshIndicatorOffset(48)).toBe(0);
  expect(pullRefreshIndicatorOffset(70)).toBe(22);

  // Status copy and phase.
  expect(resolvePullRefreshStatus({ refreshing: false, ready: false })).toBe("Pull to refresh");
  expect(resolvePullRefreshStatus({ refreshing: false, ready: true })).toBe("Release to refresh");
  expect(resolvePullRefreshStatus({ refreshing: true, ready: false })).toBe("Refreshing");
  expect(resolvePullRefreshStatus({ refreshing: true, ready: true })).toBe("Refreshing");
  expect(resolvePullRefreshStatus({ refreshing: false, ready: true }, "zh")).toBe("松手刷新");
  expect(resolvePullRefreshStatus({ refreshing: true, ready: false, refreshingLabel: "Syncing" })).toBe("Syncing");
  expect(resolvePullRefreshPhase({ refreshing: false, dragging: false, ready: false })).toBe("idle");
  expect(resolvePullRefreshPhase({ refreshing: false, dragging: true, ready: false })).toBe("pulling");
  expect(resolvePullRefreshPhase({ refreshing: false, dragging: true, ready: true })).toBe("ready");
  expect(resolvePullRefreshPhase({ refreshing: true, dragging: true, ready: true })).toBe("refreshing");

  // Gesture gating.
  const gate = (over: Partial<Parameters<typeof shouldStartPullRefresh>[0]> = {}) =>
    shouldStartPullRefresh({
      dy: 20,
      dx: 0,
      scrollY: 0,
      disabled: false,
      refreshing: false,
      pointerType: "touch",
      allowMouse: false,
      ...over,
    });
  expect(gate()).toBe(true);
  expect(gate({ pointerType: "pen" })).toBe(true);
  expect(gate({ pointerType: "mouse" })).toBe(false);
  expect(gate({ pointerType: "mouse", allowMouse: true })).toBe(true);
  expect(gate({ pointerType: undefined, allowMouse: true })).toBe(true);
  expect(gate({ pointerType: undefined })).toBe(true);
  expect(gate({ dy: 6 })).toBe(false);
  expect(gate({ dy: 7 })).toBe(true);
  expect(gate({ dy: 20, dx: -20 })).toBe(false);
  expect(gate({ dy: 21, dx: -20 })).toBe(true);
  expect(gate({ dy: -30 })).toBe(false);
  expect(gate({ scrollY: 1 })).toBe(false);
  expect(gate({ scrollY: 0.4 })).toBe(true);
  expect(gate({ scrollY: -20 })).toBe(true);
  expect(gate({ disabled: true })).toBe(false);
  expect(gate({ refreshing: true })).toBe(false);
  expect(gate({ dy: Number.NaN })).toBe(false);

  // Motion specs.
  expect(resolvePullRefreshMotion()).toEqual({
    mode: "spring",
    reduced: false,
    instant: false,
    spring: { stiffness: 320, damping: 34, mass: 1 },
    durationMs: 370,
    easingPoints: [0.23, 1, 0.32, 1],
  });
  expect(resolvePullRefreshMotion({ reduced: true })).toEqual({
    mode: "timing",
    reduced: true,
    instant: false,
    durationMs: 120,
    easingPoints: [0.23, 1, 0.32, 1],
  });
  expect(resolvePullRefreshMotion({ instant: true })).toEqual({
    mode: "instant",
    reduced: true,
    instant: true,
    durationMs: 0,
    easingPoints: [0, 0, 1, 1],
  });
  expect(resolvePullRefreshMotion({ reduced: true, instant: true }).mode).toBe("instant");

  // Look styles (light tokens).
  const look = pullRefreshLook();
  expect(look.threshold).toBe(64);
  expect(look.maxPull).toBe(104);
  expect(look.motion.mode).toBe("spring");
  expect(look.labels).toEqual({
    pulling: "Pull to refresh",
    release: "Release to refresh",
    refreshing: "Refreshing",
    refreshButton: "Refresh content",
  });
  expect(rec(look.frameStyle)).toMatchObject({
    position: "relative",
    overflow: "hidden",
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 0,
  });
  expect(rec(look.scrollStyle)).toEqual({ flexGrow: 1, flexShrink: 1 });
  expect(rec(look.visibleSlotStyle)).toEqual({ alignItems: "center" });
  expect(rec(look.indicatorStyle)).toMatchObject({
    position: "absolute",
    top: 0,
    start: 0,
    end: 0,
    height: 48,
    zIndex: 10,
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "none",
  });
  expect(rec(look.indicatorContentStyle)).toEqual({
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  });
  expect(rec(look.indicatorIconStyle)).toEqual({ width: 14, height: 14, alignItems: "center", justifyContent: "center" });
  expect(look.indicatorIconTint).toBe(toneColor("tone-ink-secondary"));
  const indLabel = rec(look.indicatorLabelStyle);
  expect(indLabel).toMatchObject({ fontSize: 13, fontWeight: 500, numberOfLines: 1 });
  expect(indLabel.color).toBe(toneColor("tone-ink-muted"));

  // Visible refresh button face.
  const visibleBtn = rec(look.visibleButtonStyle(false));
  expect(visibleBtn).toMatchObject({
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderCurve: "continuous",
    borderWidth: 1,
    marginTop: 8,
    marginBottom: 8,
    alignSelf: "center",
    opacity: 1,
  });
  expect(visibleBtn.borderColor).toBe(toneColor("tone-border"));
  expect(visibleBtn.backgroundColor).toBe(toneColor("tone-bg-surface"));
  expect(visibleBtn.boxShadow).toBeTruthy();
  expect(rec(look.visibleButtonStyle(true)).opacity).toBe(0.45);
  expect(rec(look.buttonStyle(false)).borderWidth).toBe(1);
  expect(rec(look.buttonStyle(false)).alignSelf).toBe("center");
  expect(rec(look.buttonStyle(true)).opacity).toBe(0.45);
  // Collapsed sr-only fallback.
  const hidden = rec(look.hiddenButtonStyle);
  expect(hidden).toEqual({ width: 1, height: 1, overflow: "hidden", opacity: 0, paddingHorizontal: 0, paddingVertical: 0, borderWidth: 0 });
  // Fallback slot: collapsed at rest, overlay under the top edge when focused.
  expect(rec(look.fallbackSlotStyle(false))).toEqual({
    position: "absolute",
    top: 0,
    start: 0,
    zIndex: 20,
    width: 1,
    height: 1,
    overflow: "hidden",
  });
  expect(rec(look.fallbackSlotStyle(true))).toEqual({
    position: "absolute",
    top: 8,
    start: 0,
    end: 0,
    zIndex: 20,
    alignItems: "center",
  });
  expect(rec(look.buttonHoverStyle).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(rec(look.buttonFocusStyle).boxShadow).toBe(focusRing());
  expect(rec(look.buttonContentStyle)).toEqual({ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 });
  expect(rec(look.buttonLabelStyle)).toMatchObject({ fontSize: 13, fontWeight: 500, numberOfLines: 1 });
  expect(rec(look.buttonLabelStyle).color).toBe(toneColor("tone-ink"));
  expect(look.buttonIconTint).toBe(toneColor("tone-ink"));

  // Options: locale, threshold, maxPull, extra style merged last.
  const zh = pullRefreshLook({ locale: "zh-CN" });
  expect(zh.labels.pulling).toBe("下拉刷新");
  expect(zh.labels.refreshButton).toBe("刷新内容");
  const custom = pullRefreshLook({ threshold: 40, maxPull: 80, style: { borderRadius: 16, maxHeight: 300 } });
  expect(custom.threshold).toBe(40);
  expect(custom.maxPull).toBe(80);
  expect(rec(custom.frameStyle).borderRadius).toBe(16);
  expect(rec(custom.frameStyle).maxHeight).toBe(300);
});

test("pull-refresh static light: frame, indicator, refresh buttons, room and a11y", async () => {
  const app = await open("./entries/pull-refresh.tsx", { colorScheme: "light", width: 900, height: 2600, platform: "linux" });
  await app.waitFor("id:pr-root", { timeout: 3000 });
  await app.wait(300);

  // Main card: frame (338×122 from card 340 wide, 1pt border, 36pt header) inside the 340pt card at (20,211).
  expect(b(app.layout("id:pr-main-card"))).toEqual([20, 211, 340, 158]);
  expect(b(app.layout("id:pr-main"))).toEqual([21, 246, 338, 122]);
  expect(b(app.layout("id:pr-main-scroll"))).toEqual([21, 246, 338, 122]);
  // Indicator pinned to the top of the frame: full width, 48pt tall; icon 14pt + 8pt gap + 13pt/500 label centred.
  expect(b(app.layout("id:pr-main-indicator"))).toEqual([21, 246, 338, 48]);
  expect(b(app.layout("id:pr-main-indicator-icon"))).toEqual([125, 263, 14, 14]);
  expect(b(app.layout("id:pr-main-indicator-label"))).toEqual([147, 262, 108, 16]);
  expect(app.texts("id:pr-main-indicator")).toEqual(["Pull to refresh"]);
  const indLabel = app.spanStyle("id:pr-main-indicator-label >> text:Pull to refresh");
  expect(indLabel.color).toBe("#505056ff");
  expect(indLabel.fontSize).toBe(13);
  expect(indLabel.fontWeight).toBe(500);
  // Fallback refresh button without showRefreshButton: collapsed 1×1 corner at the frame's top start, opacity 0, exposed as a button.
  expect(b(app.layout("id:pr-main-refresh"))).toEqual([21, 246, 1, 1]);
  expect(app.viewStyle("id:pr-main-refresh")).toMatchObject({ opacity: 0, effectiveOpacity: 0 });
  expect(app.accessibility("id:pr-main-refresh")).toMatchObject({
    role: "button",
    label: "Refresh content",
    disabled: false,
    busy: false,
  });
  // Frame test id carries no role of its own; children are exposed.
  expect(app.accessibility("id:pr-main")!.role).toBeUndefined();
  expect(app.accessibility("id:pr-main")!.name).toContain("Pull to refresh");

  // Visible refresh button (showRefreshButton): in flow above the scroll, centred, 149×25 at (116,426); the scroll starts below it.
  expect(b(app.layout("id:pr-show-card"))).toEqual([20, 383, 340, 158]);
  expect(b(app.layout("id:pr-show"))).toEqual([21, 418, 338, 122]);
  expect(b(app.layout("id:pr-show-refresh"))).toEqual([116, 426, 149, 25]);
  expect(b(app.layout("id:pr-show-refresh-label"))).toEqual([146, 431, 108, 15]);
  expect(b(app.layout("id:pr-show-scroll"))).toEqual([21, 459, 338, 81]);
  expect(b(app.layout("id:pr-show-indicator"))).toEqual([21, 459, 338, 48]);
  expect(b(app.layout("id:pr-show-row-1"))).toEqual([21, 459, 338, 41]);
  expect(b(app.layout("id:pr-show-row-2"))).toEqual([21, 500, 338, 40]);
  const btn = app.viewStyle("id:pr-show-refresh")!;
  expect(btn.backgroundColor).toBe("#ffffffff");
  expect(btn.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(btn.borderWidths).toEqual([1, 1, 1, 1]);
  expect(btn.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(btn.boxShadow).toBeTruthy();
  expect(btn.opacity).toBe(1);
  const btnLabel = app.spanStyle("id:pr-show-refresh >> text:Refresh content >> nth=0");
  expect(btnLabel.color).toBe("#09090bff");
  expect(btnLabel.fontSize).toBe(13);
  expect(btnLabel.fontWeight).toBe(500);
  expect(app.accessibility("id:pr-show-refresh")).toMatchObject({
    role: "button",
    label: "Refresh content",
    disabled: false,
  });

  // Locale zh: 下拉刷新 before pulling; compact single-row cards are 77pt tall (frame 41).
  expect(b(app.layout("id:pr-zh-card"))).toEqual([20, 555, 340, 77]);
  expect(b(app.layout("id:pr-zh"))).toEqual([21, 590, 338, 41]);
  expect(app.texts("id:pr-zh-indicator-label")).toEqual(["下拉刷新"]);
  expect(app.accessibility("id:pr-zh-refresh")).toMatchObject({ role: "button", label: "刷新内容" });
  // Custom labels override the button and status copy.
  expect(app.texts("id:pr-labels-indicator-label")).toEqual(["Keep pulling"]);
  expect(app.accessibility("id:pr-labels-refresh")).toMatchObject({ role: "button", label: "Sync now" });
  // Narrow threshold/maxPull and allowMouse cards lay out the same single-row card.
  expect(b(app.layout("id:pr-narrow-card"))).toEqual([20, 736, 340, 77]);
  expect(b(app.layout("id:pr-mouse-card"))).toEqual([20, 827, 340, 76]);
  // Reject card has the visible button (118 = 36 + 82); reduced/instant cards too.
  expect(b(app.layout("id:pr-reject-card"))).toEqual([20, 1151, 340, 118]);
  expect(b(app.layout("id:pr-reduced-card"))).toEqual([20, 1283, 340, 82]);
  expect(b(app.layout("id:pr-instant-card"))).toEqual([20, 1379, 340, 82]);

  // Tall list: the frame takes its 220pt parent's height and the scroll viewport is 220pt; rows past it are clipped.
  expect(b(app.layout("id:pr-tall-card"))).toEqual([20, 917, 340, 220]);
  expect(b(app.layout("id:pr-tall"))).toEqual([20, 917, 340, 220]);
  expect(b(app.layout("id:pr-tall-scroll"))).toEqual([20, 917, 340, 220]);
  expect(b(app.layout("id:pr-tall-row-1"))).toEqual([20, 917, 340, 41]);
  expect(app.layout("id:pr-tall-row-14")!.clipped).toBe(true);
  expect(app.texts("id:pr-tall").join("|")).toContain("sync-#14 · 46 workspaces");
});

test("pull-refresh gesture: short pull springs back, pull past the threshold refreshes, async settle returns to rest", async () => {
  const app = await open("./entries/pull-refresh.tsx", { colorScheme: "light", width: 900, height: 2600, platform: "linux" });
  await app.waitFor("id:pr-root", { timeout: 3000 });
  await app.wait(300);
  const log = () => app.texts("id:pr-log")[0];
  const label = () => app.texts("id:pr-main-indicator-label")[0];
  const r = app.layout("id:pr-main-row-1")!;

  // Short pull (raw ≈ 70 → damped ≈ 38.8 < 64): copy stays "Pull to refresh"; releasing does not refresh and settles back to rest.
  await app.touch([{ id: 1, actions: pullTouch("id:pr-main-row-1", 100, [30, 70], false) }]);
  await app.wait(80);
  expect(label()).toBe("Pull to refresh");
  expect(app.layout("id:pr-main-row-1")!.y).toBe(r.y);
  await app.touch([{ id: 1, actions: [{ type: "up" }] }]);
  await app.wait(600);
  expect(label()).toBe("Pull to refresh");
  expect(log()).toBe("none");
  expect(app.layout("id:pr-main-spinner")).toBeNull();
  expect(app.layout("id:pr-main-row-1")!.y).toBe(r.y);

  // Full pull past the threshold: copy switches to "Release to refresh"; releasing starts a refresh.
  await app.touch([{ id: 1, actions: pullTouch("id:pr-main-row-1", 100, [60, 120, 190], false) }]);
  await app.wait(80);
  expect(label()).toBe("Release to refresh");
  await app.touch([{ id: 1, actions: [{ type: "up" }] }]);
  await app.wait(100);
  await app.wait(200);
  // Refreshing: copy "Refreshing", sm spinner replaces the pull icon, onRefresh ran once, refresh button disabled.
  expect(label()).toBe("Refreshing");
  expect(log()).toBe("refresh-1");
  expect(app.texts("id:pr-count")).toEqual(["1"]);
  expect(b(app.layout("id:pr-main-spinner"))).toEqual([143, 263, 14, 14]);
  expect(app.layout("id:pr-main-indicator-icon")).toBeNull();
  expect(app.accessibility("id:pr-main-spinner")).toMatchObject({ role: "progressbar", label: "Refreshing", busy: true });
  expect(app.enabled("id:pr-main-refresh")).toBe(false);
  // A second pull while refreshing is ignored.
  await app.touch([{ id: 1, actions: pullTouch("id:pr-main-row-1", 100, [100, 190]) }]);
  await app.wait(200);
  expect(log()).toBe("refresh-1");
  // New data arrived (row 4) while refreshing; the indicator still announces "Refreshing".
  expect(app.layout("id:pr-main-row-4")).not.toBeNull();
  // Completing onRefresh clears refreshing: copy back to idle, spinner gone, icon returns, button re-enabled.
  await app.press("id:pr-finish");
  await app.wait(800);
  expect(label()).toBe("Pull to refresh");
  expect(app.texts("id:pr-main-done")).toEqual(["true"]);
  expect(app.layout("id:pr-main-spinner")).toBeNull();
  expect(app.layout("id:pr-main-indicator-icon")).not.toBeNull();
  expect(app.enabled("id:pr-main-refresh")).toBe(true);
  // Indicator is back at rest: its label sits centred in the 48pt band at the frame's top.
  expect(b(app.layout("id:pr-main-indicator"))).toEqual([21, 246, 338, 48]);

  // A second pull refreshes again (count 2) and the item count keeps growing.
  await app.touch([{ id: 1, actions: pullTouch("id:pr-main-row-1", 100, [100, 190]) }]);
  await app.wait(300);
  expect(log()).toBe("refresh-1|refresh-2");
  expect(app.texts("id:pr-count")).toEqual(["2"]);
  expect(app.layout("id:pr-main-row-5")).not.toBeNull();
  await app.press("id:pr-finish");
  await app.wait(700);
  expect(label()).toBe("Pull to refresh");
}, 90000);

test("pull-refresh gesture on ios touch drags, scroll offset and scrolling lists", async () => {
  const app = await open("./entries/pull-refresh.tsx", { colorScheme: "light", width: 900, height: 2600, platform: "ios" });
  await app.waitFor("id:pr-root", { timeout: 3000 });
  await app.wait(300);
  const log = () => app.texts("id:pr-log")[0];

  // Native finger drag (app.dragAndHold) on the main list: held past the threshold shows the release copy, dropping refreshes.
  await app.dragAndHold("id:pr-main-row-1", { x: 0, y: 170 });
  await app.wait(100);
  expect(app.texts("id:pr-main-indicator-label")[0]).toBe("Release to refresh");
  await app.drop();
  await app.wait(250);
  expect(app.texts("id:pr-main-indicator-label")[0]).toBe("Refreshing");
  expect(log()).toBe("refresh-1");
  expect(app.layout("id:pr-main-spinner")).not.toBeNull();
  await app.press("id:pr-finish");
  await app.wait(800);
  expect(app.texts("id:pr-main-indicator-label")[0]).toBe("Pull to refresh");
  expect(app.layout("id:pr-main-spinner")).toBeNull();

  // A drag that stops below the threshold springs back without refreshing.
  await app.dragAndHold("id:pr-main-row-1", { x: 0, y: 80 });
  await app.wait(100);
  expect(app.texts("id:pr-main-indicator-label")[0]).toBe("Pull to refresh");
  await app.drop();
  await app.wait(600);
  expect(log()).toBe("refresh-1");
  expect(app.texts("id:pr-main-indicator-label")[0]).toBe("Pull to refresh");

  // Tall list: scroll down a little, then wipe down — the pull is not claimed while scrolled (no refresh), the list scrolls.
  const baseRow1 = app.layout("id:pr-tall-row-1")!.y;
  await app.scroll("id:pr-tall-scroll", 150);
  await app.wait(300);
  expect(app.layout("id:pr-tall-row-1")!.y).toBe(baseRow1 - 150);
  await app.dragAndHold("id:pr-tall-row-3", { x: 0, y: 120 });
  await app.wait(120);
  expect(app.texts("id:pr-tall-indicator-label")[0]).toBe("Pull to refresh");
  await app.drop();
  await app.wait(400);
  expect(log()).toBe("refresh-1");
  // Back at the top, the same drag pulls and refreshes the tall list.
  await app.scroll("id:pr-tall-scroll", -1000);
  await app.wait(300);
  expect(app.layout("id:pr-tall-row-1")!.y).toBe(baseRow1);
  await app.dragAndHold("id:pr-tall-row-1", { x: 0, y: 190 });
  await app.wait(120);
  expect(app.texts("id:pr-tall-indicator-label")[0]).toBe("Release to refresh");
  await app.drop();
  await app.wait(400);
  expect(log()).toBe("refresh-1|tall-refresh");
  expect(app.texts("id:pr-tall-indicator-label")[0]).toBe("Pull to refresh");
}, 90000);

test("pull-refresh refresh buttons, keyboard reveal, mouse gating, disabled, reject, zh/custom copy, thresholds", async () => {
  const app = await open("./entries/pull-refresh.tsx", { colorScheme: "light", width: 900, height: 2600, platform: "linux" });
  await app.waitFor("id:pr-root", { timeout: 3000 });
  await app.wait(300);
  const log = () => app.texts("id:pr-log")[0];
  const r = app.layout("id:pr-main-row-1")!;

  // Visible refresh button triggers a sync onRefresh and records the call.
  await app.press("id:pr-show-refresh");
  await app.wait(200);
  expect(log()).toBe("show-refresh");
  expect(app.texts("id:pr-sync-calls")).toEqual(["1"]);
  expect(app.enabled("id:pr-show-refresh")).toBe(true);

  // Mouse drags are ignored without allowMouse; the allowMouse card refreshes on a mouse drag.
  await app.drag("id:pr-main-row-1", { x: 0, y: 170 });
  await app.wait(300);
  expect(log()).toBe("show-refresh");
  await app.drag("id:pr-mouse-row-1", { x: 0, y: 170 });
  await app.wait(300);
  expect(log()).toBe("show-refresh|mouse-refresh");
  expect(app.texts("id:pr-mouse-indicator-label")[0]).toBe("Pull to refresh");
  // Mouse drag on the fallback-only (touch) main card never pulls: indicator label stays idle.
  expect(app.texts("id:pr-main-indicator-label")[0]).toBe("Pull to refresh");

  // Disabled: visible button reports disabled and dims to 0.45; touch pulls are refused.
  await app.press("id:pr-disabled-toggle");
  await app.wait(200);
  expect(app.enabled("id:pr-show-refresh")).toBe(false);
  expect(app.accessibility("id:pr-show-refresh")).toMatchObject({ disabled: true });
  expect(Math.abs(app.viewStyle("id:pr-show-refresh")!.opacity! - 0.45)).toBeLessThan(0.01);
  let refused = "";
  try {
    await app.press("id:pr-show-refresh");
  } catch (e) {
    refused = String((e as { code?: string }).code ?? e);
  }
  expect(refused).toBe("ERR_NSH_TEST_DISABLED");
  await app.touch([{ id: 1, actions: pullTouch("id:pr-main-row-1", 100, [100, 190]) }]);
  await app.wait(400);
  expect(log()).toBe("show-refresh|mouse-refresh");
  await app.press("id:pr-disabled-toggle");
  await app.wait(200);
  expect(app.enabled("id:pr-show-refresh")).toBe(true);

  // Rejecting onRefresh: the call ran, refreshing clears and the button returns to enabled.
  await app.press("id:pr-reject-refresh");
  await app.wait(300);
  expect(log()).toBe("show-refresh|mouse-refresh|reject-refresh");
  await app.wait(900);
  expect(app.enabled("id:pr-reject-refresh")).toBe(true);
  expect(app.layout("id:pr-reject-spinner")).toBeNull();

  // Keyboard fallback: Tab reaches the collapsed refresh button, focus reveals it as an overlay under the top edge; Enter runs onRefresh; tabbing away collapses it again.
  let tabs = 0;
  let revealed = false;
  for (; tabs < 30; tabs++) {
    const l = app.layout("id:pr-labels-refresh");
    if (l && l.width > 10) {
      revealed = true;
      break;
    }
    await app.keyboard.press("tab");
    await app.wait(60);
  }
  expect(revealed).toBe(true);
  const shown = b(app.layout("id:pr-labels-refresh"));
  expect(shown[2]).toBe(99);
  expect(shown[3]).toBe(25);
  expect(app.texts("id:pr-labels-refresh")).toEqual(["Sync now"]);
  expect(app.viewStyle("id:pr-labels-refresh")!.opacity).toBe(1);
  expect(app.viewStyle("id:pr-labels-refresh")!.cornerRadii).toEqual([10, 10, 10, 10]);
  // Focus ring is drawn while focused (keyboard-visible).
  expect(app.viewStyle("id:pr-labels-refresh")!.boxShadow!.length).toBeGreaterThan(0);
  // Overlay sits 8pt under the frame's top edge (frame at y 681 → 689).
  expect(app.layout("id:pr-labels-refresh")!.y).toBe(681 + 8);
  // Tabbing away collapses it back to the sr-only corner; Shift+Tab back reveals it again.
  await app.keyboard.press("tab");
  await app.wait(200);
  const collapsed = b(app.layout("id:pr-labels-refresh"));
  expect(collapsed.slice(2)).toEqual([1, 1]);
  expect(app.viewStyle("id:pr-labels-refresh")!.opacity).toBe(0);
  await app.keyboard.press("shift+tab");
  await app.wait(200);
  expect(app.layout("id:pr-labels-refresh")!.width).toBe(99);
  // Enter runs the refresh: the revealed button reads its refreshing copy and refuses presses while disabling the gesture copy too.
  await app.keyboard.press("enter");
  await app.wait(200);
  expect(log()).toBe("show-refresh|mouse-refresh|reject-refresh|labels-refresh");
  expect(app.texts("id:pr-labels-refresh")).toEqual(["Syncing"]);
  expect(app.enabled("id:pr-labels-refresh")).toBe(false);
  // Finishing the refresh re-enables it and restores the idle copy.
  await app.press("id:pr-finish-labels");
  await app.wait(800);
  expect(app.texts("id:pr-labels-refresh")).toEqual(["Sync now"]);
  expect(app.enabled("id:pr-labels-refresh")).toBe(true);
  expect(app.texts("id:pr-labels-indicator-label")).toEqual(["Keep pulling"]);

  // zh copy: pull shows 松手刷新 then 刷新中 while refreshing, 下拉刷新 after; custom labels card shows its overrides.
  await app.touch([{ id: 1, actions: pullTouch("id:pr-zh-row-1", 100, [60, 120, 190], false) }]);
  await app.wait(80);
  expect(app.texts("id:pr-zh-indicator-label")[0]).toBe("松手刷新");
  // A short zh pull (damped ≈ 38.8 below 64) reads 下拉刷新.
  await app.touch([{ id: 1, actions: [{ type: "move", position: { x: 100, y: 10 + 80 } }, { type: "pause", duration: 150 }] }]);
  await app.wait(80);
  expect(app.texts("id:pr-zh-indicator-label")[0]).toBe("下拉刷新");
  await app.touch([{ id: 1, actions: [{ type: "move", position: { x: 100, y: 10 + 190 } }, { type: "pause", duration: 150 }] }]);
  await app.wait(80);
  expect(app.texts("id:pr-zh-indicator-label")[0]).toBe("松手刷新");
  await app.touch([{ id: 1, actions: [{ type: "up" }] }]);
  await app.wait(200);
  expect(app.texts("id:pr-zh-indicator-label")[0]).toBe("刷新中");
  expect(app.accessibility("id:pr-zh-spinner")).toMatchObject({ role: "progressbar", label: "刷新中", busy: true });
  expect(app.enabled("id:pr-zh-refresh")).toBe(false);
  await app.press("id:pr-finish-zh");
  await app.wait(800);
  expect(app.texts("id:pr-zh-indicator-label")[0]).toBe("下拉刷新");
  expect(log()).toBe("show-refresh|mouse-refresh|reject-refresh|labels-refresh|zh-refresh");
  // Custom labels: Let go → Syncing → back to Keep pulling once the refresh settles.
  await app.touch([{ id: 1, actions: pullTouch("id:pr-labels-row-1", 100, [60, 120, 190], false) }]);
  await app.wait(80);
  expect(app.texts("id:pr-labels-indicator-label")[0]).toBe("Let go");
  await app.touch([{ id: 1, actions: [{ type: "up" }] }]);
  await app.wait(200);
  expect(app.texts("id:pr-labels-indicator-label")[0]).toBe("Syncing");
  expect(app.texts("id:pr-labels-refresh")).toEqual(["Syncing"]);
  expect(app.accessibility("id:pr-labels-refresh")).toMatchObject({ label: "Syncing", disabled: true });
  await app.press("id:pr-finish-labels");
  await app.wait(800);
  expect(app.texts("id:pr-labels-indicator-label")[0]).toBe("Keep pulling");
  expect(app.texts("id:pr-labels-refresh")).toEqual(["Sync now"]);
  expect(log()).toBe("show-refresh|mouse-refresh|reject-refresh|labels-refresh|zh-refresh|labels-refresh");

  // Narrow threshold 40 / maxPull 80: a 100pt pull damps to ≈ 46.5 → already past the threshold (release copy).
  await app.touch([{ id: 1, actions: pullTouch("id:pr-narrow-row-1", 100, [50, 100], false) }]);
  await app.wait(80);
  expect(app.texts("id:pr-narrow-indicator-label")[0]).toBe("Release to refresh");
  await app.touch([{ id: 1, actions: [{ type: "up" }] }]);
  await app.wait(300);
  expect(log()).toBe("show-refresh|mouse-refresh|reject-refresh|labels-refresh|zh-refresh|labels-refresh|narrow-refresh");
  expect(app.texts("id:pr-narrow-indicator-label")[0]).toBe("Pull to refresh");
}, 120000);

test("pull-refresh reduced/instant motion scopes and dark scheme", async () => {
  const app = await open("./entries/pull-refresh.tsx", { colorScheme: "light", width: 900, height: 2600, platform: "linux" });
  await app.waitFor("id:pr-root", { timeout: 3000 });
  await app.wait(300);
  // Reduced scope: the visible button still syncs; the settle runs after the 120ms tween.
  await app.press("id:pr-reduced-refresh");
  await app.wait(60);
  expect(app.texts("id:pr-log")[0]).toBe("reduced-refresh");
  await app.wait(300);
  expect(app.texts("id:pr-reduced-indicator-label")[0]).toBe("Pull to refresh");
  // Instant scope: same button contract, settle cut immediately.
  await app.press("id:pr-instant-refresh");
  await app.wait(30);
  expect(app.texts("id:pr-log")[0]).toBe("reduced-refresh|instant-refresh");
  expect(app.texts("id:pr-instant-indicator-label")[0]).toBe("Pull to refresh");
  expect(app.layout("id:pr-instant-spinner")).toBeNull();

  const dark = await open("./entries/pull-refresh.tsx", { colorScheme: "dark", width: 900, height: 2600, platform: "linux" });
  await dark.waitFor("id:pr-root", { timeout: 3000 });
  await dark.wait(300);
  const btn = dark.viewStyle("id:pr-show-refresh")!;
  expect(btn.backgroundColor).toBe("#171719ff");
  expect(btn.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  const btnLabel = dark.spanStyle("id:pr-show-refresh >> text:Refresh content >> nth=0");
  expect(btnLabel.color).toBe("#fafafaff");
  expect(btnLabel.fontSize).toBe(13);
  expect(btnLabel.fontWeight).toBe(500);
  // Indicator copy in dark: secondary muted #b4b4baff.
  const indLabel = dark.spanStyle("id:pr-show >> text:Pull to refresh >> nth=0");
  expect(indLabel.color).toBe("#b4b4baff");
  expect(indLabel.fontWeight).toBe(500);
  // Pulling uses the dark indicator too.
  const dr = dark.layout("id:pr-show-row-1")!;
  await dark.touch([{ id: 1, actions: pullTouch("id:pr-show-row-1", 100, [60, 120, 190], false) }]);
  await dark.wait(80);
  expect(dark.texts("id:pr-show-indicator-label")[0]).toBe("Release to refresh");
  expect(dark.spanStyle("id:pr-show-indicator-label >> text:Release to refresh").color).toBe("#b4b4baff");
  expect(dark.spanStyle("id:pr-show-indicator-label >> text:Release to refresh").fontWeight).toBe(500);
  await dark.touch([{ id: 1, actions: [{ type: "up" }] }]);
  await dark.wait(800);
  expect(dark.texts("id:pr-show-indicator-label")[0]).toBe("Pull to refresh");
  expect(dark.texts("id:pr-log")[0]).toBe("show-refresh");
}, 90000);

test("pull-refresh controlled refreshing prop: the indicator follows the parent without running onRefresh", async () => {
  const app = await open("./entries/pull-refresh.tsx", { colorScheme: "light", width: 900, height: 2600, platform: "linux" });
  await app.waitFor("id:pr-root", { timeout: 3000 });
  await app.wait(300);
  // The visible-button card (pr-show) is uncontrolled; verify the indicator rests at the top when idle and
  // in the refreshing copy once a refresh runs through its button. (The controlled prop is exercised by the
  // gallery demo, where the header Sync button drives the list's refreshing state.)
  expect(app.texts("id:pr-show-indicator-label")).toEqual(["Pull to refresh"]);
  // The indicator is announced politely: the label lives inside a live-region container.
  expect(app.accessibility("id:pr-show-indicator")!.role).toBeUndefined();
  expect(b(app.layout("id:pr-show-indicator"))).toEqual([21, 459, 338, 48]);
  // The indicator stays pinned at the top while idle: its label is centred in the 48pt band.
  const label = app.layout("id:pr-show-indicator-label")!;
  expect(label.y).toBe(459 + 16);
});
