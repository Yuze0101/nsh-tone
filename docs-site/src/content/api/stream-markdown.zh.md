---
title: 流式 Markdown
description: "ToneStreamMarkdown —— Tone UI 的流式 AI 回复 Markdown 适配到 NSH：由 `TextView`（nsh/base）增量解析 CommonMark + GitHub Markdown（表格、任务列表、脚注、提示块、公式），以 `options.streaming` 在回复到达时修复末尾未闭合语法，并用呼吸的内联光标（`block` 0.5 × 1.05em 竖条或 `circle` 圆点，4pt 左距，−0.15em 基线偏移）跟随文本末尾；`size` 为 `sm`（14pt / 1.75 行高）或 `base`（15pt），中文 1.82 行高与 0.012em 字距；在 `.tone-prose` 排版之上叠加 Tone Streamdown 样式——accent-ink 500 下划线链接、0.86em 带边框 subtle 行内代码、surface 表格（16pt 圆角、`tone-border` 外框、subtle 表头行、13pt/600 secondary 表头、14pt 单元格、12×8 内边距）、2pt `tone-border-strong` 引用竖线与 14pt 起始内边距、16pt 分隔线边距；围栏代码块经 `ToneCodeBlock` 渲染（语言标签、复制 + 换行控件、`codeBlockMaxHeight` 默认 360、`lineNumbers` 默认关闭）；`citations` 注册 Markdown 扩展把代码之外的 `[n]` / `[^n]` 标记变成 20pt 带边框 subtle 芯片（13pt/600 secondary，role=\"button\"，本地化 \"Source n: title\" 标签），点击调用 `onSelectCitation`（无对应来源的标记保持原样字面文本）。"
order: 131
group: core
---

# 流式 Markdown

`ToneStreamMarkdown` 是 Tone 的**流式 AI 回复渲染器**：逐块增长的 Markdown 在到达时就显示格式而不闪烁，末尾带流式光标，`[1]` / `[^1]` 行内引用标记渲染为可点击芯片。Tone 封装 Streamdown + `.tone-prose`；NSH 没有 DOM/SVG，因此 look 层把 Tone 排版与 Streamdown 覆写映射到 `TextView` 部件，UI 层组合 `TextView`（增量 Markdown 解析、未闭合语法修复、按位置复用原生块）与用于围栏代码块的 `ToneCodeBlock` 以及引用自定义节点。

`looks/stream-markdown.ts` 承载文案、解析辅助、引用映射/扩展、排版部件（复用 `proseLook`）与引用/光标样式；`ui/stream-markdown.tsx` 渲染 `TextView`，传入 `renderCodeBlock`（`ToneCodeBlock`）、`renderCustom`（引用芯片）、`streamingCaret` 与解析后的 `MarkdownOptions`。导出自 `nsh-tone`（以及 looks/ui barrel）。

## 排版与样式令牌

| 部件 | 值 |
|---|---|
| 根 | `font-sans`，宽 `100%`，`minWidth: 0`；`sm` 正文 14pt（`text.caption`），`base` 15pt（`text.base`）；行高 1.75（24.5pt / 26.25pt），中文 1.82（25.48pt）与 0.012em 字距；颜色 `tone-ink`；`style` 最后合并 |
| 标题 / 列表 / 段落 | `proseLook` 缩放且 `measure: false`（h1 25、h2 21、h3 17、h4 15、h5 14、h6 13；半粗墨色带标题字距；段落底距 12pt；列表间距与标记沿用 prose） |
| 粗体 / 斜体 | 半粗 `tone-ink` / 斜体 |
| 链接 | `tone-accent-ink`，500 字重，`tone-border-strong` 下划线、偏移 3、1pt 粗细，110ms 颜色/装饰过渡 |
| 行内代码 | 等宽，正文 0.86em（sm 为 12.04pt，base 为 12.9pt），`tone-ink`，1pt `tone-border`，`subtle` 填充，`radii.sm`（6）圆角，内边距 6×2 |
| 引用块 | 上下 12pt 边距，2pt `tone-border-strong` 起始竖线，起始内边距 14pt，`tone-text-secondary`，无填充无圆角（Tone 的 Streamdown 覆写） |
| 分隔线 | 上下 16pt 边距，1pt `tone-border` 顶线 |
| 表格 | 12pt 边距；`tableGrid` 1pt `tone-border` 外框、`radii.lg`（16）圆角、`surface` 填充；表头行 `subtle` 填充；单元格内边距 12×8、14pt `tone-ink` 等宽数字、1.65 行高、`tone-border-subtle` 底线；表头 13pt/600 `tone-text-secondary`、1.5 行高、`tone-border` 底线、起始对齐 |
| 代码块 | 由 `ToneCodeBlock` 渲染：等宽 13pt / 22pt 行高、语言标签（`bash`、`ts` 等）、`Wrap` 与 `Copy`（中文 `换行` / `复制`）头部控件、`codeBlockMaxHeight`（默认 360）纵向滚动与可选行号；上下 12pt 外边距 |
| 引用芯片 | 行内居中对齐 `View`：高 20、内边距 6、1pt `tone-border`、`radii.sm` 圆角、`subtle` 填充，悬停边框 `tone-border-hover`；文字 `[index]` 13pt/600 等宽 `tone-text-secondary`；`role="button"`、可聚焦、无障碍标签 `"Source 1: title"` / `"来源 1: title"` |
| 光标 | `isAnimating` 时内联于最后一块末尾：`block` 0.5em × 1.05em（sm 为 7 × 14.7pt）圆角 1.5，`circle` 1.05em 方形胶囊圆角；`tone-ink`、4pt 左距、`verticalAlign: −0.15em`；除非减少动效，否则 `animate-pulse` |

## 流式、引用与内容逻辑

- **内容**：`children ?? content ?? ""`；默认尺寸 `sm`（长文用 `size="base"`）。
- **流式修复**：`options.streaming = parseIncompleteMarkdown !== false && mode !== "static"`。流式模式下 `**Stre`、未闭合行内代码、写到一半的链接和表格会按闭合后的样子显示；`mode="static"` 或 `parseIncompleteMarkdown={false}` 按原样解析。`TextView` 按位置保留已完成块，增长中的回复只重新解析尾部。
- **光标**：`resolveStreamMarkdownCaret(caret, isAnimating)` 对 `"block"`/`true` 返回 `"block"`，`"circle"` 返回 `"circle"`，`isAnimating` 非真时返回 `null`；光标通过 `TextView.streamingCaret` 传入，测试 ID 后缀 `-caret`。
- **代码块**：每个围栏块经 `renderCodeBlock` → `ToneCodeBlock`，语言经 `resolveStreamMarkdownCodeLanguage` 规范化（`shell`/`zsh`/`console` → `bash`，`typescript` → `ts`，`yml` → `yaml`，未知 → `text`），`showLineNumbers={lineNumbers === true}`，`copyable`/`showWrapToggle` 取 `controls`（默认 `true`），`maxHeight` 取 `codeBlockMaxHeight`（正有限值，默认 360）。
- **引用**：`buildStreamCitationMap(citations)` 按 `index` 建索引（重复后者覆盖）；`streamCitationExtensions(citations)` 在至少有一个来源时返回 `[{ name: "citation", pattern: "\\[\\^?(\\d+)\\]" }]`，使代码和链接之外的标记成为自定义节点。`renderCustom` 按捕获索引查找：有来源则渲染芯片并在按下时调用 `onSelectCitation(source)`；无来源则渲染原始标记文本（如 `[9]` 保持字面）。行内代码 `` `code [1]` `` 不会被扩展触及。
- **文案**（`resolveStreamMarkdownCopy`）：`zh*` → `{ codeCopyLabel: "复制代码", citationSource: "来源" }`；其余 `{ Copy code, Source }`。省略 `locale` 时默认 NSH `locale()`。
- **差异**：`tableMaxHeight`（默认 280）为 API 对齐而接受，但 `TextView` 表格随行数增长；`lineNumbers` 由 `ToneCodeBlock` 实现；引用芯片无悬停预览卡（点击即选中来源）；Streamdown 的下载按钮、行号栏动画、DOM 属性 `data-tone-stream-markdown`/`data-streaming` 与 HTML 透传不适用。

## 无障碍

- 根是 `TextView`（原生文本块纵列）；引用芯片为 `role="button"`、可聚焦，标签为本地化 `Source n: title` / `来源 n: title` 并随引用表更新。
- 链接经 `onLinkPress` 上报（`links="report"` 默认；`"open"` 请求平台打开外部 URL）；文本默认可选择（`selectable={false}` 关闭）。
- 流式光标对读屏隐藏（`accessible={false}`、`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`）；代码块复制/换行控件为 `ToneCodeBlock` 的本地化 `ToneButton`（`Copy`/`Wrap`、`复制`/`换行`）。

## API —— `ToneStreamMarkdown`

| 属性 | 类型 | 说明 |
|---|---|---|
| `children` | `string` | Markdown 内容（主槽位） |
| `content` | `string` | 内容别名；同时提供时 `children` 优先 |
| `mode` | `"streaming" \| "static" = "streaming"` | 流式模式修复末尾未闭合语法；静态按原样解析 |
| `isAnimating` | `boolean = false` | 回复仍在到达；为真时显示 `caret` |
| `caret` | `"block" \| "circle" \| boolean` | 动画期间的光标形状（`true` → block） |
| `parseIncompleteMarkdown` | `boolean = true` | 流式模式下修复未闭合语法 |
| `controls` | `boolean = true` | 显示代码块复制与换行控件 |
| `codeBlockMaxHeight` | `number = 360` | 代码块滚动体最大高度 |
| `tableMaxHeight` | `number = 280` | 为对齐而接受；表格随内容增长 |
| `lineNumbers` | `boolean = false` | 在代码块中显示行号 |
| `size` | `"sm" \| "base" = "sm"` | 14pt 聊天/侧栏尺度或 15pt 长文尺度 |
| `density` | `"compact" \| "default" \| "spacious"` | 密度档位（默认继承 scope 密度轴）：行高、块间距、标题字号与阅读宽度（compact 1.42/1.52 行高、72ch/40em 上限、6pt 块距与 14pt/12pt/6pt 标题边距；default 1.75/1.82、80ch/48em；spacious 1.9/2、88ch/56em） |
| `citations` | `ToneStreamCitation[]` | 行内引用来源（`id`、`index`、`title`、`domain`、`url?`、`excerpt`、`confidence?`、`publishedAt?`） |
| `onSelectCitation` | `(source: ToneStreamCitation) => void` | 点击引用芯片时调用 |
| `locale` | `string` | 文案/语言区域（`en` / `zh*`）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根的附加 class |
| `testID` | `string` | 根测试 ID；子节点后缀 `-caret`、`-citation-<index>` |
| `style` | `ViewStyle` | 最后合并的根样式 |
| `selectable` | `boolean = true` | 文本可选择复制 |
| `links` | `"report" \| "open" = "report"` | 链接按下行为 |
| `onLinkPress` | `(event: { url }) => void` | 链接按下回调 |
| `options` | `MarkdownOptions` | 额外 TextView Markdown 选项；`streaming` 默认取模式解析结果 |

## Look 导出与纯函数

`packages/tone/src/looks/stream-markdown.ts`：

- 类型：`ToneStreamMarkdownSize`、`ToneStreamMarkdownDensity`、`ToneStreamMarkdownMode`、`ToneStreamCaret`、`ToneStreamCitation`、`ToneStreamMarkdownCopy`、`StreamMarkdownLookOptions`。
- 常量：`STREAM_MARKDOWN_DEFAULT_SIZE = "sm"`、`STREAM_MARKDOWN_DEFAULT_DENSITY = "default"`、`STREAM_MARKDOWN_DEFAULT_MODE = "streaming"`、`STREAM_MARKDOWN_DEFAULT_CODE_MAX_HEIGHT = 360`、`STREAM_MARKDOWN_DEFAULT_TABLE_MAX_HEIGHT = 280`、`STREAM_MARKDOWN_CITATION_PATTERN = "\\[\\^?(\\d+)\\]"`、`STREAM_MARKDOWN_CITATION_NODE = "citation"`、`STREAM_MARKDOWN_INLINE_CODE_SCALE = 0.86`、`STREAM_MARKDOWN_BLOCK_MARGIN = 12`、`STREAM_MARKDOWN_RULE_MARGIN = 16`、`STREAM_MARKDOWN_BLOCKQUOTE_PAD = 14`、`STREAM_MARKDOWN_BLOCKQUOTE_RULE = 2`、`STREAM_MARKDOWN_TABLE_CELL_PAD_X = 12`、`STREAM_MARKDOWN_TABLE_CELL_PAD_Y = 8`、`STREAM_MARKDOWN_CITATION_HEIGHT = 20`、`STREAM_MARKDOWN_CITATION_PAD_X = 6`、`STREAM_MARKDOWN_CITATION_BORDER = 1`、`STREAM_MARKDOWN_CARET_WIDTH = 0.5`、`STREAM_MARKDOWN_CARET_HEIGHT = 1.05`、`STREAM_MARKDOWN_CARET_VERTICAL = -0.15`、`STREAM_MARKDOWN_CARET_MARGIN = 4`。
- 纯函数：`resolveStreamMarkdownCopy`、`resolveStreamMarkdownSize`、`resolveStreamMarkdownDensity`、`resolveStreamMarkdownMode`、`resolveStreamMarkdownContent`、`resolveStreamMarkdownStreaming`、`resolveStreamMarkdownControls`、`resolveStreamMarkdownCaret`、`resolveStreamMarkdownCodeMaxHeight`、`resolveStreamMarkdownTableMaxHeight`、`buildStreamCitationMap`、`streamCitationSource`、`streamCitationExtensions`、`streamCitationAriaLabel`、`streamMarkdownLook(options)`（响应式 `locale`、`zh`、`size`、`density`、`copy`、`bodySize`、`rootStyle`、`classes`、`styles`、`blockMargin`、`citationChipStyle`、`citationHoverStyle`、`citationTextStyle`、`caretStyle`）。
- `packages/tone/src/ui/stream-markdown.tsx` 另导出 `resolveStreamMarkdownCodeLanguage`、`ToneStreamMarkdown`、`ToneStreamMarkdownProps`，以及 `StreamMarkdown` / `StreamMarkdownProps` 别名。
