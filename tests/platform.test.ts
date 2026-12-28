// W-17 platform acceptance invariants: the platform-check fixture, the matrix
// script, the stamped matrix in docs/platforms.md and the captured screenshots.
// The full target matrix itself is run by `node scripts/platform-matrix.mjs`
// (TUI, web, Linux, GPUI take ~40s together); this guard runs the fast headless
// row and checks the artifacts stay consistent.
// Run: node --test tests/platform.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DOC = join(ROOT, "docs/platforms.md");
const matrix = await import("../scripts/platform-matrix.mjs");

const hasNsh = spawnSync("nsh", ["--version"], { encoding: "utf8" }).status === 0;

test("platform-check fixture and its hidden screenshot test exist and are wired", () => {
  for (const f of [
    "tests/platform-check/App.tsx",
    "tests/platform-check/App.test.tsx",
    "tests/platform-check/nsh.json",
    "tests/platform-check/nsh.lock",
    "tests/platform-check/tsconfig.json",
    "tests/platform-check/.shots/PlatformShots.test.tsx",
    "scripts/platform-matrix.mjs",
    "docs/platforms.md",
  ]) {
    assert.ok(existsSync(join(ROOT, f)), `missing ${f}`);
  }
  const manifest = JSON.parse(readFileSync(join(ROOT, "tests/platform-check/nsh.json"), "utf8"));
  assert.equal(manifest.id, "com.example.nsh-tone-platform-check");
  assert.equal(manifest.dependencies["nsh-tone"].path, "../../packages/tone");

  // The fixture stays compact (gpui lays out only what is on screen) and covers
  // every glass kind, the backdrop switches, ToneGlass/ToneGlassPill/ToneFloatingBar,
  // ToneProgressiveBlur, ToneCard and the native form controls.
  const app = readFileSync(join(ROOT, "tests/platform-check/App.tsx"), "utf8");
  for (const needle of [
    'testID="pk-platform"',
    "glassBackdropSupported()",
    "progressiveBlurUsesSlices()",
    'glassSurfaceLook("floating")',
    'glassSurfaceLook("bar")',
    'glassSurfaceLook("media")',
    'glassSurfaceLook("pillActive")',
    'glassSurfaceLook("nested")',
    'glassLook({ media: true })',
    "<ToneGlass ",
    "<ToneGlassPill ",
    "<ToneFloatingBar ",
    "<ToneProgressiveBlur ",
    "<ToneCard ",
    "<ToneCheckbox ",
    "<ToneSwitch ",
    "<ToneSelect",
    'accessibilityLabel="Check it"',
    "<ToneIcon ",
  ]) {
    assert.ok(app.includes(needle), `platform-check App.tsx covers ${needle}`);
  }
  const spec = readFileSync(join(ROOT, "tests/platform-check/App.test.tsx"), "utf8");
  for (const needle of ["PLATFORM_MATRIX ", "PLATFORM_MATRIX_SURFACE ", "PLATFORM_MATRIX_A11Y ", "nsh-tui-cells", "screenshot()"]) {
    assert.ok(spec.includes(needle), `platform-check App.test.tsx emits ${needle}`);
  }
});

test("matrix script: targets, unavailable platforms and table rendering", () => {
  assert.deepEqual(
    matrix.TARGETS.map((t) => t.id),
    ["headless", "tui", "web", "linux", "gpui"]
  );
  assert.deepEqual(
    matrix.UNAVAILABLE.map((t) => t.id),
    ["macos", "windows", "ios", "catalyst", "android"]
  );
  // Backdrop expectations per target (the look layer's rule).
  assert.deepEqual(
    matrix.TARGETS.map((t) => [t.id, t.backdrop]),
    [
      ["headless", true],
      ["tui", false],
      ["web", true],
      ["linux", false],
      ["gpui", false],
    ]
  );
  const rows = [
    {
      id: "tui",
      label: "TUI (terminal cells)",
      command: "nsh test --target tui",
      status: "pass",
      tests: "4/4",
      traits: { name: "linux", os: "linux", idiom: "terminal", desktop: true, backdrop: false, slices: false, iconShown: false, buttonLabel: "Check it", checkboxText: "[✓] Remember", selectText: "Pro▾" },
      surface: { backdrop: false, floating: "#ffffffff", media: "#ffffffff", bar: "#ffffffff" },
      a11y: { iconShown: false, shot: 100 },
      ms: 1,
    },
    {
      id: "macos",
      label: "macos (not on this host)",
      command: "nsh test --target macos",
      status: "unavailable",
      tests: null,
      traits: null,
      surface: null,
      a11y: null,
      reason: "needs a macOS host",
      ms: 1,
    },
  ];
  const table = matrix.renderTable(rows, "2026-12-28");
  assert.match(table, /由 `node scripts\/platform-matrix\.mjs --write` 生成（2026-12-28/);
  assert.match(table, /\| TUI \(terminal cells\) \| `nsh test --target tui` \| pass \| 4\/4 \| linux\/linux\/terminal\/true \| false \/ false \| `#ffffffff \/ #ffffffff \/ #ffffffff` \| false \| Check it \| `\[✓\] Remember` \| `Pro▾` \| 100 B \|/);
  assert.match(table, /\| macos \(not on this host\) \| `nsh test --target macos` \| not run \(needs a macOS host\) \|/);
  // Unavailable platforms are never rendered as passing.
  assert.doesNotMatch(table.split("\n").find((l) => l.includes("macos")), /\| pass \|/);
});

test("docs/platforms.md: stamped matrix, degradation rules and honest gaps", () => {
  const doc = readFileSync(DOC, "utf8");
  const stamped = doc.split("<!-- MATRIX:START -->")[1]?.split("<!-- MATRIX:END -->")[0] ?? "";
  assert.ok(stamped.length > 100, "docs/platforms.md has the stamped matrix between markers");
  for (const needle of [
    "| headless fixture (iOS/phone) | `nsh test` | pass | 4/4 | ios/ios/phone/false | true / true |",
    "| TUI (terminal cells) | `nsh test --target tui` | pass | 4/4 | linux/linux/terminal/true | false / false |",
    "| web (desktop Chrome) | `nsh test --target web` | pass | 4/4 | web/web/desktop/true | true / true |",
    "| Linux (GTK window) | `nsh test --target linux` | pass | 4/4 | linux/linux/desktop/true | false / false |",
    "| GPUI (desktop window) | `nsh test --target gpui` | pass | 4/4 | linux/linux/desktop/true | false / false |",
    "| macos (not on this host) |",
    "| windows (not on this host) |",
    "| ios (not on this host) |",
    "| catalyst (not on this host) |",
    "| android (not on this host) |",
  ]) {
    assert.ok(stamped.includes(needle), `stamped matrix has ${needle}`);
  }
  // The unavailable rows are marked "not run", never pass.
  for (const line of stamped.split("\n").filter((l) => l.includes("(not on this host)"))) {
    assert.match(line, /not run \(/, "unavailable platform is not run");
  }
  // Degradation rules and gaps are documented with the implementation pointers.
  for (const needle of [
    "## 降级规则",
    "glassSurfaceLook(\"floating\")",
    "glassSurfaceLook(\"media\")",
    "ToneProgressiveBlur",
    "ToneArcSlider",
    "ToneLightbox",
    "glassBackdropSupported()",
    "platform.name === \"gpui\"",
    "maskImage",
    "## 平台差异与已知缺口",
    "未做真机/模拟器验收",
  ]) {
    assert.ok(doc.includes(needle), `docs/platforms.md documents ${needle}`);
  }
  // The library really points at the platform rule.
  const surface = readFileSync(join(ROOT, "packages/tone/src/looks/surface.ts"), "utf8");
  assert.ok(surface.includes("glassBackdropSupported()"), "glassSurfaceLook consults glassBackdropSupported");
  const arc = readFileSync(join(ROOT, "packages/tone/src/looks/arc-slider.ts"), "utf8");
  assert.ok(arc.includes("glassBackdropSupported()"), "arc-slider drag lens consults glassBackdropSupported");
  const lightbox = readFileSync(join(ROOT, "packages/tone/src/looks/lightbox.ts"), "utf8");
  assert.ok(!lightbox.includes("toneGlassStyle(\"floating\""), "lightbox darkGlass is solid paper, not toneGlassStyle");
});

test("platform screenshots: real PNGs on graphical hosts and TUI cell JSON", () => {
  for (const name of ["linux.png", "gpui.png", "web.png"]) {
    const file = join(ROOT, "docs/screenshots/platform", name);
    assert.ok(existsSync(file), `missing docs/screenshots/platform/${name}`);
    const data = readFileSync(file);
    assert.ok(statSync(file).size > 5000, `${name} too small`);
    assert.equal(data.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", `${name} is a PNG`);
  }
  const cells = JSON.parse(readFileSync(join(ROOT, "docs/screenshots/platform/tui-cells.json"), "utf8"));
  assert.equal(cells.format, "nsh-tui-cells");
  assert.ok(cells.width > 0 && cells.height > 0);
  const text = cells.rows.map((r) => r.map((c) => c.symbol).join("")).join("\n");
  for (const needle of ["linux|linux|terminal|true|false", "false|false", "Check it", "[✓] Remember", "Pro"]) {
    assert.ok(text.includes(needle), `tui cells show ${needle}`);
  }
  // TUI cell row order: the icon-only button shows its accessible label, the
  // labelled button shows its text, the icon canvas takes no cells.
  assert.ok(text.includes("Check it"), "icon-only button shows its accessible name");
  assert.ok(text.includes("Save"), "labelled button shows its label");
  assert.ok(!text.includes("Check it") || !/Check it\s+Check/.test(text), "icon canvas is not drawn");
});

test("headless matrix row: the fixture passes and reports the phone traits", { skip: !hasNsh }, () => {
  const [row] = matrix.runMatrix("headless");
  assert.equal(row.status, "pass", row.message);
  assert.equal(row.tests, "4/4");
  assert.deepEqual(row.traits, {
    name: "ios",
    os: "ios",
    idiom: "phone",
    desktop: false,
    backdrop: true,
    slices: true,
    sliceShown: true,
    iconShown: true,
    buttonLabel: "Check it",
    checkboxText: "Remember",
    selectText: "Pro",
  });
  assert.deepEqual(row.surface, { backdrop: true, floating: "#ffffffff", media: "#ffffffa8", bar: "#ffffffff" });
  assert.equal(row.a11y.shot, 0, "headless has no real platform for a screenshot");
});
