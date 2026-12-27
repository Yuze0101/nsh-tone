// W-13 skill tests: the self-contained `skills/nsh-tone/` package — entry pages,
// generated references/data, and the offline CLI (audit parity, content queries,
// scaffold/recipe output). Run: node --test tests/skill.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as repoCli from "../scripts/tone.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKILL = join(ROOT, "skills/nsh-tone");
const CLI = join(SKILL, "scripts/tone.mjs");

function run(args: string[], cwd = SKILL) {
  return spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: "utf8" });
}

const doneIds = (() => {
  const lines = readFileSync(join(ROOT, "docs/registry/components.tsv"), "utf8").split(/\r?\n/).filter((l) => l.trim());
  const header = lines[0].split("\t");
  return lines
    .slice(1)
    .map((l) => Object.fromEntries(l.split("\t").map((v, i) => [header[i], v])))
    .filter((r) => r.status === "done")
    .map((r) => r.id);
})();

test("skill entry pages: bilingual SKILL.md with frontmatter, principles and paths", () => {
  for (const file of ["SKILL.md", "SKILL.zh.md"]) {
    const text = readFileSync(join(SKILL, file), "utf8");
    assert.match(text, /^---\nname: nsh-tone\ndescription: '[^']+'\n---\n/, `${file} frontmatter`);
    for (const id of ["P0-01", "P0-02", "P0-03", "P0-04", "P0-05", "P0-06", "P0-07", "P1-08", "P1-09", "P1-10", "P1-11"]) {
      assert.ok(text.includes(id), `${file} lists ${id}`);
    }
    for (const path of ["references/principles.md", "references/components.md", "references/components.zh.md", "references/tokens.md", "references/recipes.md", "references/audit.md", "data/components.json", "data/tokens.json", "scripts/tone.mjs"]) {
      assert.ok(text.includes(path), `${file} references ${path}`);
      assert.ok(existsSync(join(SKILL, path)), `missing skills/nsh-tone/${path}`);
    }
    assert.match(text, /TONE-001/);
    assert.match(text, /ToneApp/);
    assert.match(text, /`\/llms\.txt`/);
    assert.ok(text.replace(/\s+/g, " ").length > 4000, `${file} substantive`);
    assert.ok(!text.includes("{{SECRET"), `${file} uses real token names`);
  }
  const en = readFileSync(join(SKILL, "SKILL.md"), "utf8");
  assert.match(en, /Triage/);
  assert.match(en, /\*\*A · Use components\*\*/);
  assert.match(en, /\*\*B · New screen \/ app\*\*/);
  assert.match(en, /\*\*C · Audit \/ align existing code\*\*/);
  assert.match(en, /171 documented/);
});

test("skill generated files are up to date with the repository sources", () => {
  const res = spawnSync(process.execPath, [join(ROOT, "scripts/build-skill.mjs"), "--check"], { cwd: ROOT, encoding: "utf8" });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /skill up to date \(9 generated files\)/);
});

test("skill references and data cover every done component and all 362 tokens", () => {
  const data = JSON.parse(readFileSync(join(SKILL, "data/components.json"), "utf8"));
  assert.equal(data.count, doneIds.length);
  assert.equal(Object.keys(data.components).length, doneIds.length);
  for (const id of doneIds) {
    const c = data.components[id];
    assert.ok(c, `missing ${id}`);
    assert.ok(c.export.startsWith("Tone"), `${id} export`);
    assert.ok(c.description.en.length > 0 && c.description.zh.length > 0, `${id} descriptions`);
    assert.ok(c.props.en.length >= 1, `${id} en props tables`);
    assert.ok(c.props.zh.length >= 1, `${id} zh props tables`);
    assert.ok(c.doc.en === `components/${id}.md` && c.doc.zh === `zh/components/${id}.md`, `${id} doc links`);
  }
  const compEn = readFileSync(join(SKILL, "references/components.md"), "utf8");
  const compZh = readFileSync(join(SKILL, "references/components.zh.md"), "utf8");
  for (const id of doneIds) {
    const exportName = data.components[id].export;
    assert.ok(compEn.includes(`## ${exportName} — \`${id}\``), `en components.md missing ${id}`);
    assert.ok(compZh.includes(`## ${exportName} — \`${id}\``), `zh components.zh.md missing ${id}`);
  }
  const tokens = JSON.parse(readFileSync(join(SKILL, "data/tokens.json"), "utf8"));
  assert.equal(tokens.count, 362);
  assert.equal(Object.keys(tokens.tokens).length, 362);
  for (const [name, v] of Object.entries(tokens.tokens)) {
    assert.ok(v.light !== undefined && v.dark !== undefined, `${name} resolved values`);
    assert.ok(["color", "typography", "motion", "elevation", "glass", "layout"].includes(v.family), `${name} family`);
  }
  for (const file of ["principles.md", "audit.md", "recipes.md", "tokens.md"]) {
    const text = readFileSync(join(SKILL, "references", file), "utf8");
    assert.ok(text.length > 500, `${file} non-trivial`);
    assert.match(text, /Generated by `scripts\/build-skill\.mjs`/, `${file} generator header`);
  }
});

test("offline CLI: audit rules match the repo CLI and the repo audit stays clean", () => {
  const local = JSON.parse(run(["audit", "--list-rules", "--json"]).stdout);
  const repo = JSON.parse(spawnSync(process.execPath, [join(ROOT, "scripts/tone.mjs"), "audit", "--list-rules", "--json"], { cwd: ROOT, encoding: "utf8" }).stdout);
  assert.equal(local.length, 24);
  assert.deepEqual(local.map((r: { id: string }) => r.id), repo.map((r: { id: string }) => r.id));
  assert.deepEqual(local, repo);

  // From an unrelated working directory the CLI audits the installed skill only.
  const clean = spawnSync(process.execPath, [CLI, "audit", join(ROOT, "packages/tone/src"), join(ROOT, "gallery"), "--strict", "--quiet"], { cwd: tmpdir(), encoding: "utf8" });
  assert.equal(clean.status, 0, clean.stdout + clean.stderr);
  assert.match(clean.stdout, /0 MUST · 0 SHOULD/);

  // A violating file fails both MUST and --strict, with the same rule hits as the repo CLI.
  const dir = mkdtempSync(join(tmpdir(), "nsh-tone-skill-audit-"));
  try {
    const bad = join(dir, "Bad.tsx");
    const source = 'const a = <View class="transition-all bg-zinc-100" />;\nconst b = <div />;\n';
    writeFileSync(bad, source);
    const res = run(["audit", bad, "--json"], dir);
    assert.equal(res.status, 1);
    const report = JSON.parse(res.stdout);
    assert.ok(report.summary.must >= 3);
    const localHits = report.violations.map((v: { rule: string }) => v.rule).sort();
    const repoHits = repoCli.auditSource(source, "Bad.tsx", "Bad.tsx").map((v) => v.rule).sort();
    assert.deepEqual(localHits, repoHits);
    const strict = run(["audit", bad, "--strict", "--quiet"], dir);
    assert.equal(strict.status, 1);
    assert.match(strict.stdout, /2 files|1 files|\d+ files/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("offline CLI: principles, tokens, api, recipe and scaffold queries", () => {
  const start = run(["start"]);
  assert.equal(start.status, 0);
  assert.match(start.stdout, /11 principles/);
  assert.match(start.stdout, /P0-01/);
  assert.match(start.stdout, /171 components · 362 tokens · 24 rules · 5 recipes · 5 scaffolds/);

  const principles = JSON.parse(run(["principles", "--json"]).stdout);
  assert.equal(principles.length, 11);
  const one = JSON.parse(run(["principles", "accessible", "--json"]).stdout);
  assert.equal(one.length, 1);
  assert.equal(one[0].id, "P1-11");

  assert.match(run(["tokens"]).stdout, /362 Tone tokens/);
  const all = JSON.parse(run(["tokens", "--all", "--json"]).stdout);
  assert.equal(all.count, 362);
  const shadow = JSON.parse(run(["tokens", "--slice", "tone-shadow-lg", "--json"]).stdout);
  assert.equal(shadow.tokens[0].light, "0 4px 10px -2px rgba(9, 9, 11, 0.055), 0 20px 44px -12px rgba(9, 9, 11, 0.13)");
  assert.equal(shadow.tokens[0].family, "elevation");
  const ease = JSON.parse(run(["tokens", "--slice", "tone-ease-out", "--json"]).stdout);
  assert.equal(ease.tokens[0].light, "cubic-bezier(0.23, 1, 0.32, 1)");
  const colors = JSON.parse(run(["tokens", "--slice", "bg", "--family", "color", "--limit", "3", "--json"]).stdout);
  assert.equal(colors.count, 3);
  assert.ok(colors.tokens.every((t: { family: string }) => t.family === "color"));
  assert.equal(run(["tokens", "--slice", "no-such-token"]).status, 1);

  const list = JSON.parse(run(["api", "--list", "--json"]).stdout);
  assert.equal(list.length, doneIds.length);
  const button = JSON.parse(run(["api", "button", "--json"]).stdout);
  assert.equal(button.export, "ToneButton");
  assert.match(button.usage, /<ToneButton/);
  assert.equal(button.props[0].head[0], "Prop");
  assert.ok(button.props[0].rows.some((r: string[]) => r[0] === "`variant`"));
  const zh = JSON.parse(run(["api", "button", "--lang", "zh", "--json"]).stdout);
  assert.match(zh.description, /按钮/);
  assert.match(zh.props[0].head.join("|"), /类型/);
  const codeBlock = JSON.parse(run(["api", "code-block", "--json"]).stdout);
  assert.ok(codeBlock.props.length >= 1, "code-block falls back to its Props interface");
  assert.ok(codeBlock.props[0].rows.some((r: string[]) => r[0] === "`tabs`"));
  const missing = run(["api", "nonexistent-xyz"]);
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /unknown component/);

  const recipes = JSON.parse(run(["recipe", "--json"]).stdout);
  assert.deepEqual(recipes.map((r: { name: string }) => r.name), Object.keys(repoCli.RECIPES));
  assert.match(run(["recipe", "dialog"]).stdout, /ToneDialog/);
  assert.equal(run(["recipe", "nope"]).status, 1);

  const scaffolds = JSON.parse(run(["scaffold", "--json"]).stdout);
  assert.deepEqual(scaffolds.map((s: { name: string }) => s.name), Object.keys(repoCli.SCAFFOLDS));
  for (const kind of Object.keys(repoCli.SCAFFOLDS)) {
    const local = run(["scaffold", kind]).stdout;
    assert.equal(local.trimEnd(), repoCli.SCAFFOLDS[kind as keyof typeof repoCli.SCAFFOLDS].code);
    assert.deepEqual(repoCli.auditSource(local, `${kind}.tsx`, `gallery/App.tsx`), [], `${kind} audit`);
  }

  // `scaffold --out` writes a real file.
  const dir = mkdtempSync(join(tmpdir(), "nsh-tone-skill-scaffold-"));
  try {
    const out = join(dir, "nested", "App.tsx");
    const wrote = run(["scaffold", "page", "--out", out], dir);
    assert.equal(wrote.status, 0, wrote.stderr);
    assert.match(readFileSync(out, "utf8"), /ToneApp/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  assert.match(run(["--help"]).stdout, /audit \[paths\.\.\.\]/);
  assert.match(run(["--version"]).stdout, /skill CLI 1\.0\.0/);
  assert.equal(run(["bogus"]).status, 1);
});

test("skill package is self-contained: no repo-relative reads in the CLI", () => {
  const cli = readFileSync(CLI, "utf8");
  assert.doesNotMatch(cli, /packages\/tone\/theme|docs\/registry|docs-site\/src\/content/, "embedded data only");
  assert.doesNotMatch(cli, /\bexecFileSync\b|\bspawnSync\b/, "no child processes");
  assert.match(cli, /const COMPONENTS = \{/);
  assert.match(cli, /const TOKENS = \{/);
  assert.match(cli, /const RULES_DATA = \[/);
  const files = readdirSync(SKILL).sort();
  assert.deepEqual(files, ["SKILL.md", "SKILL.zh.md", "data", "references", "scripts"]);
});

test("repo audit-cli tokens command resolves non-theme tokens too", () => {
  const shadow = spawnSync(process.execPath, [join(ROOT, "scripts/tone.mjs"), "tokens", "--slice", "tone-shadow-lg", "--json"], { cwd: ROOT, encoding: "utf8" });
  assert.equal(shadow.status, 0);
  const parsed = JSON.parse(shadow.stdout);
  assert.match(String(parsed.tokens[0].light), /^0 4px 10px/);
  assert.equal(parsed.tokens[0].family, "elevation");
  const all = JSON.parse(spawnSync(process.execPath, [join(ROOT, "scripts/tone.mjs"), "tokens", "--all", "--json"], { cwd: ROOT, encoding: "utf8" }).stdout);
  assert.equal(all.count, 362);
  assert.ok(all.tokens.every((t: { light?: unknown; dark?: unknown }) => t.light !== undefined && t.dark !== undefined), "every token resolves");
});
