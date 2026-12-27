---
title: Page Header 页头
description: "TonePageHeader — Tone UI 的标准页头，基于 NSH `View` 与 `Text`（目录名 \"Page Header\" 页头，registry item `navigation`）：8pt 间距的纵列，含可选面包屑行，然后是一行主区（低于 640pt `sm` 断点时自动换为纵列）——flex-1 左列含标题行（25pt `2xl` / 600 / 墨色展示标题，字距 −0.022em、行高 1.12，旁侧可选状态徽章）和 13pt 弱化色等宽数字元信息行，右侧为可换行的操作区，`bordered`（默认）时带 20pt 底内边距与 1pt `tone-border` 底分隔线。"
order: 169
group: core
---

# Page Header 页头

`TonePageHeader` 是 Tone 的 **标准页头**（目录名 "Page Header" 页头，registry item `navigation`，Tone `shells.tsx` `TonePageHeader`）：页面级标题区块，包含面包屑、带可选状态徽章的标题、元信息行与右侧操作栏，在 `sm` 断点以下堆叠。`looks/page-header.ts` 提供常量、标题级别函数、窄屏判断与 `pageHeaderLook`；`ui/page-header.tsx` 组合 `View` 与 `Text`。二者均从 `nsh-tone`（及 looks/ui barrel）导出。

## 布局与 token 几何

| 部件 | 取值 |
|---|---|
| 根（`testID`） | `View` 纵列，`alignItems: stretch`，间距 8pt，`width: 100%`，`minWidth: 0`；`bordered`（默认 true）时：`paddingBottom: 20` 与 1pt `tone-border` 底分隔线（`borderBottomColor` = `tone-border`，浅色 `#e8e8ebff`、深色 `#262629ff`）；额外 `style` 最后合并；`class` / `className` 作用于根 |
| 面包屑（`-breadcrumb`） | 仅当 `breadcrumb !== undefined` 时渲染：`minWidth: 0` 的 `View` 包裹槽位（如 `ToneBreadcrumb`） |
| 主行 | 宽屏（≥ 640pt）：行，`alignItems: flex-start`、`justifyContent: space-between`、间距 12pt；窄屏（< 640pt）：纵列，`alignItems: stretch`、间距 12pt |
| 左列 | `flexGrow: 1`、`flexShrink: 1`、`flexBasis: 0`（宽）/ `undefined`（窄）、`minWidth: 0`，纵列间距 4pt |
| 标题行 | 行，可换行，`alignItems: center`，间距 10pt，`minWidth: 0` |
| 标题（`-title`） | `Text` `role="header"`，`accessibilityLevel` 来自 `headingAs`（`h1` → 1、`h2` → 2、`h3` → 3，默认 `h1`）；`fontSize` = `metrics.text["2xl"]`（25），`fontWeight: 600`，`lineHeight` = round(size × 1.12)，`letterSpacing` = size × −0.022，`color` `tone-ink`（浅色 `#09090bff`、深色 `#fafafaff`），`flexShrink: 1`、`minWidth: 0` |
| 状态（`-status`） | 当 `status !== undefined` 时渲染：标题旁不收缩的行槽位（徽章 / `ToneBadge` 由调用方提供） |
| 元信息（`-meta`） | 当 `meta !== undefined` 时渲染：可换行行，间距 12pt；字符串渲染为 13pt（`metrics.text.sm`）/ `lineHeight: 20` 的 `tone-ink-muted` `fontVariant: ["tabular-nums"]` `Text`；JSX 原样渲染 |
| 操作区（`-actions`） | 当 `actions !== undefined` 时渲染：不收缩的可换行行，间距 8pt，居中对齐（按钮由调用方提供） |

## 逻辑与行为

- **常量**：`PAGE_HEADER_SM_BREAKPOINT = 640`、`PAGE_HEADER_GAP = 8`、`PAGE_HEADER_PAD_BOTTOM = 20`、`PAGE_HEADER_TITLE_GAP = 10`、`PAGE_HEADER_LEFT_GAP = 4`、`PAGE_HEADER_META_GAP = 12`、`PAGE_HEADER_ACTIONS_GAP = 8`、`PAGE_HEADER_TITLE_TRACKING = -0.022`。
- **响应式断点**：`pageHeaderLook({ viewportWidth })` 优先使用显式 `viewportWidth` 属性，否则读 `windowSize().width`；`isPageHeaderNarrow(width)` 对小于 640 的有限宽度为真。窄屏时左列与操作区堆叠。
- **标题级别**：`resolvePageHeaderHeadingLevel(headingAs)` 把 `"h1"` / 未定义 → 1、`"h2"` → 2、`"h3"` → 3；标题始终是 `role="header"` 并带该 `accessibilityLevel`。
- **槽位**：`breadcrumb`、`status`、`meta`、`actions` 接受 `JSX.Element | JSX.Element[] | string`；字符串面包屑 / 状态 / 操作渲染在 `View` 槽位内；字符串 `title` 渲染为 `Text`，JSX `title` 放在 `View` 中；字符串 `meta` 使用弱化色等宽数字样式，JSX `meta` 子项原样渲染。
- **纯展示**：无内部状态；按钮、徽章、面包屑由调用方提供（`ToneButton`、`ToneBadge`、`ToneBreadcrumb`、`ToneStatusPill`）。

## 无障碍

- 标题为 `role="header"` 节点，其 `accessibilityLevel`（1–3）来自 `headingAs`，为读屏提供正确的页面标题级别；面包屑、状态、元信息与操作区是普通容器，包裹调用方提供的无障碍内容。
- NSH 差异：Tone 的 `sm:` 断点是 CSS 媒体查询；NSH 读 `windowSize().width` 或 `viewportWidth` 属性。`headingAs` 在 `Text` 上设置 `accessibilityLevel` 而非渲染 HTML `<h1>`–`<h3>`。`class` / `className`、`testID`、`style`、`viewportWidth`、`locale` 为 NSH 增补。

## API — `TonePageHeader`

| 属性 | 类型 | 说明 |
|---|---|---|
| `breadcrumb` | `JSX.Element \| JSX.Element[] \| string` | 主行上方可选面包屑行 |
| `title` | `JSX.Element \| JSX.Element[] \| string` | 必填页面标题 |
| `headingAs` | `"h1" \| "h2" \| "h3" = "h1"` | 映射为 `role="header"` + `accessibilityLevel` 1–3 |
| `status` | `JSX.Element \| JSX.Element[] \| string` | 标题旁可选状态徽章 |
| `meta` | `JSX.Element \| JSX.Element[] \| string` | 可选元信息行（计数、环境、时间） |
| `actions` | `JSX.Element \| JSX.Element[] \| string` | 右对齐（宽屏）/ 换行（窄屏）操作行 |
| `bordered` | `boolean = true` | 20pt 底内边距 + 1pt `tone-border` 底分隔线 |
| `locale` | `Live<string \| undefined>` | 为对齐接受（无内置文案） |
| `viewportWidth` | `number` | 覆盖 640pt `sm` 断点（NSH 增补） |
| `class` / `className` | `string` | 根节点额外类名 |
| `style` | `Live<ViewStyle \| undefined>` | 合并到根的额外样式 |
| `testID` | `string` | 根 id；后缀见下 |

### testID 后缀

- `-breadcrumb`、`-title`、`-status`、`-meta`、`-actions`。

## Look 导出与纯函数

`packages/tone/src/looks/page-header.ts`：

- 类型：`TonePageHeaderHeadingAs`、`PageHeaderLookOptions`、`Live`（再导出）。
- 常量：`PAGE_HEADER_*`（见上）。
- 函数：`resolvePageHeaderHeadingLevel(headingAs?)`、`isPageHeaderNarrow(windowWidth?)`、`pageHeaderLook({ bordered?, viewportWidth?, style? })`。
- Look 成员：`axis`、`narrow`、`rootStyle`、`breadcrumbStyle`、`rowStyle`、`leftStyle`、`titleRowStyle`、`titleStyle`、`statusStyle`、`metaStyle`、`metaRowStyle`、`actionsStyle`。
- `packages/tone/src/ui/page-header.tsx` 另导出 `TonePageHeader`、`TonePageHeaderProps`、别名 `PageHeader` / `PageHeaderProps`、默认导出，并再导出上述常量、函数与类型。

## 验证

- 组件测试 `tests/components/page-header.test.tsx`（3 个 NSH 测试）：基础（常量、标题级别、窄屏判断、look 样式）；浅色渲染（面包屑、标题 role / 级别、状态、元信息、操作区、底分隔线）；窄屏堆叠、`bordered={false}`、`headingAs` 级别、JSX 槽位与深色 token。
- 截图：`docs/screenshots/page-header/light.png`、`dark.png`（800×260）；完整画廊 `docs/screenshots/gallery/{light,dark}.png`（1100×45660）。
- 演示：`gallery/src/demos/page-header.tsx`（"Page header"：面包屑 + 标题 + 状态徽章 + 元信息 + Preview / Publish 操作与日志；前缀 `demo-pgh-`），画廊卡片在 `gallery/App.tsx`；聚焦测试在 `gallery/App.test.tsx`。
- 文档：`docs-site/src/content/api/page-header.{zh,en}.md`。
