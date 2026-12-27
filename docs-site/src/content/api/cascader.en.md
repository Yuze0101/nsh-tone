---
title: Cascader
description: "ToneCascader — Tone UI's Finder-style multi-column hairline cascading selector on NSH `View`, `Text`, `Scroll`, `nsh/base` `Popover` and `ToneSheet` (bucket B composite, catalog \"Cascader\" 级联选择器, registry item `form`): a recessed combobox trigger (full path joined by `separator` or last label, faint placeholder, inline clear button, rotating chevron) opening a desktop popover — a horizontally scrolling row of `role=listbox` columns separated by 1pt `tone-border-subtle` rules, 164pt minimum width, 240pt max height, 14pt caption rows with active selected fill / medium ink, hover fill, 45% disabled, trailing 13pt chevron-right or ink check — or, under 768pt (or `forceMobileSheet` with `mobileSheet` on), a bottom `ToneSheet` with a 44pt back button, 44pt `All` / crumb buttons and a 44pt-row drilled listbox; click or hover expand, `changeOnSelect` intermediate commits, controlled or uncontrolled value and open state, keyboard column navigation, zh / en copy and ToneField / ToneForm integration."
order: 164
group: form
---

# Cascader

`ToneCascader` is Tone's **Finder multi-column cascading selector** (catalog "Cascader" 级联选择器, export `ToneCascader`, registry item `form`, source module `form`): a recessed field trigger that opens a hairline-separated multi-column panel on pointer desktops, or a bottom sheet with progressive drill-down breadcrumbs on narrow windows / touch. `looks/cascader.ts` holds the constants, path helpers (`resolveCascaderPathOptions`, `buildCascaderColumns`, `resolveCascaderMobileLevel`), keyboard target helpers, locale copy and `cascaderLook`; `ui/cascader.tsx` composes `View`, `Text`, `Scroll`, a base `Popover`, `ToneSheet` and `ToneTransitionPanel` with signals. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root (`testID`) | `View` (`flexDirection: "column"`, 6pt gap, `minWidth: 0`; `wrapperStyle` merged last): optional visible `-label` (13pt/500 ink, ` *` when required; hidden inside `ToneField`), the trigger, then the `-error` alert row (`role="alert"`, 6pt gap, 12pt `circle-alert` in `tone-danger-ink`, 12pt/400 danger ink) or the `-description` line (12pt muted; hidden inside `ToneField`) |
| Trigger (`-trigger`) | Recessed field (`role="combobox"`, focusable): height sm 32 / md 36 / lg 42, row, 8pt gap, `paddingHorizontal` 12 (sm) / 14, `radii.md` continuous corners, 1pt edge (`tone-border-control-soft`; `tone-control-accent` + `inputFocusRing` while open; `tone-danger` + `dangerFocusRing` when invalid), `tone-bg-input` fill (`tone-bg-disabled` when off), `inputTrough` shadow, `hoverStyle` `tone-border-hover` (idle only). `accessibilityState` `{ expanded, disabled, invalid, hasPopup }`, `accessibilityValue.text` = display copy; ArrowDown / ArrowUp opens (on sheet triggers `onPress` also toggles) |
| Trigger content | `-value` text in a flex row (truncate, 13 / 14 / 15pt by size, `tone-ink` when a path is committed, `tone-ink-faint` for the placeholder, `tone-ink-disabled` when off). Trailing row (4pt gap): clear `-clear` (16×16pt pointer / 24×24pt touch, `radii.sm`, 11pt `x` in `tone-ink-faint`, `tone-bg-hover` wash; reader name `Clear selection` / `清除选择`; shown when `clearable` (default true), a path is committed and the field is not disabled) and `-chevron` (14pt `chevron-down` in muted, rotating 180° while open over 160ms) |
| Desktop popover | Base `Popover` (`placement="bottom"`, `align="start"`, 6pt offset, 8pt margin, popup scale 0.96 entrance/exit): `tone-bg-popover` fill, 1pt `tone-border`, `radii.lg` continuous corners, `shadowPopover`, clipped, `maxWidth = max(160, window width − 16)`. Body `-panel` holds a horizontal `Scroll` (`-columns-scroll`, `maxWidth` capped, `scrollbar={false}`) whose row content is `flexDirection: "row"`, `alignItems: "stretch"` |
| Desktop column (`-col-<i>`) | `Scroll` with `role="listbox"`, label `Level N options` / `第 N 级选项`, `scrollbar={false}`, `bounces={false}`, `minWidth: 164`, `maxHeight: 240`, 4pt padding, 2pt row gaps (`flexDirection: "column"`), 1pt `tone-border-subtle` `borderStartWidth` on every column after the first |
| Desktop option (`-col-<i>-opt-<value>`) | `role="option"`, roving `focusable` (one tab stop per column: focused cell → active segment → first enabled), full-width row, space-between, 8pt gap, 10×6pt padding, `radii.md` continuous corners, 14pt caption label (`numberOfLines: 1`). Active: `tone-bg-selected` fill + 500 ink; idle: 400 `tone-ink-secondary`; hover (idle, enabled): `tone-bg-hover` fill + ink; disabled: 0.45 opacity. Trailing 13pt slot: faint `chevron-right` `-col-<i>-chevron-<value>` for branches, or ink `check` `-col-<i>-check-<value>` for the committed leaf. Leading icon: bundled Tone icon name (14pt muted) or custom element at 0.75 opacity |
| Empty column (`-col-<i>-empty`) | 8pt horizontal / 20pt vertical padding, centered 13pt `tone-ink-muted` text (`emptyLabel`) |
| Mobile sheet (`-sheet`) | `ToneSheet` (`side="bottom"`, title = `mobileTitle` or the placeholder, close button, `-sheet-content` / `-sheet-title` / `-sheet-close`): body `-sheet-body` (10pt gap). Breadcrumb row `-crumbs` (row, 6pt gap, 1pt `tone-border-subtle` bottom rule, 8pt bottom padding): 44×44pt back button `-back` (`role="button"`, label `Back` / `返回上一级`, `radii.sm`, 1pt `tone-border-control`, `surface` fill, 13pt `arrow-left` ink, hover `tone-bg-hover`; shown when drilled past the root), horizontal `Scroll` `-crumbs-scroll` with `All` / `全部` `-crumb-all` (44pt min height, 8×2pt padding, `radii.sm`, `accessibilityState.pressed` at root, 13pt/500 ink at root else muted, hover wash when muted) and each crumb `-crumb-<value>` (44pt min height, 8×2pt padding, 13pt/500 ink) separated by 11pt faint `chevron-right` |
| Mobile listbox (`-sheet-listbox`) | `Scroll` with `role="listbox"`, label = sheet title, `accessibilityActiveDescendant` pointing at the active option, focusable, `scrollbar={false}`, `bounces={false}`, `maxHeight = clamp(220, 0.46 × window height, 480)`, `radii.md` continuous corners, 2pt row gaps; wrapped in a `ToneTransitionPanel` (`-sheet-panel`) keyed by the breadcrumb trail so drilling slides forward / backward |
| Mobile option (`-sheet-opt-<value>`) | `role="option"`, full-width, `minHeight: 44`, space-between, 10pt gap, 12×8pt padding, `radii.md` continuous corners, 15pt label (`numberOfLines: 1`), 15pt trailing slot: faint `chevron-right` `-sheet-chevron-<value>` for branches, or ink `check` `-sheet-check-<value>` for a selected leaf. Selected: `tone-bg-selected` fill + 600 ink; highlighted (active index, enabled): hover fill; idle: 400 ink; disabled: 0.45 opacity. Empty state `-sheet-empty`: 24pt vertical padding, centered 13pt muted `emptyLabel` |

## Logic and behaviour

- **Constants**: `CASCADER_MOBILE_BREAKPOINT = 768`, `CASCADER_COLUMN_MIN_WIDTH = 164`, `CASCADER_COLUMN_MAX_HEIGHT = 240`, `CASCADER_DESKTOP_ICON_SIZE = 13`, `CASCADER_MOBILE_ICON_SIZE = 15`, `CASCADER_SHEET_MAX_HEIGHT_FRACTION = 0.46`.
- **Value model**: `committedPath` is the controlled `value` array or the internal path (`defaultValue`, default `[]`). `resolveCascaderPathOptions(options, path)` walks the path and returns the matched option objects in order (stops at the first gap). `emitPath` resolves the options, updates the internal path when uncontrolled and calls `onChange(path, selectedOptions)` and `onValueChange`. The trigger displays the joined labels with `separator` (default `" / "`) while `showFullPath` is true (default), else the last label; the empty path shows `placeholder` (default `Select...` / `请选择级联项...`) in faint ink.
- **Columns**: `buildCascaderColumns(options, activePath)` starts with the root options and pushes the children of each active segment while it has children. While closed the active path equals the committed path; opening resets the active path to the committed path (so the committed trail's columns appear) and resets the drill direction to forward. Clicking / pressing an option cuts the active path to `[...activePath.slice(0, colIdx), value]`. A leaf commits and closes (focus returns to the trigger); a branch only expands the next column, or when `changeOnSelect` is true also commits with the panel staying open. `expandTrigger="hover"` expands branches on `onMouseEnter` without committing; clicks still work. Clearing (inline `-clear`) resets the active path to the root and emits `[]` without opening or closing the panel.
- **Mobile drill-down**: `resolveCascaderMobileLevel(options, activePath)` returns the listed level: with no trail → root options (`depth` 0, no crumbs); when the deepest trail option has children → its children (`depth = trail.length`, crumbs = the whole trail); when it is a leaf → the parent's options (`depth = trail.length − 1`, crumbs = trail up to `depth`) so siblings remain reachable. `Back` sets the active path to `activePath.slice(0, depth − 1)` (drill direction −1); `All` clears the active path; a crumb `i` cuts to `activePath.slice(0, i + 1)` (reverse direction when the target is above the current level). After any breadcrumb action focus moves to the listbox.
- **Mobile active option**: whenever the sheet is open, the level's committed option is the active index (or the first enabled option when none is committed); ArrowDown / ArrowUp wrap over enabled options, Home / End jump to the ends, Enter / Space selects the active option through the same path handler (leaf commits and closes, branch drifts into its children with the active index reset to the first enabled child).
- **Desktop keyboard**: opening focuses the first enabled option in column 0, preferring the committed first segment. ArrowDown / ArrowUp wrap over enabled options of the column; Home / End jump to the first / last enabled option; ArrowRight expands the option's children (active path cuts to that column) and focuses the first enabled child in the next column; ArrowLeft moves to the parent option in the previous column (or its first enabled option); Enter / Space and a keyboard press (`clickCount === 0`) select the option and move focus into the first enabled child when it is a branch. Escape, an outside press, Android back (`cancel`) and a leaf selection close the popover and restore focus to the trigger; the trigger's ArrowDown / ArrowUp opens it again.
- **Sheet vs desktop**: `shouldUseCascaderSheet({ forceMobileSheet, mobileSheet, windowWidth })` returns true for `forceMobileSheet`, false when `mobileSheet === false`, otherwise true when `windowWidth < 768`. The sheet width, empty state and touch sizes follow the window height / width reactively.
- **Sheet sizing**: listbox `maxHeight = max(220, min(480, round(window height × 0.46)))`; the panel is at most `window width − 16` wide.
- **Form context**: inside `ToneField` / `ToneFieldset` / `ToneForm` the picker registers its value as `committedPath.join("/")` under `name` (or the field name), inherits `disabled`, `required`, control id and error / description; `error={false}` suppresses an inherited form error; an explicit `error` string shows an inline `-error` alert row unless `ToneField` renders it. `invalid`, `aria-invalid` and form errors add the danger edge and ring.

## Accessibility

- The trigger is a `role="combobox"` named by `accessibilityLabel` / `aria-label` / `label`, with `accessibilityState { expanded, disabled, invalid, hasPopup }`, `accessibilityValue.text` (the display copy or `""`), `accessibilityHint` and `accessibilityDescription` (resolved error, description, field description or `aria-describedby`).
- Each desktop column is a `role="listbox"` named `Level N options` / `第 N 级选项`; options are `role="option"` with `accessibilityLabel` from their label, `accessibilityState { selected, disabled, expanded? }` (branches expose `expanded`), roving focus (one tab stop per column) and keyboard navigation as above. Branch chevrons and leaf checks are decorative (`accessibilityElementsHidden` not needed as icons are not accessible in NSH).
- The mobile listbox is a focusable `role="listbox"` named by the sheet title with `accessibilityActiveDescendant` tracking the active option; options are `role="option"` (not tab stops) with `accessibilityState { selected, disabled }`. Breadcrumbs are `role="button"` with localized labels (`Back` / `返回上一级`, `All` / `全部`, each crumb label).
- The inline error row is `role="alert"` with `accessibilityLabel` = message; the sheet dialog is named by its title and closes with Escape / back.

## API — `ToneCascader`

| Prop | Type | Notes |
|---|---|---|
| `options` | `ReadonlyArray<ToneCascaderOption>` | `{ value, label, icon?: ToneIconName \| JSX.Element, disabled?, children? }` |
| `value` | `ReadonlyArray<string>` | Controlled selected path |
| `defaultValue` | `ReadonlyArray<string> = []` | Initial path when uncontrolled |
| `onChange` | `(path: string[], selectedOptions: ToneCascaderOption[]) => void` | Leaf commit, branch commit with `changeOnSelect`, clear (`[]`), mobile select |
| `onValueChange` | `(path: string[], selectedOptions: ToneCascaderOption[]) => void` | NSH alias of `onChange` |
| `expandTrigger` | `"click" \| "hover" = "click"` | Expand branches on click or hover |
| `changeOnSelect` | `boolean = false` | Allow committing intermediate non-leaf levels on click |
| `separator` | `string = " / "` | Label separator in the trigger |
| `size` | `"sm" \| "md" \| "lg" = "md"` | Trigger height 32 / 36 / 42 and value copy 13 / 14 / 15pt |
| `showFullPath` | `boolean = true` | Full ancestor path vs last label in the trigger |
| `clearable` | `boolean = true` | Show the clear button while a path is committed |
| `placeholder` | `string` | Default `Select...` / `请选择级联项...` |
| `emptyLabel` | `string` | Default `No options` / `暂无选项` |
| `mobileSheet` | `boolean = true` | Use the bottom sheet under 768pt |
| `mobileTitle` | `string` | Sheet title (default the placeholder) |
| `forceMobileSheet` | `boolean = false` | Always use the bottom sheet |
| `locale` | `Live<string>` | Copy locale (`zh*` Chinese, otherwise English); falls back to NSH `locale()` |
| `id` | `string` | `nativeID` of the trigger |
| `name` | `string` | Form field name (registers `a/b/c`, resolves errors) |
| `disabled` | `boolean = false` | Disabled trigger (also from ToneField / ToneFieldset) |
| `required` | `boolean` | Required star with `label` / ToneField, reader state |
| `error` | `string \| boolean \| null` | Error message or invalid flag; `false` suppresses an inherited form error |
| `invalid` | `boolean` | Invalid independently of `error` |
| `label` | `string` | Visible label above the field (hidden inside ToneField) |
| `description` | `string` | Help line under the field (hidden inside ToneField) |
| `open` / `defaultOpen` / `onOpenChange` | `boolean \| null` / `boolean` / `({ open, reason? }) => void` | Controlled / initial popup visibility and change event (NSH additions) |
| `aria-invalid` / `aria-describedby` / `aria-labelledby` / `aria-required` | ARIA parity | `aria-invalid` marks the field invalid |
| `accessibilityLabel` / `aria-label` / `accessibilityHint` | `string \| null` | Reader name / hint of the trigger |
| `class` / `className` | `string` | Extra classes on trigger / root |
| `testID` | `string` | Prefix; suffixes below |
| `style` / `wrapperStyle` | `Live<ViewStyle>` | Extra trigger style / root wrapper style |

### testID suffixes

- Trigger: `-trigger`, `-value`, `-clear`, `-chevron`, `-label`, `-error`, `-description`;
- Desktop: `-panel` (popup body), `-columns-scroll`, `-col-<i>` (listbox `Scroll`), `-col-<i>-empty`, `-col-<i>-opt-<value>`, `-col-<i>-chevron-<value>`, `-col-<i>-check-<value>`;
- Sheet: `-sheet`, `-sheet-content`, `-sheet-title`, `-sheet-close`, `-sheet-body`, `-crumbs`, `-back`, `-crumbs-scroll`, `-crumb-all`, `-crumb-<value>`, `-sheet-panel`, `-sheet-listbox`, `-sheet-empty`, `-sheet-opt-<value>`, `-sheet-chevron-<value>`, `-sheet-check-<value>`.

`<value>` is the option value with characters outside `[a-zA-Z0-9_-]` replaced by `_`.

## Look exports and pure helpers

`packages/tone/src/looks/cascader.ts`:

- Types: `ToneCascaderSize`, `ToneCascaderExpandTrigger`, `CascaderOptionShape`, `CascaderLookOptions`, `ToneCascaderLabels`.
- Constants: `CASCADER_*` (above).
- Functions: `resolveCascaderLabels(locale?)`, `shouldUseCascaderSheet(options)`, `resolveCascaderPathOptions(options, path)`, `buildCascaderColumns(options, activePath)`, `resolveCascaderMobileLevel(options, activePath)`, `cascaderOptionIndex(options, value)`, `firstEnabledCascaderValue(options)`, `resolveCascaderColumnTarget(options, currentValue, key)`, `resolveCascaderColumnTabStop(options, focusedValue, activeValue)`, `cascaderLook(options)`.
- Look members: `axis`, `rootStyle`, `triggerHeight`, `triggerStyle`, `triggerHoverStyle`, `triggerFocusStyle`, `triggerValueStyle`, `valueTextStyle(placeholder)`, `trailingStyle`, `clearButtonStyle`, `clearHoverStyle`, `clearFocusVisibleStyle`, `clearHitSlop`, `triggerChevronStyle(open)`, `popupStyle(maxWidth)`, `popupBodyStyle`, `columnsScrollStyle(maxWidth)`, `columnsRowStyle`, `columnStyle(first)`, `columnContentStyle`, `optionStyle(active, disabledRow, hovered)`, `optionFocusVisibleStyle`, `optionMainStyle`, `optionLabelStyle(active, hovered, disabledRow)`, `iconWrapStyle`, `optionTrailingStyle`, `emptyStyle`, `emptyTextStyle`, `sheetBodyStyle`, `breadcrumbRowStyle`, `breadcrumbScrollStyle`, `breadcrumbContentStyle`, `backButtonStyle`, `backButtonHoverStyle`, `backButtonFocusVisibleStyle`, `crumbButtonStyle(active)`, `crumbButtonHoverStyle`, `crumbButtonFocusVisibleStyle`, `crumbTextStyle(active)`, `crumbSepStyle`, `sheetListboxStyle(maxHeight)`, `sheetOptionStyle(selected, highlighted, disabledRow)`, `sheetOptionFocusVisibleStyle`, `sheetOptionMainStyle`, `sheetOptionLabelStyle(selected, highlighted)`, `sheetEmptyStyle`, `errorRowStyle`.
- `packages/tone/src/ui/cascader.tsx` additionally exports `ToneCascader`, `ToneCascaderOption`, `ToneCascaderProps`, aliases `Cascader` / `CascaderOption` / `CascaderProps` and the default export, and re-exports the constants, helpers and types above.

## Verification

- Component tests `tests/components/cascader.test.tsx` (6 NSH tests): foundation (constants, path walking, column builds, mobile levels, ordering / keyboard targets / tab stops, sheet decision, zh / en labels, desktop and sheet look styles); light rendering (triggers, labels / description / error framing, sizes, disabled, empty, zh value, ToneForm error and value registration); desktop popover (panel and three-column geometry with 164pt columns and 1pt dividers, listbox and option semantics, active / idle / hover / disabled styling, branch chevrons and leaf check, click branch then leaf commit and close with focus return, reopen via ArrowDown, clear without closing); desktop keyboard, `changeOnSelect`, hover expand and controlled open (arrows / Home / End / Right / Left / Space flows, branch commit staying open, hover expansion without commit, `onOpenChange` reasons `triggerPress` / `cancel` / `pressOutside` / `select`); bottom sheet (44pt breadcrumb targets, breadcrumbs, back / All / crumb drill-down, leaf commit, listbox keyboard with highlight / Enter, empty state, `mobileTitle`, narrow viewport fallback and `mobileSheet={false}`, widening restores the popover); zh copy, dark tokens (trigger, disabled, error, open popover selected / idle / hover / divider) and ToneForm integration (value `apac/sin/sin-01` submitted, inherited error cleared).
- Screenshots: `docs/screenshots/cascader/light.png`, `dark.png` (800×460); full gallery `docs/screenshots/gallery/{light,dark}.png` (1100×43250).
- Demo: `gallery/src/demos/cascader.tsx` ("Region finder": controlled deploy region with hairline columns, changeOnSelect picker, hover expand picker, forced bottom sheet, locale and open toggles, status and last-action row; prefix `demo-cas-`), gallery card in `gallery/App.tsx`; two focused tests in `gallery/App.test.tsx` (columns / changeOnSelect / hover / locale; dark tokens and bottom sheet breadcrumbs).
- Docs: `docs-site/src/content/api/cascader.{zh,en}.md`.
