---
title: Dropdown Menu 下拉菜单
description: ToneDropdownMenu — Tone UI 下拉菜单在 nsh/base Menu 上的实现：声明式 items（动作/复选/单选/分组标题/分隔线）、图标与快捷键、危险与禁用状态、保持展开与单选关闭、弹层/手机 sheet、键盘导航/typeahead 与无障碍语义。
order: 14
group: core
---

# Dropdown Menu 下拉菜单

`ToneDropdownMenu` 把 `nsh/base` `Menu`（触发器展开/收起、弹层或手机底部 sheet、键盘上下/翻页/首尾/
typeahead、Escape/返回/外部点击取消、焦点归还与 `menuitem*` 角色）包装为声明式 `items` 菜单：

- **弹层**：`menuPopupLook`（`tone-bg-popover` 纸面、1px `tone-border`、`radii.md` 10pt 圆角、
  `padding: 4`、`gap: 1`、`minWidth: 180`、`shadowPopover`），160ms `opacity` + `scale(0.96)`
  过渡（`cubic-bezier(0.23, 1, 0.32, 1)`）；手机/平板按基座以底部 sheet 呈现（遮罩 `tone-scrim`）。
- **行**：`menuItemLook`（高度 30pt（指针）/44pt（触摸）、圆角 6pt、`paddingHorizontal: 8`、
  `gap: 8`，悬停/聚焦 `tone-bg-hover`、按压 `tone-bg-active`、禁用 `opacity 0.45`）。
- **内容**：可选前置图标（`menuItemGlyph`：14/18pt，`tone-ink-muted`，危险 `tone-danger-ink`，
  禁用 `tone-ink-disabled`）、标签（`menuItemLabel`：`text.sm`、`tone-ink`、危险 `tone-danger-ink`、
  禁用 `tone-ink-disabled`）、右侧快捷键/备注（`menuItemNote`：`text.xs`、`tone-ink-faint`、
  `tabular-nums`）。
- **可勾选行**：`type: "checkbox"`（读屏 `menuitemcheckbox`，勾选标记 `check` 图标）与
  `type: "radio"`（读屏 `menuitemradio`，6pt 圆点 `tone-control-accent`）；指示器在 150ms 内淡入缩放
  （`group` + `group-checked:opacity-100 group-checked:scale-100`，reduced-motion 即时）。
- **其他行**：`type: "separator"`（`menuSeparator`：1pt `tone-rail`、上下 4pt）、
  `type: "label"`（`menuLabelStyle`：`text.xs` 500、`tone-ink-muted` 分组标题）。

## 用法

```tsx
import { signal } from "nsh";
import { ToneButton, ToneDropdownMenu } from "nsh-tone";

const sidebar = signal(true);
const sort = signal("name");
<ToneDropdownMenu
  trigger={<ToneButton variant="secondary" label="Actions" />}
  items={[
    { id: "new", label: "New file", icon: "plus", shortcut: "⌘N", onSelect: createFile },
    { id: "paste", label: "Paste", icon: "copy", shortcut: "⌘V", disabled: true },
    { type: "separator" },
    {
      id: "sidebar",
      type: "checkbox",
      label: "Show sidebar",
      checked: sidebar(),
      keepOpen: true,
      onSelect: () => sidebar.set(!sidebar()),
    },
    { id: "sort-label", type: "label", label: "Sort by" },
    { id: "sort-name", type: "radio", label: "Name", checked: sort() === "name", onSelect: () => sort.set("name") },
    { id: "sort-date", type: "radio", label: "Date modified", checked: sort() === "date", onSelect: () => sort.set("date") },
    { type: "separator" },
    { id: "delete", label: "Delete", icon: "trash", destructive: true, onSelect: remove },
  ]}
/>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `trigger` | `JSX.Element` | 必填 | 打开菜单的触发器（通常为 `ToneButton`） |
| `items` | `ReadonlyArray<ToneMenuItem>` | 必填 | 行定义数组（见下表），可响应式更新（如复选状态） |
| `open` | `boolean` | — | 受控展开；未给时基座自行管理 |
| `defaultOpen` | `boolean` | `false` | 非受控初始展开 |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | 弹层形态（桌面弹层、手机 sheet） |
| `placement` / `align` | `"bottom"` / `"start"` | — | 弹层方向与对齐（默认 `bottom` + `start`） |
| `offset` / `margin` | `number` | `4` / `8` | 与触发器间距 / 安全区边距 |
| `closeOnPressOutside` | `boolean` | `true` | 外部点击是否关闭（桌面继续传递到指针下控件） |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | 打开/关闭事件（触发 `triggerPress`、选择 `select`、取消 `cancel`、外部 `pressOutside`）；受控时同步 `open` |
| `onOpen` / `onClose` | `() => void` | — | 显示 / 消失 |
| `onCancel` | `() => void` | — | 用户尝试关闭但未选择（Escape、外部点击、遮罩） |
| `onPosition` | `(e: { placement; bounds; available }) => void` | — | 弹层实际落位 |
| `onSelect` | `(item: ToneMenuItem) => void` | — | 任一行被选择后触发（在行自身 `onSelect` 之后） |
| `testID` | `string` | — | 根标识；行 `${testID}-${item.id}`，分隔线 `${testID}-separator-${index}` |
| `style` / `class` | 样式 / 类名 | — | 追加到弹层样式（`menuPopupLook` 之上）/ 弹层类名 |
| `backdropStyle` | `ViewStyle` | — | 追加到 `tone-scrim` 遮罩（sheet 形态） |

### `ToneMenuItem`

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `id` | `string` | — | 稳定标识（用于 testID 与 `onSelect` 回调；行类型建议提供） |
| `type` | `"item" \| "checkbox" \| "radio" \| "separator" \| "label"` | `"item"` | 行类型 |
| `label` | `string` | — | 行文本（`"label"` 为分组标题） |
| `icon` | `ToneIconName` | — | 前置图标 |
| `shortcut` | `string` | — | 右侧快捷键/备注文本 |
| `disabled` | `boolean` | `false` | 禁用行（不可按压，读屏 disabled，45% 透明） |
| `destructive` | `boolean` | `false` | 危险操作（文字/图标 `tone-danger-ink`，附加 `data-destructive`） |
| `checked` | `boolean` | `false` | 复选/单选行的勾选状态 |
| `keepOpen` | `boolean` | `false` | 选择后保持菜单展开（设置开关）；默认关闭 |
| `onSelect` | `() => void` | — | 行被选择时回调 |

## 状态与 Token

| 部分 | Token / 样式 |
|---|---|
| 弹层 | `tone-bg-popover`、1px `tone-border`、`radii.md` 10、`padding: 4`、`gap: 1`、`minWidth: 180`、`elevation.shadowPopover` |
| 行 | 高度 30pt（指针）/ 44pt（触摸）、圆角 `radii.sm` 6、`paddingHorizontal: 8`、`gap: 8` |
| 行状态 | 悬停/聚焦 `tone-bg-hover`、按压 `tone-bg-active`、禁用 `opacity: 0.45` |
| 标签 / 图标 / 备注 | `tone-ink`（危险 `tone-danger-ink`，禁用 `tone-ink-disabled`）/ `tone-ink-muted` / `tone-ink-faint` |
| 勾选 / 圆点 | 勾 `tone-ink`（14pt 容器 13pt 图标）、圆点 6pt `tone-control-accent`；`group-checked:` 淡入缩放 150ms |
| 分隔线 / 分组标题 | `tone-rail` 1pt 线、上下 4pt / `text.xs` 500 `tone-ink-muted` |
| 进出场 | 160ms `opacity` + `scale(0.96)`，`cubic-bezier(0.23, 1, 0.32, 1)` |

- 弹层样式在 JSX 内通过 `popupStyle()` 求值，主题切换即时重着色；行颜色通过 look getter
  与内联 JSX 求值随主题更新。
- `items` 在 Menu 的响应式子节点中重建，因此 `keepOpen` 复选开关的 `checked` 状态在展开期间实时刷新。

## 无障碍

- 触发器保留基座行为：`button` 角色、展开时 `expanded: true`；按下/Return/Space/方向键打开菜单并
  将焦点置于首个（或最后一个）可用行。
- 行角色：`menuitem`、复选 `menuitemcheckbox`（`checked: "true"/"false"`）、单选 `menuitemradio`；
  禁用行 `disabled: true`；标签/快捷键进入行名称。
- 键盘上下/翻页/首尾、字母数字 typeahead、Escape/Android 返回关闭、选择后关闭（除非 `keepOpen`），
  关闭后焦点回到触发器（基座管理）。
- 触摸屏以底部 sheet 呈现，遮罩点击关闭；桌面外部点击关闭并继续传给指针下的元素（基座行为）。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/dropdown-menu.test.tsx`（3 个 NSH 测试，桌面 `platform: "linux"`）：
  - light 打开 File 菜单：文本 New/⌘N/Open…/Paste/⌘V/Delete 与分隔线存在；触发器 `expanded: true`；
    行 `menuitem`/禁用 Paste/危险 Delete 角色与状态正确；行圆角 `[6,6,6,6]`、高度 30；
    标签色正常 `#09090bff`、危险 `#bf2328ff`、禁用 `#a1a1aaff`；选择 New 关闭菜单并回报
    `Picked: new` 与 `file false select`、`expanded: false`；危险 Delete 正常选择；Escape 关闭
    并记录 `file false cancel`、不改变已选；
  - 复选/单选与外部点击：`Show sidebar` 为 `menuitemcheckbox` 且 `checked: "true"`，按压后保持展开、
    实时更新为 `checked: "false"`、`Sidebar false`、`Picked: sidebar false`；`Show minimap` 切到
    `checked: "true"`；`Sort by` 分组标题存在；单选行 `menuitemradio` 切换选择后关闭并记录
    `Picked: sort date`/`view false select`，重新打开后新选项 `checked: "true"`、旧选项
    `checked: "false"`；Escape 关闭 `view false cancel`；外部点击关闭 File 菜单并记录
    `file false pressOutside`，外部按钮收到 1 次按压；
  - 主题切换：light 标签 `#09090bff`/危险 `#bf2328ff`/禁用 `#a1a1aaff`；切深色后
    `#fafafaff`/`#ff9592ff`/`#52525bff`。
- 截图：`docs/screenshots/dropdown-menu/light.png`、`dark.png`（760×420）。
- 演示：`gallery/src/demos/dropdown-menu.tsx`（Overlays & Menus 区段：Actions 触发菜单）。
