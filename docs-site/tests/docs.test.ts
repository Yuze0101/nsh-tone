// Docs site content and build guards (W-12). Run: `bun test tests` in docs-site
// (after `node scripts/gen-docs.mjs`, `node scripts/build-demos.mjs` and `bun run build`).
import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dir, "../..");
const SITE = join(ROOT, "docs-site");
const API = join(SITE, "src/content/api");
const DIST = join(SITE, "dist");
const PLAY = join(SITE, "public/play");

function tsv(): Array<Record<string, string>> {
  const lines = readFileSync(join(ROOT, "docs/registry/components.tsv"), "utf8").split(/\r?\n/).filter((l) => l.trim());
  const header = lines[0].split("\t");
  return lines.slice(1).map((l) => Object.fromEntries(l.split("\t").map((v, i) => [header[i], v])));
}

function frontmatter(file: string): Record<string, string> {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(readFileSync(file, "utf8"));
  if (!m) throw new Error(`no frontmatter: ${file}`);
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

describe("docs content", () => {
  test("every done item has zh and en docs with valid frontmatter", () => {
    expect(done.length).toBe(171);
    for (const r of done) {
      for (const lang of ["en", "zh"]) {
        const file = join(API, `${r.id}.${lang}.md`);
        expect(existsSync(file)).toBe(true);
        const fm = frontmatter(file);
        expect(fm.title.length).toBeGreaterThan(0);
        expect(fm.description.length).toBeGreaterThan(0);
        expect(Number.isFinite(Number(fm.order))).toBe(true);
        expect(["core", "form", "feedback"]).toContain(fm.group);
      }
      expect(frontmatter(join(API, `${r.id}.en.md`)).order).toBe(frontmatter(join(API, `${r.id}.zh.md`)).order);
      expect(frontmatter(join(API, `${r.id}.en.md`)).group).toBe(frontmatter(join(API, `${r.id}.zh.md`)).group);
    }
  });

  test("orders are unique inside each group", () => {
    const seen = new Map<string, string>();
    for (const r of done) {
      const fm = frontmatter(join(API, `${r.id}.en.md`));
      const key = `${fm.group}/${fm.order}`;
      expect(seen.has(key) ? `${key} used by ${seen.get(key)} and ${r.id}` : "").toBe("");
      seen.set(key, r.id);
    }
  });

  test("no stray content files without a done registry row", () => {
    const ids = new Set(done.map((r) => r.id));
    for (const f of readdirSync(API)) {
      const m = /^(.+)\.(en|zh)\.md$/.exec(f);
      expect(m ? (ids.has(m[1]) ? "" : `orphan ${f}`) : f).toBe("");
    }
  });

  test("generated catalog is up to date", () => {
    const catalog = readFileSync(join(SITE, "src/generated/catalog.ts"), "utf8");
    const count = (catalog.match(/^  \{"id":/gm) ?? []).length;
    expect(count).toBe(done.length);
  });
});

describe("built site", () => {
  const built = existsSync(join(DIST, "index.html"));

  test("build exists (run `bun run build` in docs-site first)", () => {
    expect(built).toBe(true);
  });

  if (built) {
    test("every component page exists in both languages with its demo iframe", () => {
      for (const r of done) {
        for (const lang of ["en", "zh"]) {
          const file = join(DIST, lang === "zh" ? "zh/components" : "components", r.id, "index.html");
          expect(existsSync(file)).toBe(true);
          const html = readFileSync(file, "utf8");
          expect(html).toContain(`play/index.html#${r.id}`);
          expect(html).toContain(r.export);
        }
      }
    });

    test("every page has a Markdown twin, and llms files list them", () => {
      for (const r of done) {
        expect(existsSync(join(DIST, "components", `${r.id}.md`))).toBe(true);
        expect(existsSync(join(DIST, "zh/components", `${r.id}.md`))).toBe(true);
      }
      const llms = readFileSync(join(DIST, "llms.txt"), "utf8");
      const full = readFileSync(join(DIST, "llms-full.txt"), "utf8");
      for (const r of done) {
        expect(llms).toContain(`/components/${r.id}.md`);
        expect(full).toContain(`/components/${r.id}`);
      }
      expect(llms).toContain("/zh/llms.txt");
      expect(readFileSync(join(DIST, "zh/llms.txt"), "utf8")).toContain("/zh/components/button.md");
      expect(readFileSync(join(DIST, "components/button.md"), "utf8")).toMatch(/^---\nurl: .*\/components\/button\n/);
    });

    test("index pages, tokens, guide, genui and playground exist in both languages", () => {
      for (const route of [
        "index.html",
        "components/index.html",
        "playground/index.html",
        "tokens/index.html",
        "guide/index.html",
        "guide.md",
        "genui/index.html",
        "genui.md",
        "llms.txt",
        "zh/index.html",
        "zh/components/index.html",
        "zh/playground/index.html",
        "zh/tokens/index.html",
        "zh/guide/index.html",
        "zh/genui/index.html",
        "zh/llms.txt",
      ]) {
        expect(existsSync(join(DIST, route))).toBe(true);
      }
      expect(readFileSync(join(DIST, "tokens/index.html"), "utf8")).toContain("token-swatch");
      expect(readFileSync(join(DIST, "playground/index.html"), "utf8")).toContain("data-playground");
    });

    test("the player, its runtimes and the demo modules are in place", () => {
      for (const f of ["index.html", "player.js", "nsh.js", "nsh.wasm", "nsh-playground.wasm", "nsh-syntaxes.bin", "lib/nsh-tone.js", "demos.json"]) {
        expect(existsSync(join(DIST, "play", f))).toBe(true);
      }
      expect(statSync(join(DIST, "play/nsh-playground.wasm")).size).toBeGreaterThan(1_000_000);
      expect(statSync(join(DIST, "play/nsh.wasm")).size).toBeGreaterThan(1_000_000);
      const demos = JSON.parse(readFileSync(join(DIST, "play/demos.json"), "utf8")) as Array<{ id: string }>;
      expect(demos.length).toBe(done.length);
      for (const d of demos) expect(existsSync(join(DIST, "play/demos", `${d.id}.js`))).toBe(true);
      expect(readFileSync(join(DIST, "play/player.js"), "utf8")).toContain("nsh-playground.wasm");
    });

    test("static links inside component pages point at existing built files", () => {
      const base = `/${(process.env.PUBLIC_SITE_BASE || "/").replace(/^\/+|\/+$/g, "")}`;
      const check = (html: string, label: string) => {
        const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
        for (const h of hrefs) {
          if (/^[a-z]+:/.test(h) || h.startsWith("#") || h.startsWith("mailto:")) continue;
          let clean = h.split(/[?#]/)[0];
          if (!clean.startsWith("/")) continue;
          if (base !== "/") {
            if (!clean.startsWith(base + "/") && clean !== base && clean !== base + "/") {
              expect(`${label}: link outside the base ${base}: ${h}`).toBe("");
              continue;
            }
            clean = clean.slice(base.length) || "/";
          }
          const rel = clean.replace(/^\//, "");
          const target = join(DIST, rel);
          const ok = existsSync(target) || existsSync(join(target, "index.html"));
          expect(ok ? "" : `${label}: broken link ${h}`).toBe("");
        }
      };
      check(readFileSync(join(DIST, "components/button/index.html"), "utf8"), "components/button");
      check(readFileSync(join(DIST, "zh/components/button/index.html"), "utf8"), "zh/components/button");
      check(readFileSync(join(DIST, "index.html"), "utf8"), "home");
    });
  }

  test("player assets are generated from the runtime and gallery demos", () => {
    expect(existsSync(join(PLAY, "index.html"))).toBe(true);
  });
});
