#!/usr/bin/env node
/**
 * NSH Tone release helper (W-16): version invariants, the crates.io carrier
 * crate and the Git release tag. Zero dependencies, Node 18+.
 *
 *   check                 manifest / CHANGELOG / exports / local tag invariants
 *   stage [--out DIR]     build the crates.io carrier crate (Cargo.toml +
 *                         empty src/lib.rs + TSX, CJK font modules omitted)
 *   tag [--dry-run]       subtree-split packages/tone into the branch
 *                         `release/nsh-tonenote` and tag `v<version>` there
 *   help | --version
 *
 * Release policy and the reasons for the crates.io subset are in
 * `docs/release.md`. Nothing here pushes or publishes: `tag` only creates
 * local refs and `stage` only writes into a build directory.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync, statSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PKG = join(ROOT, "packages/tone");
const MANIFEST = join(PKG, "nsh.json");
const CHANGELOG = join(ROOT, "CHANGELOG.md");
const RELEASE_DOC = join(ROOT, "docs/release.md");

/** Branch whose root is the nshm itself (packages/tone split by `git subtree split`). */
export const RELEASE_BRANCH = "release/nsh-tonenote";
/** Default staging directory for the crates.io carrier crate (gitignored). */
export const DEFAULT_STAGE_DIR = join(ROOT, "dist/nsh-tone-crate");
/** crates.io's default compressed `.crate` upload limit (10 MiB, publish_limits.rs). */
export const CRATE_UPLOAD_LIMIT = 10 * 1024 * 1024;

/** Font subpaths that live in the full package only (see docs/release.md). */
export const CJK_ONLY_EXPORTS = [
  "nsh-tone/fonts/misans",
  "nsh-tone/fonts/harmony",
  "nsh-tone/fonts/oppo",
];
/** Source files carrying the bundled CJK fonts (~43 MB compressed; over crates.io's limit). */
export const CJK_ONLY_FILES = [
  "src/fonts/misans.ts",
  "src/fonts/harmony.ts",
  "src/fonts/oppo.ts",
  "src/generated/fonts/cjk-misans.ts",
  "src/generated/fonts/cjk-harmony.ts",
  "src/generated/fonts/cjk-oppo.ts",
];

const HELP = `NSH Tone release helper (W-16).

Usage: node scripts/release.mjs <command> [options]

  check                 Verify nsh.json, CHANGELOG.md, exports, the local tag
                        v<version> and the ${RELEASE_BRANCH} branch.
  stage [--out DIR]     Build the crates.io carrier crate in DIR (default
                        dist/nsh-tone-crate): Cargo.toml + empty src/lib.rs +
                        nsh.json (without the CJK font subpaths) + the TSX.
                        Runs \`cargo package\` when cargo is installed and
                        checks the .crate against crates.io's 10 MiB limit.
                        --no-package skips cargo.
  tag [--dry-run]       Split packages/tone into a commit of its own, point
                        ${RELEASE_BRANCH} at it and create the annotated tag
                        v<version>. Local refs only; push separately.
  help, --help          This text.
  --version             Print the helper version.
`;

function git(args, opts = {}) {
  const res = spawnSync("git", args, { cwd: ROOT, encoding: "utf8", ...opts });
  return { ok: res.status === 0, out: (res.stdout ?? "").trim(), err: (res.stderr ?? "").trim(), status: res.status };
}

function hasCargo() {
  const res = spawnSync("cargo", ["--version"], { encoding: "utf8" });
  return res.status === 0;
}

export function readManifest() {
  return JSON.parse(readFileSync(MANIFEST, "utf8"));
}

const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Parses Keep a Changelog headings: `## [Unreleased]` and `## [x.y.z] - YYYY-MM-DD`. */
export function parseChangelog(text) {
  const sections = [];
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    const heading = /^## \[([^\]]+)\](?: - (.+?))?\s*$/.exec(line);
    if (heading) {
      current = { version: heading[1].trim(), date: heading[2] ? heading[2].trim() : null, lines: [] };
      sections.push(current);
      continue;
    }
    if (current && line.startsWith("### ")) current.lines.push(line);
  }
  return sections;
}

/**
 * Source invariants that must hold before anything is tagged or staged:
 * manifest shape, export files, CHANGELOG agreement, release doc present.
 */
export function checkSource() {
  const problems = [];
  const manifest = readManifest();
  if (manifest.name !== "nsh-tone") problems.push(`nsh.json name is ${JSON.stringify(manifest.name)}`);
  if (typeof manifest.version !== "string" || !SEMVER.test(manifest.version)) {
    problems.push(`nsh.json version ${JSON.stringify(manifest.version)} is not semver`);
  }
  if (typeof manifest.nsh !== "string" || !manifest.nsh.trim()) problems.push("nsh.json has no \"nsh\" requirement");
  const exports = manifest.exports ?? {};
  if (Object.keys(exports).length === 0) problems.push("nsh.json has no exports");
  for (const [specifier, file] of Object.entries(exports)) {
    if (specifier !== manifest.name && !specifier.startsWith(`${manifest.name}/`)) {
      problems.push(`export ${specifier} is not ${manifest.name} or below it`);
    }
    if (file.startsWith("/") || file.split(/[\\/]/).includes("..")) {
      problems.push(`export ${specifier} leaves the package: ${file}`);
    } else if (!existsSync(join(PKG, file))) {
      problems.push(`export ${specifier}: missing file ${file}`);
    }
  }
  for (const spec of CJK_ONLY_EXPORTS) {
    if (!(spec in exports)) problems.push(`full package is missing CJK export ${spec}`);
  }
  for (const file of CJK_ONLY_FILES) {
    if (!existsSync(join(PKG, file))) problems.push(`full package is missing CJK file ${file}`);
  }

  if (!existsSync(CHANGELOG)) {
    problems.push("CHANGELOG.md is missing");
  } else {
    problems.push(...changelogProblems(readFileSync(CHANGELOG, "utf8"), manifest.version));
  }
  if (!existsSync(RELEASE_DOC)) problems.push("docs/release.md is missing");
  const escaping = escapingImports(PKG);
  for (const e of escaping) problems.push(`package import escapes the nshm: ${e.file} -> ${e.specifier}`);
  return problems;
}

/**
 * Keep a Changelog invariants for a version: opens with [Unreleased], every
 * released heading is `[x.y.z] - YYYY-MM-DD`, no repeats, and the newest
 * released version is the manifest version.
 */
export function changelogProblems(text, version) {
  const problems = [];
  const sections = parseChangelog(text);
  if (sections.length === 0) problems.push("CHANGELOG.md has no [Unreleased] / [version] sections");
  if (sections[0] && sections[0].version !== "Unreleased") {
    problems.push("CHANGELOG.md must open with ## [Unreleased]");
  }
  const released = sections.filter((s) => s.version !== "Unreleased");
  const seen = new Set();
  for (const s of released) {
    if (seen.has(s.version)) problems.push(`CHANGELOG.md repeats ${s.version}`);
    seen.add(s.version);
    if (!SEMVER.test(s.version)) problems.push(`CHANGELOG.md version ${s.version} is not semver`);
    if (!s.date || !ISO_DATE.test(s.date) || Number.isNaN(Date.parse(s.date))) {
      problems.push(`CHANGELOG.md [${s.version}] needs a " - YYYY-MM-DD" date`);
    }
  }
  const top = released[0];
  if (!top) problems.push("CHANGELOG.md has no released version section");
  else if (version && top.version !== version) {
    problems.push(`CHANGELOG.md top release ${top.version} != nsh.json version ${version}`);
  }
  return problems;
}

/**
 * Relative imports/re-exports in a package's TS/TSX that resolve outside its
 * directory. An nshm installed into `~/.nsh/nshms` only has its own files, so
 * such an import fails `nsh check` (TS2307) once installed; keep the package
 * self-contained.
 */
export function escapingImports(pkgDir = PKG) {
  const root = resolve(pkgDir);
  const out = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (name === ".nsh" || name === "target" || name === "node_modules") continue;
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (p.endsWith(".ts") || p.endsWith(".tsx")) {
        const text = readFileSync(p, "utf8");
        const re = /(?:\bfrom|\bimport)\s*\(?\s*["'](\.{1,2}\/[^"']+)["']/g;
        for (const m of text.matchAll(re)) {
          const target = resolve(dir, m[1]);
          if (target !== root && !target.startsWith(root + sep)) {
            out.push({ file: relative(ROOT, p).split(sep).join("/"), specifier: m[1] });
          }
        }
      }
    }
  };
  walk(root);
  return out;
}

/** Tag and branch invariants: `v<version>` is an annotated tag on a split commit. */
export function checkTag() {
  const problems = [];
  const manifest = readManifest();
  const tag = `v${manifest.version}`;
  if (!existsSync(join(ROOT, ".git"))) return [`not a git repository: ${ROOT}`];
  const type = git(["cat-file", "-t", `refs/tags/${tag}`]);
  if (!type.ok) {
    problems.push(`local tag ${tag} does not exist (run: node scripts/release.mjs tag)`);
  } else if (type.out !== "tag") {
    problems.push(`${tag} is a lightweight tag; the release tag must be annotated`);
  } else {
    const json = git(["show", `${tag}:nsh.json`]);
    if (!json.ok) {
      problems.push(`${tag} has no nsh.json at the commit root (was it tagged on a packages/tone split?)`);
    } else {
      try {
        const atTag = JSON.parse(json.out);
        if (atTag.name !== manifest.name) problems.push(`${tag} nsh.json name ${atTag.name} != ${manifest.name}`);
        if (atTag.version !== manifest.version) problems.push(`${tag} nsh.json version ${atTag.version} != ${manifest.version}`);
      } catch {
        problems.push(`${tag}:nsh.json is not JSON`);
      }
    }
    const peeled = git(["rev-parse", "--verify", `refs/tags/${tag}^{commit}`]);
    const branch = git(["rev-parse", "--verify", `refs/heads/${RELEASE_BRANCH}`]);
    if (!branch.ok) problems.push(`local branch ${RELEASE_BRANCH} does not exist`);
    else if (peeled.ok && branch.out !== peeled.out) {
      problems.push(`${RELEASE_BRANCH} (${branch.out.slice(0, 12)}) is not at ${tag} (${peeled.out.slice(0, 12)})`);
    }
  }
  return problems;
}

export function checkRelease() {
  return [...checkSource(), ...checkTag()];
}

function cargoToml(manifest) {
  return `# Generated by scripts/release.mjs stage. crates.io carrier crate for the
# nsh-tone TSX nshm: the library is empty, the code is nsh.json's exports.
[package]
name = "${manifest.name}"
version = "${manifest.version}"
edition = "2024"
license = "MIT"
description = "NSH Tone: Tone UI v1.3 design system for Native Shell apps (TSX nshm)"
homepage = "https://yuze0101.github.io/nsh-tone"
documentation = "https://yuze0101.github.io/nsh-tone/guide"
keywords = ["nshm", "nsh", "ui", "design-system"]
categories = ["gui"]

[lib]
path = "src/lib.rs"

[workspace]
`;
}

const LIB_RS = `//! Carrier crate for the \`nsh-tone\` TSX nshm.
//!
//! This library exports nothing in Rust: the code is the TypeScript sources
//! listed in \`nsh.json\` \`exports\`. NSH reads a crate with \`exports\` and no
//! module entry as a TSX nshm, so apps that install \`nsh-tone\` from
//! crates.io link no Rust. See \`docs/release.md\` in the repository.
`;

/** File list from git (tracked + untracked-but-not-ignored), relative to packages/tone. */
function packageFiles() {
  const out = spawnSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", "packages/tone"], {
    cwd: ROOT,
    encoding: "utf8",
  });
  if (out.status !== 0) throw new Error(`git ls-files failed: ${out.stderr}`);
  const files = [];
  for (const p of out.stdout.split("\0")) {
    if (!p) continue;
    const rel = relative(join(ROOT, "packages/tone"), join(ROOT, p)).split(sep).join("/");
    if (!rel || rel.startsWith("..")) continue;
    if (rel === "Cargo.toml" || rel === "src/lib.rs") continue; // generated for the crate
    files.push(rel);
  }
  return [...new Set(files)].sort();
}

/**
 * Builds the crates.io carrier crate in `outDir` (default DEFAULT_STAGE_DIR).
 * Every file under packages/tone except the CJK font modules is copied; nsh.json
 * drops the three CJK font exports; Cargo.toml and an empty src/lib.rs are added.
 */
export function stagePackage(outDir = DEFAULT_STAGE_DIR) {
  const problems = checkSource();
  if (problems.length) throw new Error(`release source check failed:\n- ${problems.join("\n- ")}`);
  const dest = resolve(outDir);
  if (dest === ROOT || dest === PKG || dest.startsWith(PKG + sep) || dest === resolve(ROOT, "packages")) {
    throw new Error(`refusing to stage into ${dest}`);
  }
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  const manifest = readManifest();

  const files = packageFiles().filter((f) => !CJK_ONLY_FILES.includes(f));
  const missing = CJK_ONLY_FILES.filter((f) => !existsSync(join(PKG, f)));
  if (missing.length) throw new Error(`CJK source files missing: ${missing.join(", ")}`);
  for (const rel of files) {
    const to = join(dest, rel);
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(join(PKG, rel), to);
  }
  const stagedManifest = JSON.parse(JSON.stringify(manifest));
  for (const spec of CJK_ONLY_EXPORTS) delete stagedManifest.exports[spec];
  writeFileSync(join(dest, "nsh.json"), JSON.stringify(stagedManifest, null, 2) + "\n");
  writeFileSync(join(dest, "Cargo.toml"), cargoToml(manifest));
  mkdirSync(join(dest, "src"), { recursive: true });
  writeFileSync(join(dest, "src/lib.rs"), LIB_RS);

  // The staged manifest must be self-consistent: no export may point at an omitted file.
  const exported = Object.entries(stagedManifest.exports);
  for (const [spec, file] of exported) {
    if (!existsSync(join(dest, file))) throw new Error(`staged export ${spec} has no file ${file}`);
  }
  for (const f of CJK_ONLY_FILES) {
    if (existsSync(join(dest, f))) throw new Error(`staged crate still carries ${f}`);
  }
  let bytes = 0;
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (name === "target" || name === ".nsh") continue;
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else bytes += st.size;
    }
  };
  walk(dest);
  return { dir: dest, files: files.length + 3, exports: exported.length, bytes };
}

/** Runs `cargo package` in the staged crate and returns the `.crate` size. */
export function packageCrate(stageDir = DEFAULT_STAGE_DIR) {
  const manifest = readManifest();
  const args = ["package", "--allow-dirty", "--offline"];
  const res = spawnSync("cargo", args, { cwd: stageDir, encoding: "utf8" });
  if (res.status !== 0) {
    throw new Error(`cargo package failed:\n${(res.stderr || res.stdout || "").trim()}`);
  }
  const cratePath = join(stageDir, "target/package", `${manifest.name}-${manifest.version}.crate`);
  if (!existsSync(cratePath)) throw new Error(`cargo package did not write ${cratePath}`);
  const size = statSync(cratePath).size;
  return { path: cratePath, size, limit: CRATE_UPLOAD_LIMIT, withinLimit: size <= CRATE_UPLOAD_LIMIT, output: res.stderr.trim() };
}

function cmdCheck() {
  const problems = checkRelease();
  if (problems.length) {
    for (const p of problems) console.error(`release check: ${p}`);
    return 1;
  }
  const manifest = readManifest();
  const exports = Object.keys(manifest.exports).length;
  console.log(`release check: ok — ${manifest.name} v${manifest.version} (nsh ${manifest.nsh}, ${exports} exports, tag v${manifest.version} on ${RELEASE_BRANCH})`);
  return 0;
}

function cmdStage(args) {
  let out = DEFAULT_STAGE_DIR;
  let runCargo = true;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--out") {
      const v = args[++i];
      if (!v) {
        console.error("--out needs a directory");
        return 1;
      }
      out = isAbsolute(v) ? v : resolve(process.cwd(), v);
    } else if (a === "--no-package") {
      runCargo = false;
    } else {
      console.error(`unknown option ${a}`);
      return 1;
    }
  }
  const info = stagePackage(out);
  const manifest = readManifest();
  console.log(
    `staged ${manifest.name} v${manifest.version} crates.io carrier crate: ${relative(ROOT, info.dir) || info.dir} ` +
      `(${info.files} files, ${info.exports} exports, ${(info.bytes / 1048576).toFixed(1)} MiB uncompressed; ` +
      `omits ${CJK_ONLY_EXPORTS.join(", ")})`
  );
  if (!runCargo) return 0;
  if (!hasCargo()) {
    console.log("cargo not found: skipped cargo package (install Rust, then run `cargo package` in the staged folder)");
    return 0;
  }
  const crate = packageCrate(info.dir);
  const mb = (n) => `${(n / 1048576).toFixed(2)} MiB`;
  console.log(`cargo package: ${relative(ROOT, crate.path) || crate.path} ${mb(crate.size)} (crates.io limit ${mb(crate.limit)})`);
  if (!crate.withinLimit) {
    console.error(`release stage: .crate is ${crate.size} B, over crates.io's ${crate.limit} B default upload limit`);
    return 1;
  }
  console.log("release stage: ok — publish with `cd " + (relative(ROOT, info.dir) || info.dir) + " && cargo publish` (not run here)");
  return 0;
}

function cmdTag(args) {
  const dryRun = args.includes("--dry-run");
  for (const a of args) {
    if (a !== "--dry-run") {
      console.error(`unknown option ${a}`);
      return 1;
    }
  }
  const problems = checkSource();
  if (problems.length) {
    for (const p of problems) console.error(`release tag: ${p}`);
    return 1;
  }
  const manifest = readManifest();
  const tag = `v${manifest.version}`;
  const dirty = git(["status", "--porcelain", "--", "packages/tone"]);
  if (!dirty.ok) {
    console.error(`release tag: ${dirty.err || "git status failed"}`);
    return 1;
  }
  if (dirty.out) {
    console.error(`release tag: packages/tone has uncommitted changes:\n${dirty.out}`);
    return 1;
  }
  const split = spawnSync("git", ["subtree", "split", "--prefix=packages/tone", "HEAD"], { cwd: ROOT, encoding: "utf8" });
  const hash = (split.stdout || "").trim().split(/\r?\n/).filter(Boolean).pop();
  if (split.status !== 0 || !hash) {
    console.error(`release tag: git subtree split failed: ${(split.stderr || "").trim()}`);
    return 1;
  }
  const at = git(["show", `${hash}:nsh.json`]);
  if (!at.ok) {
    console.error(`release tag: split commit ${hash.slice(0, 12)} has no nsh.json`);
    return 1;
  }
  const splitManifest = JSON.parse(at.out);
  if (splitManifest.version !== manifest.version || splitManifest.name !== manifest.name) {
    console.error(`release tag: split nsh.json ${splitManifest.name}@${splitManifest.version} != manifest ${manifest.name}@${manifest.version}`);
    return 1;
  }
  const existing = git(["rev-parse", "--verify", "--quiet", `refs/tags/${tag}^{commit}`]);
  if (existing.ok && existing.out !== hash) {
    console.error(
      `release tag: ${tag} already points at ${existing.out.slice(0, 12)}, not ${hash.slice(0, 12)}; bump the version instead of moving a release tag`
    );
    return 1;
  }
  if (dryRun) {
    console.log(`dry run: would point ${RELEASE_BRANCH} at ${hash.slice(0, 12)} and tag ${tag} (nsh-tone v${manifest.version})`);
    return 0;
  }
  const branch = git(["branch", "-f", RELEASE_BRANCH, hash]);
  if (!branch.ok) {
    console.error(`release tag: ${branch.err}`);
    return 1;
  }
  // The branch is the whole nshm at its repo root: check the tree nsh would see.
  const listing = git(["ls-tree", "-r", "--name-only", RELEASE_BRANCH]);
  const rootFiles = new Set(listing.out.split(/\r?\n/));
  for (const need of ["nsh.json", "README.md", "src/index.tsx"]) {
    if (!rootFiles.has(need)) {
      console.error(`release tag: ${RELEASE_BRANCH} has no ${need} at its root`);
      return 1;
    }
  }
  const stray = [...rootFiles].filter((f) => f.startsWith("packages/") || f.startsWith("docs/"));
  if (stray.length) {
    console.error(`release tag: ${RELEASE_BRANCH} root is not the package (contains ${stray.slice(0, 3).join(", ")})`);
    return 1;
  }
  if (existing.ok) {
    console.log(`release tag: ${tag} already at ${hash.slice(0, 12)}; ${RELEASE_BRANCH} updated`);
  } else {
    const created = git(["tag", "-a", tag, hash, "-m", `nsh-tone v${manifest.version}`]);
    if (!created.ok) {
      console.error(`release tag: ${created.err}`);
      return 1;
    }
    console.log(`release tag: ${RELEASE_BRANCH} -> ${hash.slice(0, 12)}, annotated tag ${tag} created (local only; push it when the repository is public)`);
  }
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
    console.log("nsh-tone release helper 0.1.0");
    return 0;
  }
  if (cmd === "check") return cmdCheck();
  if (cmd === "stage") return cmdStage(rest);
  if (cmd === "tag") return cmdTag(rest);
  console.error(`unknown command "${cmd}"\n`);
  return 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(runCli(process.argv.slice(2)));
}
