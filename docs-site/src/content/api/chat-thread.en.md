---
title: Chat Thread
description: "ToneChatThread — Tone UI's conversation stream with smart stick-to-bottom adapted to NSH Views, `nsh` Scroll, `nsh/base` Button, ToneBadge, ToneAlert, ToneCopyButton, ToneSpinner, ToneIcon and `signal`: a `surface` panel (22pt corners, 1pt `tone-border`, clipped) around a vertical scroll area (role log in Tone) whose 740pt-max centred column (16pt padding, 20pt gaps) holds centred 13pt muted system chips (`subtle` fill, 6pt corners), right-aligned 15pt user bubbles (`subtle` fill, 22pt corners, 16×10pt padding, 85% max width) and full-width 15pt assistant turns with an optional 13pt muted author/timestamp header (4pt side padding, 8pt gap), an 8pt-gap meta slot, an aborted neutral badge or destructive error alert (8pt top margin), a streaming strip (12pt spinner + 13pt/500 accent-ink \"Generating…\" label + 28pt outlined Stop button with 8pt stop block) and an assistant footer (2pt top margin, 6pt gaps) with a 24pt round branch switcher (`chevron-left` / mono `current / total` / `chevron-right`), ghost Copy, 28pt thumbs up/down toggles (success-soft/success-ink or danger-soft/danger-ink while pressed), a 28pt ghost Regenerate button (`refresh-cw`) and custom actions; while pinned within 64pt of the bottom the thread follows new content and streaming growth, an upward scroll unpins and floats a glass \"Jump to latest\" pill (14pt from the bottom, 14×6pt padding, 6pt gaps, arrow-down, optional spinner while streaming)."
order: 140
group: core
---

# Chat Thread

`ToneChatThread` is Tone's **conversation stream with smart stick-to-bottom**: a rounded surface panel with an internally scrolling centred message column, user bubbles, assistant turns with meta, notices, streaming strips and action footers (branch switcher, copy, feedback, regenerate, custom actions), plus a floating glass "Jump to latest" pill that appears once the user scrolls away from the bottom. Tone builds it with React refs/ResizeObserver/wheel/touch listeners, `AnimatePresence`, Framer Motion springs, `ToneGlass`, `ToneBadge`, `ToneAlert`, `ToneCopyButton` and `ToneSpinner`; on NSH the look layer holds all pure copy / streaming / footer / feedback / scroll-distance helpers and token styles, while `ui/chat-thread.tsx` composes `View`, `Text`, `Scroll`, `Button` (`nsh/base`), ToneBadge, ToneAlert, ToneCopyButton, ToneSpinner, ToneIcon and `signal`/`effect`.

`looks/chat-thread.ts` exports the types, constants, pure helpers and `chatThreadLook`; `ui/chat-thread.tsx` renders the component and re-exports the helpers, constants and types. Both are exported from `nsh-tone` (and the looks/ui barrels). Five Lucide glyphs were added to the bundled subset for this pattern: `chevron-left`, `thumbs-up`, `thumbs-down`, `arrow-down` and `square` (subset now 53 icons; the stop glyph is drawn as an 8pt filled block instead of `square`).

## Layout and token geometry

| Part | Value |
|---|---|
| Root panel | `surface` fill, 1pt `tone-border`, `radii.xl` (22) corners, clipped, column layout, `minHeight: 0`, width 100%; extra `style` merges last (give it a height, e.g. `{ height: 340 }`) |
| Live region | Visually hidden 1×1pt absolute box at the top-left (opacity 0, clipped, no pointer events) with `accessibilityLiveRegion="polite"` holding "Assistant is generating a response" / "助手正在生成回复" while `streaming` (empty otherwise) |
| Scroll area | `Scroll` growing/shrinking with `minHeight: 0`, width 100%; extra `scrollStyle` merges over it and `scrollClassName` is passed as classes |
| Content column | Width 100%, max 740pt, centred (`alignSelf: center`), column, 20pt gaps, 16pt padding |
| Empty state | When `messages` is empty: `emptyState` if supplied, else a centred 14pt/21 `tone-text-muted` "Start a new conversation" / "开始一段新对话" with 48pt vertical padding |
| System message | Centred row holding a `subtle` chip (6pt corners, 1pt `tone-border-subtle` edge, 12×4pt padding) with 13pt/19.5 `tone-text-muted` text |
| Message article | Full width, column, 6pt gap; user turns align children to the end, assistant turns to the start |
| Author/timestamp header | Row (centre, 8pt gap, 4pt side padding): 13pt/19.5/500 `tone-text-secondary` author and 13pt/19.5 tabular `tone-text-muted` timestamp |
| Assistant meta | Directly above the bubble: full-width column with 8pt gaps around the `meta` node |
| User bubble | Max 85% width, `subtle` fill, `radii.xl` (22) corners, 16×10pt padding, 15pt/22.5 `tone-ink` text |
| Assistant bubble | Full-width, 15pt/22.5 `tone-ink` text |
| Aborted notice | `status="aborted"` (not streaming): 8pt top margin and a neutral `ToneBadge` "Generation stopped" / "已中止生成" |
| Error notice | `status="error"` or `error` (not streaming): 8pt top margin and a destructive `ToneAlert` showing `error` or "Generation failed. Please retry." / "生成失败，请重试。" |
| Streaming strip | When the message is streaming (`msg.streaming`, or thread `streaming` on the last assistant turn): 8pt top margin, wrapped row (8pt gap) with a 6pt-gap group — 12×12pt hidden spinner wrap (`ToneSpinner` 12pt accent) + 13pt/19.5/500 `tone-accent-ink` "Generating…" / "正在生成…" label — and, only when `onStop` is supplied, a 28pt Stop button (row, 4pt gap, `radii.md` 10 corners, 1pt `tone-border` on `subtle`, 10pt side padding, hover `tone-border-hover`, focus ring) holding an 8pt rounded stop block and the 13pt/500 `tone-text-secondary` (ink on hover) stop label |
| Footer | Shown when the message is not a system/streaming message and has a branch or (for assistant turns) copy text, regenerate, feedback callbacks or actions: 2pt top margin, wrapped row, 6pt gaps |
| Branch switcher | Only when `branch.total > 1`: row (2pt gap) with 24pt round buttons (`chevron-left` / `chevron-right` 12pt glyph, `tone-text-secondary` turning ink on hover, `hover` fill on hover, disabled opacity 0.35 and pressed state refused) around a mono 13pt/19.5/500 tabular `tone-text-secondary` `current / total` label (4pt side padding) |
| Copy button | Assistant turns with `copyText`: ghost sm `ToneCopyButton` ("Copy" / "Copied"; zh 复制 / 已复制) |
| Feedback buttons | Always rendered for assistant footers (non-streaming): 28×28pt, `radii.md` (10), centred 13pt thumbs-up / thumbs-down glyphs (`tone-text-muted`, ink on hover, `hover` fill); pressed up is `tone-success-soft` with `tone-success-ink`, pressed down is `tone-danger-soft` with `tone-danger-ink`; `aria-pressed` state exposed; focus ring |
| Regenerate button | Assistant turns with `onRegenerate` (message or thread level): 28pt ghost row (4pt gap, 8pt side padding, `radii.md` 10, `refresh-cw` 12pt glyph + 13pt/19.5 label `tone-text-muted` turning ink and `hover` fill while hovered), focus ring |
| Custom actions | `actions` node rendered after the built-in actions inside the footer |
| Jump pill | Only while unpinned: absolute layer spanning the panel width 14pt above the bottom (`zIndex: 10`, 16pt side padding, `pointerEvents: box-none`) centring a floating-glass `pill` surface (1pt edge, 9999 corners, blurred/tinted fill, matte shadow) around a 14×6pt button (6pt gap, 9999 corners, focus ring) with optional 12pt spinner (streaming), 13pt/19.5/500 `tone-ink` "Jump to latest" / "回到底部" label and a 13pt `arrow-down` glyph |

## Logic, copy and behaviour

- **Copy** (`resolveChatThreadCopy`): `zh*` → `开始一段新对话` / `正在生成…` / `停止生成` / `已中止生成` / `生成失败，请重试。` / `回到底部` / `复制` / `已复制` / `有帮助` / `无帮助` / `重新生成` / `消息分支版本` / `上一版本` / `下一版本` / `助手正在生成回复`; otherwise the English strings above. `locale` defaults to NSH `locale()`. `resolveChatThreadStopLabel(stopLabel, locale)` returns `stopLabel` when defined, else the localized default `Stop generating` / `停止生成`.
- **Streaming resolution** (`isChatMessageStreaming`): a message streams when its own `streaming` flag is true, or when thread `streaming` is true and the message is an assistant turn that is last in the list. Only streaming messages show the generating strip; their footer is suppressed.
- **Footer visibility** (`showChatMessageFooter`): false for system messages and streaming messages; true when a branch is present; false for user turns without a branch; for assistant turns true when any of `copyText`, regenerate capability (`msg.onRegenerate || onRegenerate`), feedback capability (`msg.onFeedback || onFeedback`) or `actions` is present.
- **Feedback resolution and toggle** (`resolveChatMessageFeedback`, `toggleChatFeedback`): an explicit `message.feedback` (including `null`) wins; otherwise the thread's internal map (default `null`). Pressing the active choice clears it (`null`); pressing the other selects it. When `message.feedback` is undefined the thread updates its internal map; both `msg.onFeedback(next)` and `onFeedback(id, next)` fire on every toggle.
- **Branch navigation**: pressed left fires `branch.onPrev?.()` then `branch.onChange?.(current - 1)` when `current > 1`; pressed right fires `branch.onNext?.()` then `branch.onChange?.(current + 1)` when `current < total`. The buttons are disabled at either end and the label is `${current} / ${total}` (`formatChatBranchLabel`).
- **Scroll math** (`chatThreadDistance`, `isChatThreadPinned`, `shouldChatThreadUnpin`): `distance = max(0, contentHeight − offsetY − viewportHeight)` (non-finite inputs count as 0); the thread is pinned while `distance <= stickThreshold` (non-finite threshold falls back to 64); an upward move (`nextOffset < prevOffset − 2`) with more than 4pt left unpins immediately.
- **Stick-to-bottom**: while pinned, content growth (new messages, appended turns, streaming text) and message-list changes scroll the `Scroll` to `max(0, contentHeight − viewportHeight)`. Scrolling upward (via any scroll gesture) unpins and shows the glass Jump pill; appending content while unpinned leaves the viewport where it is and keeps the pill. Pressing the pill animates back to the bottom (NSH `Scroll` animation unless reduced motion), pins immediately and hides the pill; intermediate scroll events during the programmatic animation do not re-unpin. Reaching within the threshold again (e.g. scrolling down manually) re-pins and hides the pill.
- **Empty state**: `emptyState` replaces the default text; `messages.length === 0` renders no message articles.
- **Leading slot**: `leading` renders at the top of the scroll column before the messages (e.g. a "Show earlier" control); its wrapper carries the `-leading` testID suffix.
- **Thread switching**: changing `resetKey` drops scroll momentum, re-pins the thread and jumps to the new bottom, and resets the internal feedback map; rows are keyed by message `id`, so unchanged messages keep their views while the list updates.
- **Deviations**: message enter/exit motion, layout animation and the pill transition are instant (no `AnimatePresence`/Framer Motion); the `.tone-shimmer-text` gradient "Generating…" label is a static `tone-accent-ink` label; wheel and touch gestures are inferred from scroll offsets (`onScroll` distance/offset) instead of React `onWheel`/`onTouchStart`/`onTouchMove`; programmatic scrolling uses NSH `Scroll` `scrollTo` animation (no `performance.now()` guard window); content/viewport sizes come from `onScroll` metrics and `onLayout` instead of `ResizeObserver`; the stop glyph is an 8pt filled rounded View instead of the Lucide `square`; the `sr-only` polite live region is an absolute 1×1pt opacity-0 View; the scroll area has no `role="log"` (NSH `AccessibilityRole` has no log role); `ToneGlass` is approximated with `glassSurfaceLook("pill")`; haptics and sounds are no-ops; `className` / `class` / `scrollClassName` / `scrollStyle` / `testID` / `style` are NSH additions; `data-tone-chat-thread` and arbitrary HTML attributes do not apply.

## Accessibility

- The live region announces "Assistant is generating a response" / "助手正在生成回复" politely while `streaming` (visually hidden 1×1pt box, empty when idle).
- Copy is a `ToneCopyButton` with visible "Copy"/"Copied" (zh 复制/已复制); feedback buttons are `Button`s labelled "Helpful" / "Not helpful" (zh 有帮助 / 无帮助) exposing `pressed` state (`"true"`/`"false"`); Regenerate is a `Button` labelled "Regenerate" / "重新生成" with its visible label text; all have focus rings.
- The branch switcher is a `group` labelled "Message branch versions" / "消息分支版本" with round buttons labelled "Previous branch" / "Next branch" (zh 上一版本 / 下一版本) that expose disabled state at either end; the counter is mono tabular text.
- System chips, author/timestamp headers, user/assistant text and notices are plain text in reading order; aborted badges are neutral `ToneBadge`s and error notices are destructive `ToneAlert`s (`role="alert"`, body text is the error or localized fallback).
- The streaming strip's spinner and the stop block are hidden from accessibility (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`), so the "Generating…" label and the Stop button's explicit accessible name (`stopLabel` or localized default) are announced once.
- The Jump pill button has the accessible label "Jump to latest" / "回到底部" and a focus ring; its optional spinner is hidden from accessibility. Message JSX content keeps its own semantics.

## API — `ToneChatThread`

| Prop | Type | Notes |
|---|---|---|
| `messages` | `ReadonlyArray<ToneChatThreadMessage>` | Ordered thread messages |
| `streaming` | `boolean = false` | Sticks to bottom while pinned; marks the last assistant turn as streaming; fills the live region; adds a spinner to the Jump pill |
| `onStop` | `() => void` | When set, the streaming strip renders the Stop button calling it |
| `stopLabel` | `string` | Custom stop label (default "Stop generating" / "停止生成") |
| `stickThreshold` | `number = 64` | Distance from the bottom within which the view stays pinned (non-finite → 64) |
| `emptyState` | `JSX.Element` | Custom empty-state content |
| `leading` | `JSX.Element` | Optional content rendered at the top of the scroll column before the messages |
| `onFeedback` | `(messageId: string, value: ToneChatFeedback) => void` | Fired on every thumb toggle with `"up"`, `"down"` or `null` |
| `onRegenerate` | `(messageId: string) => void` | Fired when an assistant turn's Regenerate is pressed |
| `locale` | `string` | Copy locale (`zh*` → Chinese); default NSH `locale()` |
| `className` / `class` | `string` | Extra classes for the panel |
| `scrollClassName` | `string` | Extra classes for the scroll area |
| `testID` | `string` | Root test ID; slot suffixes listed below |
| `style` | `ViewStyle` | Extra root style merged last (e.g. `{ height: 340 }`) |
| `scrollStyle` | `ViewStyle` | Extra style merged over the scroll area |
| `contentStyle` | `ViewStyle` | Extra style merged over the content column (e.g. `{ paddingTop: 96 }`) |
| `resetKey` | `string \| number` | Identifier that resets scroll pinning and message feedback when it changes (e.g. the active thread id) |

`ToneChatThreadMessage`: `{ id, role: "user" | "assistant" | "system", author?, timestamp?, content: JSX.Element | string, copyText?, streaming?, status?: "normal" | "error" | "aborted", error?, branch?: ToneMessageBranch, feedback?: "up" | "down" | null, onFeedback?, onRegenerate?, actions?: JSX.Element, meta?: JSX.Element }`. `ToneMessageBranch`: `{ current, total, onPrev?, onNext?, onChange? }`.

### testID suffixes

- Root panel: the bare `testID`; live region `-live` and `-live-text`; scroll `-scroll`; content column `-content`; leading slot `-leading`; empty state `-empty` and `-empty-text`.
- System message: `-system-row-${id}`, `-system-${id}`, `-system-text-${id}` (string content).
- Message: `-msg-${id}`, `-header-${id}`, `-author-${id}`, `-ts-${id}`, `-meta-${id}` (assistant meta), `-bubble-${id}`, `-text-${id}` (string content), `-aborted-${id}` / `-aborted-badge-${id}`, `-error-${id}` / `-error-alert-${id}`.
- Streaming: `-streaming-${id}`, `-streaming-inner-${id}`, `-streaming-spinner-${id}`, `-generating-${id}`, and (with `onStop`) `-stop-${id}`, `-stop-block-${id}`, `-stop-label-${id}`.
- Footer: `-footer-${id}`; branch: `-branch-${id}`, `-branch-prev-${id}`, `-branch-label-${id}`, `-branch-next-${id}`; copy `-copy-${id}`; feedback `-feedback-up-${id}`, `-feedback-down-${id}`; regenerate `-regenerate-${id}`, `-regenerate-label-${id}`.
- Jump pill: `-jump`, `-jump-pill`, `-jump-button`, `-jump-spinner` (streaming), `-jump-label`.

## Look exports and pure helpers

`packages/tone/src/looks/chat-thread.ts`:

- Types: `ToneChatFeedback`, `ToneChatRole`, `ToneChatThreadStatus`, `ToneMessageBranch`, `ToneChatThreadMessage`, `ToneChatThreadCopy`, `ChatThreadLookOptions`.
- Constants: `CHAT_THREAD_MAX_WIDTH = 740`, `CHAT_THREAD_PAD_X = 16`, `CHAT_THREAD_PAD_Y = 16`, `CHAT_THREAD_CONTENT_GAP = 20`, `CHAT_THREAD_EMPTY_PAD_Y = 48`, `CHAT_THREAD_MSG_GAP = 6`, `CHAT_THREAD_META_GAP = 8`, `CHAT_THREAD_META_PAD_X = 4`, `CHAT_THREAD_USER_MAX_WIDTH = "85%"`, `CHAT_THREAD_USER_PAD_X = 16`, `CHAT_THREAD_USER_PAD_Y = 10`, `CHAT_THREAD_SYSTEM_PAD_X = 12`, `CHAT_THREAD_SYSTEM_PAD_Y = 4`, `CHAT_THREAD_SYSTEM_RADIUS = 6`, `CHAT_THREAD_FOOTER_MARGIN_TOP = 2`, `CHAT_THREAD_FOOTER_GAP = 6`, `CHAT_THREAD_BRANCH_GLYPH = 12`, `CHAT_THREAD_BRANCH_BUTTON = 24`, `CHAT_THREAD_ACTION_BUTTON = 28`, `CHAT_THREAD_ACTION_RADIUS = 10`, `CHAT_THREAD_ACTION_GLYPH = 13`, `CHAT_THREAD_REGENERATE_HEIGHT = 28`, `CHAT_THREAD_REGENERATE_PAD_X = 8`, `CHAT_THREAD_REGENERATE_GLYPH = 12`, `CHAT_THREAD_STREAMING_MARGIN_TOP = 8`, `CHAT_THREAD_STREAMING_GAP = 8`, `CHAT_THREAD_SPINNER_SIZE = 12`, `CHAT_THREAD_GENERATING_GAP = 6`, `CHAT_THREAD_STOP_HEIGHT = 28`, `CHAT_THREAD_STOP_RADIUS = 10`, `CHAT_THREAD_STOP_PAD_X = 10`, `CHAT_THREAD_STOP_GAP = 4`, `CHAT_THREAD_STOP_BLOCK = 8`, `CHAT_THREAD_NOTICE_MARGIN_TOP = 8`, `CHAT_THREAD_JUMP_BOTTOM = 14`, `CHAT_THREAD_JUMP_PAD_X = 16`, `CHAT_THREAD_JUMP_PILL_PAD_X = 14`, `CHAT_THREAD_JUMP_PILL_PAD_Y = 6`, `CHAT_THREAD_JUMP_GAP = 6`, `CHAT_THREAD_JUMP_ARROW = 13`, `CHAT_THREAD_STICK_THRESHOLD = 64`, `CHAT_THREAD_LIVE_SIZE = 1`, `CHAT_THREAD_BRANCH_DISABLED_OPACITY = 0.35`.
- Pure functions: `resolveChatThreadCopy`, `resolveChatThreadStopLabel`, `isChatMessageStreaming`, `resolveChatMessageFeedback`, `toggleChatFeedback`, `showChatMessageFooter`, `chatThreadDistance`, `isChatThreadPinned`, `shouldChatThreadUnpin`, `formatChatBranchLabel`, `chatThreadLook(options)` (reactive `rootStyle`, `liveRegionStyle`, `scrollStyle`, `contentStyle`, `emptyWrapStyle`, `emptyTextStyle`, `systemRowStyle`, `systemBubbleStyle`, `systemTextStyle`, `messageStyle(role)`, `headerStyle`, `authorStyle`, `timestampStyle`, `metaSlotStyle`, `messageTextStyle`, `bubbleStyle(role)`, `abortedWrapStyle`, `errorWrapStyle`, `streamingWrapStyle`, `streamingInnerStyle`, `spinnerWrapStyle`, `generatingLabelStyle`, `stopButtonStyle`, `stopButtonHoverStyle`, `stopButtonFocusVisibleStyle`, `stopTextStyle(hovered)`, `stopBlockStyle(hovered)`, `footerStyle`, `branchGroupStyle`, `branchButtonStyle(disabled)`, `branchButtonHoverStyle`, `branchButtonFocusVisibleStyle`, `branchGlyphTint(hovered)`, `branchLabelStyle`, `feedbackButtonStyle(active, kind, hovered)`, `feedbackFocusVisibleStyle`, `feedbackIconTint(active, kind, hovered)`, `regenerateButtonStyle(hovered)`, `regenerateTextStyle(hovered)`, `regenerateIconTint(hovered)`, `regenerateFocusVisibleStyle`, `jumpWrapStyle`, `jumpPillStyle`, `jumpButtonStyle`, `jumpFocusVisibleStyle`, `jumpLabelStyle`, `jumpSpinnerWrapStyle`, `ink`, `secondaryInk`, `mutedInk`, `accentInk`).
- `packages/tone/src/ui/chat-thread.tsx` additionally exports `ToneChatThread`, `ToneChatThreadProps`, the `ChatThread` / `ChatThreadProps` aliases and a default export, and re-exports the constants, helpers and types above.
