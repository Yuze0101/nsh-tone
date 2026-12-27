---
title: Toolbar
description: "ToneToolbar / ToneToolbarGroup / ToneToolbarSeparator — Tone UI's toolbar on nsh/base Toolbar + looks/toolbar.ts: raised/outline/ghost variants, sm/md/lg padding and gaps, horizontal/vertical, fullWidth/wrap, named groups, hairline rules, toolbar role and one-stop arrow-key roving, group disable."
order: 31
group: core
---

# Toolbar

`ToneToolbar`, `ToneToolbarGroup` and `ToneToolbarSeparator` wrap `nsh/base`
`Toolbar`, `ToolbarGroup` and `ToolbarSeparator`, with the look in
`looks/toolbar.ts`:

- **Base semantics**: `nsh/base` `Toolbar` owns the toolbar role (named by
  `accessibilityLabel`) and all keyboard behavior — the bar is one Tab stop
  whose arrow keys (along `axis`) move between the Buttons, Toggles and Links
  at any depth (groups included), Home/End jump to the ends and Space/Return
  presses the focused item. `ToolbarGroup` is a named `group` role;
  `ToolbarSeparator` is not a focus stop.
- **Variants**: `raised` (default) paper `tone-bg-surface` + 1px
  `tone-border` + `shadowXs`; `outline` paper + 1px `tone-border-strong`, no
  shadow; `ghost` no surface, border or shadow — padding and gaps only. All
  use a 10pt radius (`radii.md`).
- **Sizes**: `sm` / `md` (default) / `lg` give padding 3 / 4 / 6pt and gaps
  2 / 4 / 6pt; vertical rules are 16 / 20 / 24pt long. The bar does not resize
  its children: pass the same `size` to the buttons, toggles and toggle
  groups inside.
- **Orientation**: `orientation="horizontal"` (default, row, centered,
  Left/Right arrows) or `"vertical"` (column, stretched, Up/Down arrows); the
  direction is fixed when the bar is made (like the base `axis`). `fullWidth`
  stretches to the parent width in a column parent; `wrap` lets horizontal
  items flow onto rows.
- **Groups and rules**: `ToneToolbarGroup` lays out a run of related controls
  (row default, 2pt gap; supports `gap`, `accessibilityLabel` and `disabled`;
  pass `orientation="vertical"` inside a vertical toolbar).
  `ToneToolbarSeparator` is a vertical hairline by default (1pt × 16/20/24pt
  in `tone-border`); in a vertical toolbar pass `orientation="horizontal"`
  for a 1pt rule stretched across the bar.
- **Disabled**: `disabled` on the toolbar or a group disables every button
  and toggle inside automatically — they report disabled, dim to 45% opacity
  and refuse presses, without passing `disabled` to each item.

## Usage

```tsx
import { signal } from "nsh";
import { ToneButton, ToneToggle, ToneToolbar, ToneToolbarGroup, ToneToolbarSeparator } from "nsh-tone";

const bold = signal(true);
const align = signal("left");

<ToneToolbar accessibilityLabel="Formatting">
  <ToneToolbarGroup accessibilityLabel="History">
    <ToneButton label="Undo" variant="ghost" size="sm" onPress={undo} />
    <ToneButton label="Redo" variant="ghost" size="sm" disabled />
  </ToneToolbarGroup>
  <ToneToolbarSeparator />
  <ToneToolbarGroup accessibilityLabel="Marks">
    <ToneToggle label="Bold" size="sm" pressed={() => bold()} onChange={(v) => bold.set(v)} />
    <ToneToggle label="Italic" size="sm" />
  </ToneToolbarGroup>
  <ToneToolbarSeparator />
  <ToneToolbarGroup accessibilityLabel="Alignment">
    <ToneToggle label="Left" size="sm" pressed={() => align() === "left"} onChange={(v) => v && align.set("left")} />
    <ToneToggle label="Center" size="sm" pressed={() => align() === "center"} onChange={(v) => v && align.set("center")} />
  </ToneToolbarGroup>
</ToneToolbar>

<ToneToolbar accessibilityLabel="Tools" orientation="vertical" size="sm" variant="outline">
  <ToneToolbarGroup accessibilityLabel="Drawing" orientation="vertical">
    <ToneToggle icon="bookmark" accessibilityLabel="Bookmark tool" size="sm" />
    <ToneToggle icon="lock" accessibilityLabel="Lock tool" size="sm" />
  </ToneToolbarGroup>
  <ToneToolbarSeparator orientation="horizontal" size="sm" />
  <ToneButton label="Clear" variant="ghost" size="sm" onPress={clear} />
</ToneToolbar>
```

## Props

### ToneToolbar

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `JSX.Element` | — | Items: buttons, toggles, toggle groups, groups, rules and other controls |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Layout and arrow-key axis, fixed when made |
| `variant` | `Live<"raised" \| "outline" \| "ghost">` | `"raised"` | Bar surface |
| `size` | `Live<"sm" \| "md" \| "lg">` | `"md"` | Padding 3/4/6, gaps 2/4/6 |
| `fullWidth` | `boolean` | `false` | `alignSelf: stretch` in a column parent |
| `wrap` | `boolean` | `false` | Let horizontal items wrap |
| `disabled` | `boolean` | `false` | Disable every control in the bar |
| `accessibilityLabel` | `string \| null` | — | Bar reader name (e.g. "Formatting") |
| `testID` / `style` / `class` | — | — | Root id / extra style / extra classes |

### ToneToolbarGroup

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `JSX.Element` | — | Controls in the group |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Match the enclosing toolbar |
| `gap` | `Live<number>` | `2` | Spacing between controls (pt) |
| `disabled` | `boolean` | `false` | Disable every control in the group |
| `accessibilityLabel` | `string \| null` | — | Group reader name (e.g. "History") |
| `testID` / `style` / `class` | — | — | Root id / extra style / extra classes |

### ToneToolbarSeparator

| Prop | Type | Default | Notes |
|---|---|---|---|
| `orientation` | `Live<"vertical" \| "horizontal">` | `"vertical"` | Line direction: vertical inside a horizontal bar, horizontal inside a vertical one |
| `size` | `Live<"sm" \| "md" \| "lg">` | `"md"` | Vertical length 16 / 20 / 24pt |
| `testID` / `style` / `class` | — | — | Root id / extra style / extra classes |

## States and tokens

| Part | Rule |
|---|---|
| `raised` | `tone-bg-surface` + 1px `tone-border` + `shadowXs`, radius `radii.md` 10pt |
| `outline` | `tone-bg-surface` + 1px `tone-border-strong`, no shadow, radius 10pt |
| `ghost` | Transparent, no border or shadow, padding / gap only |
| Rules | `tone-border`; vertical 1×16/20/24pt, horizontal 1pt stretched; 1pt radius |
| Disabled | Children automatically 45% opacity and refuse presses |

- Light tokens: surface `#ffffffff`, `tone-border` `#e8e8ebff`, `tone-border-strong`
  `#d4d4d8ff`, `shadowXs` `0 1px 2px #09090b0a`.
- Dark tokens: surface `#171719ff`, `tone-border` `#262629ff`, `tone-border-strong`
  `#3f3f44ff`, `shadowXs` with dark shadow colors.
- Measured metrics (light touch, sm toggle 32pt): md bar 42pt (32 + 4×2
  padding + 1×2 border); sm outline bar 40pt (32 + 3×2 + 2); lg ghost bar 54pt
  (42 + 6×2). With a pointer: md 38pt (28 + 8 + 2), sm outline 36pt (28 + 6 + 2),
  lg ghost 50pt (38 + 12).

## Accessibility and keyboard

- `ToneToolbar` is a `toolbar` named by `accessibilityLabel`; `ToneToolbarGroup`
  is a `group` with its own name; `ToneToolbarSeparator` stays out of the
  accessibility tree.
- Buttons and toggles keep their button roles and pressed/disabled states;
  the whole bar is one Tab stop.
- Desktop keyboard (WAI-ARIA toolbar pattern):
  - Tab / Shift+Tab enters at the item focus last left (first enabled item
    initially) and leaves the whole bar in one step;
  - Left/Right in a horizontal bar, Up/Down in a vertical one move to the
    previous/next item across groups and wrap around the ends; disabled items
    are skipped;
  - Home / End jump to the first/last item; Space / Return presses the focused
    item;
  - the other arrow pair stays with the items (e.g. popup triggers).
- With the bar or group `disabled`, every child reports disabled, leaves the
  focus stop, dims to 45% opacity and throws `ERR_NSH_TEST_DISABLED` on test
  presses.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (the new
  `looks/toolbar.ts` uses only tokens and finishes).
- Component tests: `tests/components/toolbar.test.tsx` — 2 NSH tests:
  - light/touch: root toolbar role and "Formatting", groups
    History/Marks/Alignment in order, Redo disabled, Bold pressed; raised
    background `#ffffffff` / border `#e8e8ebff` / radius 10 / shadow / bar
    height 42 / button height 32; rules `#e8e8ebff`, width 1, md height 20, sm
    height 16 between Underline and Left; Undo clears marks and logs, Italic and
    Underline turn on, disabled Redo throws `ERR_NSH_TEST_DISABLED`, Center
    selects and a repeat press is silent; sm outline border `#d4d4d8ff`, no
    shadow, height 40; lg ghost no background/border/shadow, height 54, font
    15; disabled bar leaves Bold/Apply disabled at 45% with no events; vertical
    palette stacks icon toggles at equal width with the horizontal rule as wide
    as the group between Lock and Clear, Lock switches the tool and Clear
    resets it; a fullWidth+wrap bar in a 160pt column is 160 wide with Gamma
    wrapped below Alpha;
  - desktop linux/dark: raised `#171719ff` / border `#262629ff` / shadow,
    pointer heights 38/28, sm outline border `#3f3f44ff` and height 36, lg
    ghost height 50, rules `#262629ff`, vertical bar border `#262629ff`, pressed
    fill `#ffffff1a` and ink `#fafafaff`, disabled 45%; Tab enters at Undo →
    Right skips disabled Redo to Bold → Space toggles it off; Right/Space turn
    on Italic and Underline; Home+Space triggers Undo; End+Space selects
    Center; three Tabs reach the vertical palette where Down+Space picks Lock
    and Down+Space triggers Clear; clicking the sm toggle shows dark selected
    fill `#ffffff1a`.
- Screenshots: `docs/screenshots/toolbar/light.png`, `dark.png` (760×200;
  raised formatting bar, outline icon bar, ghost lg bar).
- Demo: `gallery/src/demos/toolbar.tsx` (Buttons card; formatting bar, vertical
  tools palette, outline bar and a status line); gallery tests assert the
  toolbar role/name, `Marks bold,italic · Align left · Tool bookmark` after
  pressing Italic, and `Marks bold,italic · Align left · Tool lock` after
  pressing Lock.
