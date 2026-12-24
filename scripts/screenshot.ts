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

const EXPECTED: Array<[string, string]> = [
  ["gallery", "light"],
  ["gallery", "dark"],
  ["button", "light"],
  ["button", "dark"],
  ["input", "light"],
  ["input", "dark"],
  ["textarea", "light"],
  ["textarea", "dark"],
  ["checkbox", "light"],
  ["checkbox", "dark"],
  ["radio-group", "light"],
  ["radio-group", "dark"],
  ["switch", "light"],
  ["switch", "dark"],
  ["slider", "light"],
  ["slider", "dark"],
  ["select", "light"],
  ["select", "dark"],
  ["combobox", "light"],
  ["combobox", "dark"],
  ["dialog", "light"],
  ["dialog", "dark"],
  ["sheet", "light"],
  ["sheet", "dark"],
  ["popover", "light"],
  ["popover", "dark"],
  ["tooltip", "light"],
  ["tooltip", "dark"],
  ["dropdown-menu", "light"],
  ["dropdown-menu", "dark"],
  ["tabs", "light"],
  ["tabs", "dark"],
  ["accordion", "light"],
  ["accordion", "dark"],
  ["toaster", "light"],
  ["toaster", "dark"],
  ["progress", "light"],
  ["progress", "dark"],
  ["badge", "light"],
  ["badge", "dark"],
  ["card", "light"],
  ["card", "dark"],
  ["separator", "light"],
  ["separator", "dark"],
  ["kbd", "light"],
  ["kbd", "dark"],
  ["label", "light"],
  ["label", "dark"],
  ["field", "light"],
  ["field", "dark"],
  ["spinner", "light"],
  ["spinner", "dark"],
  ["skeleton", "light"],
  ["skeleton", "dark"],
  ["copy-button", "light"],
  ["copy-button", "dark"],
  ["stateful-button", "light"],
  ["stateful-button", "dark"],
  ["toggle", "light"],
  ["toggle", "dark"],
  ["toggle-group", "light"],
  ["toggle-group", "dark"],
  ["toolbar", "light"],
  ["toolbar", "dark"],
  ["scroll-area", "light"],
  ["scroll-area", "dark"],
  ["split-button", "light"],
  ["split-button", "dark"],
  ["carousel", "light"],
  ["carousel", "dark"],
  ["sound", "light"],
  ["sound", "dark"],
  ["number-field", "light"],
  ["number-field", "dark"],
  ["otp-input", "light"],
  ["otp-input", "dark"],
  ["calendar", "light"],
  ["calendar", "dark"],
  ["date-picker", "light"],
  ["date-picker", "dark"],
  ["time-picker", "light"],
  ["time-picker", "dark"],
  ["color-picker", "light"],
  ["color-picker", "dark"],
  ["rich-text-editor", "light"],
  ["rich-text-editor", "dark"],
  ["confirm-dialog", "light"],
  ["confirm-dialog", "dark"],
  ["drawer", "light"],
  ["drawer", "dark"],
  ["hover-card", "light"],
  ["hover-card", "dark"],
  ["context-menu", "light"],
  ["context-menu", "dark"],
  ["command-dialog", "light"],
  ["command-dialog", "dark"],
  ["menubar", "light"],
  ["menubar", "dark"],
  ["pagination", "light"],
  ["pagination", "dark"],
  ["collapsible", "light"],
  ["collapsible", "dark"],
  ["tree-view", "light"],
  ["tree-view", "dark"],
  ["meter", "light"],
  ["meter", "dark"],
  ["table", "light"],
  ["table", "dark"],
  ["data-table", "light"],
  ["data-table", "dark"],
  ["code-block", "light"],
  ["code-block", "dark"],
  ["prose", "light"],
  ["prose", "dark"],
  ["mobile-nav-stack", "light"],
  ["mobile-nav-stack", "dark"],
  ["button-group", "light"],
  ["button-group", "dark"],
  ["aspect-ratio", "light"],
  ["aspect-ratio", "dark"],
  ["inline-edit", "light"],
  ["inline-edit", "dark"],
  ["rating", "light"],
  ["rating", "dark"],
  ["mark", "light"],
  ["mark", "dark"],
  ["motion-root", "light"],
  ["motion-root", "dark"],
  ["density-toggle", "light"],
  ["density-toggle", "dark"],
  ["font-size-control", "light"],
  ["font-size-control", "dark"],
  ["input-group", "light"],
  ["input-group", "dark"],
  ["checkbox-group", "light"],
  ["checkbox-group", "dark"],
  ["preset-tile", "light"],
  ["preset-tile", "dark"],
  ["tag-input", "light"],
  ["tag-input", "dark"],
  ["file-dropzone", "light"],
  ["file-dropzone", "dark"],
  ["form", "light"],
  ["form", "dark"],
  ["tree-select", "light"],
  ["tree-select", "dark"],
  ["transfer", "light"],
  ["transfer", "dark"],
  ["lightbox", "light"],
  ["lightbox", "dark"],
  ["segmented-control", "light"],
  ["segmented-control", "dark"],
  ["locale-switcher", "light"],
  ["locale-switcher", "dark"],
  ["floating-bar", "light"],
  ["floating-bar", "dark"],
  ["breadcrumb", "light"],
  ["breadcrumb", "dark"],
  ["stepper", "light"],
  ["stepper", "dark"],
  ["sidebar-nav", "light"],
  ["sidebar-nav", "dark"],
];
for (const [dir] of EXPECTED) mkdirSync(join(ROOT, "docs/screenshots", dir), { recursive: true });
console.log(`capturing screenshots (target ${target}): ${EXPECTED.map(([d, n]) => `${d}/${n}.png`).join(", ")}`);
const res = spawnSync("nsh", ["test", "--target", target, "gallery/.shots/Screenshots.test.tsx"], {
  cwd: ROOT,
  stdio: "inherit",
});
if (res.status !== 0) process.exit(res.status ?? 1);
let ok = true;
for (const [dir, name] of EXPECTED) {
  const file = join(ROOT, "docs/screenshots", dir, `${name}.png`);
  if (!existsSync(file) || statSync(file).size < 1000) {
    console.error(`missing or empty screenshot: ${file}`);
    ok = false;
  } else {
    console.log(`${dir}/${name}.png ${statSync(file).size} bytes`);
  }
}
process.exit(ok ? 0 : 1);
