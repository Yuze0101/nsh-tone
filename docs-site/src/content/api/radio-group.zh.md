---
title: RadioGroup 单选组
description: ToneRadio / ToneRadioGroup — Tone UI 单选组在 nsh/base RadioGroup/Radio 上的实现：accent 环与中心圆点、list/cards 变体、水平/垂直、受控/非受控、label/description/error、invalid、sm/md/lg 环径与无障碍语义。
order: 5
group: core
---

# RadioGroup 单选组

`ToneRadio` 与 `ToneRadioGroup` 把 `nsh/base` `Radio` / `RadioGroup`（单选语义、按压/键盘激活、
方向键在组内移动焦点并请求选中、disabled、invalid）包装为 Tone 的单选控件：

- **圆环**：未选 `tone-bg-surface` 底 + 1px `tone-border-control` + `inputTrough`；选中时边框
  `tone-accent-solid`（invalid 为 `tone-danger-solid`）；尺寸 sm/md/lg = 14/16/20pt。
- **圆点**：`radioDotStyle`，选中时填充 `tone-accent-solid`（invalid 为 `tone-danger-solid`），
  直径 sm 5 / md 6 / lg 8pt，未选透明（opacity 0）。
- **行**：圆环 + label/description/meta 列（可选图标），触摸行 `minHeight: 44pt`，桌面 24pt；
  键盘 focus-visible 使用 `toneFocusShadow()` 双环；disabled 根节点 45% 不透明度。
- **cards 变体**：选项渲染为可选卡片（1px `tone-border`、10pt 圆角、10/12pt 内边距），选中时
  边框 `tone-accent-solid`、背景 `tone-accent-soft`。

## 用法

```tsx
import { signal } from "nsh";
import { ToneRadio, ToneRadioGroup } from "nsh-tone";

const plan = signal("pro");
<ToneRadioGroup
  label="套餐"
  description="随时可更改"
  options={[
    { value: "basic", label: "Basic", description: "个人项目", meta: "Free" },
    { value: "pro", label: "Pro", description: "成长团队", meta: "$12/mo" },
    { value: "team", label: "Team", description: "联系销售", meta: "$49/mo", disabled: true },
  ]}
  value={plan()}
  onChange={setPlan}
/>

<ToneRadio label="独立单选" defaultChecked={false} />
```

## ToneRadioGroup Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` / `defaultValue` | `string` | — | 受控值 / 非受控初值 |
| `onChange` / `onValueChange` | `(value: string) => void` | — | 选中项变化（两者等价，均会调用） |
| `options` | `ToneRadioOption[]` | 必填 | `{ value, label, description?, meta?, icon?, disabled?, testID? }` |
| `label` | `string` | — | 组标签（`fieldLabelStyle`，必填时追加 `*`） |
| `description` | `string` | — | 组说明（无错误时显示在组下方） |
| `error` | `string \| boolean \| null` | — | 错误文案或 invalid 标志；显示 alert 行（danger ink + `circle-alert`） |
| `invalid` | `boolean` | `false` | 标记无效（传给 `RadioGroup` 与每个 `ToneRadio`，圆环变 danger） |
| `required` | `boolean` | `false` | 标签追加 `*` |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | 方向：决定布局（column/row，水平可换行）与 `RadioGroup` 的 `axis` 方向键 |
| `variant` | `"list" \| "cards"` | `"list"` | 普通行 / 可选卡片（卡片弹性换行、gap 8） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 圆环 14 / 16 / 20pt |
| `disabled` | `boolean` | `false` | 整组禁用 |
| `accessibilityLabel` | `string \| null` | `label` | 读屏组名 |
| `testID` | `string` | — | 组标识（`RadioGroup` 根） |
| `style` / `wrapperStyle` / `class` | 样式 | — | 选项容器样式 / 外层（含 label/error）样式 / 类 |

## ToneRadio Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` / `defaultChecked` | `boolean` | `false` | 受控 / 非受控选中 |
| `onChange` | `(e: { checked: boolean }) => void` | — | 与 `nsh/base` `Radio` 相同的事件 |
| `onCheckedChange` | `(checked: boolean) => void` | — | 便捷回调 |
| `label` / `description` / `meta` | `string` | — | 文字列 / 说明 / 行尾注（tabular-nums，faint 色） |
| `icon` | `ToneIconName` | — | 标签前图标（14/16pt，muted；禁用为 ink-disabled） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 圆环/圆点尺寸 |
| `disabled` / `invalid` / `required` | `boolean` | `false` | 禁用 / 无效 / 必填星号 |
| `card` | `boolean` | `false` | 卡片外观（由 `ToneRadioGroup variant="cards"` 传入） |
| `accessibilityLabel` / `accessibilityHint` | `string \| null` | `label` / — | 读屏名称/提示；`description` 写入 `accessibilityDescription` |
| `testID` | `string` | — | 根标识；圆环为 `${testID}-indicator`，圆点为 `${testID}-dot` |
| `children` | `JSX.Element` | — | 自定义行内容（替换 label/description） |

## 状态与 Token

| 状态 | 圆环 / 圆点 / 行 |
|---|---|
| 未选 | 环 `tone-bg-surface` + 边 `tone-border-control` + trough；点透明 |
| 选中 | 环边 `tone-accent-solid`；点填充 `tone-accent-solid`（sm 5 / md 6 / lg 8pt） |
| 无效 | 环边/点 `tone-danger-solid`（选中时点 danger；未选环 danger 边）；错误行 danger-ink |
| 卡片选中 | 背景 `tone-accent-soft`、边框 `tone-accent-solid`；未选 `tone-bg-surface` + `tone-border` |
| 禁用 | 根 45% 不透明度，不可按压，读屏 disabled；标签 `tone-ink-disabled` |
| 焦点 | 根 `focusVisibleStyle` 双环 `toneFocusShadow()` |
| 过渡 | 环背景/边/阴影与点颜色按 motion 轴过渡（reduced/instant 即时） |

## 无障碍

- `nsh/base` 提供 radio 角色与 checked 状态；`ToneRadioGroup` 使用 `RadioGroup`（带
  `accessibilityLabel`/`axis`，屏幕阅读器把一组作为一个集合，方向键在组内移动焦点并请求选中）。
- 选项的 `accessibilityLabel` 默认取 `label`；`description` 写入 `accessibilityDescription`；
  `invalid`/`disabled` 由基座上报。
- 无标签且非卡片的独立单选圆环在触摸时通过 `hitSlop`（四边 14pt）达到 44pt 目标；有标签行
  与卡片本身即目标。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（扫描 `src/ui` / `src/looks`）。
- 组件测试：`tests/components/radio-group.test.tsx`（3 个 NSH 测试）：
  - light：文本、组/选项 a11y（radio 角色、checked、description、disabled、label）、
    圆环/圆点色值（选中 `#09090bff`、未选边 `#8c8c91ff`、dot opacity 0、invalid `#ce2d32ff`）、
    圆环 14/16/20、卡片选中边 `#09090bff` + 底 `#f4f4f5ff`、未选卡片 `#e8e8ebff`/`#ffffffff`、
    标签/错误色；
  - 交互：受控 plan 切换 basic↔pro（dot 随选中）、非受控默认值与点击（单选不可取消）、
    卡片切换、独立 ToneRadio 按压、禁用选项/组/独立单选按压 `ERR_NSH_TEST_DISABLED`；
  - dark：环/点 `#fafafaff`、未选边 `#6d6d73ff`、选中卡片 `#fafafa1a`/`#fafafaff`、
    未选卡片 `#171719ff`/`#262629ff`、标签色。
- 截图：`docs/screenshots/radio-group/light.png`、`dark.png`（760×620）。
- 演示：`gallery/src/demos/radio-group.tsx`（gallery Radio 区段）。
