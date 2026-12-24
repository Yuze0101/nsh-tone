---
title: Tabs
description: ToneTabs — Tone UI's tabs on nsh/base Tabs/Tab with segmented recessed track + raised thumb and underline hairline + ink bar looks, declarative items, controlled/uncontrolled value, optional icons, disabled tabs, horizontal/vertical orientation, active panels and accessibility semantics.
order: 15
group: core
---

# Tabs

`ToneTabs` wraps `nsh/base` `Tabs`/`Tab` (`tablist`/`tab`/`tabpanel` roles,
arrow/Home/End keys with automatic activation, skipping disabled tabs, the
indicator traveling natively with a spring, instant with reduced motion) in a
declarative tab list:

- **segmented (default)**: `tabsListStyle` recessed track (`tone-bg-recessed`,
  1px `tone-border-subtle`, `radii.md` 10pt, `padding: 3`, `gap: 2`) with the
  `tabsIndicatorStyle` raised thumb (`tone-bg-surface`, 1px `tone-border`,
  `radii.sm` 6pt, `shadowXs`).
- **underline**: `underlineTabsListStyle` hairline track (1px
  `tone-border-subtle` at the trailing edge, `gap: 4`); the indicator uses
  `bottom-0 h-0.5 rounded-full bg-foreground` (vertical: `right-0 w-0.5`), and
  the selected tab has no thumb fill, marked by weight/ink and the bar.
- **Tab row**: `tabLook` (26pt with a pointer / 34pt on touch, `gap: 6`, 6pt
  corners, hover `tone-bg-hover`, active `tone-bg-active`, focus ring,
  disabled 45% opacity, touch `hitSlop` to 44pt); label `tabLabelStyle`
  (`text.sm`, selected 600 `tone-ink`, unselected 400 `tone-ink-muted`,
  disabled `tone-ink-disabled`); optional leading `ToneIcon` (14pt, tinted by
  state).
- **Panel**: when the active item has `content`, a `role="tabpanel"` region
  renders (`accessibilityLabel` = the label, `${testID}-panel`) and swaps as
  the selection changes.

## Usage

```tsx
import { signal } from "nsh";
import { ToneTabs } from "nsh-tone";

const tab = signal("overview");
<ToneTabs
  value={tab()}
  onValueChange={(v) => tab.set(v)}
  accessibilityLabel="Sections"
  items={[
    { id: "overview", label: "Overview", icon: "layers", content: <Text>Overview panel</Text> },
    { id: "tokens", label: "Tokens", content: <Text>Tokens panel</Text> },
    { id: "audit", label: "Audit", content: <Text>Audit panel</Text> },
    { id: "locked", label: "Locked", disabled: true },
  ]}
/>

<ToneTabs variant="underline" defaultValue="plan" items={[
  { id: "plan", label: "Plan", content: <Text>Plan panel</Text> },
  { id: "usage", label: "Usage", content: <Text>Usage panel</Text> },
]} />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneTabItem>` | required | `{ id, label, icon?, disabled?, content? }` |
| `value` | `string` | — | Controlled active tab id |
| `defaultValue` | `string` | first enabled tab | Uncontrolled initial active tab |
| `onChange` | `(e: { value: string }) => void` | — | NSH-style change event |
| `onValueChange` | `(value: string) => void` | — | Convenience callback (active id) |
| `variant` | `"segmented" \| "underline"` | `"segmented"` | Look: track + thumb / hairline + ink bar |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Layout and arrow keys |
| `accessibilityLabel` | `string` | — | Reader name of the tab list (tablist) |
| `testID` | `string` | — | Root id; tabs `${testID}-tab-${id}`, panel `${testID}-panel` |
| `style` / `class` | style / class | — | Extra list style / classes |
| `contentStyle` | `ViewStyle` | — | Extra active panel style |
| `indicatorStyle` | `ViewStyle` | — | Overrides the indicator (`tabsIndicatorStyle` for segmented; underline uses classes by default) |

## States and tokens

| Part | Tokens / styles |
|---|---|
| segmented track | `tone-bg-recessed`, 1px `tone-border-subtle`, `radii.md` 10, `padding: 3`, `gap: 2` |
| segmented thumb | `tone-bg-surface`, 1px `tone-border`, `radii.sm` 6, `elevation.shadowXs` |
| underline track | 1px `tone-border-subtle` at the trailing edge, `gap: 4` |
| underline indicator | 2pt (`h-0.5`/`w-0.5`), `rounded-full`, `bg-foreground` (=`tone-ink`), `bottom-0` / `right-0` |
| Tab row | 26pt high (pointer) / 34pt (touch), `paddingHorizontal` 10 / 12, 6pt corners |
| Tab states | Hover `tone-bg-hover`, active `tone-bg-active`, segmented selected `tone-bg-surface`, disabled `opacity 0.45` |
| Label / icon | Selected 600 `tone-ink`, unselected 400 `tone-ink-muted`, disabled `tone-ink-disabled` |

- List, indicator and tab styles are evaluated inside the reactive JSX closure,
  so a theme switch recolours them immediately (the selected thumb included).
- The underline variant skips the selected thumb fill; with `vertical` the
  track turns into a column and the ink bar sits at the right edge.

## Accessibility

- `Tabs` provides the `tablist` semantics and a single Tab stop (on the
  selected tab, else the first enabled one); arrow keys move around the tabs
  following `orientation` with automatic activation (moving selects), Home/End
  jump to the ends skipping disabled tabs, Space/Return activate the focused
  tab.
- Selected tabs report `selected`; disabled tabs report `disabled` and refuse
  presses (tests get `ERR_NSH_TEST_DISABLED`).
- The active panel is `role="tabpanel"` labelled by the tab text; without
  `content` no panel region renders.
- The indicator is hidden from readers and takes no focus; its spring travel
  becomes instant under reduced motion.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/tabs.test.tsx` — 3 NSH tests (desktop `platform: "linux"`):
  - segmented light: Overview selected, Tokens unselected, Locked disabled;
    `tabpanel[Overview]` present with its body; track `#f4f4f5ff` / radius `[10,10,10,10]`
    / border `#09090b0e` / border widths `[1,1,1,1]`; tabs 26pt high laid out in a row;
    selected label `#09090bff` weight 600, unselected `#505056ff`, selected thumb
    `#ffffffff`; pressing Tokens switches the panel, reports `Log: tokens` and
    `Changed: tokens`, updates selection and colours and removes the Overview panel;
    pressing the disabled tab throws `ERR_NSH_TEST_DISABLED`;
  - underline + controlled + vertical: Plan selected by default with its panel; track bottom
    border `[0,0,1,0]` in `#09090b0e`; pressing Usage updates the controlled value and
    panel, reports `Log: under usage`, selected colour `#09090bff`, old panel removed; the
    vertical list stacks tabs (increasing y, same x) and pressing Second updates the panel
    and reports `Log: vert second`;
  - theme toggle: light track `#f4f4f5ff`, selected thumb `#ffffffff`, selected text
    `#09090bff`, unselected `#505056ff`; after dark `#0f0f10ff` / `#171719ff` /
    `#fafafaff` / `#b4b4baff`.
- Screenshots: `docs/screenshots/tabs/light.png`, `dark.png` (760×360; segmented and
  underline variants).
- Demo: `gallery/src/demos/tabs.tsx` (Tabs · Progress · Slider section).
