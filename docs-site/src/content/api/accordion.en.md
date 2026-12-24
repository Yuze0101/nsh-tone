---
title: Accordion
description: ToneAccordion — Tone UI's accordion on nsh/base Accordion/AccordionItem/AccordionHeader/AccordionTrigger/AccordionPanel with turning chevron, spring panels, declarative items, single or multiple open sections, controlled/uncontrolled value, disabled rows, collapsible switch and accessibility semantics.
order: 16
group: core
---

# Accordion

`ToneAccordion` wraps `nsh/base` `Accordion` / `AccordionItem` / `AccordionHeader` /
`AccordionTrigger` / `AccordionPanel` (disclosure triggers with `aria-expanded`,
`role="region"` panels hidden from readers while closed, roving focus and
keyboard activation) in a declarative stack:

- **Trigger row**: `disclosureTriggerLook` — at least 36pt with a pointer / 44pt
  on touch, 8pt horizontal padding, `radii.sm` 6pt corners, hover
  `tone-bg-hover`, active `tone-bg-active`, focus-visible ring, 45% opacity when
  disabled, transparent background when expanded. Title uses
  `disclosureLabelStyle` (`text.sm`, 500, `tone-ink`, `flexGrow: 1`); optional
  16pt leading `ToneIcon` and 12pt `tone-ink-muted` trailing `hint`.
- **Chevron**: `disclosureChevronStyle` 16pt box turning `rotate(180deg)` when
  the item is open (200ms transform transition, `chevron-down` 16pt icon tinted
  `tone-ink-muted`, `tone-ink-disabled` when disabled).
- **Panel**: rendered by `AccordionPanel` with `reveal` (native spring height
  change, instant under reduced motion, default on) and `disclosurePanelStyle`
  (8pt horizontal padding, 4pt top, 12pt bottom, `gap: 6`).
- **Value model**: single-open by default (opening an item closes the other);
  `multiple` keeps several open; `collapsible` (default true) lets a press close
  the open item, `collapsible={false}` keeps at least one section open in single
  mode.

## Usage

```tsx
import { Text } from "nsh";
import { ToneAccordion } from "nsh-tone";

<ToneAccordion
  defaultValue={["tokens"]}
  accessibilityLabel="Accordion sections"
  items={[
    {
      id: "tokens",
      title: "Design tokens",
      content: <Text>362 tokens classified in theme/schema.</Text>,
    },
    {
      id: "motion",
      title: "Motion physics",
      content: <Text>Snappy · tactile · fluid · gentle springs.</Text>,
    },
    { id: "locked", title: "Locked section", disabled: true, content: <Text>hidden</Text> },
  ]}
/>

<ToneAccordion
  multiple
  defaultValue={["one", "two"]}
  items={[
    { id: "one", title: "First layer", content: <Text>One body</Text> },
    { id: "two", title: "Second layer", content: <Text>Two body</Text> },
  ]}
/>
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneAccordionItem>` | required | `{ id, title, content, hint?, icon?, disabled? }` |
| `value` | `string[]` | — | Controlled open item ids |
| `defaultValue` | `string[]` | `[]` | Uncontrolled initially open ids |
| `multiple` | `boolean` | `false` | Allow several open sections at once |
| `disabled` | `boolean` | `false` | Disable every row (dimmed, refuses presses) |
| `collapsible` | `boolean` | `true` | In single mode, allow closing the open item |
| `reveal` | `boolean` | `true` | Spring height animation for panels |
| `keepMounted` | `boolean` | `false` | Keep closed panel content mounted but hidden |
| `onChange` | `(e: { value: string[] }) => void` | — | NSH-style change event with the next ids |
| `onValueChange` | `(value: string[]) => void` | — | Convenience callback with the next ids |
| `accessibilityLabel` | `string` | — | Label of the accordion group |
| `testID` | `string` | — | Root id; item `${testID}-item-${id}`, trigger `${testID}-trigger-${id}`, chevron `${testID}-chevron-${id}`, panel `${testID}-panel-${id}` |
| `style` / `class` | style / class | — | Extra root stack style / classes |
| `itemStyle` | `ViewStyle` | — | Extra style per `AccordionItem` |

## States and tokens

| Part | Tokens / styles |
|---|---|
| Root stack | column; `style` is evaluated inside JSX so theme switches apply |
| Trigger | `minHeight` 36pt pointer / 44pt touch, `paddingHorizontal: 8`, `radii.sm` 6, transparent base |
| Trigger states | Hover `tone-bg-hover`, active `tone-bg-active`, focus-visible ring, disabled `opacity 0.45` |
| Label / hint / icon | Label `text.sm` 500 `tone-ink`; hint 12pt `tone-ink-muted`; icon 16pt `tone-ink-muted` (disabled `tone-ink-disabled`) |
| Chevron | 16×16, `tone-ink-muted` (disabled `tone-ink-disabled`), 180° rotation over 200ms when open |
| Panel content | `paddingHorizontal: 8`, `paddingTop: 4`, `paddingBottom: 12`, `gap: 6` |

- The item list, chevron rotation and `open` checks are evaluated inside the
  reactive children closure, so opening/closing and theme switches update live.

## Accessibility

- Each trigger is a button reporting `expanded`; disabled rows report `disabled`
  and refuse presses (tests throw `ERR_NSH_TEST_DISABLED`).
- The panel is a `region` labelled with the item title; while closed, base
  Accordion hides it from readers.
- Arrow keys move focus between triggers and Space/Return toggle the focused
  item (base behaviour); a root `disabled` blocks every item.
- Under reduced motion the panel reveal and chevron transition become instant.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/accordion.test.tsx` — 3 NSH tests (desktop `platform: "linux"`):
  - single: tokens open by default with its body, motion closed, Locked disabled;
    trigger corners `[6,6,6,6]`, height ≥ 36pt, label `#09090bff` weight 500;
    pressing motion opens its body, closes the tokens body, flips `expanded` and
    reports `Log: motion` / `Changed: motion`; pressing motion again closes it and
    logs empty; pressing the disabled row throws `ERR_NSH_TEST_DISABLED`;
  - multiple + non-collapsible: both layers stay open after opening one then the
    other (both `expanded`); the `collapsible={false}` section stays open after a
    press;
  - controlled + root disabled + theme toggle: pressing Controlled B swaps the
    panel and reports `Log: ctrl second`; root-disabled trigger reports disabled,
    has opacity 45%, refuses presses; label colour toggles `#09090bff` → `#fafafaff`.
- Screenshots: `docs/screenshots/accordion/light.png`, `dark.png` (760×500;
  single and multiple stacks, open and disabled rows).
- Demo: `gallery/src/demos/accordion.tsx` (Disclosure section).
