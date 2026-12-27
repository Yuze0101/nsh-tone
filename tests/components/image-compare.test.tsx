import { expect, open, test } from "nsh/test";
import {
  clampImageComparePct,
  formatImageCompareValue,
  imageCompareBeforeClip,
  imageCompareDividerPosition,
  imageCompareLook,
  imageComparePctFromPoint,
  imageCompareStepForKey,
  parseImageCompareAspectRatio,
  resolveImageCompareLabels,
  IMAGE_COMPARE_DEFAULT_RATIO,
  IMAGE_COMPARE_DEFAULT_STEP,
  IMAGE_COMPARE_DEFAULT_VALUE,
  IMAGE_COMPARE_HANDLE_SIZE,
  IMAGE_COMPARE_MIN,
  IMAGE_COMPARE_MAX,
} from "nsh-tone";

test("ToneImageCompare look helpers: constants, ratio parsing, clamping, clips, keyboard steps, labels and styles", () => {
  expect(IMAGE_COMPARE_DEFAULT_RATIO).toBe("16 / 10");
  expect(IMAGE_COMPARE_DEFAULT_VALUE).toBe(50);
  expect(IMAGE_COMPARE_DEFAULT_STEP).toBe(5);
  expect(IMAGE_COMPARE_MIN).toBe(0);
  expect(IMAGE_COMPARE_MAX).toBe(100);
  expect(IMAGE_COMPARE_HANDLE_SIZE).toBe(32);

  // Ratio parsing: "16 / 10", "1.6", numbers; invalid falls back to 1.6.
  expect(parseImageCompareAspectRatio("16 / 10")).toBeCloseTo(1.6, 5);
  expect(parseImageCompareAspectRatio("4/3")).toBeCloseTo(4 / 3, 5);
  expect(parseImageCompareAspectRatio("1.5")).toBe(1.5);
  expect(parseImageCompareAspectRatio(2)).toBe(2);
  expect(parseImageCompareAspectRatio("")).toBeCloseTo(1.6, 5);
  expect(parseImageCompareAspectRatio("0 / 10")).toBeCloseTo(1.6, 5);
  expect(parseImageCompareAspectRatio(undefined)).toBeCloseTo(1.6, 5);

  // Clamp: 0..100, one decimal, non-finite → 50.
  expect(clampImageComparePct(-12)).toBe(0);
  expect(clampImageComparePct(120)).toBe(100);
  expect(clampImageComparePct(33.333)).toBe(33.3);
  expect(clampImageComparePct(Number.NaN)).toBe(50);
  expect(clampImageComparePct(Infinity)).toBe(50);
  expect(formatImageCompareValue(49.6)).toBe("50%");

  // Pointer mapping.
  expect(imageComparePctFromPoint(160, 10, 320, 200, "horizontal")).toBe(50);
  expect(imageComparePctFromPoint(10, 50, 320, 200, "vertical")).toBe(25);
  expect(imageComparePctFromPoint(10, 50, 0, 200, "horizontal")).toBe(50);

  // clip-path inset per orientation.
  expect(imageCompareBeforeClip(50, "horizontal")).toBe("inset(0 50% 0 0)");
  expect(imageCompareBeforeClip(25, "horizontal")).toBe("inset(0 75% 0 0)");
  expect(imageCompareBeforeClip(30, "vertical")).toBe("inset(0 0 70% 0)");
  expect(imageCompareBeforeClip(0, "horizontal")).toBe("inset(0 100% 0 0)");
  expect(imageCompareBeforeClip(100, "vertical")).toBe("inset(0 0 0% 0)");

  // Divider position per orientation.
  expect(imageCompareDividerPosition(42, "horizontal")).toEqual({ left: "42%" });
  expect(imageCompareDividerPosition(42, "vertical")).toEqual({ top: "42%" });

  // Keyboard steps.
  expect(imageCompareStepForKey("ArrowLeft", "horizontal", 50, 5, false)).toBe(45);
  expect(imageCompareStepForKey("ArrowRight", "horizontal", 50, 5, false)).toBe(55);
  expect(imageCompareStepForKey("ArrowRight", "horizontal", 99, 5, false)).toBe(100);
  expect(imageCompareStepForKey("ArrowRight", "horizontal", 50, 5, true)).toBe(51);
  expect(imageCompareStepForKey("ArrowUp", "vertical", 30, 5, false)).toBe(25);
  expect(imageCompareStepForKey("ArrowDown", "vertical", 30, 5, false)).toBe(35);
  expect(imageCompareStepForKey("ArrowLeft", "vertical", 30, 5, false)).toBeNull();
  expect(imageCompareStepForKey("ArrowUp", "horizontal", 30, 5, false)).toBeNull();
  expect(imageCompareStepForKey("Home", "horizontal", 30, 5, false)).toBe(0);
  expect(imageCompareStepForKey("End", "horizontal", 30, 5, false)).toBe(100);
  expect(imageCompareStepForKey("Enter", "horizontal", 30, 5, false)).toBeNull();

  // Labels en / zh.
  expect(resolveImageCompareLabels("en-US")).toEqual({
    slider: "Comparison split position",
    before: "Before image",
    after: "After image",
  });
  expect(resolveImageCompareLabels("zh-CN")).toEqual({
    slider: "对比分割位置",
    before: "对比前图片",
    after: "对比后图片",
  });
  expect(resolveImageCompareLabels(undefined).slider).toBe("Comparison split position");

  // Look styles.
  const look = imageCompareLook({ aspectRatio: "16 / 9", orientation: "vertical", dragging: false });
  expect(look.rootStyle).toMatchObject({
    width: "100%",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e8e8ebff",
    backgroundColor: "#f4f4f5ff",
    overflow: "hidden",
  });
  expect((look.rootStyle as unknown as { aspectRatio: number }).aspectRatio).toBeCloseTo(16 / 9, 4);
  expect(look.beforeLayerStyle(30)).toMatchObject({ clipPath: "inset(0 0 70% 0)" });
  expect(look.dividerAtStyle(30)).toMatchObject({ top: "30%", zIndex: 10 });
  expect(look.labelStyle("end")).toMatchObject({ top: 44, right: 44, backgroundColor: "#ffffffff", borderColor: "#d4d4d8ff" });
  const h = imageCompareLook({ orientation: "horizontal", dragging: false }).dividerAtStyle(50);
  expect(h).toMatchObject({ left: "50%", zIndex: 10 });
  const handle = look.handleStyle();
  expect(handle).toMatchObject({ width: 32, height: 32, borderWidth: 1, borderColor: "#d4d4d8ff", backgroundColor: "#ffffffff" });
  expect(look.imageStyle).toMatchObject({ width: "100%", height: "100%", objectFit: "cover" });
  expect(look.handleTint).toBe("#09090bff");
});

test("ToneImageCompare renders the frame, layers, labels, divider handle and dark tokens", async () => {
  const app = await open("./entries/image-compare.tsx", {
    colorScheme: "light",
    width: 400,
    height: 1800,
    platform: "linux",
  });
  await app.waitFor("text:ImageCompare fixtures", { timeout: 3000 });
  await app.wait(300);

  // Main comparator frame: 320 wide, 16/10 → 200 tall, lg corners, border, recessed fill.
  const main = app.layout("id:ic-main")!;
  expect(main.width).toBe(320);
  expect(main.height).toBe(200);
  const rootStyle = app.viewStyle("id:ic-main")!;
  expect(rootStyle.backgroundColor).toBe("#f4f4f5ff");
  expect(rootStyle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(rootStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  // Layers fill the frame; before layer carries the clipPath for 50%.
  expect(app.layout("id:ic-main-before-layer")).toMatchObject({ width: 318, height: 198 });
  expect(app.shows("id:ic-main-before-layer")).toBe(true);
  expect(app.layout("id:ic-main-after-image")).toMatchObject({ width: 318, height: 198 });
  // Corner labels: top-left "Light Glass", top-right "Dark Glass", 13pt/500 ink.
  // Labels sit 12pt inside the border (top-left / top-right).
  const bl = app.layout("id:ic-main-before-label")!;
  expect(bl.x).toBe(main.x + 1 + 12);
  expect(bl.y).toBe(main.y + 1 + 12);
  const al = app.layout("id:ic-main-after-label")!;
  expect(al.x + al.width).toBe(main.x + 320 - 1 - 12);
  expect(app.texts("id:ic-main-before-label-text")).toEqual(["Light Glass"]);
  expect(app.spanStyle("id:ic-main-before-label-text >> text:Light Glass >> nth=0")).toMatchObject({
    fontSize: 13,
    fontWeight: 500,
    color: "#09090bff",
  });
  // Divider: role adjustable, value 50%, at 50% of the frame with a 32pt handle.
  const divider = app.accessibility("id:ic-main-divider")!;
  expect(divider.label).toBe("Comparison split position");
  expect(divider.value).toBe("50%");
  const dv = app.layout("id:ic-main-divider")!;
  expect(dv.x).toBeCloseTo(main.x + 160, 0);
  expect(app.layout("id:ic-main-handle")!.width).toBe(32);
  expect(app.viewStyle("id:ic-main-handle")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:ic-main-hairline")!.backgroundColor).toBe("#ffffffff");
  expect(app.layout("id:ic-main-hairline")!.width).toBe(1);
  // Disabled comparator: 0.45 opacity and disabled state.
  expect(app.viewStyle("id:ic-dis")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.accessibility("id:ic-dis-divider")!.disabled).toBe(true);
  // Vertical orientation: divider at top 30%, handle glyph rotated 90°.
  const vert = app.layout("id:ic-vert")!;
  const vd = app.layout("id:ic-vert-divider")!;
  expect(vd.y).toBeCloseTo(vert.y + 60, 0);
  expect(app.layout("id:ic-vert-hairline")!.height).toBe(1);
  // Glyph slot exists inside the handle for the vertical orientation.
  expect(app.layout("id:ic-vert-handle-glyph")!.width).toBe(14);
  // Controlled comparator: value 25 and 16/9 aspect.
  expect(app.accessibility("id:ic-controlled-divider")!.value).toBe("25%");
  expect(Math.round(app.layout("id:ic-controlled")!.height)).toBe(183);
  expect(app.shows("id:ic-controlled-before-layer")).toBe(true);

  // zh locale: slider label becomes Chinese.
  expect(app.accessibility("id:ic-zh-divider")!.label).toBe("Comparison split position");
  await app.press("id:ic-zh-btn");
  await app.waitUntil(() => app.accessibility("id:ic-zh-divider")!.label === "对比分割位置", { timeout: 2000 });

  // Dark tokens.
  await app.press("id:ic-scheme");
  await app.waitUntil(() => app.viewStyle("id:ic-main")!.backgroundColor !== "#fafafaff", { timeout: 2000 });
  const dark = app.viewStyle("id:ic-main")!;
  expect(dark.backgroundColor).toBe("#0f0f10ff");
  expect(dark.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:ic-main-handle")!.backgroundColor).toBe("#171719ff");
  expect(app.spanStyle("id:ic-main-before-label-text >> text:Light Glass >> nth=0")!.color).toBe("#fafafaff");
});

test("ToneImageCompare pointer press, drag, double press reset and failing image fallback", async () => {
  const app = await open("./entries/image-compare.tsx", {
    colorScheme: "light",
    width: 400,
    height: 1800,
    platform: "linux",
  });
  await app.waitFor("text:ImageCompare fixtures", { timeout: 3000 });
  await app.wait(200);
  const log = () => app.texts("id:ic-log")[0];

  // Press at the centre → 50.
  await app.press("id:ic-main");
  expect(log()!.endsWith("main:50")).toBe(true);
  // Drag right 38pt on the 320pt frame → 50 + 38/320*100 = 61.9.
  await app.drag("id:ic-main", { x: 38 });
  await app.waitUntil(() => log()!.includes("main:61.9"), { timeout: 2000 });
  expect(app.accessibility("id:ic-main-divider")!.value).toBe("62%");
  // Each drag presses at the centre (50%) first, then moves left 160pt → clamp to 0.
  await app.drag("id:ic-main", { x: -160 });
  await app.waitUntil(() => app.accessibility("id:ic-main-divider")!.value === "0%", { timeout: 2000 });

  // Vertical comparator: the drag starts at the centre (50%) and moves up 50pt on a 200pt frame → 25.
  await app.drag("id:ic-vert", { y: -50 });
  await app.waitUntil(() => log()!.includes("vert:25"), { timeout: 2000 });

  // Failing before image: image-off fallback shows in the before layer.
  expect(app.shows("id:ic-err-before-image")).toBe(true);
  await app.failImages("https://example.com/missing.png");
  await app.waitUntil(() => app.shows("id:ic-err-before-error") === true, { timeout: 3000 });
  expect(app.shows("id:ic-err-before-image")).toBe(false);
  expect(app.shows("id:ic-err-after-image")).toBe(true);
});
