---
title: 功能导览
description: ToneTour —— Tone UI 的 spotlight 功能导览（modal coachmark）：基于 NSH 模态 Dialog 的全窗口层，目标外区域以四块 scrim 遮罩压暗，目标处显示 1pt accent 光圈 + 双层焦点环 + 半径 min(12, w/2, h/2) 的圆角聚光窗；目标由 ViewRef（通过 measure() 异步测量）、静态 rect 或解析函数给出，聚光窗按 8pt 内边距扩展并裁剪到视口；340pt 浮动玻璃卡片（xl 22pt 圆角、16pt 内边距 + 安全区底部、12pt 间距）含等宽数字计数器、15pt semibold 标题、14pt secondary 描述、步骤圆点（6pt 非激活 / 16pt active ink 药丸、160ms 背景过渡、触控 44pt hit-slop）与 ghost Skip / secondary Back / primary Next·Done；卡片按 right / left / bottom / top 算法自动回退并钳制在 16pt 视口边距内，无目标步骤居中；keymap 全局绑定 Left/Right 与 Escape；进场 220ms ease-out 遮罩淡入 + snappy spring 卡片缩放 0.96→1 / +6→0，退场 110ms exit 曲线 + 0.97 / +4，减弱动效 120ms 淡入淡出、瞬时模式直接切换；中英文文案。
order: 108
group: core
---

# 功能导览

`ToneTour` 是 Tone 的**功能导览 / spotlight coachmark**：打开后以 NSH 模态 `Dialog` 呈现全窗口层，背景被四块 `tone-scrim` 遮罩压暗，只留下当前步骤目标周围的圆角聚光窗（1pt `tone-accent` 边 + `focusRing()` 双层焦点环），目标旁悬浮一张 340pt 的玻璃导览卡片。步骤可以指向 `ViewRef`（`measure()` 异步测量后定位）、静态 rect，或返回二者的解析函数；没有目标的步骤隐藏聚光窗与切片遮罩，整屏 scrim 并把卡片居中。卡片内含计数器、标题、描述、步骤圆点，以及 Skip / Back / Next / Done 按钮。

Tone 的实现使用 DOM portal、`position: fixed`、`box-shadow: 0 0 0 9999px` 模拟聚光遮罩、`querySelector` / `scrollIntoView`、`ResizeObserver`、window `keydown` 事件与 CSS 过渡。NSH 没有这些 DOM 设施：宿主是原生模态 `Dialog`（自带焦点圈闭/归还、Escape / Android back → `onCancel` 与背景隔离），聚光窗由四块绝对定位的遮罩切片 + 1pt 边框光圈绘制，目标测量经 `ViewRef.measure()`（先 `reveal({ animated: false })`，再取 `pagePosition` 与 `bounds`），视口经响应式 `windowSize()` 读取，键盘通过 `nsh/keymap` 绑定，卡片与遮罩动画分别走 `createMotion()` 的 opacity / scale / translateY 通道。

## 布局与几何

| 元素 | 取值 |
|---|---|
| 宿主 | `nsh/base` `Dialog`：`role="dialog"`，`animation="none"`（动效自管），`closeOnEscape/closeOnBackdropPress/closeOnSwipe={false}`，`autoFocus`，`onCancel` 请求关闭，`style={{ flex: 1 }}`；根视图 `relative` 填满窗口（`flexGrow/Shrink 1`、`flexBasis 0`、100% 宽高） |
| 图层 | 绝对填满根视图的 `layer`；最底是 `onPress` 关闭的 press catcher（有聚光窗时透明，否则整屏 `tone-scrim`），其上是遮罩切片、聚光窗和卡片 |
| 遮罩切片 | 目标框外上方、下方、左侧、右侧四块 `tone-scrim` 绝对定位切片（`pointerEvents: none`）；无目标时改为整屏 `tone-scrim`，无切片 |
| 聚光窗 | 目标 rect 向外扩展 `spotlightPadding`（默认 8pt，可设 0）并裁剪到视口；`borderWidth 1`、`borderColor tone-accent`、`boxShadow focusRing()`、`borderRadius max(0, min(12, width/2, height/2))`、`pointerEvents: none` |
| 卡片宽度 | `min(340, 视口宽 - 32)`，下限 0（`resolveTourCardWidth`，对应 Tone 的 `min(340px, calc(100vw - 32px))`） |
| 卡片定位 | `resolveTourLayout`：`right` / `left` 请求在对应侧能放下时贴边（与聚光窗间隔 14pt，垂直居中对齐聚光窗并钳制到上下 16pt 边距）；否则按 `placement === "bottom"`（或未指定 `top` 且下方放得下）选择下方，否则上方（`bottom` 指定时即使需钳制也留在下方）；水平居中聚光窗并钳制到左右 16pt 边距；估计高度取 `max(120, 实测高度或 180)`；无目标时水平垂直居中并钳制到 16pt 边距 |
| 卡片外观 | 浮层纸面 `glassSurfaceLook("floating")`：实底 `popover` 填充 + 1pt `tone-border`（深色 `tone-border-strong`）+ `shadowPopover`，`xl` 22pt 圆角，`padding 16pt`，`paddingBottom max(16, safeArea().bottom)`，纵向布局、间距 12pt |
| 头部 | 横向 space-between、`alignItems: flex-start`、间距 12pt；标题列 `flexGrow/Shrink 1`、`minWidth 0`、上下间距 4pt；关闭按钮 `ghost` `icon-sm`（28pt）X 图标（默认显示，`showCloseButton={false}` 可隐藏） |
| 计数器 | 12pt medium `tone-ink-muted`，行高 `12×1.35`，`tabular-nums`，格式 `"1 / 4"`（1 起始） |
| 标题 | 15pt semibold `tone-ink`，字距 `-0.015 × 15pt`，行高 `15×1.32`；支持字符串或任意 TSX 内容 |
| 描述 | 14pt `tone-ink-secondary`，行高 `14×1.625`；支持字符串或任意 TSX 内容 |
| 底栏 | 横向可换行 `space-between`、间距 8pt、`paddingTop 4pt`；左侧步骤圆点组，右侧操作组（间距 6pt、`flexShrink 0`） |
| 步骤圆点 | 组 `role="group"`、`accessibilityLabel` 为 `Tour steps` / `导览步骤`；每个点是按钮（`Go to step N` / `跳转到第 N 步`），高 20pt、左右内边距 2pt、胶囊命中；内部标记高 6pt，非激活宽 6pt `tone-border-strong`，激活宽 16pt `tone-ink`，9999 圆角；背景色 160ms ease-out 过渡；触控端补足 44pt hit-slop；激活项 `accessibilityState.current="step"` |
| 操作按钮 | ToneButton `sm`（指针 28pt / 触控 40pt）：Skip `ghost`（仅提供 `onSkip` 且非最后一步时显示，使用 `skipLabel` 或本地化 `Skip` / `跳过`）；Back `secondary`（非第一步显示，本地左箭头由旋转 180° 的 `arrow-right` 13pt 图标 + `Back` / `上一步` 组成）；Next `primary`（最后一步文本为 `Done` / `完成` 且隐藏右箭头图标，否则 `Next` / `下一步` + 13pt `arrow-right` 图标）；按钮内容间距 指针 6pt / 触控 8pt |

## 目标、测量与定位

- `ToneTourTarget`：`ToneTourRect`（`{ x, y, width, height }`，根坐标点）、`ViewRef`，或返回其中任一（或空）的函数。
- 目标 rect 由 `resolveTourBox(rect, padding, viewport)` 扩展并裁剪到 `[0, viewport]`；裁决后尺寸下限 0。目标为空或测量失败时聚光窗退回 `null`：隐藏切片与聚光窗，使用整屏 scrim。
- `ViewRef` 路径先尽力 `reveal({ animated: false })`（不在滚动容器内时捕获异常），再 `measure()`；返回值提供 `pagePosition.x/y` 与 `bounds.size.width/height`。`measure()` 异步完成，期间以运行计数丢弃过期结果；视口尺寸变化（`windowSize()` 响应式读取）会重新计算目标框与卡片布局。
- 定位算法为纯函数 `resolveTourLayout({ box, viewport, cardWidth, cardHeight, placement })`：先尝试请求的 `right` / `left`，放不下则落入上下回退（`bottom` 优先下方并钳制；`top` 优先上方；未指定时下方放得下选下方，否则上方），所有结果钳制在 16pt 视口边距内。卡片实际高度由 `onLayout` 向上取整回填，驱动后续布局（初始估计 180，最低 120）。
- 每一步的 `placement` 支持 `"top" | "bottom" | "left" | "right"`；无目标时忽略。

## 交互与关闭语义

- 步骤：受控 `step` + `onStepChange`，或非受控 `defaultStep`（默认 0）；索引经 `clampTourStep` 限制在 `0..steps.length-1`（空步骤为 0）。
- 键盘：导览打开且 `phase === "open"` 时，`nsh/keymap` 以 `when: "always"`、`overFocused: true` 全局绑定 `left` / `right` / `escape`：左键回退一步、右键前进一步（到边界不循环），Escape 请求关闭。键盘绑定不依赖焦点是否落在对话框内。
- Next / Done：非最后一步前进；最后一步调用 `onFinish?.()`，随后 `onOpenChange(false)`。
- Skip：调用 `onSkip?.()`，随后 `onOpenChange(false)`；最后一步不显示 Skip。
- 圆点：点击任意点直接调用 `goStep(index)`（通过 `onStepChange` 汇报并更新受控/非受控索引）。
- Back：回退一步。
- 关闭按钮、scrim 空白处按压、`Dialog` 的 `onCancel`（Escape / Android back）、`onOpenChange` 的 `!open` 都会请求 `onOpenChange(false)`；`requestClose` 在一次打开周期内去重，避免原生与 keymap 同时触发时重复回调。主内容区卡片按压被卡片自身吸收，不关闭导览。
- `lockScroll` 与 `inertBackground` 为 Tone API 兼容而接受：NSH 模态 `Dialog` 已经隔离并锁定背景交互。

## 动效

| 阶段 | 行为 |
|---|---|
| 进入（完整动效） | 遮罩透明度 0→1，220ms `TONE_EASINGS.out` 缓动；卡片同时以 `TONE_SPRINGS.snappy`（520 / 38 / 0.9）弹簧从 `scale 0.96`、`translateY +6pt` 回到 `scale 1` / `y 0` |
| 退场（完整动效） | 遮罩透明度→0、卡片 `scale 0.97`、`translateY +4pt`，110ms `TONE_EASINGS.exit` 曲线；完成后卸载 |
| 减弱动效 | 遮罩只在 120ms 内淡入/淡出（无缩放、无位移），卡片直接处于 `scale 1` / `y 0`；退场 120ms 后卸载 |
| 瞬时模式 | 通道直接置终值并立即打开/关闭（0ms） |
| 步骤切换 | 卡片/聚光窗位置随数据即时更新；步骤圆点背景过渡 160ms ease-out（NSH 不支持 width 过渡，宽度即时切换） |

动画通道由 `createMotion()` 的 `.opacity`、`.scale`、`.translateY` 提供，`Easing.bezier` 使用 Tone motion schema 的缓动点；`look.axis.motion.state()` 给出 `{ instant, reduced }` 决策。清理时停止所有通道并作废进行中的进入/退场动画（`alive` 与运行计数保护）。

## 无障碍与本地化

- 模态 `Dialog` 提供 `role="dialog"`，`accessibilityLabel` 取当前步骤的字符串标题；标题为 TSX 节点或为空时退回本地化的 `Feature tour` / `功能导览`（`resolveTourDialogLabel`）。
- 圆点组 `role="group"`、`accessibilityLabel` 为 `Tour steps` / `导览步骤`；每个圆点有 `Go to step N` / `跳转到第 N 步` 标签，当前步骤设置 `accessibilityState={{ current: "step" }}`。装饰性遮罩切片、聚光窗与圆点标记从辅助技术隐藏（`accessibilityElementsHidden` / `importantForAccessibility="no-hide-descendants"`）。
- 关闭按钮标签 `Close tour` / `关闭导览`；按钮标签与步骤动作由 `ToneButton` 提供可访问名称；焦点可见态由按钮自身 double-ring 与圆点 `focusVisibleStyle` 提供。触控端圆点命中区补足到 44pt。
- `locale` 以 `zh` 开头时使用中文默认文案（`跳过` / `上一步` / `下一步` / `完成` / `关闭导览` / `导览步骤` / `功能导览`），否则英文；显式 `skipLabel` 覆盖 Skip 文案。默认跟随 NSH locale。

## API — ToneTour

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 受控可见性 |
| `onOpenChange` | `(open: boolean) => void` | — | 用户关闭时以 `false` 调用（scrim / Escape / 关闭按钮 / Skip / Done） |
| `steps` | `ReadonlyArray<ToneTourStep>` | — | 步骤列表；为空时不打开 |
| `step` | `number` | — | 受控 0 起始步骤索引 |
| `defaultStep` | `number` | `0` | 非受控初始步骤 |
| `onStepChange` | `(index: number) => void` | — | 步骤变化回调（圆点、键盘、Back、Next） |
| `onFinish` | `() => void` | — | 最后一步 Done 时在关闭前调用 |
| `onSkip` | `() => void` | — | 提供后非最后一步显示 Skip，点击时在关闭前调用 |
| `skipLabel` | `string` | 本地化 `Skip` / `跳过` | Skip 文案 |
| `showCloseButton` | `boolean` | `true` | 是否显示头部关闭按钮 |
| `lockScroll` | `boolean` | — | Tone 兼容；NSH 模态 Dialog 已隔离背景 |
| `inertBackground` | `boolean` | — | Tone 兼容；NSH 模态 Dialog 已隔离背景 |
| `spotlightPadding` | `number` | `8` | 聚光窗外扩内边距（pt） |
| `locale` | `string` | NSH locale | 文案语言（`zh*` 中文，否则英文） |
| `className` / `class` | `string` | — | 附加到根视图的类名 |
| `style`（look 选项） | `ViewStyle` | — | `tourLook({ style })` 合并到卡片样式（NSH 扩展） |
| `testID` | `string` | — | 对话框测试 ID，派生子 ID 见下 |

`ToneTourStep`：

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | `string` | 步骤标识 |
| `target` | `ToneTourRect \| ViewRef \| (() => ToneTourRect \| ViewRef \| null \| undefined)` | 可选聚光目标；省略则居中卡片 |
| `title` | `string \| JSX.Element` | 标题（字符串同时作为对话框可访问名称） |
| `description` | `string \| JSX.Element` | 描述 |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | 偏好方位，无空间时回退 |

导出别名：`ToneTour`（默认导出同名）、`ToneTourStep`、`ToneTourProps`、`ToneTourPlacement`、`ToneTourRect`、`TourStep`、`TourProps`、`Tour`。

## testIDs

| 后缀（以 `testID` 为前缀） | 元素 |
|---|---|
| （`testID` 本身） | 模态 `Dialog` |
| `-root` | 全窗口根视图 |
| `-layer` | 图层（含 press catcher / 切片 / 聚光窗 / 卡片） |
| `-scrim` | 按压关闭用的 catcher（透明或有 scrim 填充） |
| `-scrim-slab-0..3` | 四块遮罩切片（上 / 下 / 左 / 右；有目标时） |
| `-spotlight` | 聚光窗 |
| `-card` | 玻璃导览卡片 |
| `-counter` / `-title` / `-description` | 计数器、标题、描述 |
| `-close` | 头部关闭按钮（`showCloseButton` 为 true 时） |
| `-footer` / `-dots` / `-dot-N` / `-dot-mark-N` | 底栏、圆点组、第 N 个圆点按钮及其标记 |
| `-actions` / `-skip` / `-back` / `-back-icon` / `-back-text` | 操作组、Skip、Back 及其图标/文案 |
| `-next` / `-next-icon` / `-next-text` | Next / Done 按钮及其图标/文案 |

## look 导出与纯函数

`packages/tone/src/looks/tour.ts`：

- 常量：`TOUR_CARD_WIDTH 340`、`TOUR_VIEWPORT_GUTTER 16`、`TOUR_CARD_PLACEMENT_GAP 14`、`TOUR_SPOTLIGHT_PADDING 8`、`TOUR_ESTIMATED_CARD_HEIGHT 180`、`TOUR_MIN_CARD_HEIGHT 120`、`TOUR_MAX_SPOTLIGHT_RADIUS 12`、`TOUR_ENTER_MS 220`、`TOUR_EXIT_MS 110`、`TOUR_REDUCED_MS 120`、`TOUR_CARD_ENTER_SCALE 0.96`、`TOUR_CARD_ENTER_Y 6`、`TOUR_CARD_EXIT_SCALE 0.97`、`TOUR_CARD_EXIT_Y 4`、`TOUR_SPRING_SNAPPY`（`TONE_SPRINGS.snappy`：520/38/0.9）、`TOUR_CARD_PADDING 16`、`TOUR_CARD_INNER_GAP 12`、`TOUR_HEADER_GAP 12`、`TOUR_COUNTER_GAP 4`、`TOUR_FOOTER_GAP 8`、`TOUR_ACTIONS_GAP 6`、`TOUR_DOTS_GAP 4`、`TOUR_DOT_SIZE 6`、`TOUR_DOT_ACTIVE_WIDTH 16`、`TOUR_DOT_HEIGHT 20`、`TOUR_DOT_PAD_X 2`、`TOUR_DOT_TRANSITION_MS 160`、`TOUR_DESCRIPTION_LEADING 1.625`、`TOUR_TITLE_TRACKING -0.015`。
- 纯函数：`clampTourStep`、`resolveTourCardWidth`、`resolveTourBox`、`resolveTourSpotlightRadius`、`resolveTourLayout`、`resolveTourStepLabel`、`resolveTourCopy`、`resolveTourDialogLabel`、`resolveTourCounter`。
- `tourLook(options?)` 返回 `axis`、`rootStyle`、`layerStyle`、`catcherStyle(hasSpotlight)`、`scrimStyle`、`scrimSlabs(box)`、`spotlightStyle(box)`、`cardStyle(layout)`、`headerStyle`、`headingStyle`、`counterStyle`、`titleStyle`、`descriptionStyle`、`closeStyle`、`footerStyle`、`dotsStyle`、`dotButtonStyle`、`dotMarkStyle(active)`、`dotHitSlop(active)`、`dotFocusStyle`、`actionsStyle`、`actionContentStyle` 与 `motion`（时长、缓动点、弹簧）。

## 实测结果

- `tests/components/tour.test.tsx` 5/5 通过：纯函数/常量（含边界、裁剪、四方位回退与钳制、复制/计数器）、渲染与导航（Dialog 语义、ViewRef 测量聚光窗 8pt 扩展、四块切片几何、玻璃卡片定位/颜色/圆角、计数器与排版色值、关闭/圆点/按钮、Left/Right 切换、无目标居中与 JSX 标题/描述、Skip/Done/关闭/遮罩/Escape、中文文案）、受控步骤+自定义 Skip 标签+无关闭按钮+`spotlightPadding 0`、暗色+减弱动效+360×640 窄视口（卡片宽 328、16pt 边距居中）、gallery demo 导航/完成/跳过/Escape。
- 组件测试断言亮色卡片 `#ffffffff` / 边框 `#e8e8ebff` / scrim `#09090b3d` / 标题 `#09090bff` / 描述 `#323236ff` / 计数 `#505056ff` / 激活点 `#09090bff` / 非激活点 `#d4d4d8ff`，暗色卡片 `#1d1d20ff` / 边框 `#3f3f44ff` / scrim `#00000094` / 标题 `#fafafaff` / 描述 `#d4d4d8ff` / 计数 `#b4b4baff` / 激活点 `#fafafaff` / 非激活点 `#3f3f44ff`。
- 截图：`docs/screenshots/tour/{light,dark}.png`（760×460，web 目标，显式 `locale="en"`），展示 ViewRef 目标聚光窗、卡片下的 Skip / Next 与 4 点步骤条；画廊新增 Tour 卡片与 Signature Pad 同排，高度不变（headless 20475 / web 19601）。

## 与 Tone 的差异

- **宿主与遮罩**：Tone 使用 `createPortal` 到 `document.body` 的 fixed 层、`box-shadow: 0 0 0 9999px` 聚光遮罩与 `overflow: hidden` 滚动锁；NSH 使用模态 `Dialog`（`animation="none"`），四块 scrim 切片 + 1pt 边框光圈代替巨型阴影；`lockScroll` / `inertBackground` 保留为兼容参数（NSH Dialog 已隔离背景）。
- **目标测量**：Tone 通过 DOM 元素 `getBoundingClientRect()` / `scrollIntoView()` / `querySelector`；NSH 以 `ToneTourRect`、`ViewRef`（`reveal({ animated: false })` + 异步 `measure()`）或解析函数定义目标，异步测量用运行计数丢弃过期结果；视口变化经响应式 `windowSize()` 而非 `resize` 监听。
- **键盘与事件**：Tone 在 window 上监听 `keydown` 并忽略输入/可编辑元素；NSH 以 `nsh/keymap` 绑定 Left/Right/Escape（`always`、`overFocused`），不依赖焦点位置，并与 Dialog 原生 `onCancel` 共享去重的 `requestClose`。
- **动效**：Tone 的 AnimatePresence / motion 过渡改为 `createMotion()` 通道 + Tone 时长/缓动/弹簧 token；减弱动效 120ms 仅淡入淡出，瞬时模式立即切换。
- **卡片样式**：`cardStyle` 直接复用 `glassSurfaceLook("floating")` 与 `xl` 22pt 圆角；额外接受 `tourLook({ style })` 覆盖（NSH 扩展）。
- **圆点过渡**：Tone 同时过渡 `width` 与 `background-color`；NSH 不支持 `width` 过渡（会告警），因此仅对背景色做 160ms 过渡，宽度即时切换。
- **视觉细节**：Back 图标以旋转 180° 的本地 `arrow-right` 绘制（ToneIcon 无 `arrow-left`）；聚光窗的位置/尺寸/圆角即时更新而不做 CSS 过渡；卡片高度由 `onLayout` 实测回填（初始 180 / 最低 120）。
