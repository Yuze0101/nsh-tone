#!/usr/bin/env node
/**
 * Docs demo builder (W-12): builds a runnable NSH web module for each
 * documented component (one entry per `docs-site/src/generated/catalog.ts`
 * entry) from its gallery demo (`gallery/src/demos/<id>.tsx`).
 *
 * Output: `docs-site/public/play/` — the web player (`index.html`, `nsh.js`,
 * `browser/`, `nsh.wasm`, `nsh-playground.wasm`, `nsh-syntaxes.bin`,
 * `lib/nsh-tone.js`) plus `demos/<id>.js` and `assets/…`.
 *
 * Optional environment:
 *   NSH_DOCS_PLAYGROUND_WASM  path to a prebuilt `nsh-playground.wasm`
 *   NSH_DOCS_BROWSER_WASM     path to a prebuilt browser runtime wasm
 *   NSH_DOCS_RUNTIME          nsh runtime dir (default `~/.nsh/runtime/web`)
 *   NSH_DOCS_WEB_DIR          fork `nsh-platform-web/web` dir whose `nsh.js` and
 *                             `browser/` match the fork-built wasm (default
 *                             `vendor/nsh/crates/nsh-platform-web/web` when the
 *                             fork browser wasm is used)
 */
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CATALOG } from "../docs-site/src/generated/catalog.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PLAY = join(ROOT, "docs-site/public/play");
const WORK = join(ROOT, "docs-site/.play-build");
// The runtime files the player serves (they are large and rebuilt by this
// script from the nsh runtime + the compiled demos; not checked in).
const GENERATED = ["index.html", "player.js", "nsh.js", "browser", "nsh.wasm", "nsh-playground.wasm", "nsh-syntaxes.bin", "lib", "demos", "assets", "demos.json"];
const RUNTIME = process.env.NSH_DOCS_RUNTIME || join(homedir(), ".nsh/runtime/web");
// The wasm runtimes come from the vendor fork (`nsh-platform-web` browser /
// compiler features), so the JS host page must be the fork's `web/nsh.js` and
// `web/browser/*`: the fork's FFI signature (e.g. `text_cluster_boxes` with
// wordSpacing) differs from the installed CLI's runtime. Mixing the CLI's
// older nsh.js with the fork wasm makes RichEditor's caret measurements throw
// and panics (`RefCell already borrowed`).
const FORK_WEB = process.env.NSH_DOCS_WEB_DIR || join(ROOT, "vendor/nsh/crates/nsh-platform-web/web");
const WEB_DIR = existsSync(join(FORK_WEB, "nsh.js")) ? FORK_WEB : RUNTIME;

function step(label, fn) {
  const started = Date.now();
  const out = fn();
  console.log(`✓ ${label} (${Date.now() - started}ms)`);
  return out;
}

function run(cmd, args, cwd) {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8" });
  if (r.status !== 0) {
    console.error(r.stdout || "");
    console.error(r.stderr || "");
    throw new Error(`${cmd} ${args.join(" ")} failed (${r.status})`);
  }
  return r.stdout;
}

step("prepare work dir", () => {
  rmSync(WORK, { recursive: true, force: true });
  mkdirSync(join(WORK, "src/entries"), { recursive: true });
  cpSync(join(ROOT, "gallery/src/demos"), join(WORK, "src/demos"), { recursive: true });
  cpSync(join(ROOT, "gallery/src/assets"), join(WORK, "src/assets"), { recursive: true });
  writeFileSync(
    join(WORK, "nsh.json"),
    JSON.stringify(
      {
        name: "NSH Tone Docs Demos",
        id: "com.nshtone.docs-demos",
        theme: "../../packages/tone/theme/tone.theme.json",
        dependencies: { "nsh-tone": { path: "../../packages/tone" } },
      },
      null,
      2
    )
  );
});

// The library bundle the playground's `nsh-tone` import map entry points at:
// every export of `nsh-tone` in one ES module the web player runs.
step("build nsh-tone library bundle", () => {
  mkdirSync(join(WORK, "lib"), { recursive: true });
  writeFileSync(join(WORK, "lib/entry.tsx"), 'export * from "nsh-tone";\n');
  run("nsh", ["build", "--release", "-o", join(WORK, "lib/out"), join(WORK, "lib/entry.tsx")], WORK);
});

// One entry per catalog item: mounts that component's gallery demo inside the
// Tone root so the preview has the theme background and fonts.
function entrySource(id, exportName) {
  return `import { mount, View, token } from "nsh";
import { ToneApp } from "nsh-tone";
import { ${exportName} } from "../demos/${id}";

mount(() => (
  <ToneApp>
    <View style={{ flex: 1, padding: 16, backgroundColor: String(token("tone-bg")) }}>
      <${exportName} />
    </View>
  </ToneApp>
));
`;
}

function demoExportName(path) {
  const src = readFileSync(path, "utf8");
  const m = /^export\s+function\s+([A-Za-z_$][\w$]*)\s*\(/m.exec(src);
  if (!m) throw new Error(`no exported function in ${path}`);
  return m[1];
}

const items = CATALOG.filter((it) => existsSync(join(ROOT, "gallery/src/demos", `${it.id}.tsx`)));
const missing = CATALOG.filter((it) => !existsSync(join(ROOT, "gallery/src/demos", `${it.id}.tsx`)));
if (missing.length) console.warn(`! ${missing.length} catalog items have no gallery demo: ${missing.map((m) => m.id).join(", ")}`);

rmSync(join(WORK, "out"), { recursive: true, force: true });
let built = 0;
const timings = {};
for (const it of items) {
  const exportName = demoExportName(join(WORK, "src/demos", `${it.id}.tsx`));
  const entry = join(WORK, "src/entries", `${it.id}.tsx`);
  writeFileSync(entry, entrySource(it.id, exportName));
  const out = join(WORK, "out", it.id);
  const started = Date.now();
  try {
    run("nsh", ["build", "--release", "-o", out, entry], WORK);
    built++;
    timings[it.id] = Date.now() - started;
  } catch (e) {
    console.error(`! demo ${it.id} failed: ${String(e.message).split("\n")[0]}`);
    throw e;
  }
}
console.log(`✓ built ${built} demo modules`);

// The browser host modules (without the fork's own `.test.mjs` / python checkers).
function copyBrowser(from, to) {
  rmSync(to, { recursive: true, force: true });
  mkdirSync(to, { recursive: true });
  for (const f of readdirSync(from)) {
    if (f.endsWith(".test.mjs") || f.endsWith(".py") || f.startsWith("package-size")) continue;
    if (f.endsWith(".js") || f === "LICENSES.txt") cpSync(join(from, f), join(to, f));
  }
}

step("assemble public/play", () => {
  rmSync(PLAY, { recursive: true, force: true });
  mkdirSync(join(PLAY, "demos"), { recursive: true });
  mkdirSync(join(PLAY, "lib"), { recursive: true });
  mkdirSync(join(PLAY, "assets"), { recursive: true });
  // Player files come from the project's own player page and the nsh runtime
  // the CLI ships (`~/.nsh/runtime/web`).
  const runtime = RUNTIME;
  const required = ["nsh.js", "nsh-syntaxes.bin", "nsh-dev.wasm"];
  for (const f of required) if (!existsSync(join(runtime, f))) throw new Error(`missing ${join(runtime, f)}`);
  cpSync(join(ROOT, "docs-site/player/index.html"), join(PLAY, "index.html"));
  cpSync(join(ROOT, "docs-site/player/player.js"), join(PLAY, "player.js"));
  cpSync(join(WEB_DIR, "nsh.js"), join(PLAY, "nsh.js"));
  copyBrowser(join(WEB_DIR, "browser"), join(PLAY, "browser"));
  cpSync(join(runtime, "nsh-syntaxes.bin"), join(PLAY, "nsh-syntaxes.bin"));
  // The browser runtime: prefer an explicit prebuilt artifact (the fork's
  // `nsh-platform-web` with feature `browser`), else the CLI's dev runtime.
  const browserWasm = process.env.NSH_DOCS_BROWSER_WASM || join(runtime, "nsh-browser.wasm");
  if (!existsSync(browserWasm)) throw new Error(`missing browser wasm: ${browserWasm}`);
  cpSync(browserWasm, join(PLAY, "nsh.wasm"));
  // The playground runtime (the browser runtime plus the TSX compiler).
  const playgroundWasm = process.env.NSH_DOCS_PLAYGROUND_WASM || join(WORK, "nsh-playground.wasm");
  if (existsSync(playgroundWasm)) cpSync(playgroundWasm, join(PLAY, "nsh-playground.wasm"));
  else console.warn("! no nsh-playground.wasm: the Playground page shows a notice instead of running code");
  cpSync(join(WORK, "lib/out/bundle.js"), join(PLAY, "lib/nsh-tone.js"));
  const assets = join(ROOT, "gallery/src/assets");
  for (const f of readdirSync(assets)) cpSync(join(assets, f), join(PLAY, "assets", f));
  for (const [id, ms] of Object.entries(timings)) void ms;
  // Demo modules and their `asset:/src/assets/...` files.
  for (const it of items) {
    const out = join(WORK, "out", it.id);
    cpSync(join(out, "bundle.js"), join(PLAY, "demos", `${it.id}.js`));
    const srcAssets = join(out, "assets/src/assets");
    if (existsSync(srcAssets)) cpSync(srcAssets, join(PLAY, "assets/src/assets"), { recursive: true });
  }
  writeFileSync(join(WORK, "timings.json"), JSON.stringify(timings, null, 2));
  // The list the player page and the site read.
  writeFileSync(
    join(PLAY, "demos.json"),
    JSON.stringify(items.map((it) => ({ id: it.id, name: it.name, nameZh: it.nameZh, export: it.export })), null, 2)
  );
});

console.log(`play dir: docs-site/public/play (${built} demos)`);
