---
title: Chat Message 对话气泡
description: ToneChatMessage — Tone UI 的对话消息（bucket B：View/Text + ToneBadge + ToneAlert + ToneButton + ToneCopyButton）：system 居中弱化胶囊提示、user 右对齐作者/头像表头 + 最大 576pt 22pt 圆角气泡 + 复制/操作/等宽时间页脚、assistant 表头 + meta 槽 + 15pt/1.7 正文内联流式光标（`animate-pulse` 1.5×15.75pt ink 竖条）+ 中止徽章 + destructive 错误告警 + 重试/重新生成 + 引用槽 + 复制/操作/时间页脚，中英文案、深色 token。
order: 90
group: core
---

# Chat Message 对话气泡

`ToneChatMessage` 是 Tone 的会话消息组件，在 NSH 上由 **View/Text +
ToneBadge + ToneAlert + ToneButton + ToneCopyButton** 组成。三种角色：`system`、
`user`、`assistant`（未设时按 `assistant` 处理）。

**System**：根为横向居中行；胶囊 `maxWidth: 576`（Tone `max-w-xl` = 36rem）、
6pt 圆角、1pt `tone-border-subtle`、`tone-bg-subtle` 底、12/4pt 内边距；
文本 13pt/400、行高 19.5、弱化、居中、可换行。字符串内容套用 Text 样式，JSX
内容原样放入胶囊。

**User**：根为右对齐纵列（gap 6）。表头（有 `author` 或 `avatar` 时渲染）
为 4pt 水平内边距的居中行（gap 8）：`author` 13pt/500 secondary（字符串）或
JSX，随后是 `avatar` 槽。气泡 `maxWidth: 576`、22pt 圆角
（`radii.xl`）、`tone-bg-subtle` 底、16/10pt 内边距，文本 15pt/400 ink、行高
`15 × 1.625`（24.375，Tone `leading-relaxed`）。页脚（有 `copyText`、`actions`
或 `timestamp` 时渲染）为右对齐换行行（gap 8、4pt 水平内边距）：可选幽灵
`ToneCopyButton`（sm，复制/已复制/复制失败本地化）、`actions` 槽与 13pt 等宽
数字弱化 `timestamp`。

**Assistant**：根为纵向拉伸列（gap 8）。

- **表头**（有 `author` 或 `avatar` 时）：居中行 gap 8，`avatar` 在前、`author`
  在后（13pt/500 secondary/JSX）。
- **Meta**（`meta` 非空）：宽 100% 的 8pt 间距纵列，位于内容上方（推理面板、
  工具轨迹等）。
- **内容**：宽 100%，文本 15pt/400 ink、行高 `15 × 1.7`（25.5）。字符串内容
  渲染为 Text 并在 `streaming` 时把 1.5 × 1.05em（15.75pt）ink 竖条（1pt 圆角、
  `marginStart: 4`、`verticalAlign: −2.25`）作为**内联 View** 置于文本末尾，
  光标随文本换行；非字符串 JSX 内容原样渲染，流式时光标位于其下方 26pt 高的
  块包装行内。光标在非减弱动效下加 `animate-pulse`。
- **中止徽章**：`status === "aborted"` 且非流式时显示中性 `ToneBadge`「已中止
  生成 / Generation stopped」；流式中隐藏。
- **错误**：`status === "error"` 或提供 `error` 且非流式时渲染 destructive
  `ToneAlert`（paper 浅底、`tone-danger-border` 边、16pt 圆角、danger 图标）：
  错误文本（默认「生成失败，请重试。/ Generation failed. Please retry.」，
  `error` 字符串或 JSX 覆盖）在左、`onRetry` 时的 `secondary` sm 按钮「重试 /
  Retry」（`refresh-cw` 图标）在右，换行行 space-between gap 8。
- **引用**：`citations` 非空且非流式时渲染在内容下 2pt 处。
- **页脚**：非流式且存在 `copyText`/`actions`/`timestamp`/`onRetry` 时渲染为
  换行行（gap 8、`paddingTop: 2`）：幽灵 sm `ToneCopyButton`、当
  `onRetry && !hasError` 时的幽灵 sm「重新生成 / Regenerate」（`refresh-cw`
  图标）、`actions` 槽与自动靠右的 13pt 等宽数字弱化 `timestamp`。错误态下
  只保留错误告警中的 Retry，不显示 Regenerate（与其他页脚元素）。

`streaming` 为真、角色为 assistant 时根设置 `accessibilityState.busy`，隐藏
中止徽章、错误告警、引用与页脚；字符串内容 Text 同时设置
`accessibilityLabel={content}`，使该文本节点读屏名不含内联光标对象字符。

```tsx
import { ToneChatMessage } from "nsh-tone";

function Thread() {
  return (
    <>
      <ToneChatMessage role="system" content="Context compacted — 12 earlier messages summarized." />
      <ToneChatMessage role="user" author="Ada" content="Explain the 3.4.2 release timeline." timestamp="09:14" />
      <ToneChatMessage
        role="assistant"
        author="Tone"
        content="The 3.4.2 release ships on Thursday."
        streaming={false}
        copyText="The 3.4.2 release ships on Thursday."
        timestamp="09:14"
      />
    </>
  );
}
```

## 类型

```ts
export type ToneChatMessageRole = "user" | "assistant" | "system";
export type ToneChatMessageStatus = "normal" | "error" | "aborted";
```

## API — ToneChatMessage

`ToneChatMessage`（默认导出）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `role` | `ToneChatMessageRole` | 必填 | `user` / `assistant` / `system` |
| `content` | `string \| JSX.Element` | 必填 | 消息内容；字符串套用样式，JSX 原样渲染 |
| `author` | `string \| JSX.Element` | — | 表头发送者名称（13pt/500 secondary） |
| `avatar` | `JSX.Element` | — | 表头头像槽（不设尺寸；调用方自备 24pt 级头像） |
| `meta` | `JSX.Element` | — | assistant 内容上方全宽 meta 槽 |
| `citations` | `JSX.Element` | — | assistant 内容下方引用槽（非流式） |
| `timestamp` | `string` | — | 页脚等宽弱化时间 |
| `streaming` | `boolean` | `false` | 流式：内联光标 + busy，隐藏页脚/中止/错误/引用 |
| `status` | `ToneChatMessageStatus` | `"normal"` | 生命周期：aborted 徽章 / error 告警 |
| `error` | `string \| JSX.Element` | 本地化默认 | 错误文案（存在即触发错误告警） |
| `onRetry` | `() => void` | — | 错误告警中的 Retry / 页脚的 Regenerate |
| `actions` | `JSX.Element` | — | 页脚尾部操作槽 |
| `copyText` | `string` | — | 提供时页脚渲染幽灵 sm 复制按钮 |
| `locale` | `string` | NSH `locale()` | `zh*` 前缀 → 中文文案与复制标签 |
| `accessibilityLabel` | `string \| null` | — | 根无障碍标签覆盖（NSH 新增） |
| `class` / `className` | `string` | — | 根附加类 |
| `style` | `ViewStyle` | — | 合并到根布局样式 |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

测试 id 后缀：`-pill`（`-pill-text`）、`-header`（`-author`、`-avatar`）、
`-bubble`（`-bubble-text`）、`-meta`、`-content`（`-content-text`、`-caret`、
JSX 流式时 `-caret-wrap`）、`-aborted-wrap`（`-aborted`）、`-citations`、
`-footer`（`-copy`、`-regenerate`、`-actions`、`-timestamp`），以及
`-error`（`ToneAlert` 根，内部 `-error-icon`、`-error-body` 等）、其内
`-error-row` / `-error-text` / `-retry`。角色常量同时导出别名
`ChatMessage`、`ChatMessageProps`、`ChatMessageRole`、`ChatMessageStatus`。

## Look 导出（`looks/chat-message.ts`）

- 类型：`ToneChatMessageRole`、`ToneChatMessageStatus`、
  `ChatMessageLookOptions { role?, style? }`；常量
  `CHAT_MESSAGE_MAX_WIDTH = 576`。
- `chatMessageLook(options)` 返回：`rootStyle`（按角色选择 system 行 /
  user 右对齐列 / assistant 拉伸列 + 合并 style）、`systemPillStyle`、
  `systemTextStyle`、`userHeaderStyle`、`assistantHeaderStyle`、
  `avatarWrapStyle`、`authorStyle`、`userBubbleStyle`、`userBubbleTextStyle`、
  `userFooterStyle`、`metaStyle`、`contentStyle`、`assistantTextStyle`、
  `caretStyle`、`caretWrapStyle`、`abortedWrapStyle`、`errorRowStyle`、
  `errorTextStyle`、`citationsStyle`、`assistantFooterStyle`、
  `actionsSlotStyle`、`timestampStyle`、`assistantTimestampStyle`。

## 行为与无障碍

- **读屏**：根为普通 View（NSH 无 `note`/`article` 角色），组合无障碍名按顺序
  包含头部、meta、内容、引用、页脚按钮与时间，可由 `accessibilityLabel` 覆盖；
  流式 assistant 根 `busy: true`。
- **复制**：页脚 `ToneCopyButton` 写入 `copyText`，成功态 1600ms 内标签变为
  「已复制 / Copied」，中文标签随 `locale` 切换。
- **重试**：错误告警内 Retry 与普通态页脚 Regenerate 均调用 `onRetry`；错误态
  只显示 Retry，避免重复入口。
- **主题**：胶囊、气泡、文本、作者、时间、徽章、告警与幽灵按钮全部响应式读取
  主题 token 并跟随深浅色。

## 实测（900pt 桌面、linux、浅色，内容列 860pt 宽）

- System：根 860×30 x=20,y=64；胶囊 391×30 x=255,y=64（底 `#fafafaff`、
  1pt 边 `#09090b0e`、6pt 圆角）；文本 365×20 x=268,y=69，13pt/400、行高
  19.5、`#505056ff`。
- User：根 860×108 x=20,y=112；表头 62×24 x=818,y=112；作者 22×19
  x=822,y=114（13pt/500、行高 19.5、`#323236ff`）；头像 24×24 x=852,y=112；
  气泡 395×44 x=485,y=142（底 `#fafafaff`、22pt 圆角）；气泡文本 363×24
  x=501,y=152（15pt/400、行高 24.375、`#09090bff`）；页脚 190×28 x=690,
  y=192；复制 75×28 x=694；操作/Edit 55×28 x=777；时间 36×20 x=840,y=196
  （13pt/400、行高 19.5、`#505056ff`）。组合名
  `Ada A Explain the release timeline for Tone 3.4.2. Copy Edit 09:14`。
- Assistant：根 860×151 x=20,y=238；表头 860×24 y=238（头像 24×24 x=20；
  作者 29×20 x=52,y=240）；meta 860×22 x=20,y=270；内容 860×25 x=20,y=300
  （15pt/400、行高 25.5、`#09090bff`）；引用 860×18 y=333（内容 860×16
  y=335）；页脚 860×30 y=359；复制 75×28 x=20,y=361；重新生成 118×28
  x=103,y=361；操作/Share 62×28 x=229,y=361；时间 36×20 x=844,y=365。组合名
  `T Tone Reasoning · 3 steps The 3.4.2 release ships on Thursday. Migration is
  automatic for workspaces on the current schema. Sources: handbook.md Copy
  Regenerate Share 09:14`。
- 流式/中止：非流式 aborted 根 860×93 x=20,y=407；内容 860×25 y=407；徽章
  包装 860×22 y=440（徽章 137×22 x=20,y=440）；页脚 860×30 y=470；无光标。
  开启流式后根 860×25 y=407，内联光标 x=234.5,y=415 2×16（1.5×15.75、
  1pt 圆角、`#09090bff`），页脚与中止徽章隐藏、根 `busy: true`；内容 Text
  读屏名 `Streaming migration steps…`（根组合名包含内联对象字符 U+FFFC）。
  JSX 流式：根 860×42 x=20,y=746，JSX 文本 860×16 y=746，光标包装 860×26
  y=762，光标 2×16 x=24,y=767。
- 错误：根 860×113 x=20,y=518；内容 860×26 y=518；告警 860×50 x=20,y=552
  （底 `#fafafaff`、边 `#f4d1d2ff`、16pt 圆角、15×15 图标 x=35,y=569）；行
  805×28 x=60,y=563；默认文案 247×22 x=60,y=566（14pt/400、行高 22.68、
  `#323236ff`）；Retry 82×28 x=783,y=563；页脚 860×21 y=610（仅时间
  36×19 x=844,y=612），无 Regenerate。自定义错误：根 860×79 y=649；告警
  860×45 y=683；文案 224×23 x=60,y=694；无页脚/重试。
- 中文：用户根 860×104 y=806；表头 16×19 x=864,y=806；作者「林」8×19
  x=868,y=806；气泡 98×45 x=782,y=831；文本 66×25 x=798,y=841；页脚
  113×28 x=767,y=882；复制 61×28 x=771,y=882（标签「复制」）；时间 36×20
  x=840,y=886。中文错误根 860×113 y=928；告警 860×50 y=961；文案「生成失败，
  请重试。」70×23 x=60,y=975；Retry 61×28 x=804,y=972（标签「重试」）。
- 交互：Regenerate/Retry/操作分别计数（实测 retries 3、actions 2）；复制
  写入剪贴板 `Explain the release timeline for Tone 3.4.2.` / 完整回答 /
  `总结一下发布说明`，按钮标签变 `Copied` / `已复制`。
- 深色：胶囊底 `#121213ff`、边 `#ffffff0f`；气泡底 `#121213ff`；告警底
  `#121213ff`、边 `#e5484d57`；幽灵重新生成按钮边 `#00000000`；正文
  `#fafafaff`；system 文本 `#b4b4baff`；作者 `#d4d4d8ff`；时间
  `#b4b4baff`；切回浅色恢复 `#fafafaff` / `#09090b0e` / `#f4d1d2ff` /
  `#09090bff`。

## 与 Tone 的差异

- **语义元素**：Tone 使用 `<article>` 与 `role="note"`；NSH 无这些角色，根统一
  为普通 View（可选 `accessibilityLabel`），读屏以组合名称表达。
- **入场与页脚动效**：Tone 用 Motion 做消息入场（opacity/y/scale）与页脚/光标
  进出场；NSH 静态渲染，无进出场动画。
- **流式光标**：Tone 用 CSS `@keyframes tone-stream-caret` 做 0.18↔0.95 透明度
  950ms 脉动；NSH 以内联 View + `animate-pulse`（1↔0.5）实现，减弱动效时
  关闭。字符串内容的光标作为内联 View 插入 Text，因此根组合读屏名会包含一个
  对象替换字符 U+FFFC；内容 Text 自身带干净的 `accessibilityLabel`。
- **JSX 内容光标**：非字符串内容无法插入 Text 行内，光标显示在其下方 26pt 高的
  块包装行。
- **图标**：内置 Lucide 子集无 `rotate-ccw`，Retry/Regenerate 使用
  `refresh-cw`（ToneButton sm 图标 14pt；Tone 为 12pt）。
- **换行策略**：Tone 的 `.tone-wrap-phrase`（`overflow-wrap: break-word`、
  `text-wrap: pretty`、`word-break: auto-phrase`）在 NSH 无对应样式键，使用
  平台默认换行。
- **复制标签**：NSH `ToneCopyButton` 不自行本地化，ChatMessage 显式传入
  「复制 / 已复制 / 复制失败」标签。
- **容器与属性**：不透传 HTML 属性（`...rest`、`ref`、`data-*`）；新增
  `accessibilityLabel` 供 NSH 根命名；无 `key` 属性。
