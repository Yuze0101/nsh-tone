---
title: Textarea
description: "ToneTextarea — Tone UI's multi-line field on nsh/base Input (multiline): recessed/ghost surfaces, label/description/error, character counter (warning at 90%, danger at the limit), auto-grow clamped by maxHeight and an IME composition guard."
order: 3
group: core
---

# Textarea

`ToneTextarea` is Tone UI's multi-line text field for NSH: `nsh/base` `Input` in
`multiline` mode styled with `inputLook({ multiline: true })` (recessed well,
1px control edge, inset trough, accent focus halo, danger invalid halo, or a
transparent `surface="ghost"`). It adds a label, description, inline error, a
character counter (`showCount` + `maxLength`, warning at ≥90%, danger + medium
weight at the limit), auto-growing height driven by `onContentSizeChange` and
clamped by `minHeight`/`maxHeight`, and an IME composition guard.

## Usage

```tsx
import { signal } from "nsh";
import { ToneTextarea } from "nsh-tone";

const bio = signal("");
<ToneTextarea
  label="Bio"
  description="Markdown supported"
  placeholder="Tell us about yourself"
  maxLength={120}
  showCount
  value={bio()}
  onChange={(e) => bio.set(e.value)}
/>
<ToneTextarea label="Feedback" required error="Too short" value="ny" />
<ToneTextarea label="Notes" surface="ghost" placeholder="Write…" />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` / `defaultValue` | `string` | — | Controlled text / initial uncontrolled text (same as ToneInput) |
| `placeholder` | `string` | — | Placeholder (`tone-ink-faint`) |
| `onChange` | `(e: { value: string }) => void` | — | User edited the text |
| `onSubmit` | `(e: { text: string }) => void` | — | Submit (with `submitBehavior="submit"`; suppressed while composing) |
| `onCompositionChange` | `(e: { composing: boolean; text: string }) => void` | — | IME composition state |
| `onContentSizeChange` | `(e: { size: { width, height } }) => void` | — | Content size changes (used for auto-grow) |
| `label` / `description` / `error` / `invalid` / `required` | same as ToneInput | — | Label/description/inline error (`role="alert"` + `circle-alert`)/invalid/required marker |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Min heights 68 / 84 / 108pt, font 13 / 14 / 15pt, vertical padding 6/8/10pt |
| `surface` | `"default" \| "ghost"` | `"default"` | Recessed well / transparent (hover tint, focus edge + halo) |
| `showCount` | `boolean` | `false` | Counter `${n}` or `${n} / ${maxLength}` (tabular-nums) |
| `autoResize` | `boolean` | `true` | Grows height within `[minHeight, maxHeight]`; when off the height is fixed (scrolls) |
| `minHeight` / `maxHeight` | `number` | size min / unbounded | Override min height / auto-grow ceiling (points) |
| `maxLength` | `number` | — | Max characters (passed to base Input, counted in Unicode code points) and counter colour driver |
| `disabled` / `readonly` | `boolean` | `false` | Disabled (50% opacity, ghost 45%) / read-only |
| `autoFocus` / `selectTextOnFocus` / `keyboardType` / `returnKeyType` / `autoComplete` / `submitBehavior` / `autoCapitalize` / `autoCorrect` | `nsh/base` | — | Keyboard/autofill/submit behavior passthrough |
| `accessibilityLabel` / `accessibilityHint` | `string \| null` | `label` / `description` | Screen-reader name/hint; the error also fills `accessibilityDescription` |
| `testID` | `string` | — | Input id; counter is `${testID}-count` |
| `style` / `wrapperStyle` / `class` | styles | — | Override the input / outer wrapper |

## States and tokens

| State | Look |
|---|---|
| Rest (default) | `tone-bg-input` fill, 1px `tone-border-control`, `inputTrough` shadow |
| Hover / focus | Edge `tone-border-hover` → `tone-control-accent` + 3pt accent halo |
| Invalid | Edge `tone-danger`; focus danger halo; error line `tone-danger-ink` + `circle-alert` |
| Disabled / ghost | Disabled `tone-bg-disabled` + 50% (ghost 45%); ghost hover `tone-bg-hover`, focus adds `tone-bg-surface` |
| Counter | `< 90%`: `tone-ink-muted`; `≥ 90%`: `tone-warning-ink`; at limit: `tone-danger-ink` + 500 weight |

- Auto-grow: `onContentSizeChange` writes the content height into a signal; the
  style height is `clamp(contentHeight, minHeight, maxHeight)` (stays at `minHeight`
  before the first report). The test measures 60pt for one line growing to 160pt
  over six lines and clamped by `maxHeight=160`.
- Counter length and `maxLength` use JS string length (`value.length`); `Live`
  values are read inside JSX so theme and count updates follow.

## Accessibility

- Same as ToneInput: `accessibilityLabel` defaults to `label`/placeholder,
  `accessibilityHint` to `description`, the error fills `accessibilityDescription`,
  and `accessibilityState.invalid` marks invalid.
- The error line has `role="alert"`; the counter is plain text (tabular-nums) at the
  bottom trailing edge.
- IME: `composing` is tracked via `onCompositionChange`; `onSubmit` is suppressed
  while composing. Multi-line defaults to `submitBehavior="newline"`; pass
  `submitBehavior="submit"` to submit.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (scans `src/ui` / `src/looks`).
- Component tests: `tests/components/textarea.test.tsx` — 4 NSH tests covering controlled
  and uncontrolled text, typing updates value and counter (`18 / 120`), the three counter
  colours (`#bf2328ff` / `#8a4f00ff` / `#505056ff`) and medium weight, min heights
  68/84/108, error edge and copy, ghost/disabled, auto-grow 60→160 clamp, the IME flow
  (`true:teng` → `false:` → Submit 1) and light/dark surface updates.
- Screenshots: `docs/screenshots/textarea/light.png`, `dark.png` (760×520 via
  `node scripts/screenshot.ts --target web`).
- Demo: `gallery/src/demos/textarea.tsx`, shown in the gallery's Textarea section.
