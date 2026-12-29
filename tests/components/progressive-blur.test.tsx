import { expect, open, test } from "nsh/test";
import {
  PROGRESSIVE_BLUR_DEFAULT_EDGE,
  PROGRESSIVE_BLUR_DEFAULT_HEIGHT,
  PROGRESSIVE_BLUR_DEFAULT_INTENSITY,
  PROGRESSIVE_BLUR_EDGES,
  PROGRESSIVE_BLUR_FALLBACK_STOPS,
  PROGRESSIVE_BLUR_HORIZONTAL_BLUR,
  PROGRESSIVE_BLUR_HORIZONTAL_TINT_ALPHA,
  PROGRESSIVE_BLUR_INTENSITIES,
  PROGRESSIVE_BLUR_SLICES,
  PROGRESSIVE_BLUR_SUBTLE_OPACITY,
  PROGRESSIVE_BLUR_VERTICAL_Z,
  isVerticalProgressiveBlurEdge,
  progressiveBlurDirection,
  progressiveBlurFallbackWash,
  progressiveBlurHorizontalMask,
  progressiveBlurHorizontalTint,
  progressiveBlurLook,
  progressiveBlurOpacity,
  progressiveBlurSliceFilter,
  progressiveBlurSliceMask,
  progressiveBlurUsesSlices,
  resolveProgressiveBlurEdge,
  resolveProgressiveBlurHeight,
  resolveProgressiveBlurIntensity,
  toneAlpha,
  toneBackdropFilter,
  toneColor,
  toneNum,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

test("progressive-blur foundation: constants, normalization, masks, filters, wash and look styles", () => {
  expect(PROGRESSIVE_BLUR_EDGES).toEqual(["top", "bottom", "left", "right"]);
  expect(PROGRESSIVE_BLUR_INTENSITIES).toEqual(["subtle", "regular", "strong"]);
  expect(PROGRESSIVE_BLUR_DEFAULT_EDGE).toBe("top");
  expect(PROGRESSIVE_BLUR_DEFAULT_INTENSITY).toBe("regular");
  expect(PROGRESSIVE_BLUR_DEFAULT_HEIGHT).toBe(56);
  expect(PROGRESSIVE_BLUR_SUBTLE_OPACITY).toBe(0.72);
  expect(PROGRESSIVE_BLUR_VERTICAL_Z).toBe(10);
  expect(PROGRESSIVE_BLUR_SLICES).toEqual([
    { blurPx: 0.5, saturate: 100, solidPercent: 75, fadePercent: 100 },
    { blurPx: 1.5, saturate: 100, solidPercent: 50, fadePercent: 82 },
    { blurPx: 4, saturate: 135, solidPercent: 30, fadePercent: 62 },
    { blurPx: 8, saturate: 150, solidPercent: 14, fadePercent: 44 },
  ]);
  expect(PROGRESSIVE_BLUR_HORIZONTAL_BLUR).toEqual({ subtle: 4, regular: 8, strong: 8 });
  expect(PROGRESSIVE_BLUR_HORIZONTAL_TINT_ALPHA).toBe(0.78);
  expect(PROGRESSIVE_BLUR_FALLBACK_STOPS).toEqual([
    { at: 0, alpha: 0.82 },
    { at: 52, alpha: 0.42 },
    { at: 100, alpha: 0 },
  ]);

  // Normalization.
  expect(resolveProgressiveBlurEdge("bottom")).toBe("bottom");
  expect(resolveProgressiveBlurEdge("left")).toBe("left");
  expect(resolveProgressiveBlurEdge("right")).toBe("right");
  expect(resolveProgressiveBlurEdge("top")).toBe("top");
  expect(resolveProgressiveBlurEdge(undefined)).toBe("top");
  expect(resolveProgressiveBlurEdge("weird")).toBe("top");
  expect(resolveProgressiveBlurIntensity("subtle")).toBe("subtle");
  expect(resolveProgressiveBlurIntensity("strong")).toBe("strong");
  expect(resolveProgressiveBlurIntensity("regular")).toBe("regular");
  expect(resolveProgressiveBlurIntensity(undefined)).toBe("regular");
  expect(resolveProgressiveBlurIntensity("mega")).toBe("regular");
  expect(isVerticalProgressiveBlurEdge("top")).toBe(true);
  expect(isVerticalProgressiveBlurEdge("bottom")).toBe(true);
  expect(isVerticalProgressiveBlurEdge("left")).toBe(false);
  expect(isVerticalProgressiveBlurEdge("right")).toBe(false);
  expect(resolveProgressiveBlurHeight(52)).toBe(52);
  expect(resolveProgressiveBlurHeight(0)).toBe(56);
  expect(resolveProgressiveBlurHeight(-4)).toBe(56);
  expect(resolveProgressiveBlurHeight(Number.NaN)).toBe(56);
  expect(resolveProgressiveBlurHeight("15%")).toBe("15%");
  expect(resolveProgressiveBlurHeight("52px")).toBe(56);
  expect(resolveProgressiveBlurHeight(undefined)).toBe(56);

  // Directions, opacity, filters and masks.
  expect(progressiveBlurDirection("top")).toBe("to bottom");
  expect(progressiveBlurDirection("bottom")).toBe("to top");
  expect(progressiveBlurDirection("left")).toBe("to right");
  expect(progressiveBlurDirection("right")).toBe("to left");
  expect(progressiveBlurOpacity("subtle")).toBe(0.72);
  expect(progressiveBlurOpacity("regular")).toBe(1);
  expect(progressiveBlurOpacity("strong")).toBe(1);
  expect(progressiveBlurSliceFilter(PROGRESSIVE_BLUR_SLICES[0]!)).toBe(toneBackdropFilter(0.5, 100));
  expect(progressiveBlurSliceFilter(PROGRESSIVE_BLUR_SLICES[2]!)).toBe("blur(4pt) saturate(135%)");
  expect(progressiveBlurSliceFilter(PROGRESSIVE_BLUR_SLICES[3]!)).toBe("blur(8pt) saturate(150%)");
  expect(progressiveBlurSliceMask("top", PROGRESSIVE_BLUR_SLICES[0]!)).toBe(
    "linear-gradient(to bottom, black 0%, black 75%, transparent 100%)",
  );
  expect(progressiveBlurSliceMask("bottom", PROGRESSIVE_BLUR_SLICES[3]!)).toBe(
    "linear-gradient(to top, black 0%, black 14%, transparent 44%)",
  );

  // Horizontal tint, mask and fallback wash from the live theme tokens.
  const bg = toneColor("tone-bg");
  expect(progressiveBlurHorizontalTint("left")).toBe(
    `linear-gradient(to right, ${toneAlpha(bg, 0.78)} 0%, transparent 100%)`,
  );
  expect(progressiveBlurHorizontalMask("right")).toBe("linear-gradient(to left, black 0%, transparent 100%)");
  expect(progressiveBlurFallbackWash("top")).toBe(
    `linear-gradient(to bottom, ${toneAlpha(bg, 0.82)} 0%, ${toneAlpha(bg, 0.42)} 52%, ${toneAlpha(bg, 0)} 100%)`,
  );
  // Custom surface color overrides the tone-bg base for the wash and tint.
  expect(progressiveBlurHorizontalTint("left", "#123456")).toBe(
    `linear-gradient(to right, ${toneAlpha("#123456", 0.78)} 0%, transparent 100%)`,
  );
  expect(progressiveBlurFallbackWash("top", "#123456")).toBe(
    `linear-gradient(to bottom, ${toneAlpha("#123456", 0.82)} 0%, ${toneAlpha("#123456", 0.42)} 52%, ${toneAlpha("#123456", 0)} 100%)`,
  );
  const custom = progressiveBlurLook({ edge: "top", color: "#123456" });
  expect(custom.color).toBe("#123456");
  expect(progressiveBlurLook().color).toBe(bg);
  if (!custom.backdropSupported) {
    expect(rec(custom.rootStyle()).backgroundImage).toBe(progressiveBlurFallbackWash("top", "#123456"));
  }
  const customLeft = progressiveBlurLook({ edge: "left", color: "#123456" });
  expect(rec(customLeft.rootStyle()).backgroundImage).toBe(progressiveBlurHorizontalTint("left", "#123456"));
  // Look (backdrop-capable platform): vertical 4-slice mode, horizontal band mode.
  const top = progressiveBlurLook();
  expect(top.edge).toBe("top");
  expect(top.intensity).toBe("regular");
  expect(top.height).toBe(56);
  expect(top.vertical).toBe(true);
  expect(progressiveBlurUsesSlices()).toBe(top.backdropSupported);
  expect(top.mode).toBe(top.backdropSupported ? "slices" : "wash");
  expect(top.sliceCount).toBe(top.backdropSupported ? 4 : 0);
  expect(top.opacity).toBe(1);
  const topRoot = rec(top.rootStyle());
  expect(topRoot.position).toBe("absolute");
  expect(topRoot.left).toBe(0);
  expect(topRoot.right).toBe(0);
  expect(topRoot.top).toBe(0);
  expect(topRoot.height).toBe(56);
  expect(topRoot.zIndex).toBe(10);
  expect(topRoot.opacity).toBe(1);
  expect(topRoot.pointerEvents).toBe("none");
  expect(topRoot.userSelect).toBe("none");
  expect(topRoot.overflow).toBe("hidden");
  if (top.backdropSupported) expect(topRoot.backgroundImage).toBeUndefined();
  else expect(topRoot.backgroundImage).toBe(progressiveBlurFallbackWash("top"));
  expect(topRoot.backdropFilter).toBeUndefined();

  const bottomSubtle = progressiveBlurLook({ edge: "bottom", intensity: "subtle", height: 40 });
  expect(bottomSubtle.edge).toBe("bottom");
  expect(bottomSubtle.height).toBe(40);
  expect(bottomSubtle.opacity).toBe(0.72);
  const bRoot = rec(bottomSubtle.rootStyle());
  expect(bRoot.bottom).toBe(0);
  expect(bRoot.top).toBeUndefined();
  expect(bRoot.height).toBe(40);
  expect(bRoot.zIndex).toBe(10);
  expect(bRoot.opacity).toBe(0.72);

  // Slice style: absolute fill, backdrop filter and mask per index; out-of-range clamps.
  const s0 = rec(top.sliceStyle(0));
  expect(s0.position).toBe("absolute");
  expect(s0.left).toBe(0);
  expect(s0.right).toBe(0);
  expect(s0.top).toBe(0);
  expect(s0.bottom).toBe(0);
  expect(s0.pointerEvents).toBe("none");
  expect(s0.backdropFilter).toBe("blur(0.5pt) saturate(100%)");
  expect(s0.maskImage).toBe("linear-gradient(to bottom, black 0%, black 75%, transparent 100%)");
  const s3 = rec(top.sliceStyle(3));
  expect(s3.backdropFilter).toBe("blur(8pt) saturate(150%)");
  expect(s3.maskImage).toBe("linear-gradient(to bottom, black 0%, black 14%, transparent 44%)");
  expect(rec(top.sliceStyle(99)).backdropFilter).toBe(s3.backdropFilter);
  expect(rec(top.sliceStyle(-5)).backdropFilter).toBe(s0.backdropFilter);
  expect(rec(bottomSubtle.sliceStyle(1)).maskImage).toBe("linear-gradient(to top, black 0%, black 50%, transparent 82%)");

  // Horizontal band: single layer, width = height, sticky z, tint + mask + backdrop on supported platforms.
  const left = progressiveBlurLook({ edge: "left", intensity: "subtle", height: 40 });
  expect(left.vertical).toBe(false);
  expect(left.mode).toBe("band");
  expect(left.sliceCount).toBe(0);
  const lRoot = rec(left.rootStyle());
  expect(lRoot.position).toBe("absolute");
  expect(lRoot.left).toBe(0);
  expect(lRoot.top).toBe(0);
  expect(lRoot.bottom).toBe(0);
  expect(lRoot.width).toBe(40);
  expect(lRoot.zIndex).toBe(toneNum("tone-z-sticky"));
  expect(lRoot.opacity).toBe(0.72);
  expect(lRoot.pointerEvents).toBe("none");
  expect(lRoot.userSelect).toBe("none");
  expect(lRoot.backgroundImage).toBe(progressiveBlurHorizontalTint("left"));
  expect(lRoot.maskImage).toBe("linear-gradient(to right, black 0%, transparent 100%)");
  if (left.backdropSupported) expect(lRoot.backdropFilter).toBe("blur(4pt) saturate(100%)");
  else expect(lRoot.backdropFilter).toBeUndefined();
  const rightStrong = progressiveBlurLook({ edge: "right", intensity: "strong", height: "10%" });
  const rRoot = rec(rightStrong.rootStyle());
  expect(rRoot.right).toBe(0);
  expect(rRoot.left).toBeUndefined();
  expect(rRoot.width).toBe("10%");
  expect(rRoot.opacity).toBe(1);
  if (rightStrong.backdropSupported) expect(rRoot.backdropFilter).toBe("blur(8pt) saturate(100%)");
  else expect(rRoot.backdropFilter).toBeUndefined();
  expect(rRoot.maskImage).toBe("linear-gradient(to left, black 0%, transparent 100%)");

  // Extra style merges last.
  const styled = progressiveBlurLook({ edge: "top", style: { zIndex: 30, opacity: 0.9 } });
  const stRoot = rec(styled.rootStyle());
  expect(stRoot.zIndex).toBe(30);
  expect(stRoot.opacity).toBe(0.9);
});

test("progressive-blur static: vertical slices and horizontal bands on a backdrop platform", async () => {
  const app = await open("./entries/progressive-blur.tsx", {
    colorScheme: "light",
    width: 400,
    height: 520,
    platform: "macos",
  });
  await app.waitFor("id:pb-top", { timeout: 3000 });
  await app.wait(300);

  // Card is 320×200 at (20, 20) with a 1pt border: vertical bands fill the inner width and sit on the edges.
  expect(b(app.layout("id:pb-top"))).toEqual([21, 21, 318, 52]);
  expect(b(app.layout("id:pb-top-slice-0"))).toEqual([21, 21, 318, 52]);
  expect(b(app.layout("id:pb-top-slice-1"))).toEqual([21, 21, 318, 52]);
  expect(b(app.layout("id:pb-top-slice-2"))).toEqual([21, 21, 318, 52]);
  expect(b(app.layout("id:pb-top-slice-3"))).toEqual([21, 21, 318, 52]);
  expect(b(app.layout("id:pb-bottom"))).toEqual([21, 163, 318, 56]);
  expect(b(app.layout("id:pb-bottom-slice-0"))).toEqual([21, 163, 318, 56]);
  expect(b(app.layout("id:pb-bottom-slice-3"))).toEqual([21, 163, 318, 56]);
  // Horizontal bands: inset vertical span, width = height prop; right band hugs the right edge.
  expect(b(app.layout("id:pb-left"))).toEqual([20, 244, 40, 120]);
  expect(b(app.layout("id:pb-right"))).toEqual([304, 244, 36, 120]);
  expect(app.layout("id:pb-left-slice-0")).toBeNull();
  expect(app.layout("id:pb-right-slice-0")).toBeNull();
  // Percentage height resolves against the container; default is top with 56pt.
  expect(b(app.layout("id:pb-top-pct"))).toEqual([20, 388, 320, 15]);
  expect(b(app.layout("id:pb-default"))).toEqual([20, 388, 320, 56]);

  // Opacity: subtle dims to 0.72, regular / strong stay at 1.
  expect(app.viewStyle("id:pb-top")!.opacity).toBe(1);
  expect(app.viewStyle("id:pb-bottom")!.opacity).toBeCloseTo(0.72, 2);
  expect(app.viewStyle("id:pb-left")!.opacity).toBeCloseTo(0.72, 2);
  expect(app.viewStyle("id:pb-right")!.opacity).toBe(1);
  expect(app.viewStyle("id:pb-default")!.opacity).toBe(1);

  // Decorative: never exposed to accessibility, slices included.
  expect(app.accessibility("id:pb-top")).toBeNull();
  expect(app.accessibility("id:pb-top-slice-0")).toBeNull();
  expect(app.accessibility("id:pb-left")).toBeNull();
  // Content behind is still readable.
  expect(app.texts("id:pb-row-edge-layer-1-text")).toEqual(["edge-layer-1 · 24 ms"]);
});

test("progressive-blur fallback: platforms without backdrops drop slices and render a wash band", async () => {
  const app = await open("./entries/progressive-blur.tsx", {
    colorScheme: "light",
    width: 400,
    height: 520,
    platform: "linux",
  });
  await app.waitFor("id:pb-top", { timeout: 3000 });
  await app.wait(300);

  // The vertical bands keep their geometry but have no slice children.
  expect(b(app.layout("id:pb-top"))).toEqual([21, 21, 318, 52]);
  expect(b(app.layout("id:pb-bottom"))).toEqual([21, 163, 318, 56]);
  expect(app.layout("id:pb-top-slice-0")).toBeNull();
  expect(app.layout("id:pb-bottom-slice-0")).toBeNull();
  expect(app.viewStyle("id:pb-top")!.opacity).toBe(1);
  expect(app.viewStyle("id:pb-bottom")!.opacity).toBeCloseTo(0.72, 2);
  // Horizontal bands remain (tint + mask only); geometry unchanged.
  expect(b(app.layout("id:pb-left"))).toEqual([20, 244, 40, 120]);
  expect(b(app.layout("id:pb-right"))).toEqual([304, 244, 36, 120]);
  expect(app.accessibility("id:pb-top")).toBeNull();
});

test("progressive-blur dark theme: same geometry, subtle opacity and no slices on Linux", async () => {
  const app = await open("./entries/progressive-blur.tsx", {
    colorScheme: "dark",
    width: 400,
    height: 520,
    platform: "linux",
  });
  await app.waitFor("id:pb-top", { timeout: 3000 });
  await app.wait(300);

  expect(b(app.layout("id:pb-top"))).toEqual([21, 21, 318, 52]);
  expect(app.viewStyle("id:pb-top")!.opacity).toBe(1);
  expect(app.viewStyle("id:pb-right")!.opacity).toBe(1);
  expect(app.viewStyle("id:pb-left")!.opacity).toBeCloseTo(0.72, 2);
  expect(app.layout("id:pb-top-slice-0")).toBeNull();
  expect(app.texts("id:pb-row-edge-layer-7-text")).toEqual(["edge-layer-7 · 24 ms"]);
});
