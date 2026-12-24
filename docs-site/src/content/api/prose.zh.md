---
title: Prose 排版正文
description: ToneProse — Tone UI 长文排版与 AI 回复容器，基于 NSH nsh/base TextView 与 looks/prose.ts proseLook：Tone 的 65ch 阅读宽度（中文 40ic）、1.75 行高（中文 1.82）与字号/字距阶梯、H1–H6 标题、段落与强调/斜体/删除线/下划线/高亮、行内 code、kbd、引用与告警、列表与任务列表、代码块、表格、分割线与脚注，sm/base/lg 字号与可选 measure。
order: 56
group: core
---

# Prose 排版正文

`ToneProse` 是 Tone 的长文排版容器：Tone 用 CSS `.tone-prose` 容器给
嵌套的 HTML 标题、段落、引用、列表、行内代码、代码块、`kbd`、表格与
分割线套上统一的阅读字号、行高、字距、间距与色彩。NSH 没有 CSS 元素
选择器，因此 `ToneProse` 渲染 `nsh/base` `TextView`（Markdown / HTML /
结构化 document 解析与排版由 Rust 侧完成），并通过 `looks/prose.ts`
的 `proseLook` 把同一套 token 映射到 TextView 的每个部件样式槽位。
全部颜色来自 `toneColor` 主题 token，无颜色字面量，随
`setColorScheme` / `ToneThemeScope` 实时切换。

- **内容来源**：`markdown`（CommonMark + GitHub 表格、任务列表、脚注、
  告警、公式与行内 HTML）、`html`（阅读视图 HTML）或 `document`
  （`TextViewDocument` 结构化块），优先级与 `TextView` 一致。与 Tone 的
  CSS 容器不同，`ToneProse` 不包裹任意 HTML children——没有元素选择器
  就无法给任意子节点套用 prose 排版；需要自定义内容时请用 Markdown/HTML
  或 document 块。`onLinkPress`（`links="report"` 默认，`"open"` 可选）
  收到 `{ url }`（标题锚点 `#…`、脚注 `#footnote-…`）；任务框按压通过
  `onTaskPress` 上报 `{ index, checked }` 且不修改文档；`selectable`、
  `options`（含 `streaming`）、`searchMatches`/`currentSearchMatch`、
  `streamingCaret`、`codeBlockActions`、`render*` 回调等 TextView 能力
  全部透传。
- **尺寸（`size`）**：`sm` → 14pt（`tone-text-caption`），`base` 默认 →
  15pt（`tone-text-base`，随 `ToneThemeScope` 字号轴变化），`lg` → 17pt
  （`tone-text-lg`）。根行高为字号 × **1.75**（`sm` 24.5 / `base` 26.25 /
  `lg` 29.75）。中文（`lang` 或 `locale` 以 `zh` 开头）行高为 × **1.82**
  （15pt → 27.3），根字距 `0.012em`（15pt → 0.18pt）。
- **阅读宽度（`measure`）**：默认开启。NSH 没有 CSS `ch`/`ic` 单位，
  `proseLook` 用近似换算：基础 65ch × 0.55em × 正文字号（15pt → **536.25**，
  sm → 500.5，lg → 607.75）；中文 40ic × 字号（15pt → **600**）。
  `measure={false}` 或 `style={{ maxWidth: ... }}` 可放开/覆盖；根宽
  `100%`、`minWidth: 0`。`size` / `measure` / `lang` 变化会立即重新计算
  宽度（受控响应式）。
- **标题 H1–H6**：标题使用 `font-display` 家族、600 字重、`tone-ink`；
  中文标题字距统一 `-0.005em`（覆盖拉丁跟踪）。

  | 级别 | 字号 | 行高 | 字距 | 上边距 / 下边距 | 颜色与附加 |
  |---|---|---|---|---|---|
  | H1 | 25 | 30.5 (1.22) | -0.7 (-0.028em) | 32 / 12 | — |
  | H2 | 21 | 25.62 (1.22) | -0.38 (-0.018em) | 24 / 8 | 下内边距 6 + 1pt `tone-border-subtle` 底边（浅 `#09090b0e`） |
  | H3 | 17 | 23.46 (1.38) | -0.31 (-0.018em) | 20 / 8 | — |
  | H4 | 15 | 20.7 (1.38) | 0 | 16 / 6 | — |
  | H5 | 14 | 19.32 (1.38) | 0 | 16 / 4 | `tone-ink-secondary` |
  | H6 | 13 | 17.94 (1.38) | 0 | 12 / 4 | `tone-ink-muted` |

- **段落与行内样式**：段落上边距 0、下边距 **12**；正文 15pt/400
  `tone-ink`、`font-sans`。`strong` 600 `tone-ink`；`emphasis` 斜体；
  `strikethrough` `tone-ink-muted` + `tone-border-hover` 删除线；
  `underline` 下划线；`mark` `tone-warning-soft`（浅 `#fcf8e3`）底、
  3pt 圆角、内边距 3/1。行内 `code`：`font-mono`、字号
  `max(13, 0.875em)`（15pt → **13.13**）、字距 0、`tone-bg-muted`
  （浅 `#09090b0b` / 深 `#ffffff13`）底 + 1pt `tone-border-subtle` +
  6pt 圆角 + 内边距 5/1、`tone-ink`、`slashed-zero` + `"zero" 1, "ss03" 1`
  特性；`kbd`：`font-kbd`、`max(12, 0.82em)`、内边距 2/5、6pt 圆角、
  1pt `tone-border-control` + 2pt `tone-border` 底边（模拟 Tone 的
  `inset 0 -1px 0`）、`tone-bg-subtle` 底、`tone-ink-secondary`。链接：
  `tone-accent-ink`、下划线、装饰色为当前 accent-ink 的 38% 透明、线宽
  1pt、下划线偏移 `0.22em`（15pt → 3.3pt），110ms `color` /
  `text-decoration-color` 过渡（`transitionStyle` 遵循动效轴）。
- **引用与告警**：`blockquote` 上下外边距 16、内边距 8/16、左侧 2pt
  `tone-border-strong` 边、`tone-bg-recessed`（浅 `#f4f4f5` / 深
  `#0f0f10`）底、右侧 10pt 圆角、`tone-ink-secondary` 文字；容器内缩
  实测为 2+16=18pt。GitHub 告警按类型叠加语义底色与左边框：
  NOTE `tone-info-soft` + `tone-info`、TIP `tone-success-soft` +
  `tone-success`、IMPORTANT `tone-ai-soft` + `tone-ai`、WARNING
  `tone-warning-soft` + `tone-warning`、CAUTION `tone-danger-soft` +
  `tone-danger`，文字 `tone-ink-secondary`。
- **列表与任务列表**：`list` 下边距 12 且将 TextView 默认列 gap 覆盖为
  **0**（否则列表项间距过大），`listItem` 下边距 **6**，`listMarker`
  `tone-ink-faint`；嵌套列表沿用同一规则。由于 TextView 列表项内容是块
  段落，每项还会带段落 12pt 下边距，实测 15pt 项目之间约 44pt
  （26.25 行高 + 12 + 6，与 Tone 宽松列表节奏一致）；任务框由 TextView
  绘制，按压经 `onTaskPress` 上报。无序/有序标记与嵌套缩进沿用 TextView。
- **代码块**：`codeBlock` 上下外边距 16、内边距 12/16、`tone-bg-subtle`
  底、1pt `tone-border`、22pt 圆角（`tone-border`），`codeBlockCode`
  等宽 13pt / 行高 21.45（1.65）/ `tone-ink` / 字距 0 / `slashed-zero`；
  语言标签与复制动作沿用 TextView（`codeBlockLanguageLabel`、
  `codeBlockActions`、`codeBlockScrollbar`）。注意 TextView 内置 syntect
  语法高亮（Allsum 调色板）会给带语言标注的围栏代码着色，优先于
  `codeBlockCode` 的文字色；Tone 的 prose CSS 为纯色 `pre`。需要完全
  自定义时可传 `renderCodeBlock`（例如改用 `ToneCodeBlock`），或不标语言
  让代码保持纯色。
- **表格**：`table` 上下外边距 16、14pt / 行高 23.1（1.65）、等宽数字；
  `tableHead` `tone-bg-recessed` 底；`tableCell` 内边距 8/12、1pt
  `tone-border` 底边、14pt 等宽数字、`tone-ink`；`tableHeaderCell` 500
  字重、`tone-ink-secondary`、`tone-border-strong` 底边。表格横向滚动
  与内容自适应宽度由 TextView `tableScroll` 提供；实测单元格相对根
  内缩 13pt（1pt 网格线 + 12pt 内边距）。
- **分割线 / 图片 / 脚注 / 细节**：`rule` 上下外边距 24 + 1pt
  `tone-border` 顶边；`image` 16pt 圆角 + 1pt `tone-border`；脚注标签
  `tone-ink-faint`、脚注引用 `tone-accent-ink`；`summary` 500
  `tone-ink`、`summaryMarker` `tone-ink-muted`；`details`/脚注/
  公式/自定义节点等其余部件沿用 TextView 阅读默认样式（主题 token 着色）。
- **无障碍与语义（`as`）**：Tone 的 `as="div" | "article" | "section" |
  "main"` 仅切换 HTML 标签（CSS 不依赖标签）；NSH 无这些 HTML 地标角色，
  `ToneProse` 将其映射为：`article` → `role="group"`，`section` / `main`
  → `role="region"`，`div`（默认）不添加角色；可通过
  `accessibilityLabel` 命名。标题/任务/表格/链接等语义由 TextView 原生
  提供（标题 `header`、任务 `checkbox`、`onLinkPress` 可聚焦链接）。
- **与 Tone 的差异**：
  - ToneProse 是包住任意 HTML 子节点的 CSS 容器；NSH 版必须通过
    `markdown` / `html` / `document` 渲染 TextView，不能选择任意子 View。
  - 无 CSS `ch`/`ic` 单位：65ch/40ic 用 0.55em/字号的近似宽度；无
    `:first-child` / `:last-child` 去外边距规则，文档首块保留上边距、
    末块保留下边距；无 `text-wrap: balance/pretty`、
    `text-autospace`、`text-spacing-trim`、`line-break`、
    `overflow-wrap`、`font-optical-sizing` 与 OpenType `cv02–cv04`；
    中文斜体由字体斜体实现（Tone 对 `zh` 引用关闭斜体，本实现不单独
    关闭）；链接悬停变 `tone-accent-hover` 与焦点环无法通过 TextView
    部件样式挂接（保留 110ms 过渡与下划线）。
  - 嵌套列表共用 `list` 的下边距；代码块语言高亮采用 TextView 内置
    syntect 而非纯色；表格为 TextView 网格（上/左线与单元格右/下边），
    不是 `display: block` 原生表格。
  - `measure` 为布尔值（Tone 源码即布尔；catalog 里的 narrow/default/wide
    未实现），`lang`/`locale` 以 `zh` 开头触发中文规则；`as` 映射到
    NSH 无障碍角色而非 HTML 标签。

## 用法

```tsx
import { ToneProse } from "nsh-tone";

const notes = `# Release notes

Ship faster with **Tone UI**. Read the [migration guide](https://tone.example).

> [!NOTE]
> Alerts stay tinted in both schemes.

- [x] Streaming replies
- [ ] Your own syntax`;

<ToneProse markdown={notes} size="base" lang="zh" onLinkPress={({ url }) => open(url)} />;

<ToneProse
  html={shippingHtml}
  measure={false}
  as="article"
  accessibilityLabel="Shipping notes"
/>;
```

## Props 速查

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `markdown` / `html` / `document` | `string` / `string` / `TextViewDocument` | — | 内容源，按顺序取首个非空 |
| `size` | `"sm" \| "base" \| "lg"` | `"base"` | 正文字号 14 / 15 / 17（随 token 缩放） |
| `measure` | `boolean` | `true` | 65ch（中文 40ic）阅读宽度 |
| `lang` / `locale` | `string` | — | `zh*` 启用中文行高、字距、宽度与标题字距 |
| `as` | `"div" \| "article" \| "section" \| "main"` | `"div"` | 映射无障碍角色 `group` / `region` |
| `selectable`、`links`、`onLinkPress`、`options`、`extensions`、`searchMatches`、`currentSearchMatch`、`streamingCaret`、`codeBlockActions`、`onCodeBlockAction`、`render*`、`on*` | TextView 同名属性 | — | 原样透传（链接、任务、选择、流式、脚注、代码块动作等） |
| `class` / `className` / `style` / `testID` / `accessibilityLabel` | — | — | 根样式与测试/无障碍定位（`style` 最后合并） |

## 验证记录

- 组件测试 `tests/components/prose.test.tsx` **2/2**（入口
  `tests/components/entries/prose.tsx`，800×6400 桌面 Linux，浅/深切换）：
  measure 宽度 536.25 / sm 500.5 / lg 607.75 / off 720 / zh 600；正文
  15pt/26.25/400 `#09090bff` sans、H1 25/30.5/-0.7 600 display、
  H2 21/25.62/-0.38 + 1pt 底边 `#09090b0e`、H3 17/23.46/-0.31、
  H4 15/20.7/0、H5 14 `#323236ff`、H6 13 `#505056ff`；strong 600、
  emphasis italic、行内 code 等宽 13.13 / 底 `#09090b0b`、link 下划线、
  strikethrough 删除线 `#505056ff`；引用 `#323236ff`、告警文字、表头
  14/500、表体 14/400、区块几何（引用内缩 18、表格内缩 13、列表节奏）、
  代码块 13/21.45 等宽；HTML `mark` 底 `#fcf8e3ff`、`kbd` 字体、
  `article` → `group`；document 文本、`main` → `region`；深色切换
  `#fafafaff` / `#d4d4d8ff` / `#b4b4baff` / `#ffffff13` 并恢复；中文
  正文 15/27.3/0.18、H1 25/30.5/-0.12、H2 -0.105；sm 14/24.5、lg
  17/29.75；链接按压上报 URL、任务框按压 `task:1:true`；动态 size /
  measure 切换宽度与字号响应。
- 画廊 `gallery/src/demos/prose.tsx` 位于末尾 **Prose 排版正文 卡片**
  （Sound 之后）：Markdown 文章（H3/H4、段落、行内 code、链接、引用、
  列表），Small/Base/Large 按钮与链接按压状态行 `demo-prose-status`；
  `gallery/App.test.tsx` **3/3**（区段扫描、链接状态、lg/sm 切换正文
  字号 15→17→14）。新增卡片改变排版：gallery headless 高度
  8770→**9380**（footer 实测底部 9347），Web 截图 1100×8260→**1100×8860**
  （footer 实测底部 8831）。
- 截图：`docs/screenshots/prose/{light,dark}.png`（760×840）目检标题、
  行内 code、带下划线链接、引用盒、列表间距、强调与斜体；两套深浅色
  正常；`docs/screenshots/gallery/{light,dark}.png` 重拍。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` 全仓 223 文件 0 违规
  （0 MUST · 0 SHOULD）；完整 `node scripts/run-tests.ts` ALL PASS
  17/17；strict 门禁 0 违规。
