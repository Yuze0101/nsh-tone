---
title: Popover 气泡卡片
description: TonePopover — Tone UI 气泡卡片在 nsh/base Popover 上的实现：锚定触发器的悬浮纸面卡片、placement/align/offset/margin 定位与自适应翻面、可选标题/描述/关闭按钮/页脚、受控/非受控开关、Escape/外部点击关闭、160ms 淡入缩放与无障碍语义。
order: 12
group: core
---

# Popover 气泡卡片

`TonePopover` 把 `nsh/base` `Popover`（锚定触发器、自动翻面与安全区约束、触发器切换、外部点击
与 Escape/Android 返回关闭、位置回报、进退场过渡）包装为 Tone 的浮动卡片：

- **卡片**：`popoverLook`（`tone-bg-popover` 纸面、1px `tone-border` 描边、`radius-md` 10pt 圆角、
  `padding` 14pt（指针）/16pt（触摸）、`gap: 8`、`elevation.shadowPopover`；`compact` 时 12pt 内边距、
  4pt 间距；`width` 可指定固定宽度）。
- **头部**：可选 `title`（`popoverTitleStyle`：13pt 半粗 `tone-ink`）与 `description`
  （`popoverDescriptionStyle`：12pt `tone-ink-muted`、正文行高）；`showClose` 时在右上角渲染幽灵
  `icon-xs` 关闭按钮（`x`，默认读屏名 `Close`）。
- **主体与页脚**：`children` 为内容区；`footer` 渲染为右对齐行（`gap: 8`）。
- **定位**：`placement`（默认 `bottom`，空间不足翻到对侧）、`align`（默认 `center`）、
  `offset`（默认 8）、`margin`（默认 8，保持安全区边距）；`onPosition` 回报实际落位。
- **动效**：弹出层 160ms `opacity` + `scale(0.96)` 淡入缩放，`cubic-bezier(0.23, 1, 0.32, 1)`；
  退出使用相同起始样式。

## 用法

```tsx
import { signal } from "nsh";
import { ToneButton, TonePopover } from "nsh-tone";

const open = signal(false);
<TonePopover
  trigger={<ToneButton variant="secondary" label="Dimensions" />}
  open={open()}
  width={240}
  title="Dimensions"
  description="Set the layout constraints"
  showClose
  onOpenChange={(e) => open.set(e.open)}
  footer={
    <ToneButton size="sm" label="Done" onPress={() => open.set(false)} />
  }
>
  <Text>Width 100%</Text>
  <Text>Height Auto</Text>
</TonePopover>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `trigger` | `JSX.Element` | 必填 | 用于切换气泡的触发器元素，弹层锚定在其位置 |
| `children` | `JSX.Element` | — | 卡片主体内容 |
| `open` | `boolean` | — | 受控可见性；未给时由内部状态管理（从 `defaultOpen` 开始） |
| `defaultOpen` | `boolean` | `false` | 非受控初始打开 |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | 首选方向（对侧无空间不足时自动翻面） |
| `align` | `"start" \| "center" \| "end"` | `"center"` | 沿该边的对齐方式 |
| `offset` | `number` | `8` | 触发器与弹层间距 |
| `margin` | `number` | `8` | 与安全区边缘保持的距离 |
| `width` | `number` | — | 卡片固定宽度（默认随内容） |
| `compact` | `boolean` | `false` | 紧凑内边距（12pt）与间距（4pt） |
| `title` | `string` | — | 头部标题 |
| `description` | `string` | — | 标题下的说明 |
| `footer` | `JSX.Element` | — | 页脚内容（右对齐行） |
| `showClose` | `boolean` | `false` | 显示右上角关闭按钮 |
| `closeLabel` | `string` | `"Close"` | 关闭按钮读屏名称 |
| `closeOnEscape` | `boolean` | `true` | Escape / Android 返回关闭（仍调用 `onCancel`） |
| `closeOnPressOutside` | `boolean` | `true` | 外部点击关闭（仍调用 `onCancel`） |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | 打开/关闭事件（触发器为 `triggerPress`，按关闭按钮为 `cancel`）；受控时需同步 `open` |
| `onOpen` / `onClose` | `() => void` | — | 显示 / 消失（含应用主动关闭） |
| `onCancel` | `() => void` | — | 用户尝试关闭（Escape、返回、外部点击），无论是否允许关闭 |
| `onPosition` | `(e: { placement; bounds; available }) => void` | — | 弹层实际落位与剩余空间 |
| `testID` | `string` | — | 卡片标识；标题 `${testID}-title`，描述 `${testID}-description`，关闭按钮 `${testID}-close`，页脚 `${testID}-footer` |
| `style` / `class` | 样式 / 类名 | — | 卡片追加样式（覆盖 `popoverLook`）/ 类名 |

## 状态与 Token

| 元素 | Token / 样式 |
|---|---|
| 卡片 | `tone-bg-popover`、1px `tone-border`、`radii.md`（10pt）、`borderCurve: continuous`、`elevation.shadowPopover`、`padding: 14`（指针）/`16`（触摸）、`gap: 8` |
| 紧凑卡片 | `padding: 12`、`gap: 4` |
| 标题 | `popoverTitleStyle`：`text.sm` × 600、`tone-ink` |
| 描述 | `popoverDescriptionStyle`：`text.xs`、`tone-ink-muted`、`lineHeight: xs × leadingBody` |
| 关闭按钮 | `ToneButton` `variant="ghost"` `size="icon-xs"`（`x`，12pt 图标） |
| 进出场 | 160ms `opacity` + `scale(0.96)`，`cubic-bezier(0.23, 1, 0.32, 1)` |

- 卡片样式在 JSX 内通过 `cardStyle()` 求值，主题切换后立即重着色。
- 受控时 `open` 变化由应用驱动；内部模式在基座 `onOpenChange` 或关闭按钮时更新。

## 无障碍

- 触发器沿用基座行为：切换气泡并在展开时向读屏上报 `expanded`（角色仍为触发器自身，例如 `button`）。
- 气泡内容随打开挂载、关闭卸载；关闭按钮为独立 `button`（默认名 `Close`）。
- Escape、Android 返回与外部点击都会先触发 `onCancel`，允许关闭时 `onOpenChange` 报告对应原因
  （`cancel`、`pressOutside`）。触摸屏气泡外的透明遮罩只关闭气泡；桌面/Web 上外部点击会继续
  传给指针下的控件（与基座一致）。
- 焦点留在触发/内容内，关闭后回到原处（基座管理）；`placement` 自动翻面并保持 `margin` 安全边距。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/popover.test.tsx`（3 个 NSH 测试）：
  - light：初始不渲染卡片；点击触发器后出现 `id:pop-basic`，标题/描述/正文/页脚文本齐全，
    触发器 `expanded: true`；卡片 `#ffffffff` 底 / `#e8e8ebff` 边 / 圆角 10；卡片位于触发器下方且
    在视口内；Done 关闭后 `onOpenChange` 记录 `done`、`expanded: false`；
  - 桌面交互（`platform: "linux"`）：Escape 关闭受控卡片并记录 `basic false cancel`（`Cancels: 1`）；
    非受控卡片外部点击关闭并记录 `plain false pressOutside`，同时外部按钮收到一次按压；
    关闭按钮关闭非受控卡片并记录 `close false cancel`；`placement="right" align="start" offset={12}`
    的 200pt 卡片落在触发器右侧 12pt 处且 `onPosition` 回报 `right`；Escape 关闭并记录 `pos false cancel`；
  - 主题切换：light 卡片 `#ffffffff`、标题 `#09090bff`；切换深色后同一触发器重新打开为
    `#1d1d20ff` 底 / `#262629ff` 边 / `#fafafaff` 标题。
- 截图：`docs/screenshots/popover/light.png`、`dark.png`（760×420）。
- 演示：`gallery/src/demos/popover.tsx`（Overlays & Menus 区段：Dimensions 触发器）。
