#!/usr/bin/env node
// Progress ledger & DoD gate for the NSH Tone component library.
// Zero dependencies, Node 18+. Reads docs/registry/{components,workstreams}.tsv.
//
// Usage:
//   node scripts/progress.mjs                 Summary dashboard
//   node scripts/progress.mjs --check         DoD gate (exit 1 on violations)
//   node scripts/progress.mjs --check --strict
//                                             Release gate: also requires >=2 docs (zh+en)
//                                             and >=2 screenshots (light+dark) for done items
//   node scripts/progress.mjs --next [N]      Next N actionable items (default 5)
//   node scripts/progress.mjs --phase P0      Filter by phase
//   node scripts/progress.mjs --json          Machine-readable output
//   node scripts/progress.mjs --set <id> <status>
//                                             Update a row's status (todo|in_progress|blocked|review|done)
//
// Row columns (TSV, first line is the header):
//   components.tsv : id kind name name_zh export category chunk bucket nsh phase status impl test demo doc shot audit notes
//   workstreams.tsv: id name phase status impl test demo doc shot audit notes
// Evidence columns hold semicolon-separated repo-relative paths (files or directories).

import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const COMPONENTS = join(ROOT, "docs/registry/components.tsv");
const WORKSTREAMS = join(ROOT, "docs/registry/workstreams.tsv");

const STATUSES = ["todo", "in_progress", "blocked", "review", "done"];
const OPEN_STATUSES = new Set(["todo", "in_progress", "review"]);
const PHASE_ORDER = ["P0", "P1", "P2", "P3", "P4", "P5", "P6"];

// ---------- args ----------
const argv = process.argv.slice(2);
const has = (name) => argv.includes(name);
const opt = (name, fallback = undefined) => {
  const i = argv.indexOf(name);
  if (i === -1) return fallback;
  const v = argv[i + 1];
  return v === undefined || v.startsWith("--") ? fallback : v;
};

// ---------- parse ----------
function parseTsv(file) {
  if (!existsSync(file)) throw new Error(`missing file: ${file}`);
  const lines = readFileSync(file, "utf8").split(/\r?\n/).filter((l) => l.trim() !== "");
  const header = lines[0].split("\t");
  const rows = lines.slice(1).map((line, i) => {
    const cells = line.split("\t");
    if (cells.length !== header.length) {
      throw new Error(`${file}:${i + 2}: expected ${header.length} columns, got ${cells.length}`);
    }
    const row = {};
    header.forEach((h, j) => (row[h] = cells[j].trim()));
    return row;
  });
  return { header, rows };
}

function load() {
  const comps = parseTsv(COMPONENTS).rows.map((r, i) => ({ ...r, kind: r.kind || "component", _file: "components", _i: i }));
  const flows = parseTsv(WORKSTREAMS).rows.map((r, i) => ({ ...r, kind: "workstream", _file: "workstreams", _i: i }));
  return [...comps, ...flows];
}

// ---------- evidence ----------
const list = (v) => (v ? v.split(";").map((s) => s.trim()).filter(Boolean) : []);
const pathExists = (p) => existsSync(join(ROOT, p));

function evidenceProblems(row, strict) {
  const problems = [];
  const evidence = {
    impl: list(row.impl),
    test: list(row.test),
    demo: list(row.demo),
    doc: list(row.doc),
    shot: list(row.shot),
  };

  // Any listed evidence path must exist, whatever the status.
  for (const [col, paths] of Object.entries(evidence)) {
    for (const p of paths) {
      if (!pathExists(p)) problems.push(`${col}: path does not exist: ${p}`);
    }
  }

  if (row.status === "done") {
    const isFlow = row.kind === "workstream";
    const required = isFlow ? ["impl", "doc"] : ["impl", "test", "demo", "doc", "shot"];
    for (const col of required) {
      if (evidence[col].length === 0) problems.push(`missing ${col}`);
    }
    if (isFlow) {
      if (evidence.doc.length < 1) problems.push("workstream needs a doc page/section");
    } else {
      if (row.audit !== "pass") problems.push(`audit must be "pass" (is "${row.audit}")`);
      if (strict) {
        if (evidence.doc.length < 2) problems.push("strict: needs >=2 docs (zh + en)");
        if (evidence.shot.length < 2) problems.push("strict: needs >=2 screenshots (light + dark)");
      }
    }
  }
  return problems;
}

function validate(rows, strict) {
  const violations = [];
  const seen = new Set();
  for (const row of rows) {
    if (seen.has(row.id)) violations.push({ id: row.id, problems: ["duplicate id"] });
    seen.add(row.id);
    if (!STATUSES.includes(row.status)) {
      violations.push({ id: row.id, problems: [`invalid status "${row.status}"`] });
      continue;
    }
    if (row.status !== "done" && (list(row.impl).length > 0 || list(row.test).length > 0)) {
      // Informational only: work recorded but not marked done.
    }
    const problems = evidenceProblems(row, strict);
    if (problems.length) violations.push({ id: row.id, kind: row.kind, status: row.status, problems });
  }
  return violations;
}

// ---------- stats ----------
function stats(rows) {
  const countBy = (key) => {
    const out = {};
    for (const r of rows) {
      const k = r[key] ?? "(none)";
      out[k] = (out[k] || 0) + 1;
    }
    return out;
  };
  const done = rows.filter((r) => r.status === "done").length;
  const byPhase = {};
  for (const phase of [...new Set(rows.map((r) => r.phase || "(none)"))].sort(
    (a, b) => PHASE_ORDER.indexOf(a) - PHASE_ORDER.indexOf(b)
  )) {
    const set = rows.filter((r) => (r.phase || "(none)") === phase);
    const d = set.filter((r) => r.status === "done").length;
    byPhase[phase] = { total: set.length, done: d, pct: pct(d, set.length) };
  }
  return {
    total: rows.length,
    done,
    pct: pct(done, rows.length),
    byStatus: countBy("status"),
    byKind: countBy("kind"),
    byPhase,
    byChunk: countBy("chunk"),
    byBucket: countBy("bucket"),
  };
}

const pct = (a, b) => (b === 0 ? 0 : Math.round((a / b) * 1000) / 10);

function bar(p, width = 28) {
  const filled = Math.round((p / 100) * width);
  return "[" + "#".repeat(filled) + "-".repeat(width - filled) + `] ${p.toFixed(1).padStart(5)}%`;
}

const BUCKET_RANK = { A: 0, B: 1, C: 2, "-": 3 };

function nextItems(rows, n) {
  const rank = (r) => {
    const phase = PHASE_ORDER.indexOf(r.phase) === -1 ? 99 : PHASE_ORDER.indexOf(r.phase);
    // within a phase: in_progress first, then workstreams (prerequisites), then bucket A -> B -> C, then catalog order
    return [
      phase,
      r.status === "in_progress" ? 0 : 1,
      r.kind === "workstream" ? 0 : 1,
      r.kind === "workstream" ? 0 : BUCKET_RANK[r.bucket] ?? 3,
      r._i ?? 0,
    ];
  };
  const cmp = (a, b) => {
    const ra = rank(a);
    const rb = rank(b);
    for (let i = 0; i < ra.length; i++) if (ra[i] !== rb[i]) return ra[i] - rb[i];
    return 0;
  };
  return rows.filter((r) => OPEN_STATUSES.has(r.status)).sort(cmp).slice(0, n);
}

// ---------- --set ----------
function setStatus(id, status) {
  if (!STATUSES.includes(status)) {
    console.error(`invalid status "${status}" (allowed: ${STATUSES.join(", ")})`);
    process.exit(2);
  }
  for (const file of [COMPONENTS, WORKSTREAMS]) {
    const { header, rows } = parseTsv(file);
    const idx = rows.findIndex((r) => r.id === id);
    if (idx === -1) continue;
    const statusCol = header.indexOf("status");
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    const cells = lines[idx + 1].split("\t");
    cells[statusCol] = status;
    lines[idx + 1] = cells.join("\t");
    writeFileSync(file, lines.join("\n"));
    console.log(`set ${id} -> ${status}`);
    return;
  }
  console.error(`id not found: ${id}`);
  process.exit(2);
}

// ---------- main ----------
if (has("--set")) {
  const i = argv.indexOf("--set");
  setStatus(argv[i + 1], argv[i + 2]);
  process.exit(0);
}

const strict = has("--strict");
const rows = load();
const violations = validate(rows, strict);
const s = stats(rows);
const filterPhase = opt("--phase");

if (has("--json")) {
  const out = { stats: s, strict, violations, next: nextItems(rows, Number(opt("--next", 5)) || 5) };
  console.log(JSON.stringify(out, null, 2));
} else if (has("--next")) {
  const n = Number(opt("--next", 5)) || 5;
  console.log(`Next ${n} items (phase, in_progress first, workstreams before entries, bucket A→B→C):`);
  for (const r of nextItems(rows, n)) {
    const label = r.kind === "workstream" ? r.name : r.name_zh || r.name || "";
    const detail = r.kind === "workstream" ? "workstream" : `[${r.bucket}] ${r.nsh}`;
    console.log(`  ${r.phase}  ${r.status.padEnd(11)} ${r.id.padEnd(28)} ${label}  ${detail}`);
  }
  const blocked = rows.filter((r) => r.status === "blocked");
  if (blocked.length) {
    console.log(`\nBlocked (${blocked.length}):`);
    for (const r of blocked) console.log(`  ${r.id}: ${r.notes || "(no note)"}`);
  }
} else if (has("--check")) {
  if (violations.length === 0) {
    console.log(`OK — 0 violations (${s.done}/${s.total} done${strict ? ", strict" : ""})`);
    process.exit(0);
  }
  console.log(`FAIL — ${violations.length} item(s) violate the Definition of Done${strict ? " (strict)" : ""}:`);
  for (const v of violations) {
    console.log(`  ${v.id} (${v.kind || "?"}, ${v.status || "?"}):`);
    for (const p of v.problems) console.log(`    - ${p}`);
  }
  process.exit(1);
} else {
  const scoped = filterPhase ? rows.filter((r) => r.phase === filterPhase) : rows;
  const ss = stats(scoped);
  console.log(`\nNSH Tone — progress${filterPhase ? ` (phase ${filterPhase})` : ""}   ${new Date().toISOString().slice(0, 10)}`);
  console.log(`Overall   ${bar(ss.pct)}   ${ss.done}/${ss.total} done`);
  const entries = scoped.filter((r) => r.kind !== "workstream");
  const flows = scoped.filter((r) => r.kind === "workstream");
  const doneOf = (set) => set.filter((r) => r.status === "done").length;
  console.log(`Entries   ${bar(pct(doneOf(entries), entries.length))}   ${doneOf(entries)}/${entries.length} (components + patterns)`);
  console.log(`Flows     ${bar(pct(doneOf(flows), flows.length))}   ${doneOf(flows)}/${flows.length} (workstreams)`);
  console.log(`Status    ` + STATUSES.map((st) => `${st}=${ss.byStatus[st] || 0}`).join("  "));
  console.log(`\nBy phase:`);
  for (const [phase, v] of Object.entries(ss.byPhase)) {
    console.log(`  ${phase.padEnd(4)} ${bar(v.pct, 20)} ${v.done}/${v.total}`);
  }
  if (!filterPhase) {
    console.log(`\nBy kind:  ` + Object.entries(ss.byKind).map(([k, v]) => `${k}=${v}`).join("  "));
    console.log(`Components by bucket:  ` + ["A", "B", "C"].map((b) => `  ${b}=${ss.byBucket[b] || 0}`).join("  "));
    console.log(`\nBy chunk:`);
    for (const [k, v] of Object.entries(ss.byChunk).sort((a, b) => b[1] - a[1])) {
      console.log(`  ${k.padEnd(18)} ${v}`);
    }
  }
  const next = nextItems(scoped, 5);
  console.log(`\nNext up:`);
  for (const r of next) {
    const label = r.kind === "workstream" ? r.name : `${r.name_zh || ""} [${r.bucket}] ${r.nsh}`;
    console.log(`  ${r.phase}  ${r.id.padEnd(28)} ${label}`);
  }
  const blocked = rows.filter((r) => r.status === "blocked");
  if (blocked.length) {
    console.log(`\nBlocked: ${blocked.map((r) => r.id).join(", ")}`);
  }
  console.log(`\nGate check: ${violations.length === 0 ? "PASS" : `FAIL (${violations.length}) — run --check for detail`}`);
}
