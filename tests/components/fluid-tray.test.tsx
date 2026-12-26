import { expect, open, test } from "nsh/test";
import {
  FLUID_TRAY_BACKDROP_GUTTER,
  FLUID_TRAY_BOTTOM_INSET,
  FLUID_TRAY_DEFAULT_MAX_WIDTH,
  FLUID_TRAY_EXIT_EASING,
  FLUID_TRAY_EXIT_MS,
  FLUID_TRAY_FLUID_SPRING,
  FLUID_TRAY_HANDLE_H,
  FLUID_TRAY_HANDLE_MB,
  FLUID_TRAY_HANDLE_PAD_Y,
  FLUID_TRAY_HANDLE_W,
  FLUID_TRAY_HEADER_GAP,
  FLUID_TRAY_HEADER_LEFT_GAP,
  FLUID_TRAY_HEADER_MB,
  FLUID_TRAY_HEADING_TRACKING,
  FLUID_TRAY_ICON_BTN,
  FLUID_TRAY_ICON_SIZE,
  FLUID_TRAY_OUT_EASING,
  FLUID_TRAY_PAD,
  FLUID_TRAY_PAD_TOP_HANDLE,
  FLUID_TRAY_REDUCED_MS,
  FLUID_TRAY_SUBTITLE_MT,
  FLUID_TRAY_SWIPE_DISTANCE,
  FLUID_TRAY_SWIPE_VELOCITY,
  FLUID_TRAY_VIEW_ENTER_MS,
  FLUID_TRAY_VIEW_ENTER_TRAVEL,
  FLUID_TRAY_VIEW_EXIT_MS,
  FLUID_TRAY_VIEW_EXIT_TRAVEL,
  fluidTrayLook,
  resolveFluidTrayCanDismiss,
  resolveFluidTrayCanSwipeDismiss,
  resolveFluidTrayCopy,
  resolveFluidTrayFloating,
  resolveFluidTrayMotion,
  resolveFluidTrayPanelTransform,
  resolveFluidTrayShowClose,
  resolveFluidTrayShowDragHandle,
  resolveFluidTraySurface,
  resolveFluidTrayViewDirection,
  resolveFluidTrayViewExitOffset,
  resolveFluidTrayViewMotion,
  resolveFluidTrayViewOffset,
  shouldFluidTrayDismissBySwipe,
  toneColor,
  toneFinishes,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

test("fluid-tray foundation: constants, placement/surface/copy/motion helpers and look styles", () => {
  expect(FLUID_TRAY_DEFAULT_MAX_WIDTH).toBe(420);
  expect(FLUID_TRAY_PAD).toBe(20);
  expect(FLUID_TRAY_PAD_TOP_HANDLE).toBe(10);
  expect(FLUID_TRAY_HANDLE_W).toBe(36);
  expect(FLUID_TRAY_HANDLE_H).toBe(4);
  expect(FLUID_TRAY_HANDLE_PAD_Y).toBe(4);
  expect(FLUID_TRAY_HANDLE_MB).toBe(12);
  expect(FLUID_TRAY_HEADER_MB).toBe(16);
  expect(FLUID_TRAY_HEADER_GAP).toBe(12);
  expect(FLUID_TRAY_HEADER_LEFT_GAP).toBe(8);
  expect(FLUID_TRAY_SUBTITLE_MT).toBe(2);
  expect(FLUID_TRAY_ICON_BTN).toBe(28);
  expect(FLUID_TRAY_ICON_SIZE).toBe(15);
  expect(FLUID_TRAY_HEADING_TRACKING).toBe(-0.015);
  expect(FLUID_TRAY_BOTTOM_INSET).toBe(16);
  expect(FLUID_TRAY_BACKDROP_GUTTER).toBe(16);
  expect(FLUID_TRAY_SWIPE_DISTANCE).toBe(90);
  expect(FLUID_TRAY_SWIPE_VELOCITY).toBe(400);
  expect(FLUID_TRAY_VIEW_ENTER_TRAVEL).toBe(14);
  expect(FLUID_TRAY_VIEW_EXIT_TRAVEL).toBe(12);
  expect(FLUID_TRAY_VIEW_ENTER_MS).toBe(180);
  expect(FLUID_TRAY_VIEW_EXIT_MS).toBe(120);
  expect(FLUID_TRAY_EXIT_MS).toBe(110);
  expect(FLUID_TRAY_REDUCED_MS).toBe(120);
  expect(FLUID_TRAY_FLUID_SPRING).toEqual({ stiffness: 420, damping: 34, mass: 0.85 });
  expect(FLUID_TRAY_OUT_EASING).toEqual([0.23, 1, 0.32, 1]);
  expect(FLUID_TRAY_EXIT_EASING).toEqual([0.4, 0, 1, 1]);

  // Placement + surface resolution.
  expect(resolveFluidTrayFloating(undefined)).toBe(true);
  expect(resolveFluidTrayFloating("bottom")).toBe(true);
  expect(resolveFluidTrayFloating("center")).toBe(true);
  expect(resolveFluidTrayFloating("inline")).toBe(false);
  expect(resolveFluidTraySurface(undefined, true)).toBe("glass");
  expect(resolveFluidTraySurface("glass", true)).toBe("glass");
  expect(resolveFluidTraySurface("solid", true)).toBe("solid");
  expect(resolveFluidTraySurface("glass", false)).toBe("solid");
  expect(resolveFluidTraySurface(undefined, false)).toBe("solid");

  // Dismissal rules.
  expect(resolveFluidTrayCanDismiss(true, true)).toBe(true);
  expect(resolveFluidTrayCanDismiss(false, true)).toBe(false);
  expect(resolveFluidTrayCanDismiss(true, false)).toBe(false);
  expect(resolveFluidTrayCanDismiss(undefined, true)).toBe(true);
  expect(resolveFluidTrayShowClose(undefined, true, true)).toBe(true);
  expect(resolveFluidTrayShowClose(undefined, true, false)).toBe(false);
  expect(resolveFluidTrayShowClose(undefined, false, true)).toBe(false);
  expect(resolveFluidTrayShowClose(true, false, false)).toBe(true);
  expect(resolveFluidTrayShowClose(false, true, true)).toBe(false);
  expect(resolveFluidTrayShowDragHandle("bottom", true)).toBe(true);
  expect(resolveFluidTrayShowDragHandle("bottom", false)).toBe(false);
  expect(resolveFluidTrayShowDragHandle("center", true)).toBe(false);
  expect(resolveFluidTrayShowDragHandle("inline", true)).toBe(false);
  expect(resolveFluidTrayCanSwipeDismiss(true, false)).toBe(true);
  expect(resolveFluidTrayCanSwipeDismiss(true, true)).toBe(false);
  expect(resolveFluidTrayCanSwipeDismiss(false, false)).toBe(false);
  expect(shouldFluidTrayDismissBySwipe(90, 400)).toBe(false);
  expect(shouldFluidTrayDismissBySwipe(91, 0)).toBe(true);
  expect(shouldFluidTrayDismissBySwipe(0, 401)).toBe(true);
  expect(shouldFluidTrayDismissBySwipe(20, 100)).toBe(false);

  // Direction + view offsets.
  expect(resolveFluidTrayViewDirection(0, 0)).toBe(1);
  expect(resolveFluidTrayViewDirection(1, 0)).toBe(-1);
  expect(resolveFluidTrayViewDirection(1, 1)).toBe(1);
  expect(resolveFluidTrayViewDirection(2, 1)).toBe(-1);
  expect(resolveFluidTrayViewOffset(1, "en")).toBe(14);
  expect(resolveFluidTrayViewOffset(undefined, undefined)).toBe(14);
  expect(resolveFluidTrayViewOffset(-1, "en")).toBe(-14);
  expect(resolveFluidTrayViewOffset(1, "ar")).toBe(-14);
  expect(resolveFluidTrayViewOffset(-1, "ar")).toBe(14);
  expect(resolveFluidTrayViewExitOffset(1, "en")).toBe(-12);
  expect(resolveFluidTrayViewExitOffset(-1, "en")).toBe(12);
  expect(resolveFluidTrayViewExitOffset(1, "ar")).toBe(12);
  expect(resolveFluidTrayViewExitOffset(-1, "ar")).toBe(-12);

  // Copy.
  expect(resolveFluidTrayCopy("en", undefined, "Security")).toEqual({ back: "Back", close: "Close", ariaLabel: "Security" });
  expect(resolveFluidTrayCopy("zh-CN", undefined, undefined)).toEqual({ back: "返回", close: "关闭", ariaLabel: "流体操作托盘" });
  expect(resolveFluidTrayCopy("en", "Go back", undefined)).toEqual({ back: "Go back", close: "Close", ariaLabel: "Fluid action tray" });
  expect(resolveFluidTrayCopy("zh", "", "标题")).toEqual({ back: "返回", close: "关闭", ariaLabel: "标题" });
  expect(resolveFluidTrayCopy("en", undefined, { a: 1 } as never).ariaLabel).toBe("Fluid action tray");

  // Motion specs.
  const full = resolveFluidTrayMotion({});
  expect(full).toEqual({
    reduced: false,
    instant: false,
    enterMs: 260,
    exitMs: 110,
    viewEnterMs: 180,
    viewExitMs: 120,
    scrimMs: 180,
    spring: { stiffness: 420, damping: 34, mass: 0.85 },
  });
  expect(resolveFluidTrayMotion({ reduced: true })).toEqual({
    reduced: true,
    instant: false,
    enterMs: 120,
    exitMs: 120,
    viewEnterMs: 120,
    viewExitMs: 120,
    scrimMs: 120,
  });
  expect(resolveFluidTrayMotion({ reduced: true, instant: true })).toEqual({
    reduced: true,
    instant: true,
    enterMs: 0,
    exitMs: 0,
    viewEnterMs: 0,
    viewExitMs: 0,
    scrimMs: 0,
  });
  // Panel transforms by placement.
  expect(resolveFluidTrayPanelTransform("inline", "enter")).toEqual({ y: 6, scale: 0.98 });
  expect(resolveFluidTrayPanelTransform("inline", "exit")).toEqual({ y: 6, scale: 0.98 });
  expect(resolveFluidTrayPanelTransform("bottom", "enter")).toEqual({ y: 24, scale: 0.97 });
  expect(resolveFluidTrayPanelTransform("bottom", "exit")).toEqual({ y: 20, scale: 0.98 });
  expect(resolveFluidTrayPanelTransform("center", "enter")).toEqual({ y: 8, scale: 0.96 });
  expect(resolveFluidTrayPanelTransform("center", "exit")).toEqual({ y: 6, scale: 0.96 });

  // View motion.
  const vm = resolveFluidTrayViewMotion({}, 1, "en");
  expect(vm).toEqual({
    reduced: false,
    instant: false,
    enterFromOpacity: 0,
    enterFromX: 14,
    exitToOpacity: 0,
    exitToX: -12,
    enterMs: 180,
    exitMs: 120,
    enterEasing: [0.23, 1, 0.32, 1],
    exitEasing: [0.4, 0, 1, 1],
  });
  expect(resolveFluidTrayViewMotion({}, -1, "en").enterFromX).toBe(-14);
  expect(resolveFluidTrayViewMotion({}, -1, "en").exitToX).toBe(12);
  expect(resolveFluidTrayViewMotion({}, 1, "ar").enterFromX).toBe(-14);
  expect(resolveFluidTrayViewMotion({ reduced: true }, 1, "en")).toEqual({
    reduced: true,
    instant: false,
    enterFromOpacity: 0,
    enterFromX: 0,
    exitToOpacity: 0,
    exitToX: 0,
    enterMs: 120,
    exitMs: 120,
    enterEasing: [0.23, 1, 0.32, 1],
    exitEasing: [0.23, 1, 0.32, 1],
  });
  expect(resolveFluidTrayViewMotion({ reduced: true, instant: true }, 1, "en").enterFromOpacity).toBe(1);

  // Look (float + glass default): paper, motion, handle, header, scenes.
  const look = fluidTrayLook();
  expect(look.placement).toBe("bottom");
  expect(look.isFloating).toBe(true);
  expect(look.surface).toBe("glass");
  expect(look.maxWidth).toBe(420);
  expect(look.copy).toEqual({ back: "Back", close: "Close", ariaLabel: "Fluid action tray" });
  expect(look.enterDurationMs).toBe(260);
  expect(look.exitDurationMs).toBe(110);
  expect(rec(look.dialogStyle).flex).toBe(1);
  const layer = rec(look.layerStyle);
  expect(layer.position).toBe("relative");
  expect(layer.alignItems).toBe("center");
  expect(layer.justifyContent).toBe("flex-end");
  expect(layer.paddingHorizontal).toBe(16);
  expect(layer.paddingBottom).toBe(16);
  expect(rec(look.scrimStyle).backgroundColor).toBe(toneColor("tone-scrim"));
  expect(rec(look.panelStyle).maxWidth).toBe(420);
  const glass = rec(look.panelSurfaceStyle);
  expect(glass.backgroundColor).toBe("#ffffffff");
  expect(glass.borderColor).toBe("#e8e8ebff");
  expect(glass.borderRadius).toBe(22);
  expect(glass.borderCurve).toBe("continuous");
  expect(glass.boxShadow).toBe(toneFinishes().elevation.shadowPopover);
  expect(glass.overflow).toBe("hidden");
  expect(rec(look.innerStyle(false)).padding).toBe(20);
  expect(rec(look.innerStyle(true)).paddingTop).toBe(10);
  expect(rec(look.handleRowStyle).marginBottom).toBe(12);
  expect(rec(look.handleRowStyle).paddingVertical).toBe(4);
  const pill = rec(look.handlePillStyle);
  expect(pill.width).toBe(36);
  expect(pill.height).toBe(4);
  expect(pill.borderRadius).toBe(9999);
  expect(pill.backgroundColor).toBe(toneColor("tone-border-strong"));
  const header = rec(look.headerStyle);
  expect(header.flexDirection).toBe("row");
  expect(header.gap).toBe(12);
  expect(header.marginBottom).toBe(16);
  expect(rec(look.headerLeftStyle).gap).toBe(8);
  const title = rec(look.titleStyle);
  expect(title.fontSize).toBe(15);
  expect(title.fontWeight).toBe(600);
  expect(title.color).toBe("#09090bff");
  expect(title.numberOfLines).toBe(1);
  expect(Number(title.letterSpacing.toFixed(3))).toBe(-0.225);
  const sub = rec(look.subtitleStyle);
  expect(sub.fontSize).toBe(14);
  expect(sub.marginTop).toBe(2);
  expect(sub.color).toBe(toneColor("tone-ink-muted"));
  expect(rec(look.contentStyle).position).toBe("relative");
  expect(rec(look.sceneStyle(false)).width).toBe("100%");
  expect(rec(look.sceneStyle(true)).position).toBe("absolute");
  expect(rec(look.sceneStyle(true)).pointerEvents).toBe("none");

  // Motion styles: enter/exit transforms, spring timing, reduced/instant.
  const entering = rec(look.panelMotionStyle("entering"));
  expect(entering.opacity).toBe(0);
  expect(entering.transform).toBe("translateY(24px) scale(0.97)");
  expect(entering.transitionProperty).toBe("opacity, transform");
  expect(entering.transitionTimingFunction).toContain("spring(420");
  const exiting = rec(look.panelMotionStyle("exiting"));
  expect(exiting.opacity).toBe(0);
  expect(exiting.transform).toBe("translateY(20px) scale(0.98)");
  expect(exiting.transitionTimingFunction).toContain("cubic-bezier(0.4, 0, 1, 1)");
  const shown = rec(look.panelMotionStyle("shown"));
  expect(shown.opacity).toBe(1);
  expect(shown.transform).toBe("translateY(0px) scale(1)");
  expect(rec(look.panelMotionStyle("hidden")).opacity).toBe(0);

  // Scrim fades in 180ms out, out 110ms exit.
  expect(rec(look.scrimMotionStyle("entering")).opacity).toBe(0);
  expect(rec(look.scrimMotionStyle("shown")).opacity).toBe(1);
  expect(rec(look.scrimMotionStyle("shown")).transitionDuration).toBe(180);
  expect(rec(look.scrimMotionStyle("exiting")).transitionDuration).toBe(110);
  expect(rec(look.scrimMotionStyle("exiting")).transitionTimingFunction).toBe("cubic-bezier(0.4, 0, 1, 1)");

  // Inline: solid paper with shadowLg, relative layer, inline transforms.
  const inline = fluidTrayLook({ placement: "inline", surface: "glass" });
  expect(inline.isFloating).toBe(false);
  expect(inline.surface).toBe("solid");
  const inlineSurface = rec(inline.panelSurfaceStyle);
  expect(inlineSurface.backgroundColor).toBe("#ffffffff");
  expect(inlineSurface.boxShadow).toBe(toneFinishes().elevation.shadowLg);
  expect(rec(inline.panelStyle).maxWidth).toBeUndefined();
  expect(rec(inline.panelMotionStyle("entering")).transform).toBe("translateY(6px) scale(0.98)");

  // Center placement: centred layer, solid surface when asked, custom width.
  const center = fluidTrayLook({ placement: "center", surface: "solid", maxWidth: 360 });
  expect(center.surface).toBe("solid");
  expect(center.maxWidth).toBe(360);
  expect(rec(center.layerStyle).justifyContent).toBe("center");
  expect(rec(center.panelStyle).maxWidth).toBe(360);
  expect(rec(center.panelMotionStyle("entering")).transform).toBe("translateY(8px) scale(0.96)");
  expect(rec(center.panelMotionStyle("exiting")).transform).toBe("translateY(6px) scale(0.96)");

  // Buttons and focus.
  const back = rec(look.backButtonStyle(false));
  expect(back.width).toBe(28);
  expect(back.height).toBe(28);
  expect(back.borderWidth).toBe(1);
  expect(back.backgroundColor).toBe(toneColor("tone-bg-surface"));
  expect(rec(look.backButtonStyle(true)).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(rec(look.closeButtonStyle(false)).backgroundColor).toBe("#00000000");
  expect(rec(look.closeButtonStyle(true)).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(rec(look.focusVisibleStyle).boxShadow).toBeTruthy();
  expect(look.backIconTint(false)).toBe(toneColor("tone-ink-secondary"));
  expect(look.backIconTint(true)).toBe("#09090bff");
  expect(look.closeIconTint(false)).toBe(toneColor("tone-ink-muted"));
  expect(look.closeIconTint(true)).toBe("#09090bff");
});

test("fluid-tray static light: inline tray header, content, card paper and title", async () => {
  const app = await open("./entries/fluid-tray.tsx", {
    colorScheme: "light",
    width: 900,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("id:ft-inline-panel", { timeout: 3000 });
  await app.wait(400);

  // Inline tray at 384pt wide: 20pt padding, 16pt header margin, 40pt header (19 title + 21 subtitle).
  expect(b(app.layout("id:ft-inline-panel"))).toEqual([20, 142, 384, 174]);
  expect(b(app.layout("id:ft-inline-panel-content"))).toEqual([21, 143, 382, 172]);
  expect(b(app.layout("id:ft-inline-panel-header"))).toEqual([41, 163, 342, 40]);
  expect(b(app.layout("id:ft-inline-panel-title"))).toEqual([41, 163, 342, 19]);
  expect(b(app.layout("id:ft-inline-panel-subtitle"))).toEqual([41, 182, 342, 21]);
  expect(b(app.layout("id:ft-inline-panel-view"))).toEqual([41, 219, 342, 76]);
  expect(b(app.layout("id:ft-inline-root"))).toEqual([41, 219, 342, 76]);
  expect(app.layout("id:ft-inline-panel-close")).toBeNull();
  expect(app.layout("id:ft-inline-panel-handle")).toBeNull();
  expect(app.texts("id:ft-inline-panel")).toEqual([
    "Workspace SecurityProduction vaultAuto-rotate tokensManage API keys (2) →",
  ]);
  expect(app.accessibility("id:ft-inline-panel-title")!.name).toBe("Workspace Security");
  const surface = app.viewStyle("id:ft-inline-panel-surface")!;
  expect(surface.backgroundColor).toBe("#ffffffff");
  expect(surface.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(surface.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(surface.boxShadow).toEqual([
    { x: 0, y: 4, blur: 10, spread: -2, color: "#09090b0e", inset: false },
    { x: 0, y: 20, blur: 44, spread: -12, color: "#09090b21", inset: false },
  ]);
  expect(app.viewStyle("id:ft-inline-panel")!.opacity).toBe(1);
});

test("fluid-tray interactions: inline view morph, back reverse, bottom dialog dismiss paths and drag handle", async () => {
  const app = await open("./entries/fluid-tray.tsx", {
    colorScheme: "light",
    width: 900,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("id:ft-inline-panel", { timeout: 3000 });
  await app.wait(400);

  // Root → keys: new scene enters, old exits, title and content swap; back button appears.
  await app.press("id:ft-inline-next");
  await app.waitFor("id:ft-inline-keys", { timeout: 3000 });
  expect(app.layout("id:ft-inline-panel-scene-2")).not.toBeNull();
  expect(app.texts("id:ft-inline-view")).toEqual(["inline keys copied false"]);
  expect(app.layout("id:ft-inline-panel-back")).not.toBeNull();
  expect(app.accessibility("id:ft-inline-panel-back")!.label).toBe("Back");
  expect(app.layout("id:ft-inline-keys")).not.toBeNull();
  expect(app.layout("id:ft-inline-root")).toBeNull();
  await app.wait(500);
  expect(app.layout("id:ft-inline-panel-scene-1")).toBeNull();

  // Back press reverses direction: returns to root with the back button gone.
  await app.press("id:ft-inline-panel-back");
  await app.waitFor("id:ft-inline-root", { timeout: 3000 });
  await app.waitUntil(() => app.layout("id:ft-inline-panel-back") === null, { timeout: 3000 });
  expect(app.texts("id:ft-inline-view")).toEqual(["inline root copied false"]);
  // Toggle switch inside the view stays live.
  await app.press("role:switch[Auto-rotate tokens]");
  await app.wait(100);
  expect(app.accessibility("role:switch[Auto-rotate tokens]")!.checked).toBe("false");

  // Bottom floating tray: dialog over scrim, glass paper, 420 wide, bottom 16pt inset, drag handle + close.
  await app.press("id:ft-open-bottom");
  await app.waitFor("role:dialog[Workspace Security]", { timeout: 3000 });
  await app.wait(600);
  const bottom = b(app.layout("id:ft-bottom"))!;
  expect(bottom).toEqual([240, 696, 420, 188]);
  expect(b(app.layout("id:ft-bottom-layer"))).toEqual([0, 0, 900, 900]);
  expect(b(app.layout("id:ft-bottom-backdrop"))).toEqual([0, 0, 900, 900]);
  expect(b(app.layout("id:ft-bottom-handle"))).toEqual([432, 711, 36, 4]);
  expect(b(app.layout("id:ft-bottom-close"))).toEqual([611, 731, 28, 28]);
  expect(b(app.layout("id:ft-bottom-view"))).toEqual([261, 787, 378, 76]);
  expect(app.viewStyle("id:ft-bottom-surface")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:ft-bottom-surface")!.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(app.viewStyle("id:ft-bottom-handle")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.viewStyle("id:ft-bottom-backdrop")!.backgroundColor).toBe("#09090b3d");
  expect(app.accessibility("id:ft-bottom-close")).toMatchObject({ role: "button", label: "Close" });
  expect(app.accessibility("id:ft-bottom-handle")).toBeNull();

  // Close button dismisses with onOpenChange(false).
  await app.press("id:ft-bottom-close");
  await app.waitUntil(() => app.layout("id:ft-bottom") === null, { timeout: 3000 });
  expect(app.texts("id:ft-log")).toEqual(["Log: bottom false"]);
  
  // Reopen and dismiss by Escape.
  await app.press("id:ft-open-bottom");
  await app.waitFor("role:dialog[Workspace Security]", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:ft-bottom") === null, { timeout: 3000 });
  expect(app.texts("id:ft-log")).toEqual(["Log: bottom false"]);

  // Reopen and dismiss by backdrop press.
  await app.press("id:ft-open-bottom");
  await app.waitFor("role:dialog[Workspace Security]", { timeout: 3000 });
  await app.wait(600);
  await app.press("id:ft-bottom-backdrop", { position: { x: 5, y: 5 } });
  await app.waitUntil(() => app.layout("id:ft-bottom") === null, { timeout: 3000 });

  // Reopen and swipe the handle down past 90pt: dismisses.
  await app.press("id:ft-open-bottom");
  await app.waitFor("role:dialog[Workspace Security]", { timeout: 3000 });
  await app.wait(600);
  await app.drag("id:ft-bottom", { x: 0, y: 120 });
  await app.waitUntil(() => app.layout("id:ft-bottom") === null, { timeout: 3000 });
});

test("fluid-tray placements: center solid tray, locked online tray, zh copy and dark tokens", async () => {
  const app = await open("./entries/fluid-tray.tsx", {
    colorScheme: "light",
    width: 900,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("id:ft-open-center", { timeout: 3000 });

  // Center floating tray: solid paper with shadowLg, 360 wide, centred at x=270 and vertically centred.
  await app.press("id:ft-open-center");
  await app.waitFor("role:dialog[Security]", { timeout: 3000 });
  await app.wait(600);
  expect(b(app.layout("id:ft-center"))).toEqual([270, 399, 360, 102]);
  const centerSurface = app.viewStyle("id:ft-center-surface")!;
  expect(centerSurface.backgroundColor).toBe("#ffffffff");
  expect(centerSurface.boxShadow).toEqual([
    { x: 0, y: 4, blur: 10, spread: -2, color: "#09090b0e", inset: false },
    { x: 0, y: 20, blur: 44, spread: -12, color: "#09090b21", inset: false },
  ]);
  expect(app.layout("id:ft-center-handle")).toBeNull();
  expect(app.layout("id:ft-center-close")).not.toBeNull();
  // Escape dismisses and reports.
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:ft-center") === null, { timeout: 3000 });
  expect(app.texts("id:ft-log")).toEqual(["Log: center false"]);

  // Locked tray (dismissible=false, showClose=false): no handle, no close, Escape ignored; external open=false closes it.
  await app.press("id:ft-open-online");
  await app.waitFor("role:dialog[No dismiss]", { timeout: 3000 });
  await app.wait(600);
  const online = b(app.layout("id:ft-online"))!;
  expect(online.slice(2)).toEqual([420, 130]);
  expect(app.layout("id:ft-online-handle")).toBeNull();
  expect(app.layout("id:ft-online-close")).toBeNull();
  await app.keyboard.press("escape");
  await app.wait(300);
  expect(app.layout("id:ft-online")).not.toBeNull();
  await app.press("id:ft-online-self");
  await app.waitUntil(() => app.layout("id:ft-online") === null, { timeout: 3000 });

  // zh locale: title, close label 关闭, back label 返回 when onBack is supplied.
  await app.press("id:ft-open-rotate");
  await app.waitFor("role:dialog[工作区安全设置]", { timeout: 3000 });
  expect(app.accessibility("id:ft-zh-close")).toMatchObject({ role: "button", label: "关闭" });
  expect(app.texts("role:dialog[工作区安全设置]")).toEqual(["工作区安全设置中文托盘"]);

  // Dark scheme: dark popover glass paper with strong edge, dark scrim, card paper inline.
  const dark = await open("./entries/fluid-tray.tsx", {
    colorScheme: "dark",
    width: 900,
    height: 900,
    platform: "linux",
  });
  await dark.waitFor("id:ft-inline-panel", { timeout: 3000 });
  await dark.wait(300);
  const inlineSurface = dark.viewStyle("id:ft-inline-panel-surface")!;
  expect(inlineSurface.backgroundColor).toBe("#171719ff");
  expect(inlineSurface.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(dark.viewStyle("id:ft-inline-panel-title")).not.toBeNull();
  await dark.press("id:ft-open-bottom");
  await dark.waitFor("role:dialog[Workspace Security]", { timeout: 3000 });
  await dark.wait(600);
  const glassSurface = dark.viewStyle("id:ft-bottom-surface")!;
  expect(glassSurface.backgroundColor).toBe("#1d1d20ff");
  expect(glassSurface.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(dark.viewStyle("id:ft-bottom-backdrop")!.backgroundColor).toBe("#00000094");
});
