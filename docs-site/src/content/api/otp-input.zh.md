---
title: OTP Input 验证码输入
description: ToneOtpInput — Tone UI 一次性验证码输入，基于 nsh/base OtpInput + looks/otp.ts：凹槽数字格、等分分组（3+3 等）、焦点格强调描边+光环、已填格强化边/底、错误红框与 error 行、masked 圆点、数字/字母数字过滤、全角归一、粘贴/自动填充、onComplete、sm/md/lg 尺寸。
order: 37
group: core
---

# OTP Input 验证码输入

`ToneOtpInput` 包装 `nsh/base` 的 `OtpInput`，外观来自 `looks/otp.ts` 的
`otpInputLook`。基座用一个透明原生输入框覆盖在数字格上并负责全部行为：输入、Backspace、
粘贴/系统短信验证码自动填充、`numeric`/`alphanumeric` 过滤与大写转换、掩码圆点、
`groups` 均分、末尾闪烁光标、单一读屏文本框与 `onComplete`。Tone 层提供：

- **凹槽数字格**：每格带 1px `tone-border-control`、`tone-bg-input` 背景、`radii.md`
  （10pt）圆角与 `inputTrough` 内阴影；填充后（`data-filled`）边框提升为
  `tone-border-strong`、底色变为 `tone-bg-subtle`；当前待输入格（`focus:`）边框
  `tone-control-accent`、底色 `tone-bg-surface` 并叠加 2pt、偏移 1pt 的
  `tone-control-accent/35` 外轮廓光环；`invalid` 时以上强调色改为 `tone-danger`
  （红边、红轮廓 `tone-danger/45`）。`transitionStyle` 对边框/底色/轮廓着色做过渡并在
  减少动效时关闭。
- **尺寸与分组**：`size="sm" | "md" | "lg"` 对应格子 **34×40 / 40×48 / 48×56pt**、
  数字 **19 / 21 / 25pt**（600 字重、行高 = 字号、`tabular-nums`、`tone-ink`）；格间距
  6 / 8 / 10pt，组间距 = 格间距 + 4（10 / 12 / 14pt）。`groups` 指定分组数量（默认 1），
  基座尽量均分（`length=6, groups=2` → 3+3；`length=4, groups=2` → 2+2，首个余数分组
  多得 1 格）。根布局横向不换行，宽高随格子自适应；`disabled` 时根整体 50% 不透明度。
- **光标**：宽度 2pt、高度约为字号的 1.05 倍、圆角 1，颜色 `tone-control-accent`
  （`invalid` 时 `tone-danger`）；由基座原生闪烁并在每次编辑后短暂常亮，减少动效时静止。
- **标签与提示**：与 ToneField 家族一致：`label` 上方 13pt 中黑标签，`required` 追加 ` *`；
  `description` 为 12pt 弱化帮助行；非空字符串 `error` 标红全部格子并显示带
  `circle-alert` 的 `role="alert"` 错误行（替换 `description`）；`error={true}` 或
  `invalid` 仅标红不显示错误行；错误清空后恢复 `description`。
- **行为（基座）**：受控 `value` + `onChange({ value })` 或非受控 `defaultValue`；应用设置的
  `value` 原样显示且不触发回调。`validationType="numeric"`（默认）只收数字（全角数字归一为
  ASCII，其余字符丢弃，满 `length` 后忽略输入）；`"alphanumeric"` 额外收 ASCII 字母并转大写。
  Backspace 删除末位；粘贴/自动填充含 `length` 个或更多数字（如 `"Your code is 123-456"`）
  时取前 `length` 位替换整串。`onChange` 每次用户编辑报告新码，`onComplete` 在用户编辑恰好填满
  最后一格后紧随触发。`masked` 时已填格显示圆点 `•`、原生字段为安全输入（读屏不读码）；
  `disabled` 时无焦点/不可编辑，读屏报告 disabled；`onFocus`/`onBlur` 透传。

## 用法

```tsx
import { signal } from "nsh";
import { ToneOtpInput } from "nsh-tone";

const code = signal("");

<ToneOtpInput
  label="Verification code"
  description="6-digit code from your authenticator"
  required
  length={6}
  groups={2}
  value={code()}
  accessibilityLabel="Verification code, 6 digits"
  onChange={({ value }) => code.set(value)}
  onComplete={({ value }) => verify(value)}
/>

<ToneOtpInput label="Backup code" length={4} groups={2} validationType="alphanumeric" />
<ToneOtpInput label="PIN" length={4} masked defaultValue="2468" accessibilityLabel="PIN" />
<ToneOtpInput label="Confirm code" length={4} error="Code does not match" />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `length` | `number` | 必填 | 格子数量（每格一个字符） |
| `validationType` | `"numeric" \| "alphanumeric"` | `"numeric"` | 数字（数字键盘）或字母数字（字母自动大写） |
| `value` | `string \| null` | — | 受控验证码（原样显示）；配合 `onChange` |
| `defaultValue` | `string \| null` | — | 非受控初始验证码 |
| `masked` | `boolean` | `false` | 已填格显示圆点、字段为安全输入（读屏不读码） |
| `disabled` | `boolean` | `false` | 禁止聚焦/编辑；根整体 50% 不透明度，读屏报告 disabled |
| `groups` | `number` | `1` | 分组数（至少 1，最多每格一组），均分格子 |
| `label` | `string` | — | 上方可见标签；`required` 追加 ` *` |
| `description` | `string` | — | 帮助行；有错误消息时视觉上由错误行替换 |
| `error` | `string \| boolean \| null` | — | 非空字符串显示错误行并标红；`true` 仅标红；`false`/`null` 无错 |
| `invalid` | `boolean` | `false` | 独立标红（不显示错误行） |
| `required` | `boolean` | `false` | 标签追加 ` *`（仅视觉） |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 格 34×40 / 40×48 / 48×56pt；字 19 / 21 / 25pt |
| `onChange` | `(event: { value: string }) => void` | — | 用户修改验证码（输入/删除/粘贴/自动填充） |
| `onComplete` | `(event: { value: string }) => void` | — | 用户编辑填满最后一格后（在 `onChange` 之后）触发 |
| `onFocus` / `onBlur` | `() => void` | — | 输入获得/失去焦点 |
| `accessibilityLabel` | `string \| null` | — | 读屏名称；缺省回退 `label`，再回退 `"Verification code"` |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 追加外层标签/格子/帮助容器样式 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到格子根样式（可覆盖 look） |
| `class` | `string` | — | 追加到格子根的类 |
| `testID` | `string` | — | 字段/输入根标识；标签 `${testID}-label`、错误行 `${testID}-error`、描述 `${testID}-description` |

## 状态与 Token（实测）

| 项 | 规则 / 浅色 / 深色 |
|---|---|
| 格子基础 | 1px `tone-border-control`、`tone-bg-input`、`radii.md`(10)、`inputTrough` 内阴影 |
| 已填格 | `tone-border-strong` 边框 + `tone-bg-subtle` 背景（`data-filled:`） |
| 当前格 | `tone-control-accent` 边框 + `tone-bg-surface` 背景 + 2pt `tone-control-accent/35` 外轮廓（偏移 1pt，`focus:`） |
| 错误态 | 全部格子 `tone-danger` 边框；当前格加 2pt `tone-danger/45` 外轮廓；错误行图标/文字 `tone-danger-ink` |
| 禁用 | 根 `opacity: 0.5`（`effectiveOpacity` 同为 0.5） |
| 数字 | `tone-ink`（浅色 `#09090bff` / 深色 `#fafafaff`），600 字重，tabular-nums，行高 = 字号；21pt（md）/19pt（sm）/25pt（lg） |
| 光标 | 2pt 宽、圆角 1，`tone-control-accent`（错误态 `tone-danger`），高度 ≈ 字号×1.05，原生闪烁 |
| 尺寸/间距 | sm 34×40 gap6/group10；md 40×48 gap8/group12；lg 48×56 gap10/group14；圆角均为 10pt |

## 无障碍与键盘

- 读屏只看到**一个**文本字段：名称取 `accessibilityLabel ?? label ?? "Verification code"`，
  值为验证码；格子对读屏隐藏；`masked` 时是安全字段（读屏不读码）。建议显式传入带位数的
  `accessibilityLabel`（如 "Verification code, 6 digits"）。
- `disabled` 时读屏报告 disabled，字段拒绝输入；当前格焦点环与光标提供视觉焦点提示。
- 键盘为平台原生输入：数字模式在手机弹出数字键盘并提示一次性验证码自动填充
  （iOS `oneTimeCode` / Android `smsOTPCode`）；字母数字模式弹全键盘并自动大写。
  光标固定在末尾；Backspace 删除末位；`Home/End` 等文本导航由平台处理。
- 错误行使用 `role="alert"`；当前未通过 `accessibilityDescribedBy` 把错误 View 绑定为字段
  描述（NSH 需要 ViewRef），错误由 alert 播报。

## 审计与验证

- 组件测试：`tests/components/otp-input.test.tsx` 3/3（入口 `tests/components/entries/otp-input.tsx`）：
  - 结构/几何/状态（浅色触摸 1000×720）：标签/说明/错误/状态文本；md 6 格 groups=2 的格子坐标
    `[0,48,96,148,196,244]`（组内 gap 8、组间 gap 12），单组 6 格 `[0,48,96,144,192,240]`，
    sm 4 格 34×40 gap6 `[0,40,80,120]`，lg 4 格 48×56 groups=2 `[0,58,120,178]`；数字 span
    21pt/600/行高 21/`#09090bff`，sm 19pt、lg 25pt；遮码显示 `••••` 同时字段值 `2468`，切换开关
    显示 `2468` 再恢复圆点；错误行 role alert、文本与 description 显隐切换、`error=true` 保持
    description；读屏名称（"Verification code, 6 digits" / "Backup code, 4 characters"）、
    disabled 节点与根 opacity（禁用 0.5 / 正常 1）、禁用输入报 `not editable` 且值保持 1234；
    切深色后数字颜色实时变 `#fafafaff`。
  - 交互（浅色触摸）：输入 `1a2` → `12`（`changes=basic:1|basic:12`，`events=basic:focus`）；
    全角 `３４` → `1234`；Backspace → `123`；续输 `45` → `12345`、`6` → `123456` 并触发
    `completes=basic:123456`；已满后再输 `7` 值/回调不变；应用设值 `999999` 与清空均不触发用户
    回调；聚焦后粘贴 `"Your code is 123-456"` → `123456` 并再次触发 `onComplete`；字母数字
    输入 `ab12cd` → `AB12`，逐次 `alnum:A|AB|AB1|AB12`，`completes` 追加 `alnum:AB12`。
  - 桌面 linux：空输入聚焦记 `basic:focus`，Tab 离开记 `basic:focus|basic:blur`，再次输入
    `12` 重新聚焦且值正确。
- 守卫：`node --test tests/look-guard.test.ts` 通过（新 look 仅 token/finishes 与 token 类）；
  `node scripts/tone.mjs audit` 通过（新增文件 0 违规；gallery demo/shot ≥12pt 且使用 helper）。
- 截图：`docs/screenshots/otp-input/{light,dark}.png`（760×310；第一行 6 位验证码 3+3 组，
  第 4 格聚焦外轮廓，默认值 `384`；Large 4 位两组 `42`；第二行 sm 遮码 PIN `2468`、
  字母数字 Backup code `A1`、Confirm code 红框 + `Code does not match` 错误行）。
- 演示：`gallery/src/demos/otp-input.tsx` 置于 Fields 卡片（NumberField 与 Select 之间，
  提示加 `OTP`）；gallery 测试断言初始 `Enter the 6-digit code`，输入 `123` 得
  `3 of 6 digits`，再输入 `a456`（字母被忽略）得 `Complete: 123456` 且值为 `123456`，按
  Clear 清空并回到 `Enter the 6-digit code`；gallery headless 高度 4460→4640，web 截图
  1100×4160→4320，已重拍 gallery light/dark。
