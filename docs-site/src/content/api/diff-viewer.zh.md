---
title: 代码差异视图
description: ToneDiffViewer —— Tone UI 的 AI 代码变更审阅器，适配到 NSH View、`nsh/base` Scroll、ToneButton、ToneBadge、ToneSegmentedControl 与 ToneIcon：16pt 圆角 `.tone-card`，可选凹陷底多文件标签条（sm 分段控件，含 14pt 按文件类型着色的 `file-text` 图标与等宽 `文件名 +adds -dels` 标签），可换行的 subtle 文件头（图标、等宽 600 文件名、可选 neutral 语言徽章、等宽 `+adds` success / `-dels` danger 统计、sm Unified / Side-by-Side 分段控件，以及仍有待审 hunk 时的 primary `全部接受` 按钮），以及以 1pt `tone-border` 分隔的 hunk 栈。每个 hunk 有凹陷底工具栏（等宽 muted `@@` 头；待审时为 secondary 拒绝 + primary 接受，决定后为已接受 / 已拒绝徽章 + ghost 撤销），下方为可横向滚动的等宽 13pt/20pt 代码（unified 最小宽 460：40 / 40 / 18pt 行号列、新增 / 删除 2pt 起始条与柔和底色、24% 透明度 success / danger 词级高亮；split 最小宽 640：两个 36 / 16pt 行号列的半栏，中间 subtle 分隔线）；长上下文段折叠为整行 `展开隐藏的 N 行上下文`；拒绝时代码降为 52% 不透明度；hunk 可直接传入，也可由 `oldCode` / `newCode` 经 `createToneDiffHunks`（jsdiff `structuredPatch` 分组）自动生成；决定、文件选择与视图模式均支持受控 / 非受控。
order: 134
group: core
---

# 代码差异视图

`ToneDiffViewer` 是 Tone 的 **AI 代码变更审阅器**：多文件标签页、每文件统计、unified 与 side-by-side 两种差异模式、成对删除/新增行内的词级高亮、可折叠的上下文段，以及按 hunk 的接受 / 拒绝 / 撤销决定与全部接受快捷操作。Tone 用 React 状态、jsdiff 的 `structuredPatch` / `diffWordsWithSpace`、`ToneSegmentedControl`、`ToneFileIcon`、`ToneButton`、`ToneBadge` 与 Tailwind 网格行构建；NSH 上 look 层承载全部纯差异 / 折叠 / 词级高亮逻辑、文案与令牌样式，`ui/diff-viewer.tsx` 组合 `View`、`Text`（嵌套 span 渲染词级标记）、`Scroll`、`ToneSegmentedControl`、`ToneButton`、`ToneBadge`、`ToneIcon` 与 `.tone-card` 纸面。

`looks/diff-viewer.ts` 导出类型、常量、纯函数与 `diffViewerLook`；`ui/diff-viewer.tsx` 渲染组件并再导出辅助函数、常量与类型。两者都导出自 `nsh-tone`（以及 looks/ui barrel）。

## 布局与令牌几何

| 部件 | 值 |
|---|---|
| 根卡片 | 全宽纵向 `.tone-card` 纸面：`card` 填充（浅色 `#ffffff` / 深色 `#171719`）、1pt `tone-border` 边框、`radii.lg`（16）连续圆角、`shadowCard`、裁剪溢出、`style` 最后合并 |
| 多文件标签条 | 仅当 `files.length > 1` 显示：`recessed` 填充（浅色 `#f4f4f5` / 深色 `#0f0f10`）、1pt `tone-border` 底线、10×6pt 内边距，内部为 sm `ToneSegmentedControl`（宿主高 36pt），可访问名称 `Changed files` / `变更文件列表`；每项含 14pt 由 `fileKindTint(shortName)` 着色的 `file-text` 图标与等宽字符串标签 `文件名 +adds -dels` |
| 文件头 | 可换行 space-between 行（居中、8pt 间距），`subtle` 填充，1pt `tone-border` 底线，14×10pt 内边距 |
| 文件头左组 | 行（8pt 间距、可收缩、`minWidth: 0`）：14pt 按文件类型着色的 `file-text` 图标、等宽 13pt/600 `tone-ink` 文件名（单行省略）、可选 neutral 胶囊 `ToneBadge` 语言、等宽 13pt 等宽数字统计 `+N`（`tone-success-ink`）/ `-N`（`tone-danger-ink`），间距 6pt |
| 文件头右组 | 可换行行（8pt 间距）：sm `ToneSegmentedControl`，标签为字面量 `Unified` / `Side-by-Side`（`ariaLabel="Diff view mode"`）；当 `pendingCount > 0` 时追加 primary sm `全部接受` / `Accept all` `ToneButton`（`check`） |
| hunk 容器 | 纵向列，与上一个 hunk 之间以 1pt `tone-border` 顶线分隔 |
| hunk 工具栏 | 可换行 space-between 行（8pt 间距），`recessed` 填充，1pt `tone-border-subtle` 底线，14×6pt 内边距：等宽 13pt muted hunk 头（省略）+ 待审时 secondary sm `拒绝`（`x`）+ primary sm `接受`（`check`），已决定时 md 胶囊 `ToneBadge`（`success` `已接受` / `danger` `已拒绝`）+ ghost sm `撤销`（`refresh-cw`），间距 8pt |
| 代码滚动区 | 横向 `Scroll`（`scrollbar={false}`），全宽；拒绝时不透明度 0.52 并带 micro 透明度过渡；unified 内轨 `width: 100%` + `minWidth: 460`，split `width: 100%` + `minWidth: 640` |
| unified 行 | 8×2pt 内边距、基线对齐、等宽 13pt/20pt；新增（`tone-success-soft` / `tone-success`）与删除（`tone-danger-soft` / `tone-danger`）带 2pt 左起始条与柔和底色，上下文透明；行号列 40pt 右对齐 `tone-text-faint` 等宽数字（`paddingRight: 8`），符号列 18pt/600 `+` / `-` / 空格，内容 `tone-ink`、单行不换行（横向滚动） |
| split 行 | 两个等宽半栏（`flexGrow: 1`、`flexBasis: 0`），左半栏右侧 1pt `tone-border-subtle` 分隔线；每半栏 8×2pt 内边距、36pt 右对齐等宽行号列、16pt/600 符号、13pt/20pt 内容；左半栏删除行填 `tone-danger-soft`，右半栏新增行填 `tone-success-soft`，缺失一侧渲染空单元格 |
| 词级标记 | 成对删除 / 新增行中的变化片段：24% 透明度 `tone-danger` 或 `tone-success` 底色，配 `tone-danger-ink` / `tone-success-ink` 文字，look 声明 6pt 圆角与 2pt 水平内边距 |
| 折叠上下文行 | 全宽 `subtle` 行，上下各 1pt `tone-border-subtle` 细线，12×4pt 内边距，居中 12pt `chevron-down` 图标 + 无衬线 13pt muted 等宽数字标签（`Expand N hidden lines` / `展开隐藏的 N 行上下文`，6pt 间距）；悬停 `tone-hover`、按下 0.86 不透明度、焦点环；触摸指针下最小高度 44pt |

## 差异、词级高亮、折叠与决定逻辑

- **hunk 生成**（`createToneDiffHunks(oldCode, newCode, { filename?, context? })`）：复现 Tone 使用的 jsdiff `structuredPatch` 输出——行 token 保留其 `\n` / `\r\n` 结束符（按 `/(\n|\r\n)/` 拆分内容并丢弃空 token），行级 LCS 在平局时先输出删除再输出新增，unified hunk 以 `context` 行（默认 3；允许 0）分组：变更前的上下文保留末尾 `context` 行，两处变更之间的相同段长度 ≤ `2 × context` 且后面仍有组件时并入当前 hunk，否则以最多 `context` 行尾上下文关闭 hunk。行号从 hunk 的 `oldStart` / `newStart` 起算；头部为 `@@ -oldStart,oldLines +newStart,newLines @@`；id 为 `hunk-1`、`hunk-2`…；跳过 jsdiff 的 `\ No newline at end of file` 标记行；CRLF 行与 jsdiff 一样保留末尾 `\r`；整文件新增/删除保留 `0` 行计数。双空或相同文本返回 `[]`。超过 `DIFF_VIEWER_LINE_DIFF_MAX_CELLS`（1,000,000 格）时退化为整段删除 + 整段新增。接受 `filename` 与 `context` 以对齐 Tone API（`filename` 未使用）。
- **输入优先级**：非空 `hunks` 优先；否则当 `oldCode` 与 `newCode` 同时定义时，按唯一的 `filename` / `oldCode` / `newCode` 组合生成一次；否则 `hunks ?? []`。非空 `files` 覆盖单文件 `filename` / `hunks` / `language`；活动文件按 `activeFileId ?? internalFileId` 查找，找不到回退 `files[0]`；切换标签仅在未传 `activeFileId` 时写内部 id，并始终调用 `onActiveFileChange(id)`。
- **词级高亮**（`computeDiffWordPair`、`computeDiffInlineMap`）：每个非上下文段内，第 k 个删除行与第 k 个新增行配对（多出的一侧行不标记）；两行长度之和超过 `DIFF_VIEWER_WORD_MAX_PAIR_LENGTH`（2,000）则跳过。配对使用 `computeInlineReviewDiff`（`diffWordsWithSpace` 分词）比较；完全相同的行全部保持未变化；若两行没有任何非空白相同 token，则不做片段标记（仅整行底色）。变化片段渲染为嵌套 `Text` span，应用 look 中的底色与墨色。
- **上下文折叠**（`buildUnifiedDiffEntries`、`buildSplitDiffRows`）：长度 ≥ `collapseThreshold`（默认 6；`≤ 0` 禁用折叠）的上下文段折叠为 `collapsed` 项，键为 `${fileId}::${hunk.id}::ctx::${runStart}`。紧邻变更的一侧保留 2 行上下文，处于 hunk 边界的一侧保留 0 行；仅当隐藏行数至少为 2 时才折叠。已展开键保存在组件状态中，跨文件与模式共享，因此展开后切换标签或模式仍保持展开；点击该行只添加键（不提供收回，与 Tone 一致）。
- **并排行**（`buildSplitDiffRows`）：上下文行镜像到左右两半；变更段按顺序将删除行放左、新增行放右，较短一侧以 `null` 补齐；折叠段使用与 unified 相同的键与规则；词级片段来自 `computeDiffInlineMap`。
- **决定**（`diffDecisionKey`、`resolveDiffHunkDecision`、`countPendingDiffHunks`）：键为 `${activeFile.id}::${hunk.id}`。有效决定优先取 hunk 上显式存在的 `hunk.decision`，否则取内部决定记录，否则 `pending`；非法值归一为 `pending`。由于显式 `hunk.decision` 优先，自行持有 `decision` 副本的调用方必须在 `onDecision` 中更新它（Tone 示例的模式）；未带 `decision` 的 hunk 由内部按文件独立维护。点击拒绝 / 接受 / 撤销会记录决定并调用 `onDecision(hunkId, decision)`。`全部接受` 会将当前文件所有待审 hunk 标记为 `accepted`（逐个触发 `onDecision`），随后调用 `onApplyAll()`；当前文件没有待审 hunk 时该按钮隐藏。
- **视图模式**（`resolveDiffViewMode`）：`split` / `unified` 原样通过，其余回退 `unified`；受控 `viewMode` 优先于由 `defaultViewMode`（`unified`）初始化的内部状态；`setMode` 仅在未传 `viewMode` 时写内部状态，并始终调用 `onViewModeChange(next)`。
- **统计**（`countToneDiffStats`、`formatDiffFileTabLabel`、`shortDiffFileName`）：新增 / 删除数统计文件各 hunk 中 `add` / `del` 行数；当前文件总数显示在文件头，各文件总数出现在其标签文案（`文件名 +adds -dels`）。`diffCollapseRunIndex` 取折叠键末尾的 `runStart` 用于展开行的 testID。
- **文案**（`resolveDiffViewerCopy`、`formatDiffExpandHidden`）：`zh*` → `全部接受` / `拒绝` / `接受` / `已接受` / `已拒绝` / `撤销`、`展开隐藏的 N 行上下文`、`变更文件列表`；否则 `Accept all` / `Reject` / `Accept` / `Accepted` / `Rejected` / `Undo`、`Expand N hidden lines`、`Changed files`。与 Tone 一致，模式分段标签（`Unified` / `Side-by-Side`）及其 `Diff view mode` 可访问名称在两种语言中均保持字面量。`locale` 默认取 NSH `locale()`；任意 `zh*` 标签都视为中文（Tone 精确判断 `zh` / `zh-tw`）。
- **差异**：Tone 的 `ToneFileIcon` 分类 SVG 改为内置 `file-text` `ToneIcon`（14pt、线宽 1.5、绝对线宽），并以既有 `fileKindTint(shortName)` 令牌着色；Tone 分段标签中的富文本（双色 `+adds` / `-dels`、160pt 截断文件名与 `title`）收敛为 `ToneSegmentedControl` 上的单一等宽字符串标签 `文件名 +adds -dels`（选项可访问名称同文）；`RotateCcw` / `UnfoldVertical` 映射为内置 `refresh-cw` / `chevron-down`（展开行为 `role="button"` 可聚焦 `View` 而非原生 button）；sm `ToneButton` 图标为 14pt 而非 Tone 的 12pt；展开行最小高度指针下 28pt、触摸下 44pt；拒绝状态徽章使用 `danger` 色调（Tone 的 `destructive`）；嵌套词级 span 仅呈现颜色与底色（内边距/圆角在 look 中声明）；触感与音效在 NSH 为空操作；`className` / `class` / `testID` / `style` 为 NSH 新增；不适用 `data-slot` 与任意 HTML 属性。

## 无障碍

- 模式控件与可选的文件标签条均为 `ToneSegmentedControl`：`role="radiogroup"`，名称分别为 `Diff view mode` 与 `Changed files` / `变更文件列表`，项为 `role="radio"` 并暴露 `checked` 状态，支持漫游焦点、方向键 / Home / End 与横向滚动；标签项名称为 `文件名 +adds -dels`，文件图标为隐藏装饰。
- 拒绝、接受、撤销、全部接受均为 `ToneButton`（`role="button"`，可访问名称等于本地化可见标签），带焦点环；hunk 在待审与已决定间切换时会替换控件，因此仅当前状态有效的操作可聚焦。
- 折叠上下文行为可聚焦 `role="button"`，可访问名称等于可见文本（`Expand 6 hidden lines` / `展开隐藏的 6 行上下文`）；激活后显示隐藏行并移除该行。
- hunk 审阅状态由 `已接受` / `已拒绝` 徽章文本传达（拒绝 hunk 代码 52% 变暗作为冗余视觉提示）；代码行按阅读顺序分别暴露行号、符号与内容文本，词级标记仅作样式。

## API —— `ToneDiffViewer`

| 属性 | 类型 | 说明 |
|---|---|---|
| `filename` | `string` | 单文件文件名（默认 `untitled`）；基名决定文件类型图标着色 |
| `language` | `string` | 单文件语言标签，为真值时渲染为 neutral `ToneBadge` |
| `hunks` | `ToneDiffHunk[]` | 单文件 hunk；非空时优先于 `oldCode` / `newCode` |
| `files` | `ToneDiffFile[]` | 多文件标签页；非空时覆盖单文件属性；文件数大于 1 时显示标签条 |
| `activeFileId` | `string` | 受控活动文件 id（未知时回退第一个文件） |
| `onActiveFileChange` | `(id: string) => void` | 用户切换文件标签时调用 |
| `collapseThreshold` | `number = 6` | 上下文段折叠阈值；`0` 或负数禁用折叠 |
| `viewMode` | `"unified" \| "split"` | 受控视图模式 |
| `defaultViewMode` | `"unified" \| "split" = "unified"` | 非受控初始视图模式 |
| `onViewModeChange` | `(mode: ToneDiffViewMode) => void` | 模式控件切换时调用 |
| `onDecision` | `(hunkId: string, decision: "pending" \| "accepted" \| "rejected") => void` | 拒绝、接受、撤销以及全部接受逐个标记 hunk 时调用 |
| `oldCode` / `newCode` | `string` | 未提供非空 `hunks` 时由 `createToneDiffHunks` 自动比较的原始前后文本（需同时提供） |
| `onApplyAll` | `() => void` | 全部接受将所有待审 hunk 标记接受后调用 |
| `locale` | `string` | 文案语言（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根节点额外类名 |
| `testID` | `string` | 根 testID；槽位后缀见下 |
| `style` | `ViewStyle` | 最后合并的根样式 |

### testID 后缀

根槽位：`-tab-strip`、`-tabs`、`-tabs-item-${fileId}`、`-header`、`-header-left`、`-file-icon`、`-filename`、`-language`（活动文件有语言时）、`-stats`、`-stat-add`、`-stat-del`、`-header-right`、`-mode`、`-mode-item-unified`、`-mode-item-split`、`-accept-all`（存在待审 hunk 时）、`-hunks`。每个 hunk 直接以 `hunk.id` 作为后缀（自动生成的 id 为 `hunk-1` 等，因此槽位形如 `-hunk-1`、`-hunk-1-toolbar`…）：

- `-${hunk.id}`、`-${hunk.id}-toolbar`、`-${hunk.id}-header`、`-${hunk.id}-actions`、待审时 `-${hunk.id}-reject` 与 `-${hunk.id}-accept`、决定后 `-${hunk.id}-decision-group`、`-${hunk.id}-decision` 与 `-${hunk.id}-undo`、`-${hunk.id}-scroll`。
- unified 模式：`-${hunk.id}-unified`，行 `-${hunk.id}-line-${lineIndex}` 及单元格 `-old`、`-new`、`-sign`、`-content`；折叠段 `-${hunk.id}-expand-${runStart}`。
- split 模式：`-${hunk.id}-split`，行 `-${hunk.id}-row-${rowIndex}` 及半栏 `-left` / `-right`，单元格 `-left-old`、`-left-sign`、`-left-content`、`-right-new`、`-right-sign`、`-right-content`；折叠段复用 `-${hunk.id}-expand-${runStart}`。
- 分段控件内部生成 `${testID}-item-${value}`、`${itemId}-label` 与 `${testID}-pill`。

## Look 导出与纯函数

`packages/tone/src/looks/diff-viewer.ts`：

- 类型：`ToneDiffLineKind`、`ToneDiffLine`、`ToneDiffDecision`、`ToneDiffHunk`、`ToneDiffFile`、`ToneDiffViewMode`、`ToneDiffWordSegment`、`ToneDiffStats`、`ToneDiffViewerCopy`、`DiffViewerLookOptions`、`ToneDiffUnifiedEntry`、`ToneDiffSplitEntry`。
- 常量：`DIFF_VIEWER_DEFAULT_COLLAPSE_THRESHOLD = 6`、`DIFF_VIEWER_DEFAULT_CONTEXT = 3`、`DIFF_VIEWER_SINGLE_FILE_ID = "__single__"`、`DIFF_VIEWER_LINE_DIFF_MAX_CELLS = 1_000_000`、`DIFF_VIEWER_WORD_MAX_PAIR_LENGTH = 2_000`、`DIFF_VIEWER_CONTEXT_KEEP = 2`、`DIFF_VIEWER_HIDE_MIN = 2`、`DIFF_VIEWER_MIN_WIDTH_UNIFIED = 460`、`DIFF_VIEWER_MIN_WIDTH_SPLIT = 640`、`DIFF_VIEWER_LINE_HEIGHT = 20`、`DIFF_VIEWER_LINE_PAD_X = 8`、`DIFF_VIEWER_LINE_PAD_Y = 2`、`DIFF_VIEWER_GUTTER_WIDTH_UNIFIED = 40`、`DIFF_VIEWER_SIGN_WIDTH_UNIFIED = 18`、`DIFF_VIEWER_GUTTER_WIDTH_SPLIT = 36`、`DIFF_VIEWER_SIGN_WIDTH_SPLIT = 16`、`DIFF_VIEWER_GUTTER_PAD_END = 8`、`DIFF_VIEWER_HEADER_PAD_X = 14`、`DIFF_VIEWER_HEADER_PAD_Y = 10`、`DIFF_VIEWER_TOOLBAR_PAD_X = 14`、`DIFF_VIEWER_TOOLBAR_PAD_Y = 6`、`DIFF_VIEWER_TABS_PAD_X = 10`、`DIFF_VIEWER_TABS_PAD_Y = 6`、`DIFF_VIEWER_HEADER_GAP = 8`、`DIFF_VIEWER_ACTION_GAP = 6`、`DIFF_VIEWER_DECISION_GAP = 8`、`DIFF_VIEWER_STATS_GAP = 6`、`DIFF_VIEWER_EXPAND_PAD_X = 12`、`DIFF_VIEWER_EXPAND_PAD_Y = 4`、`DIFF_VIEWER_EXPAND_GAP = 6`、`DIFF_VIEWER_TOUCH_MIN_HEIGHT = 44`、`DIFF_VIEWER_REJECTED_OPACITY = 0.52`、`DIFF_VIEWER_WORD_HIGHLIGHT_ALPHA = 0.24`、`DIFF_VIEWER_WORD_PAD_X = 2`。
- 纯函数：`resolveDiffViewMode`、`resolveDiffDecisionValue`、`resolveDiffViewerCopy`、`formatDiffExpandHidden`、`diffDecisionKey`、`resolveDiffHunkDecision`、`countPendingDiffHunks`、`countToneDiffStats`、`shortDiffFileName`、`formatDiffFileTabLabel`、`diffCollapseRunIndex`、`createToneDiffHunks`、`computeDiffWordPair`、`computeDiffInlineMap`、`buildUnifiedDiffEntries`、`buildSplitDiffRows`、`diffViewerLook(options)`（响应式 `rootStyle`、`tabStripStyle`、`headerStyle`、`headerLeftStyle`、`fileNameStyle`、`statsStyle`、`statTextStyle(kind)`、`headerRightStyle`、`hunksStyle`、`hunkStyle(first)`、`hunkToolbarStyle`、`hunkHeaderStyle`、`hunkActionsStyle`、`decisionGroupStyle`、`codeScrollStyle(decision)`、`unifiedInnerStyle`、`splitInnerStyle`、`unifiedLineStyle(kind)`、`unifiedGutterStyle`、`unifiedSignStyle(kind)`、`splitRowStyle`、`splitHalfStyle(side, kind)`、`splitGutterStyle`、`splitSignStyle(kind)`、`lineContentStyle`、`wordRemovedStyle`、`wordAddedStyle`、`expandRowStyle`、`expandRowHoverStyle`、`expandRowActiveStyle`、`expandRowFocusVisibleStyle`、`expandTextStyle`、`mutedInk`）。
- `packages/tone/src/ui/diff-viewer.tsx` 另导出 `ToneDiffViewer`、`ToneDiffViewerProps`、`DiffViewer` / `DiffViewerProps` 别名，并再导出上述常量、辅助函数与类型。
