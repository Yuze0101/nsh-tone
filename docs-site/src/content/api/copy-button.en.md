---
title: Copy Button
description: "ToneCopyButton — Tone UI's copy button on nsh/base Button + NSH Clipboard: copies text, flips to a check / Copied label (or circle-x / Copy failed) for a timed span, keeps the reader name in sync, supports icon-only use and a custom clipboard writer."
order: 27
group: core
---

# Copy Button

`ToneCopyButton` wraps `ToneButton` (`nsh/base` `Button`) and calls NSH's
`Clipboard.writeText(text)` on press (bucket A):

- **Idle**: icon `copy` (or `icon` prop) and label "Copy" (or `label`). Default
  look is `ToneButton variant="secondary" size="md"`; `variant` / `size` pass
  through to `ToneButton` (6 variants, 8 sizes).
- **Copied**: after a successful write the leading icon turns to `check` (or
  `copiedIcon`) and the label to "Copied" (or `copiedLabel`) for `duration`
  ms (default 1600, positive finite numbers only; the timer restarts on a
  repeat press). The button stays the same `variant`/`size`.
- **Error**: when the writer resolves to `"failed"` or rejects, the icon is
  `circle-x`, the label is "Copy failed" (or `errorLabel`), and the same
  `duration` timer returns to idle. A `"written"` or `"requested"` result
  counts as success.
- **Pending**: while the write promise is open the button is `loading` on
  `ToneButton` (spinner, refuses presses, keeps the label and full opacity);
  `onPress` also ignores presses while pending or disabled.
- **Icon-only**: `label={null}` renders no visible text in every state; pair it
  with `size="icon"` / `"icon-sm"` / `"icon-lg"` and set `accessibilityLabel`
  (default reader name follows the state: "Copy" / "Copied" / "Copy failed").
- **Callbacks**: `onCopy(text)` after success, `onError(reason)` after a
  failure/rejection, `onStatusChange(status)` on every transition (`"idle"`,
  `"copied"`, `"error"`).

## Usage

```tsx
import { ToneCopyButton } from "nsh-tone";

<ToneCopyButton text="https://tone.example/docs" />
<ToneCopyButton text="npm install nsh-tone" label="Copy command" copiedLabel="Command copied" variant="ghost" size="sm" />
<ToneCopyButton text="token-123" label={null} size="icon" accessibilityLabel="Copy token" />
<ToneCopyButton
  text={link()}
  duration={2000}
  onCopy={(value) => toast({ title: "Link copied", description: value, kind: "success" })}
/>
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `text` | `Live<string>` | required | Text written to the clipboard; can be a live getter |
| `label` | `string \| null` | `"Copy"` | Visible idle label; `null` hides the label in all states |
| `copiedLabel` | `string` | `"Copied"` | Visible label and reader name after success |
| `errorLabel` | `string` | `"Copy failed"` | Visible label and reader name after failure |
| `icon` | `ToneIconName` | `"copy"` | Idle leading icon |
| `copiedIcon` | `ToneIconName` | `"check"` | Success leading icon |
| `variant` | `ToneButtonVariant` | `"secondary"` | Passed to `ToneButton` |
| `size` | `ToneButtonSize` | `"md"` | Passed to `ToneButton`; use `icon*` with `label={null}` |
| `duration` | `Live<number>` | `1600` | Milliseconds copied/error stays; non-positive/non-finite uses 1600 |
| `disabled` | `Live<boolean>` | `false` | Refuses presses, 45% opacity via `ToneButton` |
| `fullWidth` | `boolean` | `false` | Stretch to the row width |
| `writeText` | `(text) => ClipboardWrite \| void \| Promise<...>` | `Clipboard.writeText` | Writer override (custom clipboards/tests) |
| `onCopy` | `(text: string) => void` | — | Fired after a successful write |
| `onError` | `(reason: unknown) => void` | — | Fired on `"failed"` or a rejected write |
| `onStatusChange` | `(status: "idle" \| "copied" \| "error") => void` | — | Fired on each status transition |
| `accessibilityLabel` | `string \| null` | state label | Constant reader-name override |
| `accessibilityHint` | `string \| null` | — | Reader hint |
| `style` / `class` | style / class | — | Extra root style / classes |
| `testID` | `string` | — | Root button id |

## States and tokens

| State | Icon | Visible label | Reader name (no override) |
|---|---|---|---|
| idle | `icon ?? "copy"` | `label ?? "Copy"` (none when `label={null}`) | visible label or "Copy" |
| pending | spinner (ToneButton loading) | unchanged | current state name |
| copied | `copiedIcon ?? "check"` | `copiedLabel ?? "Copied"` | visible label or "Copied" |
| error | `circle-x` | `errorLabel ?? "Copy failed"` | visible label or "Copy failed" |

- All colour, borders, press scale, focus halo and disabled opacity come from
  `ToneButton`'s looks (theme tokens + finishes); no new colour literals or
  look module are needed. Light secondary is `#ffffffff` on border
  `#d4d4d8ff`; dark is `#171719ff` on `#3f3f44ff`.
- Timers are cleared before each new status and on unmount via `cleanup()`.

## Accessibility

- It is a regular `button` (`ToneButton`): keyboard activation, focus ring,
  disabled and busy (`loading` while pending) semantics.
- The accessible name follows the visible label (or the icon-only state name)
  so readers announce "Copied" / "Copy failed" when the button changes; a
  custom `accessibilityLabel` stays constant.
- Icon-only usage must provide `accessibilityLabel`; the default "Copy" is
  available when omitted.
- Clipboard writes go through `Clipboard.writeText` (NSH permission/capability
  rules apply); failures are surfaced visibly and via `onError` rather than
  failing silently.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/copy-button.test.tsx` — 2 NSH tests:
  - copy flow: default press writes `https://tone.example/docs` to the test
    clipboard (`app.clipboardItem()?.text`), label/name flips to "Copied",
    callbacks log `status:copied|copied:…` then `status:idle` after 250ms;
    custom ghost `Copy command` → `Command copied`; icon-only has no visible
    text, keeps `Copy token` name and copies `token-123`; disabled press
    throws `ERR_NSH_TEST_DISABLED` and leaves the clipboard; failed writer
    shows `Clipboard blocked` + `error:clipboard write failed` and resets;
    rejecting writer shows `Copy failed` + `reject:denied`; live `text`
    getter copies `first-value` then `second-value` after its signal changes;
  - theme toggle: secondary switches `#ffffffff`/`#d4d4d8ff` →
    `#171719ff`/`#3f3f44ff`, ghost label `#323236ff` → `#d4d4d8ff`, primary
    `#fafafaff` in dark and still copies.
- Screenshots: `docs/screenshots/copy-button/light.png`, `dark.png`
  (760×190; shot presses the default button first to show the `Copied` state
  alongside variants/sizes).
- Demo: `gallery/src/demos/copy-button.tsx` (Buttons card); gallery tests check
  `demo-copy-default`.
