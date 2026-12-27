// W-10 audit CLI tests: 24 static rules, content queries, scaffold and handoff.
// Run: node --test tests/audit-cli.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = join(ROOT, "scripts/tone.mjs");
const cli = await import("../scripts/tone.mjs");

function run(args: string[], opts: { cwd?: string } = {}) {
  return spawnSync(process.execPath, [SCRIPT, ...args], {
    cwd: opts.cwd ?? ROOT,
    encoding: "utf8",
  });
}

test("the CLI exposes exactly 24 static rules TONE-001..TONE-024", () => {
  assert.equal(cli.RULES.length, 24);
  const ids = cli.RULES.map((r: { id: string }) => r.id);
  assert.deepEqual(ids, Array.from({ length: 24 }, (_, i) => `TONE-${String(i + 1).padStart(3, "0")}`));
  for (const rule of cli.RULES) {
    assert.ok(rule.severity === "must" || rule.severity === "should", `${rule.id} severity`);
    assert.ok(rule.title && rule.titleZh, `${rule.id} bilingual title`);
    assert.ok(rule.description && rule.fix, `${rule.id} docs`);
    assert.equal(typeof rule.check, "function");
  }
  const list = run(["audit", "--list-rules", "--json"]);
  assert.equal(list.status, 0);
  const parsed = JSON.parse(list.stdout);
  assert.equal(parsed.length, 24);
  assert.ok(parsed.every((r: { titleZh: string }) => r.titleZh.length > 0));
});

test("each rule catches its violation and a clean component passes", () => {
  const bad: Array<[string, string]> = [
    ["TONE-001", 'const a = <View class="transition-all" />;'],
    ["TONE-002", 'const color = "var(--tone-bg)";'],
    ["TONE-003", 'const a = <Text class="font-bold">Hi</Text>;'],
    ["TONE-004", 'const a = <View class="shadow-lg" />;'],
    ["TONE-005", 'const a = <View class="w-[37px]" />;'],
    ["TONE-006", 'const s = { fontFamily: "Inter" };'],
    ["TONE-007", 'const a = <View class="backdrop-blur-md" />;'],
    ["TONE-008", 'const a = <View class="[mask-type:luminance]" />;'],
    ["TONE-009", 'const a = <Text style={{ fontSize: 11 }}>Tiny</Text>;'],
    ["TONE-010", 'const x = eval("1 + 1");'],
    ["TONE-011", 'const a = <View class="bg-zinc-100" />;'],
    ["TONE-012", 'const a = <View class="bg-danger-solid text-ink-on-primary" />;'],
    ["TONE-013", 'const a = <Text>🚀 Launch</Text>;'],
    ["TONE-014", 'const a = <div />;'],
    ["TONE-015", 'const red = "#ff0000";'],
    ["TONE-016", 'const a = <View class="outline-none" />;'],
    ["TONE-017", 'const s = { animationName: "fade" };'],
    ["TONE-018", 'const a = <View class="animate-spin" />;'],
    ["TONE-019", 'alert("Saved");'],
    ["TONE-020", 'const a = <ToneCard title="Outer"><ToneCard title="Inner" /></ToneCard>;'],
    ["TONE-021", 'const a = <View style={{ position: "fixed" }} />;'],
    ["TONE-022", 'const s = { opacity: 0.3 };'],
    ["TONE-023", 'const s = { backdropFilter: "blur(12px)" };'],
    ["TONE-024", 'import { Window } from "nsh/desktop";'],
  ];
  for (const [id, source] of bad) {
    const repoRel = id === "TONE-024" ? "packages/tone/src/ui/x.tsx" : "input.tsx";
    const violations = cli.auditSource(source, "input.tsx", repoRel);
    assert.ok(
      violations.some((v: { rule: string }) => v.rule === id),
      `${id} should flag: ${source} (got ${violations.map((v: { rule: string }) => v.rule).join(", ")})`,
    );
  }

  const clean = `import { Text, View, token } from "nsh";
import { ToneCard, ToneButton } from "nsh-tone";
const style = { fontSize: 12, fontWeight: 500, color: String(token("tone-ink")), opacity: 0.45 };
export function Panel() {
  return (
    <ToneCard title="Panel">
      <View style={{ gap: 8, flexDirection: "row" }}>
        <Text style={style}>Ready</Text>
        <ToneButton label="Open" />
      </View>
    </ToneCard>
  );
}`;
  assert.deepEqual(cli.auditSource(clean, "Panel.tsx", "packages/tone/src/ui/panel.tsx"), []);

  // Comments are ignored.
  assert.deepEqual(cli.auditSource('// transition-all #ff0000 font-bold\nconst ok = 1;', "a.tsx", "a.tsx"), []);
  // Engine files may hold literal colours and CSS var aliases.
  assert.deepEqual(cli.auditSource('const c = "#ffffff"; const v = "var(--tone-bg)";', "packages/tone/src/theme.ts", "packages/tone/src/theme.ts"), []);
  // TONE-020 handles arrow functions in props and nested self-closing children.
  const nested = 'const a = <ToneCard onPress={() => open()} title="A"><ToneCard title="B"><ToneIcon name="check" /></ToneCard></ToneCard>;';
  assert.ok(cli.auditSource(nested, "a.tsx", "a.tsx").some((v: { rule: string }) => v.rule === "TONE-020"));
  const siblings = 'const a = <><ToneCard title="A" /><ToneCard title="B"><ToneButton /></ToneCard></>;';
  assert.equal(cli.auditSource(siblings, "a.tsx", "a.tsx").some((v: { rule: string }) => v.rule === "TONE-020"), false);
  // Animate rules pass with a reduceMotion guard or motion-reduce class.
  assert.deepEqual(cli.auditSource('const c = reduceMotion() ? "" : "animate-spin";', "a.tsx", "a.tsx"), []);
  assert.deepEqual(cli.auditSource('const c = "animate-pulse motion-reduce:animate-none";', "a.tsx", "a.tsx"), []);
  // A local confirm() signal is not a native dialog; window.confirm is.
  assert.equal(cli.auditSource('const open = signal(false); <ToneDialog open={confirm()} />', "a.tsx", "a.tsx").some((v: { rule: string }) => v.rule === "TONE-019"), false);
  assert.ok(cli.auditSource('if (window.confirm("x")) {}', "a.tsx", "a.tsx").some((v: { rule: string }) => v.rule === "TONE-019"));
});

test("audit CLI reports the repository clean and respects flags", () => {
  const ok = run(["audit"]);
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /audit: \d+ files · 24 rules · 0 MUST · 5 SHOULD|audit: \d+ files · 24 rules · 0 MUST · \d+ SHOULD|audit: \d+ files · 24 rules · 0 MUST · 0 SHOULD/);
  assert.match(ok.stdout, /0 MUST/);
  const strict = run(["audit", "--strict"]);
  assert.equal(strict.status, 0, strict.stdout);
  const json = run(["audit", "--json"]);
  assert.equal(json.status, 0);
  const report = JSON.parse(json.stdout);
  assert.equal(report.rules.length, 24);
  assert.equal(report.summary.must, 0);
  assert.equal(report.summary.should, 0);
  assert.ok(report.files > 50, `expected the library + gallery to be scanned, got ${report.files}`);

  const dir = mkdtempSync(join(tmpdir(), "tone-audit-"));
  try {
    const file = join(dir, "Bad.tsx");
    writeFileSync(file, 'export const Bad = () => <View class="transition-all bg-zinc-100" style={{ color: "#fff", fontSize: 10 }} />;\n');
    const bad = run(["audit", file]);
    assert.equal(bad.status, 1);
    for (const id of ["TONE-001", "TONE-009", "TONE-011", "TONE-015"]) assert.match(bad.stdout, new RegExp(id));
    const badJson = run(["audit", file, "--json"]);
    assert.equal(badJson.status, 1);
    const parsed = JSON.parse(badJson.stdout);
    assert.equal(parsed.summary.must, 4);
    assert.equal(parsed.summary.should, 0);
    const filtered = run(["audit", file, "--rule", "TONE-001", "--json"]);
    assert.equal(filtered.status, 1);
    const one = JSON.parse(filtered.stdout);
    assert.equal(one.summary.total, 1);
    assert.equal(one.violations[0].rule, "TONE-001");
    // An empty/clean temp file passes.
    const cleanFile = join(dir, "Clean.tsx");
    writeFileSync(cleanFile, "export const x = 1;\n");
    assert.equal(run(["audit", cleanFile]).status, 0);
    // Missing path is a warning, not a crash.
    const missing = run(["audit", join(dir, "nope.tsx"), "--json"]);
    assert.equal(missing.status, 0);
    assert.match(JSON.parse(missing.stdout).warnings[0], /missing path/i);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("principles, tokens, api and recipes answer content queries", () => {
  const principles = JSON.parse(run(["principles", "--json"]).stdout);
  assert.equal(principles.length, 11);
  assert.equal(principles[0].id, "P0-01");
  assert.equal(principles[10].id, "P1-11");
  const one = JSON.parse(run(["principles", "accessible", "--json"]).stdout);
  assert.equal(one.length, 1);
  assert.equal(one[0].id, "P1-11");
  assert.match(run(["principles"]).stdout, /11\/11 principles/);

  assert.match(run(["tokens"]).stdout, /362 Tone tokens/);
  const bg = JSON.parse(run(["tokens", "--slice", "bg", "--json"]).stdout);
  assert.ok(bg.tokens.length > 10);
  const base = bg.tokens.find((t: { name: string }) => t.name === "tone-bg");
  assert.equal(base.cssVar, "--tone-bg");
  assert.equal(base.light, "#ffffff");
  assert.equal(base.dark, "#0a0a0b");
  const glob = JSON.parse(run(["tokens", "--slice", "tone-bg-*", "--json"]).stdout);
  assert.ok(glob.tokens.length > 5);
  assert.ok(glob.tokens.every((t: { name: string }) => t.name.startsWith("tone-bg-")));
  const re = JSON.parse(run(["tokens", "--slice", "/^tone-accent$/", "--json"]).stdout);
  assert.equal(re.tokens.length, 1);
  const limited = JSON.parse(run(["tokens", "--slice", "tone-", "--limit", "3", "--json"]).stdout);
  assert.equal(limited.tokens.length, 3);
  assert.equal(run(["tokens", "--slice", "no-such-token"]).status, 1);

  const list = JSON.parse(run(["api", "--list", "--json"]).stdout);
  assert.equal(list.length, 204);
  const button = JSON.parse(run(["api", "button", "--json"]).stdout);
  assert.equal(button.exportName, "ToneButton");
  assert.equal(button.status, "done");
  assert.equal(button.exists, true);
  assert.ok(button.usage.length >= 1);
  assert.match(button.usage[0], /ToneButton/);
  const buttonZh = JSON.parse(run(["api", "button", "--lang", "zh", "--json"]).stdout);
  assert.match(buttonZh.docPath, /button\.zh\.md$/);
  assert.match(run(["api", "button"]).stdout, /Usage:/);
  assert.match(run(["api", "button", "--full"]).stdout, /^---/);
  const unknown = run(["api", "nonexistent-xyz"]);
  assert.equal(unknown.status, 1);
  assert.match(unknown.stderr, /unknown component/);

  const recipes = JSON.parse(run(["recipe", "--json"]).stdout);
  assert.equal(recipes.length, 5);
  assert.match(run(["recipe", "form"]).stdout, /ToneField/);
  const recipe = JSON.parse(run(["recipe", "dialog", "--json"]).stdout);
  assert.match(recipe.code, /ToneDialog/);
  assert.equal(run(["recipe", "nope"]).status, 1);
});

test("scaffold writes starter files and plan/handoff report live state", () => {
  const scaffolds = JSON.parse(run(["scaffold", "--json"]).stdout);
  assert.deepEqual(scaffolds.map((s: { name: string }) => s.name), ["page", "form", "settings", "dialog", "toast"]);
  const printed = run(["scaffold", "dialog"]);
  assert.equal(printed.status, 0);
  assert.match(printed.stdout, /ToneDialog/);
  assert.match(printed.stdout, /mount\(\(\) => \(/);
  assert.equal(run(["scaffold", "nope"]).status, 1);

  const dir = mkdtempSync(join(tmpdir(), "tone-scaffold-"));
  try {
    for (const kind of ["page", "form", "settings", "dialog", "toast"]) {
      const out = join(dir, "nested", `${kind}.tsx`);
      const res = run(["scaffold", kind, "--out", out]);
      assert.equal(res.status, 0, res.stderr);
      assert.ok(existsSync(out));
      const source = readFileSync(out, "utf8");
      assert.match(source, /from "nsh"/);
      assert.match(source, /from "nsh-tone"/);
      assert.match(source, /ToneApp/);
      assert.match(source, /mount\(\(\) => \(/);
      assert.equal(basename(out), `${kind}.tsx`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }

  const plan = JSON.parse(run(["plan", "--next", "3", "--json"]).stdout);
  assert.ok(plan.next.length > 0 && plan.next.length <= 3, `plan next: ${plan.next.length}`);
  assert.equal(plan.stats.total, 222);
  assert.match(run(["plan", "--next", "2"]).stdout, /Progress: \d+\/222/);

  const handoff = JSON.parse(run(["handoff", "--json"]).stdout);
  assert.ok(handoff.branch.length > 0);
  assert.equal(handoff.stats.total, 222);
  assert.equal(handoff.strict, true);
  assert.deepEqual(handoff.violations, []);
  assert.ok(handoff.next.length > 0 && handoff.next.length <= 5, `handoff next: ${handoff.next.length}`);
  assert.match(handoff.snapshot, /进度/);
  assert.ok(handoff.commands.includes("node scripts/tone.mjs audit"));
  const md = run(["handoff"]);
  assert.equal(md.status, 0);
  assert.match(md.stdout, /^# Handoff — /);
  assert.match(md.stdout, /## Snapshot/);
  assert.match(md.stdout, /strict gate: PASS \(0 violations\)/);
  const outDir = mkdtempSync(join(tmpdir(), "tone-handoff-"));
  try {
    const out = join(outDir, "HANDOFF.md");
    const wrote = run(["handoff", "--out", out]);
    assert.equal(wrote.status, 0);
    assert.match(readFileSync(out, "utf8"), /## Next 5/);
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
});


test("every scaffold is audit-clean and type-checks as an NSH app", () => {
  for (const kind of ["page", "form", "settings", "dialog", "toast"]) {
    const code = cli.SCAFFOLDS[kind].code;
    assert.deepEqual(cli.auditSource(code, `${kind}.tsx`, `gallery/App.tsx`), [], `${kind} scaffold audit`);
  }
  const dir = mkdtempSync(join(ROOT, ".tmp-audit-scaffold-"));
  try {
    const gallery = JSON.parse(readFileSync(join(ROOT, "gallery/nsh.json"), "utf8"));
    const nsh = {
      ...gallery,
      name: "Scaffold check",
      id: "com.example.scaffold-check",
      theme: join(ROOT, "packages/tone/theme/tone.theme.json"),
      dependencies: { "nsh-tone": { path: join(ROOT, "packages/tone") } },
    };
    writeFileSync(join(dir, "nsh.json"), JSON.stringify(nsh, null, 2));
    writeFileSync(join(dir, "tsconfig.json"), JSON.stringify({ extends: "./.nsh/tsconfig.json", include: ["**/*.ts", "**/*.tsx"] }, null, 2));
    for (const kind of ["page", "form", "settings", "dialog", "toast"]) {
      writeFileSync(join(dir, "App.tsx"), cli.SCAFFOLDS[kind].code + "\n");
      const res = spawnSync("nsh", ["check"], { cwd: dir, encoding: "utf8" });
      assert.equal(res.status, 0, `${kind}:\n${res.stdout}\n${res.stderr}`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("help and argument errors behave", () => {
  const help = run(["--help"]);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /audit \[paths\.\.\.\]/);
  assert.match(help.stdout, /TONE-001\.\.024/);
  assert.match(run(["--version"]).stdout, /tone\.mjs 1\.0\.0/);
  const unknown = run(["frobnicate"]);
  assert.equal(unknown.status, 1);
  assert.match(unknown.stderr, /unknown command "frobnicate"/);
});
