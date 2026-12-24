---
title: Split Button 分段下拉按钮
description: ToneSplitButton — Tone UI 分段下拉按钮，由两个相连的 ToneButton（主操作 + 图标下拉触发器）与 ToneDropdownMenu / nsh/base Menu 组成：primary/accent/secondary/ghost/destructive、xs/sm/md/lg、无缝拼接圆角、1pt 重叠接缝、打开时 chevron 旋转 160ms、loading/menuDisabled/disabled、对齐到末端的菜单与完整键盘导航。
order: 33
group: core
---

# Split Button 分段下拉按钮

`ToneSplitButton` 把主操作 `ToneButton` 与图标下拉触发 `ToneButton` 拼成一个整体，菜单部分复用
`ToneDropdownMenu`（包装 `nsh/base` `Menu`），外观来自 `looks/split-button.ts` 的
`splitButtonLook`：

- **两半相连**：主按钮右侧圆角归零（`borderTopRightRadius/borderBottomRightRadius: 0`），
  下拉触发器左侧圆角归零并向左拉 `marginLeft: -1` 覆盖 1pt 接缝；根容器宽度 =
  主按钮宽 + 触发器宽 − 1。其余表面、悬停、按压、焦点双环、禁用 45%、尺寸阶梯全部沿用
  `buttonLook`，两半始终同 `variant`、同高度。
- **变体**：`primary`（默认）、`accent`、`secondary`、`ghost`、`destructive`（不含纯文字
  `link`）。**尺寸**：`xs` / `sm` / `md`（默认）/ `lg`，主按钮用同名尺寸，触发器自动映射
  `icon-xs` / `icon-sm` / `icon` / `icon-lg` 保持等高方形（触摸高 32/32/36/42pt，指针
  28/28/32/38pt；圆角 sm/xs/md 6pt、lg 10pt）。
- **主操作**：点击左半触发 `onPress`；`icon` 为前导 Lucide 图标；`loading` 时左半显示转圈、
  忙碌、拒绝按压并保持原外观，但右侧菜单仍可打开（除非 `disabled`/`menuDisabled`）。
- **菜单**：`items` 为 `ToneMenuItem[]`（动作、分隔线、分组标签、checkbox/radio 可勾选行、
  `keepOpen`、`shortcut`、`icon`、`destructive`、`disabled`），点击触发器打开；默认
  `placement="bottom"`、`align="end"`（与触发器右缘对齐）、`offset=4`、`margin=8`，桌面为
  浮层卡片、触摸设备为底部 sheet（`presentation="auto"`，可强制 `"popover"`/`"sheet"`）；
  菜单键盘导航、typeahead、Escape/外部点击取消由基座 `Menu` 负责。
- **chevron**：打开时旋转 180°（`transitionProperty: transform`，160ms，`reduceMotion` 时
  即时）；触发器可访问名称默认 `<主按钮名称> options`，并随 `Menu` 报告 `expanded`。
- **禁用与加载**：`disabled` 同时锁住两半（45% 不透明、拒绝按压、`ERR_NSH_TEST_DISABLED`）；
  `menuDisabled` 只禁用触发器；`loading` 只锁主操作。
- **受控菜单**：`open` / `defaultOpen`；`onOpenChange({ open, reason })` 在触发器、选中、外部
  点击、Escape 等变化时触发；受控时由父级更新 `open`。
- **布局**：根默认 `alignSelf: flex-start` 贴合内容；`fullWidth` 拉伸根并把主操作
  `flexGrow: 1`，触发器保持方形贴右。

## 用法

```tsx
import { ToneSplitButton, type ToneMenuItem } from "nsh-tone";

const items: ToneMenuItem[] = [
  { id: "save", label: "Save", icon: "check", shortcut: "⌘S" },
  { id: "save-as", label: "Save as…", icon: "folder", shortcut: "⇧⌘S" },
  { type: "separator" },
  { id: "export", label: "Export PDF", icon: "download" },
  { id: "delete", label: "Delete draft", icon: "trash", destructive: true },
];

<ToneSplitButton
  accessibilityLabel="Save changes"
  label="Save changes"
  icon="check"
  items={items}
  onPress={() => save()}
  onSelect={(item) => run(item.label!)}
/>

<ToneSplitButton label="Publish" icon="upload" variant="secondary" size="sm" items={publishItems} />

<ToneSplitButton
  label="View"
  variant="secondary"
  items={[
    { id: "sidebar", type: "checkbox", label: "Show sidebar", checked: sidebar(), keepOpen: true, onSelect: toggleSidebar },
    { id: "sort-name", type: "radio", label: "Name", checked: sort() === "name", onSelect: () => sort.set("name") },
  ]}
/>

<ToneSplitButton label="Locked" disabled items={items} />
<ToneSplitButton label="Action" menuDisabled items={items} />
<ToneSplitButton label="Deploy" loading items={items} />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | 必填 | 主按钮可见标签 |
| `icon` | `ToneIconName` | — | 主按钮前导 Lucide 图标 |
| `items` | `ReadonlyArray<ToneMenuItem>` | 必填 | 菜单行（动作/分隔线/标签/checkbox/radio） |
| `onPress` | `() => void` | — | 主按钮点击 |
| `onSelect` | `(item: ToneMenuItem) => void` | — | 菜单项选中（在其自身 `onSelect` 之后） |
| `variant` | `Live<"primary" \| "accent" \| "secondary" \| "ghost" \| "destructive">` | `"primary"` | 两半共用变体 |
| `size` | `Live<"xs" \| "sm" \| "md" \| "lg">` | `"md"` | 两半共用高度；触发器为对应方形图标尺寸 |
| `disabled` | `Live<boolean>` | `false` | 同时禁用主按钮与触发器（45% 不透明） |
| `menuDisabled` | `Live<boolean>` | `false` | 仅禁用触发器，主按钮仍可点 |
| `loading` | `Live<boolean>` | `false` | 主按钮忙碌转圈并拒绝按压；菜单仍可用 |
| `fullWidth` | `boolean` | `false` | 拉伸根容器，主按钮 `flexGrow: 1` |
| `open` / `defaultOpen` | `boolean` | — / `false` | 受控 / 非受控初始菜单展开 |
| `presentation` | `"auto" \| "popover" \| "sheet"` | `"auto"` | 桌面浮层 / 触摸底部 sheet |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | 弹层方向 |
| `align` | `"start" \| "center" \| "end"` | `"end"` | 沿方向对齐（默认贴触发器右缘） |
| `offset` / `margin` | `number` | `4` / `8` | 与触发器间距 / 安全边距 |
| `closeOnPressOutside` | `boolean` | `true`（基座） | 点击外部关闭 |
| `onOpenChange` | `(e: { open, reason }) => void` | — | 展开/关闭（`triggerPress`/`select`/`cancel` 等） |
| `onOpen` / `onClose` / `onCancel` / `onPosition` | 回调 | — | 透传 `ToneDropdownMenu` |
| `accessibilityLabel` | `string \| null` | `label` | 主按钮读屏名（也用于默认触发器名） |
| `menuAccessibilityLabel` | `string \| null` | `<主按钮名> options` | 触发器读屏名 |
| `testID` | `string` | — | 根标识；主按钮 `-action`、触发器 `-trigger`、菜单行 `-menu-<id>` |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |
| `menuStyle` | `Live<ViewStyle>` | — | 覆盖弹出层 `menuPopupLook` 样式 |

## 状态与 Token

| 项 | 规则 |
|---|---|
| 主按钮 / 触发器 | 沿用 `buttonLook`：primary `tone-primary`、accent `tone-accent-solid`、secondary `tone-bg-surface` + `tone-border-strong` + `shadowXs`、ghost 透明、destructive `tone-danger-solid`；按压 scale 0.98、焦点双环、禁用 45% |
| 接缝 | 主按钮右圆角 0、触发器左圆角 0、触发器 `marginLeft: -1`；根宽 = 两半宽之和 − 1 |
| 尺寸 | 指针 xs/sm/md/lg = 28/28/32/38pt；触摸 32/32/36/42pt；触发器为同高方形 |
| 菜单 | `menuPopupLook` 纸面 + 1px 边 + 10pt 圆角 + 哑光阴影；行 `menuItemLook`；危险行 danger ink；禁用行 muted |
| chevron | 关 `rotate(0deg)` / 开 `rotate(180deg)`，`transition: transform` 160ms，reduceMotion 即时 |

- 浅色 token 实测：primary 底 `#09090bff`、标签 `#ffffffff`；secondary 底 `#ffffffff`、边
  `#d4d4d8ff`；destructive 底 `#ce2d32ff`；ghost 透明；菜单普通行 `#09090bff`、危险行
  `#bf2328ff`、禁用行 `#a1a1aaff`。
- 深色 token 实测：primary 底 `#fafafaff`、标签 `#0a0a0bff`；secondary 底 `#171719ff`、边
  `#3f3f44ff`；destructive 底 `#c6292eff`；菜单普通行 `#fafafaff`、危险行 `#ff9592ff`、
  禁用行 `#52525bff`。

## 无障碍与交互

- 主按钮与触发器都是独立 `button` 角色：主按钮名称取 `accessibilityLabel ?? label`，触发器默认
  `<主按钮名> options`（可用 `menuAccessibilityLabel` 覆盖）；菜单打开时触发器报告
  `expanded: true`，关闭后恢复 `false`。
- 菜单本身使用 `nsh/base` `Menu` 的焦点管理、方向键导航、typeahead、Home/End、Escape/外部
  点击取消、菜单项角色（`menuitem` / `menuitemcheckbox` / `menuitemradio`）与 selected/
  checked/disabled 状态。
- `loading` 主按钮 `busy: true`、disabled 且保持外观不降透明度；触发器保持可用。
- `disabled` 两半均 45% 不透明并拒绝按压；`menuDisabled` 只锁触发器。
- 所有交互目标高度随尺寸阶梯；`hitSlop` 沿用 `buttonLook` 的触摸 44pt 命中区。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（新 `looks/split-button.ts` 不引入
  颜色字面量）。
- 组件测试：`tests/components/split-button.test.tsx`（2 个 NSH 测试）：
  - 浅色 linux：md 高 32、触发器 32×32、`trigger.x = action.x + action.width − 1`、根宽 =
    两半宽 − 1；主按钮圆角 `[6,0,0,6]`、触发器 `[0,6,6,0]`；primary 底 `#09090bff` 标签
    `#ffffffff`；主按钮按压记录 `press`；触发器名称 "Save changes options"、expanded false
    → 打开后 true，菜单含 Save/Save as…/Download/Delete/Archive，Archive 禁用、Delete
    `#bf2328ff`、Save `#09090bff`；选 Save 关闭并记录 `open:true:triggerPress|select:save|open:false:select`；
    destructive Delete 可选中关闭；Escape 关闭并记录 `open:false:cancel`；secondary sm 28×28 /
    `#ffffffff` / 边 `#d4d4d8ff`、accent lg 38 / 圆角 `[10,0,0,10]`/`[0,10,10,0]`、ghost xs 28
    无底色、destructive `#ce2d32ff`，主按钮点击分别记 export/publish/more/delete；loading 主
    按钮 busy+disabled 而触发器可开菜单并选 Retry deploy（无 deploy 事件）；disabled 两半 45%
    且都抛 `ERR_NSH_TEST_DISABLED` 无 locked 事件；menuDisabled 主按钮可点 `action`、触发器
    抛 `ERR_NSH_TEST_DISABLED`；View 菜单 checkbox 行 `menuitemcheckbox` checked true →
    切换 Sidebar false 并保持展开，radio `menuitemradio` 选 Date modified 关闭菜单且状态
    `Sidebar false Sort date`；受控 `open` 由外部按钮打开、选中 Alpha 经 `onOpenChange`
    记录 `false:select` 并关闭；
  - 深色 linux：primary 底 `#fafafaff` 标签 `#0a0a0bff`、触发器同底、secondary `#171719ff` /
    边 `#3f3f44ff`、ghost 无底、destructive `#c6292eff`、圆角不变；菜单普通行 `#fafafaff`、
    危险 `#ff9592ff`、禁用 `#52525bff`；打开/选择 Download 后 expanded 归 false；禁用 45%。
- 截图：`docs/screenshots/split-button/light.png`、`dark.png`（760×320；左侧 `defaultOpen`
  展示浮层菜单与旋转的 chevron，右侧展示各变体/尺寸/禁用/加载）。
- 演示：`gallery/src/demos/split-button.tsx`（Buttons 卡片；主 Save changes 与次 Publish
  分段按钮 + 状态行）；gallery 测试断言显示、主按钮按压 `Pressed: Save changes`、菜单选
  Save 得到 `Menu: Save`、再选 Delete draft 得到 `Menu: Delete draft` 且菜单关闭。
