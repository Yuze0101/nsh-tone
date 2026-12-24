---
title: Dialog 对话框
description: ToneDialog — Tone UI 模态对话框在 nsh/base Dialog 上的实现：居中纸面卡片、scrim 遮罩、标题/描述/正文/页脚插槽、幽灵关闭按钮、受控/非受控开关、Escape/遮罩/返回取消、alertdialog 与无障碍语义。
order: 10
group: core
---

# Dialog 对话框

`ToneDialog` 把 `nsh/base` `Dialog`（模态层、焦点陷阱与归还、Escape/Android 返回/遮罩点击/
下滑取消、`role="dialog"` 与 `"alertdialog"`、读屏名称与描述）包装为 Tone 的模态卡片：

- **卡片**：`dialogCard`（`tone-bg-popover` 纸面、1px `tone-border` 描边、`radius-lg` 16pt 圆角、
  `tone-card-p` 内边距、`gapField` 间距、`shadowLg` 大号哑光阴影），宽度 `sm 360 / md 440 / lg 560`，
  `maxWidth: 100%` 在窄屏自动收缩。
- **居中与遮罩**：`Dialog` 弹出层通过 `margin: "auto"` 在模态层居中（外层 `maxWidth: "90%"`），
  遮罩为 `tone-scrim`（`backdropStyle` 可追加），可点击关闭。
- **头部**：`title`（`dialogTitleStyle`：`text-lg` 半粗、`tone-ink`、−0.015em 字距）+ `description`
  （`dialogTextStyle`：`text-sm`、`tone-ink-secondary`、正文行高），右侧为 `ToneButton` 幽灵
  `icon-sm` 关闭按钮（`x` 图标，读屏名默认 `Close`，`showClose` 可隐藏）。
- **主体与页脚**：`children` 为内容区（可放 `ToneInput` 等表单控件）；`footer` 渲染为
  `justify-content: flex-end`、`gap: 8` 的行（典型为幽灵取消 + 主操作/危险操作按钮）。

## 用法

```tsx
import { signal } from "nsh";
import { ToneButton, ToneDialog } from "nsh-tone";

const edit = signal(false);
<ToneButton label="Edit profile" onPress={() => edit.set(true)} />
<ToneDialog
  open={edit()}
  title="Edit profile"
  description="Make changes to your profile here."
  onOpenChange={(e) => edit.set(e.open)}
  footer={
    <>
      <ToneButton variant="ghost" label="Cancel" onPress={() => edit.set(false)} />
      <ToneButton label="Save" onPress={() => edit.set(false)} />
    </>
  }
>
  <ToneInput label="Name" defaultValue="Ada Lovelace" />
</ToneDialog>

// 确认型 alertdialog
<ToneDialog
  role="alertdialog"
  size="sm"
  showClose={false}
  open={confirm()}
  title="Delete note?"
  description="This action cannot be undone."
  onOpenChange={(e) => confirm.set(e.open)}
  footer={
    <>
      <ToneButton variant="ghost" label="Cancel" onPress={() => confirm.set(false)} />
      <ToneButton variant="destructive" label="Delete" onPress={remove} />
    </>
  }
>
  <Text>“Design tokens” will be permanently removed.</Text>
</ToneDialog>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 受控可见性；未给时由内部状态管理（默认关闭，除非 `defaultOpen`） |
| `defaultOpen` | `boolean` | `false` | 非受控初始打开 |
| `title` | `string` | — | 标题；同时作为读屏名称（未设 `accessibilityLabel` 时） |
| `description` | `string` | — | 标题下的说明文案；同时作为读屏描述（未设 `accessibilityDescription` 时） |
| `children` | `JSX.Element` | — | 头部与页脚之间的主体内容 |
| `footer` | `JSX.Element` | — | 页脚内容（右对齐行，`gap: 8`） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 卡片宽度 360 / 440 / 560pt |
| `role` | `"dialog" \| "alertdialog"` | `"dialog"` | 读屏角色；确认/紧急提示用 `alertdialog` |
| `showClose` | `boolean` | `true` | 是否显示头部关闭按钮 |
| `closeLabel` | `string` | `"Close"` | 关闭按钮读屏名称 |
| `closeOnEscape` | `boolean` | `true` | Escape / Android 返回是否关闭（关闭时仍调用 `onCancel`） |
| `closeOnBackdropPress` | `boolean` | `true` | 点击遮罩是否关闭（关闭时仍调用 `onCancel`） |
| `closeOnSwipe` | `boolean` | `true` | iOS/手机浏览器下滑是否关闭 |
| `autoFocus` | `boolean` | `true` | 打开时焦点是否进入首个控件 |
| `animation` | `"slide" \| "fade" \| "none"` | `"fade"` | 进出场动效 |
| `presentation` | `"fullScreen" \| "pageSheet" \| "formSheet"` | — | iOS sheet 形态（桌面/Web 忽略） |
| `onOpen` / `onClose` | `() => void` | — | 出现完成 / 移除之后 |
| `onCancel` | `() => void` | — | 用户尝试关闭（Escape、返回、遮罩、下滑），无论是否允许关闭 |
| `onOpenChange` | `(e: { open: boolean; reason: "cancel" \| "backdropPress" \| "swipe" }) => void` | — | 关闭请求或关闭按钮触发；受控时需同步 `open`（关闭按钮回调 reason 为 `"cancel"`） |
| `accessibilityLabel` / `accessibilityDescription` | `string` | `title` / `description` | 读屏名称与描述 |
| `testID` | `string` | — | 对话框根标识；卡片 `${testID}-card`，标题 `${testID}-title`，描述 `${testID}-description`，关闭按钮 `${testID}-close`，页脚 `${testID}-footer` |
| `backdropTestID` | `string` | — | 遮罩标识（测试按压遮罩边缘用） |
| `style` / `class` | 样式 / 类名 | — | 追加到卡片样式（`dialogCard` 之上）/ 卡片类名 |
| `overlayStyle` | `ViewStyle` | — | 追加到 `Dialog` 弹出层（居中容器）的样式 |
| `backdropStyle` | `ViewStyle` | — | 追加到 `tone-scrim` 遮罩的样式 |

## 状态与 Token

| 部分 | Token / 样式 |
|---|---|
| 卡片 | `tone-bg-popover`、1px `tone-border`、`radius-lg`（16pt）、`tone-card-p`、`gapField`、`elevation.shadowLg` |
| 遮罩 | `tone-scrim`（light `rgba(9, 9, 11, 0.24)` / dark 对应值） |
| 标题 | `dialogTitleStyle`：`text-lg` × 600、`tone-ink`、字距 −0.015em |
| 说明 | `dialogTextStyle`：`text-sm`、`tone-ink-secondary`、`leadingBody` |
| 关闭按钮 | `ToneButton` `variant="ghost"` `size="icon-sm"`（`x` 图标，44pt 触控热区由 look 处理） |
| 页脚 | 水平行、`justify-content: flex-end`、`gap: 8`；按钮由调用方选择 `ghost` / `primary` / `destructive` |

- 宽度 `sm/md/lg` 为 360/440/560pt，`maxWidth: "100%"` 相对弹出层收缩；弹出层 `maxWidth: "90%"`。
- 卡片样式在 JSX 内实时求值，主题切换（浅/深色、画布、强调色）后立即重着色。

## 无障碍

- 基座 `Dialog` 提供模态语义：`role="dialog"`（或 `"alertdialog"`）、`accessibilityLabel` 默认取
  `title`、`accessibilityDescription` 默认取 `description`；打开时焦点进入（`autoFocus` 默认 true），
  关闭后焦点归还触发元素，Tab 在对话框内循环。
- Escape、Android 返回、遮罩点击与下滑都会先调用 `onCancel`，再在 `closeOn*` 允许时触发
  `onOpenChange({ open: false, reason })`。
- 关闭按钮是独立 `button`（默认名 `Close`）；`showClose={false}` 时确认框仍可通过页脚按钮与
  `closeOnEscape` / `closeOnBackdropPress` 关闭。
- 标题与描述文本与读屏名称/描述一致，避免重复朗读冗余内容。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`（扫描 `src/ui` / `src/looks`）。
- 组件测试：`tests/components/dialog.test.tsx`（4 个 NSH 测试）：
  - light 非受控 `defaultOpen`：`role:dialog[Welcome]`、description、正文与页脚、`Close` 按钮；
    卡片 `#ffffffff` 底 / `#e8e8ebff` 边 / 圆角 16、宽 440；点击关闭后 `onOpenChange`
    记录 `default false cancel`；
  - 受控交互：打开 Edit profile（标题/描述/正文/页脚/宽 440），Cancel 关闭；重开后 Escape
    触发 `onCancel` 与 `onOpenChange reason cancel`；alertdialog `Delete note?`（描述、无关闭按钮、
    宽 360、`Delete permanently?` 正文），点击遮罩边缘触发 `backdropPress` 取消，Delete 按钮关闭并记录；
    Wide dialog 宽 560、`closeOnEscape={false}` 时 Escape 被拒绝（仍计入 `onCancel`），关闭按钮关闭；
  - dark：卡片 `#1d1d20ff`、边 `#262629ff`、标题 `#fafafaff`；
  - 主题切换：先以 light 挂载，关闭后切换深色再打开对话框，卡片与标题重新着色为深色。
- 截图：`docs/screenshots/dialog/light.png`、`dark.png`（760×560）。
- 演示：`gallery/src/demos/dialog.tsx`（Overlays & Menus 区段，按钮触发 Edit profile 与 Delete note 确认框）。
