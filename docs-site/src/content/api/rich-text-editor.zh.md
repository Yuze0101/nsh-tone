---
title: Rich Text Editor 富文本编辑器
description: ToneRichTextEditor — Tone UI 富文本编辑器，基于 nsh/base RichEditor + looks/rich-text-editor.ts：凹槽编辑框、可换行格式工具栏（标记/标题/列表/引用/代码块/撤销重做）、StarterKit 默认会话、Markdown/HTML/文本种子内容、标题/正文/引用/代码排版、label/description/error/invalid/required、只读/禁用与外部编辑器会话。
order: 42
group: core
---

# Rich Text Editor 富文本编辑器

`ToneRichTextEditor` 包装 `nsh/base` 的 `RichEditor`，外观来自
`looks/rich-text-editor.ts` 的 `richTextEditorLook`，格式工具栏由
`ToneToolbar` / `ToneToolbarGroup` / `ToneToolbarSeparator`、`ToneToggle`
与 `ToneButton` 组成。基座拥有完整的文档模型、编辑、键盘、输入法、选择、
拖拽、剪贴板和屏幕阅读器语义；Tone 层提供：

- **凹槽编辑框**：`tone-bg-input` 底、1px `tone-border-control` 边、10pt
  圆角（`radii.md`，continuous 曲线）、`inputTrough` 内阴影、`overflow:
  hidden` 裁切工具栏与文档到圆角内。悬停边框 `tone-border-hover`；编辑器或
  工具栏获得焦点（`RichEditor.onFocus` / 外层 `onFocusIn`）时边框变
  `tone-control-accent` 并叠加 3pt `inputFocusRing`（共 2 层阴影）；`invalid`
  时边框 `tone-danger` + 3pt `dangerFocusRing`（危险态聚焦仍保持危险边框与
  光环）；`disabled` 时 `tone-bg-disabled` 底、`tone-border` 边、50% 不透明度。
  只读（`editable={false}`）不压暗边框，仅禁用编辑与工具栏。
- **格式工具栏**：位于编辑框顶部的 `tone-bg-subtle` 条带，底部 1px
  `tone-border` 分隔线，水平内边距 6pt、垂直 4pt、间距 2pt；`ToneToolbar`
  使用 `ghost` + `sm` + `wrap` + `fullWidth`，按 `Text style`（B / I / U / S /
  `</>`）、`Blocks`（H1 / H2 / H3 / • / 1. / Quote / `{}`）、`History`（Undo /
  Redo）三组排列，组间 `ToneToolbarSeparator size="sm"`。窄宽度时组作为整体
  换行。每个按钮都有完整可读名称（Bold、Italic、Underline、Strikethrough、
  Inline code、Heading 1–3、Bullet list、Numbered list、Blockquote、Code
  block、Undo、Redo）。切换型按钮当下选区处于对应标记/块时 `pressed` 为真；
  所有按钮在命令 `can()` 为假或编辑器不可编辑时禁用。工具栏可通过
  `toolbar={false}` 隐藏，或用 `toolbarActions` 只保留子集，`toolbarLabel`
  可改工具栏读屏名称（默认 `"Formatting"`）。
- **文档排版**：`RichEditor` 的 `styles`（可被 `editorStyles` 合并覆盖）：
  - 内容区：内边距 12pt / 10pt，正文 14pt / 行高 22pt、`tone-ink`。
  - 段落：14/22，段距 `marginBottom: 6`。
  - 标题：H1 24/32、H2 20/28、H3 16/24，字重 600（遵循 TONE-003，不使用
    超过 600 的加粗）；标题上下留 4/6pt 间距。
  - 列表：无序 `paddingLeft: 22`、有序 `paddingLeft: 24`，列表项间距 0，
    列表底部 6pt；项目符号与序号用 `tone-ink-muted`，序号
    `tabular-nums`。
  - 引用：左侧 2pt `tone-border-strong` 竖线、`paddingLeft: 12`、底部 6pt，
    块内文字继承 `tone-ink-muted`。
  - 代码块：`tone-bg-subtle` 底、1px `tone-border` 边、`radii.sm` 圆角、
    内边距 12/8pt、底部 6pt，等宽字体 13/20pt、`tone-ink`。
  - 标记：`bold` 字重 600、`italic` 斜体、`underline` 下划线、`strike` 删除线、
    `code` 等宽 13pt + `tone-bg-subtle` 底、`link` `tone-info-ink` + 下划线。
  - 编辑器部件：光标与 gap/drop 光标 `tone-primary`，选区/节点选区
    `tone-bg-selected`，占位符 `tone-ink-faint`，组合输入带下划线，
    `bulletMarker` 600 字重 muted，`orderedMarker` muted `tabular-nums`，
    任务复选框 16×16 4pt 圆角 + `tone-border-control` 边，勾选符号 12pt 600。
- **会话与种子内容**：不传 `editor` 时 Tone 自建
  `createRichEditor({ extensions: [StarterKit.configure()], content, format,
  editable })`，`format` 支持 `"text"`（默认）、`"markdown"`、`"html"`；
  卸载时自动 `dispose()`。传入外部 `editor` 时直接共享该会话（不释放），
  此时 `content`/`format` 被忽略；外部调用 `setContent` / `insertContent` /
  命令都会实时反映到视图与工具栏（`revision`/`selectionUpdate` 订阅刷新）。
  工具栏命令映射：标记 → `toggleMark(name)`；H1/H2/H3 →
  `toggleNode("heading", "paragraph", { level })`；无序/有序列表 →
  `toggleList(list, "listItem")`；引用 → `toggleWrap("blockquote")`；代码块 →
  `command("toggleCodeBlock")`（依赖 `StarterKit`）；撤销/重做 → 核心
  `undo()` / `redo()`。未知命令或外部会话缺少对应扩展时安全降级为不可用，
  不抛异常。
- **字段外壳**：可选 `label`（13pt/500 `tone-ink`，`required` 追加 ` *`）、
  `description`（12pt/400 `tone-ink-muted`）、`error`/`invalid`（错误行含
  12pt `circle-alert` 图标 + 12pt `tone-danger-ink` 文本，`role="alert"`；
  有错误消息时替换 description；`error={true}`/`invalid` 仅标红并保留
  description）。外层纵向堆叠间距 6pt；`minHeight` 默认 120pt，`maxHeight`
  可选（超出后文档在编辑器内部滚动）。
- **占位符**：`placeholder` 默认 `"Write something…"`，传 `null` 隐藏；
  仅在可编辑的空文本块显示（基座 `showOnlyWhenEditable`/`showOnlyCurrent`/
  `includeChildren` 可调）。

## 用法

```tsx
import { signal } from "nsh";
import { ToneRichTextEditor, type ToneRichTextEditorAction } from "nsh-tone";

const revision = signal("0");

<ToneRichTextEditor
  label="Release notes"
  required
  description="Markdown content · live formatting toolbar"
  format="markdown"
  content={"# Release notes\n\nA **short** summary with *emphasis*."}
  minHeight={140}
  maxHeight={280}
  onChange={({ change }) => revision.set(String(change.revision))}
/>;
```

### 自定义工具栏

```tsx
const actions: ToneRichTextEditorAction[] = ["bold", "italic", "heading2", "undo"];

<ToneRichTextEditor
  label="Summary"
  toolbarActions={actions}
  placeholder="Write a note…"
  accessibilityLabel="Summary editor"
  error="Add a title"
/>
```

### 外部会话与 Ref

```tsx
import { createRichEditor, StarterKit, type RichEditorRef } from "nsh/base";
import { ToneRichTextEditor } from "nsh-tone";

const editor = createRichEditor({
  extensions: [StarterKit.configure()],
  content: "## Draft\n\nShared **session**.",
  format: "markdown",
});

let ref: RichEditorRef | null = null;
<ToneRichTextEditor
  label="Shared document"
  editor={editor}
  editorRef={(r) => { ref = r; }}
  onChange={({ change }) => console.log(change.revision)}
/>;

// 编辑器外部操作：editor.setContent(...)、editor.insertContent(...)、ref.focus()/blur()
```

### 只读、禁用与无工具栏

```tsx
<ToneRichTextEditor label="Readonly" editable={false} content="Selectable but fixed" />
<ToneRichTextEditor label="Locked" disabled format="markdown" content="> Read-only excerpt" />
<ToneRichTextEditor label="Quote" toolbar={false} format="markdown" content="> Quoted only" />
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `editor` | `RichEditorSession \| null` | — | 外部编辑器会话；不传时 Tone 自建 `StarterKit` 会话并负责释放。建议配合 `key` 更换会话。 |
| `content` | `string` | `""` | 自建会话的初始内容（传 `editor` 时忽略）。 |
| `format` | `"text" \| "markdown" \| "html"` | `"text"` | `content` 的解析格式。 |
| `placeholder` | `string \| null` | `"Write something…"` | 空文本块的占位符；`null` 隐藏。 |
| `editable` | `boolean` | `true` | 文档是否可编辑；`false` 仍可选择和复制。 |
| `disabled` | `boolean` | `false` | 禁用编辑与工具栏并压暗编辑框。 |
| `label` | `string` | — | 字段标签；`required` 时显示 ` *`。 |
| `description` | `string` | — | 帮助文本（被字符串 error 替换）。 |
| `error` | `string \| boolean \| null` | — | 错误消息或仅标红；字符串时错误行 `role="alert"`。 |
| `invalid` | `boolean` | `false` | 独立标记无效（保留 description）。 |
| `required` | `boolean` | `false` | 在标签后追加必填星号。 |
| `minHeight` | `number` | `120` | 编辑区最小高度（pt）。 |
| `maxHeight` | `number` | — | 编辑区最大高度（pt），超出后文档内部滚动。 |
| `toolbar` | `boolean` | `true` | 是否显示格式工具栏。 |
| `toolbarActions` | `readonly ToneRichTextAction[]` | 全部 14 项 | 工具栏动作子集（按 Text style / Blocks / History 分组并保持固定顺序）。 |
| `toolbarLabel` | `string` | `"Formatting"` | 工具栏读屏名称。 |
| `accessibilityLabel` | `string \| null` | `label` → `placeholder` → `"Rich text editor"` | 编辑器读屏名称。 |
| `onChange` | `(e: { change: { revision: number } }) => void` | — | 文档/状态修订变化（基座事件）。 |
| `onSelectionChange` | `(e: { selection }) => void` | — | 选区变化。 |
| `onFocus` / `onBlur` | `() => void` | — | 编辑器获得/失去焦点（同时驱动编辑框焦点环）。 |
| `onCompositionChange` | `(e: { composing: boolean }) => void` | — | 输入法组合开始/结束。 |
| `onReadonlyInput` | `() => void` | — | 只读时键入字符的通知。 |
| `onPasteFiles` | `(e: { paste: RichEditorPastedFiles }) => void` | — | 粘贴文件（由应用决定插入方式）。 |
| `onContentSizeChange` | `(e: { contentSize }) => void` | — | 文档排布尺寸变化。 |
| `onScroll` | `(e: { offset, contentSize, size }) => void` | — | 编辑器滚动状态变化。 |
| `autoFocus` | `boolean` | `false` | 挂载时获取焦点。 |
| `autoCorrect` / `autoCapitalize` | `boolean` / `AutoCapitalize` | 基座默认 | 透传基座文本输入选项。 |
| `showOnlyWhenEditable` / `showOnlyCurrent` / `includeChildren` | `boolean` | 基座默认 | 透传占位符显示规则。 |
| `focusMode` | `string \| null` | `"all"` | 透传 `focusedNode` 部件选取方式。 |
| `editorRef` | `RichEditorRef \| ((ref) => void)` | — | 转发基座 ref（focus/blur/docJson/selection/scrollToPosition 等）。 |
| `editorStyles` / `editorClasses` | `RichEditorStyles` / `RichEditorClasses` | — | 合并/追加到 Tone 文档样式与类。 |
| `wrapperStyle` | `Live<ViewStyle>` | — | 外层标签/编辑器/帮助堆叠的附加样式。 |
| `style` / `class` | `Live<ViewStyle>` / `string` | — | 编辑框附加样式/类。 |
| `testID` | `string` | — | 根 id；派生 `-label`、`-frame`、`-toolbar`、`-editor`、`-error`、`-description`，以及动作 id（如 `-bold`、`-heading1`、`-undo`）。 |

导出：`ToneRichTextEditor`（默认导出同名）、`TONE_RICH_TEXT_ACTIONS`、
`ToneRichTextAction`、`ToneRichTextEditorProps`、`RichTextFormat`。样式由
`looks/rich-text-editor.ts` 的 `richTextEditorLook` 提供（已从
`nsh-tone` 导出）。

## 状态与 Token（实测）

以下为浅色 / 深色实测值（组件测试与 `nsh-tone` token）：

| 部位 | 浅色 | 深色 |
| --- | --- | --- |
| 编辑框底 | `#ffffffff` | `#121213ff` |
| 编辑框边（静息） | `#8c8c91ff` | `#6d6d73ff` |
| 编辑框边（聚焦） | `#09090bff`（+ Ring 3pt） | `#fafafaff`（+ Ring `#fafafa38`） |
| 编辑框边（无效） | `#ce2d32ff`；聚焦环 `#ce2d322e` | `#cb3c41ff` |
| 禁用框 | 底 `#09090b0a`、边 `#e8e8ebff`、不透明度 0.5 | 底 `#ffffff0b`、边 `#262629ff`、不透明度 0.5 |
| 工具栏条 | 底 `#fafafaff`、下边 `#e8e8ebff` | 底 `#121213ff`、下边 `#262629ff` |
| 正文 / 标题 | `#09090bff` | `#fafafaff` |
| 引用文字 / description | `#505056ff` | `#b4b4baff` |
| 占位符 | `#64646bff` | `#94949bff` |
| 链接 | `#1d5796ff` | `#70b8ffff` |
| 错误文字 | `#bf2328ff` | `#ff9592ff` |

实测布局：420pt 宽编辑框 → 编辑器 418pt；工具栏 67pt（两组换行），编辑器
高度 186pt（6 块 Markdown 样例），最小 120pt（空编辑器），`maxHeight=220`
长文档恰好 220pt 且内部滚动；220pt 窄框工具栏 97pt。工具栏作为组整体换行，
组内按钮不拆行。

## 无障碍与键盘

- 编辑器由基座呈现为 `role="textbox"`，名称按 `accessibilityLabel` → `label`
  → `placeholder` → `"Rich text editor"` 回退；`value` 为各文本块以换行连接
  的纯文本（空文档时为空串，占位符在屏幕上以零宽前缀绘制）。
- 工具栏为 `role="toolbar"`，默认名称 `Formatting`；三个 `role="group"`
  分别为 `Text style`、`Blocks`、`History`；切换按钮为 `role="button"` 并报告
  `pressed: "true" | "false"`（无障碍状态），Undo/Redo 在历史不可用时报告
  `disabled: true`；只读/禁用时所有按钮 `disabled: true`，按压禁用按钮抛
  `ERR_NSH_TEST_DISABLED`。
- 错误行 `role="alert"`，包含错误文本；字符串 error 不渲染 description。
- 聚焦编辑框显示 accent 边框 + 3pt 光环；通过 ref `blur()` 后恢复静息边框；
  点击工具栏会使编辑器失焦（基座按钮语义），随后 `type` / 点击文档重新聚焦。
- 所有编辑按键、Markdown 输入规则、撤销/重做快捷键、输入法组合、选区和
  剪贴板由基座 `RichEditor` 原生提供；工具栏的 roving focus、方向键与
  Enter/Space 激活由 `nsh/base` `Toolbar` / `Toggle` / `Button` 提供。

## 审计与验证

- 组件测试：`tests/components/rich-text-editor.test.tsx` **5/5**（入口
  `tests/components/entries/rich-text-editor.tsx`，浅色 1600×2600、平台
  Linux；覆盖 13 种状态/格式入口）：
  1. 渲染：标签/描述/错误/占位符、13 个 fixture 的布局（420/220 宽工具栏
     67/97pt、编辑器最小 120、上限 220、引用 x=47 vs 正文 x=33）、框/工具栏/
     禁用/只读 token、工具栏分组与无障碍名称、自定义/隐藏工具栏、HTML 与
     文本格式、标题 H1/H2/H3 字号行高、粗体/斜体/下划线/删除线/行内代码/
     链接样式、代码块等宽 13/20、引用 muted。
  2. 交互：聚焦环、加粗存储标记得以输入 `X`（字重 600）、`onChange` 修订、
     undo/redo 值还原、ref blur/focus 环切换、禁用按钮报错、只读与禁用键入
     不改文档。
  3. 块工具栏：H1/H2 切换、无序/有序列表开合、引用包/解（x=47↔33 与
     muted↔ink）、代码块开合（13/20 等宽）、点击已有引用/列表项的 active 与
     升降。
  4. 外部会话：工具栏 Bold/Italic/Underline/Strike/Code 与 H2/BulletList/
     OrderedList/Blockquote/CodeBlock 的 Markdown 与状态镜像（例如
     `# **External**`、`~~***External***~~`、`- Open **boldword** and tail.`、
     围栏代码块），undo/redo 深度，`setContent`/`insertContent` 外部变更同步，
     selection 全部选中 `sel:all`。
  5. 无效聚焦环 `#ce2d322e`、深色主题切换（框/工具栏/文字/引用/链接/代码/
     错误/占位符/禁用框/深色聚焦环）。
- 画廊：`gallery/src/demos/rich-text-editor.tsx` 位于 **Textarea 卡片**
  （TextareaDemo 下方以分隔线隔开，hint 更新为 `counter · error · ghost ·
  auto-grow · rich text`）：Markdown 种子内容 + 必填标签 + 描述 + 全量工具栏
  + 修订状态行 `Draft · revision N`。`gallery/App.test.tsx` **3/3** 通过，
  交互用例验证 H1 切换 24↔14pt、引用色 `#505056ff`↔ink、输入 `!` 与修订号
  变化。画廊 headless 高度 5260→**5560**，Web 截图 1100×4960→**1100×5260**；
  light/dark 已重拍并目视确认页脚完整。
- 截图：`docs/screenshots/rich-text-editor/{light,dark}.png`（760×520）：
  左列 `Release notes` 主编辑器自动聚焦（焦点环、H1 激活态、三行工具栏、
  标题/粗斜体/行内代码/列表/引用排版）；右列 `Summary` 必填错误 + 占位符
  紧凑工具栏，以及 `Locked` 禁用态；深浅色均目视复查。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` **167 文件 0 违规**
  （0 MUST · 0 SHOULD）；标题与粗体字重为 600（满足 TONE-003）；源码/演示/
  截图均无字面色值。全量 harness `node scripts/run-tests.ts` **ALL PASS 17/17**。
