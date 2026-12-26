---
title: 灵动状态胶囊
description: ToneDynamicPill —— Tone UI 的灵动岛式形变状态胶囊，适配到 NSH View（`nsh/base` 的 `View`、`Button`、`nsh` Overlay、`signal`）：浮动纸面胶囊（9999 圆角、1pt `tone-border` / 深色 `tone-border-strong`、popover 阴影）内含 20pt 状态图标（加载时 14pt 强调色旋转器、成功/错误时 18pt `success-soft`/`danger-soft` 徽章配 `check`/`circle-alert`、空闲时 8pt muted 圆点或自定义图标）、13pt/500 标题字距标签、行内详情与等宽百分比、2pt 细线进度条（强调 / 成功 / 危险）、可选 `1/N` 队列翻页（20pt 上/下）与尾随动作；可展开时形变为 360pt `xl` 圆角卡片，露出 16/12/14pt 详情面板（详情 + 等宽百分比、2pt 进度条、展开内容与高亮当前行的任务队列列表）；Esc 收起；进退 `opacity 0 / scale 0.94 / translateY ∓6pt`（gentle 弹簧进、110ms 退出），进度 scaleX 220ms，减弱 120ms，瞬时光效直接切换；`position="top" | "bottom"` 经 `Overlay` 锚定（z 70、14/16pt 安全区），`autoDismissMs` 在收起、未悬停的空闲/成功胶囊上倒计时关闭。
order: 149
group: core
---

# 灵动状态胶囊

`ToneDynamicPill` 是 Tone 的**灵动岛式形变状态胶囊**（目录名 Dynamic Pill 灵动状态胶囊，导出 `ToneDynamicPill`，注册项 `fluid`，源模块 `fluid.tsx` 还含 `ToneFluidTray` 与 `ToneSelectionToolbar`）。Tone 用 motion/react `AnimatePresence`、`ToneGlass`（`tier="floating"`）、`ToneCollapse`、`ToneSpinner`、`ToneButton` 与 Lucide 图标实现；在 NSH 上，`looks/dynamic-pill.ts` 承载状态图标、文案、队列运算、进度令牌、动效规格与样式辅助函数，`ui/dynamic-pill.tsx` 组合 `View`、`Button`（`nsh/base`）、`Overlay`、`ToneSpinner`、`ToneCollapse`、`ToneIcon` 与 `signal`。为队列翻页新增一个 Lucide 图标：`chevron-up`（子集现为 60 个）。

`looks/dynamic-pill.ts` 导出类型、常量、纯函数与 `dynamicPillLook`；`ui/dynamic-pill.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 胶囊根（`testID`） | 浮动纸面：`popover` 底（`#ffffffff` / `#1d1d20ff`）、1pt `tone-border`（`#e8e8ebff`）或深色 `tone-border-strong`（`#3f3f44ff`）、popover 阴影（浅色 `0 2px 6px -1px #09090b0d, 0 12px 28px -8px #09090b1c`；深色 `0 12px 32px -8px #0000008f, 0 4px 10px -2px #00000057`），连续圆角：收起为胶囊 9999，展开为 `radii.xl`（22）且 `width: 360`（上限 100%），`border-radius` 以 160ms `out` 过渡；附加 `style` 最后合并；完整动效进退变换为 `translateY(±6px) scale(0.94)` |
| 内层裁剪 | `overflow: hidden`，圆角跟随胶囊（收起为胶囊、展开为 `radii.xl`），使进度细线与面板贴合圆角 |
| 行（`-row`） | `role="status"`、`aria-live="polite"`；行居中、8pt 间距、16×10pt 内边距；无进度时胶囊高 40pt（队列宿主 399×44），带 2pt 细线时高 42pt（纯空闲胶囊宽 148） |
| 切换区（`-toggle`） | 占满剩余宽度的 `Button`（行、居中、8pt 间距、裁剪）：状态图标容器、标签、可选行内详情（展开时隐藏）、可选等宽百分比（展开时隐藏）、可选 13pt `chevron-down` 箭头推到末尾（以 snappy 弹簧旋转 180°；不可展开时隐藏）；不可展开时禁用且无标签；可展开时 `accessibilityLabel` 为 `Expand status details` / `Collapse status details`（中文 展开/收起状态详情）并带 `expanded` 状态 |
| 状态图标（`-glyph`） | 20pt 圆：加载 → 14pt 强调色 `ToneSpinner`；成功 → 18pt `success-soft`（`#eef8f3`）圆配 11pt `check`（`success-ink`）；错误 → 18pt `danger-soft`（`#fdf1f2`）圆配 12pt `circle-alert`（`danger-ink`）；空闲 → 可选自定义图标（`text-secondary`），否则 8pt muted 圆点（`-idle-dot`） |
| 标签（`-label`） | `text.sm`（13pt）/ 500 墨色，标题字距 `−0.015em`（行高 18），单行、可收缩 |
| 行内详情（`-detail`） | `text.sm` 13pt tabular muted，单行；仅收起时显示 |
| 行内百分比（`-percent`） | `text.sm` 13pt tabular muted 等宽；存在进度且收起时显示 |
| 细线进度（`-hairline`、`-progress-fill`） | 仅收起：2pt `tone-border-subtle` 轨道、内宽满铺；填充 `scaleX(percent / 100)` 自 `left center`（RTL 为 `right center`），颜色 `tone-accent`（加载 / 空闲）、`tone-success`、`tone-danger`；`transform` 过渡 220ms `out`（减弱 120ms，瞬时无） |
| 队列翻页（`-queue-pager`） | 仅队列多于一项：行、4pt 间距、1pt `tone-border-subtle` 左分隔与 6pt 起始内边距；`-queue-chip`（`1/N` 等宽 13pt/500 secondary，`subtle` 底、6pt 圆角、6×2pt 内边距）；20×20pt `-queue-prev`（`chevron-up`）/ `-queue-next`（`chevron-down`）按钮（6pt 圆角、悬停 `hover` 底 + 墨色、聚焦环、标签 Previous/Next task 或 上一个/下一个任务）；按压按队列循环 |
| 尾随动作（`-action`） | 设置 `action`（或当前队列项的 action）时：翻页之后的收缩包裹槽 |
| 展开面板（`-panel`、`-panel-body`） | 位于 `ToneCollapse` 内（高度 / 透明度展开）：1pt `tone-border-subtle` 顶线、16 / 12 / 14pt 内边距、10pt 间距。摘要行（`-panel-summary`，两端对齐、6pt 间距）：`-panel-detail` 13pt tabular muted（单行）与推到末尾的 `-panel-percent` 13pt/500 secondary 等宽；`-panel-progress` 为 `role="progressbar"`，`accessibilityValue { min: 0, max: 100, now, text: "N%" }`，同样的 2pt 圆角轨道 + scaleX 填充（`-panel-progress-fill`）；`-expanded-content` 13pt secondary 文本或自定义节点；队列段（`-queue`）：10pt 上方 1pt 顶线、`-queue-title` 13pt/500 muted `Task Queue (N)` / `任务队列 (N)`、`-queue-list`（最大高 176pt）：每项一个 `-queue-row-${id}` `Button`（行、8pt 间距、8×6pt 内边距、`radii.md` 圆角、1pt 边框；当前项 `tone-border` + `selected` 底，悬停 `hover` 底；`selected` 状态；无障碍名 `label[ detail][ N%]`），含 16pt 紧凑状态图标、13pt/500 墨色标签、可选 13pt muted 详情与可选等宽百分比 |

## 逻辑、文案与行为

- **进度**（`clampDynamicPillProgress`）：`undefined` / 非有限 → 无进度；否则四舍五入并钳制 0–100。**展开**（`canDynamicPillExpand`）：有展开内容、详情、进度值或多于一项的队列即可展开；否则切换区禁用且无箭头。
- **队列**（`resolveDynamicPillQueueIndex`、`wrapDynamicPillQueueIndex`、当前队列项）：给出队列时，当前项（受控 `activeQueueId` 按 id 查找，缺失 → 首项；否则未受控索引钳制到队列）覆盖状态 / 标签 / 详情 / 进度 / 展开内容 / 动作。上/下按队列长度取模循环；按压行选中该索引。切换项时调用 `onActiveQueueChange(id)`（受控 id 由调用方保持）。
- **关闭**（`isDynamicPillDismissibleStatus`、`shouldDynamicPillAutoDismiss`）：仅 `success` / `idle`、`autoDismissMs` 有限为正、胶囊收起、未悬停且未关闭时倒计时；触发时标记关闭并调用 `onDismiss`。有效状态、当前项 id、队列长度或原始标签变化时重新显示已关闭的胶囊。关闭后经退出时长卸载。
- **进度令牌**（`resolveDynamicPillProgressToken`）：错误 → `tone-danger`，成功 → `tone-success`，其余 `tone-accent`。
- **文案**（`resolveDynamicPillCopy`）：`zh*` → `展开状态详情` / `收起状态详情` / `上一个任务` / `下一个任务` / `任务队列 (N)`；其余为英文文案。
- **动效**（`resolveDynamicPillMotion`、`resolveDynamicPillTransform`、`dynamicPillLook().pillMotionStyle(phase)`、`progressFillStyle`、`chevronStyle`）：进入自 `translateY(±6px) scale(0.94)`、`opacity 0 → 1`，gentle 弹簧（320/34/1）370ms；退出至同样变换 110ms `exit` 曲线；减弱动效 120ms 仅透明度无变换；瞬时光效直接切换；进度 `transform` 220ms `out`；圆角 160ms；箭头旋转 snappy 弹簧（520/38/0.9）。相位：`hidden` → `entering` → `shown` → `exiting` → `hidden`。
- **位置**（`position`）：`inline`（默认）流内渲染；`top` / `bottom` 在 NSH `Overlay` 层（`-layer`）内，钉在 `top: max(14, 安全区顶)` 或 `bottom: max(16, 安全区底)`、`left: 0`、`right: 0`、居中、16pt 留白、`zIndex: tone-z-toast`（70）、`pointerEvents: "box-none"`。
- **Esc**：展开且未关闭时通过 `keymap.bind("escape")` 收起面板（收起或关闭时移除绑定的 keymap）。
- **NSH 差异**：motion/react `AnimatePresence` 与 motion span 改为 NSH `signal` 相位 + `pillMotionStyle` 过渡与 `ToneCollapse` 高度展开；状态图标交叉淡入 / 缩放不播放动画（原地更新）；不构建多展开胶囊的 `useModalStack` z 叠加（Esc 收起改用 `keymap.bind`）；`TonePortal` 改为 `Overlay`；不实现触觉 / 音效（胶囊无音频层）；不实现窄屏隐藏行内详情（详情保留并收缩）；不建模 `sm:inline-block` 断点；胶囊根不叠加 `ToneGlass` 高光 / 按压缩放（根自身承载浮动纸面与边框过渡）；空队列行除每行自身 `Button` 外无额外无障碍顺序处理；`class` / `className` / `testID` / `style` / 默认 NSH `locale()` 为 NSH 新增。

## 无障碍

- 胶囊行为 `status` 实时区（`role="status"`、`accessibilityLiveRegion="polite"`），状态文本变化以礼貌方式朗读。
- 展开区为 `button`，`accessibilityLabel` 为「Expand status details」/「Collapse status details」（中文 展开/收起状态详情），并带 `expanded` 状态；不可展开时禁用且无标签，以文本命名。加载旋转器为 `progressbar`（busy）位于行内；成功/错误徽章为装饰图标；空闲圆点/图标无角色。
- 展开进度条为 `progressbar`，名「Progress」/「进度」，`accessibilityValue` 文本 `N%`。队列翻页按钮名「Previous task」/「Next task」（中文 上一个任务 / 下一个任务），带聚焦环。队列行为按钮，当前项 `selected`，名称 `label[ detail][ N%]`。
- 队列翻页、箭头、细线进度与填充为装饰（无标签）或对无障碍隐藏；尾随动作由调用方提供。

## API —— `ToneDynamicPill`

| 属性 | 类型 | 说明 |
|---|---|---|
| `status` | `"idle" \| "loading" \| "success" \| "error"` | 运行状态，反映在前置图标与进度颜色 |
| `label` | `string` | 胶囊主标签 |
| `detail` | `string` | 可选次要元数据；设置后允许展开 |
| `icon` | `JSX.Element` | 可选 `idle` 状态自定义图标（替代圆点） |
| `queue` | `ReadonlyArray<ToneDynamicPillQueueItem>` | 多任务队列（`{ id, status, label, detail?, progress?, expandedContent?, action? }`）：显示翻页、以当前项覆盖内容、展开时列出任务 |
| `activeQueueId` | `string` | 受控当前队列项 id（缺失 → 首项） |
| `onActiveQueueChange` | `(id: string) => void` | 当前队列项变化时调用 |
| `progress` | `number` | 0–100 进度：2pt 细线 + 等宽百分比；允许展开 |
| `autoDismissMs` | `number` | 收起、未悬停的成功/空闲胶囊自动关闭倒计时 |
| `onDismiss` | `() => void` | 倒计时触发时调用 |
| `expanded` | `boolean` | 受控展开状态 |
| `defaultExpanded` | `boolean = false` | 非受控初始展开状态 |
| `onExpandedChange` | `(expanded: boolean) => void` | 展开/收起回调（切换或 Esc） |
| `expandedContent` | `JSX.Element \| string` | 展开时露出的详情内容 |
| `action` | `JSX.Element` | 胶囊内尾随动作 |
| `position` | `"top" \| "bottom" \| "inline" = "inline"` | 流内或经 `Overlay` 视口锚定 |
| `locale` | `string` | 文案语言（`zh*` → 中文）；默认 NSH `locale()` |
| `class` / `className` | `string` | 追加到 look 类之后的额外类 |
| `testID` | `string` | 根 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的胶囊附加样式 |

### testID 后缀

- 浮层（仅浮动位置）：`-layer`。
- 胶囊：裸 `testID`；`-row`、`-toggle`、`-glyph`、`-spinner`（加载）、`-glyph-badge`（成功 / 错误）、`-idle-dot`（无自定义图标的空闲）、`-label`、`-detail`、`-percent`、`-chevron-wrap`、`-chevron`、`-action`、`-hairline`、`-progress-fill`。
- 展开面板：`-panel`（ToneCollapse）、`-panel-body`、`-panel-summary`、`-panel-detail`、`-panel-percent`、`-panel-progress`、`-panel-progress-fill`、`-expanded-content`。
- 队列（仅多项）：`-queue-pager`、`-queue-chip`、`-queue-chip-text`、`-queue-prev`、`-queue-next`、`-queue`、`-queue-title`、`-queue-list`、`-queue-row-${id}`（紧凑行内另有 `-queue-glyph-badge` / `-queue-idle-dot` / `-queue-spinner`）。

## Look 导出与纯函数

`packages/tone/src/looks/dynamic-pill.ts`：

- 类型：`ToneDynamicPillStatus`、`ToneDynamicPillPosition`、`DynamicPillPhase`、`FluidPillQueueItemView`、`FluidPillMotionSpec`、`FluidPillLookOptions`。
- 常量：`DYNAMIC_PILL_EXPANDED_WIDTH = 360`、`DYNAMIC_PILL_PAD_X = 16`、`DYNAMIC_PILL_PAD_Y = 10`、`DYNAMIC_PILL_ROW_GAP = 8`、`DYNAMIC_PILL_GLYPH = 20`、`DYNAMIC_PILL_GLYPH_BADGE = 18`、`DYNAMIC_PILL_GLYPH_COMPACT = 16`、`DYNAMIC_PILL_GLYPH_ICON = 11`、`DYNAMIC_PILL_GLYPH_ICON_COMPACT = 10`、`DYNAMIC_PILL_GLYPH_ALERT = 12`、`DYNAMIC_PILL_GLYPH_ALERT_COMPACT = 10`、`DYNAMIC_PILL_SPINNER = 14`、`DYNAMIC_PILL_SPINNER_COMPACT = 12`、`DYNAMIC_PILL_IDLE_DOT = 8`、`DYNAMIC_PILL_COLLAPSED_RADIUS = 9999`、`DYNAMIC_PILL_PROGRESS_H = 2`、`DYNAMIC_PILL_CHEVRON = 13`、`DYNAMIC_PILL_QUEUE_BTN = 20`、`DYNAMIC_PILL_QUEUE_ICON = 12`、`DYNAMIC_PILL_QUEUE_CHIP_PAD_X = 6`、`DYNAMIC_PILL_QUEUE_CHIP_PAD_Y = 2`、`DYNAMIC_PILL_QUEUE_DIVIDER_PAD = 6`、`DYNAMIC_PILL_QUEUE_GAP = 4`、`DYNAMIC_PILL_PANEL_PAD_X = 16`、`DYNAMIC_PILL_PANEL_PAD_TOP = 12`、`DYNAMIC_PILL_PANEL_PAD_BOTTOM = 14`、`DYNAMIC_PILL_PANEL_GAP = 10`、`DYNAMIC_PILL_PANEL_ROW_GAP = 6`、`DYNAMIC_PILL_QUEUE_LIST_MAX_H = 176`、`DYNAMIC_PILL_QUEUE_ROW_PAD_X = 8`、`DYNAMIC_PILL_QUEUE_ROW_PAD_Y = 6`、`DYNAMIC_PILL_QUEUE_ROW_GAP = 8`、`DYNAMIC_PILL_QUEUE_ROW_GLYPH = 16`、`DYNAMIC_PILL_QUEUE_HEADER_PT = 10`、`DYNAMIC_PILL_HEADING_TRACKING = -0.015`、`DYNAMIC_PILL_EXIT_SCALE = 0.94`、`DYNAMIC_PILL_TRAVEL = 6`、`DYNAMIC_PILL_MORPH_MS = 160`、`DYNAMIC_PILL_EXIT_MS = 110`、`DYNAMIC_PILL_PROGRESS_MS = 220`、`DYNAMIC_PILL_REDUCED_MS = 120`、`DYNAMIC_PILL_SNAPPY_SPRING`（520/38/0.9）。
- 函数：`clampDynamicPillProgress`、`canDynamicPillExpand`、`isDynamicPillDismissibleStatus`、`shouldDynamicPillAutoDismiss`、`resolveDynamicPillProgressToken`、`resolveDynamicPillQueueIndex`、`wrapDynamicPillQueueIndex`、`resolveDynamicPillCopy`、`resolveDynamicPillMotion`、`resolveDynamicPillTransform`、`dynamicPillLook(options)`（响应式 `position`、`expanded`、`copy`、`dark`、`pillStyle()`、`innerStyle`、`rowStyle`、`toggleStyle`、`toggleFocusVisibleStyle`、`glyphWrapStyle`、`compactGlyphWrapStyle`、`glyphBadgeStyle(status, compact?)`、`glyphIconTint(status)`、`idleDotStyle`、`idleIconTint`、`labelStyle`、`detailStyle`、`percentStyle(strong?)`、`chevronWrapStyle`、`chevronStyle(expanded)`、`chevronTint`、`queuePagerStyle`、`queueChipStyle`、`queueChipTextStyle`、`queueButtonStyle(hovered)`、`queueButtonTint(hovered)`、`actionSlotStyle`、`progressTrackStyle`、`panelProgressTrackStyle`、`progressFillStyle(percent, status)`、`panelStyle`、`panelSummaryStyle`、`panelDetailStyle`、`panelPercentWrapStyle`、`expandedContentStyle`、`queueSectionStyle`、`queueHeaderStyle`、`queueListStyle`、`queueRowStyle(current, hovered)`、`queueRowFocusVisibleStyle`、`queueRowTextStackStyle`、`queueRowLabelStyle`、`queueRowDetailStyle`、`pillMotionStyle(phase)`、`floatingLayerStyle`、`snappyTiming`）。
- `packages/tone/src/ui/dynamic-pill.tsx` 另导出 `ToneDynamicPill`、`ToneDynamicPillProps`、`ToneDynamicPillQueueItem`、`DynamicPill` / `DynamicPillProps` 别名与默认导出，并重导出上述常量、函数与类型。
