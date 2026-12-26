import { expect, open, test } from "nsh/test";
import {
  SPATIAL_PIN_BORDER_WIDTH,
  SPATIAL_PIN_CORNERS,
  SPATIAL_PIN_GAP,
  SPATIAL_PIN_HEIGHT,
  SPATIAL_PIN_ICON,
  SPATIAL_PIN_PAD_X,
  SPATIAL_PIN_PAD_Y,
  SPATIAL_PIN_RING_WIDTH,
  SPATIAL_STAGE_AMBIENTS,
  SPATIAL_STAGE_DEFAULT_AMBIENT,
  SPATIAL_STAGE_FRAME_Z,
  SPATIAL_STAGE_MARK_ARM,
  SPATIAL_STAGE_MARK_THICKNESS,
  resolveSpatialAmbient,
  resolveSpatialPinCoord,
  resolveSpatialPinIconKind,
  resolveSpatialPinLabel,
  shouldShowSpatialFrame,
  spatialFrameMarkStyle,
  spatialPinLook,
  spatialStageLook,
  toneColor,
  toneFinishes,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

test("spatial-stage foundation: constants, ambient/coord/icon/label resolution, frame marks and look styles", () => {
  expect(SPATIAL_STAGE_AMBIENTS).toEqual(["none", "warm", "cool", "neutral", "prism"]);
  expect(SPATIAL_STAGE_DEFAULT_AMBIENT).toBe("neutral");
  expect(SPATIAL_STAGE_MARK_ARM).toBe(11);
  expect(SPATIAL_STAGE_MARK_THICKNESS).toBe(1);
  expect(SPATIAL_STAGE_FRAME_Z).toBe(1);
  expect(SPATIAL_PIN_PAD_X).toBe(10);
  expect(SPATIAL_PIN_PAD_Y).toBe(4);
  expect(SPATIAL_PIN_GAP).toBe(6);
  expect(SPATIAL_PIN_BORDER_WIDTH).toBe(1);
  expect(SPATIAL_PIN_ICON).toBe(12);
  expect(SPATIAL_PIN_RING_WIDTH).toBe(2);
  expect(SPATIAL_PIN_HEIGHT).toBe(28);
  expect(SPATIAL_PIN_CORNERS).toEqual(["top-left", "top-right", "bottom-left", "bottom-right"]);

  // Ambient normalization.
  expect(resolveSpatialAmbient("warm")).toBe("warm");
  expect(resolveSpatialAmbient("cool")).toBe("cool");
  expect(resolveSpatialAmbient("prism")).toBe("prism");
  expect(resolveSpatialAmbient("none")).toBe("none");
  expect(resolveSpatialAmbient("neutral")).toBe("neutral");
  expect(resolveSpatialAmbient(undefined)).toBe("neutral");
  expect(resolveSpatialAmbient("weird")).toBe("neutral");

  // Frame gating: showFrame OR frameMarks.
  expect(shouldShowSpatialFrame(undefined, undefined)).toBe(false);
  expect(shouldShowSpatialFrame(false, false)).toBe(false);
  expect(shouldShowSpatialFrame(true, undefined)).toBe(true);
  expect(shouldShowSpatialFrame(undefined, true)).toBe(true);
  expect(shouldShowSpatialFrame(false, true)).toBe(true);

  // Pin coordinates: numbers become percentages, strings pass through.
  expect(resolveSpatialPinCoord(50)).toBe("50%");
  expect(resolveSpatialPinCoord(0)).toBe("0%");
  expect(resolveSpatialPinCoord(12.5)).toBe("12.5%");
  expect(resolveSpatialPinCoord("50%")).toBe("50%");
  expect(resolveSpatialPinCoord("12rem")).toBe("12rem");
  expect(resolveSpatialPinCoord("top")).toBe("top");

  // Icon policy and accessible label.
  expect(resolveSpatialPinIconKind(undefined)).toBe("crosshair");
  expect(resolveSpatialPinIconKind(null)).toBe("none");
  expect(resolveSpatialPinIconKind({} as never)).toBe("custom");
  expect(resolveSpatialPinLabel("Named", "Label", "Child")).toBe("Named");
  expect(resolveSpatialPinLabel(undefined, "Label", "Child")).toBe("Label");
  expect(resolveSpatialPinLabel(undefined, undefined, "Child")).toBe("Child");
  expect(resolveSpatialPinLabel("", undefined, "Child")).toBe("Child");
  expect(resolveSpatialPinLabel(undefined, undefined, undefined)).toBeUndefined();

  // Frame mark bars at each corner/axis: 11×1 horizontal, 1×11 vertical.
  const tlh = rec(spatialFrameMarkStyle("top-left", "horizontal"));
  expect(tlh).toMatchObject({ position: "absolute", top: 0, left: 0, width: 11, height: 1 });
  expect(tlh.backgroundColor).toBe(toneColor("tone-stage-frame-mark"));
  const tlv = rec(spatialFrameMarkStyle("top-left", "vertical"));
  expect(tlv).toMatchObject({ position: "absolute", top: 0, left: 0, width: 1, height: 11 });
  const trh = rec(spatialFrameMarkStyle("top-right", "horizontal"));
  expect(trh).toMatchObject({ position: "absolute", top: 0, right: 0, width: 11, height: 1 });
  expect(trh.left).toBeUndefined();
  const trv = rec(spatialFrameMarkStyle("top-right", "vertical"));
  expect(trv).toMatchObject({ position: "absolute", top: 0, right: 0, width: 1, height: 11 });
  const blh = rec(spatialFrameMarkStyle("bottom-left", "horizontal"));
  expect(blh).toMatchObject({ position: "absolute", bottom: 0, left: 0, width: 11, height: 1 });
  expect(blh.top).toBeUndefined();
  const brv = rec(spatialFrameMarkStyle("bottom-right", "vertical"));
  expect(brv).toMatchObject({ position: "absolute", bottom: 0, right: 0, width: 1, height: 11 });

  // Stage look: pure-neutral stage surface, xl continuous corners, 1pt border, clipped, relative.
  const stage = spatialStageLook();
  expect(stage.ambient).toBe("neutral");
  expect(stage.showFrame).toBe(false);
  expect(stage.frameMarks).toBe(false);
  expect(stage.framed).toBe(false);
  const plain = rec(stage.stageStyle);
  expect(plain).toMatchObject({ position: "relative", overflow: "hidden", borderCurve: "continuous", borderWidth: 1 });
  expect(plain.borderRadius).toBe(22);
  expect(plain.borderColor).toBe("#e8e8ebff");
  expect(plain.backgroundColor).toBe(toneColor("tone-bg-stage"));
  expect(plain.boxShadow).toBeUndefined();

  const framedLook = spatialStageLook({ frameMarks: true, ambient: "warm", style: { width: 384, height: 210 } });
  expect(framedLook.ambient).toBe("warm");
  expect(framedLook.framed).toBe(true);
  const framed = rec(framedLook.stageStyle);
  expect(framed.width).toBe(384);
  expect(framed.height).toBe(210);
  expect(framed.boxShadow).toBe(toneFinishes().elevation.shadowSoft);
  // Ambient intensity/position are echoed but do not alter the pure-neutral stage.
  const deprecated = spatialStageLook({ ambientIntensity: 0.78, ambientPosition: "top left", ambient: "prism" });
  expect(deprecated.ambient).toBe("prism");
  expect(deprecated.ambientIntensity).toBe(0.78);
  expect(deprecated.ambientPosition).toBe("top left");
  expect(rec(deprecated.stageStyle).backgroundImage).toBeUndefined();
  expect(rec(deprecated.stageStyle).boxShadow).toBeUndefined();
  const frameLayer = rec(stage.frameLayerStyle);
  expect(frameLayer).toMatchObject({ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, zIndex: 1, pointerEvents: "none" });
  const mark = rec(framedLook.markStyle("bottom-right", "horizontal"));
  expect(mark).toMatchObject({ bottom: 0, right: 0, width: 11, height: 1 });

  // Pin look: solid floating paper, radii.md 10pt corners, 10×4 padding, 6pt gap, overflow hidden, popover shadow.
  const pin = spatialPinLook();
  expect(pin.active).toBe(false);
  const p = rec(pin.pinStyle);
  expect(p.backgroundColor).toBe("#ffffffff");
  expect(p.borderColor).toBe("#e8e8ebff");
  expect(p.borderWidth).toBe(1);
  expect(p.borderRadius).toBe(10);
  expect(p.borderCurve).toBe("continuous");
  expect(p.overflow).toBe("hidden");
  expect(p.flexDirection).toBe("row");
  expect(p.alignItems).toBe("center");
  expect(p.justifyContent).toBe("center");
  expect(p.gap).toBe(6);
  expect(p.paddingHorizontal).toBe(10);
  expect(p.paddingVertical).toBe(4);
  expect(p.boxShadow).toBe(toneFinishes().elevation.shadowPopover);
  expect(pin.labelStyle.fontSize).toBe(13);
  expect(pin.labelStyle.fontWeight).toBe(500);
  expect(pin.labelStyle.color).toBe("#09090bff");
  expect(pin.iconTint).toBe(toneColor("tone-ink-muted"));
  expect(pin.customIconTint).toBe(toneColor("tone-ink-secondary"));
  expect(rec(pin.iconSlotStyle).flexShrink).toBe(0);
  expect(rec(pin.focusVisibleStyle).boxShadow).toBeTruthy();
  // Touch (non-desktop) platform in the pure run: 28pt pin widens to the 44pt floor (8pt each side).
  expect(pin.hitSlop).toBe(8);

  // Active pin: accent border and a 2pt tone-ring halo appended to the popover shadow.
  const active = spatialPinLook({ active: true });
  expect(active.active).toBe(true);
  const ap = rec(active.pinStyle);
  expect(ap.borderColor).toBe("#09090bff");
  expect(ap.boxShadow).toBe(`${toneFinishes().elevation.shadowPopover}, 0 0 0 2px ${toneColor("tone-ring")}`);
  expect(active.iconTint).toBe(toneColor("tone-accent-ink"));

  // Position style + glint layer.
  const pos = rec(pin.positionStyle(18, "54%"));
  expect(pos).toMatchObject({ position: "absolute", left: "18%", top: "54%", translate: "-50% -50%" });
  const glint = rec(pin.glintStyle({ x: 40, y: 60, opacity: 0.55, press: false }));
  expect(glint).toMatchObject({ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, pointerEvents: "none", opacity: 0.55 });
  expect(glint.backgroundImage).toContain("radial-gradient(circle at 40% 60%");
  expect(glint.transitionProperty).toBe("opacity");
  expect(glint.transitionDuration).toBe(220);
});

test("spatial-stage static light: framed stage geometry, registration marks, pins, icons, rings and accessibility", async () => {
  const app = await open("./entries/spatial-stage.tsx", {
    colorScheme: "light",
    width: 900,
    height: 800,
    platform: "linux",
  });
  await app.waitFor("id:ss-main", { timeout: 3000 });
  await app.wait(300);

  // Main stage 384×210 at (20,116) with a 1pt border: frame layer fills the inner 382×208 box.
  expect(b(app.layout("id:ss-main"))).toEqual([20, 116, 384, 210]);
  expect(b(app.layout("id:ss-main-well"))).toEqual([149, 179, 112, 112]);
  expect(b(app.layout("id:ss-main-frame"))).toEqual([21, 117, 382, 208]);
  // Eight 11×1 / 1×11 registration bars sit inside the frame corners.
  expect(b(app.layout("id:ss-main-mark-top-left-horizontal"))).toEqual([21, 117, 11, 1]);
  expect(b(app.layout("id:ss-main-mark-top-left-vertical"))).toEqual([21, 117, 1, 11]);
  expect(b(app.layout("id:ss-main-mark-top-right-horizontal"))).toEqual([392, 117, 11, 1]);
  expect(b(app.layout("id:ss-main-mark-top-right-vertical"))).toEqual([402, 117, 1, 11]);
  expect(b(app.layout("id:ss-main-mark-bottom-left-horizontal"))).toEqual([21, 324, 11, 1]);
  expect(b(app.layout("id:ss-main-mark-bottom-left-vertical"))).toEqual([21, 314, 1, 11]);
  expect(b(app.layout("id:ss-main-mark-bottom-right-horizontal"))).toEqual([392, 324, 11, 1]);
  expect(b(app.layout("id:ss-main-mark-bottom-right-vertical"))).toEqual([402, 314, 1, 11]);

  // Pins anchored by percentage (left = 1 + pct × 382, top = 116 + 1 + pct × 208 for the 50/14 pin).
  expect(b(app.layout("id:ss-pin-center"))).toEqual([212, 146, 191, 28]);
  expect(b(app.layout("id:ss-pin-center-icon"))).toEqual([223, 154, 12, 12]);
  expect(b(app.layout("id:ss-pin-center-label"))).toEqual([241, 151, 151, 18]);
  expect(b(app.layout("id:ss-pin-nav"))).toEqual([90, 229, 126, 28]);
  expect(b(app.layout("id:ss-pin-nav-icon"))).toEqual([101, 237, 12, 12]);
  expect(b(app.layout("id:ss-pin-nav-label"))).toEqual([119, 234, 86, 18]);
  // icon={null}: no glyph slot, label starts at the pin's padding edge.
  expect(b(app.layout("id:ss-pin-inspect"))).toEqual([334, 288, 173, 28]);
  expect(app.layout("id:ss-pin-inspect-icon")).toBeNull();
  expect(b(app.layout("id:ss-pin-inspect-label"))).toEqual([345, 293, 151, 18]);
  // Glint layers are 1pt inside the pins' 1pt borders.
  expect(b(app.layout("id:ss-pin-center-glint"))).toEqual([213, 147, 189, 26]);
  expect(app.texts("id:ss-main")).toEqual(["Content well · 180 msNav · pinnedInspector · on demand"]);

  // Stage tokens: stage fill override (#fafafaff subtle), 22pt corners, 1pt border, soft shadow; mark bars.
  const main = app.viewStyle("id:ss-main")!;
  expect(main.backgroundColor).toBe("#fafafaff");
  expect(main.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(main.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(main.boxShadow).toEqual([
    { x: 0, y: 2, blur: 6, spread: -2, color: "#09090b09", inset: false },
    { x: 0, y: 12, blur: 28, spread: -14, color: "#09090b13", inset: false },
  ]);
  const mark = app.viewStyle("id:ss-main-mark-top-left-horizontal")!;
  expect(mark.backgroundColor).toBe("#09090b29");
  expect(app.viewStyle("id:ss-main-mark-top-left-vertical")!.backgroundColor).toBe("#09090b29");
  // Unframed stages: the bare stage token is #f4f4f5 with no shadow or frame layer; the styled plain stage keeps its override.
  expect(app.viewStyle("id:ss-token")!.backgroundColor).toBe("#f4f4f5ff");
  expect(app.viewStyle("id:ss-token")!.boxShadow).toBeUndefined();
  expect(app.layout("id:ss-token-frame")).toBeNull();
  expect(app.viewStyle("id:ss-plain")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:ss-plain")!.boxShadow).toBeUndefined();
  expect(app.layout("id:ss-plain-frame")).toBeNull();
  // showFrame alone also frames it.
  expect(app.layout("id:ss-frame-frame")).not.toBeNull();
  expect(app.viewStyle("id:ss-frame")!.boxShadow).toEqual(main.boxShadow);

  // Active pins: accent edge (#09090bff) + 2pt tone-ring (#09090b33) appended after the popover shadow.
  const center = app.viewStyle("id:ss-pin-center")!;
  expect(center.backgroundColor).toBe("#ffffffff");
  expect(center.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(center.borderColors).toEqual(["#09090bff", "#09090bff", "#09090bff", "#09090bff"]);
  expect(center.boxShadow).toEqual([
    { x: 0, y: 2, blur: 6, spread: -1, color: "#09090b0d", inset: false },
    { x: 0, y: 12, blur: 28, spread: -8, color: "#09090b1c", inset: false },
    { x: 0, y: 0, blur: 0, spread: 2, color: "#09090b33", inset: false },
  ]);
  // Nav is active while `warm` is true; inspect is inactive.
  expect(app.viewStyle("id:ss-pin-nav")!.borderColors).toEqual(["#09090bff", "#09090bff", "#09090bff", "#09090bff"]);
  expect(app.viewStyle("id:ss-pin-nav")!.boxShadow!.length).toBe(3);
  const inspect = app.viewStyle("id:ss-pin-inspect")!;
  expect(inspect.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(inspect.boxShadow!.length).toBe(2);
  expect(inspect.boxShadow).toEqual(center.boxShadow!.slice(0, 2));
  expect(app.spanStyle("id:ss-pin-center-label >> text:Content well · 180 ms >> nth=0")!.color).toBe("#09090bff");

  // Numeric coordinates, custom icon, explicit aria label overriding visible label.
  // The bare token stage (120×40) sits between main and plain, so plain's pins shift down 56pt.
  expect(b(app.layout("id:ss-token"))![1]).toBeGreaterThan(330);
  const plainBox = b(app.layout("id:ss-plain"))!;
  expect(plainBox[2]).toBe(240);
  expect(plainBox[3]).toBe(120);
  expect(b(app.layout("id:ss-pin-num"))).toEqual([92, plainBox[1] + 60, 86, 28]);
  expect(b(app.layout("id:ss-pin-custom-icon"))).toEqual([103, plainBox[1] + 67, 7, 14]);
  expect(app.texts("id:ss-plain")).toEqual(["★NumericVisible label"]);
  expect(b(app.layout("id:ss-pin-aria-label"))).toEqual([240, plainBox[1] + 30, 93, 18]);
  // Prism ambient stage stays pure neutral (no glow layers); instant scope renders no glint.
  expect(app.viewStyle("id:ss-prism")!.boxShadow).toBeTruthy();
  expect(app.layout("id:ss-pin-instant-glint")).toBeNull();
  expect(b(app.layout("id:ss-pin-instant"))).toEqual([120, 766, 119, 28]);

  // Accessibility: pins are buttons labelled by string label / children / ariaLabel; frame layer hidden.
  expect(app.accessibility("id:ss-pin-center")).toMatchObject({ role: "button", label: "Content well · 180 ms" });
  expect(app.accessibility("id:ss-pin-nav")).toMatchObject({ role: "button", label: "Nav · pinned" });
  expect(app.accessibility("id:ss-pin-aria")).toMatchObject({ role: "button", label: "Named pin" });
  expect(app.accessibility("id:ss-pin-plain")).toMatchObject({ role: "button", label: "Plain pin" });
  expect(app.accessibility("id:ss-main-frame")).toBeNull();
  expect(app.accessibility("id:ss-main-mark-top-left-horizontal")).toBeNull();
  expect(app.accessibility("id:ss-main")!.children.map((c: any) => c.label)).toEqual([
    "Content well · 180 ms",
    "Nav · pinned",
    "Inspector · on demand",
  ]);
});

test("spatial-stage interactions and dark theme: active toggle, press callback, hover glint, locale and dark tokens", async () => {
  const app = await open("./entries/spatial-stage.tsx", {
    colorScheme: "light",
    width: 900,
    height: 800,
    platform: "linux",
  });
  await app.waitFor("id:ss-main", { timeout: 3000 });
  await app.wait(300);

  // At rest: glint layers idle at opacity 0.
  expect(app.viewStyle("id:ss-pin-center-glint")!.opacity).toBe(0);
  // Pressing the nav pin logs its callback; the pin stays active while warm.
  await app.press("id:ss-pin-nav");
  await app.waitUntil(() => app.texts("id:ss-log")[0] === "log:nav:warm", { timeout: 2000 });
  expect(app.viewStyle("id:ss-pin-nav")!.boxShadow!.length).toBe(3);
  // Hover raises the centre pin's glint to 0.55.
  await app.hover("id:ss-pin-center");
  await app.waitUntil(
    () => Math.abs(app.viewStyle("id:ss-pin-center-glint")!.opacity - 0.55) < 0.02,
    { timeout: 2000 },
  );
  // Toggling the ambient tone switches the nav pin to inactive (plain border, 2-layer shadow) and recolours the default crosshair.
  await app.press("id:ss-toggle-tone");
  await app.waitUntil(
    () => rec(app.viewStyle("id:ss-pin-nav")).borderColors[0] === "#e8e8ebff",
    { timeout: 2000 },
  );
  expect(app.viewStyle("id:ss-pin-nav")!.boxShadow!.length).toBe(2);
  expect(app.texts("id:ss-log")).toEqual(["log:nav:warm"]);
  await app.press("id:ss-pin-nav");
  await app.waitUntil(() => app.texts("id:ss-log")[0] === "log:nav:cool", { timeout: 2000 });

  // Locale switch localizes pin labels in place.
  await app.press("id:ss-locale");
  await app.waitUntil(() => app.texts("id:ss-main")[0]!.startsWith("主内容区"), { timeout: 2000 });
  expect(app.texts("id:ss-main")).toEqual(["主内容区 · 180 ms导航栏 · 锚定检视器 · 按需"]);

  // Dark scheme: stage token #222225 / px, shadow tokens dark, mark #ffffff33, active pin popover + #fafafa edge/ring.
  const dark = await open("./entries/spatial-stage.tsx", {
    colorScheme: "dark",
    width: 900,
    height: 800,
    platform: "linux",
  });
  await dark.waitFor("id:ss-main", { timeout: 3000 });
  await dark.wait(300);
  const darkMain = dark.viewStyle("id:ss-main")!;
  // Bare stage token in dark is #222225; the surface override is #171719; the main fixture's light-tinted override stays as authored while the look-derived shadow follows dark.
  expect(dark.viewStyle("id:ss-token")!.backgroundColor).toBe("#222225ff");
  expect(dark.viewStyle("id:ss-plain")!.backgroundColor).toBe("#171719ff");
  expect(darkMain.boxShadow![0]).toMatchObject({ y: 4, blur: 14 });
  expect(darkMain.boxShadow).toEqual([
    { x: 0, y: 4, blur: 14, spread: -4, color: "#0000005c", inset: false },
    { x: 0, y: 14, blur: 32, spread: -12, color: "#0000007a", inset: false },
  ]);
  expect(dark.viewStyle("id:ss-main-mark-top-left-horizontal")!.backgroundColor).toBe("#ffffff33");
  const center = dark.viewStyle("id:ss-pin-center")!;
  expect(center.backgroundColor).toBe("#1d1d20ff");
  expect(center.borderColors).toEqual(["#fafafaff", "#fafafaff", "#fafafaff", "#fafafaff"]);
  expect(center.boxShadow).toEqual([
    { x: 0, y: 12, blur: 32, spread: -8, color: "#0000008f", inset: false },
    { x: 0, y: 4, blur: 10, spread: -2, color: "#00000057", inset: false },
    { x: 0, y: 0, blur: 0, spread: 2, color: "#fafafa47", inset: false },
  ]);
  // Inactive dark pin uses the plain dark border #e8e8eb? no: dark tone-border is #262629, but pin uses border-strong #3f3f44.
  const darkPlain = dark.viewStyle("id:ss-pin-plain")!;
  expect(darkPlain.backgroundColor).toBe("#1d1d20ff");
  expect(darkPlain.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
});
