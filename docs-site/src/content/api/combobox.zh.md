---
title: Combobox 可检索下拉框
description: ToneCombobox — Tone UI 可检索下拉框在 nsh/base Combobox 上的实现：可编辑输入过滤、单选/多选 chips、可清除、远程搜索与加载、分组选项与描述/图标、label/description/error、受控/非受控与无障碍语义。
order: 9
group: core
---

# Combobox 可检索下拉框

`ToneCombobox` 把 `nsh/base` `Combobox`（可编辑输入 = combobox 角色、输入即打开并过滤、
弹层/手机 sheet 自适应、键盘高亮与确认、多选保持展开、清空按钮、读屏值）包装为 Tone 的可检索选择器：

- **组合框本体**：`Combobox` 宿主视图采用凹槽井（`tone-bg-input`、1px `tone-border-control`、
  `inputTrough`、圆角 `radius-md`、高度 32/36/42pt 随 size），内部依次为前缀（自定义 `prefix` +
  多选 chips）/ 输入框 / 清除按钮 / 旋转 `chevron-down` 触发器按钮。
- **输入与过滤**：输入框（`tone-ink` 文字、`tone-ink-faint` 占位符、`tone-control-accent` 光标）
  随输入打开列表并按 `label`/`keywords` 过滤；`shouldFilter={false}` 交由应用自行搜索
  （配合 `onSearch` / `onQueryChange` / `loading`）。
- **多选 chips**：`multiple` 时已选项以 chip 展示在输入前（`tone-accent-soft` 底、
  `tone-border-subtle` 边、6pt 圆角、22pt 高），超过 `maxVisibleTags` 折叠为 `+N` 计数 chip。
- **弹层**：`listboxPopupLook`（popover 纸面、1px `tone-border`、`radius-md`、6pt 内边距、
  `shadowPopover`）；桌面为锚定弹层，触摸屏默认底部 sheet（`presentation="auto"`）。
- **选项行**：`renderItem` 绘制 label + 可选 description 列 + 可选前置图标 + 选中 `check`；
  行类 `rounded-md px-2 focus:bg-tone-bg-hover selected:bg-tone-bg-selected disabled:opacity-45`；
  `renderGroup` 绘制 12pt muted 分组标题。

## 用法

```tsx
import { signal } from "nsh";
import { ToneCombobox } from "nsh-tone";

const fw = signal("react");
<ToneCombobox
  label="Framework"
  required
  description="输入即可过滤"
  placeholder="Search frameworks"
  options={[
    { value: "react", label: "React", description: "UI library", icon: "heart", keywords: ["jsx"] },
    { value: "vue", label: "Vue", description: "Progressive framework" },
    { value: "svelte", label: "Svelte", description: "Compiler" },
  ]}
  value={fw()}
  onChange={(e) => fw.set(e.value[0] ?? "")}
  clearable
/>

const tags = signal<string[]>(["design", "code"]);
<ToneCombobox
  label="Tags"
  multiple
  maxVisibleTags={2}
  clearable
  placeholder="Add tags"
  options={TAGS}
  value={tags()}
  onChange={(e) => tags.set(e.value)}
/>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` | `ToneComboboxOption[]` | 必填 | `{ value, label, description?, group?, icon?, keywords?, disabled? }` |
| `value` / `defaultValue` | `string \| string[]` | — | 受控值（单选字符串、多选数组；空字符串视同未选）/ 非受控初值 |
| `onChange` | `(e: { value: string[] }) => void` | — | 与 `nsh/base` 相同的事件（始终数组；单选 0 或 1 项） |
| `onValueChange` | `(value: string \| string[]) => void` | — | 便捷回调（单选返回字符串，清空为 `""`） |
| `onConfirm` | `(e: { value: string[] }) => void` | — | 列表关闭（确认）时的值 |
| `multiple` | `boolean` | `false` | 多选：勾选切换并保持展开、chips 展示；否则选择后替换并关闭 |
| `maxVisibleTags` | `number` | `3` | 多选 chip 最多显示数量，其余折叠为 `+N` |
| `placeholder` | `string` | `"Select…"` | 输入为空时的占位符 |
| `emptyText` | `string` | `"No results"` | 无匹配项时的空态文案 |
| `label` / `description` / `error` / `invalid` / `required` | 同表单族 | — | 标签（必填 `*`）/说明/错误（alert 行）/无效/必填 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 高度 32 / 36 / 42pt，字号 13 / 14 / 15pt，图标 14/16/18 |
| `disabled` | `boolean` | `false` | 禁用：50% 不透明度，不可打开/输入，读屏 disabled |
| `clearable` | `boolean` | `false` | 有值时显示清除按钮（`Clear`），清空值但不改变列表展开状态 |
| `loading` | `boolean` | `false` | 搜索进行中：隐藏空态文案、读屏 busy |
| `onSearch` | `(query: string) => void` | — | 输入变化时的便捷回调（远程搜索） |
| `shouldFilter` | `boolean` | 未给 `onSearch` 时为 `true` | 本地过滤开关；`false` 时列表保持全部选项，由应用自行搜索 |
| `query` / `defaultQuery` | `string \| null` | — | 受控查询串 / 非受控初值 |
| `onQueryChange` | `(e: { query: string }) => void` | — | 输入变化事件（同时触发 `onSearch`） |
| `open` / `onOpenChange` | `boolean \| null` / `(e: { open }) => void` | — | 受控展开状态 / 展开状态变化 |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | 弹层形态（桌面弹层、触摸 sheet） |
| `placement` / `align` / `offset` / `margin` | `"bottom"` / `"start"` / `4` / `8` | — | 弹层定位 |
| `prefix` / `suffix` / `footer` | `JSX.Element` | — | 输入前的附加内容（与 chips 并列）/ 触发器后的内容 / 列表底部 |
| `accessibilityLabel` | `string \| null` | `label` | 输入框读屏名称（combobox 角色） |
| `testID` | `string` | — | 组合框根标识；输入框 `${testID}-input`，触发器 `${testID}-toggle` |
| `style` / `wrapperStyle` / `class` | 样式 | — | 根视图追加样式 / 外层包装 / 根类名 |

## 状态与 Token

| 状态 | 组合框 / 弹层 |
|---|---|
| 静止 | 背景 `tone-bg-input`、边 `tone-border-control`、`inputTrough`、圆角 `radius-md` |
| 悬停 | 边 `tone-border-hover` |
| 展开 / 聚焦 | 边 `tone-control-accent` + 3pt accent halo（`inputFocusRing`）；chevron 旋转 180° |
| 无效 / error | 边 `tone-danger` + danger halo；错误行 `role="alert"` + `circle-alert` + `tone-danger-ink` |
| 禁用 | 50% 不透明度，不可打开，读屏 disabled |
| 弹层 | `tone-bg-popover`、边 `tone-border`、`shadowPopover`、6pt 内边距；遮罩 `tone-scrim` |
| 选项行 | 键盘高亮 `focus:bg-tone-bg-hover`、选中 `selected:bg-tone-bg-selected`、禁用 `disabled:opacity-45` |
| Chips | `tone-accent-soft` 底、`tone-border-subtle` 边、`tone-ink` 文字；计数 chip `tone-bg-muted` + `tone-ink-muted` |

- 根视图为水平行：`gap: 6`、`paddingStart: 10`、`paddingEnd: 4`，最小高度随 size（32/36/42），多选
  有值时会随 chips 行高自适应。
- 空字符串 `""` 规范化为未选（不渲染清除按钮），单选清空时 `onValueChange` 收到 `""`。

## 无障碍

- 输入框由 `nsh/base` `Combobox` 绑定为 `combobox` 角色：`expanded`、`hasPopup`、`value`（已选标题或
  空）、`accessibilityLabel` 默认 `label`；展开时高亮行为 active descendant，键盘上下/翻页/Home/End/
  Return/Escape 由基座处理。
- 多选时每项切换保持展开；选项行读屏名称取 `label`；禁用选项上报 disabled。
- 清除按钮为独立 `button`（`Clear`），不获得键盘焦点；触发器按钮同样为 `button` 且对读屏隐藏内部图标。
- 错误行 `role="alert"`；触摸屏默认以底部 sheet 呈现列表。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（扫描 `src/ui` / `src/looks`）。
- 组件测试：`tests/components/combobox.test.tsx`（3 个 NSH 测试）：
  - light：标签/说明/错误/chips/占位符/镜像文本；`combobox` 角色 value（Framework→React、
    Uncontrolled→Beta、Tags→Design, Code、Locked→Europe、Food/Region 为空）、expanded false、alert、
    禁用、清除按钮数量；根视图 `#ffffffff` 底 / `#8c8c91ff` 边 / 圆角 10，高度 36/32/42；
  - 交互：输入 `vu` 过滤并选 Vue（value 更新、展开关闭）、清除回到占位符、非受控打开选 Gamma、
    多选切换保持展开且 chips 折叠 `+1`、禁用项不可选、`app.back()` 关闭 sheet 后清除清空多选、
    分组列表过滤 `car` 仅剩 Carrot 并选中、远程搜索 `shouldFilter={false}` 输入报告 query 且保留
    全部选项、禁用按压 `ERR_NSH_TEST_DISABLED`；
  - dark：根视图底 `#121213ff`、边 `#6d6d73ff`、标签色 `#fafafaff`。
- 截图：`docs/screenshots/combobox/light.png`、`dark.png`（760×400）。
- 演示：`gallery/src/demos/combobox.tsx`（gallery Fields 区段）。
