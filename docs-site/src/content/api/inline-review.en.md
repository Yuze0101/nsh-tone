---
title: Inline Review
description: "ToneInlineReview — Tone UI's AI inline sentence-review card adapted to NSH Views, `nsh/base` Link, ToneBadge, ToneButton and ToneIcon: a 16pt-radius `.tone-card` with a wrapped meta bar (subtle fill, 1pt `tone-border-subtle` bottom rule, 16×10pt padding; compact 12×8) holding a 13pt `cpu` glyph + 14pt/500 ink status label (`Suggested Edit` / `Edit Applied` / `Reverted to Original`, zh localized), an optional sm rounded confidence badge (`Conf. 96%` / `置信度 70%`, success ≥85%, warning ≥60%, neutral otherwise, tabular digits) and an optional source chip (safe-href link chip with 11pt `arrow-up-right` glyph and 160pt label cap, or a muted 180pt plain chip); the right action group swaps ghost Dismiss + primary Accept (`pending`), secondary Undo (`accepted`) and secondary Re-apply (`reverted`); the body (16×14 padding; compact 12×10) renders a word-level diff while pending (removed runs on `tone-danger-soft` / `tone-danger-ink` with 60%-alpha `tone-danger` strikethrough, added runs on `tone-success-soft` / `tone-success-ink`, equal runs in 14pt `tone-ink` on 1.68 leading), the proposed sentence when accepted, or the secondary-ink original when reverted; optional rationale sits under an 8pt margin and a subtle top rule; status is controlled (`status`), uncontrolled (`defaultStatus`) and reports via `onStatusChange` / `onAccept(proposed)` / `onRevert(original)`."
order: 133
group: core
---

# Inline Review

`ToneInlineReview` is Tone's **inline AI edit review card**: it shows a single sentence-level suggestion with the original and proposed text diffed word by word, a confidence badge, a provenance chip and one-click Accept / Dismiss (then Undo / Re-apply) actions. Tone builds it with React state, `diffWordsWithSpace`, Motion status transitions and CSS; on NSH the look layer holds copy, confidence math, the word diff, href sanitizing and all token styles, while `ui/inline-review.tsx` composes NSH `View`/`Text` (nested spans for the diff), `nsh/base` `Link`, `ToneBadge`, `ToneButton`, `ToneIcon` and a `signal` for the uncontrolled status.

`looks/inline-review.ts` exports the types, constants, pure helpers and `inlineReviewLook`; `ui/inline-review.tsx` renders the card and re-exports the constants, helpers and types. Exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root card | Full-width column `.tone-card` paper: `card` fill (`#ffffff` light / `#171719` dark), 1pt `tone-border` edge, `radii.lg` (16) continuous corners, `shadowCard`, clipping overflow, `style` merged last |
| Meta bar | Wrapped row (space-between, centre, 8pt gap), `subtle` fill, 1pt `tone-border-subtle` bottom edge, 16×10pt padding; `compact` → 12×8pt |
| Meta left group | Wrapped row, 8pt gaps, `flexShrink: 1`, `minWidth: 0`; status row (6pt gap): 13pt `cpu` glyph tinted `tone-text-secondary` (stroke 1.5, absolute stroke width) + 14pt/500 `tone-ink` label on 21pt leading |
| Confidence badge | `ToneBadge` `sm` size, `rounded` (6pt) shape, soft variant; tone `success` at ≥85%, `warning` at ≥60%, `neutral` otherwise; text `Conf. N%` / `置信度 N%` in 11pt/600 tabular digits |
| Source chip | Row, 4pt gap, 6pt corners, 1pt `tone-border`, `surface` fill, 8×2pt padding; safe href → `nsh/base` `Link` (`openWith="system"`, label 13pt secondary → ink on hover, 160pt cap, `arrow-up-right` 11pt glyph, hover border `tone-border-hover`, micro border/colour transition, focus ring); no safe href → plain `View` with 13pt muted label and 180pt chip cap |
| Action group | Row, 6pt gaps, non-shrinking: `pending` ghost sm `Dismiss` (`refresh-cw`) + primary sm `Accept` (`check`); `accepted` secondary sm `Undo` (`refresh-cw`); `reverted` secondary sm `Re-apply` (`check`) |
| Body | 16×14pt padding; `compact` → 12×10pt |
| Sentence paragraph | 14pt, 400 weight, 1.68 leading (23.52pt), `tone-ink`; `reverted` switches to `tone-text-secondary`; `accepted` shows the proposed text; `pending` composes nested spans |
| Diff removed run | `tone-danger-ink` text on `tone-danger-soft` (light `#fdf1f2` / dark `#cf2e3329`), 60%-alpha `tone-danger` strikethrough, 6pt corners, 4×2pt padding, 2pt side margins |
| Diff added run | `tone-success-ink` text on `tone-success-soft` (light `#eef8f3` / dark `#1b7f6529`), no underline/strike, 6pt corners, 4×2pt padding, 2pt side margins |
| Rationale | 8pt top margin, 1pt `tone-border-subtle` top rule, 8pt top padding; string → 14pt `tone-text-muted` on 21pt leading, JSX → rendered as-is inside the wrapper |

## Diff, confidence and action logic

- **Status** (`resolveInlineReviewStatus`): `pending` default; `accepted` / `reverted` pass through; anything else normalizes to `pending`. `resolveInlineReviewActiveStatus(controlled, internal)` lets a controlled `status` win. Uncontrolled state starts at `defaultStatus` (`pending`).
- **Callbacks**: pressing Accept calls `updateStatus("accepted")` (writes the internal signal only when uncontrolled) then `onAccept(proposed)`; Dismiss / Undo calls `updateStatus("reverted")` then `onRevert(original)`; Re-apply is Accept, Reset-style flows are the caller's job. `onStatusChange(next)` fires on every status update. Tone's success / toggle-off haptic and sound triggers are no-ops on NSH.
- **Word diff** (`computeInlineReviewDiff`): identical text returns one `equal` part (or `[]` when both are empty). Otherwise text is tokenized like jsdiff's `diffWordsWithSpace` — extended-Latin words/digits/underscore runs, single newlines (`\r?\n`), whitespace runs (no newlines) and single non-word symbols (each CJK character is its own symbol) — then an LCS table emits equal runs, removing before adding on ties, with adjacent same-kind runs merged. This matches jsdiff's output for sentence-scale inputs (including punctuation, whitespace and reordering cases); above `INLINE_REVIEW_DIFF_MAX_CELLS` (400,000 cells) it falls back to one `removed` + one `added` part so huge inputs stay linear.
- **Confidence** (`normalizeInlineReviewConfidence`): `undefined`, `null` and non-finite values hide the badge (`null`); values in 0..1 multiply by 100, then clamp 0..100 and round. `resolveInlineReviewConfidenceTone(pct)` maps ≥85 → `success`, ≥60 → `warning`, otherwise `neutral`; `formatInlineReviewConfidence(pct, locale)` formats with `formatToneNumber` at 0 decimals plus `%`.
- **Source** (`sanitizeInlineReviewHref`): strips control characters, trims, allows `#`, `?`, `./`, `../`, root-relative `/…` (not `//` or `/\`), and `http:`, `https:`, `mailto:`, `tel:` URLs; anything else (e.g. `javascript:`, `data:`) drops the link so the chip renders as a plain muted label.
- **Copy** (`resolveInlineReviewCopy`): `zh*` → `建议修改` / `已应用修改` / `已恢复原文`, `置信度`, `忽略` / `接受` / `一键撤回` / `重新应用`; otherwise `Suggested Edit` / `Edit Applied` / `Reverted to Original`, `Conf.`, `Dismiss` / `Accept` / `Undo` / `Re-apply`. `locale` defaults to the NSH `locale()`; any `zh*` tag counts as Chinese (Tone checks exact `zh`/`zh-tw`).
- **Deviations**: the body swaps between pending / accepted / reverted without Motion's keyed opacity/translate exit-enter animation; Tone's `RotateCcw` and `ExternalLink` glyphs map to the bundled `refresh-cw` and `arrow-up-right` icons (ToneButton renders icons at 14pt for `sm`); nested diff span padding/margins are declared in the look but NSH inline spans render the colour/background/strikethrough only; `rationale` accepts a string or JSX; `className`/`class`/`testID`/`style` are NSH additions; `data-slot` / `data-tone-inline-review-status` / arbitrary HTML attributes do not apply.

## Accessibility

- Actions are `ToneButton`s (native `Button` with `role="button"`, accessible label = visible label: `Accept`, `Dismiss`, `Undo`, `Re-apply` and their Chinese equivalents) with Tone's focus ring and press feedback; buttons are replaced as the status changes so only the actions valid for the current status are focusable.
- A source chip with a safe href is an `nsh/base` `Link` (`role="link"`, name = label) that opens through the system handler with a focus-visible halo; a plain source chip exposes its label as text (`name`).
- The confidence badge exposes its visible text as the accessible name; the sentence is a single `Text` paragraph whose nested diff spans keep the reading order (`maxRetries: 1 3, timeoutMs: 2000 5000, keepAlive: false true`); the rasterised diff chrome is colour plus strikethrough, while status and actions carry the state change.

## API — `ToneInlineReview`

| Prop | Type | Notes |
|---|---|---|
| `original` | `string` | Original baseline text |
| `proposed` | `string` | AI-proposed replacement text |
| `confidence` | `number` | 0..1 or 0..100 score; invalid/absent hides the badge |
| `source` | `{ label: string; href?: string }` | Provenance chip; safe hrefs render as a link chip |
| `status` | `"pending" \| "accepted" \| "reverted"` | Controlled status; wins over internal state |
| `defaultStatus` | `"pending" \| "accepted" \| "reverted" = "pending"` | Uncontrolled initial status |
| `onStatusChange` | `(status: ToneInlineReviewStatus) => void` | Called on every status update |
| `onAccept` | `(proposed: string) => void` | Called when Accept / Re-apply is pressed, with `proposed` |
| `onRevert` | `(original: string) => void` | Called when Dismiss / Undo is pressed, with `original` |
| `rationale` | `string \| JSX.Element` | Optional rationale line under the sentence (string or JSX) |
| `compact` | `boolean = false` | Compact density (12×8 meta bar, 12×10 body) |
| `locale` | `string` | Copy locale (`zh*` → Chinese); default NSH `locale()` |
| `className` / `class` | `string` | Extra classes for the root |
| `testID` | `string` | Root test ID; slot suffixes listed below |
| `style` | `ViewStyle` | Root style merged last |

### testID suffixes

`-meta`, `-meta-left`, `-status`, `-status-icon`, `-status-label`, `-confidence` (when shown), `-source` (link or plain chip), `-source-label`, `-source-icon` (link chip only), `-actions`, `-revert` (Dismiss or Undo), `-accept` (Accept or Re-apply), `-body`, `-text`, `-rationale` (when shown), `-rationale-text` (string rationale). The root uses `testID` itself.

## Look exports and pure helpers

`packages/tone/src/looks/inline-review.ts`:

- Types: `ToneInlineReviewStatus`, `ToneInlineReviewDiffKind`, `ToneInlineReviewDiffPart`, `ToneInlineReviewSource`, `ToneInlineReviewConfidenceTone`, `ToneInlineReviewCopy`, `InlineReviewLookOptions`.
- Constants: `INLINE_REVIEW_DEFAULT_STATUS = "pending"`, `INLINE_REVIEW_BODY_LEADING = 1.68`, `INLINE_REVIEW_META_PAD_X = 16`, `INLINE_REVIEW_META_PAD_Y = 10`, `INLINE_REVIEW_COMPACT_META_PAD_X = 12`, `INLINE_REVIEW_COMPACT_META_PAD_Y = 8`, `INLINE_REVIEW_BODY_PAD_X = 16`, `INLINE_REVIEW_BODY_PAD_Y = 14`, `INLINE_REVIEW_COMPACT_BODY_PAD_X = 12`, `INLINE_REVIEW_COMPACT_BODY_PAD_Y = 10`, `INLINE_REVIEW_META_GAP = 8`, `INLINE_REVIEW_STATUS_ICON_GAP = 6`, `INLINE_REVIEW_ACTION_GAP = 6`, `INLINE_REVIEW_SOURCE_GAP = 4`, `INLINE_REVIEW_SOURCE_MAX_WIDTH = 180`, `INLINE_REVIEW_SOURCE_LABEL_MAX_WIDTH = 160`, `INLINE_REVIEW_CONFIDENCE_SUCCESS_MIN = 85`, `INLINE_REVIEW_CONFIDENCE_WARNING_MIN = 60`, `INLINE_REVIEW_DIFF_PAD_X = 4`, `INLINE_REVIEW_DIFF_PAD_Y = 2`, `INLINE_REVIEW_DIFF_MARGIN_X = 2`, `INLINE_REVIEW_RATIONALE_MARGIN_TOP = 8`, `INLINE_REVIEW_RATIONALE_PAD_TOP = 8`, `INLINE_REVIEW_DIFF_MAX_CELLS = 400_000`.
- Pure functions: `resolveInlineReviewStatus`, `resolveInlineReviewActiveStatus`, `resolveInlineReviewCopy`, `resolveInlineReviewStatusLabel`, `normalizeInlineReviewConfidence`, `resolveInlineReviewConfidenceTone`, `formatInlineReviewConfidence`, `tokenizeInlineReviewWords`, `computeInlineReviewDiff`, `sanitizeInlineReviewHref`, `inlineReviewHasRationale`, `inlineReviewLook(options)` (reactive `rootStyle`, `metaStyle`, `metaLeftStyle`, `statusStyle`, `statusLabelStyle`, `metaActionsStyle`, `sourceChipStyle`, `sourceLinkStyle`, `sourceLinkHoverStyle`, `sourceLinkFocusVisibleStyle`, `sourceLabelStyle`, `sourceLinkLabelStyle(hovered)`, `sourceIconTint(hovered)`, `bodyStyle`, `bodyTextStyle`, `diffRemovedStyle`, `diffAddedStyle`, `rationaleStyle`, `rationaleTextStyle`, `ink`, `secondaryInk`, `mutedInk`).
- `packages/tone/src/ui/inline-review.tsx` additionally exports `ToneInlineReview`, `ToneInlineReviewProps`, the `InlineReview` / `InlineReviewProps` aliases and re-exports the constants, helpers and types above.
