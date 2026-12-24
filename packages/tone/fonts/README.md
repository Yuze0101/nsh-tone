# NSH Tone fonts

Latin three ship by default with `nsh-tone`; CJK four are opt-in feature
subpaths (D-004, D-020). All licenses are in `licenses/`, provenance and
SHA-256 hashes in `manifest.json`.

## Feature matrix

| Feature | Import | Families | Files (embedded WOFF2) | License |
|---|---|---|---|---|
| **Latin (default)** | bundled by `nsh-tone` | Instrument Sans (display, variable + italic), Inter Variable (sans, Latin subset + italic), IBM Plex Mono (400/500/600) | 7 (~420 KB) | SIL OFL 1.1 (`OFL-*.txt`) |
| CJK `misans` | `import "nsh-tone/fonts/misans"` | MiSans VF (wght 150–700, Xiaomi HyperOS) | 1 (11.9 MB) | MiSans Free Commercial License (`LICENSE-MiSans.txt` + `.pdf`) |
| CJK `harmony` | `import "nsh-tone/fonts/harmony"` | HarmonyOS Sans SC (400/500/600/700, Huawei) | 4 (17.6 MB) | HarmonyOS Sans Free Commercial License (`LICENSE-HarmonyOS-Sans.txt`) |
| CJK `oppo` | `import "nsh-tone/fonts/oppo"` | OPPO Sans 4.0 (wght 100–700, OPPO) | 1 (13.6 MB) | OPPO Sans Free Commercial License (`LICENSE-OPPO-Sans.txt`) |
| CJK `system` | `import "nsh-tone/fonts/system"` | no files; PingFang SC / Hiragino Sans GB / Microsoft YaHei UI / Noto Sans CJK SC | 0 | system fonts |

Add/omit a CJK family by importing/omitting its subpath module: only imported
features are bundled into the app. `nsh-tone/fonts` exports the metadata and
`toneFontFamily(preset, role)` (or `TONE_FONT_STACKS`) lists placing the chosen
CJK family after the Latin family, so Latin stays in Inter/Instrument/Plex and
CJK falls through to the chosen family.

```tsx
import { Text } from "nsh";
import "nsh-tone"; // Latin fonts registered by default
import "nsh-tone/fonts/misans"; // opt in to MiSans VF
import { toneFontFamily, TONE_MISANS_FONT_READY } from "nsh-tone/fonts";
// Optional: await readiness before measuring text.
<Text style={{ fontFamily: toneFontFamily("misans"), fontSize: 15 }}>Tone 中文</Text>
```

Registering a feature returns a promise (`TONE_LATIN_FONTS_READY`,
`TONE_MISANS_FONT_READY`, `TONE_HARMONY_FONT_READY`, `TONE_OPPO_FONT_READY`);
text laid out before arrival re-lays out once the family registers.

## How the fonts ship (NSH constraint)

NSH's bundler refuses asset imports from outside the app directory ("the files
an app imports ship with it, so move it inside"), so a TSX nshm cannot ship a
font with `import "../fonts/X.woff2"`. `scripts/build-fonts.ts` therefore
embeds each WOFF2 as base64 in `src/generated/fonts/*.ts`; feature modules
decode it (`Uint8Array.fromBase64`, fallback `atob`) and call NSH's
`registerFont(bytes)` at load. Latin adds ~560 KB; importing all three CJK
features adds ~58 MB of bundle and ~1 s registration on QuickJS. Replacing this
with nshm asset importing is a fork candidate (see STATUS assumptions).

Sources live in `theme/fonts/source/` (gitignored, 43.6 MB) for rebuilds; the
committed generated modules are verified by `node scripts/build-fonts.ts --check`
and `node --test tests/fonts.test.ts` (decoded bytes match manifest SHA-256).
