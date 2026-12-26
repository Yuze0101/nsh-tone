---
title: 产物分屏画布
description: ToneArtifactCanvas —— Tone UI 的可停靠 AI 产物协作画布，适配到 NSH View、`nsh` Scroll / Overlay、`nsh/base` Button、ToneBadge、ToneSelect、ToneSegmentedControl、ToneCopyButton、ToneTooltip、ToneButton、ToneSpinner、ToneCodeBlock、ToneDiffViewer 与 `signal`：`.tone-card` 纸面（16pt 连续圆角、1pt `tone-border`、`shadowCard`、裁剪），内含 subtle 工具条（1pt 底线；换行两端对齐行、14×10pt 内边距、8pt 间距）——左侧 14pt/600 标题 + 可选 neutral 类型徽章 + 可选流式旋转指示器/标签 + 可选 14pt muted 摘要，右侧换行组含 sm 版本选择器、sm 视图模式与（预览时）视口分段控制、subtle 分隔的工具组（ghost 复制 / 下载 / 全屏 / 关闭）；可选 2pt `tone-accent-soft` 流式条，内含脉冲的半宽 `tone-accent` 段；以及 `recessed` 可滚动主体（最小 260pt、16pt 内边距），在预览（桌面 `surface` 卡片或 390pt 移动框，带 390px/iOS 头部与抓手胶囊）、代码（ToneCodeBlock）、差异（ToneDiffViewer）与大纲（surface 面板，2pt 间距、按层级缩进的可选行、14pt 标签与等宽 meta）间切换。全屏时卡片由 NSH `Overlay` 承载，四边内缩 16pt、z-index 50、`shadowLg`。
order: 139
group: core
---

# 产物分屏画布

`ToneArtifactCanvas` 是 Tone 的**可停靠 AI 产物协作画布**：卡片含工具条（标题 / 类型 / 摘要、版本选择、视图模式与视口切换、复制 / 下载 / 全屏 / 关闭动作）、流式指示条，以及可滚动舞台，按当前版本渲染预览框（桌面或 390pt 移动）、语法高亮代码、差异查看器或缩进大纲。Tone 使用 React 状态、`AnimatePresence` 视图交叉淡入、平移动画流式微光、`ToneBadge`、`ToneSelect`、`ToneSegmentedControl`、`ToneCopyButton`、`ToneTooltip`、`ToneCodeBlock`、`ToneDiffViewer` 与 fixed 模态全屏实现；在 NSH 上，look 层承载所有纯文案 / 版本 / 生效内容 / 模式可用性 / 语言 / 大纲辅助函数与令牌样式，`ui/artifact-canvas.tsx` 组合 `View`、`Text`、`Scroll`、`Overlay`、`Button`（`nsh/base`）、上述 Tone 组件与 `signal`。

`looks/artifact-canvas.ts` 导出类型、常量、纯函数与 `artifactCanvasLook`；`ui/artifact-canvas.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。为该模式向内置图标子集新增七个 Lucide 图标：`code-2`、`file-diff`、`list-tree`、`monitor`、`smartphone`、`maximize-2`、`minimize-2`（子集现为 48 个图标）。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 根卡片 | `.tone-card` 纸面：`card` 底色，1pt `tone-border`，`radii.lg`（16）连续圆角，`shadowCard`，裁剪溢出，纵向布局；附加 `style` 最后合并 |
| 全屏层 | `Overlay` 层左 / 右 / 上 / 下均内缩 16pt，`zIndex: 50`；卡片填满该层（`height: 100%`）并使用 `shadowLg` |
| 工具条外壳 | `subtle` 底色，底部 1pt `tone-border` 分隔线 |
| 工具条行 | 换行两端对齐行（居中、8pt 间距、14×10pt 内边距；Tone 的 `px-3 sm:px-3.5` 固定取 14） |
| 工具条左侧 | 可收缩行（8pt 间距、`maxWidth: 100%`、`minWidth: 0`），包裹可收缩内部列 |
| 标题行 | 横向（居中、8pt 间距、`minWidth: 0`）：14pt/600/21 `tone-ink` 标题、`-0.015em` 字距、单行省略、可收缩；可选 neutral `ToneBadge` `typeLabel`；可选流式行（6pt 间距、不收缩），含 12pt muted `ToneSpinner`（对无障碍隐藏）与 13pt/500/19.5 `tone-text-secondary`「Streaming」/「生成中」标签 |
| 副标题 | 当前版本有 `summary` 或设置 `subtitle` 时：14pt/21 `tone-text-muted`，顶距 2pt，单行省略 |
| 工具条右侧 | 换行行（居中、末端对齐、8pt 间距、`maxWidth: 100%`、`minWidth: 0`）：有版本时显示版本 `ToneSelect`（sm，`minWidth: 104`、`maxWidth: 100%`、grow 0 / shrink 1）；sm 视图模式 `ToneSegmentedControl`，图标为内置名称（`eye`、`code-2`、`file-diff`、`list-tree`）；仅预览模式显示 sm 视口 `ToneSegmentedControl`（`monitor` / `smartphone`）；以及工具组（4pt 间距、左侧 1pt `tone-border-subtle` 分隔线、6pt 起始内边距） |
| 工具动作 | 生效代码非空时显示 ghost `ToneCopyButton`（sm，图标 +「Copy」/「Copied」；中文 复制 / 已复制）；ghost `ToneButton` `icon-sm`（28pt、14pt 图标、10pt 圆角、触屏 44pt）用于下载（tooltip「Download」/ 下载）、全屏（tooltip「Fullscreen」/「Exit fullscreen」，图标 `maximize-2` / `minimize-2`）与关闭（`x`，仅设置 `onClose` 时，tooltip「Close」/ 关闭）；各自包裹 `ToneTooltip` |
| 流式条 | 仅 `streaming` 时：2pt 全宽 `tone-accent-soft` 轨道（对无障碍隐藏），内含半宽 `tone-accent` 段，除非减少动效否则脉冲 |
| 主体 | `Scroll`，`recessed` 底色，最小高度 260pt 且可增长；内部内容列为 16pt 内边距 |
| 预览容器 | 全宽；桌面拉伸，移动居中 |
| 桌面预览卡片 | 宽 100%，`radii.xl`（22）圆角，1pt `tone-border`，`surface` 底色，16pt 内边距，`shadowXs`；无内容时显示居中的 14pt/21 `tone-text-muted`「No preview content available」/「暂无可预览内容」，上下内边距 32pt |
| 移动预览卡片 | 宽 100%，最大 390pt，`radii.xl`（22）圆角，1pt `tone-border-strong`，`surface` 底色，`shadowMd`，裁剪；头部行（两端对齐、居中；16×8pt 内边距；`subtle` 底色；底部 1pt `tone-border-subtle` 分隔线）内两端为等宽 13pt/19.5 tabular `tone-text-faint` 的「390px」与「iOS」标签，中间为 56×6pt `tone-border-strong` 抓手胶囊（对无障碍隐藏）；16pt 主体内边距包裹预览内容 |
| 代码视图 | `ToneCodeBlock`（`title` 为生效文件名、`showLineNumbers`、归一化语言、带复制按钮头部） |
| 差异视图 | `ToneDiffViewer`（`filename`、`language`、`hunks`） |
| 大纲视图 | `surface` 面板（`radii.xl`（22）圆角、1pt `tone-border`、8pt 内边距），内含 2pt 间距的行列：两端对齐行（8pt 间距、`radii.md`（10）圆角、起始内边距 `10 + (层级 − 1) × 16`、末端内边距 10pt、纵向内边距 8pt、触屏最小高 44pt），悬停 `hover` 底色、聚焦环；14pt/21 标签（1 级 semibold `tone-ink`，更深层级 `tone-text-secondary`，单行省略）与可选等宽 13pt/19.5 tabular `tone-text-faint` meta |

## 逻辑、文案与行为

- **文案**（`resolveArtifactCanvasCopy`）：`zh*` → `预览` / `代码` / `Diff` / `大纲` / `选择版本` / `画布视图模式` / `视口宽度` / `桌面` / `移动` / `复制` / `已复制` / `下载` / `下载 Artifact` / `全屏` / `退出全屏` / `全屏查看` / `退出全屏` / `关闭` / `关闭画布` / `生成中` / `暂无可预览内容`；其余为上述英文字符串。`locale` 默认取 NSH `locale()`。
- **版本解析**（`resolveArtifactInitialVersionId`、`resolveArtifactActiveVersion`）：非受控版本初始为 `defaultVersionId`（若提供），否则最后一个版本的 id，否则 `""`。当前版本按 `activeVersionId ?? 内部版本 id` 查找；缺失 id 回退到最后一个版本；无版本时为 `null`。
- **生效内容**（`resolveArtifactEffective`）：每个字段优先取当前版本值，否则回退到顶层属性（`preview`、`code`、`language`、`filename`、`hunks`、`outline`）；版本与属性均未提供文件名时默认 `${title}.txt`。
- **可用模式**（`artifactAvailableModes`）：按 `preview`、`code`、`diff`、`outline` 顺序；`preview` 要求 preview 内容有定义，`code` 要求 code 有定义，`diff` 要求 `hunks` 非空，`outline` 要求 `outline` 非空。全部不可用时回退为 `["preview", "code"]`（因此空产物仍提供显示空预览提示的预览页与代码页）。
- **当前视图模式**（`resolveArtifactViewMode`）：请求模式可用时采用，否则采用第一个可用模式。切换版本时若新版本缺少当前模式会自动回退（例如在大纲模式选择仅含代码的版本会打开代码）。
- **语言归一化**（`resolveArtifactCodeLanguage`）：`typescript` → `ts`、`javascript` → `js`、`shell` → `sh`，其余小写；允许集合为 `tsx`、`ts`、`jsx`、`js`、`css`、`bash`、`sh`、`json`、`text`；未知或缺失 → `text`。
- **版本选项**（`resolveArtifactVersionOptions`）：`{ value: id, label: timestamp ? "${label} · ${timestamp}" : label }`；versions 未定义 → `[]`。
- **模式 / 视口选项**（`resolveArtifactModeOptions`、`resolveArtifactViewportOptions`）：本地化标签配内置图标名（`eye`、`code-2`、`file-diff`、`list-tree`；`monitor`、`smartphone`）。
- **大纲辅助**（`artifactOutlineIndent`、`artifactOutlineAriaLabel`）：缩进为 `(level ?? 1 − 1) × 16`（缺失层级按 1）；无障碍标签为 `label`，有 meta 时追加 ` meta`。
- **受控 / 非受控**：`activeVersionId`、`viewMode`、`viewport`、`fullscreen` 有定义时受控，否则使用内部信号；非受控时内部状态仍会更新。每次用户操作都会触发 `onVersionChange`、`onViewModeChange`、`onViewportChange`、`onFullscreenChange`；仅传受控属性而未传回调时画布保持父级的值。
- **动作**：复制按钮写入生效代码并切换为「Copied」/「已复制」；下载调用 `onDownload(生效代码 ?? "", 生效文件名)`；关闭调用 `onClose()`；全屏切换 `Overlay`；大纲行调用 `onSelectOutline(item)`。NSH 上触觉与音效为空操作。
- **偏差**：视图切换为即时（无 `AnimatePresence` 交叉淡入）；流式微光改为静态半宽段并以 `animate-pulse` 脉冲而非平移扫光；全屏使用 NSH `Overlay` 层（四边内缩 16pt、z-index 50）而非 `position: fixed` 模态加 `useModalStack`（无 Escape 退出处理）；省略浏览器 Blob / link 下载——下载动作仅触发 `onDownload`；工具条水平内边距固定 14pt（无 `sm:` 断点）；复制 / 下载 / 全屏 / 关闭复用 `ToneCopyButton` / `ToneButton`（ghost、28pt `icon-sm`）并包裹 `ToneTooltip`；`className` / `class` / `testID` / `style` 为 NSH 新增；不适用 `data-slot`、`data-tone-artifact-canvas`、`data-streaming` 与任意 HTML 属性。

## 无障碍

- 工具条标题、类型徽章与副标题为按阅读顺序排列的普通文本。分段控制暴露组标签（`Canvas view mode` / `画布视图模式`、`Viewport width` / `视口宽度`）与选项标签（`Preview`、`Code`、`Diff`、`Outline`；`Desktop`、`Mobile`）；版本选择器是标签为 `Select version` / `选择版本` 的 `combobox`。
- 工具动作为带显式无障碍名称的 `Button`：复制（`Copy` / `Copied`；中文 复制 / 已复制）、下载（`Download artifact` / `下载 Artifact`）、全屏（`Enter fullscreen` / `Exit fullscreen`；中文 全屏查看 / 退出全屏）与关闭（`Close canvas` / `关闭画布`），tooltip 提供短标签（`Download`、`Fullscreen`、`Exit fullscreen`、`Close`；中文已本地化）。流式旋转指示器与 2pt 流式条对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`），因此可见的「Streaming」/「生成中」标签只朗读一次。
- 大纲行是标签为 `label meta`（或 `label`）的 `Button`，带聚焦环；悬停绘制 `hover` 底色。移动预览抓手胶囊为装饰并隐藏于无障碍；「390px」与「iOS」等宽标签保留为普通文本。
- 代码与差异视图把无障碍委托给 `ToneCodeBlock` 与 `ToneDiffViewer`；预览内容是调用方 JSX，保留其自身语义。全屏 `Overlay` 把同一卡片挂载在根视图之上；不捕获焦点，也未绑定 Escape 退出。

## API —— `ToneArtifactCanvas`

| 属性 | 类型 | 说明 |
|---|---|---|
| `title` | `string` | 头部标题；同时为默认文件名主干（`${title}.txt`） |
| `typeLabel` | `string` | 标题旁可选的 neutral `ToneBadge` |
| `subtitle` | `string` | 当前版本无 `summary` 时的摘要行 |
| `versions` | `ReadonlyArray<ToneArtifactVersion>` | 产物版本；默认最后一个为当前版本 |
| `activeVersionId` | `string` | 受控当前版本 id |
| `defaultVersionId` | `string` | 非受控初始版本 id（默认最后一个版本） |
| `onVersionChange` | `(versionId: string) => void` | 版本选择器回调 |
| `viewMode` | `"preview" \| "code" \| "diff" \| "outline"` | 受控视图模式 |
| `defaultViewMode` | `"preview" \| "code" \| "diff" \| "outline" = "preview"` | 非受控初始视图模式 |
| `onViewModeChange` | `(mode: ToneArtifactViewMode) => void` | 视图模式分段控制回调 |
| `viewport` | `"desktop" \| "mobile"` | 受控预览视口 |
| `defaultViewport` | `"desktop" \| "mobile" = "desktop"` | 非受控初始预览视口 |
| `onViewportChange` | `(viewport: ToneArtifactViewport) => void` | 视口分段控制回调 |
| `preview` | `JSX.Element` | 当前版本无预览时的回退内容 |
| `code` | `string` | 代码回退 |
| `language` | `string` | 语言回退（归一化到 Tone 代码块集合） |
| `filename` | `string` | 文件名回退（默认 `${title}.txt`） |
| `hunks` | `ReadonlyArray<ToneDiffHunk>` | 差异回退 |
| `outline` | `ReadonlyArray<ToneArtifactOutlineItem>` | 大纲回退 |
| `onSelectOutline` | `(item: ToneArtifactOutlineItem) => void` | 按下大纲行时调用 |
| `streaming` | `boolean = false` | 显示流式指示器 / 标签与 2pt 条 |
| `fullscreen` | `boolean` | 受控全屏浮层状态 |
| `onFullscreenChange` | `(fullscreen: boolean) => void` | 全屏切换回调 |
| `onDownload` | `(content: string, filename: string) => void` | 下载动作；接收生效代码与文件名 |
| `onClose` | `() => void` | 设置后渲染关闭按钮并在按下时调用 |
| `locale` | `string` | 文案 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根卡片附加 class |
| `testID` | `string` | 根节点 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根卡片附加样式，最后合并 |

`ToneArtifactVersion`：`{ id, label, timestamp?, summary?, preview?: JSX.Element, code?, language?, filename?, hunks?: ReadonlyArray<ToneDiffHunk>, outline?: ReadonlyArray<ToneArtifactOutlineItem> }`。`ToneArtifactOutlineItem`：`{ id, label, level?: 1 | 2 | 3, meta? }`。

### testID 后缀

- 根卡片：裸 `testID`（无后缀）。
- 工具条：`-toolbar-outer`、`-toolbar`、`-toolbar-left`、`-toolbar-left-inner`、`-title-row`、`-title`、`-type`（设置 `typeLabel` 时）、`-streaming`（`streaming` 时）、`-streaming-spinner`、`-streaming-label`、`-subtitle`（有 summary 或 subtitle 时）、`-toolbar-right`。
- 控件：`-version`（ToneSelect；触发器 `-version-trigger`、标签 `-version-label`）、`-view`（ToneSegmentedControl；项 `-view-item-preview`、`-view-item-code`、`-view-item-diff`、`-view-item-outline`）、`-viewport`（项 `-viewport-item-desktop`、`-viewport-item-mobile`；仅预览模式）、`-utility`、`-copy`、`-download`（tooltip `-download-tip`）、`-fullscreen`（tooltip `-fullscreen-tip`）、`-close`（tooltip `-close-tip`；设置 `onClose` 时）。
- 流式条：`-stream-bar`、`-stream-bar-fill`。
- 舞台：`-body`（Scroll）、`-content`；预览：`-preview`、`-preview-desktop`、`-preview-empty`；移动：`-preview-mobile`、`-preview-mobile-header`、`-preview-mobile-width`、`-preview-mobile-pill`、`-preview-mobile-os`、`-preview-mobile-body`；代码：`-code`（ToneCodeBlock）；差异：`-diff`（ToneDiffViewer）；大纲：`-outline`、`-outline-list`、`-outline-${item.id}`、`-outline-${item.id}-label`、`-outline-${item.id}-meta`（设置 meta 时）。
- 全屏：`-fullscreen-layer`（`Overlay`）。

## Look 导出与纯函数

`packages/tone/src/looks/artifact-canvas.ts`：

- 类型：`ToneArtifactViewMode`、`ToneArtifactViewport`、`ToneArtifactCodeLanguage`、`ToneArtifactOutlineItem`、`ToneArtifactVersion`、`ToneArtifactCanvasCopy`、`ArtifactCanvasFallback`、`ArtifactCanvasEffective`、`ToneArtifactModeOption`、`ToneArtifactViewportOption`、`ToneArtifactVersionOption`、`ArtifactCanvasLookOptions`。
- 常量：`ARTIFACT_TOOLBAR_PAD_X = 14`、`ARTIFACT_TOOLBAR_PAD_Y = 10`、`ARTIFACT_TOOLBAR_GAP = 8`、`ARTIFACT_TITLE_GAP = 8`、`ARTIFACT_STREAM_GAP = 6`、`ARTIFACT_STREAM_ICON_SIZE = 12`、`ARTIFACT_STREAM_BAR_HEIGHT = 2`、`ARTIFACT_BODY_PAD = 16`、`ARTIFACT_BODY_MIN_HEIGHT = 260`、`ARTIFACT_PREVIEW_PAD = 16`、`ARTIFACT_MOBILE_MAX_WIDTH = 390`、`ARTIFACT_MOBILE_HEADER_PAD_X = 16`、`ARTIFACT_MOBILE_HEADER_PAD_Y = 8`、`ARTIFACT_MOBILE_PILL_WIDTH = 56`、`ARTIFACT_MOBILE_PILL_HEIGHT = 6`、`ARTIFACT_EMPTY_PAD_Y = 32`、`ARTIFACT_UTILITY_ICON_SIZE = 14`、`ARTIFACT_UTILITY_BUTTON_SIZE = 28`、`ARTIFACT_UTILITY_RADIUS = 10`、`ARTIFACT_UTILITY_TOUCH_SIZE = 44`、`ARTIFACT_UTILITY_GAP = 4`、`ARTIFACT_UTILITY_GROUP_PAD_START = 6`、`ARTIFACT_OUTLINE_PAD = 8`、`ARTIFACT_OUTLINE_GAP = 2`、`ARTIFACT_OUTLINE_ROW_PAD_X = 10`、`ARTIFACT_OUTLINE_ROW_PAD_Y = 8`、`ARTIFACT_OUTLINE_ROW_GAP = 8`、`ARTIFACT_OUTLINE_RADIUS = 10`、`ARTIFACT_OUTLINE_INDENT_STEP = 16`、`ARTIFACT_OUTLINE_BASE_PAD_START = 10`、`ARTIFACT_OUTLINE_TOUCH_MIN_HEIGHT = 44`、`ARTIFACT_FULLSCREEN_INSET = 16`、`ARTIFACT_FULLSCREEN_Z_INDEX = 50`、`ARTIFACT_STREAM_SEGMENT_RATIO = 0.5`、`ARTIFACT_SUBTITLE_GAP = 2`。
- 纯函数：`resolveArtifactCanvasCopy`、`resolveArtifactInitialVersionId`、`resolveArtifactActiveVersion`、`resolveArtifactEffective`、`artifactAvailableModes`、`resolveArtifactViewMode`、`resolveArtifactVersionOptions`、`resolveArtifactCodeLanguage`、`resolveArtifactModeOptions`、`resolveArtifactViewportOptions`、`artifactOutlineIndent`、`artifactOutlineAriaLabel`、`artifactCanvasLook(options)`（响应式 `rootStyle(fullscreen)`、`fullscreenOverlayStyle`、`toolbarOuterStyle`、`toolbarStyle`、`toolbarLeftStyle`、`toolbarLeftInnerStyle`、`titleRowStyle`、`titleStyle`、`streamingWrapStyle`、`streamingLabelStyle`、`subtitleStyle`、`toolbarRightStyle`、`versionSelectStyle`、`utilityGroupStyle`、`streamBarStyle`、`streamBarFillStyle`、`bodyScrollStyle`、`bodyContentStyle`、`previewWrapStyle(viewport)`、`previewCardStyle(viewport)`、`previewEmptyStyle`、`mobileHeaderStyle`、`mobileMonoStyle`、`mobilePillStyle`、`mobileBodyStyle`、`outlinePanelStyle`、`outlineListStyle`、`outlineRowStyle(hovered, level?)`、`outlineRowFocusVisibleStyle`、`outlineLabelStyle(level?)`、`outlineMetaStyle`、`ink`、`mutedInk`、`faintInk`）。
- `packages/tone/src/ui/artifact-canvas.tsx` 额外导出 `ToneArtifactCanvas`、`ToneArtifactCanvasProps`、`ArtifactCanvas` / `ArtifactCanvasProps` 别名与默认导出，并重导出上述常量、函数与类型。
