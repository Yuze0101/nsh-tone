---
title: Mobile Search Bar
description: "ToneMobileSearchBar — Tone UI's mobile search bar (bucket B: View + `nsh/base` Input + Scroll + keymap): a 40pt pill field (surface fill, accent border and 3pt focus halo on focus), 15pt search glyph, 16pt zoom-safe input under 640pt / 14pt above, 20pt circular clear button, optional Cancel button (focus/always/never), and a floating panel 10pt below with a 240pt ceiling showing discovery pills or a `role=\"listbox\"` suggestion list (44pt rows, wrapping arrow-key highlight, Enter select/submit, Escape cancel, IME composition guard), zh/en copy and light/dark tokens."
order: 95
group: core
---

# Mobile Search Bar

`ToneMobileSearchBar` is Tone's native-grade mobile search bar, composed on
NSH from **View + `nsh/base` Input + Scroll + keymap** (bucket B). A
`role="search"` root holds a 40pt pill field (`tone-bg-subtle` fill that
switches to `tone-bg-surface` + 1pt `tone-control-accent` border + 3pt focus
halo on focus), a 15pt search glyph, an input (16pt zoom-safe under 640pt
window width, otherwise `text.caption` 14pt), a 20pt circular clear button
while the query is non-empty and enabled, and an optional trailing Cancel
button (`showCancel`: default `"focus"`, or `"always"`/`"never"`). While
focused, a 22pt-radius panel floating 10pt below the field with a 240pt
ceiling shows either Recent and Trending pill groups (with an optional
clear-recent button) for an empty query, or a `role="listbox"` suggestion
list for a non-empty query.

**Keyboard**: while the input is focused, Down/Up cycle the suggestion
highlight through focus-scoped keymap bindings (starting from `-1`: first
Down highlights item 0, first Up highlights the last item); Enter arrives
through the IME-safe `onSubmit` and picks the active suggestion (firing
`onSelectSuggestion` and `onSubmit`) or submits the trimmed query and blurs;
Escape arrives through `onKeyPress` and cancels (clears, blurs, `onCancel`).
During IME composition, Enter/Escape/arrows and submit are ignored.

**Suggestion rows**: 44pt tall, separated by `tone-border-subtle` hairlines,
13pt search glyph, 14pt ink single-line ellipsis; the active row uses
`tone-bg-selected` (light `#09090b0f`) and exposes `role="option"` with
`accessibilityState.selected`.

**Discovery panel**: 13pt/500 muted header row (clock / trending glyph +
title), an optional 24pt ghost clear-recent button (`tone-text-faint`, hover
`tone-bg-hover` fill and ink glyph); pills wrap with a 6pt gap, pill radius,
1pt `tone-border` border, `tone-bg-subtle` fill, 13pt/400
`tone-text-secondary` text (hover switches to `tone-border-hover` border,
`tone-bg-hover` fill and ink text); 32pt tall on pointer platforms and 44pt
on touch platforms. Pressing a pill picks that term (same change / pick /
submit / blur sequence).

```tsx
import { ToneMobileSearchBar } from "nsh-tone";

function Search() {
  return (
    <ToneMobileSearchBar
      locale="en"
      value={query()}
      onChange={setQuery}
      onSubmit={runSearch}
      onCancel={closeSearch}
      recentSearches={recent()}
      onClearRecent={clearRecent}
      hotSearches={["Noise cancelling", "Phone stand"]}
      suggestions={suggestions()}
      onSelectSuggestion={logPick}
    />
  );
}
```

## API — ToneMobileSearchBar

`ToneMobileSearchBar` (default export; aliases `MobileSearchBar`,
`MobileSearchBarProps`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | Controlled query text |
| `defaultValue` | `string` | `""` | Initial uncontrolled text |
| `onChange` | `(value: string) => void` | — | Query changed (typing, clear, cancel, term pick) |
| `onSubmit` | `(value: string) => void` | — | Enter with no active suggestion (trimmed), or a picked term |
| `onCancel` | `() => void` | — | Cancel button or Escape; also clears and blurs |
| `onFocusChange` | `(focused: boolean) => void` | — | Focus entered or left the search bar |
| `placeholder` | `string` | localized default | Placeholder and input accessible label override |
| `cancelLabel` | `string` | localized default | Cancel label override |
| `showCancel` | `"focus" \| "always" \| "never"` | `"focus"` | When Cancel shows (`focus`: focused or has text) |
| `recentSearches` | `ReadonlyArray<string>` | — | Recent-query pills shown while focused with an empty query |
| `onClearRecent` | `() => void` | — | Shows the clear-recent button when provided |
| `hotSearches` | `ReadonlyArray<string>` | — | Trending pills shown while focused with an empty query |
| `suggestions` | `ReadonlyArray<string>` | — | Live suggestions shown while the query is non-empty |
| `onSelectSuggestion` | `(query: string) => void` | — | Called when a suggestion or discovery pill is picked |
| `disabled` | `boolean` | `false` | Disables the input (field dimmed to 45% opacity) |
| `locale` | `string \| (() => string \| undefined)` | NSH `locale()` | Copy locale (`zh*` → Chinese) |
| `class` / `className` | `string` | — | Extra root classes |
| `accessibilityLabel` | `string \| null` | — | Reader name for the root search region (NSH addition) |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | Merged over the relative root style (NSH addition) |
| `testID` | `string` | — | Root `testID`; suffixes below |

Test id suffixes: `-field`, `-input`, `-clear`, `-cancel`, `-panel`,
`-panel-scroll`, `-listbox`, `-suggestion-${index}`, `-recent`,
`-recent-heading`, `-recent-clear`, `-recent-${index}`, `-hot`,
`-hot-heading`, `-hot-${index}`.

## Look exports (`looks/mobile-search-bar.ts`)

- Types: `MobileSearchCancelMode = "focus" | "always" | "never"`,
  `MobileSearchPanelMode = "discovery" | "suggestions" | "none"`,
  `MobileSearchBarLookOptions { focused?, disabled?, hasQuery?, style? }`.
- Pure helpers:
  - `MOBILE_SEARCH_ZOOM_SAFE_FONT_SIZE = 16`;
  - `resolveMobileSearchInputFontSize(windowWidth, captionSize)` — 16 under
    640pt, otherwise `captionSize`;
  - `isChineseLocale(locale?)` — trimmed, lower-cased locale starting with
    `zh`;
  - `resolveMobileSearchPlaceholder(locale?, placeholder?)` — override first,
    otherwise zh `搜索商品、内容或服务…` / en `"Search…"`;
  - `resolveMobileSearchCancelLabel(locale?, cancelLabel?)` — override first,
    otherwise zh `取消` / en `"Cancel"`;
  - `shouldShowMobileSearchCancel(mode?, focused, hasQuery)` — `always`, or
    `focus` (default) with `focused || hasQuery`;
  - `resolveMobileSearchPanelMode(query, recentCount, hotCount, suggestionsCount)`
    — empty trimmed query → `discovery` when recent/hot exist else `none`;
    non-empty → `suggestions` when suggestions exist else `none`;
  - `nextMobileSearchSuggestionIndex(current, length, delta)` — wraps in both
    directions from a `-1` start (Down → `0`, or `0` when `current < 0`; Up
    from `-1`/`0` → last item); `length <= 0` → `-1`.
- `mobileSearchBarLook(options)` returns: `rootStyle`, `rowStyle`,
  `fieldStyle` (reactive to focus/disabled/query: fill, border,
  `toneInputFocusShadow()`, 45% opacity, micro transition),
  `searchIconWrapStyle`, `inputStyle`,
  `clearButtonStyle`/`clearHoverStyle`/`clearFocusVisibleStyle`/`clearHitSlop`,
  `cancelStyle()` (44pt tall on touch / 36pt on pointer),
  `cancelFocusVisibleStyle`, `cancelTextStyle(hovered)`, `panelStyle`
  (absolute top 50pt, zIndex 10, 1pt border, 22pt radius, `overflow: hidden`,
  `shadowCard`), `panelScrollStyle(maxHeight)` (`maxHeight - 2` to offset the
  border so the bordered panel never exceeds 240pt), `panelContentStyle`,
  `suggestionsListStyle`, `suggestionWrapStyle`, `suggestionStyle(active)`,
  `suggestionFocusVisibleStyle`, `suggestionIconWrapStyle`,
  `suggestionTextStyle`, `sectionStyle`, `sectionHeaderStyle`,
  `sectionTitleRowStyle`, `sectionTitleStyle`, `clearRecentStyle`/
  `clearRecentHoverStyle`/`clearRecentFocusVisibleStyle`/`clearRecentHitSlop`,
  `chipsWrapStyle`, `chipStyle()`, `chipHoverStyle`, `chipFocusVisibleStyle`,
  `chipTextStyle(hovered)`.

## Behavior and accessibility

- **Root region**: `role="search"`; `accessibilityLabel` overrides the root
  name. Focus entering or leaving the whole search-bar subtree updates the
  internal focused state and emits `onFocusChange` (so the panel stays open
  while focus sits on a pill or suggestion button inside the bar).
- **Clear**: pressing clear sets the value to empty and refocuses the input;
  the clear button renders only when the query is non-empty and the bar is
  enabled, labelled `清空搜索` / `"Clear search"`.
- **Cancel**: `showCancel="focus"` (default) shows Cancel while focused or
  while the query has text; `"always"` keeps it visible; `"never"` hides it.
  Cancelling clears the query, emits `onFocusChange(false)`, blurs the input
  and calls `onCancel` (even if the bar was not focused).
- **Discovery panel**: the clear-recent button renders when `onClearRecent`
  is given and recent pills exist; it is `focusable={false}` (NSH adaptation)
  so pressing it does not move focus away from the input and the panel stays
  open after recent searches are cleared (shrinking to the hot section).
- **Suggestion list**: hovering a row activates it; pressing a row picks it.
  `onSubmit`/Enter and Escape are ignored during IME composition; the active
  index resets to `-1` whenever the query or suggestions change.
- **Reactive**: controlled/uncontrolled value, disabled state, lists,
  suggestions, `locale` and copy overrides are read reactively; light/dark
  toggling updates tokens live (field fill `#fafafaff` → `#171719ff`, focus
  border `#09090bff` → `#fafafaff`, focus halo `#09090b29` → `#fafafa38`,
  panel border `#e8e8ebff` → `#262629ff`, panel shadow two layers light / one
  layer `#00000052` dark, pill text `#323236ff` → `#d4d4d8ff`).

## Measurements (390pt viewport, 360pt bar, linux pointer platform)

- Closed: root 360×40 at x=16, y=16; field 360×40, corners `[9999,…]`, fill
  `#fafafaff`, transparent border; input 311×24 at x=52, y=24 (16pt);
  no clear/cancel/panel.
- Focused (empty query): field 289×40 with fill `#ffffffff`, border
  `#09090bff`, 3pt halo `#09090b29`; Cancel 63×36 at x=313, y=18 (14pt/500,
  `#323236ff`); panel 360×240 at x=16, y=66 (10pt below), scroll viewport
  358×238 at x=17, y=67; Recent 330×102 at x=31, y=81, Trending 330×98 at
  x=31, y=197; clear-recent 24×24 at x=337, y=81 (6pt corners); pills 32pt
  tall (recent first 162×32 at x=31, y=113; hot first 141×32 at x=31, y=225),
  13pt/400, line height 19.5, `#323236ff`; hovered pill fill `#09090b0a`,
  border `#717176ff`, ink text `#09090bff`.
- Suggestions (typed `head`): panel height 209pt; listbox label
  `"Search suggestions"` with four options `wireless headphones`,
  `headphone stand`, `headphones case`, `headphone adapter`; suggestion row
  330×44 at x=31, y=81, 10pt corners, 14pt/400 line height 21; clear button
  20×20 at x=272, y=26; Down/Up wrap the highlight, active row fill
  `#09090b0f`; Enter emits `change:wireless headphones · pick · submit ·
  focus:false`.
- Interaction sequence: pressing a trending pill fires
  `change/pick/submit/focus:false`; clearing recent keeps the panel open
  (shrinking to 128pt); typing `c` shows 7 suggestions clamped to 240pt and
  pressing the third (`usb-c hub`) picks and submits it then closes the
  panel; with no suggestions `"  xyz  "` + Enter submits `submit:xyz`; Cancel
  clears and logs `cancel`; Escape cancels too; the uncontrolled bar hides
  clear after clearing while keeping Cancel; `showCancel="never"` has no
  Cancel; the disabled bar dims the field to 0.45 opacity, hides clear and
  keeps Cancel.
- Zh (`locale="zh-CN"`): input label `搜索商品、内容或服务…`, headings
  `最近搜索` / `热门搜索`, clear-recent label `清空最近搜索`, Cancel `取消`,
  listbox label `搜索建议`, clear label `清空搜索`; typing `耳机` shows
  `耳机 Pro` and `耳机 保护套`, and Down + Enter emits
  `pick:耳机 Pro · submit:耳机 Pro`.
- Dark: field fill `#171719ff`, border `#fafafaff`, halo `#fafafa38`; panel
  fill `#171719ff`, border `#262629ff`, single-layer shadow `#00000052`;
  heading `#b4b4baff`; pill fill `#121213ff`, border `#262629ff`, text
  `#d4d4d8ff`; Cancel text `#d4d4d8ff`.

## Differences from Tone

- **Motion**: Tone uses Motion's `AnimatePresence` to animate Cancel (spring
  slide + fade), clear (scale + fade) and the panel (-4pt slide + fade) on
  enter/exit; the NSH version mounts/unmounts those nodes directly, keeping
  the hover/focus transitions (micro) and panel styling but playing no
  spring/slide/fade.
- **Elements and layout**: a `View` row + field View + `nsh/base` Input +
  focusable `View` buttons + a `Scroll` panel replace `div`/`form`/`input`/
  `button`; there is no HTML `form` submit — Enter comes from the input's
  `onSubmit`; the panel keeps the 240pt max height minus 2pt for its border
  so the bordered panel never exceeds 240pt and floats absolutely 10pt below
  the field.
- **Input semantics**: Tone switches the input to `role="combobox"` with
  `aria-expanded`/`aria-controls`/`aria-activedescendant` while suggestions
  show; the `nsh/base` Input exposes a textbox labelled by the placeholder
  (no combobox role or `aria-controls`), while the list keeps
  `role="listbox"`/`role="option"` and `selected` state. Active-item
  navigation uses focus-scoped keymap bindings for Down/Up, Escape goes
  through `onKeyPress` and Enter through the IME-safe `onSubmit`;
  `returnKeyType="search"` matches `enterKeyHint="search"`, and there is no
  WebKit `type="search"` cancel button to hide.
- **Icons and text**: the trending heading uses the bundled
  `arrow-up-right` glyph instead of Lucide's `TrendingUp` (no trending-up in
  the icon set); the rest are `search`, `clock`, `trash`, `x`. Cancel/clear/
  panel appear and disappear without an `AnimatePresence` delay.
- **Props and exports**: Tone's `value`, `defaultValue`, `onChange`,
  `onSubmit`, `onCancel`, `onFocusChange`, `placeholder`, `cancelLabel`,
  `showCancel`, `recentSearches`, `onClearRecent`, `hotSearches`,
  `suggestions`, `onSelectSuggestion`, `disabled`, `locale` and `className`
  (`class` as an alias) are kept; NSH adds `accessibilityLabel`, `style` and
  `testID`, does not forward a DOM ref (an internal `InputRef` handles
  blur/refocus), and has no `key` prop or `data-*` passthrough; aliases
  `MobileSearchBar` and `MobileSearchBarProps` are exported.
- **Locale detection**: Tone matches only `"zh"`/`"zh-tw"`; NSH's
  `isChineseLocale` accepts any `zh` prefix (`zh`, `zh-CN`, `zh-TW`, …) to
  match the rest of the library, falling back to NSH `locale()` when no
  `locale` prop is given.
- **Clear-recent button**: Tone's button is focusable; NSH sets
  `focusable={false}` so pressing it does not blur the input and close the
  panel.
- **Touch sizes**: Cancel (44pt) and pills (44pt) grow on non-pointer (touch)
  axes, matching Tone's `pointer: coarse` media query.
