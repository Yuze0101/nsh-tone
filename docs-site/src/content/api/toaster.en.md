---
title: Toaster
description: ToneToaster — Tone UI's toast notifications on nsh/base ToastManager/ToastStack/Toast with imperative toast/updateToast/dismissToast, kind icons and tints, action and close buttons, auto-dismiss, Escape/swipe dismissal, pause while expanded, pointer/touch placement and accessibility roles.
order: 17
group: feedback
---

# Toaster

`ToneToaster` is Tone UI's toast system on `nsh/base`'s headless `ToastManager`,
`ToastStack` and `Toast`: mount one `<ToneToaster />` at the app root and show
toasts from anywhere with `toast(...)`:

- **Lifecycle**: `ToastManager` moves each toast through `starting` →
  `present` → `ending` (Sonner motion: 400ms enter, 200ms exit); the timeout
  counts down only while present and not paused; a 50ms timer advances the
  lifecycle while any toast is mounted and stops when the queue is empty.
- **Look**: `toastLook` paper card (`tone-bg-popover`, 1px `tone-border`,
  `radii.lg` 16pt, `toastLook` popover shadow, `padding: 12 × 14`, `gap: 12`),
  a fixed 18pt kind icon (`toastIconBoxStyle`, tinted by `toastKindTint`),
  `toastTitle` (`text.sm`, 600, `tone-ink`) with optional `toastText` (xs,
  `tone-ink-muted`, tabular numerals), an inline link `ToneButton` (`sm`) for
  the action and a ghost `ToneButton` (`icon-sm`, `x`) to dismiss.
- **Kinds**: `neutral` (bell, `tone-ink-muted`), `success` (circle-check,
  `tone-success-ink`), `warning` (triangle-alert, `tone-warning`), `danger`
  (circle-x, `tone-danger`), `info` (info, `tone-info-ink`), `loading`
  (refresh-cw spinning 360°, `tone-ink-muted`); `icon` can override the glyph.
- **Placement**: an `Overlay` with `pointerEvents: "box-none"` places the
  stack 16pt inside the safe area (pointer: bottom-right cards 340 wide;
  touch: full width up to 480 above the bottom safe area) or any explicit
  `placement` anchor; cards enter from `opacity-0 translate-y-4` and exit to
  `opacity-0 scale-95` over 200ms.
- **Interaction**: swipe right (pointer) or down (touch) past 50pt, Escape
  closes the newest (`closeOnEscape`, default true; `onCancel`), the pointer
  or a finger expands the stack into a list and pauses timeouts while open.
  Base `Toast` provides swipe/gesture and the `alert`/`status` roles.

## Usage

```tsx
import { ToneToaster, toast, updateToast, dismissToast } from "nsh-tone";

// Once, near the root:
<ToneToaster testID="toaster" />

toast({
  id: "saved",
  title: "Saved",
  description: "Theme changes applied live.",
  kind: "success",
  action: { label: "Undo", onPress: undo },
});

toast({ id: "upload", title: "Upload failed", description: "Check your connection.", kind: "danger" });

updateToast("upload", { title: "Retrying…", kind: "loading" });
dismissToast("saved");
dismissToast(); // close everything
```

## `toast(options) => id`

| Option | Type | Default | Notes |
|---|---|---|---|
| `id` | `string` | generated `tone-toast-N` | Showing another with the same id replaces it |
| `title` | `string` | required | Primary line |
| `description` | `string` | — | Secondary line |
| `kind` | `"neutral" \| "success" \| "warning" \| "danger" \| "info" \| "loading"` | `"neutral"` | Icon and tint |
| `icon` | `ToneIconName` | kind's icon | Overrides the glyph |
| `duration` | `number` | `5000` | Present time in ms; `Infinity` stays until dismissed |
| `action` | `{ label, onPress?, keepsOpen? }` | — | Inline link button; dismisses after `onPress` unless `keepsOpen` |
| `dismissible` | `boolean` | `true` | Shows the ghost close button |
| `dismissLabel` | `string` | `"Dismiss notification"` | Reader label of the close button |
| `role` | `"alert" \| "status"` | `alert` for danger/warning, else `status` | Reader role |
| `onDismiss` | `() => void` | — | Called once the toast has fully left |

- `updateToast(id, patch)` changes title, description, kind, icon, action,
  dismissible, dismissLabel, role or onDismiss in place (returns `false` for
  an unknown id); `duration` is fixed when the toast is pushed.
- `dismissToast(id?)` begins closing one toast, or every toast when omitted;
  `dismissAllToasts()` is the no-argument alias.
- At most 3 toasts show at once; the newest is nearest the stack edge, older
  collapsed layers sit `collapsedPeek` behind and scale down by `0.05` each.

## `ToneToaster` props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `placement` | `ToneToastPlacement` | `bottomRight` (pointer) / `bottomCenter` (touch) | Stack anchor; newest nearest it |
| `closeOnEscape` | `boolean` | `true` | Escape dismisses the newest showing toast |
| `width` | `number` | `340` | Card width on desktop (touch fills up to 480) |
| `offset` | `number` | `16` | Margin from the viewport edge / safe area |
| `style` | `Live<ViewStyle>` | — | Extra stack style |
| `testID` | `string` | — | Root overlay id; toasts `${testID ?? "tone-toaster"}-toast-${id}`, action `-action`, close `-close`, icon `-icon` |

## States and tokens

| Part | Tokens / styles |
|---|---|
| Card | `tone-bg-popover`, 1px `tone-border`, `radii.lg` 16, `elevation.shadowPopover`, `paddingVertical: 12`, `paddingHorizontal: 14`, `gap: 12` |
| Title / description | `tone-ink` 600 `text.sm` / `tone-ink-muted` `text.xs` |
| Kind icons | neutral/loading `tone-ink-muted`, success `tone-success-ink`, warning `tone-warning`, danger `tone-danger`, info `tone-info-ink` |
| Action / close | `ToneButton` link `sm` / ghost `icon-sm` |
| Enter / exit | 200ms classes: `opacity-0 translate-y-4` → visible → `opacity-0 scale-95`; swipe `transition-none` |
| Stack | desktop 340 wide; touch full width up to 480; edge offset 16 + safe area |

- All card styles, tints and text styles are evaluated inside JSX, so a theme
  switch recolours open toasts immediately.

## Accessibility

- Each toast is a `role` region: `alert` for danger/warning (default), `status`
  for advisory messages; its `accessibilityLabel` is `title` and optional
  `description` joined with `". "`.
- Action and close buttons are real `ToneButton`s (reader labels; the close
  button defaults to "Dismiss notification" and can be hidden with
  `dismissible: false`).
- Escape dismisses the newest active toast while the stack holds any; the back
  button is not captured (base behaviour). Swiping in the configured direction
  past 50pt dismisses; before the threshold it springs back.
- The loading glyph spins (`animate-spin`) unless `reduceMotion()` is on;
  enter/exit durations are CSS transitions the platform shortens.

## Audit and verification

- Color-literal guard: `node --test tests/look-guard.test.ts`.
- Component tests: `tests/components/toaster.test.tsx` — 3 NSH tests (desktop `platform: "linux"`):
  - success toast: card `#ffffffff`, border `#e8e8ebff`, corners `[16,16,16,16]`,
    width 340, 18pt icon box, title `#09090bff` 600, description `#505056ff`,
    `role:status[Saved. Theme changes applied live.]`; pressing the Undo action
    logs `Action: Undo saved`, the toast leaves and logs `Dismissed: saved`;
    danger toast reports `role:alert[Upload failed. Check your connection.]` and
    its ghost close button dismisses it; a non-dismissible loading toast has no
    close button and `dismissAllToasts()` clears it;
  - update + theme: `updateToast` swaps title/description and removes the old
    title; switching to dark gives card `#1d1d20ff`, border `#262629ff`, title
    `#fafafaff`, description `#b4b4baff`;
  - auto-dismiss + Escape: a 300ms toast leaves and reports dismissal; Escape
    dismisses a lingering info toast.
- Screenshots: `docs/screenshots/toaster/light.png`, `dark.png` (760×300;
  danger + success-with-action expanded under the pointer).
- Demo: `gallery/src/demos/toaster.tsx` (Overlays & Menus section) with a
  `gallery/App.test.tsx` interaction that shows and closes a toast.
