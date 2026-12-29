---
title: Prompt Composer 对话输入框
description: TonePromptComposer — Tone UI 的 AI 对话输入卡（bucket B：View/Text + Canvas + Input(multiline) + Button）：14pt 内边距卡片、聚焦/拖拽边与输入聚焦光晕、流内斜杠/引用补全列表（/ 与 @ 在光标处实时过滤、玻璃表面、头部与选项行）、附件芯片（图片预览/文件/音频、名称、大小、移除）、引用芯片（中性等宽徽章 + 类型图标 + 移除）、无边框自动增高多行输入（<640pt 16pt、44–200pt、Enter 发送 / Shift+Enter 换行 / IME 提交不发送）、页脚幽灵附件按钮、模型选择菜单、上下文百分比环与主发送/停止按钮，支持深色 token 与中英文案。
order: 89
group: core
---

# Prompt Composer 对话输入框

`TonePromptComposer` 是 Tone 的 AI 对话提示卡，在 NSH 上由 **View/Text +
Canvas + `nsh/base` Input(multiline)/Button + ToneBadge + ToneButton +
ToneDropdownMenu** 组成。

**根卡片**：`tone-bg-card`、1pt 边、16pt continuous 圆角、`shadowCard`、
14pt 内边距、零间距（子块用显式外边距）。输入聚焦时边变
`tone-control-accent`、阴影切换为 `toneInputFocusShadow()`（3pt 光环）；文件
拖过时边变 `tone-accent` 并叠加 1pt `tone-ring` 光环；边与阴影有 110ms 过渡。

**流内补全菜单**：位于输入上方、卡片内部（`marginBottom: 8`），不覆盖内容。
由光标前的 `/` 或 `@` 触发（词首或空白后），按查询串不区分大小写实时过滤
`slashCommands` 与 `mentionCandidates`。菜单为浮动玻璃表面（`glassSurfaceLook("floating")`、
16pt 圆角、1pt `tone-border`、裁切、6pt 内边距），`Scroll`
`maxHeight: 224`，标题 13pt/500 弱化（英文 `Commands (/)` / `Mentions (@)`，
中文 `命令 (/)` / `引用 (@)`）。选项是整宽 `Button`（`role="option"`，
`accessibilityState.selected`），10/6pt 内边距、8pt 圆角、8pt 间距、触控最小高
44pt；激活行 `tone-bg-selected`，悬停 `tone-bg-hover`，键盘焦点环
`focusRing()`。斜杠选项显示可选 JSX 图标、等宽 13pt/600 命令（`/` 前缀）与
13pt 弱化描述（回退 label）；引用选项显示 12pt 类型图标（file→`file-text`、
skill→`cpu`、plugin→`plug`、command→`terminal`）、等宽 13pt/500 标签与 13pt
弱化类型名。按 Enter 提交激活项（悬停项，否则第 0 项）；按 Escape 关闭菜单
（菜单打开时）或触发 `onStop`（流式输出时）。

**附件条**（`attachments` 非空时渲染，8pt 下方间距、wrap 行、gap 8）：每枚
芯片 `tone-bg-subtle` 底、8pt 圆角、最大宽 200、4pt 内边距与 8pt 结束内边距；
28×28 图标块（image 且给出 `previewUrl` 时为 `Image` 封面裁剪预览，否则
`tone-bg-surface` 方块内放 16pt `file-text` 或 audio 的 Canvas 音量字形）、
名称 13pt/500 ink 单行截断、可选大小 13pt 等宽弱化单行、20×20 移除按钮
（X 11pt + 8pt hitSlop；悬停 `tone-bg-hover`）。

**引用条**（`mentions` 非空时渲染，8pt 下方间距、wrap 行、gap 6）：中性
`ToneBadge`（胶囊、`tone-bg-subtle` 样式、1pt 边），内含 12pt 类型图标、
等宽 12pt/600 secondary 标签与 16×16 移除按钮。

**输入**：无边框透明多行 `Input`，宽度 100%、高 44–200pt（由
`onContentSizeChange` 驱动自动增高）、`padding: 0`；窗口宽 <640pt 时字号 16pt，
否则 `text.base`（15pt）；行高 `fontSize × leadingBody`，ink 文本、faint 占位、
`submitBehavior="submit"`（Enter 发送、Shift+Enter 换行、IME 提交不触发发送）。
有补全菜单打开时 Enter 先提交选项，否则在 `!streaming` 且文本非空或存在附件
时调用 `onSubmit`。

**页脚**（`marginTop: 8`、`paddingTop: 4`、wrap 行 space-between、gap 8）：
左侧为幽灵附件按钮（28×28，Canvas 回形针 14pt 图标；有 `onAddAttachment` 时
直接调用，否则有 `onFilesAdded` 时用 `Picker.pickFiles`（`multiple: true`，按
`accept` 解析过滤扩展名））、可选模型选择器（仅当 `models`、`model` 与
`onModelChange` 同时提供；ToneButton ghost sm 触发按钮 + `chevron-down`，
上行 `ToneDropdownMenu` 单选菜单：`role="menuitemradio"`、组标签行、`checked`/
`disabled` 与 `badge ?? provider` 短标签，始终显示当前选中项）、可选
`footerAccessory` 插槽（渲染在模型选择器之后、同一左侧控件组中）、可选上下文
百分比徽章（`contextPercent` 限制 0–100；`role="progressbar"`，带
`accessibilityValue { min: 0, max: 100, now, text }`；16pt Canvas 环轨道
`tone-bg-muted`、弧线从 −π/2 起按百分比绘制，`tone-accent`，>80% 转
`tone-warning`；13pt/500 等宽弱化文本）；右侧为主发送/停止按钮（28×28
primary `icon-sm`，`streaming` 时标签 Stop/停止 并显示 10×10 停止方块，否则
Send/发送 与 14pt `send` 图标；无内容且无附件时禁用，禁用态不透明度 0.45）。

拖放与粘贴：提供 `onFilesAdded` 时根 View 接收 `onFileDragEnter/Leave/Drop`，
`Input` 接收 `onPaste` 中的文件列表并回调 `File[]`。

```tsx
import { signal } from "nsh";
import { TonePromptComposer, type ToneMentionChip, type ToneSlashCommand } from "nsh-tone";

function Composer() {
  const value = signal("");
  const commands: ReadonlyArray<ToneSlashCommand> = [
    { id: "summarize", command: "summarize", label: "Summarize the thread" },
  ];
  const files: ReadonlyArray<ToneMentionChip> = [{ id: "h", label: "handbook.md", kind: "file" }];
  return (
    <TonePromptComposer
      value={value()}
      onChange={(v) => value.set(v)}
      onSubmit={() => value.set("")}
      slashCommands={commands}
      mentionCandidates={files}
      contextPercent={42}
    />
  );
}
```

## 类型

```ts
export type ToneMentionKind = "file" | "skill" | "command" | "plugin";
export type ToneAttachmentKind = "image" | "file" | "audio";

export interface ToneMentionChip { id: string; label: string; kind: ToneMentionKind }
export interface TonePromptAttachment {
  id: string; name: string; kind?: ToneAttachmentKind;
  previewUrl?: string | ImageAsset; size?: string;
}
export interface ToneSlashCommand {
  id: string; command: string; label: string;
  description?: string; icon?: JSX.Element;
}
export interface ToneModelOption {
  value: string; label: string; group?: string; provider?: string;
  description?: string; contextWindow?: string; badge?: string; disabled?: boolean;
}
export interface ToneModelParams { temperature?: number; reasoning?: boolean }
```

## API — TonePromptComposer

`TonePromptComposer`（默认导出）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string` | 必填 | 受控文本（响应式读取） |
| `onChange` | `(val: string) => void` | 必填 | 文本变化回调 |
| `onSubmit` | `() => void` | 必填 | Enter / 发送按钮提交（菜单打开时 Enter 先选选项） |
| `onStop` | `() => void` | — | 流式停止按钮与 Escape（无菜单时）回调 |
| `streaming` | `boolean` | `false` | 流式态：主按钮切为 Stop/停止 |
| `placeholder` | `string` | 中英自动 | 占位文案；同时作为输入无障碍标签默认值 |
| `mentions` | `ReadonlyArray<ToneMentionChip>` | `[]` | 引用芯片 |
| `onRemoveMention` | `(id: string) => void` | — | 点击引用移除 |
| `attachments` | `ReadonlyArray<TonePromptAttachment>` | `[]` | 附件芯片 |
| `onAddAttachment` | `() => void` | — | 附件按钮自定义处理（优先于内置拾取器） |
| `onFilesAdded` | `(files: File[]) => void` | — | 拾取器 / 粘贴 / 拖放得到文件 |
| `accept` | `string` | — | 拾取器扩展名过滤（如 `.md,.png`） |
| `onRemoveAttachment` | `(id: string) => void` | — | 点击附件移除 |
| `slashCommands` | `ReadonlyArray<ToneSlashCommand>` | — | 启用 `/` 补全候选 |
| `mentionCandidates` | `ReadonlyArray<ToneMentionChip>` | — | 启用 `@` 补全候选 |
| `onSelectSlashCommand` | `(command: ToneSlashCommand) => void` | — | 选中命令回调；提供时不插入文本 |
| `onSelectMention` | `(mention: ToneMentionChip) => void` | — | 选中引用回调；提供时不插入文本 |
| `models` / `model` / `onModelChange` | `ReadonlyArray<ToneModelOption>` / `string` / `(m: string) => void` | — | 同时提供时显示模型选择菜单 |
| `modelParams` / `onModelParamsChange` | `ToneModelParams` / `(next: ToneModelParams) => void` | — | 接收保留；温度/深度思考调节由独立 `ToneModelSwitcher` 提供 |
| `footerAccessory` | `JSX.Element \| JSX.Element[] \| string` | — | 页脚扩展控件，渲染在附件/模型控件之后、上下文徽章之前 |
| `contextPercent` | `number` | — | 上下文占用百分比（0–100 截断） |
| `stickyKeyboard` | `boolean` | — | 接受保留（NSH 自动保持聚焦输入在软键盘上方） |
| `locale` | `string` | NSH `locale()` | `zh*` 前缀 → 中文文案 |
| `accessibilityLabel` | `string \| null` | — | 根无障碍标签覆盖 |
| `class` / `className` | `string` | — | 根附加类 |
| `style` | `ViewStyle` | — | 合并到根样式 |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

测试 id 后缀：`-menu`（`-menu-heading`、`-menu-option-${index}` 及
`-option-${index}-icon`/`-command`/`-description`/`-label`/`-kind`）、
`-attachments`（`-attachment-${id}`：`-preview`/`-icon`（`-file-icon`/
`-audio-icon`）/`-name`/`-size`/`-remove`）、`-mentions`（`-mention-${id}`：
`-icon`/`-label`/`-remove`）、`-input`、`-footer`、`-attach`（`-attach-icon`）、
`-model-trigger`、`-model-menu`（行 `-model-menu-opt-${value}`，组头
`-model-menu-group-${index}`）、`-context`（`-context-ring`、`-context-text`）、
`-send`（`-send-icon` / `-stop-icon`）。

## Look 导出（`looks/prompt-composer.ts`）

- 类型：`ToneMentionKind`、`ToneAttachmentKind`、`PromptComposerLookOptions
  { focused?, dragOver?, style? }`，常量 `PROMPT_COMPOSER_MONO_FONT`。
- `promptComposerLook(options)` 返回：`rootStyle`（卡片 + 聚焦/拖拽边与阴影 +
  110ms 过渡 + style）；`menuStyle`、`menuScrollStyle`、`menuInnerStyle`、
  `menuHeadingStyle`、`optionStyle(active)`、`optionHoverStyle`、
  `optionFocusVisibleStyle`、`optionLeftStyle`、`optionIconStyle`、
  `commandStyle`、`optionDescriptionStyle`、`mentionLabelOptionStyle`、
  `optionKindStyle`；`attachmentsStyle`、`attachmentChipStyle`、
  `attachmentIconStyle`、`attachmentPreviewStyle`、`attachmentBodyStyle`、
  `attachmentNameStyle`、`attachmentSizeStyle`、`chipRemoveStyle`、
  `chipRemoveHoverStyle`、`chipRemoveFocusVisibleStyle`；`mentionsStyle`、
  `mentionBadgeStyle`、`mentionContentStyle`、`mentionIconStyle`、
  `mentionLabelStyle`、`mentionRemoveStyle`；`inputStyle()`（含 <640pt 16pt
  切换）；`footerStyle`、`footerLeftStyle`、`contextStyle`、`ringStyle`、
  `contextTextStyle`、`stopGlyphStyle`。

## 行为与无障碍

- **菜单语义**：菜单 `role="listbox"`，标签为 `Slash commands` / `Mention
  suggestions`（中文 `斜杠命令` / `引用候选项`），选项为可聚焦 `Button`
  `role="option"`，激活项 `selected`。查询串过滤命令 `command`/`label`/
  `description` 与引用 `label`/`kind`（小写包含）。
- **选中插入**：斜杠默认把光标前触发词替换为 `/command `，引用替换为
  `@label `；提供 `onSelectSlashCommand`/`onSelectMention` 时替换为空串（由回调
  接管），随后聚焦输入并关闭菜单。Escape 关闭当前菜单并记住该触发键，直到
  文本再次编辑。
- **文件**：无 `onAddAttachment` 时附件按钮调用 `Picker.pickFiles`；`accept`
  逗号分隔扩展名映射为 `Supported files` 过滤器；粘贴/拖放文件走同一
  `onFilesAdded`。
- **上下文**：`contextPercent` 截断至 0–100 并四舍五入写入 progressbar
  `accessibilityValue` 与文本；>80% 弧线使用 `tone-warning`。
- **主题**：卡片、边/阴影、菜单玻璃、芯片、徽章、输入与文本全部响应式读取
  主题 token 并跟随深浅色与强调色。

## 实测（900pt 桌面、linux、浅色）

- 主卡片（520pt 宽，单引用 handbook.md）：x=20、y=140、520×144；底
  `#ffffffff`、1pt 边 `#e8e8ebff`、16pt 圆角、双层阴影。引用条 490×22
  x=35,y=155；引用徽章 129×22 x=35,y=155（底 `#09090b0b`、胶囊 9999、边
  `#e8e8ebff`）；标签 73×16 x=62,y=158，等宽 12pt/600、行高 16、
  `#323236ff`；移除 16×16 x=141,y=158。输入 490×44 x=35,y=185。页脚
  490×32 x=35,y=237；附件按钮 28×28 x=35,y=241、图标 14×14 x=42,y=248；
  模型触发 82×28 x=71,y=241；上下文 60×28 x=161,y=241（环 16×16
  x=169,y=247、文本 22×20 x=191,y=245，13pt/500 行高 19.5
  `#505056ff`）；发送 28×28 x=497,y=241（禁用 opacity 0.45、底
  `#09090bff`、6pt 圆角）、图标 14×14 x=504,y=248。
- 无障碍：主卡组合名 `handbook.md GPT-5 42%`；输入标签
  `Ask, type / command, or @mention...`；发送 `button[Send]` 禁用；附件
  `Add attachment`；模型 `Select model`；上下文 `progressbar[Context 42%]`
  值 `42%`；引用移除 `Remove handbook.md`。
- 流式卡（无引用/附件）：520×114 x=20,y=296；发送 28×28 x=497,y=367 启用
  （非空值）；上下文 60×28 x=35,y=367 `Context 85%` / `85%`。`streaming`
  开启后发送标签 Stop、图标换 10×10 方块，按 Stop 触发 `onStop`；再次开启
  后焦点输入按 Escape 也触发 `onStop`。
- 中文回调卡（含附件/引用/上下文 120→100）：520×199 x=20,y=422；附件条
  490×47 x=35,y=437；图片芯片 155×47 x=35,y=437（预览 28×28 x=39,y=447
  标签 diagram.png）；文档芯片 134×47 x=198,y=437（图标块 28×28
  x=202,y=447、file-text 16×16 x=208,y=453、名称 58×20 x=238,y=441
  13pt/500 行高 19.5、大小 58×19 x=238,y=461 13pt/400 弱化、移除 20×20
  x=304,y=451）；音频芯片 134×36 x=340,y=443（图标块 28×28 x=344,y=447、
  音量字形 13×13 x=352,y=454、名称 58×19 x=380,y=451）；芯片底
  `#fafafaff`、10pt 圆角。引用条 490×22 x=35,y=492，四枚徽章 x=35/170/
  292/394（宽 129/116/96/83）。输入 490×44 x=35,y=522；附件按钮 28×28
  x=35,y=578；上下文 67×28 x=71,y=578（文本 29×20 x=101,y=582，标签
  `上下文 100%`、值 `100%`）。中文标签：输入占位、`添加附件`、
  `移除附件 spec.pdf`、`移除 handbook.md`。
- 补全菜单：输入 `/sum` 后卡片增高至 520×225，菜单 490×73 x=35,y=155
  （底 `#ffffffff`、16pt 圆角、边 `#e8e8ebff`），首选项 476×31 x=42,y=190
  `role="option"`、选中、`/summarize Summarize the thread`；点击后插入
  `/summarize `、菜单关闭、卡片回 520×144。输入 `@` 显示 5 项引用（file/
  skill/plugin/command 类型名与图标），输入 `hand` 过滤为 1 项，Enter 插入
  `@handbook.md `。Escape 关闭 `/rev` 菜单并失焦，卡片边回 `#e8e8ebff`、
  阴影回双层；再输入 ` hello` 后 Enter 提交回调。
- 拾取/粘贴：点附件按钮记录 picker 请求 `{ kind: "files", multiple: true,
  limit: 100, filters: [{ name: "Supported files", extensions: ["md", "png"] }],
  maxSize: 536870912 }`，选入 notes.md 生成 134×47 芯片（文本
  `notes.md12 KB`）；粘贴 PNG 文件追加 177×47 图片芯片（预览 28×28）并回调
  `onFilesAdded`；移除后附件/引用条收起，卡片回到 520×169。模型菜单行
  `role="menuitemradio"`：Claude 可选、Legacy 禁用，选中后触发按钮文本变
  `Claude`。
- 自动增高：输入 5 行后输入区 490×122、卡片 520×247；清空后回 490×44 /
  520×169。
- 深色：卡片底 `#171719ff`、边 `#262629ff`；附件芯片底 `#121213ff`；引用
  徽章底 `#ffffff13`、边 `#262629ff`；发送底 `#fafafaff`；上下文文本
  `#b4b4baff`；文档名 `#fafafaff`；聚焦边 `#fafafaff`、3pt 光环
  `#fafafa38`；菜单纸面底 `#1d1d20ff`、边 `#262629ff`、popover 两层阴影；切回浅色
  恢复 `#ffffffff` / `#e8e8ebff`。

## 与 Tone 的差异

- **菜单定位**：Tone 用 `absolute bottom-full` 把补全菜单浮在卡片上方；
  NSH 绝对定位只接受数值 `left/top/bottom` 且无溢出浮层机制，因此菜单位于
  卡片流内、输入上方（`marginBottom: 8`），展开时卡片增高。
- **键盘导航**：NSH `Input` 独占编辑键（ArrowUp/Down/Tab/Enter），祖先无法
  拦截方向键，故无活动项上下导航与 `aria-activedescendant`；Enter 提交当前
  悬停项（默认第 0 项），选项本身是可聚焦 `Button` 可逐个 Tab/点击激活。
- **Escape 行为**：Escape 经 `onKeyPress` 上报并在桌面/Web 同时使输入失焦
  （NSH 行为），无 `preventDefault`；无外部点击关闭/模态栈，仅触发词消失、
  再次编辑或失焦后关闭。
- **模型参数面板**：Tone 的完整模型切换器含 temperature/reasoning 控件；
  NSH 以行内 `ToneDropdownMenu` 单选菜单实现模型选择，`modelParams`/
  `onModelParamsChange` 仅接收保留——独立 `ToneModelSwitcher`（model-switcher）
  提供可搜索分组列表与温度/深度思考参数区。
- **上下文环**：Tone 使用独立 ProgressRing 组件；NSH 在本地以 16pt Canvas
  画环（ProgressRing 原子另列待办）。
- **字形**：内置 Lucide 子集无 paperclip、volume-2、square、circle，回形针、
  音量与停止方块用 Canvas Path2D/View 绘制；附件文件图标统一用 `file-text`
  （无扩展名配色），不回退原始 Tone 的分类图标。
- **文件入口**：Tone 使用隐藏 `<input type="file">`；NSH 用 `Picker.pickFiles`
  与 `onFileDragEnter/Leave/Drop`、`onPaste` 文件事件，无 HTML DOM。
- **动效与粘性键盘**：无菜单/芯片进出场动画；`stickyKeyboard` 仅接收保留
  （NSH 自动保持聚焦输入在软键盘上方）；无 HTML rest/`ref`/`data-*`/`key`
  透传，不导出别名。
