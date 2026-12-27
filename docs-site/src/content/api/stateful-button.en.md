---
title: Stateful Button
description: "ToneStatefulButton — Tone UI's multi-state action button on nsh/base Button: runs async onPress through idle → loading → success / error with per-state labels, icons and variant overrides, timed reset to idle, controlled state for direct rendering and full accessibility semantics."
order: 28
group: core
---

# Stateful Button

`ToneStatefulButton` wraps `ToneButton` (`nsh/base` `Button`) with a small
action state machine (bucket A):

- **Uncontrolled (default)**: `onPress` is called on press. If it returns a
  promise (thenable), the state becomes `loading` (`loadingLabel`, default
  `"<label>…"`, ToneButton spinner, busy + refuses presses, no dim) until it
  settles:
  - **resolved**: `success` (`successLabel` default "Done", `successIcon`
    default `check`), `onSuccess(value)` fires, then auto-resets to `idle`
    after `duration` (default 1600ms).
  - **rejected** or `onPress` throws synchronously: `error` (`errorLabel`
    default "Try again", `errorIcon` default `circle-x`), `onError(reason)`
    fires, then auto-resets after `duration`.
  - A press returning a non-promise stays idle (a plain click that just fires
    `onPress`); a synchronous throw still enters `error`.
- **Controlled**: pass `state` (`"idle" | "loading" | "success" | "error"`) to
  render that state directly. The component then skips internal transitions,
  timers and `onStateChange`; presses pass through to `onPress` unless
  `disabled` or `state === "loading"` (which renders ToneButton `loading` and
  refuses presses). Useful for side-by-side state showcases and parent-owned
  state machines.
- **Per-state appearance**: `variant` (default `primary`) is used for idle and
  loading; optional `successVariant` / `errorVariant` override the variant for
  success/error (e.g. `successVariant="secondary"`, `errorVariant="destructive"`).
  The idle `icon` is shown when idle; loading uses ToneButton's spinner;
  success/error use their own icons.
- **Timers and unmount**: a new state or press clears the reset timer; the
  pending timer and async continuation are ignored after unmount via
  `cleanup()`.

## Usage

```tsx
import { ToneStatefulButton } from "nsh-tone";

<ToneStatefulButton
  label="Save changes"
  loadingLabel="Saving…"
  successLabel="Saved"
  onPress={async () => save()}
/>
<ToneStatefulButton
  label="Publish"
  variant="secondary"
  icon="upload"
  successVariant="secondary"
  errorVariant="destructive"
  onPress={() => publish()}
  onError={(reason) => toast({ title: "Publish failed", description: String(reason), kind: "danger" })}
/>
<ToneStatefulButton label="Saving" loadingLabel="Saving…" state="loading" />
<ToneStatefulButton label="Done" state="success" successVariant="secondary" />
<ToneStatefulButton label="Try again" state="error" errorVariant="destructive" />
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Idle label; base of the default loading label |
| `loadingLabel` | `string` | `"<label>…"` | Visible label while pending |
| `successLabel` | `string` | `"Done"` | Visible label after resolve |
| `errorLabel` | `string` | `"Try again"` | Visible label after rejection/throw |
| `icon` | `ToneIconName` | — | Optional idle leading icon |
| `successIcon` | `ToneIconName` | `"check"` | Leading icon in success |
| `errorIcon` | `ToneIconName` | `"circle-x"` | Leading icon in error |
| `variant` | `ToneButtonVariant` | `"primary"` | Idle/loading ToneButton variant |
| `successVariant` | `ToneButtonVariant` | `variant` | Optional success variant override |
| `errorVariant` | `ToneButtonVariant` | `variant` | Optional error variant override |
| `size` | `ToneButtonSize` | `"md"` | ToneButton size |
| `state` | `ToneButtonState` | — | Controlled visual state (`idle` / `loading` / `success` / `error`); disables internal transitions |
| `duration` | `Live<number>` | `1600` | Success/error reset delay in ms (positive finite, else 1600) |
| `disabled` | `Live<boolean>` | `false` | Disabled ToneButton (45% opacity, refuses presses) |
| `fullWidth` | `boolean` | `false` | Stretch to the row width |
| `onPress` | `() => void \| Promise<unknown>` | — | Click handler / async action |
| `onSuccess` | `(value: unknown) => void` | — | Resolved value of the async action |
| `onError` | `(reason: unknown) => void` | — | Rejection or synchronous throw reason |
| `onStateChange` | `(state: ToneButtonState) => void` | — | Each internal transition (not controlled `state`) |
| `accessibilityLabel` | `string \| null` | current label | Constant reader-name override |
| `accessibilityHint` | `string \| null` | — | Reader hint |
| `style` / `class` | style / class | — | Extra root style / classes |
| `testID` | `string` | — | Root button id |

## States and tokens

| State | Label | Icon | Variant | Busy / presses |
|---|---|---|---|---|
| idle | `label` | `icon` (optional) | `variant` | presses allowed |
| loading | `loadingLabel ?? label + "…"` | ToneButton spinner | `variant` | busy, disabled, no dim |
| success | `successLabel ?? "Done"` | `successIcon ?? "check"` | `successVariant ?? variant` | presses allowed; resets after `duration` |
| error | `errorLabel ?? "Try again"` | `errorIcon ?? "circle-x"` | `errorVariant ?? variant` | presses allowed; resets after `duration` |

- All colour, bevel/shadow, press scale, focus halo, disabled opacity and
  spinner come from `ToneButton`'s look (theme tokens + finishes); no new
  look file or colour literal. Light tokens: primary `#09090bff`, secondary
  `#ffffffff`/border `#d4d4d8ff`, destructive `#ce2d32ff`; dark: primary
  `#fafafaff`, secondary `#171719ff`, destructive `#c6292eff`, secondary
  label `#fafafaff`.
- Loading uses ToneButton's `loading` path, which stays at full opacity even
  though presses are refused; external `disabled` still dims to 45%.

## Accessibility

- Standard `button` role from `nsh/base`'s `Button`, with keyboard activation
  and focus ring.
- The accessible name follows the current label ("Save changes" → "Saving…" →
  "Saved" / "Try again"), announced as it changes; a custom
  `accessibilityLabel` stays constant.
- While loading the button reports `busy` and `disabled` (ToneButton) so
  readers hear work in progress; presses are refused. Error/success states
  remain pressable for retry / repeat.
- `onSuccess` / `onError` expose resolved values and failure reasons for
  toasts or logs.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/stateful-button.test.tsx` — 2 NSH tests:
  - flow and controlled states: static controlled buttons show "Idle",
    "Load…" (busy, disabled), "Done", "Try again" (destructive `#ce2d32ff`);
    async save shows "Save…" (busy, disabled, opacity 1, refuses press
    `ERR_NSH_TEST_DISABLED`), resolves to "Saved" with events
    `press:save|state:loading|state:success|success:saved`, resets to "Save"
    with `state:idle`; sync press stays "Sync" (count 1, no loading event);
    sync throw enters error "Sync failed" + `error:sync-boom` then resets;
    rejected promise shows "Request failed" + `reject-error:rejected` then
    resets; publish shows "Publishing…" → "Publish failed" on destructive
    `#ce2d32ff` + `pub-error:publish-failed` → reset to primary `#09090bff`;
    upload uses success variant secondary `#ffffffff` + `up-success:uploaded`
    → reset; controlled live state switches labels/variants, refuses presses
    during loading, passes through presses in error while staying
    "Controlled error", becomes secondary "Controlled done", returns to
    "Controlled"; disabled press throws and never logs `press:disabled`;
  - dark tokens: primary `#fafafaff`, secondary `#171719ff`, destructive
    `#c6292eff`, secondary label `#fafafaff`.
- Screenshots: `docs/screenshots/stateful-button/light.png`, `dark.png`
  (760×190; idle/loading/success/error row, variant overrides and a sizes
  row).
- Demo: `gallery/src/demos/stateful-button.tsx` (Buttons card, async save +
  controlled state pills); gallery tests check `demo-stateful-save`.
