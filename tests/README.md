# tests/ — NSH Tone test harness

`node scripts/run-tests.ts` runs everything in one pass:

1. **Node logic/guard tests** — every `tests/*.test.ts` via `node --test`:
   - `theme.test.ts` — theme artifacts freshness, 362/362 token coverage, 52 contrast checks
   - `color.test.ts` — WCAG/APCA/OKLCH math ported from Tone
   - `look-guard.test.ts` — look/ui sources contain no colour literals or default palette classes
   - `icons.test.ts` — Lucide subset/icon map data + 25 `ToneIcon*` exports + sizes
   - `fonts.test.ts` — embedded WOFF2 hashes/signatures, feature isolation, licenses
   - `gallery.test.ts` — gallery manifest sync, harness scripts, light/dark PNG evidence
   - `audit-cli.test.ts` — `tone.mjs` 24 static rules, content queries, scaffolds, plan/handoff
   - `package.test.ts` — `nsh.json` subpath exports + `tone.mjs init` scaffold/merge/idempotency
   - `release.test.ts` — release invariants: manifest/CHANGELOG/local tag agreement, package self-containment, crates.io carrier crate under 10 MiB
   - `platform.test.ts` — W-17 platform acceptance: platform-check fixture wiring, matrix script, stamped matrix and gaps in `docs/platforms.md`, platform screenshots, headless matrix row
2. **NSH test apps** — each directory runs `nsh check` then `nsh test`:
   - `theme-check` — generated theme + tailwind resolve in a real NSH build (2 tests)
   - `runtime-check` — ThemeController, 4 canvas × 6 accent, light/dark, OKLCH custom, scope, finishes/motion (4 tests)
   - `looks-check` — 10 look families on `nsh/base` components, light/dark styles + interactions (3 tests)
   - `icons-check` — ToneIcon at 12/14/16/20/24, 70 Lucide icons, 25 exports, theme re-tint (3 tests)
   - `fonts-check` — Latin default + CJK misans/harmony/oppo/system features register & render (2 tests)
   - `package-check` — imports every `nsh-tone` subpath (icons/blocks/charts/genui/fonts) and renders (1 test)
   - `platform-check` — W-17 cross-target fixture (4 tests): platform traits, solid paper vs media frosted/fallback, dark surfaces, control semantics + real screenshots; run on more hosts with `node scripts/platform-matrix.mjs` (`--target tui|web|linux|gpui`, `--write`, `--shots`); report in `docs/platforms.md`
   - `components` — component tests by id (`tests/components/<id>.test.tsx` + `entries/<id>.tsx` fixtures); `button.test.tsx` (4 tests), `input.test.tsx` (4 tests) `textarea.test.tsx` (4 tests) `checkbox.test.tsx` (3 tests) `radio-group.test.tsx` (3 tests) `switch.test.tsx` (3 tests) `slider.test.tsx` (3 tests) and `select.test.tsx` (3 tests)
   - `../gallery` — gallery skeleton sections + theme toolbar/widgets (2 tests)
   - `../gallery/.shots` — hidden from normal discovery; run explicitly by the screenshot script (2 tests)

Options:

```sh
node scripts/run-tests.ts                # all node tests + all NSH apps
node scripts/run-tests.ts --only fonts   # only matching node test files and app dirs
node scripts/screenshot.ts               # target = macos on macOS, else web
node scripts/screenshot.ts --target web  # explicit NSH real target
node scripts/platform-matrix.mjs         # W-17: platform-check on headless/tui/web/linux/gpui + unavailable list
node scripts/platform-matrix.mjs --write # stamp the matrix into docs/platforms.md
node scripts/platform-matrix.mjs --shots # capture docs/screenshots/platform/{linux,gpui,web}.png + tui-cells.json
```

Facts learned while building the harness:
- Screenshots need a real target (`nsh test --target web|macos|linux|tui`); headless draws nothing.
  `web` works on this Linux host (1100×1500 PNGs in `docs/screenshots/gallery/`);
  macOS screenshots require a macOS host and are recorded as pending in STATUS.
- `app.spanStyle("id:<Text testID>")` does not match inside component trees in 0.11.0;
  use exact text selectors (`text:<full text>`) or `app.texts("id:<testID>")`.
- `app.waitFor("text:X")` matches the exact text of a text node; for changing strings put the
  sentinel in its own `<Text>` (gallery uses `id:gallery-ready` with exact `gallery-ready`).
- Empty/size-zero views are not "on screen": `viewStyle`/`layout` return null until they have size.
- `nsh add --path ../packages/tone` writes a path dependency and lock; keep `nsh.lock` committed.
- NSH refuses asset imports outside the app directory (see `packages/tone/fonts/README.md`).
