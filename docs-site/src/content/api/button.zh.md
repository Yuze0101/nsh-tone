---
title: Button 按钮
description: ToneButton — Tone UI 按钮在 nsh/base Button 上的 NSH 原生实现：6 种变体、8 档尺寸、图标、加载/选中/禁用态与无障碍语义。
order: 1
group: core
---

# Button 按钮

`ToneButton` 是 Tone UI 按钮（`ToneButton`）的 NSH 重建：行为全部来自 `nsh/base` 的
`Button`（按压、键盘激活、禁用、选中、busy、button 角色、hit slop），外观来自
`packages/tone/src/looks/button.ts` 的 `buttonLook` / `buttonLabel` / `buttonGlyph`。
所有颜色取 `tone-*` 主题 token 与 `finishes.ts` 的 bevel 阴影，禁止颜色字面量
（`tests/look-guard.test.ts` 强制）。

## 用法

```tsx
import { ToneButton } from "nsh-tone";

<ToneButton label="保存" variant="primary" onPress={() => save()} />
<ToneButton label="取消" variant="secondary" size="sm" />
<ToneButton label="新建" variant="accent" icon="plus" />
<ToneButton label="删除" variant="destructive" />
<ToneButton variant="ghost" size="icon" icon="search" accessibilityLabel="搜索" />
<ToneButton label="保存中" loading />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | — | 可见标签；纯图标按钮用 `accessibilityLabel` |
| `children` | `JSX.Element` | — | 自定义内容，替换默认标签行 |
| `variant` | `"primary" \| "accent" \| "secondary" \| "ghost" \| "destructive" \| "link"` | `"primary"` | 语义变体 |
| `size` | `"xs" \| "sm" \| "md" \| "lg" \| "icon" \| "icon-xs" \| "icon-sm" \| "icon-lg"` | `"md"` | 尺寸档（桌面/触摸两套高度） |
| `icon` | `ToneIconName` | — | 前置 Lucide 子集图标 |
| `trailingIcon` | `ToneIconName` | — | 后置图标（loading 时隐藏） |
| `loading` / `busy` | `boolean`（可为实时 getter） | `false` | 加载中：显示旋转指示器、拒绝按压、`aria-busy`，不变暗 |
| `disabled` | `boolean` | `false` | 禁用：不响应按压，45% 透明度，读屏报 disabled |
| `selected` | `boolean` | `false` | 选中/当前态：读屏报 selected，填充取选中 shade |
| `fullWidth` | `boolean` | `false` | `alignSelf: stretch` 撑满行宽 |
| `accessibilityLabel` | `string \| null` | `label` | 读屏名称（图标按钮必填） |
| `accessibilityHint` | `string \| null` | — | 读屏提示 |
| `style` | `ViewStyle`（实时） | — | 追加样式（外边距、flex、宽度） |
| `class` | `string` | — | 追加 Tailwind 类（look 的类在前） |
| `testID` | `string` | — | 测试标识 |
| `onPress` / `onPressDown` / `onPressUp` | `() => void` | — | 按压回调（来自 `nsh/base` `Button`） |

## 变体与 Token

| variant | 静止填色 | 文字色 | 悬停 / 按下 |
|---|---|---|---|
| `primary` | `tone-primary` + `tone-bevel-primary` | `tone-ink-on-primary` | `tone-primary-hover` → `tone-primary-active` + `tone-bevel-pressed`，scale 0.98 |
| `accent` | `tone-accent-solid` + `tone-bevel-solid` | `tone-ink-on-accent` | `tone-accent-solid-hover` → `tone-accent-active` |
| `secondary` | `tone-bg-surface` 1px `tone-border-strong` + `shadow-xs` | `tone-ink` | `tone-bg-hover` → `tone-bg-active` |
| `ghost` | 透明 | `tone-ink-secondary` | `tone-bg-hover` → ink 8.5% |
| `destructive` | `tone-danger-solid` + `tone-bevel-solid` | `tone-ink-on-danger` | `tone-danger-solid-hover` |
| `link` | 透明 | `tone-accent-ink` | 无填充（文本动作） |

- **尺寸**：桌面指针 `xs/sm = control-h-sm − 4 (28pt)`、`md = control-h-md − 4 (32pt)`、
  `lg = control-h-lg − 4 (38pt)`；触摸屏（iOS/Android）取 `control-h-*` 全高
  （32 / 36 / 42pt）。字号 `sm 13 / md 14 / lg 15`，圆角 `sm 档 / md 档`（随 `ToneThemeScope`
  密度、圆角、字号轴实时变化）。触摸下 `hitSlop` 补足 44pt 目标。
- **按压**：按压缩放 0.98，`tone-dur-micro`（110ms）`out` 曲线；`reduceMotion()` 或
  `ToneThemeScope motion="reduced|instant"` 时降级。
- **焦点**：键盘 focus-visible 使用 `toneFocusShadow()` 双环（2pt bg + 4pt accent + 6pt 18–22% halo）。
- **加载**：spinner 为 `token` 着色的圆环，`reduceMotion()` 时停止旋转；标签保持可读，
  按压被拒绝且不降透明度。

## 无障碍

- 角色恒为 `button`（由 `nsh/base` `Button` 提供）；`label` 自动作为 `accessibilityLabel`。
- `disabled` 与 `loading`/`busy` 均拒绝按压；`loading` 同时上报 `busy` 与 disabled 状态。
- `selected` 上报 selected；图标按钮必须提供 `accessibilityLabel`。
- 键盘：Tab 聚焦，Space/Return 激活（`nsh/base` 行为）。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（扫描 `packages/tone/src/ui`）。
- 组件行为/样式：`tests/components/button.test.tsx`（4 个 NSH 测试：6 变体的 light 色值、
  尺寸阶梯（触摸 32/36/42 与桌面 28/32/38）、图标按钮布局、按压计数、禁用/加载/选中语义、
  accessibility 树、明暗切换后的 token 跟随）。
- 截图：`docs/screenshots/button/light.png`、`dark.png`（`node scripts/screenshot.ts --target web`，
  760×480 真实 web 运行时渲染）。
- 演示：`gallery/src/demos/button.tsx`，在 gallery 的 Buttons 区段呈现。
