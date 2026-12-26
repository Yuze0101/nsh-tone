---
title: 行内修订审阅
description: ToneInlineReview —— Tone UI 的 AI 行内句子修订卡片，适配到 NSH View、`nsh/base` Link、ToneBadge、ToneButton 与 ToneIcon：16pt 圆角 `.tone-card`，可换行元信息栏（subtle 填充、1pt `tone-border-subtle` 底线、16×10pt 内边距；compact 12×8）包含 13pt `cpu` 图标 + 14pt/500 ink 状态标签（`建议修改` / `已应用修改` / `已恢复原文`，英文 Suggested Edit / Edit Applied / Reverted to Original）、可选 sm 圆角置信度徽章（`Conf. 96%` / `置信度 70%`，≥85% success、≥60% warning、其余 neutral，等宽数字）与可选来源芯片（安全 href 渲染为带 11pt `arrow-up-right` 图标与 160pt 标签上限的链接芯片，否则为 muted 180pt 上限的普通芯片）；右侧操作组按状态切换 ghost 忽略 + primary 接受（`pending`）、secondary 一键撤回（`accepted`）、secondary 重新应用（`reverted`）；主体（16×14 内边距；compact 12×10）在待审时渲染词级差异（删除片段 `tone-danger-soft` 底 / `tone-danger-ink` 字与 60% 透明度 `tone-danger` 删除线、新增片段 `tone-success-soft` 底 / `tone-success-ink` 字、相同片段为 14pt `tone-ink` 1.68 行高），已接受显示建议文本，已恢复显示 secondary 原文；可选理由位于 8pt 上边距与 subtle 顶线之下；状态支持受控（`status`）/非受控（`defaultStatus`），并通过 `onStatusChange` / `onAccept(proposed)` / `onRevert(original)` 上报。
order: 133
group: core
---

# 行内修订审阅

`ToneInlineReview` 是 Tone 的**行内 AI 修订审阅卡片**：针对单句建议逐词对比原文与建议文本，并给出置信度徽章、来源芯片与一键接受 / 忽略（以及撤回 / 重新应用）操作。Tone 用 React 状态、`diffWordsWithSpace`、Motion 状态过渡与 CSS 构建；NSH 上 look 层承载文案、置信度换算、词级差异、href 清洗与全部令牌样式，`ui/inline-review.tsx` 组合 NSH `View`/`Text`（嵌套 span 渲染差异）、`nsh/base` `Link`、`ToneBadge`、`ToneButton`、`ToneIcon` 与非受控状态的 `signal`。

`looks/inline-review.ts` 导出类型、常量、纯函数与 `inlineReviewLook`；`ui/inline-review.tsx` 渲染卡片并再导出常量、辅助函数与类型。导出自 `nsh-tone`（以及 looks/ui barrel）。

## 布局与令牌几何

| 部件 | 值 |
|---|---|
| 根卡片 | 全宽纵向 `.tone-card` 纸面：`card` 填充（浅色 `#ffffff` / 深色 `#171719`）、1pt `tone-border` 边框、`radii.lg`（16）连续圆角、`shadowCard`、裁剪溢出、`style` 最后合并 |
| 元信息栏 | 可换行行（space-between、居中、8pt 间距），`subtle` 填充，1pt `tone-border-subtle` 底线，16×10pt 内边距；`compact` → 12×8pt |
| 元信息左组 | 可换行行，8pt 间距，`flexShrink: 1`，`minWidth: 0`；状态行（6pt 间距）：13pt `cpu` 图标（`tone-text-secondary` 着色、1.5 线宽、绝对线宽）+ 14pt/500 `tone-ink` 标签、21pt 行高 |
| 置信度徽章 | `ToneBadge` `sm` 尺寸、`rounded`（6pt）形状、soft 变体；≥85% 为 `success`，≥60% 为 `warning`，其余 `neutral`；文本 `Conf. N%` / `置信度 N%`，11pt/600 等宽数字 |
| 来源芯片 | 行布局、4pt 间距、6pt 圆角、1pt `tone-border`、`surface` 填充、8×2pt 内边距；安全 href → `nsh/base` `Link`（`openWith="system"`，13pt secondary 标签悬停变 ink、160pt 上限、11pt `arrow-up-right` 图标、悬停边框 `tone-border-hover`、micro 边框/颜色过渡、焦点环）；无安全 href → 普通 `View`，13pt muted 标签、180pt 芯片上限 |
| 操作组 | 行布局、6pt 间距、不收缩：`pending` 为 ghost sm `忽略`（`refresh-cw`）+ primary sm `接受`（`check`）；`accepted` 为 secondary sm `一键撤回`（`refresh-cw`）；`reverted` 为 secondary sm `重新应用`（`check`） |
| 主体 | 16×14pt 内边距；`compact` → 12×10pt |
| 句子段落 | 14pt、400 字重、1.68 行高（23.52pt）、`tone-ink`；`reverted` 改为 `tone-text-secondary`；`accepted` 显示建议文本；`pending` 由嵌套 span 组合 |
| 差异删除片段 | `tone-danger-soft` 底（浅色 `#fdf1f2` / 深色 `#cf2e3329`）、`tone-danger-ink` 字、60% 透明度 `tone-danger` 删除线、6pt 圆角、4×2pt 内边距、2pt 左右外边距 |
| 差异新增片段 | `tone-success-soft` 底（浅色 `#eef8f3` / 深色 `#1b7f6529`）、`tone-success-ink` 字、无下划线/删除线、6pt 圆角、4×2pt 内边距、2pt 左右外边距 |
| 理由 | 8pt 上边距、1pt `tone-border-subtle` 顶线、8pt 上内边距；字符串 → 14pt `tone-text-muted` 21pt 行高，JSX → 在容器内原样渲染 |

## 差异、置信度与操作逻辑

- **状态**（`resolveInlineReviewStatus`）：默认 `pending`；`accepted` / `reverted` 原样；其余归一为 `pending`。`resolveInlineReviewActiveStatus(controlled, internal)` 让受控 `status` 优先。非受控初值取 `defaultStatus`（`pending`）。
- **回调**：点击接受调用 `updateStatus("accepted")`（仅非受控时写内部信号）再调用 `onAccept(proposed)`；忽略 / 撤回调用 `updateStatus("reverted")` 再调用 `onRevert(original)`；重新应用等同接受；重置等流程由调用方负责。每次状态更新都会触发 `onStatusChange(next)`。Tone 的成功 / 关闭触感与音效在 NSH 为空操作。
- **词级差异**（`computeInlineReviewDiff`）：原文与建议相同返回单个 `equal`（两者皆空返回 `[]`）。否则按 jsdiff `diffWordsWithSpace` 的粒度分词——扩展拉丁词/数字/下划线连续段、单个换行（`\r?\n`）、不含换行的空白连续段与单个非词符号（每个 CJK 字符各为一个符号）——再用 LCS 表输出：相同片段、平局时先删后增、相邻同类合并。句子级输入下与 jsdiff 输出一致（含标点、空白与重排场景）；超过 `INLINE_REVIEW_DIFF_MAX_CELLS`（400,000 格）时退化为单个 `removed` + 单个 `added`，保证超大输入仍为线性。
- **置信度**（`normalizeInlineReviewConfidence`）：`undefined`、`null` 与非有限值隐藏徽章（`null`）；0..1 区间乘以 100，随后夹到 0..100 并四舍五入。`resolveInlineReviewConfidenceTone(pct)` 映射 ≥85 → `success`、≥60 → `warning`、其余 `neutral`；`formatInlineReviewConfidence(pct, locale)` 用 `formatToneNumber` 以 0 位小数格式化并追加 `%`。
- **来源**（`sanitizeInlineReviewHref`）：去除控制字符并 trim；允许 `#`、`?`、`./`、`../`、根相对 `/…`（拒绝 `//` 与 `/\`），以及 `http:`、`https:`、`mailto:`、`tel:` URL；其余（如 `javascript:`、`data:`）降级为普通 muted 文本芯片。
- **文案**（`resolveInlineReviewCopy`）：`zh*` → `建议修改` / `已应用修改` / `已恢复原文`、`置信度`、`忽略` / `接受` / `一键撤回` / `重新应用`；否则 `Suggested Edit` / `Edit Applied` / `Reverted to Original`、`Conf.`、`Dismiss` / `Accept` / `Undo` / `Re-apply`。`locale` 默认取 NSH `locale()`；任意 `zh*` 标签都视为中文（Tone 精确判断 `zh`/`zh-tw`）。
- **差异**：正文在待审 / 已接受 / 已恢复之间切换时不带 Motion 的 keyed 透明度/位移入场退场动画；Tone 的 `RotateCcw` 与 `ExternalLink` 图标映射为内置 `refresh-cw` 与 `arrow-up-right`（`sm` 的 ToneButton 图标为 14pt）；look 中声明的嵌套差异 span 内边距/外边距在 NSH 行内 span 上仅呈现颜色/背景/删除线；`rationale` 接受字符串或 JSX；`className`/`class`/`testID`/`style` 为 NSH 新增；不适用 `data-slot` / `data-tone-inline-review-status` / 任意 HTML 属性。

## 无障碍

- 操作均为 `ToneButton`（原生 `Button`，`role="button"`，可访问名称取可见标签：`Accept`、`Dismiss`、`Undo`、`Re-apply` 及其中文对应文案），带 Tone 焦点环与按压反馈；状态切换时会替换按钮，仅当前状态有效的操作可聚焦。
- 安全 href 的来源芯片是 `nsh/base` `Link`（`role="link"`，名称 = 标签），通过系统处理器打开并带 focus-visible 光晕；普通来源芯片以文本暴露标签（`name`）。
- 置信度徽章以可见文本作为可访问名称；句子是单个 `Text` 段落，嵌套差异 span 保持阅读顺序（`maxRetries: 1 3, timeoutMs: 2000 5000, keepAlive: false true`）；差异装饰为颜色加删除线，状态与操作承担状态变化语义。

## API —— `ToneInlineReview`

| 属性 | 类型 | 说明 |
|---|---|---|
| `original` | `string` | 原始基准文本 |
| `proposed` | `string` | AI 建议替换文本 |
| `confidence` | `number` | 0..1 或 0..100 分数；非法/省略则隐藏徽章 |
| `source` | `{ label: string; href?: string }` | 来源芯片；安全 href 渲染为链接芯片 |
| `status` | `"pending" \| "accepted" \| "reverted"` | 受控状态；覆盖内部状态 |
| `defaultStatus` | `"pending" \| "accepted" \| "reverted" = "pending"` | 非受控初始状态 |
| `onStatusChange` | `(status: ToneInlineReviewStatus) => void` | 每次状态更新时调用 |
| `onAccept` | `(proposed: string) => void` | 点击接受 / 重新应用时调用，传入 `proposed` |
| `onRevert` | `(original: string) => void` | 点击忽略 / 撤回时调用，传入 `original` |
| `rationale` | `string \| JSX.Element` | 句子下方的可选理由（字符串或 JSX） |
| `compact` | `boolean = false` | 紧凑密度（元信息栏 12×8、主体 12×10） |
| `locale` | `string` | 文案语言（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根节点额外类名 |
| `testID` | `string` | 根 testID；槽位后缀见下 |
| `style` | `ViewStyle` | 最后合并的根样式 |

### testID 后缀

`-meta`、`-meta-left`、`-status`、`-status-icon`、`-status-label`、`-confidence`（显示时）、`-source`（链接或普通芯片）、`-source-label`、`-source-icon`（仅链接芯片）、`-actions`、`-revert`（忽略或撤回）、`-accept`（接受或重新应用）、`-body`、`-text`、`-rationale`（显示时）、`-rationale-text`（字符串理由）。根节点直接使用 `testID`。

## Look 导出与纯函数

`packages/tone/src/looks/inline-review.ts`：

- 类型：`ToneInlineReviewStatus`、`ToneInlineReviewDiffKind`、`ToneInlineReviewDiffPart`、`ToneInlineReviewSource`、`ToneInlineReviewConfidenceTone`、`ToneInlineReviewCopy`、`InlineReviewLookOptions`。
- 常量：`INLINE_REVIEW_DEFAULT_STATUS = "pending"`、`INLINE_REVIEW_BODY_LEADING = 1.68`、`INLINE_REVIEW_META_PAD_X = 16`、`INLINE_REVIEW_META_PAD_Y = 10`、`INLINE_REVIEW_COMPACT_META_PAD_X = 12`、`INLINE_REVIEW_COMPACT_META_PAD_Y = 8`、`INLINE_REVIEW_BODY_PAD_X = 16`、`INLINE_REVIEW_BODY_PAD_Y = 14`、`INLINE_REVIEW_COMPACT_BODY_PAD_X = 12`、`INLINE_REVIEW_COMPACT_BODY_PAD_Y = 10`、`INLINE_REVIEW_META_GAP = 8`、`INLINE_REVIEW_STATUS_ICON_GAP = 6`、`INLINE_REVIEW_ACTION_GAP = 6`、`INLINE_REVIEW_SOURCE_GAP = 4`、`INLINE_REVIEW_SOURCE_MAX_WIDTH = 180`、`INLINE_REVIEW_SOURCE_LABEL_MAX_WIDTH = 160`、`INLINE_REVIEW_CONFIDENCE_SUCCESS_MIN = 85`、`INLINE_REVIEW_CONFIDENCE_WARNING_MIN = 60`、`INLINE_REVIEW_DIFF_PAD_X = 4`、`INLINE_REVIEW_DIFF_PAD_Y = 2`、`INLINE_REVIEW_DIFF_MARGIN_X = 2`、`INLINE_REVIEW_RATIONALE_MARGIN_TOP = 8`、`INLINE_REVIEW_RATIONALE_PAD_TOP = 8`、`INLINE_REVIEW_DIFF_MAX_CELLS = 400_000`。
- 纯函数：`resolveInlineReviewStatus`、`resolveInlineReviewActiveStatus`、`resolveInlineReviewCopy`、`resolveInlineReviewStatusLabel`、`normalizeInlineReviewConfidence`、`resolveInlineReviewConfidenceTone`、`formatInlineReviewConfidence`、`tokenizeInlineReviewWords`、`computeInlineReviewDiff`、`sanitizeInlineReviewHref`、`inlineReviewHasRationale`、`inlineReviewLook(options)`（响应式 `rootStyle`、`metaStyle`、`metaLeftStyle`、`statusStyle`、`statusLabelStyle`、`metaActionsStyle`、`sourceChipStyle`、`sourceLinkStyle`、`sourceLinkHoverStyle`、`sourceLinkFocusVisibleStyle`、`sourceLabelStyle`、`sourceLinkLabelStyle(hovered)`、`sourceIconTint(hovered)`、`bodyStyle`、`bodyTextStyle`、`diffRemovedStyle`、`diffAddedStyle`、`rationaleStyle`、`rationaleTextStyle`、`ink`、`secondaryInk`、`mutedInk`）。
- `packages/tone/src/ui/inline-review.tsx` 另导出 `ToneInlineReview`、`ToneInlineReviewProps`、`InlineReview` / `InlineReviewProps` 别名，并再导出上述常量、辅助函数与类型。
