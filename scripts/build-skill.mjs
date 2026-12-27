#!/usr/bin/env node
/**
 * Skill generator (W-13): builds the self-contained `skills/nsh-tone/` skill
 * package from the repository sources — the standalone offline CLI
 * (`skills/nsh-tone/scripts/tone.mjs`, scanner + 24 rules copied from
 * `scripts/tone.mjs`, embedded data), the data files and the generated
 * reference pages. Hand-written entry pages: `SKILL.md`, `SKILL.zh.md`.
 *
 * Usage:
 *   node scripts/build-skill.mjs          # regenerate generated files
 *   node scripts/build-skill.mjs --check  # fail if any generated file drifted
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PRINCIPLES, RECIPES, RULES, SCAFFOLDS } from "./tone.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKILL = join(ROOT, "skills/nsh-tone");
const REGISTRY = join(ROOT, "docs/registry/components.tsv");
const API = join(ROOT, "docs-site/src/content/api");
const TONE_MJS = join(ROOT, "scripts/tone.mjs");
const TOKEN_VALUES = join(ROOT, "packages/tone/theme/token-values.json");
const SITE = "https://nsh-tone.nsh.dev";

function parseTsv(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const header = lines[0].split("\t");
  return lines.slice(1).map((l) => Object.fromEntries(l.split("\t").map((v, i) => [header[i], v])));
}

function frontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  const out = {};
  if (!m) return out;
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i < 0) continue;
    let v = line.slice(i + 1).trim();
    if (v.startsWith('"') && v.endsWith('"')) {
      try {
        v = JSON.parse(v);
      } catch {
        /* keep raw */
      }
    }
    out[line.slice(0, i).trim()] = v;
  }
  return out;
}

function sections(text) {
  const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
  const out = [];
  let cur = { name: "", lines: [] };
  let fence = false;
  for (const line of body.split("\n")) {
    if (/^\s*```/.test(line)) fence = !fence;
    const m = !fence && /^## (.+)$/.exec(line);
    if (m) {
      out.push(cur);
      cur = { name: m[1], lines: [] };
    } else {
      cur.lines.push(line);
    }
  }
  out.push(cur);
  return out;
}

function isApiHeading(name) {
  return (
    /^(?:Props|API|属性)(?:\s|$|[—（(`-])/.test(name) ||
    /\bprops\b/i.test(name) ||
    /^`toast\(/i.test(name)
  );
}

function splitRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|\s*$/, "")
    .split(/(?<!\\)\|/)
    .map((c) => c.trim());
}

function parseApiTables(text) {
  const out = [];
  for (const s of sections(text).filter((x) => isApiHeading(x.name))) {
    let cur = [];
    for (const l of [...s.lines, ""]) {
      if (l.trim().startsWith("|")) cur.push(l);
      else {
        if (cur.length >= 2) {
          out.push({
            section: s.name,
            head: splitRow(cur[0]),
            rows: cur.slice(2).map(splitRow),
          });
        }
        cur = [];
      }
    }
  }
  return out;
}

function extractUsage(text) {
  const ss = sections(text);
  const u = ss.find((s) => /^(Usage|用法)$/.test(s.name));
  let m = (u ? u.lines.join("\n") : text).match(/```tsx\n([\s\S]*?)```/);
  if (!m) m = text.match(/```tsx\n([\s\S]*?)```/);
  return m ? m[1].trim() : "";
}

/** Source-interface fallback for docs that describe props in prose (code-block). */
function propsFromSource(id, exportName) {
  const file = join(ROOT, "packages/tone/src/ui", `${id}.tsx`);
  if (!existsSync(file)) return [];
  const src = readFileSync(file, "utf8");
  const m = new RegExp(`export interface ${exportName}Props\\s*\\{([\\s\\S]*?)\\n\\}`).exec(src);
  if (!m) return [];
  const rows = [];
  let comment = "";
  for (const line of m[1].split("\n")) {
    const c = /^\s*\/\*\*\s*(.*?)\s*\*\//.exec(line);
    if (c) {
      comment = c[1];
      continue;
    }
    const p = /^\s+([a-zA-Z_]\w*)\??:\s*([^;]+);/.exec(line);
    if (p) {
      rows.push([`\`${p[1]}\``, `\`${p[2].trim()}\``, "—", comment]);
      comment = "";
    }
  }
  return rows.length ? [{ section: `Props (${exportName}Props)`, head: ["Prop", "Type", "Default", "Notes"], rows }] : [];
}

export function buildComponents() {
  const rows = parseTsv(readFileSync(REGISTRY, "utf8")).filter((r) => r.status === "done");
  const out = {};
  for (const r of rows) {
    const enText = readFileSync(join(API, `${r.id}.en.md`), "utf8");
    const zhText = readFileSync(join(API, `${r.id}.zh.md`), "utf8");
    const enFm = frontmatter(enText);
    const zhFm = frontmatter(zhText);
    let propsEn = parseApiTables(enText);
    let propsZh = parseApiTables(zhText);
    if (!propsEn.length) propsEn = propsFromSource(r.id, r.export);
    if (!propsZh.length) propsZh = propsEn;
    out[r.id] = {
      id: r.id,
      export: r.export,
      name: r.name,
      nameZh: r.name_zh,
      kind: r.kind,
      category: r.category,
      phase: r.phase,
      doc: { en: `components/${r.id}.md`, zh: `zh/components/${r.id}.md`, url: `${SITE}/components/${r.id}/` },
      description: { en: enFm.description ?? "", zh: zhFm.description ?? "" },
      usage: { en: extractUsage(enText), zh: extractUsage(zhText) },
      props: { en: propsEn, zh: propsZh },
    };
  }
  return out;
}

function buildTokens() {
  const raw = JSON.parse(readFileSync(TOKEN_VALUES, "utf8"));
  const tokens = {};
  for (const [name, v] of Object.entries(raw.tokens)) {
    tokens[name] = { light: v.light, dark: v.dark, family: v.family, source: v.source };
  }
  return { count: Object.keys(tokens).length, families: ["color", "typography", "motion", "elevation", "glass", "layout"], tokens };
}

function ruleRecords() {
  return RULES.map((r) => ({
    id: r.id,
    severity: r.severity,
    title: r.title,
    titleZh: r.titleZh,
    description: r.description,
    descriptionZh: r.descriptionZh,
    fix: r.fix,
    fixZh: r.fixZh,
  }));
}

/** Scanner + 24 rules copied verbatim from `scripts/tone.mjs` (lines between the two section markers). */
function scannerSource() {
  const lines = readFileSync(TONE_MJS, "utf8").split("\n");
  const start = lines.findIndex((l) => l.includes("Source scanning helpers")) - 1;
  const skip = lines.findIndex((l) => l.startsWith("const SKIP_DIRS = new Set(["));
  if (start < 0 || skip < 0) throw new Error("cannot find scanner block in scripts/tone.mjs");
  let end = skip - 1;
  while (end > start && lines[end].trim() === "") end--;
  if (lines[end].trim().startsWith("// ---")) end--;
  return lines.slice(start, end + 1).join("\n").trim();
}

/** The raw `ENGINE_FILES` entries from `scripts/tone.mjs` (comment lines stripped). */
function engineFileList() {
  const src = readFileSync(TONE_MJS, "utf8");
  const m = /const ENGINE_FILES = new Set\(\[([\s\S]*?)\]\)/.exec(src);
  if (!m) throw new Error("cannot find ENGINE_FILES in scripts/tone.mjs");
  const out = [];
  for (const line of m[1].split("\n")) {
    const s = line.trim();
    if (!s || s.startsWith("//")) continue;
    const q = /^"([^"]+)",?$/.exec(s);
    if (q) out.push(q[1]);
  }
  if (!out.length) throw new Error("ENGINE_FILES extraction failed");
  return out;
}

function renderCli(components, tokens) {
  const scanner = scannerSource();
  const ENGINE_LIST = engineFileList();
  // The standalone scanner keeps the same `export` keywords (it is an ES module).
  const data = [
    `const COMPONENTS = ${JSON.stringify(components)};`,
    `const TOKENS = ${JSON.stringify(tokens)};`,
    `const PRINCIPLES = ${JSON.stringify(PRINCIPLES)};`,
    `const RULES_DATA = ${JSON.stringify(ruleRecords())};`,
    `const RECIPES = ${JSON.stringify(RECIPES)};`,
    `const SCAFFOLDS = ${JSON.stringify(SCAFFOLDS)};`,
  ].join("\n\n");
  return `#!/usr/bin/env node
/**
 * NSH Tone skill CLI — self-contained, zero-dependency companion to SKILL.md.
 *
 * GENERATED by scripts/build-skill.mjs from scripts/tone.mjs and the repo
 * registry/docs/token data; do not edit by hand. Runs from the skill
 * directory alone (no repository checkout needed):
 *
 *   node scripts/tone.mjs start                  # short L0 router (principles + paths)
 *   node scripts/tone.mjs audit [paths...]       # 24 static rules TONE-001..024 (default: cwd)
 *   node scripts/tone.mjs principles [query]     # 11 design principles (zh/en)
 *   node scripts/tone.mjs tokens --slice <q>     # 362 tokens with light/dark values (--family)
 *   node scripts/tone.mjs api <id>               # component metadata, usage and props tables
 *   node scripts/tone.mjs recipe [name]          # 5 copy-in TSX recipes
 *   node scripts/tone.mjs scaffold <kind> [--out file]   # 5 starter apps
 *   node scripts/tone.mjs help | --version
 *
 * Exit codes: 0 ok; 1 usage error or audit violations (MUST by default,
 * all with --strict).
 */
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, existsSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const SELF = fileURLToPath(import.meta.url);

${scanner}

// ---------------------------------------------------------------------------
// Embedded data (generated from the repository registry, docs, tokens and schemas)
// ---------------------------------------------------------------------------

${data}

// ---------------------------------------------------------------------------
// Audit runner over files on disk
// ---------------------------------------------------------------------------

const SKIP_DIRS = new Set(["node_modules", ".nsh", ".git", "vendor", "target", "dist", "generated", "fonts", ".shots", "docs", "docs-site"]);
/** Engine files that legitimately hold colour literals / protocol strings (same set as the repo CLI). */
const ENGINE_PATHS = ${JSON.stringify(ENGINE_LIST)};

function collectFiles(inputs, warnings) {
  const out = [];
  const walk = (abs) => {
    const st = statSync(abs);
    if (st.isDirectory()) {
      for (const entry of readdirSync(abs, { withFileTypes: true })) {
        if (entry.name.startsWith(".") || SKIP_DIRS.has(entry.name)) continue;
        walk(join(abs, entry.name));
      }
      return;
    }
    if (!/\\.(?:ts|tsx)$/.test(abs) || /\\.test\\.(?:ts|tsx)$/.test(abs) || abs.endsWith(".d.ts")) return;
    out.push(abs);
  };
  for (const input of inputs) {
    const abs = isAbsolute(input) ? input : resolve(process.cwd(), input);
    if (!existsSync(abs)) {
      warnings.push(\`skipped missing path: \${input}\`);
      continue;
    }
    walk(abs);
  }
  return out.sort();
}

function runAudit(inputs = [], options = {}) {
  const warnings = [];
  const targets = inputs.length ? inputs : ["."];
  const files = collectFiles(targets, warnings);
  const violations = [];
  for (const abs of files) {
    const source = readFileSync(abs, "utf8");
    const relCwd = relative(process.cwd(), abs).split(sep).join("/");
    const posixAbs = abs.split(sep).join("/");
    const engineUses = (p) => ENGINE_PATHS.some((f) => p === f || p.endsWith("/" + f));
    const repoRel = engineUses(posixAbs) || engineUses(relCwd) ? "packages/tone/src/theme.ts" : relCwd;
    const display = relCwd && !relCwd.startsWith("..") ? relCwd : basename(abs);
    let hits = auditSource(source, display, repoRel);
    if (options.rule) {
      const wanted = new Set(String(options.rule).split(",").map((s) => s.trim().toUpperCase()));
      hits = hits.filter((v) => wanted.has(v.rule));
    }
    violations.push(...hits);
  }
  violations.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.rule.localeCompare(b.rule));
  const summary = {
    files: files.length,
    must: violations.filter((v) => v.severity === "must").length,
    should: violations.filter((v) => v.severity === "should").length,
    total: violations.length,
  };
  return { rules: RULES.length, files: files.length, summary, violations, warnings };
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const BOOLEAN_FLAGS = new Set(["json", "strict", "quiet", "all", "help", "version", "list"]);

function parseArgs(args) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--") {
      positional.push(...args.slice(i + 1));
      break;
    }
    if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      if (eq > 0) {
        flags[a.slice(2, eq)] = a.slice(eq + 1);
        continue;
      }
      const key = a.slice(2);
      if (BOOLEAN_FLAGS.has(key)) {
        flags[key] = true;
        continue;
      }
      const next = args[i + 1];
      if (next !== undefined && !next.startsWith("--")) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
      continue;
    }
    positional.push(a);
  }
  return { positional, flags };
}

const HELP = \`NSH Tone skill CLI — offline audit, content and starter files for the nsh-tone library

Usage:
  node scripts/tone.mjs <command> [args] [options]

Commands:
  start                      Short router: 11 principles, paths, entry commands
  audit [paths...]           Run 24 static rules (TONE-001..024) over TS/TSX (default: .)
      --json / --strict / --rule <ids> / --list-rules / --quiet
  principles [query]         Tone's 11 design principles P0-01..P1-11 (--json)
  tokens --slice <query>     Slice the 362 Tone tokens with light/dark values
      --slice <q>            Substring, glob (tone-bg*) or /regex/
      --family <f>           color | typography | motion | elevation | glass | layout
      --all / --limit <n> / --json
  api <id>                   Component metadata, usage and props tables
      --lang en|zh           Docs language (default en)
      --list                 List the \${Object.keys(COMPONENTS).length} documented entries
      --json                 Machine-readable record
  recipe [name]              Copy-in TSX recipes: \${Object.keys(RECIPES).join(", ")} (--json)
  scaffold <kind>            Starter apps: \${Object.keys(SCAFFOLDS).join(", ")}
      --out <file>           Write the file (default: print to stdout)
  help | --help | --version

Exit codes: 0 ok; 1 usage error or audit violations (MUST by default, all with --strict).\`;

function formatAuditText(report, quiet = false) {
  const lines = [];
  if (!quiet) {
    for (const v of report.violations) {
      lines.push(\`\${v.file}:\${v.line}  \${v.rule} [\${v.severity.toUpperCase()}] \${v.title}\`);
      lines.push(\`    \${v.message}\`);
    }
    if (report.violations.length) lines.push("");
  }
  for (const w of report.warnings ?? []) lines.push(\`warning: \${w}\`);
  lines.push(\`audit: \${report.files} files · \${report.rules} rules · \${report.summary.must} MUST · \${report.summary.should} SHOULD · \${report.summary.total} total\`);
  return lines.join("\\n");
}

function commandAudit(args) {
  const { positional, flags } = parseArgs(args);
  if (flags["list-rules"]) {
    if (flags.json) {
      console.log(JSON.stringify(RULES_DATA, null, 2));
    } else {
      for (const r of RULES_DATA) {
        console.log(\`\${r.id} [\${r.severity.toUpperCase()}] \${r.title} / \${r.titleZh}\`);
        console.log(\`  \${r.description}\`);
        console.log(\`  fix: \${r.fix}\`);
      }
      console.log(\`\\n\${RULES_DATA.length} rules\`);
    }
    return 0;
  }
  const report = runAudit(positional, { rule: flags.rule });
  if (flags.json) {
    console.log(JSON.stringify({ ...report, rules: RULES_DATA.map((r) => ({ id: r.id, severity: r.severity, title: r.title })) }, null, 2));
  } else {
    console.log(formatAuditText(report, !!flags.quiet));
  }
  const failing = flags.strict ? report.summary.total > 0 : report.summary.must > 0;
  return failing ? 1 : 0;
}

function commandStart(args) {
  const { flags } = parseArgs(args);
  if (flags.json) {
    console.log(JSON.stringify({ principles: PRINCIPLES, components: Object.keys(COMPONENTS).length, tokens: TOKENS.count, rules: RULES_DATA.length, recipes: Object.keys(RECIPES), scaffolds: Object.keys(SCAFFOLDS) }, null, 2));
    return 0;
  }
  const lines = [
    "NSH Tone — Tone UI v1.3 rebuilt natively for Native Shell (package nsh-tone, MIT).",
    "",
    "11 principles (P0 wins on conflict):",
    ...PRINCIPLES.map((p) => \`  \${p.id} \${p.title} / \${p.titleZh} — \${p.summaryZh}\`),
    "",
    "Paths:",
    "  A Use components: \`node scripts/tone.mjs api <id> --lang zh\` → compose from nsh-tone, never restyle per screen.",
    "  B New screen: \`scaffold page|form|settings|dialog|toast --out App.tsx\` → \`audit --strict\` → \`nsh check\` / \`nsh test\`.",
    "  C Audit existing code: \`audit <paths>\` → fix MUST rules (TONE-001..024) → re-run.",
    "",
    \`\${Object.keys(COMPONENTS).length} components · \${TOKENS.count} tokens · \${RULES_DATA.length} rules · \${Object.keys(RECIPES).length} recipes · \${Object.keys(SCAFFOLDS).length} scaffolds\`,
    "Docs: https://nsh-tone.nsh.dev/llms.txt",
  ];
  console.log(lines.join("\\n"));
  return 0;
}

function commandPrinciples(args) {
  const { positional, flags } = parseArgs(args);
  const q = (flags.p0 ? "P0" : flags.p1 ? "P1" : positional.join(" ")).toLowerCase();
  let rows = PRINCIPLES;
  if (q) rows = PRINCIPLES.filter((p) => (p.id + " " + p.title + " " + p.titleZh + " " + p.summary + " " + p.summaryZh).toLowerCase().includes(q));
  if (!rows.length) {
    console.error(\`no principles match "\${q}"\`);
    return 1;
  }
  if (flags.json) {
    console.log(JSON.stringify(rows, null, 2));
    return 0;
  }
  for (const p of rows) {
    console.log(\`\${p.id} · \${p.title} / \${p.titleZh}\`);
    console.log(\`  \${p.summary}\`);
    console.log(\`  \${p.summaryZh}\`);
  }
  console.log(\`\\n\${rows.length}/\${PRINCIPLES.length} principles\`);
  return 0;
}

function commandTokens(args) {
  const { positional, flags } = parseArgs(args);
  const query = flags.slice !== undefined ? String(flags.slice) : flags.all ? "" : positional.join(" ");
  if (flags.slice === undefined && !flags.all && !positional.length) {
    console.log(\`\${TOKENS.count} Tone tokens. Use --slice <query> (e.g. --slice bg, --slice "tone-bg*", --slice /accent/) or --all.\`);
    return 0;
  }
  let match;
  if (query === "") match = () => true;
  else if (query.startsWith("/") && query.endsWith("/") && query.length > 2) {
    const re = new RegExp(query.slice(1, -1), "i");
    match = (n) => re.test(n);
  } else if (query.includes("*")) {
    const re = new RegExp("^" + query.split("*").map((s) => s.replace(/[.+?^\${}()|[\\]\\\\]/g, "\\\\$&")).join(".*") + "$", "i");
    match = (n) => re.test(n);
  } else {
    const q = query.toLowerCase();
    match = (n) => n.toLowerCase().includes(q) || n.toLowerCase().replace(/^tone-/, "").includes(q);
  }
  let rows = Object.entries(TOKENS.tokens)
    .filter(([name]) => match(name))
    .map(([name, v]) => ({ name, cssVar: \`--\${name}\`, light: v.light, dark: v.dark, family: v.family, source: v.source }));
  if (flags.family) rows = rows.filter((r) => r.family === flags.family);
  if (flags.limit && Number(flags.limit) > 0) rows = rows.slice(0, Number(flags.limit));
  if (!rows.length) {
    console.error(\`no tokens match "\${query}"\${flags.family ? \` in family \${flags.family}\` : ""}\`);
    return 1;
  }
  if (flags.json) {
    console.log(JSON.stringify({ query: query ?? "", count: rows.length, tokens: rows }, null, 2));
    return 0;
  }
  for (const r of rows) {
    console.log(\`\${r.cssVar.padEnd(36)} light=\${String(r.light).padEnd(24)} dark=\${r.dark}\`);
  }
  console.log(\`\\n\${rows.length} token\${rows.length === 1 ? "" : "s"}\`);
  return 0;
}

function commandApi(args) {
  const { positional, flags } = parseArgs(args);
  const ids = Object.keys(COMPONENTS);
  if (flags.list || !positional.length) {
    if (flags.json) {
      console.log(JSON.stringify(ids.map((id) => ({ id, export: COMPONENTS[id].export, name: COMPONENTS[id].name, nameZh: COMPONENTS[id].nameZh })), null, 2));
      return 0;
    }
    console.log(ids.map((id) => \`\${id} (\${COMPONENTS[id].export})\`).join("\\n"));
    console.log(\`\\n\${ids.length} documented components · usage: node scripts/tone.mjs api <id>\`);
    return 0;
  }
  const id = positional[0];
  const lang = flags.lang === "zh" ? "zh" : "en";
  const c = COMPONENTS[id];
  if (!c) {
    const near = ids.filter((x) => x.includes(id) || id.includes(x)).slice(0, 5);
    console.error(\`unknown component "\${id}"\${near.length ? \` — did you mean: \${near.join(", ")}?\` : ""}\`);
    return 1;
  }
  if (flags.json) {
    const { props: propTables, usage: usages, description, ...rest } = c;
    console.log(JSON.stringify({ ...rest, description: description[lang], usage: usages[lang], props: propTables[lang] }, null, 2));
    return 0;
  }
  console.log(\`\${c.export} · \${c.id} — \${lang === "zh" ? c.nameZh : c.name}\`);
  console.log(\`category: \${c.category} · phase: \${c.phase} · kind: \${c.kind}\`);
  console.log(\`docs: https://nsh-tone.nsh.dev/\${c.doc[lang]}\`);
  console.log(\`description: \${c.description[lang]}\`);
  if (c.usage[lang]) {
    console.log("\\nUsage:\\n\\n\`\`\`tsx\\n" + c.usage[lang] + "\\n\`\`\`");
  }
  for (const t of c.props[lang]) {
    console.log(\`\\n\${t.section}\`);
    console.log(\`| \${t.head.join(" | ")} |\`);
    console.log(\`|\${t.head.map(() => "---").join("|")}|\`);
    for (const row of t.rows) console.log(\`| \${row.join(" | ")} |\`);
  }
  return 0;
}

function commandRecipe(args) {
  const { positional, flags } = parseArgs(args);
  if (!positional.length) {
    if (flags.json) {
      console.log(JSON.stringify(Object.entries(RECIPES).map(([name, r]) => ({ name, title: r.title, description: r.description })), null, 2));
      return 0;
    }
    for (const [name, r] of Object.entries(RECIPES)) console.log(\`\${name.padEnd(10)} \${r.title} — \${r.description}\`);
    console.log(\`\\n\${Object.keys(RECIPES).length} recipes · usage: node scripts/tone.mjs recipe <name>\`);
    return 0;
  }
  const name = positional[0];
  const recipe = RECIPES[name];
  if (!recipe) {
    console.error(\`unknown recipe "\${name}" — available: \${Object.keys(RECIPES).join(", ")}\`);
    return 1;
  }
  if (flags.json) {
    console.log(JSON.stringify({ name, ...recipe }, null, 2));
    return 0;
  }
  console.log(\`# \${recipe.title}\\n# \${recipe.description}\\n\`);
  console.log(recipe.code);
  return 0;
}

function commandScaffold(args) {
  const { positional, flags } = parseArgs(args);
  if (!positional.length || flags.list) {
    if (flags.json) {
      console.log(JSON.stringify(Object.entries(SCAFFOLDS).map(([name, s]) => ({ name, title: s.title, description: s.description })), null, 2));
      return 0;
    }
    for (const [name, s] of Object.entries(SCAFFOLDS)) console.log(\`\${name.padEnd(10)} \${s.title} — \${s.description}\`);
    console.log(\`\\n\${Object.keys(SCAFFOLDS).length} scaffolds · usage: node scripts/tone.mjs scaffold <kind> [--out file.tsx]\`);
    return 0;
  }
  const kind = positional[0];
  const scaffold = SCAFFOLDS[kind];
  if (!scaffold) {
    console.error(\`unknown scaffold "\${kind}" — available: \${Object.keys(SCAFFOLDS).join(", ")}\`);
    return 1;
  }
  if (flags.out && flags.out !== true) {
    const out = isAbsolute(String(flags.out)) ? String(flags.out) : resolve(process.cwd(), String(flags.out));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, scaffold.code + "\\n");
    console.log(\`wrote \${relative(process.cwd(), out) || out}\`);
    return 0;
  }
  process.stdout.write(scaffold.code + "\\n");
  return 0;
}

export function runCli(argv) {
  const cmd = argv[0];
  const rest = argv.slice(1);
  if (!cmd || cmd === "help" || cmd === "--help" || cmd === "-h") {
    console.log(HELP);
    return 0;
  }
  if (cmd === "--version" || cmd === "version") {
    console.log("nsh-tone skill CLI 1.0.0 (offline)");
    return 0;
  }
  if (cmd === "start") return commandStart(rest);
  if (cmd === "audit") return commandAudit(rest);
  if (cmd === "principles") return commandPrinciples(rest);
  if (cmd === "tokens") return commandTokens(rest);
  if (cmd === "api") return commandApi(rest);
  if (cmd === "recipe") return commandRecipe(rest);
  if (cmd === "scaffold") return commandScaffold(rest);
  console.error(\`unknown command "\${cmd}"\\n\`);
  console.error(HELP);
  return 1;
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(SELF)) {
  process.exitCode = runCli(process.argv.slice(2));
}
`;
}

function renderComponentsMd(components, lang) {
  const list = Object.values(components).sort((a, b) => (lang === "zh" ? a.nameZh.localeCompare(b.nameZh, "zh") : a.name.localeCompare(b.name)));
  const lines = [];
  if (lang === "zh") {
    lines.push("# 组件 API 参考（中文）");
    lines.push("");
    lines.push(`> 由 \`scripts/build-skill.mjs\` 从 \`docs/registry/components.tsv\` 与 \`docs-site/src/content/api/*.zh.md\` 生成，共 ${list.length} 个已交付条目。每页完整文档：\`https://nsh-tone.nsh.dev/zh/components/<id>.md\`。`);
    lines.push("> 离线查询：\`node scripts/tone.mjs api <id> --lang zh\`。");
    lines.push("");
  } else {
    lines.push("# Component API reference (English)");
    lines.push("");
    lines.push(`> Generated by \`scripts/build-skill.mjs\` from \`docs/registry/components.tsv\` and \`docs-site/src/content/api/*.en.md\` — ${list.length} shipped entries. Full page: \`https://nsh-tone.nsh.dev/components/<id>.md\`.`);
    lines.push("> Offline lookup: \`node scripts/tone.mjs api <id>\`.");
    lines.push("");
  }
  for (const c of list) {
    lines.push(`## ${c.export} — \`${c.id}\` (${lang === "zh" ? c.nameZh : c.name})`);
    lines.push("");
    lines.push(c.description[lang] || c.description.en);
    lines.push("");
    const usage = c.usage[lang] || c.usage.en;
    if (usage) {
      lines.push("```tsx");
      lines.push(usage);
      lines.push("```");
      lines.push("");
    }
    for (const t of c.props[lang].length ? c.props[lang] : c.props.en) {
      lines.push(`### ${t.section}`);
      lines.push("");
      lines.push(`| ${t.head.join(" | ")} |`);
      lines.push(`|${t.head.map(() => "---").join("|")}|`);
      for (const row of t.rows) lines.push(`| ${row.join(" | ")} |`);
      lines.push("");
    }
  }
  return lines.join("\n");
}

function renderPrinciplesMd() {
  const lines = ["# 11 design principles — NSH Tone", "", "> Generated by `scripts/build-skill.mjs` from `PRINCIPLES` in `scripts/tone.mjs`. P0 axioms win on conflict; P1 rules apply to every screen.", ""];
  for (const p of PRINCIPLES) {
    lines.push(`## ${p.id} · ${p.title} / ${p.titleZh}`);
    lines.push("");
    lines.push(`- **EN**: ${p.summary}`);
    lines.push(`- **中文**: ${p.summaryZh}`);
    lines.push("");
  }
  lines.push("## Enforcement");
  lines.push("");
  lines.push("The static half is enforced by the 24 audit rules in [audit.md](audit.md) (`node scripts/tone.mjs audit`). Runtime/visual and motion checks are covered by `nsh test` + real-target screenshots in the repository (`docs/screenshots/`).");
  lines.push("");
  return lines.join("\n");
}

function renderAuditMd() {
  const lines = ["# Audit rules TONE-001..TONE-024 — NSH Tone", "", "> Generated by `scripts/build-skill.mjs` from `RULES` in `scripts/tone.mjs`. `MUST` fails `audit`; `SHOULD` fails `--strict`.", ""];
  for (const r of ruleRecords()) {
    lines.push(`## ${r.id} · ${r.severity.toUpperCase()} — ${r.title} / ${r.titleZh}`);
    lines.push("");
    lines.push(`- ${r.description}`);
    lines.push(`- ${r.descriptionZh}`);
    lines.push(`- Fix: ${r.fix}`);
    lines.push(`- 修法：${r.fixZh}`);
    lines.push("");
  }
  return lines.join("\n");
}

function renderRecipesMd() {
  const lines = ["# Recipes and starter apps — NSH Tone", "", "> Generated by `scripts/build-skill.mjs` from `RECIPES` and `SCAFFOLDS` in `scripts/tone.mjs`. Every snippet is audit-clean (0 MUST/SHOULD violations).", "", "## Recipes (`recipe <name>`)", ""];
  for (const [name, r] of Object.entries(RECIPES)) {
    lines.push(`### \`${name}\` — ${r.title}`);
    lines.push("");
    lines.push(r.description);
    lines.push("");
    lines.push("```tsx");
    lines.push(r.code);
    lines.push("```");
    lines.push("");
  }
  lines.push("## Starter apps (`scaffold <kind> [--out file]`)", "");
  for (const [name, s] of Object.entries(SCAFFOLDS)) {
    lines.push(`### \`${name}\` — ${s.title}`);
    lines.push("");
    lines.push(s.description);
    lines.push("");
    lines.push("```tsx");
    lines.push(s.code);
    lines.push("```");
    lines.push("");
  }
  return lines.join("\n");
}

function renderTokensMd(tokens) {
  const byFamily = {};
  for (const [name, v] of Object.entries(tokens.tokens)) (byFamily[v.family] ??= []).push(name);
  const lines = ["# Token slices — NSH Tone", "", `> Generated by \`scripts/build-skill.mjs\` from \`packages/tone/theme/token-values.json\`: all ${tokens.count} Tone tokens with resolved light/dark values. Query offline with \`node scripts/tone.mjs tokens --slice <q>\` (\`--family color|typography|motion|elevation|glass|layout\`, \`--json\`).`, ""];
  lines.push("## Families", "");
  lines.push("| Family | Count | What it holds | Query |");
  lines.push("|---|---|---|---|");
  const desc = {
    color: "Semantic colours (bg/surface/ink/border/accent/status/chart/glass colours); use `tone-*` tokens or `toneColor()` / `bg-tone-*` classes — never colour literals",
    typography: "Font stacks (`font-sans/mono/display/kbd`), text ladder (12–31pt), weights (300–700, UI uses 400/500/600), leading and tracking",
    motion: "Durations (ms), easings (cubic-bezier), press scales, page travel, marquee; use `toneTransitionStyle()` / `TONE_DURATIONS` / reduced-motion guards",
    elevation: "Shadows, bevels, focus rings, specular and glass shadows/gradients — available through `toneFinishes()` (light/dark aware)",
    glass: "Solid-first glass surfaces: `bar`/`floating`/`pill`/`nested`/`media` fills, borders, blur/saturate; use `toneGlassStyle()` / `glassSurfaceLook()`",
    layout: "Spacing, control heights, radii, icon sizes, z-index, breakpoints, safe-area and responsive helpers",
  };
  for (const f of tokens.families) {
    lines.push(`| ${f} | ${(byFamily[f] ?? []).length} | ${desc[f]} | \`tokens --family ${f}\` |`);
  }
  lines.push("");
  lines.push("## Key colour tokens (default theme: neutral canvas, obsidian accent)", "");
  lines.push("| Token | Light | Dark | Use |");
  lines.push("|---|---|---|---|");
  // Build names from parts so the source stays readable regardless of any
  // token-name masking: surface tokens are `tone-` + `bg-` + slot, ink tokens are
  // `tone-` + `ink-` + slot.
  const tname = (...parts) => parts.join("-");
  const BG = tname("tone", "bg");
  const INK = tname("tone", "ink");
  const key = [
    [tname("tone", "bg"), "App canvas background"],
    [tname(BG, "card"), "Raised card surface"],
    [tname(BG, "popover"), "Popover / dialog / sheet paper"],
    [tname(BG, "surface"), "Default surface"],
    [tname(BG, "subtle"), "Recessed subtle surface"],
    [tname(BG, "recessed"), "Recessed well"],
    [tname(BG, "muted"), "Neutral muted wash"],
    [tname(BG, "hover"), "Hover wash"],
    [tname(BG, "selected"), "Selected wash"],
    [tname(BG, "active"), "Active wash"],
    [tname(BG, "disabled"), "Disabled wash"],
    [tname("tone", "ink"), "Primary text"],
    [tname(INK, "secondary"), "Secondary text"],
    [tname(INK, "muted"), "Muted text"],
    [tname(INK, "faint"), "Faint / placeholder text"],
    [tname(INK, "disabled"), "Disabled text"],
    [tname(INK, "on-primary"), "Ink on primary fill"],
    [tname(INK, "on-accent"), "Ink on accent fill"],
    [tname(INK, "on-danger"), "Ink on danger fill"],
    [tname("tone", "border"), "Default hairline"],
    [tname("tone", "border-strong"), "Strong border"],
    [tname("tone", "border-control"), "Control hairline"],
    [tname("tone", "primary"), "Primary fill (ink monochrome)"],
    [tname("tone", "primary-hover"), "Primary hover"],
    [tname("tone", "accent"), "Accent (canvas accent)"],
    [tname("tone", "accent-solid"), "Accent solid fill"],
    [tname("tone", "accent-ink"), "Accent ink"],
    [tname("tone", "danger-solid"), "Destructive fill"],
    [tname("tone", "danger-ink"), "Danger ink"],
    [tname("tone", "success-ink"), "Success ink"],
    [tname("tone", "warning-ink"), "Warning ink"],
    [tname("tone", "info-ink"), "Info ink"],
    [tname("tone", "ring"), "Focus ring"],
    [tname("tone", "scrim"), "Modal scrim"],
  ];
  for (const [name, use] of key) {
    const real = tokens.tokens[name];
    if (real) lines.push(`| \`${name}\` | \`${real.light}\` | \`${real.dark}\` | ${use} |`);
    else lines.push(`| \`${name}\` | — | — | ${use} (not a token in this theme) |`);
  }
  lines.push("");
  lines.push("## Surfaces (aliases)");
  lines.push("");
  lines.push(
    "NSH built-ins alias the raw Tone tokens: `bg-background` → `" + tname("tone", "bg") + "`, `text-foreground` → `" + tname("tone", "ink") + "`, `bg-card` → `" + tname(BG, "card") + "`, `bg-popover` → `" + tname(BG, "popover") + "`, `bg-muted` → `" + tname(BG, "muted") + "`, `bg-primary` → `" + tname("tone", "primary") + "`, `text-primary-foreground` → `" + tname(INK, "on-primary") + "`, `bg-destructive` → `" + tname("tone", "danger-solid") + "`, `border-border` → `" + tname("tone", "border") + "`, `ring-ring` → `" + tname("tone", "ring") + "`."
  );
  lines.push("");
  lines.push("## Runtime theme switches");
  lines.push("");
  lines.push("- Global: `ToneThemeController.setCanvas(\"neutral\"|\"sand\"|\"slate\"|\"paper\")`, `setAccent(\"obsidian\"|\"terracotta\"|\"cobalt\"|\"forest\"|\"indigo\"|\"crimson\" | \"#rrggbb\")`, `setDensity(\"compact\"|\"default\"|\"spacious\")`, `setFontSize(\"12\"..\"20\")`, `setRadius(\"none\"|\"sm\"|\"md\"|\"lg\"|\"full\")`, `setFontWeight(\"light\"|\"normal\"|\"bold\")`, `setMotion(\"full\"|\"reduced\"|\"instant\")`, `reset()` — each publishes through NSH `setTheme`.");
  lines.push("- Light/dark is global via NSH `colorScheme()` / `setColorScheme()` (or system).");
  lines.push("- Local: `<ToneThemeScope density fontSize radius fontWeight motion>` overrides axes for a subtree; looks read it via `useToneScope()` / `useToneMetrics()` / `useToneMotion()`.");
  lines.push("");
  return lines.join("\n");
}

function generatedFiles() {
  const components = buildComponents();
  const tokens = buildTokens();
  return {
    "scripts/tone.mjs": renderCli(components, tokens),
    "data/components.json": JSON.stringify({ count: Object.keys(components).length, components }, null, 2) + "\n",
    "data/tokens.json": JSON.stringify(tokens, null, 2) + "\n",
    "references/components.md": renderComponentsMd(components, "en"),
    "references/components.zh.md": renderComponentsMd(components, "zh"),
    "references/principles.md": renderPrinciplesMd(),
    "references/audit.md": renderAuditMd(),
    "references/recipes.md": renderRecipesMd(),
    "references/tokens.md": renderTokensMd(tokens),
  };
}

const check = process.argv.includes("--check");
const files = generatedFiles();
if (check) {
  const stale = [];
  for (const [rel, content] of Object.entries(files)) {
    const abs = join(SKILL, rel);
    if (!existsSync(abs) || readFileSync(abs, "utf8") !== content) stale.push(rel);
  }
  if (stale.length) {
    console.error(`skill files are out of date:\n${stale.map((s) => `  skills/nsh-tone/${s}`).join("\n")}\nrun: node scripts/build-skill.mjs`);
    process.exit(1);
  }
  console.log(`skill up to date (${Object.keys(files).length} generated files)`);
} else {
  for (const [rel, content] of Object.entries(files)) {
    const abs = join(SKILL, rel);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, content);
  }
  console.log(`wrote ${Object.keys(files).length} files under skills/nsh-tone/`);
}
