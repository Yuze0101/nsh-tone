---
title: Aspect Ratio 宽高比容器
description: ToneAspectRatio — Tone UI 宽高比容器，基于 NSH View 原生 aspectRatio 与 looks/aspect-ratio.ts aspectRatioLook：全宽可收缩（minWidth 0）相对定位裁剪框、ratio 默认 16/9（非法值安全回退 16/9）、rounded 圆角梯度（none/sm/md/lg/xl 走主题 radii）、overflow hidden 裁剪与绝对子项锚定、style 最后合并（可覆盖比例/边框/背景/内边距）、aspectRatioFitStyle 媒体填充辅助、ToneThemeScope 半径轴响应。
order: 59
group: core
---

# Aspect Ratio 宽高比容器

`ToneAspectRatio` 是 Tone 的响应式固定宽高比画框：按 `ratio`（宽 ÷ 高）
撑出媒体或表面区域。Tone 在 Web 上用 CSS `aspect-ratio`；NSH 原生布局
已支持 `aspectRatio`，因此本组件用 `View` + `looks/aspect-ratio.ts` 的
`aspectRatioLook` 实现：全宽（`width: 100%`）、可收缩（`minWidth: 0`）、
相对定位（`position: relative`）、裁剪溢出（`overflow: hidden`），并按
`rounded` 应用主题半径梯度；`style` 最后合并，可叠加边框、背景、内边距
甚至覆盖比例。颜色不涉及字面量，全部来自调用方 `style` 的 `tone-*`
token；圆角走 `ToneMetrics.radii`，随 `ToneThemeScope` 半径轴与
`ToneThemeController` 实时切换。

```tsx
import { Text, View } from "nsh";
import { ToneAspectRatio } from "nsh-tone";

<ToneAspectRatio
  ratio={16 / 9}
  rounded="lg"
  style={{ borderWidth: 1, borderColor: String(token("tone-border")) }}
>
  <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
    <Text>16 : 9</Text>
  </View>
</ToneAspectRatio>
```

## API

`ToneAspectRatio`（别名 `AspectRatio`，`AspectRatioProps` 为
`ToneAspectRatioProps` 别名，同时默认导出）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `ratio` | `Live<number \| undefined>` | `16 / 9` | 宽 ÷ 高（如 `16 / 9`、`4 / 3`、`1`、`21 / 9`）；有限且大于 0 才生效，否则回退 `16 / 9`；传响应式 getter 可动态切换（如 `ratio={ratio()}`） |
| `rounded` | `Live<"none" \| "sm" \| "md" \| "lg" \| "xl" \| undefined>` | `"none"` | 圆角梯度，映射主题 `radii`：sm 6、md 10、lg 16、xl 22（默认主题）；`none` 不设圆角 |
| `fit` | `Live<"cover" \| "contain" \| undefined>` | — | Tone API 兼容保留；NSH 没有 CSS 后代选择器，不会自动改写子元素样式。请把 `aspectRatioFitStyle(fit)` 传给直接子级 `Image`/`Video` 的 `style`（见下） |
| `children` | `JSX.Element` | — | 画框内容；普通流式子项可用 `flex: 1` 铺满，绝对定位子项以画框为包含块并被裁剪 |
| `class` / `className` | `string` | — | 追加到根 View 的类名（`class` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 最后合并到 look 之上：可加边框/背景/外边距/宽度，也可覆盖 `aspectRatio`、`borderRadius`、`padding` |
| `testID` | `string` | — | 根 View 测试 ID |
| `accessibilityLabel` | `string \| null` | — | 根 View 无障碍标签 |

Look / 辅助导出（`looks/aspect-ratio.ts`，根入口同时导出）：

- `aspectRatioLook({ ratio?, rounded?, style? })` → `{ rootStyle }`：
  `position: "relative"`、`width: "100%"`、`minWidth: 0`、
  `overflow: "hidden"`、`aspectRatio: safeAspectRatio(ratio)`，按
  `rounded` 加 `borderRadius`，最后展开 `style`。
- `safeAspectRatio(ratio)` 与 `DEFAULT_ASPECT_RATIO`（`16 / 9`）：
  非数字 / `NaN` / `Infinity` / `<= 0` 回退 16/9。
- `aspectRatioFitStyle(fit)`：返回 `ImageStyle`：
  `{ width: "100%", height: "100%", objectFit: fit === "contain" ? "contain" : "cover" }`
  （从根 `nsh-tone` 导入）。
- 类型 `ToneAspectRatioRounded`、`ToneAspectRatioFit`、`AspectRatioLookOptions`。

### `fit` 与媒体子项

Tone 的 `fit` 会通过 `[&>img]` / `[&>video]` 选择器给直接图片/视频子项
加 `h-full w-full object-cover`（或 `object-contain`）。NSH 子元素是原生
视图对象，父级无法读取或改写其 props，因此不提供后代选择器；等价写法是
在直接媒体子项的 `style` 上传入 `aspectRatioFitStyle(fit)`：

```tsx
import { Image } from "nsh";
import { ToneAspectRatio, aspectRatioFitStyle } from "nsh-tone";

<ToneAspectRatio ratio={4 / 3} rounded="md" fit="contain">
  <Image src={cover} style={aspectRatioFitStyle("contain")} />
</ToneAspectRatio>
```

`fit` 属性本身保留用于 Tone API 形态兼容与未来转发，不会单独改变子项
样式；实际填充由 `aspectRatioFitStyle` 返回的 `width/height/objectFit`
完成（`cover` 铺满裁剪、`contain` 完整显示留白）。

## 行为与实测

- **宽高计算**：父容器宽 320 时，默认 No ratio → 320×180（16/9）；
  `ratio={4/3}` → 320×240；`ratio={1}` → 320×320；`ratio={21/9}` →
  320×137（NSH 布局取整）；非法值 `0`、`-2`、`NaN` 均回退 320×180。
  320 宽父容器内 `minWidth: 0` 生效：画框内 400×400 子视图不会撑大
  画框，仍为 320×180，且子视图 `clipped: true`。
- **相对定位与裁剪**：画框内 `position: "absolute", left: 12, top: 8`
  的 40×30 子视图落在画框原点偏移 (12, 8)（有 1pt 边框时为 (13, 9)），
  超出的 400×400 子视图被 `overflow: hidden` 裁剪。
- **圆角梯度**：默认主题下 `rounded="sm"` → `[6,6,6,6]`、`md` →
  `[10,10,10,10]`、`lg` → `[16,16,16,16]`、`xl` → `[22,22,22,22]`；
  `rounded="none"` 不产生 `cornerRadii`。圆角读当前 `ToneMetrics.radii`，
  因此 `ToneThemeScope` 半径轴变化会实时更新。
- **`style` 覆盖**：`ratio={1}` + `style={{ aspectRatio: 2, borderRadius: 4, padding: 6 }}`
  在 320 宽父级下得到 320×160、圆角 `[4,4,4,4]`，内边距 6 使 `flex: 1`
  子项为 308×148；`style={{ aspectRatio: 4 }}` 覆盖 `ratio={2}` → 80 高。
  外边框/背景/宽度（如 `width: 420` 居中）同样由 `style` 提供。
- **动态响应**：`ratio={ratio()}` 与 `rounded={rounded()}` 的 getter 变化时
  （如按下按钮切到 1、xl、再回 16/9、none），画框尺寸与 `cornerRadii`
  立即更新（实测 180→320→180 高）。`accessibilityLabel` 直接透传到根
  View 的无障碍标签。

## 与 Tone 的差异

- **实现机制**：Tone 编译 CSS `aspect-ratio: "<ratio>"`；NSH 直接把数值
  交给原生布局 `aspectRatio`，整数像素取整（例如 320÷21/9 → 137，带 1pt
  边框的 420 宽 16/9 → 237）。
- **`fit` 传递**：无 DOM 后代选择器，无法从父级给直接 `img`/`video`
  子项加 `object-cover`/`object-contain` 与满宽高；`fit` 属性仅保留 API
  形态，使用 `aspectRatioFitStyle(fit)` 应用到 NSH `Image`/`Video` 子项
  `style`。
- **无 DOM 包装**：不输出 `<div data-slot="aspect-ratio">`，不做
  `HTMLAttributes` 全量透传（仅 `class`/`className`/`style`/`testID`/
  `accessibilityLabel`）；不支持 `ref` 转发（NSH 函数组件无 React ref）。
- **圆角与主题**：圆角直接使用 `ToneMetrics.radii`（随
  `ToneThemeScope` / 半径轴变化），等价于 Tone 的 `--tone-radius-*` 变量；
  `style` 中的 `borderRadius` 可覆盖。`rounded` 不使用 superellipse
  曲线，保持圆形圆角。
