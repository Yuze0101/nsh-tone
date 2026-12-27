// Gallery skeleton + test harness + screenshot artifact checks (W-09).
// Run: node --test tests/gallery.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("gallery manifest uses the generated Tone theme and tailwind extension", () => {
  const nsh = JSON.parse(readFileSync(join(ROOT, "gallery/nsh.json"), "utf8"));
  assert.equal(nsh.name, "NSH Tone Gallery");
  assert.equal(resolve(ROOT, "gallery", nsh.theme), join(ROOT, "packages/tone/theme/tone.theme.json"));
  const tailwind = JSON.parse(readFileSync(join(ROOT, "packages/tone/theme/tailwind.json"), "utf8"));
  assert.deepEqual(nsh.tailwind, tailwind, "gallery nsh.json tailwind drifted from packages/tone/theme/tailwind.json");
  assert.equal(nsh.dependencies["nsh-tone"].path, "../packages/tone");
  assert.ok(existsSync(join(ROOT, "gallery/tsconfig.json")));
  assert.ok(existsSync(join(ROOT, "gallery/App.tsx")));
  assert.ok(existsSync(join(ROOT, "gallery/App.test.tsx")));
  assert.ok(existsSync(join(ROOT, "gallery/.shots/Screenshots.test.tsx")));
});

test("harness scripts exist and are wired", () => {
  for (const file of ["scripts/run-tests.ts", "scripts/screenshot.ts", "tests/README.md"]) {
    assert.ok(existsSync(join(ROOT, file)), `missing ${file}`);
  }
  const runner = readFileSync(join(ROOT, "scripts/run-tests.ts"), "utf8");
  assert.match(runner, /tests\/.*\.test\.ts|\.endsWith\("\.test\.ts"\)/);
  assert.match(runner, /nsh/);
  const shots = readFileSync(join(ROOT, "scripts/screenshot.ts"), "utf8");
  assert.match(shots, /--target/);
  assert.match(shots, /Screenshots\.test\.tsx/);
  assert.match(shots, /process\.platform === "darwin" \? "macos" : "web"/);
});

test("gallery light/dark screenshots are real PNGs with expected size", () => {
  for (const name of ["light", "dark"]) {
    const file = join(ROOT, "docs/screenshots/gallery", `${name}.png`);
    assert.ok(existsSync(file), `missing ${name}.png`);
    const data = readFileSync(file);
    assert.ok(statSync(file).size > 10_000, `${name}.png too small`);
    assert.equal(data.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", `${name}.png is not a PNG`);
    // IHDR width/height (big-endian at bytes 16..24).
    assert.equal(data.readUInt32BE(16), 1100);
    assert.equal(data.readUInt32BE(20), 45660);
  }
  // The two appearances must differ (not a duplicated image).
  const light = readFileSync(join(ROOT, "docs/screenshots/gallery/light.png"));
  const dark = readFileSync(join(ROOT, "docs/screenshots/gallery/dark.png"));
  assert.notDeepEqual(light, dark);
});

test("component screenshots are real light/dark PNGs", () => {
  for (const [id, w, h] of [
    ["button", 760, 480],
    ["input", 760, 620],
    ["textarea", 760, 520],
    ["checkbox", 760, 420],
    ["radio-group", 760, 620],
    ["switch", 760, 480],
    ["slider", 760, 620],
    ["select", 760, 560],
    ["combobox", 760, 400],
    ["dialog", 760, 560],
    ["sheet", 760, 560],
    ["popover", 760, 420],
    ["tooltip", 760, 220],
    ["dropdown-menu", 760, 420],
    ["tabs", 760, 360],
    ["accordion", 760, 500],
    ["toaster", 760, 300],
    ["progress", 760, 420],
    ["badge", 760, 360],
    ["card", 760, 360],
    ["separator", 760, 240],
    ["kbd", 760, 180],
    ["label", 760, 190],
    ["field", 760, 270],
    ["spinner", 760, 230],
    ["skeleton", 760, 290],
    ["copy-button", 760, 190],
    ["stateful-button", 760, 190],
    ["toggle", 760, 190],
    ["toggle-group", 760, 190],
    ["toolbar", 760, 200],
    ["scroll-area", 760, 260],
    ["split-button", 760, 320],
    ["carousel", 760, 350],
    ["sound", 760, 240],
    ["number-field", 760, 290],
    ["otp-input", 760, 310],
    ["calendar", 760, 410],
    ["date-picker", 760, 470],
    ["time-picker", 760, 350],
    ["color-picker", 760, 520],
    ["rich-text-editor", 760, 520],
    ["confirm-dialog", 760, 440],
    ["drawer", 760, 440],
  ["hover-card", 760, 440],
  ["context-menu", 760, 400],
  ["command-dialog", 760, 520],
  ["menubar", 760, 420],
  ["pagination", 760, 300],
  ["collapsible", 760, 560],
  ["tree-view", 760, 700],
  ["meter", 760, 440],
  ["table", 760, 500],
  ["data-table", 760, 590],
  ["code-block", 760, 780],
  ["prose", 760, 840],
  ["mobile-nav-stack", 760, 530],
  ["button-group", 760, 440],
  ["aspect-ratio", 760, 440],
  ["inline-edit", 760, 320],
  ["rating", 760, 380],
  ["mark", 760, 280],
  ["motion-root", 760, 280],
  ["density-toggle", 760, 380],
  ["font-size-control", 760, 360],
  ["input-group", 760, 310],
  ["checkbox-group", 760, 570],
  ["preset-tile", 760, 470],
  ["tag-input", 760, 380],
  ["file-dropzone", 760, 810],
  ["form", 760, 430],
  ["tree-select", 760, 460],
  ["transfer", 760, 820],
  ["lightbox", 760, 820],
  ["segmented-control", 760, 300],
  ["locale-switcher", 760, 260],
  ["model-switcher", 760, 560],
  ["thinking-shimmer", 760, 291],
  ["mobile-search-bar", 760, 395],
  ["index-bar", 760, 465],
  ["infinite-scroll", 760, 506],
  ["number-keyboard", 760, 730],
  ["list-cell", 760, 517],
  ["sticky-action-bar", 760, 326],
  ["audio-player", 760, 366],
  ["hover-highlight", 760, 464],
  ["morph-card", 760, 424],
  ["presence", 760, 244],
  ["arc-slider", 760, 358],
  ["mention-input", 760, 434],
  ["signature-pad", 760, 616],
  ["tour", 760, 460],
  ["navigation-menu", 760, 330],
  ["progress-ring", 760, 440],
  ["rolling-number", 760, 471],
  ["qr-code", 760, 580],
  ["transition-panel", 760, 394],
  ["page-transition", 760, 461],
  ["animated-list", 760, 509],
  ["wheel-picker", 760, 565],
  ["avatar", 760, 548],
  ["virtual-data-grid", 800, 553],
  ["line-area-chart", 800, 442],
  ["bar-chart", 800, 442],
  ["donut-chart", 800, 330],
  ["sparkline", 800, 246],
  ["heatmap-grid", 800, 310],
  ["breakdown-bar", 800, 249],
  ["combo-chart", 800, 478],
  ["matrix-heatmap", 800, 422],
  ["funnel-chart", 800, 746],
  ["radial-gauge", 800, 302],
  ["chart-card", 800, 561],
  ["chart-sync-provider", 800, 501],
  ["stream-markdown", 800, 685],
  ["reasoning-panel", 800, 339],
  ["inline-review", 800, 356],
  ["diff-viewer", 800, 402],
  ["agent-tree", 800, 529],
  ["token-meter", 800, 476],
  ["sources-bar", 800, 343],
  ["agent-plan-card", 800, 410],
  ["artifact-canvas", 800, 570],
  ["chat-thread", 800, 502],
  ["tool-call-card", 800, 366],
  ["context-tray", 800, 651],
  ["agent-graph", 800, 453],
  ["glass", 800, 556],
  ["glass-pill", 800, 541],
  ["progressive-blur", 800, 554],
  ["scroll-header", 800, 478],
  ["fluid-tray", 800, 434],
  ["dynamic-pill", 800, 807],
  ["selection-toolbar", 800, 374],
  ["spatial-stage", 800, 420],
  ["slide-to-confirm", 800, 230],
  ["mobile-header", 800, 480],
  ["bottom-tab-bar", 800, 480],
  ["floating-dock", 800, 460],
  ["action-sheet", 800, 578],
  ["swipe-row", 800, 478],
  ["pull-refresh", 800, 430],
  ["desktop-titlebar", 800, 400],
  ["date-range-picker", 800, 500],
  ["field-group", 800, 760],
  ["filter-bar", 800, 460],
  ["date-time-picker", 800, 600],
  ["cascader", 800, 460],
  ["shortcut-sheet", 800, 600],
  ["image-compare", 800, 780],
  ["empty-state", 800, 560],
  ["split-pane", 800, 540],
  ["page-header", 800, 260],
  ["settings-section", 800, 360],
  ["app-shell", 800, 460],
  ] as const) {
    for (const name of ["light", "dark"]) {
      const file = join(ROOT, "docs/screenshots", id, `${name}.png`);
      assert.ok(existsSync(file), `missing ${id}/${name}.png`);
      const data = readFileSync(file);
      assert.ok(statSync(file).size > 5_000, `${id}/${name}.png too small`);
      assert.equal(data.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
      assert.equal(data.readUInt32BE(16), w);
      assert.equal(data.readUInt32BE(20), h);
    }
    const light = readFileSync(join(ROOT, "docs/screenshots", id, "light.png"));
    const dark = readFileSync(join(ROOT, "docs/screenshots", id, "dark.png"));
    assert.notDeepEqual(light, dark);
  }
});
