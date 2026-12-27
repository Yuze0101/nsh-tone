---
title: Chat Message
description: "ToneChatMessage — Tone UI's conversation message (bucket B: View/Text + ToneBadge + ToneAlert + ToneButton + ToneCopyButton): centred subtle system pill, end-aligned user header + max-w-xl 22pt bubble + copy/actions/tabular-time footer, assistant header + meta slot + 15pt/1.7 content with inline streaming caret (animate-pulse 1.5×15.75pt ink bar) + aborted badge + destructive error alert with Retry/Regenerate + citations slot + copy/actions/time footer, localized zh/en copy and dark tokens."
order: 90
group: core
---

# Chat Message

`ToneChatMessage` is Tone's conversation message, composed on NSH from
**View/Text + ToneBadge + ToneAlert + ToneButton + ToneCopyButton**. Three
roles: `system`, `user` and `assistant` (the runtime default when omitted).

**System**: the root is a centred horizontal row; the pill has `maxWidth: 576`
(Tone `max-w-xl` = 36rem), 6pt corners, 1pt `tone-border-subtle`,
`tone-bg-subtle` fill and 12/4pt padding; text is 13pt/400 muted, line height
19.5, centred and wrapping. String content uses the Text style; JSX renders
as given inside the pill.

**User**: the root is an end-aligned column (gap 6). The header (rendered when
`author` or `avatar` is given) is a row with 4pt horizontal padding (gap 8):
`author` at 13pt/500 secondary (string) or JSX, then the `avatar` slot. The
bubble is `maxWidth: 576`, 22pt corners (`radii.xl`), `tone-bg-subtle` fill,
16/10pt padding, with 15pt/400 ink text at `15 × 1.625` leading (24.375, Tone
`leading-relaxed`). The footer (rendered when `copyText`, `actions` or
`timestamp` is given) is an end-aligned wrapping row (gap 8, 4pt horizontal
padding): an optional ghost `ToneCopyButton` (sm, localized Copy/Copied/Copy
failed labels), the `actions` slot and 13pt tabular muted `timestamp`.

**Assistant**: the root is a stretched column (gap 8).

- **Header** (with `author` or `avatar`): row gap 8, `avatar` first and
  `author` after (13pt/500 secondary or JSX).
- **Meta** (`meta` non-empty): a full-width 8pt-gap column above the content
  (reasoning panels, tool traces, …).
- **Content**: full width, 15pt/400 ink text at `15 × 1.7` leading (25.5).
  String content renders as Text and, while `streaming`, appends a 1.5 × 1.05em
  (15.75pt) ink bar (1pt corners, `marginStart: 4`, `verticalAlign: −2.25`) as
  an **inline View**, so the caret wraps with the text; non-string JSX renders
  as given and while streaming the caret sits in a 26pt block wrapper row
  below it. The caret uses `animate-pulse` unless reduced motion is on.
- **Aborted badge**: when `status === "aborted"` and not streaming, a neutral
  `ToneBadge` reads "Generation stopped / 已中止生成"; it is hidden while
  streaming.
- **Error**: when `status === "error"` or `error` is given and not streaming,
  a destructive `ToneAlert` renders (paper subtle fill, `tone-danger-border`
  edge, 16pt corners, danger icon): the error copy (default "Generation failed.
  Please retry. / 生成失败，请重试。", overridden by `error` string or JSX) on
  the left and, with `onRetry`, a `secondary` sm "Retry / 重试" button
  (`refresh-cw` icon) on the right, in a wrapping space-between row gap 8.
- **Citations**: `citations` non-empty and not streaming render 2pt below the
  content.
- **Footer**: rendered when not streaming and `copyText`/`actions`/`timestamp`/
  `onRetry` is given, as a wrapping row (gap 8, `paddingTop: 2`): ghost sm
  `ToneCopyButton`, a ghost sm "Regenerate / 重新生成" button (`refresh-cw`
  icon) when `onRetry && !hasError`, the `actions` slot, and a far-end
  auto-start 13pt tabular muted `timestamp`. In the error state only the Retry
  in the alert is shown, never Regenerate (other footer items still render).

While `streaming` is true on an assistant card the root sets
`accessibilityState.busy` and hides the aborted badge, error alert, citations
and footer; the string content Text also sets `accessibilityLabel={content}` so
that text node's reader name excludes the inline caret object character.

```tsx
import { ToneChatMessage } from "nsh-tone";

function Thread() {
  return (
    <>
      <ToneChatMessage role="system" content="Context compacted — 12 earlier messages summarized." />
      <ToneChatMessage role="user" author="Ada" content="Explain the 3.4.2 release timeline." timestamp="09:14" />
      <ToneChatMessage
        role="assistant"
        author="Tone"
        content="The 3.4.2 release ships on Thursday."
        streaming={false}
        copyText="The 3.4.2 release ships on Thursday."
        timestamp="09:14"
      />
    </>
  );
}
```

## Types

```ts
export type ToneChatMessageRole = "user" | "assistant" | "system";
export type ToneChatMessageStatus = "normal" | "error" | "aborted";
```

## API — ToneChatMessage

`ToneChatMessage` (default export):

| Prop | Type | Default | Description |
|---|---|---|---|
| `role` | `ToneChatMessageRole` | required | `user` / `assistant` / `system` |
| `content` | `string \| JSX.Element` | required | Message content; strings are styled, JSX renders as given |
| `author` | `string \| JSX.Element` | — | Sender name in the header (13pt/500 secondary) |
| `avatar` | `JSX.Element` | — | Header avatar slot (un-sized; caller provides a ~24pt avatar) |
| `meta` | `JSX.Element` | — | Full-width meta slot above assistant content |
| `citations` | `JSX.Element` | — | Citations slot below assistant content (not streaming) |
| `timestamp` | `string` | — | Tabular muted footer time |
| `streaming` | `boolean` | `false` | Streaming: inline caret + busy, hides footer/aborted/error/citations |
| `status` | `ToneChatMessageStatus` | `"normal"` | Lifecycle: aborted badge / error alert |
| `error` | `string \| JSX.Element` | localized default | Error copy (its presence triggers the error alert) |
| `onRetry` | `() => void` | — | Retry in the error alert / Regenerate in the footer |
| `actions` | `JSX.Element` | — | Trailing footer actions slot |
| `copyText` | `string` | — | When given, renders a ghost sm copy button in the footer |
| `locale` | `string` | NSH `locale()` | `zh*` prefix → Chinese copy and copy labels |
| `accessibilityLabel` | `string \| null` | — | Root accessible label override (NSH addition) |
| `class` / `className` | `string` | — | Extra root classes |
| `style` | `ViewStyle` | — | Merged over the role layout style |
| `testID` | `string` | — | Root `testID`; suffixes below |

Test id suffixes: `-pill` (`-pill-text`), `-header` (`-author`, `-avatar`),
`-bubble` (`-bubble-text`), `-meta`, `-content` (`-content-text`, `-caret`,
`-caret-wrap` for streaming JSX), `-aborted-wrap` (`-aborted`), `-citations`,
`-footer` (`-copy`, `-regenerate`, `-actions`, `-timestamp`), and `-error`
(the `ToneAlert` root with its `-error-icon`, `-error-body`, …), inside it
`-error-row` / `-error-text` / `-retry`. Role constants are also exported as
aliases `ChatMessage`, `ChatMessageProps`, `ChatMessageRole`,
`ChatMessageStatus`.

## Look exports (`looks/chat-message.ts`)

- Types: `ToneChatMessageRole`, `ToneChatMessageStatus`,
  `ChatMessageLookOptions { role?, style? }`; constant
  `CHAT_MESSAGE_MAX_WIDTH = 576`.
- `chatMessageLook(options)` returns: `rootStyle` (role-selected system row /
  user end-aligned column / assistant stretch column + merged style),
  `systemPillStyle`, `systemTextStyle`, `userHeaderStyle`,
  `assistantHeaderStyle`, `avatarWrapStyle`, `authorStyle`, `userBubbleStyle`,
  `userBubbleTextStyle`, `userFooterStyle`, `metaStyle`, `contentStyle`,
  `assistantTextStyle`, `caretStyle`, `caretWrapStyle`, `abortedWrapStyle`,
  `errorRowStyle`, `errorTextStyle`, `citationsStyle`,
  `assistantFooterStyle`, `actionsSlotStyle`, `timestampStyle`,
  `assistantTimestampStyle`.

## Behavior and accessibility

- **Readers**: roots are plain Views (NSH has no `note`/`article` roles); the
  composed accessible name lists header, meta, content, citations, footer
  buttons and time in order, overridable via `accessibilityLabel`; a streaming
  assistant root reports `busy: true`.
- **Copy**: the footer `ToneCopyButton` writes `copyText` and flips its label
  to "Copied / 已复制" for 1600ms; Chinese labels follow `locale`.
- **Retry**: Retry in the error alert and Regenerate in the normal footer both
  call `onRetry`; the error state shows only Retry, avoiding duplicate entry
  points.
- **Theme**: pill, bubble, text, author, time, badge, alert and ghost buttons
  all read theme tokens reactively and follow light/dark.

## Measurements (900pt desktop, linux platform, light, 860pt column)

- System: root 860×30 at x=20, y=64; pill 391×30 at x=255, y=64 (fill
  `#fafafaff`, 1pt edge `#09090b0e`, 6pt corners); text 365×20 at x=268, y=69,
  13pt/400, line height 19.5, `#505056ff`.
- User: root 860×108 at x=20, y=112; header 62×24 at x=818, y=112; author
  22×19 at x=822, y=114 (13pt/500, line height 19.5, `#323236ff`); avatar
  24×24 at x=852, y=112; bubble 395×44 at x=485, y=142 (fill `#fafafaff`,
  22pt corners); bubble text 363×24 at x=501, y=152 (15pt/400, line height
  24.375, `#09090bff`); footer 190×28 at x=690, y=192; copy 75×28 at x=694;
  actions/Edit 55×28 at x=777; timestamp 36×20 at x=840, y=196 (13pt/400,
  line height 19.5, `#505056ff`). Composed name `Ada A Explain the release
  timeline for Tone 3.4.2. Copy Edit 09:14`.
- Assistant: root 860×151 at x=20, y=238; header 860×24 at y=238 (avatar 24×24
  at x=20; author 29×20 at x=52, y=240); meta 860×22 at x=20, y=270; content
  860×25 at x=20, y=300 (15pt/400, line height 25.5, `#09090bff`); citations
  860×18 at y=333 (content 860×16 at y=335); footer 860×30 at y=359; copy
  75×28 at x=20, y=361; regenerate 118×28 at x=103, y=361; actions/Share 62×28
  at x=229, y=361; timestamp 36×20 at x=844, y=365. Composed name `T Tone
  Reasoning · 3 steps The 3.4.2 release ships on Thursday. Migration is
  automatic for workspaces on the current schema. Sources: handbook.md Copy
  Regenerate Share 09:14`.
- Streaming/aborted: non-streaming aborted root 860×93 at x=20, y=407; content
  860×25 at y=407; badge wrapper 860×22 at y=440 (badge 137×22 at x=20, y=440);
  footer 860×30 at y=470; no caret. With streaming on the root is 860×25 at
  y=407, the inline caret is at x=234.5, y=415, 2×16 (1.5×15.75, 1pt corners,
  `#09090bff`), footer and aborted badge hide, root `busy: true`; the content
  Text reader name is `Streaming migration steps…` (the root composed name
  includes the inline object character U+FFFC). Streaming JSX: root 860×42 at
  x=20, y=746; JSX text 860×16 at y=746; caret wrapper 860×26 at y=762; caret
  2×16 at x=24, y=767.
- Error: root 860×113 at x=20, y=518; content 860×26 at y=518; alert 860×50 at
  x=20, y=552 (fill `#fafafaff`, edge `#f4d1d2ff`, 16pt corners, 15×15 icon at
  x=35, y=569); row 805×28 at x=60, y=563; default copy 247×22 at x=60, y=566
  (14pt/400, line height 22.68, `#323236ff`); Retry 82×28 at x=783, y=563;
  footer 860×21 at y=610 (timestamp only, 36×19 at x=844, y=612), no
  Regenerate. Custom error: root 860×79 at y=649; alert 860×45 at y=683; copy
  224×23 at x=60, y=694; no footer/retry.
- Zh: user root 860×104 at y=806; header 16×19 at x=864, y=806; author 林
  8×19 at x=868, y=806; bubble 98×45 at x=782, y=831; text 66×25 at x=798,
  y=841; footer 113×28 at x=767, y=882; copy 61×28 at x=771, y=882 (label
  `复制`); timestamp 36×20 at x=840, y=886. Zh error root 860×113 at y=928;
  alert 860×50 at y=961; copy `生成失败，请重试。` 70×23 at x=60, y=975; Retry
  61×28 at x=804, y=972 (label `重试`).
- Interactions: Regenerate/Retry/actions count independently (measured retries
  3, actions 2); copy writes `Explain the release timeline for Tone 3.4.2.` /
  the full answer / `总结一下发布说明` to the clipboard and flips the label to
  `Copied` / `已复制`.
- Dark: pill fill `#121213ff`, edge `#ffffff0f`; bubble fill `#121213ff`; alert
  fill `#121213ff`, edge `#e5484d57`; ghost regenerate edge `#00000000`;
  content `#fafafaff`; system text `#b4b4baff`; author `#d4d4d8ff`; timestamp
  `#b4b4baff`; switching back restores `#fafafaff` / `#09090b0e` /
  `#f4d1d2ff` / `#09090bff`.

## Differences from Tone

- **Semantic elements**: Tone uses `<article>` and `role="note"`; NSH has
  neither role, so roots are plain Views (optional `accessibilityLabel`) and
  readers compose the name.
- **Enter/footer motion**: Tone animates message entry (opacity/y/scale) and
  footer/caret enter-exit with Motion; NSH renders statically with no enter or
  exit animation.
- **Streaming caret**: Tone pulses opacity 0.18↔0.95 over 950ms with
  `@keyframes tone-stream-caret`; NSH uses an inline View with `animate-pulse`
  (1↔0.5), disabled under reduced motion. String-content carets are inline
  Views inside Text, so the root composed reader name contains one object
  replacement character U+FFFC; the content Text carries a clean
  `accessibilityLabel`.
- **JSX content caret**: non-string content cannot be placed inline in Text, so
  the caret renders below it in a 26pt block wrapper row.
- **Icons**: the bundled Lucide subset has no `rotate-ccw`; Retry/Regenerate
  use `refresh-cw` (ToneButton sm icons 14pt; Tone draws 12pt).
- **Wrapping**: Tone's `.tone-wrap-phrase` (`overflow-wrap: break-word`,
  `text-wrap: pretty`, `word-break: auto-phrase`) has no NSH style-key
  equivalent, so platform default wrapping applies.
- **Copy labels**: NSH `ToneCopyButton` does not localize itself, so
  ChatMessage passes the Chinese labels explicitly.
- **Container and props**: no HTML attribute passthrough (`...rest`, `ref`,
  `data-*`); an `accessibilityLabel` addition names the NSH root; no `key`
  prop.
