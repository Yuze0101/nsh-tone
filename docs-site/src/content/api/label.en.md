---
title: Label
description: "ToneLabel — Tone UI's typographic label on View + Text: sm/md/lg sizes, default/muted ink, invalid and disabled states, a danger required asterisk, a localizable optional note, custom children and grouped reader names."
order: 23
group: core
---

# Label

`ToneLabel` is a typographic label built on `View` + `Text` (no base Label;
bucket B composite) with the look in `looks/label.ts`:

- **Sizes**: `sm` 12pt / 500, `md` 13pt / 500 (default), `lg` 15pt / 600.
- **Ink states**: `default` `tone-ink`; `muted` `tone-ink-muted`; `invalid`
  `tone-danger-ink`; `disabled` `tone-ink-disabled` (highest priority, over
  tone and invalid).
- **Required**: shows a `*` after the label in `tone-danger` (dimmed to
  `tone-ink-disabled` when disabled), same font size, 500 weight; the row
  aligns on the baseline with a 2pt gap.
- **Optional**: shows a muted note (`optionalLabel`, default "Optional", 400
  weight) after the label; ignored while `required` is set.
- **Custom content**: `children` replaces the `label` text unstyled so any
  inline content can stand in; `style` / `class` extend the row.

## Usage

```tsx
import { ToneLabel } from "nsh-tone";

<ToneLabel label="Email" required />
<ToneLabel label="Website" optional />
<ToneLabel label="API key" required invalid />
<ToneLabel label="Locked" required disabled />
<ToneLabel label="备注" optional optionalLabel="可选" />
<ToneLabel label="Section" size="lg" tone="muted" />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | — | Label text |
| `children` | `JSX.Element` | — | Custom content (takes precedence over `label`, unstyled) |
| `required` | `boolean` | `false` | Shows the danger `*` and names the row "… required" |
| `optional` | `boolean` | `false` | Shows the muted note (ignored when `required`) |
| `optionalLabel` | `string` | `"Optional"` | Text of the optional note (localizable) |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 12 / 13 / 15pt; lg uses 600 weight |
| `tone` | `"default" \| "muted"` | `"default"` | Ink colour family |
| `disabled` | `boolean` | `false` | `tone-ink-disabled` ink; dims marks |
| `invalid` | `boolean` | `false` | `tone-danger-ink` ink when not disabled |
| `accessibilityLabel` | `string \| null` | derived | Reader name override |
| `testID` | `string` | — | Root id; text `-text`, star `-required`, note `-optional` |
| `style` / `class` | style / class | — | Extra root style / classes |

## States and tokens

| Part | Tokens / styles |
|---|---|
| Root row | baseline row, `alignSelf: flex-start`, `maxWidth: 100%`, `gap: 2` |
| Label text | `tone-ink` (default), `tone-ink-muted` (muted), `tone-danger-ink` (invalid), `tone-ink-disabled` (disabled) |
| Sizes | sm 12/500, md 13/500, lg 15/600 |
| Required star | `tone-danger` (`#ce2d32ff` light, `#cb3c41ff` dark), 500; `tone-ink-disabled` when disabled |
| Optional note | `tone-ink-muted` (or disabled ink), 400 |

- Styles are getter reads inside JSX, so theme toggles recolour the label,
  marks and note immediately (`#09090bff` → `#fafafaff`; muted `#505056ff` →
  `#b4b4baff`; invalid `#bf2328ff` → `#ff9592ff`; disabled `#a1a1aaff` →
  `#52525bff`; star `#ce2d32ff` → `#cb3c41ff`).

## Accessibility

- A plain label is ordinary text (no grouping, no role, no focus).
- With `required` or `optional` on a string `label`, the row becomes one
  accessible element named `"<label> required"` or `"<label> <optionalLabel>"`
  (e.g. "Email required", "Website Optional", "备注 可选"); the star and note
  are not read separately.
- `accessibilityLabel` overrides that name (e.g. "Password (required)").
  NSH's accessibility vocabulary has no native required state, so the
  requirement is carried in the name.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/label.test.tsx` — 2 NSH tests (desktop `platform: "linux"`):
  - light: default Email `#09090bff` 13pt 500; star `#ce2d32ff`; row name
    `Email required`; optional note `#505056ff` 400 and name `Website Optional`;
    custom optional text 可选 with name `备注 可选`; `required` wins over
    `optional` (no optional node); muted Hint `#505056ff`; invalid API key
    `#bf2328ff` 500; disabled Locked and Locked hint `#a1a1aaff`; the disabled
    row's star dims to `#a1a1aaff`; Small 12/500, Large 15/600; custom
    `accessibilityLabel` "Password (required)"; custom child at 18pt; root
    `style={{ marginLeft: 12 }}` shifts the row 12pt past the 24pt page inset;
  - theme toggle: label `#fafafaff`, muted `#b4b4baff`, invalid `#ff9592ff`,
    disabled `#52525bff`, star `#cb3c41ff`, optional note `#b4b4baff`.
- Screenshots: `docs/screenshots/label/light.png`, `dark.png` (760×190; sizes,
  states, required/optional and custom note).
- Demo: `gallery/src/demos/label.tsx` (Status & Icons card); gallery tests
  check the demo Email label.
