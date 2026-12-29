---
title: Split Pane 可拖拽分栏
description: "ToneSplitPane — Tone UI 的可拖拽 2/3 栏工作台分栏器，基于 NSH `View`、`Text` 与 `PanResponder`（目录名 \"Split Pane\" 可拖拽分栏，registry item `navigation`）：`radii.xl` 22pt 连续圆角外框（1pt `tone-border`、`surface` 填充、裁剪），容纳按比例分配的两栏或三栏（默认 0.42，三栏时首栏 0.24、第三栏默认 0.26），每栏最小尺寸 150 / 150 / 160pt，1pt `tone-border` 发丝分隔线配 12pt 命中区，14×28 / 28×14pt 纸面握把（两条握纹），支持拖拽（`PanResponder`）、双击复位、焦点在 `role=\"adjustable\"` 分隔线上的方向键 ±2% / Home / End 步进，可选折叠边缘（true / first / second / both），配 20×20pt 折叠按钮与浮动纸面恢复胶囊，支持水平 / 垂直方向、按 `onLayout` 测宽在低于 `stackBelow`（600pt）时自动竖排、受控或非受控的 ratio / 第三栏比例 / 折叠状态、zh / en 文案与深色 token。"
order: 168
group: core
---

# Split Pane 可拖拽分栏

`ToneSplitPane` 是 Tone 的 **可拖拽 2/3 栏工作台分栏器**（目录名 "Split Pane" 可拖拽分栏，registry item `navigation`，Tone `patterns.tsx`）：各栏共用一个外框，通过拖拽发丝分隔线、聚焦分隔线键盘操作或折叠边缘按比例调整尺寸。`looks/split-pane.ts` 提供常量、钳制、文案、宽度解析、键盘步进与 `splitPaneLook`；`ui/split-pane.tsx` 组合 `View`、`Text`、`PanResponder` 与 signal。二者均从 `nsh-tone`（及 looks/ui barrel）导出。

## 布局与 token 几何

| 部件 | 取值 |
|---|---|
| 根外框（`testID`） | `View`（`flexDirection: row` 横排 / `column` 竖排，`overflow: hidden`、`radii.xl` 22pt 连续圆角、1pt `tone-border`、`tone-bg-surface` 填充、`position: relative`、`zIndex` 层级内部分隔线 10 / 折叠按钮 20 / 恢复胶囊 30；额外 `style` 最后合并）。`onLayout` 记录容器宽 / 高；当 `direction === "horizontal"` 且宽 < `stackBelow`（默认 600）时，实际方向变为垂直 |
| 栏（`-first`、`-second`、`-third`） | `View` 按百分比分配（横向 `width: N%`、纵向 `height: N%`），`flexShrink: 0`、`overflow: hidden`，每栏最小尺寸来自 `minFirstPx` / `minSecondPx` / `minThirdPx`（150 / 150 / 160pt），`minWidth` / `minHeight: 0`；额外 `firstStyle` / `secondStyle` / `thirdStyle` 合并 |
| 分隔线（`-divider`、`-divider-secondary`） | `View` 宽 1pt（横向）或高 1pt（纵向），`tone-border` 填充，`alignSelf: stretch`、`flexShrink: 0`、`zIndex: 10`、`position: relative`、`overflow: visible`，可聚焦 `role="adjustable"`，`accessibilityLabel`（`Resize split pane` / `调整分栏宽度`），`accessibilityValue { min: 0, max: 100, now, text: "N%" }`（主分隔线 = 第一栏比例，次分隔线 = 第三栏比例），`focusVisibleStyle` 聚焦环，`cursor` 对齐 NSH resize（横向 `col-resize`、纵向 `row-resize`），hover 不变色；`hitSlop` 两侧各 5.5pt 把 1pt 细线扩大到 12pt 命中区（`SPLIT_PANE_DIVIDER_HIT`）。`onPress` 双击（`clickCount >= 2`）把比例复位为 `defaultRatio ?? (hasThird ? 0.24 : 0.42)` / `defaultThirdRatio`（0.26）并清除 `collapsed`；`PanResponder` 处理拖拽（`panActivation` 沿轴 activeOffset 1pt） |
| 握把（`-divider-handle`、`-divider-handle-secondary`） | 覆盖在分隔线中央的纸面胶囊：横向 14×28pt（纵向 28×14pt），`radii.pill`（9999），1pt `tone-border`，`tone-bg-surface` 填充，`shadowXs`，hover 不变色；两条相距 2pt 的 1.5×6pt（横向）/ 6×1.5pt（纵向）握纹（`borderRadius: 999`），颜色 `tone-ink-muted`；`accessible={false}` |
| 折叠按钮（`-collapse-first`、`-collapse-trailing`） | 当 `collapsible` 允许时：主分隔线上一个 `pointerEvents: "box-none"` 的列，锚定 `top: 8` / `left: 50%`（marginLeft −10，`zIndex: 20`），内含 20×20pt 纸面按钮（`radii.sm`、1pt `tone-border`、`surface` 填充、`shadowXs`、hover `hover` 填充 + `tone-border-hover`、`role="button"`），按钮内是 5×5pt 旋转方形描边箭头（1.25pt，`muted`）而非图标。`-collapse-first` 位于主分隔线上，切换 `"first"`（`accessibilityLabel` `Collapse first pane` / `Restore first pane` / `折叠左侧面板` / `展开左侧面板`）；`-collapse-trailing` 两栏时位于主分隔线、三栏时位于次分隔线，切换 `"second"` 或 `"third"`（文案 `Collapse trailing pane` / `Restore trailing pane`） |
| 恢复胶囊（`-restore-anchor`、`-restore`、`-restore-label`） | 当 `collapsed !== null` 时：浮动纸面胶囊（高 28pt、左右内边距 12pt、间距 6pt、`radii.pill`、1pt `tone-border`、`surface` 填充、hover `hover` 填充、`shadowSm`），锚定在外框对应角落（横向）或上 / 下边（纵向）内 12pt（`zIndex: 30`，锚点 `pointerEvents: "box-none"`），`role="button"`；文案 = `firstLabel` / `secondLabel` / `thirdLabel` 覆盖或本地化的 `Show left pane` / `Show right pane` / `Show inspector`（中文 `展开左侧栏` / `展开右侧栏`）；按压把 `collapsed` 恢复为 `null` |

## 逻辑与行为

- **常量**：`SPLIT_PANE_DEFAULT_RATIO = 0.42`、`SPLIT_PANE_DEFAULT_RATIO_THREE = 0.24`、`SPLIT_PANE_DEFAULT_THIRD_RATIO = 0.26`、`SPLIT_PANE_STACK_BELOW = 600`、`SPLIT_PANE_MIN_RATIO = 0.1`、`SPLIT_PANE_MAX_RATIO = 0.9`、`SPLIT_PANE_MAX_RATIO_WITH_THIRD_BASE = 0.85`、`SPLIT_PANE_MIN_THIRD_RATIO = 0.12`、`SPLIT_PANE_MAX_THIRD_RATIO = 0.45`、`SPLIT_PANE_MIN_THIRD_MAX = 0.15`、`SPLIT_PANE_MAX_THIRD_BASE = 0.85`、`SPLIT_PANE_MIN_FIRST_PX = 150`、`SPLIT_PANE_MIN_SECOND_PX = 150`、`SPLIT_PANE_MIN_THIRD_PX = 160`、`SPLIT_PANE_KEY_STEP = 0.02`、`SPLIT_PANE_DIVIDER_WIDTH = 1`、`SPLIT_PANE_DIVIDER_HIT = 12`、`SPLIT_PANE_HANDLE_WIDTH = 14`、`SPLIT_PANE_HANDLE_HEIGHT = 28`、`SPLIT_PANE_GRIP_BAR_WIDTH = 1.5`、`SPLIT_PANE_GRIP_BAR_HEIGHT = 6`、`SPLIT_PANE_GRIP_GAP = 2`、`SPLIT_PANE_COLLAPSE_BUTTON_SIZE = 20`、`SPLIT_PANE_COLLAPSE_BUTTON_OFFSET = 8`、`SPLIT_PANE_RESTORE_HEIGHT = 28`、`SPLIT_PANE_RESTORE_PAD_X = 12`、`SPLIT_PANE_RESTORE_OFFSET = 12`、`SPLIT_PANE_PILL_RADIUS = 9999`。
- **比例**：第一栏比例初始为 `resolveSplitPaneDefaultRatio(defaultRatio, hasThird)`（两栏 0.42，三栏 0.24）；第三栏比例初始为 `defaultThirdRatio`（0.26）。`splitPaneMaxFirstRatio(thirdRatio, hasThird)` 为 `0.9`（两栏）或 `max(0.2, 0.85 − thirdRatio)`（三栏）；`splitPaneMaxThirdRatio(firstRatio)` 为 `max(0.15, 0.85 − firstRatio)`。`clampSplitPaneRatio(value, { hasThird, thirdRatio })` 钳制到 `0.1 .. maxFirst`；`clampSplitPaneThirdRatio(value, firstRatio)` 钳制到 `0.12 .. maxThird`。`resolveSplitPaneWidths({ ratio, thirdRatio, hasThird, collapsed })` 返回各可见栏的百分比字符串（及数值 `firstPct` / `secondPct` / `thirdPct`）：`collapsed: "first"` → 0 / 其余，两栏时 `"second"` → 第一栏 100%，`"third"` → 第三栏 0；`formatSplitPanePct(value)` 取整到 0.1 输出 `"N%"`。
- **拖拽**：`PanResponder` grant 时记录起始比例；move 计算 `起始比例 + 位移 / 容器尺寸`（横向取 `dx`，纵向取 `dy`），经由同一 `setRatio` / `setThirdRatio` 提交（受控 `ratio` / `onRatioChange`，或内部 signal）。release / terminate 清除拖拽原点。无拖拽的点击仍走 `onPress`。
- **键盘**：聚焦分隔线通过 `splitPaneStepForKey` 处理方向键（横向：ArrowLeft −0.02 / ArrowRight +0.02；纵向：ArrowUp / ArrowDown）与 `Home` / `End`（0.1 / 最大值）；次分隔线聚焦时由 `splitPaneThirdStepForKey` 步进第三栏比例；其余按键忽略。
- **折叠**：`canCollapseSplitPaneFirst(collapsible)` 对 `true` / `"first"` / `"both"` 为真；`canCollapseSplitPaneTrailing(collapsible, hasThird, which)` 对 `"both"` 恒真，对 `"second"` 在折叠尾栏时（两栏为第二栏、三栏为第三栏）为真，对 `true` 仅在次（第三栏）分隔线上为真。折叠的栏不渲染，同时移除本应紧邻它的分隔线（两栏折叠 `"second"` 时移除该栏与主分隔线；折叠 `"first"` 时移除主分隔线）；恢复胶囊浮在外框角落。
- **受控 / 非受控**：`ratio` / `thirdRatio` / `collapsed` 定义时为受控，否则用由 `default*` 初始化的内部 signal；`onRatioChange` / `onThirdRatioChange` / `onCollapsedChange` 在每次变化时触发。`storageKey` 为 Tone API 对齐而接受，但不持久化（NSH 无 `localStorage`）。`collapsed` 可受控用于外部开合：`showCollapseButtons={false}` 隐藏折叠箭头，`showRestore={false}` 隐藏恢复胶囊，`showHandle={false}` 隐藏握把（分隔线仍可拖拽），`showHandleOnHover` 让握把只在分隔线悬停 / 聚焦 / 拖拽时出现；默认值均保持原有行为。
- **竖排堆叠**：横向分栏容器宽小于 `stackBelow` 时改为竖排（`resolveSplitPaneDirection(direction, containerWidth, stackBelow)`）。
- **文案**：`resolveSplitPaneLabels(locale?)` 给出分隔线 / 折叠 / 恢复文案（en："Resize split pane"、"Collapse first pane" / "Restore first pane"、"Collapse trailing pane" / "Restore trailing pane"、"Show left pane" / "Show right pane" / "Show inspector"；zh：`调整分栏宽度`、`折叠左侧面板` / `展开左侧面板`、`折叠右侧面板` / `展开右侧面板`、`展开左侧栏` / `展开右侧栏`）。

## 无障碍

- 每条分隔线是可聚焦的 `role="adjustable"` 滑块，由本地化标签命名，带 `accessibilityValue { min: 0, max: 100, now, text }` 与键盘步进；折叠与恢复控件为 `role="button"`，使用本地化标签（`firstLabel` / `secondLabel` / `thirdLabel` 覆盖恢复胶囊名）。
- NSH 差异：`storageKey` 仅为 API 对齐接受，比例不持久化（NSH 无 `localStorage`）；玻璃恢复胶囊改为不透明纸面胶囊（无背景模糊）；握纹与箭头用 `View` 边框绘制（内置图标子集无握把字形）；无触感反馈。

## API — `ToneSplitPane`

| 属性 | 类型 | 说明 |
|---|---|---|
| `first` / `second` | `JSX.Element \| JSX.Element[] \| string` | 首栏与主栏内容 |
| `third` | `JSX.Element \| JSX.Element[] \| string` | 可选第三栏（三栏工作台） |
| `direction` | `"horizontal" \| "vertical" = "horizontal"` | 分栏方向 |
| `stackBelow` | `number = 600` | 横向分栏在容器宽低于此值时竖排 |
| `defaultRatio` | `number` | 非受控第一栏初始比例（两栏 0.42，三栏 0.24） |
| `ratio` | `number` | 受控第一栏比例（`0.1..0.9`） |
| `onRatioChange` | `(ratio: number) => void` | 拖拽 / 键盘 / 复位时触发 |
| `defaultThirdRatio` | `number = 0.26` | 第三栏初始比例 |
| `thirdRatio` | `number` | 受控第三栏比例（`0.12..0.45`） |
| `onThirdRatioChange` | `(ratio: number) => void` | 次分隔线改变第三栏比例时触发 |
| `storageKey` | `string` | 为对齐接受（NSH 不持久化比例） |
| `minFirstPx` / `minSecondPx` / `minThirdPx` | `number = 150 / 150 / 160` | 各栏最小尺寸 |
| `collapsible` | `boolean \| "first" \| "second" \| "both" = false` | 可折叠的栏（`true` = 首栏 + 三栏时的第三栏 / 次分隔线上的尾栏；`"second"` 折叠尾栏） |
| `collapsed` | `"first" \| "second" \| "third" \| null` | 受控折叠栏 |
| `onCollapsedChange` | `(collapsed: ToneSplitPaneCollapsed) => void` | 折叠 / 恢复时触发 |
| `firstLabel` / `secondLabel` / `thirdLabel` | `string` | 恢复胶囊文案 |
| `showCollapseButtons` | `boolean = true` | 是否在分隔线上渲染折叠箭头按钮（仍需 `collapsible` 允许） |
| `showRestore` | `boolean = true` | 栏折叠时是否渲染浮动恢复胶囊 |
| `showHandle` | `boolean = true` | 是否渲染分隔线握把；关闭后分隔线仍可拖拽 / 键盘调整 |
| `showHandleOnHover` | `boolean = false` | 仅当分隔线被悬停、聚焦或拖拽时显示握把 |
| `locale` | `Live<string \| undefined>` | 文案语言（`zh*` 中文）；缺省回退 NSH `locale()` |
| `class` / `className` | `string` | 根节点额外类名 |
| `style` | `Live<ViewStyle \| undefined>` | 合并到根外框的额外样式 |
| `firstStyle` / `secondStyle` / `thirdStyle` | `Live<ViewStyle \| undefined>` | 各栏额外样式 |
| `testID` | `string` | 根 id；后缀见下 |

### testID 后缀

- `-first`、`-second`、`-third`、`-divider`、`-divider-secondary`、`-divider-handle`、`-divider-handle-secondary`、`-collapse-first`、`-collapse-trailing`、`-restore-anchor`、`-restore`、`-restore-label`。（无 `-divider-hit` 视图：命中区是 1pt 分隔线上的 `hitSlop`。）

## Look 导出与纯函数

`packages/tone/src/looks/split-pane.ts`：

- 类型：`ToneSplitPaneCollapsed`、`ToneSplitPaneDirection`、`ToneSplitPaneCollapsible`、`SplitPaneLookOptions`、`ToneSplitPaneLabels`、`SplitPaneWidths`。
- 常量：`SPLIT_PANE_*`（见上）。
- 函数：`resolveSplitPaneLabels(locale?)`、`resolveSplitPaneRestoreLabel(collapsed, labels, names)`、`splitPaneMaxFirstRatio(thirdRatio, hasThird)`、`splitPaneMaxThirdRatio(firstRatio)`、`clampSplitPaneRatio(value, options)`、`clampSplitPaneThirdRatio(value, firstRatio)`、`resolveSplitPaneDefaultRatio(defaultRatio?, hasThird?)`、`formatSplitPanePct(value)`、`resolveSplitPaneWidths(params)`、`splitPaneStepForKey(key, direction, currentRatio, { hasThird?, thirdRatio?, step? })`、`splitPaneThirdStepForKey(key, direction, thirdRatio, firstRatio, step?)`、`canCollapseSplitPaneFirst(collapsible)`、`canCollapseSplitPaneTrailing(collapsible, hasThird?, which?)`、`resolveSplitPaneDirection(direction, containerWidth, stackBelow)`、`splitPaneIsHorizontal(direction)`、`splitPaneLook(options)`。
- Look 成员：`axis`、`rootStyle`、`paneStyle(size, minPx, extra?)`、`dividerStyle`、`dividerHitSlop`、`dividerHoverStyle`、`dividerFocusVisibleStyle`、`handleStyle`、`handleHoverStyle`、`gripBarStyle`、`collapseButtonAtStyle`、`collapseButtonStyle`、`collapseButtonHoverStyle`、`collapseButtonFocusVisibleStyle`、`collapseCaretStyle`、`caretRotation(side)`、`restoreAnchorStyle(collapsed)`、`restoreButtonStyle`、`restoreButtonHoverStyle`、`restoreButtonFocusVisibleStyle`、`restoreTextStyle`。
- `packages/tone/src/ui/split-pane.tsx` 另导出 `ToneSplitPane`、`ToneSplitPaneProps`、别名 `SplitPane` / `SplitPaneProps` / `SplitPaneCollapsed` 与默认导出，并再导出上述常量、函数与类型。

## 验证

- 组件测试 `tests/components/split-pane.test.tsx`（5 个 NSH 测试）：基础（常量、钳制、文案、宽度、键盘步进、look 样式）；浅色渲染（两栏 / 三栏、分隔线、握把、无障碍、折叠按钮）；拖拽、双击复位与键盘步进；折叠 / 恢复、垂直 / 窄宽竖排与受控属性；中文文案与深色 token。
- 截图：`docs/screenshots/split-pane/light.png`、`dark.png`（800×540）；完整画廊 `docs/screenshots/gallery/{light,dark}.png`（1100×45660）。
- 演示：`gallery/src/demos/split-pane.tsx`（"Split pane"：可折叠两栏工作台与比例读数、三栏工作台与第三栏比例；前缀 `demo-spl-`），画廊卡片在 `gallery/App.tsx`；聚焦测试在 `gallery/App.test.tsx`。
- 文档：`docs-site/src/content/api/split-pane.{zh,en}.md`。
