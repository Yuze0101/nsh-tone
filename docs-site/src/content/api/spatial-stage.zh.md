---
title: 空间舞台
description: "ToneSpatialStage 与 ToneSpatialPin —— Tone UI 的纯中性工作室舞台与浮动玻璃锚点胶囊，适配到 NSH View：裁剪的 `radii.xl`（22pt）连续圆角舞台铺在 `stage` 纸面令牌上（浅色 `#f4f4f5` / 深色 `#222225`，覆盖为 `#171719` 表面），1pt `tone-border` 边；`showFrame` 或 `frameMarks` 增加八个 11×1pt `tone-stage-frame-mark` 四角裁切标记条（位于内容之上 z 1、不接指针、对无障碍隐藏）与 `shadowSoft` 投影；`ambient`（`none` / `warm` / `cool` / `neutral` 默认 / `prism`）为兼容接受且保持纯中性（Tone 仅记录 `data-ambient`），废弃的 `ambientIntensity` / `ambientPosition` 同样忽略；`ToneSpatialPin` 是按 `(x, y)` 百分比绝对定位并以 `translate: -50% -50%` 居中的 `Button`，实底浮层纸面（`popover`、1pt `tone-border` / 深色 `tone-border-strong`、popover 阴影、`radii.md` 10pt 圆角）、10×4pt 内边距、6pt 间距、13pt/500 墨色标签、前置 12pt `crosshair` 图标（`tone-text-muted`，激活为 `tone-accent-ink`；自定义图标用 `tone-text-secondary`；`icon={null}` 省略），`active` 为强调色边加 2pt `tone-ring` 光环；胶囊带中性悬停高光（悬停 0.55、按压 1）、完整动效下 0.98 按压缩放、聚焦环与 44pt 触屏 hit slop。"
order: 151
group: core
---

# 空间舞台

`ToneSpatialStage` 与 `ToneSpatialPin` 是 Tone 的**纯中性工作室舞台与锚定玻璃标注胶囊**（目录名 Spatial Stage 空间舞台，导出 `ToneSpatialStage` / `ToneSpatialPin`，注册项 `glass`，源模块 `glass.tsx`）。舞台是裁剪的圆角画布；胶囊是停在其百分比位置上的浮动纸面标注（如 `Content well · 180 ms`、`Nav · pinned`、`Inspector · on demand`），激活时切换为强调色边。Tone 的舞台输出 `data-ambient` 与 `data-frame-marks` 属性，并用 `.tone-stage-frame::before` 伪元素绘制八个 11×1pt 角标条；胶囊是 `<button class="… tone-glass-floating …">` 配 `Crosshair` 图标。在 NSH 上，`looks/spatial-stage.ts` 承载环境 / 框线归一化、胶囊坐标 / 图标 / 标签辅助、角标几何与舞台 / 胶囊样式；`ui/spatial-stage.tsx` 组合 `View`、`Button`（`nsh/base`）、`ToneIcon`、取自玻璃 look 的高光层辅助与 `signal`。为此条目新增一个 Lucide 图标：`crosshair`（子集现为 63 个）。

`looks/spatial-stage.ts` 导出类型、常量、纯函数、`spatialStageLook` 与 `spatialPinLook`；`ui/spatial-stage.tsx` 渲染两个组件并重导出这些常量、函数与类型。全部从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 舞台根（`testID`） | `position: relative`、`overflow: hidden`、`radii.xl`（22pt）`borderCurve: "continuous"`、1pt `tone-border`（`#e8e8ebff` / `#262629ff`）、`stage` 底（`#f4f4f5` / `#222225`；深色表面覆盖 `#171719`），附加 `style` 最后合并（尺寸、`backgroundColor`、内边距等） |
| 框线阴影 | `showFrame` 或 `frameMarks` 时：`finishes.elevation.shadowSoft`（浅色 `0 2px 6px -2px #09090b09, 0 12px 28px -14px #09090b13`；深色 `0 4px 14px -4px #0000005c, 0 14px 32px -12px #0000007a`） |
| 框线层（`-frame`） | 仅带框线时：位于 1pt 边框内的绝对填充、`zIndex: 1`、`pointerEvents: "none"`、对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`） |
| 四角裁切标记（`-mark-${corner}-${axis}`） | 八个条：四角（`top-left`、`top-right`、`bottom-left`、`bottom-right`）× 两轴。水平：11×1pt 贴 `top: 0` 或 `bottom: 0`；垂直：1×11pt 贴 `top: 0` 或 `bottom: 0`；左角贴 left 0，右角贴 right 0；填充 `tone-stage-frame-mark`（浅色 `#09090b29` / 深色 `#ffffff33`） |
| 环境 | `ambient`（`none` / `warm` / `cool` / `neutral` 默认 / `prism`，未知 → `neutral`），废弃的 `ambientIntensity` / `ambientPosition` 接受并忽略；舞台恒为纯中性（无渐变层），与 Tone 源码一致 |
| 胶囊根（`testID`） | 以 `Button` 实现实底浮层纸面：`position: absolute`、`left: x%`、`top: y%`、`translate: "-50% -50%"`（在锚点上居中）、`popover` 底（`#ffffffff` / `#1d1d20ff`）、1pt `tone-border`（`#e8e8ebff` / 深色 `tone-border-strong` `#3f3f44ff`）、popover 阴影（浅色 `0 2px 6px -1px #09090b0d, 0 12px 28px -8px #09090b1c`；深色 `0 12px 32px -8px #0000008f, 0 4px 10px -2px #00000057`）、`radii.md`（10pt）连续圆角、`overflow: hidden`、行居中、6pt 间距、10×4pt 内边距；高 28pt |
| 激活胶囊 | `active`：边框 `tone-accent`（浅色 `#09090b` / 深色 `#fafafa`），并在阴影后追加 2pt 光环（`0 0 0 2px tone-ring`：浅色 `#09090b33` / 深色 `#fafafa47`） |
| 前置图标（`-icon`） | 默认 12pt `crosshair`（`strokeWidth 1.5`、absolute），空闲 `tone-text-muted` → 激活 `tone-accent-ink`；自定义节点置于 `tone-text-secondary` 槽（`flexShrink: 0`）；`icon={null}` 不渲染该槽；对无障碍隐藏 |
| 标签（`-label`） | 13pt/500 墨色、单行，字符串 `label` / `children`（或居中行内的自定义节点） |
| 高光层（`-glint`） | 仅完整动效下：位于边框内的绝对填充、`pointerEvents: "none"`、对无障碍隐藏；`radial-gradient(circle at X% Y%, tone-glass-glint | tone-glass-press-glow 0%, transparent 68% | 64%)`，透明度 0 静止 → 0.55 悬停（仅鼠标指针）→ 1 按压；`opacity` 过渡 220ms `out` |

## 逻辑与行为

- **常量**：`SPATIAL_STAGE_AMBIENTS`（`none / warm / cool / neutral / prism`）、`SPATIAL_STAGE_DEFAULT_AMBIENT = "neutral"`、`SPATIAL_STAGE_MARK_ARM = 11`、`SPATIAL_STAGE_MARK_THICKNESS = 1`、`SPATIAL_STAGE_FRAME_Z = 1`、`SPATIAL_PIN_PAD_X = 10`、`SPATIAL_PIN_PAD_Y = 4`、`SPATIAL_PIN_GAP = 6`、`SPATIAL_PIN_BORDER_WIDTH = 1`、`SPATIAL_PIN_ICON = 12`、`SPATIAL_PIN_RING_WIDTH = 2`、`SPATIAL_PIN_HEIGHT = 28`、`SPATIAL_PIN_CORNERS`。
- **归一化**：`resolveSpatialAmbient`（未知 / undefined → `neutral`）、`shouldShowSpatialFrame(showFrame, frameMarks)`（任一为真）、`resolveSpatialPinCoord(value)`（数字 → `${n}%`，字符串透传）、`resolveSpatialPinIconKind(icon)`（`null` → `none`，节点 → `custom`，省略 → `crosshair`）、`resolveSpatialPinLabel(ariaLabel, label, children)`（非空 `ariaLabel` → 字符串 `label` → 字符串 `children`）。
- **角标**（`spatialFrameMarkStyle(corner, axis)`）：返回位于给定角的绝对定位条样式（水平 11×1 / 垂直 1×11），填充 `tone-stage-frame-mark`；组件先渲染水平条再渲染垂直条。
- **舞台 look**（`spatialStageLook(options)`）：响应式 `ambient`、`showFrame`、`frameMarks`、`framed`（`showFrame || frameMarks`）、`ambientIntensity` / `ambientPosition`（回显）、`stageStyle`（表面、边框、圆角、可选 `shadowSoft`、附加样式最后合并）、`frameLayerStyle`、`markStyle(corner, axis)`。
- **胶囊 look**（`spatialPinLook(options)`）：响应式 `active`、`pinStyle`（浮动纸面、圆角、内边距、边框、popover 阴影或强调色边 + 光环）、`positionStyle(x, y)`、`labelStyle`、`iconTint`（空闲 muted → 激活 accent-ink）、`iconSlotStyle`、`customIconTint`、`focusVisibleStyle`（双环聚焦阴影）、`hitSlop`（桌面指针无；触屏 8pt 使 28pt 胶囊达到 44pt 下限）、`glintStyle(glint)`。
- **胶囊交互**：`onMouseEnter` / `onMouseMove` 在 `pointerType === "mouse"` 且完整动效下更新高光坐标并把悬停升至 0.55；`onMouseLeave` 清除悬停与按压；`onPressDown` 设定坐标并进入按压（高光 1、非减弱时 `scale: 0.98`），`onPressUp` 释放；`onPress` 调用 `onClick`。触摸 / 手写笔不触发高光。减弱 / 瞬时动效抑制按压缩放且不渲染高光层。
- **差异说明**：NSH 无 HTML `<button>` 与 `data-ambient` / `data-frame-marks` 属性——舞台为 `View`，纯 CSS 角标改由绝对定位的 `-frame` 层内八个子 `View` 条实现（与 `.tone-stage-frame::before` 像素一致），`ambient` 值被接受但不绘制光晕（Tone 自身的 CSS 也没有 `[data-ambient]` 样式）；胶囊为 `nsh/base` `Button`；CSS `:active` / `tone-pressable` 缩放改由 `onPressDown` / `onPressUp` 信号驱动；`tone-glass-interactive::after` 高光改为由指针事件更新的真实子 `View` 层；`class` / `className` / `testID` / `style` 为 NSH 新增；同模块的 `ToneSlideToConfirm` 为独立注册条目（`slide-to-confirm`）。

## 无障碍

- 胶囊为 `Button`（`role="button"`），优先以 `ariaLabel` 命名，否则取字符串 `label` / `children`（自定义节点不自动生成标签——请提供 `ariaLabel`）。默认 crosshair 图标与自定义图标槽对无障碍隐藏；标签文本即胶囊名称。
- 每个胶囊带双环聚焦阴影，并在粗指针平台用 hit slop 将 28pt 胶囊扩至 44pt 触屏目标。
- 框线层及其八个角标对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`）且不接收指针事件；舞台自身无角色，其子节点按顺序朗读（内容，随后胶囊）。

## API —— `ToneSpatialStage`

| 属性 | 类型 | 说明 |
|---|---|---|
| `ambient` | `"none" \| "warm" \| "cool" \| "neutral" \| "prism" = "neutral"` | 为兼容接受；舞台保持纯中性 |
| `ambientIntensity` | `"subtle" \| "regular" \| "strong" \| number` | 废弃兼容属性；忽略 |
| `ambientPosition` | `string` | 废弃兼容属性；忽略 |
| `showFrame` | `boolean = false` | 绘制四角裁切标记与柔和框线阴影 |
| `frameMarks` | `boolean = false` | `showFrame` 别名（任一为真即开启框线） |
| `class` / `className` | `string` | 追加到 look 类之后的额外类 |
| `testID` | `string` | 根 testID；框线加 `-frame`，角标 `-mark-${corner}-${axis}` |
| `style` | `ViewStyle` | 最后合并的根附加样式 |
| `children` | `JSX.Element \| JSX.Element[]` | 舞台内容（胶囊为绝对定位） |

### testID 后缀（舞台）

- 根舞台：裸 `testID`。
- 框线层（仅带框线时）：`-frame`。
- 四角裁切标记：`-mark-top-left-horizontal`、`-mark-top-left-vertical`、`-mark-top-right-horizontal`、`-mark-top-right-vertical`、`-mark-bottom-left-horizontal`、`-mark-bottom-left-vertical`、`-mark-bottom-right-horizontal`、`-mark-bottom-right-vertical`。

## API —— `ToneSpatialPin`

| 属性 | 类型 | 说明 |
|---|---|---|
| `x` | `number \| string` | 水平锚点：数字转为百分比（`50` → `"50%"`）；字符串透传 |
| `y` | `number \| string` | 垂直锚点 |
| `label` | `string \| JSX.Element` | 可见标签（`children` 的替代）；字符串形式作为按钮名称 |
| `children` | `string \| JSX.Element \| JSX.Element[]` | 可见标签内容；字符串形式作为按钮名称 |
| `active` | `boolean = false` | 强调色边 + 2pt `tone-ring` 光环；默认 crosshair 变为 `tone-accent-ink` |
| `icon` | `JSX.Element \| null` | 省略 → 12pt `crosshair`；节点 → 自定义图标；`null` → 无图标 |
| `ariaLabel` | `string` | 覆盖字符串 `label` / `children` 的朗读名称 |
| `onClick` | `() => void` | 按压回调 |
| `class` / `className` | `string` | 追加到 look 类之后的额外类 |
| `testID` | `string` | 胶囊按钮 testID；`-icon`、`-label`、`-glint` 后缀 |
| `style` | `ViewStyle` | 最后合并的胶囊附加样式 |

### testID 后缀（胶囊）

- 胶囊按钮：裸 `testID`。
- 图标槽（默认 crosshair 或自定义节点）：`-icon`；标签文本（字符串标签）：`-label`；高光层（仅完整动效）：`-glint`。

## Look 导出与纯函数

`packages/tone/src/looks/spatial-stage.ts`：

- 类型：`ToneSpatialAmbient`、`ToneSpatialAmbientIntensity`、`SpatialCorner`、`SpatialMarkAxis`、`SpatialStageLookOptions`、`SpatialPinLookOptions`。
- 常量：`SPATIAL_STAGE_AMBIENTS`、`SPATIAL_STAGE_DEFAULT_AMBIENT`、`SPATIAL_STAGE_MARK_ARM`、`SPATIAL_STAGE_MARK_THICKNESS`、`SPATIAL_STAGE_FRAME_Z`、`SPATIAL_PIN_PAD_X`、`SPATIAL_PIN_PAD_Y`、`SPATIAL_PIN_GAP`、`SPATIAL_PIN_BORDER_WIDTH`、`SPATIAL_PIN_ICON`、`SPATIAL_PIN_RING_WIDTH`、`SPATIAL_PIN_HEIGHT`、`SPATIAL_PIN_CORNERS`。
- 函数：`resolveSpatialAmbient`、`shouldShowSpatialFrame`、`resolveSpatialPinCoord`、`resolveSpatialPinIconKind`、`resolveSpatialPinLabel`、`spatialFrameMarkStyle`、`spatialStageLook(options)`（响应式 `ambient`、`showFrame`、`frameMarks`、`framed`、`ambientIntensity`、`ambientPosition`、`stageStyle`、`frameLayerStyle`、`markStyle(corner, axis)`）、`spatialPinLook(options)`（响应式 `active`、`pinStyle`、`positionStyle(x, y)`、`labelStyle`、`iconTint`、`iconSlotStyle`、`customIconTint`、`focusVisibleStyle`、`hitSlop`、`glintStyle(glint)`）。
- `packages/tone/src/ui/spatial-stage.tsx` 另导出 `ToneSpatialStage`、`ToneSpatialStageProps`、`ToneSpatialPin`、`ToneSpatialPinProps`、`SpatialStage` / `SpatialStageProps` / `SpatialPin` / `SpatialPinProps` 别名与默认导出（`ToneSpatialStage`），并重导出上述常量、函数与类型。
