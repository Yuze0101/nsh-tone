import { expect, open, test } from "nsh/test";
import {
  SLIDE_TO_CONFIRM_ARM_PROGRESS,
  SLIDE_TO_CONFIRM_CHECK_ICON,
  SLIDE_TO_CONFIRM_DEFAULT_SIZE,
  SLIDE_TO_CONFIRM_DRAG_SCALE,
  SLIDE_TO_CONFIRM_FLICK_PROGRESS,
  SLIDE_TO_CONFIRM_FLICK_VELOCITY,
  SLIDE_TO_CONFIRM_FLUID_SPRING,
  SLIDE_TO_CONFIRM_GENTLE_SPRING,
  SLIDE_TO_CONFIRM_KEY_STEP_MIN,
  SLIDE_TO_CONFIRM_KEY_STEP_RATIO,
  SLIDE_TO_CONFIRM_LABEL_DRIFT,
  SLIDE_TO_CONFIRM_LABEL_FADE,
  SLIDE_TO_CONFIRM_LABEL_OPACITY_FLOOR,
  SLIDE_TO_CONFIRM_MAX_WIDTH,
  SLIDE_TO_CONFIRM_OVERSHOOT_FACTOR,
  SLIDE_TO_CONFIRM_OVERSHOOT_MAX,
  SLIDE_TO_CONFIRM_RESET_MS,
  SLIDE_TO_CONFIRM_SIZES,
  SLIDE_TO_CONFIRM_SNAPPY_SPRING,
  SLIDE_TO_CONFIRM_THUMB_ICON,
  SLIDE_TO_CONFIRM_TRANSITION_MS,
  applySlideRubberBand,
  isSlideArmed,
  nextSlideKeyOffset,
  resolveSlideAriaLabel,
  resolveSlideCopy,
  resolveSlideDimensions,
  resolveSlideDirection,
  resolveSlideHomeSpring,
  resolveSlideMaxTravel,
  resolveSlideProgress,
  resolveSlideSize,
  shouldSlideConfirm,
  slideKeyStep,
  slideLabelDrift,
  slideLabelOpacity,
  slideToConfirmLook,
  toneColor,
  toneFinishes,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

test("slide-to-confirm foundation: constants, geometry, rubber-band, confirm thresholds, copy and look styles", () => {
  expect(SLIDE_TO_CONFIRM_SIZES).toEqual({
    md: { trackH: 44, thumb: 36, pad: 4, text: 13 },
    lg: { trackH: 52, thumb: 44, pad: 4, text: 14 },
    xl: { trackH: 64, thumb: 54, pad: 5, text: 15 },
    hero: { trackH: 64, thumb: 54, pad: 5, text: 15 },
  });
  expect(SLIDE_TO_CONFIRM_DEFAULT_SIZE).toBe("md");
  expect(SLIDE_TO_CONFIRM_MAX_WIDTH).toBe(340);
  expect(SLIDE_TO_CONFIRM_OVERSHOOT_MAX).toBe(4);
  expect(SLIDE_TO_CONFIRM_OVERSHOOT_FACTOR).toBe(0.14);
  expect(SLIDE_TO_CONFIRM_ARM_PROGRESS).toBe(0.82);
  expect(SLIDE_TO_CONFIRM_FLICK_PROGRESS).toBe(0.55);
  expect(SLIDE_TO_CONFIRM_FLICK_VELOCITY).toBe(650);
  expect(SLIDE_TO_CONFIRM_KEY_STEP_MIN).toBe(12);
  expect(SLIDE_TO_CONFIRM_KEY_STEP_RATIO).toBe(0.25);
  expect(SLIDE_TO_CONFIRM_RESET_MS).toBe(1500);
  expect(SLIDE_TO_CONFIRM_DRAG_SCALE).toBe(1.04);
  expect(SLIDE_TO_CONFIRM_LABEL_DRIFT).toBe(6);
  expect(SLIDE_TO_CONFIRM_LABEL_OPACITY_FLOOR).toBe(0.18);
  expect(SLIDE_TO_CONFIRM_LABEL_FADE).toBe(1.05);
  expect(SLIDE_TO_CONFIRM_TRANSITION_MS).toBe(160);
  expect(SLIDE_TO_CONFIRM_SNAPPY_SPRING).toEqual({ stiffness: 520, damping: 38, mass: 0.9 });
  expect(SLIDE_TO_CONFIRM_GENTLE_SPRING).toEqual({ stiffness: 320, damping: 34, mass: 1 });
  expect(SLIDE_TO_CONFIRM_FLUID_SPRING).toEqual({ stiffness: 420, damping: 34, mass: 0.85 });
  expect(SLIDE_TO_CONFIRM_THUMB_ICON).toBe(16);
  expect(SLIDE_TO_CONFIRM_CHECK_ICON).toBe(18);

  // Sizes and dimensions.
  expect(resolveSlideSize("lg")).toBe("lg");
  expect(resolveSlideSize("xl")).toBe("xl");
  expect(resolveSlideSize("hero")).toBe("hero");
  expect(resolveSlideSize("md")).toBe("md");
  expect(resolveSlideSize(undefined)).toBe("md");
  expect(resolveSlideSize("huge")).toBe("md");
  expect(resolveSlideDimensions("md")).toEqual({ trackH: 44, thumb: 36, pad: 4, text: 13 });
  expect(resolveSlideDimensions("lg").thumb).toBe(44);
  expect(resolveSlideDimensions("hero").trackH).toBe(64);
  expect(resolveSlideDimensions(undefined).trackH).toBe(44);
  // Max travel: width − thumb − pad×2 (at least 1).
  expect(resolveSlideMaxTravel(340, SLIDE_TO_CONFIRM_SIZES.md)).toBe(296);
  expect(resolveSlideMaxTravel(340, SLIDE_TO_CONFIRM_SIZES.hero)).toBe(276);
  expect(resolveSlideMaxTravel(10, SLIDE_TO_CONFIRM_SIZES.md)).toBe(1);
  // Progress.
  expect(resolveSlideProgress(0, 296)).toBe(0);
  expect(resolveSlideProgress(148, 296)).toBe(0.5);
  expect(resolveSlideProgress(296, 296)).toBe(1);
  expect(resolveSlideProgress(400, 296)).toBe(1);
  expect(resolveSlideProgress(-5, 296)).toBe(0);
  expect(resolveSlideProgress(10, 0)).toBe(0);
  // Rubber band: 4pt max overshoot at 0.14 of excess.
  expect(applySlideRubberBand(100, 296)).toBe(100);
  expect(applySlideRubberBand(-20, 296)).toBeCloseTo(-2.8, 6);
  expect(applySlideRubberBand(-60, 296)).toBe(-4);
  expect(applySlideRubberBand(300, 296)).toBeCloseTo(296.56, 6);
  expect(applySlideRubberBand(360, 296)).toBe(300);
  // Confirm rule.
  expect(shouldSlideConfirm(false, 0.82, 0)).toBe(true);
  expect(shouldSlideConfirm(false, 0.81, 0)).toBe(false);
  expect(shouldSlideConfirm(false, 0.55, 651)).toBe(true);
  expect(shouldSlideConfirm(false, 0.55, 650)).toBe(false);
  expect(shouldSlideConfirm(false, 0.54, 2000)).toBe(false);
  expect(shouldSlideConfirm(true, 0.99, 2000)).toBe(false);
  // Armed.
  expect(isSlideArmed(true, 0.82)).toBe(true);
  expect(isSlideArmed(true, 0.81)).toBe(false);
  expect(isSlideArmed(false, 0.9)).toBe(false);
  // Keyboard step: max(12, 25% travel).
  expect(slideKeyStep(296)).toBe(74);
  expect(slideKeyStep(30)).toBe(12);
  expect(nextSlideKeyOffset(0, 296)).toBe(74);
  expect(nextSlideKeyOffset(222, 296)).toBe(296);
  expect(nextSlideKeyOffset(0, 30)).toBe(12);
  // Label drift & opacity.
  expect(slideLabelOpacity(0)).toBe(1);
  expect(slideLabelOpacity(0.5)).toBeCloseTo(0.475, 6);
  expect(slideLabelOpacity(1)).toBe(0.18);
  expect(slideLabelDrift(0.5, false)).toBe(3);
  expect(slideLabelDrift(0.5, true)).toBe(-3);
  expect(slideLabelDrift(1, false)).toBe(6);
  // Direction & copy.
  expect(resolveSlideDirection("en")).toBe("ltr");
  expect(resolveSlideDirection("zh" as never)).toBe("ltr");
  expect(resolveSlideDirection("ar")).toBe("rtl");
  expect(resolveSlideDirection(undefined)).toBe("ltr");
  const en = resolveSlideCopy("en");
  expect(en.isZh).toBe(false);
  expect(en.pending).toBe("Confirming…");
  expect(en.success).toBe("Confirmed");
  expect(en.ariaLabel).toBe("Slide to confirm");
  const zh = resolveSlideCopy("zh-CN");
  expect(zh.isZh).toBe(true);
  expect(zh.pending).toBe("确认中…");
  expect(zh.success).toBe("已确认");
  expect(zh.ariaLabel).toBe("滑动确认");
  expect(resolveSlideAriaLabel("Named", "Label", "Child", "en")).toBe("Named");
  expect(resolveSlideAriaLabel(undefined, "Label", "Child", "en")).toBe("Label");
  expect(resolveSlideAriaLabel(undefined, undefined, "Child", "en")).toBe("Child");
  expect(resolveSlideAriaLabel("", undefined, undefined, "en")).toBe("Slide to confirm");
  expect(resolveSlideAriaLabel(undefined, undefined, undefined, "zh")).toBe("滑动确认");
  // Home springs.
  expect(resolveSlideHomeSpring("fluid")).toEqual({ stiffness: 420, damping: 34, mass: 0.85 });
  expect(resolveSlideHomeSpring("snappy")).toEqual({ stiffness: 520, damping: 38, mass: 0.9 });
  expect(resolveSlideHomeSpring("gentle")).toEqual({ stiffness: 320, damping: 34, mass: 1 });

  // Look: md idle track, fill, label, thumb.
  const look = slideToConfirmLook();
  expect(look.size).toBe("md");
  expect(look.dimensions).toEqual({ trackH: 44, thumb: 36, pad: 4, text: 13 });
  expect(look.fill).toBe(true);
  expect(look.disabled).toBe(false);
  expect(look.armed).toBe(false);
  expect(look.dragging).toBe(false);
  expect(look.status).toBe("idle");
  expect(look.rtl).toBe(false);
  expect(look.progress).toBe(0);
  const track = rec(look.trackStyle);
  expect(track).toMatchObject({
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    maxWidth: 340,
    alignSelf: "center",
    height: 44,
    borderRadius: 9999,
    borderCurve: "continuous",
    borderWidth: 1,
    overflow: "hidden",
    userSelect: "none",
  });
  expect(track.borderColor).toBe("#e8e8ebff");
  expect(track.backgroundColor).toBe(toneColor("tone-bg-subtle"));
  expect(track.transitionProperty).toBe("border-color");
  expect(track.transitionDuration).toBe(160);
  const fill = rec(look.fillBaseStyle);
  expect(fill).toMatchObject({ position: "absolute", top: 0, bottom: 0, left: 0, width: "100%", borderRadius: 9999, pointerEvents: "none" });
  expect(fill.backgroundColor).toBe(toneColor("tone-accent-soft"));
  const label = rec(look.labelStyle(0, false));
  expect(label).toMatchObject({ position: "relative", width: "100%", textAlign: "center", fontSize: 13, fontWeight: 500, lineHeight: 18, pointerEvents: "none" });
  expect(label.color).toBe(toneColor("tone-ink-muted"));
  expect(label.opacity).toBeUndefined();
  expect(label.transform).toBeUndefined();
  // Label while dragging (idle): opacity fades, drift follows direction.
  const dragLabel = rec(look.labelStyle(0.5, true));
  expect(dragLabel.opacity).toBeCloseTo(0.475, 6);
  expect(dragLabel.transform).toBe("translateX(3px)");
  const rtlDrag = rec(slideToConfirmLook({ locale: "ar" }).labelStyle(0.5, true));
  expect(rtlDrag.transform).toBe("translateX(-3px)");
  // Label under pending/success stays fully opaque.
  expect(rec(slideToConfirmLook({ status: "pending" }).labelStyle(0.5, true)).opacity).toBeUndefined();
  const thumb = rec(look.thumbStyle());
  expect(thumb).toMatchObject({
    position: "absolute",
    top: 4,
    left: 4,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  });
  expect(thumb.backgroundColor).toBe("#ffffffff");
  expect(thumb.borderColor).toBe("#d4d4d8ff");
  expect(thumb.boxShadow).toBe(toneFinishes().elevation.shadowSm);
  expect(thumb.transitionProperty).toBe("border-color, box-shadow");
  expect(thumb.transitionDuration).toBe(160);
  expect(look.thumbSize).toBe(36);
  expect(look.thumbPad).toBe(4);
  expect(look.thumbGlyphTint()).toBe(toneColor("tone-ink"));
  expect(look.thumbScale).toBe(1);
  expect(rec(look.focusVisibleStyle).boxShadow).toBeTruthy();
  expect(look.labelInset).toBe(36 + 8 + 8);

  // Armed + dragging: border-strong track edge, accent thumb edge, shadowMd, 1.04 scale, accent glyph.
  const armed = slideToConfirmLook({ armed: true, dragging: true, progress: 0.9 });
  expect(rec(armed.trackStyle).borderColor).toBe(toneColor("tone-border-strong"));
  const armedThumb = rec(armed.thumbStyle());
  expect(armedThumb.borderColor).toBe(toneColor("tone-accent"));
  expect(armedThumb.boxShadow).toBe(toneFinishes().elevation.shadowMd);
  expect(armed.thumbGlyphTint()).toBe(toneColor("tone-accent"));
  expect(armed.thumbScale).toBe(1.04);
  // Success glyph tint is accent; pending stays ink.
  expect(slideToConfirmLook({ status: "success" }).thumbGlyphTint()).toBe(toneColor("tone-accent"));
  expect(slideToConfirmLook({ status: "pending" }).thumbGlyphTint()).toBe(toneColor("tone-ink"));
  // Disabled: opacity 0.45.
  const disabled = rec(slideToConfirmLook({ disabled: true }).trackStyle);
  expect(disabled.opacity).toBe(0.45);
  expect(slideToConfirmLook({ disabled: true }).disabled).toBe(true);
  // Sizes: lg/xl/hero track and thumb dimensions; extra styles merge last.
  const lg = slideToConfirmLook({ size: "lg", style: { width: 300 }, thumbStyle: { borderWidth: 2 } });
  expect(rec(lg.trackStyle).height).toBe(52);
  expect(rec(lg.trackStyle).width).toBe(300);
  expect(rec(lg.thumbStyle()).width).toBe(44);
  expect(rec(lg.thumbStyle()).top).toBe(4);
  expect(rec(lg.thumbStyle()).borderWidth).toBe(2);
  expect(rec(lg.labelStyle(0, false)).fontSize).toBe(14);
  const hero = slideToConfirmLook({ size: "hero" });
  expect(rec(hero.trackStyle).height).toBe(64);
  expect(rec(hero.thumbStyle()).width).toBe(54);
  expect(rec(hero.thumbStyle()).top).toBe(5);
  expect(rec(hero.thumbStyle()).left).toBe(5);
  expect(rec(hero.labelStyle(0, false)).fontSize).toBe(15);
  // Fill offsets: LTR `thumb + pad×2 + x − width`; RTL mirrored.
  expect(look.fillOffset(0, 340)).toBe(36 + 8 - 340);
  expect(look.fillOffset(1, 340)).toBe(36 + 8 + 296 - 340);
  expect(look.fillOffset(0.5, 340)).toBe(36 + 8 + 148 - 340);
  const rtlLook = slideToConfirmLook({ locale: "ar" });
  expect(rtlLook.rtl).toBe(true);
  expect(rtlLook.fillOffset(0, 340)).toBe(-(36 + 8 - 340));
  expect(rtlLook.fillOffset(0.5, 340)).toBe(-(36 + 8 + 148 - 340));
});

test("slide-to-confirm static light: md / lg / hero / disabled / no-fill geometry, roles, tokens and glyphs", async () => {
  const app = await open("./entries/slide-to-confirm.tsx", {
    colorScheme: "light",
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.waitFor("id:stc-main", { timeout: 3000 });
  await app.wait(300);

  // md track 340×44 at (20,108): fill fills the inner 338×42 box, label spans it, thumb 36pt inset 4pt, 16pt glyph.
  expect(b(app.layout("id:stc-main"))).toEqual([20, 108, 340, 44]);
  expect(b(app.layout("id:stc-main-fill"))).toEqual([21, 109, 338, 42]);
  expect(b(app.layout("id:stc-main-label"))).toEqual([21, 121, 338, 18]);
  expect(b(app.layout("id:stc-main-thumb"))).toEqual([25, 113, 36, 36]);
  expect(b(app.layout("id:stc-main-thumb-glyph"))).toEqual([35, 123, 16, 16]);
  expect(app.texts("id:stc-main")).toEqual(["Slide to confirm deploy"]);
  // Tokens: pill subtle track with 1pt tone-border; accent-soft fill; surface thumb with border-strong edge and shadowSm; 18pt radius.
  const track = app.viewStyle("id:stc-main")!;
  expect(track.backgroundColor).toBe("#fafafaff");
  expect(track.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(track.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  const fill = app.viewStyle("id:stc-main-fill")!;
  expect(fill.backgroundColor).toBe("#f4f4f5ff");
  expect(fill.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  const thumb = app.viewStyle("id:stc-main-thumb")!;
  expect(thumb.backgroundColor).toBe("#ffffffff");
  expect(thumb.cornerRadii).toEqual([18, 18, 18, 18]);
  expect(thumb.borderColors).toEqual(["#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff"]);
  expect(thumb.boxShadow).toEqual([
    { x: 0, y: 1, blur: 2, spread: 0, color: "#09090b0a", inset: false },
    { x: 0, y: 4, blur: 10, spread: -3, color: "#09090b0f", inset: false },
  ]);
  // Accessibility: adjustable role, named by the string prompt, value 0% at rest, actions available.
  expect(app.accessibility("id:stc-main")).toMatchObject({
    role: "adjustable",
    label: "Slide to confirm deploy",
    value: "0%",
    disabled: false,
  });

  // No-fill variant: no fill layer; disabled variant dims to 0.45 and exposes disabled.
  expect(b(app.layout("id:stc-nofill"))).toEqual([20, 166, 340, 44]);
  expect(app.layout("id:stc-nofill-fill")).toBeNull();
  expect(app.texts("id:stc-nofill")).toEqual(["No fill"]);
  const disabled = app.viewStyle("id:stc-disabled")!;
  expect(Math.abs(disabled.opacity! - 0.45)).toBeLessThan(0.01);
  expect(app.accessibility("id:stc-disabled")).toMatchObject({
    role: "adjustable",
    label: "Disabled slide",
    disabled: true,
  });

  // Hero: 340×64 track, 54pt thumb (27pt radius) inset 5pt, 20pt label; explicit aria label wins over child text.
  expect(b(app.layout("id:stc-aria"))).toEqual([20, 282, 340, 64]);
  expect(b(app.layout("id:stc-aria-thumb"))).toEqual([26, 288, 54, 54]);
  expect(b(app.layout("id:stc-aria-thumb-glyph"))).toEqual([45, 307, 16, 16]);
  expect(b(app.layout("id:stc-aria-label"))).toEqual([21, 304, 338, 20]);
  expect(app.viewStyle("id:stc-aria-thumb")!.cornerRadii).toEqual([27, 27, 27, 27]);
  expect(app.texts("id:stc-aria")).toEqual(["Hero label"]);
  expect(app.accessibility("id:stc-aria")).toMatchObject({ role: "adjustable", label: "Release production" });
  // Reduced scope renders the same idle geometry; no fill/border change at rest.
  expect(b(app.layout("id:stc-reduced"))).toEqual([20, 360, 340, 44]);
  expect(b(app.layout("id:stc-reduced-thumb"))).toEqual([25, 365, 36, 36]);
});

test("slide-to-confirm interactions: drag rubber-band, arm at 82%, confirm pending/success/reset, keyboard and failure path", async () => {
  const app = await open("./entries/slide-to-confirm.tsx", {
    colorScheme: "light",
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.waitFor("id:stc-main", { timeout: 3000 });
  await app.wait(300);
  const value = () => app.accessibility("id:stc-main")!.value;

  // Short drag (120pt of 296 ≈ 41%): below arm; label fades, thumb uses shadowMd while dragging; release springs home.
  await app.dragAndHold("id:stc-main-thumb", { x: 120, y: 0 });
  await app.wait(150);
  expect(value()).toBe("41%");
  expect(app.viewStyle("id:stc-main-thumb")!.boxShadow).toEqual([
    { x: 0, y: 2, blur: 4, spread: -1, color: "#09090b0b", inset: false },
    { x: 0, y: 10, blur: 24, spread: -8, color: "#09090b17", inset: false },
  ]);
  await app.drop();
  await app.wait(600);
  expect(value()).toBe("0%");
  expect(app.texts("id:stc-log")).toEqual(["log:none pending:false"]);
  expect(app.viewStyle("id:stc-main-thumb")!.boxShadow).toEqual([
    { x: 0, y: 1, blur: 2, spread: 0, color: "#09090b0a", inset: false },
    { x: 0, y: 4, blur: 10, spread: -3, color: "#09090b0f", inset: false },
  ]);

  // Drag past 82% (260pt ≈ 88%): armed — track edge border-strong, thumb accent edge, value reads 88%.
  await app.dragAndHold("id:stc-main-thumb", { x: 260, y: 0 });
  await app.wait(150);
  expect(value()).toBe("88%");
  expect(rec(app.viewStyle("id:stc-main")).borderColors[0]).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:stc-main-thumb")!.borderColors).toEqual(["#09090bff", "#09090bff", "#09090bff", "#09090bff"]);

  // Release: confirms; while pending the label reads Deploying…, value 100%, glyph swaps to 18pt check.
  await app.drop();
  // The pending phase lasts 1200ms (fixture): label Deploying…, value 100%, glyph swapped to the 18pt check.
  await app.wait(100);
  expect(app.texts("id:stc-main")).toEqual(["Deploying…"]);
  expect(app.texts("id:stc-log")).toEqual(["log:confirm:1 pending:true"]);
  expect(value()).toBe("100%");
  // Pending still shows the forward chevron; the 18pt check appears on success.
  expect(b(app.layout("id:stc-main-thumb-glyph"))).toEqual([35, 123, 16, 16]);
  // Success: Live in production, value 100%, glyph swapped to the 18pt check.
  await app.waitFor("text:Live in production", { timeout: 3000 });
  expect(app.texts("id:stc-main")).toEqual(["Live in production"]);
  expect(app.texts("id:stc-log")).toEqual(["log:confirm:1 pending:false"]);
  expect(value()).toBe("100%");
  expect(b(app.layout("id:stc-main-thumb-glyph"))).toEqual([34, 122, 18, 18]);
  // After the 1.5s dwell the track resets to idle with the prompt back and value 0%.
  await app.wait(1700);
  expect(app.texts("id:stc-main")).toEqual(["Slide to confirm deploy"]);
  expect(value()).toBe("0%");
  expect(b(app.layout("id:stc-main-thumb-glyph"))).toEqual([35, 123, 16, 16]);

  // Failure path: onConfirm rejects → back to idle immediately after settle (value 0%).
  await app.press("id:stc-fail");
  await app.wait(150);
  await app.dragAndHold("id:stc-main-thumb", { x: 260, y: 0 });
  await app.wait(150);
  await app.drop();
  await app.wait(100);
  expect(app.texts("id:stc-main")).toEqual(["Deploying…"]);
  await app.waitFor("text:Slide to confirm deploy", { timeout: 3000 });
  expect(app.texts("id:stc-log")).toEqual(["log:confirm:2 pending:false"]);
  expect(value()).toBe("0%");
  await app.press("id:stc-fail");
  await app.wait(150);
  await app.press("id:stc-reset");
  await app.wait(150);
  expect(app.texts("id:stc-log")).toEqual(["log:none pending:false"]);

  // Keyboard: Tab focus to the track (after the 4 text buttons and the reset), arrows advance 25% steps (74pt),
  // the 4th arrow crosses 82% and confirms; Home resets; Enter confirms from rest.
  for (let i = 0; i < 5; i++) await app.keyboard.press("tab");
  await app.keyboard.press("right");
  await app.wait(100);
  expect(value()).toBe("25%");
  await app.keyboard.press("right");
  await app.wait(100);
  expect(value()).toBe("50%");
  await app.keyboard.press("right");
  await app.wait(100);
  expect(value()).toBe("75%");
  await app.keyboard.press("home");
  await app.wait(100);
  expect(value()).toBe("0%");
  await app.keyboard.press("right");
  await app.wait(100);
  expect(value()).toBe("25%");
  await app.keyboard.press("right");
  await app.wait(100);
  expect(value()).toBe("50%");
  await app.keyboard.press("right");
  await app.wait(100);
  expect(value()).toBe("75%");
  await app.keyboard.press("right");
  await app.wait(100);
  expect(app.texts("id:stc-main")).toEqual(["Deploying…"]);
  expect(value()).toBe("100%");
  await app.waitFor("text:Live in production", { timeout: 3000 });
  expect(app.texts("id:stc-log")).toEqual(["log:confirm:1 pending:false"]);
  await app.wait(1700);
  expect(app.texts("id:stc-main")).toEqual(["Slide to confirm deploy"]);
  expect(value()).toBe("0%");
  await app.keyboard.press("enter");
  await app.wait(100);
  expect(app.texts("id:stc-main")).toEqual(["Deploying…"]);
  await app.waitFor("text:Live in production", { timeout: 3000 });
  await app.wait(1700);
  expect(app.texts("id:stc-main")).toEqual(["Slide to confirm deploy"]);

  // Locale switch: zh prompt, pending/success labels and direction (track still 340×44).
  await app.press("id:stc-locale", { position: { x: 1, y: 1 } });
  await app.wait(150);
  expect(app.texts("id:stc-main")).toEqual(["向右滑动确认发布"]);
  await app.dragAndHold("id:stc-main-thumb", { x: 260, y: 0 });
  await app.wait(150);
  await app.drop();
  await app.wait(100);
  expect(app.texts("id:stc-main")).toEqual(["发布中…"]);
  await app.waitFor("text:已发布到生产", { timeout: 3000 });
  expect(app.texts("id:stc-main")).toEqual(["已发布到生产"]);
  await app.wait(1700);
  // Size switch to lg: 52pt track, 44pt thumb.
  await app.press("id:stc-size-lg", { position: { x: 1, y: 1 } });
  await app.wait(150);
  expect(b(app.layout("id:stc-main"))).toEqual([20, 108, 340, 52]);
  expect(b(app.layout("id:stc-main-thumb"))).toEqual([25, 113, 44, 44]);
});

test("slide-to-confirm dark theme, reduced motion, disabled drag and custom aria/hero confirm", async () => {
  const app = await open("./entries/slide-to-confirm.tsx", {
    colorScheme: "dark",
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.waitFor("id:stc-main", { timeout: 3000 });
  await app.wait(300);

  // Dark tokens: dark subtle track with tone-border #262629; accent-soft fill rgba(250,250,250,0.1); surface thumb #171719 with border-strong #3f3f44 and shadowSm dark.
  const track = app.viewStyle("id:stc-main")!;
  expect(track.backgroundColor).toBe("#121213ff");
  expect(track.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(app.viewStyle("id:stc-main-fill")!.backgroundColor).toBe("#fafafa1a");
  const thumb = app.viewStyle("id:stc-main-thumb")!;
  expect(thumb.backgroundColor).toBe("#171719ff");
  expect(thumb.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(thumb.boxShadow).toEqual([{ x: 0, y: 2, blur: 8, spread: -2, color: "#0000006b", inset: false }]);

  // Disabled control ignores drags.
  await app.dragAndHold("id:stc-disabled-thumb", { x: 260, y: 0 }).catch(() => {});
  await app.wait(100);
  expect(app.accessibility("id:stc-disabled")!.value).toBe("0%");
  await app.drop().catch(() => {});
  expect(app.texts("id:stc-log")).toEqual(["log:none pending:false"]);

  // Reduced-motion scope: still arms and confirms; jumps without spring.
  await app.dragAndHold("id:stc-reduced-thumb", { x: 260, y: 0 });
  await app.wait(100);
  expect(app.accessibility("id:stc-reduced")!.value).toBe("88%");
  expect(app.viewStyle("id:stc-reduced-thumb")!.borderColors).toEqual(["#fafafaff", "#fafafaff", "#fafafaff", "#fafafaff"]);
  await app.drop();
  await app.waitFor("text:Confirmed", { timeout: 2000 });
  expect(app.texts("id:stc-reduced")).toEqual(["Confirmed"]);
  expect(app.accessibility("id:stc-reduced")!.value).toBe("100%");
  expect(app.texts("id:stc-log")).toEqual(["log:reduced-confirmed pending:false"]);

  // Hero with custom aria label + child node: confirms through drag (fill off, 54pt thumb).
  await app.dragAndHold("id:stc-aria-thumb", { x: 260, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(200);
  expect(app.texts("id:stc-aria")).toEqual(["Confirmed"]);
  expect(app.texts("id:stc-log")).toEqual(["log:aria-confirmed pending:false"]);

  // No-fill control confirms too (no fill layer, prompt becomes Confirmed).
  expect(app.layout("id:stc-nofill-fill")).toBeNull();
  await app.dragAndHold("id:stc-nofill-thumb", { x: 260, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(200);
  expect(app.texts("id:stc-nofill")).toEqual(["Confirmed"]);
});
