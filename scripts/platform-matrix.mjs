#!/usr/bin/env node
/**
 * W-17 platform matrix: runs `tests/platform-check` on every NSH target that
 * this machine can run and prints one row per target. It is the evidence the
 * platform acceptance report (`docs/platforms.md`) links to.
 *
 *   node scripts/platform-matrix.mjs            # headless + tui, web, linux, gpui
 *   node scripts/platform-matrix.mjs --only tui # one target
 *   node scripts/platform-matrix.mjs --json     # machine-readable rows
 *   node scripts/platform-matrix.mjs --write    # also update the stamped
 *                                               # table in docs/platforms.md
 *   node scripts/platform-matrix.mjs --shots    # capture docs/screenshots/platform/
 *                                               # (linux/gpui/web PNG, tui cells JSON)
 *
 * Targets that are not installed here (macos, windows, ios, android) are
 * reported as "not available on this host" with the host's own message, never
 * as passing: docs/platforms.md marks them as not run.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const APP = join(ROOT, "tests/platform-check");
const DOC = join(ROOT, "docs/platforms.md");

export const TARGETS = [
  { id: "headless", flag: [], label: "headless fixture (iOS/phone)", os: "ios", idiom: "phone", backdrop: true },
  { id: "tui", flag: ["--target", "tui"], label: "TUI (terminal cells)", os: "linux", idiom: "terminal", backdrop: false },
  { id: "web", flag: ["--target", "web"], label: "web (desktop Chrome)", os: "web", idiom: "desktop", backdrop: true },
  { id: "linux", flag: ["--target", "linux"], label: "Linux (GTK window)", os: "linux", idiom: "desktop", backdrop: false },
  { id: "gpui", flag: ["--target", "gpui"], label: "GPUI (desktop window)", os: "linux", idiom: "desktop", backdrop: false },
];
/** Platforms that need a host or SDK this Linux machine does not have (or that NSH does not publish for linux-x86_64). */
export const UNAVAILABLE = [
  { id: "macos", flag: ["--target", "macos"], reason: "needs a macOS host (nsh-macos-host is built on macOS)" },
  { id: "windows", flag: ["--target", "windows"], reason: "needs a Windows host (nsh-windows-host is built on Windows)" },
  { id: "ios", flag: ["--target", "ios"], reason: "iOS runtime is not published for linux-x86_64; needs a Mac with Xcode" },
  { id: "catalyst", flag: ["--target", "catalyst"], reason: "Mac Catalyst needs a Mac with Xcode" },
  { id: "android", flag: ["--target", "android"], reason: "needs the Android SDK (ANDROID_HOME) and a device/emulator" },
];

function runTarget(target, timeoutMs = 180_000) {
  const started = Date.now();
  const args = ["test", ...target.flag];
  const res = spawnSync("nsh", args, { cwd: APP, encoding: "utf8", timeout: timeoutMs });
  const out = `${res.stdout ?? ""}${res.stderr ?? ""}`;
  const summary = /(\d+) tests: (\d+) passed, (\d+) failed/.exec(out);
  const traits = /PLATFORM_MATRIX (\{.*\})/.exec(out);
  const surface = /PLATFORM_MATRIX_SURFACE (\{.*\})/.exec(out);
  const a11y = /PLATFORM_MATRIX_A11Y (\{.*\})/.exec(out);
  const unavailable = /not found|not published|Android SDK not found|not installed|ERR_NSH_TEST_UNSUPPORTED|ERR_FEATURE_UNAVAILABLE/.exec(out);
  const ok = res.status === 0 && summary && summary[3] === "0";
  return {
    id: target.id,
    label: target.label,
    command: `nsh ${args.join(" ")}`,
    status: ok ? "pass" : unavailable && !summary ? "unavailable" : "fail",
    tests: summary ? `${summary[2]}/${summary[1]}` : null,
    traits: traits ? JSON.parse(traits[1]) : null,
    surface: surface ? JSON.parse(surface[1]) : null,
    a11y: a11y ? JSON.parse(a11y[1]) : null,
    message: ok ? "" : (out.trim().split("\n").slice(-2).join(" ") || `exit ${res.status}`).slice(0, 200),
    ms: Date.now() - started,
  };
}

export function runMatrix(only) {
  const rows = [];
  for (const target of TARGETS) {
    if (only && target.id !== only) continue;
    rows.push(runTarget(target));
  }
  for (const target of UNAVAILABLE) {
    if (only && target.id !== only) continue;
    const row = runTarget(target, 30_000);
    row.label = `${target.id} (not on this host)`;
    row.status = "unavailable";
    row.reason = target.reason;
    rows.push(row);
  }
  return rows;
}

function cell(v) {
  return v === null || v === undefined ? "—" : String(v).replace(/\|/g, "\\|").replace(/\n/g, " ");
}

/** Markdown table stamped into docs/platforms.md between the MATRIX markers. */
export function renderTable(rows, date = new Date().toISOString().slice(0, 10)) {
  const lines = [
    `由 \`node scripts/platform-matrix.mjs --write\` 生成（${date}，nsh 0.11.0，linux-x86_64）。`,
    "",
    "| 目标 | 命令 | 结果 | 测试 | 上报平台（`name/os/idiom/desktop`） | backdrop / slices | 浅色玻璃（floating / media / bar） | 图标绘制 | 纯图标按钮无障碍名 | 复选框文本 | 下拉文本 | 截图 |",
    "|---|---|---|---|---|---|---|---|---|---|---|---|",
  ];
  for (const r of rows) {
    const t = r.traits;
    const reported = t ? `${t.name}/${t.os}/${t.idiom}/${t.desktop}` : "—";
    const backdrop = t ? `${t.backdrop} / ${t.slices}` : "—";
    const glass = r.surface ? `${r.surface.floating} / ${r.surface.media} / ${r.surface.bar}` : "—";
    const shot = r.a11y ? (r.a11y.shot ? `${r.a11y.shot} B` : "headless: none") : "—";
    const status = r.status === "pass" ? "pass" : r.status === "unavailable" ? `not run (${r.reason ?? "unavailable"})` : "FAIL";
    lines.push(
      `| ${cell(r.label)} | \`${cell(r.command)}\` | ${cell(status)} | ${cell(r.tests)} | ${cell(reported)} | ${cell(backdrop)} | \`${cell(glass)}\` | ${cell(t ? t.iconShown : null)} | ${cell(t ? t.buttonLabel : null)} | \`${cell(t ? t.checkboxText : null)}\` | \`${cell(t ? t.selectText : null)}\` | ${cell(shot)} |`
    );
  }
  return lines.join("\n");
}

function writeDoc(rows) {
  const doc = readFileSync(DOC, "utf8");
  const table = renderTable(rows);
  const next = `${doc.split("<!-- MATRIX:START -->")[0]}<!-- MATRIX:START -->\n${table}\n<!-- MATRIX:END -->${doc.split("<!-- MATRIX:END -->")[1] ?? ""}`;
  writeFileSync(DOC, next);
}

const SHOT_TARGETS = ["linux", "gpui", "web", "tui"];

/** Runs the hidden `.shots/PlatformShots.test.tsx` on each graphical target and the terminal, renaming the captures to `<target>.png|json`. */
export function captureShots(only) {
  const shots = join(ROOT, "docs/screenshots/platform");
  const out = [];
  for (const target of SHOT_TARGETS) {
    if (only && target !== only) continue;
    const res = spawnSync("nsh", ["test", "--target", target, ".shots/PlatformShots.test.tsx"], {
      cwd: APP,
      encoding: "utf8",
      timeout: 180_000,
    });
    const terminal = target === "tui";
    const from = join(shots, terminal ? "shot.json" : "shot.png");
    const to = join(shots, terminal ? "tui-cells.json" : `${target}.png`);
    let ok = res.status === 0 && existsSync(from);
    if (ok) renameSync(from, to);
    for (const stray of ["shot.png", "shot.json"]) rmSync(join(shots, stray), { force: true });
    ok = ok && existsSync(to);
    out.push({ target, ok, file: `docs/screenshots/platform/${terminal ? "tui-cells.json" : `${target}.png`}` });
    console.log(`${ok ? "PASS" : "FAIL"} shots ${target} -> ${out.at(-1).file}`);
  }
  return out;
}

function main() {
  const argv = process.argv.slice(2);
  if (argv.includes("--shots")) {
    const onlyIdx = argv.indexOf("--only");
    const only = onlyIdx >= 0 ? argv[onlyIdx + 1] : undefined;
    const results = captureShots(only);
    process.exit(results.every((r) => r.ok) ? 0 : 1);
    return;
  }
  const onlyIdx = argv.indexOf("--only");
  const only = onlyIdx >= 0 ? argv[onlyIdx + 1] : undefined;
  const rows = runMatrix(only);
  if (argv.includes("--json")) {
    console.log(JSON.stringify(rows, null, 2));
  } else {
    console.log(renderTable(rows));
  }
  if (argv.includes("--write")) writeDoc(rows);
  const failed = rows.filter((r) => r.status === "fail");
  process.exit(failed.length === 0 ? 0 : 1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
