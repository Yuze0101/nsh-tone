---
name: nsh-tone
description: 'Build NSH apps in the Tone UI design system with the nsh-tone library (Native Shell / NSH, TSX). Use when asked to create, edit, align, audit or review an NSH interface in Tone style, when a project depends on nsh-tone, or when you see ToneApp / ToneButton / ToneCard / ToneThemeController / nsh-tone imports. Covers the 11 design principles, the 171 documented components, theme tokens and axis controls, recipes, starter apps and the 24-rule audit CLI.'
---

# NSH Tone — Tone UI v1.3 rebuilt natively for Native Shell

NSH Tone (`nsh-tone`, MIT) is the native rebuild of Tone UI v1.3 for Native Shell
(NSH). One theme pipeline (`theme/tone.theme.json`), reactive look objects
(`tone-*` tokens, `toneFinishes()`, `toneTransitionStyle()`) and `nsh/base`
primitives compose into the Tone design system on every NSH target: iOS, Android,
macOS, Windows, Linux, web, GPUI and TUI. This skill is **self-contained**: the
offline CLI in `scripts/tone.mjs` (same folder as this page) carries the
principles, component API, token values, recipes and audit rules without needing
a repository checkout.

> Rule: run the offline CLI for data; open reference pages only for the topic you
> need. Do not dump the large reference files into context wholesale.
> `references/components.md` is ~534 KB (171 components) — query one component at
> a time with `node scripts/tone.mjs api <id>` or grep the heading you need.

## 0. The 11 Design Principles (P0 wins on conflict)

"Simple, not simplistic; restrained, not loud" — 简约不简单，克制不放肆.

| ID | Principle | Rule in one line |
|---|---|---|
| P0-01 | Occam's Razor / 奥卡姆剃刀 | Do the simplest thing that fully solves the task; delete layers with no job. |
| P0-02 | Separation of Concerns / 关注点分离 | Tokens → looks → `nsh/base` behavior → app code; each layer owns one concern. |
| P0-03 | Progressive Disclosure / 渐进披露 | Common path first; advanced controls on request, never all at once. |
| P0-04 | Whitespace over Decoration / 留白胜装饰 | Spacing and alignment create hierarchy; shadows, borders and colour only carry meaning. |
| P0-05 | 90/9/1 Single Focus / 单一焦点 | 90% neutral canvas, 9% structure, 1% accent — one primary action per view. |
| P0-06 | Intuition First / 直觉优先 | Controls behave like the platform's familiar counterparts; real icons (`ToneIcon`), `accessibilityLabel`. |
| P0-07 | Clear Copy / 清晰文案 | Labels name the outcome; errors say how to fix it; `<Verb> <Object>`, no filler or `Acme`/`Lorem`. |
| P1-08 | Consistent Habits / 习惯一致 | Same control, same meaning everywhere; `Delete` (irreversible) vs `Remove` (unlink); `⌘K`/`Esc`. |
| P1-09 | Immediate Feedback / 即时反馈 | Every press responds within 90ms (press-in scale/ink); long work shows progress or busy state. |
| P1-10 | Forgiving / 可容错 | Undo where possible; confirm destructive actions (`ToneDialog role="alertdialog"`); keep user input on error. |
| P1-11 | Accessible by Default / 默认可访问 | Roles, names, 44pt touch targets, WCAG AA contrast, reduced motion and keyboard paths built in. |

Full bilingual text: `references/principles.md`, or `node scripts/tone.mjs principles [query]`.

## 1. Triage — pick the path

| Path | When | Do this |
|---|---|---|
| **A · Use components** | Compose a screen from existing `nsh-tone` components | `api <id>` for the exact props → compose `Tone*` with `nsh-tone`; never restyle a control per screen; reuse variants/sizes |
| **B · New screen / app** | Start a new NSH window, form, settings page, dialog flow or toast flow | `scaffold <kind> --out App.tsx` (or `recipe <name>`) → `audit --strict` → `nsh check` && `nsh test` → screenshot |
| **C · Audit / align existing code** | Check or fix Tone alignment of TSX in a project | `audit <paths>` → fix MUST rules (TONE-001..024) → re-run until 0 MUST (`--strict` for SHOULD) |

Four-line quick start in an NSH app (after install, section 2):

```tsx
import { mount, signal, Text, View } from "nsh";
import { ToneApp, ToneButton, ToneCard } from "nsh-tone";

function App() {
  const saved = signal("Ready");
  return (
    <ToneApp>
      <View style={{ flex: 1, padding: 24, gap: 16 }}>
        <Text style={{ fontSize: 20, fontWeight: 600 }}>Overview</Text>
        <ToneCard title="Active projects" description="This week">
          <Text style={{ fontSize: 25, fontWeight: 600 }}>12</Text>
        </ToneCard>
        <ToneButton label="Save changes" onPress={() => saved.set("Saved just now")} />
      </View>
    </ToneApp>
  );
}

mount(App);
```

## 2. Install in an NSH app

The library is the TSX nshm at `packages/tone/` (manifest `nsh.json`, exports
`nsh-tone`, `nsh-tone/icons`, `nsh-tone/charts`, `nsh-tone/genui`,
`nsh-tone/behaviors`, `nsh-tone/fonts*`, reserved `nsh-tone/blocks`).

```sh
# In the repository: scaffold + configure a fresh app (writes nsh.json theme/tailwind/dependency)
node scripts/tone.mjs init my-app --name "My App"

# Or configure an existing app by hand: nsh.json points at the package
#   "theme": "../packages/tone/theme/tone.theme.json"
#   "tailwind": <packages/tone/theme/tailwind.json merged in>
#   "dependencies": { "nsh-tone": { "path": "../packages/tone" } }
nsh add --path packages/tone        # in an existing app: adds the local nshm dependency
nsh check && nsh test
```

- Point `nsh.json` `"theme"` at `packages/tone/theme/tone.theme.json` and merge
  `packages/tone/theme/tailwind.json` into `"tailwind"` (radius, fontSize,
  fontWeight, fontFamily, tracking, leading, ease, blur, breakpoints, container).
- Latin fonts load with the library; CJK fonts are opt-in subpath features:
  `import "nsh-tone/fonts/misans"` (or `harmony`, `oppo`, `system`).
- `ToneApp` is the root surface (fills the window with `tone-bg`, sets the sans
  font, wraps children in a `ToneThemeScope`). Wrap every screen in it.
- Light/dark is global: `setColorScheme("light" | "dark")` from `nsh` or system.
- Theme axes are global with `ToneThemeController` (`setCanvas`, `setAccent`,
  `setDensity`, `setFontSize`, `setRadius`, `setFontWeight`, `setMotion`,
  `reset`, `set({...})`); local subtree overrides with
  `<ToneThemeScope density fontSize radius fontWeight motion>`.

## 3. CLI & URL map

Run the offline CLI (relative to this skill folder):

```sh
node scripts/tone.mjs start                     # L0 router: principles + paths + counts
node scripts/tone.mjs audit <paths...>          # 24 static rules TONE-001..024 (default: .)
node scripts/tone.mjs audit --strict --json     # SHOULD also fails; machine-readable
node scripts/tone.mjs audit --list-rules        # rule ids, severity, bilingual title, fix
node scripts/tone.mjs principles [query]        # 11 principles en/zh (--json)
node scripts/tone.mjs tokens --slice <q>        # 362 tokens with light/dark values
node scripts/tone.mjs tokens --family color     # color | typography | motion | elevation | glass | layout
node scripts/tone.mjs api <id> [--lang zh]      # metadata, usage snippet, props tables (--json)
node scripts/tone.mjs api --list                # all 171 documented ids
node scripts/tone.mjs recipe [name]             # form | dialog | toast | settings | empty
node scripts/tone.mjs scaffold <kind> [--out f] # page | form | settings | dialog | toast
```

Exit codes: `0` ok; `1` usage error or audit violations (MUST by default, all
with `--strict`).

Published docs (`https://yuze0101.github.io/nsh-tone`, each page also at `<url>.md`):

| Need | URL |
|---|---|
| Index for AI agents | `/llms.txt` (English), `/zh/llms.txt` (中文), `/llms-full.txt` |
| One component (full page, props, accessibility, look) | `/components/<id>.md` or `/zh/components/<id>.md` |
| Guide (install, subpaths) | `/guide.md`, `/zh/guide.md` |
| GenUI engine (catalog, renderer, channels, A2UI/AG-UI/OpenUI) | `/genui.md`, `/zh/genui.md` |
| Tokens page | `/tokens` |
| Playground (compiles TSX in the browser) | `/playground` |

## 4. References in this skill

| File | Contents | Load when |
|---|---|---|
| `references/principles.md` | 11 principles, bilingual, with enforcement notes | Choosing a layout/interaction or justifying a decision |
| `references/components.md` | 171 components: export, description, usage snippet, props tables (English) | You need full prop tables or several components |
| `references/components.zh.md` | Same in Chinese | Chinese-language docs / labels |
| `references/tokens.md` | Token families, key colour tokens with light/dark values, table aliases, theme switches | Choosing a colour/size/shadow/motion value or an axis switch |
| `references/recipes.md` | 5 recipes + 5 starter apps (audit-clean TSX) | Building a form, dialog, toast, settings or empty state |
| `references/audit.md` | 24 rules TONE-001..024 with severity, bilingual description and fix | Fixing `audit` findings or reviewing TSX |
| `data/components.json`, `data/tokens.json` | Raw data behind the CLI | Programmatic lookups (prefer the CLI) |

## 5. Component families (171 documented entries)

- **Core (40)** — layout & chrome: `ToneButton`, `ToneButtonGroup`, `ToneBadge`,
  `ToneCard`, `ToneSeparator`, `ToneKbd`, `ToneLabel`, `ToneCopyButton`,
  `ToneStatefulButton`, `ToneToggle`, `ToneToggleGroup`, `ToneToolbar`,
  `ToneAspectRatio`, `ToneScrollArea`, `ToneSplitButton`, `ToneInlineEdit`,
  `ToneRating`, `ToneCarousel`, `ToneAudioPlayer`, `ToneMark`,
  `ToneHoverHighlight`, `ToneMorphCard`, `ToneMotionRoot`, `TonePresence`,
  `ToneSoundProvider`, `ToneDensityToggle`, `ToneFontSizeControl`,
  `ToneImageCompare`, `ToneGlass`, `ToneGlassPill`, `ToneProgressiveBlur`,
  `ToneScrollHeader`, `ToneFluidTray`, `ToneDynamicPill`, `ToneSelectionToolbar`,
  `ToneTransitionPanel`, `TonePageTransition`, `ToneAnimatedList`,
  `ToneSpatialStage`, `ToneSlideToConfirm`. Also `ToneApp`, `ToneThemeScope`,
  `ToneThemeController`, `applyToneTheme`, `toneColor`, `toneFinishes`,
  `toneTransitionStyle`, `ToneIcon` + 24 named icons export from `nsh-tone`.
- **Form & input (35)** — `ToneInput`, `ToneInputGroup`, `ToneTextarea`,
  `ToneNumberField`, `ToneCheckbox`, `ToneCheckboxGroup`, `ToneRadioGroup`,
  `ToneSwitch`, `ToneSlider`, `ToneArcSlider`, `TonePresetTile`, `ToneSelect`,
  `ToneCombobox`, `ToneOtpInput`, `ToneTagInput`, `ToneCalendar`,
  `ToneDatePicker`, `ToneDateRangePicker`, `ToneFileDropzone`, `ToneForm`,
  `ToneField`, `ToneFieldGroup`, `ToneFilterBar`, `ToneTimePicker`,
  `ToneDateTimePicker`, `ToneTreeSelect`, `ToneCascader`, `ToneMentionInput`,
  `ToneColorPicker`, `ToneRichTextEditor`, `ToneSignaturePad`, `ToneTransfer`,
  `ToneWheelPicker`, `ToneMobileSearchBar`, `ToneNumberKeyboard`.
- **Overlay (14)** — `ToneDialog`, `ToneConfirmDialog`, `ToneSheet`, `ToneDrawer`,
  `TonePopover`, `ToneTooltip`, `ToneHoverCard`, `ToneDropdownMenu`,
  `ToneContextMenu`, `ToneCommandDialog`, `ToneShortcutSheet`, `ToneLightbox`,
  `ToneTour`, `ToneActionSheet`.
- **Navigation (28)** — `ToneTabs`, `ToneSegmentedControl`, `ToneNavigationMenu`,
  `ToneLocaleSwitcher`, `ToneFloatingBar`, `ToneMenubar`, `ToneBreadcrumb`,
  `TonePagination`, `ToneAccordion`, `ToneCollapsible`, `ToneStepper`,
  `ToneTreeView`, `ToneSidebarNav`, `ToneSplitPane`, `ToneAppShell`,
  `TonePageHeader`, `ToneSettingsSection`, `ToneToc`, `ToneMobileHeader`,
  `ToneBottomTabBar`, `ToneFloatingDock`, `ToneSwipeRow`, `TonePullRefresh`,
  `ToneDesktopTitlebar`, `ToneMobileNavStack`, `ToneIndexBar`, `ToneListCell`,
  `ToneStickyActionBar`.
- **Data & feedback (35)** — `ToneAlert`, `ToneBanner`, `ToneToaster` (`toast`,
  `updateToast`, `dismissToast`), `ToneProgress`, `ToneMeter`, `ToneSpinner`,
  `ToneSkeleton`, `ToneEmptyState`, `ToneStatusView`, `ToneProgressRing`,
  `ToneCallout`, `ToneAvatar`, `ToneTable`, `ToneDataTable`,
  `ToneVirtualDataGrid`, `ToneDescriptions`, `ToneKpiCard`, `ToneRollingNumber`,
  `ToneTimeline`, `ToneCodeBlock`, `ToneQrCode`, `ToneProse`, and the 13 charts
  (`ToneLineAreaChart`, `ToneBarChart`, `ToneDonutChart`, `ToneSparkline`,
  `ToneHeatmapGrid`, `ToneBreakdownBar`, `ToneComboChart`,
  `ToneMatrixHeatmap`, `ToneFunnelChart`, `ToneRadialGauge`, `ToneChartCard`,
  `ToneChartSyncProvider`, `ToneInfiniteScroll`; charts also export from
  `nsh-tone/charts`).
- **AI / fluid blocks (19)** — `TonePromptComposer`, `ToneChatMessage`,
  `ToneStreamMarkdown`, `ToneReasoningPanel`, `ToneToolTrace`,
  `ToneInlineReview`, `ToneApprovalCard`, `ToneDiffViewer`, `ToneAgentTree`,
  `ToneTokenMeter`, `ToneSourcesBar`, `ToneAgentPlanCard`, `ToneModelSwitcher`,
  `ToneArtifactCanvas`, `ToneChatThread`, `ToneToolCallCard`, `ToneContextTray`,
  `ToneAgentGraph`, `ToneThinkingShimmer`.
- **GenUI** (`nsh-tone/genui`): spec runtime, zero-Zod 59-component catalog,
  NSH renderer/registry, 8 channel compilers, A2UI / AG-UI / OpenUI adapters.
- **Behaviors** (`nsh-tone/behaviors`): `createApprovalGate`, `createGridFocus`,
  `createReorder`, `createFocusRecovery`.

Component ids and props vary; **always confirm props** with
`node scripts/tone.mjs api <id>` before writing JSX. Names above are exports;
the CLI `api --list` gives `id (Export)` pairs.

## 6. Style rules inside app code (the audit's red lines)

The 24 static rules (`audit`) encode the non-negotiables. The ones app authors hit:

- **No colour literals** — no hex/rgb/hsl/named colours and no Tailwind palette
  classes (`bg-zinc-100` → `tone-bg-subtle` or
  `token("tone-…")`; `TONE-011`, `TONE-015`). Use `tone-*` tokens; the
  built-in aliases (`bg-background`, `text-foreground`, `bg-card`, `bg-primary`,
  `border-border`, `ring-ring`) work too.
- **No DOM primitives** — no `<div>`, `<span>`, `<button>`, `<input>`; use
  `nsh` `View`/`Text` and `nsh/base` components (`TONE-014`).
- **No `transition-all`** — animate explicit properties or
  `toneTransitionStyle()` (`TONE-001`); respect `reduceMotion()` when using
  `animate-spin/pulse/ping/bounce` (`TONE-018`), no raw `animationName` (`TONE-017`).
- **Weights 400/500/600 only** — no `font-bold`/700+ (`TONE-003`); 12pt text
  floor (`TONE-009`); no raw `fontFamily` literals (`TONE-006`).
- **Shadows from finishes** — no `shadow-*` utilities or bare `boxShadow`
  strings (`TONE-004`): `toneFinishes().elevation` / overlay looks.
- **Glass only through finishes** — no `backdrop-blur-*` or inline
  `backdropFilter` (`TONE-007`, `TONE-023`); solid-first: cards, bars, dialogs,
  popovers and toasts use opaque paper; glass is opt-in for media/floating
  chrome (`toneGlassStyle`, `glassSurfaceLook`).
- **Polarity** — `ink-on-primary`/`bevel-primary` never pair with coloured
  solids (`accent`/`danger`/`success`/`warning`/`info`/`ai`); use
  `ink-on-<tone>` + `bevel-solid` (`TONE-012`).
- **No nested cards** — `ToneCard` inside `ToneCard` is banned (`TONE-020`);
  use `View` / `ToneSeparator`.
- **No native alerts** — no `alert()`/`confirm()`/`prompt()` (`TONE-019`);
  use `ToneDialog role="alertdialog"` / `ToneConfirmDialog` and `toast()`.
- **No fixed positioning** (`TONE-021`) — use NSH `Overlay`/`Dialog`/`Popover`
  or `ToneDialog`/`ToneSheet`.
- **Keep focus rings visible** (`TONE-016`); disabled = 0.45 opacity, hide =
  0, never partial opacity below 45% (`TONE-022`); no emoji icons (`TONE-013`)
  — use `ToneIcon`; no arbitrary utilities (`TONE-005`) or `[prop:value]` /
  `!important` (`TONE-008`); no `eval`/`innerHTML` (`TONE-010`); library code
  (`packages/tone/src`) stays platform-agnostic — no `nsh/desktop|mobile|web`
  imports there (`TONE-024`).

Full rule text: `references/audit.md` or `node scripts/tone.mjs audit --list-rules`.

## 7. Theme tokens quick reference

362 Tone tokens resolve to light/dark values (`references/tokens.md` for the
tables; `tokens --slice` for any value):

- Surfaces: `tone-bg-card` / `tone-bg-popover` / `tone-bg-surface` / `tone-bg-subtle` / `tone-bg-recessed`;
  state washes: `tone-bg-hover` / `tone-bg-selected` / `tone-bg-active` / `tone-bg-muted` / `tone-bg-disabled`;
  neutral fills: `tone-secondary` (hover `tone-secondary-hover`). Classes: `bg-` + token name
  (e.g. `bg-tone-bg-card`, `bg-tone-bg-hover`), or `toneColor("tone-bg-card")` in look code.
- Text: `tone-ink`, `tone-ink-secondary`, `tone-ink-muted`, `tone-ink-faint`, `tone-ink-disabled`;
  ink-on fills: `tone-ink-on-primary`, `tone-ink-on-accent`, `tone-ink-on-danger`, `tone-ink-on-success`,
  `tone-ink-on-warning`, `tone-ink-on-info`, `tone-ink-on-ai`, `tone-ink-on-secondary`.
- Lines & controls: `tone-border`, `tone-border-strong`,
  `tone-border-subtle`, `tone-border-control`, `tone-ring`, `tone-scrim`.
- Brand & status: `tone-primary` (+ `hover`/`active`), `tone-accent`,
  `tone-accent-solid`, `tone-accent-ink`, `tone-danger-solid`/`-ink`,
  `tone-success-ink`, `tone-warning-ink`, `tone-info-ink`, `tone-ai-ink`.
- Type ladder: `tone-text-2xs` 12 … `tone-text-base` 15, `tone-text-lg` 17,
  `tone-text-xl` 19, `tone-text-2xl` 25, `tone-text-3xl` 31 (tokens are pt =
  px on NSH).
- Motion: `TONE_DURATIONS` (pressIn 90, micro 110, control 160, pressOut 230…),
  `toneTransitionStyle(...)`, `toneFinishes()`, `useToneMotion()`.
- Controls & layout: `tone-control-h-*` (32/36/42), `tone-radius-*`
  (6/10/16/22/pill), `tone-space-*` (2/4/6/8/12/16/20/24/32/40/48/64),
  `tone-gap-field` 12, `tone-card-p` 20.

## 8. Verification and honesty

- After building: `node scripts/tone.mjs audit <app>` (0 MUST; `--strict` for
  SHOULD) and `nsh check` + `nsh test` in the app.
- In a library checkout also: `node scripts/tone.mjs init` creates/updates an
  app, `tests/` holds NSH test apps and screenshot fixtures; real-target
  screenshots live in `docs/screenshots/`.
- Report what you actually verified: if you could not run the app or take a
  screenshot, say so ("visual result not verified") instead of claiming it.
- Never invent component props or token names: look them up with the CLI.
- Scope: the Tone document-site `patterns` and `editorial-blocks` are not part
  of this library; the shipped surface is the 171 documented entries above.

## 9. Copy-paste recipes

`node scripts/tone.mjs recipe form|dialog|toast|settings|empty` prints
audit-clean TSX; `references/recipes.md` has all five plus the five starter
apps (`page`, `form`, `settings`, `dialog`, `toast`). Example — destructive
confirmation:

```tsx
import { signal } from "nsh";
import { ToneButton, ToneDialog } from "nsh-tone";

const open = signal(false);

export function DeleteNoteButton(props: { onDelete: () => void }) {
  return (
    <>
      <ToneButton variant="destructive" label="Delete note" onPress={() => open.set(true)} />
      <ToneDialog
        role="alertdialog"
        size="sm"
        showClose={false}
        open={open()}
        title="Delete this note?"
        description="This action cannot be undone."
        onOpenChange={(e) => open.set(e.open)}
        footer={
          <>
            <ToneButton variant="ghost" label="Cancel" onPress={() => open.set(false)} />
            <ToneButton
              variant="destructive"
              label="Delete"
              onPress={() => {
                props.onDelete();
                open.set(false);
              }}
            />
          </>
        }
      />
    </>
  );
}
```
