// Pure color-math tests for packages/tone/src/color.ts (ported from Tone).
// Run: node --test tests/color.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import {
  computeApcaLc,
  computeWcagContrast,
  ensureContrastL,
  hexToOklch,
  hexWithAlpha,
  normalizeHexOrNull,
  oklchToHex,
  parseHexColor,
  pickReadableForeground,
} from "../packages/tone/src/color.ts";

test("hex parsing and normalization", () => {
  assert.deepEqual(parseHexColor("#fff"), { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(parseHexColor("#09090b"), { r: 9, g: 9, b: 11, a: 1 });
  assert.equal(normalizeHexOrNull("rgba(9, 9, 11, 0.5)"), "#09090b");
  assert.equal(normalizeHexOrNull("not-a-color"), null);
  assert.equal(hexWithAlpha("#006fca", 0.28), "rgba(0, 111, 202, 0.28)");
});

test("WCAG contrast matches Tone's calibrated values", () => {
  const inkLight = computeWcagContrast("#09090b", "#ffffff");
  assert.equal(inkLight.ratio, 19.9);
  assert.equal(inkLight.grade, "AAA");
  assert.equal(inkLight.passesAA, true);

  const muted = computeWcagContrast("#505056", "#ffffff");
  assert.equal(muted.ratio, 8.01);

  const faint = computeWcagContrast("#64646b", "#f4f4f5");
  assert.equal(faint.ratio, 5.34);

  const warningOnSolid = computeWcagContrast("#09090b", "#ffc53d");
  assert.ok(warningOnSolid.ratio >= 7);

  // Alpha foreground composites over the backdrop.
  const alpha = computeWcagContrast("rgba(9, 9, 11, 0.5)", "#ffffff");
  assert.ok(alpha.ratio > 3 && alpha.ratio < 19.9);
});

test("APCA matches Tone's calibrated values", () => {
  assert.equal(computeApcaLc("#09090b", "#ffffff"), 106);
  assert.equal(computeApcaLc("#fafafa", "#0a0a0b"), 104);
  assert.equal(computeApcaLc("#505056", "#ffffff"), 88);
});

test("OKLCH conversion round-trips within gamut", () => {
  for (const hex of ["#cc3a1d", "#006fca", "#5b5bd6", "#7c3aed", "#1a7e64", "#09090b"]) {
    const ok = hexToOklch(hex);
    const back = oklchToHex(ok.l, ok.c, ok.h);
    assert.equal(back, hex, `${hex} -> oklch -> ${back}`);
  }
  // Out-of-gamut chroma is clamped into sRGB, not NaN.
  const clamped = oklchToHex(0.55, 0.5, 295);
  assert.match(clamped, /^#[0-9a-f]{6}$/);
});

test("ensureContrastL raises contrast to the requested ratio", () => {
  const fixed = ensureContrastL(hexToOklch("#ffc53d"), "#ffffff", "darker", 4.6);
  assert.ok(computeWcagContrast(fixed, "#ffffff").ratio >= 4.6);
  const dark = ensureContrastL(hexToOklch("#006fca"), "#0a0a0b", "lighter", 5.0);
  assert.ok(computeWcagContrast(dark, "#0a0a0b").ratio >= 5.0);
});

test("pickReadableForeground prefers the readable ink with APCA tie-break", () => {
  assert.equal(pickReadableForeground("#c6292e", "#ffffff", "#111110"), "#ffffff");
  assert.equal(pickReadableForeground("#ffc53d", "#ffffff", "#111110"), "#111110");
  assert.equal(pickReadableForeground("#fafafa", "#ffffff", "#111110"), "#111110");
});
