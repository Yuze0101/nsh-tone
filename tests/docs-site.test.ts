// Docs site source guards (W-12, runs in the Node harness without Astro):
// catalog generator, bilingual frontmatter, pages, llms and player plumbing.
// The full site build + built-output checks run with `bun test tests` in docs-site.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "docs-site");
const API = join(SITE, "src/content/api");

function tsv(): Array<Record<string, string>> {
  const lines = readFileSync(join(ROOT, "docs/registry/components.tsv"), "utf8").split(/\r?\n/).filter((l) => l.trim());
  const header = lines[0].split("\t");
  return lines.slice(1).map((l) => Object.fromEntries(l.split("\t").map((v, i) => [header[i], v])));
}

function frontmatter(file: string): Record<string, string> {
  const text = readFileSync(file, "utf8");
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
  assert.ok(m, `missing frontmatter: ${file}`);
  const out: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([a-zA-Z_]+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    let v = kv[2].trim();
    if (v.startsWith('"') && v.endsWith('"')) v = JSON.parse(v);
    out[kv[1]] = v;
  }
  return out;
}

const done = tsv().filter((r) => r.status === "done");

test("docs content: every done item has valid zh/en frontmatter with matching order and group", () => {
  assert.equal(done.length, 171);
  for (const r of done) {
    const en = frontmatter(join(API, `${r.id}.en.md`));
    const zh = frontmatter(join(API, `${r.id}.zh.md`));
    for (const fm of [en, zh]) {
      assert.ok(fm.title.length > 0);
      assert.ok(fm.description.length > 0);
      assert.ok(Number.isFinite(Number(fm.order)), `${r.id} order`);
      assert.ok(["core", "form", "feedback"].includes(fm.group), `${r.id} group ${fm.group}`);
    }
    assert.equal(en.order, zh.order, `${r.id}: order differs`);
    assert.equal(en.group, zh.group, `${r.id}: group differs`);
  }
});

test("docs content: orders unique within each group, no orphan files", () => {
  const seen = new Map<string, string>();
  for (const r of done) {
    const fm = frontmatter(join(API, `${r.id}.en.md`));
    const key = `${fm.group}/${fm.order}`;
    if (seen.has(key)) assert.fail(`${key} used by ${seen.get(key)} and ${r.id}`);
    seen.set(key, r.id);
  }
  const ids = new Set(done.map((r) => r.id));
  for (const f of readdirSync(API)) {
    const m = /^(.+)\.(en|zh)\.md$/.exec(f);
    assert.ok(m, `unexpected file ${f}`);
    assert.ok(ids.has(m[1]), `orphan doc ${f}`);
  }
});

test("docs catalog generator matches docs-site/src/generated/catalog.ts", () => {
  const res = spawnSync(process.execPath, [join(ROOT, "scripts/gen-docs.mjs"), "--check"], { encoding: "utf8" });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  const catalog = readFileSync(join(SITE, "src/generated/catalog.ts"), "utf8");
  assert.equal((catalog.match(/^  \{"id":/gm) ?? []).length, done.length);
});

test("docs site structure: pages, player and assets are wired", () => {
  for (const f of [
    "astro.config.mjs",
    "package.json",
    "src/content.config.ts",
    "src/lib/site.mjs",
    "src/lib/catalog.ts",
    "src/lib/markdown.ts",
    "src/lib/llms.ts",
    "src/lib/theme-toggle.ts",
    "src/lib/playground-client.ts",
    "src/layouts/Base.astro",
    "src/components/ApiDoc.astro",
    "src/components/DemoPanel.astro",
    "src/components/Playground.astro",
    "src/components/TokensView.astro",
    "src/components/Sidebar.astro",
    "src/pages/index.astro",
    "src/pages/components/index.astro",
    "src/pages/components/[id].astro",
    "src/pages/components/[id].md.ts",
    "src/pages/zh/components/[id].astro",
    "src/pages/zh/components/[id].md.ts",
    "src/pages/zh/components/index.astro",
    "src/pages/playground.astro",
    "src/pages/tokens.astro",
    "src/pages/guide.astro",
    "src/pages/genui.astro",
    "src/pages/llms.txt.ts",
    "src/pages/zh/llms.txt.ts",
    "src/pages/llms-full.txt.ts",
    "player/index.html",
    "player/player.js",
    "public/favicon.svg",
    "src/content/pages/guide.en.md",
    "src/content/pages/guide.zh.md",
    "src/content/pages/genui.en.md",
    "src/content/pages/genui.zh.md",
    "tests/docs.test.ts",
  ]) {
    assert.ok(existsSync(join(SITE, f)), `missing docs-site/${f}`);
  }
});

test("docs site scripts: demo builder, generators and ignores", () => {
  for (const f of ["scripts/gen-docs.mjs", "scripts/build-demos.mjs"]) {
    assert.ok(existsSync(join(ROOT, f)), `missing ${f}`);
  }
  const builder = readFileSync(join(ROOT, "scripts/build-demos.mjs"), "utf8");
  assert.match(builder, /nsh-playground\.wasm/);
  assert.match(builder, /nsh-tone\.js/);
  assert.match(builder, /gallery\/src\/demos/);
  const ignore = readFileSync(join(SITE, ".gitignore"), "utf8");
  assert.match(ignore, /public\/play\//);
  assert.match(ignore, /node_modules\//);
  const pkg = JSON.parse(readFileSync(join(SITE, "package.json"), "utf8"));
  assert.ok(pkg.dependencies.astro);
  assert.equal(pkg.scripts.build, "astro build");
});

test("llms and markdown helpers list tools and page twins", () => {
  const llms = readFileSync(join(SITE, "src/lib/llms.ts"), "utf8");
  assert.match(llms, /buildLlmsIndex/);
  assert.match(llms, /buildLlmsFull/);
  const md = readFileSync(join(SITE, "src/lib/markdown.ts"), "utf8");
  assert.match(md, /export function plainMarkdown/);
  assert.match(md, /export function markdownResponse/);
  const article = readFileSync(join(SITE, "src/components/ApiDoc.astro"), "utf8");
  assert.match(article, /DemoPanel/);
  assert.match(article, /\.md/);
});
