---
title: 流体多级托盘
description: ToneFluidTray —— Tone UI 的家族式单表面高度形变托盘，适配到 NSH View（`nsh/base` 的 `View`、`Button` 与 `Dialog`，`signal` + `createAnimatedValue`）：同一表面在多级视图（`viewKey`）间形变，新场景自 +14pt（返回与 RTL 时镜像）横滑并以 180ms 淡入，旧场景滑向 −12pt 并以 120ms 退出；`placement="inline"` 为实底卡片纸面（`card` 底、1pt tone-border、22pt 连续圆角、`shadowLg`），自 translateY 6pt / scale 0.98 以流体弹簧进入；`placement="bottom"`（默认）与 `"center"` 以模态 `Dialog` 浮于 `tone-scrim` 之上，使用浮动玻璃纸面（`popover` 底、1pt `tone-border` / 深色 `tone-border-strong`、popover 阴影）或实底卡片纸面，底部距安全区 16pt 或居中，最大宽 420；可关闭的底部托盘带 36×4pt 拖拽把手，向下拖动超过 90pt 或 400pt/s 即关闭；头部含 28pt 返回按钮、15pt/600 标题（−0.015em 字距）、14pt muted 副标题与 28pt 幽灵关闭按钮；文案 zh/en 本地化。
order: 148
group: core
---

# 流体多级托盘

`ToneFluidTray` 是 Tone 的**家族式单表面高度形变托盘**（目录名 Fluid Tray 流体多级托盘，导出 `ToneFluidTray`，注册项 `fluid`，源模块 `fluid.tsx` 还含 `ToneDynamicPill` 与 `ToneSelectionToolbar`）。同一表面在多级视图间切换（`root → keys → confirm`）：标题随步切换、可选返回按钮反向过渡、内容高度形变。Tone 用 motion/react 的 `layout` + `AnimatePresence` 在 portal 中实现；在 NSH 上，`looks/fluid-tray.ts` 承载放置方式、表面解析、关闭规则、文案、方向偏移与动效规格，`ui/fluid-tray.tsx` 组合 `View`、`Dialog` 与 `Button`（`nsh/base`），用 NSH `animateLayout` 在流体弹簧（420/34/0.85）上形变高度，并用 `createAnimatedValue` 驱动场景通道。此条目未新增图标（子集仍为 59；使用 `chevron-left` 与 `x`）。

`looks/fluid-tray.ts` 导出类型、常量、纯函数与 `fluidTrayLook`；`ui/fluid-tray.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 浮动层（`-layer`） | 全窗口；`alignItems: center`、`justifyContent: flex-end`（底部）或 `center`（居中）；水平留白 16pt；底部放置的底部内边距为 `max(16, 安全区底部)`。inline 无此层 |
| 背景（`-backdrop`） | 绝对铺满的 `tone-scrim`（浅色 `rgba(9,9,11,0.24)` / 深色 `rgba(0,0,0,0.58)`），`closeOnBackdrop` 且可关闭时按压即关；透明度淡入 180ms（`out`）、淡出 110ms（`exit`） |
| 面板包裹（`testID`） | `width: 100%`，浮动时 `maxWidth`（默认 420）；inline 叠加该放置的进退变换（`translateY(6px) scale(0.98)`）；浮动滑动时面板用 `translate: [0, dragY]` |
| 表面纸面（`-surface`） | `overflow: hidden`、1pt 边框、`radii.xl`（22）连续圆角。玻璃（浮动默认）：`popover` 底（`#ffffffff` / `#1d1d20ff`）、`tone-border`（`#e8e8ebff`）或深色 `tone-border-strong`（`#3f3f44ff`）、`finishes.elevation.shadowPopover`。实底（inline 恒为实底，或 `surface="solid"`）：`card` 底（`#ffffffff` / `#171719ff`）、`tone-border`（`#e8e8ebff` / `#262629ff`）、`shadowLg`（浅色 `0 4px 10px -2px #09090b0e, 0 20px 44px -12px #09090b21`） |
| 主体（`-content`） | 20pt 内边距，显示拖拽把手时顶部 10pt |
| 拖拽把手（`-handle-row`、`-handle`） | 仅底部放置且 `dismissible` 且有 `onOpenChange`：居中行 4pt 纵向内边距、12pt 下外边距，36×4pt 胶囊（9999 圆角）`tone-border-strong`；对无障碍隐藏 |
| 头部（`-header`、`-header-left`） | 行布局，顶部对齐，12pt 间距，16pt 下外边距；左侧组行居中 8pt 间距、可伸缩；标题栈可伸缩 |
| 标题（`-title`） | 15pt（`text.base`）/ 600 墨色，标题字距 `−0.015em`，单行 |
| 副标题（`-subtitle`） | `text.caption`（14pt）muted，单行，上距 2pt |
| 返回按钮（`-back`） | 仅传入 `onBack`：28×28pt 方形、`radii.sm` 圆角、1pt `tone-border`、`surface` 底，15pt `chevron-left` 用 `tone-text-secondary`，悬停变墨色并 `hover` 底；表面过渡 110ms；聚焦环；触屏 hit slop 至 44pt |
| 关闭按钮（`-close`） | 当 `showClose ?? (floating && canDismiss)`：28×28pt 幽灵方形，15pt `x` 用 `tone-text-muted`，悬停变墨色并 `hover` 底；聚焦环；触屏 44pt hit slop |
| 视图区（`-view`、`-scene-N`） | `position: relative`，满宽；当前与进入场景在流内（`width: 100%`），退出场景脱离布局（`position: absolute`、`top/left/right: 0`、`pointerEvents: "none"`、对无障碍隐藏），用 `opacity` 与 `translate: [x, 0]` 动画值 |

## 逻辑、文案与行为

- **常量**：`FLUID_TRAY_DEFAULT_MAX_WIDTH = 420`、`FLUID_TRAY_PAD = 20`、`FLUID_TRAY_PAD_TOP_HANDLE = 10`、`FLUID_TRAY_HANDLE_W = 36`、`FLUID_TRAY_HANDLE_H = 4`、`FLUID_TRAY_HANDLE_PAD_Y = 4`、`FLUID_TRAY_HANDLE_MB = 12`、`FLUID_TRAY_HEADER_MB = 16`、`FLUID_TRAY_HEADER_GAP = 12`、`FLUID_TRAY_HEADER_LEFT_GAP = 8`、`FLUID_TRAY_SUBTITLE_MT = 2`、`FLUID_TRAY_ICON_BTN = 28`、`FLUID_TRAY_ICON_SIZE = 15`、`FLUID_TRAY_HEADING_TRACKING = -0.015`、`FLUID_TRAY_BOTTOM_INSET = 16`、`FLUID_TRAY_BACKDROP_GUTTER = 16`、`FLUID_TRAY_SWIPE_DISTANCE = 90`、`FLUID_TRAY_SWIPE_VELOCITY = 400`、`FLUID_TRAY_VIEW_ENTER_TRAVEL = 14`、`FLUID_TRAY_VIEW_EXIT_TRAVEL = 12`、`FLUID_TRAY_VIEW_ENTER_MS = 180`、`FLUID_TRAY_VIEW_EXIT_MS = 120`、`FLUID_TRAY_EXIT_MS = 110`、`FLUID_TRAY_REDUCED_MS = 120`、`FLUID_TRAY_FLUID_SPRING`（420/34/0.85）、`FLUID_TRAY_OUT_EASING`（[0.23, 1, 0.32, 1]）、`FLUID_TRAY_EXIT_EASING`（[0.4, 0, 1, 1]）。
- **放置与表面**（`resolveFluidTrayFloating`、`resolveFluidTraySurface`）：`inline` 永不浮动且恒为实底；浮动放置默认玻璃并接受 `solid`。
- **关闭规则**（`resolveFluidTrayCanDismiss`、`resolveFluidTrayShowClose`、`resolveFluidTrayShowDragHandle`、`resolveFluidTrayCanSwipeDismiss`、`shouldFluidTrayDismissBySwipe`）：可关闭 = `dismissible`（默认 true）且提供 `onOpenChange`；关闭按钮默认在浮动且可关闭时显示；拖拽把手仅底部且可关闭；滑动关闭仅在有把手且非减弱动效时；向下超过 90pt 或 400pt/s 即关闭。锁定托盘（`dismissible={false}`）忽略 Escape 与背景，但外部 `open` 变 false 仍可关闭。
- **文案**（`resolveFluidTrayCopy`）：`zh*` → `返回` / `关闭` / 回退名 `流体操作托盘`；否则 `Back` / `Close` / `Fluid action tray`；对话框无障碍名称优先取字符串 `title`，否则回退名。
- **动效**（`resolveFluidTrayMotion`、`resolveFluidTrayPanelTransform`、`resolveFluidTrayViewMotion`、`resolveFluidTrayViewDirection`、`resolveFluidTrayViewOffset`、`resolveFluidTrayViewExitOffset`）：完整动效——面板以流体弹簧 `spring(420, 34, 0.85)` 260ms 进入、110ms 退出曲线离开；视图进入 180ms `out` 自 `opacity 0` 与 `±14pt`，退出 120ms `exit` 至 `opacity 0` 与 `∓12pt`；背景 180ms 入 / 110ms 出。进退变换：inline 双向 `translateY(6px) scale(0.98)`；底部进入 `translateY(24px) scale(0.97)`、退出 `translateY(20px) scale(0.98)`；居中进入 `translateY(8px) scale(0.96)`、退出 `translateY(6px) scale(0.96)`。减弱动效仅 120ms 透明度；瞬时光效直接切换（0ms）。打开状态的首次渲染即静止态。
- **视图方向与高度形变**：按下返回递增序列；下一次 `viewKey` 变更若自上次变更有过返回按压则 `direction = -1`（否则 `1`），据此镜像偏移与 RTL 方向。非减弱变更时对面板执行 `anchorRef.animateLayout({ type: "spring", …fluid })`，在场景横滑时形变表面高度。
- **开合**：内部 `open`（或受控 `open`）；打开后挂载、下一帧进入并在 `enterDurationMs` 后静止；关闭先置 exiting，等 `exitDurationMs` 后卸载。`onOpenChange(false)` 由关闭按钮、Escape（可关闭时）、背景按压（`closeOnBackdrop` 且可关闭时）与下滑触发。
- **差异说明**：Tone 在 portal 内的 motion/react `layout` + `AnimatePresence` 改为：浮动放置用 `nsh/base` `Dialog`（模态焦点陷阱/归还、原生 Escape/返回），inline 用在流内裁剪包裹，用 NSH `animateLayout` 完成高度形变、退出的场景 View 脱离布局；拖拽关闭用 NSH `pan` + `onPanEnd` 阈值而非 framer 拖拽约束/弹性；拖动过程内容 1:1 跟随 pan，未达阈值松手回弹（不做实时橡皮筋阻尼）；不实现触觉与音效；不实现嵌套 `ToneGlassSurfaceProvider` 的玻璃降级（直接按 `surface` 属性）；`locale` 回退 NSH `locale()`；`class` / `className` / `contentClass` / `contentClassName` / `testID` / `style` / `defaultOpen` 为 NSH 新增；不设置 `data-tone-surface="solid"`；同模块的 `ToneDynamicPill` 与 `ToneSelectionToolbar` 为独立注册条目。

## 无障碍

- 浮动托盘为模态 `Dialog`（`role="dialog"`、`aria-modal`，以字符串标题或本地化回退名命名），继承基座焦点陷阱/归还；Escape 与 Android 返回报告 cancel，允许时关闭。背景对无障碍隐藏且不可聚焦。
- inline 托盘不暴露对话框角色：头部标题、副标题与控件按顺序朗读；返回按钮名 `Back` / `返回`，关闭按钮名 `Close` / `关闭`，均带聚焦环与 44pt 触屏 hit slop。
- 拖拽把手行对无障碍隐藏；退出场景对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`），只朗读当前视图。

## API —— `ToneFluidTray`

| 属性 | 类型 | 说明 |
|---|---|---|
| `open` | `boolean` | 受控可见性；省略则内部维护 |
| `defaultOpen` | `boolean = false` | `open` 未设置时的初始可见性 |
| `onOpenChange` | `(open: boolean) => void` | 关闭回调（关闭按钮、Escape、背景、滑动） |
| `viewKey` | `string` | 当前视图标识；变化时横滑内容并形变高度 |
| `title` | `string \| JSX.Element` | 头部标题；字符串同时作为对话框名称 |
| `subtitle` | `string \| JSX.Element` | 头部副标题 |
| `onBack` | `() => void` | 显示返回按钮；按压使下一次视图过渡反向 |
| `backLabel` | `string` | 返回按钮无障碍标签（默认 `Back` / `返回`） |
| `surface` | `"glass" \| "solid" = "glass"` | 浮动玻璃纸面或实底卡片纸面（inline 恒为实底） |
| `placement` | `"bottom" \| "center" \| "inline" = "bottom"` | 底部浮动托盘、居中浮动托盘或流内 inline 卡片 |
| `maxWidth` | `number = 420` | 浮动托盘最大宽度（pt） |
| `showClose` | `boolean` | 关闭按钮可见性（默认：浮动且可关闭） |
| `closeOnBackdrop` | `boolean = true` | 背景按压关闭浮动托盘 |
| `dismissible` | `boolean = true` | 允许 Escape / 背景 / 关闭 / 滑动关闭（需 `onOpenChange`） |
| `locale` | `string` | 文案语言（`zh*` → 中文）；默认 NSH `locale()` |
| `class` / `className` | `string` | 表面纸面的额外类 |
| `contentClass` / `contentClassName` | `string` | 内边距内容包裹的额外类 |
| `testID` | `string` | 根 testID；后缀见下 |
| `style` | `ViewStyle` | 最后合并到面板包裹的附加样式 |
| `children` | `JSX.Element \| JSX.Element[] \| string` | 当前视图内容 |

### testID 后缀

- 浮动：`-dialog`（Dialog）、`-layer`、`-backdrop`，裸 `testID` 在面板包裹；inline：裸 `testID` 在外层包裹。
- 内部：`-surface`、`-content`、`-handle-row` / `-handle`（显示把手时）、`-header`、`-header-left`、`-title`、`-subtitle`（设置时）、`-back`（有 `onBack`）、`-close`（显示时）、`-view`、`-scene-${id}`（随过渡递增）。

## Look 导出与纯函数

`packages/tone/src/looks/fluid-tray.ts`：

- 类型：`ToneFluidTraySurface`、`ToneFluidTrayPlacement`、`FluidTrayPhase`、`FluidTrayCopy`、`FluidTrayPanelTransform`、`FluidTrayMotionSpec`、`FluidTrayViewMotion`、`FluidTrayLookOptions`。
- 常量：`FLUID_TRAY_*`（见上）。
- 函数：`resolveFluidTrayFloating`、`resolveFluidTraySurface`、`resolveFluidTrayCanDismiss`、`resolveFluidTrayShowClose`、`resolveFluidTrayShowDragHandle`、`resolveFluidTrayCanSwipeDismiss`、`shouldFluidTrayDismissBySwipe`、`resolveFluidTrayViewDirection`、`resolveFluidTrayViewOffset`、`resolveFluidTrayViewExitOffset`、`resolveFluidTrayCopy`、`resolveFluidTrayMotion`、`resolveFluidTrayPanelTransform`、`resolveFluidTrayViewMotion`、`fluidTrayLook(options)`（响应式 `placement`、`isFloating`、`surface`、`maxWidth`、`locale`、`copy`、`motionState`、`motion`、`enterDurationMs`、`exitDurationMs`、`dialogStyle`、`layerStyle`、`scrimStyle`、`scrimMotionStyle(phase)`、`panelStyle`、`panelSurfaceStyle`、`inlineRootStyle`、`panelMotionStyle(phase)`、`innerStyle(showHandle)`、`handleRowStyle`、`handlePillStyle`、`headerStyle`、`headerLeftStyle`、`titleStackStyle`、`titleStyle`、`subtitleStyle`、`backButtonStyle(hovered)`、`closeButtonStyle(hovered)`、`focusVisibleStyle`、`hitSlop`、`backIconTint(hovered)`、`closeIconTint(hovered)`、`contentStyle`、`sceneStyle(exiting)`）。
- `packages/tone/src/ui/fluid-tray.tsx` 另导出 `ToneFluidTray`、`ToneFluidTrayProps`、`FluidTray` / `FluidTrayProps` 别名与默认导出，并重导出上述常量、函数与类型。
