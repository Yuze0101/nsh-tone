---
title: Confirm Dialog 确认对话框
description: ToneConfirmDialog — Tone UI 确认对话框，基于 nsh/base Dialog role="alertdialog" + looks/confirm-dialog.ts：360/440/560pt 纸面卡片、危险图标块、默认危险态、取消/确认页脚、加载/禁用门控、受控或内部开关、Escape 取消、遮罩/下滑默认不关闭与读屏语义。
order: 43
group: core
---

# Confirm Dialog 确认对话框

`ToneConfirmDialog` 在 `nsh/base` `Dialog`（始终 `role="alertdialog"`）之上提供
确认型提示框：纸面卡片复用 `looks/overlay.ts` 的 `dialogCard` /
`dialogTitleStyle` / `dialogTextStyle` / `backdropStyle`，头部图标块、文案列与
页脚由 `looks/confirm-dialog.ts` 的 `confirmDialogLook` 提供。Tone 层提供：

- **卡片与遮罩**：与 `ToneDialog` 相同的纸面（`tone-bg-popover` 底、1px
  `tone-border` 边、16pt `radii.lg` continuous 圆角、`tone-card-p` 内边距、
  `gapField` 间距、`shadowLg` 大号哑光阴影）；宽度 `sm 360`（默认）/
  `md 440` / `lg 560`，`maxWidth: 100%` 自适应窄屏；外层 `margin: "auto"`、
  `maxWidth: "90%"` 居中；`tone-scrim` 遮罩。
- **无关闭按钮的 alertdialog**：不显示头部 X 按钮；读屏角色固定
  `"alertdialog"`，名称默认 `title`、描述默认 `description`（可用
  `accessibilityLabel` / `accessibilityDescription` 覆盖）。动作只来自页脚
  Cancel / Confirm，避免误触右上角关闭。
- **危险图标块**：`destructive` 时默认显示 36×36 图标块（`radii.md` 10pt 圆角、
  1px 边），浅色 `tone-danger-soft` `#fdf1f2ff` / `tone-danger-border`
  `#f4d1d2ff`，深色 `#cf2e3329` / `#e5484d57`，内为 18pt `triangle-alert`
  `tone-danger-ink`。`icon` 可换任意 `ToneIconName`（如 `trash`、`circle-alert`）
  或传 `null` 关闭图标块；非危险态显式给 `icon` 时使用中性图标块
  （`tone-bg-subtle` `#fafafaff` + `tone-border` `#e8e8ebff` + `tone-ink-muted`）。
  图标块与标题/描述列间距 12pt，标题 17pt/600 `tone-ink`（−0.015em 字距），
  描述 13pt `tone-ink-secondary`、正文行高（实测 21.06pt）；`children` 为可选
  详情区（位于头部与页脚之间，自绘内容请使用 token 颜色，如
  `tone-ink-secondary`）。
- **页脚动作**：`Cancel`（`cancelVariant` 默认 `ghost`，`cancelLabel` 默认
  `"Cancel"`，`showCancel={false}` 可隐藏）在左，`Confirm`（`confirmLabel`
  默认 `"Confirm"`；`destructive` 时 `variant="destructive"` 否则 `primary`，
  可用 `confirmVariant` 覆盖）在右，右对齐、`gap: 8`、`flexWrap: "wrap"`；
  实测桌面 28pt、触摸 32pt（`size="sm"` ToneButton）。打开时自动聚焦首个控件
  ——默认落在 **Cancel**（安全默认）；`showCancel={false}` 时落在 Confirm。
- **确认门控**：`loading` 让 Confirm 进入 ToneButton 加载态（`busy: true`、
  `disabled: true`、spinner、拒绝按压），`disabled` 仅禁用 Confirm（`busy:
  false`）；两者都不触发 `onConfirm`、不关闭对话框，Cancel 仍可用。适合异步
  提交时保持对话框打开直到应用关闭。
- **安全默认**：`closeOnEscape` 默认 `true`（Escape / Android 返回 = 取消），
  `closeOnBackdropPress` 默认 **`false`**、`closeOnSwipe` 默认 **`false`**，
  避免破坏性确认被误点遮罩/下滑带过；三者均可显式打开。即使关闭被 `closeOn*`
  拒绝，基座仍把尝试通过 `onCancel` 上报，但不调用 `onOpenChange`，对话框保持
  打开。
- **回调语义**：
  - 按 Cancel：调用 `onCancel()`，非受控时内部关闭，并调用
    `onOpenChange({ open: false, reason: "cancel" })`。
  - 按 Confirm（非加载/禁用）：调用 `onConfirm()`，非受控时内部关闭，并调用
    `onOpenChange({ open: false, reason: "confirm" })`；受控时可在此关闭
    `open`。
  - 基座关闭请求（Escape/返回 → `"cancel"`、遮罩 → `"backdropPress"`、下滑 →
    `"swipe"`）：先调用 `onCancel()` 尝试通知；允许关闭时非受控内部关闭并转发
    相同 `onOpenChange`（`ToneConfirmDialogReason =
    DialogChangeReason | "confirm"`）。
  - 受控 `open` 完全由应用持有；`defaultOpen` 仅用于非受控初始打开。

## 用法

```tsx
import { signal } from "nsh";
import { ToneButton, ToneConfirmDialog } from "nsh-tone";

const open = signal(false);
const deleting = signal(false);
const status = signal("Idle");

<ToneButton label="Delete workspace" variant="destructive" onPress={() => open.set(true)} />
<ToneConfirmDialog
  open={open()}
  destructive
  title="Delete workspace?"
  description="This action cannot be undone. All boards and files will be removed."
  confirmLabel="Delete forever"
  loading={deleting()}
  onCancel={() => status.set("Kept workspace")}
  onConfirm={() => status.set("Deleted workspace")}
  onOpenChange={(e) => open.set(e.open)}
>
  <Text style={{ fontSize: 13, color: String(token("tone-ink-secondary")) }}>
    “Design tokens” and 24 files will be permanently removed.
  </Text>
</ToneConfirmDialog>;

// 中性确认：主按钮 + 自定义图标
<ToneConfirmDialog
  open={archive()}
  icon="circle-alert"
  title="Archive project?"
  description="You can restore it from the archive."
  confirmLabel="Archive"
  onConfirm={archiveProject}
  onOpenChange={(e) => archive.set(e.open)}
>
  <Text>12 files and 3 boards will be archived.</Text>
</ToneConfirmDialog>;
```

### 非受控与带详情

```tsx
<ToneConfirmDialog
  defaultOpen
  showCancel={false}
  closeOnBackdropPress
  size="md"
  title="Continue?"
  description="Some settings will reset to defaults."
  confirmLabel="Continue"
/>
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | — | 受控可见性；未给时由内部状态管理（初始关闭，除非 `defaultOpen`）。 |
| `defaultOpen` | `boolean` | `false` | 非受控初始打开。 |
| `title` | `string` | 必填 | 标题，同时作为读屏名称（未设 `accessibilityLabel` 时）。 |
| `description` | `string` | — | 说明文案，同时作为读屏描述（未设 `accessibilityDescription` 时）。 |
| `children` | `JSX.Element` | — | 头部与页脚之间的可选详情内容（自绘内容请使用 token 色）。 |
| `confirmLabel` | `string` | `"Confirm"` | 确认按钮文案。 |
| `cancelLabel` | `string` | `"Cancel"` | 取消按钮文案。 |
| `destructive` | `boolean` | `false` | 危险确认：确认按钮用 `destructive` 变体，默认显示 danger 图标块。 |
| `confirmVariant` | `ToneButtonVariant` | `destructive` / `primary` | 覆盖确认按钮变体。 |
| `cancelVariant` | `ToneButtonVariant` | `"ghost"` | 取消按钮变体。 |
| `showCancel` | `boolean` | `true` | 是否显示取消按钮。 |
| `icon` | `ToneIconName \| null` | danger → `"triangle-alert"`，否则 `null` | 图标块中的 Lucide 图标；`null` 隐藏图标块。 |
| `loading` | `boolean` | `false` | Confirm 显示加载态（忙、禁用、拒绝按压），对话框保持打开。 |
| `disabled` | `boolean` | `false` | 禁用 Confirm（不进入忙态）。 |
| `size` | `"sm" \| "md" \| "lg"` | `"sm"` | 卡片宽度 360 / 440 / 560pt。 |
| `closeOnEscape` | `boolean` | `true` | Escape / Android 返回请求取消。 |
| `closeOnBackdropPress` | `boolean` | `false` | 遮罩按压请求取消。 |
| `closeOnSwipe` | `boolean` | `false` | 下滑请求取消。 |
| `autoFocus` | `boolean` | `true` | 打开时聚焦首个控件（默认 Cancel）。 |
| `animation` | `"slide" \| "fade" \| "none"` | `"fade"` | 进出场动效。 |
| `presentation` | `"fullScreen" \| "pageSheet" \| "formSheet"` | — | iOS sheet 形态（桌面/Web 忽略）。 |
| `onOpen` / `onClose` | `() => void` | — | 出现完成 / 移除之后。 |
| `onCancel` | `() => void` | — | Cancel 按钮、Escape、返回，或被 `closeOn*` 拒绝的关闭尝试。 |
| `onConfirm` | `() => void` | — | 按下可用 Confirm（非 loading/disabled）。 |
| `onOpenChange` | `(e: { open: boolean; reason: DialogChangeReason \| "confirm" }) => void` | — | 关闭请求或确认后回调；受控时需同步 `open`。 |
| `accessibilityLabel` | `string` | `title` | 覆盖读屏名称。 |
| `accessibilityDescription` | `string` | `description` | 覆盖读屏描述。 |
| `testID` | `string` | — | 对话框根标识；卡片 `${testID}-card`，头部 `-header`、图标 `-icon`、文案列 `-copy`、标题 `-title`、描述 `-description`、详情 `-body`、页脚 `-footer`、取消 `-cancel`、确认 `-confirm`。 |
| `backdropTestID` | `string` | — | 遮罩标识（测试按压遮罩边缘用）。 |
| `style` / `class` | `Live<ViewStyle>` / `string` | — | 追加到卡片样式（`dialogCard` 之上）/ 卡片类名。 |
| `overlayStyle` / `backdropStyle` | `ViewStyle` | — | 追加到居中弹出层 / `tone-scrim` 遮罩的样式。 |

导出：`ToneConfirmDialog`（默认导出同名）、`ToneConfirmDialogProps`、
`ToneConfirmDialogSize`、`ToneConfirmDialogReason`。look：
`looks/confirm-dialog.ts` 的 `confirmDialogLook`（`headerStyle`、
`iconTileStyle`、`iconTint`、`copyStyle`、`footerStyle`、`bodyStyle`），已从
`nsh-tone` 导出。

## 状态与 Token（实测）

| 部位 | 浅色 | 深色 |
| --- | --- | --- |
| 卡片 | 底 `#ffffffff` / 边 `#e8e8ebff` / 圆角 16 | 底 `#1d1d20ff` / 边 `#262629ff` / 圆角 16 |
| 标题 | `#09090bff` 17pt / 600 | `#fafafaff` 17pt / 600 |
| 描述 | `#323236ff` 13pt / 行高 21.06 | `#d4d4d8ff` 13pt |
| 危险图标块 | 底 `#fdf1f2ff` / 边 `#f4d1d2ff` / 圆角 10 | 底 `#cf2e3329` / 边 `#e5484d57` |
| 中性图标块 | 底 `#fafafaff` / 边 `#e8e8ebff` | 同 token 深色值 |
| Confirm 主按钮 | `#09090bff` | `#fafafaff` |
| Confirm 危险按钮 | `#ce2d32ff` | `#c6292eff` |
| Cancel 幽灵按钮 | 透明底、聚焦态 3 层焦点环 | 透明底、同焦点环 |

实测布局（900×900、Linux 桌面）：`sm` 卡片 360×130 居中于 x=270 y=385；内边距
21pt（卡片 x+21、y+21）；危险图标块 36×36 位于 (291,406)，标题 x=339（图标 +
12pt），标题 y=407、描述 y=433（描述 2 行高 42）；页脚 x=291 y=466 宽 318 高
28，Cancel 与 Confirm 各高 28pt、间距 8pt，Confirm 右缘 = 卡片右缘 − 21。
带详情的中性卡片 360×158（详情位于 y=451 高 16），页脚 y=480。`md` 卡片宽
440（x=230），`lg` 卡片宽 560（x=170，带详情高 160、详情宽 518）。触摸平台
按钮高 32pt（截图 760×440 中卡片 360×198）。

## 无障碍与键盘

- 对话框始终 `role="alertdialog"`，读屏名称 `accessibilityLabel ?? title`，
  描述 `accessibilityDescription ?? description`；不渲染头部关闭按钮，读屏
  树只有 Cancel / Confirm 两个按钮（`showCancel={false}` 时仅 Confirm）。
- 打开时基座将焦点移入并限制在对话框内（焦点陷阱），关闭后归还触发元素；
  `autoFocus` 默认聚焦第一个控件 Cancel（实测 Cancel 视图带 3 层聚焦环），
  避免破坏性确认默认落在危险按钮上。
- Escape 与 Android 返回：默认请求取消；`closeOnEscape={false}` 时只触发
  `onCancel` 尝试，对话框保持打开。遮罩按压与下滑默认不关闭；开启后分别以
  `backdropPress` / `swipe` 关闭并调用 `onCancel`。
- `loading` 时 Confirm 报告 `disabled: true`、`busy: true` 并拒绝按压（测试
  驱动按压抛 `ERR_NSH_TEST_DISABLED`）；`disabled` 报告 `disabled: true`、
  `busy: false`；Cancel 保持可用。
- 页脚按钮顺序 Cancel → Confirm，标签由 `cancelLabel` / `confirmLabel`
  提供；键盘 Tab 在对话框内循环，Enter/Space 激活按钮由基座 `Button` 提供。

## 审计与验证

- 组件测试：`tests/components/confirm-dialog.test.tsx` **5/5**（入口
  `tests/components/entries/confirm-dialog.tsx`，浅色 900×900、平台 Linux；
  8 个 fixture）：
  1. 非受控危险确认：`role:alertdialog[Delete note?]` 名称/描述/按钮、
     无 Close；卡片 360×130 坐标、圆角 16、纸面 token、阴影；图标块 36×36
     位置与 danger token；标题 17pt/600 与描述 13pt 颜色；页脚 28pt 右对齐、
     Confirm `#ce2d32ff`、Cancel 自动聚焦 3 层环；默认遮罩尝试只记录
     `default:cancel` 不关闭，Cancel 关闭并记录
     `cancel|open:false:cancel`。
  2. 受控中性/无取消/加载/禁用：Archive 对话框无图标、带详情（360×158，
     详情高 16）、主按钮 `#09090bff`，Cancel → `cancel|open:false:cancel`，
     重开后 Confirm → `confirm|open:false:confirm`；无取消变体只剩 Continue
     且中性图标块 `#fafafaff`/`#e8e8ebff`；loading 时 Confirm `disabled` +
     `busy`、按压抛 `ERR_NSH_TEST_DISABLED`、日志不变、Cancel 关闭；disabled
     时 `disabled` 且 `busy:false`、按压被拒、Cancel 关闭。
  3. 关闭路径与尺寸：`md` 440 开启遮罩取消 → `cancel|open:false:backdropPress`；
     重开 Escape → `cancel|open:false:cancel`；`closeOnEscape={false}` 时
     Escape 仅 `escape:cancel` 且保持打开、Cancel 后关闭；`lg` 560 带详情、
     danger 图标块与 `#ce2d32ff` 确认，默认 Escape 关闭。
  4. 深色初始：卡片 `#1d1d20ff`/`#262629ff`、标题 `#fafafaff`、描述
     `#d4d4d8ff`、图标块 `#cf2e3329`/`#e5484d57`、危险确认 `#c6292eff`；
     Cancel 关闭。
  5. 非受控 Confirm 关闭并记录 `default:confirm|open:false:confirm`；切换深色
     后打开 Archive，卡片/标题/描述/主按钮实时变色（`#1d1d20ff`/`#fafafaff`/
     `#d4d4d8ff`/`#fafafaff`）。
- 画廊：`gallery/src/demos/confirm-dialog.tsx` 位于 **Overlays & Menus 卡片**
  （DialogDemo 与 SheetDemo 之间）：预览卡含状态行 `demo-confirm-status`、
  Archive project（中性带详情）与 Delete workspace（危险危险态）两个触发按钮；
  归档取消显示 `Archive cancelled`，删除确认显示 `Workspace deleted`。
  `gallery/App.test.tsx` **3/3** 通过（交互用例验证上述两条确认流程）。
  画廊 headless 高度 5560→**5720**，Web 截图 1100×5260→**1100×5420**；
  light/dark 重拍并目视确认页脚完整。
- 截图：`docs/screenshots/confirm-dialog/{light,dark}.png`（760×440）：
  危险对话框打开在预览卡片之上（scrim 后可见标题区、两个触发按钮与状态行）：
  360×198 卡片（触摸按钮 32pt）、danger 图标块、标题/描述换行、详情文案、
  Cancel 自动聚焦焦点环、红色 Delete forever；深浅色均目视复查。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` **171 文件 0 违规**
  （0 MUST · 0 SHOULD）；`looks/confirm-dialog.ts`、UI、demo、shot 无颜色
  字面量。全量 harness `node scripts/run-tests.ts` **ALL PASS 17/17**。
