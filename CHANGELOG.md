# Changelog

All notable changes to NSH Tone (`nsh-tone`) are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and releases follow [Semantic Versioning](https://semver.org/), as described
in `docs/release.md`. Versions are the `nsh-tone` nshm versions (package
manifest `packages/tone/nsh.json`); the audit/skill CLI and the release
helper keep their own `1.0.0` / `0.1.0` tool versions.

## [Unreleased]

- P5 `W-18` polish is in progress; no user-facing changes yet.

## [0.1.4] - 2026-12-30

### Added

- **Selectable code blocks and read-only diffs**: `ToneCodeBlock` renders its code body as a selectable view by default (`selectable={false}` opts out) using `tone-selection-bg` for selection highlights; `ToneDiffViewer` gains `readOnly` to hide accept / reject / undo decision controls.
- **Composer keyboard navigation and slots**: `TonePromptComposer` supports ArrowUp / ArrowDown selection in slash and mention menus (wrapping, held-key repeat, Enter commits), hover details on the context badge, a `footerAccessory` slot, and overlay width matching the composer card.
- **Thread and control polish**: `ToneChatThread` adds density tiers, per-character thinking shimmer, scroll-offset and content-style overrides, and quieter streaming updates; `ToneTreeView` adds `focusOnPress`; `ToneSplitPane` adds visibility controls and a hover grip; `ToneProgressiveBlur` accepts a custom surface color; `ToneTokenMeter` can hide trigger counts.

### Fixed

- **Theme and interaction details**: layered neutral light canvas, hover-highlight live row metadata and active selection retention, single-line inline edits, borderless muted inline code, and prompt-composer menu placement/width fixes.

## [0.1.3] - 2026-12-28

### Changed

- **Theme contrast report metadata**: `packages/tone/theme/contrast-report.json` and `.md` were regenerated after syncing the vendored NSH reference to upstream `0fbf258`; the `tone-corner-shape` exclusion destination now names NSH's default continuous corners (`superellipse(1.7)` on the web, 0.6 smoothing native). No token values or exports changed.

## [0.1.2] - 2026-12-28

### Added

- **Liquid pill capsule** (`useLiquidPill`, `ToneSegmentedControl`, `ToneTabs`, `ToneBottomTabBar`, `ToneFloatingDock`): the active solid-paper capsule now flies on Tone's dual-spring droplet physics (`solveLiquidPillFlight` / `liquidPillKeyframes` — independent leading/trailing edges and volume-conserving height puff), can be scrubbed sideways with a press-drag across enabled segments (live preview selection, release lands on the nearest segment), and snaps in place under reduced/instant motion. `ToneSegmentedControl` exports `LIQUID_PILL_*` physics constants; `ToneTabs` and the tab bar/dock render a liquid capsule instead of the native `Tabs` indicator on horizontal segmented lists.

## [0.1.1] - 2026-12-28

### Changed

- **Solid-first glass surfaces (`glassSurfaceLook`, W-17)**: `glassSurfaceLook("floating" | "pill" | "base")` now expands Tone's `.tone-glass-floating` solid recipe — `popover` paper (`#ffffff` light / `#1d1d20` dark), 1pt `tone-border` (dark `tone-border-strong`) and two-layer `shadowPopover` — instead of the translucent `tone-glass-floating-bg` fill with gradient and `backdropFilter`. `glassSurfaceLook("bar")` is crisp `tone-bg` + `tone-rail` + `barShadow`, `pillActive` is solid `surface`/`elevated` + `shadowXs`, `nested` stays opaque; `media` is the only frosted surface and falls back to opaque popover paper where `glassBackdropSupported()` is false (Linux, terminals, GPUI). Affects floating bar, toc mobile trigger, tour card, prompt-composer menu, index-bar bubble, chart/tooltip popovers, navigation menu, mention input, arc-slider tooltip, sticky action bar, chat jump pill, `ToneLightbox` dark controls and `ToneGlass` media fallback.
- **Arc slider drag lens (W-17)**: where no backdrop draws the dragged thumb stays solid `tone-control-thumb` with the drag border (`tone-border-control` / `tone-border-hover`) instead of a translucent 78% fill without blur (Tone's `[data-tone-surface="solid"]` rule).
- **Multi-platform acceptance (W-17)**: `tests/platform-check` fixture + `scripts/platform-matrix.mjs` (`--only`, `--json`, `--write`, `--shots`), report `docs/platforms.md` with the tested matrix (headless, TUI, web, Linux, GPUI pass 4/4; macOS, Windows, iOS, Catalyst, Android listed as not run on this Linux host), degradation rules and known gaps (gpui host does not report `platform.name = "gpui"`; GPUI ignores `maskImage`).

## [0.1.0] - 2026-12-28

First release of the Tone UI v1.3 rebuild for Native Shell (placeholder name
`nsh-tone`, MIT). Requires NSH `>=0.11`. Scope note: the 33 patterns and
editorial/full-page blocks cut from the roadmap (D-174) and the deferred
`animated-icon` are not part of this release.

### Added

- **Token pipeline** — Tone `theme/schema/` (MIT) compiled by
  `scripts/build-theme.ts` to 362 tokens (149 colour, 97 layout, 37 typography,
  34 motion, 26 glass, 19 elevation), `theme/tone.theme.json` (shadcn `cssVars`,
  light/dark), `theme/tailwind.json` (radius, font size/weight/family, tracking,
  leading, ease, blur, breakpoints, container), `theme/token-values.json`
  (every token resolved to light/dark values with family and source) and the
  contrast report (`contrast-report.json` / `.md`, 52/52 WCAG/APCA checks,
  0 failures).
- **Theme runtime** — `ToneThemeController` (4 canvases × 6 accent presets,
  custom OKLCH hex derivation with WCAG AA guards, density, font size, radius,
  font weight, motion), `ToneApp` root, `ToneThemeScope` subtree overrides
  (density, font size, radius, font weight, motion), reactive token helpers
  (`toneToken`, `toneColor`), finishes (elevation, glass, focus rings) and
  motion (`TONE_DURATIONS`, `TONE_EASINGS`, `TONE_SPRINGS`, `resolveTransition`).
- **Look layer** — 158 look modules under `packages/tone/src/looks/` (10 look
  families plus per-component looks), all colour through theme tokens or
  finishes (guarded by `tests/look-guard.test.ts`), platform pointer/touch sizing
  (`hitSlopFor` 44pt), reduced-motion and instant modes.
- **Components** — 171 documented entries: 116 `component` rows (27 core, 32
  form, 11 feedback, 14 overlay, 18 navigation, 23 data, 19 AI, 27
  fluid/mobile) and 55 `pattern` rows; the 12 chart entries (line/area, bar,
  donut, sparkline, heatmap, breakdown, combo, matrix heatmap, funnel, radial
  gauge, chart card, chart sync provider) live in the data chunk and export
  from `nsh-tone/charts`. P3 delivered 12 composite patterns: date range
  picker, field group, filter bar, date time picker, cascader, shortcut sheet,
  image compare, split pane, app shell, page header, settings section and empty
  state; the remaining P3 pattern rows were cut by user decision (D-174).
  Every entry ships with TSX implementation, NSH test app, gallery demo, light
  and dark screenshots, API docs in English and Chinese, and an audit result.
- **Icons** — `ToneIcon` plus 24 named `ToneIcon*` components on a 72-icon Lucide
  v1.61.0 subset (ISC) with the 42-key native icon map (SF Symbol / Material /
  Lucide) exported from `nsh-tone/icons`.
- **Fonts** — Latin three families bundled and loaded by default (Instrument
  Sans, Inter Variable, IBM Plex Mono; OFL) via `nsh-tone/fonts/latin`; CJK
  opt-in subpath features `nsh-tone/fonts/misans`, `nsh-tone/fonts/harmony`,
  `nsh-tone/fonts/oppo` and `nsh-tone/fonts/system` (no files); licences and
  SHA-256 manifest in `packages/tone/fonts/`. Embedded WOFF2 base64 registered
  with NSH `registerFont` (NSH rejects asset imports outside the app; D-020).
- **GenUI** (`nsh-tone/genui`) — port of json-render's pure TS core runtime
  (spec, stream, validation, functions, runtime, events; 60 exports), a
  zero-Zod Tone catalog (59 components, 8 actions, prompt, JSON Schema / A2UI
  catalog export, immutable `extend`), NSH spec renderer and registry (26 core +
  33 extended registrations), 8 channel compilers (Feishu, DingTalk, WeCom,
  Slack, Discord, Teams, Telegram, Email) with the Anti-LCD interaction engine,
  an A2UI 1.0 bidirectional adapter, an AG-UI SSE adapter and an OpenUI
  compatibility bridge.
- **Behaviors** (`nsh-tone/behaviors`) — four headless SDK utilities not covered
  by `nsh/base` / `nsh/core`: `createApprovalGate`, `createGridFocus`,
  `createReorder`, `createFocusRecovery`.
- **Packaging** — single TSX nshm `packages/tone/` (`nsh.json`: 12 subpath
  exports — main, `icons`, `blocks` reserved empty, `charts`, `genui`,
  `behaviors`, `fonts`, `fonts/{latin,misans,harmony,oppo,system}`),
  `scripts/tone.mjs init` scaffold (writes `nsh.json` `theme` / `tailwind` /
  dependency, `--force`, `--dependency`, `--no-dependency`, `--no-scaffold`,
  `--dry-run`, `--json`).
- **Audit CLI** (`scripts/tone.mjs`) — 24 static rules `TONE-001..024` (MUST /
  SHOULD), principles, token slices, component API lookup, recipes, scaffolds,
  plan/handoff commands; zero dependencies. Offline self-contained copy in
  `skills/nsh-tone/scripts/tone.mjs`.
- **Docs site** (`docs-site/`) — Astro 7 static site in English and Chinese:
  354 pages (171 component pages per language, `/components/<id>.md`
  twins for AI agents, `/llms.txt`, `/zh/llms.txt`, `/llms-full.txt`), live
  demos running in an NSH web player iframe, a Playground that compiles TSX in
  the browser, `/tokens`, `/guide` and `/genui`.
- **Agent skill** (`skills/nsh-tone/`) — `SKILL.md` (English) and `SKILL.zh.md`
  (Chinese), generated references (principles, audit rules, component API in
  both languages, token values, recipes) and a standalone offline CLI;
  `scripts/build-skill.mjs --check` guards drift.
- **Release tooling** — `scripts/release.mjs check | stage | tag`: verifies the
  manifest / CHANGELOG / local tag invariants, builds the crates.io carrier
  crate from `packages/tone` and creates the annotated `v0.1.0` tag on the
  `release/nsh-tonenote` subtree branch. See `docs/release.md`.
- **Gallery** (`gallery/`) — acceptance app rendering every entry with theme
  toolbar and light/dark screenshots, plus the `tests/` harness
  (`node scripts/run-tests.ts`, `node scripts/screenshot.ts`).

### Known limitations

- macOS native acceptance screenshots and the Windows / Linux / iOS / Android /
  GPUI / TUI matrix are pending (`W-17`).
- The crates.io carrier crate omits the three CJK font subpaths
  (`nsh-tone/fonts/{misans,harmony,oppo}`): the full package is ~43 MiB
  compressed, over crates.io's 10 MiB `.crate` limit. Install the full nshm
  from the Git tag (`nsh add github:<owner>/<repo>@^0.1.0`) or a local path
  (`nsh add --path packages/tone`); see `docs/release.md`.
- The package / repository name is still the placeholder `nsh-tone` (D-001,
  P-001); the repository is not public yet, so the Git install commands name
  the placeholder and `crates.io` publish has not been performed.
