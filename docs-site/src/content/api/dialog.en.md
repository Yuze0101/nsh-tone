---
title: Dialog
description: ToneDialog — Tone UI's modal dialog on nsh/base Dialog with a centered paper card, scrim backdrop, title/description/body/footer slots, ghost close button, controlled/uncontrolled open state, Escape/backdrop/back cancellation, alertdialog and accessibility semantics.
order: 10
group: core
---

# Dialog

`ToneDialog` wraps `nsh/base` `Dialog` (modal layer, focus trap and return,
Escape/Android back/backdrop press/swipe cancel, `role="dialog"` and
`"alertdialog"`, reader name and description) in Tone's modal card:

- **Card**: `dialogCard` (`tone-bg-popover` paper, 1px `tone-border` edge,
  `radius-lg` 16pt corners, `tone-card-p` padding, `gapField` gap,
  `shadowLg` large matte shadow), width `sm 360 / md 440 / lg 560`, with
  `maxWidth: 100%` to shrink on narrow screens.
- **Centering and scrim**: the base dialog's popup view is centered in the
  modal layer with `margin: "auto"` (outer `maxWidth: "90%"`); the backdrop is
  `tone-scrim` (`backdropStyle` appends) and closes on press.
- **Header**: `title` (`dialogTitleStyle`: `text-lg` semibold, `tone-ink`,
  −0.015em tracking) + `description` (`dialogTextStyle`: `text-sm`,
  `tone-ink-secondary`, body leading), with a `ToneButton` ghost `icon-sm`
  close button on the trailing edge (`x` icon, reader name `Close` by default,
  `showClose` hides it).
- **Body and footer**: `children` is the content area (form controls, copy);
  `footer` renders a trailing-aligned row (`gap: 8`, typically a ghost Cancel
  plus a primary or destructive action).

## Usage

```tsx
import { signal } from "nsh";
import { ToneButton, ToneDialog, ToneInput } from "nsh-tone";

const edit = signal(false);
<ToneButton label="Edit profile" onPress={() => edit.set(true)} />
<ToneDialog
  open={edit()}
  title="Edit profile"
  description="Make changes to your profile here."
  onOpenChange={(e) => edit.set(e.open)}
  footer={
    <>
      <ToneButton variant="ghost" label="Cancel" onPress={() => edit.set(false)} />
      <ToneButton label="Save" onPress={() => edit.set(false)} />
    </>
  }
>
  <ToneInput label="Name" defaultValue="Ada Lovelace" />
</ToneDialog>

// Confirmation alertdialog
<ToneDialog
  role="alertdialog"
  size="sm"
  showClose={false}
  open={confirm()}
  title="Delete note?"
  description="This action cannot be undone."
  onOpenChange={(e) => confirm.set(e.open)}
  footer={
    <>
      <ToneButton variant="ghost" label="Cancel" onPress={() => confirm.set(false)} />
      <ToneButton variant="destructive" label="Delete" onPress={remove} />
    </>
  }
>
  <Text>“Design tokens” will be permanently removed.</Text>
</ToneDialog>
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `open` | `boolean` | — | Controlled visibility; without it the dialog owns state (starts closed unless `defaultOpen`) |
| `defaultOpen` | `boolean` | `false` | Uncontrolled initial open |
| `title` | `string` | — | Header title; also the dialog's reader name unless `accessibilityLabel` is set |
| `description` | `string` | — | Copy under the title; also the reader description unless overridden |
| `children` | `JSX.Element` | — | Body between the header and footer |
| `footer` | `JSX.Element` | — | Footer content (trailing-aligned row, `gap: 8`) |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Card widths 360 / 440 / 560pt |
| `role` | `"dialog" \| "alertdialog"` | `"dialog"` | Reader role; use `alertdialog` for confirmations or urgent messages |
| `showClose` | `boolean` | `true` | Show the header close button |
| `closeLabel` | `string` | `"Close"` | Reader name of the close button |
| `closeOnEscape` | `boolean` | `true` | Escape / Android back closes it (`onCancel` still fires either way) |
| `closeOnBackdropPress` | `boolean` | `true` | Backdrop press closes it (`onCancel` still fires either way) |
| `closeOnSwipe` | `boolean` | `true` | Swipe down on iOS / phone browsers closes it |
| `autoFocus` | `boolean` | `true` | Focus enters the first control on open |
| `animation` | `"slide" \| "fade" \| "none"` | `"fade"` | Entrance and exit motion |
| `presentation` | `"fullScreen" \| "pageSheet" \| "formSheet"` | — | iOS sheet form (ignored on desktop/web) |
| `onOpen` / `onClose` | `() => void` | — | Finished appearing / went away |
| `onCancel` | `() => void` | — | The user tried to dismiss (Escape, back, backdrop, swipe), allowed or not |
| `onOpenChange` | `(e: { open: boolean; reason: "cancel" \| "backdropPress" \| "swipe" }) => void` | — | Close request or close button; sync `open` when controlled (close button reports `"cancel"`) |
| `accessibilityLabel` / `accessibilityDescription` | `string` | `title` / `description` | Reader name and description |
| `testID` | `string` | — | Dialog root id; card `${testID}-card`, title `${testID}-title`, description `${testID}-description`, close `${testID}-close`, footer `${testID}-footer` |
| `backdropTestID` | `string` | — | Backdrop id (for pressing its edge in tests) |
| `style` / `class` | style / class | — | Extra card style over `dialogCard` / card classes |
| `overlayStyle` | `ViewStyle` | — | Extra style for the base dialog popup view that centers the card |
| `backdropStyle` | `ViewStyle` | — | Extra style over the `tone-scrim` backdrop |

## States and tokens

| Part | Tokens / styles |
|---|---|
| Card | `tone-bg-popover`, 1px `tone-border`, `radius-lg` (16pt), `tone-card-p`, `gapField`, `elevation.shadowLg` |
| Backdrop | `tone-scrim` (light `rgba(9, 9, 11, 0.24)` / matching dark value) |
| Title | `dialogTitleStyle`: `text-lg` × 600, `tone-ink`, −0.015em tracking |
| Description | `dialogTextStyle`: `text-sm`, `tone-ink-secondary`, `leadingBody` |
| Close button | `ToneButton` `variant="ghost"` `size="icon-sm"` (`x` icon, 44pt touch target from the look) |
| Footer | Row, `justify-content: flex-end`, `gap: 8`; caller picks `ghost` / `primary` / `destructive` buttons |

- Widths `sm/md/lg` are 360/440/560pt with `maxWidth: "100%"` against the
  popup view (`maxWidth: "90%"`).
- The card style is evaluated inside JSX, so a theme switch (light/dark,
  canvas, accent) recolours it immediately.

## Accessibility

- The base `Dialog` provides modal semantics: `role="dialog"` (or
  `"alertdialog"`), `accessibilityLabel` defaulting to `title`, and
  `accessibilityDescription` defaulting to `description`; focus enters on open
  (`autoFocus` default true), returns to the trigger on close, and Tab wraps
  inside the dialog.
- Escape, Android back, backdrop press and swipe all call `onCancel` first and,
  when the matching `closeOn*` flag allows, report
  `onOpenChange({ open: false, reason })`.
- The close button is its own `button` (named `Close` by default); with
  `showClose={false}` a confirmation can still close through its footer
  buttons, `closeOnEscape` and `closeOnBackdropPress`.
- Title and description match the reader name and description so nothing is
  announced twice.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts` (scans `src/ui` / `src/looks`).
- Component tests: `tests/components/dialog.test.tsx` — 4 NSH tests:
  - light uncontrolled `defaultOpen`: `role:dialog[Welcome]`, description, body and
    footer, `Close` button; card `#ffffffff` fill / `#e8e8ebff` edge / radius 16, width
    440; closing reports `default false cancel`;
  - controlled interactions: open Edit profile (title/description/body/footer, width
    440), Cancel closes; reopen and Escape fires `onCancel` plus `onOpenChange` reason
    `cancel`; alertdialog `Delete note?` (description, no close button, width 360,
    `Delete permanently?` body) cancels on backdrop-edge press with reason
    `backdropPress`, and Delete closes and reports; Wide dialog width 560 with
    `closeOnEscape={false}` refuses Escape (still counts `onCancel`) and closes via the
    close button;
  - dark: card `#1d1d20ff`, edge `#262629ff`, title `#fafafaff`;
  - theme switch: mounted in light, close, toggle dark, open controlled dialog and read
    the dark card and title again.
- Screenshots: `docs/screenshots/dialog/light.png`, `dark.png` (760×560).
- Demo: `gallery/src/demos/dialog.tsx` (Overlays & Menus section; buttons open Edit
  profile and the Delete note confirmation).
