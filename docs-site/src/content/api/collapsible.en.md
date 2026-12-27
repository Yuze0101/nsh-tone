---
title: Collapsible
description: "ToneCollapsible — Tone UI's single disclosure section on nsh/base Collapsible + Button + looks/collapsible.ts: a full-width Tone trigger row (14pt/500 ink label, py 10 / touch min-height 44, 10pt corners, hover/pressed fills, double-ring focus, 45% disabled), an optional 14pt turning chevron at start or end, and a spring-revealed panel (4pt top / 10pt bottom / matching horizontal inset), with plain and bordered (1px border + 16pt corners + surface paper) variants, controlled/uncontrolled open and disabled."
order: 50
group: core
---

# Collapsible

`ToneCollapsible` is Tone's single disclosure section: a full-width trigger
button (Tone 14pt/500 `tone-ink` label, optional 14pt `chevron-down`, hover
and pressed fills, double-ring focus, 45% disabled) flips a controlled or
internal open state and the panel expands below it with Tone padding. It
wraps `nsh/base` `Collapsible` (native spring height reveal, content kept
across openings) and the base `Button` (role, keyboard activation,
disabled/expanded semantics and press feedback); visuals come from
`collapsibleLook` and `collapsibleChevronStyle` in `looks/collapsible.ts`.

- **Trigger row**: a full-width `Button` (`role="button"`, `expanded`
  follows `open`) with `width: "100%"`, `gap: 8`,
  `justifyContent: "space-between"`, vertical padding `rowPy` (10pt default),
  horizontal padding **10pt** plain / **14pt** bordered, `radii.md`
  **10pt** corners, transparent background and a background transition
  (`micro` motion). Hover `tone-bg-hover`, pressed `tone-bg-active`, keyboard
  focus `focusRing()` double ring, disabled `opacity: 0.45` (no hover/active
  fill while disabled); on touch without a pointer `minHeight: 44pt`.
- **Label and trigger content**: `trigger` may be a string (rendered with
  `collapsibleLook().labelStyle`: `tone-text-caption` 14pt, 500,
  `tone-ink`) or any JSX node (the caller styles its text; the body wrapper
  is `flexGrow: 1`, `flexShrink: 1`, `minWidth: 0` and takes the space
  between the chevrons).
- **Chevron**: shown by default (`showChevron` defaults `true`): a 14×14pt
  box holding `ToneIcon name="chevron-down"` at 14pt, tinted
  `tone-ink-muted` (`tone-ink-disabled` when disabled).
  `chevronSide="start"` puts it before the label; the default `"end"` puts
  it after. Open rotates the box to `rotate(180deg)`, closed to
  `rotate(0deg)`, with a 200ms transform transition (honours the
  reduced/instant motion axes). `showChevron={false}` hides it.
- **Panel**: the inner wrapper uses `collapsibleLook().contentStyle` —
  `paddingTop: 4`, `paddingBottom: 10` and the same horizontal inset as the
  trigger (10 plain / 14 bordered). The base `Collapsible`'s `reveal` is on
  by default: the panel height springs from 0 to the content height and back
  on a native critically damped spring (~180ms response) while following
  content moves with it. While closed the content stays mounted (inputs,
  scroll positions and other state survive across openings), the region is
  hidden from screen readers and ignores pointers, and the content leaves
  the tree once the closing spring settles; under reduced motion it opens
  and closes immediately. `reveal={false}` makes it appear/leave at once.
- **Layout variants**: `variant="plain"` (default, no frame);
  `variant="bordered"` wraps the root in a paper card: `radii.lg` **16pt**
  corners, a 1px `tone-border` edge and `tone-bg-surface` (light
  `#ffffffff`, dark `#171719ff`), with 14pt insets inside both trigger and
  content. `style` is added over the root style and `class` is appended to
  the root class.
- **State and events**: a controlled `open` wins; without it an internal
  `signal` starts from `defaultOpen` (default `false`). Pressing the trigger
  (or Space/Return) flips the state: disabled ignores it; in controlled
  mode only `onOpenChange(next)` fires (the parent updates `open`), while in
  uncontrolled mode the internal state updates first and then
  `onOpenChange(next)` fires, as `(open: boolean) => void` (no event
  object). `disabled` disables the trigger button, reports it as disabled
  and refuses presses (`ERR_NSH_TEST_DISABLED`); already-open content stays
  shown.
- **Differences from Tone**: the trigger uses the base `Button` directly
  (Tone uses a Base UI Trigger); there are no data-state attributes beyond
  `onOpenChange`; the open/close motion uses NSH's native spring reveal
  (Tone uses a CSS `grid-template-rows` 220ms / 120ms exit transition); the
  chevron rotation is a 200ms transition rather than a snappy spring; `ref`
  and `className` are not exposed (use `class`); extra props are `reveal`,
  `accessibilityLabel`, `testID`, `style` and `class` (Tone's
  `trigger`/`children` are ReactNode; here a string or `JSX.Element`).
  Accessibility and keyboard behavior come from the base `Button` and
  `Collapsible` (see below).

## Usage

```tsx
import { signal, Text } from "nsh";
import { ToneButton, ToneCollapsible } from "nsh-tone";

const open = signal(true);

// Uncontrolled: a string trigger gets the 14pt/500 ink label style automatically
<ToneCollapsible
  testID="sync-log"
  defaultOpen
  trigger="Sync output (3 lines)"
  onOpenChange={(next) => console.log("sync", next)}
>
  <Text>✓ handbook-v3 index (46 docs)</Text>
</ToneCollapsible>;

// Controlled + an outside toggle button; state survives across closings
<ToneCollapsible
  testID="controlled"
  open={open()}
  trigger={<Text style={{ fontSize: 14, fontWeight: 500 }}>Advanced sync options</Text>}
  onOpenChange={(next) => open.set(next)}
>
  <Text>Incremental checks upload only changed chunks.</Text>
</ToneCollapsible>;
<ToneButton size="xs" variant="secondary" label={open() ? "Collapse" : "Expand"} onPress={() => open.set(!open())} />;

// Chevron first, hidden chevron, disabled and bordered paper card
<ToneCollapsible trigger="Start chevron" chevronSide="start">Body</ToneCollapsible>;
<ToneCollapsible trigger="No chevron" showChevron={false}>Body</ToneCollapsible>;
<ToneCollapsible trigger="Disabled" disabled defaultOpen>Body</ToneCollapsible>;
<ToneCollapsible variant="bordered" defaultOpen trigger="Bordered section">Body</ToneCollapsible>;
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Controlled expanded state; without it the internal state starts from `defaultOpen`. |
| `defaultOpen` | `boolean` | `false` | Initially expanded (when `open` is not set). |
| `onOpenChange` | `(open: boolean) => void` | — | The state the trigger asked for (not called while disabled). |
| `disabled` | `boolean` | `false` | Disables the trigger button (45% opacity, disabled for screen readers, refuses presses); open content stays visible. |
| `variant` | `"plain" \| "bordered"` | `"plain"` | `plain` has no frame; `bordered` is a 1px border + 16pt corners + `tone-bg-surface` paper. |
| `showChevron` | `boolean` | `true` | Whether to show the 14pt turning chevron. |
| `chevronSide` | `"start" \| "end"` | `"end"` | Chevron before or after the trigger content. |
| `trigger` | `JSX.Element \| string` | — | Trigger content; a string gets the Tone 14pt/500 ink label style, a node styles itself. |
| `children` | `JSX.Element` | — | Panel content shown while open; stays mounted while closed. |
| `reveal` | `boolean` | `true` | Use the base spring height reveal; `false` shows/removes at once. |
| `accessibilityLabel` | `string \| null` | — | Accessible name for the trigger button when its content is not enough. |
| `testID` | `string` | — | Root id; trigger `${testID}-trigger`, content `${testID}-content`, chevron `${testID}-chevron`. |
| `style` | `Live<ViewStyle>` | — | Extra root style over `collapsibleLook().rootStyle`. |
| `class` | `string` | — | Root class. |

Exports: `ToneCollapsible` (also default), `ToneCollapsibleProps`,
`CollapsibleVariant`, `CollapsibleChevronSide`. Look: `collapsibleLook({
disabled, variant, style })` in `looks/collapsible.ts` returns `rootStyle`,
`triggerStyle`, `triggerHoverStyle`, `triggerActiveStyle`,
`triggerFocusVisibleStyle`, `triggerDisabledStyle`, `labelStyle`,
`triggerBodyStyle`, `contentStyle`; `collapsibleChevronStyle(open)` returns
the 14×14pt box with the 180° rotation transform; all exported from
`nsh-tone`.

## States & tokens (measured)

| Part | Light | Dark |
| --- | --- | --- |
| Trigger label | `tone-ink` `#09090bff`, 14pt/500 | `#fafafaff` |
| Trigger hover / pressed | `tone-bg-hover` / `tone-bg-active` | same tokens' dark values |
| Trigger focus | `focusRing()` double ring | same |
| Trigger disabled | `opacity: 0.45` | same |
| Chevron | `tone-ink-muted` (`tone-ink-disabled` disabled) | same token's dark value |
| Bordered root card | `tone-bg-surface` `#ffffffff`, 1px `tone-border` `#e8e8ebff`, 16pt corners | `#171719ff` / `#262629ff` |
| Panel text | caller's content style (demo `tone-ink-secondary`) | same token's dark value |

Measured (800×800 desktop Linux, 360pt-wide container): the closed plain
root/trigger sits at `(20, 51)`, 360×**37pt** (14pt/500 label, ~17 line
height + 10pt `rowPy` top and bottom) with corners `[10,10,10,10]`, a
transparent background and no border; the label starts at container x+10 and
the chevron at `(356, 62)` is 14×14pt (10pt inset from the right). The open
log panel wrapper at `(20, 138)` is 360×**72pt** (4 top + 58 content + 10
bottom); its content block at `(30, 142)` is 340×58pt (10pt inset). The
bordered root at `(20, 224)` is 360×**70pt** with corners
`[16,16,16,16]`, borders `[1,1,1,1]` `#e8e8ebff` and background
`#ffffffff`; the trigger at `(21, 225)` is 358×37pt and the content wrapper
at `(21, 262)` is 358×**31pt** (the 14pt inset plus 1pt border puts the
content left edge at root x+15). With `chevronSide="start"` the chevron is
at `(30, 533)` and the label at `(52, 532)` (30+14+8); by default the label
is left of the end chevron. After a dark toggle the label is `#fafafaff`,
the bordered root background `#171719ff` and its border `#262629ff`; light
restores on switching back.

## Accessibility & keyboard

- The trigger is a `role="button"` whose accessible name comes from its
  content (measured `role:button[Build logs (3)]` for a string trigger; a
  custom node uses its text; `accessibilityLabel` overrides). `expanded`
  reports state (measured `expanded=false/true` toggling; bordered starts
  `true`), and when disabled the trigger reports `disabled=true`, refuses
  presses (`ERR_NSH_TEST_DISABLED`) and leaves open content visible.
- Keyboard: the base `Button` gives the trigger a Tab focus stop, Space/Return
  activation and the `focusRing()` visual; the closed panel region is hidden
  from screen readers by the base `Collapsible` and ignores pointers, and the
  content is exposed while open. As in Tone, a single disclosure has no
  extra arrow-key navigation — the trigger is the one focus stop.
- Pointer/touch: presses toggle the trigger through the same path on mouse
  and touch; on touch the trigger row has `minHeight: 44pt`; the gallery
  phone-sized test covers opening/closing and the outside toggle.
- State retention: the base `Collapsible` creates the content once and keeps
  it across closings, so inputs and scroll positions inside survive reopening;
  with `reveal`, closing content remains in the tree until the spring settles
  (already hidden from screen readers and pointers), then leaves.

## Audit & verification

- Component tests: `tests/components/collapsible.test.tsx` **3/3** (fixture
  `tests/components/entries/collapsible.tsx`, light/dark 800×800 desktop
  Linux):
  1. Closed by default: content absent, `role:button[Build logs (3)]` role/
     expanded state, trigger corners 10, width 360, height ≥36, label
     14pt/500 `#09090bff`, chevron 14×14 by default after the label; pressing
     opens (`Log: default true`, both content lines appear,
     `expanded=true`), closing removes the content (`Log: default false`,
     `expanded=false`).
  2. `defaultOpen` content and padding: panel visible with `expanded=true`,
     wrapper at `(20,138)` width 360, content block at `(30,142)` with a
     10pt inset and no root border; pressing closes with `sync false`;
     bordered root corners `[16,16,16,16]`, borders `[1,1,1,1]`
     `#e8e8ebff`, background `#ffffffff`, trigger/content x 21;
     `showChevron=false` hides the chevron; `chevronSide="start"` puts it
     left of the label while the default end side puts the label first.
  3. Controlled `open` starts open, pressing closes (`ctrl false`,
     `expanded=false`) and reopens; disabled trigger is `disabled=true`,
     `expanded=true`, 45% opacity, refuses presses and keeps content; dark
     toggle sets the label `#fafafaff`, bordered background `#171719ff` and
     border `#262629ff`, restoring on switching back.
- Gallery: `gallery/src/demos/collapsible.tsx` lives in the **Disclosure
  card** (after AccordionDemo and a divider): a preview card with status line
  `demo-collapsible-status` (`Sync: open · Advanced: closed`), an outside
  toggle button `demo-collapsible-toggle` (Collapse/Expand log), a controlled
  log section `demo-collapsible-log`, an uncontrolled advanced section
  `demo-collapsible-advanced` and a bordered section
  `demo-collapsible-bordered`; `gallery/App.test.tsx` **3/3** passes (touch:
  initial state and log content → outside button collapses (content leaves,
  status `Sync: closed · Advanced: closed`) → pressing the advanced trigger
  opens (status `Sync: closed · Advanced: open`, content appears)). Gallery
  headless height 6720→**7100**, web screenshot 1100×6440→**1100×6780**
  (footer checked visible).
- Screenshots: `docs/screenshots/collapsible/{light,dark}.png` (760×560):
  controlled log section open (three-line subtle log block), advanced section
  open (reactive dark colors fixed on recapture to `tone-ink-muted`), bordered
  paper section open, all chevrons pointing up, status line
  `Sync: open · Advanced: open`; both schemes reviewed by eye (including a fix
  for top-level token reads that made dark demo text too dim), and
  `docs/screenshots/gallery/{light,dark}.png` recaptured with the footer
  checked.
- Guards: look-guard **3/3**; `node scripts/tone.mjs audit` **199 files, 0
  violations** (0 MUST · 0 SHOULD); no color literals in look/UI/demo/shot.
  Full harness `node scripts/run-tests.ts` reports **ALL PASS 17/17**.
