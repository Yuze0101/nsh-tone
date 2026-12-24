---
title: Checkbox 复选框
description: ToneCheckbox — Tone UI 复选框在 nsh/base Checkbox 上的实现：accent 填充 + 哑光 bevel、check/dash 标记、受控/非受控/indeterminate、label/description、invalid、sm/md/lg 尺寸与无障碍语义。
order: 4
group: core
---

# Checkbox 复选框

`ToneCheckbox` 把 `nsh/base` `Checkbox`（按压、键盘激活、disabled、checkbox 角色与
checked/mixed 状态）包装为 Tone 的选择框：选中/半选填充 `tone-accent-solid` + 1px 同色边 +
`tone-bevel-solid` 哑光阴影，未选为 `tone-bg-surface` + `tone-border-control` + `inputTrough`；
invalid 选中/未选均使用 `tone-danger-solid` 边/填充。标记为内置图标集的 `check`（粗细 2.4）
或 indeterminate 的横线。尺寸 sm/md/lg = 14/16/20pt（圆角取 `radius-sm` 与 `size/3` 较小值）。

## 用法

```tsx
import { signal } from "nsh";
import { ToneCheckbox } from "nsh-tone";

const on = signal(true);
<ToneCheckbox
  label="通知"
  description="邮件与推送"
  checked={on()}
  onChange={(e) => on.set(e.checked)}
/>
<ToneCheckbox label="全选" checked={mixed() ? "indeterminate" : all()} onChange={(e) => all.set(e.checked)} />
<ToneCheckbox label="自动保存" defaultChecked={false} />
<ToneCheckbox label="同意条款" required invalid description="必须同意才能继续" checked={false} />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` | `boolean \| "indeterminate"` | — | 受控值；`"indeterminate"` 为混合态（读屏报 mixed，按压请求 `true`） |
| `defaultChecked` | `boolean \| "indeterminate"` | `false` | 非受控初值（未传 `checked` 时生效，内部 signal 维护） |
| `onChange` | `(e: { checked: boolean }) => void` | — | 与 `nsh/base` 相同的事件形态：按压请求的下一个布尔值 |
| `onCheckedChange` | `(checked: boolean) => void` | — | 便捷形式，直接给出布尔值 |
| `label` | `string` | — | 盒子右侧标签（`choiceLabelStyle`，13pt，ink） |
| `description` | `string` | — | 标签下方说明（12pt muted） |
| `children` | `JSX.Element` | — | 自定义标签内容（替换 label/description） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 盒子 14 / 16 / 20pt |
| `disabled` | `boolean` | `false` | 禁用：root 45% 不透明度，不可按压，读屏 disabled |
| `invalid` | `boolean` | `false` | 无效：danger 边/填充，`accessibilityState.invalid` |
| `required` | `boolean` | `false` | 标签追加 `*` |
| `accessibilityLabel` | `string \| null` | `label` | 读屏名称（无标签盒子必填） |
| `accessibilityHint` | `string \| null` | — | 读屏提示 |
| `testID` | `string` | — | 根节点标识 |
| `style` / `class` | 样式 | — | 追加在根行样式/类之后 |
| `hitSlop` | `CheckboxProps["hitSlop"]` | 无标签且触摸时 14pt 四周 | 扩展按压区域 |

## 状态与 Token

| 状态 | 盒子 |
|---|---|
| 未选 | 背景 `tone-bg-surface`，边 `tone-border-control`，`inputTrough` 阴影 |
| 选中 | 背景/边 `tone-accent-solid`，`bevel-solid` 阴影，标记 `tone-ink-on-accent` |
| 半选 (`indeterminate`) | 同选中填充，横线标记（sm 6 / md 8 / lg 10pt 宽、2pt 高、圆角） |
| 无效 | 边/填充 `tone-danger-solid`，标记 `tone-ink-on-danger`；未选边 danger |
| 禁用 | 根行 `opacity: 0.45`（含盒子与文字） |
| 按压 | 盒子 `scale: 0.97`（遵循 motion 轴）；过渡 `background-color, border-color, box-shadow, transform` |
| 焦点 | 根行 `focusVisibleStyle` 使用双环 `toneFocusShadow()` |

- 根行：`flex-direction: row`，gap 10pt；无 description 时垂直居中，有 description 时顶部对齐；
  触摸屏（非桌面）`minHeight: 44pt`；桌面紧凑无最小高度。
- 标签颜色：默认 `tone-ink`；禁用 `tone-ink-disabled`；说明 `tone-ink-muted`。
- **布局/主题响应**：所有样式通过 getter/实时表达式读取 token，主题切换（画布/强调色/深浅色）
  与 `ToneThemeScope` 轴立即生效。

## 无障碍

- 由 `nsh/base` `Checkbox` 提供 `checkbox` 角色、Space/Return 激活、焦点与键盘；
  `checked` / `indeterminate` 自动映射为读屏的 checked / mixed。
- `accessibilityLabel` 默认取 `label`；`description` 写入 `accessibilityDescription`；
  `invalid` 写入 `accessibilityState.invalid`；`disabled` 由基座上报。
- 无标签的独立盒子在触摸屏补 14pt 四周 `hitSlop` 达到 44pt 目标；有标签时整行即目标。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（扫描 `src/ui` / `src/looks`）。
- 组件测试：`tests/components/checkbox.test.tsx`（3 个 NSH 测试）：
  - light 下文字/说明/禁用颜色、读屏角色/checked（true/mixed/false）/disabled/description/label、
    look 预览的 accent 填充 `#09090bff`、invalid `#ce2d32ff`、未选 `#ffffffff` + 边 `#8c8c91ff`、
    sm/md/lg 盒子 14/16/20pt、触摸行 ≥44pt；
  - 交互：受控 true→false→true、混合态按压后转 `true`、非受控按压切换并回调 `onCheckedChange`、
    禁用按压报 `ERR_NSH_TEST_DISABLED`；
  - 明暗切换：accent `#fafafaff`、invalid `#c6292eff`、未选 `#171719ff` 边 `#6d6d73ff`、
    标签/说明颜色随主题更新。
- 截图：`docs/screenshots/checkbox/light.png`、`dark.png`（760×420，`node scripts/screenshot.ts --target web`）。
- 演示：`gallery/src/demos/checkbox.tsx`（gallery Selection 区段）。
