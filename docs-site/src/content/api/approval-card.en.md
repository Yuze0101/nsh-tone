---
title: Approval Card
description: "ToneApprovalCard — Tone UI's agent action-approval card (bucket B: View/Text + Button + Collapsible + Checkbox + Input): raised 20pt-padded card whose edge/ring/mix background follow the risk level (medium strong edge, high danger edge, critical danger edge + 1pt danger-border ring + 45% danger-soft mix background), shield icon + 15/600 title + risk/approved/declined badges, mono scope lines, divided subtle parameter rows (pending editable rows use sm mono end-aligned inputs), session-allow checkbox, required reject-reason panel with alert validation and Decline/Approve actions (destructive Approve for critical), internal state reset on returning to pending, localized zh/en copy and dark tokens."
order: 92
group: core
---

# Approval Card

`ToneApprovalCard` is Tone's agent action-approval card, composed on NSH from
**View/Text + Button + `nsh/base` Collapsible + ToneCheckbox + ToneInput +
ToneBadge + ToneIcon**. The root is a `cardStyle(...)` raised card surface:
`tone-bg-card` fill, 1pt edge, 16pt continuous corners, `shadowCard` and 20pt
padding; border, background and shadow transition over 160ms
(`tone-dur-control`).

**Risk levels** (`riskLevel`; edges change only while `pending`):

| `riskLevel` | card edge / fill / ring | badge | header shield tint | badge icon |
|---|---|---|---|---|
| unset / `low` | default card edge (`tone-border`) | neutral "Low risk / 低风险" | secondary | low: `shield-check` |
| `medium` | edge `tone-border-strong` | warning "Medium risk / 中风险" | `tone-warning` | none |
| `high` | edge `tone-danger-border` | danger "High risk / 高风险" | `tone-danger` | none |
| `critical` | edge `tone-danger`, extra 1pt `tone-danger-border` ring (a box-shadow layer after `shadowCard`), fill mixing `tone-danger-soft` 45% with `tone-bg-card` 55% | danger "Critical / 高危操作" | `tone-danger` | `triangle-alert` |

The 16pt header shield is `triangle-alert` for alert levels (high/critical)
and `shield-check` otherwise; it turns muted when `status === "rejected"` and
keeps its risk tint when approved. When `status !== "pending"` the edge falls
back to the default card edge.

**Header** (wrapping space-between row, gap 8): the left group (grow/shrink,
minWidth 0, gap 8) is a 16×16 icon plus a single-line truncated 15pt/600 ink
`title`; the right group (non-shrinking, gap 10) holds the optional risk badge
and optional status badge: approved → success "Approved / 已批准" (`check`),
rejected → neutral "Declined / 已拒绝" (`circle-x`).

**Scope** (`scope` non-empty): `marginTop: 12`, column gap 4; each line is
mono 13pt/400 secondary, line height 19.5, single-line truncated with a `· `
prefix.

**Parameters** (`parameters` non-empty): `marginTop: 12`, 10pt corners,
`tone-bg-subtle` fill, clipped; 1pt `tone-border-subtle` top dividers between
rows (not on the first). Each row is a wrapping space-between row gap 8 with
12/8pt horizontal/vertical padding: the left wrapping group (gap 6) holds the
mono 13pt/500 secondary `key` and optional 13pt/400 muted `description`; on
the right, `editable && status === "pending" && onParameterChange` renders a
`ToneInput` sm (mono, end-aligned; min width 140, grows, max width 240 from
640pt up, full width after wrapping on narrow screens), otherwise a mono
13pt/500 ink tabular single-line truncated `value`. Row structure
(key/description/editable) is decoupled from values: when the parent writes a
new array back, only the input `value` binding updates and rows are not
rebuilt, so continuous typing keeps focus.

**Session checkbox**: shown when `status === "pending"` and either
`allowSessionToggle` or `onApproveAlways` is set, wrapped with
`paddingTop: 14`; the `ToneCheckbox` label is `alwaysApproveLabel`, defaulting
to "Always allow for this session / 本次会话内始终允许同类操作". When checked,
Approve calls `onApproveAlways` (falling back to `onApprove` when absent);
otherwise it calls `onApprove`.

**Reject reason panel**: shown when `status === "pending" && rejecting &&
requireRejectReason`, wrapped with `paddingTop: 12`; the inner row has 10pt
corners, `tone-bg-subtle` fill, 10pt padding and gap 8 — a column under
640pt, a centred row from 640pt up. It holds a `ToneInput` sm (accessible
label "Reason for declining / 暂缓或拒绝原因", placeholder
`rejectReasonPlaceholder ??` localized default, `invalid` reflecting the
validation error; **Enter submits** through `onSubmit` and never during IME
composition) and an end-aligned button group (ghost sm Cancel and destructive
sm Confirm, the latter disabled while the trimmed reason is empty). Empty
required submissions render a 6pt-below 13pt `tone-danger-ink` `role="alert"`
line "Please enter a reason before declining. / 请填写暂缓原因后再提交". On
confirm the trimmed reason goes to `onReject(trimmed || undefined)`, the panel
clears and closes; Cancel clears and closes without calling `onReject`.

**Actions row**: shown when `status === "pending" && !rejecting`, `paddingTop:
14`, wrapping, end-aligned, gap 8: Decline secondary sm (`rejectLabel ??`
Decline / 暂缓; opens the reject panel when `requireRejectReason` is set,
otherwise calls `onReject()` directly) and Approve primary sm (destructive
when `riskLevel === "critical"`) with a `check` icon and label
`approveLabel ??` Approve / 允许执行.

**State reset**: when `status` returns to `pending` from another state, the
session checkbox, rejecting flag, reject reason and validation error reset
(an `effect` watches status). The session, reject and actions regions are
wrapped in `Collapsible reveal`.

```tsx
import { ToneApprovalCard } from "nsh-tone";

function Approval() {
  return (
    <ToneApprovalCard
      title="Run shell command"
      riskLevel="high"
      scope={["shell.exec", "workspace: acme-prod"]}
      parameters={[{ key: "command", value: "tone migrate --apply", editable: true, description: "Migration command" }]}
      onParameterChange={(key, value) => console.log(key, value)}
      allowSessionToggle
      requireRejectReason
      onApprove={() => console.log("approved")}
      onApproveAlways={() => console.log("always")}
      onReject={(reason) => console.log("declined", reason)}
    />
  );
}
```

## Types

```ts
export type ToneApprovalRiskLevel = "low" | "medium" | "high" | "critical";
export type ToneApprovalStatus = "pending" | "approved" | "rejected";

export interface ToneApprovalParameter {
  key: string;
  value: string;
  editable?: boolean;
  description?: string;
}
```

## API — ToneApprovalCard

`ToneApprovalCard` (default export; aliases `ApprovalCard`,
`ApprovalCardProps`, `ApprovalParameter`, `ApprovalRiskLevel`,
`ApprovalStatus`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | required | Action title (15pt/600, single-line truncated) |
| `scope` | `ReadonlyArray<string>` | `[]` | Scope lines (mono 13pt secondary) |
| `riskLevel` | `ToneApprovalRiskLevel` | — | Drives edge/ring/mix fill, badge, icon and approve variant |
| `parameters` | `ReadonlyArray<ToneApprovalParameter>` | `[]` | Parameter rows (key/value/editable/description) |
| `onParameterChange` | `(key: string, value: string) => void` | — | Pending editable parameter input callback |
| `status` | `ToneApprovalStatus` | `"pending"` | Lifecycle; returning to pending resets internal state |
| `onApprove` | `() => void` | — | Approve |
| `onApproveAlways` | `() => void` | — | Approve with the session checkbox checked (also shows the checkbox) |
| `onReject` | `(reason?: string) => void` | — | Decline; receives the trimmed reason when required |
| `allowSessionToggle` | `boolean` | `false` | Show the session checkbox without `onApproveAlways` |
| `alwaysApproveLabel` | `string` | localized | Session checkbox label override |
| `requireRejectReason` | `boolean` | `false` | Decline opens the required reason panel first |
| `rejectReasonPlaceholder` | `string` | localized | Reason input placeholder override |
| `approveLabel` / `rejectLabel` | `string` | Approve / Decline | Action button label overrides |
| `locale` | `string` | NSH `locale()` | `zh*` prefix → Chinese copy |
| `accessibilityLabel` | `string \| null` | — | Root accessible label override (NSH addition) |
| `class` / `className` | `string` | — | Extra root classes |
| `style` | `ViewStyle` | — | Merged over the card surface style |
| `testID` | `string` | — | Root `testID`; suffixes below |

Test id suffixes: `-body`, `-header` (`-header-left`, `-icon`, `-title`,
`-header-right`, `-risk`, `-status`), `-scope` (rows `-scope-${index}`),
`-params` (rows `-param-${key}`: `-left`, `-key`, `-description`, `-input` or
`-value`), `-session` (`-session-checkbox`), `-reject` (`-reject-row`,
`-reject-input`, `-reject-buttons`, `-reject-cancel`, `-reject-confirm`,
`-reject-error`), `-actions` (`-decline`, `-approve`).

## Look exports (`looks/approval-card.ts`)

- Types: `ToneApprovalRiskLevel`, `ToneApprovalStatus`,
  `ApprovalCardLookOptions { riskLevel?, status?, style? }`.
- Pure helpers: `approvalRiskBadgeTone(level?)` (low/unset → neutral, medium →
  warning, high/critical → danger); `approvalRiskIsAlert(level?)` (high/
  critical); `approvalRiskBorder(level?, status?)` (while pending: medium →
  `tone-border-strong`, high → `tone-danger-border`, critical →
  `tone-danger`, else `null`); `approvalRiskIconColor(level?, status?)`
  (rejected → muted; else medium warning, high/critical danger, otherwise
  secondary).
- `approvalCardLook(options)` returns: `cardStyle` (edge/ring/mix fill +
  160ms transitions + merged style), `criticalBg`, `bodyStyle`, `headerStyle`,
  `headerLeftStyle`, `iconBoxStyle`, `titleStyle`, `headerRightStyle`,
  `headerIconTint`, `headerIcon` (`"shield-check" | "triangle-alert"`),
  `riskBadgeTone`, `scopeStyle`, `scopeLineStyle`, `paramsStyle`,
  `paramRowStyle(first)`, `paramLeftStyle`, `paramKeyStyle`,
  `paramDescriptionStyle`, `paramValueStyle`, `paramInputWrapStyle`,
  `paramInputStyle`, `sessionWrapStyle`, `rejectWrapStyle`, `rejectRowStyle`,
  `rejectInputWrapStyle`, `rejectButtonsStyle`, `rejectErrorStyle`,
  `actionsRowStyle`.

## Behavior and accessibility

- **Status**: the parent owns `status`; approved/rejected cards drop the risk
  edge override, hide the session/reject/actions regions and show the status
  badge; returning to pending resets the session checkbox and reject panel
  through an `effect`.
- **Parameter inputs**: `editable && pending && onParameterChange` renders a
  controlled sm input; the row list is rebuilt only when key/description/
  editable structure changes while values are read through reactive bindings,
  so replacing the parameters array per keystroke keeps focus (verified by
  typing ` abc def` in one pass).
- **Reject validation**: an empty submission (Enter through `onSubmit`) never
  calls `onReject`; it shows the `role="alert"` error copy, which clears as
  soon as non-empty text is typed; Confirm stays disabled while empty.
- **Theme**: card edge/ring/mix fill, badges, icon tints, text, parameter
  table, checkbox, input, reject panel and buttons all read theme tokens
  reactively and follow light/dark.

## Measurements (900pt desktop, linux platform, light, 860pt column; narrow 390pt)

- Main card (high, pending): root 860×316 at x=20, y=62; fill `#ffffffff`,
  1pt edge `#f4d1d2ff`, 16pt corners, two-layer shadow; body 818×274 at x=41,
  y=83; header 818×23 at x=41, y=83; left group 732×23 at x=41, y=83; icon
  16×16 at x=41, y=86; title 141×23 at x=65, y=83; right group 78×22 at
  x=781, y=83; risk badge 78×22 at x=781, y=83 (fill `#bf23281f`, edge
  `#f4d1d2ff`, 9999 pill), no status badge. Scope 818×66 at x=41, y=118
  (three lines at y=118/141/165, heights 19/20/19). Parameters 818×85 at
  x=41, y=196; command row 818×48 at y=196 (left group 546×20 at x=53, y=210,
  key 51×20 at x=53, y=210, description 122×20 at x=110, y=210, editable
  input 240×32 at x=607, y=204); timeout row 818×37 at y=244 (key 51×20 at
  x=53, y=253, description 72×20 at x=110, y=253, value 22×20 at x=825,
  y=253). Session wrapper 818×34 at x=41, y=281 (checkbox 818×20 at x=41,
  y=295); actions 818×42 at x=41, y=315; Decline 77×28 at x=677, y=329;
  Approve 97×28 at x=762, y=329.
- Typography: title 15pt/600, line height 22.5, `#09090bff`; scope mono
  13pt/400, line height 19.5, `#323236ff`; parameter key mono 13pt/500, line
  height 19.5, `#323236ff`; description 13pt/400, line height 19.5,
  `#505056ff`; value mono 13pt/500, line height 19.5, `#09090bff`.
- Low risk: root 860×161 at x=20, y=392 (edge `#e8e8ebff`); icon 16×16 at
  x=41, y=416; title 157×22 at x=65, y=413; badge 89×22 at x=770, y=413
  (`Low risk`); actions 818×42 at x=41, y=490 (Decline 77×28 at x=677,
  y=504; Approve 97×28 at x=762, y=504).
- Medium risk: root 860×209 at x=20, y=567 (edge `#d4d4d8ff`); icon 16×16 at
  x=41, y=591; badge 91×22 at x=768, y=588 (`Medium risk`); replicas row
  818×35 at x=41, y=678 (key 58×19 at x=53, y=686, description 108×19 at
  x=117, y=686, value 8×19 at x=839, y=686).
- Critical: root 860×209 at x=20, y=790 (fill `#fef9f9ff`, edge `#ce2d32ff`,
  third shadow layer spread 1 `#f4d1d2ff`); icon 16×16 at x=41, y=814; badge
  89×22 at x=770, y=811 (`Critical`); confirm row 818×35 at x=41, y=901;
  Decline 77×28 at x=677, y=950; Approve 97×28 at x=762, y=950 (destructive
  fill `#ce2d32ff`, 6pt corners).
- No risk: root 860×107 at x=20, y=1013 (default edge `#e8e8ebff`); icon
  16×16 at x=41, y=1037; title 141×23 at x=65, y=1034; actions 818×42 at
  x=41, y=1057; no risk/status badge.
- Approved: root 860×167 at x=20, y=1134 (edge back to `#e8e8ebff`); icon
  16×16 at x=41, y=1158; status badge 89×22 at x=770, y=1155 (fill
  `#156f571f`, edge `#cde8dbff`, name `Approved`); actions/session hidden;
  grace row 818×36 at x=41, y=1244 renders as static text `10s`. Rejected:
  root 860×119 at x=20, y=1315; icon at x=41, y=1339; status badge 89×22 at
  x=770, y=1336 (`Declined`).
- Zh: root 860×186 at x=20, y=1448; title `执行终端命令` 50×23 at x=65,
  y=1469; risk badge 38×22 at x=821, y=1469 (`高风险`); actions 818×42 at
  x=41, y=1571; Decline 41×28 at x=735, y=1585 (label `暂缓`); Approve 75×28
  at x=784, y=1585 (label `允许执行`).
- Interactions: typing ` abc def` into the parameter keeps focus and logs
  `cmd tone migrate --apply abc def`; checking the session checkbox then
  Approve logs `always 1`, unchecking then Approve logs `approved 1`. Decline
  opens the reject panel: panel 818×64 at x=41, y=315; row 818×52 at x=41,
  y=327; input 638×32 at x=51, y=337; button group 152×28 at x=697, y=339
  (Cancel 69×28 at x=697; Confirm 77×28 at x=772, disabled); actions hidden.
  Empty submit renders the `role="alert"` copy 818×19 at x=41, y=385, keeps
  Confirm disabled and never calls `onReject`; typing `Too risky after 18:00`
  enables Confirm and clears the error, and confirming logs `rejected 1 ·
  last Too risky after 18:00` while actions return. Reopening starts clean;
  Cancel closes without counting. Switching to approved restores the default
  edge, shows `Approved` and hides actions/session; rejected shows `Declined`;
  returning to pending restores edge `#f4d1d2ff`, actions/session, checkbox
  `false` and hides the reject panel. The critical card's Approve counts in
  `approved`. Zh reject panel: input label `暂缓或拒绝原因`, Cancel/Confirm
  labels, empty-submit alert `请填写暂缓原因后再提交`, typing `稍后` logs
  `rejected 2 · last 稍后`.
- Dark: main card edge `#e5484d57`; low card edge `#262629ff`; medium edge
  `#3f3f44ff`; critical fill `#2c1a1c9f`, edge `#cb3c41ff`, second shadow
  layer spread 1 `#e5484d57`; approved edge `#262629ff`; title `#fafafaff`;
  scope `#d4d4d8ff`; parameter value `#fafafaff`. Switching back restores
  `#f4d1d2ff` / `#fef9f9ff` / `#09090bff`.
- Narrow (390pt, critical with long title and scope): root 358×373 at x=16,
  y=16 (fill `#fef9f9ff`, edge `#ce2d32ff`, three-layer shadow); header
  316×53 at x=37, y=37 (left group 316×23, icon 16×16 at x=37, y=40, title
  292×23 at x=61, y=37 truncated to one line; right group wraps to a second
  line 89×22 at x=37, y=68); scope 316×66 at x=37, y=102 (lines at
  y=102/125/149, heights 19/20/19, single-line truncated); parameters
  316×112 at x=37, y=180 (command row 316×76 at y=180: left group 292×20 at
  x=49, y=188, key 51×20 at x=49, y=188, description 122×20 at x=106, y=188,
  input wraps below 292×32 at x=49, y=216; timeout row 316×36 at y=256: left
  group 262×19 at x=49, y=265, value 22×19 at x=319, y=265); session 316×34
  at x=37, y=292 (checkbox 316×20 at x=37, y=306); actions 316×42 at x=37,
  y=326 (Decline 77×28 at x=171, y=340; Approve 97×28 at x=256, y=340).
  After Decline the root is 358×431; reject panel 316×100 at x=37, y=326 (row
  316×88 at x=37, y=338; input 296×32 at x=47, y=348; button group 296×28 at
  x=47, y=388, Cancel 69×28 at x=191, Confirm 77×28 at x=266); empty-submit
  error 316×20 at x=37, y=432 (`role="alert"`).

## Differences from Tone

- **Icons**: the bundled Lucide subset has no `shield-alert`, so the alert
  header shield and critical badge icon use `triangle-alert` (16pt / badge
  14pt); badge icons render through `ToneBadge icon` at the library's md 14pt
  (Tone inlines 13pt); `check`/`circle-x` stand in for Check/XCircle.
- **Card surface**: built with `cardStyle(...)` + View for the same raised
  card (`tone-bg-card`, 1pt edge, 16pt continuous corners, `shadowCard`, 20pt
  padding) instead of `ToneCard`; critical's CSS `color-mix(in srgb, danger-
  soft 45%, bg-card 55%)` is computed in the look as a premultiplied sRGB
  `rgba(...)` (NSH normalizes the dark one to `#2c1a1c9f`), and `ring-1` is
  an extra 1pt box-shadow layer after `shadowCard`.
- **Reject input**: uses `ToneInput`; Enter submits through the IME-safe
  `onSubmit`, while Escape cancelling and auto-focus/refocus on open or
  validation failure are unavailable because `ToneInput` exposes neither key
  events nor a ref; the validation error is a separate `role="alert"` text.
- **Motion**: no status badge swap animation or Motion enter/exit for the
  session/reject/actions panels; panels use `Collapsible reveal` layout
  springs (instant under reduced motion).
- **Parameter inputs**: `wrapperClassName` becomes `wrapperStyle`; mono and
  end-alignment use `style` (`fontFamily` + `textAlign: "right"`); max width
  240pt from 640pt up, full width after wrapping on narrow screens; row
  structure is decoupled through signals and rebuilt only when
  key/description/editable structure changes.
- **Container and props**: Tone accepts its existing props plus `className`;
  NSH adds `accessibilityLabel`, `class`, `style` and `testID`, with no HTML
  rest/`ref`/`data-*` passthrough and no `key` prop; aliases `ApprovalCard`
  etc. are exported.
