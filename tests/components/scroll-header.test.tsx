import { expect, open, test } from "nsh/test";
import {
  SCROLL_HEADER_DEFAULT_THRESHOLD,
  SCROLL_HEADER_EDGE_LAYERS,
  SCROLL_HEADER_MIN_HEIGHT,
  SCROLL_HEADER_RULE_WIDTH,
  SCROLL_HEADER_TRANSITION_PROPERTY,
  isScrollHeaderScrolled,
  resolveScrollHeaderThreshold,
  scrollHeaderEdgeFilter,
  scrollHeaderEdgeMask,
  scrollHeaderLook,
  scrollSurfaceStyle,
  toneColor,
  toneFinishes,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

test("scroll-header foundation: constants, threshold, edge masks and filters, surface tokens and look styles", () => {
  expect(SCROLL_HEADER_MIN_HEIGHT).toBe(48);
  expect(SCROLL_HEADER_DEFAULT_THRESHOLD).toBe(8);
  expect(SCROLL_HEADER_RULE_WIDTH).toBe(1);
  expect(SCROLL_HEADER_TRANSITION_PROPERTY).toBe("background-color, border-color, box-shadow");
  expect(SCROLL_HEADER_EDGE_LAYERS).toEqual([
    { blurPx: 2.5, saturate: 135, solidPercent: 45, midAlpha: 1, midPercent: 45, fadePercent: 100 },
    { blurPx: 10, saturate: 150, solidPercent: 0, midAlpha: 0.72, midPercent: 28, fadePercent: 74 },
  ]);

  // Threshold normalization and scrolled test.
  expect(resolveScrollHeaderThreshold(12)).toBe(12);
  expect(resolveScrollHeaderThreshold(0)).toBe(0);
  expect(resolveScrollHeaderThreshold(-3)).toBe(8);
  expect(resolveScrollHeaderThreshold(Number.NaN)).toBe(8);
  expect(resolveScrollHeaderThreshold(Number.POSITIVE_INFINITY)).toBe(8);
  expect(resolveScrollHeaderThreshold(undefined)).toBe(8);
  expect(isScrollHeaderScrolled(0, 8)).toBe(false);
  expect(isScrollHeaderScrolled(8, 8)).toBe(false);
  expect(isScrollHeaderScrolled(8.01, 8)).toBe(true);
  expect(isScrollHeaderScrolled(13, 12)).toBe(true);
  expect(isScrollHeaderScrolled(0, 0)).toBe(false);
  expect(isScrollHeaderScrolled(1, 0)).toBe(true);
  expect(isScrollHeaderScrolled(undefined, 8)).toBe(false);
  expect(isScrollHeaderScrolled(Number.NaN, 8)).toBe(false);

  // Edge masks and filters.
  const ink = toneColor("tone-ink");
  expect(scrollHeaderEdgeMask(SCROLL_HEADER_EDGE_LAYERS[0]!, ink)).toBe(
    "linear-gradient(to bottom, black 0%, black 45%, transparent 100%)",
  );
  const mask1 = scrollHeaderEdgeMask(SCROLL_HEADER_EDGE_LAYERS[1]!, ink);
  expect(mask1).toBe(`linear-gradient(to bottom, black 0%, rgba(9, 9, 11, 0.72) 28%, transparent 74%)`);
  expect(scrollHeaderEdgeFilter(SCROLL_HEADER_EDGE_LAYERS[0]!)).toBe("blur(2.5pt) saturate(135%)");
  expect(scrollHeaderEdgeFilter(SCROLL_HEADER_EDGE_LAYERS[1]!)).toBe("blur(10pt) saturate(150%)");

  // Pure surface tokens (light): rest transparent; borderedAtRest subtle rule; scrolled blur bar paper; scrolled plain.
  expect(scrollSurfaceStyle(false, true, false)).toEqual({
    backgroundColor: "transparent",
    borderBottomColor: "transparent",
  });
  expect(scrollSurfaceStyle(false, false, false)).toEqual({
    backgroundColor: "transparent",
    borderBottomColor: "transparent",
  });
  expect(scrollSurfaceStyle(false, true, true)).toEqual({
    backgroundColor: "transparent",
    borderBottomColor: "#09090b0e",
  });
  expect(scrollSurfaceStyle(true, true, false)).toEqual({
    backgroundColor: "#f4f4f5ff",
    borderBottomColor: "#09090b11",
    boxShadow: toneFinishes().glass.barShadow,
  });
  expect(scrollSurfaceStyle(true, true, true)).toEqual(scrollSurfaceStyle(true, true, false));
  expect(scrollSurfaceStyle(true, false, false)).toEqual({
    backgroundColor: "#f4f4f5ff",
    borderBottomColor: "#e8e8ebff",
  });

  // Reactive look defaults at rest.
  const look = scrollHeaderLook();
  expect(look.sticky).toBe(true);
  expect(look.threshold).toBe(8);
  expect(look.blur).toBe(true);
  expect(look.progressiveBlur).toBe(false);
  expect(look.borderedAtRest).toBe(false);
  expect(look.scrollY).toBe(0);
  expect(look.scrolled).toBe(false);
  expect(look.edgeVisible).toBe(false);
  expect(look.edgeSliceCount).toBe(0);
  const root = rec(look.rootStyle());
  expect(root.position).toBe("sticky");
  expect(root.top).toBe(0);
  expect(root.zIndex).toBe(30);
  expect(root.flexDirection).toBe("row");
  expect(root.alignItems).toBe("center");
  expect(root.width).toBe("100%");
  expect(root.flexShrink).toBe(0);
  expect(root.minHeight).toBe(48);
  expect(root.borderBottomWidth).toBe(1);
  expect(root.backgroundColor).toBe("transparent");
  expect(root.borderBottomColor).toBe("transparent");
  expect(root.boxShadow).toBeUndefined();
  expect(root.transitionProperty).toBe(SCROLL_HEADER_TRANSITION_PROPERTY);
  expect(root.transitionDuration).toBe(220);
  expect(root.transitionTimingFunction).toContain("cubic-bezier");

  // Scrolled, progressiveBlur, non-sticky, plain.
  const scrolledLook = scrollHeaderLook({ scrollY: 120, threshold: 12, progressiveBlur: true });
  expect(scrolledLook.scrolled).toBe(true);
  expect(scrolledLook.edgeVisible).toBe(true);
  expect(scrolledLook.edgeSliceCount).toBe(scrolledLook.backdropSupported ? 2 : 0);
  expect(rec(scrolledLook.rootStyle()).backgroundColor).toBe("#f4f4f5ff");
  expect(rec(scrolledLook.rootStyle()).borderBottomColor).toBe("#09090b11");
  expect(rec(scrolledLook.rootStyle()).boxShadow).toBe(toneFinishes().glass.barShadow);
  const edge = rec(scrolledLook.edgeStyle());
  expect(edge.position).toBe("absolute");
  expect(edge.left).toBe(0);
  expect(edge.right).toBe(0);
  expect(edge.top).toBe(0);
  expect(edge.bottom).toBe(0);
  expect(edge.pointerEvents).toBe("none");
  expect(edge.userSelect).toBe("none");
  if (scrolledLook.backdropSupported) expect(edge.backgroundImage).toBeUndefined();
  const s0 = rec(scrolledLook.edgeSliceStyle(0));
  expect(s0.backdropFilter).toBe("blur(2.5pt) saturate(135%)");
  expect(s0.pointerEvents).toBe("none");
  expect(s0.maskImage).toContain("black 0%, black 45%, transparent 100%");
  const s1 = rec(scrolledLook.edgeSliceStyle(1));
  expect(s1.backdropFilter).toBe("blur(10pt) saturate(150%)");
  expect(s1.maskImage).toContain("28%");
  expect(s1.maskImage).toContain("transparent 74%");
  expect(rec(scrolledLook.edgeSliceStyle(9)).backdropFilter).toBe(s1.backdropFilter);

  const plainScrolled = scrollHeaderLook({ scrollY: 5, threshold: 0, sticky: false, blur: false });
  expect(plainScrolled.scrolled).toBe(true);
  const plainRoot = rec(plainScrolled.rootStyle());
  expect(plainRoot.position).toBe("relative");
  expect(plainRoot.top).toBeUndefined();
  expect(plainRoot.zIndex).toBeUndefined();
  expect(plainRoot.borderBottomColor).toBe("#e8e8ebff");
  expect(plainRoot.boxShadow).toBeUndefined();

  // Bordered at rest keeps transparent fill with subtle rule.
  const bordered = scrollHeaderLook({ borderedAtRest: true, scrollY: 0 });
  expect(rec(bordered.rootStyle()).backgroundColor).toBe("transparent");
  expect(rec(bordered.rootStyle()).borderBottomColor).toBe("#09090b0e");
  expect(bordered.edgeVisible).toBe(false);

  // At threshold exactly, still at rest; above it, crystallized.
  expect(scrollHeaderLook({ scrollY: 12, threshold: 12 }).scrolled).toBe(false);
  expect(scrollHeaderLook({ scrollY: 12.5, threshold: 12 }).scrolled).toBe(true);

  // Extra style merges last.
  const styled = scrollHeaderLook({ style: { paddingHorizontal: 16, zIndex: 77 } });
  const styledRoot = rec(styled.rootStyle());
  expect(styledRoot.paddingHorizontal).toBe(16);
  expect(styledRoot.zIndex).toBe(77);
});

test("scroll-header static light: sticky headers at rest, roles, sizes and plain/bordered variants", async () => {
  const app = await open("./entries/scroll-header.tsx", {
    colorScheme: "light",
    width: 420,
    height: 1000,
    platform: "macos",
  });
  await app.waitFor("id:sh-header1", { timeout: 3000 });
  await app.wait(300);

  // Each card is 360 wide with a 1pt border: the header fills the inner width at 48pt tall.
  expect(b(app.layout("id:sh-card1"))).toEqual([16, 16, 360, 240]);
  expect(b(app.layout("id:sh-header1"))).toEqual([17, 17, 358, 48]);
  expect(b(app.layout("id:sh-header3"))).toEqual([17, 489, 358, 48]);
  expect(b(app.layout("id:sh-header5"))).toEqual([17, 861, 358, 48]);
  expect(b(app.layout("id:sh-title1"))).toEqual([33, 32, 85, 17]);
  expect(app.texts("id:sh-state1")).toEqual(["y=0"]);

  // At rest: transparent fill and transparent bottom rule; borderedAtRest shows the subtle rule; plain shows rgba(9,9,11,0.055).
  const h1 = app.viewStyle("id:sh-header1")!;
  expect(h1.backgroundColor).toBeUndefined();
  expect(h1.borderWidths).toEqual([0, 0, 1, 0]);
  expect(h1.borderColors).toEqual(["#000000ff", "#000000ff", "#00000000", "#000000ff"]);
  expect(h1.boxShadow).toBeUndefined();
  expect(rec(app.viewStyle("id:sh-header5")).borderColors[2]).toBe("#09090b0e");

  // Accessibility: header landmark named by its text.
  expect(app.accessibility("id:sh-header1")).toMatchObject({ role: "header", name: "Tone Studio y=0" });
  expect(app.accessibility("id:sh-title1")!.name).toBe("Tone Studio");
});

test("scroll-header interactions: scrolling crystallizes the bar, progressive feather appears, non-sticky scrolls away", async () => {
  const app = await open("./entries/scroll-header.tsx", {
    colorScheme: "light",
    width: 420,
    height: 1000,
    platform: "macos",
  });
  await app.waitFor("id:sh-header1", { timeout: 3000 });
  await app.wait(300);

  // Scroll card 1 by 4pt: below the 12pt threshold, the header stays transparent.
  await app.scroll("id:sh-scroll1", 4);
  await app.wait(300);
  expect(app.texts("id:sh-state1")).toEqual(["y=4"]);
  expect(app.viewStyle("id:sh-header1")!.backgroundColor).toBeUndefined();
  expect(b(app.layout("id:sh-header1"))).toEqual([17, 17, 358, 48]);

  // Scroll further past the threshold: header pins at the top and crystallizes into the bar paper.
  await app.scroll("id:sh-scroll1", 116);
  await app.wait(400);
  expect(app.texts("id:sh-state1")![0]!.startsWith("y=")).toBe(true);
  const h1 = app.viewStyle("id:sh-header1")!;
  expect(h1.backgroundColor).toBe("#f4f4f5ff");
  expect(h1.borderColors).toEqual(["#000000ff", "#000000ff", "#09090b11", "#000000ff"]);
  expect(h1.boxShadow).toEqual([{ x: 0, y: 1, blur: 0, spread: 0, color: "#09090b0a", inset: false }]);
  expect(b(app.layout("id:sh-header1"))).toEqual([17, 17, 358, 48]);

  // Progressive-blur header: feather mounts while scrolled, with two slices and a washless root.
  expect(app.layout("id:sh-header2-edge")).toBeNull();
  await app.scroll("id:sh-scroll2", 120);
  await app.wait(400);
  expect(b(app.layout("id:sh-header2"))).toEqual([17, 273, 358, 48]);
  expect(b(app.layout("id:sh-header2-edge"))).toEqual([17, 273, 358, 47]);
  expect(b(app.layout("id:sh-header2-edge-slice-0"))).toEqual([17, 273, 358, 47]);
  expect(b(app.layout("id:sh-header2-edge-slice-1"))).toEqual([17, 273, 358, 47]);
  expect(app.accessibility("id:sh-header2-edge")).toBeNull();
  expect(app.viewStyle("id:sh-header2")!.backgroundColor).toBe("#f4f4f5ff");

  // Non-sticky header scrolls away with the content and uses the plain border (no shadow, no blur paper).
  await app.scroll("id:sh-scroll3", 60);
  await app.wait(400);
  const h3Layout = app.layout("id:sh-header3")!;
  expect(h3Layout.y).toBeLessThan(489);
  expect(h3Layout.clipped).toBe(true);
  const h3 = app.viewStyle("id:sh-header3")!;
  expect(h3.backgroundColor).toBe("#f4f4f5ff");
  expect(h3.borderColors).toEqual(["#000000ff", "#000000ff", "#e8e8ebff", "#000000ff"]);
  expect(h3.boxShadow).toBeUndefined();

  // Default-threshold header (8) crystallizes once scrolled; body rows remain readable.
  await app.scroll("id:sh-scroll4", 60);
  await app.wait(400);
  expect(b(app.layout("id:sh-header4"))).toEqual([17, 685, 358, 48]);
  expect(app.viewStyle("id:sh-header4")!.backgroundColor).toBe("#f4f4f5ff");
  expect(app.viewStyle("id:sh-header4")!.boxShadow).toEqual([{ x: 0, y: 1, blur: 0, spread: 0, color: "#09090b0a", inset: false }]);
  // Bordered-at-rest header also crystallizes when scrolled.
  await app.scroll("id:sh-scroll5", 120);
  await app.wait(400);
  expect(app.viewStyle("id:sh-header5")!.backgroundColor).toBe("#f4f4f5ff");
  expect(app.viewStyle("id:sh-header5")!.borderColors).toEqual(["#000000ff", "#000000ff", "#09090b11", "#000000ff"]);
});

test("scroll-header fallback and dark: no backdrop slices on Linux, dark bar paper when scrolled", async () => {
  const linux = await open("./entries/scroll-header.tsx", {
    colorScheme: "light",
    width: 420,
    height: 1000,
    platform: "linux",
  });
  await linux.waitFor("id:sh-header2", { timeout: 3000 });
  await linux.wait(300);
  await linux.scroll("id:sh-scroll2", 120);
  await linux.wait(400);
  expect(b(linux.layout("id:sh-header2-edge"))).toEqual([17, 273, 358, 47]);
  expect(linux.layout("id:sh-header2-edge-slice-0")).toBeNull();
  expect(linux.layout("id:sh-header2-edge-slice-1")).toBeNull();
  expect(linux.viewStyle("id:sh-header2")!.backgroundColor).toBe("#f4f4f5ff");
  expect(linux.viewStyle("id:sh-header2")!.boxShadow).toEqual([{ x: 0, y: 1, blur: 0, spread: 0, color: "#09090b0a", inset: false }]);

  const dark = await open("./entries/scroll-header.tsx", {
    colorScheme: "dark",
    width: 420,
    height: 1000,
    platform: "macos",
  });
  await dark.waitFor("id:sh-header1", { timeout: 3000 });
  await dark.wait(300);
  await dark.scroll("id:sh-scroll1", 120);
  await dark.wait(400);
  const h1 = dark.viewStyle("id:sh-header1")!;
  expect(h1.backgroundColor).toBe("#0a0a0bff");
  expect(h1.borderColors).toEqual(["#000000ff", "#000000ff", "#ffffff14", "#000000ff"]);
  expect(h1.boxShadow).toEqual([{ x: 0, y: 1, blur: 0, spread: 0, color: "#ffffff0f", inset: false }]);
  const edge = dark.layout("id:sh-header2-edge");
  expect(edge).toBeNull();
  expect(dark.texts("id:sh-title1")).toEqual(["Tone Studio"]);
});
