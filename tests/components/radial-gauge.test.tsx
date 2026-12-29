import { expect, open, test } from "nsh/test";
import {
  RADIAL_GAUGE_BOUNDS_BASELINE_OFFSET,
  RADIAL_GAUGE_BOUNDS_FONT,
  RADIAL_GAUGE_BOUNDS_FONT_SIZE,
  RADIAL_GAUGE_DEFAULT_MAX,
  RADIAL_GAUGE_DEFAULT_MIN,
  RADIAL_GAUGE_DEFAULT_SIZE,
  RADIAL_GAUGE_DEFAULT_THICKNESS,
  RADIAL_GAUGE_FULL_INSET,
  RADIAL_GAUGE_FULL_LABEL_MARGIN,
  RADIAL_GAUGE_LABEL_MARGIN,
  RADIAL_GAUGE_OVERLAY_PADDING,
  RADIAL_GAUGE_SEMI_BASE_RESERVE,
  RADIAL_GAUGE_SEMI_BOUNDS_RESERVE,
  RADIAL_GAUGE_SEMI_CENTER_PAD,
  RADIAL_GAUGE_SEMI_INSET,
  RADIAL_GAUGE_SEMI_VALUE_BOTTOM,
  RADIAL_GAUGE_SEMI_VALUE_BOUNDS_BOTTOM,
  RADIAL_GAUGE_SUBLABEL_MARGIN,
  RADIAL_GAUGE_VALUE_TRACKING,
  computeRadialGaugeGeometry,
  drawRadialGauge,
  formatRadialGaugeBound,
  formatRadialGaugeValue,
  radialGaugeFullGeometry,
  radialGaugeLook,
  radialGaugeSemiGeometry,
  resolveChartColor,
  resolveRadialGaugeAriaLabel,
  resolveRadialGaugeColor,
  resolveRadialGaugeColorVar,
  resolveRadialGaugeCopy,
  resolveRadialGaugeShowBounds,
  resolveRadialGaugeSize,
  resolveRadialGaugeThickness,
  resolveRadialGaugeValue,
  type ToneRadialGaugeThreshold,
} from "nsh-tone";

const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;
const closeTo = (a: number, b: number, tol = 1) => Math.abs(a - b) <= tol;

const CPU_THRESHOLDS: ToneRadialGaugeThreshold[] = [
  { value: 0, colorVar: "var(--tone-success)" },
  { value: 65, colorVar: "var(--tone-warning)" },
  { value: 85, colorVar: "var(--tone-danger)" },
];

test("radial gauge foundation: clamping, thresholds, geometry, formatting, copy and look", () => {
  // Constants mirror Tone.
  expect(RADIAL_GAUGE_DEFAULT_SIZE).toBe(180);
  expect(RADIAL_GAUGE_DEFAULT_THICKNESS).toBe(14);
  expect(RADIAL_GAUGE_DEFAULT_MIN).toBe(0);
  expect(RADIAL_GAUGE_DEFAULT_MAX).toBe(100);
  expect(RADIAL_GAUGE_FULL_INSET).toBe(6);
  expect(RADIAL_GAUGE_SEMI_INSET).toBe(8);
  expect(RADIAL_GAUGE_SEMI_CENTER_PAD).toBe(4);
  expect(RADIAL_GAUGE_SEMI_BOUNDS_RESERVE).toBe(18);
  expect(RADIAL_GAUGE_SEMI_BASE_RESERVE).toBe(6);
  expect(RADIAL_GAUGE_BOUNDS_FONT_SIZE).toBe(12);
  expect(RADIAL_GAUGE_BOUNDS_BASELINE_OFFSET).toBe(2);
  expect(RADIAL_GAUGE_BOUNDS_FONT).toBe("400 12px system-ui");
  expect(RADIAL_GAUGE_OVERLAY_PADDING).toBe(16);
  expect(RADIAL_GAUGE_VALUE_TRACKING).toBe(0.025);
  expect(RADIAL_GAUGE_FULL_LABEL_MARGIN).toBe(6);
  expect(RADIAL_GAUGE_LABEL_MARGIN).toBe(4);
  expect(RADIAL_GAUGE_SUBLABEL_MARGIN).toBe(2);
  expect(RADIAL_GAUGE_SEMI_VALUE_BOTTOM).toBe(4);
  expect(RADIAL_GAUGE_SEMI_VALUE_BOUNDS_BOTTOM).toBe(16);

  // Size and thickness resolution.
  expect(resolveRadialGaugeSize(120)).toBe(120);
  expect(resolveRadialGaugeSize(0)).toBe(180);
  expect(resolveRadialGaugeSize(-8)).toBe(180);
  expect(resolveRadialGaugeSize(Number.NaN)).toBe(180);
  expect(resolveRadialGaugeSize()).toBe(180);
  expect(resolveRadialGaugeThickness(10)).toBe(10);
  expect(resolveRadialGaugeThickness(0)).toBe(14);
  expect(resolveRadialGaugeThickness(Number.POSITIVE_INFINITY)).toBe(14);
  expect(resolveRadialGaugeThickness()).toBe(14);

  // Value resolution.
  expect(resolveRadialGaugeValue(76)).toEqual({ safe: 76, clamped: 76, ratio: 0.76 });
  expect(resolveRadialGaugeValue(-20)).toEqual({ safe: -20, clamped: 0, ratio: 0 });
  expect(resolveRadialGaugeValue(250)).toEqual({ safe: 250, clamped: 100, ratio: 1 });
  expect(resolveRadialGaugeValue(55, 40, 60)).toEqual({ safe: 55, clamped: 55, ratio: 0.75 });
  expect(resolveRadialGaugeValue(Number.NaN, 10, 200)).toEqual({
    safe: 10,
    clamped: 10,
    ratio: 0,
  });
  expect(resolveRadialGaugeValue(Number.POSITIVE_INFINITY, 0, 100)).toEqual({
    safe: 0,
    clamped: 0,
    ratio: 0,
  });
  // Flat range: span falls back to 1 and the value clamps to min == max.
  expect(resolveRadialGaugeValue(5, 10, 10)).toEqual({ safe: 5, clamped: 10, ratio: 0 });

  // Threshold colour reference selection.
  expect(resolveRadialGaugeColorVar(30)).toBe("chart-1");
  expect(resolveRadialGaugeColorVar(30, [], "tone-chart-3")).toBe("tone-chart-3");
  expect(resolveRadialGaugeColorVar(30, [], "")).toBe("chart-1");
  expect(resolveRadialGaugeColorVar(0, CPU_THRESHOLDS)).toBe("var(--tone-success)");
  expect(resolveRadialGaugeColorVar(64.9, CPU_THRESHOLDS)).toBe("var(--tone-success)");
  expect(resolveRadialGaugeColorVar(65, CPU_THRESHOLDS)).toBe("var(--tone-warning)");
  expect(resolveRadialGaugeColorVar(84.9, CPU_THRESHOLDS)).toBe("var(--tone-warning)");
  expect(resolveRadialGaugeColorVar(85, CPU_THRESHOLDS)).toBe("var(--tone-danger)");
  expect(resolveRadialGaugeColorVar(100, CPU_THRESHOLDS)).toBe("var(--tone-danger)");
  // Unsorted input is sorted ascending.
  const unsorted: ToneRadialGaugeThreshold[] = [
    { value: 85, colorVar: "tone-danger" },
    { value: 0, colorVar: "tone-success" },
    { value: 65, colorVar: "tone-warning" },
  ];
  expect(resolveRadialGaugeColorVar(70, unsorted)).toBe("tone-warning");
  expect(resolveRadialGaugeColorVar(90, unsorted)).toBe("tone-danger");
  // Below every threshold: Tone keeps the lowest threshold's colour.
  expect(
    resolveRadialGaugeColorVar(5, [
      { value: 10, colorVar: "tone-danger" },
      { value: 50, colorVar: "tone-warning" },
    ])
  ).toBe("tone-danger");

  // Resolved colours flow through resolveChartColor.
  expect(resolveRadialGaugeColor(76, CPU_THRESHOLDS)).toBe(
    resolveChartColor(0, "var(--tone-warning)")
  );
  expect(resolveRadialGaugeColor(90, CPU_THRESHOLDS)).toBe(
    resolveChartColor(0, "var(--tone-danger)")
  );
  expect(resolveRadialGaugeColor(40)).toBe(resolveChartColor(0));
  expect(resolveRadialGaugeColor(40, undefined, "var(--tone-chart-5)")).toBe(
    resolveChartColor(0, "var(--tone-chart-5)")
  );
  expect(resolveRadialGaugeColor(40, undefined, "#ff0000")).toBe("#ff0000");
  expect(resolveRadialGaugeColor(40, undefined, "rgb(1, 2, 3)")).toBe("rgb(1, 2, 3)");
  expect(resolveRadialGaugeColor(40, undefined, "tone-chart-3")).toBe(
    resolveChartColor(0, "tone-chart-3")
  );

  // showBounds defaults to semi only.
  expect(resolveRadialGaugeShowBounds("semi")).toBe(true);
  expect(resolveRadialGaugeShowBounds("full")).toBe(false);
  expect(resolveRadialGaugeShowBounds("semi", false)).toBe(false);
  expect(resolveRadialGaugeShowBounds("full", true)).toBe(true);

  // Full geometry.
  const full = radialGaugeFullGeometry(180, 14);
  expect(full.variant).toBe("full");
  expect(full.radius).toBe(80);
  expect(full.center).toBe(90);
  expect(near(full.circumference, 2 * Math.PI * 80)).toBe(true);
  expect(full.height).toBe(180);
  expect(near(full.startAngle, -Math.PI / 2)).toBe(true);
  const fullSmall = radialGaugeFullGeometry(140, 12);
  expect(fullSmall.radius).toBe(61);
  expect(fullSmall.center).toBe(70);
  expect(fullSmall.height).toBe(140);

  // Semi geometry.
  const semi = radialGaugeSemiGeometry(180, 14, true);
  expect(semi.variant).toBe("semi");
  expect(semi.radius).toBe(79);
  expect(semi.cx).toBe(90);
  expect(semi.cy).toBe(90);
  expect(semi.height).toBe(115);
  expect(near(semi.arcLength, Math.PI * 79)).toBe(true);
  expect(near(semi.startAngle, Math.PI)).toBe(true);
  expect(semi.showBounds).toBe(true);
  const semiNoBounds = radialGaugeSemiGeometry(180, 14, false);
  expect(semiNoBounds.height).toBe(103);
  expect(semiNoBounds.showBounds).toBe(false);
  const semi156 = radialGaugeSemiGeometry(156, 14, true);
  expect(semi156.radius).toBe(67);
  expect(semi156.cy).toBe(78);
  expect(semi156.height).toBe(103);
  expect(radialGaugeSemiGeometry(156, 14, false).height).toBe(91);
  expect(computeRadialGaugeGeometry("semi", 180, 14, true)).toEqual(semi);
  expect(computeRadialGaugeGeometry("full", 180, 14, false)).toEqual(full);

  // Formatting.
  expect(formatRadialGaugeValue(76)).toBe("76");
  expect(formatRadialGaugeValue(1234.5)).toBe("1,234.5");
  expect(formatRadialGaugeValue(0.5, (v) => `${v}%`)).toBe("0.5%");
  expect(formatRadialGaugeValue(76, undefined, "zh")).toBe("76");
  expect(formatRadialGaugeBound(0)).toBe("0");
  expect(formatRadialGaugeBound(100)).toBe("100");
  expect(formatRadialGaugeBound(1000)).toBe("1,000");
  expect(formatRadialGaugeBound(1234.5, "zh")).toBe("1,234.5");

  // Copy and accessible names.
  expect(resolveRadialGaugeCopy("en")).toEqual({
    fullAriaLabel: "Radial gauge",
    semiAriaLabel: "Semi-circular radial gauge",
  });
  expect(resolveRadialGaugeCopy("fr")).toEqual(resolveRadialGaugeCopy("en"));
  expect(resolveRadialGaugeCopy("zh")).toEqual({
    fullAriaLabel: "径向仪表盘",
    semiAriaLabel: "半圆径向仪表盘",
  });
  expect(resolveRadialGaugeCopy("zh-CN")).toEqual(resolveRadialGaugeCopy("zh"));
  expect(resolveRadialGaugeAriaLabel("semi", undefined, undefined, "en")).toBe(
    "Semi-circular radial gauge"
  );
  expect(resolveRadialGaugeAriaLabel("full", undefined, undefined, "en")).toBe("Radial gauge");
  expect(resolveRadialGaugeAriaLabel("semi", undefined, undefined, "zh")).toBe("半圆径向仪表盘");
  expect(resolveRadialGaugeAriaLabel("full", undefined, undefined, "zh")).toBe("径向仪表盘");
  expect(resolveRadialGaugeAriaLabel("semi", undefined, "CPU", "en")).toBe("CPU");
  expect(resolveRadialGaugeAriaLabel("semi", "Battery level", "Battery", "en")).toBe(
    "Battery level"
  );
  expect(resolveRadialGaugeAriaLabel("semi", "", "Battery", "en")).toBe("Battery");

  // Look: semi with thresholds, label, sublabel and formatter.
  const look = radialGaugeLook({
    value: () => 76,
    label: () => "Cluster CPU",
    sublabel: () => "target 70",
    valueFormatter: () => (v: number) => `${Math.round(v)}%`,
    thresholds: () => CPU_THRESHOLDS,
    locale: () => "en",
  });
  expect(look.variant()).toBe("semi");
  expect(look.size()).toBe(180);
  expect(look.thickness()).toBe(14);
  expect(look.showBounds()).toBe(true);
  expect(look.clamped()).toBe(76);
  expect(near(look.ratio(), 0.76)).toBe(true);
  expect(look.geometry()).toMatchObject({ variant: "semi", height: 115, radius: 79 });
  expect(look.colorRef()).toBe("var(--tone-warning)");
  expect(look.color()).toBe(resolveChartColor(0, "var(--tone-warning)"));
  expect(look.valueText()).toBe("76%");
  expect(look.boundsText()).toEqual({ min: "0", max: "100" });
  expect(look.ariaLabel()).toBe("Cluster CPU");
  expect(look.rootStyle()).toMatchObject({ width: 180, height: 115, position: "relative" });
  expect(look.overlayStyle()).toMatchObject({
    left: 16,
    right: 16,
    bottom: 16,
    alignItems: "center",
  });
  const valueStyle = look.valueStyle();
  expect(valueStyle.fontSize).toBe(25);
  expect(valueStyle.lineHeight).toBe(25);
  expect(valueStyle.fontWeight).toBe(600);
  expect(near(valueStyle.letterSpacing as number, -0.625)).toBe(true);
  expect(valueStyle.color).toBe("#09090bff");
  expect(valueStyle.fontVariant).toEqual(["tabular-nums"]);
  const labelStyle = look.labelStyle();
  expect(labelStyle.marginTop).toBe(4);
  expect(labelStyle.fontSize).toBe(13);
  expect(labelStyle.lineHeight).toBe(20);
  expect(labelStyle.fontWeight).toBe(500);
  expect(labelStyle.color).toBe("#323236ff");
  const sublabelStyle = look.sublabelStyle();
  expect(sublabelStyle.marginTop).toBe(2);
  expect(sublabelStyle.fontWeight).toBe(400);
  expect(sublabelStyle.color).toBe("#4c4c52ff");
  expect(look.trackColor()).toBe("#09090b0b");

  // Look: full ring without bounds — centered overlay, faint sublabel, 6pt label margin.
  const fullLook = radialGaugeLook({
    value: () => 34,
    variant: () => "full",
    size: () => 140,
    thickness: () => 12,
    label: () => "P95",
    sublabel: () => "ms",
    locale: () => "en",
  });
  expect(fullLook.showBounds()).toBe(false);
  expect(fullLook.geometry()).toMatchObject({ variant: "full", radius: 61, height: 140 });
  expect(fullLook.colorRef()).toBe("chart-1");
  expect(fullLook.color()).toBe(resolveChartColor(0));
  expect(fullLook.valueText()).toBe("34");
  expect(fullLook.ariaLabel()).toBe("P95");
  expect(fullLook.rootStyle()).toMatchObject({ width: 140, height: 140 });
  expect(fullLook.overlayStyle()).toMatchObject({
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
  });
  expect(fullLook.labelStyle().marginTop).toBe(6);
  expect(fullLook.sublabelStyle().color).toBe("#5e5e65ff");

  // Look: semi without bounds lowers the overlay to 4pt and uses compact height.
  const noBoundsLook = radialGaugeLook({
    value: () => 50,
    showBounds: () => false,
    locale: () => "zh",
  });
  expect(noBoundsLook.geometry()).toMatchObject({ variant: "semi", height: 103 });
  expect(noBoundsLook.overlayStyle().bottom).toBe(4);
  expect(noBoundsLook.ariaLabel()).toBe("半圆径向仪表盘");
  expect(noBoundsLook.copy()).toEqual(resolveRadialGaugeCopy("zh"));
});

test("drawRadialGauge paints full and semi arcs, scaling, bounds and skips zero ratios", () => {
  const makeCx = () => {
    const calls: any[] = [];
    const cx: any = {
      strokeStyle: "" as any,
      fillStyle: "" as any,
      lineWidth: 0,
      lineCap: "butt",
      font: "",
      textAlign: "start",
      textBaseline: "alphabetic",
      save() {
        calls.push(["save"]);
      },
      restore() {
        calls.push(["restore"]);
      },
      scale(x: number, y: number) {
        calls.push(["scale", x, y]);
      },
      beginPath() {
        calls.push(["beginPath"]);
      },
      arc(x: number, y: number, r: number, a0: number, a1: number, ccw: boolean) {
        calls.push(["arc", x, y, r, a0, a1, ccw]);
      },
      stroke() {
        calls.push([
          "stroke",
          this.strokeStyle,
          this.lineWidth,
          this.lineCap,
          this.textAlign,
          this.textBaseline,
        ]);
      },
      fillText(text: string, x: number, y: number) {
        calls.push(["fillText", text, x, y, this.font, this.fillStyle, this.textAlign, this.textBaseline]);
      },
    };
    return { cx, calls };
  };

  // Full ring at 2× canvas scale, ratio 0.5.
  {
    const { cx, calls } = makeCx();
    drawRadialGauge(cx, {
      variant: "full",
      size: 180,
      thickness: 14,
      ratio: 0.5,
      color: "#111111",
      trackColor: "#eeeeee",
      showBounds: false,
      width: 360,
      height: 360,
    });
    expect(calls[0]).toEqual(["save"]);
    expect(calls[1]).toEqual(["scale", 2, 2]);
    expect(calls[2]).toEqual(["beginPath"]);
    expect(calls[3]).toEqual(["arc", 90, 90, 80, 0, Math.PI * 2, false]);
    expect(calls[4]).toEqual(["stroke", "#eeeeee", 14, "butt", "start", "alphabetic"]);
    expect(calls[5]).toEqual(["beginPath"]);
    expect(calls[6]).toEqual(["arc", 90, 90, 80, -Math.PI / 2, -Math.PI / 2 + Math.PI, false]);
    expect(calls[7]).toEqual(["stroke", "#111111", 14, "round", "start", "alphabetic"]);
    expect(calls[8]).toEqual(["restore"]);
    expect(calls.length).toBe(9);
  }

  // Full ring ratio 0: track only; ratio 1: full sweep.
  {
    const { cx, calls } = makeCx();
    drawRadialGauge(cx, {
      variant: "full",
      size: 180,
      thickness: 14,
      ratio: 0,
      color: "#111111",
      trackColor: "#eeeeee",
      showBounds: true,
      bounds: { minText: "0", maxText: "100", color: "#999999" },
      width: 180,
      height: 180,
    });
    expect(calls.filter((c) => c[0] === "arc").length).toBe(1);
    expect(calls.filter((c) => c[0] === "fillText").length).toBe(0);
  }
  {
    const { cx, calls } = makeCx();
    drawRadialGauge(cx, {
      variant: "full",
      size: 180,
      thickness: 14,
      ratio: 1,
      color: "#111111",
      trackColor: "#eeeeee",
      showBounds: false,
      width: 180,
      height: 180,
    });
    expect(calls[1]).toEqual(["scale", 1, 1]);
    expect(calls[6]).toEqual(["arc", 90, 90, 80, -Math.PI / 2, (-Math.PI / 2) + Math.PI * 2, false]);
  }

  // Semi arch with bounds: top 180° track, partial value arch, min/max labels.
  {
    const { cx, calls } = makeCx();
    drawRadialGauge(cx, {
      variant: "semi",
      size: 180,
      thickness: 14,
      ratio: 0.75,
      color: "#111111",
      trackColor: "#eeeeee",
      showBounds: true,
      bounds: { minText: "40", maxText: "60", color: "#999999" },
      width: 180,
      height: 115,
    });
    expect(calls[1]).toEqual(["scale", 1, 1]);
    expect(calls[3]).toEqual(["arc", 90, 90, 79, Math.PI, Math.PI * 2, false]);
    expect(calls[4]).toEqual(["stroke", "#eeeeee", 14, "butt", "start", "alphabetic"]);
    expect(calls[6]).toEqual(["arc", 90, 90, 79, Math.PI, Math.PI + Math.PI * 0.75, false]);
    expect(calls[7]).toEqual(["stroke", "#111111", 14, "round", "start", "alphabetic"]);
    expect(calls[8]).toEqual([
      "fillText",
      "40",
      11,
      113,
      "400 12px system-ui",
      "#999999",
      "center",
      "alphabetic",
    ]);
    expect(calls[9]).toEqual([
      "fillText",
      "60",
      169,
      113,
      "400 12px system-ui",
      "#999999",
      "center",
      "alphabetic",
    ]);
    expect(calls[10]).toEqual(["restore"]);
  }

  // Semi without bounds: no labels and compact height; ratio 0 skips the value arc.
  {
    const { cx, calls } = makeCx();
    drawRadialGauge(cx, {
      variant: "semi",
      size: 180,
      thickness: 14,
      ratio: 0,
      color: "#111111",
      trackColor: "#eeeeee",
      showBounds: false,
      bounds: { minText: "0", maxText: "100", color: "#999999" },
      width: 180,
      height: 103,
    });
    expect(calls.filter((c) => c[0] === "arc").length).toBe(1);
    expect(calls.filter((c) => c[0] === "fillText").length).toBe(0);
    // The trim box ends at 103 and bounds are disabled even if bounds text is passed.
    expect(calls[3]).toEqual(["arc", 90, 90, 79, Math.PI, Math.PI * 2, false]);
  }

  // Semi ratio 1 sweeps the full arch.
  {
    const { cx, calls } = makeCx();
    drawRadialGauge(cx, {
      variant: "semi",
      size: 180,
      thickness: 14,
      ratio: 1,
      color: "#111111",
      trackColor: "#eeeeee",
      showBounds: false,
      width: 312,
      height: 206,
    });
    expect(calls[1][0]).toBe("scale");
    expect(closeTo(calls[1][1], 312 / 180, 1e-6)).toBe(true);
    // Without bounds the logical box is 103pt tall.
    expect(closeTo(calls[1][2], 206 / 103, 1e-6)).toBe(true);
    expect(calls[6]).toEqual(["arc", 90, 90, 79, Math.PI, Math.PI * 2, false]);
  }

  // Invalid geometry/canvas draws nothing.
  {
    const { cx, calls } = makeCx();
    drawRadialGauge(cx, {
      variant: "semi",
      size: 180,
      thickness: 14,
      ratio: 0.5,
      color: "#111111",
      trackColor: "#eeeeee",
      showBounds: true,
      width: 0,
      height: 115,
    });
    expect(calls.length).toBe(0);
    drawRadialGauge(cx, {
      variant: "full",
      size: 180,
      thickness: 0,
      ratio: 0.5,
      color: "#111111",
      trackColor: "#eeeeee",
      showBounds: false,
      width: 180,
      height: 180,
    });
    expect(calls.length).toBe(0);
  }

  // look.draw forwards reactive ratio, threshold colour, track and bounds.
  {
    const { cx, calls } = makeCx();
    const look = radialGaugeLook({
      value: () => 76,
      thresholds: () => CPU_THRESHOLDS,
      locale: () => "en",
    });
    look.draw(cx, 180, 115);
    expect(calls[3]).toEqual(["arc", 90, 90, 79, Math.PI, Math.PI * 2, false]);
    expect(calls[4]).toEqual(["stroke", "#09090b0b", 14, "butt", "start", "alphabetic"]);
    expect(calls[6]).toEqual(["arc", 90, 90, 79, Math.PI, Math.PI + Math.PI * 0.76, false]);
    expect(calls[7][0]).toBe("stroke");
    expect(calls[7][1]).toBe(resolveChartColor(0, "var(--tone-warning)"));
    expect(calls[7][3]).toBe("round");
    expect(calls[8][1]).toBe("0");
    expect(calls[8][4]).toBe("400 12px system-ui");
    expect(calls[8][5]).toBe("#5e5e65ff");
    expect(calls[9][1]).toBe("100");
  }
});

test("ToneRadialGauge renders semi/full gauges, overlays, labels, bounds, aria and empty edges", async () => {
  const app = await open("./entries/radial-gauge.tsx", {
    colorScheme: "light",
    width: 960,
    height: 1500,
    platform: "linux",
  });
  await app.waitFor("id:rg-semi-value", { timeout: 10000 });

  // Semi default: 180×115 root, 180×115 canvas, overlay inset 16 with bottom 16.
  const semiRoot = app.layout("id:rg-semi")!;
  expect(semiRoot.width).toBe(180);
  expect(semiRoot.height).toBe(115);
  const semiCanvas = app.layout("id:rg-semi-canvas")!;
  expect(semiCanvas.width).toBe(180);
  expect(semiCanvas.height).toBe(115);
  const semiOverlay = app.layout("id:rg-semi-overlay")!;
  expect(semiOverlay.width).toBe(148);
  expect(closeTo(semiOverlay.y + semiOverlay.height - semiRoot.y, 115 - 16, 1)).toBe(true);
  expect(app.texts("id:rg-semi-value")).toEqual(["76%"]);
  expect(app.texts("id:rg-semi-label")).toEqual(["Cluster CPU"]);
  expect(app.texts("id:rg-semi-sublabel")).toEqual(["target 70"]);
  const semiValueSpan = app.spanStyle("id:rg-semi-value >> text:76%")!;
  expect(semiValueSpan.fontSize).toBe(25);
  expect(semiValueSpan.fontWeight).toBe(600);
  expect(semiValueSpan.color).toBe("#09090bff");
  expect(app.spanStyle("id:rg-semi-label >> text:Cluster CPU")!.fontSize).toBe(13);
  expect(app.spanStyle("id:rg-semi-label >> text:Cluster CPU")!.fontWeight).toBe(500);
  expect(app.spanStyle("id:rg-semi-label >> text:Cluster CPU")!.color).toBe("#323236ff");
  expect(app.spanStyle("id:rg-semi-sublabel >> text:target 70")!.color).toBe("#4c4c52ff");

  // Accessibility: progressbar with label and min/max/now value.
  const semiAcc = app.accessibility("id:rg-semi")!;
  expect(semiAcc.role).toBe("progressbar");
  expect(semiAcc.label).toBe("Cluster CPU");
  expect(semiAcc.value).toBe("76%");
  expect(app.accessibility("id:rg-semi-value")!.name).toBe("76%");

  // Full ring: 140×140 root/canvas, overlay fills the box, no bounds, ms formatter.
  const fullRoot = app.layout("id:rg-full")!;
  expect(fullRoot.width).toBe(140);
  expect(fullRoot.height).toBe(140);
  const fullCanvas = app.layout("id:rg-full-canvas")!;
  expect(fullCanvas.width).toBe(140);
  expect(fullCanvas.height).toBe(140);
  const fullOverlay = app.layout("id:rg-full-overlay")!;
  expect(fullOverlay.width).toBe(140);
  expect(fullOverlay.height).toBe(140);
  expect(app.texts("id:rg-full-value")).toEqual(["34ms"]);
  expect(app.texts("id:rg-full-label")).toEqual(["P95"]);
  expect(app.shows("id:rg-full-sublabel")).toBe(false);
  expect(app.spanStyle("id:rg-full-value >> text:34ms")!.fontSize).toBe(25);
  expect(app.shows("id:rg-full-label")).toBe(true);

  // Custom range min 40 max 60: value 55, overlay still 16pt from bottom with bounds.
  expect(app.layout("id:rg-range")!.height).toBe(115);
  expect(app.texts("id:rg-range-value")).toEqual(["55"]);
  const rangeSpan = app.spanStyle("id:rg-range-value >> text:55")!;
  expect(rangeSpan.fontSize).toBe(25);
  expect(rangeSpan.color).toBe("#09090bff");

  // Clamp high → 100; NaN → min 10.
  expect(app.texts("id:rg-clamp-value")).toEqual(["100"]);
  expect(app.texts("id:rg-nan-value")).toEqual(["10"]);
  expect(app.accessibility("id:rg-clamp")!.value).toBe("100");
  expect(app.accessibility("id:rg-nan")!.value).toBe("10");
  expect(app.accessibility("id:rg-range")!.value).toBe("55");

  // showBounds false: compact 103pt box and overlay bottom 4.
  const noBoundsRoot = app.layout("id:rg-nobounds")!;
  expect(noBoundsRoot.height).toBe(103);
  const noBoundsOverlay = app.layout("id:rg-nobounds-overlay")!;
  expect(closeTo(noBoundsOverlay.y + noBoundsOverlay.height - noBoundsRoot.y, 103 - 4, 1)).toBe(
    true
  );

  // Full with bounds keeps the same size box and overlay; default chart-1 colour.
  expect(app.layout("id:rg-full-bounds")!.width).toBe(120);
  expect(app.layout("id:rg-full-bounds")!.height).toBe(120);
  expect(app.texts("id:rg-full-bounds-value")).toEqual(["25"]);

  // colorVar override gauge: full 120×120 with ariaLabel, no label node.
  expect(app.layout("id:rg-colorvar")!.width).toBe(120);
  expect(app.layout("id:rg-colorvar")!.height).toBe(120);
  expect(app.shows("id:rg-colorvar-label")).toBe(false);
  expect(app.accessibility("id:rg-colorvar")!.label).toBe("Coverage");
  expect(app.texts("id:rg-colorvar-value")).toEqual(["70"]);

  // Thresholds change colour only; formatted values unchanged.
  expect(app.texts("id:rg-thresholds-value")).toEqual(["90"]);
  expect(app.texts("id:rg-edge-value")).toEqual(["65"]);
  expect(app.texts("id:rg-below-value")).toEqual(["5"]);

  // Chinese default aria labels and explicit ariaLabel override.
  expect(app.accessibility("id:rg-zh-semi")!.label).toBe("半圆径向仪表盘");
  expect(app.accessibility("id:rg-zh-full")!.label).toBe("径向仪表盘");
  expect(app.accessibility("id:rg-aria")!.label).toBe("Battery level");
  expect(app.texts("id:rg-aria-label")).toEqual(["Battery"]);
});

test("ToneRadialGauge dark scheme text tokens", async () => {
  const app = await open("./entries/radial-gauge.tsx", {
    colorScheme: "dark",
    width: 960,
    height: 1500,
    platform: "linux",
  });
  await app.waitFor("id:rg-semi-value", { timeout: 10000 });
  expect(app.spanStyle("id:rg-semi-value >> text:76%")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:rg-semi-label >> text:Cluster CPU")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:rg-semi-sublabel >> text:target 70")!.color).toBe("#b4b4baff");
  expect(app.accessibility("id:rg-semi")!.value).toBe("76%");
  expect(app.accessibility("id:rg-zh-semi")!.label).toBe("半圆径向仪表盘");
  expect(app.accessibility("id:rg-zh-full")!.label).toBe("径向仪表盘");
});
