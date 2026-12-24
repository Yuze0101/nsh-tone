---
title: Input
description: ToneInput — Tone UI's text field on nsh/base Input with recessed well, label/description/error, clear and password toggle, leading icons, ghost surface and an IME composition guard.
order: 2
group: core
---

# Input

`ToneInput` wraps `nsh/base` `Input` in Tone's recessed field well (`inputLook`):
slightly sunk background, 1px control edge, inset trough shadow, accent focus halo
and danger invalid halo. It supports labels, descriptions, inline errors,
leading/trailing icons or adornments, a clear button, password visibility toggle,
a ghost surface and sm/md/lg size steps. Enter never submits during an IME
composition (`onCompositionChange` tracks `composing`, alongside the platform's
native key handling).

## Usage

```tsx
import { signal } from "nsh";
import { ToneInput } from "nsh-tone";

const email = signal("");
<ToneInput
  label="Email"
  description="Receipts and theme updates only"
  leadingIcon="search"
  clearable
  value={email()}
  onChange={(e) => email.set(e.value)}
/>

<ToneInput label="API key" required error="Key must start with sk-" value="tone-123" />
<ToneInput label="Password" togglePassword masked value={pwd()} onChange={(e) => pwd.set(e.value)} />
<ToneInput label="Filter" surface="ghost" placeholder="Filter…" leadingIcon="search" />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` | — | Controlled text; omit for uncontrolled (starts at `defaultValue`) |
| `defaultValue` | `string` | `""` | Initial uncontrolled text |
| `placeholder` | `string` | — | Placeholder (`tone-ink-faint`) |
| `onChange` | `(e: { value: string }) => void` | — | User edited the text (internal state follows when uncontrolled) |
| `onSubmit` | `(e: { text: string }) => void` | — | Return pressed; suppressed during IME composition |
| `onCompositionChange` | `(e: { composing: boolean; text: string }) => void` | — | Composition started/changed/ended |
| `label` | `string` | — | Label above the field (`fieldLabelStyle`, 13pt medium) |
| `description` | `string` | — | Help line below (muted, 13pt) |
| `error` | `string \| boolean \| null` | — | Message or invalid flag; adds an alert line (danger ink + circle-alert icon) and marks invalid |
| `invalid` | `boolean` | `false` | Invalid without a message (edge/focus halo only) |
| `required` | `boolean` | `false` | Appends `*` to the label (required semantics) |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Heights 32 / 36 / 42pt (density axis), font 13 / 14 / 15pt |
| `surface` | `"default" \| "ghost"` | `"default"` | `default` recessed well; `ghost` transparent until hover, focuses with edge + halo |
| `leadingIcon` / `trailingIcon` | `ToneIconName` | — | Bundled Lucide icons (14/16/18pt by size); danger tint when invalid |
| `startAdornment` / `endAdornment` | `JSX.Element` | — | Custom leading/trailing content |
| `clearable` | `boolean` | `false` | Shows a Clear button while text is present and editable |
| `onClear` | `() => void` | — | Clear callback; without it a controlled input fires `onChange({ value: "" })` and an uncontrolled one clears itself |
| `togglePassword` | `boolean` | `false` | Masks text and adds a Show/Hide password toggle; `masked` works alone |
| `disabled` / `readonly` | `boolean` | `false` | Disabled (unreadable edits, 45–50% opacity, `enabled()` false) / read-only |
| `autoFocus` / `selectTextOnFocus` / `maxLength` | native input | — | Passed to `nsh/base` `Input` |
| `keyboardType` / `returnKeyType` / `autoComplete` / `submitBehavior` / `autoCapitalize` / `autoCorrect` | `nsh/base` types | — | Keyboard and autofill behavior |
| `accessibilityLabel` / `accessibilityHint` | `string \| null` | `label` / `description` | Screen-reader name/hint; description and error also fill `accessibilityDescription` |
| `testID` | `string` | — | Input id; children use `${testID}-clear`, `${testID}-toggle-password`, wrapper `${testID}-field` |
| `style` / `wrapperStyle` / `class` | styles | — | `style` overrides the input; `wrapperStyle` styles the outside (label + field + help) |

## Surface and state tokens

| State | Default surface | Ghost surface |
|---|---|---|
| Rest | Fill `tone-bg-input`, 1px `tone-border-control`, `inputTrough` shadow | Transparent, transparent edge |
| Hover | Edge `tone-border-hover` | Fill `tone-bg-hover` |
| Focus | Edge `tone-control-accent` + 3pt accent 16–22% halo + trough | Accent edge + `tone-bg-surface` fill + halo |
| Invalid | Edge `tone-danger`; focus 3pt danger 18–24% halo; error line `tone-danger-ink` | Edge `tone-danger`; focus danger halo |
| Disabled | `tone-bg-disabled` fill, `tone-border` edge, 50% opacity | 45% opacity |
| Placeholder / caret | Placeholder `tone-ink-faint`, caret `tone-control-accent` | Same |

- Icons/adornments are absolutely positioned at the sides; a leading icon adds
  `paddingStart` (30/34pt) and trailing slots (clear / password toggle / trailing icon)
  compute `paddingEnd` automatically.
- Clear and password toggles are 24pt `nsh/base` `Button`s with
  `buttonLook("ghost", { size: "icon-xs" })`, a 44pt touch hitSlop and focus ring.
- Motion: `inputLook` transitions `border-color, box-shadow, background-color`
  following the `ToneThemeScope` motion axis (instant under `reduceMotion()`).

## Accessibility

- Screen readers: `accessibilityLabel` defaults to `label` (else placeholder),
  `accessibilityHint` to `description`; description/error fill
  `accessibilityDescription`; `accessibilityState.invalid` marks invalid and
  `disabled` is reported by the disabled state.
- The error line has `role="alert"` with a `circle-alert` icon and `tone-danger-ink` text.
- Clear and password toggles carry explicit labels (Clear / Show password / Hide password)
  and are keyboard reachable and activatable.
- IME: `composing` is tracked through `onCompositionChange`; Enter while composing does
  not call `onSubmit` (platforms also consume composing keys natively).

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (scans `src/ui` and `src/looks`).
- Component tests: `tests/components/input.test.tsx` — 4 NSH tests covering controlled and
  uncontrolled values, typing, clear (callback vs reset + `onClear`), password label toggle,
  disabled state, invalid edge and error line, label/description/error colors and sizes,
  sm/md/lg heights 32/36/42, the IME flow (`true:teng` → `false:` → submit count) and
  light/dark surface updates.
- Screenshots: `docs/screenshots/input/light.png`, `dark.png` (760×620 via
  `node scripts/screenshot.ts --target web`).
- Demo: `gallery/src/demos/input.tsx`, shown in the gallery's Fields section.
