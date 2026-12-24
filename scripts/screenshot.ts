#!/usr/bin/env node
/**
 * Gallery screenshot script: runs gallery/.shots/Screenshots.test.tsx on a
 * real NSH target and writes docs/screenshots/gallery/{light,dark}.png.
 *
 * Usage:
 *   node scripts/screenshot.ts                # macos on macOS, else web
 *   node scripts/screenshot.ts --target web   # explicit target
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const targetIdx = process.argv.indexOf("--target");
const target = targetIdx >= 0 ? process.argv[targetIdx + 1] : process.platform === "darwin" ? "macos" : "web";
if (!target) {
  console.error("missing --target value");
  process.exit(2);
}

const outDir = join(ROOT, "docs/screenshots/gallery");
mkdirSync(outDir, { recursive: true });
console.log(`capturing gallery screenshots (target ${target}) -> docs/screenshots/gallery/{light,dark}.png`);
const res = spawnSync("nsh", ["test", "--target", target, "gallery/.shots/Screenshots.test.tsx"], {
  cwd: ROOT,
  stdio: "inherit",
});
if (res.status !== 0) process.exit(res.status ?? 1);
let ok = true;
for (const name of ["light", "dark"]) {
  const file = join(outDir, `${name}.png`);
  if (!existsSync(file) || statSync(file).size < 1000) {
    console.error(`missing or empty screenshot: ${file}`);
    ok = false;
  } else {
    console.log(`${name}.png ${statSync(file).size} bytes`);
  }
}
process.exit(ok ? 0 : 1);
