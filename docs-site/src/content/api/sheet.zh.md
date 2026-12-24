---
title: Sheet 抽屉面板
description: ToneSheet — Tone UI 边缘抽屉在 nsh/base Sheet 上的实现：底部/顶部/左/右边缘面板、纸面圆角、scrim 遮罩、抓取条、标题/描述/正文/页脚插槽、受控/非受控开关、Escape/遮罩/下滑取消、detents 分段停靠与无障碍语义。
order: 11
group: core
---

# Sheet 抽屉面板

`ToneSheet` 把 `nsh/base` `Sheet`（边缘面板 + 遮罩、滑入/淡入动效、焦点陷阱与归还、Escape/返回/
遮罩点击/下滑取消、`detents` 分段停靠与抓取条、读屏 dialog 语义）包装为 Tone 的抽屉：

- **面板**：`sheetPanelStyle`（`tone-bg-popover` 纸面、1px `tone-border` 描边、`radius-lg` 16pt
  内侧圆角、`tone-card-p` 风格内边距 16、`gap: 12`、`shadowPopover`）；底部/顶部面板横跨全宽，
  左侧/右侧面板宽 320/360/自定义（默认 360，`maxWidth: "90%"`，不超过窗口 −48pt）。
- **遮罩**：`tone-scrim`（`backdropStyle` 可追加），点击遮罩、Escape/Android 返回触发取消。
- **抓取条**：底部面板默认显示 grabber（`sheetGrabberHitStyle` 触控区 + `sheetGrabberStyle` 36×5
  `tone-border-strong` 圆角药丸）；有 `detents` 时读屏可调节（默认名 `Sheet handle`，可用
  `grabberLabel` 覆盖），按压在停靠高度间循环。
- **头部/主体/页脚**：`title`（`dialogTitleStyle`）+ `description`（`dialogTextStyle`）+ 幽灵
  `icon-sm` 关闭按钮（`x`，默认名 `Close`）；`children` 为主体；`footer` 传入基座 `footer`，
  在面板底部右对齐（`gap: 8`），带 `detents` 时在各停靠高度始终可见。

## 用法

```tsx
import { signal } from "nsh";
import { ToneButton, ToneSheet, ToneInput } from "nsh-tone";

const open = signal(false);
<ToneButton label="Filters" onPress={() => open.set(true)} />
<ToneSheet
  open={open()}
  title="Filters"
  description="Refine the list"
  onOpenChange={(e) => open.set(e.open)}
  footer={
    <>
      <ToneButton variant="ghost" label="Cancel" onPress={() => open.set(false)} />
      <ToneButton label="Apply" onPress={() => open.set(false)} />
    </>
  }
>
  <ToneInput label="Search" placeholder="Search notes…" leadingIcon="search" />
</ToneSheet>

// 右侧详情面板
<ToneSheet
  side="right"
  width={320}
  open={details()}
  title="Details"
  description="Right side panel"
  onOpenChange={(e) => details.set(e.open)}
>
  <Text>Owner · Ada Lovelace</Text>
</ToneSheet>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 受控可见性；未给时由内部状态管理 |
| `defaultOpen` | `boolean` | `false` | 非受控初始打开 |
| `side` | `"bottom" \| "top" \| "left" \| "right"` | `"bottom"` | 面板所在/滑入边缘 |
| `title` | `string` | — | 标题；同时作为读屏名称（未设 `accessibilityLabel`） |
| `description` | `string` | — | 标题下说明文案 |
| `children` | `JSX.Element` | — | 面板主体内容 |
| `footer` | `JSX.Element` | — | 底部页脚（右对齐行；`detents` 时固定在可见面板底部） |
| `showClose` | `boolean` | `true` | 是否显示头部关闭按钮 |
| `closeLabel` | `string` | `"Close"` | 关闭按钮读屏名称 |
| `showGrabber` | `boolean` | 底部 `true`，其它 `false` | 是否显示抓取条 |
| `grabberLabel` | `string` | `"Sheet handle"` | 抓取条读屏名称 |
| `width` | `number` | `360` | 左/右面板宽度（受窗口宽度 −48 与 90% 约束） |
| `closeOnEscape` | `boolean` | `true` | Escape / Android 返回是否关闭（仍调用 `onCancel`） |
| `closeOnBackdropPress` | `boolean` | `true` | 点击遮罩是否关闭（仍调用 `onCancel`） |
| `closeOnSwipe` | `boolean` | `false` | 底部面板下滑关闭（超过 30% 高度或 800pt/s） |
| `autoFocus` | `boolean` | `true` | 打开时焦点进入首个控件 |
| `detents` | `SheetDetent[]` | — | 底部面板停靠高度（`"medium"` / `"large"` / `{ height }` / `{ fraction }`） |
| `detent` / `defaultDetent` | `SheetDetent` | — | 受控停靠高度 / 初始停靠高度（默认最小） |
| `onDetentChange` | `(e: { detent: SheetDetent }) => void` | — | 用户拖动或抓取条切换停靠高度 |
| `onOpen` / `onClose` | `() => void` | — | 完全出现 / 完全消失 |
| `onCancel` | `() => void` | — | 用户尝试关闭（Escape、返回、遮罩、下滑），无论是否关闭 |
| `onOpenChange` | `(e: { open: boolean; reason: OpenChangeReason }) => void` | — | 关闭或关闭按钮（reason `"cancel"`）；受控时需同步 `open` |
| `accessibilityLabel` | `string \| null` | `title` | 读屏 dialog 名称 |
| `testID` | `string` | — | Sheet 根标识；内容 `${testID}-content`，标题 `${testID}-title`，描述 `${testID}-description`，关闭按钮 `${testID}-close`，页脚 `${testID}-footer` |
| `style` / `class` | 样式 / 类名 | — | 追加到面板样式（`sheetPanelStyle` 之上）/ 面板类名 |
| `backdropStyle` | `ViewStyle` | — | 追加到 `tone-scrim` 遮罩 |
| `footerStyle` / `grabberStyle` | `ViewStyle` | — | 追加到页脚 / 抓取条触控区 |

## 状态与 Token

| 部分 | Token / 样式 |
|---|---|
| 面板 | `tone-bg-popover`、1px `tone-border`、`radii.lg`（16pt 内侧圆角，`borderCurve: continuous`）、`padding: 16`、`gap: 12`、`elevation.shadowPopover` |
| 遮罩 | `tone-scrim` |
| 抓取条 | 触控区 `paddingVertical: 8`、`paddingHorizontal: 32`；药丸 36×5、圆角 3、`tone-border-strong` |
| 标题 / 说明 | `dialogTitleStyle` / `dialogTextStyle` |
| 关闭按钮 | `ToneButton` `variant="ghost"` `size="icon-sm"`（`x`） |
| 页脚 | 水平行、`justify-content: flex-end`、`gap: 8`；按钮由调用方选择 |

- 底部/顶部面板：`sheetPanelStyle` 内侧两角 16pt 圆角，横跨全宽；左/右面板：高度撑满，
  宽度 `min(width, max(240, windowWidth − 48))` 且 `maxWidth: "90%"`。
- 面板样式在 JSX 内求值，主题切换后文本/图标/遮罩即时重着色。

## 无障碍

- 基座 `Sheet` 将面板作为模态 dialog：`accessibilityLabel` 默认取 `title`，焦点进入首个控件
  （`autoFocus` 默认 true）并向内循环，关闭后归还；`children` 每次打开重新构建。
- Escape / Android 返回 / 遮罩点击 / 下滑先调用 `onCancel`，再在对应 `closeOn*` 允许时通过
  `onOpenChange({ open: false, reason })` 上报（Escape 为 `cancel`，遮罩为 `backdropPress`，下滑为 `swipe`）。
- 抓取条角色为 `adjustable`，读屏可通过增减操作切换 `detents`，按压也在停靠高度间循环；
  无 `detents` 时仍显示为可操作的手柄。
- 关闭按钮为独立 `button`（默认名 `Close`）；`showClose={false}` 时仍可用页脚按钮或遮罩/Escape 关闭。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/sheet.test.tsx`（3 个 NSH 测试）：
  - light 非受控 `defaultOpen`：`role:dialog[Welcome sheet]`、标题/描述/正文/页脚、`Close` 按钮、
    抓取条 `adjustable`（`Sheet handle`）；底部面板内容 x=17、宽 866（全宽减描边与内边距）且贴底；
    点击关闭后回报 `default false cancel`；
  - 受控交互：底部面板 Escape 触发 `onCancel` 与 `bottom false cancel`；页脚 Cancel/Apply 关闭并记录；
    右侧面板宽 320（内容 x=597 宽 286）且无抓取条，Done 关闭；`closeOnEscape={false}` 时 Escape 拒绝
    关闭但仍计入 `onCancel`，头部关闭按钮可关闭；`detents` 面板抓取条 `Resize sheet` 按压切换至
    `large`；
  - dark 与主题切换：深色标题 `#fafafaff`，切回浅色后打开底部面板标题 `#09090bff`。
- 截图：`docs/screenshots/sheet/light.png`、`dark.png`（760×560）。
- 演示：`gallery/src/demos/sheet.tsx`（Overlays & Menus 区段：底部 Filters 与右侧 Details 触发）。
