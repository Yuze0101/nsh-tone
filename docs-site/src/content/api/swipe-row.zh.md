---
title: Swipe Row 滑动操作行
description: "ToneSwipeRow — Tone UI 的滑动操作行，基于 NSH `View`、`PanResponder` + `AnimatedValue` 与 `nsh/base` `Button`（A 类）：相对定位、裁剪的 `radii.xl`（22pt）连续圆角卡片（1pt `tone-border`、`surface` 填充）内放可横向平移的前景行（`-foreground`，z 10，全宽，`surface` 填充，有操作时为 `role=\"group\"`，无障碍描述为 可滑动行 / `Swipeable row`，启用且有操作时可得焦点），滑动后在后方露出操作轨——向起始边滑动时露出末端的 `actions`（`-trailing`），向末尾滑动时露出起始端的可选 `leadingActions`（`-leading`，在 RTL 中镜像）。操作轨距卡片边缘内缩 1pt，z 0，仅起始/末尾侧 21pt 连续圆角，裁剪；仅在其一侧展开时可接收指针事件，收起时对无障碍隐藏；透明度随拖动原生过渡（1pt 内为 0，12pt 起为 1，其间线性；展开的一侧固定为 1）。每个操作（尾侧 `-action-<id>` / 前侧 `-leading-action-<id>`）是一个 `nsh/base` `Button`：居中列布局（4pt 间距、8pt 横向内距、44pt 最小高、13pt/500 单行截断标签、可选 16pt 图标），三种色调——`neutral`（`tone-bg-muted` 底 / ink 字，尾侧默认）、`accent`（`tone-primary` / on-primary，前侧默认）、`destructive`（`tone-danger-solid` / on-danger）——悬停 110ms `out` 过渡变暗到 0.9，键盘聚焦绘制 Tone 焦点环。拖动仅横向且超过 6pt 阈值才开始，范围约束在 `[−rightWidth, +leftWidth]`，越界有 0.1 弹性；松手按 `offset + velocity × 0.12` 投影：收起状态投影超过轨宽 42% 或甩动超过 −280pt/s 时展开尾侧（前侧镜像：超过 42% 或 +280pt/s）；尾侧展开时回拉投影超过 25% 或超过 +240pt/s 则收起，若被一路带到前侧 42% 之外则直接切到前侧；前侧展开时镜像处理。吸附在全动效下用 snappy 弹簧（520/38/0.9，240ms），减弱动效下为 120ms `out` 补间，瞬时动效下直接设置。外部 `openedSide` 变化以同样方式动画（非空的初始受控值从静止的打开位置开始）。打开一行会关闭其他已打开且带操作的兄弟行。点选操作会先关闭该行再调用 `onClick()`。聚焦行上的键盘：`ArrowLeft`（LTR；RTL 为 `ArrowRight`）从收起打开尾侧或关闭前侧；`ArrowRight`（LTR；RTL 为 `ArrowLeft`）从收起打开前侧或关闭尾侧；`Escape` 关闭任意展开侧并把焦点还给行。展开时行上锚定一个 NSH `Overlay`，报告外部点击与 Escape 并关闭该行；按下前景同样会关闭。禁用行拒绝拖动与按键并解析为收起。`locale` 决定书写方向与无障碍角色描述；`actionWidth`（默认 72pt）、`class`/`className`、`testID`、`style` 为 NSH 新增。"
order: 157
group: core
---

# 滑动操作行 Swipe Row

`ToneSwipeRow` 是 Tone 的**滑动操作行**（目录名 "Swipe Row" 滑动操作行，导出 `ToneSwipeRow`，registry 条目 `mobile`，源模块 `mobile.tsx`）。Tone 以 `relative overflow-hidden rounded-[--tone-radius-xl] border border-[--tone-border] bg-[--surface]` 的 `div` 承载 Framer Motion `drag="x"` 的前景（`dragDirectionLock`、`dragConstraints {left: -rightWidth, right: leftWidth}`、`dragElastic 0.1`、`role="group"`、`aria-roledescription="swipeable row"`，启用且有操作时 `tabIndex 0`），其后是绝对定位 `inset-y-px start-px` / `end-px` 的操作轨与原生 `<button>` 操作，透明度由 motion value 经 `useTransform` 驱动；展开时挂 document `pointerdown`/`keydown` 监听，用模块级兄弟总线互斥关闭，并在越过阈值时触发 `impact-medium` 触感。NSH 实现中，`looks/swipe-row.ts` 保存常量、纯函数解析器与 `swipeRowLook`；`ui/swipe-row.tsx` 组合 `View`、`Text`、`Each`、`If`、`Overlay`、`PanResponder`、`createAnimatedValue`/`Easing` 与 `nsh/base` `Button`、`ToneIcon`、`signal`。

`looks/swipe-row.ts` 导出类型、常量、辅助函数与 `swipeRowLook`；`ui/swipe-row.tsx` 渲染组件并重新导出它们。两者均从 `nsh-tone`（以及 looks/ui 桶）导出。

## 布局与 token 几何

| 部位 | 取值 |
|---|---|
| 卡片（裸 `testID`） | `position: relative`、`overflow: hidden`、`radii.xl` 22pt 连续圆角、1pt `tone-border`（浅色 `#e8e8ebff` / 深色 `#262629ff`）、`surface` 填充（`#ffffffff` / `#171719ff`）、按 locale 设定布局 `direction`（`ar`/`he`/`fa`/… 为 `rtl`）；额外 `style` 最后合并 |
| 前景（`-foreground`） | `position: relative`、`zIndex: 10`、`width: "100%"`、`surface` 填充；有操作时 `role="group"` 且 `accessibilityDescription` 为 可滑动行 / `Swipeable row`，有操作且未禁用时 `focusable`，禁用时 `disabled`；`focusVisibleStyle` = `focusRing()`；`translate: [xAnim, 0]` 绑定共享动画值；在其上展开 `PanResponder` 处理器 |
| 前侧操作轨（`-leading`，`leadingActions.length > 0` 时） | `position: absolute`、`top: 1`、`bottom: 1`、`start: 1`、`zIndex: 0`、`width: count × actionWidth`、`flexDirection: "row"`、`alignItems: "stretch"`、`overflow: hidden`、`borderCurve: "continuous"`、仅起始侧 21pt 圆角（`borderTopStartRadius` / `borderBottomStartRadius` = `radii.xl − 1`）；仅 `openedSide === "left"` 时 `pointerEvents: "auto"`，否则 `"none"`；收起时 `accessibilityElementsHidden` / `importantForAccessibility: "no-hide-descendants"`；`opacity` 取动画过渡值（该侧展开时固定为 1） |
| 尾侧操作轨（`-trailing`，`actions.length > 0` 时） | 与首侧镜像，位于末尾（`end: 1`，仅末尾侧 21pt 圆角 `borderTopEndRadius` / `borderBottomEndRadius`）；仅 `openedSide === "right"` 时接收指针并暴露给无障碍；`opacity` 过渡在该侧展开时固定为 1 |
| 操作按钮（尾侧 `-action-<id>`，前侧 `-leading-action-<id>`） | `nsh/base` `Button`：`width: actionWidth`（默认 72pt）、`minHeight: 44`、`flexShrink: 0`、居中列布局、4pt 间距、8pt 横向内距；仅在其一侧展开时启用（`disabled`/`focusable`，收起的操作轨按钮拒绝按下且不在 Tab 顺序中）；色调填充见下；`transitionProperty: "opacity"` 110ms `out`；`hoverStyle` 为 `opacity: 0.9`；`focusVisibleStyle` 为 `focusRing()` |
| 操作内容 / 图标 / 标签 | 内容：全宽居中列，4pt 间距。图标（`-<prefix>-icon`，可选）：16×16 盒，内置 `ToneIcon`（16pt、描边 1.5 绝对宽度、按色调墨色着色）或自定义节点。标签（`-<prefix>-label`）：`text-sm` 13pt / 500、色调墨色、单行省略、居中、`maxWidth: "100%"` |
| 色调 | `accent`：`tone-primary` 底（浅色 `#09090bff` / 深色 `#fafafaff`）、`on-primary` 字（`#ffffffff` / `#0a0a0bff`）；`destructive`：`tone-danger-solid` 底（`#ce2d32ff` / `#c6292eff`）、`on-danger` 字（`#ffffffff`）；`neutral`：`tone-bg-muted` 底（浅色 `#09090b0b` / 深色 `#ffffff13`）、`tone-ink` 字（`#09090bff` / `#fafafaff`）。尾侧操作默认 `neutral`，前侧操作默认 `accent` |
| 外部点击浮层（某侧展开时） | 锚定卡片的 `Overlay`（`placement="bottom"`），子节点是 0×0 且对无障碍隐藏的 `View`；`onPressOutside` 关闭该行，`onCancel`（Escape / 返回）关闭该行并把焦点还给前景 |

## 逻辑与行为

- **常量**：`SWIPE_ROW_DEFAULT_ACTION_WIDTH = 72`、`_MIN_ACTION_HEIGHT = 44`、`_ACTION_PAD_X = 8`、`_ACTION_GAP = 4`、`_ICON_SIZE = 16`、`_ACTION_FONT_SIZE = 13`、`_ACTION_FONT_WEIGHT = 500`、`_ACTION_HOVER_OPACITY = 0.9`、`_OPACITY_START = 1`、`_OPACITY_FULL = 12`、`_OPEN_RATIO = 0.42`、`_CLOSE_RATIO = 0.25`、`_RELEASE_PROJECTION_S = 0.12`、`_OPEN_FLICK_VELOCITY = 280`、`_CLOSE_FLICK_VELOCITY = 240`、`_DRAG_ELASTIC = 0.1`、`_DRAG_SLOP = 6`、`_REDUCED_MS = 120`、`_TRANSITION_MS = 110`、`_RAIL_RADIUS_INSET = 1`、`_OUT_EASING = [0.23, 1, 0.32, 1]`、`_SPRING = { stiffness: 520, damping: 38, mass: 0.9 }`。
- **方向与文案**：`resolveSwipeRowDirection(locale)` → `"ltr"` / `"rtl"`（RTL 前缀 `ar he iw fa ur ps sd ug yi`，复用 transition-panel 方向辅助）；`resolveSwipeRowDirSign(locale)` → LTR `+1` / RTL `−1`（逻辑位移 = 物理位移 × dirSign）；`resolveSwipeRowRoleDescription(locale)` → `zh*` 为 `可滑动行`，否则 `Swipeable row`。
- **宽度与侧别**：`resolveSwipeRowActionWidth(value)` 返回有限非负宽度，否则 72；`resolveSwipeRowRailWidth(count, actionWidth)` = `max(0, floor(count)) × width`；`resolveSwipeRowSide(openedSide, disabled, leftWidth, rightWidth)` 将禁用行或无对应操作轨的侧解析为 `null`；`resolveSwipeRowTargetLogical` / `resolveSwipeRowTargetX(side, lw, rw, dirSign)` 给出静止位移（尾侧 `−rightWidth`，前侧 `+leftWidth`，收起 0；× dirSign 为物理位移）。
- **操作轨透明度**：`swipeRowRailOpacity(rail, logicalOffset)` —— 尾侧在 `≥ −1` 为 0、`≤ −12` 为 1，其间线性；前侧镜像（`≤ 1` 为 0、`≥ 12` 为 1）。`resolveSwipeRowRailOpacity(rail, openedSide, logicalOffset)` 将展开侧固定为 1。组件将同样过渡绑定为原生 `xAnim.interpolate` 节点（`inputRange [−12, −1]` / `[1, 12]`，两端 clamp，RTL 交换），因此操作轨逐帧淡入淡出而不触发重渲染。
- **拖动约束**：`clampSwipeRowDrag(logicalOffset, leftWidth, rightWidth, elastic = 0.1)` 把拖动限制在 `[−rightWidth, +leftWidth]`，越界部分按 `elastic` 移动（例如两侧轨宽为 0 时 −200 得 −20；越过 144pt 前侧轨的 +200 得 144 + 56 × 0.1 = 149.6）。
- **松手规则**：`resolveSwipeRowRelease({ openedSide, logicalOffset, logicalVelocity, leftWidth, rightWidth })` 先投影 `offset + velocity × 0.12`。收起：当 `projected < −rightWidth × 0.42` 或 `velocity < −280` 时展开尾侧；当 `projected > leftWidth × 0.42` 或 `velocity > 280` 时展开前侧；否则保持收起。尾侧展开：当 `projected > rightWidth × 0.25` 或 `velocity > 240` 时收起，若 `leftWidth > 0 && −rightWidth + projected > leftWidth × 0.42` 则直接切到前侧；否则保持尾侧。前侧展开镜像处理（`projected < −leftWidth × 0.25` 或 `velocity < −240`；当 `leftWidth + projected < −rightWidth × 0.42` 切到尾侧）。
- **键盘**：`resolveSwipeRowKeyAction(key, { openedSide, rtl, leftWidth, rightWidth })` —— 尾侧键（LTR `ArrowLeft` / RTL `ArrowRight`）从收起打开尾侧或关闭前侧（焦点回到行）；前侧键（LTR `ArrowRight` / RTL `ArrowLeft`）从收起打开前侧或关闭尾侧；`Escape` 关闭任意展开侧并回焦。卡片的 `onKeyDown` 处理从聚焦前景（或已露出的操作）冒泡上来的按键；忽略输入法组合态。
- **动效**：`resolveSwipeRowMotion(state)` → 全动效 `{ mode: "spring", spring: {520, 38, 0.9}, durationMs: 240, easingPoints: [0.23, 1, 0.32, 1] }`；减弱动效 `{ mode: "timing", durationMs: 120, easingPoints: [0.23, 1, 0.32, 1] }`；瞬时动效 `{ mode: "instant", durationMs: 0, easingPoints: [0, 0, 1, 1] }`。`animateToX` 先停止运行中的动画，再在共享 `AnimatedValue` 上 `set` / `timing` / `spring`（spring 模式带入松手速度）。
- **交互循环**：`PanResponder` 仅在超过 6pt 阈值的横向移动时接管（不在按下时接管）；`onPanResponderGrant` 记录当前 x、停止正在进行的吸附（首次移动后才返回的 stop 结果会被忽略）并设置 `dragging`；`onPanResponderMove` 以 `logical = (dragStartX + dx) × dirSign` 计算、约束并设置 `xAnim`；`onPanResponderRelease` 依据最后一次 `g` 的 dx/vx 解析侧别并调用 `setRowOpenedSide(next, true, logicalVelocity × dirSign)`；终止时回弹到当前侧。`setRowOpenedSide` 拒绝不可用的侧，非受控时更新内部信号，始终调用 `onOpenedSideChange(next)`，展开时通知兄弟总线。兄弟总线会关闭其他已打开的行（无论受控与否，都调用其 `onOpenedSideChange(null)`）。`effect` 监听 `openedSide()`，外部/受控/兄弟变化导致目标变化时以同样方式动画 `xAnim`。点选操作先关闭该行（`setRowOpenedSide(null)`）再调用 `onClick()`。
- **焦点与外部点击**：某侧展开时，锚定的 `Overlay` 报告点击卡片外部（`onPressOutside`）与 Escape/返回（`onCancel`），两者都会关闭该行（Escape 把焦点还给前景）。按下前景同样关闭。收起的操作轨按钮处于 `disabled` 且不可聚焦；展开时操作按钮排在 Tab 顺序中前景之后（从前景 Shift+Tab 可达尾侧操作；Enter/Space 通过焦点与 `Button` 语义触发聚焦的操作）。
- **NSH 偏差**：拖动动效使用 NSH `PanResponder` + `AnimatedValue`（原生平移、插值操作轨透明度、弹簧/补间吸附）而非 Framer Motion；外部点击与 Escape 用展开时的锚定 `Overlay` 而非 document 监听；`aria-roledescription` 无 NSH 对应物（前景为 `group`，由 `accessibilityDescription` 承载 可滑动行 / `Swipeable row`）；嵌套可交互子节点的按下不会冒泡为前景关闭；越过阈值的 `impact-medium` 触感未播放（库不导入 `nsh/mobile`，TONE-024）；组件只构建一次并通过逐 prop 绑定（`If`/`Each`/访问器读取）响应，打开或关闭不会重建卡片或重新注册触摸处理器；`locale` / `class` / `className` / `testID` / `style` 为 NSH 新增。

## 无障碍

- 前景行为 `group`，由其内容文本命名（例如标题、描述、时间），`accessibilityDescription` 为 可滑动行 / `Swipeable row`，有操作且启用时可聚焦（禁用行报告 `disabled` 并拒绝按下）。没有操作的行不带角色、描述或焦点停靠点。
- 收起的操作轨对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility: "no-hide-descendants"`）；展开的操作轨暴露其操作按钮（`role="button"`，由标签命名，`disabled: false`）。
- 操作按钮带焦点环；悬停变暗到 0.9。

## API — `ToneSwipeRow`

| Prop | 类型 | 说明 |
|---|---|---|
| `children` | `JSX.Element \| JSX.Element[] \| string` | 可平移前景视图中的前景内容 |
| `actions` | `ReadonlyArray<ToneSwipeAction>` | 尾侧（末端）操作，向起始边滑动时露出（LTR 向左、RTL 向右）。默认色调 `neutral` |
| `leadingActions` | `ReadonlyArray<ToneSwipeAction>` | 可选前侧（起始端）操作，向末尾滑动时露出（LTR 向右、RTL 向左）。默认色调 `accent` |
| `openedSide` | `"left" \| "right" \| null` | 受控展开侧；非空的初始值从静止打开位置开始 |
| `onOpenedSideChange` | `(side: "left" \| "right" \| null) => void` | 每次侧别变化都会调用：拖动、甩动、键盘、按下前景、外部点击、Escape、兄弟行打开，以及禁用/受控解析 |
| `actionWidth` | `number = 72` | 单个操作按钮宽度（有限非负；轨宽 = 数量 × 宽度） |
| `disabled` | `boolean` | 拒绝拖动与按键、报告禁用、解析为收起并关闭已展开的行 |
| `locale` | `string` | 用于 RTL 方向与 可滑动行 / `Swipeable row` 角色描述的 locale |
| `class` / `className` | `string` | 卡片附加类名 |
| `testID` | `string` | 卡片 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并的卡片额外样式 |

`ToneSwipeAction`：`id: string`（testID / key）、`label: string`（可见文本与无障碍名称）、`icon?: ToneIconName | JSX.Element | JSX.Element[]`（内置 Lucide 名称，按色调墨色着色；或 16pt 槽位中的自定义节点）、`tone?: "neutral" | "accent" | "destructive"`、`onClick: () => void`（在行关闭后调用）。

### testID 后缀

- `-foreground` 前景行；`-leading` 前侧操作轨；`-trailing` 尾侧操作轨；`-action-<id>` 尾侧操作按钮；`-leading-action-<id>` 前侧操作按钮；`-action-<id>-icon` / `-leading-action-<id>-icon` 可选的 16pt 图标盒；`-action-<id>-label` / `-leading-action-<id>-label` 标签文本。

## Look 导出与纯函数

`packages/tone/src/looks/swipe-row.ts`：

- 类型：`SwipeRowSide`、`SwipeRowRail`、`SwipeRowTone`、`SwipeRowActionInput`、`SwipeRowMotionSpec`、`SwipeRowKeyAction`、`SwipeRowReleaseInput`、`SwipeRowLookOptions`、`SwipeRowLook`。
- 常量：`SWIPE_ROW_*`（见上）。
- 函数：`resolveSwipeRowRoleDescription`、`resolveSwipeRowDirection`、`resolveSwipeRowDirSign`、`resolveSwipeRowActionWidth`、`resolveSwipeRowRailWidth`、`resolveSwipeRowSide`、`swipeRowRailOpacity`、`resolveSwipeRowRailOpacity`、`resolveSwipeRowTargetLogical`、`resolveSwipeRowTargetX`、`clampSwipeRowDrag`、`resolveSwipeRowRelease`、`resolveSwipeRowKeyAction`、`resolveSwipeRowMotion`、`swipeRowLook(options)`。
- Look 成员：响应式 `rtl`、`dirSign`、`direction`、`actionWidth`、`motion`、`roleDescription`、`containerStyle`、`foregroundStyle`、`focusStyle`、`dismissStyle`、`railStyle(rail, width, opened)`、`actionStyle(rail, action?)`、`actionHoverStyle`、`actionFocusStyle`、`actionContentStyle`、`actionIconStyle`、`actionLabelStyle(rail, action?)`、`actionTint(rail, action?)`、`actionBackground(rail, action?)`。
- `packages/tone/src/ui/swipe-row.tsx` 额外导出 `ToneSwipeRow`、`ToneSwipeRowProps`、`ToneSwipeAction`、别名 `SwipeRow` / `SwipeRowProps` / `SwipeAction` 与默认导出，并重新导出上述常量、函数与类型。

## 验证

- 组件测试 `tests/components/swipe-row.test.tsx`（5 个 NSH 测试）：常量 / 方向 / 宽度 / 侧别 / 透明度过渡 / 约束 / 松手规则 / 键盘解析 / 动效 / 全部 look 样式；浅色静态几何（340×61 卡片、338×59 前景、位于 x 214 的 144×57 尾侧轨、72pt 操作按钮与 16pt 图标和 13pt/500 标签、21pt 轨圆角、色调底色与文字、收起轨隐藏且禁用、group 角色与描述、x 22 的前侧镜像、自定义 56pt 宽度、neutral 自定义图标、RTL 镜像轨与操作顺序）；交互（慢拖 42% / 25% 开合阈值、快速甩动、忽略纵向拖动、悬停 0.9、点选操作先关闭再记录、按下前景、外部点击与触摸、兄弟自动收起、受控变化与不支持的侧别、禁用行与实时禁用、前侧轨切换、键盘方向键/Escape/Shift+Tab 进入已露出的操作、RTL 拖动与按键）；作用域与深色 token（减弱补间、瞬时切换、实时 locale 翻转、深色 surface / border / accent / destructive / neutral）。
- 截图：`docs/screenshots/swipe-row/light.png`、`dark.png`（800×478）。
- 演示：`gallery/src/demos/swipe-row.tsx`（372 宽舞台，含三条已同步资源行、Pin/Remove 尾侧与 Read/Archive 前侧操作、兄弟自动收起、移除/恢复、空状态与 zh/en locale 切换；前缀 `demo-srow-`），`gallery/App.test.tsx` 中两条交互测试；`docs/screenshots/gallery/{light,dark}.png`（1100×40100）。
- 文档：`docs-site/src/content/api/swipe-row.{zh,en}.md`。
