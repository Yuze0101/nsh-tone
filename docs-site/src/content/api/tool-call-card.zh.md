---
title: 工具调用卡
description: ToneToolCallCard —— Tone UI 的结构化工具执行卡，适配到 NSH View、`nsh` Scroll / Image、`nsh/base` Button / Link、ToneBadge、ToneAlert、ToneApprovalCard、ToneButton、ToneCopyButton、ToneSpinner、ToneIcon 与 `signal`：`surface` 面板（22pt 圆角、1pt `tone-border`、裁剪），全宽 subtle 折叠头部（14×10pt 内边距、12pt 间距、触屏最小高 44pt、悬停 `hover` 底）含 13pt 状态图标（旋转指示器 / 对勾 / 警告三角 / circle-x / 时钟）、14pt muted 类型图标（`terminal`、`database`、`search`、`globe`、`wrench`）、等宽 14pt/600 墨色工具名、可选 13pt muted 标题、状态 `ToneBadge`、可选等宽 13pt tabular 耗时与旋转 180° 的 13pt faint 箭头；展开后为带 subtle 顶线的 14pt 内边距主体（12pt 间距），按 `kind` 切换：终端（recessed 面板、subtle 头部含 faint `$` + 命令 + exit 徽章 + ghost Copy、最高 208pt 的等宽日志滚动区）、SQL（recessed 查询面板含「SQL」标签 + Copy + 144pt 滚动区，外框结果表含 subtle 表头、12×6pt 等宽单元格、悬停行、NULL faint 单元格、208pt 上限与 subtle 行/列数页脚）、检索（subtle 10×6pt 查询芯片 + 命中数，外框分隔列表含 14pt/600 accent-ink 链接标题 + arrow-up-right、等宽域名与两行 muted 摘要）、截图（recessed 面板含三个 8pt 交通灯圆点、等宽 url、视口标签、打开链接与 240pt 封面图或 128pt 等待框）或 generic（无类型专属块）。任何类型还可显示 medium 风险 pending 的 ToneApprovalCard 审批条、尾部 Cancel（`square`）/ Retry（`refresh-cw`）secondary 按钮、含等宽错误文本的 destructive ToneAlert 与惰性 subtle JSON 面板（箭头开关「Parameters / Output (JSON)」、展开后 Copy JSON、并排 Input / Output surface 代码井、144pt 上限、2 空格美化 JSON）。
order: 141
group: core
---

# 工具调用卡

`ToneToolCallCard` 是 Tone 的**结构化工具执行卡**：可折叠面板的头部概括工具调用（状态图标与徽章、类型图标、等宽工具名、标题、耗时、旋转箭头），主体按调用类型渲染专属视图 —— 终端输出、SQL 查询与结果表、检索命中、浏览器截图或通用负载 —— 并可附带审批、取消/重试动作、错误提示与惰性序列化的 JSON 入参/出参检查器。Tone 使用 `ToneCollapse`、`AnimatePresence`、`ToneBadge`、`ToneApprovalCard`、`ToneButton`、`ToneCopyButton`、`ToneSpinner`、`ToneAlert`、Lucide 图标与 Tailwind 表格实现；在 NSH 上，look 层承载所有纯文案 / 状态 / 类型 / 耗时 / 日志 / SQL 单元格 / JSON / 安全链接辅助函数与令牌样式，`ui/tool-call-card.tsx` 组合 `View`、`Text`、`Scroll`、`Image`、`Button`/`Link`（`nsh/base`）、ToneBadge、ToneApprovalCard、ToneButton、ToneCopyButton、ToneSpinner、ToneAlert、ToneIcon 与 `signal`。

`looks/tool-call-card.ts` 导出类型、常量、纯函数与 `toolCallCardLook`；`ui/tool-call-card.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。为该模式向内置图标子集新增三个 Lucide 图标：`database`、`globe`、`wrench`（子集现为 56 个图标）。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 根面板 | `surface` 底色，1pt `tone-border`，`radii.xl`（22）圆角，裁剪，纵向，宽 100%；附加 `style` 最后合并 |
| 头部按钮 | 全宽两端对齐行（居中、12pt 间距、14×10pt 内边距、触屏最小高 44pt、subtle 底悬停 `hover` 底、微动效背景过渡、聚焦环），带 `expanded` 状态 |
| 头部左侧 | 可收缩行（8pt 间距、`minWidth: 0`）：13×13pt 状态图标容器（对无障碍隐藏），运行为 12pt muted 旋转指示器，完成为 13pt `tone-text-secondary` `check`，待审批为 13pt `tone-warning` `triangle-alert`，失败为 13pt `tone-danger` `circle-x`，其余为 13pt `tone-text-faint` `clock`；14×14pt 类型图标容器（隐藏），内含 14pt muted 图标（`terminal`、`database`、`search`、`globe`、`wrench`）；等宽 14pt/600/21 `tone-ink` 工具名（单行省略、可收缩）；可选 13pt/19.5 `tone-text-muted` 标题（单行省略、始终显示） |
| 头部右侧 | 不收缩行（8pt 间距）：状态 `ToneBadge`（success / danger / warning / accent / neutral 对应 success / error / awaiting_approval / running / queued & cancelled）与本地化标签（Queued、Running、Needs approval、Done、Error、Cancelled；中文 排队中 / 运行中 / 待审批 / 完成 / 失败 / 已中止）；可选等宽 13pt/19.5 tabular muted 耗时（`84ms`、`1.20s`）；13×13pt 不收缩箭头容器（隐藏），内含 13pt faint `chevron-down`，以微动效 transform 旋转 180° |
| 主体 | 仅展开时存在：顶部 1pt `tone-border-subtle` 分隔线；14pt 内边距、12pt 纵向间距 |
| 类型面板 | 1pt `tone-border`、`radii.lg`（16）圆角、裁剪；终端 / 查询 / 截图另加 `recessed` 底色；面板头部为两端对齐行（8pt 间距、12×6pt 内边距、subtle 底色、底部 1pt `tone-border-subtle` 分隔线） |
| 终端 | 头部：faint 等宽 13pt `$`、等宽 13pt 墨色命令（省略、6pt 间距、可收缩组）、可选 exit `ToneBadge`（0 为 success，否则 danger，`exit N`）、有日志或 `command` 时的 ghost sm Copy。日志：最高 208pt 的纵向 `Scroll`，内含等宽 13pt/20 `tone-text-secondary` 文本，12×10pt 内边距；多行以换行连接 |
| SQL | 纵向列（10pt 间距）。查询面板：等宽 13pt/19.5/600 faint「SQL」标签、ghost sm Copy、等宽 13pt/19.5 墨色查询文本于最高 144pt 滚动区（12×8pt 内边距）。表面板：最高 208pt 纵向滚动，subtle 表头行（底部 1pt `tone-border`，各列等宽弹性并保底 80pt，等宽 13pt/19.5/600 secondary 省略单元格，12×6pt 内边距）与带 1pt `tone-border-subtle` 顶线的行（悬停 `hover` 底，等宽 13pt/19.5 tabular 墨色单元格，`NULL` 为 faint）；subtle 页脚（顶线、12×4pt 内边距）显示 `N rows` / `返回 N 行`（`rowCount ?? rows.length`）与 `N cols` |
| 检索 | 纵向列（8pt 间距）。查询芯片：subtle 底、10pt 圆角、10×6pt 内边距，两端对齐行含 14pt/21/500 墨色 `“查询”`（省略）与等宽 13pt/19.5 tabular faint 命中数（`N hits` / `N 条结果`）。结果列表：外框面板（`radii.lg` 16），行（12×8pt 内边距、2pt 间距、悬停 `hover` 底）之间以 1pt `tone-border-subtle` 分隔；每行顶行为两端对齐的 14pt/21/600 标题（不安全或无 URL 时为普通墨色文本）或 accent-ink 链接（悬停下划线、聚焦环）+ 12pt faint `arrow-up-right`，其下为等宽 13pt/19.5 faint 域名（单行省略）与两行截断 14pt/23 `tone-text-muted` 摘要 |
| 截图 | recessed 面板。头部：三个 8pt `tone-border-strong` 圆点（4pt 间距、隐藏）、等宽 13pt/19.5 secondary URL（默认 `about:blank`，省略）、可选等宽 13pt/19.5 tabular faint 视口标签，以及安全 URL 时的 16pt `arrow-up-right` 打开链接（2pt 内边距、6pt 圆角、悬停 `hover` 底、聚焦环、`tone-text-muted` 图标悬停变 ink）。主体：240pt 高全宽 cover `Image`（顶部对齐，无障碍标签 `imageAlt ?? title ?? toolName`）或 128pt 居中等待框（13pt/19.5 faint「Waiting for browser frame…」/「等待浏览器截图帧…」） |
| 审批条 | `status === "awaiting_approval"` 且设置了 `onApprove`、`onReject`、`approvalReason` 任一时显示：`ToneApprovalCard`，`riskLevel="medium"`、`status="pending"`，标题为 `approvalReason ??「This tool call requires approval before execution.」/「此工具调用需要人工确认后执行。」`，批准/拒绝标签为 Approve & Reject / 批准执行 & 拒绝，回调透传 |
| 动作行 | 尾部换行行（8pt 间距）：`running`/`queued` 且提供 `onCancel` 时显示带 `square` 图标的 secondary sm Cancel 按钮；`error`/`cancelled` 且提供 `onRetry` 时显示带 `refresh-cw` 图标的 secondary sm Retry 按钮 |
| 错误提示 | `error` 为真值时：destructive `ToneAlert`，内含等宽 14pt/23 `tone-text-secondary` 错误文本 |
| IO 面板 | 定义了 `input` 或 `output` 时显示：subtle 纵向列（`radii.lg` 16、裁剪）。头部（两端对齐、8pt 间距、12×6pt 内边距）：裸开关按钮（6pt 间距、聚焦环、`expanded` 状态），含 12pt muted `chevron-right`（微动效 transform 旋转 90°）与 13pt/19.5/600 标签「Parameters / Output (JSON)」/「入参 / 出参 (JSON)」（`tone-text-muted`，悬停变 ink），展开后另有 ghost sm「Copy JSON」/「复制 JSON」。展开主体：顶部 1pt `tone-border-subtle` 分隔线、10pt 内边距、换行行（8pt 间距），内含可增可缩、基准 200pt 的块（4pt 内部间距）—— 13pt/19.5/500 faint Input / Output 标签 + `surface` 代码井（`radii.md` 10、144pt 上限、8pt 内边距、等宽 13pt/19.5 secondary 两空格 JSON；超过 64,000 字符追加 `… [truncated N chars]`；BigInt 为 `Nn`；循环引用为 `[Circular]`；undefined 为 `undefined`） |

## 逻辑、文案与行为

- **文案**（`resolveToolCallCardCopy`）：`zh*` → `排队中` / `运行中` / `待审批` / `完成` / `失败` / `已中止` / `此工具调用需要人工确认后执行。` / `批准执行` / `拒绝` / `中止调用` / `重试` / `复制` / `已复制` / `复制 JSON` / `入参 / 出参 (JSON)` / `输入` / `输出` / `等待浏览器截图帧…` / `新窗口打开`；其余为上述英文字符串。`locale` 默认取 NSH `locale()`。
- **状态映射**（`resolveToolCallStatusLabel`、`resolveToolCallBadgeTone`、`resolveToolCallStatusGlyph`）：标签按状态与 locale 取值；色调 success → `success`、error → `danger`、awaiting_approval → `warning`、running → `accent`、queued/cancelled → `neutral`；图标 running → `spinner`、success → `check`、awaiting_approval → `warning`、error → `error`、queued/cancelled → `clock`。
- **类型图标**（`resolveToolCallKindIcon`）：terminal → `terminal`、sql → `database`、search → `search`、screenshot → `globe`、generic → `wrench`。
- **格式化**（`formatToolCallDuration`、`formatToolCallExit`、`normalizeToolCallLogs`、`formatToolCallRowCount`、`resolveToolCallRowCount`、`formatToolCallSqlCell`、`formatToolCallHits`）：耗时 undefined / 非有限为 `null`，≥1000ms 用 `(ms/1000).toFixed(2)s`，否则取整 `${ms}ms`；exit 为 `exit N`；日志字符串原样、数组以 `\n` 连接、缺失为 `""`；行数在 `rowCount` 有定义时优先；单元格 `null` → `NULL`，其余 `String(cell)`；命中数 `N hits` / `N 条结果`。
- **JSON 与惰性 IO**（`hasToolCallStructuredIO`、`safeToolCallJson`、`serializeToolCallIO`）：`input` 或 `output` 任一非 undefined 即存在结构化 IO；`serializeToolCallIO(input, output, open)` 在关闭或无 IO 时返回 `null`，否则返回 `{ combined, inputStr, outputStr }`，`combined` 为 `{ input, output }` 美化打印，未定义的一侧为 `null`。`safeToolCallJson` 对齐 Tone 的 `safeAiJsonStringify`：两空格缩进、BigInt → `"Nn"`、循环引用 → `"[Circular]"`、`undefined` → `"undefined"`、超过 `maxChars`（64,000）追加 `\n… [truncated N chars]`、字符串回退 `\n… [truncated]` 与最终 `"[Unserializable payload]"`。
- **安全 URL**（`safeToolCallHref`）：复用 inline-review 的清洗器 —— 去除控制字符，允许 `#`、`?`、`./`、`../`、单斜杠根路径以及 `http:`、`https:`、`mailto:`、`tel:`；不安全或缺失 URL 的检索标题渲染为普通文本，截图打开链接省略。
- **审批与无障碍头部**（`resolveToolCallApprovalTitle`、`toolCallHeaderAriaLabel`）：审批标题为 `approvalReason`，省略时用本地化默认值；头部标签为 `${statusLabel}: ${toolName}`，有标题时追加 ` — ${title}`，有耗时时追加 ` ${duration}`（如 `Done: run_command — Verify handbook-v3 link graph 612ms`、`Queued: render_pdf 0ms`）。
- **展开**：非受控时由 `defaultExpanded`（默认 `true`）初始化，`expanded` 有定义时受控；仅非受控时头部按压切换内部状态，且始终调用 `onExpandedChange(next)`。收起卸载主体；IO 展开为独立内部状态，卡片重新挂载时重置。
- **动作**：Cancel 调用 `onCancel`，Retry 调用 `onRetry`，批准/拒绝经 `ToneApprovalCard` 转发到 `onApprove` / `onReject`，复制按钮使用 `ToneCopyButton`（「Copied」/「已复制」），检索结果标题与截图打开链接为以系统处理器打开的 `Link`。触觉与音效为空操作。
- **偏差**：主体展开/收起与 IO 展开为即时挂载（无 `ToneCollapse`）；头部箭头与 IO 箭头旋转为微动效 transform 过渡（无 `ToneMotion` 弹簧）；审批条复用 `ToneApprovalCard`（medium 风险、pending）；SQL 表列采用等宽弹性并保底 80pt 而非 `w-full` 固有自动布局，且表格仅纵向滚动；头部标题始终显示（无 `hidden sm:inline` 隐藏）；截图图片为固定 240pt `cover` `Image`（顶部对齐）而非固有 `max-h-72` 图片；`ToneBadge` 错误/exit 使用 `danger`（NSH `ToneBadgeTone` 无 `destructive`）；外链用 `Link` `openWith="system"`（无 `target="_blank"`/`rel`）；JSON 负载在 IO 面板打开时重新计算而非 memo 缓存；`className` / `class` / `testID` / `style` 为 NSH 新增；不适用 `data-tone-tool-call`、`data-status` 与任意 HTML 属性。

## 无障碍

- 头部是 `Button`（`role="button"`），显式标签为 `状态: toolName — 标题 耗时`，带 `expanded` 状态、聚焦环与悬停底色；状态图标与类型图标对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`），因此状态徽章与工具名只朗读一次。
- 状态 `ToneBadge` 文本已本地化；耗时为等宽 tabular 文本。箭头容器对无障碍隐藏。
- 终端日志、SQL 单元格（含 `NULL`）、检索标题/域名/摘要、截图 URL/视口与审批/错误文本均为按阅读顺序排列的普通文本；安全检索标题与截图打开链接为 `Link`（`role="link"`），标签为标题 /「Open URL」/「新窗口打开」；截图图片无障碍标签为 `imageAlt ?? title ?? toolName`。
- IO 开关是标签为「Parameters / Output (JSON)」/「入参 / 出参 (JSON)」的 `Button`，暴露 `expanded`；JSON Copy 按钮暴露「Copy JSON」/「复制 JSON」；Input / Output 块带文本标签。
- Cancel / Retry 为带可见本地化标签的 sm secondary `ToneButton`；审批按钮来自 `ToneApprovalCard`（覆盖或本地化默认的 Approve / Reject）；错误提示为 destructive `ToneAlert`（`role="alert"`）。头部、SQL 行、检索行与截图链接的悬停状态仅为视觉表现。

## API —— `ToneToolCallCard`

| 属性 | 类型 | 说明 |
|---|---|---|
| `kind` | `"generic" \| "terminal" \| "sql" \| "search" \| "screenshot" = "generic"` | 结果布局类型 |
| `toolName` | `string` | 工具标识（头部等宽显示） |
| `title` | `string` | 工具名旁的次要标题 |
| `status` | `"queued" \| "running" \| "awaiting_approval" \| "success" \| "error" \| "cancelled"` | 生命周期状态，驱动图标、徽章、色调与可用动作 |
| `durationMs` | `number` | 执行耗时（毫秒，`84ms`、`1.20s`） |
| `command` | `string` | 终端命令（默认 `toolName`） |
| `logs` | `string \| ReadonlyArray<string>` | 终端输出（数组以 `\n` 连接） |
| `exitCode` | `number` | 终端退出码徽章（`exit N`，0 为 success，否则 danger） |
| `query` | `string` | 结果表上方的 SQL 查询 |
| `sqlResult` | `ToneToolSqlResult` | `{ columns, rows, rowCount? }` |
| `searchQuery` | `string` | 检索查询芯片文本 |
| `searchResults` | `ReadonlyArray<ToneToolSearchResult>` | `{ title, url?, domain?, snippet? }` 条目 |
| `url` | `string` | 截图页面 URL（默认 `about:blank`） |
| `imageSrc` | `string` | 截图图片来源（data URI、asset 或 URL） |
| `imageAlt` | `string` | 截图图片无障碍标签回退 |
| `viewportLabel` | `string` | 截图视口标签 |
| `input` | `unknown` | 结构化入参负载（惰性 JSON 面板） |
| `output` | `unknown` | 结构化出参负载（惰性 JSON 面板） |
| `error` | `string` | 在 destructive 提示中显示的错误文本 |
| `approvalReason` | `string` | `awaiting_approval` 时的审批提示 |
| `onApprove` | `() => void` | 批准回调（审批条） |
| `onReject` | `() => void` | 拒绝回调（审批条） |
| `onCancel` | `() => void` | `running` / `queued` 的取消回调 |
| `onRetry` | `() => void` | `error` / `cancelled` 的重试回调 |
| `defaultExpanded` | `boolean = true` | 非受控时初始是否展开主体 |
| `expanded` | `boolean` | 受控展开状态 |
| `onExpandedChange` | `(expanded: boolean) => void` | 每次头部切换时触发 |
| `locale` | `string` | 文案 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根面板附加 class |
| `testID` | `string` | 根节点 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根面板附加样式，最后合并 |

### testID 后缀

- 根面板：裸 `testID`。
- 头部：`-header`（Button）、`-header-left`、`-status-icon`、`-kind-icon`、`-tool-name`、`-title`（设置 `title` 时）、`-header-right`、`-status-badge`、`-duration`（有限值时）、`-chevron`。
- 主体：`-body`、`-content`。
- 类型块：`-terminal`（含 `-terminal-header`、`-terminal-cmd`、`-terminal-prompt`、`-terminal-command`、`-terminal-actions`、`-exit-badge`（定义 `exitCode` 时）、`-copy`（有日志或 `command` 时）、`-log-scroll`、`-log`（有日志时））；`-sql`（含 `-sql-query-panel`、`-sql-query-header`、`-sql-label`、`-sql-copy`、`-sql-query-scroll`、`-sql-query`（设置 `query` 时）；`-sql-table-panel`、`-sql-table-scroll`、`-sql-table`、`-sql-head`、`-sql-col-${i}`、`-sql-row-${r}`、`-sql-cell-${r}-${c}`、`-sql-footer`、`-sql-rows`、`-sql-cols`（有列时））；`-search`（含 `-search-query`、`-search-query-text`、`-search-hits`（设置 `searchQuery` / 有结果时）；`-search-results`、首行之后每行的 `-search-divider-${idx}`、`-search-result-${idx}`、`-search-top-${idx}`、`-search-title-${idx}`（安全 URL 为 Link，否则 Text）、安全 URL 的 `-search-arrow-${idx}`、`-search-domain-${idx}`、`-search-snippet-${idx}`）；`-screenshot`（含 `-screenshot-header`、`-screenshot-url-row`、`-screenshot-dots`、`-screenshot-url`、`-screenshot-actions`、`-screenshot-viewport`（设置时）、安全 URL 的 `-screenshot-open`、设置 `imageSrc` 时为 `-screenshot-image`，否则 `-screenshot-empty` 与 `-screenshot-empty-text`）。
- 审批：`-approval`（ToneApprovalCard 根；其自身槽位如 `-approval-approve`、`-approval-decline`、`-approval-title` 遵循 approval-card 文档）。
- 动作：`-actions`、`-cancel`（running/queued 且有 `onCancel`）、`-retry`（error/cancelled 且有 `onRetry`）。
- 错误：`-error`（ToneAlert）、`-error-text`。
- IO：`-io`、`-io-header`、`-io-toggle`、`-io-chevron`、`-io-label`、`-io-copy`（展开时）；展开主体 `-io-content`、`-io-input-block`、`-io-input-label`、`-io-input-scroll`、`-io-input`、`-io-output-block`、`-io-output-label`、`-io-output-scroll`、`-io-output`（各侧仅在定义时渲染）。

## Look 导出与纯函数

`packages/tone/src/looks/tool-call-card.ts`：

- 类型：`ToneToolCallKind`、`ToneToolCallStatus`、`ToneToolSearchResult`、`ToneToolSqlCell`、`ToneToolSqlResult`、`ToneToolCallStatusGlyph`、`ToneToolCallBadgeTone`、`ToneToolCallCardCopy`、`ToolCallCardLookOptions`、`ToolCallSerializedIO`。
- 常量：`TOOL_CALL_HEADER_PAD_X = 14`、`TOOL_CALL_HEADER_PAD_Y = 10`、`TOOL_CALL_HEADER_GAP = 12`、`TOOL_CALL_HEADER_LEFT_GAP = 8`、`TOOL_CALL_STATUS_ICON_SIZE = 13`、`TOOL_CALL_KIND_ICON_SIZE = 14`、`TOOL_CALL_SPINNER_SIZE = 12`、`TOOL_CALL_HEADER_RIGHT_GAP = 8`、`TOOL_CALL_CHEVRON_SIZE = 13`、`TOOL_CALL_HEADER_TOUCH_MIN_HEIGHT = 44`、`TOOL_CALL_BODY_PAD = 14`、`TOOL_CALL_BODY_GAP = 12`、`TOOL_CALL_PANEL_RADIUS = 16`、`TOOL_CALL_PANEL_HEADER_PAD_X = 12`、`TOOL_CALL_PANEL_HEADER_PAD_Y = 6`、`TOOL_CALL_PROMPT_GAP = 6`、`TOOL_CALL_LOG_MAX_HEIGHT = 208`、`TOOL_CALL_LOG_PAD_X = 12`、`TOOL_CALL_LOG_PAD_Y = 10`、`TOOL_CALL_LOG_LINE = 20`、`TOOL_CALL_SQL_QUERY_MAX_HEIGHT = 144`、`TOOL_CALL_SQL_QUERY_PAD_Y = 8`、`TOOL_CALL_SQL_LABEL_PAD_Y = 4`、`TOOL_CALL_CELL_PAD_X = 12`、`TOOL_CALL_CELL_PAD_Y = 6`、`TOOL_CALL_SQL_MAX_HEIGHT = 208`、`TOOL_CALL_COL_MIN_WIDTH = 80`、`TOOL_CALL_SQL_FOOTER_PAD_Y = 4`、`TOOL_CALL_SEARCH_PAD_X = 10`、`TOOL_CALL_SEARCH_PAD_Y = 6`、`TOOL_CALL_SEARCH_RADIUS = 16`、`TOOL_CALL_SEARCH_ROW_PAD_X = 12`、`TOOL_CALL_SEARCH_ROW_PAD_Y = 8`、`TOOL_CALL_SEARCH_ROW_GAP = 2`、`TOOL_CALL_SEARCH_TOP_GAP = 8`、`TOOL_CALL_SEARCH_ARROW_SIZE = 12`、`TOOL_CALL_TRAFFIC_DOT = 8`、`TOOL_CALL_TRAFFIC_GAP = 4`、`TOOL_CALL_SHOT_EMPTY_HEIGHT = 128`、`TOOL_CALL_SHOT_IMAGE_HEIGHT = 240`、`TOOL_CALL_SHOT_LINK_PAD = 2`、`TOOL_CALL_SHOT_ARROW_SIZE = 12`、`TOOL_CALL_ACTION_GAP = 8`、`TOOL_CALL_IO_PAD_X = 12`、`TOOL_CALL_IO_PAD_Y = 6`、`TOOL_CALL_IO_CHEVRON_SIZE = 12`、`TOOL_CALL_IO_TOGGLE_GAP = 6`、`TOOL_CALL_IO_CONTENT_PAD = 10`、`TOOL_CALL_IO_GRID_GAP = 8`、`TOOL_CALL_IO_BLOCK_GAP = 4`、`TOOL_CALL_IO_BLOCK_BASIS = 200`、`TOOL_CALL_IO_CODE_PAD = 8`、`TOOL_CALL_IO_CODE_MAX_HEIGHT = 144`、`TOOL_CALL_JSON_MAX_CHARS = 64_000`。
- 纯函数：`resolveToolCallCardCopy`、`resolveToolCallStatusLabel`、`resolveToolCallBadgeTone`、`resolveToolCallStatusGlyph`、`resolveToolCallKindIcon`、`formatToolCallDuration`、`formatToolCallExit`、`normalizeToolCallLogs`、`hasToolCallStructuredIO`、`safeToolCallJson`、`serializeToolCallIO`、`resolveToolCallApprovalTitle`、`formatToolCallRowCount`、`formatToolCallHits`、`resolveToolCallRowCount`、`formatToolCallSqlCell`、`safeToolCallHref`、`toolCallHeaderAriaLabel`、`toolCallCardLook(options)`（响应式 `rootStyle`、`headerButtonStyle(hovered)`、`headerFocusVisibleStyle`、`headerLeftStyle`、`statusIconWrapStyle`、`kindIconWrapStyle`、`toolNameStyle`、`titleStyle`、`headerRightStyle`、`durationStyle`、`chevronWrapStyle`、`chevronStyle(expanded)`、`chevronTint`、`statusIconTint(status)`、`kindIconTint`、`bodyStyle`、`contentStyle`、`panelStyle`、`recessedPanelStyle`、`panelHeaderStyle`、`terminalCmdRowStyle`、`promptStyle`、`commandStyle`、`panelHeaderRightStyle`、`logScrollStyle`、`logTextStyle`、`sqlWrapStyle`、`searchWrapStyle`、`sqlLabelStyle`、`sqlQueryScrollStyle`、`sqlQueryTextStyle`、`sqlTableScrollStyle`、`sqlHeaderRowStyle`、`sqlDataRowStyle(hovered)`、`sqlCellStyle`、`sqlHeaderCellStyle`、`sqlCellTextStyle(nullCell)`、`sqlFooterStyle`、`sqlFooterTextStyle`、`searchQueryRowStyle`、`searchQueryTextStyle`、`searchHitsStyle`、`searchListStyle`、`searchRowStyle(hovered)`、`searchDividerStyle`、`searchRowTopStyle`、`searchTitleStyle`、`searchLinkWrapStyle`、`searchLinkTextStyle(hovered)`、`searchLinkFocusVisibleStyle`、`searchArrowWrapStyle`、`searchArrowTint`、`searchDomainStyle`、`searchSnippetStyle`、`trafficLightsStyle`、`trafficDotStyle`、`urlRowStyle`、`urlStyle`、`viewportStyle`、`shotLinkStyle`、`shotLinkHoverStyle`、`shotLinkFocusVisibleStyle`、`shotLinkTint(hovered)`、`shotEmptyStyle`、`shotEmptyTextStyle`、`screenshotImageStyle`、`actionRowStyle`、`errorTextStyle`、`ioPanelStyle`、`ioHeaderStyle`、`ioToggleStyle`、`ioFocusVisibleStyle`、`ioChevronStyle(open)`、`ioLabelStyle(hovered)`、`ioChevronTint`、`ioContentStyle`、`ioBlockStyle`、`ioBlockLabelStyle`、`ioCodeScrollStyle`、`ioCodeTextStyle`、`ink`、`mutedInk`、`faintInk`）。
- `packages/tone/src/ui/tool-call-card.tsx` 额外导出 `ToneToolCallCard`、`ToneToolCallCardProps`、`ToolCallCard` / `ToolCallCardProps` 别名与默认导出，并重导出上述常量、函数与类型。
