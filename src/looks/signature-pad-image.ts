/**
 * Signature pad PNG export helpers: native offscreen rendering first, with a
 * pure JS fallback (rasterise + PNG encoder) where offscreen canvases are not
 * rendered (NSH's headless test runtime) so `onChange` still receives a real
 * `data:image/png;base64,…` image with the same dimensions.
 *
 * The fallback rasterises Tone's stroke primitives (dots and quadratic
 * curves) into an RGBA buffer at `round(size × scale)` pixels with union
 * coverage anti-aliasing, then emits a valid PNG (stored deflate blocks,
 * CRC32 + Adler32) without any platform dependencies. Colours come from the
 * resolved ink token or the caller's `exportInkColor`; nothing here invents a
 * colour literal.
 */
import { OffscreenCanvas } from "nsh";
import {
  drawSignaturePadStrokes,
  resolveSignaturePadStrokeWidth,
  resolveSignaturePadExportSize,
  signaturePadStrokeOps,
  type SignaturePadPoint,
} from "./signature-pad";

export interface SignaturePadRgba {
  r: number;
  g: number;
  b: number;
  /** 0..1 */
  a: number;
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const round8 = (n: number) => Math.max(0, Math.min(255, Math.round(n)));

function parseHexColor(text: string): SignaturePadRgba | null {
  const raw = text.slice(1);
  if (![3, 4, 6, 8].includes(raw.length)) return null;
  if (!/^[0-9a-fA-F]+$/.test(raw)) return null;
  const hex =
    raw.length <= 4
      ? raw
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : raw;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
  return { r, g, b, a };
}

function parseChannel(part: string, max: number): number | null {
  const text = part.trim();
  if (!text) return null;
  if (text.endsWith("%")) {
    const n = parseFloat(text.slice(0, -1));
    return Number.isFinite(n) ? (n / 100) * max : null;
  }
  const n = parseFloat(text);
  return Number.isFinite(n) ? n : null;
}

function parseRgbFunction(text: string): SignaturePadRgba | null {
  const match = /^rgba?\(([^)]+)\)$/i.exec(text.trim());
  if (!match) return null;
  const body = match[1]!.trim();
  const parts = body.includes(",")
    ? body.split(",").map((p) => p.trim())
    : body.replace(/\s*\/\s*/, " ").split(/\s+/).filter(Boolean);
  if (parts.length < 3) return null;
  const r = parseChannel(parts[0]!, 255);
  const g = parseChannel(parts[1]!, 255);
  const b = parseChannel(parts[2]!, 255);
  if (r === null || g === null || b === null) return null;
  let a = 1;
  if (parts.length >= 4) {
    const av = parseChannel(parts[3]!, 1);
    if (av === null) return null;
    a = parts[3]!.trim().endsWith("%") ? av : clamp01(av);
  }
  return { r: round8(r), g: round8(g), b: round8(b), a: clamp01(a) };
}

/**
 * Parses a CSS colour string (`#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`,
 * `rgb()`/`rgba()`) into RGBA channels for rasterisation. Returns the parsed
 * `fallback` when the input is not a colour this parser understands.
 */
export function parseSignaturePadColor(color: string, fallback: string = ""): SignaturePadRgba {
  const tryParse = (value: string | undefined): SignaturePadRgba | null => {
    if (!value) return null;
    const text = value.trim();
    if (text.startsWith("#")) return parseHexColor(text);
    if (/^rgba?\(/i.test(text)) return parseRgbFunction(text);
    return null;
  };
  return (
    tryParse(color) ??
    tryParse(fallback) ?? {
      r: 0,
      g: 0,
      b: 0,
      a: 1,
    }
  );
}

interface MaskPixel {
  x: number;
  y: number;
}

/** Computes union coverage for every stroke primitive at `scale` pixels per point. */
function strokeCoverageMask(
  strokes: ReadonlyArray<ReadonlyArray<SignaturePadPoint>>,
  width: number,
  height: number,
  strokeWidth: number,
  scale: number
): { mask: Float32Array; pxWidth: number; pxHeight: number } {
  const pxWidth = Math.max(1, Math.round(width * scale));
  const pxHeight = Math.max(1, Math.round(height * scale));
  const mask = new Float32Array(pxWidth * pxHeight);

  const paintCircle = (cx: number, cy: number, radiusPt: number) => {
    const cxPx = cx * scale;
    const cyPx = cy * scale;
    const radiusPx = Math.max(0, radiusPt * scale);
    const x0 = Math.max(0, Math.floor(cxPx - radiusPx - 1));
    const x1 = Math.min(pxWidth - 1, Math.ceil(cxPx + radiusPx + 1));
    const y0 = Math.max(0, Math.floor(cyPx - radiusPx - 1));
    const y1 = Math.min(pxHeight - 1, Math.ceil(cyPx + radiusPx + 1));
    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = x + 0.5 - cxPx;
        const dy = y + 0.5 - cyPx;
        const coverage = clamp01(radiusPx + 0.5 - Math.hypot(dx, dy));
        if (coverage <= 0) continue;
        const idx = y * pxWidth + x;
        if (coverage > mask[idx]!) mask[idx] = coverage;
      }
    }
  };

  const paintSegment = (ax: number, ay: number, bx: number, by: number, halfWidthPt: number) => {
    const axPx = ax * scale;
    const ayPx = ay * scale;
    const bxPx = bx * scale;
    const byPx = by * scale;
    const radiusPx = Math.max(0, halfWidthPt * scale);
    const x0 = Math.max(0, Math.floor(Math.min(axPx, bxPx) - radiusPx - 1));
    const x1 = Math.min(pxWidth - 1, Math.ceil(Math.max(axPx, bxPx) + radiusPx + 1));
    const y0 = Math.max(0, Math.floor(Math.min(ayPx, byPx) - radiusPx - 1));
    const y1 = Math.min(pxHeight - 1, Math.ceil(Math.max(ayPx, byPx) + radiusPx + 1));
    const vx = bxPx - axPx;
    const vy = byPx - ayPx;
    const len2 = vx * vx + vy * vy;
    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const px = x + 0.5;
        const py = y + 0.5;
        let t = len2 > 0 ? ((px - axPx) * vx + (py - ayPx) * vy) / len2 : 0;
        t = Math.max(0, Math.min(1, t));
        const qx = axPx + vx * t;
        const qy = ayPx + vy * t;
        const coverage = clamp01(radiusPx + 0.5 - Math.hypot(px - qx, py - qy));
        if (coverage <= 0) continue;
        const idx = y * pxWidth + x;
        if (coverage > mask[idx]!) mask[idx] = coverage;
      }
    }
  };

  const sw = resolveSignaturePadStrokeWidth(strokeWidth);
  for (const stroke of strokes) {
    for (const op of signaturePadStrokeOps(stroke, sw)) {
      if (op.kind === "dot") {
        paintCircle(op.x, op.y, op.radius);
        continue;
      }
      // Flatten the quadratic curve to short segments, then union capsules.
      const samples: MaskPixel[] = [];
      const approx = Math.hypot(op.controlX - op.fromX, op.controlY - op.fromY) + Math.hypot(op.toX - op.controlX, op.toY - op.controlY);
      const steps = Math.max(2, Math.min(16, Math.ceil(approx / 1.25)));
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const mt = 1 - t;
        samples.push({
          x: mt * mt * op.fromX + 2 * mt * t * op.controlX + t * t * op.toX,
          y: mt * mt * op.fromY + 2 * mt * t * op.controlY + t * t * op.toY,
        });
      }
      const half = op.lineWidth / 2;
      if (samples.length === 1) {
        paintCircle(samples[0]!.x, samples[0]!.y, half);
      } else {
        for (let i = 1; i < samples.length; i += 1) {
          paintSegment(samples[i - 1]!.x, samples[i - 1]!.y, samples[i]!.x, samples[i]!.y, half);
        }
      }
    }
  }
  return { mask, pxWidth, pxHeight };
}

/**
 * Rasterises strokes into an RGBA buffer (`width × height` pixels at
 * `scale`). Transparent background; ink coverage is anti-aliased and unioned
 * across overlapping primitives.
 */
export function rasterizeSignaturePadStrokes(
  strokes: ReadonlyArray<ReadonlyArray<SignaturePadPoint>>,
  width: number,
  height: number,
  strokeWidth: number,
  inkColor: string,
  scale: number = 1,
  fallbackInkColor: string = ""
): { width: number; height: number; rgba: Uint8Array } {
  const size = resolveSignaturePadExportSize(width, height, scale);
  const ink = parseSignaturePadColor(inkColor, fallbackInkColor);
  const { mask, pxWidth, pxHeight } = strokeCoverageMask(
    strokes,
    width,
    height,
    strokeWidth,
    size.scale
  );
  const rgba = new Uint8Array(pxWidth * pxHeight * 4);
  for (let i = 0; i < mask.length; i += 1) {
    const coverage = mask[i]!;
    if (coverage <= 0) continue;
    const alpha = round8(coverage * ink.a * 255);
    if (alpha <= 0) continue;
    const o = i * 4;
    rgba[o] = ink.r;
    rgba[o + 1] = ink.g;
    rgba[o + 2] = ink.b;
    rgba[o + 3] = alpha;
  }
  return { width: pxWidth, height: pxHeight, rgba };
}

// ---- PNG encoder (stored deflate blocks; CRC32 + Adler32) ----

let crcTable: Uint32Array | null = null;

function crc32(bytes: Uint8Array, start = 0, end = bytes.length): number {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n += 1) {
      let c = n;
      for (let k = 0; k < 8; k += 1) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = start; i < end; i += 1) {
    crc = crcTable[(crc ^ bytes[i]!) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function adler32(bytes: Uint8Array): number {
  let a = 1;
  let b = 0;
  const MOD = 65521;
  for (let i = 0; i < bytes.length; i += 1) {
    a = (a + bytes[i]!) % MOD;
    b = (b + a) % MOD;
  }
  return ((b << 16) | a) >>> 0;
}

function writeU32BE(out: number[], value: number): void {
  out.push((value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff);
}

function zlibStored(raw: Uint8Array): Uint8Array {
  const out: number[] = [0x78, 0x01];
  const maxBlock = 65535;
  let offset = 0;
  if (raw.length === 0) {
    out.push(1, 0, 0, 0xff, 0xff);
  }
  while (offset < raw.length) {
    const len = Math.min(maxBlock, raw.length - offset);
    const final = offset + len >= raw.length ? 1 : 0;
    out.push(final, len & 0xff, (len >>> 8) & 0xff, ~len & 0xff, (~len >>> 8) & 0xff);
    for (let i = 0; i < len; i += 1) out.push(raw[offset + i]!);
    offset += len;
  }
  writeU32BE(out, adler32(raw));
  return Uint8Array.from(out);
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = Uint8Array.from(type.split("").map((ch) => ch.charCodeAt(0)));
  const body = new Uint8Array(4 + data.length);
  body.set(typeBytes, 0);
  body.set(data, 4);
  const crc = crc32(body);
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length, false);
  out.set(body, 4);
  view.setUint32(8 + data.length, crc, false);
  return out;
}

/**
 * Encodes an RGBA buffer (`width × height` pixels, top-left origin) as a PNG
 * file (8-bit RGBA, stored deflate blocks). Returns the raw PNG bytes.
 */
export function encodeSignaturePadPng(width: number, height: number, rgba: Uint8Array): Uint8Array {
  const w = Math.max(1, Math.floor(width));
  const h = Math.max(1, Math.floor(height));
  const expected = w * h * 4;
  if (rgba.length < expected) {
    throw new Error(`signature pad png: expected ${expected} bytes of RGBA, got ${rgba.length}`);
  }
  const rowBytes = 1 + w * 4;
  const raw = new Uint8Array(rowBytes * h);
  for (let y = 0; y < h; y += 1) {
    const dst = y * rowBytes;
    raw[dst] = 0;
    raw.set(rgba.subarray(y * w * 4, (y + 1) * w * 4), dst + 1);
  }
  const ihdr = new Uint8Array(13);
  const ihdrView = new DataView(ihdr.buffer);
  ihdrView.setUint32(0, w, false);
  ihdrView.setUint32(4, h, false);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type: RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  const chunks = [
    Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", zlibStored(raw)),
    pngChunk("IEND", new Uint8Array(0)),
  ];
  const total = chunks.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of chunks) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

const BASE64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/** Base64-encodes bytes (no whitespace; standard `=` padding). */
export function encodeSignaturePadBase64(bytes: Uint8Array): string {
  const parts: string[] = [];
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i]! << 16) | (bytes[i + 1]! << 8) | bytes[i + 2]!;
    parts.push(
      BASE64_ALPHABET[(n >>> 18) & 63]!,
      BASE64_ALPHABET[(n >>> 12) & 63]!,
      BASE64_ALPHABET[(n >>> 6) & 63]!,
      BASE64_ALPHABET[n & 63]!
    );
  }
  const rem = bytes.length - i;
  if (rem === 1) {
    const n = bytes[i]! << 16;
    parts.push(BASE64_ALPHABET[(n >>> 18) & 63]!, BASE64_ALPHABET[(n >>> 12) & 63]!, "==");
  } else if (rem === 2) {
    const n = (bytes[i]! << 16) | (bytes[i + 1]! << 8);
    parts.push(
      BASE64_ALPHABET[(n >>> 18) & 63]!,
      BASE64_ALPHABET[(n >>> 12) & 63]!,
      BASE64_ALPHABET[(n >>> 6) & 63]!,
      "="
    );
  }
  return parts.join("");
}

/** Encodes RGBA pixels into a `data:image/png;base64,…` URL. */
export function encodeSignaturePadPngDataUrl(width: number, height: number, rgba: Uint8Array): string {
  return `data:image/png;base64,${encodeSignaturePadBase64(encodeSignaturePadPng(width, height, rgba))}`;
}

export interface SignaturePadExportOptions {
  strokes: ReadonlyArray<ReadonlyArray<SignaturePadPoint>>;
  /** Logical size in points (the canvas layout size). */
  width: number;
  height: number;
  strokeWidth: number;
  /** Ink color for the exported PNG (e.g. neutral-950 / the caller's `exportInkColor`). */
  inkColor: string;
  /** Fallback ink for platforms/parsers that cannot read `inkColor`. */
  fallbackInkColor?: string;
  /** Pixels per point (clamped 1..3); defaults to 1. */
  scale?: number;
}

function bytesToBase64(bytes: Uint8Array): string {
  return encodeSignaturePadBase64(bytes);
}

/**
 * Exports the strokes as a PNG data URL. Renders through NSH's native
 * `OffscreenCanvas` when the platform supports it; where `convertToBlob`
 * rejects (headless test runs), falls back to the pure JS rasteriser and PNG
 * encoder at the same pixel size. Resolves `null` for an empty canvas area.
 */
export async function exportSignaturePadPng(options: SignaturePadExportOptions): Promise<string | null> {
  const { width, height } = options;
  if (!(width > 0) || !(height > 0)) return null;
  const scale = options.scale;
  try {
    const canvas = new OffscreenCanvas(width, height);
    const cx = canvas.getContext("2d");
    if (cx) {
      drawSignaturePadStrokes(cx, options.strokes, width, height, options.strokeWidth, options.inkColor);
      const blob = await canvas.convertToBlob({ type: "image/png", scale });
      const buffer = await blob.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      if (bytes.length > 8) {
        return `data:image/png;base64,${bytesToBase64(bytes)}`;
      }
    }
  } catch {
    // Offscreen canvas rendering is unavailable (headless test runtime): rasterise in JS.
  }
  const { width: pw, height: ph, rgba } = rasterizeSignaturePadStrokes(
    options.strokes,
    width,
    height,
    options.strokeWidth,
    options.inkColor,
    scale ?? 1,
    options.fallbackInkColor
  );
  return encodeSignaturePadPngDataUrl(pw, ph, rgba);
}
