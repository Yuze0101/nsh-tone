#!/usr/bin/env node
/**
 * NSH Tone test harness: node logic/guard tests plus every NSH test app
 * (`nsh check` + `nsh test`).
 *
 * Usage:
 *   node scripts/run-tests.ts                 # everything
 *   node scripts/run-tests.ts --only fonts    # filter apps / node tests by substring
 */
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const onlyIdx = process.argv.indexOf("--only");
const only = onlyIdx >= 0 ? process.argv[onlyIdx + 1] : undefined;

function run(label: string, cmd: string, args: string[], cwd = ROOT): boolean {
  const started = Date.now();
  const res = spawnSync(cmd, args, { cwd, encoding: "utf8" });
  const ok = res.status === 0;
  const tail = ok ? "" : `\n${(res.stdout || "").split("\n").slice(-12).join("\n")}\n${(res.stderr || "").split("\n").slice(-12).join("\n")}`;
  console.log(`${ok ? "PASS" : "FAIL"} ${label} (${Date.now() - started}ms)${tail}`);
  return ok;
}

const nodeTests = readdirSync(join(ROOT, "tests"))
  .filter((f) => f.endsWith(".test.ts"))
  .map((f) => `tests/${f}`)
  .filter((f) => !only || f.includes(only));

const appDirs = [
  "gallery",
  ...(existsSync(join(ROOT, "tests/components")) ? ["tests/components"] : []),
  ...readdirSync(join(ROOT, "tests")).filter((f) => f.endsWith("-check")).map((f) => `tests/${f}`),
].filter(
  (d) => !only || d.includes(only)
);

let failed = 0;
let total = 0;
if (nodeTests.length > 0) {
  total++;
  if (!run(`node tests: ${nodeTests.length} files`, "node", ["--test", ...nodeTests])) failed++;
}
for (const dir of appDirs) {
  total += 2;
  if (!run(`${dir}: nsh check`, "nsh", ["check"], join(ROOT, dir))) failed++;
  if (!run(`${dir}: nsh test`, "nsh", ["test"], join(ROOT, dir))) failed++;
}
console.log(`\n${failed === 0 ? "ALL PASS" : "FAILED"}: ${total - failed}/${total} steps passed`);
process.exit(failed === 0 ? 0 : 1);
