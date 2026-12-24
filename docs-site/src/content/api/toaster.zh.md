---
title: Toaster 轻提示通知
description: ToneToaster — Tone UI 轻提示在 nsh/base ToastManager/ToastStack/Toast 上的实现：命令式 toast/updateToast/dismissToast、类型图标与语义色、操作/关闭按钮、自动消失、Escape/滑动关闭、展开暂停计时、指针/触摸定位与无障碍角色。
order: 17
group: feedback
---

# Toaster 轻提示通知

`ToneToaster` 是 Tone UI 的轻提示系统，基于 `nsh/base` 无外观的 `ToastManager`、
`ToastStack` 与 `Toast`：在应用根部挂载一个 `<ToneToaster />`，任意位置调用 `toast(...)`
即可显示：

- **生命周期**：`ToastManager` 驱动每条提示 `starting` → `present` → `ending`（Sonner 动效：
  400ms 进入、200ms 退出）；超时仅在 `present` 且未暂停时倒计时；50ms 定时器在有提示时推进生命
  周期，队列清空后自动停止。
- **外观**：`toastLook` 纸面卡片（`tone-bg-popover`、1px `tone-border`、`radii.lg` 16pt、
  popover 阴影、`padding: 12 × 14`、`gap: 12`）；固定 18pt 类型图标槽（`toastIconBoxStyle`，
  `toastKindTint` 着色）；`toastTitle`（`text.sm`、600、`tone-ink`）与可选 `toastText`（xs、
  `tone-ink-muted`、等宽数字）；内联 link `ToneButton`（`sm`）作为操作，ghost `ToneButton`
  （`icon-sm`、`x`）作为关闭。
- **类型**：`neutral`（bell，`tone-ink-muted`）、`success`（circle-check，`tone-success-ink`）、
  `warning`（triangle-alert，`tone-warning`）、`danger`（circle-x，`tone-danger`）、`info`
  （info，`tone-info-ink`）、`loading`（refresh-cw 旋转 360°，`tone-ink-muted`）；可用 `icon`
  覆盖图标。
- **定位**：`Overlay` 设 `pointerEvents: "box-none"`，把栈放在安全区内距边 16pt（指针：右下角
  340 宽卡片；触摸：底部安全区上方全宽最多 480）或任意 `placement` 锚点；卡片以
  `opacity-0 translate-y-4` 进入、`opacity-0 scale-95` 退出（200ms）。
- **交互**：指针右滑 / 触摸下滑超过 50pt 关闭；Escape 关闭最新一条（`closeOnEscape` 默认 true；
  `onCancel`）；指针或手指使栈展开为列表，展开期间暂停超时。滑动/手势与 `alert`/`status` 角色由
  基座 `Toast` 提供。

## 用法

```tsx
import { ToneToaster, toast, updateToast, dismissToast } from "nsh-tone";

// 在根部挂载一次：
<ToneToaster testID="toaster" />

toast({
  id: "saved",
  title: "Saved",
  description: "Theme changes applied live.",
  kind: "success",
  action: { label: "Undo", onPress: undo },
});

toast({ id: "upload", title: "Upload failed", description: "Check your connection.", kind: "danger" });

updateToast("upload", { title: "Retrying…", kind: "loading" });
dismissToast("saved");
dismissToast(); // 关闭全部
```

## `toast(options) => id`

| 选项 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `id` | `string` | 自动 `tone-toast-N` | 相同 id 再次显示会替换旧提示 |
| `title` | `string` | 必填 | 主文本 |
| `description` | `string` | — | 次级文本 |
| `kind` | `"neutral" \| "success" \| "warning" \| "danger" \| "info" \| "loading"` | `"neutral"` | 图标与语义色 |
| `icon` | `ToneIconName` | 类型默认图标 | 覆盖图标 |
| `duration` | `number` | `5000` | 停留毫秒数；`Infinity` 一直显示直到关闭 |
| `action` | `{ label, onPress?, keepsOpen? }` | — | 内联 link 按钮；`onPress` 后默认关闭，`keepsOpen` 可保持 |
| `dismissible` | `boolean` | `true` | 显示 ghost 关闭按钮 |
| `dismissLabel` | `string` | `"Dismiss notification"` | 关闭按钮读屏名称 |
| `role` | `"alert" \| "status"` | danger/warning 为 `alert`，其余 `status` | 读屏角色 |
| `onDismiss` | `() => void` | — | 提示完全离开后调用一次 |

- `updateToast(id, patch)` 原地更新 title、description、kind、icon、action、dismissible、
  dismissLabel、role 或 onDismiss（未知 id 返回 `false`）；`duration` 在推入时固定。
- `dismissToast(id?)` 开始关闭单条；省略 id 关闭全部；`dismissAllToasts()` 是无参别名。
- 同时最多显示 3 条；最新一条最靠近栈锚点，较早的折叠层在其后 `collapsedPeek` 并每层缩放
  0.05。

## `ToneToaster` Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `placement` | `ToneToastPlacement` | 指针 `bottomRight` / 触摸 `bottomCenter` | 栈锚点；最新提示最靠近 |
| `closeOnEscape` | `boolean` | `true` | Escape 关闭当前最新提示 |
| `width` | `number` | `340` | 桌面卡片宽度（触摸占满至多 480） |
| `offset` | `number` | `16` | 距视口边 / 安全区的边距 |
| `style` | `Live<ViewStyle>` | — | 栈追加样式 |
| `testID` | `string` | — | 根 Overlay 标识；提示 `${testID ?? "tone-toaster"}-toast-${id}`，操作 `-action`、关闭 `-close`、图标 `-icon` |

## 状态与 Token

| 部分 | Token / 样式 |
|---|---|
| 卡片 | `tone-bg-popover`、1px `tone-border`、`radii.lg` 16、`elevation.shadowPopover`、`paddingVertical: 12`、`paddingHorizontal: 14`、`gap: 12` |
| 标题 / 描述 | `tone-ink` 600 `text.sm` / `tone-ink-muted` `text.xs` |
| 类型图标 | neutral/loading `tone-ink-muted`、success `tone-success-ink`、warning `tone-warning`、danger `tone-danger`、info `tone-info-ink` |
| 操作 / 关闭 | `ToneButton` link `sm` / ghost `icon-sm` |
| 进出场 | 200ms 类：`opacity-0 translate-y-4` → 可见 → `opacity-0 scale-95`；滑动时 `transition-none` |
| 栈 | 桌面 340 宽；触摸全宽最多 480；边距 16 + 安全区 |

- 卡片、着色与文字样式均在 JSX 内求值，主题切换后已显示的提示即时重着色。

## 无障碍

- 每条提示带角色：danger/warning 默认 `alert`，其余 `status`；`accessibilityLabel` 为
  `title` 与可选 `description` 以 `". "` 拼接。
- 操作与关闭是真实 `ToneButton`（带读屏名称；关闭按钮默认 "Dismiss notification"，可
  `dismissible: false` 隐藏）。
- 栈中有提示时 Escape 关闭最新活动项；返回键不被捕获（基座行为）。按配置方向滑动超过 50pt
  关闭，未达阈值回弹。
- loading 图标旋转（`animate-spin`），`reduceMotion()` 开启时不旋转；进出场为 CSS 过渡，由平台缩短。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/toaster.test.tsx`（3 个 NSH 测试，桌面 `platform: "linux"`）：
  - success：卡片 `#ffffffff`、边框 `#e8e8ebff`、圆角 `[16,16,16,16]`、宽 340、图标槽 18pt、
    标题 `#09090bff` 600、描述 `#505056ff`、`role:status[Saved. Theme changes applied live.]`；
    点击 Undo 记录 `Action: Undo saved`，提示离开并记录 `Dismissed: saved`；danger 报告
    `role:alert[Upload failed. Check your connection.]`，ghost 关闭按钮可关；不可关闭的 loading
    无关闭按钮，`dismissAllToasts()` 清空；
  - 更新 + 主题：`updateToast` 替换标题/描述并移除旧标题；切换深色后卡片 `#1d1d20ff`、边框
    `#262629ff`、标题 `#fafafaff`、描述 `#b4b4baff`；
  - 自动关闭 + Escape：300ms 提示自动离开并报告 dismiss；Escape 关闭常驻 info 提示。
- 截图：`docs/screenshots/toaster/light.png`、`dark.png`（760×300；指针悬停展开 danger 与带
  Undo 的 success）。
- 演示：`gallery/src/demos/toaster.tsx`（Overlays & Menus 区段），`gallery/App.test.tsx` 覆盖
  显示并关闭一条提示。
