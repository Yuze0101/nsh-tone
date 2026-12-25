import { expect, open, test } from "nsh/test";
import {
  drawSignaturePadStrokes,
  encodeSignaturePadBase64,
  encodeSignaturePadPng,
  encodeSignaturePadPngDataUrl,
  exportSignaturePadPng,
  isSignaturePadCompact,
  normalizeSignaturePadPressure,
  parseSignaturePadColor,
  rasterizeSignaturePadStrokes,
  resolveSignaturePadCanvasLabel,
  resolveSignaturePadClearLabel,
  resolveSignaturePadClearText,
  resolveSignaturePadExportScale,
  resolveSignaturePadExportSize,
  resolveSignaturePadHeight,
  resolveSignaturePadHint,
  resolveSignaturePadPlaceholder,
  resolveSignaturePadStatus,
  resolveSignaturePadStrokeWidth,
  resolveSignaturePadUndoLabel,
  resolveSignaturePadUndoText,
  shouldAppendSignaturePadPoint,
  SIGNATURE_PAD_ACTION_GAP,
  SIGNATURE_PAD_ACTION_HEIGHT,
  SIGNATURE_PAD_ACTION_HEIGHT_TOUCH,
  SIGNATURE_PAD_ACTION_ICON_SIZE,
  SIGNATURE_PAD_ACTION_PAD_X,
  SIGNATURE_PAD_BASELINE_BOTTOM,
  SIGNATURE_PAD_BASELINE_BOTTOM_COMPACT,
  SIGNATURE_PAD_BASELINE_INSET,
  SIGNATURE_PAD_COMPACT_HEIGHT,
  SIGNATURE_PAD_DEFAULT_HEIGHT,
  SIGNATURE_PAD_DEFAULT_PRESSURE,
  SIGNATURE_PAD_DEFAULT_STROKE_WIDTH,
  SIGNATURE_PAD_DISABLED_OPACITY,
  SIGNATURE_PAD_DOT_RADIUS_RATIO,
  SIGNATURE_PAD_FOOTER_PAD_X,
  SIGNATURE_PAD_FOOTER_PAD_Y,
  SIGNATURE_PAD_GUIDE_BOTTOM,
  SIGNATURE_PAD_GUIDE_BOTTOM_COMPACT,
  SIGNATURE_PAD_HINT_MIN_WIDTH,
  SIGNATURE_PAD_MAX_PIXEL_RATIO,
  SIGNATURE_PAD_MAX_WEIGHT,
  SIGNATURE_PAD_MIN_POINT_DISTANCE,
  SIGNATURE_PAD_MIN_WEIGHT,
  SIGNATURE_PAD_PRESSURE_BASE,
  SIGNATURE_PAD_PRESSURE_SCALE,
  SIGNATURE_PAD_STATUS_ICON_SIZE,
  signaturePadPressureWeight,
  signaturePadStrokeOps,
} from "nsh-tone";

async function boot(colorScheme: "light" | "dark" = "light", width = 1000, height = 900) {
  const app = await open("./entries/signature-pad.tsx", {
    colorScheme,
    width,
    height,
    platform: "linux",
  });
  await app.waitFor("text:SignaturePad fixtures", { timeout: 3000 });
  return app;
}

function span(app: any, scope: string, text: string) {
  return app.spanStyle(`${scope} >> text:${text} >> nth=0`);
}

function logText(app: any): string {
  return app.texts("id:sp-log")[0] ?? "";
}

function logEntries(app: any): string[] {
  const text = logText(app);
  return text === "none" ? [] : text.split("|");
}

function decodeBase64(text: string): Uint8Array {
  const bin = atob(text);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

/** Decodes the stored-block PNG our JS fallback emits: raw RGBA scanlines. */
function decodeStoredPng(bytes: Uint8Array): { width: number; height: number; raw: Uint8Array } {
  const readU32 = (at: number) =>
    ((bytes[at]! << 24) | (bytes[at + 1]! << 16) | (bytes[at + 2]! << 8) | bytes[at + 3]!) >>> 0;
  const width = readU32(16);
  const height = readU32(20);
  let off = 8;
  let idat: Uint8Array | null = null;
  while (off + 8 <= bytes.length) {
    const len = readU32(off);
    const type = String.fromCharCode(bytes[off + 4]!, bytes[off + 5]!, bytes[off + 6]!, bytes[off + 7]!);
    if (type === "IDAT") idat = bytes.slice(off + 8, off + 8 + len);
    off += 12 + len;
  }
  if (!idat || idat[0] !== 0x78) throw new Error("expected stored-block zlib fallback PNG");
  let p = 2;
  const chunks: Uint8Array[] = [];
  for (;;) {
    const final = idat[p]! & 1;
    const len = idat[p + 1]! | (idat[p + 2]! << 8);
    chunks.push(idat.slice(p + 5, p + 5 + len));
    p += 5 + len;
    if (final) break;
  }
  const raw = new Uint8Array(chunks.reduce((sum, c) => sum + c.length, 0));
  let o = 0;
  for (const c of chunks) {
    raw.set(c, o);
    o += c.length;
  }
  return { width, height, raw };
}

test("Signature pad helpers: constants, stroke geometry, pressure, locale copy, colour parsing, raster and PNG", async () => {
  expect(SIGNATURE_PAD_DEFAULT_HEIGHT).toBe(176);
  expect(SIGNATURE_PAD_DEFAULT_STROKE_WIDTH).toBe(2.2);
  expect(SIGNATURE_PAD_COMPACT_HEIGHT).toBe(110);
  expect(SIGNATURE_PAD_MIN_POINT_DISTANCE).toBe(1.2);
  expect(SIGNATURE_PAD_DEFAULT_PRESSURE).toBe(0.5);
  expect(SIGNATURE_PAD_PRESSURE_BASE).toBe(0.75);
  expect(SIGNATURE_PAD_PRESSURE_SCALE).toBe(0.65);
  expect(SIGNATURE_PAD_MIN_WEIGHT).toBe(0.65);
  expect(SIGNATURE_PAD_MAX_WEIGHT).toBe(1.45);
  expect(SIGNATURE_PAD_DOT_RADIUS_RATIO).toBe(0.55);
  expect(SIGNATURE_PAD_MAX_PIXEL_RATIO).toBe(3);
  expect(SIGNATURE_PAD_BASELINE_INSET).toBe(20);
  expect(SIGNATURE_PAD_BASELINE_BOTTOM).toBe(32);
  expect(SIGNATURE_PAD_BASELINE_BOTTOM_COMPACT).toBe(16);
  expect(SIGNATURE_PAD_GUIDE_BOTTOM).toBe(16);
  expect(SIGNATURE_PAD_GUIDE_BOTTOM_COMPACT).toBe(8);
  expect(SIGNATURE_PAD_FOOTER_PAD_X).toBe(12);
  expect(SIGNATURE_PAD_FOOTER_PAD_Y).toBe(6);
  expect(SIGNATURE_PAD_ACTION_HEIGHT).toBe(28);
  expect(SIGNATURE_PAD_ACTION_HEIGHT_TOUCH).toBe(40);
  expect(SIGNATURE_PAD_ACTION_PAD_X).toBe(8);
  expect(SIGNATURE_PAD_ACTION_GAP).toBe(4);
  expect(SIGNATURE_PAD_ACTION_ICON_SIZE).toBe(13);
  expect(SIGNATURE_PAD_STATUS_ICON_SIZE).toBe(13);
  expect(SIGNATURE_PAD_DISABLED_OPACITY).toBe(0.45);
  expect(SIGNATURE_PAD_HINT_MIN_WIDTH).toBe(320);

  expect(resolveSignaturePadHeight(200)).toBe(200);
  expect(resolveSignaturePadHeight(96)).toBe(96);
  expect(resolveSignaturePadHeight(undefined)).toBe(176);
  expect(resolveSignaturePadHeight(0)).toBe(176);
  expect(resolveSignaturePadHeight(-5)).toBe(176);
  expect(resolveSignaturePadHeight(Number.NaN)).toBe(176);
  expect(resolveSignaturePadStrokeWidth(3)).toBe(3);
  expect(resolveSignaturePadStrokeWidth(undefined)).toBe(2.2);
  expect(resolveSignaturePadStrokeWidth(0)).toBe(2.2);
  expect(resolveSignaturePadStrokeWidth(-1)).toBe(2.2);
  expect(isSignaturePadCompact(96)).toBe(true);
  expect(isSignaturePadCompact(109.9)).toBe(true);
  expect(isSignaturePadCompact(110)).toBe(false);
  expect(isSignaturePadCompact(undefined)).toBe(false);

  expect(normalizeSignaturePadPressure(0.8)).toBe(0.8);
  expect(normalizeSignaturePadPressure(0)).toBe(0.5);
  expect(normalizeSignaturePadPressure(-1)).toBe(0.5);
  expect(normalizeSignaturePadPressure(Number.NaN)).toBe(0.5);
  expect(normalizeSignaturePadPressure(undefined)).toBe(0.5);

  expect(signaturePadPressureWeight(0)).toBeCloseTo(0.75, 8);
  expect(signaturePadPressureWeight(0.5)).toBeCloseTo(1.075, 8);
  expect(signaturePadPressureWeight(1)).toBeCloseTo(1.4, 8);
  expect(signaturePadPressureWeight(2)).toBeCloseTo(1.45, 8);
  expect(signaturePadPressureWeight(-1)).toBeCloseTo(0.65, 8);

  expect(shouldAppendSignaturePadPoint(undefined, { x: 1, y: 1 })).toBe(true);
  expect(shouldAppendSignaturePadPoint({ x: 0, y: 0 }, { x: 1.2, y: 0 })).toBe(true);
  expect(shouldAppendSignaturePadPoint({ x: 0, y: 0 }, { x: 1.19, y: 0 })).toBe(false);
  expect(shouldAppendSignaturePadPoint({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(true);

  // Stroke ops: single point dot, two-point curve, three-point smoothed chain with pressure weights.
  expect(signaturePadStrokeOps([], 2)).toEqual([]);
  const dot = signaturePadStrokeOps([{ x: 5, y: 6, pressure: 0.5 }], 2);
  expect(dot).toEqual([{ kind: "dot", x: 5, y: 6, radius: 1.1 }]);
  const defaultDot = signaturePadStrokeOps([{ x: 5, y: 6, pressure: 0.5 }])[0];
  expect(defaultDot).toMatchObject({ kind: "dot", x: 5, y: 6 });
  expect((defaultDot as any).radius).toBeCloseTo(1.21, 10);
  const two = signaturePadStrokeOps(
    [
      { x: 0, y: 0, pressure: 0.5 },
      { x: 10, y: 0, pressure: 0.5 },
    ],
    2
  );
  expect(two.length).toBe(1);
  expect(two[0]).toMatchObject({
    kind: "curve",
    fromX: 0,
    fromY: 0,
    controlX: 0,
    controlY: 0,
    toX: 10,
    toY: 0,
  });
  expect((two[0] as any).lineWidth).toBeCloseTo(2 * 1.075, 8);
  const chain = signaturePadStrokeOps(
    [
      { x: 0, y: 0, pressure: 0.5 },
      { x: 10, y: 10, pressure: 0.5 },
      { x: 20, y: 0, pressure: 1 },
    ],
    3
  );
  expect(chain.length).toBe(2);
  expect(chain[0]).toMatchObject({
    kind: "curve",
    fromX: 0,
    fromY: 0,
    controlX: 0,
    controlY: 0,
    toX: 5,
    toY: 5,
  });
  expect((chain[0] as any).lineWidth).toBeCloseTo(3 * 1.075, 8);
  expect(chain[1]).toMatchObject({
    kind: "curve",
    fromX: 5,
    fromY: 5,
    controlX: 10,
    controlY: 10,
    toX: 20,
    toY: 0,
  });
  expect((chain[1] as any).lineWidth).toBeCloseTo(3 * 1.4, 8);

  // Draw mock: clear, round caps/joins, dot fill and curve stroke.
  const calls: any[] = [];
  const cx: any = {
    lineCap: "",
    lineJoin: "",
    strokeStyle: "",
    fillStyle: "",
    lineWidth: 0,
    clearRect: (...a: any[]) => calls.push(["clearRect", ...a]),
    beginPath: () => calls.push(["beginPath"]),
    arc: (...a: any[]) => calls.push(["arc", ...a]),
    fill: () => calls.push(["fill"]),
    moveTo: (...a: any[]) => calls.push(["moveTo", ...a]),
    quadraticCurveTo: (...a: any[]) => calls.push(["quadraticCurveTo", ...a]),
    stroke: () => calls.push(["stroke", cx.lineWidth]),
  };
  drawSignaturePadStrokes(
    cx,
    [
      [{ x: 5, y: 6, pressure: 0.5 }],
      [
        { x: 0, y: 0, pressure: 0.5 },
        { x: 10, y: 0, pressure: 0.5 },
      ],
    ],
    100,
    50,
    2,
    "ink-token"
  );
  expect(calls[0]).toEqual(["clearRect", 0, 0, 100, 50]);
  expect(cx.lineCap).toBe("round");
  expect(cx.lineJoin).toBe("round");
  expect(cx.strokeStyle).toBe("ink-token");
  expect(cx.fillStyle).toBe("ink-token");
  expect(calls).toContainEqual(["arc", 5, 6, 1.1, 0, Math.PI * 2]);
  expect(calls).toContainEqual(["quadraticCurveTo", 0, 0, 10, 0]);
  expect(calls.some((c) => c[0] === "stroke" && Math.abs(c[1] - 2.15) < 1e-9)).toBe(true);

  // Export scale and size.
  expect(resolveSignaturePadExportScale(undefined)).toBe(1);
  expect(resolveSignaturePadExportScale(0)).toBe(1);
  expect(resolveSignaturePadExportScale(-2)).toBe(1);
  expect(resolveSignaturePadExportScale(Number.NaN)).toBe(1);
  expect(resolveSignaturePadExportScale(1.5)).toBe(1.5);
  expect(resolveSignaturePadExportScale(3)).toBe(3);
  expect(resolveSignaturePadExportScale(5)).toBe(3);
  expect(resolveSignaturePadExportSize(400, 176, 1)).toEqual({ width: 400, height: 176, scale: 1 });
  expect(resolveSignaturePadExportSize(400, 176, 2)).toEqual({ width: 800, height: 352, scale: 2 });
  expect(resolveSignaturePadExportSize(400, 176, 1.5)).toEqual({ width: 600, height: 264, scale: 1.5 });
  expect(resolveSignaturePadExportSize(100.4, 50.6, 1)).toEqual({ width: 100, height: 51, scale: 1 });
  expect(resolveSignaturePadExportSize(10, 10, 0.25)).toEqual({ width: 10, height: 10, scale: 1 });

  // Locale copy.
  expect(resolveSignaturePadPlaceholder("en")).toBe("Sign here");
  expect(resolveSignaturePadPlaceholder("zh-CN")).toBe("在此手写签名");
  expect(resolveSignaturePadPlaceholder("zh-TW", "Custom")).toBe("Custom");
  expect(resolveSignaturePadPlaceholder(undefined, "")).toBe("");
  expect(resolveSignaturePadCanvasLabel("en-US")).toBe("Handwritten signature canvas");
  expect(resolveSignaturePadCanvasLabel("zh")).toBe("手写签名画布");
  expect(resolveSignaturePadHint("en")).toBe("Mouse, touch & stylus");
  expect(resolveSignaturePadHint("zh-CN")).toBe("支持鼠标、触控与压感笔");
  expect(resolveSignaturePadStatus("en", 1)).toBe("Signed · 1 strokes");
  expect(resolveSignaturePadStatus("en", 3)).toBe("Signed · 3 strokes");
  expect(resolveSignaturePadStatus("zh-CN", 2)).toBe("已签名 · 2 笔");
  expect(resolveSignaturePadStatus("en", -4)).toBe("Signed · 0 strokes");
  expect(resolveSignaturePadStatus("en", Number.NaN)).toBe("Signed · 0 strokes");
  expect(resolveSignaturePadUndoLabel("en")).toBe("Undo last stroke");
  expect(resolveSignaturePadUndoLabel("zh-CN")).toBe("撤销上一笔");
  expect(resolveSignaturePadClearLabel("en")).toBe("Clear signature");
  expect(resolveSignaturePadClearLabel("zh-CN")).toBe("清空签名");
  expect(resolveSignaturePadUndoText("en")).toBe("Undo");
  expect(resolveSignaturePadUndoText("zh-CN")).toBe("撤销");
  expect(resolveSignaturePadClearText("en")).toBe("Clear");
  expect(resolveSignaturePadClearText("zh-CN")).toBe("清空");

  // Colour parsing.
  expect(parseSignaturePadColor("#abc")).toEqual({ r: 170, g: 187, b: 204, a: 1 });
  expect(parseSignaturePadColor("#abcd")).toEqual({ r: 170, g: 187, b: 204, a: 0xdd / 255 });
  expect(parseSignaturePadColor("#11223344")).toEqual({ r: 17, g: 34, b: 51, a: 0x44 / 255 });
  expect(parseSignaturePadColor("#112233")).toEqual({ r: 17, g: 34, b: 51, a: 1 });
  expect(parseSignaturePadColor("rgb(255, 0, 128)")).toEqual({ r: 255, g: 0, b: 128, a: 1 });
  expect(parseSignaturePadColor("rgba(10, 20, 30, 0.5)")).toEqual({ r: 10, g: 20, b: 30, a: 0.5 });
  const spaced = parseSignaturePadColor("rgb(10 20 30 / 50%)");
  expect(spaced.r).toBe(10);
  expect(spaced.g).toBe(20);
  expect(spaced.b).toBe(30);
  expect(spaced.a).toBeCloseTo(0.5, 8);
  expect(parseSignaturePadColor("var(--tone-ink)", "#ffffff")).toEqual({ r: 255, g: 255, b: 255, a: 1 });
  expect(parseSignaturePadColor("not-a-color", "also-bad")).toEqual({ r: 0, g: 0, b: 0, a: 1 });

  // Rasteriser: dot coverage, transparent background, custom ink, scale.
  const dotRaster = rasterizeSignaturePadStrokes(
    [[{ x: 10, y: 10, pressure: 0.5 }]],
    20,
    20,
    4,
    "rgba(255, 0, 0, 0.5)",
    1,
    "#000000"
  );
  expect(dotRaster.width).toBe(20);
  expect(dotRaster.height).toBe(20);
  const px = (x: number, y: number) => {
    const o = (y * 20 + x) * 4;
    return [dotRaster.rgba[o], dotRaster.rgba[o + 1], dotRaster.rgba[o + 2], dotRaster.rgba[o + 3]];
  };
  expect(px(10, 10)).toEqual([255, 0, 0, 128]);
  expect(px(0, 0)).toEqual([0, 0, 0, 0]);
  expect(px(19, 19)).toEqual([0, 0, 0, 0]);
  const scaled = rasterizeSignaturePadStrokes(
    [[{ x: 5, y: 5, pressure: 0.5 }]],
    10,
    10,
    4,
    "#336699",
    2
  );
  expect(scaled.width).toBe(20);
  expect(scaled.height).toBe(20);
  const centerO = (10 * 20 + 10) * 4;
  expect(scaled.rgba[centerO]).toBe(0x33);
  expect(scaled.rgba[centerO + 1]).toBe(0x66);
  expect(scaled.rgba[centerO + 2]).toBe(0x99);
  expect(scaled.rgba[centerO + 3]).toBe(255);
  // A curved multi-point stroke paints interior pixels but leaves corners transparent.
  const curve = rasterizeSignaturePadStrokes(
    [
      [
        { x: 2, y: 5, pressure: 0.5 },
        { x: 5, y: 2, pressure: 1 },
        { x: 8, y: 5, pressure: 0.5 },
      ],
    ],
    10,
    10,
    2,
    "#000000",
    1
  );
  let painted = 0;
  for (let i = 3; i < curve.rgba.length; i += 4) if (curve.rgba[i]! > 0) painted += 1;
  expect(painted).toBeGreaterThan(20);
  expect(curve.rgba[(9 * 10 + 0) * 4 + 3]).toBe(0);
  expect(curve.rgba[(9 * 10 + 9) * 4 + 3]).toBe(0);

  // PNG encoding: signature, IHDR, IDAT, IEND (with known IEND CRC AE426082).
  const rgba = new Uint8Array([255, 0, 0, 255, 0, 255, 0, 128, 0, 0, 255, 0, 255, 255, 255, 255]);
  const png = encodeSignaturePadPng(2, 2, rgba);
  expect(Array.from(png.slice(0, 8))).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  expect(Array.from(png.slice(8, 16))).toEqual([0, 0, 0, 13, 73, 72, 68, 82]);
  expect(Array.from(png.slice(16, 24))).toEqual([0, 0, 0, 2, 0, 0, 0, 2]);
  expect(Array.from(png.slice(24, 29))).toEqual([8, 6, 0, 0, 0]);
  const tail = Array.from(png.slice(png.length - 12));
  expect(tail).toEqual([0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130]);
  expect(Array.from(png.slice(33 + 8, 33 + 10))).toEqual([0x78, 0x01]);
  const decoded = decodeStoredPng(png);
  expect(decoded.width).toBe(2);
  expect(decoded.height).toBe(2);
  expect(Array.from(decoded.raw.slice(0, 5))).toEqual([0, 255, 0, 0, 255]);
  expect(Array.from(decoded.raw.slice(9, 14))).toEqual([0, 0, 0, 255, 0]);
  expect(Array.from(decoded.raw.slice(14, 18))).toEqual([255, 255, 255, 255]);
  expect(encodeSignaturePadPng(1, 1, new Uint8Array([1, 2, 3, 4])).length).toBeGreaterThan(40);
  let threw = false;
  try {
    encodeSignaturePadPng(2, 2, new Uint8Array(3));
  } catch {
    threw = true;
  }
  expect(threw).toBe(true);

  // Base64 and data URL.
  expect(encodeSignaturePadBase64(new Uint8Array(0))).toBe("");
  expect(encodeSignaturePadBase64(new Uint8Array([0]))).toBe("AA==");
  expect(encodeSignaturePadBase64(new Uint8Array([0, 0]))).toBe("AAA=");
  expect(encodeSignaturePadBase64(new Uint8Array([72, 101, 108, 108, 111]))).toBe("SGVsbG8=");
  expect(encodeSignaturePadBase64(new Uint8Array([255, 255, 255]))).toBe("////");
  expect(encodeSignaturePadBase64(new Uint8Array([102, 111, 111, 98, 97, 114]))).toBe("Zm9vYmFy");
  const dataUrl = encodeSignaturePadPngDataUrl(2, 2, rgba);
  expect(dataUrl.startsWith("data:image/png;base64,")).toBe(true);
  expect(decodeBase64(dataUrl.slice("data:image/png;base64,".length))[0]).toBe(137);

  // Async export falls back to the JS raster/PNG path on headless, keeping ink colour and scale.
  const exported = await exportSignaturePadPng({
    strokes: [[{ x: 5, y: 5, pressure: 0.5 }]],
    width: 10,
    height: 10,
    strokeWidth: 2,
    inkColor: "#336699",
    fallbackInkColor: "#000000",
    scale: 2,
  });
  expect(exported).not.toBeNull();
  expect(exported!.startsWith("data:image/png;base64,")).toBe(true);
  const expBytes = decodeBase64(exported!.slice("data:image/png;base64,".length));
  const expPng = decodeStoredPng(expBytes);
  expect(expPng.width).toBe(20);
  expect(expPng.height).toBe(20);
  let foundInk = false;
  const rowBytes = 1 + expPng.width * 4;
  for (let y = 0; y < expPng.height && !foundInk; y += 1) {
    for (let x = 0; x < expPng.width; x += 1) {
      const o = y * rowBytes + 1 + x * 4;
      if (expPng.raw[o + 3]! > 0 && expPng.raw[o] === 0x33 && expPng.raw[o + 1] === 0x66 && expPng.raw[o + 2] === 0x99) {
        foundInk = true;
        break;
      }
    }
  }
  expect(foundInk).toBe(true);
  expect(await exportSignaturePadPng({ strokes: [], width: 0, height: 10, strokeWidth: 2, inkColor: "#000" })).toBeNull();
});

test("ToneSignaturePad renders the field surface, stage, baseline, guide, footer and accessible controls", async () => {
  const app = await boot();
  const main = app.layout("id:sp-main")!;
  expect(main).not.toBeNull();
  expect(main.width).toBe(400);
  expect(main.height).toBeGreaterThanOrEqual(215);
  expect(main.height).toBeLessThanOrEqual(222);
  const canvas = app.layout("id:sp-main-canvas")!;
  expect(canvas).not.toBeNull();
  expect(canvas.height).toBe(176);
  expect(canvas.width).toBeGreaterThan(390);
  expect(canvas.width).toBeLessThanOrEqual(400);

  // Light field surface tokens: input well + control edge.
  const rootStyle = app.viewStyle("id:sp-main")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.borderColors?.[0]).toBe("#8c8c91ff");
  expect(rootStyle.cornerRadii).toEqual([16, 16, 16, 16]);

  // Baseline sits 20pt in from both sides and 32pt above the canvas bottom (compact: 16pt).
  const baseline = app.layout("id:sp-main-baseline")!;
  expect(baseline).not.toBeNull();
  expect(baseline.x - canvas.x).toBeCloseTo(20, 0);
  expect(baseline.y + baseline.height).toBeCloseTo(canvas.y + canvas.height - 32, 0);
  expect(baseline.width).toBeCloseTo(canvas.width - 40, 0);
  const compactCanvas = app.layout("id:sp-compact-canvas")!;
  expect(compactCanvas.height).toBe(96);
  const compactBaseline = app.layout("id:sp-compact-baseline")!;
  expect(compactBaseline.y + compactBaseline.height).toBeCloseTo(
    compactCanvas.y + compactCanvas.height - 16,
    0
  );
  // showBaseline=false hides the rule.
  expect(app.layout("id:sp-nobase-baseline")).toBeNull();
  expect(app.layout("id:sp-nobase-guide")).not.toBeNull();

  // Guide copy, centered, caption 14pt faint; custom placeholder; zh default.
  expect(app.texts("id:sp-main-placeholder")[0]).toBe("Sign here");
  const placeholder = app.layout("id:sp-main-placeholder")!;
  expect(placeholder.x + placeholder.width / 2).toBeCloseTo(canvas.x + canvas.width / 2, 0);
  expect(placeholder.y).toBeLessThan(canvas.y + canvas.height / 2);
  expect(span(app, "id:sp-main-placeholder", "Sign here").fontSize).toBe(14);
  expect(span(app, "id:sp-main-placeholder", "Sign here").color).toBe("#64646bff");
  expect(app.texts("id:sp-compact-placeholder")[0]).toBe("Compact sign");
  expect(app.texts("id:sp-zh-placeholder")[0]).toBe("在此手写签名");
  expect(app.texts("id:sp-nobase-placeholder")[0]).toBe("Sign on paper");

  // Footer: hint before the first stroke, 12pt muted; action buttons 28pt on desktop pointer.
  expect(app.texts("id:sp-main-hint")[0]).toBe("Mouse, touch & stylus");
  expect(span(app, "id:sp-main-hint", "Mouse, touch & stylus").fontSize).toBe(12);
  expect(span(app, "id:sp-main-hint", "Mouse, touch & stylus").color).toBe("#505056ff");
  expect(app.layout("id:sp-main-status-icon")).toBeNull();
  expect(app.layout("id:sp-main-status-text")).toBeNull();
  const undo = app.layout("id:sp-main-undo")!;
  expect(undo.width).toBeGreaterThan(20);
  expect(undo.height).toBe(28);
  expect(app.layout("id:sp-main-clear")!.height).toBe(28);
  expect(app.texts("id:sp-main-undo-text")[0]).toBe("Undo");
  expect(app.texts("id:sp-main-clear-text")[0]).toBe("Clear");
  expect(span(app, "id:sp-main-undo-text", "Undo").fontSize).toBe(12);
  expect(app.layout("id:sp-main-undo-glyph")).toMatchObject({ width: 13, height: 13 });
  expect(app.layout("id:sp-main-clear-glyph")).toMatchObject({ width: 13, height: 13 });
  expect(app.viewStyle("id:sp-main-undo")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.viewStyle("id:sp-main-clear")!.opacity).toBeCloseTo(0.45, 2);

  // zh copy: buttons/names; the 276pt card hides the hint below Tone's 320pt container threshold.
  expect(app.layout("id:sp-zh-hint")).toBeNull();
  expect(app.layout("id:sp-compact-hint")).toBeNull();
  expect(app.texts("id:sp-zh-undo-text")[0]).toBe("撤销");
  expect(app.texts("id:sp-zh-clear-text")[0]).toBe("清空");
  expect(app.accessibility("id:sp-zh-undo")!.label).toBe("撤销上一笔");
  expect(app.accessibility("id:sp-zh-clear")!.label).toBe("清空签名");

  // Accessibility roles/names/states.
  const canvasA11y = app.accessibility("id:sp-main-canvas")!;
  expect(canvasA11y.role).toBe("image");
  expect(canvasA11y.label).toBe("Signature");
  expect(canvasA11y.description).toBeUndefined();
  expect(app.accessibility("id:sp-zh-canvas")!.label).toBe("中文签名");
  const undoA11y = app.accessibility("id:sp-main-undo")!;
  expect(undoA11y.role).toBe("button");
  expect(undoA11y.label).toBe("Undo last stroke");
  expect(undoA11y.disabled).toBe(true);
  const clearA11y = app.accessibility("id:sp-main-clear")!;
  expect(clearA11y.role).toBe("button");
  expect(clearA11y.label).toBe("Clear signature");
  expect(clearA11y.disabled).toBe(true);
  let rejected = false;
  try {
    await app.press("id:sp-main-undo");
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);
  rejected = false;
  try {
    await app.press("id:sp-main-clear");
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);

  // Disabled vs readOnly vs invalid vs the field description.
  expect(app.viewStyle("id:sp-disabled")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.viewStyle("id:sp-readonly")!.opacity).toBe(1);
  expect(app.accessibility("id:sp-disabled-undo")!.disabled).toBe(true);
  expect(app.accessibility("id:sp-readonly-clear")!.disabled).toBe(true);
  expect(app.viewStyle("id:sp-invalid")!.borderColors?.[0]).toBe("#ce2d32ff");
  await app.waitFor("id:sp-invalid-error");
  expect(app.texts("id:sp-invalid-error-text")[0]).toBe("Signature is required");
  expect(app.accessibility("id:sp-invalid-error")!.role).toBe("alert");
  expect(app.accessibility("id:sp-invalid-canvas")!.description).toBe("Signature is required");
  await app.waitFor("id:sp-form-err-pad-error");
  expect(app.texts("id:sp-form-err-pad-error-text")[0]).toBe("Sign the waiver");
  expect(app.viewStyle("id:sp-form-err-pad")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.accessibility("id:sp-form-err-pad-canvas")!.description).toBe("Sign the waiver");
  expect(app.accessibility("id:sp-field-pad-canvas")!.label).toBe("Handwritten signature canvas");
  expect(app.accessibility("id:sp-field-pad-canvas")!.description).toBe("Draw your signature");
  expect(app.layout("id:sp-field")).not.toBeNull();
  // Layout heights: stage + 40pt footer + 2pt border for normal pads, 96 for compact.
  expect(app.layout("id:sp-compact")!.height).toBeGreaterThanOrEqual(136);
  expect(app.layout("id:sp-compact")!.height).toBeLessThanOrEqual(140);
});

test("ToneSignaturePad draws, exports PNG, undoes, clears, honours states, custom ink and form registration", async () => {
  const app = await boot();
  const canvas = app.layout("id:sp-main-canvas")!;
  const scale = resolveSignaturePadExportScale(1);

  // Draw a drag stroke: status becomes signed, guide hides, controls enable, PNG exported.
  await app.drag("id:sp-main-canvas", { x: 60, y: 20 });
  await app.waitUntil(() => logEntries(app).some((e) => e.startsWith("main:png:")), { timeout: 3000 });
  const firstEntry = logEntries(app).find((e) => e.startsWith("main:"))!;
  expect(firstEntry).toMatch(
    new RegExp(`^main:png:${Math.round(canvas.width * scale)}x176:\\d+:rgb10,10,11$`)
  );
  expect(app.layout("id:sp-main-guide")).toBeNull();
  expect(app.layout("id:sp-main-status-icon")).not.toBeNull();
  expect(app.texts("id:sp-main-status-text")[0]).toBe("Signed · 1 strokes");
  expect(app.accessibility("id:sp-main-undo")!.disabled).toBe(false);
  expect(app.accessibility("id:sp-main-clear")!.disabled).toBe(false);
  expect(app.viewStyle("id:sp-main-undo")!.opacity).toBe(1);

  // Tap adds a one-point dot stroke.
  await app.touch([
    {
      id: 1,
      actions: [
        { type: "down", target: "id:sp-main-canvas", position: { x: 80, y: 60 } },
        { type: "up" },
      ],
    },
  ]);
  await app.waitUntil(() => logEntries(app).filter((e) => e.startsWith("main:png:")).length === 2, {
    timeout: 3000,
  });
  expect(app.texts("id:sp-main-status-text")[0]).toBe("Signed · 2 strokes");

  // Undo removes the last stroke and re-exports the remainder.
  await app.press("id:sp-main-undo");
  await app.waitUntil(() => logEntries(app).filter((e) => e.startsWith("main:png:")).length === 3, {
    timeout: 3000,
  });
  expect(app.texts("id:sp-main-status-text")[0]).toBe("Signed · 1 strokes");
  expect(app.layout("id:sp-main-status-icon")).not.toBeNull();

  // Clear removes all strokes, reports null immediately, restores the guide and disables controls.
  await app.press("id:sp-main-clear");
  expect(app.texts("id:sp-main-status-text")[0] ?? "").toBe("");
  expect(app.layout("id:sp-main-guide")).not.toBeNull();
  expect(app.layout("id:sp-main-status-icon")).toBeNull();
  expect(app.texts("id:sp-main-hint")[0]).toBe("Mouse, touch & stylus");
  expect(logEntries(app)[logEntries(app).length - 1]).toBe("main:null");
  expect(app.accessibility("id:sp-main-undo")!.disabled).toBe(true);
  expect(app.accessibility("id:sp-main-clear")!.disabled).toBe(true);
  let rejected = false;
  try {
    await app.press("id:sp-main-undo");
  } catch {
    rejected = true;
  }
  expect(rejected).toBe(true);

  // While a stroke is in progress (before release), the guide and disabled controls stay committed.
  const held = logEntries(app).length;
  await app.dragAndHold("id:sp-main-canvas", { x: 30, y: 10 });
  expect(app.layout("id:sp-main-guide")).not.toBeNull();
  expect(app.accessibility("id:sp-main-undo")!.disabled).toBe(true);
  expect(logEntries(app).length).toBe(held);
  await app.drop();
  await app.waitUntil(() => logEntries(app).some((e) => e.startsWith("main:png:")), { timeout: 3000 });
  expect(app.layout("id:sp-main-guide")).toBeNull();
  expect(app.texts("id:sp-main-status-text")[0]).toBe("Signed · 1 strokes");
  expect(app.accessibility("id:sp-main-undo")!.disabled).toBe(false);

  // Hovering an enabled action warms its hover fill and ink label.
  await app.hover("id:sp-main-undo");
  await app.waitUntil(
    () => span(app, "id:sp-main-undo-text", "Undo").color === "#09090bff",
    { timeout: 1500 }
  );
  await app.press("id:sp-main-clear");
  expect(app.layout("id:sp-main-guide")).not.toBeNull();

  // Compact pad: height 96, custom stroke width still draws and exports 96pt-tall PNG.
  const compactCanvas = app.layout("id:sp-compact-canvas")!;
  await app.drag("id:sp-compact-canvas", { x: 40, y: 10 });
  await app.waitUntil(() => logEntries(app).some((e) => e.startsWith("compact:png:")), { timeout: 3000 });
  expect(logEntries(app).find((e) => e.startsWith("compact:"))).toMatch(
    new RegExp(`^compact:png:${Math.round(compactCanvas.width * scale)}x96:\\d+:rgb10,10,11$`)
  );
  expect(app.texts("id:sp-compact-status-text")[0]).toBe("Signed · 1 strokes");

  // zh pad: localized status, default placeholder hidden, zh button labels already checked.
  const zhCanvas = app.layout("id:sp-zh-canvas")!;
  await app.drag("id:sp-zh-canvas", { x: 30, y: 15 });
  await app.waitUntil(() => logEntries(app).some((e) => e.startsWith("zh:png:")), { timeout: 3000 });
  expect(logEntries(app).find((e) => e.startsWith("zh:"))).toMatch(
    new RegExp(`^zh:png:${Math.round(zhCanvas.width * scale)}x120:\\d+:rgb10,10,11$`)
  );
  expect(app.texts("id:sp-zh-status-text")[0]).toBe("已签名 · 1 笔");
  expect(app.layout("id:sp-zh-guide")).toBeNull();

  // Custom exportInkColor overrides the neutral-950 export ink (and baseline is off).
  const nobaseCanvas = app.layout("id:sp-nobase-canvas")!;
  await app.drag("id:sp-nobase-canvas", { x: 30, y: 10 });
  await app.waitUntil(() => logEntries(app).some((e) => e.startsWith("nobase:png:")), { timeout: 3000 });
  expect(logEntries(app).find((e) => e.startsWith("nobase:"))).toMatch(
    new RegExp(`^nobase:png:${Math.round(nobaseCanvas.width * scale)}x96:\\d+:rgb51,102,153$`)
  );

  // Invalid pad still draws; its error row stays.
  const invalidCanvas = app.layout("id:sp-invalid-canvas")!;
  await app.drag("id:sp-invalid-canvas", { x: 30, y: 10 });
  await app.waitUntil(() => logEntries(app).some((e) => e.startsWith("invalid:png:")), { timeout: 3000 });
  expect(logEntries(app).find((e) => e.startsWith("invalid:"))).toMatch(
    new RegExp(`^invalid:png:${Math.round(invalidCanvas.width * scale)}x120:\\d+:rgb10,10,11$`)
  );
  expect(app.texts("id:sp-invalid-error-text")[0]).toBe("Signature is required");

  // Disabled and readOnly pads ignore drawing; no reports and guides remain.
  const before = logEntries(app).length;
  try {
    await app.drag("id:sp-disabled-canvas", { x: 30, y: 10 });
  } catch {
    // refusing the gesture is acceptable too
  }
  try {
    await app.drag("id:sp-readonly-canvas", { x: 30, y: 10 });
  } catch {
    // refusing the gesture is acceptable too
  }
  await app.wait(120);
  expect(logEntries(app).length).toBe(before);
  expect(logEntries(app).some((e) => e.startsWith("disabled:") || e.startsWith("readonly:"))).toBe(false);
  expect(app.layout("id:sp-disabled-guide")).not.toBeNull();
  expect(app.layout("id:sp-readonly-guide")).not.toBeNull();

  // Form integration: submit before drawing sends empty, after drawing registers the PNG data URL.
  await app.press("id:sp-form-submit");
  expect(logEntries(app)[logEntries(app).length - 1]).toBe("form:empty");
  const formCanvas = app.layout("id:sp-form-pad-canvas")!;
  await app.drag("id:sp-form-pad-canvas", { x: 40, y: 10 });
  await app.waitUntil(() => app.accessibility("id:sp-form-pad-undo")!.disabled === false, {
    timeout: 3000,
  });
  await app.press("id:sp-form-submit");
  await app.waitUntil(() => logEntries(app).some((e) => e.startsWith("form:png:")), { timeout: 3000 });
  expect(logEntries(app).find((e) => e.startsWith("form:png:"))).toMatch(
    new RegExp(`^form:png:${Math.round(formCanvas.width * scale)}x96:\\d+:rgb10,10,11$`)
  );
});

test("ToneSignaturePad follows the dark palette", async () => {
  const app = await boot("dark");
  const root = app.viewStyle("id:sp-main")!;
  expect(root.backgroundColor).toBe("#121213ff");
  expect(root.borderColors?.[0]).toBe("#6d6d73ff");
  expect(app.viewStyle("id:sp-main-footer")!.backgroundColor).toBe("#121213ff");
  expect(span(app, "id:sp-main-placeholder", "Sign here").color).toBe("#94949bff");
  expect(span(app, "id:sp-main-hint", "Mouse, touch & stylus").color).toBe("#b4b4baff");
  expect(span(app, "id:sp-main-undo-text", "Undo").color).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:sp-invalid")!.borderColors?.[0]).toBe("#cb3c41ff");
  expect(span(app, "id:sp-invalid-error-text", "Signature is required").color).toBe("#ff9592ff");
  expect(app.viewStyle("id:sp-disabled")!.opacity).toBeCloseTo(0.45, 2);
  // Export ink stays neutral-950 (print/PDF) even in dark mode.
  await app.drag("id:sp-main-canvas", { x: 30, y: 10 });
  await app.waitUntil(() => logEntries(app).some((e) => e.startsWith("main:png:")), { timeout: 3000 });
  expect(logEntries(app).find((e) => e.startsWith("main:"))).toMatch(/:rgb10,10,11$/);
});
