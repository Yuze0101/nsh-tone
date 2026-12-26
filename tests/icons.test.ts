// Logic/guard tests for the icon pipeline (`scripts/build-icons.ts`).
// Run: node --test tests/icons.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildIcons, loadIcons } from "../scripts/build-icons.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const built = buildIcons();
const { icons, map } = loadIcons();

test("generated icon artifacts on disk are up to date", () => {
  for (const [path, content] of Object.entries(built.files)) {
    const rel = path.replace(`${ROOT}/`, "");
    assert.ok(existsSync(path), `${rel} missing; run node scripts/build-icons.ts`);
    assert.equal(readFileSync(path, "utf8"), content, `${rel} is stale; run node scripts/build-icons.ts`);
  }
});

test("Lucide subset has 67 icons, each with non-empty drawable elements", () => {
  assert.equal(Object.keys(icons).length, 67);
  assert.equal(built.stats.icons, 67);
  assert.equal(built.stats.nativeKeys, 42);
  const tags = new Set(["path", "circle", "ellipse", "rect", "line", "polyline", "polygon"]);
  for (const [name, elements] of Object.entries(icons)) {
    assert.ok(elements.length > 0, `${name} is empty`);
    for (const el of elements) {
      assert.ok(tags.has(el.tag), `${name}: unexpected tag ${el.tag}`);
      if (el.tag === "path") assert.ok(el.d.length > 3, `${name}: empty path`);
      if (el.tag === "polyline" || el.tag === "polygon") {
        assert.ok(el.points.split(/[\s,]+/).every((n) => !Number.isNaN(Number(n))), `${name}: bad points`);
      }
    }
  }
});

test("native icon map covers all 42 Tone native keys and resolves to the bundled subset", () => {
  assert.equal(Object.keys(map).length, 42);
  for (const key of ["search", "bell", "trash", "warning", "error", "success", "x-circle", "sun-moon", "arrow-up-right"]) {
    assert.ok(key in map, `missing native key ${key}`);
    assert.ok(map[key]!.lucide in icons, `${key} -> ${map[key]!.lucide} missing from Lucide subset`);
  }
  assert.equal(map.warning!.lucide, "triangle-alert");
  assert.equal(map.error!.lucide, "circle-alert");
  assert.equal(map.success!.lucide, "circle-check");
  assert.equal(map.sparkles!.lucide, "cpu");
});

test("all 24 named ToneIcon* components + generic ToneIcon (25) are exported", () => {
  const source = readFileSync(join(ROOT, "packages/tone/src/icons.tsx"), "utf8");
  const named = [...source.matchAll(/export function (ToneIcon[A-Za-z0-9]*)\(/g)].map((m) => m[1]);
  assert.equal(named.includes("ToneIcon"), true);
  const wrappers = named.filter((n) => n !== "ToneIcon");
  assert.equal(wrappers.length, 24, `expected 24 named icons, got ${wrappers.join(", ")}`);
  assert.equal(new Set(named).size, 25);
  for (const suffix of [
    "Bell", "Trash", "Send", "Search", "Settings", "Refresh", "Check", "Copy", "Sparkles",
    "SunMoon", "Lock", "Menu", "Heart", "Bookmark", "Folder", "Terminal", "Download", "Upload",
    "Eye", "Zap", "Shield", "Plus", "ArrowRight", "Layers",
  ]) {
    assert.ok(wrappers.includes(`ToneIcon${suffix}`), `missing ToneIcon${suffix}`);
  }
});

test("icon sizes are exactly 12/14/16/20/24 and source ships the Lucide license", () => {
  const source = readFileSync(join(ROOT, "packages/tone/src/icons.tsx"), "utf8");
  assert.match(source, /TONE_ICON_SIZES = \{ xs: 12, sm: 14, md: 16, lg: 20, xl: 24 \}/);
  assert.match(source, /TONE_ICON_STROKE = 1\.5/);
  assert.ok(existsSync(join(ROOT, "theme/icons/lucide/LICENSE")));
  assert.match(readFileSync(join(ROOT, "theme/icons/lucide/LICENSE"), "utf8"), /ISC License/);
  const svgFiles = readdirSync(join(ROOT, "theme/icons/lucide")).filter((f) => f.endsWith(".svg"));
  assert.equal(svgFiles.length, 67);
});
