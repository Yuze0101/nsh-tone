---
title: 对话流
description: ToneChatThread —— Tone UI 的智能贴底对话流，适配到 NSH View、`nsh` Scroll、`nsh/base` Button、ToneBadge、ToneAlert、ToneCopyButton、ToneSpinner、ToneIcon 与 `signal`：`surface` 面板（22pt 圆角、1pt `tone-border`、裁剪）包裹纵向滚动区（Tone 中为 role log），其 740pt 上限居中列（16pt 内边距、20pt 间距）包含居中 13pt muted 系统芯片（`subtle` 底、6pt 圆角）、右对齐 15pt 用户气泡（`subtle` 底、22pt 圆角、16×10pt 内边距、最大宽 85%）与全宽 15pt 助手回合，附带可选 13pt muted 作者/时间头（4pt 侧内距、8pt 间距）、8pt 间距 meta 槽、中止 neutral 徽章或 destructive 错误提示（顶距 8pt）、流式条（12pt 旋转指示器 + 13pt/500 accent-ink「正在生成…」标签 + 带 8pt 停止方块的 28pt 描边 Stop 按钮）以及助手页脚（顶距 2pt、6pt 间距）：24pt 圆形分支切换器（`chevron-left` / 等宽 `当前 / 总数` / `chevron-right`）、ghost Copy、28pt 点赞/点踩切换（按下时 success-soft/success-ink 或 danger-soft/danger-ink）、28pt ghost「重新生成」按钮（`refresh-cw`）与自定义动作；在底部 64pt 内保持贴底跟随新内容与流式增长，向上滚动则取消贴底并浮出玻璃「回到底部」胶囊（距底 14pt、14×6pt 内边距、6pt 间距、arrow-down、流式时附带旋转指示器）。
order: 140
group: core
---

# 对话流

`ToneChatThread` 是 Tone 的**智能贴底对话流**：圆角 surface 面板内含居中的消息列、用户气泡、带 meta/提示/流式条/动作页脚的助手回合（分支切换、复制、反馈、重新生成、自定义动作），以及用户滚离底部时出现的玻璃「回到底部」胶囊。Tone 使用 React ref/ResizeObserver/wheel/touch 监听、`AnimatePresence`、Framer Motion 弹簧、`ToneGlass`、`ToneBadge`、`ToneAlert`、`ToneCopyButton` 与 `ToneSpinner` 实现；在 NSH 上，look 层承载所有纯文案 / 流式 / 页脚 / 反馈 / 滚动距离辅助函数与令牌样式，`ui/chat-thread.tsx` 组合 `View`、`Text`、`Scroll`、`Button`（`nsh/base`）、ToneBadge、ToneAlert、ToneCopyButton、ToneSpinner、ToneIcon 与 `signal`/`effect`。

`looks/chat-thread.ts` 导出类型、常量、纯函数与 `chatThreadLook`；`ui/chat-thread.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。为该模式向内置图标子集新增五个 Lucide 图标：`chevron-left`、`thumbs-up`、`thumbs-down`、`arrow-down`、`square`（子集现为 53 个图标；停止符号实际以 8pt 填充方块绘制而非 `square`）。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 根面板 | `surface` 底色，1pt `tone-border`，`radii.xl`（22）圆角，裁剪，纵向布局，`minHeight: 0`，宽 100%；附加 `style` 最后合并（需给出高度，如 `{ height: 340 }`） |
| 实时区域 | 位于左上角、视觉隐藏的 1×1pt 绝对定位盒（透明度 0、裁剪、不接收指针），`accessibilityLiveRegion="polite"`，`streaming` 时包含「Assistant is generating a response」/「助手正在生成回复」（其余为空） |
| 滚动区 | `Scroll` 可增可缩，`minHeight: 0`，宽 100%；附加 `scrollStyle` 合并其上，`scrollClassName` 作为 class 传入 |
| 内容列 | 宽 100%，最大 740pt，居中（`alignSelf: center`），纵向，20pt 间距，16pt 内边距 |
| 空状态 | `messages` 为空时：优先 `emptyState`，否则居中 14pt/21 `tone-text-muted`「Start a new conversation」/「开始一段新对话」，上下内边距 48pt |
| 系统消息 | 居中行包裹 `subtle` 芯片（6pt 圆角、1pt `tone-border-subtle` 边、12×4pt 内边距），文本 13pt/19.5 `tone-text-muted` |
| 消息文章 | 全宽、纵向、6pt 间距；用户回合子项末端对齐，助手回合起始对齐 |
| 作者/时间头 | 横向（居中、8pt 间距、4pt 侧内距）：13pt/19.5/500 `tone-text-secondary` 作者与 13pt/19.5 tabular `tone-text-muted` 时间 |
| 助手 meta | 位于气泡正上方：全宽纵向列，8pt 间距包裹 `meta` 节点 |
| 用户气泡 | 最大宽 85%，`subtle` 底，`radii.xl`（22）圆角，16×10pt 内边距，15pt/22.5 `tone-ink` 文本 |
| 助手气泡 | 全宽，15pt/22.5 `tone-ink` 文本 |
| 中止提示 | `status="aborted"`（非流式）：顶距 8pt 与 neutral `ToneBadge`「Generation stopped」/「已中止生成」 |
| 错误提示 | `status="error"` 或 `error`（非流式）：顶距 8pt 与 destructive `ToneAlert`，显示 `error` 或「Generation failed. Please retry.」/「生成失败，请重试。」 |
| 流式条 | 消息处于流式（`msg.streaming`，或线程 `streaming` 且为最后一个助手回合）：顶距 8pt，换行行（8pt 间距），内含 6pt 间距组 —— 12×12pt 隐藏旋转容器（`ToneSpinner` 12pt accent）+ 13pt/19.5/500 `tone-accent-ink`「Generating…」/「正在生成…」标签 —— 以及仅在提供 `onStop` 时的 28pt Stop 按钮（横向、4pt 间距、`radii.md` 10 圆角、`subtle` 底 1pt `tone-border`、10pt 侧内距、悬停 `tone-border-hover`、聚焦环），内含 8pt 圆角停止方块与 13pt/500 `tone-text-secondary`（悬停 ink）停止标签 |
| 页脚 | 非系统且非流式，且有分支或（助手回合）复制文本、重新生成、反馈回调或动作时显示：顶距 2pt、换行行、6pt 间距 |
| 分支切换器 | 仅 `branch.total > 1`：行（2pt 间距）内为 24pt 圆形按钮（`chevron-left` / `chevron-right` 12pt 图标，`tone-text-secondary` 悬停变 ink，悬停 `hover` 底，禁用透明度 0.35 且拒绝按压）夹着等宽 13pt/19.5/500 tabular `tone-text-secondary` 的 `当前 / 总数` 标签（4pt 侧内距） |
| 复制按钮 | 有 `copyText` 的助手回合：ghost sm `ToneCopyButton`（「Copy」/「Copied」；中文 复制 / 已复制） |
| 反馈按钮 | 助手页脚（非流式）始终渲染：28×28pt、`radii.md`（10）、居中 13pt 点赞/点踩图标（`tone-text-muted`，悬停 ink、`hover` 底）；按下赞为 `tone-success-soft` + `tone-success-ink`，按下踩为 `tone-danger-soft` + `tone-danger-ink`；暴露 `aria-pressed` 状态；聚焦环 |
| 重新生成按钮 | 有 `onRegenerate`（消息或线程级）的助手回合：28pt ghost 行（4pt 间距、8pt 侧内距、`radii.md` 10、`refresh-cw` 12pt 图标 + 13pt/19.5 标签 `tone-text-muted`，悬停变 ink 且 `hover` 底），聚焦环 |
| 自定义动作 | `actions` 节点渲染在内置动作之后的页脚内 |
| 跳转胶囊 | 仅取消贴底时：覆盖面板宽度的绝对定位层，距底部 14pt（`zIndex: 10`、16pt 侧内距、`pointerEvents: box-none`），居中浮动玻璃 `pill` 表面（1pt 边、9999 圆角、模糊/染色底、哑光阴影）包裹 14×6pt 按钮（6pt 间距、9999 圆角、聚焦环），内含可选 12pt 旋转指示器（流式）、13pt/19.5/500 `tone-ink`「Jump to latest」/「回到底部」标签与 13pt `arrow-down` 图标 |

## 逻辑、文案与行为

- **文案**（`resolveChatThreadCopy`）：`zh*` → `开始一段新对话` / `正在生成…` / `停止生成` / `已中止生成` / `生成失败，请重试。` / `回到底部` / `复制` / `已复制` / `有帮助` / `无帮助` / `重新生成` / `消息分支版本` / `上一版本` / `下一版本` / `助手正在生成回复`；其余为上述英文字符串。`locale` 默认取 NSH `locale()`。`resolveChatThreadStopLabel(stopLabel, locale)` 在 `stopLabel` 有定义时返回它，否则返回本地化默认值 `Stop generating` / `停止生成`。
- **流式判定**（`isChatMessageStreaming`）：消息自身 `streaming` 为 true，或线程 `streaming` 为 true 且消息是列表最后一个助手回合时处于流式。仅流式消息显示生成条；其页脚被抑制。
- **页脚可见性**（`showChatMessageFooter`）：系统消息与流式消息为 false；存在分支时为 true；无分支的用户回合为 false；助手回合在存在 `copyText`、重新生成能力（`msg.onRegenerate || onRegenerate`）、反馈能力（`msg.onFeedback || onFeedback`）或 `actions` 时任一项时为 true。
- **反馈解析与切换**（`resolveChatMessageFeedback`、`toggleChatFeedback`）：显式 `message.feedback`（含 `null`）优先；否则取线程内部映射（默认 `null`）。按下当前选项会清除（`null`）；按下另一选项则选中它。`message.feedback` 未定义时线程更新内部映射；每次切换都触发 `msg.onFeedback(next)` 与 `onFeedback(id, next)`。
- **分支导航**：按下左键在 `current > 1` 时先调用 `branch.onPrev?.()` 再调用 `branch.onChange?.(current - 1)`；右键在 `current < total` 时先调用 `branch.onNext?.()` 再调用 `branch.onChange?.(current + 1)`。两端按钮禁用，标签为 `${current} / ${total}`（`formatChatBranchLabel`）。
- **滚动数学**（`chatThreadDistance`、`isChatThreadPinned`、`shouldChatThreadUnpin`）：`distance = max(0, contentHeight − offsetY − viewportHeight)`（非有限输入按 0）；`distance <= stickThreshold` 时保持贴底（阈值非有限回退 64）；向上移动（`nextOffset < prevOffset − 2`）且剩余超过 4pt 时立即取消贴底。
- **智能贴底**：贴底状态下内容增长（新消息、追加回合、流式文本）与消息列表变化都会把 `Scroll` 滚动到 `max(0, contentHeight − viewportHeight)`。向上滚动（任意滚动手势）取消贴底并显示玻璃跳转胶囊；取消贴底时追加内容不会移动视口，胶囊保留。按下胶囊动画滚动到底部（非减少动效时使用 NSH `Scroll` 动画），立即重新贴底并隐藏胶囊；程序化动画期间的中间滚动事件不会再次取消贴底。手动滚回阈值内会重新贴底并隐藏胶囊。
- **空状态**：`emptyState` 替换默认文本；`messages.length === 0` 时不渲染消息文章。
- **顶部插槽**：`leading` 渲染在滚动列顶部、消息之前（例如「显示更早消息」按钮）；其包装节点带 `-leading` testID 后缀。
- **切换会话**：`resetKey` 变化时丢弃滚动惯性、重新贴底并滚到新底部，同时清空内部反馈映射；消息行按 `id` 作为 key 复用，未变化的消息在列表更新时保留原有视图。
- **偏差**：消息进出场、布局动画与胶囊过渡为即时（无 `AnimatePresence`/Framer Motion）；`.tone-shimmer-text` 渐变「Generating…」标签改为静态 `tone-accent-ink` 标签；滚轮与触摸手势由滚动偏移推断（`onScroll` 距离/偏移）而非 React `onWheel`/`onTouchStart`/`onTouchMove`；程序化滚动使用 NSH `Scroll` 的 `scrollTo` 动画（无 `performance.now()` 保护窗口）；内容/视口尺寸来自 `onScroll` 指标与 `onLayout` 而非 `ResizeObserver`；停止符号为 8pt 填充圆角 View 而非 Lucide `square`；`sr-only` 礼貌实时区域为绝对定位 1×1pt 透明度 0 的 View；滚动区没有 `role="log"`（NSH `AccessibilityRole` 无 log 角色）；`ToneGlass` 以 `glassSurfaceLook("pill")` 近似；触觉与音效为空操作；`className` / `class` / `scrollClassName` / `scrollStyle` / `testID` / `style` 为 NSH 新增；不适用 `data-tone-chat-thread` 与任意 HTML 属性。

## 无障碍

- 实时区域在 `streaming` 时礼貌播报「Assistant is generating a response」/「助手正在生成回复」（视觉隐藏的 1×1pt 盒，空闲时为空）。
- 复制为带可见「Copy」/「Copied」（中文 复制/已复制）的 `ToneCopyButton`；反馈按钮为标签「Helpful」/「Not helpful」（中文 有帮助 / 无帮助）的 `Button`，暴露 `pressed` 状态（`"true"`/`"false"`）；重新生成为标签「Regenerate」/「重新生成」的 `Button` 并带可见标签文本；均有聚焦环。
- 分支切换器是标签为「Message branch versions」/「消息分支版本」的 `group`，圆形按钮标签为「Previous branch」/「Next branch」（中文 上一版本 / 下一版本），两端暴露禁用状态；计数器为等宽 tabular 文本。
- 系统芯片、作者/时间头、用户/助手文本与提示均为按阅读顺序排列的普通文本；中止徽章为 neutral `ToneBadge`，错误提示为 destructive `ToneAlert`（`role="alert"`，正文为错误信息或本地化回退文本）。
- 流式条的旋转指示器与停止方块对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`），因此「Generating…」标签与 Stop 按钮的显式无障碍名称（`stopLabel` 或本地化默认值）只朗读一次。
- 跳转胶囊按钮的无障碍标签为「Jump to latest」/「回到底部」，带聚焦环；其可选旋转指示器对无障碍隐藏。消息 JSX 内容保留自身语义。

## API —— `ToneChatThread`

| 属性 | 类型 | 说明 |
|---|---|---|
| `messages` | `ReadonlyArray<ToneChatThreadMessage>` | 按顺序排列的消息 |
| `streaming` | `boolean = false` | 贴底时保持跟随；把最后一个助手回合标记为流式；填充实时区域；为跳转胶囊添加旋转指示器 |
| `onStop` | `() => void` | 设置后流式条渲染 Stop 按钮并在按下时调用 |
| `stopLabel` | `string` | 自定义停止标签（默认「Stop generating」/「停止生成」） |
| `stickThreshold` | `number = 64` | 保持贴底的底部距离阈值（非有限 → 64） |
| `emptyState` | `JSX.Element` | 自定义空状态内容 |
| `leading` | `JSX.Element` | 可选的滚动列顶部内容，渲染在消息之前 |
| `onFeedback` | `(messageId: string, value: ToneChatFeedback) => void` | 每次点赞/点踩切换时以 `"up"`、`"down"` 或 `null` 调用 |
| `onRegenerate` | `(messageId: string) => void` | 按下助手回合「重新生成」时调用 |
| `locale` | `string` | 文案 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 面板附加 class |
| `scrollClassName` | `string` | 滚动区附加 class |
| `testID` | `string` | 根节点 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根节点附加样式，最后合并（如 `{ height: 340 }`） |
| `scrollStyle` | `ViewStyle` | 滚动区附加样式合并 |
| `contentStyle` | `ViewStyle` | 内容列附加样式合并（如 `{ paddingTop: 96 }`） |
| `resetKey` | `string \| number` | 变化时重置滚动贴底与消息反馈的标识（例如当前会话 id） |

`ToneChatThreadMessage`：`{ id, role: "user" | "assistant" | "system", author?, timestamp?, content: JSX.Element | string, copyText?, streaming?, status?: "normal" | "error" | "aborted", error?, branch?: ToneMessageBranch, feedback?: "up" | "down" | null, onFeedback?, onRegenerate?, actions?: JSX.Element, meta?: JSX.Element }`。`ToneMessageBranch`：`{ current, total, onPrev?, onNext?, onChange? }`。

### testID 后缀

- 根面板：裸 `testID`；实时区域 `-live`、`-live-text`；滚动区 `-scroll`；内容列 `-content`；顶部插槽 `-leading`；空状态 `-empty`、`-empty-text`。
- 系统消息：`-system-row-${id}`、`-system-${id}`、`-system-text-${id}`（字符串内容）。
- 消息：`-msg-${id}`、`-header-${id}`、`-author-${id}`、`-ts-${id}`、`-meta-${id}`（助手 meta）、`-bubble-${id}`、`-text-${id}`（字符串内容）、`-aborted-${id}` / `-aborted-badge-${id}`、`-error-${id}` / `-error-alert-${id}`。
- 流式：`-streaming-${id}`、`-streaming-inner-${id}`、`-streaming-spinner-${id}`、`-generating-${id}`，以及（有 `onStop` 时）`-stop-${id}`、`-stop-block-${id}`、`-stop-label-${id}`。
- 页脚：`-footer-${id}`；分支：`-branch-${id}`、`-branch-prev-${id}`、`-branch-label-${id}`、`-branch-next-${id}`；复制 `-copy-${id}`；反馈 `-feedback-up-${id}`、`-feedback-down-${id}`；重新生成 `-regenerate-${id}`、`-regenerate-label-${id}`。
- 跳转胶囊：`-jump`、`-jump-pill`、`-jump-button`、`-jump-spinner`（流式）、`-jump-label`。

## Look 导出与纯函数

`packages/tone/src/looks/chat-thread.ts`：

- 类型：`ToneChatFeedback`、`ToneChatRole`、`ToneChatThreadStatus`、`ToneMessageBranch`、`ToneChatThreadMessage`、`ToneChatThreadCopy`、`ChatThreadLookOptions`。
- 常量：`CHAT_THREAD_MAX_WIDTH = 740`、`CHAT_THREAD_PAD_X = 16`、`CHAT_THREAD_PAD_Y = 16`、`CHAT_THREAD_CONTENT_GAP = 20`、`CHAT_THREAD_EMPTY_PAD_Y = 48`、`CHAT_THREAD_MSG_GAP = 6`、`CHAT_THREAD_META_GAP = 8`、`CHAT_THREAD_META_PAD_X = 4`、`CHAT_THREAD_USER_MAX_WIDTH = "85%"`、`CHAT_THREAD_USER_PAD_X = 16`、`CHAT_THREAD_USER_PAD_Y = 10`、`CHAT_THREAD_SYSTEM_PAD_X = 12`、`CHAT_THREAD_SYSTEM_PAD_Y = 4`、`CHAT_THREAD_SYSTEM_RADIUS = 6`、`CHAT_THREAD_FOOTER_MARGIN_TOP = 2`、`CHAT_THREAD_FOOTER_GAP = 6`、`CHAT_THREAD_BRANCH_GLYPH = 12`、`CHAT_THREAD_BRANCH_BUTTON = 24`、`CHAT_THREAD_ACTION_BUTTON = 28`、`CHAT_THREAD_ACTION_RADIUS = 10`、`CHAT_THREAD_ACTION_GLYPH = 13`、`CHAT_THREAD_REGENERATE_HEIGHT = 28`、`CHAT_THREAD_REGENERATE_PAD_X = 8`、`CHAT_THREAD_REGENERATE_GLYPH = 12`、`CHAT_THREAD_STREAMING_MARGIN_TOP = 8`、`CHAT_THREAD_STREAMING_GAP = 8`、`CHAT_THREAD_SPINNER_SIZE = 12`、`CHAT_THREAD_GENERATING_GAP = 6`、`CHAT_THREAD_STOP_HEIGHT = 28`、`CHAT_THREAD_STOP_RADIUS = 10`、`CHAT_THREAD_STOP_PAD_X = 10`、`CHAT_THREAD_STOP_GAP = 4`、`CHAT_THREAD_STOP_BLOCK = 8`、`CHAT_THREAD_NOTICE_MARGIN_TOP = 8`、`CHAT_THREAD_JUMP_BOTTOM = 14`、`CHAT_THREAD_JUMP_PAD_X = 16`、`CHAT_THREAD_JUMP_PILL_PAD_X = 14`、`CHAT_THREAD_JUMP_PILL_PAD_Y = 6`、`CHAT_THREAD_JUMP_GAP = 6`、`CHAT_THREAD_JUMP_ARROW = 13`、`CHAT_THREAD_STICK_THRESHOLD = 64`、`CHAT_THREAD_LIVE_SIZE = 1`、`CHAT_THREAD_BRANCH_DISABLED_OPACITY = 0.35`。
- 纯函数：`resolveChatThreadCopy`、`resolveChatThreadStopLabel`、`isChatMessageStreaming`、`resolveChatMessageFeedback`、`toggleChatFeedback`、`showChatMessageFooter`、`chatThreadDistance`、`isChatThreadPinned`、`shouldChatThreadUnpin`、`formatChatBranchLabel`、`chatThreadLook(options)`（响应式 `rootStyle`、`liveRegionStyle`、`scrollStyle`、`contentStyle`、`emptyWrapStyle`、`emptyTextStyle`、`systemRowStyle`、`systemBubbleStyle`、`systemTextStyle`、`messageStyle(role)`、`headerStyle`、`authorStyle`、`timestampStyle`、`metaSlotStyle`、`messageTextStyle`、`bubbleStyle(role)`、`abortedWrapStyle`、`errorWrapStyle`、`streamingWrapStyle`、`streamingInnerStyle`、`spinnerWrapStyle`、`generatingLabelStyle`、`stopButtonStyle`、`stopButtonHoverStyle`、`stopButtonFocusVisibleStyle`、`stopTextStyle(hovered)`、`stopBlockStyle(hovered)`、`footerStyle`、`branchGroupStyle`、`branchButtonStyle(disabled)`、`branchButtonHoverStyle`、`branchButtonFocusVisibleStyle`、`branchGlyphTint(hovered)`、`branchLabelStyle`、`feedbackButtonStyle(active, kind, hovered)`、`feedbackFocusVisibleStyle`、`feedbackIconTint(active, kind, hovered)`、`regenerateButtonStyle(hovered)`、`regenerateTextStyle(hovered)`、`regenerateIconTint(hovered)`、`regenerateFocusVisibleStyle`、`jumpWrapStyle`、`jumpPillStyle`、`jumpButtonStyle`、`jumpFocusVisibleStyle`、`jumpLabelStyle`、`jumpSpinnerWrapStyle`、`ink`、`secondaryInk`、`mutedInk`、`accentInk`）。
- `packages/tone/src/ui/chat-thread.tsx` 额外导出 `ToneChatThread`、`ToneChatThreadProps`、`ChatThread` / `ChatThreadProps` 别名与默认导出，并重导出上述常量、函数与类型。
