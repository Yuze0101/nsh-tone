// Source guard for the NSH Tone look layer: looks take every colour from the
// theme/finishes (tokens), never from colour literals or default Tailwind
// palettes. Mirrors NSH's `website/tests/gallery-ui-colors.test.ts`.
// Run: node --test tests/look-guard.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCANNED = ["packages/tone/src/looks", "packages/tone/src/ui"];

const rules: [string, RegExp][] = [
  ["a hex color literal", /#[0-9a-fA-F]{3,8}\b/],
  ["an rgb()/rgba() literal", /\brgba?\(/],
  ["an hsl()/hsla() literal", /\bhsla?\(/],
  ["an oklch()/oklab() literal", /\bokl(?:ch|ab)\(/],
  ["a color-mix() literal", /\bcolor-mix\(/],
  ["an arbitrary color class", /\b(?:text|bg|border|fill|stroke|ring|outline|from|via|to)-\[#/],
  ["a value spliced into a class", /-\[\$\{/],
  ["a default Tailwind palette class", /\b(?:text|bg|border|fill|stroke|ring|outline|from|via|to)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/],
  ["a named CSS color literal", /(?:color|backgroundColor|borderColor|boxShadow|tint|tintColor)\s*:\s*["'](?:white|black|red|blue|green|transparent\b(?!["']))/],
];

/** Strip comments (an issue reference like `#1026` or a prose colour is not code). */
function code(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
}

export function violations(source: string): string[] {
  const found: string[] = [];
  code(source)
    .split("\n")
    .forEach((line, i) => {
      for (const [what, pattern] of rules) {
        if (pattern.test(line)) found.push(`${i + 1}: ${what}: ${line.trim()}`);
      }
    });
  return found;
}

function files(path: string): string[] {
  const full = join(ROOT, path);
  if (!existsSync(full)) return [];
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;
      const p = join(dir, entry.name);
      if (entry.isDirectory()) walk(p);
      else if (/\.(?:ts|tsx)$/.test(entry.name) && !entry.name.endsWith(".d.ts")) {
        out.push(p.slice(ROOT.length + 1));
      }
    }
  };
  walk(full);
  return out;
}

test("the guard detects literals and spliced values in code, not in comments", () => {
  assert.equal(violations('const a = "#c6ef6a";').length, 1);
  assert.equal(violations('borderColor: "rgba(0,0,0,0)",').length, 1);
  assert.equal(violations('color: "hsl(80 70% 60%)",').length, 1);
  assert.equal(violations('boxShadow: "0 0 0 3px oklch(0.5 0.1 200)",').length, 1);
  assert.equal(violations('class: "text-[#fff] p-2",').length, 2);
  assert.equal(violations("class: `text-[${ui().text}]`,").length, 1);
  assert.equal(violations('class: "bg-zinc-100",\nclass: "text-slate-900",').length, 2);
  assert.equal(violations("// see #1026: rgba(0,0,0,0.4)\nconst c = colors.text;").length, 0);
  assert.equal(violations('/* #ffffff */ const c = token("tone-ink");').length, 0);
  assert.equal(violations('const url = "https://example.com/#top";').length, 0);
});

test("the look modules take every colour from theme tokens and finishes", () => {
  const report: string[] = [];
  const scanned = SCANNED.flatMap(files);
  assert.ok(scanned.length >= 10, `expected look modules, found ${scanned.length}`);
  for (const file of scanned) {
    for (const line of violations(readFileSync(join(ROOT, file), "utf8"))) {
      report.push(`${file}:${line}`);
    }
  }
  assert.deepEqual(report, []);
});

test("all ten look families exist", () => {
  const dir = join(ROOT, "packages/tone/src/looks");
  for (const name of [
    "button",
    "field",
    "listbox",
    "menu",
    "overlay",
    "surface",
    "choice",
    "tabs",
    "meter",
    "disclosure",
  ]) {
    assert.ok(existsSync(join(dir, `${name}.ts`)), `missing look family ${name}.ts`);
  }
});
