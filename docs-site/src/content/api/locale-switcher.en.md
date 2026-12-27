---
title: Locale Switcher
description: "ToneLocaleSwitcher — Tone UI's language and locale switcher on NSH (bucket B: Dialog/Popover/Menu + tile grid + nsh/i18n): outline / ghost / icon / glyph / segmented / inline forms, dialog / popover / menu surfaces, 10 common locales with native endonyms + monochrome script-glyph keycaps + optional subtitles, 1–3 column auto grid with wrapping arrow/Home/End focus that skips disabled, searchable filtering, segmented overflow popover, mobileSheet bottom sheet under 768pt, 45% disabled states, double-ring focus; selection calls NSH setLocale to sync locale()/t()/Intl and layout direction; every colour comes from tone-* tokens."
order: 76
group: core
---

# Locale Switcher

`ToneLocaleSwitcher` is Tone's language and locale picker, composed on NSH from
**ToneDialog / TonePopover / ToneSheet / base `Menu` + a radio tile grid +
`nsh/i18n`**. It ships Tone's six trigger forms: `outline` (default; raised
paper button with the native endonym, hairline edge and `shadowXs`), `ghost`
(quiet button with the short code), `icon` (32/36pt square globe button),
`glyph` (square raised script-glyph keycap button such as `简` / `あ` / `ß`),
`segmented` (inline pill trough with a raised active pill; locales beyond
`segmentedVisibleCount` move into a chevron popover) and `inline` (embedded
tile grid). The button forms offer three surfaces: `dialog` (default centered
ToneDialog; a bottom ToneSheet when `mobileSheet` is set and the window is
under 768pt), `popover` (anchored non-modal TonePopover card) and `menu`
(compact single-column base `Menu` with `menuitemradio` rows and typeahead).

The default option list `TONE_COMMON_LOCALES` holds Tone's ten common locales
(en, zh, zh-tw, ja, ko, fr, de, es, pt, ar), each with a native endonym, a
monochrome script glyph (30pt tile keycap / 24pt compact keycap), short code,
optional subtitle, htmlLang and direction (ar is rtl; labels use
`writingDirection: "rtl"`). A selected tile is raised paper
(`tone-bg-surface` + `tone-border-strong` + specular/`shadowXs`), its keycap
flips to `tone-primary` with `bevelPrimary`, and a `tone-primary` dot appears
at the end (a `check` icon when `showGlyph={false}`); idle tiles are
transparent and hover to `tone-bg-hover`; disabled ones dim to 45%. Tiles have
16pt continuous corners, a 48pt minimum height (40pt compact), sit in a 1–3
column CSS grid (`repeat(n, minmax(0, 1fr))`), and support wrapping arrow-key
focus (skipping disabled options), `Home` / `End`, and native Space/Enter
activation. `searchable` adds a 32pt search field at the top of overlays or
the inline grid, filtering by value / label / glyph / subtitle / shortLabel /
htmlLang / keywords case-insensitively, with an empty-state message. Choosing
an option closes the surface; choosing the current value again still fires
the callback and closes (matching Tone).

**NSH i18n integration**: choosing a locale updates the internal value
(uncontrolled), calls `onValueChange(next)`, and — unless `syncLocale={false}`
— calls `nsh/i18n`'s `setLocale(next)`, syncing NSH's `locale()`, `t()`,
`Intl` default locale and layout direction (choosing `ar` can flip the app to
RTL). A custom option value that is not valid BCP-47 has its `RangeError`
caught and ignored. Without `value`/`defaultValue`, an uncontrolled switcher
matches the NSH `locale()` against the options (exact value/htmlLang first,
then base language: `en-US` → `en`, `zh-CN` → `zh`, `zh-Hant` → `zh-tw`) and
follows external `setLocale` changes until the user picks a locale. Default
UI copy (Language / 语言, Filter... / 筛选语言..., No matching language /
无匹配语言, More languages / 更多语言, Close / 关闭) comes from the `locale`
prop, falling back to NSH `locale()`, so switching the app to Chinese also
localizes dialog titles and reader names.

```tsx
import { signal } from "nsh";
import { ToneLocaleSwitcher } from "nsh-tone";

function LanguageMenu() {
  const value = signal("en");
  return (
    <ToneLocaleSwitcher
      variant="glyph"
      presentation="popover"
      value={value()}
      onValueChange={value.set}
      showSubtitle
      searchable
    />
  );
}
```

## Types

```ts
export interface ToneLocaleOption {
  value: string;
  label: string;
  glyph?: string;
  subtitle?: string;
  shortLabel?: string;
  htmlLang?: string;
  dir?: "ltr" | "rtl";
  keywords?: readonly string[];
  disabled?: boolean;
}

export type ToneLocaleSwitcherVariant =
  | "outline" | "ghost" | "icon" | "glyph" | "segmented" | "inline";
export type ToneLocaleSwitcherPresentation = "dialog" | "popover" | "menu";
export type ToneLocaleTriggerDisplay = "auto" | "name" | "short" | "glyph" | "icon";
```

## API — ToneLocaleSwitcher

`ToneLocaleSwitcher` (aliases `LocaleSwitcher`, `LocaleSwitcherProps`,
`LocaleOption`; default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `locales` | `ReadonlyArray<ToneLocaleOption>` | `TONE_COMMON_LOCALES` | Locale options to display |
| `value` | `string` | — | Controlled locale value |
| `defaultValue` | `string` | — | Initial uncontrolled value; when omitted and nothing has been picked yet, matched from NSH `locale()` |
| `onValueChange` | `(value: string) => void` | — | Called with the new value when selection changes |
| `variant` | `ToneLocaleSwitcherVariant` | `"outline"` | Trigger / body form |
| `presentation` | `ToneLocaleSwitcherPresentation` | `"dialog"` | Overlay for the button forms: dialog / popover / menu |
| `columns` | `"auto" \| 1 \| 2 \| 3` | `"auto"` | Grid columns; auto: 1 for ≤1 item, 3 for >10 items in a dialog, 1 for ≤3 items in a popover, otherwise 2 |
| `triggerDisplay` | `ToneLocaleTriggerDisplay` | `"auto"` | Trigger text: auto maps variant to name / short / icon / glyph |
| `showGlyph` | `boolean` | `true` | Show script-glyph keycaps; `false` uses a check icon for the selected tile |
| `showSubtitle` | `boolean` | `false` | Show `option.subtitle` (when it differs from label) |
| `size` | `"sm" \| "md"` | `"sm"` | Button and segmented height 32 / 36 (segmented pills 28 / 32) |
| `showChevron` | `boolean` | true for outline outside dialogs | Trailing trigger chevron |
| `icon` | `ToneIconName \| JSX.Element \| false` | drawn globe | Leading trigger icon; `false` hides it; the default globe is drawn from strokes |
| `dialogTitle` | `string` | `Language` / `语言` | Dialog / sheet title |
| `side` | `"top" \| "bottom"` | `"bottom"` | Preferred side for popover / menu / segmented overflow |
| `align` | `"start" \| "center" \| "end"` | `"end"` | Anchored overlay alignment |
| `sideOffset` | `number` | `6` | Gap between trigger and anchored overlay |
| `searchable` | `boolean` | `false` | Show a search field (dialog / popover / menu / inline; segmented overflow has none) |
| `searchPlaceholder` | `string` | `Filter...` / `筛选语言...` | Search placeholder |
| `emptyMessage` | `string` | `No matching language` / `无匹配语言` | Empty-search copy |
| `mobileSheet` | `boolean` | `false` | Dialog becomes a bottom ToneSheet under 768pt window width |
| `segmentedVisibleCount` | `number` | `2` | Visible segmented pills (≥2); an active locale outside them replaces the last pill |
| `open` | `boolean` | — | Controlled overlay visibility |
| `onOpenChange` | `(open: boolean) => void` | — | Overlay visibility changes (search clears on close) |
| `disabled` | `boolean` | `false` | Disable interaction; trigger/root dims to 45% and no overlay renders |
| `ariaLabel` | `string` | — | Trigger/radiogroup reader-name override (default `Language: <endonym>` / `语言：<endonym>`) |
| `accessibilityLabel` | `string \| null` | — | NSH alias |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | Default UI copy language (`zh*` → Chinese) |
| `syncLocale` | `boolean` | `true` | NSH extension: call `setLocale(next)` on selection; `false` only updates component/callback |
| `className` / `class` | `string` | — | Classes for the trigger (or inline/segmented root) |
| `contentClassName` | `string` | — | Extra classes on overlay cards |
| `triggerDataId` | `string` | — | Tone API parity: trigger test ID fallback when `testID` is absent (no data attributes) |
| `panelDataId` | `string` | — | Tone API parity: panel/option/search ID prefix fallback when `testID` is absent |
| `testID` | `string` | — | Trigger `${testID}-trigger`, panel `${testID}-panel`, dialog `-dialog`, sheet `-sheet`, grid `-grid`, search `-search`, option `-option-${value}` (label `-label`, mark `-mark`), segmented overflow `-more`, trigger label `-trigger-label` |
| `style` | `Live<ViewStyle \| undefined>` | — | Extra style for the trigger (or inline/segmented root) |

## Look exports (`looks/locale-switcher.ts`)

- `ToneLocaleSwitcherVariant`, `ToneLocaleSwitcherPresentation`, `ToneLocaleTriggerDisplay`
- `LocaleSwitcherLookOptions { variant?, size?, open?, hovered?, disabled?, style? }`
- `LocaleTileState { selected, disabled, compact? }`
- `localeSwitcherLook(options)` returns:
  - Trigger: `triggerStyle(display)` (outline paper 32/36 + 1pt `tone-border` +
    specular/`shadowXs`; ghost transparent with short code; icon square
    transparent; glyph square paper; open switches to `tone-bg-stage` and a
    strong edge), `triggerHoverStyle`, `triggerFocusVisibleStyle` (double ring),
    `triggerDisabledStyle` (0.45), `triggerLabelStyle(display)` (outline
    13/500 ink; short 12/500 secondary↔ink; glyph 12/600 ink), `iconSize` (14,
    icon 16), `iconTint`, `chevronStyle(side)` (micro rotation), `hitSlop`
    (touches widen to 44pt); `globeStyle` / `globeRingStyle` /
    `globeEquatorStyle` / `globeMeridianStyle` draw the 14/16pt globe with
    stroked Views.
  - Tiles: `keycapStyle(state)` (24/30pt, `radii.sm`/`radii.md`, selected
    `tone-primary` + `bevelPrimary`, idle surface + edge + paper shadow,
    instant 75ms transition), `keycapTextStyle` (12pt/600, selected
    `tone-ink-on-primary`), `tileGridStyle(columns, compact)` (grid,
    `repeat(n, minmax(0, 1fr))`, gap 4/8), `tileStyle(state)` (48pt min
    height, 40pt compact, 16pt corners, 1pt border, selected paper + strong
    edge + shadow, disabled 0.45, instant transition), `tileHoverStyle`,
    `tileFocusVisibleStyle`, `tileLabelStyle` (13pt, 600 ink selected / 500
    secondary idle, `writingDirection`), `tileSubtitleStyle` (12pt muted +
    2pt top margin), `tileDotStyle` (6pt primary dot), `tileEmptyStyle` /
    `tileEmptyTextStyle`, `tileTextWrapStyle`, `tileHitSlop(compact)`.
  - Overlays: `panelStyle(kind, width?)` (solid-first `tone-bg-popover` + 1pt
    `tone-border` + `shadowPopover`; popover/overflow 22pt corners with 8pt
    padding, menu 16pt corners with 6pt padding and minWidth 184),
    `scrollStyle(maxHeight)`, `panelBodyStyle`, `dialogBodyStyle` (gap 12,
    top 4 / bottom 12), `inlineRootStyle`.
  - Segmented: `segmentedRootStyle` (`tone-bg-subtle` trough, 1pt
    `tone-border`, 10pt corners, 2pt padding, gap 2), `segmentedItemStyle`
    (28/32 high, 10 horizontal, 6pt corners, disabled 0.45),
    `segmentedLabelStyle` (12pt/500, selected/hovered ink otherwise
    ink-muted), `segmentedPillStyle` (absolute paper pill + edge + paper
    shadow), `segmentedContentStyle`, `segmentedMoreStyle` (28/32 square),
    `segmentedMoreHoverStyle`, `segmentedFocusVisibleStyle`,
    `moreChevronStyle`.
  - Menu: `menuItemStyle` (36pt high, 8 horizontal, 8pt corners, selected
    `tone-bg-selected`, disabled 0.45), `menuItemHoverStyle` /
    `menuItemActiveStyle` / `menuItemDisabledStyle`, `menuLabelStyle` (13pt,
    600 ink selected / 500 secondary idle), `menuDotStyle`.
- `resolveLocaleDirection(value)`: Tone's RTL base-language set (ar, he, iw,
  fa, ur, ps, sd, ug, yi) → `"rtl"`, otherwise `"ltr"`.

## Behavior, keyboard and accessibility

- **Trigger**: `role="button"`, `accessibilityLabel` (default `Language:
  <endonym>` / `语言：<endonym>`, or Select language when there is no active
  option), `accessibilityState` `expanded` and `disabled`; hovering raises
  ghost/short labels and icon/glyph tints to ink, opening uses `tone-bg-stage`
  with a strong glyph/outline edge. The dialog form toggles from its own
  trigger press; popover/menu forms let base Popover/Menu own the trigger
  press (the trigger attaches no `onPress` there).
- **Tile grid**: every tile is `role="radio"` with
  `accessibilityState.checked/disabled` and `accessibilityLabel` set to the
  native endonym; keycaps and marks are decorative and hidden from readers.
  Arrows and `Home`/`End` move focus around the enabled options in the grid
  (columns reflect the current surface and filtered count; disabled options
  are skipped) without changing selection; Space/Enter activate natively and
  select. In the inline form a click leaves focus on the tile for continued
  keyboard use.
- **Segmented**: the root is `role="radiogroup"`; visible pills are
  `role="radio"` with roving focus (active, or the first enabled when the
  active locale is absent); Left/Right/Home/End select and focus the target
  directly; an active locale outside the first N visible pills replaces the
  last one; the chevron trigger (`role="button"`, More languages / 更多语言)
  opens a TonePopover overflow grid.
- **Menu**: base `Menu` (forced popover presentation) provides typeahead,
  Escape/outside close, Up/Down movement and Enter; each row is a `MenuItem`
  with `role="menuitemradio"` + `checked`, a compact keycap, native endonym
  and selected dot/check; `searchable` renders a search field above the rows
  and filters the list inside the same overlay while the input keeps focus.
- **Dialog / sheet**: ToneDialog supplies the modal focus trap/return,
  `role="dialog"` named from the title (Language / 语言), close button and
  Escape/backdrop dismissal; `mobileSheet` swaps to a bottom ToneSheet under
  768pt width. Closing clears the search query.
- **Disabled**: `disabled` dims the trigger to 45%, reports disabled, throws
  `ERR_NSH_TEST_DISABLED` on press and renders no overlay; an individual
  `option.disabled` tile is 45%, unfocusable, skipped by grid navigation and
  refuses presses.
- **Search**: case-insensitive substring match over value / label / glyph /
  subtitle / shortLabel / htmlLang / keywords; `emptyMessage` spans the whole
  grid row when nothing matches.

## Measurements (900pt desktop, linux platform, light)

- Triggers: outline 32 high (md 36), fill `#ffffffff`, border `#e8e8ebff`,
  radius 10, `shadowXs` `0 1px 2px #09090b0a`; ghost 32 high transparent with
  label `EN`; icon 32×32 with no visible label; glyph 32×32 square paper with
  label `简`; md + short + chevron 36 high with label `FR`.
- Segmented: root fill `#fafafaff`, border `#e8e8ebff`, radius 10; pills 28
  high; active `EN` label `#09090bff`, idle `中` `#505056ff`; with three
  locales the full names `English` / `简体中文` render and the third moves
  into overflow.
- Inline (420 wide, ten locales): two columns 204 wide with 4pt gaps; row one
  at y 302 and row two at y 346; 40pt minimum tile height; selected tile fill
  `#ffffffff`, border `#d4d4d8ff`, `shadowXs`; idle tile transparent with
  border `#00000000`; selected dot mark present, no mark when idle.
- Custom inline (480 wide, four locales, `columns=3`, `showGlyph=false`,
  `showSubtitle`): en/zh/ja share row one and ar sits on row two; selected ar
  label `العربية` with the `Arabic` subtitle and no dot mark; a disabled root
  trigger has opacity 0.45 and reports disabled.
- Dialog: `role="dialog"` name `Language` (`语言` with Chinese copy);
  radiogroup `Language: 简体中文`; no search field by default; selected zh and
  idle en tiles share the token values seen in inline; choosing an option
  closes the dialog, the `locale()` mirror moves `en-US` → `ja`, the trigger
  label becomes `日本語`, and reopening shows ja checked with its dot.
- Chinese copy: title `语言`, radiogroup `语言：English`; searching `jap`
  leaves only `日本語`, `zzzz` shows `无匹配语言`; after choosing zh, NSH
  `locale()` is `zh` and the next dialog opens titled `语言`.
- Popover: the glyph trigger opens panel `ls-glyph-panel` (not a dialog
  role); `showSubtitle` renders `Deutsch` + `German`; searching `deut` leaves
  only Deutsch; choosing de sets `locale()` to `de` and the trigger label to
  `ß`; Escape closes. Controlled `value`/`open` work; `open` logs
  `none → open → close` and trigger `expanded` follows.
- Menu: ten `role="menuitemradio"` rows; choosing `한국어` reports `ko`, sets
  `locale()` to `ko` and the ghost label to `KO`; a searchable menu narrows to
  one Deutsch row after typing `deut` and selects it.
- Inline keyboard: clicking fr selects and focuses it; → focuses de (3-layer
  focus ring while selection stays fr); ↓ focuses pt; Home → en; End → ar;
  Space selects ar and sets `locale()` to `ar`; in another grid → skips the
  disabled fr tile and focuses ja.
- Segmented: clicking zh sets `locale()` to `zh`; → wraps to en, ← back to
  zh, Home en, End zh; the overflow panel lists ja/ko/fr etc.; choosing ja
  leaves visible pills `EN` / `JA` (short codes), hides zh from the visible
  row and sets `locale()` to `ja`; with three locales the row shows full
  names and `繁體中文` can be chosen from overflow.
- Narrow (430pt, `mobileSheet`): the trigger opens a ToneSheet dialog titled
  Language; choosing zh closes it and updates the trigger to `简体中文`.
- `syncLocale={false}`: choosing ja fires the callback and updates the label
  while `locale()` stays `en-US`.
- Dark: root fill `#0a0a0bff`; outline trigger fill `#171719ff`, border
  `#262629ff`, label `#fafafaff`; segmented root fill `#121213ff`, border
  `#262629ff`; selected inline tile fill `#171719ff`, border `#3f3f44ff`,
  idle label `#d4d4d8ff`; popover panel fill `#1d1d20ff`, border `#262629ff`;
  switching back to light restores tokens live.

## Differences from Tone

- **Surface material**: Tone renders popover/overflow/menu with
  `.tone-glass-floating` glass (22/16pt corners); NSH Tone follows its
  solid-first decision with `tone-bg-popover` + 1pt `tone-border` +
  `shadowPopover` paper cards, and reuses ToneDialog / ToneSheet for dialogs
  and sheets, keeping the same layout and radius hierarchy.
- **Globe icon**: the 41-icon subset lacks Lucide `Globe`, so the default
  leading icon is a 14/16pt globe drawn from stroked Views (`globeRing` +
  `equator` + `meridian`); `icon` still accepts a bundled icon name or any
  JSX, and `false` hides it.
- **Direct NSH i18n wiring**: selection calls `nsh/i18n`'s
  `setLocale(next)` by default (and an uncontrolled switcher seeds from and
  follows NSH `locale()` until picked), whereas Tone only reports through the
  provider/callback for the app to switch; `syncLocale={false}` turns the side
  effect off. Default UI copy falls back to NSH `locale()` when `locale` is
  not passed.
- **Menu implementation**: Tone uses Base UI `Menu.RadioGroup`; the NSH
  version uses base `Menu` + `MenuItem role="menuitemradio"` (typeahead
  preserved, letters typed in a search field stay there), and with
  `searchable` puts the search field as the first menu row while filtering
  the list live; it always presents as an anchored popover (never auto sheet
  on touch), matching Tone's anchored menu.
- **`ref` / `title` / data attributes**: no DOM ref forwarding, HTML `title`
  or `data-*` attributes; `triggerDataId` / `panelDataId` remain as test-ID
  fallbacks, and real tests should use the IDs derived from `testID`.
- **Search and grid keyboard**: Tone's grid arrows do not skip disabled
  options; NSH skips them and keeps focus on the inline tile after a click;
  Space/Enter activate through NSH's native press. A disabled root renders no
  overlay at all (even with controlled `open`).
- **NSH extensions**: `accessibilityLabel`, `class`, `testID`, `style`,
  `syncLocale`, `Live` `locale`, and `tileHitSlop` widening compact 40pt tiles
  to the 44pt touch target.
