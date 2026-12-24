// Font pack / feature organization tests (W-07). Run: node --test tests/fonts.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkFonts } from "../scripts/build-fonts.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PKG = join(ROOT, "packages/tone");
const manifest = JSON.parse(readFileSync(join(PKG, "fonts/manifest.json"), "utf8")) as {
  fonts: Record<string, { path: string; sha256: string; bytes: number; family: string; license: string; licenseFile: string; role: string; source: string }>;
  features: Record<string, string[]>;
  licenses: string[];
};

test("embedded font modules match the manifest hashes and contain WOFF2 data", () => {
  const res = checkFonts();
  assert.equal(res.ok, true, res.problems.join("\n"));
  assert.equal(Object.keys(manifest.fonts).length, 13);
  // Every embedded font base64 decodes to a WOFF2 file (signature wOF2).
  for (const group of ["latin", "cjk-misans", "cjk-harmony", "cjk-oppo"]) {
    const src = readFileSync(join(PKG, `src/generated/fonts/${group}.ts`), "utf8");
    for (const m of src.matchAll(/^export const [A-Z0-9_]+_B64 =\n  "([A-Za-z0-9+/=]+)";$/gm)) {
      const bytes = Buffer.from(m[1]!, "base64");
      assert.equal(bytes.subarray(0, 4).toString("ascii"), "wOF2", `${group}: not WOFF2`);
    }
  }
});

test("Latin three families are default; CJK modules are opt-in subpaths", () => {
  const nsh = JSON.parse(readFileSync(join(PKG, "nsh.json"), "utf8"));
  const exports = nsh.exports as Record<string, string>;
  assert.equal(exports["nsh-tone"], "src/index.tsx");
  for (const sub of ["fonts", "fonts/latin", "fonts/misans", "fonts/harmony", "fonts/oppo", "fonts/system"]) {
    assert.ok(`nsh-tone/${sub}` in exports, `missing export nsh-tone/${sub}`);
    assert.ok(existsSync(join(PKG, exports[`nsh-tone/${sub}`]!)), `missing entry for ${sub}`);
  }
  const index = readFileSync(join(PKG, "src/index.tsx"), "utf8");
  assert.match(index, /^import "\.\/fonts\/latin";/);
  assert.doesNotMatch(index, /fonts\/(misans|harmony|oppo)/);
  const expectImports: Record<string, string[]> = {
    "latin.ts": ["../generated/fonts/latin"],
    "misans.ts": ["../generated/fonts/cjk-misans"],
    "harmony.ts": ["../generated/fonts/cjk-harmony"],
    "oppo.ts": ["../generated/fonts/cjk-oppo"],
  };
  for (const [file, imports] of Object.entries(expectImports)) {
    const src = readFileSync(join(PKG, "src/fonts", file), "utf8");
    for (const imp of imports) assert.ok(src.includes(imp), `${file} should import ${imp}`);
    for (const other of ["cjk-misans", "cjk-harmony", "cjk-oppo"]) {
      if (!imports.some((i) => i.includes(other))) {
        assert.ok(!src.includes(other), `${file} must not pull in ${other}`);
      }
    }
    if (file !== "latin.ts") assert.ok(!src.includes("../generated/fonts/latin"), `${file} must not pull in latin`);
  }
  const system = readFileSync(join(PKG, "src/fonts/system.ts"), "utf8");
  assert.doesNotMatch(system, /generated\/fonts|registerEmbedded/);
});

test("font families and metadata match the bundled files", () => {
  const families = new Set(Object.values(manifest.fonts).map((f) => f.family));
  for (const f of ["Instrument Sans", "Inter Variable", "IBM Plex Mono", "MiSans VF", "HarmonyOS Sans SC", "OPPO Sans 4.0"]) {
    assert.ok(families.has(f), `missing family ${f}`);
  }
  const meta = readFileSync(join(PKG, "src/fonts/index.ts"), "utf8");
  assert.match(meta, /TONE_LATIN_FAMILIES = \{\s*display: "Instrument Sans",\s*sans: "Inter Variable",\s*mono: "IBM Plex Mono",\s*\}/);
  for (const preset of ["misans", "harmony", "oppo", "system"]) {
    assert.ok(meta.includes(`${preset}: {`), `missing preset ${preset}`);
  }
  assert.match(meta, /export function toneFontFamily/);
  const sizes = { latin: 0, misans: 0, harmony: 0, oppo: 0 };
  for (const [id, f] of Object.entries(manifest.fonts)) {
    if (id.startsWith("cjk/misans")) sizes.misans += f.bytes;
    else if (id.startsWith("cjk/harmony")) sizes.harmony += f.bytes;
    else if (id.startsWith("cjk/oppo")) sizes.oppo += f.bytes;
    else sizes.latin += f.bytes;
  }
  assert.ok(sizes.latin < 1_000_000, `Latin should stay small (${sizes.latin})`);
  assert.ok(sizes.misans > 10_000_000 && sizes.harmony > 15_000_000 && sizes.oppo > 10_000_000);
});

test("every font carries an existing license file and complete provenance", () => {
  for (const [id, f] of Object.entries(manifest.fonts)) {
    assert.ok(/^(https:\/\/|@?[a-z0-9@./_-]+@\d|inter-ui@)/.test(f.source), `${id}: source missing (${f.source})`);
    assert.ok(f.sha256.length === 64, `${id}: sha256`);
    const lic = join(PKG, "fonts", f.licenseFile);
    assert.ok(existsSync(lic), `${id}: license missing at ${f.licenseFile}`);
    assert.ok(readFileSync(lic, "utf8").length > 20, `${id}: license empty`);
  }
  for (const file of manifest.licenses) {
    const p = join(PKG, "fonts", file);
    assert.ok(existsSync(p), `license file missing: ${file}`);
  }
  // The vendor licenses are the real notices from the font packages.
  assert.match(readFileSync(join(PKG, "fonts/licenses/OFL-Inter.txt"), "utf8"), /SIL Open Font License/);
  assert.match(readFileSync(join(PKG, "fonts/licenses/LICENSE-MiSans.txt"), "utf8"), /Xiaomi/);
  assert.match(readFileSync(join(PKG, "fonts/licenses/LICENSE-HarmonyOS-Sans.txt"), "utf8"), /Huawei Device/);
  assert.match(readFileSync(join(PKG, "fonts/licenses/LICENSE-OPPO-Sans.txt"), "utf8"), /OPPO/);
  assert.ok(existsSync(join(PKG, "fonts/licenses/LICENSE-MiSans.pdf")));
});
