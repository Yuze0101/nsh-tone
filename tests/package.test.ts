// W-11 packaging manifest + `tone.mjs init` tests.
// Run: node --test tests/package.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = join(ROOT, "scripts/tone.mjs");
const PKG = join(ROOT, "packages/tone");
const cli = await import("../scripts/tone.mjs");

function run(args: string[], opts: { cwd?: string } = {}) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { cwd: opts.cwd ?? ROOT, encoding: "utf8" });
}

test("nsh.json declares the nshm manifest and every subpath export", () => {
  const manifest = JSON.parse(readFileSync(join(PKG, "nsh.json"), "utf8"));
  assert.equal(manifest.name, "nsh-tone");
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.equal(manifest.version, "0.1.4");
  assert.equal(manifest.nsh, ">=0.11");
  const exports = manifest.exports as Record<string, string>;
  assert.equal(exports["nsh-tone"], "src/index.tsx");
  for (const [sub, entry] of [
    ["icons", "src/icons.tsx"],
    ["blocks", "src/blocks/index.ts"],
    ["charts", "src/charts/index.ts"],
    ["genui", "src/genui/index.ts"],
    ["behaviors", "src/behaviors/index.ts"],
  ] as const) {
    assert.equal(exports[`nsh-tone/${sub}`], entry, `export nsh-tone/${sub}`);
  }
  for (const sub of ["fonts", "fonts/latin", "fonts/misans", "fonts/harmony", "fonts/oppo", "fonts/system"]) {
    assert.ok(`nsh-tone/${sub}` in exports, `missing nsh-tone/${sub}`);
  }
  for (const [name, entry] of Object.entries(exports)) {
    assert.ok(name === "nsh-tone" || name.startsWith("nsh-tone/"), `${name} must live under the nsh-tone specifier`);
    assert.ok(!entry.startsWith("/") && !entry.includes(".."), `${name} entry stays inside the package`);
    assert.ok(existsSync(join(PKG, entry)), `missing entry file for ${name}: ${entry}`);
  }
  // `nsh-tone/blocks` stays an honest empty module until P3 fills it.
  {
    const src = readFileSync(join(PKG, exports["nsh-tone/blocks"]!), "utf8");
    assert.match(src, /reserved entry/i, "blocks documents that it is reserved");
    assert.match(src, /export \{\};/, "blocks currently exports nothing");
    assert.doesNotMatch(src, /export (?:function|const|class|type|interface)\b/, "blocks must not invent APIs");
  }
  // P2 fills `nsh-tone/charts` progressively from the shared chart foundation.
  {
    const src = readFileSync(join(PKG, exports["nsh-tone/charts"]!), "utf8");
    assert.match(src, /export \* from "\.\.\/looks\/chart"/);
    assert.match(src, /export \* from "\.\.\/looks\/line-area-chart"/);
    assert.match(src, /export \* from "\.\.\/ui\/chart-sync"/);
    assert.match(src, /export \* from "\.\.\/looks\/chart-sync"/);
    assert.match(src, /export \* from "\.\.\/ui\/line-area-chart"/);
    assert.match(src, /export \* from "\.\.\/looks\/bar-chart"/);
    assert.match(src, /export \* from "\.\.\/ui\/bar-chart"/);
    assert.match(src, /export \* from "\.\.\/looks\/donut-chart"/);
    assert.match(src, /export \* from "\.\.\/ui\/donut-chart"/);
    assert.match(src, /export \* from "\.\.\/looks\/sparkline"/);
    assert.match(src, /export \* from "\.\.\/ui\/sparkline"/);
    assert.match(src, /export \* from "\.\.\/looks\/heatmap-grid"/);
    assert.match(src, /export \* from "\.\.\/ui\/heatmap-grid"/);
    assert.match(src, /export \* from "\.\.\/looks\/breakdown-bar"/);
    assert.match(src, /export \* from "\.\.\/ui\/breakdown-bar"/);
    assert.match(src, /export \* from "\.\.\/looks\/combo-chart"/);
    assert.match(src, /export \* from "\.\.\/ui\/combo-chart"/);
    assert.match(src, /export \* from "\.\.\/looks\/matrix-heatmap"/);
    assert.match(src, /export \* from "\.\.\/ui\/matrix-heatmap"/);
    assert.match(src, /export \* from "\.\.\/looks\/funnel-chart"/);
    assert.match(src, /export \* from "\.\.\/ui\/funnel-chart"/);
    assert.match(src, /export \* from "\.\.\/looks\/radial-gauge"/);
    assert.match(src, /export \* from "\.\.\/ui\/radial-gauge"/);
    assert.match(src, /export \* from "\.\.\/looks\/chart-card"/);
    assert.match(src, /export \* from "\.\.\/ui\/chart-card"/);
  }
  // W-14 fills `nsh-tone/genui` step by step: core runtime + zero-Zod catalog are live now.
  const genui = readFileSync(join(PKG, exports["nsh-tone/genui"]!), "utf8");
  assert.match(genui, /export \* from "\.\/core\/index\.ts"/);
  assert.match(genui, /export \* from "\.\/catalog\.ts"/);
  assert.match(genui, /export \* from "\.\/registry\.tsx"/);
  assert.match(genui, /export \* from "\.\/renderer\.tsx"/);
  assert.match(genui, /export \* from "\.\/channels\/index\.ts"/);
  assert.match(genui, /export \* from "\.\/a2ui\/index\.ts"/);
  assert.match(genui, /export \* from "\.\/ag-ui\/index\.ts"/);
  assert.match(genui, /export \* from "\.\/openui\/index\.ts"/);
  assert.match(genui, /from "\.\/schema\.ts"/);
  for (const genuiFile of [
    "catalog.ts",
    "catalog-extended.ts",
    "schema.ts",
    "registry.tsx",
    "registry-extended.tsx",
    "renderer.tsx",
  ]) {
    assert.ok(existsSync(join(PKG, "src/genui", genuiFile)), `missing genui ${genuiFile}`);
  }
  for (const channelFile of [
    "types.ts",
    "core.ts",
    "index.ts",
    "feishu.ts",
    "dingtalk.ts",
    "wecom.ts",
    "slack.ts",
    "discord.ts",
    "teams.ts",
    "telegram.ts",
    "email.ts",
  ]) {
    assert.ok(existsSync(join(PKG, "src/genui/channels", channelFile)), `missing genui channel ${channelFile}`);
  }
  for (const a2uiFile of ["types.ts", "adapter.ts", "index.ts"]) {
    assert.ok(existsSync(join(PKG, "src/genui/a2ui", a2uiFile)), `missing genui a2ui ${a2uiFile}`);
  }
  for (const agUiFile of ["types.ts", "adapter.ts", "index.ts"]) {
    assert.ok(existsSync(join(PKG, "src/genui/ag-ui", agUiFile)), `missing genui ag-ui ${agUiFile}`);
  }
  for (const openUiFile of ["types.ts", "compat-bridge.ts", "library-adapter.ts", "index.ts"]) {
    assert.ok(existsSync(join(PKG, "src/genui/openui", openUiFile)), `missing genui openui ${openUiFile}`);
  }
  for (const coreFile of [
    "types.ts",
    "events.ts",
    "functions.ts",
    "spec-engine.ts",
    "validation.ts",
    "stream-parser.ts",
    "stream-repair.ts",
    "runtime.ts",
  ]) {
    assert.ok(existsSync(join(PKG, "src/genui/core", coreFile)), `missing genui core ${coreFile}`);
  }
  // W-15 retained SDK behaviors after nsh/base dedup (approval-gate, grid-focus, reorder, focus-recovery).
  const behaviors = readFileSync(join(PKG, exports["nsh-tone/behaviors"]!), "utf8");
  assert.match(behaviors, /createApprovalGate/);
  assert.match(behaviors, /createGridFocus/);
  assert.match(behaviors, /createReorder/);
  assert.match(behaviors, /createFocusRecovery/);
  for (const behaviorFile of [
    "index.ts",
    "store.ts",
    "approval-gate.ts",
    "grid-focus.ts",
    "reorder.ts",
    "focus-recovery.ts",
  ]) {
    assert.ok(existsSync(join(PKG, "src/behaviors", behaviorFile)), `missing behavior ${behaviorFile}`);
  }
  assert.ok(existsSync(join(ROOT, "tests/sdk-behaviors.test.ts")));
  assert.ok(existsSync(join(ROOT, "docs/sdk-behaviors.md")));
  const icons = readFileSync(join(PKG, exports["nsh-tone/icons"]!), "utf8");
  assert.match(icons, /export function ToneIcon/);
  assert.ok(existsSync(join(ROOT, "tests/package-check/App.test.tsx")));
  const checkManifest = JSON.parse(readFileSync(join(ROOT, "tests/package-check/nsh.json"), "utf8"));
  assert.equal(checkManifest.dependencies["nsh-tone"].path, "../../packages/tone");
});

test("init scaffolds a fresh app, writes theme/tailwind/dependency, and is idempotent", () => {
  const dir = mkdtempSync(join(ROOT, ".tmp-init-fresh-"));
  try {
    const first = run(["init", dir, "--name", "Tone Demo", "--json"]);
    assert.equal(first.status, 0, first.stderr + first.stdout);
    const report = JSON.parse(first.stdout);
    assert.equal(report.createdApp, true);
    assert.equal(report.scaffolded, true);
    assert.equal(report.changed, true);
    assert.equal(report.theme.field, "../packages/tone/theme/tone.theme.json");
    assert.equal(report.theme.action, "set");
    assert.deepEqual(report.dependency.spec, { path: "../packages/tone" });
    assert.equal(report.dependency.action, "added");
    assert.ok(existsSync(join(dir, "App.tsx")));
    assert.ok(existsSync(join(dir, "tsconfig.json")));
    assert.ok(existsSync(join(dir, "App.test.tsx")));

    const manifest = JSON.parse(readFileSync(join(dir, "nsh.json"), "utf8"));
    assert.equal(manifest.name, "Tone Demo");
    assert.equal(manifest.id, "com.example.tonedemo");
    assert.equal(manifest.theme, "../packages/tone/theme/tone.theme.json");
    assert.equal(resolve(dir, manifest.theme), join(PKG, "theme/tone.theme.json"));
    assert.ok(existsSync(resolve(dir, manifest.theme)));
    assert.deepEqual(manifest.tailwind, JSON.parse(readFileSync(join(PKG, "theme/tailwind.json"), "utf8")));
    assert.deepEqual(manifest.dependencies, { "nsh-tone": { path: "../packages/tone" } });
    assert.equal(resolve(dir, manifest.dependencies["nsh-tone"].path), PKG);

    const bytes = readFileSync(join(dir, "nsh.json"), "utf8");
    const second = run(["init", dir, "--json"]);
    assert.equal(second.status, 0, second.stderr);
    const again = JSON.parse(second.stdout);
    assert.equal(again.createdApp, false);
    assert.equal(again.changed, false);
    assert.equal(again.theme.action, "unchanged");
    assert.equal(again.dependency.action, "unchanged");
    assert.equal(readFileSync(join(dir, "nsh.json"), "utf8"), bytes);

    // A real Tone page type-checks with the generated app config.
    writeFileSync(join(dir, "App.tsx"), cli.SCAFFOLDS.page.code + "\n");
    rmSync(join(dir, "App.test.tsx"));
    const check = spawnSync("nsh", ["check"], { cwd: dir, encoding: "utf8" });
    assert.equal(check.status, 0, check.stdout + check.stderr);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("init merges existing config, preserves custom theme/values, and supports flags", () => {
  const dir = mkdtempSync(join(tmpdir(), "tone-init-existing-"));
  try {
    const initial = {
      name: "Existing",
      id: "com.example.existing",
      version: "2.0.0",
      build: 3,
      theme: "custom-theme.json",
      tailwind: {
        colors: { brand: "#123456" },
        fontSize: { base: 16 },
      },
      dependencies: {
        other: { path: "../other" },
      },
    };
    writeFileSync(join(dir, "nsh.json"), JSON.stringify(initial, null, 2) + "\n");

    const dry = run(["init", dir, "--dry-run", "--json"]);
    assert.equal(dry.status, 0, dry.stderr);
    const dryReport = JSON.parse(dry.stdout);
    assert.equal(dryReport.dryRun, true);
    assert.equal(dryReport.theme.action, "preserved");
    assert.equal(dryReport.changed, true);
    assert.equal(readFileSync(join(dir, "nsh.json"), "utf8"), JSON.stringify(initial, null, 2) + "\n");

    const merged = run(["init", dir, "--json"]);
    assert.equal(merged.status, 0, merged.stderr);
    const report = JSON.parse(merged.stdout);
    assert.equal(report.changed, true);
    assert.equal(report.theme.action, "preserved");
    assert.ok(report.warnings.some((w: string) => /existing theme/.test(w)));
    assert.equal(report.dependency.action, "added");
    const manifest = JSON.parse(readFileSync(join(dir, "nsh.json"), "utf8"));
    assert.equal(manifest.theme, "custom-theme.json");
    assert.equal(manifest.name, "Existing");
    assert.equal(manifest.version, "2.0.0");
    assert.equal(manifest.build, 3);
    assert.equal(manifest.tailwind.colors.brand, "#123456");
    assert.equal(manifest.tailwind.fontSize.base, 16);
    assert.equal(manifest.tailwind.fontSize.sm, 13);
    assert.ok(manifest.tailwind.radius && manifest.tailwind.ease);
    assert.deepEqual(manifest.dependencies.other, { path: "../other" });
    assert.ok(manifest.dependencies["nsh-tone"].path.startsWith(".."));

    // --force lets the library theme/tailwind/dependency win.
    manifest.dependencies["nsh-tone"] = { path: "../stale" };
    writeFileSync(join(dir, "nsh.json"), JSON.stringify(manifest, null, 2) + "\n");
    const forced = run(["init", dir, "--force", "--dependency", PKG, "--json"]);
    assert.equal(forced.status, 0, forced.stderr);
    const forcedReport = JSON.parse(forced.stdout);
    assert.equal(forcedReport.theme.action, "replaced");
    assert.equal(forcedReport.dependency.action, "updated");
    const replaced = JSON.parse(readFileSync(join(dir, "nsh.json"), "utf8"));
    assert.equal(resolve(dir, replaced.theme), join(PKG, "theme/tone.theme.json"));
    assert.equal(replaced.tailwind.fontSize.base, 15);
    assert.equal(replaced.tailwind.colors.brand, "#123456", "unrelated custom tailwind keys survive --force");
    assert.equal(resolve(dir, replaced.dependencies["nsh-tone"].path), PKG);

    // --no-dependency and custom --dependency on another fresh manifest.
    const dir2 = mkdtempSync(join(tmpdir(), "tone-init-flags-"));
    try {
      writeFileSync(join(dir2, "nsh.json"), JSON.stringify({ name: "Flags", id: "com.example.flags", version: "1.0.0", build: 1 }, null, 2));
      const noDep = run(["init", dir2, "--no-dependency", "--no-scaffold", "--dependency", "/ignored", "--json"]);
      assert.equal(noDep.status, 0, noDep.stderr);
      const noDepReport = JSON.parse(noDep.stdout);
      assert.equal(noDepReport.dependency.action, "skipped");
      const noDepManifest = JSON.parse(readFileSync(join(dir2, "nsh.json"), "utf8"));
      assert.equal(noDepManifest.dependencies, undefined);
      assert.ok(existsSync(resolve(dir2, noDepManifest.theme)));
    } finally {
      rmSync(dir2, { recursive: true, force: true });
    }

    // Empty dir with --no-scaffold fails cleanly and writes nothing.
    const dir3 = mkdtempSync(join(tmpdir(), "tone-init-noscaffold-"));
    try {
      const fail = run(["init", dir3, "--no-scaffold"]);
      assert.equal(fail.status, 1);
      assert.match(fail.stderr, /no nsh\.json/);
      assert.equal(existsSync(join(dir3, "nsh.json")), false);
    } finally {
      rmSync(dir3, { recursive: true, force: true });
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("help documents init and its flags", () => {
  const help = run(["--help"]);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /init \[DIR\]/);
  assert.match(help.stdout, /--no-dependency/);
  assert.match(help.stdout, /--no-scaffold/);
  assert.match(help.stdout, /--dry-run/);
});
