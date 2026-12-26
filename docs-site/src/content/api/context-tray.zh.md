---
title: 上下文用量面板
description: ToneContextTray —— Tone UI 的上下文预算追踪与来源管理面板，适配到 NSH View、`nsh` Scroll、`nsh/base` Button、ToneSegmentedControl、ToneCheckbox、ToneBadge、ToneButton、ToneIcon 与 `signal`：`.tone-card` 纸面（16pt 连续圆角、1pt `tone-border`、`shadowCard`、裁剪），带分隔线的头部（16×14pt 内边距、12pt 间距、1pt 底线）含 14pt muted `layers` 图标、14pt/600 墨色标题（「Context Budget & Sources」/「上下文预算与来源」）、等宽 13pt/600 tabular 预算读数 `99.6k / 128k (78%)`（≥85% 为 `tone-danger-ink`、≥68% 为 `tone-warning-ink`、其余 `tone-text-secondary`）、8pt 胶囊占比条（`muted` 底，按 system `chart-1`、file `chart-4` 橙、history `chart-2`、tool `chart-7` 顺序分段）与 sm 分段类别筛选（`All N` 加各存在类别：圆点 + 启用 token 的紧凑合计）；其下为最高 288pt 的列表（水平内距 8pt / 垂直 4pt，行 10pt 圆角、8pt 内边距、悬停底色、禁用时 0.5 不透明度、以 1pt 分隔线分隔），每行含复选框（未提供 `onToggleItem` 时为 8pt 类别圆点）、6pt 类别圆点、14pt/500 墨色标签（禁用时删除线）、可选 11pt 固定图标与 neutral Low / 低优 徽章、可选等宽 13pt muted 详情、按四舍五入占比（2–100%）缩放的 96×4pt 占比条、末列等宽 13pt/500 tabular token 数，以及非固定条目在提供 `onRemoveItem` 时的悬停危险色 24pt 垃圾桶按钮；筛选无结果时显示内联空提示；页脚（1pt 顶线、16×10pt 内边距，subtle 底）左侧为 sm secondary「Prune low-priority (N)」按钮（`trash`），右侧为 sm primary「Compact context」按钮（`scissors`，`compacting` 时忙碌）。
order: 142
group: core
---

# 上下文用量面板

`ToneContextTray` 是 Tone 的**上下文预算与来源管理面板**：卡片汇总窗口内已启用的上下文 token（按类别占比条与类别筛选展示），列出每个上下文来源及其来源详情、内联占比条、复选框开关、固定 / 低优先级标记与可选移除按钮，并在页脚提供压缩历史与裁剪未固定低优先级条目的动作。Tone 使用 `ToneSegmentedControl`、`ToneCheckbox`、`ToneBadge`、`ToneButton`、`ToneEmptyState`、Lucide 图标、GPU 合成累计 `scaleX` 图层与 Tailwind 工具类实现；在 NSH 上，look 层承载所有纯文案 / 类别颜色 / 汇总 / 预算 / 分段 / 筛选 / 占比 / 标签辅助函数与令牌样式，`ui/context-tray.tsx` 组合 `View`、`Text`、`Scroll`、`Button`（`nsh/base`）、ToneSegmentedControl、ToneCheckbox、ToneBadge、ToneButton、ToneIcon 与 `signal`。

`looks/context-tray.ts` 导出类型、常量、纯函数与 `contextTrayLook`；`ui/context-tray.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。为该模式向内置图标子集新增两个 Lucide 图标：`pin`、`scissors`（子集现为 58 个图标）。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 根卡片 | `.tone-card` 纸面：`card` 底，1pt `tone-border`，`radii.lg`（16）连续圆角，`shadowCard`，裁剪，纵向，宽 100%；附加 `style` 最后合并 |
| 头部 | 16×14pt 内边距，12pt 纵向间距，底部 1pt `tone-border` 分隔线 |
| 头部行 | 两端对齐行（8pt 间距）：可收缩左侧组（8pt 间距）含 14×14pt 隐藏 `layers` 容器（14pt `tone-text-muted` 图标）与 14pt/600/21 `tone-ink` 标题（单行省略、可收缩）；不收缩的等宽 13pt/19.5/600 tabular 预算文本 `当前 / 上限 (pct%)`（紧凑数字经 `formatCompactTokens`），≥85% 着 `tone-danger-ink`、≥68% 着 `tone-warning-ink`、其余 `tone-text-secondary` |
| 占比条 | 8pt 高全宽胶囊轨道（9999 圆角、裁剪、`muted` 底、对无障碍隐藏），内含按 `system`（`chart-1`）、`file`（`chart-4` 橙）、`history`（`chart-2`）、`tool`（`chart-7`）顺序的四段，每段高 100%、不收缩，宽度为该类别在窗口中所占比例（`比例 × 100%`） |
| 类别筛选 | sm `ToneSegmentedControl`，标签「Filter context by category」/「按上下文类别筛选」：`All N`（中文 `全部 N`），随后是 `items` 中存在的类别 —— 自定义图标为 6pt 类别色圆点，标签为 `System 6.4k` / `系统 6.4k`（该类别已启用 token 的紧凑合计） |
| 列表 | 最高 288pt 的纵向 `Scroll`，水平内距 8pt、垂直内距 4pt；行在纵向列中排列 |
| 条目行 | 两端对齐行（10pt 间距、`radii.md` 10 圆角、8×8pt 内边距、透明或 `hover` 底、禁用时 0.5 不透明度、微动效 `background-color, opacity` 过渡）；首行之外在顶部加 1pt `tone-border-subtle` 分隔线 |
| 条目左侧 | flex-start 行（10pt 间距、可收缩、`minWidth: 0`）：设置 `onToggleItem` 时为复选框容器（顶距 2pt；`ToneCheckbox` 经 `onToggleItem` 切换，标签 `Disable/Enable <label>` / `停用/启用 <label>`），否则为隐藏的 8pt 类别色圆点（顶距 6pt）；其后为可收缩文本列 |
| 条目标题 | 行（6pt 间距、`minWidth: 0`）：6pt 类别圆点（隐藏）、14pt/21/500 `tone-ink` 标签（单行省略、禁用时 `line-through`）、固定条目可选 11×11pt 隐藏 `pin` 容器（11pt `tone-text-muted` 图标）、`priority === "low"` 时可选 neutral `ToneBadge`「Low」/「低优」 |
| 条目详情 | 仅在设置 `detail` 时：等宽 13pt/19.5 `tone-text-muted`，顶距 2pt，单行省略 |
| 占比条 | 96×4pt 胶囊轨道（`muted` 底、9999 圆角、裁剪），顶距 6pt；满尺寸类别色胶囊填充以 `scaleX(四舍五入占比 / 100)` 自 `left center` 水平缩放 |
| 条目右侧 | 不收缩行（6pt 间距）：等宽 13pt/19.5/500 tabular `tone-text-secondary` 紧凑 token 数，以及在设置 `onRemoveItem` 且条目未固定时的 24×24pt ghost `trash` 按钮（`radii.sm` 6 圆角、`tone-text-faint` 图标悬停变 `tone-danger-ink` 且底色变 `tone-danger-soft`、微动效 `background-color, color` 过渡、聚焦环、触屏 44pt hitSlop），标签 `Remove <label>` / `移除 <label>` |
| 筛选空结果 | 列表内居中的 13pt/19.5 `tone-text-muted`「No context items in this category」/「当前分类暂无上下文条目」，上下内边距 16pt |
| 页脚 | 仅当 `onCompact` 或 `onPrune` 时：顶部 1pt `tone-border` 分隔线、`subtle` 底、16×10pt 内边距、换行两端对齐行（8pt 间距），左侧为 sm secondary「Prune low-priority」按钮（`trash` 图标；存在未固定且启用的低优先级条目时追加 ` (N)`；中文 清理低优先级 / 清理低优先级 (N)；未提供 `onPrune` 时为可增长占位），右侧为 sm primary「Compact context」/「压缩上下文」按钮（`scissors` 图标，`compacting` 时加载 / 忙碌并禁用） |

## 逻辑、文案与行为

- **文案**（`resolveContextTrayCopy`）：`zh*` → `上下文预算与来源` / `全部` / `系统` / `文件` / `历史` / `工具` / `按上下文类别筛选` / `当前分类暂无上下文条目` / `低优` / `清理低优先级` / `压缩上下文` / `停用` / `启用` / `移除`；其余为上述英文字符串。`locale` 默认取 NSH `locale()`。
- **标题与类别标签**（`resolveContextTrayTitle`、`resolveContextCategoryLabel`）：标题在 `title` 有定义时原样返回，否则用本地化默认值；类别标签把 `system/file/history/tool` 映射为 System/File/History/Tool（中文 系统/文件/历史/工具）。
- **颜色**（`contextTrayCategoryColorToken`、`contextTrayCategoryColor`）：system → `chart-1` 令牌（`tone-chart-1`）、file → `chart-4`（`tone-chart-4`，橙）、history → `chart-2`（`tone-chart-2`）、tool → `chart-7`（`tone-chart-7`，紫）；解析颜色随主题变化（如浅色 `#09090b` / `#e54d2e` / `#52525b` / `#5b5bd6`；深色 `#fafafa` / `#e54d2e` / `#a1a1aa` / `#5b5bd6`）。
- **汇总**（`summarizeContextTray`）：只计入启用的条目（`enabled !== false`）；`activeTokens` 累加有限 token，`byCategory` 按 system/file/history/tool 拆分，`pct` 为 `round(activeTokens / max(1, maxTokens) × 100)` 并钳制到 0–100（非有限 `maxTokens` 分母取 1，非有限 token 按 0），`lowPriorityCount` 统计启用、未固定且 `priority === "low"` 的条目数。
- **预算文本与颜色**（`formatContextTrayBudget`、`resolveContextTrayBudgetColorToken`）：`compact(当前) / compact(上限) (pct%)`（如 `99.6k / 128k (78%)`）；颜色令牌在 ≥85 为 `tone-danger-ink`、≥68 为 `tone-warning-ink`，否则 `tone-text-secondary`。
- **分段**（`resolveContextTraySegments`）：固定返回 system、file、history、tool 四项；每项 `ratio` 为 `clamp(byCategory[类别] / max(1, maxTokens), 0, 1)`，`colorToken` 为类别令牌。
- **筛选选项**（`resolveContextTrayFilterOptions`）：`All N`（`items.length`，含禁用条目），随后按固定顺序为 `items` 中存在的类别生成 `${类别标签} ${compact(byCategory[类别])}`（已启用 token 合计）。
- **可见条目**（`resolveContextTrayVisibleItems`）：`all` 返回所有条目的副本；类别筛选保持顺序只保留匹配条目。
- **占比百分比**（`contextTrayItemSharePct`）：`round(tokens / max(1, maxTokens) × 100)` 并钳制到 2–100（非有限 token → 0 → 2）。
- **标签**（`contextTrayToggleLabel`、`contextTrayRemoveLabel`、`formatContextTrayPruneLabel`）：`Disable/Enable <label>` 与 `Remove <label>`（中文 `停用/启用 <label>`、`移除 <label>`）；裁剪标签仅在 `N > 0` 时追加 ` (N)`。
- **行为**：筛选为内部状态，初始 `all`。复选框切换调用 `onToggleItem(id, next)`；移除按钮调用 `onRemoveItem(id)`；页脚按钮调用 `onPrune()` / `onCompact()`；`compacting` 驱动 Compact 按钮的加载 / 忙碌状态。移除或禁用条目会重新计算汇总、占比条、筛选计数与裁剪标签。若筛选类别在移除后消失，列表显示内联空提示且筛选值保持不变。触觉与音效为空操作。
- **偏差**：占比条为按宽度百分比排列的类别分段行，而非四个逆序累计 `scaleX` 图层（无 panel 过渡）；条目占比填充保留自左中心的 `scaleX` 但为静态（无 panel 过渡）；分段筛选选项把 muted 计数作为普通标签文本内联（计数继承标签颜色，Tone 用 muted span 渲染），类别圆点以自定义 JSX 图标传入；紧凑空状态为内联居中文本，因为 `ToneEmptyState` 尚未实现（P3）；标题增加单行省略；复用默认 md 尺寸的 `ToneCheckbox`；Compact 按钮使用带 `loading` 的 `ToneButton`（`scissors` 图标），Prune 使用 `trash`；`className` / `class` / `testID` / `style` 为 NSH 新增；不适用 `data-slot`、`data-tone-context-tray` 与任意 HTML 属性。

## 无障碍

- 筛选为带标签「Filter context by category」/「按上下文类别筛选」的 `ToneSegmentedControl`；每个选项标签包含计数文本（`All 4`、`System 6.4k`）。头部标题与预算读数为普通文本；图标与占比条对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`），因此占比条不会被朗读。
- 提供 `onToggleItem` 时，每行的 `ToneCheckbox` 带显式切换标签：选中时为 `Disable <label>`、未选中时为 `Enable <label>`（中文 停用 / 启用），并暴露 checked 状态。未提供 `onToggleItem` 时，圆点、类别圆点与固定图标为隐藏装饰，该行仅朗读文本。
- 移除按钮是带聚焦环与 44pt 触屏 `hitSlop` 的 `Button`，标签为 `Remove <label>` / `移除 <label>`；固定条目不渲染该按钮。
- 低优先级徽章朗读本地化「Low」/「低优」文本；详情与 token 数为普通文本；空状态为列表内的普通文本。
- 页脚按钮为带可见本地化标签的 `ToneButton`；`compacting` 为真时 Compact 按钮暴露忙碌 / 禁用状态；裁剪标签在适用时包含计数。

## API —— `ToneContextTray`

| 属性 | 类型 | 说明 |
|---|---|---|
| `items` | `ReadonlyArray<ToneContextItem>` | 上下文条目（`{ id, category, label, detail?, tokens, enabled?, pinned?, priority? }`） |
| `maxTokens` | `number` | 上下文窗口容量（token 数；分母 `max(1, maxTokens)`，非有限 → 1） |
| `title` | `string` | 头部标题；默认「Context Budget & Sources」/「上下文预算与来源」 |
| `onToggleItem` | `(id: string, enabled: boolean) => void` | 设置后每行显示复选框并经此回调切换 |
| `onRemoveItem` | `(id: string) => void` | 设置后非固定行显示尾部移除按钮并调用 |
| `onCompact` | `() => void` | 设置后页脚显示 primary「Compact context」按钮 |
| `onPrune` | `() => void` | 设置后页脚显示 secondary「Prune low-priority」按钮 |
| `compacting` | `boolean = false` | 让 Compact 按钮进入加载 / 忙碌状态 |
| `locale` | `string` | 文案 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根卡片附加 class |
| `testID` | `string` | 根节点 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根卡片附加样式，最后合并 |

`ToneContextItem`：`{ id: string; category: "system" | "file" | "history" | "tool"; label: string; detail?: string; tokens: number; enabled?: boolean; pinned?: boolean; priority?: "high" | "normal" | "low" }`。

### testID 后缀

- 根卡片：裸 `testID`。
- 头部：`-header`、`-header-row`、`-header-left`、`-icon`、`-title`、`-budget`、`-bar`、`-segment-system`、`-segment-file`、`-segment-history`、`-segment-tool`。
- 筛选：`-filter`（ToneSegmentedControl；项 `-filter-item-all`、`-filter-item-system`、`-filter-item-file`、`-filter-item-history`、`-filter-item-tool`，仅渲染存在的类别）。
- 列表：`-list`（Scroll）、`-list-content`；筛选空结果 `-empty`、`-empty-text`。
- 每个条目：`-item-${id}`、`-item-${id}-left`，设置 `onToggleItem` 时为 `-check-wrap-${id}` 与 `-check-${id}`，否则 `-bullet-${id}`；`-item-${id}-text`、`-item-${id}-title-row`、`-item-${id}-dot`、`-item-${id}-label`、`-pin-${id}`（固定时）、`-low-${id}`（低优先级时）、`-item-${id}-detail`（设置 detail 时）、`-item-${id}-share`、`-item-${id}-share-fill`、`-item-${id}-right`、`-tokens-${id}`、`-remove-${id}`（设置 `onRemoveItem` 且未固定时）。
- 页脚：`-footer`、`-prune`（有 `onPrune`）、`-compact`（有 `onCompact`）、`-footer-spacer`（无 `onPrune` 时）。

## Look 导出与纯函数

`packages/tone/src/looks/context-tray.ts`：

- 类型：`ToneContextItemCategory`、`ToneContextFilter`、`ToneContextPriority`、`ToneContextItem`、`ToneContextTrayCopy`、`ToneContextTraySummary`、`ToneContextTraySegment`、`ToneContextTrayFilterOption`、`ContextTrayLookOptions`。
- 常量：`CONTEXT_TRAY_CATEGORIES`、`CONTEXT_TRAY_HEADER_PAD_X = 16`、`CONTEXT_TRAY_HEADER_PAD_Y = 14`、`CONTEXT_TRAY_HEADER_GAP = 12`、`CONTEXT_TRAY_HEADER_ROW_GAP = 8`、`CONTEXT_TRAY_ICON_SIZE = 14`、`CONTEXT_TRAY_BAR_HEIGHT = 8`、`CONTEXT_TRAY_LIST_PAD_X = 8`、`CONTEXT_TRAY_LIST_PAD_Y = 4`、`CONTEXT_TRAY_LIST_MAX_HEIGHT = 288`、`CONTEXT_TRAY_ROW_PAD_X = 8`、`CONTEXT_TRAY_ROW_PAD_Y = 8`、`CONTEXT_TRAY_ROW_GAP = 10`、`CONTEXT_TRAY_ROW_RADIUS = 10`、`CONTEXT_TRAY_CHECK_OFFSET = 2`、`CONTEXT_TRAY_BULLET_SIZE = 8`、`CONTEXT_TRAY_BULLET_OFFSET = 6`、`CONTEXT_TRAY_DOT_SIZE = 6`、`CONTEXT_TRAY_PIN_SIZE = 11`、`CONTEXT_TRAY_PIN_WRAP = 11`、`CONTEXT_TRAY_DETAIL_GAP = 2`、`CONTEXT_TRAY_SHARE_GAP = 6`、`CONTEXT_TRAY_SHARE_WIDTH = 96`、`CONTEXT_TRAY_SHARE_HEIGHT = 4`、`CONTEXT_TRAY_SHARE_MIN_PCT = 2`、`CONTEXT_TRAY_TOKEN_GAP = 6`、`CONTEXT_TRAY_REMOVE_SIZE = 24`、`CONTEXT_TRAY_REMOVE_RADIUS = 6`、`CONTEXT_TRAY_REMOVE_ICON_SIZE = 12`、`CONTEXT_TRAY_FOOTER_PAD_X = 16`、`CONTEXT_TRAY_FOOTER_PAD_Y = 10`、`CONTEXT_TRAY_FOOTER_GAP = 8`、`CONTEXT_TRAY_EMPTY_PAD_Y = 16`、`CONTEXT_TRAY_DANGER_PCT = 85`、`CONTEXT_TRAY_WARNING_PCT = 68`、`CONTEXT_TRAY_DISABLED_OPACITY = 0.5`。
- 纯函数：`resolveContextTrayCopy`、`resolveContextTrayTitle`、`resolveContextCategoryLabel`、`contextTrayCategoryColorToken`、`contextTrayCategoryColor`、`contextTrayToggleLabel`、`contextTrayRemoveLabel`、`formatContextTrayPruneLabel`、`isContextItemEnabled`、`summarizeContextTray`、`formatContextTrayBudget`、`resolveContextTrayBudgetColorToken`、`resolveContextTraySegments`、`resolveContextTrayVisibleItems`、`resolveContextTrayFilterOptions`、`contextTrayItemSharePct`、`contextTrayLook(options)`（响应式 `rootStyle`、`headerStyle`、`headerRowStyle`、`headerLeftStyle`、`iconWrapStyle`、`iconTint`、`titleStyle`、`budgetStyle(pct)`、`barTrackStyle`、`segmentStyle(category)`、`segDotStyleFor(category)`、`listStyle`、`itemRowStyle(hovered, enabled, first)`、`itemLeftStyle`、`checkboxWrapStyle`、`bulletStyle(category)`、`itemTextStyle`、`itemTitleRowStyle`、`categoryDotStyle(category)`、`itemLabelStyle(disabled)`、`pinWrapStyle`、`pinTint`、`detailStyle`、`shareTrackStyle`、`shareFillStyle(category, sharePct)`、`itemRightStyle`、`tokensStyle`、`removeButtonStyle(hovered)`、`removeFocusVisibleStyle`、`removeTint(hovered)`、`removeHitSlop`、`emptyWrapStyle`、`emptyTextStyle`、`footerStyle`、`footerSpacerStyle`、`ink`、`mutedInk`、`faintInk`）。
- `packages/tone/src/ui/context-tray.tsx` 额外导出 `ToneContextTray`、`ToneContextTrayProps`、`ContextTray` / `ContextTrayProps` 别名与默认导出，并重导出上述常量、函数与类型。
