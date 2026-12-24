---
title: Select 下拉选择
description: ToneSelect — Tone UI 下拉选择在 nsh/base Select 上的实现：凹槽触发器、旋转 chevron、可搜索/可清除弹层、分组选项与描述/图标、label/description/error、受控/非受控、invalid/disabled 与无障碍语义。
order: 8
group: core
---

# Select 下拉选择

`ToneSelect` 把 `nsh/base` `Select`（触发器 combobox 角色、弹层/手机 sheet 自适应、键盘高亮与
typeahead、搜索过滤、分组、清空、读屏值）包装为 Tone 选择器：

- **触发器**：`pickerLook` 凹槽面（`tone-bg-input`、1px `tone-border-control`、`inputTrough`、
  圆角 `radius-md`、高度 32/36/42pt 随 size），左侧可选图标 + 选中 label 或占位符
  （`tone-ink-faint`），右侧 `chevron-down` 图标在打开时旋转 180°（160ms 过渡）；`cleanable`
  时右侧叠加清除按钮（`Clear`，`x` 图标）。
- **弹层**：`listboxPopupLook`（popover 纸面、1px `tone-border`、`radius-md`、6pt 内边距、
  `shadowPopover`）；桌面为锚定弹层，触摸屏默认底部 sheet（`presentation="auto"`）。
- **选项行**：`renderItem` 绘制 label + 可选 description 列 + 可选前置图标 + 选中 `check` 图标；
  行类 `rounded-md px-2 focus:bg-tone-bg-hover selected:bg-tone-bg-selected disabled:opacity-45`；
  分组标题 `renderGroup` 使用 12pt muted 标题。
- **搜索**：`searchable` 时弹层顶部搜索框（`listboxSearchStyle`，占位符 `searchPlaceholder`，
  testID `${testID}-search`）。

## 用法

```tsx
import { signal } from "nsh";
import { ToneSelect } from "nsh-tone";

const plan = signal<string | null>("pro");
<ToneSelect
  label="套餐"
  required
  description="随时可更改"
  placeholder="选择套餐"
  options={[
    { value: "basic", label: "Basic", description: "个人项目" },
    { value: "pro", label: "Pro", description: "成长团队" },
    { value: "team", label: "Team", description: "联系销售", disabled: true },
  ]}
  value={plan()}
  onChange={(e) => plan.set(e.value)}
/>

<ToneSelect label="食物" searchable cleanable placeholder="选择食物"
  options={FOODS} value={food()} onChange={(e) => food.set(e.value)} />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` | `ToneSelectOption[]` | 必填 | `{ value, label, description?, group?, icon?, disabled? }` |
| `value` / `defaultValue` | `string \| null` | — | 受控值 / 非受控初值（`null` 为未选） |
| `onChange` | `(e: { value: string \| null }) => void` | — | 与 `nsh/base` 相同的事件（清空时为 `null`） |
| `onValueChange` | `(value: string \| null) => void` | — | 便捷回调 |
| `placeholder` | `string` | `"Select…"` | 未选时触发器文字（faint 色） |
| `emptyText` | `string` | `"No results"` | 搜索无结果文案 |
| `label` / `description` / `error` / `invalid` / `required` | 同表单族 | — | 标签（必填 `*`）/说明/错误（alert 行）/无效/必填 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 触发器高度 32 / 36 / 42pt，字号 13 / 14 / 15pt，图标 14/16/18 |
| `disabled` | `boolean` | `false` | 禁用：触发器 50% 不透明度，不可打开，读屏 disabled |
| `searchable` | `boolean` | `false` | 弹层顶部搜索框（过滤标题/关键词） |
| `searchPlaceholder` | `string` | — | 搜索框占位符（同时作为其读屏名） |
| `cleanable` | `boolean` | `false` | 有值时显示清除按钮（`Clear`），点击清空为 `null` 且不打开列表 |
| `open` / `onOpenChange` | `boolean \| null` / `(e: { open }) => void` | — | 受控打开状态 / 打开状态变化 |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | 弹层形态（桌面弹层、触摸 sheet） |
| `placement` / `align` / `offset` / `margin` | `"bottom"` / `"start"` / `4` / `8` | — | 弹层定位 |
| `accessibilityLabel` | `string \| null` | `label` | 触发器读屏名称（combobox 角色） |
| `testID` | `string` | — | Select 根标识；触发器 `${testID}-trigger`，文字 `${testID}-label`，搜索框 `${testID}-search` |
| `style` / `triggerStyle` / `wrapperStyle` / `class` | 样式 | — | 触发器追加样式 / 触发器覆盖 / 外层 / 类 |

## 状态与 Token

| 状态 | 触发器 / 弹层 |
|---|---|
| 静止 | 背景 `tone-bg-input`、边 `tone-border-control`、`inputTrough`、圆角 `radius-md` |
| 悬停 | 边 `tone-border-hover` |
| 打开 / 聚焦 | 边 `tone-control-accent` + 3pt accent halo（`inputFocusRing`）；chevron 旋转 180° |
| 无效 / error | 边 `tone-danger` + danger halo；错误行 `role="alert"` + `circle-alert` + `tone-danger-ink` |
| 禁用 | 触发器 50% 不透明度，不可打开，读屏 disabled |
| 弹层 | `tone-bg-popover`、边 `tone-border`、`shadowPopover`、6pt 内边距；遮罩 `tone-scrim` |
| 选项行 | 键盘高亮 `focus:bg-tone-bg-hover`、选中 `selected:bg-tone-bg-selected`、禁用 `disabled:opacity-45` |

- 触发器宽度 100%，内容行 `justify-content: space-between`；`cleanable` 时 `paddingEnd: 48` 为清除按钮留位。
- 选中值由 `value` 或内部 signal 提供；`onChange` 先同步内部值再回调。

## 无障碍

- 触发器由 `nsh/base` `Select` 绑定为 `combobox` 角色：`expanded`、`hasPopup`、`value`（选中标题或
  placeholder）、`accessibilityLabel` 默认 `label`；打开时高亮行作为 active descendant，键盘上下/首尾/
  typeahead 由基座处理。
- 选项行读屏名称取 `title`（label）；禁用选项上报 disabled；分组标题由 `renderGroup` 呈现。
- 清除按钮为独立 `button`（`Clear`），不触发打开列表；错误行 `role="alert"`。
- 触摸屏默认以底部 sheet 呈现列表（`presentation="auto"`）。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（扫描 `src/ui` / `src/looks`）。
- 组件测试：`tests/components/select.test.tsx`（3 个 NSH 测试）：
  - light：标签/说明/占位符/选中文本/错误文案；`combobox` 角色、label、value（Plan→Pro、Food→Apple、
    Region→placeholder）、expanded false、`Clear` 按钮存在、`Locked` 不可用、alert 文案；触发器
    `#ffffffff` 底 / `#8c8c91ff` 边 / 圆角 10 / 高度 36，sm 32、lg 42；
  - 交互：打开 Plan 选择 Basic（value/label 更新、expanded 切换）、非受控选择 Beta、搜索框输入
    `car` 过滤并选择 Carrot、清除按钮清空为 `null` 并恢复占位符、禁用触发器按压
    `ERR_NSH_TEST_DISABLED`；
  - dark：触发器底 `#121213ff`、边 `#6d6d73ff`、标签色。
- 截图：`docs/screenshots/select/light.png`、`dark.png`（760×560）。
- 演示：`gallery/src/demos/select.tsx`（gallery Fields 区段）。
