---
title: Pull Refresh 下拉刷新
description: "TonePullRefresh — Tone UI 的下拉刷新列表包装组件，基于 NSH `View`、`Scroll`、`PanResponder` + `AnimatedValue`、`nsh/base` `Button`、`ToneIcon` 与 `ToneSpinner`（B 类组合件，目录名 \"Pull Refresh\" 下拉刷新）：相对定位、裁剪的容器内包含可选的流内刷新按钮（`-refresh`，`showRefreshButton` 时显示）或为键盘 / 读屏准备的兜底按钮（收起时是 1×1、透明度 0 的角落 `sr-only`，聚焦后变为距顶部 8pt 的居中浮层）、不弹跳的 `Scroll`（`-scroll`，内容 `-content` 随阻尼下拉下移）以及固定在顶部 z 10、`pointerEvents: none`、`accessibilityLiveRegion: \"polite\"` 的 48pt 指示器（`-indicator`，以 `pull − 48` 从上方滑出，并随 `min(1, pull / max(1, min(threshold, 48)) × 1.25)` 淡入）。在列表顶部向下拉过 6pt 死区（触摸或笔；鼠标需 `allowMouse`）会阻尼为 `maxPull × (1 − exp(−(dy − 6) / (maxPull × 1.35)))`（默认阈值 64、maxPull 104）；越过阈值时文案切为 松手刷新 / `Release to refresh`，14pt `refresh-cw` 图标（`secondary`）随下拉从 0° 转到 180°（减弱动效下为 0°）。未达阈值松手回弹到 0；达到或越过阈值松手——或按下刷新按钮——进入 `refreshing`（下拉刷新 / 松手刷新 / 刷新中，`Pull to refresh` / `Release to refresh` / `Refreshing`，按钮 刷新内容 / `Refresh content`，均可逐项覆盖），下拉固定在 48 并以 `sm` `ToneSpinner` 取代图标，等待 `onRefresh()` 后回到 0 与空闲态（gentle 弹簧 320/34/1；减弱动效下 120ms `out` 补间；瞬时节直接设置）。失败的 `onRefresh` 同样会回落；`disabled` 或刷新中拒绝下拉与按钮。`locale`、`refreshing`（受控）、`class`/`className`、`testID` 与 `style` 为 NSH 增补。"
order: 158
group: core
---

# 下拉刷新 Pull Refresh

`TonePullRefresh` 是 Tone 的**下拉刷新包装组件**（目录名 "Pull Refresh" 下拉刷新，导出 `TonePullRefresh`，registry 条目 `mobile`，源模块 `mobile.tsx`）。Tone 渲染一个监听指针事件的 `div`（`tone-overscroll-contain tone-scrollbar relative overflow-y-auto`），在其上安装 `pointerdown/pointermove/pointerup/pointercancel`，并在 window 上挂 `pointerup`/`pointercancel`/`blur` 监听；内部含键盘 / 读屏可用的 `<button>`（`showRefreshButton` 时为常显按钮，否则 `sr-only` 并在 `:focus` 时以 `top-2 left-1/2 z-20` 的绝对浮层露出）、Framer Motion 的指示器 `motion.div`（`y: pull − 48`、透明度 `min(1, pull / max(1, min(threshold, 48)) × 1.25)`、图标 `rotate` 为 `round(min(1, pull / threshold) × 180)`，减弱动效时为 0）、内容 `motion.div`（`y: pull`）、`dragging`/`readyToRelease`/`refreshing` React 状态、用于异步完成后仍安全更新的 `mountedRef` 与 `onRefreshRef`，以及越过阈值时的 `triggerToneHaptic("impact-light")`。在 NSH 中，`looks/pull-refresh.ts` 存放常量、纯解析函数与 `pullRefreshLook`；`ui/pull-refresh.tsx` 用 `View`、`Text`、`Scroll`、`PanResponder`、`createAnimatedValue`/`Easing`/`effect`、`nsh/base` `Button`、`ToneIcon`、`ToneSpinner` 与 `signal` 组合。

`looks/pull-refresh.ts` 导出类型、常量、辅助函数与 `pullRefreshLook`；`ui/pull-refresh.tsx` 渲染组件并重新导出它们。两者均从 `nsh-tone`（以及 looks/ui 桶）导出。

## 布局与 token 几何

| 部件 | 取值 |
|---|---|
| 容器（裸 `testID`） | `position: "relative"`、`overflow: "hidden"`、`flexGrow: 1`、`flexShrink: 1`、`minHeight: 0`（填满有界父容器，无约束时按内容高度）；额外 `style` 最后合并；`PanResponder` 处理器展开在承载指示器与滚动视口的内层相对视图上 |
| 常显刷新按钮（`-refresh`，`showRefreshButton` 时） | 流内、居中位于滚动视口上方，上下外边距 8pt，`flexDirection: "row"`、6pt 间距、10/4pt 内边距、`radii.md`（10pt）连续圆角、1pt `tone-border`（浅 `#e8e8ebff` / 深 `#262629ff`）、`surface` 填充（`#ffffffff` / `#171719ff`）、`shadowSm`、`opacity` 1 或禁用 0.45、悬停 `tone-bg-hover` 洗色、`focusVisibleStyle` = `focusRing()`；13pt `refresh-cw` 图标（`tone-ink` 着色）+ 13pt/500 墨色标签（`-refresh-label`） |
| 兜底刷新按钮（`-refresh`，未设 `showRefreshButton` 时） | 始终留在无障碍树与 Tab 顺序中：未聚焦时是收起的 `sr-only` 角落（`position: "absolute"`、`top: 0`、`start: 0`、`zIndex: 20`、1×1、裁剪、`opacity: 0`、无边框、无内边距）；聚焦后成为距顶部 8pt 的居中浮层（`top: 8`、`start: 0`、`end: 0`、`zIndex: 20`），外观同上（无上下外边距） |
| 下拉指示器（`-indicator`） | `position: "absolute"`、`top: 0`、`start: 0`、`end: 0`、`height: 48`、`zIndex: 10`、居中、`pointerEvents: "none"`、`accessibilityLiveRegion: "polite"`、`translate: [0, pull − 48]` |
| 指示器内容（`-indicator-content`） | 居中行、8pt 间距，`opacity` 由下拉值原生插值（`[0, full]` → `[0, 1]` 钳制，`full = max(1, min(threshold, 48)) / 1.25`）：14pt `refresh-cw` 图标盒（`-indicator-icon`，`tone-ink-secondary` 着色 `#323236ff` / `#d4d4d8ff`，随 `[0, threshold]` 从 0° 转到 180°，减弱动效时固定 0°），或刷新中的 `sm`（14pt）`ToneSpinner`（`-spinner`，墨色，以状态文案命名的 `progressbar`）；13pt/500 `tone-ink-muted` 状态标签（`-indicator-label`，`#505056ff` / `#b4b4baff`） |
| 滚动区（`-scroll`） | `Scroll`，`bounces: false`、`scrollEventThrottle: 16`、`onScroll` 记录 `e.offset.y`、`flexGrow: 1`、`flexShrink: 1`；取容器的高度（容器无约束时按内容） |
| 内容（`-content`） | `width: "100%"`、`translate: [0, pull]` —— 阻尼下拉把内容向下平移，进入指示器让出的空间 |

## 逻辑与行为

- **常量**：`PULL_REFRESH_DEADZONE = 6`、`_DEFAULT_THRESHOLD = 64`、`_DEFAULT_MAX_PULL = 104`、`_INDICATOR_HEIGHT = 48`、`_REFRESH_PULL = 48`、`_INDICATOR_GAP = 8`、`_ICON_SIZE = 14`、`_SPINNER_SIZE = 14`、`_LABEL_FONT_SIZE = 13`、`_LABEL_FONT_WEIGHT = 500`、`_ICON_ROTATION_DEG = 180`、`_OPACITY_CLAMP = 48`、`_OPACITY_GAIN = 1.25`、`_DAMPING_FACTOR = 1.35`、`_BUTTON_ICON_SIZE = 13`、`_BUTTON_FONT_SIZE = 13`、`_BUTTON_FONT_WEIGHT = 500`、`_BUTTON_PAD_X = 10`、`_BUTTON_PAD_Y = 4`、`_BUTTON_GAP = 6`、`_BUTTON_RADIUS = 10`、`_BUTTON_CURVE = "continuous"`、`_BUTTON_MARGIN_Y = 8`、`_DISABLED_OPACITY = 0.45`、`_FOCUS_TOP = 8`、`_REDUCED_MS = 120`、`_SR_SIZE = 1`、`_OUT_EASING = [0.23, 1, 0.32, 1]`、`_SPRING = { stiffness: 320, damping: 34, mass: 1 }`。
- **文案**：`resolvePullRefreshLabels(locale, overrides)` —— zh（`zh*`）：`下拉刷新` / `松手刷新` / `刷新中` / `刷新内容`；en：`Pull to refresh` / `Release to refresh` / `Refreshing` / `Refresh content`；每个 `*Label` 覆盖优先（`??`，空字符串也会保留）。`resolvePullRefreshStatus({ refreshing, ready, ...overrides }, locale)` → 刷新中文案优先，其次松手，否则下拉。`resolvePullRefreshPhase({ refreshing, dragging, ready })` → `refreshing` / `ready` / `pulling` / `idle`。
- **阈值 / 最大下拉**：`resolvePullRefreshThreshold` 取有限正数，否则 64；`resolvePullRefreshMaxPull` 取有限正数，否则 104；`resolvePullRefreshMetrics({ threshold, maxPull })` 同时返回两者。
- **阻尼**：`applyPullRefreshDamping(rawDelta, { threshold, maxPull, deadzone = 6 })` —— `delta <= deadzone` 时为 0，之后为 `maxPull × (1 − exp(−(delta − 6) / (maxPull × 1.35)))`：7 → 0.7381、10 → 2.9212、50 → 27.9797、100 → 50.7565、140 → 63.9562、141 → 64.2404、200 → 77.8820（阈值 64 约在原始 140.15pt 达到）；`maxPull 80` 时 100 → 46.4963。非有限差值按 0。
- **阈值、透明度、旋转、偏移**：`pullRefreshReleaseReached(pull, threshold)` → `pull >= threshold`；`pullRefreshIndicatorOpacity(pull, threshold)` → `min(1, pull / max(1, min(threshold, 48)) × 1.25)`（20 → 0.5208、38.4 → 1；阈值 40：16 → 0.5；阈值 100：24 → 0.625）；`pullRefreshIconRotation(pull, threshold, reduced)` → `round(min(1, pull / max(1, threshold)) × 180)`（10 → 28°、32 → 90°、64 → 180°；减弱动效为 0）；`pullRefreshIndicatorOffset(pull)` → `pull − 48`。
- **手势准入**：`shouldStartPullRefresh({ dy, dx, scrollY, disabled, refreshing, pointerType, allowMouse })` —— 禁用或刷新中为 false；鼠标指针需要 `allowMouse`；`scrollY > 0.5` 时为 false；仅当 `dy > 6` 且 `dy > |dx|` 为 true。
- **动效**：`resolvePullRefreshMotion(state)` → 完整动效下 `{ mode: "spring", spring: {320, 34, 1}, durationMs: 370, easingPoints: [0.23, 1, 0.32, 1] }`；减弱动效下 `{ mode: "timing", durationMs: 120, ... }`；瞬时时 `{ mode: "instant", durationMs: 0, easingPoints: [0, 0, 1, 1] }`。`animatePullTo(target)` 先停止当前动画，再对共享 `AnimatedValue` 执行 `set` / `timing` / `spring`。
- **交互循环**：`PanResponder` 从不在按下时抢占；`onMoveShouldSetPanResponder` 按准入规则判断，并记住抢占时的 `dy`，使授权时重置手势原点后下拉仍从手指实际位移连续计算。`onPanResponderGrant` 停止回落动画、清零下拉并标记拖动中；`onPanResponderMove` 若列表开始滚动（`scrollY > 0.5`）则放弃下拉，否则设置 `pull = damped`，阻尼值达到阈值时置 `ready`，回落到阈值下时取消。`onPanResponderRelease` 再次计算后，达到/越过阈值则调用 `triggerRefresh()`，否则回弹到 0；被终止时回弹到 0。`triggerRefresh` 在禁用或刷新中时拒绝：立即置 `refreshing`、把下拉动画到 48、在下一个微任务中调用 `onRefresh()`、吞掉拒绝，并在结束（且组件仍挂载）时清除 `refreshing`、把下拉动画回 0。传入受控 `refreshing` 时由父组件的值驱动指示器/文案/按钮，`effect` 在其为 true 时把下拉动画到 48、为 false 时动画回 0；手势或按钮触发时仍会调用 `onRefresh`。
- **NSH 差异**：手势用 `PanResponder` 加不弹跳的 `Scroll` 实现，而非滚动 `div` 上的指针处理器（滚轮/触控板滚动遵循平台 `Scroll`；在顶部用指向外拉过顶部是组件自己的手势）；指示器透明度/旋转与内容平移使用原生 `AnimatedValue` 插值而非 Framer Motion 值；越过阈值时 Tone 的 `impact-light` 触感不播放（库不导入 `nsh/mobile`，TONE-024）；`sr-only` 是 1×1 裁剪角落，聚焦露出是容器内的绝对浮层（TONE-021 禁止 `position: "fixed"`，浮层留在容器内而非视口）；禁用按钮降到 0.45 下限（TONE-022；Tone 用 50%）；`locale` / `refreshing`（受控）/ `class` / `className` / `testID` / `style` 为 NSH 增补。

## 无障碍

- 刷新按钮始终以 `button` 暴露，名称取自文案（`Refresh content` / `刷新内容`，运行中为 `Refreshing` / `刷新中`）——手势的 WCAG 2.5.1 / 2.5.7 备选；组件禁用或刷新中时报告 `disabled` 并拒绝按下（`ERR_NSH_TEST_DISABLED`）。隐藏时（未设 `showRefreshButton`）仍在 Tab 顺序中：聚焦时在顶部下方以浮层露出并带 Tone 焦点环；失焦后收起。
- 指示器容器是 `accessibilityLiveRegion="polite"` 区域，标签会播报 下拉刷新 / 松手刷新 / 刷新中（`Pull to refresh` / `Release to refresh` / `Refreshing`）；spinner 是以同一文案命名的 busy `progressbar`。
- 容器本身不带角色；其内容与按钮作为子节点暴露。

## API — `TonePullRefresh`

| 属性 | 类型 | 说明 |
|---|---|---|
| `onRefresh` | `() => Promise<void> \| void` | 下拉越过阈值松手或按下刷新按钮时执行；返回 Promise 时刷新态保持到它结束 |
| `threshold` | `number = 64` | 触发刷新的阻尼下拉距离（有限正数） |
| `maxPull` | `number = 104` | 阻尼下拉的渐近上限（有限正数） |
| `disabled` | `boolean` | 拒绝下拉与刷新按钮；按钮报告禁用并降到 0.45 |
| `allowMouse` | `boolean = false` | 同时响应桌面鼠标拖动（默认保留鼠标选字与滚动） |
| `showRefreshButton` | `boolean = false` | 在列表上方流内常显刷新按钮，取代收起后聚焦露出的兜底按钮 |
| `pullingLabel` | `string` | 未达阈值下拉时的文案（默认 下拉刷新 / `Pull to refresh`） |
| `releaseLabel` | `string` | 达到阈值后的文案（默认 松手刷新 / `Release to refresh`） |
| `refreshingLabel` | `string` | 刷新中的文案（默认 刷新中 / `Refreshing`） |
| `refreshButtonLabel` | `string` | 空闲时刷新按钮的文案（默认 刷新内容 / `Refresh content`） |
| `locale` | `string` | 文案语言（`zh*` → 中文）；未设时取 NSH `locale()` |
| `refreshing` | `boolean` | 受控刷新态（NSH 增补）：指示器、spinner、文案与按钮跟随此值，而非组件自己的刷新过程 |
| `children` | `JSX.Element \| JSX.Element[]` | 滚动且随下拉平移的列表内容 |
| `class` / `className` | `string` | 容器额外类名 |
| `testID` | `string` | 容器 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的容器额外样式 |

### testID 后缀

- `-refresh` 刷新按钮（`-refresh-label` 其标签文本）；`-indicator` 下拉指示器容器；`-indicator-icon` 可旋转的下拉图标盒；`-indicator-label` 状态标签；`-spinner` 刷新中的 spinner（`ToneSpinner`）；`-scroll` 滚动视图；`-content` 随下拉平移的内容包裹层。

## Look 导出与纯函数

`packages/tone/src/looks/pull-refresh.ts`：

- 类型：`PullRefreshPhase`、`PullRefreshLabels`、`ResolvedPullRefreshLabels`、`PullRefreshReleaseInput`、`PullRefreshThresholdInput`、`PullRefreshMotionSpec`、`PullRefreshLookOptions`、`PullRefreshLook`。
- 常量：`PULL_REFRESH_*`（见上）。
- 函数：`resolvePullRefreshThreshold`、`resolvePullRefreshMaxPull`、`resolvePullRefreshMetrics`、`resolvePullRefreshLabels`、`applyPullRefreshDamping`、`pullRefreshReleaseReached`、`pullRefreshIndicatorOpacity`、`pullRefreshIconRotation`、`pullRefreshIndicatorOffset`、`resolvePullRefreshStatus`、`resolvePullRefreshPhase`、`shouldStartPullRefresh`、`resolvePullRefreshMotion`、`pullRefreshLook(options)`。
- Look 成员：响应式 `threshold`、`maxPull`、`motion`、`labels`、`frameStyle`、`scrollStyle`、`visibleSlotStyle`、`visibleButtonStyle(disabled)`、`fallbackSlotStyle(focused)`、`buttonStyle(disabled)`、`hiddenButtonStyle`、`buttonHoverStyle`、`buttonFocusStyle`、`buttonContentStyle`、`buttonLabelStyle`、`buttonIconTint`、`indicatorStyle`、`indicatorContentStyle`、`indicatorIconStyle`、`indicatorIconTint`、`indicatorLabelStyle`。
- `packages/tone/src/ui/pull-refresh.tsx` 额外导出 `TonePullRefresh`、`TonePullRefreshProps`、别名 `PullRefresh` / `PullRefreshProps` 与默认导出，并重新导出上述常量、函数与类型。

## 验证

- 组件测试 `tests/components/pull-refresh.test.tsx`（7 个 NSH 测试）：常量 / 阈值与 maxPull 解析 / 文案（zh、en、覆盖）/ 阻尼 / 松手阈值 / 透明度 / 旋转 / 偏移 / 状态与阶段 / 手势准入 / 动效规格 / 全部 look 样式；浅色静态几何（338×122 容器、48pt 指示器含 14pt 图标与 13pt/500 muted 标签、透明度 0 的 1×1 收起兜底按钮、81pt 滚动视口上方 149×25 的常显刷新按钮、中文文案、自定义文案、阈值与 allowMouse 卡片、被 220pt 父容器限高的高列表）；linux 上的手势与异步回落（短拉保持空闲并回弹、越过阈值显示松手并刷新、spinner 取代图标、运行中按钮禁用、刷新中忽略第二次下拉、完成后清除刷新态并回到静止、行数增长）；iOS 原生触摸拖动（`app.dragAndHold`/`app.drop`）、滚动偏移与高列表滚动（`app.scroll`，滚动中不认领下拉，回到顶部后恢复）；刷新按钮、键盘露出（Tab 到收起按钮、距顶部 8pt 的聚焦浮层、Shift+Tab 返回、Enter 运行 `onRefresh`、失焦收起）、鼠标准入与 `allowMouse`、禁用拒绝、`onRefresh` 拒绝、中文 / 自定义文案、小阈值；减弱与瞬时作用域及深色 token。第 7 个测试覆盖静止文案与几何。
- 截图：`docs/screenshots/pull-refresh/light.png`、`dark.png`（800×430），通过 `initialRefreshing` 在刷新状态捕获。
- 演示：`gallery/src/demos/pull-refresh.tsx`（384 宽 Workspace Sync 卡片，含标题栏 同步 按钮与 168pt 滚动列表、550ms 刷新前插 `sync-#N · 46 workspaces`、zh/en locale 切换、常显按钮开关、禁用开关；前缀 `demo-pull-`；受控 `refreshing`），`gallery/App.test.tsx` 中两条交互测试；`docs/screenshots/gallery/{light,dark}.png`（1100×40100）。
- 文档：`docs-site/src/content/api/pull-refresh.{zh,en}.md`。
