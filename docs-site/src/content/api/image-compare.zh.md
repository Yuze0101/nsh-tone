---
title: Image Compare 图像对比滑块
description: "ToneImageCompare — Tone UI 的细线前后图像对比滑块，基于 NSH `View`、`Text`、`Image` 与 `Canvas` 图标（目录名 \"Image Compare\" 图像对比滑块，registry item `lightbox`）：`aspectRatio` 画框（默认 `16 / 10`、`radii.lg` 16pt 连续圆角、1pt `tone-border`、`tone-bg-recessed` 填充、裁切）内以下层「后图」与上层「前图」叠加，前图沿当前分割轴以 `clipPath: inset()` 裁切；13pt/500 纸面角标（`beforeLabel` 左上、`afterLabel` 右上）、1pt 纸面细线中轴与 32pt 不透明 `move-horizontal` 手柄（拖动时放大 1.1）、加载失败源的 `image-off` 兜底、指针按下 / 拖动（`PanResponder`）擦洗、双击复位、`ArrowLeft` / `ArrowRight`（垂直时 `ArrowUp` / `ArrowDown`）与 `Home` / `End` 键盘步进（Shift 为 1%）、`role=\"adjustable\"` 滑块语义与 increment / decrement 动作、受控或非受控百分比、`disabled` 与中英文案。"
order: 166
group: core
---

# Image Compare 图像对比滑块

`ToneImageCompare` 是 Tone 的 **细线前后图像对比滑块**（目录名 "Image Compare" 图像对比滑块，registry item `lightbox`）：两张图片共用一个画框，前图沿分割轴被带不透明手柄的 1pt 细线中轴裁切，可用指针和键盘擦洗。`looks/image-compare.ts` 提供常量、比例解析、钳制、裁切辅助、指针映射、键盘步进、文案与 `imageCompareLook`；`ui/image-compare.tsx` 组合 `View`、`Text`、`Image`、`PanResponder` 信号与 `ToneIcon`。二者均从 `nsh-tone`（及 looks/ui barrel）导出。

## 布局与 token 几何

| 部件 | 取值 |
|---|---|
| 根画框（`testID`） | `View`（`position: relative`、`width: "100%"`、`aspectRatio` 来自 `aspectRatio` 属性默认 `"16 / 10"`，也接受 `"1.6"` 或数字），裁切（`overflow: hidden`），`radii.lg` 16pt 连续圆角，1pt `tone-border`，填充 `tone-bg-recessed`（浅色 `#f4f4f5ff`、深色 `#0f0f10ff`），额外 `style` 最后合并。`disabled` 时 0.45 透明度并忽略按压 / 按键 |
| 后图层 | 占满画框的 `Image`（`width/height 100%`、`objectFit: "cover"`），testID `-after-image`，读屏名 `afterAlt ?? afterLabel ?? "After image"` / `对比后图片` |
| 前图层（`-before-layer`） | 叠在后图之上的全尺寸 `View`，填充 `tone-bg-subtle`，`clipPath: inset(0 <100−p>% 0 0)` 水平（从右侧裁入）或 `inset(0 0 <100−p>% 0)` 垂直（从底部裁入）；内含 `-before-image`（cover，读屏名 `beforeAlt ?? beforeLabel ?? "Before image"` / `对比前图片`） |
| 错误兜底（`-after-error`、`-before-error`） | 某个 `Image` 触发 `onError` 时，替换为居中的 22pt `image-off` 字形（`tone-ink-muted`），`after` 直接覆在画框上，前图在 subtle 填充的前图层内；裁切保持不变 |
| 角标（`-before-label`、`-after-label`） | 给出时显示：13pt/500 `tone-ink` 文本置于 `tone-bg-surface` 纸面胶囊中，1pt `tone-border-strong`（浅色 `#d4d4d8ff`），`radii.sm` 连续圆角，10×2pt 内边距，`boxShadow` 为 `tone-shadow-xs`，距画框左上（前）/ 右上（后）角 12pt（指针轴）或 44pt（触控） |
| 中轴（`-divider`） | `role="adjustable"`，可聚焦（禁用时除外），位于 `left: p%` 且贯穿全高（水平）或 `top: p%` 且贯穿全宽（垂直），`zIndex: 10`，槽宽 / 高 1pt 且可见溢出使手柄可越出。`accessibilityValue { min: 0, max: 100, now: round(p), text: "p%" }`、`accessibilityState.disabled`、`accessibilityActions` increment / decrement；聚焦可见光环（`toneFocusShadow`） |
| 细线（`-hairline`） | 1pt `tone-bg-surface` 线贯穿中轴全长（水平中轴宽 1pt，垂直中轴高 1pt） |
| 手柄（`-handle`、`-handle-glyph`） | 32×32pt 纸面药丸居中于中轴：`radii.md` 连续圆角，1pt `tone-border-strong`，填充 `tone-bg-surface`（浅色 `#ffffffff`、深色 `#171719ff`），`boxShadow` 为 `tone-shadow-md`；14pt `tone-ink` 的 `move-horizontal` 字形在垂直时旋转 90°；拖动时缩放 1.1 |

## 逻辑与行为

- **常量**：`IMAGE_COMPARE_DEFAULT_RATIO = "16 / 10"`、`IMAGE_COMPARE_DEFAULT_VALUE = 50`、`IMAGE_COMPARE_DEFAULT_STEP = 5`、`IMAGE_COMPARE_MIN = 0`、`IMAGE_COMPARE_MAX = 100`、`IMAGE_COMPARE_HANDLE_SIZE = 32`、`IMAGE_COMPARE_HANDLE_ICON_SIZE = 14`、`IMAGE_COMPARE_HANDLE_DRAG_SCALE = 1.1`、`IMAGE_COMPARE_LABEL_OFFSET = 12`、`IMAGE_COMPARE_LABEL_PAD_X = 10`、`IMAGE_COMPARE_LABEL_PAD_Y = 2`、`IMAGE_COMPARE_HAIRLINE_WIDTH = 1`、`IMAGE_COMPARE_ERROR_ICON_SIZE = 22`、`IMAGE_COMPARE_TOUCH_TARGET = 44`。
- **百分比**：`clampImageComparePct(value)` 保留一位小数钳制到 `0..100`；非有限值 → 50。受控 `value` 优先，否则内部信号从 `defaultValue ?? 50` 起步。`commitPosition` 钳制、非受控时更新内部信号并调用 `onValueChange(pct)`。`formatImageCompareValue` 为读屏取整（`"50%"`）。
- **指针**：`imageComparePctFromPoint(x, y, width, height, orientation)` 水平读 `x / width`、垂直读 `y / height`（尺寸为 0 → 50）。画框内按下即提交按下位置；拖动（`PanResponder` grant / move）设置 `dragging`（手柄放大 1.1）并持续提交；松开 / 终止清除 `dragging`。双击把分割复位到 `defaultValue ?? 50`。画框尺寸取自最近一次 `onLayout`。
- **键盘**：聚焦的中轴通过 `imageCompareStepForKey(key, orientation, current, step, shift)` 响应按键：`ArrowLeft`（水平）/ `ArrowUp`（垂直）−step，`ArrowRight` / `ArrowDown` +step（`step` 属性默认 5；Shift 为 1），`Home` → 0，`End` → 100；其余按键与输入法组合忽略。辅助技术的 `increment` / `decrement` 动作按 `step` 步进。
- **方向**：`"horizontal"`（默认）左右分割并裁切前图右侧；`"vertical"` 上下分割并裁切前图底部。角标在两种方向下都固定在物理左上 / 右上角。
- **媒体状态**：每张图状态从 `loading` 开始；`onLoad` → `loaded`，`onError` → `error`。`beforeSrc` / `afterSrc`（字符串或资源 URL）变化时状态重置。
- **文案**：`resolveImageCompareLabels(locale?)` 给出中轴读屏名（"Comparison split position" / `对比分割位置`）与默认图片名（"Before image" / "After image"；`对比前图片` / `对比后图片`），`zh*` 为中文；`locale` 为 `Live` 属性，回退到 NSH `locale()`。

## 无障碍

- 中轴为可聚焦的 `role="adjustable"` 滑块，名称为 `accessibilityLabel` 或本地化默认值，带 `accessibilityValue { min, max, now, text }` 与 increment / decrement `accessibilityActions`（禁用时无）；获得焦点时可用键盘步进。
- 每张图带读屏名（`beforeAlt` / `afterAlt`，否则角标，否则本地化默认）；错误字形仅为装饰。角标为普通文本胶囊。
- NSH 差异：Tone 的 `<div role="slider" tabIndex={0} aria-orientation>` 在 NSH 中改为 `role="adjustable"`（无 `aria-orientation` 属性；方向由取值文案行为体现），HTML `clip-path` 即 NSH 样式 `clipPath`。

## API — `ToneImageCompare`

| 属性 | 类型 | 说明 |
|---|---|---|
| `beforeSrc` / `afterSrc` | `string \| ImageAsset` | 前（左 / 上）与后（右 / 下）图像源 |
| `beforeAlt` / `afterAlt` | `string` | 读屏名（默认 `beforeLabel` / `afterLabel` / 本地化默认） |
| `beforeLabel` / `afterLabel` | `string` | 角标（左上 / 右上） |
| `value` | `number` | 受控分割百分比 `0..100` |
| `defaultValue` | `number = 50` | 非受控初始分割；也是双击复位目标 |
| `onValueChange` | `(percentage: number) => void` | 每次拖动 / 按下 / 键盘变化时触发 |
| `orientation` | `"horizontal" \| "vertical" = "horizontal"` | 分割轴 |
| `step` | `number = 5` | 方向键步进（Shift 为 1） |
| `aspectRatio` | `string \| number = "16 / 10"` | 画框宽高比（`"16 / 10"`、`"1.6"` 或数字） |
| `locale` | `Live<string \| undefined>` | 文案区域（`zh*` 中文）；回退到 NSH `locale()` |
| `accessibilityLabel` | `string` | 中轴读屏名 |
| `disabled` | `boolean = false` | 忽略交互，0.45 透明度 |
| `class` / `className` | `string` | 根画框附加类名 |
| `style` | `Live<ViewStyle>` | 根画框上合并的附加样式 |
| `testID` | `string` | 根 testID；后缀见下 |

### testID 后缀

- `-after-image`、`-after-error`、`-before-layer`、`-before-image`、`-before-error`；
- `-before-label`、`-before-label-text`、`-after-label`、`-after-label-text`；
- `-divider`、`-hairline`、`-handle`、`-handle-glyph`。

## Look 导出与纯函数

`packages/tone/src/looks/image-compare.ts`：

- 类型：`ToneImageCompareOrientation`、`ToneImageCompareLabels`、`ImageCompareLookOptions`。
- 常量：`IMAGE_COMPARE_*`（见上）。
- 函数：`clampImageComparePct(value)`、`parseImageCompareAspectRatio(raw)`、`imageCompareBeforeClip(pct, orientation)`、`imageCompareDividerPosition(pct, orientation)`、`imageComparePctFromPoint(x, y, width, height, orientation)`、`imageCompareStepForKey(key, orientation, current, step, shift)`、`resolveImageCompareLabels(locale?)`、`formatImageCompareValue(pct)`、`imageCompareLook(options)`。
- Look 成员：`axis`、`rootStyle`、`layerStyle`、`imageStyle`、`beforeLayerStyle(pct)`、`beforeImageStyle`、`errorStyle(hasBackground)`、`errorGlyphTint`、`labelStyle(align)`、`labelTextStyle`、`dividerAtStyle(pct)`、`hairlineStyle(pct)`、`handleStyle()`、`handleTint`、`focusVisibleStyle`、`dividerHitSlop`。
- `packages/tone/src/ui/image-compare.tsx` 另导出 `ToneImageCompare`、`ToneImageCompareProps`，别名 `ImageCompare` / `ImageCompareProps` 与默认导出，并再导出上述常量、辅助函数与类型。

## 验证

- 组件测试 `tests/components/image-compare.test.tsx`（3 个 NSH 测试）：基础（常量、比例解析回退、钳制 / 取整、指针映射、各方向裁切串、中轴位置、键盘步进含 Shift 与忽略键、中英文案、look 样式）；浅色渲染（320×200 画框几何与 token、图层、12pt 角标内距与 13pt/500 墨色、50% 中轴语义与 32pt 手柄 / 1pt 细线、禁用透明度与状态、垂直 30% 中轴与旋转字形槽、受控 25% 与 16/9 高度、切中文读屏名、深色 token）；指针（中心按下 50%、右拖到 61.9 / 中轴 62%、左拖钳制到 0%、垂直拖到 25%、前图失败 `image-off` 兜底且后图保留）。
- 截图：`docs/screenshots/image-compare/light.png`、`dark.png`（800×780）；完整画廊 `docs/screenshots/gallery/{light,dark}.png`（1100×43680）。
- 演示：`gallery/src/demos/image-compare.tsx`（"图像对比"：两张落日 / 森林图之间的受控 16/10 对比、水平 / 垂直切换、25 / 50 / 75 预设与读数、垂直对照组与禁用组、状态与最近动作行；前缀 `demo-ic-`），画廊卡片在 `gallery/App.tsx`；`gallery/App.test.tsx` 两个聚焦测试（预设、方向、拖动、禁用；深色 token）。
- 文档：`docs-site/src/content/api/image-compare.{zh,en}.md`。
- 图标：Lucide 子集由 70 扩到 72，新增 `move-horizontal` 与 `image-off`（lucide-static 1.96.0，`theme/icons/lucide/`），重建 `packages/tone/src/generated/lucide-icons.ts`；`tests/icons.test.ts`、`tests/icons-check/App.test.tsx`、`tests/package-check/App.test.tsx` 图标计数 70 → 72。
