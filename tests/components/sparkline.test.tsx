import { expect, open, test } from "nsh/test";
import {
  SPARKLINE_ACTIVE_DOT_RADIUS,
  SPARKLINE_AREA_ALPHA_TOP,
  SPARKLINE_BAR_DIM_OPACITY,
  SPARKLINE_BAR_RADIUS,
  SPARKLINE_DEFAULT_HEIGHT,
  SPARKLINE_DEFAULT_WIDTH,
  SPARKLINE_DOT_RADIUS,
  SPARKLINE_DOT_STROKE,
  SPARKLINE_LINE_WIDTH,
  buildSparklineReadout,
  computeSparklineLayout,
  drawSparkline,
  estimateSparklineTipWidth,
  filterSparklineEntries,
  nextSparklineHoverIndex,
  resolveSparklineDrawnWidth,
  resolveSparklineHeight,
  resolveSparklineHoverIndex,
  resolveSparklineVariant,
  resolveSparklineWidth,
  sparklineTooltipLeft,
  sparklineTooltipTop,
  sparklineY,
} from "nsh-tone";

const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;

test("sparkline foundation: defaults, filtering, layout, hover math and tooltip placement", () => {
  // Defaults.
  expect(resolveSparklineWidth(undefined)).toBe(SPARKLINE_DEFAULT_WIDTH);
  expect(resolveSparklineWidth(Number.NaN)).toBe(84);
  expect(resolveSparklineWidth(0)).toBe(84);
  expect(resolveSparklineWidth(-5)).toBe(84);
  expect(resolveSparklineWidth(120)).toBe(120);
  expect(resolveSparklineHeight(undefined)).toBe(SPARKLINE_DEFAULT_HEIGHT);
  expect(resolveSparklineHeight(Number.POSITIVE_INFINITY)).toBe(28);
  expect(resolveSparklineHeight(0)).toBe(28);
  expect(resolveSparklineHeight(40)).toBe(40);
  expect(resolveSparklineVariant(undefined)).toBe("area");
  expect(resolveSparklineVariant("line")).toBe("line");
  expect(resolveSparklineVariant("bars")).toBe("bars");

  // Finite filtering keeps labels by original index.
  expect(
    filterSparklineEntries([1, Number.NaN, 3, Number.POSITIVE_INFINITY, 5], ["a", "b", "c", "d", "e"])
  ).toEqual([
    { value: 1, label: "a", index: 0 },
    { value: 3, label: "c", index: 2 },
    { value: 5, label: "e", index: 4 },
  ]);
  expect(filterSparklineEntries([2, 4])).toEqual([
    { value: 2, label: undefined, index: 0 },
    { value: 4, label: undefined, index: 1 },
  ]);

  // Drawn width: responsive follows the measured host; non-responsive shrinks only when measured is smaller.
  expect(resolveSparklineDrawnWidth(84, 240, true)).toBe(240);
  expect(resolveSparklineDrawnWidth(84, null, true)).toBe(84);
  expect(resolveSparklineDrawnWidth(84, 60, false)).toBe(60);
  expect(resolveSparklineDrawnWidth(84, 100, false)).toBe(84);
  expect(resolveSparklineDrawnWidth(84, null, false)).toBe(84);

  // Pad: 6pt for line/area with end dot or interactive at ≥32×24; 4pt otherwise and always for bars.
  const line = computeSparklineLayout({
    data: [12, 18, 15, 24, 21, 30, 28],
    width: 140,
    height: 40,
    variant: "line",
    interactive: true,
    showEndDot: true,
  });
  expect(line.pad).toBe(6);
  expect(line.innerW).toBe(128);
  expect(line.innerH).toBe(28);
  expect(line.minVal).toBe(12);
  expect(line.maxVal).toBe(30);
  expect(line.flat).toBe(false);
  expect(line.count).toBe(7);
  expect(line.points.map((p) => Math.round(p.x * 1000) / 1000)).toEqual(
    [6, 27.333, 48.667, 70, 91.333, 112.667, 134].map((x) => Math.round(x * 1000) / 1000)
  );
  expect(line.points[0]!.y).toBe(34);
  expect(near(line.points[1]!.y, 34 - (6 / 18) * 28)).toBe(true);
  expect(line.linePath.length).toBeGreaterThan(10);
  expect(line.areaPath).toBe("");
  expect(line.endDot).toBe(true);
  expect(line.referenceY).toBeNull();
  expect(near(sparklineY(line, 30), 6)).toBe(true);
  expect(near(sparklineY(line, 21), 20)).toBe(true);

  const noDot = computeSparklineLayout({ data: [1, 2], width: 100, height: 30, showEndDot: false });
  expect(noDot.pad).toBe(4);
  expect(noDot.endDot).toBe(false);
  const narrow = computeSparklineLayout({ data: [1, 2], width: 20, height: 30, showEndDot: true });
  expect(narrow.pad).toBe(4);
  const short = computeSparklineLayout({ data: [1, 2], width: 100, height: 20, showEndDot: true });
  expect(short.pad).toBe(4);
  const bars = computeSparklineLayout({
    data: [8, 14, 10, 20],
    width: 96,
    height: 32,
    variant: "bars",
  });
  expect(bars.pad).toBe(4);
  expect(bars.linePath).toBe("");
  expect(bars.areaPath).toBe("");
  expect(bars.bars.length).toBe(4);
  const interactiveBars = computeSparklineLayout({
    data: [8, 14, 10, 20],
    width: 96,
    height: 32,
    variant: "bars",
    interactive: true,
    showEndDot: true,
  });
  expect(interactiveBars.pad).toBe(4);

  // Area layout: gradient area path closed to the baseline and reference value in the domain.
  const area = computeSparklineLayout({
    data: [10, 15, 22, 18],
    width: 100,
    height: 30,
    variant: "area",
    referenceValue: 20,
  });
  expect(area.pad).toBe(6);
  expect(area.minVal).toBe(10);
  expect(area.maxVal).toBe(22);
  expect(area.referenceY).toBe(9);
  expect(area.areaPath.startsWith(area.linePath)).toBe(true);
  expect(area.areaPath.endsWith("Z")).toBe(true);
  expect(area.points.map((p) => p.x)).toEqual([6, 6 + 88 / 3, 6 + 176 / 3, 94]);
  expect(area.points.map((p) => p.y)).toEqual([24, 16.5, 6, 12]);

  // Flat series sits at the vertical centre (both line/area and bars' half-height).
  const flat = computeSparklineLayout({ data: [5, 5, 5], width: 100, height: 30, showEndDot: false });
  expect(flat.flat).toBe(true);
  expect(flat.points.every((p) => p.y === 6 + 18 / 2)).toBe(true);
  const flatBars = computeSparklineLayout({ data: [5, 5], width: 60, height: 28, variant: "bars" });
  expect(flatBars.flat).toBe(true);
  expect(flatBars.bars.map((b) => b.height)).toEqual([10, 10]);
  expect(flatBars.bars.map((b) => b.y)).toEqual([14, 14]);

  // Single point: centre x, flat y, no line/area paths, end dot still shown.
  const single = computeSparklineLayout({ data: [7], width: 84, height: 28, showEndDot: false });
  expect(single.count).toBe(1);
  expect(single.points).toEqual([{ x: 42, y: 14 }]);
  expect(single.linePath).toBe("");
  expect(single.areaPath).toBe("");
  expect(single.endDot).toBe(true);

  // Bars geometry: gap 0.5–2pt, bar width and 3pt minimum height.
  const barLayout = computeSparklineLayout({
    data: [4, 9, 6, 12],
    width: 100,
    height: 32,
    variant: "bars",
  });
  expect(barLayout.innerW).toBe(92);
  expect(barLayout.innerH).toBe(24);
  expect(barLayout.bars.length).toBe(4);
  expect(near(barLayout.bars[0]!.width, 21.5)).toBe(true);
  expect(barLayout.bars.map((b) => b.x)).toEqual([4, 27.5, 51, 74.5]);
  expect(barLayout.bars.map((b) => b.height)).toEqual([3, 15, 6, 24]);
  expect(barLayout.bars.map((b) => b.y)).toEqual([25, 13, 22, 4]);
  expect(barLayout.points.map((p) => p.x)).toEqual([14.75, 38.25, 61.75, 85.25]);
  const oneBar = computeSparklineLayout({ data: [9], width: 100, height: 32, variant: "bars" });
  expect(oneBar.bars[0]!.width).toBe(92);

  // Empty series.
  const empty = computeSparklineLayout({ data: [Number.NaN], width: 84, height: 28 });
  expect(empty.count).toBe(0);
  expect(empty.points).toEqual([]);
  expect(empty.endDot).toBe(false);

  // Hover resolution (line): pad + innerW span, ±4pt tolerance, nearest point.
  expect(resolveSparklineHoverIndex(-2, line)).toBeNull(); // relX = -8
  expect(resolveSparklineHoverIndex(2, line)).toBe(0); // relX = -4 → ratio 0
  expect(resolveSparklineHoverIndex(70, line)).toBe(3);
  expect(resolveSparklineHoverIndex(134, line)).toBe(6);
  expect(resolveSparklineHoverIndex(138, line)).toBe(6); // relX = 132 → ratio 1
  expect(resolveSparklineHoverIndex(139, line)).toBeNull();
  expect(resolveSparklineHoverIndex(60, single)).toBe(0);

  // Hover resolution (bars): floor(ratio × count).
  const barInt = computeSparklineLayout({
    data: [4, 9, 6, 12],
    width: 100,
    height: 32,
    variant: "bars",
    interactive: true,
  });
  expect(resolveSparklineHoverIndex(4, barInt)).toBe(0); // ratio 0
  expect(resolveSparklineHoverIndex(26, barInt)).toBe(0); // ratio 22/92 = 0.239
  expect(resolveSparklineHoverIndex(27, barInt)).toBe(1); // ratio 0.25
  expect(resolveSparklineHoverIndex(50, barInt)).toBe(2);
  expect(resolveSparklineHoverIndex(95, barInt)).toBe(3);
  expect(resolveSparklineHoverIndex(100, barInt)).toBe(3); // relX = 96 = innerW + 4 → still valid, last bar
  expect(resolveSparklineHoverIndex(101, barInt)).toBeNull();
  expect(resolveSparklineHoverIndex(0, empty)).toBeNull();

  // Keyboard stepping.
  expect(nextSparklineHoverIndex(null, 7, "ArrowRight")).toBe(0);
  expect(nextSparklineHoverIndex(null, 7, "ArrowLeft")).toBe(6);
  expect(nextSparklineHoverIndex(3, 7, "ArrowRight")).toBe(4);
  expect(nextSparklineHoverIndex(6, 7, "ArrowRight")).toBe(6);
  expect(nextSparklineHoverIndex(0, 7, "ArrowLeft")).toBe(0);
  expect(nextSparklineHoverIndex(2, 7, "Home")).toBe(0);
  expect(nextSparklineHoverIndex(1, 7, "End")).toBe(6);
  expect(nextSparklineHoverIndex(4, 7, "Escape")).toBeNull();
  expect(nextSparklineHoverIndex(4, 7, "Enter")).toBeUndefined();
  expect(nextSparklineHoverIndex(null, 0, "ArrowRight")).toBeUndefined();

  // Tooltip width estimate, horizontal clamping and vertical centring.
  expect(estimateSparklineTipWidth(undefined, "12")).toBe(36);
  expect(estimateSparklineTipWidth("Mon", "$12k")).toBe(74);
  expect(estimateSparklineTipWidth("Wed", "15")).toBe(60);
  expect(sparklineTooltipLeft(6, 140, 74)).toBe(14);
  expect(sparklineTooltipLeft(70, 140, 74)).toBe(66); // exactly half → right side, clamped to 140−74
  expect(sparklineTooltipLeft(80, 140, 74)).toBe(0); // 80 − 8 − 74 = −2 clamped to 0
  expect(sparklineTooltipLeft(134, 140, 74)).toBe(52);
  expect(sparklineTooltipLeft(100, 100, 200)).toBe(0); // tip capped to width
  expect(sparklineTooltipLeft(130, 120, 36)).toBe(84); // clamped to width − tipWidth
  expect(sparklineTooltipTop(40, 20)).toBe(10);
  expect(sparklineTooltipTop(30, 20)).toBe(5);
  expect(sparklineTooltipTop(16, 20)).toBe(0);

  // Live readout.
  expect(buildSparklineReadout({ value: 12, label: "Mon", index: 0 })).toBe("Mon: 12");
  expect(buildSparklineReadout({ value: 12, label: undefined, index: 0 })).toBe("12");
  expect(buildSparklineReadout(undefined)).toBe("");
  expect(
    buildSparklineReadout({ value: 12, label: "Mon", index: 0 }, (v) => `$${v}k`)
  ).toBe("Mon: $12k");
});

test("drawSparkline paints reference hairline, area/line, end dot, bars and active overlays", () => {
  const palette = {
    surface: "#ffffff",
    barDefault: "#222222",
    referenceLine: "#333333",
    crosshair: "#444444",
  };
  const makeCx = () => {
    const calls: any[] = [];
    const cx: any = {
      fillStyle: "" as any,
      strokeStyle: "",
      lineWidth: 0,
      lineCap: "",
      lineJoin: "",
      globalAlpha: 1,
      dash: [] as number[],
      save() {
        calls.push(["save"]);
      },
      restore() {
        calls.push(["restore", this.globalAlpha]);
      },
      beginPath() {
        calls.push(["beginPath"]);
      },
      moveTo(x: number, y: number) {
        calls.push(["moveTo", x, y]);
      },
      lineTo(x: number, y: number) {
        calls.push(["lineTo", x, y]);
      },
      rect(x: number, y: number, w: number, h: number) {
        calls.push(["rect", x, y, w, h]);
      },
      roundRect(x: number, y: number, w: number, h: number, r: number) {
        calls.push(["roundRect", x, y, w, h, r]);
      },
      arc(x: number, y: number, r: number) {
        calls.push(["arc", x, y, r]);
      },
      setLineDash(d: number[]) {
        this.dash = d;
      },
      stroke(target?: any) {
        calls.push([
          "stroke",
          this.strokeStyle,
          this.lineWidth,
          this.lineCap,
          this.lineJoin,
          [...this.dash],
          target !== undefined,
        ]);
      },
      fill(target?: any) {
        calls.push(["fill", this.fillStyle, this.globalAlpha, target !== undefined]);
      },
      createLinearGradient(x0: number, y0: number, x1: number, y1: number) {
        const stops: Array<[number, string]> = [];
        calls.push(["gradient", x0, y0, x1, y1]);
        return {
          stops,
          addColorStop(offset: number, color: string) {
            stops.push([offset, color]);
          },
        };
      },
    };
    return { cx, calls };
  };

  // --- Area with reference hairline and end dot ---
  const areaLayout = computeSparklineLayout({
    data: [10, 15, 22, 18],
    width: 100,
    height: 30,
    variant: "area",
    showEndDot: true,
    referenceValue: 20,
  });
  {
    const { cx, calls } = makeCx();
    drawSparkline(cx, { layout: areaLayout, color: "#111111", activeIdx: null, palette });
    expect(calls[0]).toEqual(["save"]);
    expect(calls.at(-1)).toEqual(["restore", 1]);
    // Reference hairline first: (6,9) → (94,9), 1pt dashed [2,2] border-strong.
    expect(calls[1]).toEqual(["beginPath"]);
    expect(calls[2]).toEqual(["moveTo", 6, 9]);
    expect(calls[3]).toEqual(["lineTo", 94, 9]);
    expect(calls[4]).toEqual(["stroke", "#333333", 1, "", "", [2, 2], false]);
    // Area gradient 0.18 → 0 across the inner height.
    const gradient = calls.find((c) => c[0] === "gradient");
    expect(gradient).toEqual(["gradient", 0, 6, 0, 24]);
    const fillCallIndex = calls.findIndex((c) => c[0] === "fill" && c[3] === true);
    const fillCall = calls[fillCallIndex]!;
    expect(fillCall[2]).toBe(1);
    // Gradient object stops were populated.
    expect(fillCall[1].stops).toEqual([
      [0, "rgba(17, 17, 17, 0.18)"],
      [1, "rgba(17, 17, 17, 0)"],
    ]);
    expect(SPARKLINE_AREA_ALPHA_TOP).toBe(0.18);
    // Line: 1.6pt, round cap/join, dash cleared.
    const lineStroke = calls.find((c) => c[0] === "stroke" && c[1] === "#111111" && c[6] === true);
    expect(lineStroke).toEqual(["stroke", "#111111", SPARKLINE_LINE_WIDTH, "round", "round", [], true]);
    // End dot: arc at (94,12) r 2.4, fill series colour, 1.2pt surface ring.
    const dotArc = calls.find((c) => c[0] === "arc");
    expect(dotArc).toEqual(["arc", 94, 12, SPARKLINE_DOT_RADIUS]);
    const dotStroke = calls.filter((c) => c[0] === "stroke" && c[1] === "#ffffff" && c[5].length === 0);
    expect(dotStroke.length).toBe(1);
    expect(dotStroke[0]!.slice(0, 3)).toEqual(["stroke", "#ffffff", SPARKLINE_DOT_STROKE]);
  }

  // --- Line variant: no area gradient ---
  {
    const lineLayout = computeSparklineLayout({
      data: [12, 18, 15, 24, 21, 30, 28],
      width: 140,
      height: 40,
      variant: "line",
      interactive: true,
    });
    const { cx, calls } = makeCx();
    drawSparkline(cx, { layout: lineLayout, color: "#111111", activeIdx: null, palette });
    expect(calls.some((c) => c[0] === "gradient")).toBe(false);
    expect(calls.some((c) => c[0] === "fill" && c[3] === true)).toBe(false);
    // End dot at the last point (134, 34 − 16/18×28).
    const dotArc = calls.find((c) => c[0] === "arc")!;
    expect(dotArc[1]).toBe(134);
    expect(near(dotArc[2], 34 - (16 / 18) * 28)).toBe(true);
    expect(dotArc[3]).toBe(2.4);
  }

  // --- Bars: last bar highlighted, others muted; active dims non-active bars to 40% ---
  const barLayout = computeSparklineLayout({
    data: [4, 9, 6, 12],
    width: 100,
    height: 32,
    variant: "bars",
  });
  {
    const { cx, calls } = makeCx();
    drawSparkline(cx, { layout: barLayout, color: "#111111", activeIdx: null, palette });
    const rects = calls.filter((c) => c[0] === "roundRect");
    expect(rects.length).toBe(4);
    expect(rects.map((r) => r[5])).toEqual([1.25, 1.25, 1.25, 1.25].map(() => SPARKLINE_BAR_RADIUS));
    expect(rects.map((r) => [r[1], r[2], r[3], r[4]])).toEqual([
      [4, 25, 21.5, 3],
      [27.5, 13, 21.5, 15],
      [51, 22, 21.5, 6],
      [74.5, 4, 21.5, 24],
    ]);
    const fills = calls.filter((c) => c[0] === "fill");
    expect(fills.map((f) => [f[1], f[2]])).toEqual([
      ["#222222", 1],
      ["#222222", 1],
      ["#222222", 1],
      ["#111111", 1],
    ]);
    expect(calls.some((c) => c[0] === "arc")).toBe(false);
  }
  {
    const { cx, calls } = makeCx();
    drawSparkline(cx, { layout: barLayout, color: "#111111", activeIdx: 1, palette });
    const fills = calls.filter((c) => c[0] === "fill");
    expect(fills.map((f) => [f[1], f[2]])).toEqual([
      ["#222222", SPARKLINE_BAR_DIM_OPACITY],
      ["#111111", 1],
      ["#222222", SPARKLINE_BAR_DIM_OPACITY],
      // The last bar keeps the series colour but still dims while another bar is active.
      ["#111111", SPARKLINE_BAR_DIM_OPACITY],
    ]);
    // Crosshair on the active bar centre x (38.25) from 2 to height−2; no marker for bars.
    const move = calls.find((c) => c[0] === "moveTo")!;
    const line = calls.find((c) => c[0] === "lineTo")!;
    expect(move).toEqual(["moveTo", 38.25, 2]);
    expect(line).toEqual(["lineTo", 38.25, 30]);
    const cross = calls.find((c) => c[0] === "stroke" && c[1] === "#444444")!;
    expect(cross.slice(0, 3)).toEqual(["stroke", "#444444", 1]);
    expect(cross[5]).toEqual([2, 2]);
    expect(calls.some((c) => c[0] === "arc")).toBe(false);
  }

  // --- Active line point: end dot hidden, crosshair + surface marker ringed in series colour ---
  {
    const lineLayout = computeSparklineLayout({
      data: [12, 18, 15, 24, 21, 30, 28],
      width: 140,
      height: 40,
      variant: "line",
      interactive: true,
    });
    const { cx, calls } = makeCx();
    drawSparkline(cx, { layout: lineLayout, color: "#111111", activeIdx: 3, palette });
    const arcs = calls.filter((c) => c[0] === "arc");
    expect(arcs.length).toBe(1);
    expect(arcs[0]![1]).toBe(70);
    expect(near(arcs[0]![2], 34 - (12 / 18) * 28)).toBe(true);
    expect(arcs[0]![3]).toBe(SPARKLINE_ACTIVE_DOT_RADIUS);
    const fills = calls.filter((c) => c[0] === "fill");
    expect(fills.map((f) => f[1])).toEqual(["#ffffff"]);
    const markerStroke = calls.filter((c) => c[0] === "stroke" && c[1] === "#111111" && c[3] === "butt");
    expect(markerStroke.length).toBe(1);
    expect(markerStroke[0]![2]).toBe(1.6);
    const cross = calls.find((c) => c[0] === "stroke" && c[1] === "#444444")!;
    expect(cross.length).toBeGreaterThan(0);
  }

  // --- Single point: only the end dot at the centre ---
  {
    const single = computeSparklineLayout({ data: [7], width: 84, height: 28 });
    const { cx, calls } = makeCx();
    drawSparkline(cx, { layout: single, color: "#111111", activeIdx: null, palette });
    expect(calls.some((c) => c[0] === "gradient")).toBe(false);
    expect(calls.filter((c) => c[0] === "stroke" && c[6] === true).length).toBe(0);
    const arc = calls.find((c) => c[0] === "arc")!;
    expect(arc).toEqual(["arc", 42, 14, 2.4]);
  }

  // --- Empty layout draws nothing ---
  {
    const empty = computeSparklineLayout({ data: [Number.NaN], width: 84, height: 28 });
    const { cx, calls } = makeCx();
    drawSparkline(cx, { layout: empty, color: "#111111", activeIdx: null, palette });
    expect(calls.length).toBe(0);
  }
});

test("ToneSparkline renders line/area/bars, reference, flat, single, empty, responsive and a11y", async () => {
  const app = await open("./entries/sparkline.tsx", {
    colorScheme: "light",
    width: 960,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("id:sp-basic-canvas", { timeout: 3000 });
  await app.wait(250);

  // Explicit width/height roots.
  expect(app.layout("id:sp-basic")!.width).toBe(120);
  expect(app.layout("id:sp-basic")!.height).toBe(36);
  expect(app.layout("id:sp-area")!.width).toBe(120);
  expect(app.layout("id:sp-area")!.height).toBe(36);
  expect(app.layout("id:sp-bars")!.width).toBe(96);
  expect(app.layout("id:sp-bars")!.height).toBe(32);
  expect(app.layout("id:sp-ref")!.width).toBe(100);
  expect(app.layout("id:sp-ref")!.height).toBe(30);
  expect(app.shows("id:sp-basic-canvas")).toBe(true);
  expect(app.shows("id:sp-area-canvas")).toBe(true);
  expect(app.shows("id:sp-bars-canvas")).toBe(true);
  expect(app.shows("id:sp-ref-canvas")).toBe(true);
  expect(app.shows("id:sp-flat-canvas")).toBe(true);
  expect(app.shows("id:sp-bars-flat-canvas")).toBe(true);
  expect(app.shows("id:sp-single-canvas")).toBe(true);

  // Non-interactive: no live region / tooltip; hit is an image with the aria label.
  expect(app.shows("id:sp-basic-live")).toBe(false);
  expect(app.shows("id:sp-basic-tip")).toBe(false);
  const hitAx = app.accessibility("id:sp-basic-hit")!;
  expect(hitAx.role).toBe("image");
  expect(hitAx.label).toBe("Trend sparkline");
  expect(hitAx.description ?? "").toBe("");
  expect(app.accessibility("id:sp-aria-hit")!.label).toBe("Revenue trend");

  // Empty data renders nothing at all.
  expect(app.shows("id:sp-empty")).toBe(false);
  expect(app.shows("id:sp-empty-canvas")).toBe(false);
  expect(app.shows("id:sp-empty-hit")).toBe(false);

  // Responsive follows the measured host width (240pt and w-full 200pt); base stays 84 for fixed.
  expect(Math.round(app.layout("id:sp-responsive")!.width)).toBe(240);
  expect(app.layout("id:sp-responsive")!.height).toBe(30);
  expect(Math.round(app.layout("id:sp-wfull")!.width)).toBe(200);
  expect(app.layout("id:sp-basic")!.width).toBe(120);

  // Interactive: live region present and empty at rest; hit is a described image.
  expect(app.shows("id:sp-interactive-live")).toBe(true);
  expect(app.texts("id:sp-interactive-live")[0] ?? "").toBe("");
  const intAx = app.accessibility("id:sp-interactive-hit")!;
  expect(intAx.role).toBe("image");
  expect(intAx.label).toBe("Trend sparkline");
  expect(intAx.description ?? "").toBe("");
  expect(app.shows("id:sp-interactive-tip")).toBe(false);
});

test("ToneSparkline interactive hover, keyboard stepping and tooltip placement", async () => {
  const app = await open("./entries/sparkline.tsx", {
    colorScheme: "light",
    width: 960,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("id:sp-interactive-hit", { timeout: 3000 });
  await app.wait(200);

  // First Tab focuses the first interactive sparkline (non-interactive hits are not focusable);
  // focus selects the last point.
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:sp-interactive-live")[0] === "Sun: $28k", {
    timeout: 3000,
  });
  expect(app.shows("id:sp-interactive-tip")).toBe(true);
  expect(app.texts("id:sp-interactive-tip-label")).toEqual(["Sun"]);
  expect(app.texts("id:sp-interactive-tip-value")).toEqual(["$28k"]);
  expect(app.accessibility("id:sp-interactive-hit")!.description).toBe("Sun: $28k");
  // Tooltip left = 134 − 8 − 74 = 52, centred top = (40 − 20) / 2 = 10.
  const root = app.layout("id:sp-interactive")!;
  let tip = app.layout("id:sp-interactive-tip")!;
  expect(Math.round(tip.x - root.x)).toBe(52);
  expect(Math.round(tip.y - root.y)).toBe(10);

  // ArrowLeft steps back; Home jumps to the first point and flips the tooltip to the right side.
  await app.keyboard.press("left");
  await app.waitUntil(() => app.texts("id:sp-interactive-live")[0] === "Sat: $30k", {
    timeout: 3000,
  });
  expect(app.texts("id:sp-interactive-tip-label")).toEqual(["Sat"]);
  expect(app.texts("id:sp-interactive-tip-value")).toEqual(["$30k"]);
  await app.keyboard.press("home");
  await app.waitUntil(() => app.texts("id:sp-interactive-live")[0] === "Mon: $12k", {
    timeout: 3000,
  });
  tip = app.layout("id:sp-interactive-tip")!;
  expect(Math.round(tip.x - root.x)).toBe(14);
  expect(app.texts("id:sp-interactive-tip-label")).toEqual(["Mon"]);

  // Left at the first point stays; Right steps forward; End jumps to the last.
  await app.keyboard.press("left");
  await app.wait(80);
  expect(app.texts("id:sp-interactive-live")[0]).toBe("Mon: $12k");
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:sp-interactive-live")[0] === "Tue: $18k", {
    timeout: 3000,
  });
  await app.keyboard.press("end");
  await app.waitUntil(() => app.texts("id:sp-interactive-live")[0] === "Sun: $28k", {
    timeout: 3000,
  });

  // Escape hides the tooltip and clears the readout; Left from nothing picks the last point again.
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:sp-interactive-tip"), { timeout: 3000 });
  expect(app.texts("id:sp-interactive-live")[0] ?? "").toBe("");
  expect(app.accessibility("id:sp-interactive-hit")!.description ?? "").toBe("");
  await app.keyboard.press("left");
  await app.waitUntil(() => app.texts("id:sp-interactive-live")[0] === "Sun: $28k", {
    timeout: 3000,
  });
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:sp-interactive-tip"), { timeout: 3000 });
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:sp-interactive-live")[0] === "Mon: $12k", {
    timeout: 3000,
  });

  // Next Tab moves focus to the interactive bars chart: focus picks the last bar (Q4 = 12).
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:sp-bar-int-live")[0] === "Q4: 12", { timeout: 3000 });
  expect(app.texts("id:sp-bar-int-tip-label")).toEqual(["Q4"]);
  expect(app.texts("id:sp-bar-int-tip-value")).toEqual(["12"]);
  const barRoot = app.layout("id:sp-bar-int")!;
  const barTip = app.layout("id:sp-bar-int-tip")!;
  // Q4 + "12" → tip width 5×7+18 = 53; x = 85.25 > 50 → left = 85.25 − 8 − 53 = 24.25; top = 6.
  expect(Math.round(barTip.x - barRoot.x)).toBe(24);
  expect(Math.round(barTip.y - barRoot.y)).toBe(6);

  // Tab to the unlabelled sparkline: tooltip shows only the value (no label node).
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:sp-nolabel-live")[0] === "5", { timeout: 3000 });
  expect(app.shows("id:sp-nolabel-tip-label")).toBe(false);
  expect(app.texts("id:sp-nolabel-tip-value")).toEqual(["5"]);
  const noLabelRoot = app.layout("id:sp-nolabel")!;
  const noLabelTip = app.layout("id:sp-nolabel-tip")!;
  // x = 94 > 50 → left = 94 − 8 − 36 = 50; top = (30 − 20) / 2 = 5.
  expect(Math.round(noLabelTip.x - noLabelRoot.x)).toBe(50);
  expect(Math.round(noLabelTip.y - noLabelRoot.y)).toBe(5);

  // Pointer hover: hovering the bars middle picks Q3 via floor(ratio × count).
  await app.hover("id:sp-bar-int-hit");
  await app.waitUntil(() => app.texts("id:sp-bar-int-live")[0] === "Q3: 6", { timeout: 3000 });
  expect(app.texts("id:sp-bar-int-tip-value")).toEqual(["6"]);
  // Moving off clears the hover and hides the tooltip.
  await app.hover("id:sp-title");
  await app.waitUntil(() => !app.shows("id:sp-bar-int-tip"), { timeout: 3000 });
  expect(app.texts("id:sp-bar-int-live")[0] ?? "").toBe("");

  // Hovering the line sparkline centre picks index 3 (Thu = 24).
  await app.hover("id:sp-interactive-hit");
  await app.waitUntil(() => app.texts("id:sp-interactive-live")[0] === "Thu: $24k", {
    timeout: 3000,
  });
  expect(app.texts("id:sp-interactive-tip-label")).toEqual(["Thu"]);
  expect(app.texts("id:sp-interactive-tip-value")).toEqual(["$24k"]);
});

test("ToneSparkline dark scheme tooltip tokens", async () => {
  const app = await open("./entries/sparkline.tsx", {
    colorScheme: "dark",
    width: 960,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("id:sp-interactive-hit", { timeout: 3000 });
  await app.wait(150);

  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:sp-interactive-live")[0] === "Sun: $28k", {
    timeout: 3000,
  });
  const tipStyle = app.viewStyle("id:sp-interactive-tip")!;
  expect(tipStyle.borderColors![0]).toBe("#262629ff");
  expect(app.spanStyle("id:sp-interactive-tip-label >> text:Sun")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:sp-interactive-tip-value >> text:$28k")!.color).toBe("#fafafaff");
});
