# NSH Tone

[中文](README.zh.md) · [Docs](https://yuze0101.github.io/nsh-tone/) · [Components](https://yuze0101.github.io/nsh-tone/components) · [Playground](https://yuze0101.github.io/nsh-tone/playground) · [Changelog](CHANGELOG.md)

**Tone UI v1.3 rebuilt natively for Native Shell (NSH)**: one theme pipeline, reactive look objects and `nsh/base` primitives compose into a component library that runs on iOS, Android, macOS, Windows, Linux, the web, GPUI and TUI (TSX nshm `nsh-tone`, MIT).

![Docs site home](docs/screenshots/docs-site/home.png)

| Component page (light) | Component page (dark) | Glass pill |
|---|---|---|
| ![Button light](docs/screenshots/button/light.png) | ![Button dark](docs/screenshots/button/dark.png) | ![Glass light](docs/screenshots/glass/light.png) |

## Highlights

- **171 documented entries**: 116 atomic components (core / form / overlay / navigation / data / AI blocks) and 55 patterns and complex pieces (13 charts + virtual data grid, 16 fluid / mobile pieces, 16 AI pieces, 12 P3 composites, …). Every entry ships with a TSX implementation, an NSH test, a gallery demo, light and dark screenshots, English and Chinese docs and an audit result.
- **Tone token pipeline**: 362 Tone tokens (149 colour, 97 layout, 37 typography, 34 motion, 26 glass, 19 elevation) compiled from `theme/schema/` into `theme/tone.theme.json` (shadcn `cssVars`, light/dark) and `theme/tailwind.json`, with a WCAG/APCA contrast report (52/52 pass).
- **Theme runtime**: `ToneThemeController` (4 canvases × 6 accent presets plus OKLCH derivation for any `#rrggbb`, density / font size / radius / font weight / motion axes), the `ToneApp` root, `ToneThemeScope` subtree overrides, `applyToneTheme()`, finishes (elevation, glass, focus rings) and motion constants.
- **Look layer**: 158 look modules; every colour comes from theme tokens or finishes (colour literals are forbidden by `tests/look-guard.test.ts`), with pointer / touch sizing, reduced motion and solid-first glass fallbacks on platforms without backdrop filters.
- **Icons and fonts**: `ToneIcon` plus 24 named icon components over a 72-icon Lucide subset (ISC) with a 42-key native map; three Latin families (Instrument Sans, Inter Variable, IBM Plex Mono; OFL) load by default, four CJK families (MiSans, HarmonyOS Sans, OPPO Sans, system) are opt-in feature subpaths.
- **GenUI (`nsh-tone/genui`)**: the json-render engine ported to NSH — spec, streaming parser, validation and event bus; a 59-component Tone catalog with 8 actions; the NSH renderer and registry; 8 channel compilers (Feishu, DingTalk, WeCom, Slack, Discord, Teams, Telegram, Email); A2UI 1.0, AG-UI SSE and OpenUI compatibility adapters.
- **Behaviors (`nsh-tone/behaviors`)**: 4 headless utilities not covered by `nsh/base` (approval gate, grid focus, reorder, focus recovery).
- **Ecosystem tools**: an offline audit CLI `scripts/tone.mjs` (24 static rules TONE-001..024; principles, tokens, API, recipes and scaffolds), the `nsh-tone` AI skill (`skills/nsh-tone/`, self-contained CLI and bilingual references), a bilingual Astro docs site (`.md` twin per page, `llms.txt` / `llms-full.txt`, in-browser Playground), the acceptance gallery `gallery/` and release tooling `scripts/release.mjs` (version invariants, crates.io carrier crate, Git tags).

## Quick start

Inside the repository, scaffold and configure a fresh app (writes `nsh.json` `theme` / `tailwind` and the dependency):

```sh
git clone https://github.com/Yuze0101/nsh-tone
cd nsh-tone
node scripts/tone.mjs init my-app --name "My App"
cd my-app && nsh run
```

`App.tsx`:

```tsx
import { mount, Text, View } from "nsh";
import { ToneApp, ToneButton, ToneCard } from "nsh-tone";

function App() {
  return (
    <ToneApp>
      <View style={{ flex: 1, padding: 24, gap: 16 }}>
        <Text style={{ fontSize: 20, fontWeight: 600 }}>Overview</Text>
        <ToneCard title="Active projects" description="This week">
          <ToneButton label="Save changes" onPress={() => {}} />
        </ToneCard>
      </View>
    </ToneApp>
  );
}

mount(App);
```

## Install in an existing app

Requires an NSH `>= 0.11` app. Install `nsh-tone` from crates.io (the carrier crate omits the three CJK font subpaths) or from the GitHub tag (full package):

```sh
nsh add nsh-tone@^0.1.3          # crates.io (Latin fonts, all components/GenUI; no bundled CJK fonts)
nsh add github:Yuze0101/nsh-tone@^0.1.3   # GitHub tag: full package including CJK font subpaths
```

(Inside a checkout, use the local path: `nsh add --path packages/tone`.)

Then point the app's `nsh.json` at the Tone theme: copy `packages/tone/theme/tone.theme.json` into the app as `theme.json`, set `"theme": "theme.json"`, and merge `packages/tone/theme/tailwind.json` into `"tailwind"`. `ToneApp` and the looks read `tone-*` tokens and the generated Tailwind extension; `ToneThemeController` (or `applyToneTheme()`) then composes and applies the full theme at runtime through NSH `setTheme`. Example `nsh.json`:

```json
{
  "theme": "theme.json",
  "dependencies": { "nsh-tone": { "github": "Yuze0101/nsh-tone", "version": "^0.1.3" } }
}
```

In a checkout, `node scripts/tone.mjs init my-app` writes all of this for a fresh or existing app.

`nsh-tone` subpath exports:

| Export | Contents |
|---|---|
| `nsh-tone` | Theme runtime (`ToneThemeController`, `ToneApp`, `ToneThemeScope`, `applyToneTheme`), finishes / motion, looks, icons, font metadata and all UI components |
| `nsh-tone/icons` | `ToneIcon`, 24 named `ToneIcon*`, the Lucide subset and native key map |
| `nsh-tone/genui` | GenUI engine (core runtime, Tone catalog, NSH renderer, channel compilers, A2UI / AG-UI / OpenUI adapters) |
| `nsh-tone/behaviors` | `createApprovalGate`, `createGridFocus`, `createReorder`, `createFocusRecovery` |
| `nsh-tone/fonts` | `toneFontFamily`, `TONE_FONT_STACKS`, `TONE_CJK_FONT_PRESETS` |
| `nsh-tone/fonts/{latin,misans,harmony,oppo,system}` | Latin (loaded by default) and CJK font feature subpaths |
| `nsh-tone/charts` | Chart foundation (curves, scales, paths, colours, formatting, sync state) and chart components |
| `nsh-tone/blocks` | Reserved empty module (full-page Blocks are cut; the stable subpath stays) |

More:

- **CJK fonts** are opt-in: `import "nsh-tone/fonts/misans"` (or `harmony`, `oppo`, `system`); only imported features are bundled into the app.
- **Theme axes** switch globally through `ToneThemeController` (`setCanvas` / `setAccent` / `setDensity` / `setFontSize` / `setRadius` / `setFontWeight` / `setMotion` / `reset` / `set({...})`); override a subtree with `<ToneThemeScope density fontSize radius fontWeight motion>`; light/dark follows NSH `setColorScheme("light" | "dark")` or the system.
- **Platforms**: one TSX source for all eight NSH targets; the web uses NSH's default continuous corners `superellipse(1.7)`, native uses 0.6 smoothing; platforms without backdrop filters (Linux / GPUI / TUI) fall back to solid paper surfaces for glass (see [docs/platforms.md](docs/platforms.md)).
- **`vendor/nsh/`** is a submodule pinned to upstream `longbridge/nsh` commit `0fbf258` (Apache-2.0), currently with no local patches; the docs site runtime is built from its `nsh-platform-web`.

## Docs site (GitHub Pages)

Live docs: <https://yuze0101.github.io/nsh-tone/> (English and Chinese, 354 pages)

- Component pages: `/components/<id>` (Chinese: `/zh/components/<id>`), each with a live demo (NSH web player iframe), source, props table, accessibility notes and look exports.
- Every page has a Markdown twin (`<url>.md`); AI index: `/llms.txt`, `/zh/llms.txt`, `/llms-full.txt`.
- **Playground**: `/playground` compiles and runs TSX in the browser (`nsh-playground.wasm`), importing `nsh`, `nsh/base` and `nsh-tone`.
- **Tokens**: `/tokens` shows the 362 theme tokens; **Guide**: `/guide`; **GenUI**: `/genui`.

The site is built and deployed to GitHub Pages by `.github/workflows/pages.yml` on `main`: it builds the web runtime from `vendor/nsh` (browser and compiler wasm), generates the 171 demo modules into `docs-site/public/play/` with `scripts/build-demos.mjs`, then runs `bun run build` with `PUBLIC_SITE_BASE` from the Pages `base_path`. Local build steps are in [docs/docs-site.md](docs/docs-site.md).

## Repository layout

```text
packages/tone/    single TSX nshm: theme runtime, finishes, 158 looks, icons, fonts, UI, GenUI, behaviors, theme/
theme/            Tone token schema (MIT, theme/LICENSE-tone), icon SVGs and generation pipeline
gallery/          acceptance gallery app (171 demos, theme toolbar, light/dark screenshots)
tests/            Node guard tests and NSH test apps (components, theme/runtime/looks/icons/fonts/package/platform)
docs-site/        bilingual Astro docs site (354 pages, web player, Playground)
skills/nsh-tone/  AI skill: SKILL.md / SKILL.zh.md, references, offline tone.mjs CLI
scripts/          theme / icon / font / docs / skill / release / audit / screenshot generators and tools
docs/             decision records, registry TSVs, delivery docs, screenshot evidence
vendor/nsh/       upstream longbridge/nsh submodule (0fbf258, Apache-2.0)
```

## Development

Requires NSH `0.11.x`, Node 18+ (22+ recommended) and `bun` for the docs site.

```sh
node scripts/progress.mjs --check --strict     # DoD gate (188/222 done; 33 blocked are user-cut items)
node scripts/run-tests.ts                      # Node guards + every NSH test app
node scripts/tone.mjs audit                    # 24 static rules
node scripts/build-theme.ts --check            # generated artifacts are fresh
node scripts/build-skill.mjs --check
node scripts/gen-docs.mjs --check
node scripts/release.mjs check                 # version / CHANGELOG / tag invariants
cd docs-site && bun install && bun run build && bun test tests
```

The 11 design principles, component API, tokens and recipes can also be queried offline: `node skills/nsh-tone/scripts/tone.mjs start`.

## Status and known limitations

- Progress: P0–P2 and P4 are complete (188/222; the 33 blocked rows are user-cut / deferred items); only P5 `W-18` polish remains (per-component screenshot comparison, performance traces, accessibility measurements) and is not being worked on yet.
- Published tags: `v0.1.0`, `v0.1.1`, `v0.1.2`, `v0.1.3` (the root of the `release/nsh-tonenote` branch is the nshm itself); `v0.1.3` is the latest, with the liquid pill capsule, solid-first glass surfaces, the multi-platform acceptance fixes and the synced contrast-report metadata.
- The crates.io carrier crate is **published** as [`nsh-tone` 0.1.3](https://crates.io/crates/nsh-tone/0.1.3) (`nsh add nsh-tone@^0.1.3`, or `nsh add nsh-tone`); because of crates.io's 10 MiB `.crate` limit it omits the three CJK font subpaths (`nsh-tone/fonts/{misans,harmony,oppo}`), so install the full package from the GitHub tag or a local path when you need bundled CJK fonts.
- Platform acceptance locally covers headless / web / Linux GTK / GPUI / TUI; macOS / Windows / iOS / Catalyst / Android need their own hosts or SDKs and were not run here (see [docs/platforms.md](docs/platforms.md)).
- The exact library / package name was previously a placeholder (P-001); this repository publishes as `nsh-tone`, and a later rename will update the manifest, exports and docs together.

## License and acknowledgements

The project is released under the [MIT License](LICENSE) (`Copyright (c) 2026 Yuze0101`).

- **Tone UI v1.3 / ToneNote** ([realchendahuang/tonenote](https://github.com/realchendahuang/tonenote), MIT): the source of the design system, token schema, component recipes and GenUI engine; `theme/schema/` ships with `theme/LICENSE-tone`.
- **Native Shell (NSH)** ([longbridge/nsh](https://github.com/longbridge/nsh), Apache-2.0): the native UI framework this library runs on; `vendor/nsh/` is a pinned submodule.
- **Lucide** (ISC): the icon subset; license at `theme/icons/lucide/LICENSE`.
- **Fonts**: the three Latin families are SIL OFL 1.1 (Instrument Sans, Inter, IBM Plex Mono); the three CJK families use their vendors' free commercial licenses (MiSans, HarmonyOS Sans, OPPO Sans); license texts and the manifest are in `packages/tone/fonts/licenses/` and `packages/tone/fonts/manifest.json`.
