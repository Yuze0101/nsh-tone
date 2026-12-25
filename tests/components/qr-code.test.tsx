import { expect, open, test } from "nsh/test";
import {
  QR_ALIGN_CENTERS,
  QR_CODE_DEFAULT_ECC,
  QR_CODE_DEFAULT_FILENAME,
  QR_CODE_DEFAULT_QUIET_ZONE,
  QR_CODE_DEFAULT_SIZE,
  QR_CODE_DEFAULT_VALUE,
  QR_CODE_DOWNLOAD_HEIGHT,
  QR_CODE_DOWNLOAD_ICON_SIZE,
  QR_CODE_FRAME_PADDING,
  QR_CODE_LOGO_BOX_MAX,
  QR_CODE_LOGO_BOX_MIN,
  QR_CODE_ROOT_GAP,
  QR_RS_BLOCKS,
  computeFormatBits,
  computeVersionBits,
  drawQrCode,
  encodeQrMatrix,
  getQrMaxBytes,
  gfMul,
  isQrCodeEccLevel,
  isQrCodeFinderCell,
  matchesFinderPenaltyPattern,
  qrCodeCutout,
  qrCodeErrorMessage,
  qrCodeFinders,
  qrCodePalette,
  qrCodeViewBoxSize,
  resolveQrCodeDownloadFilename,
  resolveQrCodeEcc,
  resolveQrCodeExportLabel,
  resolveQrCodeLabel,
  resolveQrCodeLogoBox,
  resolveQrCodeOverflowDetail,
  resolveQrCodeOverflowTitle,
  resolveQrCodeQuietZone,
  resolveQrCodeSize,
  resolveQrCodeStyle,
  resolveQrCodeValue,
  rsComputeEc,
  rsGeneratorPoly,
  scorePenalty,
  serializeQrCodeSvg,
  shouldFlipMask,
} from "nsh-tone";

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/qr-code.tsx", {
    colorScheme,
    width: 780,
    height: 1300,
    platform: "linux",
  });
  await app.waitFor("text:QR code fixtures", { timeout: 3000 });
  return app;
}

function sampleMatrix() {
  const enc = encodeQrMatrix("https://tonenote.example/order/42", "M");
  if (!enc.ok) throw new Error("sample payload should encode");
  return enc;
}

test("qr-code constants, encoder and pure helpers cover capacity, BCH, masks, geometry and labels", () => {
  // Defaults and constants.
  expect(QR_CODE_DEFAULT_VALUE).toBe("https://tonenote.chendahuang.com");
  expect(QR_CODE_DEFAULT_SIZE).toBe(168);
  expect(QR_CODE_DEFAULT_ECC).toBe("M");
  expect(QR_CODE_DEFAULT_QUIET_ZONE).toBe(4);
  expect(QR_CODE_DEFAULT_FILENAME).toBe("tone-qr.svg");
  expect(QR_CODE_DOWNLOAD_HEIGHT).toBe(28);
  expect(QR_CODE_DOWNLOAD_ICON_SIZE).toBe(13);
  expect(QR_CODE_FRAME_PADDING).toBe(12);
  expect(QR_CODE_ROOT_GAP).toBe(10);

  // Capacities: V1 and V10 per ECC level, out-of-range versions.
  expect(getQrMaxBytes(1, "L")).toBe(17);
  expect(getQrMaxBytes(1, "M")).toBe(14);
  expect(getQrMaxBytes(1, "Q")).toBe(11);
  expect(getQrMaxBytes(1, "H")).toBe(7);
  expect(getQrMaxBytes(10, "L")).toBe(271);
  expect(getQrMaxBytes(10, "M")).toBe(213);
  expect(getQrMaxBytes(10, "Q")).toBe(151);
  expect(getQrMaxBytes(10, "H")).toBe(119);
  expect(getQrMaxBytes(0, "M")).toBe(0);
  expect(getQrMaxBytes(11, "M")).toBe(0);
  expect(QR_RS_BLOCKS.M.length).toBe(10);
  expect(QR_RS_BLOCKS.H[9]).toEqual([28, 6, 15, 2, 16]);
  expect(QR_ALIGN_CENTERS[7]).toEqual([6, 22, 38]);
  expect(QR_ALIGN_CENTERS[10]).toEqual([6, 28, 50]);

  // GF(256) arithmetic and Reed–Solomon polynomials.
  expect(gfMul(0, 42)).toBe(0);
  expect(gfMul(42, 0)).toBe(0);
  expect(gfMul(1, 0xab)).toBe(0xab);
  expect(gfMul(2, 0x80)).toBe(0x1d);
  expect(gfMul(0x57, 0x83)).toBe(gfMul(0x83, 0x57));
  expect(gfMul(gfMul(3, 7), 11)).toBe(gfMul(3, gfMul(7, 11)));
  const gen = rsGeneratorPoly(10);
  expect(gen.length).toBe(11);
  expect(gen[0]).toBe(1);
  // A codeword (data + its EC bytes) must divide the generator exactly.
  for (const ec of [7, 10, 13, 17, 26, 28]) {
    const data = new Uint8Array([0x40, 0xd2, 0x75, 0x47, 0x76, 0x17, 0x32, 0x06, 0x27]);
    const parity = rsComputeEc(data, ec);
    expect(parity.length).toBe(ec);
    const codeword = new Uint8Array(data.length + parity.length);
    codeword.set(data);
    codeword.set(parity, data.length);
    const check = rsComputeEc(codeword, ec);
    expect(Array.from(check)).toEqual(Array.from(new Uint8Array(ec)));
  }

  // BCH format bits (ISO table, mask 0) and version info bits (V7–V10).
  expect(computeFormatBits("L", 0)).toBe(0x77c4);
  expect(computeFormatBits("M", 0)).toBe(0x5412);
  expect(computeFormatBits("Q", 0)).toBe(0x355f);
  expect(computeFormatBits("H", 0)).toBe(0x1689);
  const mFormats = Array.from({ length: 8 }, (_, mask) => computeFormatBits("M", mask));
  expect(new Set(mFormats).size).toBe(8);
  for (const bits of mFormats) expect(bits).toBeLessThan(1 << 15);
  expect(computeVersionBits(7)).toBe(0x07c94);
  expect(computeVersionBits(8)).toBe(0x085bc);
  expect(computeVersionBits(9)).toBe(0x09a99);
  expect(computeVersionBits(10)).toBe(0x0a4d3);

  // Mask predicates and penalty helpers.
  expect(shouldFlipMask(0, 0, 0)).toBe(true);
  expect(shouldFlipMask(0, 0, 1)).toBe(false);
  expect(shouldFlipMask(1, 2, 0)).toBe(true);
  expect(shouldFlipMask(1, 1, 0)).toBe(false);
  expect(shouldFlipMask(2, 5, 3)).toBe(true);
  expect(shouldFlipMask(2, 5, 2)).toBe(false);
  expect(shouldFlipMask(3, 2, 1)).toBe(true);
  expect(shouldFlipMask(3, 2, 2)).toBe(false);
  expect(shouldFlipMask(4, 0, 0)).toBe(true);
  expect(shouldFlipMask(4, 0, 3)).toBe(false);
  expect(shouldFlipMask(5, 0, 0)).toBe(true);
  expect(shouldFlipMask(6, 0, 0)).toBe(true);
  expect(shouldFlipMask(7, 1, 4)).toBe(true);
  expect(shouldFlipMask(7, 1, 1)).toBe(false);
  const patternA = [true, false, true, true, true, false, true, false, false, false, false];
  const patternB = [false, false, false, false, true, false, true, true, true, false, true];
  expect(matchesFinderPenaltyPattern(patternA, 0)).toBe(true);
  expect(matchesFinderPenaltyPattern(patternB, 0)).toBe(true);
  expect(matchesFinderPenaltyPattern([false, false, false, false, false, false, false, false, false, false, false], 0)).toBe(false);
  const blank = Array.from({ length: 11 }, () => Array<boolean>(11).fill(false));
  expect(scorePenalty(blank)).toBe(598);

  // Version selection: smallest version whose capacity fits, UTF-8 byte lengths.
  for (const [ecc, v1, v2] of [
    ["L", 17, 18],
    ["M", 14, 15],
    ["Q", 11, 12],
    ["H", 7, 8],
  ] as const) {
    const a = encodeQrMatrix("A".repeat(v1), ecc);
    expect(a.ok).toBe(true);
    if (a.ok) {
      expect(a.version).toBe(1);
      expect(a.ecc).toBe(ecc);
      expect(a.byteLength).toBe(v1);
      expect(a.matrix.length).toBe(21);
    }
    const b = encodeQrMatrix("A".repeat(v2), ecc);
    expect(b.ok).toBe(true);
    if (b.ok) {
      expect(b.version).toBe(2);
      expect(b.matrix.length).toBe(25);
    }
  }
  const cjk4 = encodeQrMatrix("你你你你", "M");
  expect(cjk4.ok && cjk4.version).toBe(1);
  expect(cjk4.ok && cjk4.byteLength).toBe(12);
  const cjk5 = encodeQrMatrix("你你你你你", "M");
  expect(cjk5.ok && cjk5.version).toBe(2);
  const empty = encodeQrMatrix("", "M");
  expect(empty.ok).toBe(true);
  if (empty.ok) {
    expect(empty.byteLength).toBe(String(QR_CODE_DEFAULT_VALUE).length);
    expect(empty.version).toBe(3);
    expect(empty.matrix.length).toBe(29);
  }

  // Overflow never truncates: byte length and V10 capacity per ECC level.
  for (const [ecc, max] of [
    ["L", 271],
    ["M", 213],
    ["Q", 151],
    ["H", 119],
  ] as const) {
    const enc = encodeQrMatrix("x".repeat(max + 1), ecc);
    expect(enc.ok).toBe(false);
    if (!enc.ok) {
      expect(enc.reason).toBe("overflow");
      expect(enc.byteLength).toBe(max + 1);
      expect(enc.maxBytes).toBe(max);
      expect(enc.ecc).toBe(ecc);
    }
  }

  // Matrix structure: finder eyes, separators, timing, dark module.
  const s = sampleMatrix();
  const n = s.matrix.length;
  expect(n).toBe(17 + 4 * s.version);
  expect(qrCodeFinders(n)).toEqual([
    [0, 0],
    [0, n - 7],
    [n - 7, 0],
  ]);
  for (let i = 0; i < 7; i++) {
    expect(s.matrix[0]![i]).toBe(true);
    expect(s.matrix[6]![i]).toBe(true);
    expect(s.matrix[i]![0]).toBe(true);
    expect(s.matrix[i]![6]).toBe(true);
  }
  expect(s.matrix[1]![1]).toBe(false);
  expect(s.matrix[2]![2]).toBe(true);
  expect(s.matrix[3]![4]).toBe(true);
  expect(s.matrix[4]![4]).toBe(true);
  expect(s.matrix[5]![5]).toBe(false);
  expect(s.matrix[7]![7]).toBe(false);
  expect(s.matrix[6]![8]).toBe(true);
  expect(s.matrix[7]![0]).toBe(false);
  expect(s.matrix[8]![6]).toBe(true);
  expect(s.matrix[9]![6]).toBe(false);
  expect(s.matrix[n - 8]![8]).toBe(true);
  expect(isQrCodeFinderCell(0, 6, n)).toBe(true);
  expect(isQrCodeFinderCell(6, 0, n)).toBe(true);
  expect(isQrCodeFinderCell(0, n - 7, n)).toBe(true);
  expect(isQrCodeFinderCell(n - 7, 0, n)).toBe(true);
  expect(isQrCodeFinderCell(7, 7, n)).toBe(false);
  expect(isQrCodeFinderCell(8, 8, n)).toBe(false);
  // Version 7+ carries two 3×6 version blocks; V3 has none reserved there.
  const v7 = encodeQrMatrix("A".repeat(110), "M");
  expect(v7.ok && v7.version).toBe(7);
  if (v7.ok) expect(v7.matrix.length).toBe(45);

  // Prop resolvers and labels.
  expect(resolveQrCodeStyle(undefined)).toBe("rounded");
  expect(resolveQrCodeStyle("dots")).toBe("dots");
  expect(resolveQrCodeStyle("square")).toBe("square");
  expect(resolveQrCodeStyle("nope")).toBe("rounded");
  expect(isQrCodeEccLevel("H")).toBe(true);
  expect(isQrCodeEccLevel("X")).toBe(false);
  expect(resolveQrCodeEcc(undefined, false)).toBe("M");
  expect(resolveQrCodeEcc("L", false)).toBe("L");
  expect(resolveQrCodeEcc("L", true)).toBe("H");
  expect(resolveQrCodeEcc("bad", false)).toBe("M");
  expect(resolveQrCodeEcc(undefined, true)).toBe("H");
  expect(resolveQrCodeQuietZone(undefined)).toBe(4);
  expect(resolveQrCodeQuietZone(3.6)).toBe(4);
  expect(resolveQrCodeQuietZone(2.4)).toBe(2);
  expect(resolveQrCodeQuietZone(0)).toBe(2);
  expect(resolveQrCodeQuietZone(-5)).toBe(2);
  expect(resolveQrCodeQuietZone(Number.NaN)).toBe(4);
  expect(resolveQrCodeQuietZone(Number.POSITIVE_INFINITY)).toBe(4);
  expect(resolveQrCodeSize(undefined)).toBe(168);
  expect(resolveQrCodeSize(0)).toBe(168);
  expect(resolveQrCodeSize(-10)).toBe(168);
  expect(resolveQrCodeSize(Number.NaN)).toBe(168);
  expect(resolveQrCodeSize(100)).toBe(100);
  expect(resolveQrCodeValue("")).toBe(QR_CODE_DEFAULT_VALUE);
  expect(resolveQrCodeValue(undefined)).toBe(QR_CODE_DEFAULT_VALUE);
  expect(resolveQrCodeValue("hello")).toBe("hello");
  expect(resolveQrCodeLogoBox(undefined)).toBe(34);
  expect(resolveQrCodeLogoBox(168)).toBe(34);
  expect(resolveQrCodeLogoBox(50)).toBe(QR_CODE_LOGO_BOX_MIN);
  expect(resolveQrCodeLogoBox(1000)).toBe(QR_CODE_LOGO_BOX_MAX);
  expect(resolveQrCodeLogoBox(140)).toBe(28);
  expect(resolveQrCodeDownloadFilename(undefined)).toBe("tone-qr.svg");
  expect(resolveQrCodeDownloadFilename("")).toBe("tone-qr.svg");
  expect(resolveQrCodeDownloadFilename("custom.svg")).toBe("custom.svg");
  expect(qrCodeViewBoxSize(21)).toBe(29);
  expect(qrCodeViewBoxSize(21, 2)).toBe(25);
  expect(qrCodeViewBoxSize(21, 0)).toBe(25);
  expect(qrCodeViewBoxSize(57, 4)).toBe(65);
  expect(qrCodeCutout(21, false)).toBe(null);
  expect(qrCodeCutout(21, true)).toEqual({ start: 8, end: 13, mid: 10, half: 2 });
  expect(qrCodeCutout(29, true)).toEqual({ start: 11, end: 18, mid: 14, half: 3 });
  expect(qrCodeCutout(57, true)).toEqual({ start: 22, end: 35, mid: 28, half: 6 });
  expect(resolveQrCodeLabel("https://a.example", "en")).toBe("QR code for https://a.example");
  expect(resolveQrCodeLabel("https://a.example", "zh")).toBe("二维码：https://a.example");
  expect(resolveQrCodeLabel("https://a.example", "zh-TW")).toBe("二维码：https://a.example");
  expect(resolveQrCodeLabel(undefined, "en")).toBe("QR code for ");
  expect(resolveQrCodeExportLabel("en")).toBe("Export SVG");
  expect(resolveQrCodeExportLabel("zh-CN")).toBe("导出 SVG");
  expect(resolveQrCodeOverflowTitle("en")).toBe("Payload exceeds QR limit");
  expect(resolveQrCodeOverflowTitle("zh")).toBe("内容超出二维码容量");
  expect(resolveQrCodeOverflowDetail({ byteLength: 300, maxBytes: 213, ecc: "M" }, "en")).toBe(
    "300 bytes > 213 bytes max (ECC-M)"
  );
  expect(resolveQrCodeOverflowDetail({ byteLength: 300, maxBytes: 213, ecc: "M" }, "zh")).toBe(
    "当前 300 字节，ECC-M 上限 213 字节"
  );
  expect(qrCodeErrorMessage({ byteLength: 130, maxBytes: 119, ecc: "H" })).toBe(
    "QR payload (130 bytes) exceeds ISO V10-H limit (119 bytes)."
  );

  // Palette: pinned light paper by default, ambient tokens with invertOnDark.
  const light = qrCodePalette(false);
  expect(light.ink).toBe("#09090b");
  expect(light.paper).toBe("#ffffff");
  expect(light.border).toBe("#e8e8eb");
  const ambient = qrCodePalette(true);
  expect(ambient.ink).toBe("#09090bff");
  expect(ambient.paper).toBe("#ffffffff");

  // Canvas drawing: counts of finder and data ops per module style.
  const darkCount = (matrix: boolean[][], cutout: boolean) => {
    const size = matrix.length;
    const cut = qrCodeCutout(size, cutout);
    let dark = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!matrix[r]![c] || isQrCodeFinderCell(r, c, size)) continue;
        if (cut && r >= cut.start && r < cut.end && c >= cut.start && c < cut.end) continue;
        dark++;
      }
    }
    return dark;
  };
  const expectedDark = darkCount(s.matrix, false);
  const expectedCutoutDark = darkCount(s.matrix, true);
  expect(expectedCutoutDark).toBeLessThan(expectedDark);
  const makeRecorder = () => {
    const calls: Array<[string, ...number[]]> = [];
    const cx = {
      fillStyle: "",
      strokeStyle: "",
      lineWidth: 0,
      save: () => calls.push(["save"]),
      restore: () => calls.push(["restore"]),
      scale: (x: number, y: number) => calls.push(["scale", x, y]),
      beginPath: () => calls.push(["beginPath"]),
      roundRect: (...a: number[]) => calls.push(["roundRect", ...a]),
      rect: (...a: number[]) => calls.push(["rect", ...a]),
      stroke: () => calls.push(["stroke"]),
      fill: () => calls.push(["fill"]),
      arc: (...a: number[]) => calls.push(["arc", ...a]),
      fillRect: (...a: number[]) => calls.push(["fillRect", ...a]),
    };
    return { cx: cx as unknown as Parameters<typeof drawQrCode>[0], calls, raw: cx };
  };
  const rounded = makeRecorder();
  drawQrCode(rounded.cx, 290, 290, { matrix: s.matrix, quietZone: 4, moduleStyle: "rounded", ink: "#123456" });
  const count = (calls: Array<[string, ...number[]]>, name: string) => calls.filter((c) => c[0] === name).length;
  expect(count(rounded.calls, "save")).toBe(1);
  expect(count(rounded.calls, "restore")).toBe(1);
  expect(rounded.calls[0]).toEqual(["save"]);
  expect(rounded.calls[1]).toEqual(["scale", 290 / (n + 8), 290 / (n + 8)]);
  expect(rounded.calls[rounded.calls.length - 1]).toEqual(["restore"]);
  expect(rounded.raw.fillStyle).toBe("#123456");
  expect(rounded.raw.strokeStyle).toBe("#123456");
  expect(count(rounded.calls, "stroke")).toBe(3);
  expect(count(rounded.calls, "roundRect")).toBe(6 + expectedDark);
  expect(count(rounded.calls, "fill")).toBe(3 + expectedDark);
  expect(count(rounded.calls, "rect")).toBe(0);
  expect(count(rounded.calls, "fillRect")).toBe(0);
  expect(count(rounded.calls, "arc")).toBe(0);

  const dots = makeRecorder();
  drawQrCode(dots.cx, 168, 168, { matrix: s.matrix, quietZone: 4, moduleStyle: "dots", ink: "#000", hasLogo: true });
  expect(count(dots.calls, "arc")).toBe(expectedCutoutDark);
  expect(count(dots.calls, "fill")).toBe(3 + expectedCutoutDark);
  expect(count(dots.calls, "roundRect")).toBe(6);
  expect(count(dots.calls, "rect")).toBe(0);
  expect(dots.calls.find((c) => c[0] === "scale")).toEqual(["scale", 168 / (s.matrix.length + 8), 168 / (s.matrix.length + 8)]);

  const square = makeRecorder();
  drawQrCode(square.cx, 200, 100, { matrix: s.matrix, quietZone: 2, moduleStyle: "square", ink: "#000" });
  expect(count(square.calls, "rect")).toBe(6);
  expect(count(square.calls, "fillRect")).toBe(expectedDark);
  expect(count(square.calls, "roundRect")).toBe(0);
  const vb = s.matrix.length + 4;
  expect(square.calls.find((c) => c[0] === "scale")).toEqual(["scale", 200 / vb, 100 / vb]);

  const zero = makeRecorder();
  drawQrCode(zero.cx, 0, 168, { matrix: s.matrix, quietZone: 4, moduleStyle: "rounded", ink: "#000" });
  expect(zero.calls.length).toBe(0);

  // SVG serialization: viewBox, background, eyes, style modules, logo badge, escaping.
  const vbSvg = n + 8;
  const svg = serializeQrCodeSvg({
    matrix: s.matrix,
    quietZone: 4,
    moduleStyle: "rounded",
    foreground: "#000000",
    background: "#ffffff",
    pixelSize: 168,
  });
  expect(svg.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" width="168" height="168" viewBox="0 0 ${vbSvg} ${vbSvg}">`)).toBe(true);
  expect(svg.endsWith("</svg>")).toBe(true);
  expect(svg).toContain(`<rect x="0" y="0" width="${vbSvg}" height="${vbSvg}" fill="#ffffff"/>`);
  expect(count(svg.match(/<g>/g) ? svg.match(/<g>/g)!.map(() => ["g"] as [string]) : [], "g")).toBe(3);
  expect(svg).toContain(`stroke="#000000" stroke-width="1"`);
  expect(svg.match(/rx="0.28"/g)?.length).toBe(expectedDark);
  expect(svg).not.toContain("<circle");
  const dotsSvg = serializeQrCodeSvg({
    matrix: s.matrix,
    quietZone: 2,
    moduleStyle: "dots",
    foreground: "#111111",
    background: "#eeeeee",
    pixelSize: 100,
  });
  expect(dotsSvg).toContain(`viewBox="0 0 ${n + 4} ${n + 4}"`);
  expect(dotsSvg.match(/<circle /g)?.length).toBe(expectedDark);
  const squareSvg = serializeQrCodeSvg({
    matrix: s.matrix,
    quietZone: 4,
    moduleStyle: "square",
    foreground: "#000000",
    background: "#ffffff",
  });
  expect(squareSvg).toContain(`width="1" height="1" fill="#000000"`);
  expect(squareSvg.match(/<rect x="\d/g)?.length).toBeGreaterThan(3);
  expect(squareSvg).not.toContain('rx="1.55"');
  const logoSvg = serializeQrCodeSvg({
    matrix: s.matrix,
    quietZone: 4,
    moduleStyle: "rounded",
    foreground: "#000000",
    background: "#ffffff",
    pixelSize: 168,
    logoBoxPx: 34,
  });
  const boxUnits = (34 / 168) * vbSvg;
  expect(logoSvg).toContain(`width="${Math.round(boxUnits * 10000) / 10000}"`);
  expect(logoSvg.match(/rx="0.28"/g)?.length).toBe(expectedCutoutDark);
  const escaped = serializeQrCodeSvg({
    matrix: s.matrix,
    quietZone: 4,
    moduleStyle: "square",
    foreground: '#000" onload="x',
    background: "#fff",
  });
  expect(escaped).toContain("&quot;");
  expect(escaped).not.toContain('onload="x');
});

test("ToneQrCode renders frames, captions, export, logos, accessibility and overflow alerts", async () => {
  const app = await boot();

  // Canvas semantics and default labels.
  const mainCanvas = app.accessibility("id:qr-main-canvas")!;
  expect(mainCanvas.role).toBe("image");
  expect(mainCanvas.label).toBe("QR code for https://tonenote.example/order/42");
  expect(app.accessibility("id:qr-aria-canvas")!.label).toBe("Menu QR");
  expect(app.accessibility("id:qr-aria-canvas")!.description).toBe("Points to the menu");
  expect(app.accessibility("id:qr-zh-canvas")!.label).toBe("二维码：https://tonenote.example/zh");
  expect(app.accessibility("id:qr-empty-canvas")!.label).toBe("Site default");

  // Frames: size + 12pt padding + 1pt border on each side.
  expect(app.layout("id:qr-main-canvas")).toMatchObject({ width: 168, height: 168 });
  expect(app.layout("id:qr-main-frame")).toMatchObject({ width: 194, height: 194 });
  const mainFrame = app.layout("id:qr-main-frame")!;
  const mainCanvasL = app.layout("id:qr-main-canvas")!;
  expect(mainCanvasL.x - mainFrame.x).toBeGreaterThanOrEqual(QR_CODE_FRAME_PADDING);
  expect(mainCanvasL.y - mainFrame.y).toBeGreaterThanOrEqual(QR_CODE_FRAME_PADDING);
  expect(app.layout("id:qr-logo-canvas")).toMatchObject({ width: 140, height: 140 });
  expect(app.layout("id:qr-logo-frame")).toMatchObject({ width: 166, height: 166 });
  expect(app.layout("id:qr-dots-canvas")).toMatchObject({ width: 96, height: 96 });
  expect(app.layout("id:qr-dots-frame")).toMatchObject({ width: 122, height: 122 });
  expect(app.layout("id:qr-square-canvas")).toMatchObject({ width: 96, height: 96 });
  expect(app.layout("id:qr-badquiet-canvas")).toMatchObject({ width: 96, height: 96 });
  expect(app.layout("id:qr-empty-canvas")).toMatchObject({ width: 96, height: 96 });

  // Root gap between frame and caption row is 10pt.
  const captionRow = app.layout("id:qr-main-caption-row")!;
  expect(captionRow.y - (mainFrame.y + mainFrame.height)).toBeGreaterThanOrEqual(QR_CODE_ROOT_GAP - 1);
  expect(captionRow.y - (mainFrame.y + mainFrame.height)).toBeLessThanOrEqual(QR_CODE_ROOT_GAP + 1);
  // Caption: 13pt muted.
  expect(app.texts("id:qr-main-caption")[0]).toBe("Scan to open order");
  const capStyle = app.spanStyle("id:qr-main-caption >> text:Scan to open order >> nth=0")!;
  expect(capStyle.fontSize).toBe(13);
  expect(capStyle.color).toBe("#505056ff");
  // JSX caption renders inside the caption slot.
  expect(app.shows("id:qr-aria-caption")).toBe(true);
  expect(app.texts("id:qr-caption-text")[0]).toBe("Custom caption");
  // No footer without caption/downloadable.
  expect(app.shows("id:qr-logo-caption-row")).toBe(true);
  expect(app.texts("id:qr-logo-caption")[0]).toBe("Brand logo");
  expect(app.shows("id:qr-dots-caption-row")).toBe(true);
  // Export button: 28pt high, localized label, 12pt/500 secondary ink.
  const download = app.layout("id:qr-main-download")!;
  expect(download.height).toBe(28);
  expect(app.accessibility("id:qr-main-download")!.label).toBe("Export SVG");
  expect(app.texts("id:qr-main-download-text")[0]).toBe("Export SVG");
  const dlStyle = app.spanStyle("id:qr-main-download >> text:Export SVG >> nth=0")!;
  expect(dlStyle.fontSize).toBe(12);
  expect(dlStyle.fontWeight).toBe(500);
  expect(dlStyle.color).toBe("#323236ff");
  // Caption and button share the row with an 8pt gap.
  const mainCap = app.layout("id:qr-main-caption")!;
  expect(download.x - (mainCap.x + mainCap.width)).toBeGreaterThanOrEqual(7);
  expect(download.x - (mainCap.x + mainCap.width)).toBeLessThanOrEqual(9);
  // Chinese locale localizes caption, export label and accessible name.
  expect(app.texts("id:qr-zh-caption")[0]).toBe("扫码查看");
  expect(app.texts("id:qr-zh-download-text")[0]).toBe("导出 SVG");
  expect(app.accessibility("id:qr-zh-download")!.label).toBe("导出 SVG");
  // Logo: badge 28pt for size 140, centered on the canvas, overlay present.
  expect(app.shows("id:qr-logo-logo-overlay")).toBe(true);
  expect(app.shows("id:qr-main-logo-overlay")).toBe(false);
  expect(app.layout("id:qr-logo-logo")).toMatchObject({ width: 28, height: 28 });
  expect(app.texts("id:qr-logo-mark")[0]).toBe("T");
  const logoBadge = app.layout("id:qr-logo-logo")!;
  const logoCanvas = app.layout("id:qr-logo-canvas")!;
  expect(Math.abs(logoBadge.x + logoBadge.width / 2 - (logoCanvas.x + logoCanvas.width / 2))).toBeLessThanOrEqual(1);
  expect(Math.abs(logoBadge.y + logoBadge.height / 2 - (logoCanvas.y + logoCanvas.height / 2))).toBeLessThanOrEqual(1);
  expect(app.viewStyle("id:qr-logo-logo")!.backgroundColor).toBe("#ffffffff");

  // Export: default filename, SVG markup; custom filename on the invertable code.
  await app.press("id:qr-main-download");
  await app.waitUntil(() => (app.texts("id:qr-export-log")[0] ?? "").startsWith("export:tone-qr.svg:"), { timeout: 1500 });
  const exportLog = app.texts("id:qr-export-log")[0]!;
  expect(exportLog.endsWith(":svg")).toBe(true);
  const len = Number(exportLog.split(":")[2]);
  expect(len).toBeGreaterThan(500);
  await app.press("id:qr-invert-download");
  await app.waitUntil(() => (app.texts("id:qr-export-dark-log")[0] ?? "").startsWith("dark:dark-qr.svg:"), { timeout: 1500 });

  // Overflow alerts: role alert, localized copy, ECC upgrade with a logo, no frame.
  expect(app.accessibility("id:qr-overflow-error")!.role).toBe("alert");
  expect(app.texts("id:qr-overflow-error-title")[0]).toBe("Payload exceeds QR limit");
  expect(app.texts("id:qr-overflow-error-detail")[0]).toBe("300 bytes > 213 bytes max (ECC-M)");
  expect(app.shows("id:qr-overflow-frame")).toBe(false);
  expect(app.shows("id:qr-overflow-canvas")).toBe(false);
  expect(app.shows("id:qr-overflow-caption-row")).toBe(false);
  expect(app.texts("id:qr-overflow-zh-error-title")[0]).toBe("内容超出二维码容量");
  expect(app.texts("id:qr-overflow-zh-error-detail")[0]).toBe("当前 300 字节，ECC-M 上限 213 字节");
  // Inner content clamps to min 120pt for size 60: 120 + 32 padding + 2 border = 154.
  expect(app.layout("id:qr-overflow-zh-error")!.width).toBe(154);
  expect(app.texts("id:qr-overflow-logo-error-detail")[0]).toBe("130 bytes > 119 bytes max (ECC-H)");
  const errLog = app.texts("id:qr-error-log")[0] ?? "";
  expect(errLog).toContain("QR payload (300 bytes) exceeds ISO V10-M limit (213 bytes).");
  expect(errLog).toContain("QR payload (130 bytes) exceeds ISO V10-H limit (119 bytes).");

  // Reactive: value change updates the accessible name; fixing overflow restores frames.
  await app.press("id:qr-change");
  await app.waitFor("text:value:https://tonenote.example/order/99", { timeout: 1500 });
  await app.waitUntil(
    () => app.accessibility("id:qr-main-canvas")?.label === "QR code for https://tonenote.example/order/99",
    { timeout: 1500 }
  );
  await app.press("id:qr-fix");
  await app.waitUntil(() => app.shows("id:qr-overflow-frame") && app.shows("id:qr-overflow-logo-frame"), { timeout: 1500 });
  expect(app.shows("id:qr-overflow-error")).toBe(false);
  expect(app.shows("id:qr-overflow-logo-error")).toBe(false);
  expect(app.shows("id:qr-overflow-zh-frame")).toBe(true);
  expect(app.accessibility("id:qr-overflow-zh-canvas")!.label).toBe("二维码：https://ok.example/fixed");
  expect(app.layout("id:qr-overflow-canvas")).toMatchObject({ width: 120, height: 120 });
});

test("ToneQrCode pins light paper by default and follows the dark scheme when invertOnDark is set", async () => {
  const app = await boot("dark");
  // Default: frame and logo badge stay light paper in dark mode.
  expect(app.viewStyle("id:qr-main-frame")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:qr-logo-logo")!.backgroundColor).toBe("#ffffffff");
  // invertOnDark follows the dark scheme.
  expect(app.viewStyle("id:qr-invert-frame")!.backgroundColor).toBe("#171719ff");
  // Text follows the ambient scheme.
  expect(app.spanStyle("id:qr-main-caption >> text:Scan to open order >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:qr-main-download >> text:Export SVG >> nth=0")!.color).toBe("#d4d4d8ff");
  // Toggle to light: invertOnDark frame returns to light paper.
  await app.press("id:qr-toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:qr-invert-frame")?.backgroundColor === "#ffffffff", { timeout: 1500 });
  expect(app.viewStyle("id:qr-main-frame")!.backgroundColor).toBe("#ffffffff");
  expect(app.spanStyle("id:qr-main-caption >> text:Scan to open order >> nth=0")!.color).toBe("#505056ff");
  expect(app.spanStyle("id:qr-main-download >> text:Export SVG >> nth=0")!.color).toBe("#323236ff");
  // Export still works after scheme changes.
  await app.press("id:qr-main-download");
  await app.waitUntil(() => (app.texts("id:qr-export-log")[0] ?? "").startsWith("export:tone-qr.svg:"), { timeout: 1500 });
});
