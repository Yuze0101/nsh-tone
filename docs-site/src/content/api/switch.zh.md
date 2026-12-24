---
title: Switch 开关
description: ToneSwitch — Tone UI 开关在 nsh/base Switch 上的实现：40×22（sm 34×18 / lg 48×26）轨道、2pt 内缩、弹簧拨钮行程、accent/primary 色调、label start/end、受控/非受控、invalid/disabled 与无障碍语义。
order: 6
group: core
---

# Switch 开关

`ToneSwitch` 把 `nsh/base` `Switch`（按压、键盘激活、disabled、switch 角色与 checked 状态）包装为
Tone 开关：轨道与拨钮由 `switchLook` 生成——三档尺寸（sm 34×18、md 40×22、lg 48×26）、
2pt 轨道内边距、圆角胶囊轨道、`inputTrough` 内凹阴影、未选轨道 `tone-switch-track`、选中轨道
`tone-control-accent`（accent 色调）或 `tone-primary`（primary 色调）；拨钮 14/18/22pt 圆形、
未选 `tone-neutral-0`、选中 `tone-switch-thumb-checked`（primary 色调为 `tone-ink-on-primary`）、
`shadow-xs` 阴影、位置平移 16/18/22pt（`tone-dur-press-out` 230ms 过渡）。可选标签/说明使整行
成为按压目标；触摸状态下独立开关通过 `hitSlop` 补足 44pt。

## 用法

```tsx
import { signal } from "nsh";
import { ToneSwitch } from "nsh-tone";

const on = signal(true);
<ToneSwitch
  label="通知"
  description="邮件与推送"
  checked={on()}
  onChange={(e) => on.set(e.checked)}
/>
<ToneSwitch label="自动保存" defaultChecked={false} onCheckedChange={(v) => save.set(v)} />
<ToneSwitch label="主色" tone="primary" checked={on()} />
<ToneSwitch label="标签在前" labelPosition="start" size="sm" checked={on()} />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` / `defaultChecked` | `boolean` | `false` | 受控 / 非受控开关状态（非受控由内部 signal 维护） |
| `onChange` | `(e: { checked: boolean }) => void` | — | 与 `nsh/base` `Switch` 相同的事件 |
| `onCheckedChange` | `(checked: boolean) => void` | — | 便捷布尔回调 |
| `label` / `description` | `string` | — | 轨道旁标签（13pt ink）与说明（12pt muted）；整行可按压 |
| `children` | `JSX.Element` | — | 自定义标签内容（替换 label/description） |
| `tone` | `"accent" \| "primary"` | `"accent"` | 开启时轨道色：`tone-control-accent`（随强调色 preset）或 `tone-primary`；primary 拨钮为 `tone-ink-on-primary` |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 轨道 34×18 / 40×22 / 48×26，拨钮 14/18/22，行程 16/18/22 |
| `labelPosition` | `"end" \| "start"` | `"end"` | 标签在轨道后（默认）或前（`row-reverse`，整行仍为按压区） |
| `disabled` | `boolean` | `false` | 禁用：根 45% 不透明度，不可按压，读屏 disabled |
| `invalid` | `boolean` | `false` | 无效：传给基座 `Switch`，读屏 invalid |
| `required` | `boolean` | `false` | 标签追加 `*` |
| `accessibilityLabel` | `string \| null` | `label` | 读屏名称（无标签开关必填） |
| `accessibilityHint` | `string \| null` | — | 读屏提示；`description` 写入 `accessibilityDescription` |
| `testID` | `string` | — | 根标识 |
| `style` / `class` | 样式 | — | 追加在根行样式/类之后 |
| `hitSlop` | `SwitchProps["hitSlop"]` | 无标签触摸时 `(44 − 轨道高)/2` | 扩展按压区域 |

## 状态与 Token

| 状态 | 轨道 / 拨钮 |
|---|---|
| 关闭 | 轨道 `tone-switch-track`（light `#89898e` / dark `#707076`）+ `inputTrough`；拨钮 `tone-neutral-0` + `shadow-xs` |
| 开启（accent） | 轨道 `tone-control-accent`（默认 obsidian light `#09090b` / dark `#fafafa`；随强调色 preset 变化）+ `inputTrough`；拨钮 `tone-switch-thumb-checked`（light `#ffffff` / dark `#0a0a0b`） |
| 开启（primary） | 轨道 `tone-primary`；拨钮 `tone-ink-on-primary` |
| 禁用 | 根 `opacity: 0.45`，不可按压，读屏 disabled |
| 焦点 | 根 `focusVisibleStyle` 双环 `toneFocusShadow()` |
| 动效 | 轨道 `background-color/box-shadow` 160ms；拨钮 `transform/background-color/box-shadow` 230ms（遵循 `ToneThemeScope` motion 轴，instant 时即时） |

- 根行 `flex-direction: row`（`labelPosition="start"` 为 `row-reverse`），gap 10pt；
  有说明时顶部对齐；带标签行的触摸最小高度 44pt。
- 触摸拨钮按压放大（Tone CSS 的 `scale(1.18, 1.08)` 水滴反馈）与拖拽切换（Tone Web 的 pointer 手势）
  留待后续增强，当前以基座按压 + 弹簧行程呈现（记入组件 notes/backlog）。

## 无障碍

- `nsh/base` `Switch` 提供 `switch` 角色、Space/Return 切换、焦点与键盘处理；checked 自动映射。
- `accessibilityLabel` 默认取 `label`；`description` 写入 `accessibilityDescription`；
  `invalid`/`disabled` 由基座上报。
- 无标签的独立开关在触摸屏通过 `hitSlop` 达到 44pt；带标签整行即目标。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（扫描 `src/ui` / `src/looks`）。
- 组件测试：`tests/components/switch.test.tsx`（3 个 NSH 测试）：
  - light：文本、switch 角色/checked/label/description/disabled、轨道尺寸 34×18 / 40×22 / 48×26、
    圆角 11（22pt 高）、轨道色（accent `#09090bff`、off `#89898eff`、primary `#09090bff`）、
    拨钮色（开 `#ffffffff`、关 `#ffffffff`）、标签/说明/禁用色；强调色切到 cobalt 后 accent 轨道
    变 `#006fcaff` 而 primary 保持 `#09090bff`；
  - 交互：受控 true↔false、非受控 `onCheckedChange` 切换、禁用按压 `ERR_NSH_TEST_DISABLED`；
  - dark：off 轨道 `#707076ff`、accent 轨道 `#fafafaff`、开拨钮 `#0a0a0bff`、关拨钮 `#ffffffff`、
    标签/说明颜色。
- 截图：`docs/screenshots/switch/light.png`、`dark.png`（760×480）。
- 演示：`gallery/src/demos/switch.tsx`（gallery Selection 区段）。
