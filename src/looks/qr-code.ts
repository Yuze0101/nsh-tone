/**
 * QR-code look and zero-dependency encoder for `ToneQrCode`.
 *
 * ISO/IEC 18004 byte mode, versions 1–10, ECC L/M/Q/H: GF(256) Reed–Solomon
 * blocks with interleaving, BCH format/version information, alignment
 * patterns, eight mask patterns scored by the four penalty rules, and a
 * capacity check that reports overflow instead of truncating. The HTTP(S)
 * payload defaults to Tone's site when `value` is empty.
 *
 * Drawing targets an NSH `Canvas` (no SVG): the 7×7 finder eyes (optionally
 * square), then the data modules as rounded squares (inset 0.08, 0.84 × 0.84,
 * radius 0.28), dots (radius 0.39) or square pixels. When a logo is present
 * the encoder upgrades to ECC-H and the live canvas omits a centered square
 * of modules (`max(2, floor(n × 0.22 / 2))` half-size) beneath the badge.
 * Colours come from theme tokens; with `invertOnDark` off the paper, edge and
 * ink stay on the light scheme so cameras stay reliable in dark mode.
 *
 * `serializeQrCodeSvg` emits a crisp standalone SVG string for exports
 * (background, eyes, modules and the logo badge placeholder — arbitrary JSX
 * logos cannot be serialized).
 */
import type { CanvasRenderingContext2D, TextStyle, ViewStyle } from "nsh";
import { focusRing, pressTransition, read, toneColor, toneFinishes, useLookAxis, type Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";
import { toneLightColor } from "../theme";

export type ToneQrCodeStyle = "rounded" | "dots" | "square";
export type ToneQrCodeEccLevel = "L" | "M" | "Q" | "H";

export const QR_CODE_DEFAULT_VALUE = "https://tonenote.chendahuang.com";
export const QR_CODE_DEFAULT_SIZE = 168;
export const QR_CODE_DEFAULT_MODULE_STYLE: ToneQrCodeStyle = "rounded";
export const QR_CODE_DEFAULT_ECC: ToneQrCodeEccLevel = "M";
export const QR_CODE_LOGO_ECC: ToneQrCodeEccLevel = "H";
export const QR_CODE_DEFAULT_QUIET_ZONE = 4;
export const QR_CODE_MIN_QUIET_ZONE = 2;
export const QR_CODE_DEFAULT_FILENAME = "tone-qr.svg";
export const QR_CODE_LOGO_BOX_MIN = 24;
export const QR_CODE_LOGO_BOX_MAX = 64;
export const QR_CODE_LOGO_BOX_RATIO = 0.2;
export const QR_CODE_LOGO_CUTOUT_RATIO = 0.22;
export const QR_CODE_LOGO_CUTOUT_MIN_HALF = 2;
export const QR_CODE_FINDER_OUTER_RADIUS = 1.55;
export const QR_CODE_FINDER_INNER_RADIUS = 0.7;
export const QR_CODE_DOT_RADIUS = 0.39;
export const QR_CODE_ROUNDED_INSET = 0.08;
export const QR_CODE_ROUNDED_SIZE = 0.84;
export const QR_CODE_ROUNDED_RADIUS = 0.28;
export const QR_CODE_FRAME_PADDING = 12;
export const QR_CODE_ROOT_GAP = 10;
export const QR_CODE_CAPTION_GAP = 8;
export const QR_CODE_DOWNLOAD_HEIGHT = 28;
export const QR_CODE_DOWNLOAD_HEIGHT_TOUCH = 40;
export const QR_CODE_DOWNLOAD_PAD_X = 8;
export const QR_CODE_DOWNLOAD_GAP = 4;
export const QR_CODE_DOWNLOAD_ICON_SIZE = 13;
export const QR_CODE_ERROR_PADDING = 16;
export const QR_CODE_ERROR_CONTENT_MIN = 120;
export const QR_CODE_ERROR_CONTENT_MAX = 220;
export const QR_CODE_ERROR_GAP = 8;
export const QR_CODE_ERROR_INNER_GAP = 6;
export const QR_CODE_ERROR_ICON_SIZE = 20;

/* --------------------------------------------------------------------------
 * ISO/IEC 18004 encoder: GF(256), Reed–Solomon, BCH, masks, capacities.
 * -------------------------------------------------------------------------- */

const QR_GF_EXP = new Uint8Array(512);
const QR_GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    QR_GF_EXP[i] = x;
    QR_GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    QR_GF_EXP[i] = QR_GF_EXP[i - 255]!;
  }
})();

/** GF(256) multiplication (primitive polynomial 0x11d). */
export function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return QR_GF_EXP[QR_GF_LOG[a]! + QR_GF_LOG[b]!]!;
}

/** Reed–Solomon generator polynomial coefficients for `ecCount` parity bytes. */
export function rsGeneratorPoly(ecCount: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < ecCount; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = QR_GF_EXP[i]!;
    for (let j = 0; j < poly.length; j++) {
      next[j]! ^= poly[j]!;
      next[j + 1]! ^= gfMul(poly[j]!, factor);
    }
    poly = next;
  }
  return poly;
}

/** Reed–Solomon remainder (`ecCount` error-correction bytes) for `data`. */
export function rsComputeEc(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const rem = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i]! ^ rem[0]!;
    rem.copyWithin(0, 1);
    rem[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j++) {
        rem[j]! ^= gfMul(gen[j + 1]!, factor);
      }
    }
  }
  return rem;
}

/** 15-bit format information (ECC level + mask) with BCH(15,5) and XOR mask 0x5412. */
export function computeFormatBits(ecc: ToneQrCodeEccLevel, mask: number): number {
  const eccBits = ecc === "L" ? 0b01 : ecc === "M" ? 0b00 : ecc === "Q" ? 0b11 : 0b10;
  const data = (eccBits << 3) | mask;
  let d = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((d >>> i) & 1) d ^= 0b10100110111 << (i - 10);
  }
  return ((data << 10) | d) ^ 0b101010000010010;
}

/** 18-bit version information for versions 7–10 with BCH(18,6). */
export function computeVersionBits(version: number): number {
  let d = version << 12;
  for (let i = 17; i >= 12; i--) {
    if ((d >>> i) & 1) d ^= 0b1111100100101 << (i - 12);
  }
  return (version << 12) | d;
}

/** `[ecPerBlock, g1Blocks, g1DataCw, g2Blocks, g2DataCw]`. */
export type QrBlockTuple = readonly [number, number, number, number, number];

/** Alignment pattern center coordinates per version (V1–V10). */
export const QR_ALIGN_CENTERS: readonly (readonly number[])[] = [
  [],
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
];

/** Reed–Solomon block layout for versions 1–10 per ECC level. */
export const QR_RS_BLOCKS: Record<ToneQrCodeEccLevel, readonly QrBlockTuple[]> = {
  L: [
    [7, 1, 19, 0, 0],
    [10, 1, 34, 0, 0],
    [15, 1, 55, 0, 0],
    [20, 1, 80, 0, 0],
    [26, 1, 108, 0, 0],
    [18, 2, 68, 0, 0],
    [20, 2, 78, 0, 0],
    [24, 2, 97, 0, 0],
    [30, 2, 116, 0, 0],
    [18, 2, 68, 2, 69],
  ],
  M: [
    [10, 1, 16, 0, 0],
    [16, 1, 28, 0, 0],
    [26, 1, 44, 0, 0],
    [18, 2, 32, 0, 0],
    [24, 2, 43, 0, 0],
    [16, 4, 27, 0, 0],
    [18, 4, 31, 0, 0],
    [22, 2, 38, 2, 39],
    [22, 3, 36, 2, 37],
    [26, 4, 43, 1, 44],
  ],
  Q: [
    [13, 1, 13, 0, 0],
    [22, 1, 22, 0, 0],
    [18, 2, 17, 0, 0],
    [26, 2, 24, 0, 0],
    [18, 2, 15, 2, 16],
    [24, 4, 19, 0, 0],
    [18, 2, 14, 4, 15],
    [22, 4, 18, 2, 19],
    [20, 4, 16, 4, 17],
    [24, 6, 19, 2, 20],
  ],
  H: [
    [17, 1, 9, 0, 0],
    [28, 1, 16, 0, 0],
    [22, 2, 13, 0, 0],
    [16, 4, 9, 0, 0],
    [22, 2, 11, 2, 12],
    [28, 4, 15, 0, 0],
    [26, 4, 13, 1, 14],
    [26, 4, 14, 2, 15],
    [24, 4, 12, 4, 13],
    [28, 6, 15, 2, 16],
  ],
};

/** Byte capacity for a version (1–10) and ECC level (byte-mode header 12/20 bits). */
export function getQrMaxBytes(version: number, ecc: ToneQrCodeEccLevel): number {
  const blocks = QR_RS_BLOCKS[ecc]?.[version - 1];
  if (!blocks) return 0;
  const [, g1b, g1d, g2b, g2d] = blocks;
  const dataCodewords = g1b * g1d + g2b * g2d;
  const headerBits = version >= 10 ? 20 : 12;
  return Math.floor((dataCodewords * 8 - headerBits) / 8);
}

/** Whether mask `mask` (0–7) flips module `(r, c)`. */
export function shouldFlipMask(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

/** Whether an 11-module window matches one of the two finder-like penalty patterns. */
export function matchesFinderPenaltyPattern(arr: boolean[], idx: number): boolean {
  const a =
    arr[idx] &&
    !arr[idx + 1] &&
    arr[idx + 2] &&
    arr[idx + 3] &&
    arr[idx + 4] &&
    !arr[idx + 5] &&
    arr[idx + 6] &&
    !arr[idx + 7] &&
    !arr[idx + 8] &&
    !arr[idx + 9] &&
    !arr[idx + 10];
  const b =
    !arr[idx] &&
    !arr[idx + 1] &&
    !arr[idx + 2] &&
    !arr[idx + 3] &&
    arr[idx + 4] &&
    !arr[idx + 5] &&
    arr[idx + 6] &&
    arr[idx + 7] &&
    arr[idx + 8] &&
    !arr[idx + 9] &&
    arr[idx + 10];
  return a || b;
}

/** Standard four-rule mask penalty score for a candidate matrix. */
export function scorePenalty(mat: boolean[][]): number {
  const n = mat.length;
  let penalty = 0;

  // Rule 1: runs of >= 5 identical modules in rows & columns.
  for (let i = 0; i < n; i++) {
    let rowRun = 1;
    let colRun = 1;
    for (let j = 1; j < n; j++) {
      if (mat[i]![j] === mat[i]![j - 1]) {
        rowRun++;
        if (rowRun === 5) penalty += 3;
        else if (rowRun > 5) penalty += 1;
      } else {
        rowRun = 1;
      }
      if (mat[j]![i] === mat[j - 1]![i]) {
        colRun++;
        if (colRun === 5) penalty += 3;
        else if (colRun > 5) penalty += 1;
      } else {
        colRun = 1;
      }
    }
  }

  // Rule 2: 2×2 identical blocks.
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = mat[r]![c];
      if (v === mat[r]![c + 1] && v === mat[r + 1]![c] && v === mat[r + 1]![c + 1]) {
        penalty += 3;
      }
    }
  }

  // Rule 3: finder-like 1:1:3:1:1 patterns.
  for (let i = 0; i < n; i++) {
    const row = mat[i]!;
    const col = mat.map((r) => r[i]!);
    for (let j = 0; j <= n - 11; j++) {
      if (matchesFinderPenaltyPattern(row, j)) penalty += 40;
      if (matchesFinderPenaltyPattern(col, j)) penalty += 40;
    }
  }

  // Rule 4: dark/light ratio deviation from 50%.
  let dark = 0;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (mat[r]![c]) dark++;
    }
  }
  const pct = (dark * 100) / (n * n);
  const prev5 = Math.abs(Math.floor(pct / 5) * 5 - 50) / 5;
  const next5 = Math.abs(Math.ceil(pct / 5) * 5 - 50) / 5;
  penalty += Math.min(prev5, next5) * 10;

  return penalty;
}

export interface QrCodeEncodeSuccess {
  ok: true;
  matrix: boolean[][];
  version: number;
  ecc: ToneQrCodeEccLevel;
  byteLength: number;
}

export interface QrCodeEncodeFailure {
  ok: false;
  reason: "overflow";
  byteLength: number;
  maxBytes: number;
  ecc: ToneQrCodeEccLevel;
}

export type QrCodeEncodeResult = QrCodeEncodeSuccess | QrCodeEncodeFailure;

/**
 * Encodes UTF-8 `text` in byte mode into versions 1–10 with the given ECC
 * level, choosing the smallest version that fits and the lowest-penalty mask.
 * Empty text falls back to Tone's site URL; payloads beyond V10 capacity
 * return an `overflow` result with byte length and capacity.
 */
export function encodeQrMatrix(text: string, ecc: ToneQrCodeEccLevel): QrCodeEncodeResult {
  const level: ToneQrCodeEccLevel = ecc === "L" || ecc === "M" || ecc === "Q" || ecc === "H" ? ecc : "M";
  const bytes = new TextEncoder().encode(text || QR_CODE_DEFAULT_VALUE);
  let version = 0;
  for (let v = 1; v <= 10; v++) {
    if (bytes.length <= getQrMaxBytes(v, level)) {
      version = v;
      break;
    }
  }
  if (version === 0) {
    return {
      ok: false,
      reason: "overflow",
      byteLength: bytes.length,
      maxBytes: getQrMaxBytes(10, level),
      ecc: level,
    };
  }

  const [ecPerBlock, g1Blocks, g1DataCw, g2Blocks, g2DataCw] = QR_RS_BLOCKS[level][version - 1]!;
  const totalDataCw = g1Blocks * g1DataCw + g2Blocks * g2DataCw;

  // Bit stream: 0100 (byte mode) + length (8 or 16 bits) + payload + terminator + pad.
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(bytes.length, version >= 10 ? 16 : 8);
  for (let i = 0; i < bytes.length; i++) pushBits(bytes[i]!, 8);
  const totalDataBits = totalDataCw * 8;
  for (let i = 0; i < 4 && bits.length < totalDataBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataWords = new Uint8Array(totalDataCw);
  for (let i = 0; i < bits.length / 8; i++) {
    let byte = 0;
    for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i * 8 + b]!;
    dataWords[i] = byte;
  }
  const padBytes = [0xec, 0x11];
  for (let i = bits.length / 8, p = 0; i < totalDataCw; i++, p = 1 - p) {
    dataWords[i] = padBytes[p]!;
  }

  // Split into RS blocks and interleave data + EC codewords.
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let cursor = 0;
  for (let b = 0; b < g1Blocks; b++) {
    const slice = dataWords.slice(cursor, cursor + g1DataCw);
    cursor += g1DataCw;
    dataBlocks.push(slice);
    ecBlocks.push(rsComputeEc(slice, ecPerBlock));
  }
  for (let b = 0; b < g2Blocks; b++) {
    const slice = dataWords.slice(cursor, cursor + g2DataCw);
    cursor += g2DataCw;
    dataBlocks.push(slice);
    ecBlocks.push(rsComputeEc(slice, ecPerBlock));
  }

  const maxDataBlockLen = Math.max(g1DataCw, g2DataCw);
  const finalBytes: number[] = [];
  for (let i = 0; i < maxDataBlockLen; i++) {
    for (let b = 0; b < dataBlocks.length; b++) {
      if (i < dataBlocks[b]!.length) finalBytes.push(dataBlocks[b]![i]!);
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (let b = 0; b < ecBlocks.length; b++) {
      finalBytes.push(ecBlocks[b]![i]!);
    }
  }

  const n = 17 + 4 * version;
  const baseMat: boolean[][] = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  const reserved: boolean[][] = Array.from({ length: n }, () => Array<boolean>(n).fill(false));

  const setFixed = (r: number, c: number, val: boolean) => {
    if (r < 0 || r >= n || c < 0 || c >= n) return;
    baseMat[r]![c] = val;
    reserved[r]![c] = true;
  };

  // Finder patterns + separators.
  const placeFinder = (row: number, col: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = row + dr;
        const c = col + dc;
        if (r < 0 || r >= n || c < 0 || c >= n) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const isCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFixed(r, c, inOuter && (isBorder || isCore));
      }
    }
  };
  placeFinder(0, 0);
  placeFinder(0, n - 7);
  placeFinder(n - 7, 0);

  // Timing patterns.
  for (let i = 8; i < n - 8; i++) {
    setFixed(6, i, i % 2 === 0);
    setFixed(i, 6, i % 2 === 0);
  }

  // Alignment patterns (all non-finder intersections).
  const alignCenters = QR_ALIGN_CENTERS[version] ?? [];
  if (alignCenters.length >= 2) {
    const lastCenter = alignCenters[alignCenters.length - 1]!;
    for (const ar of alignCenters) {
      for (const ac of alignCenters) {
        const overlapsFinder =
          (ar === 6 && ac === 6) || (ar === 6 && ac === lastCenter) || (ar === lastCenter && ac === 6);
        if (overlapsFinder) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dist = Math.max(Math.abs(dr), Math.abs(dc));
            setFixed(ar + dr, ac + dc, dist !== 1);
          }
        }
      }
    }
  }

  // Dark module.
  setFixed(n - 8, 8, true);

  // Reserve format info bits.
  const writeFormat = (targetMat: boolean[][], formatBits: number) => {
    const setFmt = (r: number, c: number, bitVal: boolean) => {
      targetMat[r]![c] = bitVal;
      reserved[r]![c] = true;
    };
    for (let i = 0; i <= 5; i++) setFmt(8, i, ((formatBits >>> (14 - i)) & 1) === 1);
    setFmt(8, 7, ((formatBits >>> 8) & 1) === 1);
    setFmt(8, 8, ((formatBits >>> 7) & 1) === 1);
    setFmt(7, 8, ((formatBits >>> 6) & 1) === 1);
    for (let i = 0; i <= 5; i++) setFmt(5 - i, 8, ((formatBits >>> (5 - i)) & 1) === 1);

    for (let i = 0; i <= 7; i++) setFmt(8, n - 1 - i, ((formatBits >>> i) & 1) === 1);
    for (let i = 0; i <= 6; i++) setFmt(n - 7 + i, 8, ((formatBits >>> (14 - i)) & 1) === 1);
  };
  writeFormat(baseMat, computeFormatBits(level, 0));

  // Version info blocks (V7+).
  if (version >= 7) {
    const versionBits = computeVersionBits(version);
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 3; j++) {
        const bit = ((versionBits >>> (i * 3 + j)) & 1) === 1;
        setFixed(n - 11 + j, i, bit);
        setFixed(i, n - 11 + j, bit);
      }
    }
  }

  // Collect zigzag data bit positions once, then score all 8 masks.
  const dataCoords: Array<[number, number, boolean]> = [];
  let bitIdx = 0;
  let upward = true;
  for (let col = n - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < n; step++) {
      const r = upward ? n - 1 - step : step;
      for (let offset = 0; offset < 2; offset++) {
        const c = col - offset;
        if (reserved[r]![c]) continue;
        const byteIdx = bitIdx >>> 3;
        const bitOffset = 7 - (bitIdx & 7);
        const bit = byteIdx < finalBytes.length ? ((finalBytes[byteIdx]! >>> bitOffset) & 1) === 1 : false;
        bitIdx++;
        dataCoords.push([r, c, bit]);
      }
    }
    upward = !upward;
  }

  let bestMat: boolean[][] = baseMat;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const candidate = baseMat.map((row) => row.slice());
    writeFormat(candidate, computeFormatBits(level, mask));
    for (const [r, c, bit] of dataCoords) {
      candidate[r]![c] = shouldFlipMask(mask, r, c) ? !bit : bit;
    }
    const score = scorePenalty(candidate);
    if (score < bestScore) {
      bestScore = score;
      bestMat = candidate;
    }
  }

  return { ok: true, matrix: bestMat, version, ecc: level, byteLength: bytes.length };
}

/** Whether `(r, c)` lies inside one of the three 7×7 finder eyes. */
export function isQrCodeFinderCell(r: number, c: number, n: number): boolean {
  const topLeft = r < 7 && c < 7;
  const topRight = r < 7 && c >= n - 7;
  const bottomLeft = r >= n - 7 && c < 7;
  return topLeft || topRight || bottomLeft;
}

/** Top-left corners of the three finder eyes: `[0,0]`, `[0,n−7]`, `[n−7,0]`. */
export function qrCodeFinders(n: number): Array<[number, number]> {
  return [
    [0, 0],
    [0, n - 7],
    [n - 7, 0],
  ];
}

/* --------------------------------------------------------------------------
 * Prop resolution, labels, layout helpers and SVG serialization.
 * -------------------------------------------------------------------------- */

/** Sanitizes a module style (unknown values fall back to `"rounded"`). */
export function resolveQrCodeStyle(style?: ToneQrCodeStyle | string | null): ToneQrCodeStyle {
  return style === "dots" || style === "square" || style === "rounded" ? style : QR_CODE_DEFAULT_MODULE_STYLE;
}

/** Whether a value is one of L/M/Q/H. */
export function isQrCodeEccLevel(level?: string | null): level is ToneQrCodeEccLevel {
  return level === "L" || level === "M" || level === "Q" || level === "H";
}

/**
 * Effective ECC level: a logo always upgrades to `"H"` (30% recovery for the
 * cutout); otherwise the requested level, default `"M"`.
 */
export function resolveQrCodeEcc(level?: ToneQrCodeEccLevel | string | null, hasLogo?: boolean): ToneQrCodeEccLevel {
  if (hasLogo) return QR_CODE_LOGO_ECC;
  return isQrCodeEccLevel(level) ? level : QR_CODE_DEFAULT_ECC;
}

/** Quiet zone in modules: finite values round and clamp to at least 2; else 4. */
export function resolveQrCodeQuietZone(quietZone?: number | null): number {
  return Number.isFinite(quietZone)
    ? Math.max(QR_CODE_MIN_QUIET_ZONE, Math.round(quietZone as number))
    : QR_CODE_DEFAULT_QUIET_ZONE;
}

/** Visual size in points: finite positive number, else 168. */
export function resolveQrCodeSize(size?: number | null): number {
  return typeof size === "number" && Number.isFinite(size) && size > 0 ? size : QR_CODE_DEFAULT_SIZE;
}

/** Encoded payload: empty/falsy falls back to Tone's site URL. */
export function resolveQrCodeValue(value?: string | null): string {
  return value || QR_CODE_DEFAULT_VALUE;
}

/** Center logo badge side in points: `clamp(24, round(size × 0.2), 64)`. */
export function resolveQrCodeLogoBox(size?: number | null): number {
  const side = resolveQrCodeSize(size);
  return Math.max(QR_CODE_LOGO_BOX_MIN, Math.min(QR_CODE_LOGO_BOX_MAX, Math.round(side * QR_CODE_LOGO_BOX_RATIO)));
}

/** Download filename: non-empty string, else `"tone-qr.svg"`. */
export function resolveQrCodeDownloadFilename(filename?: string | null): string {
  return typeof filename === "string" && filename.length > 0 ? filename : QR_CODE_DEFAULT_FILENAME;
}

/** Total viewBox side: matrix side + 2 × quiet zone. */
export function qrCodeViewBoxSize(matrixSize: number, quietZone?: number): number {
  return matrixSize + resolveQrCodeQuietZone(quietZone) * 2;
}

export interface QrCodeCutout {
  /** First omitted row/column (inclusive). */
  start: number;
  /** Last omitted row/column (exclusive). */
  end: number;
  /** Center index (`floor(n / 2)`). */
  mid: number;
  /** Half-size of the omitted square (`max(2, floor(n × 0.22 / 2))`). */
  half: number;
}

/** Center cutout omitted beneath a logo (never exceeds 22% of the matrix; `null` without a logo). */
export function qrCodeCutout(matrixSize: number, hasLogo?: boolean): QrCodeCutout | null {
  if (!hasLogo) return null;
  const half = Math.max(QR_CODE_LOGO_CUTOUT_MIN_HALF, Math.floor((matrixSize * QR_CODE_LOGO_CUTOUT_RATIO) / 2));
  const mid = Math.floor(matrixSize / 2);
  return { start: mid - half, end: mid + half + 1, mid, half };
}

/** Default accessible name: `二维码：<value>` (zh*) / `QR code for <value>`. */
export function resolveQrCodeLabel(value: string | undefined | null, locale?: string): string {
  const text = value ?? "";
  return isChineseLocale(locale) ? `二维码：${text}` : `QR code for ${text}`;
}

/** Download button label: `导出 SVG` (zh*) / `Export SVG`. */
export function resolveQrCodeExportLabel(locale?: string): string {
  return isChineseLocale(locale) ? "导出 SVG" : "Export SVG";
}

/** Overflow alert title: `内容超出二维码容量` (zh*) / `Payload exceeds QR limit`. */
export function resolveQrCodeOverflowTitle(locale?: string): string {
  return isChineseLocale(locale) ? "内容超出二维码容量" : "Payload exceeds QR limit";
}

/** Overflow alert detail: byte length, ECC level and V10 capacity. */
export function resolveQrCodeOverflowDetail(
  encoded: Pick<QrCodeEncodeFailure, "byteLength" | "maxBytes" | "ecc">,
  locale?: string
): string {
  if (isChineseLocale(locale)) {
    return `当前 ${encoded.byteLength} 字节，ECC-${encoded.ecc} 上限 ${encoded.maxBytes} 字节`;
  }
  return `${encoded.byteLength} bytes > ${encoded.maxBytes} bytes max (ECC-${encoded.ecc})`;
}

/** Error passed to `onError` when the payload overflows V10 capacity. */
export function qrCodeErrorMessage(encoded: Pick<QrCodeEncodeFailure, "byteLength" | "maxBytes" | "ecc">): string {
  return `QR payload (${encoded.byteLength} bytes) exceeds ISO V10-${encoded.ecc} limit (${encoded.maxBytes} bytes).`;
}

export interface QrCodePalette {
  /** Module/eye ink. */
  ink: string;
  /** Paper behind the matrix (and export background). */
  paper: string;
  /** 1pt frame/badge edge. */
  border: string;
  /** Frame/badge elevation shadow. */
  shadow: string;
}

/**
 * Resolved QR palette. By default (`invertOnDark` off) ink, paper and edge
 * are pinned to the light scheme so dark modules stay on light paper; with
 * `invertOnDark` on they follow the current theme (dark paper in dark mode).
 */
export function qrCodePalette(invertOnDark?: boolean): QrCodePalette {
  const shadow = toneFinishes().elevation.shadowXs;
  if (invertOnDark) {
    return {
      ink: toneColor("tone-ink"),
      paper: toneColor("tone-bg-surface"),
      border: toneColor("tone-border"),
      shadow,
    };
  }
  return {
    ink: toneLightColor("tone-ink"),
    paper: toneLightColor("tone-bg-surface"),
    border: toneLightColor("tone-border"),
    shadow,
  };
}

export interface QrCodeDrawOptions {
  /** Module matrix from `encodeQrMatrix` (true = dark). */
  matrix: boolean[][];
  /** Quiet-zone width in modules (clamped to >= 2). */
  quietZone: number;
  /** Module geometry. */
  moduleStyle: ToneQrCodeStyle;
  /** Ink colour for eyes and modules. */
  ink: string;
  /** Omit the center cutout for the logo badge. */
  hasLogo?: boolean;
}

/**
 * Draws the QR matrix into a `width × height` canvas: three 7×7 finder eyes
 * (6×6 stroke-1 ring at +0.5 with radius 1.55 and 3×3 core at +2 with radius
 * 0.7, squared for `"square"`), then dark non-finder modules outside the
 * logo cutout as dots (r 0.39), rounded squares (inset 0.08, size 0.84,
 * radius 0.28) or 1×1 squares. Scales the viewBox uniformly into the canvas.
 */
export function drawQrCode(
  cx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: QrCodeDrawOptions
): void {
  if (!(width > 0) || !(height > 0)) return;
  const n = options.matrix.length;
  if (n <= 0) return;
  const quiet = resolveQrCodeQuietZone(options.quietZone);
  const style = resolveQrCodeStyle(options.moduleStyle);
  const viewBox = n + quiet * 2;
  const scaleX = width / viewBox;
  const scaleY = height / viewBox;

  cx.save();
  cx.scale(scaleX, scaleY);
  cx.fillStyle = options.ink;
  cx.strokeStyle = options.ink;
  cx.lineWidth = 1;

  for (const [fr, fc] of qrCodeFinders(n)) {
    const x = fc + quiet;
    const y = fr + quiet;
    const outerRx = style === "square" ? 0 : QR_CODE_FINDER_OUTER_RADIUS;
    const innerRx = style === "square" ? 0 : QR_CODE_FINDER_INNER_RADIUS;
    cx.beginPath();
    if (outerRx > 0) cx.roundRect(x + 0.5, y + 0.5, 6, 6, outerRx);
    else cx.rect(x + 0.5, y + 0.5, 6, 6);
    cx.stroke();
    cx.beginPath();
    if (innerRx > 0) cx.roundRect(x + 2, y + 2, 3, 3, innerRx);
    else cx.rect(x + 2, y + 2, 3, 3);
    cx.fill();
  }

  const cutout = qrCodeCutout(n, !!options.hasLogo);
  for (let r = 0; r < n; r++) {
    const row = options.matrix[r]!;
    for (let c = 0; c < n; c++) {
      if (!row[c] || isQrCodeFinderCell(r, c, n)) continue;
      if (cutout && r >= cutout.start && r < cutout.end && c >= cutout.start && c < cutout.end) continue;
      const x = c + quiet;
      const y = r + quiet;
      if (style === "dots") {
        cx.beginPath();
        cx.arc(x + 0.5, y + 0.5, QR_CODE_DOT_RADIUS, 0, Math.PI * 2);
        cx.fill();
      } else if (style === "rounded") {
        cx.beginPath();
        cx.roundRect(
          x + QR_CODE_ROUNDED_INSET,
          y + QR_CODE_ROUNDED_INSET,
          QR_CODE_ROUNDED_SIZE,
          QR_CODE_ROUNDED_SIZE,
          QR_CODE_ROUNDED_RADIUS
        );
        cx.fill();
      } else {
        cx.fillRect(x, y, 1, 1);
      }
    }
  }
  cx.restore();
}

export interface QrCodeSerializeOptions {
  /** Module matrix from `encodeQrMatrix`. */
  matrix: boolean[][];
  /** Quiet-zone width in modules (clamped to >= 2). */
  quietZone: number;
  /** Module geometry. */
  moduleStyle: ToneQrCodeStyle;
  /** Module/eye fill colour (e.g. `qrCodePalette().ink`). */
  foreground: string;
  /** Background fill colour (e.g. `qrCodePalette().paper`). */
  background: string;
  /** Output `width`/`height` in pixels (default 168). */
  pixelSize?: number;
  /** When set (and > 0), omits the center cutout and draws a paper badge behind the logo. */
  logoBoxPx?: number;
}

function formatSvgNumber(n: number): string {
  return Number.isInteger(n) ? String(n) : String(Math.round(n * 10000) / 10000);
}

function escapeSvgAttr(v: string): string {
  return String(v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Serializes the matrix as a standalone SVG document (viewBox in module
 * units, `width`/`height` = `pixelSize`): background rect, finder eye groups,
 * non-finder dark modules outside the logo cutout in the chosen style, and a
 * rounded paper badge for the logo area when `logoBoxPx` is given. Arbitrary
 * JSX logos are not embedded (only the badge) — NSH has no DOM to clone.
 */
export function serializeQrCodeSvg(options: QrCodeSerializeOptions): string {
  const n = options.matrix.length;
  const quiet = resolveQrCodeQuietZone(options.quietZone);
  const style = resolveQrCodeStyle(options.moduleStyle);
  const viewBox = n + quiet * 2;
  const pixel = resolveQrCodeSize(options.pixelSize);
  const fg = escapeSvgAttr(options.foreground);
  const bg = escapeSvgAttr(options.background);
  const hasLogo = typeof options.logoBoxPx === "number" && options.logoBoxPx > 0;
  const cutout = qrCodeCutout(n, hasLogo);
  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${formatSvgNumber(pixel)}" height="${formatSvgNumber(pixel)}" viewBox="0 0 ${formatSvgNumber(viewBox)} ${formatSvgNumber(viewBox)}">`
  );
  parts.push(
    `<rect x="0" y="0" width="${formatSvgNumber(viewBox)}" height="${formatSvgNumber(viewBox)}" fill="${bg}"/>`
  );
  for (const [fr, fc] of qrCodeFinders(n)) {
    const x = fc + quiet;
    const y = fr + quiet;
    const outerRx = style === "square" ? 0 : QR_CODE_FINDER_OUTER_RADIUS;
    const innerRx = style === "square" ? 0 : QR_CODE_FINDER_INNER_RADIUS;
    parts.push("<g>");
    parts.push(
      `<rect x="${formatSvgNumber(x + 0.5)}" y="${formatSvgNumber(y + 0.5)}" width="6" height="6"${outerRx > 0 ? ` rx="${QR_CODE_FINDER_OUTER_RADIUS}"` : ""} fill="none" stroke="${fg}" stroke-width="1"/>`
    );
    parts.push(
      `<rect x="${formatSvgNumber(x + 2)}" y="${formatSvgNumber(y + 2)}" width="3" height="3"${innerRx > 0 ? ` rx="${QR_CODE_FINDER_INNER_RADIUS}"` : ""} fill="${fg}"/>`
    );
    parts.push("</g>");
  }
  for (let r = 0; r < n; r++) {
    const row = options.matrix[r]!;
    for (let c = 0; c < n; c++) {
      if (!row[c] || isQrCodeFinderCell(r, c, n)) continue;
      if (cutout && r >= cutout.start && r < cutout.end && c >= cutout.start && c < cutout.end) continue;
      const x = c + quiet;
      const y = r + quiet;
      if (style === "dots") {
        parts.push(
          `<circle cx="${formatSvgNumber(x + 0.5)}" cy="${formatSvgNumber(y + 0.5)}" r="${QR_CODE_DOT_RADIUS}" fill="${fg}"/>`
        );
      } else if (style === "rounded") {
        parts.push(
          `<rect x="${formatSvgNumber(x + QR_CODE_ROUNDED_INSET)}" y="${formatSvgNumber(y + QR_CODE_ROUNDED_INSET)}" width="${QR_CODE_ROUNDED_SIZE}" height="${QR_CODE_ROUNDED_SIZE}" rx="${QR_CODE_ROUNDED_RADIUS}" fill="${fg}"/>`
        );
      } else {
        parts.push(`<rect x="${formatSvgNumber(x)}" y="${formatSvgNumber(y)}" width="1" height="1" fill="${fg}"/>`);
      }
    }
  }
  if (hasLogo && options.logoBoxPx) {
    const boxUnits = (options.logoBoxPx / pixel) * viewBox;
    const bx = (viewBox - boxUnits) / 2;
    parts.push(
      `<rect x="${formatSvgNumber(bx)}" y="${formatSvgNumber(bx)}" width="${formatSvgNumber(boxUnits)}" height="${formatSvgNumber(boxUnits)}" rx="${formatSvgNumber(boxUnits * 0.2)}" fill="${bg}"/>`
    );
  }
  parts.push("</svg>");
  return parts.join("");
}

export interface QrCodeLookOptions {
  size?: Live<number | undefined>;
  invertOnDark?: Live<boolean | undefined>;
  /** Extra style merged over the root. */
  style?: Live<ViewStyle | undefined>;
}

/**
 * Qr-code look: frame (16pt continuous corners, 1pt edge, 12pt padding,
 * shadowXs), square Canvas, centered logo overlay/badge (20% of size clamped
 * 24–64pt, 10pt corners, overlay ignores pointers), caption row and compact
 * export button (28pt, 8pt horizontal padding, 4pt gap, 12pt/500 secondary
 * ink → hover fill + ink, 13pt download glyph, sm corners), plus the
 * overflow alert recipe (danger edge/soft fill, 16pt padding, 14pt/600
 * danger-ink title, 12pt tabular muted detail, 20pt danger glyph).
 */
export function qrCodeLook(options: QrCodeLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const size = (): number => resolveQrCodeSize(read(options.size));
  const invert = (): boolean => !!read(options.invertOnDark);
  const palette = (): QrCodePalette => qrCodePalette(invert());
  const logoBox = (): number => resolveQrCodeLogoBox(size());
  const actionHeight = () => (axis.pointer ? QR_CODE_DOWNLOAD_HEIGHT : QR_CODE_DOWNLOAD_HEIGHT_TOUCH);

  return {
    axis,
    size,
    invert,
    palette,
    logoBox,
    actionHeight,

    /** Root: shrink-0 centered column (10pt gap), start-aligned in row parents. */
    get rootStyle(): ViewStyle {
      return {
        alignItems: "center",
        gap: QR_CODE_ROOT_GAP,
        flexShrink: 0,
        alignSelf: "flex-start",
        userSelect: "none",
        ...(read(options.style) ?? {}),
      };
    },

    /** Paper frame holding the canvas and logo overlay: lg corners, 1pt edge, 12pt padding, shadowXs. */
    get frameStyle(): ViewStyle {
      const pal = palette();
      return {
        position: "relative",
        alignItems: "center",
        justifyContent: "center",
        padding: QR_CODE_FRAME_PADDING,
        borderRadius: m().radii.lg,
        borderWidth: 1,
        borderCurve: "continuous",
        borderColor: pal.border,
        backgroundColor: pal.paper,
        boxShadow: pal.shadow,
      };
    },

    /** Square drawing surface. */
    get canvasStyle(): ViewStyle {
      const side = size();
      return { width: side, height: side, pointerEvents: "none" };
    },

    /** Absolutely centered logo layer (ignores pointers). */
    get logoOverlayStyle(): ViewStyle {
      return {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      };
    },

    /** Logo badge: 20% of size clamped 24–64pt, paper fill, 1pt edge, md corners, shadowXs. */
    get logoBadgeStyle(): ViewStyle {
      const pal = palette();
      const box = logoBox();
      return {
        width: box,
        height: box,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        borderRadius: m().radii.md,
        borderWidth: 1,
        borderCurve: "continuous",
        borderColor: pal.border,
        backgroundColor: pal.paper,
        boxShadow: pal.shadow,
        pointerEvents: "none",
      };
    },

    /** Caption + export row: 8pt gap. */
    get captionRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: QR_CODE_CAPTION_GAP };
    },

    /** Caption: 13pt muted. */
    get captionTextStyle(): TextStyle {
      const fs = m().text.sm ?? 13;
      return { fontSize: fs, color: toneColor("tone-ink-muted"), lineHeight: Math.round(fs * 1.35) };
    },

    /** Export button: 28pt (40pt touch), 8pt horizontal padding, sm corners, transparent base. */
    get downloadStyle(): ViewStyle {
      return {
        height: actionHeight(),
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: QR_CODE_DOWNLOAD_GAP,
        paddingHorizontal: QR_CODE_DOWNLOAD_PAD_X,
        borderRadius: m().radii.sm,
        borderWidth: 0,
        backgroundColor: "transparent",
        cursor: "pointer",
        userSelect: "none",
        ...pressTransition(axis),
      };
    },

    /** Hover: `hover` fill. */
    get downloadHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },

    /** Active: `active` fill + 0.97 press scale. */
    get downloadActiveStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-active"), scale: 0.97 };
    },

    /** Keyboard focus halo. */
    get downloadFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },

    get downloadContentStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: QR_CODE_DOWNLOAD_GAP,
      };
    },

    get downloadIconSize(): number {
      return QR_CODE_DOWNLOAD_ICON_SIZE;
    },

    /** Icon tint: ink while hovered, secondary otherwise. */
    downloadIconTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-secondary");
    },

    /** Button label: 12pt/500 secondary, ink while hovered. */
    downloadLabelStyle(hovered: boolean): TextStyle {
      const fs = m().text.xs ?? 12;
      return {
        fontSize: fs,
        fontWeight: 500,
        color: toneColor(hovered ? "tone-ink" : "tone-ink-secondary"),
        lineHeight: Math.round(fs * 1.35),
        numberOfLines: 1,
      };
    },

    /** Touch hit slop widening the 40pt touch button to 44pt (none with a pointer). */
    get downloadHitSlop(): number | undefined {
      if (axis.pointer) return undefined;
      const slop = Math.max(0, (44 - actionHeight()) / 2);
      return slop > 0 ? slop : undefined;
    },

    /** Overflow alert: centered column, 8pt gap, danger edge + soft fill, lg corners, 16pt padding. */
    get errorStyle(): ViewStyle {
      return {
        alignItems: "center",
        justifyContent: "center",
        gap: QR_CODE_ERROR_GAP,
        padding: QR_CODE_ERROR_PADDING,
        borderRadius: m().radii.lg,
        borderWidth: 1,
        borderCurve: "continuous",
        borderColor: toneColor("tone-danger-border"),
        backgroundColor: toneColor("tone-danger-soft"),
        ...(read(options.style) ?? {}),
      };
    },

    /** Overflow inner column: width clamp(120, size, 220), 6pt gap. */
    get errorContentStyle(): ViewStyle {
      return {
        width: Math.max(QR_CODE_ERROR_CONTENT_MIN, Math.min(size(), QR_CODE_ERROR_CONTENT_MAX)),
        alignItems: "center",
        gap: QR_CODE_ERROR_INNER_GAP,
      };
    },

    get errorIconWrapStyle(): ViewStyle {
      return {
        width: QR_CODE_ERROR_ICON_SIZE,
        height: QR_CODE_ERROR_ICON_SIZE,
        alignItems: "center",
        justifyContent: "center",
      };
    },

    get errorIconSize(): number {
      return QR_CODE_ERROR_ICON_SIZE;
    },

    get errorIconTint(): string {
      return toneColor("tone-danger");
    },

    /** Title: 14pt/600 danger-ink, centered. */
    get errorTitleStyle(): TextStyle {
      const fs = m().text.caption ?? 14;
      return {
        fontSize: fs,
        fontWeight: 600,
        color: toneColor("tone-danger-ink"),
        lineHeight: Math.round(fs * 1.35),
        textAlign: "center",
      };
    },

    /** Detail: 12pt muted tabular, centered. */
    get errorDetailStyle(): TextStyle {
      const fs = m().text.xs ?? 12;
      return {
        fontSize: fs,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        lineHeight: Math.round(fs * 1.35),
        textAlign: "center",
      };
    },
  };
}
