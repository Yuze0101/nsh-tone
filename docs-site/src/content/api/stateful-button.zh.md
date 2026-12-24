---
title: Stateful Button 多态按钮
description: ToneStatefulButton — Tone UI 多态操作按钮，基于 nsh/base Button：异步 onPress 走 idle → loading → success / error，支持逐状态标签、图标与变体覆盖、超时复位、受控 state 直接渲染及完整无障碍语义。
order: 28
group: core
---

# Stateful Button 多态按钮

`ToneStatefulButton` 在 `ToneButton`（`nsh/base` `Button`）之上加一个小型动作状态机（bucket A）：

- **非受控（默认）**：按压调用 `onPress`。若返回 Promise（thenable），进入 `loading`
  （`loadingLabel` 默认 `"<label>…"`、ToneButton 转圈、busy + 拒绝按压且不变暗），直到 Promise 落定：
  - **resolve**：进入 `success`（`successLabel` 默认 "Done"、`successIcon` 默认 `check`），触发
    `onSuccess(value)`，`duration`（默认 1600ms）后自动回到 `idle`。
  - **reject** 或 `onPress` 同步抛出：进入 `error`（`errorLabel` 默认 "Try again"、
    `errorIcon` 默认 `circle-x`），触发 `onError(reason)`，`duration` 后自动复位。
  - 返回非 Promise 的按压保持 idle（普通点击，只触发 `onPress`）；同步抛出仍会进入 `error`。
- **受控**：传 `state`（`"idle" | "loading" | "success" | "error"`）直接按该状态渲染。此时跳过
  内部转换、计时器与 `onStateChange`；按压照常透传 `onPress`，但 `disabled` 或
  `state === "loading"` 时拒绝（loading 走 ToneButton `loading` 语义）。适用于状态对照展示与
  父级自管状态机。
- **逐状态外观**：`variant`（默认 `primary`）用于 idle 与 loading；可选 `successVariant` /
  `errorVariant` 覆盖成功/错误变体（如 `successVariant="secondary"`、
  `errorVariant="destructive"`）。空闲可显示 `icon`；loading 用 ToneButton 转圈；成功/错误用各自图标。
- **计时与卸载**：每次新状态/按压都会清除复位计时器；卸载后经 `cleanup()` 清理计时器并忽略异步续体。

## 用法

```tsx
import { ToneStatefulButton } from "nsh-tone";

<ToneStatefulButton
  label="Save changes"
  loadingLabel="Saving…"
  successLabel="Saved"
  onPress={async () => save()}
/>
<ToneStatefulButton
  label="Publish"
  variant="secondary"
  icon="upload"
  successVariant="secondary"
  errorVariant="destructive"
  onPress={() => publish()}
  onError={(reason) => toast({ title: "Publish failed", description: String(reason), kind: "danger" })}
/>
<ToneStatefulButton label="Saving" loadingLabel="Saving…" state="loading" />
<ToneStatefulButton label="Done" state="success" successVariant="secondary" />
<ToneStatefulButton label="Try again" state="error" errorVariant="destructive" />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | 必填 | 空闲标签；默认 loading 标签的基础 |
| `loadingLabel` | `string` | `"<label>…"` | 等待中可见标签 |
| `successLabel` | `string` | `"Done"` | resolve 后可见标签 |
| `errorLabel` | `string` | `"Try again"` | reject/抛出后可见标签 |
| `icon` | `ToneIconName` | — | 可选空闲前导图标 |
| `successIcon` | `ToneIconName` | `"check"` | 成功前导图标 |
| `errorIcon` | `ToneIconName` | `"circle-x"` | 错误前导图标 |
| `variant` | `ToneButtonVariant` | `"primary"` | idle/loading 的 ToneButton 变体 |
| `successVariant` | `ToneButtonVariant` | `variant` | 可选成功变体覆盖 |
| `errorVariant` | `ToneButtonVariant` | `variant` | 可选错误变体覆盖 |
| `size` | `ToneButtonSize` | `"md"` | ToneButton 尺寸 |
| `state` | `ToneButtonState` | — | 受控视觉状态（`idle` / `loading` / `success` / `error`），关闭内部转换 |
| `duration` | `Live<number>` | `1600` | 成功/错误复位毫秒（有限正数，否则 1600） |
| `disabled` | `Live<boolean>` | `false` | 禁用 ToneButton（45% 不透明、拒绝按压） |
| `fullWidth` | `boolean` | `false` | 拉伸到行宽 |
| `onPress` | `() => void \| Promise<unknown>` | — | 点击处理 / 异步动作 |
| `onSuccess` | `(value: unknown) => void` | — | 异步动作的 resolve 值 |
| `onError` | `(reason: unknown) => void` | — | reject 或同步抛出原因 |
| `onStateChange` | `(state: ToneButtonState) => void` | — | 每次内部转换（不含受控 `state`） |
| `accessibilityLabel` | `string \| null` | 当前标签 | 恒定读屏名覆盖 |
| `accessibilityHint` | `string \| null` | — | 读屏提示 |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |
| `testID` | `string` | — | 根按钮标识 |

## 状态与 Token

| 状态 | 标签 | 图标 | 变体 | busy / 按压 |
|---|---|---|---|---|
| idle | `label` | `icon`（可选） | `variant` | 允许按压 |
| loading | `loadingLabel ?? label + "…"` | ToneButton 转圈 | `variant` | busy、disabled、不变暗 |
| success | `successLabel ?? "Done"` | `successIcon ?? "check"` | `successVariant ?? variant` | 允许按压；`duration` 后复位 |
| error | `errorLabel ?? "Try again"` | `errorIcon ?? "circle-x"` | `errorVariant ?? variant` | 允许按压；`duration` 后复位 |

- 所有颜色、斜角/阴影、按压缩放、焦点光晕、禁用透明度与转圈均来自 `ToneButton` 的 look（主题
  token + finishes）；无需新 look 或颜色字面量。浅色 token：primary `#09090bff`、secondary
  `#ffffffff`/边框 `#d4d4d8ff`、destructive `#ce2d32ff`；深色：primary `#fafafaff`、secondary
  `#171719ff`、destructive `#c6292eff`、secondary 标签 `#fafafaff`。
- loading 走 ToneButton `loading` 路径：即使拒绝按压也保持 100% 不透明；外部 `disabled` 仍为 45%。

## 无障碍

- 继承 `nsh/base` `Button` 的标准 `button` 角色、键盘激活与焦点环。
- 可访问名称跟随当前标签（"Save changes" → "Saving…" → "Saved" / "Try again"），变化时可被
  读屏播报；自定义 `accessibilityLabel` 则恒定。
- loading 时按钮报告 `busy` 与 `disabled`（ToneButton），读屏知晓进行中；按压被拒绝；成功/错误
  状态仍可再次按压（重试/重复）。
- `onSuccess` / `onError` 提供 resolve 值与失败原因，便于 toast 或日志。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/stateful-button.test.tsx`（2 个 NSH 测试）：
  - 流程与受控状态：静态受控按钮显示 "Idle"、"Load…"（busy、disabled）、"Done"、"Try again"
    （destructive `#ce2d32ff`）；异步保存显示 "Save…"（busy、disabled、透明度 1、再按抛
    `ERR_NSH_TEST_DISABLED`），resolve 为 "Saved"，事件
    `press:save|state:loading|state:success|success:saved`，随后复位 "Save" 并记录
    `state:idle`；同步按压保持 "Sync"（计数 1、无 loading 事件）；同步抛出进入 "Sync failed" +
    `error:sync-boom` 后复位；Promise 拒绝显示 "Request failed" + `reject-error:rejected`
    后复位；publish 显示 "Publishing…" → destructive `#ce2d32ff` 的 "Publish failed" +
    `pub-error:publish-failed` → 复位回 primary `#09090bff`；upload 成功变体 secondary
    `#ffffffff` + `up-success:uploaded` → 复位；受控 live 状态切换标签/变体、loading 时拒绝按压、
    error 时按压透传但保持 "Controlled error"、变 secondary "Controlled done"、回到
    "Controlled"；disabled 按压抛错且不记录 `press:disabled`；
  - 深色 token：primary `#fafafaff`、secondary `#171719ff`、destructive `#c6292eff`、
    secondary 标签 `#fafafaff`。
- 截图：`docs/screenshots/stateful-button/light.png`、`dark.png`（760×190；idle/loading/
  success/error 行、变体覆盖与尺寸行）。
- 演示：`gallery/src/demos/stateful-button.tsx`（Buttons 卡片，异步保存 + 受控状态药丸）；
  gallery 测试检查 `demo-stateful-save`。
