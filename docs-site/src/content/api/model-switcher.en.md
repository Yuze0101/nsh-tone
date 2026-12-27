---
title: Model Switcher
description: "ToneModelSwitcher — Tone UI's searchable, grouped AI model selector (bucket B: Menu/Select on `nsh/base` Button/Input/Popover + ToneBadge/ToneIcon/ToneSlider/ToneSwitch/ToneSheet): secondary trigger with label, neutral badge and rotating chevron; 288pt popover or bottom sheet under 768pt with `mobileSheet`; sm search field with clear button; 240pt scrollable listbox of provider/group sections, 10pt rounded option rows with description, mono context window and selected check; temperature slider (0–2, 0.7 default) and extended-reasoning switch; focus-based Down/Up/Home/End/Enter/Escape keyboard navigation; zh/en copy, empty/no-match states and dark tokens."
order: 93
group: core
---

# Model Switcher

`ToneModelSwitcher` is Tone's searchable, grouped AI model selector,
composed on NSH from **Views + `nsh/base` Button/Input/Popover + ToneBadge +
ToneIcon + ToneSlider + ToneSwitch + ToneSheet**. It pairs a compact
secondary trigger with a floating panel: optional search, a grouped listbox
that scrolls at 240pt and an optional parameter block for sampling temperature
and extended reasoning. With `mobileSheet` on a viewport under 768pt the panel
becomes a bottom `ToneSheet` instead of a popover.

**Trigger**: `nsh/base` `Button` dressed with `buttonLook("secondary")` at
`sm` (28pt) or `md` (32pt, default), hugging its content up to 100% width.
Inside, a 13/14pt/500 ink label (truncated) is followed by an optional neutral
`ToneBadge` (22pt) and a 13pt `chevron-down` tinted faint (disabled tint when
disabled) that rotates 180° over 160ms while open. The accessible name is
`accessibilityLabel ?? ariaLabel ?? "Select model / 选择模型"`; expanded and
has-popup states come from the base Popover (or are set directly on the sheet
trigger). A disabled switcher is dimmed 45%, forces the panel closed and
renders no popover or sheet.

**Surface**: on desktop the panel is a Tone popover paper — `tone-bg-popover`,
1pt `tone-border`, 10pt continuous corners, `shadowPopover`, 8pt padding and
gap, width `min(288, max(200, windowWidth - 16))` (288pt at desktop sizes),
preferred `side` (default `bottom`), `align="start"`, 6pt offset and 8pt
margin, entering/exiting with opacity + `scale(0.96)`. `contentClassName`
applies to the popup (or the sheet panel).

**Search** (`searchable ?? models.length > 5`): a sm recessed Tone field
(32pt high, `tone-bg-input`, 10pt corners, control edge, input trough; focused
edge `tone-control-accent` with the 3pt input halo) with a 12pt faint
`search` glyph at 10pt inset, a clear button (24pt ghost, `x` 14pt faint) when
the query is non-empty and localized placeholder "Search models... /
搜索模型..." (also its accessible label). Filtering is case-insensitive over
label, value, group, provider and description; an explicit `emptyMessage`
overrides the copy, otherwise an empty model list says "No models available /
暂无可用模型" and a no-match search says "No matching models / 无匹配模型".

**Listbox**: `role="listbox"` (name `ariaLabel ?? "Model list / 模型列表"`)
wrapping a `Scroll` with a 240pt max height, content gap 8. Options group by
`group ?? provider ?? ""` preserving first-seen order; named groups render a
13pt/500 muted heading (padding 4/2pt vertical, 8pt horizontal) inside
`role="group"` with the group name, unheaded groups omit both. Each option is
`role="option"` (name composed from its label, badge, description and context
window; selected/disabled states) with 8/6pt padding, 10pt corners, gap 8,
44pt minimum height and centered alignment on touch, and 0.45 opacity when
disabled. Selected rows use `tone-bg-selected`; the keyboard-active row uses
`tone-bg-hover` with ink; hovering moves the active row. The left column
holds a 14pt/500 ink label (truncated) plus optional neutral badge and an
optional 13pt/400 muted single-line description (marginTop 2); the right
column (paddingTop 2, gap 6) holds optional mono 13pt/400 muted tabular
context text and a 13pt ink `check` when selected.

**Parameters** (shown when `onParamsChange` is given and `showParams` is not
`false`; bottom toggled by `showParams`): below a 1pt `tone-border-subtle`
top rule with `paddingTop: 10` and column gap 10, a `ToneSlider` labelled
"Temperature / 温度" (min 0, max 2, step 0.1, value `params.temperature ?? 0.7`,
formatted by the slider) that calls `onParamsChange({ ...params, temperature })`
with the value clamped to 0–2 and rounded to one decimal, and a `ToneSwitch`
labelled "Extended reasoning / 深度思考" reflecting `Boolean(params.reasoning)`
and calling `onParamsChange({ ...params, reasoning })`.

**Mobile sheet** (`mobileSheet` and window width < 768pt): the same trigger
opens a bottom `ToneSheet` titled `ariaLabel ?? "Select model / 选择模型"` with
the same panel content; selecting or dismissing closes it through
`onOpenChange`.

**Keyboard**: opening focuses the search field (or, without search, the
selected enabled option or the first enabled option). Down/Up while the
search field is focused move focus into the list, continuing from the
selected option (or the first enabled option) and wrapping past disabled
options; Enter in the search selects the active option (or the first matching
enabled option) through the IME-safe `onSubmit`. Focused options handle
Down/Up (wrapping, skipping disabled), Home/End (first/last enabled), native
Enter/Space press to select and Escape to close. Every open/query/value/model
change resets the active option to the selected model when it is still in
the filtered list, otherwise to the first enabled match.

```tsx
import { signal } from "nsh";
import { ToneModelSwitcher, type ToneModelOption, type ToneModelParams } from "nsh-tone";

const MODELS: ToneModelOption[] = [
  { value: "claude-opus-5-6", label: "Claude Opus 5.6", provider: "Anthropic", description: "Deep reasoning", contextWindow: "200K", badge: "New" },
  { value: "gpt-5-mini", label: "GPT-5 mini", provider: "OpenAI", contextWindow: "64K", disabled: true },
  { value: "gemini-3-pro", label: "Gemini 3 Pro", group: "Google", contextWindow: "1M" },
];

function Picker() {
  const model = signal("claude-opus-5-6");
  const params = signal<ToneModelParams>({ temperature: 0.7, reasoning: true });
  return (
    <ToneModelSwitcher
      models={MODELS}
      value={model()}
      onValueChange={model.set}
      params={params()}
      onParamsChange={params.set}
    />
  );
}
```

## Types

```ts
export type ToneModelSwitcherSize = "sm" | "md";

export interface ToneModelOption {
  value: string;
  label: string;
  group?: string;
  provider?: string;
  description?: string;
  contextWindow?: string;
  badge?: string;
  disabled?: boolean;
}

export interface ToneModelParams {
  temperature?: number;
  reasoning?: boolean;
}

export interface ToneModelGroup {
  name: string;
  items: ToneModelOption[];
}
```

`ToneModelOption` and `ToneModelParams` are the same shared types accepted by
`TonePromptComposer`'s inline model picker.

## API — ToneModelSwitcher

`ToneModelSwitcher` (default export; aliases `ModelSwitcher`,
`ModelSwitcherProps`, `ModelSwitcherOption`, `ModelSwitcherParams`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `models` | `ReadonlyArray<ToneModelOption>` | required | Models in display order |
| `value` | `string` | required | Active model value (controlled) |
| `onValueChange` | `(value: string) => void` | required | Chosen enabled model value |
| `params` | `ToneModelParams` | — | Current temperature/reasoning values for the params block |
| `onParamsChange` | `(next: ToneModelParams) => void` | — | Slider/switch callback; shows the params block by default |
| `showParams` | `boolean` | `Boolean(onParamsChange)` | Force showing/hiding the params block |
| `searchable` | `boolean` | `models.length > 5` | Force showing/hiding the search field |
| `open` | `boolean` | — | Controlled panel visibility; disabled forces closed |
| `defaultOpen` | `boolean` | `false` | Open at first while uncontrolled |
| `onOpenChange` | `(open: boolean) => void` | — | Panel opened or closed |
| `disabled` | `boolean` | `false` | Dim trigger 45%, refuse presses, force closed |
| `mobileSheet` | `boolean` | `false` | Use a bottom ToneSheet under 768pt |
| `placeholder` | `string` | — | Trigger label when no model matches `value` (falls back to `value`) |
| `emptyMessage` | `string` | localized | Override the empty/no-match message |
| `size` | `"sm" \| "md"` | `"md"` | Trigger button size |
| `side` | `"top" \| "bottom"` | `"bottom"` | Preferred popover side (flips when out of room) |
| `ariaLabel` | `string` | localized | Reader name of trigger, sheet title and listbox |
| `accessibilityLabel` | `string \| null` | — | NSH alias of `ariaLabel` |
| `locale` | `string \| (() => string)` | NSH `locale()` | `zh*` prefix → Chinese copy |
| `className` / `class` | `string` | — | Extra trigger classes |
| `contentClassName` | `string` | — | Extra popup or sheet panel classes |
| `style` | `ViewStyle` | — | Extra trigger style merged over the secondary button layout |
| `testID` | `string` | — | Trigger/part prefix; suffixes below |

Test id suffixes: `-trigger` (`-trigger-label`, `-trigger-badge`,
`-trigger-chevron`), `-panel`, `-search`, `-clear`, `-listbox`
(`-listbox-scroll`), `-group-${index}` (`-group-${index}-heading`),
`-option-${safeValue}` (`-label`, `-check`; non `[A-Za-z0-9_-]` characters
become `-`), `-empty`, `-params` (`-temperature`, `-reasoning`), `-sheet`.

## Look exports (`looks/model-switcher.ts`)

- Types: `ToneModelSwitcherSize`, `ToneModelOption`, `ToneModelParams`,
  `ToneModelGroup`, `ModelSwitcherLookOptions { size?, open?, disabled?,
  hasQuery?, style? }`.
- Pure helpers: `filterModelOptions(models, query)` (trimmed, case-insensitive
  over label/value/group/provider/description; returns a copy when empty);
  `groupModelOptions(models)` (`group ?? provider ?? ""`, first-seen order);
  `flattenModelGroups(groups)`; `isModelSwitcherSearchable(models, searchable?)`;
  `shouldShowModelParams(showParams, onParamsChange)`;
  `resolveModelEmptyMessage(modelsCount, zh, emptyMessage?)`;
  `normalizeModelTemperature(value)` (clamp 0–2, one decimal, non-finite → 0.7);
  `withModelTemperature(params, value)` and `withModelReasoning(params, value)`.
- `modelSwitcherLook(options)` returns: `touch`, `triggerStyle`,
  `triggerInnerStyle`, `triggerContentStyle`, `triggerLabelStyle(size)`,
  `triggerBadgeStyle`, `chevronStyle(open)`, `popupStyle`, `panelStyle`,
  `searchWrapStyle`, `searchIconWrapStyle`, `searchClearWrapStyle`,
  `searchInputStyle`/`searchHoverStyle`/`searchFocusStyle`/
  `searchDisabledStyle` (from `inputLook`, sm with 30pt start pad and 36pt
  end pad while a query is present), `listboxStyle`,
  `listScrollStyle(maxHeight = 240)`, `listContentStyle`, `groupStyle`,
  `groupHeadingStyle`, `optionStyle(state)`, `optionHoverStyle(selected,
  disabled)`, `optionFocusVisibleStyle`, `optionContentStyle`,
  `optionLabelRowStyle`, `optionLabelStyle`, `optionBadgeStyle`,
  `optionDescriptionStyle`, `optionTrailingStyle`, `optionContextStyle`,
  `emptyStyle`, `emptyTextStyle`, `paramsStyle`.

## Behavior and accessibility

- **Controlled / uncontrolled**: `value` is controlled; `open` is controlled
  when given (uncontrolled from `defaultOpen`). Closing through the trigger,
  Escape, an outside press, a selection or the sheet clears the query and
  unbinds search keyboard navigation; `disabled` hides the popup and sheet
  entirely.
- **Filtering and grouping**: the panel recomputes filtered groups from
  `models` and the query reactively; option test ids derive from the sanitized
  value, so filtering never changes an id.
- **Active option**: an `effect` resets the active option whenever the open
  state, query, value or model list changes — selected model when it survives
  filtering, otherwise the first enabled match. Keyboard focus, hover and the
  active highlight follow that value.
- **Search input**: raw `nsh/base` `Input` with an `InputRef` for
  programmatic focus and on-focus `keymap` bindings for Up/Down
  (`forFocus: true`, IME composition guarded); Enter uses `onSubmit` so a
  composing Enter never selects.
- **Params**: the slider and switch are controlled from `params`; each
  callback spreads the current `params` object, so the parent decides when
  the new values apply.
- **Theme**: trigger, badge, chevron, popover/search/listbox/panel, selected
  and hover rows, headings, context text, check, slider and switch all read
  theme tokens reactively and follow light/dark.

## Measurements (900pt desktop, linux platform, light, 420pt column)

- Trigger (md): 420×32 at x=20, y=20; label 14pt/500, line height 21,
  `#09090bff`; neutral badge 38×22 at x=157, y=25 (fill `#09090b0b`, pill
  9999); chevron 13×13 at x=412, y=30. Sm trigger height 28.
- Open popover (7 models): panel 270×381 at x=29, y=67 inside the 288pt
  popup; search 270×32 at x=29, y=67 (focused: fill `#ffffffff`, 10pt corners,
  edge `#09090bff`, two shadows with the 3pt halo `#09090b29`); listbox
  270×240 at x=29, y=107; params 270×93 at x=29, y=355 with 1pt top border
  `#09090b0e`. First group 270×196 at x=29, y=107; heading 13pt/500, line
  height 19.5, `#505056ff`. First option 270×55 at x=29, y=135 (fill
  `#09090b0f`, 10pt corners); label 14pt/500, line height 21, `#09090bff`;
  description 13pt/400, line height 19.5, `#505056ff`; context mono
  13pt/400, line height 19.5, `#505056ff`; selected check 13pt ink; hovered
  row fill `#09090b0a`. Group names: `Anthropic`, `OpenAI`, `Google`,
  `Open source`.
- Small list (2 models, no search): panel 270×111 at x=29, y=111.
  `showParams={false}` with 7 models: panel 270×280.
- Interactions: search `gem` leaves only the `Google` group and
  `gemini-3-pro`; searching `sonnet` then Enter selects the Sonnet
  model; three Down presses from the selected Sonnet reach Gemini while
  skipping the disabled `GPT-5 mini`; the params switch toggles to
  `0.7/false`, dragging the slider +60pt yields `1.1/false`; Escape closes.
- Zh (`locale="zh-CN"`): search label `搜索模型...`, no-match copy `无匹配模型`,
  params labels `温度` / `深度思考`; empty list with English locale shows
  `No models available`.
- Mobile sheet (390×800, `mobileSheet`, 4 models): trigger 358×32 at x=16,
  y=16; sheet panel 356×341 at x=17, y=442; no search (≤5 models); pressing
  `GPT-5.6` logs `mobile gpt-5-6 · temp 0.7 · reasoning false`; reopening and
  toggling the switch logs `reasoning true`; Escape closes the sheet.
- Dark: selected row fill `#ffffff1a`; group heading and context text
  `#b4b4baff`; search fill `#121213ff`, focused edge `#fafafaff`, 3pt halo
  `#fafafa38`; trigger label `#fafafaff`.

## Differences from Tone

- **Surface and trigger**: the popover uses Tone's paper popover surface
  (1pt `tone-border`, 10pt corners, `shadowPopover`, 8pt padding/gap, 288pt
  width capped to the window minus 16pt) rather than the glass floating
  radius-16 card with `p-2`; the trigger is a `nsh/base` `Button` with
  `buttonLook("secondary")` so the base Popover / sheet trigger can expose
  `expanded` and `hasPopup` accessibility states (Tone sets them on
  `ToneButton`).
- **Search field**: built from `nsh/base` `Input` styled with `inputLook`
  plus the 12pt leading glyph and 24pt clear button instead of `ToneInput`,
  because a focusable ref and on-focus keymap binding are required. It is a
  labelled textbox — NSH `Input` owns its role and exposes no `aria-expanded`,
  `aria-controls` or `aria-activedescendant` props — so the search is not a
  combobox with virtual active-descendant.
- **Keyboard navigation**: focus-based over real focusable option views
  rather than a virtual `activeIndex` kept on the container; Down/Up from the
  search move through the list via `keymap` bindings while focused, Enter in
  the search selects the active/first matching option through `onSubmit`
  (IME-safe), options handle Down/Up/Home/End natively, and Escape closes
  through the overlay/option handler. Home/End stay with the search caret
  while the field is focused (Tone's panel handler intercepts them).
- **Icons and motion**: `chevron-down` (13pt), `search` (12pt), `check`
  (13pt) and `x` (14pt) come from the bundled subset; the chevron rotates
  over 160ms transform transition instead of a Motion spring, there is no
  cross-fade between trigger labels, and the popup enters/exits with opacity +
  `scale(0.96)`.
- **Sheet detection**: `mobileSheet` uses `windowSize().width < 768` (the
  same `md` breakpoint as Tone's media query) on every platform and renders a
  bottom `ToneSheet`; no `forceMobileSheet` prop is added.
- **Props and exports**: Tone's props are kept; NSH adds `accessibilityLabel`,
  `class`, `className`, `contentClassName`, `style` and `testID`; there is
  no HTML `data-*` passthrough or `key` prop. Aliases `ModelSwitcher`,
  `ModelSwitcherProps`, `ModelSwitcherOption`, `ModelSwitcherParams` are
  exported. `ToneModelOption` and `ToneModelParams` are now shared with
  `TonePromptComposer`.
