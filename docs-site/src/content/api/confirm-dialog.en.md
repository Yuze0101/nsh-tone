---
title: Confirm Dialog
description: "ToneConfirmDialog — Tone UI's confirmation alertdialog on nsh/base Dialog role=\"alertdialog\" + looks/confirm-dialog.ts: 360/440/560pt paper card, danger icon tile, destructive styling, Cancel/Confirm footer, loading/disabled gating, controlled or internal state, Escape cancel, backdrop/swipe off by default and alertdialog semantics."
order: 43
group: core
---

# Confirm Dialog

`ToneConfirmDialog` builds a confirmation alert on `nsh/base` `Dialog` (always
`role="alertdialog"`): the paper card reuses `dialogCard` / `dialogTitleStyle` /
`dialogTextStyle` / `backdropStyle` from `looks/overlay.ts`, and the header
icon tile, copy column and footer come from `confirmDialogLook` in
`looks/confirm-dialog.ts`. Tone adds:

- **Card and scrim**: the same paper as `ToneDialog` (`tone-bg-popover`
  surface, 1px `tone-border` edge, 16pt `radii.lg` continuous corners,
  `tone-card-p` padding, `gapField` gap, `shadowLg` large matte shadow);
  widths `sm 360` (default) / `md 440` / `lg 560` with `maxWidth: 100%` on
  narrow screens; centered with `margin: "auto"` / `maxWidth: "90%"` over the
  `tone-scrim` backdrop.
- **Alertdialog without a close button**: no header X; the reader role is
  always `"alertdialog"`, named `title` and described by `description` by
  default (`accessibilityLabel` / `accessibilityDescription` override). All
  actions live in the footer Cancel / Confirm pair so a destructive choice
  cannot be dismissed by a stray corner press.
- **Danger icon tile**: `destructive` shows a 36×36 tile by default
  (`radii.md` 10pt corners, 1px edge): light `tone-danger-soft` `#fdf1f2ff` /
  `tone-danger-border` `#f4d1d2ff`, dark `#cf2e3329` / `#e5484d57`, with an
  18pt `triangle-alert` in `tone-danger-ink`. `icon` selects any other
  `ToneIconName` (such as `trash` or `circle-alert`) or `null` hides the tile;
  a non-destructive dialog given an explicit `icon` gets the neutral tile
  (`tone-bg-subtle` `#fafafaff` + `tone-border` `#e8e8ebff` +
  `tone-ink-muted`). The tile sits 12pt before the title/description column;
  title is 17pt/600 in `tone-ink` (−0.015em tracking), description 13pt in
  `tone-ink-secondary` at body leading (measured 21.06pt). Optional
  `children` render between header and footer as a detail block (style custom
  content with token colors such as `tone-ink-secondary`).
- **Footer actions**: `Cancel` (`cancelVariant` default `ghost`,
  `cancelLabel` default `"Cancel"`, hidden by `showCancel={false}`) on the
  left and `Confirm` (`confirmLabel` default `"Confirm"`, `destructive` gives
  `variant="destructive"` else `primary`, overridable via `confirmVariant`)
  on the right; trailing aligned with `gap: 8` and `flexWrap: "wrap"`. Measured
  28pt on desktop and 32pt on touch (`size="sm"` ToneButton). Opening focuses
  the first control — **Cancel** by default (the safe choice), or Confirm when
  Cancel is hidden.
- **Confirmation gating**: `loading` puts the Confirm button in ToneButton's
  loading state (`busy: true`, `disabled: true`, spinner, refuses presses);
  `disabled` disables Confirm only (`busy: false`). Neither calls `onConfirm`
  nor closes the dialog; Cancel remains available. This lets an app keep the
  dialog open during an async submit until it closes it.
- **Safe defaults**: `closeOnEscape` defaults to `true` (Escape / Android back
  = cancel), while `closeOnBackdropPress` and `closeOnSwipe` default to
  **`false`** so a destructive confirmation is not skipped by a stray backdrop
  tap or swipe; each can be opted in. Even when a `closeOn*` flag refuses a
  dismissal, the base still reports the attempt through `onCancel` without
  calling `onOpenChange`, and the dialog stays open.
- **Callback semantics**:
  - Cancel button: calls `onCancel()`, closes the uncontrolled dialog and
    calls `onOpenChange({ open: false, reason: "cancel" })`.
  - Confirm button (not loading/disabled): calls `onConfirm()`, closes the
    uncontrolled dialog and calls `onOpenChange({ open: false, reason:
    "confirm" })`; controlled apps close `open` from here.
  - Base dismiss requests (Escape/back → `"cancel"`, backdrop →
    `"backdropPress"`, swipe → `"swipe"`): first report an attempt via
    `onCancel()`; when allowed to close, the uncontrolled dialog closes and
    forwards the same `onOpenChange` (`ToneConfirmDialogReason =
    DialogChangeReason | "confirm"`).
  - Controlled `open` is owned by the app; `defaultOpen` seeds the
    uncontrolled state.

## Usage

```tsx
import { signal } from "nsh";
import { ToneButton, ToneConfirmDialog } from "nsh-tone";

const open = signal(false);
const deleting = signal(false);
const status = signal("Idle");

<ToneButton label="Delete workspace" variant="destructive" onPress={() => open.set(true)} />
<ToneConfirmDialog
  open={open()}
  destructive
  title="Delete workspace?"
  description="This action cannot be undone. All boards and files will be removed."
  confirmLabel="Delete forever"
  loading={deleting()}
  onCancel={() => status.set("Kept workspace")}
  onConfirm={() => status.set("Deleted workspace")}
  onOpenChange={(e) => open.set(e.open)}
>
  <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>
    “Design tokens” and 24 files will be permanently removed.
  </Text>
</ToneConfirmDialog>;

// Neutral confirmation: primary button + custom icon
<ToneConfirmDialog
  open={archive()}
  icon="circle-alert"
  title="Archive project?"
  description="You can restore it from the archive."
  confirmLabel="Archive"
  onConfirm={archiveProject}
  onOpenChange={(e) => archive.set(e.open)}
>
  <Text>12 files and 3 boards will be archived.</Text>
</ToneConfirmDialog>;
```

### Uncontrolled with details

```tsx
<ToneConfirmDialog
  defaultOpen
  showCancel={false}
  closeOnBackdropPress
  size="md"
  title="Continue?"
  description="Some settings will reset to defaults."
  confirmLabel="Continue"
/>
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Controlled visibility; without it the dialog owns its state (closed unless `defaultOpen`). |
| `defaultOpen` | `boolean` | `false` | Open at first while uncontrolled. |
| `title` | `string` | required | Dialog title; also the accessible name unless `accessibilityLabel` is set. |
| `description` | `string` | — | Supporting message; also the accessible description unless `accessibilityDescription` is set. |
| `children` | `JSX.Element` | — | Optional detail block between header and footer (style custom content with tokens). |
| `confirmLabel` | `string` | `"Confirm"` | Confirm button label. |
| `cancelLabel` | `string` | `"Cancel"` | Cancel button label. |
| `destructive` | `boolean` | `false` | Danger confirmation: destructive confirm variant and the danger icon tile by default. |
| `confirmVariant` | `ToneButtonVariant` | `destructive` / `primary` | Override the confirm button variant. |
| `cancelVariant` | `ToneButtonVariant` | `"ghost"` | Cancel button variant. |
| `showCancel` | `boolean` | `true` | Show the Cancel button. |
| `icon` | `ToneIconName \| null` | destructive → `"triangle-alert"`, else `null` | Lucide icon in the tile; `null` hides the tile. |
| `loading` | `boolean` | `false` | Confirm shows the loading state (busy, disabled, refuses presses); dialog stays open. |
| `disabled` | `boolean` | `false` | Disable Confirm without the busy state. |
| `size` | `"sm" \| "md" \| "lg"` | `"sm"` | Card width 360 / 440 / 560pt. |
| `closeOnEscape` | `boolean` | `true` | Escape / Android back requests cancel. |
| `closeOnBackdropPress` | `boolean` | `false` | A backdrop press requests cancel. |
| `closeOnSwipe` | `boolean` | `false` | A swipe down requests cancel. |
| `autoFocus` | `boolean` | `true` | Focus the first control (Cancel by default) on open. |
| `animation` | `"slide" \| "fade" \| "none"` | `"fade"` | Entrance/exit motion. |
| `presentation` | `"fullScreen" \| "pageSheet" \| "formSheet"` | — | iOS sheet presentation (ignored on desktop/web). |
| `onOpen` / `onClose` | `() => void` | — | After appearing / after going away. |
| `onCancel` | `() => void` | — | Cancel button, Escape, back, or a close attempt refused by `closeOn*`. |
| `onConfirm` | `() => void` | — | Confirm pressed while enabled (not loading/disabled). |
| `onOpenChange` | `(e: { open: boolean; reason: DialogChangeReason \| "confirm" }) => void` | — | Close request or confirmation; sync `open` when controlled. |
| `accessibilityLabel` | `string` | `title` | Override the accessible name. |
| `accessibilityDescription` | `string` | `description` | Override the accessible description. |
| `testID` | `string` | — | Dialog root id; card `${testID}-card`, header `-header`, icon `-icon`, copy column `-copy`, title `-title`, description `-description`, details `-body`, footer `-footer`, cancel `-cancel`, confirm `-confirm`. |
| `backdropTestID` | `string` | — | Backdrop id for tests (pressing the backdrop edge). |
| `style` / `class` | `Live<ViewStyle>` / `string` | — | Extra card style (over `dialogCard`) / card class. |
| `overlayStyle` / `backdropStyle` | `ViewStyle` | — | Extra style on the centering popup view / `tone-scrim` backdrop. |

Exports: `ToneConfirmDialog` (also default), `ToneConfirmDialogProps`,
`ToneConfirmDialogSize`, `ToneConfirmDialogReason`. Look:
`confirmDialogLook` in `looks/confirm-dialog.ts` (`headerStyle`,
`iconTileStyle`, `iconTint`, `copyStyle`, `footerStyle`, `bodyStyle`),
exported from `nsh-tone`.

## States & tokens (measured)

| Part | Light | Dark |
| --- | --- | --- |
| Card | bg `#ffffffff` / edge `#e8e8ebff` / radius 16 | bg `#1d1d20ff` / edge `#262629ff` / radius 16 |
| Title | `#09090bff` 17pt / 600 | `#fafafaff` 17pt / 600 |
| Description | `#323236ff` 13pt / line-height 21.06 | `#d4d4d8ff` 13pt |
| Danger icon tile | bg `#fdf1f2ff` / edge `#f4d1d2ff` / radius 10 | bg `#cf2e3329` / edge `#e5484d57` |
| Neutral icon tile | bg `#fafafaff` / edge `#e8e8ebff` | same tokens' dark values |
| Confirm primary | `#09090bff` | `#fafafaff` |
| Confirm destructive | `#ce2d32ff` | `#c6292eff` |
| Cancel ghost | transparent, 3-layer focus ring when focused | transparent, same ring |

Measured layout (900×900, Linux desktop): the `sm` card is 360×130 centered
at x=270 y=385; padding is 21pt (inner x/y = card + 21); the danger tile is
36×36 at (291,406); title x=339 (tile + 12pt), title y=407, description y=433
(42pt for two lines); footer x=291 y=466 width 318 height 28, Cancel and
Confirm both 28pt tall with an 8pt gap, Confirm's right edge = card right −
21. A neutral card with details is 360×158 (details at y=451, height 16),
footer y=480. `md` is 440 wide (x=230); `lg` is 560 wide (x=170, 160 tall
with details 518 wide). On touch platforms buttons are 32pt (shot 760×440
card 360×198).

## Accessibility & keyboard

- The dialog is always `role="alertdialog"`, named
  `accessibilityLabel ?? title`, described
  `accessibilityDescription ?? description`. No header close button is
  rendered: the reader tree holds only Cancel / Confirm buttons (Confirm only
  when `showCancel={false}`).
- The base moves focus into the dialog and traps it, returning focus to the
  trigger on close; `autoFocus` focuses Cancel first (measured 3-layer focus
  ring on Cancel), keeping destructive confirmations from defaulting to the
  dangerous action.
- Escape and Android back request cancel by default; with
  `closeOnEscape={false}` only the `onCancel` attempt fires and the dialog
  stays open. Backdrop press and swipe do not close by default; opt-in closes
  them with `backdropPress` / `swipe` and calls `onCancel`.
- With `loading`, Confirm reports `disabled: true`, `busy: true` and refuses
  presses (test press throws `ERR_NSH_TEST_DISABLED`); `disabled` reports
  `disabled: true`, `busy: false`; Cancel stays available.
- Footer order is Cancel → Confirm with labels from `cancelLabel` /
  `confirmLabel`; Tab loops inside the dialog and Enter/Space activation
  comes from the base `Button`.

## Audit & verification

- Component tests: `tests/components/confirm-dialog.test.tsx` **5/5**
  (fixture `tests/components/entries/confirm-dialog.tsx`, light 900×900,
  Linux platform; 8 fixtures):
  1. Uncontrolled destructive alertdialog: `role:alertdialog[Delete note?]`
     name/description/buttons, no Close; 360×130 card coordinates, 16pt
     corners, paper tokens, shadow; 36×36 icon tile position and danger tokens;
     17pt/600 title and 13pt description colors; 28pt trailing footer,
     Confirm `#ce2d32ff`, Cancel auto-focused with 3-layer ring; default
     backdrop attempt logs only `default:cancel` and stays open, Cancel closes
     and logs `cancel|open:false:cancel`.
  2. Controlled neutral / no-cancel / loading / disabled: Archive has no
     icon, details body (360×158, body height 16), primary `#09090bff`; Cancel
     → `cancel|open:false:cancel`, reopen Confirm →
     `confirm|open:false:confirm`; no-cancel variant has only Continue and a
     neutral tile `#fafafaff`/`#e8e8ebff`; loading Confirm is `disabled` +
     `busy`, press throws `ERR_NSH_TEST_DISABLED`, log unchanged, Cancel
     closes; disabled Confirm is `disabled` with `busy:false`, press refused,
     Cancel closes.
  3. Dismissal paths and sizes: `md` 440 with backdrop opt-in →
     `cancel|open:false:backdropPress`; reopen Escape →
     `cancel|open:false:cancel`; `closeOnEscape={false}` logs only
     `escape:cancel` and stays open, then Cancel closes; `lg` 560 with
     details, danger tile and `#ce2d32ff` confirm closes on default Escape.
  4. Dark initial: card `#1d1d20ff`/`#262629ff`, title `#fafafaff`,
     description `#d4d4d8ff`, icon tile `#cf2e3329`/`#e5484d57`, destructive
     confirm `#c6292eff`; Cancel closes.
  5. Uncontrolled Confirm closes and logs `default:confirm|open:false:confirm`;
     after toggling to dark, Archive opens with live dark card/title/
     description/primary tokens (`#1d1d20ff`/`#fafafaff`/`#d4d4d8ff`/
     `#fafafaff`).
- Gallery: `gallery/src/demos/confirm-dialog.tsx` sits in the **Overlays &
  Menus card** between DialogDemo and SheetDemo: a preview card with status
  line `demo-confirm-status` and two triggers — Archive project (neutral with
  details) and Delete workspace (destructive). Cancelling archive shows
  `Archive cancelled`; confirming delete shows `Workspace deleted`.
  `gallery/App.test.tsx` **3/3** passes (the interaction test covers both
  flows). Gallery headless height 5560→**5720**, web screenshot
  1100×5260→**1100×5420**; light/dark recaptured and the footer checked
  unclipped.
- Screenshots: `docs/screenshots/confirm-dialog/{light,dark}.png` (760×440):
  the destructive dialog open over the preview card (header, two trigger
  buttons and status line dimmed behind the scrim): 360×198 touch-sized card,
  danger tile, wrapped title/description, detail copy, Cancel with its
  auto-focus ring and the red Delete forever action; both schemes reviewed by
  eye.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` **171 files, 0
  violations** (0 MUST · 0 SHOULD); no color literals in
  `looks/confirm-dialog.ts`, UI, demo or shot. Full harness
  `node scripts/run-tests.ts` reports **ALL PASS 17/17**.
