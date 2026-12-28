// Logic/guard tests for the Tone -> NSH theme pipeline (`scripts/build-theme.ts`).
// Run: node --test tests/theme.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTheme } from "../scripts/build-theme.ts";
import {
  TONE_CANVAS_PRESETS_SCHEMA,
  TONE_DEFAULT_CANVAS_SCHEMA,
  validateToneTokenSchema,
} from "../theme/schema/index.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const built = buildTheme();

test("schema invariants hold (same validator as Tone build-tokens.ts)", () => {
  const result = validateToneTokenSchema();
  assert.equal(result.ok, true);
  assert.equal(result.checkedCanvases, TONE_CANVAS_PRESETS_SCHEMA.length);
});

test("generated artifacts on disk are up to date", () => {
  for (const [path, content] of Object.entries(built.files)) {
    const rel = path.replace(`${ROOT}/`, "");
    assert.ok(existsSync(path), `${rel} missing; run node scripts/build-theme.ts`);
    assert.equal(readFileSync(path, "utf8"), content, `${rel} is stale; run node scripts/build-theme.ts`);
  }
});

test("every Tone token name is classified", () => {
  assert.equal(built.report.coverage.total, 362);
  assert.equal(built.report.tokens.toneManifest, 362);
  assert.deepEqual(built.report.coverage.byDestination, {
    "theme-color": 149,
    "finishes.ts (W-04)": 32,
    "theme-number": 140,
    "looks corner-squircle / rounded-full (W-05); NSH default superellipse(1.7) on the web / 0.6 smoothing native": 1,
    "tailwind.json ease + motion.ts (W-04)": 12,
    "theme-font": 4,
    "tailwind.json leading": 6,
    "semantic.ts TONE_RESPONSIVE_REFERENCE (safeArea/layout helpers in W-04)": 8,
    "semantic.ts TONE_TYPOGRAPHY_SCHEMA.displayText (responsive helper in W-04)": 3,
    "tailwind.json tracking": 7,
  });
});

test("contrast checks all pass and match Tone's calibrated values", () => {
  assert.equal(built.report.contrast.failed, 0);
  assert.equal(built.report.contrast.total, 52);
  const find = (polarity: string, name: string) =>
    built.report.checks.find((c) => c.polarity === polarity && c.name === name)!;
  const inkLight = find("light", "ink on bg");
  assert.equal(inkLight.wcag, 19.9);
  assert.equal(inkLight.apca, 105.9);
  const inkDark = find("dark", "ink on bg");
  assert.equal(inkDark.wcag, 18.96);
  assert.equal(inkDark.apca, 104.4);
  for (const c of built.report.checks) {
    assert.ok(c.wcag >= c.minWcag, `${c.polarity} ${c.name} WCAG ${c.wcag} < ${c.minWcag}`);
    assert.ok(c.apca >= c.minApca, `${c.polarity} ${c.name} APCA ${c.apca} < ${c.minApca}`);
  }
});

test("theme JSON values are NSH-readable: no clamp/env/ms units, no dangling vars", () => {
  const { theme, light, dark } = built.themeJson.cssVars;
  const all: Record<string, string | number> = { ...theme, ...light, ...dark };
  for (const [name, value] of Object.entries(all)) {
    assert.match(name, /^[a-z0-9-]+$/, `invalid token name: ${name}`);
    assert.ok(!["undefined", "NaN"].includes(String(value)), `${name} has bad value`);
    if (typeof value === "string") {
      assert.doesNotMatch(value, /\b(clamp|env|vw|vh|ms|ch)\b/, `${name} uses an unsupported unit: ${value}`);
    }
  }
  for (const [name, value] of Object.entries(all)) {
    if (typeof value === "string") {
      for (const m of value.matchAll(/var\(--([a-z0-9-]+)\)/g)) {
        assert.ok(m[1]! in all, `${name} references missing token --${m[1]}`);
      }
    }
  }
  assert.equal(Object.keys(light).length, Object.keys(dark).length);
  for (const key of Object.keys(light)) assert.ok(key in dark, `${key} missing in dark`);
  for (const [key, value] of Object.entries(theme)) {
    assert.ok(key.startsWith("font-") ? typeof value === "string" : typeof value === "string" || typeof value === "number", `bad theme value for ${key}`);
  }
});

test("NSH built-in tokens map onto raw Tone tokens", () => {
  const { light, theme } = built.themeJson.cssVars;
  assert.equal(light.background, "var(--tone-bg)");
  assert.equal(light.foreground, "var(--tone-ink)");
  assert.equal(light.primary, "var(--tone-primary)");
  assert.equal(light["primary-foreground"], "var(--tone-ink-on-primary)");
  assert.equal(light.destructive, "var(--tone-danger-solid)");
  assert.equal(light["chart-1"], "var(--tone-chart-1)");
  assert.equal(light["tone-primary"], TONE_DEFAULT_CANVAS_SCHEMA.light.primary);
  assert.equal(light["tone-bg"], TONE_DEFAULT_CANVAS_SCHEMA.light.bg);
  assert.equal(theme.radius, "10px");
  assert.equal(theme["tone-radius-md"], "10px");
  assert.equal(theme["font-sans"], built.themeJson.cssVars.theme["font-sans"]);
});

test("tailwind.json covers scale extensions and stays sync with the check app", () => {
  const tw = built.tailwind as Record<string, Record<string, unknown>>;
  assert.deepEqual(Object.keys(tw.radius), ["sm", "md", "lg", "xl", "pill"]);
  assert.equal(tw.radius.md, 10);
  assert.equal(tw.fontSize.sm, 13);
  assert.equal(tw.fontSize["2xl"], 25);
  assert.equal(tw.leading.body, 1.62);
  assert.equal(tw.tracking.display, -0.024);
  assert.equal(tw.ease.out.length, 4);
  assert.equal(tw.ease["dialog-spring"][1], 1);
  assert.equal(tw.blur.glass, 14);
  assert.equal(tw.breakpoints.lg, 1024);
  assert.equal(tw.container.editorial, 1440);

  const appDir = join(ROOT, "tests/theme-check");
  const nsh = JSON.parse(readFileSync(join(appDir, "nsh.json"), "utf8"));
  assert.deepEqual(nsh.tailwind, built.tailwind, "tests/theme-check/nsh.json tailwind drifted from tailwind.json");
  const themePath = resolve(appDir, nsh.theme);
  assert.equal(themePath, join(ROOT, "packages/tone/theme/tone.theme.json"));
  assert.ok(existsSync(themePath));
});
