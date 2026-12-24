---
title: Brand Mark 品牌标识
description: ToneMark + ToneSealDot — Tone UI 品牌屋徽标（Monolith T / 分体丁字），基于 NSH Canvas 路径（Path2D + roundRect 填充）与 looks/mark.ts markLook / sealDotLook：surface（墨色 T + accent 角帽）与 mono（反相 squircle 容器）双变体、默认 28pt 且 size/style 实时响应、无标题装饰或 image 角色标题；ToneSealDot 七种语义状态色（danger 别名 destructive）、sm 6 / md 8 / lg 10（或数值）、减少动效时关闭 ping 脉冲、2pt 表面镂空环 box-shadow、独立状态标签 role status。
order: 62
group: core
---

# Brand Mark 品牌标识

`ToneMark` 是 Tone 的品牌屋徽标——"Monolith T / 分体丁字"：建筑感瑞士
T 字形，居中竖干加右侧分离的 accent 角帽；`ToneSealDot` 是对应的语义
状态/强调指示点（neutral、accent、info、success、warning、
destructive/danger、ai）。Tone 以 SVG + Tailwind 尺寸 + CSS
`animate-ping` 实现；NSH 版位于 `ui/mark.tsx` + `looks/mark.ts`：
`ToneMark` 在 NSH `Canvas` 上用 `Path2D` 与 `roundRect` 填充绘制同样的
两组几何，提供 `surface`（纸面墨色 T + accent 角帽）与 `mono`（反相
squircle 容器 + `ink-on-primary` T 与角帽）两种变体；`ToneSealDot` 由
普通 `View` 对（圆点 + 可选绝对定位脉冲环）组成，颜色全部来自
`tone-*` token。两者实时跟随 `setColorScheme` / `ToneThemeScope`，无
颜色字面量。

```tsx
import { View } from "nsh";
import { ToneMark, ToneSealDot } from "nsh-tone";

function BrandBar() {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <ToneMark variant="surface" size={28} />
      <ToneMark variant="mono" size={36} title="Tone" />
      <ToneSealDot tone="success" size="md" pulse label="System healthy" />
      <ToneSealDot tone="destructive" size="lg" ring />
    </View>
  );
}
```

## API — ToneMark

`ToneMark`（别名 `Mark`、`MarkProps`；同时是默认导出）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `Live<"surface" \| "mono" \| undefined>` | `"surface"` | `surface` 直接在纸面绘制墨色 T 体加分离的 accent 角帽；`mono` 绘制反相 squircle 容器（`tone-primary`），T 体与角帽为 `tone-ink-on-primary` |
| `size` | `Live<number \| undefined>` | `28` | 方形边长（pt，对应 Tone 默认 `h-7 w-7`）；非正数/非有限数回退 28 |
| `title` | `string \| null` | — | 徽标独立出现、旁边无品牌文字时的无障碍标签；暴露 `role="image"` 与该标签。不传则为装饰（无角色、空名称） |
| `accessibilityLabel` | `string \| null` | — | `title` 别名 |
| `class` / `className` | `string` | — | 根 Canvas 类名（`mark.tsx` 中 `className` 优先；Tone 的 `className` 映射到这里） |
| `style` | `Live<ViewStyle \| undefined>` | — | 最后合并到根 Canvas：可覆盖宽高（绘制按实际 Canvas 尺寸缩放并在短边居中） |
| `testID` | `string` | — | 根 Canvas testID |

## API — ToneSealDot

`ToneSealDot`：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `tone` | `Live<ToneSealDotTone \| undefined>` | `"accent"` | 语义状态色：`neutral`、`accent`、`info`、`success`、`warning`、`destructive`、`danger`（`destructive` 别名）或 `ai` |
| `size` | `Live<ToneSealDotSize \| number \| undefined>` | `"sm"` | `sm` 6、`md` 8、`lg` 10，或正数直径（圆角 = 直径 ÷ 2） |
| `pulse` | `Live<boolean \| undefined>` | `false` | 圆点后的实时状态脉冲环：同尺寸绝对定位副本、55% 透明、`animate-ping`；`reduceMotion()` 时关闭（display none） |
| `ring` | `Live<boolean \| undefined>` | `false` | 表面镂空环，便于叠在头像/缩略图上：`2pt` 扩展的 `box-shadow`，颜色 `tone-bg-surface`（浅色 `#ffffff`、深色 `#171719`） |
| `label` | `string \| null` | — | 独立出现时的无障碍状态标签：暴露 `role="status"` 与该标签；不传则为装饰（无角色、空名称） |
| `accessibilityLabel` | `string \| null` | — | `label` 别名 |
| `class` / `className` | `string` | — | 根 View 类名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 最后合并到根 View（定位/对齐）；圆点保持自身直径 |
| `testID` | `string` | — | 根 View testID；子部件为 `${testID}-pulse` 与 `${testID}-dot` |

Look / 辅助导出（`looks/mark.ts`，同时从根入口导出）：

- `MARK_DEFAULT_SIZE`（`28`）、`MARK_VIEWBOX`（`32`）、
  `MARK_T_BODY_PATH`（32 单位 viewBox 中的 Tone T 体路径）与
  `MARK_SQUIRCLE_PATH`（Tone 30 × 30 squircle 路径）。
- `SEAL_DOT_SIZE_PX`（`{ sm: 6, md: 8, lg: 10 }`）、
  `SEAL_DOT_TONE_TOKEN`（`neutral → tone-ink-muted`、`accent → tone-accent`、
  `info → tone-info`、`success → tone-success`、`warning → tone-warning`、
  `destructive → tone-danger`、`ai → tone-ai`）、`SEAL_RING_WIDTH`（`2`）。
- `resolveMarkSize(size)`、`resolveSealDotSize(size)`、
  `resolveSealDotTone(tone)`（`danger → destructive`，未知 → `neutral`）。
- `markLook({ variant?, size?, style? })` → `{ variant, size, rootStyle,
  surfaceInk, surfaceAccent, monoShell, monoInk, monoAccent }`；
  `rootStyle` 为 `{ width, height, flexShrink: 0, ...style }`；填充来自
  `toneColor("tone-ink")`、`toneColor("tone-accent")`、
  `toneColor("tone-primary")` 与 `toneColor("tone-ink-on-primary")`
  （mono 两处填充相同）。
- `sealDotLook({ tone?, size?, pulse?, ring?, style? })` → `{ diameter,
  tint, pulseEnabled, rootStyle, dotStyle, pulseStyle }`；`pulseStyle` 是
  同尺寸绝对定位圆、55% 透明；`ring` 为真时 `dotStyle` 增加
  `boxShadow: "0 0 0 2px <tone-bg-surface>"`。
- 类型 `ToneMarkVariant`、`ToneSealDotTone`、`ToneSealDotSize`、
  `MarkLookOptions`、`SealDotLookOptions`。

### 几何与绘制

`ToneMark` 将 `Canvas` 设为 `size × size`，把 32 单位 viewBox 映射进去
（`scale(side / 32)`）；若 `style` 覆盖宽高，则按实际尺寸缩放并在短边
居中：

- **surface**：用 `tone-ink` 填充 `MARK_T_BODY_PATH`，再用
  `tone-accent` 填充 `roundRect(21.5, 6, 6.5, 6, 1.5)`。
- **mono**：先平移 `(1, 1)` 并用 `tone-primary` 填充
  `MARK_SQUIRCLE_PATH`；恢复后平移 `(3.84, 3.84)`、缩放 `0.76`，用
  `tone-ink-on-primary` 填充 T 体与 accent 圆角块（两处同色反相墨）。

默认主题下 look 取值：浅色 surface 墨色/accent `#09090bff`、mono 外壳
`#09090bff`、mono 填充 `#ffffffff`；深色 surface 墨色/accent 与 mono 外壳
`#fafafaff`、mono 填充 `#0a0a0bff`。

## 行为与实测

- **尺寸与无障碍**：默认 28×28，`size={40}` → 40×40，mono 28×28 /
  48×48；`style={{ width: 52, height: 52 }}` 将 `size={24}` 覆盖为
  52×52。无标题徽标无角色、名称为空；`title="Tone brand"` 暴露
  `role="image"` 与标签 `Tone brand`，`variant="mono" title="Tone mono"`
  同理。
- **实时更新**：`variant={variant()} size={size()}` 驱动重绘；按下演示
  切换（surface → mono、28 → 44）后布局更新为 44×44，状态行变为
  `mono 44`，再切为 `surface 44`。
- **Seal 状态色（浅色 → 深色）**：neutral `#505056ff` → `#b4b4baff`、
  accent `#09090bff` → `#fafafaff`、info `#2563a8ff` → `#1273c4ff`、
  success `#1a7e64ff` → `#237f66ff`、warning `#b87700ff` → `#ffc53dff`、
  destructive/danger `#ce2d32ff` → `#cb3c41ff`、ai `#5b5bd6ff` →
  `#6262d5ff`。
- **尺寸与圆角**：sm 6×6（圆角 3）、md 8×8（4）、lg 10×10（5）；数值
  `size={14}` 得 14×14、圆角 7。
- **脉冲**：开启 `pulse` 且未减少动效时，脉冲 View 与圆点同原点重叠
  （md 为 8×8），背景取状态色（success 为 `#1a7e64ff`）、55% 透明，
  使用 `animate-ping` 动画。`reducedMotion: true` 时脉冲 View 为
  display `none`（无布局、无样式），圆点不受影响。
- **镂空环**：destructive lg 圆点开启 `ring` 后增加一条 2pt 扩展、非内嵌
  的 `tone-bg-surface` 阴影——浅色 `#ffffffff`、深色 `#171719ff`；圆点
  仍为 10×10，颜色 `#ce2d32ff` / `#cb3c41ff`。
- **独立标签**：`label="Degraded"` 与 `accessibilityLabel="Syncing"`
  暴露 `role="status"` 与该名称；未标注圆点无角色、名称为空。

## 与 Tone 的差异

- **渲染**：Tone 输出带 `viewBox="0 0 32 32"` 的 SVG `<path>` / `<rect>`；
  NSH 在 `Canvas` 上用 `Path2D` 绘制 T 体与 squircle，用 `roundRect`
  绘制 accent 角帽。没有 SVG DOM、`data-slot`/`data-variant` 属性，也
  没有 SVG ref 转发。
- **尺寸**：Tone 通过 Tailwind 类（默认 `h-7 w-7`）控制；NSH 版本接受
  显式 `size` 数值（默认 28），同时最后合并 `style`，调用方仍可覆盖
  宽高。
- **无障碍**：`title` 映射为 `role="image"` + `accessibilityLabel`
  （无 SVG `<title>` 节点）；未标注的徽标与圆点标记
  `accessible={false}` 而非 `aria-hidden`；`ToneSealDot` 的 `label`
  映射为 `role="status"` + 标签。
- **mono 变换**：squircle 平移 `(1, 1)` 与字形平移
  `(3.84, 3.84) scale(0.76)` 使用 Canvas 变换，而非 SVG `<g>` 上的
  `transform` 属性。
- **脉冲**：`animate-ping` 运行在原生 View 类上，配合 55% 透明的同尺寸
  绝对定位副本；`motion-reduce:` Tailwind 变体改为 `reduceMotion()` 检查
  并设 display `none`，暂停/恢复跟随 NSH 原生动画宿主。
- **镂空环**：`ring-2` 工具类改为由 `SEAL_RING_WIDTH` 计算的
  `tone-bg-surface` 2pt 扩展 `box-shadow`，环仅视觉存在，不改变圆点布局
  盒。
- **额外 API**：数值圆点尺寸、`accessibilityLabel` 别名、
  `class` / `className`、`style` 与 `testID` 子部件为 NSH 补充；
  `danger` 保持 `destructive` 别名以对齐 Tone，未知颜色回退 `neutral`。
