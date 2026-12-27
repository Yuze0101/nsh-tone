---
title: Shortcut Sheet
description: "ToneShortcutProvider / useToneShortcut / useToneShortcutRegistry / ToneShortcutSheet — Tone UI's keyboard shortcut registry and searchable cheat sheet on NSH `context`, `signal`, `effect`, `keymap`, `ToneDialog`, `ToneInput` and `ToneKbd` (bucket B composite, catalog \"Shortcut Sheet\" 快捷键速查表, registry item `patterns`): a provider registering live bindings (single strokes and two-stroke chords, `mod` = Command on Apple / Control elsewhere, `allowInInput`, `enabled`) with the NSH keymap, plus a 448pt dialog (title Keyboard Shortcuts / 键盘快捷键, header close button) holding a recessed search field (search icon, clear button) over a 340pt-max scrolling list of grouped rows inside subtle-filled 16pt lists — 13pt/600 muted group headings, 14pt ink labels, right-aligned 22pt `ToneKbd` caps with a localized `then` joiner for chords — an empty state, a built-in `shift+?` / `mod+/` toggle bound last, zh / en copy, `isMac` tokens and standalone mode without a provider."
order: 165
group: core
---

# Shortcut Sheet

`ToneShortcutProvider`, `useToneShortcut`, `useToneShortcutRegistry` and `ToneShortcutSheet` are Tone's **keyboard shortcut registry and cheat sheet** (catalog "Shortcut Sheet" 快捷键速查表, registry item `patterns`): components register their shortcuts through `useToneShortcut`, the provider binds them with NSH's `keymap` and owns the shared sheet-open state, and `ToneShortcutSheet` renders the grouped, searchable list inside a `ToneDialog`. `looks/shortcut-sheet.ts` holds the constants, token formatter, keystroke mapper, entry resolver, filter and `shortcutSheetLook`; `ui/shortcut-sheet.tsx` composes the context provider, `effect`, `keymap` bindings, `ToneDialog`, `ToneInput`, `ToneKbd` and `Scroll` with signals. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| `ToneShortcutProvider` | Context provider with no visual output. Holds the registered bindings in insertion order (re-registering the same id replaces it in place), a version signal that re-binds the NSH keymap on every change, a `sheetOpen` signal and the Apple-shortcut flag (`isMac` prop or `platform.os` `macos` / `ios`). `onSheetOpenChange({ open })` fires when the built-in toggle or the sheet's close changes the state |
| Sheet dialog (`testID`, `-card`) | `ToneDialog` (`size="md"` base, card widened to `width` default **448pt**, `maxWidth: "100%"`, `tone-bg-popover` fill, 1pt `tone-border`, `radii.lg` 16pt continuous corners, shadow elevation, `cardP` 20pt): header title (`-title`, default "Keyboard Shortcuts" / `键盘快捷键`) and ghost `x` close button (`-close`, reader name `close`, default "Close" / `关闭`); `closeOnEscape` / `closeOnBackdropPress` / `autoFocus` pass through (all default true) |
| Body (`-body`) | `View` (`flexDirection: "column"`, 16pt gap, `minWidth: 0`; extra `style` merged last): the search field, then the list |
| Search field (`-search`) | `ToneInput` (md size, 36pt high, recessed `tone-bg-input` fill, 10pt continuous corners, 1pt `tone-border-control-soft` / focus ring, `inputTrough`): `search` leading icon, `placeholder` (default "Filter shortcuts..." / `搜索快捷键或动作...`), `clearable` inline clear button (`-search-clear`, reader name from `search` label, which follows `placeholder` unless overridden), `accessibilityLabel` = `labels().search`. Typing filters live, case-insensitively, over `label`, `keys` and `group` |
| List (`-list`) | `Scroll` (`scrollbar={false}`, `bounces={false}`, `alignSelf: "stretch"`, `maxHeight` = `listMaxHeight` default **340pt**); content column with 16pt gap and 4pt `paddingEnd` |
| Group (`-group-<i>`) | `View` (`flexDirection: "column"`, 6pt gap, `minWidth: 0`): heading `-group-<i>-heading` (13pt / 600 `tone-ink-muted` ink, `lineHeight` 13 × `leadingNormal` ≈ 21.45) over a rows container `-rows-<i>` (`flexDirection: "column"`, `radii.lg` 16pt continuous corners, `tone-bg-subtle` fill, clipped) |
| Row (`-row-<id>`) | Full-width `View` (`flexDirection: "row"`, center, space-between, 12pt gap, `paddingHorizontal: 12`, `paddingVertical: 8`, 40pt high): 14pt `tone-ink` label (`numberOfLines: 1`, shrinkable) and a right-aligned token row `-tokens-<id>` (4pt gap, `flexShrink: 0`). Rows after the first get a 1pt `tone-border-subtle` `borderTopWidth` divider |
| Tokens (`-token-<id>-<i>`, `-then-<id>-<i>`) | Each formatted token is a `ToneKbd` (`size="md"`, 22pt caps, `tone-bg-card` fill / dark `#171719ff`, 1pt `tone-border`, `shadowXs`, 12pt/500 `tone-ink-secondary` ink) with its `-cap-0` testID; chord strokes are separated by a 13pt muted `then` / `后` text (`-then-<id>-<i>`, 2pt horizontal padding) |
| Empty state (`-empty`) | When the filter matches nothing: 24pt vertical padding, centered 13pt `tone-ink-muted` text (`emptyLabel`, default "No matching shortcuts" / `未找到匹配的快捷键`) |

## Logic and behaviour

- **Constants**: `SHORTCUT_SHEET_DIALOG_WIDTH = 448`, `SHORTCUT_SHEET_LIST_MAX_HEIGHT = 340`, `SHORTCUT_SHEET_CHORD_TIMEOUT_MS = 800`, `SHORTCUT_SHEET_TOGGLE_ID = "tone-sheet-toggle"`.
- **Binding syntax**: `keys` is a Tone keystroke string — strokes joined by whitespace (a chord such as `"g c"`), each stroke a `+`-joined list of modifiers (`mod`, `meta`, `cmd`, `super`, `win`, `ctrl`, `control`, `shift`, `alt`, `option`, `opt`) and one key (letters, digits, `?`, punctuation, `esc` / `escape`, `enter` / `return`, `space`, `tab`, `backspace`, `delete`, `insert`, arrows, `home`, `end`, `pageup`, `pagedown`, `f1`–`f24`, or an explicit aliased name). `normalizeShortcutKeyToken` lowercases a single token (`" "` → `space`, `escape` → `esc`); `shortcutStrokes` splits `keys` on whitespace into strokes (empty → `[]`). Aliases (`cmd` / `meta` / `super` / `win`, `option` / `opt`, `ctrl` / `control`, `return` / `escape`, arrow names) are interpreted in `toNshKeystroke`.
- **Token display**: `formatToneShortcutTokens(keys, isMac)` returns display tokens: `mod` → `⌘` on Apple or `Ctrl` otherwise, `shift` → `⇧` / `Shift`, `alt` → `⌥` / `Alt`, `ctrl` → `Ctrl`, `esc` → `Esc`, `enter` → `↵`, and any other token is uppercased (`?`, `G`, `K`, `←`); `normalizeShortcutKeyToken` lowercases and maps `" "` to `space` and `escape` to `esc`. A chord inserts the literal `"then"` token between strokes, which `ToneShortcutSheet` renders as the localized joiner (`then` / `后`). `isMacPlatform(os)` is true for `macos` / `ios`.
- **NSH keystrokes**: `toNshKeystroke(stroke)` maps a Tone stroke to an NSH `keymap` keystroke: `meta` / `cmd` / `super` / `win` → `mod` (Command on Apple platforms, Control elsewhere), `ctrl` → `ctrl`, `option` / `opt` → `alt`, `shift` stays `shift`, `?` → `shift+/`, `plus` → `=`, `minus` → `-`, named keys to their NSH names (`escape`, `enter`, `space`, `tab`, `backspace`, `delete`, `insert`, `up`, `down`, `left`, `right`, `home`, `end`, `pageup`, `pagedown`, `f1`–`f24`) and single characters as themselves. Multi-character tokens that are not named keys return `null` (the binding stays listed but is not bound). NSH `keymap.bind` calls are wrapped so platform-reserved or unparseable keystrokes stay listed without breaking the registry.
- **Registry**: `useToneShortcut(binding)` registers inside an `effect` while the component is mounted and re-registers when `id`, `keys`, `label`, `group`, `enabled` or `allowInInput` change (each is a `Live` field); unregistering removes the entry. Entries keep insertion order and re-registering a known id replaces it in place. `useToneShortcutRegistry()` returns reactive accessors (`shortcuts()`, `sheetOpen()`, `setSheetOpen(open)`, `isMac()`, `register`); outside a provider it returns an empty list, closed state, a no-op setter and the platform's Apple flag.
- **Binding lifecycle**: The provider's single `effect` reads the version signal, copies the registered bindings and re-binds every enabled one, then registers a cleanup that unbinds all before the next run or on unmount. Single strokes are bound directly. Two-stroke chords bind the first stroke; when it fires, a pending chord is cancelled, the second stroke is bound via `keymap.bind` for `SHORTCUT_SHEET_CHORD_TIMEOUT_MS` (800ms), and a timer unbinds it and clears the pending chord when the window expires. Repeating the first stroke restarts the window; a second stroke outside the window does nothing. Disabled bindings are listed in `shortcuts()` but not bound.
- **Input guard**: Registered bindings use `when: "notEditing"` so bare letters and plain modifiers type in focused inputs; `allowInInput: true` uses `when: "always"` so the shortcut fires even while editing. The built-in sheet toggle also uses `notEditing`.
- **Default toggle**: Unless `enableDefaultSheetShortcut={false}`, the provider binds `shift+/` (`?`) and `mod+/` after the registry bindings in the same effect — NSH keymap gives the newest binding for a keystroke precedence, so the toggle wins even if an app registers `shift+?`, and it calls `setSheetOpen(!sheetOpen())` (which notifies `onSheetOpenChange`).
- **Entries and groups**: `resolveShortcutSheetEntries(registered, extra, locale)` merges registered bindings (with their `group`, falling back to "General" / `通用`) and `extraShortcuts` (shown without binding, default group "General" / `通用`), preserves order, and appends the built-in system entry (`id` `tone-sheet-toggle`, `keys` `shift+?`, label "Toggle shortcuts sheet" / `打开快捷键速查表`, group "System" / `系统`) when no entry shares that id. `filterShortcutGroups(entries, query)` filters case-insensitively over `label`, `keys` and `group` and returns non-empty groups in order.
- **Sheet state**: `ToneShortcutSheet` is controlled by `open`, else follows the provider's `sheetOpen`, else its own `defaultOpen`. Closing (close button, Escape / back, backdrop press, or a `cancel` reason) calls `onClose` when given, otherwise resets the provider's `sheetOpen` or the internal state, then `onOpenChange({ open: false, reason })`. The search query resets when the sheet closes. Standalone use without a provider renders `extraShortcuts` plus the system entry.
- **Copy**: `resolveShortcutSheetLabels(locale, overrides)` resolves zh (`zh*` Chinese) / en strings for title, placeholder, empty, close, search, then, general, system and toggle label; `locale` defaults to NSH `locale()`. Props `title`, `placeholder`, `emptyLabel`, `closeLabel` override the copy; `search` follows the `placeholder` override unless given explicitly. `isMac` overrides the token style (provider flag, else `platform.os`).

## Accessibility

- The sheet is a `ToneDialog` named by its title, trapping and returning focus and closing with Escape / Android back (unless `closeOnEscape={false}`) and backdrop press (unless `closeOnBackdropPress={false}`); the close button is named `Close` / `关闭` (or `closeLabel`).
- The search field is a labeled input (`accessibilityLabel` = `search`, default "Filter shortcuts..." / `搜索快捷键或动作...`) with a clear button named by the same label prefix.
- Rows are plain text views; keycaps are `ToneKbd` with their token as the label, and the chord joiner is rendered as localized text (`then` / `后`). Group headings are text nodes; no ARIA roles are added beyond the dialog.

## API — `ToneShortcutProvider`, `useToneShortcut`, `useToneShortcutRegistry`, `ToneShortcutSheet`

| Prop | Type | Notes |
|---|---|---|
| `ToneShortcutProvider.children` | `JSX.Element \| JSX.Element[] \| null` | Provider subtree |
| `ToneShortcutProvider.enableDefaultSheetShortcut` | `boolean = true` | Bind the built-in `shift+?` / `mod+/` sheet toggle |
| `ToneShortcutProvider.isMac` | `boolean` | Override Apple-shortcut token detection (default `macos` / `ios`) |
| `ToneShortcutProvider.onSheetOpenChange` | `({ open }) => void` | Sheet toggled by the built-in shortcut or closed through the sheet |
| `useToneShortcut(binding)` | `ToneShortcutBinding` | `{ id: Live<string>, keys: Live<string>, label: Live<string>, group?: Live<string>, enabled?: Live<boolean>, allowInInput?: Live<boolean>, handler(event: ToneShortcutEvent) }`; registers while mounted, no-op outside a provider |
| `useToneShortcutRegistry()` | `ToneShortcutRegistry` | `{ shortcuts(), sheetOpen(), setSheetOpen(open), isMac(), register(binding) }` |
| `ToneShortcutSheet.open` / `defaultOpen` | `boolean` / `boolean` | Controlled visibility / initial uncontrolled open outside a provider |
| `onClose` | `() => void` | Called on close instead of resetting the provider / internal state |
| `onOpenChange` | `({ open, reason? }) => void` | Closed, or the app asked to close it (Escape, backdrop press, close button) |
| `extraShortcuts` | `ReadonlyArray<ToneShortcutExtra>` | `{ id, keys, label, group? }` listed and searchable without being bound |
| `locale` | `Live<string \| undefined>` | Copy locale (`zh*` Chinese, else English); falls back to NSH `locale()` |
| `isMac` | `boolean` | Override the Apple-shortcut token detection |
| `size` | `"sm" \| "md" \| "lg" = "md"` | Dialog card size tokens (card width is `width`, default 448pt) |
| `title` / `placeholder` / `emptyLabel` / `closeLabel` | `string` | Copy overrides (defaults above) |
| `closeOnEscape` / `closeOnBackdropPress` / `autoFocus` | `boolean = true` | Dialog dismissal and initial focus |
| `width` / `listMaxHeight` | `number = 448` / `340` | Card width and scrolling list max height in points |
| `class` / `className` | `string` | Extra classes on the dialog card |
| `style` | `Live<ViewStyle>` | Extra style merged over the body column |
| `testID` | `string` | Root test ID; suffixes below |

### testID suffixes

- Dialog: `-card`, `-title`, `-close`, `-body`;
- Search: `-search`, `-search-field`, `-search-clear`;
- List: `-list`, `-empty`, `-group-<i>`, `-group-<i>-heading`, `-rows-<i>`, `-row-<id>`, `-tokens-<id>`, `-token-<id>-<i>` (`-cap-0` from `ToneKbd`), `-then-<id>-<i>`.

`<id>` is the binding / extra id with characters outside `[a-zA-Z0-9_-]` replaced by `_`; `<i>` is the zero-based group, token or stroke index.

## Look exports and pure helpers

`packages/tone/src/looks/shortcut-sheet.ts`:

- Types: `ToneShortcutEvent`, `ToneShortcutBinding`, `ToneRegisteredShortcut`, `ToneShortcutExtra`, `ToneShortcutSheetEntry`, `ToneShortcutSheetLabels`, `ToneShortcutSheetLabelOverrides`, `ShortcutSheetLookOptions`.
- Constants: `SHORTCUT_SHEET_DIALOG_WIDTH`, `SHORTCUT_SHEET_LIST_MAX_HEIGHT`, `SHORTCUT_SHEET_CHORD_TIMEOUT_MS`, `SHORTCUT_SHEET_TOGGLE_ID`.
- Functions: `resolveShortcutSheetLabels(locale?, overrides?)`, `normalizeShortcutKeyToken(raw)`, `shortcutStrokes(keys)`, `formatToneShortcutTokens(keys, isMac)`, `isMacPlatform(os)`, `toNshKeystroke(stroke)`, `resolveShortcutSheetEntries(registered, extra, locale?)`, `filterShortcutGroups(entries, query)`, `shortcutSheetLook(options)`.
- Look members: `axis`, `cardStyle`, `bodyStyle`, `listScrollStyle`, `listContentStyle`, `groupsStyle`, `groupStyle`, `groupHeadingStyle`, `rowsStyle`, `rowStyle(separator)`, `rowLabelStyle`, `tokensStyle`, `thenStyle`, `emptyStyle`, `emptyTextStyle`.
- `packages/tone/src/ui/shortcut-sheet.tsx` additionally exports `ToneShortcutProvider`, `ToneShortcutProviderProps`, `useToneShortcut`, `useToneShortcutRegistry`, `ToneShortcutRegistry`, `ToneShortcutSheet`, `ToneShortcutSheetProps`, aliases `ShortcutSheet` / `ShortcutSheetProps` / `ShortcutSheetExtra` and the default export, and re-exports the constants, helpers and types above.

## Verification

- Component tests `tests/components/shortcut-sheet.test.tsx` (4 NSH tests): foundation (constants, token formatting on Apple / Control, normalization, keystroke mapping incl. unparseable tokens, zh / en labels and overrides, entry merging with replacement and system toggle, case-insensitive filtering, look styles); light rendering (448pt dialog geometry, title / close, search field, group heading and subtle list tokens, row geometry and dividers, 22pt keycaps and `then` joiner, disabled binding hidden, filter by label / group / keys, empty state, clear, Escape closing through the provider with `onOpenChange` log, query reset on reopen); keymap behaviour (registry count, `mod+k` single stroke, bare `t`, disabled `mod+d` ignored, `g c` chord, chord expiry after 800ms, `mod+shift+s`, `shift+?` / `mod+/` toggle winning over a registered `shift+?`, input guard suppressing `mod+k` while typing, `allowInInput` `mod+e` firing in an input); zh copy, custom options, `isMac` tokens (`⌘`, `⇧`), standalone mode without a provider, and dark tokens (card, rows, labels, headings, joiner, keycap fill and ink).
- Screenshots: `docs/screenshots/shortcut-sheet/light.png`, `dark.png` (800×600, sheet opened through `initialOpen`); full gallery `docs/screenshots/gallery/{light,dark}.png` (1100×43560).
- Demo: `gallery/src/demos/shortcut-sheet.tsx` ("Shortcut sheet": provider registering `mod+k`, `mod+b`, chord `g c`, bare `t` with a summary card, open buttons, locale toggle, status and last-action row; prefix `demo-ss-`), gallery card in `gallery/App.tsx`; two focused tests in `gallery/App.test.tsx` (registry count, open, grouped rows and extras, live filter, close, `?` toggle, zh copy; dark tokens on card, rows, headings and keycaps).
- Docs: `docs-site/src/content/api/shortcut-sheet.{zh,en}.md`.
