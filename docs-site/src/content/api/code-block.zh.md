---
title: Code Block 代码块
description: ToneCodeBlock — Tone UI 语法高亮代码块，基于 NSH View/Text/Scroll 与 looks/code-block.ts codeBlockLook：subtle 纸面 22pt 连续圆角、语言标签或胶囊标签页（roving tablist）、换行切换与复制按钮、行号与 diff 沟槽、高亮/增删行色条、轻量 tokenizer 映射 Tone 语法配色、48pt 底部渐隐与展开/收起栏、maxHeight 双向滚动。
order: 55
group: core
---

# Code Block 代码块

`ToneCodeBlock` 是 Tone 的代码查看面板：NSH 没有等价于 Shiki 的高亮
管线，组件以 `View` / `Text` / `Scroll` 自建表面与代码行，并用一个零依赖
轻量 tokenizer（`ui/code-block-tokens.ts`）近似 Tone 的 Shiki CSS 变量配色。
外观来自 `looks/code-block.ts` 的 `codeBlockLook`，全部使用 `tone-*` 主题
token，随 `setColorScheme` 实时切换深浅色，无颜色字面量。

- **纸面表面**：根 View 为 `width: "100%"`、`minWidth: 0`、
  `overflow: "hidden"`、`tone-bg-subtle` 填充、1pt `tone-border`、22pt
  `borderRadius`（`radii.xl`）+ `borderCurve: "continuous"`。实测浅色：
  `#fafafaff` 填充、`#e8e8ebff` 边框、圆角 `[22,22,22,22]`；深色切换为
  `#121213ff` 填充、`#262629ff` 边框。
- **头部**：`width: "100%"`、横向 row、`space-between`、居中、`gap: 8`、
  内边距 12/6、1pt `tone-border` 底边。单片段模式左侧为语言标签
  （等宽 13pt/500 `tone-ink-secondary`、单行、水平内边距 4，testID
  `${testID}-label`）；多标签模式为胶囊标签条（`role="tablist"`，
  可访问名 `"Code tabs"` / `"代码标签页"`，testID `${testID}-tabs`）。
  右侧动作组 `gap: 6` 放换行切换 `ToneButton`（ghost、sm、
  `selected={wrapped}`，标签 `"Wrap"` / `"换行"`，可访问名
  `"Toggle line wrap"` / `"切换自动换行"`，testID `${testID}-wrap`）与
  `ToneCopyButton`（ghost、sm，标签 `"Copy"` / `"复制"`、已复制
  `"Copied"` / `"已复制"`，testID `${testID}-copy`，复制当前激活标签的
  完整源码；实测切到 CSS 标签后剪贴板为 `/* Tone tokens */…`，切到 JSON
  标签后为 JSON 源码）。`showWrapToggle={false}` / `copyable={false}`
  可隐藏对应按钮。
- **标签页**：`tabs: ToneCodeTab[]`（`{ id, label, code, language?,
  highlightLines?, addedLines?, removedLines? }`）时每项渲染为
  `role="tab"`、`focusable`、`accessibilityState.selected` 的胶囊
  View（testID `${testID}-tab-${id}`），内边距 12/4、桌面最小高 28 / 触屏
  44、`borderRadius: 9999`、激活 `tone-bg-selected` 背景 + 等宽 13pt/600
  `tone-ink` 文字，未激活等宽 13pt/500 `tone-ink-secondary` 文字，背景
  110ms 过渡、悬停 `tone-bg-hover`、按下 86% 不透明度、焦点
  `focusRing()`。点击或 `onPress` 选择并恢复焦点；键盘支持
  ArrowRight / ArrowLeft 循环、Home 首项、End 末项（含 IME 守卫），切换
  标签会重置收起状态。代码区包在 `role="tabpanel"`（testID
  `${testID}-panel`）。单片段模式使用 `code` + 可选 `title` /
  `language`，此模式没有 tabpanel 包装。
- **代码行**：激活片段按 `\n` 拆行；每行 View testID `${testID}-line-${i}`
  （0 起始索引）为横向 row、顶部对齐、右侧内边距 14；普通行左内边距 14，
  带标记的行（highlighted/added/removed）左内边距 12 并加 2pt 左边框。
  代码文字等宽 13pt、行高 **22**、`tone-ink`（testID
  `${testID}-code-${i}`），默认不换行（`flexShrink: 0` +
  `numberOfLines: 1`）并横向滚动；换行开启后 `flexGrow: 1 / flexShrink: 1
  / minWidth: 0`，文字在表面宽度内折行（实测长行由 22pt 变为多行且宽度
  小于 640pt）。空行以内联空格占位以保持行高。每行 token 依次嵌套
  `<Text>` 递增样式，拼接文本严格还原源行（tokenizer 带逐行重建校验
  兜底）。
- **行号与 diff 沟槽**：`showLineNumbers` 默认 true；
  `startingLineNumber` 默认 1，行号 Text（testID
  `${testID}-lineno-${i}`）等宽 12pt、行高 22、右对齐、等宽数字、最小宽
  `max(2, 最大行号位数) × 7.2pt`、右外边距 12，颜色按行类型取
  `tone-ink-faint`（浅 `#64646b` / 深 `#94949b`）、`tone-success-ink`、
  `tone-danger-ink` 或 `tone-accent-ink`。当片段有 `addedLines` /
  `removedLines` 或语言为 `diff` 时显示 diff 沟槽（testID
  `${testID}-diff-${i}`，宽 12pt、右外边距 8、居中、600 字重）：增行
  `+`（`tone-success-ink`）、删行 `−`（`tone-danger-ink`）、普通行空格
  透明。`highlightLines` / `addedLines` / `removedLines` 使用**显示行号**
  （即与 `startingLineNumber` 对齐的 1 起始文件行号；实测
  `startingLineNumber={10}` + `highlightLines={[11]}` 高亮第 2 行即显示
  11 的行）。`diff` 语言还把 `+` / `-` 开头行自动判为 added/removed，
  `@@`、`diff `、`index `、`+++`、`---` 为 meta。标签级
  `highlightLines/addedLines/removedLines` 优先于组件级属性。
- **高亮/增删行样式**：highlighted 左侧 2pt `tone-accent` 边 +
  `tone-accent-soft` 填充（浅 `#f4f4f5ff` / 深 `#fafafa1a`）；added
  `tone-success` + `tone-success-soft`（浅 `#eef8f3ff` / `#1a7e64ff`
  边）；removed `tone-danger` + `tone-danger-soft`（浅 `#fdf1f2ff` /
  `#ce2d32ff` 边）。
- **语法配色（`tokenStyle`）**：浅 / 深实测对照如下（文字 token 默认
  继承 `tone-ink`，即浅 `#09090bff` / 深 `#fafafaff`）：

  | Token 种类 | Token | 浅色 | 深色 |
  |---|---|---|---|
  | plain | `tone-ink` | `#09090b` | `#fafafa` |
  | keyword / meta | `tone-ai-ink` | `#524ec2` | `#b1a9ff` |
  | string / add | `tone-success-ink` | `#156f57` | `#1fd8a4` |
  | comment（斜体） | `tone-ink-faint` | `#64646b` | `#94949b` |
  | number / constant | `tone-warning-ink` | `#8a4f00` | `#ffca16` |
  | function / type / tag / property | `tone-info-ink` | `#1d5796` | `#70b8ff` |
  | attribute / parameter / remove | `tone-danger-ink` | `#bf2328` | `#ff9592` |
  | punctuation / operator | `tone-ink-muted` | `#505056` | `#b4b4ba` |
  | link | `tone-accent-ink` | `#09090b` | `#fafafa` |

  `highlight={false}` 关闭 tokenizer，整行以 `tokenStyle("plain")`
  显示。tokenizer 内置语言：`tsx/ts/jsx/js`、`css`、`html`、`json`、
  `yaml`、`markdown/md`、`bash/sh`、`python/py`、`sql`、`go`、`rust/rs`、
  `swift`、`kotlin/kt`、`diff`、`text`；未指定 `language` 时按标签文件名
  （如 `card.tsx`、`tokens.css`、`change.diff`、`notes.txt`）或代码首行
  推断（`{`→json、`SELECT`→sql、`def`→python、`fn`→rust 等，兜底
  `text`）。支持行注释、跨行块注释与 HTML 注释状态、JSX/HTML 标签名、
  属性与字符串、Python 三引号、Markdown 标题/行内代码/粗体/链接、diff
  元信息。tokenizer 始终保证每个源行字符逐一还原。
- **收起与展开**：`maxVisibleLines` 指定收起时可见行数（夹取至少 1）；
  `collapsible` 单独开启时默认可见 **16** 行；实际行数超过上限才显示
  收起栏。收起时只渲染前 N 行（后续行不挂载，实测第 6 行隐藏），代码区
  底部覆盖 48pt 渐隐层（testID `${testID}-scrim`，`linear-gradient(to
  top, tone-bg-subtle 0%, transparent 100%)`、`pointerEvents: "none"`、
  `accessibilityElementsHidden`）；底部为整宽收起栏（testID
  `${testID}-collapse`、`role="button"`、`focusable`、
  `accessibilityState.expanded`、最小高桌面 36 / 触屏 44、内边距 12/6、
  顶边 1pt `tone-border`、`tone-bg-subtle`、悬停 `tone-bg-hover`、按下
  86%、焦点 `focusRing()`、背景 110ms 过渡），内容为 13pt `chevron-down`
  图标（展开时 rotate 180deg、110ms transform 过渡）+ 13pt/500
  `tone-ink-secondary` 文案：收起态 `"Show all N lines"` / `"展开全部 N
  行"`，展开态 `"Collapse code"` / `"收起代码"`。展开后渲染全部行并隐藏
  渐隐层；再次按压收起。收起/展开无网格行高动画，直接增减行。
- **最大高度**：`maxHeight`（number 或数字 px 字符串，`parseFloat`
  解析）时在代码区外加纵向 `Scroll`（testID `${testID}-vscroll`，`width:
  "100%"`、`maxHeight`），内层仍是横向 `Scroll`（testID
  `${testID}-scroll`），实现双向滚动并保持表头固定（实测 132pt 时
  vscroll 盒高 132）。
- **无障碍与 testID**：根 `${testID}`；派生 `${testID}-header`、
  `-label`、`-tabs`、`-tab-${id}`、`-panel`、`-wrap`、`-copy`、`-body`、
  `-scroll`、`-vscroll`、`-line-${i}`、`-lineno-${i}`、`-diff-${i}`、
  `-code-${i}`、`-scrim`、`-collapse`。`locale` 以 `zh` 开头切换中文
  标签（实测 `换行`、`复制`、`展开全部 20 行`）。
- **与 Tone 的差异**：
  - 无 Shiki；tokenizer 为逐行轻量实现（块注释/HTML 注释有跨行状态，
    但多行模板字符串、多行普通字符串不保持状态；未识别语言回退
    `text`）；配色按 Tone 的 Shiki CSS 变量近似映射，个别细节（如 CSS
    `solid`/`top` 等关键字归为 tag 色、TS 解构参数不着色）可能与
    Shiki 略有差异。
  - 无 `ToneTransitionPanel` 标签切换滑动动画；切换标签会重置收起状态。
  - 换行切换使用带文字的 ghost 按钮（图标子集缺少 `wrap-text`），
    收起/展开为离散显示隐藏 + 箭头旋转，无 CSS grid-rows 高度动画。
  - 代码结构为 View/Text 而非 `<pre><code>`；行号与 diff 沟槽为 Text
    而非伪元素；`maxHeight` 只接受数字或数字 px 字符串；复制按钮复制
    当前标签完整源码。
  - 收起栏与标签页的悬停/按下/焦点环沿用 Tone 的 110ms 与 `focusRing()`
    约定；标签栏无自动溢出滚动。

## 用法

```tsx
import { ToneCodeBlock } from "nsh-tone";

<ToneCodeBlock
  tabs={[
    { id: "tsx", label: "card.tsx", code: tsxSource, highlightLines: [4], addedLines: [9] },
    { id: "css", label: "tokens.css", code: cssSource },
  ]}
/>;

<ToneCodeBlock
  title="motion.ts"
  language="ts"
  code={source}
  collapsible
  maxVisibleLines={6}
  maxHeight={240}
/>
```

## 验证记录

- 组件测试 `tests/components/code-block.test.tsx` **5/5**（入口
  `tests/components/entries/code-block.tsx`，760×3000，桌面 Linux，浅/深
  切换）：表面/头部/标签角色与选中、行号与 token 配色（keyword、number、
  function、string、punctuation、comment、plain）、高亮/增行/删行填充与
  左侧 2pt 边、diff 沟槽与深色切换恢复；标签切换 CSS/JSON、CSS
  property、自定义属性与数字配色、剪贴板随当前标签更新、Home/End/
  ArrowRight/ArrowLeft 键盘；起始行号 10/11/12 与显示行号高亮、行内增删
  高亮、`diff` 语言 meta/`-`/`+`、纯文本模式（无行号/无高亮/无按钮）；
  默认换行与切换后的行高/行宽；收起只渲染 6 行 + 渐隐层 + 展开全部 20
  行/收起代码 + 展开全部行与 `expanded` 状态、maxHeight vscroll 高 132、
  中文标签。
- 画廊 `gallery/src/demos/code-block.tsx` 位于 Data Table 之后的 **Code
  Block 卡片**：三标签 TSX/CSS/JSON 片段（高亮 + 行内增删）+ 收起状态的
  `motion.ts`。`gallery/App.test.tsx` **3/3**（扫描区段含 `Code Block
  代码块`；切换 CSS 标签；展开/收起 `motion.ts`）。因新卡片改变
  flex-wrap 排布，gallery headless 高度 7680→**8770**（footer 实测底部
  8748），Web 截图 1100×7330→**1100×8260**（footer 实测底部 8239）。
- 截图：`docs/screenshots/code-block/{light,dark}.png`（760×780）包含标签
  栏、语言标签、行号、语法配色、第 4 行高亮、第 8/9 行增删 diff、40pt
  渐隐与展开栏；两套深浅色均目检确认；`docs/screenshots/gallery/{light,
  dark}.png` 重拍。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` 全仓 219 文件 **0 违规**
  （0 MUST · 0 SHOULD）；完整 `node scripts/run-tests.ts` 通过；strict 门禁
  无违规。
