---
title: Copy Button 复制按钮
description: ToneCopyButton — Tone UI 复制按钮，基于 nsh/base Button + NSH Clipboard：复制文本后限时切换为对勾 / Copied（失败为 circle-x / Copy failed），读屏名称同步，支持纯图标与自定义剪贴板写入器。
order: 27
group: core
---

# Copy Button 复制按钮

`ToneCopyButton` 包装 `ToneButton`（`nsh/base` `Button`），按压时调用 NSH 的
`Clipboard.writeText(text)`（bucket A）：

- **空闲**：图标 `copy`（或 `icon`）与标签 "Copy"（或 `label`）。默认外观为
  `ToneButton variant="secondary" size="md"`；`variant` / `size` 透传给
  `ToneButton`（6 变体、8 尺寸）。
- **已复制**：写入成功后前导图标变为 `check`（或 `copiedIcon`），标签变为
  "Copied"（或 `copiedLabel`），保持 `duration` 毫秒（默认 1600，仅接受有限正数；
  重复按压会重置计时）。按钮保持原 `variant`/`size`。
- **错误**：写入器返回 `"failed"` 或抛错时，图标为 `circle-x`、标签为
  "Copy failed"（或 `errorLabel`），同一 `duration` 后回到空闲。`"written"` /
  `"requested"` 均视为成功。
- **等待中**：写入 Promise 未完成时按钮以 `loading` 传给 `ToneButton`（转圈、拒绝
  按压、保留标签且不变暗）；`onPress` 在 pending 或 disabled 时也直接忽略。
- **纯图标**：`label={null}` 在所有状态都不渲染可见文字；配合
  `size="icon"` / `"icon-sm"` / `"icon-lg"` 并设 `accessibilityLabel`（默认读屏名
  随状态变化："Copy" / "Copied" / "Copy failed"）。
- **回调**：成功后 `onCopy(text)`，失败/拒绝后 `onError(reason)`，每次状态转换
  `onStatusChange(status)`（`"idle"`、`"copied"`、`"error"`）。

## 用法

```tsx
import { ToneCopyButton } from "nsh-tone";

<ToneCopyButton text="https://tone.example/docs" />
<ToneCopyButton text="npm install nsh-tone" label="Copy command" copiedLabel="Command copied" variant="ghost" size="sm" />
<ToneCopyButton text="token-123" label={null} size="icon" accessibilityLabel="Copy token" />
<ToneCopyButton
  text={link()}
  duration={2000}
  onCopy={(value) => toast({ title: "Link copied", description: value, kind: "success" })}
/>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `text` | `Live<string>` | 必填 | 写入剪贴板的文本；可传实时 getter |
| `label` | `string \| null` | `"Copy"` | 空闲可见标签；`null` 时所有状态都隐藏标签 |
| `copiedLabel` | `string` | `"Copied"` | 成功后的可见标签与读屏名称 |
| `errorLabel` | `string` | `"Copy failed"` | 失败后的可见标签与读屏名称 |
| `icon` | `ToneIconName` | `"copy"` | 空闲前导图标 |
| `copiedIcon` | `ToneIconName` | `"check"` | 成功前导图标 |
| `variant` | `ToneButtonVariant` | `"secondary"` | 透传 `ToneButton` |
| `size` | `ToneButtonSize` | `"md"` | 透传 `ToneButton`；`label={null}` 时用 `icon*` |
| `duration` | `Live<number>` | `1600` | 已复制/错误持续毫秒；非正或非有限回退 1600 |
| `disabled` | `Live<boolean>` | `false` | 拒绝按压，经 `ToneButton` 45% 不透明 |
| `fullWidth` | `boolean` | `false` | 拉伸到行宽 |
| `writeText` | `(text) => ClipboardWrite \| void \| Promise<...>` | `Clipboard.writeText` | 写入器覆盖（自定义剪贴板/测试） |
| `onCopy` | `(text: string) => void` | — | 写入成功后触发 |
| `onError` | `(reason: unknown) => void` | — | `"failed"` 或写入 Promise 拒绝时触发 |
| `onStatusChange` | `(status: "idle" \| "copied" \| "error") => void` | — | 每次状态转换触发 |
| `accessibilityLabel` | `string \| null` | 状态标签 | 恒定读屏名覆盖 |
| `accessibilityHint` | `string \| null` | — | 读屏提示 |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |
| `testID` | `string` | — | 根按钮标识 |

## 状态与 Token

| 状态 | 图标 | 可见标签 | 读屏名称（无覆盖） |
|---|---|---|---|
| 空闲 | `icon ?? "copy"` | `label ?? "Copy"`（`label={null}` 时无） | 可见标签或 "Copy" |
| 等待 | 转圈（ToneButton loading） | 不变 | 当前状态名 |
| 已复制 | `copiedIcon ?? "check"` | `copiedLabel ?? "Copied"` | 可见标签或 "Copied" |
| 错误 | `circle-x` | `errorLabel ?? "Copy failed"` | 可见标签或 "Copy failed" |

- 颜色、边框、按压缩放、焦点光晕与禁用透明度全部来自 `ToneButton` 的 look
  （主题 token + finishes）；无需新 look 文件或颜色字面量。浅色 secondary 为
  `#ffffffff` + 边框 `#d4d4d8ff`；深色为 `#171719ff` + `#3f3f44ff`。
- 计时器在每次新状态前清理，组件卸载时经 `cleanup()` 清理。

## 无障碍

- 它是标准 `button`（`ToneButton`）：键盘激活、焦点环、禁用与等待中的 busy
  （`loading`）语义齐全。
- 可访问名称跟随可见标签（纯图标跟随状态名），因此状态变化时读屏会播报
  "Copied" / "Copy failed"；自定义 `accessibilityLabel` 则保持恒定。
- 纯图标用法应提供 `accessibilityLabel`；省略时也有默认 "Copy" 作为兜底。
- 剪贴板写入经由 `Clipboard.writeText`（受 NSH 权限/能力规则约束）；失败会可见地展示
  并通过 `onError` 上报，不静默失败。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/copy-button.test.tsx`（2 个 NSH 测试）：
  - 复制流程：默认按压把 `https://tone.example/docs` 写入测试剪贴板
    （`app.clipboardItem()?.text`），标签/读屏名变为 "Copied"，回调记录
    `status:copied|copied:…`，250ms 后 `status:idle`；ghost 自定义 `Copy command`
    → `Command copied`；纯图标无可见文字、保持 `Copy token` 名称并复制
    `token-123`；禁用按压抛 `ERR_NSH_TEST_DISABLED` 且不改剪贴板；失败写入显示
    `Clipboard blocked` + `error:clipboard write failed` 并复位；拒绝写入显示
    `Copy failed` + `reject:denied`；实时 `text` getter 在信号更新后先复制
    `first-value` 再复制 `second-value`；
  - 主题切换：secondary 由 `#ffffffff`/`#d4d4d8ff` 切到 `#171719ff`/`#3f3f44ff`，
    ghost 标签 `#323236ff` → `#d4d4d8ff`，深色 primary 为 `#fafafaff` 且仍可复制。
- 截图：`docs/screenshots/copy-button/light.png`、`dark.png`（760×190；截图前先按
  默认按钮以展示 `Copied` 状态，与变体/尺寸同屏）。
- 演示：`gallery/src/demos/copy-button.tsx`（Buttons 卡片）；gallery 测试检查
  `demo-copy-default`。
