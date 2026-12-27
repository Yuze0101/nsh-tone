---
title: Settings Section
description: "ToneSettingsSection — Tone UI's responsive settings row on NSH `View` and `Text` (catalog \"Settings Section\" 设置区块, registry item `navigation`): two columns from the 768pt `md` breakpoint up (left one third: wrapping title row at 15pt/600 ink with −0.15pt heading tracking and optional status slot, 6pt inline gap, plus a 13pt muted hint at 1.6 leading; right two thirds: the surface and body, 24pt column gap) stacking to one column below 768pt (16pt gap); the right side wraps children in the `.tone-card` surface by default (card fill, 1pt `tone-border`, 16pt continuous corners, `shadowCard`, 20pt body padding) with an optional in-card footer bar (subtle fill, 1pt subtle top rule, 12pt vertical padding), or bare when `surface={false}`; `bordered` adds a 1pt `tone-border` top rule and 24pt top padding."
order: 170
group: core
---

# Settings Section

`ToneSettingsSection` is Tone's **responsive settings row** (catalog "Settings Section" 设置区块, registry item `navigation`, Tone `shells.tsx` `ToneSettingsSection`): a title/hint column and a control column that sit side by side on desktop and stack on narrow windows, with the controls housed in the standard card surface (or bare) and an optional footer bar for save actions. `looks/settings-section.ts` holds the constants, wide check and `settingsSectionLook`; `ui/settings-section.tsx` composes `View` and `Text`. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root (`testID`) | `View`; wide (≥ 768pt): row, `alignItems: flex-start`, 24pt gap; stacked (< 768pt): column, `alignItems: stretch`, 16pt gap; `width: 100%`, `minWidth: 0`; `bordered` adds 1pt `tone-border` top rule and 24pt top padding; extra `style` merged last |
| Left column | Wide: `width: "33.333%"`, `flexGrow: 0`, `flexShrink: 0`, `flexBasis: "33.333%"`; stacked: `width: 100%`; column with 6pt gap |
| Title row | Row, wrapping, `alignItems: center`, 6pt gap, `minWidth: 0` |
| Title (`-title`) | String → `Text` `role="header"` `accessibilityLevel={2}`, `fontSize` = `metrics.text.base` (15), `fontWeight: 600`, `lineHeight` = round(size × 1.4), `letterSpacing: -0.15`, `color` `tone-ink` (light `#09090bff`, dark `#fafafaff`); JSX → `View` |
| Status (`-status`) | When `status !== undefined`: non-shrinking row slot next to the title |
| Hint (`-hint`) | When `hint !== undefined`: string → `Text` 13pt (`metrics.text.sm`), `lineHeight` = round(size × 1.6), `tone-ink-muted` (light `#505056ff`, dark `#b4b4baff`); JSX → `View` |
| Right column | Wide: `flexGrow: 1`, `flexShrink: 1`, `flexBasis: 0`; stacked: `width: 100%`; `minWidth: 0` |
| Card (`-card`) | When `surface` (default true): `backgroundColor` `tone-bg-card`, 1pt `tone-border` (light `#e8e8ebff`, dark `#262629ff`), `radii.lg` 16pt continuous corners, `boxShadow` `toneFinishes().elevation.shadowCard`, `overflow: hidden`, `width: 100%` |
| Card body (`-content`) | `padding: metrics.cardP` (20pt), `minWidth: 0`; `contentClassName` applied |
| Bare body (`-body`) | When `surface={false}`: a plain `width: 100%` `View` (no card, no footer) with `contentClassName` applied |
| Footer (`-footer`) | When `footer !== undefined` inside the card: wrapping row, `justifyContent: space-between`, `alignItems: center`, 12pt gap, 1pt `tone-border-subtle` top rule, `tone-bg-subtle` fill (light `#fafafaff`, dark `#171719ff`), horizontal padding `cardP`, 12pt vertical padding |

## Logic and behaviour

- **Constants**: `SETTINGS_SECTION_MD_BREAKPOINT = 768`, `SETTINGS_SECTION_GAP = 24`, `SETTINGS_SECTION_STACK_GAP = 16`, `SETTINGS_SECTION_BORDER_PAD_TOP = 24`, `SETTINGS_SECTION_TITLE_GAP = 6`, `SETTINGS_SECTION_LEFT_GAP = 6`, `SETTINGS_SECTION_FOOTER_PAD_Y = 12`.
- **Responsive breakpoint**: `settingsSectionLook({ surface, bordered, viewportWidth, style })` reads the explicit `viewportWidth` prop when given, else `windowSize().width`; `isSettingsSectionWide(width)` is true for finite widths ≥ 768 (undefined / non-finite is stacked).
- **Surface vs bare**: `surface` defaults to true; the card wraps the body and the optional `footer`; `surface={false}` renders the body bare in the right column with `testID` suffix `-body` and no footer.
- **Bordered**: `bordered` (default false) adds the 1pt top rule and 24pt top padding to the root for stacking consecutive sections.
- **Purely presentational**: no state; controls in the card body and the footer save action are supplied by the caller (e.g. `ToneButton`, `ToneSwitch`).

## Accessibility

- A string title is a `role="header"` heading at `accessibilityLevel={2}`, so settings groups appear as second-level headings; the hint, controls and footer are ordinary nodes.
- NSH deviations: the `md:` breakpoint reads `windowSize().width` or `viewportWidth` instead of a CSS media query; `class` / `className`, `contentClassName`, `testID`, `style` and `viewportWidth` are NSH additions.

## API — `ToneSettingsSection`

| Prop | Type | Notes |
|---|---|---|
| `title` | `JSX.Element \| JSX.Element[] \| string` | Required group heading (left column / top when stacked) |
| `hint` | `JSX.Element \| JSX.Element[] \| string` | Optional muted policy summary under the title |
| `status` | `JSX.Element \| JSX.Element[] \| string` | Optional status pill / metadata next to the title |
| `footer` | `JSX.Element \| JSX.Element[] \| string` | Optional footer bar inside the card (save button + updated time) |
| `surface` | `boolean = true` | Wrap children in the card surface |
| `bordered` | `boolean = false` | Top 1pt rule + 24pt top padding |
| `viewportWidth` | `number` | Override for the 768pt `md` breakpoint (NSH addition) |
| `class` / `className` | `string` | Extra classes on the root |
| `contentClassName` | `string` | Extra classes on the card body (`-content`) or bare body (`-body`) |
| `style` | `Live<ViewStyle \| undefined>` | Extra root style merged last |
| `testID` | `string` | Root id; suffixes below |
| `children` | `JSX.Element \| JSX.Element[]` | Controls rendered in the right column |

### testID suffixes

- `-title`, `-hint`, `-status`, `-card`, `-content`, `-body` (when `surface={false}`), `-footer`.

## Look exports and pure helpers

`packages/tone/src/looks/settings-section.ts`:

- Types: `SettingsSectionLookOptions`, `Live` (re-export).
- Constants: `SETTINGS_SECTION_*` (above).
- Functions: `isSettingsSectionWide(windowWidth?)`, `settingsSectionLook({ surface?, bordered?, viewportWidth?, style? })`.
- Look members: `axis`, `wide`, `surface`, `rootStyle`, `leftStyle`, `titleRowStyle`, `titleStyle`, `statusStyle`, `hintStyle`, `rightStyle`, `cardStyle`, `contentStyle`, `flatStyle`, `footerStyle`.
- `packages/tone/src/ui/settings-section.tsx` additionally exports `ToneSettingsSection`, `ToneSettingsSectionProps`, alias `SettingsSection` / `SettingsSectionProps`, default export, and re-exports the constants, helpers and types above.

## Verification

- Component tests `tests/components/settings-section.test.tsx` (3 NSH tests): look helpers (constants, breakpoint, styles); responsive rows, card surface, footer, bare and bordered; `contentClassName`, `style` and dark scheme.
- Screenshots: `docs/screenshots/settings-section/light.png`, `dark.png` (800×360); full gallery `docs/screenshots/gallery/{light,dark}.png` (1100×45660).
- Demo: `gallery/src/demos/settings-section.tsx` ("Settings section": card section with title/hint/status, cloud + Wi-Fi switches, footer save count, plus a bare bordered section; prefix `demo-set-`), gallery card in `gallery/App.tsx`; focused test in `gallery/App.test.tsx`.
- Docs: `docs-site/src/content/api/settings-section.{zh,en}.md`.
