import { expect, open, test } from "nsh/test";
import {
  DONUT_CHART_ACTIVE_SCALE,
  DONUT_CHART_DEFAULT_SIZE,
  DONUT_CHART_DEFAULT_THICKNESS,
  DONUT_CHART_DIM_OPACITY,
  DONUT_CHART_GAP,
  computeDonutArcs,
  computeDonutChartGeometry,
  computeDonutTotal,
  donutArcAngles,
  donutSharePercent,
  drawDonutChart,
  formatDonutPercent,
  resolveDonutChartCopy,
  resolveDonutChartSize,
  resolveDonutChartThickness,
  resolveDonutHoverArc,
} from "nsh-tone";

const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;

test("donut chart foundation: size/thickness, geometry, total, arcs, angles, hit testing and copy", () => {
  // Defaults: 164pt ring, 18pt stroke.
  expect(resolveDonutChartSize(undefined)).toBe(DONUT_CHART_DEFAULT_SIZE);
  expect(resolveDonutChartSize(Number.NaN)).toBe(164);
  expect(resolveDonutChartSize(0)).toBe(164);
  expect(resolveDonutChartSize(-3)).toBe(164);
  expect(resolveDonutChartSize(120)).toBe(120);
  expect(resolveDonutChartThickness(undefined)).toBe(DONUT_CHART_DEFAULT_THICKNESS);
  expect(resolveDonutChartThickness(Number.POSITIVE_INFINITY)).toBe(18);
  expect(resolveDonutChartThickness(0)).toBe(18);
  expect(resolveDonutChartThickness(12)).toBe(12);

  // Geometry: r = (size − thickness − 6) / 2; 3pt gap only with > 1 segment.
  const g = computeDonutChartGeometry(164, 18, 3);
  expect(g.radius).toBe(70);
  expect(g.center).toBe(82);
  expect(g.gap).toBe(DONUT_CHART_GAP);
  expect(near(g.circumference, 2 * Math.PI * 70)).toBe(true);
  expect(computeDonutChartGeometry(164, 18, 1).gap).toBe(0);
  expect(computeDonutChartGeometry(164, 18, 0).gap).toBe(0);
  expect(computeDonutChartGeometry(120, 12, 2).radius).toBe(51);

  // Totals clamp negatives and ignore non-finite values.
  const basic = [
    { id: "ui", label: "UI", value: 66 },
    { id: "ext", label: "Extensions", value: 15 },
    { id: "blocks", label: "Blocks", value: 5 },
  ];
  expect(computeDonutTotal([])).toBe(0);
  expect(computeDonutTotal(basic)).toBe(86);
  expect(
    computeDonutTotal([
      { id: "a", label: "A", value: 10 },
      { id: "b", label: "B", value: -5 },
      { id: "c", label: "C", value: Number.NaN },
      { id: "d", label: "D", value: 3.5 },
    ])
  ).toBe(13.5);

  const palette = ["#111111", "#222222", "#333333"];
  const resolve = (i: number, o?: string) => o ?? palette[i % 3]!;
  const circ = g.circumference;

  // Arcs: share of total, offset = −cumulative, drawLen = raw − gap.
  const arcs = computeDonutArcs(basic, circ, g.gap, resolve);
  expect(arcs.length).toBe(3);
  expect(arcs[0]).toMatchObject({ id: "ui", label: "UI", value: 66, share: 66 / 86, offset: 0, color: "#111111", rawIndex: 0 });
  expect(near(arcs[0]!.drawLen, (66 / 86) * circ - 3)).toBe(true);
  expect(near(arcs[1]!.offset, -(66 / 86) * circ)).toBe(true);
  expect(near(arcs[2]!.offset, -((66 + 15) / 86) * circ)).toBe(true);
  expect(near(arcs[2]!.drawLen, (5 / 86) * circ - 3)).toBe(true);
  expect(arcs.map((a) => a.color)).toEqual(["#111111", "#222222", "#333333"]);

  // Single segment has no gap and spans the full circumference.
  const single = computeDonutArcs([{ id: "only", label: "Only", value: 40, colorVar: "#abcdef" }], circ, 0, resolve);
  expect(single.length).toBe(1);
  expect(single[0]!.share).toBe(1);
  expect(single[0]!.color).toBe("#abcdef");
  expect(near(single[0]!.drawLen, circ)).toBe(true);

  // Overrides flow through the resolver; zero/negative segments keep 0 share (arc might exceed gap).
  const clamped = computeDonutArcs(
    [
      { id: "a", label: "Alpha", value: 10 },
      { id: "b", label: "Beta", value: -5 },
      { id: "c", label: "Gamma", value: 10, colorVar: "custom" },
    ],
    circ,
    g.gap,
    (i, o) => (o === "custom" ? "#445566" : palette[i % 3]!)
  );
  expect(clamped.map((a) => a.share)).toEqual([0.5, 0, 0.5]);
  expect(clamped[1]!.value).toBe(0);
  expect(clamped[2]!.color).toBe("#445566");

  // Empty and non-positive totals produce no arcs.
  expect(computeDonutArcs([], circ, 3, resolve)).toEqual([]);
  expect(computeDonutArcs([{ id: "z", label: "Zero", value: 0 }], circ, 0, resolve)).toEqual([]);
  expect(computeDonutArcs([{ id: "n", label: "Neg", value: -4 }], circ, 0, resolve)).toEqual([]);

  // Angles start at twelve o'clock (−π/2) and advance clockwise by drawLen / circ.
  const a0 = donutArcAngles(g, arcs[0]!);
  expect(near(a0.start, -Math.PI / 2)).toBe(true);
  expect(near(a0.sweep, (arcs[0]!.drawLen / circ) * Math.PI * 2)).toBe(true);
  const a1 = donutArcAngles(g, arcs[1]!);
  expect(near(a1.start, -Math.PI / 2 + ((66 / 86) * circ / circ) * Math.PI * 2)).toBe(true);
  const a2 = donutArcAngles(g, arcs[2]!);
  expect(
    near(a2.end, -Math.PI / 2 + ((((81 / 86) * circ) + arcs[2]!.drawLen) / circ) * Math.PI * 2)
  ).toBe(true);
  const full = donutArcAngles(computeDonutChartGeometry(164, 18, 1), single[0]!);
  expect(near(full.sweep, Math.PI * 2)).toBe(true);
  expect(near(full.end, (Math.PI * 3) / 2)).toBe(true);

  // Hit testing: ring band only, drawn arc ranges only, clockwise from top.
  expect(resolveDonutHoverArc(82, 12, g, arcs)).toBe("ui"); // twelve o'clock
  expect(resolveDonutHoverArc(152, 82, g, arcs)).toBe("ui"); // three o'clock (1760? 0.25)
  expect(resolveDonutHoverArc(26, 40, g, arcs)).toBe("ext");
  expect(resolveDonutHoverArc(68, 13, g, arcs)).toBe("blocks");
  expect(resolveDonutHoverArc(82, 82, g, arcs)).toBeNull(); // centre hole
  expect(resolveDonutHoverArc(2, 2, g, arcs)).toBeNull(); // outside ring
  expect(resolveDonutHoverArc(12, 76, g, arcs)).toBeNull(); // inside the 3pt gap after UI
  expect(resolveDonutHoverArc(56, 17, g, arcs)).toBeNull(); // gap between Extensions and Blocks
  // Single full segment hits anywhere on the band.
  const gs = computeDonutChartGeometry(164, 18, 1);
  expect(resolveDonutHoverArc(82, 12, gs, single)).toBe("only");
  expect(resolveDonutHoverArc(12, 82, gs, single)).toBe("only");
  expect(resolveDonutHoverArc(82, 82, gs, single)).toBeNull();

  // Percent rounding and copy.
  expect(donutSharePercent(66 / 86)).toBe(77);
  expect(formatDonutPercent(15 / 86)).toBe("17%");
  expect(formatDonutPercent(5 / 86)).toBe("6%");
  expect(formatDonutPercent(1 / 3)).toBe("33%");
  expect(formatDonutPercent(0)).toBe("0%");
  expect(resolveDonutChartCopy("en")).toEqual({ ariaLabel: "Donut breakdown chart", noData: "No data" });
  expect(resolveDonutChartCopy(undefined)).toEqual({ ariaLabel: "Donut breakdown chart", noData: "No data" });
  expect(resolveDonutChartCopy("zh")).toEqual({ ariaLabel: "环形占比图", noData: "暂无数据" });
  expect(resolveDonutChartCopy("zh-TW")).toEqual({ ariaLabel: "环形占比图", noData: "暂无数据" });
});

test("drawDonutChart paints the track, arcs, gaps and active/dimmed states", () => {
  const palette = { track: "#dddddd" };
  const makeCx = () => {
    const calls: any[] = [];
    const cx: any = {
      strokeStyle: "",
      lineWidth: 0,
      lineCap: "",
      globalAlpha: 1,
      save() {
        calls.push(["save"]);
      },
      restore() {
        calls.push(["restore", this.globalAlpha]);
      },
      beginPath() {},
      arc(x: number, y: number, r: number, start: number, end: number, ccw: boolean) {
        calls.push(["arc", x, y, r, start, end, ccw]);
      },
      stroke() {
        calls.push(["stroke", this.strokeStyle, this.lineWidth, this.lineCap, this.globalAlpha]);
      },
    };
    return { cx, calls };
  };
  const g = computeDonutChartGeometry(164, 18, 3);
  const segments = [
    { id: "ui", label: "UI", value: 66 },
    { id: "ext", label: "Extensions", value: 15 },
    { id: "blocks", label: "Blocks", value: 5 },
  ];
  const colors = ["#111111", "#222222", "#333333"];
  const arcs = computeDonutArcs(segments, g.circumference, g.gap, (i) => colors[i]!);

  // Hover = null: track + 3 full-opacity arcs at radius 70.
  {
    const { cx, calls } = makeCx();
    drawDonutChart(cx, { geometry: g, arcs, hoverId: null, palette });
    expect(calls[0]).toEqual(["save"]);
    expect(calls.at(-1)).toEqual(["restore", 1]);
    const strokes = calls.filter((c) => c[0] === "stroke");
    const arcsDrawn = calls.filter((c) => c[0] === "arc");
    expect(strokes.length).toBe(4);
    expect(arcsDrawn.length).toBe(4);
    // Track.
    expect(strokes[0]).toEqual(["stroke", "#dddddd", 18, "butt", 1]);
    expect(arcsDrawn[0]).toEqual(["arc", 82, 82, 70, 0, Math.PI * 2, false]);
    // Arcs clockwise from top.
    strokes.slice(1).forEach((s, i) => {
      expect(s).toEqual(["stroke", colors[i], 18, "butt", 1]);
      expect(arcsDrawn[i + 1]![1]).toBe(82);
      expect(arcsDrawn[i + 1]![2]).toBe(82);
      expect(arcsDrawn[i + 1]![3]).toBe(70);
      expect(arcsDrawn[i + 1]![6]).toBe(false);
    });
    expect(near(arcsDrawn[1]![4], -Math.PI / 2)).toBe(true);
    expect(near(arcsDrawn[1]![5], -Math.PI / 2 + (arcs[0]!.drawLen / g.circumference) * Math.PI * 2)).toBe(true);
    expect(near(arcsDrawn[2]![4], -Math.PI / 2 + ((66 / 86) * Math.PI * 2))).toBe(true);
  }

  // Hover on Extensions: active arc scales to 1.02× radius; others dim to 35% opacity.
  {
    const { cx, calls } = makeCx();
    drawDonutChart(cx, { geometry: g, arcs, hoverId: "ext", palette });
    const drawn = calls.filter((c) => c[0] === "arc");
    const strokes = calls.filter((c) => c[0] === "stroke");
    expect(strokes[0]).toEqual(["stroke", "#dddddd", 18, "butt", 1]);
    expect(strokes[1]).toEqual(["stroke", "#111111", 18, "butt", DONUT_CHART_DIM_OPACITY]);
    expect(strokes[2]).toEqual(["stroke", "#222222", 18, "butt", 1]);
    expect(strokes[3]).toEqual(["stroke", "#333333", 18, "butt", DONUT_CHART_DIM_OPACITY]);
    expect(drawn[1]![3]).toBe(70);
    expect(near(drawn[2]![3], 70 * DONUT_CHART_ACTIVE_SCALE)).toBe(true);
    expect(drawn[3]![3]).toBe(70);
  }

  // Zero-length arcs (drawLen <= 0) are skipped; a single segment spans the full ring.
  {
    const gs = computeDonutChartGeometry(164, 18, 1);
    const one = computeDonutArcs(
      [
        { id: "a", label: "A", value: 1 },
        { id: "b", label: "B", value: 1 },
      ],
      2 * Math.PI * 70,
      3,
      () => "#444444"
    );
    // Two thirds? No: with two equal segments the gap still leaves drawLen > 0.
    expect(one.every((a) => a.drawLen > 0)).toBe(true);
    const { cx, calls } = makeCx();
    const singleArcs = computeDonutArcs([{ id: "only", label: "Only", value: 40 }], gs.circumference, 0, () => "#abcdef");
    drawDonutChart(cx, { geometry: gs, arcs: singleArcs, hoverId: null, palette });
    const drawn = calls.filter((c) => c[0] === "arc");
    expect(drawn.length).toBe(2);
    expect(near(drawn[1]![5], (Math.PI * 3) / 2)).toBe(true);
    const zeroArcs = computeDonutArcs(
      [
        { id: "z", label: "Zero", value: 0 },
        { id: "a", label: "A", value: 5 },
      ],
      g.circumference,
      3,
      () => "#555555"
    );
    const c2 = makeCx();
    drawDonutChart(c2.cx, { geometry: computeDonutChartGeometry(164, 18, 2), arcs: zeroArcs, hoverId: null, palette });
    // Zero share gives raw 0 → drawLen 0 → skipped, so track + 1 arc.
    expect(c2.calls.filter((c) => c[0] === "arc").length).toBe(2);
  }

  // Degenerate geometry draws nothing.
  {
    const { cx, calls } = makeCx();
    drawDonutChart(cx, { geometry: computeDonutChartGeometry(10, 10, 1), arcs: [], hoverId: null, palette });
    expect(calls.length).toBe(0);
  }
});

test("ToneDonutChart renders ring, centre readout, legend rows, legend/empty states and accessibility", async () => {
  const app = await open("./entries/donut-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 2400,
    platform: "linux",
  });
  await app.waitFor("id:dc-basic-ring", { timeout: 3000 });
  await app.wait(200);

  // Basic: 164pt ring, row layout at ≥640pt, 20pt gap, legend fills the rest.
  const ring = app.layout("id:dc-basic-ring")!;
  expect(ring.width).toBe(164);
  expect(ring.height).toBe(164);
  const hit = app.layout("id:dc-basic-hit")!;
  expect(hit.width).toBe(164);
  expect(hit.height).toBe(164);
  expect(app.texts("id:dc-basic-center-value")).toEqual(["86"]);
  expect(app.texts("id:dc-basic-center-label")).toEqual(["Total"]);
  const legend = app.layout("id:dc-basic-legend")!;
  expect(Math.round(legend.x - ring.x)).toBe(184);
  expect(Math.round(legend.width)).toBe(246);
  // Legend is vertically centred beside the 164pt ring (108pt tall → 28pt inset).
  expect(Math.round(legend.y - ring.y)).toBe(28);
  const rowUi = app.layout("id:dc-basic-legend-ui")!;
  const rowExt = app.layout("id:dc-basic-legend-ext")!;
  const rowBlocks = app.layout("id:dc-basic-legend-blocks")!;
  expect(rowUi.height).toBe(32);
  expect(Math.round(rowExt.y - rowUi.y)).toBe(38);
  expect(Math.round(rowBlocks.y - rowExt.y)).toBe(38);
  expect(app.texts("id:dc-basic-legend-ui")).toEqual(["UI6677%"]);
  expect(app.texts("id:dc-basic-legend-ext")).toEqual(["Extensions1517%"]);
  expect(app.texts("id:dc-basic-legend-blocks")).toEqual(["Blocks56%"]);
  expect(app.shows("id:dc-basic")).toBe(true);
  expect(app.shows("id:dc-basic-live")).toBe(true);
  expect(app.texts("id:dc-basic-live")[0] ?? "").toBe("");

  // Accessibilit: ring is an image; legend rows are buttons with full labels.
  const ringAx = app.accessibility("id:dc-basic-ring")!;
  expect(ringAx.role).toBe("image");
  expect(ringAx.label).toBe("Donut breakdown chart");
  expect(ringAx.description ?? "").toBe("");
  const uiAx = app.accessibility("id:dc-basic-legend-ui")!;
  expect(uiAx.role).toBe("button");
  expect(uiAx.label).toBe("UI 66 77%");
  expect(uiAx.pressed).toBe("false");
  expect(app.viewStyle("id:dc-basic-legend-ui")!.backgroundColor ?? undefined).toBeUndefined();

  // Chinese: default total readout, translated aria label, 60/40 shares.
  expect(app.texts("id:dc-zh-center-value")).toEqual(["50"]);
  expect(app.texts("id:dc-zh-center-label")).toEqual(["合计"]);
  expect(app.texts("id:dc-zh-legend-core")).toEqual(["核心3060%"]);
  expect(app.texts("id:dc-zh-legend-edge")).toEqual(["边缘2040%"]);
  expect(app.accessibility("id:dc-zh-ring")!.label).toBe("环形占比图");

  // Custom size/thickness formatter and hidden legend.
  const customRing = app.layout("id:dc-custom-ring")!;
  expect(customRing.width).toBe(120);
  expect(customRing.height).toBe(120);
  expect(app.texts("id:dc-custom-center-value")).toEqual(["100%"]);
  expect(app.texts("id:dc-custom-center-label")).toEqual(["完成"]);
  expect(app.shows("id:dc-custom-legend")).toBe(false);

  // Single segment: 100% legend row.
  expect(app.texts("id:dc-single-center-value")).toEqual(["40"]);
  expect(app.texts("id:dc-single-center-label")).toEqual(["Share"]);
  expect(app.texts("id:dc-single-legend-only")).toEqual(["Only40100%"]);

  // Negative segment clamped to 0 share; total 20.
  expect(app.texts("id:dc-neg-center-value")).toEqual(["20"]);
  expect(app.texts("id:dc-neg-center-label")).toEqual(["Net"]);
  expect(app.texts("id:dc-neg-legend-a")).toEqual(["Alpha1050%"]);
  expect(app.texts("id:dc-neg-legend-b")).toEqual(["Beta00%"]);
  expect(app.texts("id:dc-neg-legend-c")).toEqual(["Gamma1050%"]);

  // Thirds round to 33%; explicit centerValue is used verbatim; empty center label.
  expect(app.texts("id:dc-third-legend-a")).toEqual(["A133%"]);
  expect(app.texts("id:dc-third-legend-b")).toEqual(["B133%"]);
  expect(app.texts("id:dc-third-legend-c")).toEqual(["C133%"]);
  expect(app.texts("id:dc-third-center-value")).toEqual(["3"]);
  expect(app.texts("id:dc-third-center-label")[0] ?? "").toBe("");

  // Empty states: no segments and zero total render the bordered subtle box.
  expect(app.shows("id:dc-empty-ring")).toBe(false);
  expect(app.shows("id:dc-empty-legend")).toBe(false);
  expect(app.texts("id:dc-empty-empty-text")).toEqual(["No data"]);
  const empty = app.layout("id:dc-empty-empty")!;
  expect(empty.width).toBe(430);
  expect(empty.height).toBe(140);
  const emptyStyle = app.viewStyle("id:dc-empty-empty")!;
  expect(emptyStyle.backgroundColor).toBe("#fafafaff");
  expect(emptyStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(emptyStyle.borderColors!.length).toBe(4);
  expect(emptyStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.accessibility("id:dc-empty-empty")!.role).toBe("image");
  expect(app.accessibility("id:dc-empty-empty")!.label).toBe("Donut breakdown chart");
  expect(app.shows("id:dc-zero-ring")).toBe(false);
  expect(app.texts("id:dc-zero-empty-text")).toEqual(["No data"]);
  expect(app.texts("id:dc-empty-zh-empty-text")).toEqual(["暂无记录"]);
  expect(app.accessibility("id:dc-empty-zh-empty")!.label).toBe("环形占比图");
  expect(app.shows("id:dc-interactive-ring")).toBe(true);
});

test("ToneDonutChart switches to a stacked column below the 640pt breakpoint", async () => {
  const app = await open("./entries/donut-chart.tsx", {
    colorScheme: "light",
    width: 480,
    height: 3600,
    platform: "linux",
  });
  await app.waitFor("id:dc-basic-ring", { timeout: 3000 });
  await app.wait(200);

  const root = app.layout("id:dc-basic")!;
  const ring = app.layout("id:dc-basic-ring")!;
  const legend = app.layout("id:dc-basic-legend")!;
  // Ring centred in the 430pt root; legend full width beneath with a 20pt gap.
  expect(Math.round(ring.x - root.x)).toBe(133);
  expect(Math.round(legend.x - root.x)).toBe(0);
  expect(Math.round(legend.width)).toBe(430);
  expect(Math.round(legend.y - (ring.y + 164))).toBe(20);
  expect(app.texts("id:dc-basic-legend-ui")).toEqual(["UI6677%"]);
});

test("ToneDonutChart pointer hover/click toggles arcs and legend interaction", async () => {
  const app = await open("./entries/donut-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 2400,
    platform: "linux",
  });
  await app.waitFor("id:dc-basic-hit", { timeout: 3000 });
  await app.wait(150);

  // Click the UI arc at twelve o'clock: active readout + live + aria + legend bg.
  await app.press("id:dc-basic-hit", { position: { x: 82, y: 12 } });
  await app.waitUntil(() => app.texts("id:dc-basic-center-value")[0] === "66", { timeout: 3000 });
  expect(app.texts("id:dc-basic-center-label")).toEqual(["UI · 77%"]);
  expect(app.texts("id:dc-basic-live")).toEqual(["UI · 77% 66"]);
  expect(app.accessibility("id:dc-basic-ring")!.description).toBe("UI · 77% 66");
  expect(app.accessibility("id:dc-basic-legend-ui")!.pressed).toBe("true");
  expect(app.accessibility("id:dc-basic-legend-ext")!.pressed).toBe("false");
  expect(app.viewStyle("id:dc-basic-legend-ui")!.backgroundColor).toBeDefined();

  // Clicking the same arc toggles it off: centre falls back to centerValue/centerLabel.
  await app.press("id:dc-basic-hit", { position: { x: 82, y: 12 } });
  await app.waitUntil(() => app.texts("id:dc-basic-center-value")[0] === "86", { timeout: 3000 });
  expect(app.texts("id:dc-basic-center-label")).toEqual(["Total"]);
  expect(app.texts("id:dc-basic-live")[0] ?? "").toBe("");
  expect(app.accessibility("id:dc-basic-ring")!.description ?? "").toBe("");
  expect(app.viewStyle("id:dc-basic-legend-ui")!.backgroundColor ?? undefined).toBeUndefined();

  // Click another arc: Extensions at ~2 o'clock-left, then Blocks near the top.
  await app.press("id:dc-basic-hit", { position: { x: 26, y: 40 } });
  await app.waitUntil(() => app.texts("id:dc-basic-center-value")[0] === "15", { timeout: 3000 });
  expect(app.texts("id:dc-basic-center-label")).toEqual(["Extensions · 17%"]);
  expect(app.texts("id:dc-basic-live")).toEqual(["Extensions · 17% 15"]);
  await app.press("id:dc-basic-hit", { position: { x: 68, y: 13 } });
  await app.waitUntil(() => app.texts("id:dc-basic-center-value")[0] === "5", { timeout: 3000 });
  expect(app.texts("id:dc-basic-center-label")).toEqual(["Blocks · 6%"]);
  expect(app.texts("id:dc-basic-live")).toEqual(["Blocks · 6% 5"]);

  // Moving the pointer into the centre hole clears the active arc.
  await app.hover("id:dc-basic-hit");
  await app.waitUntil(() => app.texts("id:dc-basic-center-value")[0] === "86", { timeout: 3000 });
  expect(app.texts("id:dc-basic-live")[0] ?? "").toBe("");

  // Legend press activates its arc.
  await app.press("id:dc-basic-legend-blocks");
  await app.waitUntil(() => app.texts("id:dc-basic-center-value")[0] === "5", { timeout: 3000 });
  expect(app.texts("id:dc-basic-center-label")).toEqual(["Blocks · 6%"]);
  expect(app.accessibility("id:dc-basic-legend-blocks")!.pressed).toBe("true");
  expect(app.viewStyle("id:dc-basic-legend-blocks")!.backgroundColor).toBeDefined();

  // Legend hover activates its arc; leaving clears it.
  await app.hover("id:dc-basic-legend-ext");
  await app.waitUntil(() => app.texts("id:dc-basic-center-value")[0] === "15", { timeout: 3000 });
  expect(app.texts("id:dc-basic-center-label")).toEqual(["Extensions · 17%"]);
  await app.hover("id:dc-title");
  await app.waitUntil(() => app.texts("id:dc-basic-center-value")[0] === "86", { timeout: 3000 });

  // A second chart is independent: activation there leaves the first at rest.
  await app.press("id:dc-interactive-hit", { position: { x: 82, y: 12 } });
  await app.waitUntil(() => app.texts("id:dc-interactive-center-value")[0] === "66", { timeout: 3000 });
  expect(app.texts("id:dc-basic-center-value")).toEqual(["86"]);
});

test("ToneDonutChart keyboard focus walks legend rows and activates their arcs", async () => {
  const app = await open("./entries/donut-chart.tsx", {
    colorScheme: "light",
    width: 960,
    height: 2400,
    platform: "linux",
  });
  await app.waitFor("id:dc-basic-legend-ui", { timeout: 3000 });
  await app.wait(150);

  // First Tab lands on the first legend row → its arc becomes active.
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:dc-basic-center-value")[0] === "66", { timeout: 3000 });
  expect(app.texts("id:dc-basic-center-label")).toEqual(["UI · 77%"]);
  expect(app.accessibility("id:dc-basic-legend-ui")!.pressed).toBe("true");

  // Next Tab moves to Extensions (UI blurs, Ext focuses).
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:dc-basic-center-value")[0] === "15", { timeout: 3000 });
  expect(app.texts("id:dc-basic-center-label")).toEqual(["Extensions · 17%"]);
  expect(app.accessibility("id:dc-basic-legend-ui")!.pressed).toBe("false");
  expect(app.accessibility("id:dc-basic-legend-ext")!.pressed).toBe("true");

  // Third Tab moves to Blocks.
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:dc-basic-center-value")[0] === "5", { timeout: 3000 });
  expect(app.texts("id:dc-basic-center-label")).toEqual(["Blocks · 6%"]);

  // The next Tab enters the following chart's first legend row: Blocks blurs.
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:dc-zh-center-value")[0] === "30", { timeout: 3000 });
  expect(app.texts("id:dc-zh-center-label")).toEqual(["核心 · 60%"]);
  await app.waitUntil(() => app.texts("id:dc-basic-center-value")[0] === "86", { timeout: 3000 });
});

test("ToneDonutChart dark scheme tokens and active styles", async () => {
  const app = await open("./entries/donut-chart.tsx", {
    colorScheme: "dark",
    width: 960,
    height: 2400,
    platform: "linux",
  });
  await app.waitFor("id:dc-basic-ring", { timeout: 3000 });
  await app.wait(150);

  const emptyStyle = app.viewStyle("id:dc-empty-zh-empty")!;
  expect(emptyStyle.backgroundColor).toBe("#121213ff");
  expect(emptyStyle.borderColors![0]).toBe("#262629ff");
  expect(app.spanStyle("id:dc-basic-center-label >> text:Total")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:dc-basic-legend-ui >> text:UI")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:dc-basic-legend-ui >> text:66")!.color).toBe("#fafafaff");

  // Active arc swaps the centre readout to the segment value with ink colour.
  await app.press("id:dc-basic-hit", { position: { x: 26, y: 40 } });
  await app.waitUntil(() => app.texts("id:dc-basic-center-value")[0] === "15", { timeout: 3000 });
  expect(app.spanStyle("id:dc-basic-center-value >> text:15")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:dc-basic-center-label >> text:Extensions · 17%")!.color).toBe("#b4b4baff");
  expect(app.viewStyle("id:dc-basic-legend-ext")!.backgroundColor).toBeDefined();
  expect(app.texts("id:dc-zh-legend-core")).toEqual(["核心3060%"]);
});
