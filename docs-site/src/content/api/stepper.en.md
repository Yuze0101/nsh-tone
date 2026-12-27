---
title: Stepper
description: "ToneStepper — Tone UI's multi-step workflow indicator (bucket B: View/Text + base Button): horizontal hidden-scrollbar Scroll / vertical absolute rail, done/active/pending/error 24pt badges, 14pt labels + 13pt tabular meta + optional description, 1.5pt connector fill (done full / error half danger / else 0), clickable steps with onStepClick, aria-current=\"step\", stateful accessible names, 45% disabled, step index/label/meta, Chinese copy and dark tokens."
order: 79
group: core
---

# Stepper

`ToneStepper` is Tone's multi-step workflow indicator, composed on NSH from
**View/Text + `nsh/base` Button + NSH `Scroll`**. The root is `role="list"`
(named `Steps` / `步骤进度`; `ariaLabel` / `accessibilityLabel` override) with
two orientations:

- **horizontal** (default): a 6pt-padded `Scroll` (`scrollbar={false}`,
  `bounces={false}`) with 1.5pt pill connector rails between steps (minimum
  20pt, 10pt horizontal margins, 12pt top margin); non-last wrappers use
  `flexGrow: 1` so rails stretch to fill, the row takes at least the container
  width, and long trails scroll horizontally instead of wrapping.
- **vertical**: a stacked column with 20pt bottom padding per row (0 on the
  last) and an absolute 1.5pt rail at x = 11pt (top 28 / bottom 6pt), running
  from under the badge to above the next row.

Each step resolves its status from an explicit `step.status`, otherwise from
`currentIndex`: `idx < currentIndex` → `done`, `idx === currentIndex` →
`active`, otherwise `pending` (`error` is always explicit). Badges are 24pt
circles:

| Status | Badge | Content |
|---|---|---|
| `done` | `tone-primary` fill + edge | `check` icon (12pt, 1.75 stroke, `tone-ink-on-primary`) |
| `active` | `tone-bg-surface` fill + `tone-primary` edge + 3pt `tone-bg-selected` ring | 12pt/600 index (`tone-ink`); scaled 1.05 unless motion is reduced |
| `error` | `tone-danger-soft` fill + `tone-danger` edge | `circle-alert` icon (12pt, `tone-danger-ink`) |
| `pending` | `tone-bg-surface` fill + `tone-border-strong` edge | 12pt/600 index (`tone-ink-muted`) |

Labels are 14pt/500: `tone-danger-ink` for `error`, `tone-ink` for `active` /
`done`, `tone-ink-secondary` for `pending`, rising to `tone-ink` on hover when
clickable. Optional `meta` sits beside the label (13pt, tabular numerals,
`tone-ink-muted`); an optional description sits below (14pt `tone-ink-muted`,
line height 22 vertical / 19 horizontal) where strings get the body style and
JSX renders as given. Horizontal labels cap at 160pt single-line truncated;
step buttons cap at 200pt.

Each step is a base `Button`: clickable when `onStepClick` is given and
`step.disabled !== true`, calling `onStepClick(index)`; otherwise `disabled`
(not dimmed, still readable by screen readers). `step.disabled` dims the whole
step to 45% and refuses presses (`ERR_NSH_TEST_DISABLED`). The active step
carries `accessibilityState.current = "step"`; clickable steps get 44pt touch
hit slop (from the 24pt control) and the double-ring focus halo. Accessible
labels join the status word or index, label, meta and string description:
`Completed Repository GitHub`, `2 Build Vite 8 Compile assets`,
`Error Deploy Retry the upload`; Chinese uses `已完成` / `出错` prefixes, e.g.
`已完成 选择仓库 GitHub`.

A connector follows the preceding step and fills by that step's status:
`done` scales from the start to 1 in `tone-primary`; `error` scales to 0.5 in
`tone-danger`; `active` / `pending` scale to 0 (the `tone-border` track stays
visible). Transitions run over the 300ms `drawer` curve (0ms under reduced or
instant motion), `scaleY` with a top origin on vertical rows and `scaleX` with
a left origin on horizontal rows.

```tsx
import { signal } from "nsh";
import { ToneStepper } from "nsh-tone";

function Wizard() {
  const step = signal(1);
  return (
    <ToneStepper
      currentIndex={step()}
      onStepClick={step.set}
      steps={[
        { id: "repo", label: "Repository", meta: "GitHub" },
        { id: "build", label: "Build", meta: "Vite 8", description: "Compile assets" },
        { id: "deploy", label: "Deploy", meta: "Workers" },
      ]}
    />
  );
}
```

## Types

```ts
export type ToneStepperOrientation = "horizontal" | "vertical";
export type ToneStepperStepStatus = "pending" | "active" | "done" | "error";

export interface ToneStepperStep {
  id: string;
  label: string;
  meta?: string;
  description?: string | JSX.Element;
  status?: ToneStepperStepStatus;
  disabled?: boolean;
}
```

## API — ToneStepper

`ToneStepper` (aliases `Stepper`, `StepperProps`; default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `steps` | `ReadonlyArray<ToneStepperStep>` | — | Step definitions; `id` feeds test ids |
| `currentIndex` | `number` | — | 0-based active step (reactive); a step's `status` overrides it; `-1` makes all pending, past the end all done |
| `orientation` | `ToneStepperOrientation` | `"horizontal"` | Horizontal scrolling row or vertical stack |
| `onStepClick` | `(index: number) => void` | — | When set, steps are clickable and report their index; disabled steps refuse |
| `ariaLabel` | `string` | `Steps` / `步骤进度` | Accessible name of the steps list (wins) |
| `accessibilityLabel` | `string \| null` | — | NSH alias used when `ariaLabel` is unset |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | Copy locale; `zh*` uses Chinese (`步骤进度`, `已完成`, `出错`) |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the root list style |
| `class` / `className` | `string` | — | Extra classes on the root list |
| `testID` | `string` | — | Root `testID`; steps `${testID}-step-${id}`, badge `-badge`, index `-badge-index`, icon `-badge-icon`, label `-label`, meta `-meta`, description `-desc`, wrappers `${testID}-item-${index}`, horizontal row `${testID}-row`, connectors `${testID}-connector-${index}` / `-fill` |

## Look exports (`looks/stepper.ts`)

- `ToneStepperOrientation`, `ToneStepperStepStatus`, `StepperLookOptions { orientation?, style? }`, `StepperStepState { status, disabled?, clickable?, hovered? }`
- `stepperLook(options)` returns: `orientation`; `rootStyle` (horizontal
  `width/maxWidth: "100%"`; vertical column; merged `style`); `rowStyle`
  (horizontal content row: 6pt padding, `minWidth: "100%"`); `itemWrapStyle(isLast)`
  (growing horizontal row / relative vertical row with 20pt bottom padding);
  `stepStyle(state)` (transparent row, 12/8pt gaps, `radii.md` radius, 200pt max
  width, 0.45 disabled); `stepFocusVisibleStyle` (double-ring focus);
  `hitSlop` (44pt touch target); `badgeStyle(status)` (24×24 circle, 1pt edge,
  four status colours, active ring/scale); `badgeTextStyle(status)` (12pt/600
  tabular index); `badgeIconSize` (12); `badgeIconTint(status)`;
  `textColumnStyle()`; `headerStyle()` (space-between vertical / gap 6
  horizontal); `labelStyle(state)` (14pt/500 status colours + clickable hover
  ink + 160pt single-line horizontal); `metaStyle` (13pt tabular muted);
  `descriptionWrapStyle()` (2/4pt top margin); `descriptionTextStyle` (14pt
  muted, line height 19/22); `connectorTrackStyle()` (flex horizontal rail /
  absolute vertical rail); `connectorFillStyle(status)` (`transform` scale +
  fill colour + 300ms drawer transition, 0ms reduced).

## Behavior and accessibility

- **Status derivation**: an explicit `status` wins over `currentIndex`; any
  step can be `error` or `done` even after or before `currentIndex`.
  Out-of-range `currentIndex` makes every step pending (negative) or done (past
  the end).
- **Interaction**: buttons are enabled only when `onStepClick` exists and the
  step is not disabled; pressing calls `onStepClick(index)` without mutating
  `currentIndex` (the app controls it). Without `onStepClick` every step is a
  disabled button at full opacity for display-only and vertical flows.
  Clickable steps lift their label to ink on hover and respond on focus;
  non-clickable steps do not react to hover.
- **Keyboard and focus**: base `Button` provides Enter/Space activation, a
  focus stop and the double-ring focus halo; non-active disabled steps stay
  out of the Tab order.
- **Screen readers**: the root is `role="list"` with a name; steps are
  `role="button"` with `current="step"` on the active one and `disabled` on
  disabled ones; `accessibilityLabel` joins the status word or index, label,
  meta and string description (JSX descriptions stay out of the name); badges
  are hidden from screen readers so the index is not read twice.
- **Connectors**: a connector belongs to the preceding step; `done` fills it
  completely in primary, `error` half in danger, everything else scales to 0;
  colours follow the theme with the track and badges.
- **Disabled**: `step.disabled` dims to 45%, reports disabled and refuses
  presses; neighbouring enabled steps still respond.
- **Narrow screens**: horizontal steps never wrap; they scroll in the
  hidden-scrollbar `Scroll`. Wrappers and buttons can shrink while rails keep a
  20pt minimum; vertical stacks never overflow horizontally.

## Measurements (900pt desktop, linux platform, light)

- Basic three-step trail (currentIndex=1, Repository/Build/Deploy, meta
  GitHub/Vite 8/Workers): root `role="list"` named `Steps`; accessible labels
  `Completed Repository GitHub`, `2 Build Vite 8`, `3 Deploy Workers`; active
  step `current="step"`.
- Badges 24×24, radius 12: done fill/edge `#09090bff` showing the check icon and
  no index; active fill `#ffffffff`, edge `#09090bff`, 3pt ring spread in
  `#09090b0f`, index `2` 12pt/600 `#09090bff`; pending fill `#ffffffff`, edge
  `#d4d4d8ff`, index `3` `#505056ff`. Labels 14pt/500: active/done `#09090bff`,
  pending `#323236ff`, error `#bf2328ff`; meta 13pt `#505056ff`.
- Connector tracks `#e8e8ebff`, layout height ≤2 (1.5pt style), width ≥20; fill
  after done `#09090bff`; fill after error `#ce2d32ff`; vertical connectors sit
  at row x+11, width ≤2 and height >20.
- Reference geometry: horizontal badges share one y and advance in x; vertical
  badges share one x and advance in y with 22pt description line height under
  the label. Error badge fill `#fdf1f2ff`, edge `#ce2d32ff`, label `#bf2328ff`;
  descriptions 14pt `#505056ff`, line height 19 horizontal / 22 vertical.
- Interaction: pressing Deploy logs `index 2 · log click 2`, moves the active
  step to Deploy and relabels Build as `Completed Build Vite 8`; pressing Repo
  logs `index 0 · log click 0`; hovering a clickable pending label lifts
  `#323236ff` → `#09090bff` and leaving restores it; explicit statuses override
  currentIndex 0 (`d` active, `b` error); bounds `-1` all pending and `+9` all
  done.
- Disabled step opacity 0.45, `disabled: true`, press throws
  `ERR_NSH_TEST_DISABLED`, while neighbours log `enabled 2` / `enabled 0`;
  static steps (no `onStepClick`) are `disabled: true` at opacity 1, ignore
  hover and refuse presses.
- Chinese: root `步骤进度`; accessible labels `已完成 选择仓库 GitHub`,
  `2 构建配置 Vite 8`, `3 部署上线 Workers`. `ariaLabel` beats
  `accessibilityLabel`.
- A custom JSX description renders as given to the right of the badge
  (`st-desc-custom` sits after the badge's x).
- Narrow (390pt): root width ≤358, the content row is wider than the root
  (horizontal scroll), all five steps share one y, and the fifth item starts
  past the root width — no wrapping.
- Dark: done badge fill `#fafafaff`, active/done labels `#fafafaff`, pending
  label `#d4d4d8ff`, pending edge `#3f3f44ff`, pending index `#b4b4baff`,
  connector track `#262629ff`, fill `#fafafaff`; switching back restores the
  done badge to `#09090bff` and the active label to `#09090bff`.

## Differences from Tone

- **No Framer Motion**: Tone animates badge content (check / alert / index)
  with `AnimatePresence`/`motion` pop scale and spring layout scaling; NSH Tone
  swaps content directly and scales the active badge 1.05 statically unless
  motion is reduced (no enter/exit travel).
- **Animation implementation**: connectors use NSH style transitions
  (`transform` + 300ms `drawer` curve, `scaleX/scaleY` with `transformOrigin`),
  0ms under reduced/instant motion; Tone uses Framer motion
  `scaleX/scaleY` animations.
- **Clickable and disabled**: as in Tone, steps without `onStepClick` render as
  disabled buttons without dimming; NSH buttons are base `Button` (same
  Enter/Space, focus and disabled semantics).
- **Accessible names**: Tone places `sr-only` text (`Completed` / `Error`) in
  the badge and lets the browser compose the name; NSH Tone assembles an
  explicit `accessibilityLabel` from the status word or index, label, meta and
  string description (JSX descriptions excluded) and hides the badge, so the
  name is no longer a literal copy of the DOM text.
- **RTL**: Tone positions the vertical rail with logical `start-[11px]`; NSH
  Tone fixes it at left 11pt and does not mirror the horizontal order
  (`locale` currently only affects copy).
- **Horizontal container**: Tone uses `ol` + `overflow-x-auto` +
  `tone-no-scrollbar`; NSH uses `Scroll horizontal` (`scrollbar={false}`,
  `bounces={false}`) without fading edges.
- **Other**: adds `ariaLabel`/`accessibilityLabel`, `style`/`class`/`className`,
  full derived `testID`s and a `locale` fallback to NSH `locale()`;
  `description` accepts a string or JSX; no ref forwarding and no `key` prop.
