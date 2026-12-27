---
title: GenUI
description: "为 NSH 移植的 json-render GenUI 引擎：spec/catalog/校验/流式/渲染器/8 方向 Agent 适配器/渠道编译器/A2UI/AG-UI/OpenUI。"
order: 10
lang: zh
---

Tone 的 `@tone-ui/json-render`（52.4k 行，MIT）在 NSH Tone 中作为独立纯 TS 层移植：spec → 校验 → 运行时 → 渲染/渠道。W-14 分步推进，本文件记录每一步的范围与证据；每完成一步更新本页与 `STATUS.md`。

- **当前进度**：第 1 步 **core runtime**（`packages/tone/src/genui/core/`，9 文件 6,559 行）、第 2 步 **Tone catalog**（`schema.ts` 508 + `catalog-extended.ts` 1,192 + `catalog.ts` 1,846 = 3,546 行）、第 3a 步 **NSH 渲染器 + 核心注册表**（`renderer.tsx` 254 + `registry.tsx` 928 行，26 核心组件）、第 3b 步 **扩展 33 组件注册表**（`registry-extended.tsx` 2,198 行，`toneRegistry` 覆盖 59 组件）、第 4 步 **8 渠道编译器**（`channels/` 11 文件 10,172 行：Feishu / DingTalk / WeCom / Slack / Discord / Teams / Telegram / Email + Anti-LCD 引擎/存储/防抖/交互循环）、第 5a 步 **A2UI 1.0 双向适配器**（`a2ui/` 3 文件 2,603 行）、第 5b 步 **AG-UI SSE 与运行时适配器**（`ag-ui/` 3 文件 1,490 行）与第 5c 步 **OpenUI 兼容桥**（`openui/` 4 文件 6,128 行）已完成——**W-14 计划范围全部落地并 `done`**；零 React / 零 Zod（NSH TSX 属于 NSH 原生运行时）。
- **待办**：`chat.tsx` / `devtools` / `webmcp` 未纳入 W-14 PLAN 范围，留待后续按需评估；文档站 GenUI 页归 W-12。

## 入口与导出

`nsh-tone/genui`（`packages/tone/src/genui/index.ts`）重导出 `./core/index.ts`（60 导出）、`./catalog.ts`、`./schema.ts`（12 导出）、`./registry.tsx`（含 `toneCoreRegistry` 与 59 组件 `toneRegistry`）、`./renderer.tsx`、`./channels/index.ts`（8 渠道编译器 + 引擎/存储/安全辅助/防抖）、`./a2ui/index.ts`（A2UI 1.0 双向适配器）、`./ag-ui/index.ts`（AG-UI SSE 解析 + 运行时适配器）与 `./openui/index.ts`（OpenUI library adapter + compat bridge）。纯 Node 测试直接导入 `core/index.ts` / `catalog.ts` / `schema.ts` / `channels/index.ts` / `a2ui/index.ts` / `ag-ui/index.ts` / `openui/index.ts`（不经过 TSX 入口，Node 类型剥离不解析 JSX）。catalog 层模块：

| 模块 | 文件 | 内容 |
|---|---|---|
| 零依赖 schema builder | `schema.ts` | 508 行手写校验/JSON Schema 生成器替代 Zod 4：`Schema`（`string` / `number` / `boolean` / `null` / `literal` / `enum` / `object` / `array` / `tuple` / `record` / `union` / `unknown`；链式 `.optional()`/`.nullable()`/`.describe()`/`.min()`/`.max()`/`.int()`/`.positive()`/`.startsWith()`/`.trim()`/`.strict()`/`.union()`/`.extend()`；`safeParse` 返回 `{success,data}` 或 `{success:false,error:{issues:[{path,message}]}}`；公开 `clone()`）、`schemaToJsonSchema(schema, strict?, refFor?)`（支持跨组件 `$ref` 解析）、`z` 门面、`schemaShape`/`schemaKindOf`/`schemaIsOptional` 与类型 `ZodType`/`ZodObject`/`ZodRawShape`/`ZodTypeAny`/`infer` 等 |
| 扩展组件定义 | `catalog-extended.ts` | 33 个扩展组件 schema（data/charts/overlay/ai：`StatusView`、`Form`、`ColorPicker`、`KpiCard`、`DataTable`、`VirtualDataGrid`、`CodeBlock`、`Markdown`、`Timeline`、`ChartCard`、`BarChart`、`LineAreaChart`、`DonutChart`、`Sparkline`、`BreakdownBar`、`ComboChart`、`HeatmapGrid`、`MatrixHeatmap`、`FunnelChart`、`RadialGauge`、`Dialog`、`Sheet`、`Drawer`、`ConfirmDialog`、`ReasoningPanel`、`SourcesBar`、`DiffViewer`、`ToolTrace`、`ToolCallCard`、`AgentPlanCard`、`TokenMeter`、`ApprovalCard`、`ContextTray`）、`TONE_STANDARD_COMPONENT_GROUPS`（8 类）与 `ToneExtendedComponentMap`；import 自 `./schema.ts` |
| 核心 catalog + 引擎 | `catalog.ts` | 26 个核心组件（`toneCoreComponents`）：`Card`、`Stack`、`Text`、`Label`、`Separator`、`Collapsible`、`Alert`、`Callout`、`Banner`、`Badge`、`Progress`、`Meter`、`Skeleton`、`Kbd`、`Avatar`、`Button`、`Input`、`Textarea`、`Switch`、`Checkbox`、`Slider`、`Select`、`SegmentedControl`、`Tabs`、`Accordion`、`Breadcrumb`；8 个动作（`setState`/`toggleState`/`resetState`/`submitForm`/`notify`/`trackChange`/`navigate`/`deleteResource`，含 `risk` 与参数 schema）；7 条设计宪法 rules；`defineToneCatalog` 构造的 `toneCatalog`（59 组件 / 8 动作）、`toneCoreCatalog`（26 组件）；`validateProps`、`validateActionParams`、`validateSpec`、`toJsonSchema`、`toA2UICatalog`、`prompt`、不可变 `extend`（add/override/remove 组件/动作/函数 + `replaceRules`） |

### Catalog 能力细节

- **组件分组**（59）：layout 6、feedback 10、input 10、navigation 3、data 6、charts 11、overlay 4、ai 9；每个定义含 `description` / `whenToUse` / `avoidWhen` / `category` / `props` schema / `slots` / `events` / `bindableProps` / `examples` 等元数据。
- **`validateProps(component, props, { allowDynamicExpressions? })`**：未知组件 → `UNKNOWN_COMPONENT`；非对象 → `INVALID_PROPS`；禁用 prop / 内联 `on*` / 不安全 URL 协议 → `FORBIDDEN_PROP`（`findForbiddenPropViolation` 递归扫描）；默认严格静态校验（未知 key、必填缺失、类型/枚举/范围错误汇总为 `INVALID_PROPS` 带 issues）；`allowDynamicExpressions` 时允许 `$` 动态表达式叶子并做结构校验（未知 key 仍拒绝），用于 spec 校验。
- **`validateActionParams(action, params)`**：未知动作 → `UNKNOWN_ACTION`；禁用/未知参数 key → `FORBIDDEN_PROP` / `INVALID_ACTION_PARAMS`；按动作参数 schema 严格校验。
- **`validateSpec(spec)`**：复用 `validateToneSpecDocument`（`requireRoot: true`、合并 issue message、动态表达式叶子允许），并递归检查 `props` / `visible` / `on` / `watch` 中 `$fn` 是否在 catalog 函数表（内置 18 + catalog 3 个自定义；未知 → `UNKNOWN_FUNCTION`）；同时报告未知组件/动作、禁用 prop、缺失 root、循环/深度、非法共享 state（原型键）。
- **`prompt(options?)`**：为受约束 LLM 生成提示词。`format: "compact"`（默认）将每个组件压为一行 `### Name{props...} [meta]` 并附压缩后的 `whenToUse`/`avoidWhen`，动作压为一行含风险/审批提示；核心 catalog compact 实测 **9,725 字符**（≤ 10k 预算），`verbose` 28,179 字符（ratio 0.345）；完整 59 组件 catalog compact 20,211 字符。`format: "verbose"` 含 Flat Spec Schema、Reactivity/Visibility/Streaming Primitives、Spec Element Contract、Streaming Patch Example、逐组件详细 props/示例、Allowed Actions 参数表。选项：`includeComponents`、`includeGroups`（同时提供时**并集**，与上游一致；空数组视作不过滤）、`customRules`、`mode: "chat" | "standalone"`、`includeExamples`。
- **`toJsonSchema()`**：catalog 元数据 + 59 组件 props JSON Schema + 8 动作参数/风险 schema 的机器可读描述。
- **`toA2UICatalog({ catalogId?, schemaId? })`**：Google A2UI 1.0（Draft 2020-12）catalog：`$schema`、`a2uiVersion: "1.0"`、`catalogId`（默认 `urn:tone-ui:a2ui:catalog:tone-ui-generative-catalog:1.3.0`）、`$defs`（`DataBinding`/`ActionCall`/`Component` oneOf 59 引用）、逐组件 object schema（`required` 含 `id`/`component`、`additionalProperties: false`、`x-tone-*` 元数据、可绑定属性 `anyOf DataBinding`、`on` 事件）、逐动作 parameters/risk；59 组件/8 动作，支持自定义 ID。
- **`extend({ name?, version?, description?, rules?, replaceRules?, components?: { add?, override?, remove? }, actions?: { add?, override?, remove? }, functions?: { add?, remove? } })`**：返回新 catalog，不修改基 catalog；禁止键名（`__proto__` 等）与覆盖未知组件/动作抛错；`remove` 可移除已添加的自定义函数（内置函数始终可用）。
- **运行时集成**：`toneCatalog` 直接实现 `ToneCatalogLike`，可与 `createToneRendererRuntime` 配合（真实 Card/Input/Button/Form spec、`$bindState`、表单校验门禁、`notify`/`submitForm` 动作、非法动作参数在进入 handler 前被拒）。

| 模块 | 文件 | 内容 |
|---|---|---|
| 类型与常量 | `core/types.ts` | `ToneSpec`（`root` / `elements` / `state`）、`ToneSpecElement`（`type` / `props` / `children` / `visible` / `repeat` / `validate` / `slot` / `on` / `watch`）、`ToneSpecPatch`、`ToneCatalogLike`、`ToneActionHandler` / `ToneApprovalHandler`、流式与事件契约；`MAX_SPEC_DEPTH=32`、`MAX_RENDER_NODES=500`、`MAX_WATCH_CASCADE_DEPTH=10`、`MAX_ARRAY_INDEX=10000`、`FORBIDDEN_OBJECT_KEYS`、`FORBIDDEN_PROP_KEYS`、`mapToneActionRiskToPrimitiveRisk`（read→safe / write→confirm / destructive→destructive） |
| 纯函数白名单 | `core/functions.ts` | 18 个内置 `$fn`：`count`、`sum`、`avg`、`min`、`max`、`first`、`last`、`filter`、`sort`、`round`、`abs`、`floor`、`ceil`、`formatNumber`、`formatCurrency`、`formatDate`、`join`、`coalesce`；`defineToneFunction`、`createToneFunctionRegistry`（`extend({add, remove})`）、`defaultToneFunctionRegistry`、`readSafeField`（`Object.hasOwn`，拒绝 `__proto__`/`constructor`/`prototype`） |
| Spec 引擎 | `core/spec-engine.ts` | RFC 6901 指针（`parseJsonPointer` / `getByPointer` / `setByPointer` / `removeByPointer` / `escapePointerSegment`）、RFC 6902 不可变补丁（`applySpecPatch` / `applySpecPatches` / `parseSpecPatchLines`）、动态表达式解析（`$state`、`$bindState`、`$event`、`$template`、`$cond`、`$item`、`$index`、`$fn`）、可见性求值（布尔、`$state`/`$item`/`$fn` 比较与 `eq/neq/gt/gte/lt/lte/not`、`$and`/`$or`/`$not`、条件数组）、`sanitizePlainValue`、`deepEqual`、表达式守卫与 `isToneSpecDocument` / `isToneSpecPatch` |
| 安全校验 | `core/validation.ts` | `findForbiddenPropViolation`（递归禁用 `dangerouslySetInnerHTML`/`innerHTML`/`srcDoc`/`render`/`asChild` 等、`on*` 内联处理函数、非白名单 URL 协议与嵌套深度）、`isSafeCatalogUrl`/`normalizeSafeCatalogUrl`（仅 `https:`、`http:`、`mailto:`、`tel:` 与相对路径 `/`、`#`、`./`、`../`，先剔除 ASCII 控制字符）、O(n) 线性邮箱校验、声明式字段规则校验（`required`/`minLength`/`maxLength`/`min`/`max`/`email`/`safeUrl`，拒绝 `pattern`/`regex` 任意正则）与 `validateForm`、`validateToneSpecDocument`（root/元素/循环/深度/禁用 prop/动作白名单 + 可选 `inspectElement`） |
| 事件总线 | `core/events.ts` | 带类型事件（stream:start/ttft/chunk/settled、action:dispatch、approval:request/decision、render:error）、`on`/`once`/`onAny`、环形历史（`maxHistory`）、聚合统计 `getStats()`、`countSpecComponentUsage`、`estimatePromptTokens`（ASCII 4 字符 ≈ 1 token，CJK 加权） |
| 流式解析 | `core/stream-parser.ts` | `createToneStreamParser` / `parseToneSpecStream` / `consumeToneSpecReadableStream`：逐行缓冲、任意分块与 CRLF 边界收敛一致；支持纯 RFC 6902 JSONL、完整 JSON spec（单行或 pretty）、顶层补丁数组、混合 Markdown + `tone-ui`/`json-patch`/`jsonl`/`tone-spec` 围栏（外来围栏保留为 Markdown）；单行错误隔离为结构化诊断（`INVALID_JSON`/`INVALID_PATCH`/`PATCH_APPLY_ERROR`/`INVALID_SPEC`/`UNCLOSED_FENCE`/`UNSUPPORTED_FORMAT`）；`push`/`end`/`applyPatch`/`applyPatches`/`reset`/`getSnapshot`/`subscribe`；`ReadableStream<Uint8Array>` 消费含多字节 UTF-8 切分、`AbortSignal` 与遥测事件 |
| 自愈修复 | `core/stream-repair.ts` | `createToneRepairStream`（Web `TransformStream`）：有效流原样透传；非法/未完成 spec 先暂扣闭合围栏/EOF，经 catalog 校验产生诊断，调用 `onRepair` 生成最小 RFC 6902 JSONL 并**校验后**插入闭合围栏之前（最多 `maxRepairAttempts`，默认 1）；无围栏 JSONL 直接补丁修复；`buildToneRepairPrompt` 生成修复提示词 |
| 渲染运行时 | `core/runtime.ts` | `createToneRendererRuntime({ spec, catalog, initialState?, isStreaming?, actionHandlers?, functions?, onStateChange?, onApprovalRequired?, allowDestructiveWithoutApproval?, onValidationError?, eventBus?, now? })`：不可变快照 + `subscribe`；`$repeat` 展开并固化每行 `$item`/`$index` 闭包与父级 repeat 上下文；`$bindState` 生成 `bindings`/`bindPaths`；流式未到达子节点静默跳过、落定后报告 `MISSING_ELEMENT`；表单字段注册、`validateField`/`validateForm`、`submitForm`/`Form on.submit` 提交前门禁与实时清错；串行动作队列；`destructive` 动作 fail-closed 审批门禁（未配置审批处理器则 `APPROVAL_REQUIRED`，拒绝则 `APPROVAL_REJECTED`）；内置 `setState`/`toggleState`/`resetState`/`resetForm` 动作；watcher（含嵌套 repeat，级联深度上限）；`dirtyPaths` 保护流式 `spec.state` 不覆盖用户已编辑路径（精确/父/子路径，`/form/email2` 不误伤），`resetDirtyPaths` 恢复；`syncExternalState` 外部状态同步；渲染节点预算与循环/深度/禁用 prop/未知组件/未知动作防守护 |
| 统一导出 | `core/index.ts` | 上述全部类型、常量与函数（60 导出） |

## NSH 渲染器与核心注册表（第 3a 步）

| 模块 | 文件 | 内容 |
|---|---|---|
| 注册表与核心适配器 | `registry.tsx` | `ToneComponentRenderContext`（`node`/`props`/`bindings`/`state`/`fieldError` 反应式访问器、`emit`、`children`、`renderNodes`、`validateForm`、`clearFieldErrors`、稳定 `testID`）、`ToneComponentImplementation`、`ToneRegistry`、`createToneRegistry(catalog, implementations)`（拒绝未声明/缺失实现）、`toneCoreImplementations`（26 个核心适配器）、`toneCoreRegistry`（26）与 `toneRegistry`（`toneCatalog` 全 59 组件 = 核心 26 + 扩展 33） |
| 扩展组件适配器 | `registry-extended.tsx` | `toneExtendedImplementations`：33 个扩展组件适配器（见下）；`toneRegistry` 由 `registry.tsx` 合并核心 + 扩展实现并用 `createToneRegistry(toneCatalog, …)` 校验完整性 |
| Spec 渲染器 | `renderer.tsx` | `ToneSpecRenderer({ spec, registry?, state?, isStreaming?, actionHandlers?, onStateChange?, onApprovalRequired?, allowDestructiveWithoutApproval?, onValidationError?, eventBus?, functions?, renderBlocked?, renderNodeError?, onRuntimeReady?, testID?, style? })`；`createToneRendererRuntime` 每 surface 一个实例，`runtime.subscribe` → NSH `signal` 快照；`<Each>` 按 `${instanceKey}:${type}` 键控复用节点行，节点 props/children 通过 Each 行信号反应式更新；支持 `$repeat`、slot 路由（Tabs）、表单字段错误显示/提交门禁、审批门禁、内置动作、RFC 6902 `applyPatch` 流式更新与 `spec` prop 反应式替换；卸载 `cleanup` 取消订阅并 `runtime.dispose()` |

**26 个核心组件映射**（全部有真实 NSH 实现，不用占位空壳）：

- **布局与表面**：`Card` → `ToneCard`（`default`→`raised`/`subtle`，忽略 `radius`/`interactive`）；`Stack` → NSH `View` flex 布局（方向/gap/对齐/justify/wrap）；`Text` → NSH `Text`（body/caption/heading/muted/mono 样式，heading→`role="header"`）；`Label` → `ToneLabel`；`Separator` → `ToneSeparator`；`Collapsible` → `ToneCollapsible`（`open` 可绑定，`change` 事件）。
- **状态与反馈**：`Alert` → `ToneAlert`（dismiss→emit）；`Callout` → `ToneCallout`（collapsible/open 绑定 + message）；`Banner` → `ToneBanner`（sticky/dismiss）；`Badge` → `ToneBadge`（catalog 图标名映射到内置 Lucide 子集）；`Progress` → `ToneProgress`（tone `neutral`→`primary`、`destructive`→`danger`）；`Meter` → `ToneMeter`；`Skeleton` → `ToneSkeleton`（`rounded`→`radius`，`full`→`pill`，`default`→`text`）；`Kbd` → `ToneKbd`（`keys` 作为 label）；`Avatar` → NSH `View`/`Text`/`Image` 组合（首字母、安全 URL 图片、状态圆点、`role="image"` + `accessible` 标签）。
- **输入与控件**：`Button` → `ToneButton`（press 事件）；`Input` → `ToneInput`（controlled `$bindState`、`type`→keyboardType/password 遮罩切换、clearable→`clear`+`change`、fieldError 映射 error）；`Textarea` → `ToneTextarea`（rows→最小高度近似、maxLength/showCount）；`Switch`/`Checkbox` → `ToneSwitch`/`ToneCheckbox`（checked 绑定、change 事件、fieldError 文本）；`Slider` → `ToneSlider`（数值/区间、marks、change 事件）；`Select` → `ToneSelect`（options、value 绑定、change 事件）；`SegmentedControl` → `ToneSegmentedControl`（options/value 绑定/change）。
- **导航与折叠**：`Tabs` → `ToneTabs`（`value`→`id`、slot 子节点按 tab 值路由进面板、`change` 事件）；`Accordion` → `ToneAccordion`（`type`→`multiple`、items 的字符串 content 渲染为 Text、`meta`→`hint`、value 绑定）；`Breadcrumb` → `ToneBreadcrumb`（安全 href、navigate 事件）。

**渲染器约定与差异（相对上游 React registry）**：

- **无 React hooks / `React.memo` / 错误边界**：NSH 无虚拟 DOM，节点行由 `<Each>` 按实例键保留，props/children 通过信号更新；适配器在 `GenNode` 中同步构建时用 `try/catch` 捕获并上报 `render:error`（转到 `renderNodeError`/`onValidationError`），运行期绑定异常不会经过 React 错误边界（NSH 暂无等价物）；无每节点 `lastValidChildren` 保留。
- **上下文形状**：`ToneComponentRenderContext` 以反应式访问器（`props()`/`bindings()`/`node()`/`fieldError()`/`state()`）替代 React 每次渲染传入的 props；`renderNodes` 用于 Tabs slot；`testID` 基于 `elementKey`（重复项追加 `-r<index>`）生成 `genui-<elementKey>`，便于 NSH 测试与调试。
- **空/禁用 fallback**：blocked 子节点或 `renderBlocked` 未提供时渲染空 `View`；未知组件构造 `UNKNOWN_COMPONENT` 违规并走 `renderBlocked`。
- **静态 prop 差异**：Tabs 的 `size`/`badge`、Kbd `inverted`、Card `radius`/`interactive`、Label `htmlFor`、Separator `decorative`、Switch/Checkbox `name`/`value`、Select `name`/`mobileSheet` 等 NSH Tone 组件暂无对应 prop，已在适配器中忽略或近似映射；`Textarea.rows` 通过 `minHeight` 近似而非精确行数。
### 扩展 33 组件映射（第 3b 步）

- **反馈/输入**：`StatusView` → `ToneStatusView`（primaryAction/secondaryAction 事件）；`Form` → NSH 组合（标题/描述、`ctx.validateForm(elementKey)` 提交门禁 + 失败计数摘要、Reset 清错误、footer ToneButton；submit/reset 事件）；`ColorPicker` → `ToneColorPicker`（安全解析 swatches 为 presets、showAlpha、format、change 事件；formatChange 事件暂无 NSH 对应）。
- **数据/内容**：`KpiCard` → `ToneKpiCard`（href 经 `normalizeSafeCatalogUrl`，无安全 href 时 press 事件）；`DataTable` 与 `VirtualDataGrid` → `ToneDataTable`（列 `accessorKey`/对齐/排序、`searchValue` 绑定 + searchChange、`selectedIds`/`selectedRowIds` 绑定 + selectionChange、rowClick、loading、空态、分页；`VirtualDataGrid` 的 height 作为 wrapper 高度、复用分页表格近似，暂未单独虚拟网格）；`CodeBlock` → `ToneCodeBlock`；`Markdown` → `ToneProse`（Markdown 渲染）+ 引用 chips（selectCitation 事件）；`Timeline` → `ToneTimeline`（badge 渲染为 ToneBadge）。
- **图表（11）**：`ChartCard`（标题/副标题/metric/delta、loading/empty、Chart/Table 切换 `tableData`、footer、exportCsv 按钮）；`BarChart` / `LineAreaChart` / `ComboChart`（NSH View 柱/点绘图 + 图例 + showValues + 可点击数据点 `pointClick`）；`DonutChart`（比例条 + centerLabel/Value + 图例百分比）；`Sparkline`（迷你柱列 + aria-label/role image）；`BreakdownBar`（比例分段 + activeId 绑定 + 图例，select/change 事件）；`HeatmapGrid`（日期强度条 + count/unitLabel）；`MatrixHeatmap`（x/y 标签网格 + showValues + cellClick；配色按值 opacity 0.45–1）；`FunnelChart`（阶段条 + 步骤/整体转化率 + stageClick）；`RadialGauge`（圆环 + 百分比 + label/sublabel/bounds）。当前为轻量 NSH View/Text 可视化（charts 独立组件包仍为 P2 待建），保留全部数据/事件/绑定契约与主题 token；后续可直接替换适配器内部实现。
- **Overlay（4）**：`Dialog` → `ToneDialog`；`Sheet` → `ToneSheet`；`Drawer` → `ToneDrawer`；`ConfirmDialog` → `ToneConfirmDialog`。统一经 `onOpenChange` 单一路径同步 `bindings.open` 并 emit `change`，关闭时另 emit `close`（`ConfirmDialog` 在 reason=`confirm` 时不误发 `cancel`；`onConfirm` 发 `confirm`，取消/Escape 发 `cancel`）；Dialog `maxWidth` sm/md/lg 透传、xl/2xl/full 映射为 lg，`closeDisabled` 同时禁用关闭按钮/Escape/遮罩；`contained`/Sheet `subtitle` 暂无 NSH 对应 prop，忽略。
- **AI（9）**：`ReasoningPanel` → `ToneCollapsible`（Thinking/Reasoned · title · duration 触发头 + 步骤/正文 + open 绑定/change）；`SourcesBar` → NSH 轻量 chips + 可展开详情（selectSource，url 安全化）；`DiffViewer` → NSH 轻量多文件/单文件 diff 视图（Unified/Split 切换绑定 viewMode + viewModeChange、文件 tab 绑定 activeFileId + activeFileChange、hunk 行按 add/del/context 着色、Accept/Reject → decision、Apply all → applyAll；collapseThreshold 忽略）；`ToolTrace` → `ToneToolTrace`；`ToolCallCard` → NSH 轻量卡片（kind terminal/sql/search/screenshot/generic 摘要 + 展开详情、logs/sqlResult 表格/searchResults/安全图片 URL、approve/reject/cancel/retry 事件、expanded 绑定 + change）；`AgentPlanCard` → NSH 轻量计划列表（状态字形、toggleStep/addStep/removeStep）；`TokenMeter` → NSH 轻量用量条 + breakdown/cache/cost/tps（点击 openTray，ToneProgress 按阈值变色）；`ApprovalCard` → `ToneApprovalCard`（status 绑定 + approve/approveAlways/reject/parameterChange）；`ContextTray` → NSH 轻量上下文条目列表（toggleItem/removeItem/compact/prune、compacting 提示）。

## 8 渠道编译器（第 4 步）

`packages/tone/src/genui/channels/`（11 文件 10,172 行，严格零外部依赖，仅复用 `../core/` 与包内生成的 `src/generated/email-palettes.ts`）自上游 `channels/` 逐文件移植：

| 模块 | 文件 | 内容 |
|---|---|---|
| 类型与交互契约 | `types.ts`（339） | `ToneChannelId`（8 渠道）、编译结果/选项、`ToneChannelCompiler`、归一化 3 原语交互事件、消息存储/引擎/防抖/审批类型 |
| 核心引擎 | `core.ts`（1,901） | Anti-LCD 编译管线、`TONE_CHANNEL_COMPONENTS`（58 组件清单）、`createToneChannelEngine`（3 原语零 LLM 原地更新循环、表单门禁、RFC 6902 patch、destructive 审批闸）、`createMemoryChannelStore`、`createChannelStreamDebouncer`、URL/HTML/Markdown/Telegram HTML 转义、ASCII 柱状图与安全 SVG 图表、`buildChannelPrompt`（zh/en） |
| 8 渠道 | `feishu.ts`（1,457）、`dingtalk.ts`（976）、`wecom.ts`（757）、`slack.ts`（961）、`discord.ts`（858）、`teams.ts`（924）、`telegram.ts`（774）、`email.ts`（926） | 飞书 Interactive Card JSON 2.0（native VChart 映射 + 校验）；钉钉 Interactive Card（校验）；企微 Template Card（字段上限截断 warning：horizontal 6 / buttons 6 / jump 3 / select 3）；Slack Block Kit + 自动 Modal View 提取 + 500ms 流防抖；Discord Components V2（flags 32768）+ 1200ms 防抖；Teams Adaptive Card 1.5；Telegram Bot Rich Message + Inline Keyboard + 64 字节 callback_data 无状态编解码；Email 纯表格 + 内联 CSS 静态 HTML（light/dark 单源调色板 + XSS/URL 防护） |
| 统一入口 | `index.ts`（299） | `TONE_CHANNEL_COMPILERS`、`getToneChannelCompiler`、8 个编译器与全部辅助/类型导出（91 运行时导出） |

- **Email 调色板单源**：`email.ts` 的上游 `@tone-ui/tokens` import 改指包内生成的 `src/generated/email-palettes.ts`（`scripts/build-theme.ts` 从仓库唯一事实源 `theme/schema/palettes.ts` 取出 sand 画布 light/dark、`TONE_DEFAULT_ACCENT_SCHEMA`、`TONE_STATUS_SCHEMA`；W-16 修正越界 import），保持 light/dark 色彩零漂移。
- **审计豁免**：渠道编译器输出外部协议载荷（卡片 JSON/SVG/HTML），内含协议必需颜色字面量、`prompt()` 方法名、守卫文本中的禁用字段名及渠道消息 emoji 标记（非 NSH UI 图标）→ 11 个渠道文件加入 `scripts/tone.mjs` `ENGINE_FILES`，TONE-013 同步对引擎文件跳过（原因记录于 `docs/decisions.md` D-120）。

## 协议适配（第 5 步）

### 第 5a 步：A2UI 1.0 双向适配器（`a2ui/`）

`packages/tone/src/genui/a2ui/`（3 文件 2,603 行：`adapter.ts` 2,286、`types.ts` 280、`index.ts` 37）从上游逐文件移植，仅依赖 `../core/`：

- **Agent → Renderer**：`createToneA2UIAdapter` 处理 `createSurface`、`surfaceUpdate` / `updateComponents`（同时接受 wrapped `{ id, component: { Card: {...} } }`、flat discriminator `{ id, component: "Card", ... }` 与显式 `{ id, type, props, children }` 三种组件形态）、`dataModelUpdate` / `updateDataModel`（RFC 6901 指针增量 + v0.8 `contents`）、`beginRendering`（设置 root 并激活 surface）、`deleteSurface`；支持 A2UI 模板 children（`{ componentId, path }` → Tone `$repeat`）与 JSONL 流式分块 `pushChunk`/`endStream`。
- **Renderer → Agent**：`buildUserActionMessage(surfaceId, componentId, actionName, context, state, options)` 构造 userAction 消息；`sendDataModel` 为真时附带经脱敏的 surface 数据模型快照；`toneSpecToA2UIMessages` 将 ToneSpec 转为 A2UI 消息序列。
- **安全闸**：指针/key/payload 中的 `__proto__` / `constructor` / `prototype` 一律拦截；所有 URL prop（`href`/`src`/`url`/`to`/`imageUrl` 等）经 `isSafeCatalogUrl` 校验，`javascript:`/`data:`/`vbscript:` 及控制字符混淆被拦截（`A2UISecurityError` + `UNSAFE_URL` 诊断）；多 surface 状态完全隔离（`Map<string, InternalSurface>`）。
- 导出：`nsh-tone/genui` 增 `export * from "./a2ui/index.ts"`。

### 第 5b 步：AG-UI SSE 与运行时适配器（`ag-ui/`）

`packages/tone/src/genui/ag-ui/`（3 文件 1,490 行：`adapter.ts` 1,193、`types.ts` 249、`index.ts` 48）从上游逐文件移植，零外部依赖（不安装 `@ag-ui/*`，仅复用 `../core/`）：

- **零依赖 SSE 解析**：`createAgUiSseParser` / `parseAgUiSseChunk` 处理任意分块（含 1 字符分片与跨块 `\r\n` 拆分）、多行 `data:`、`: heartbeat` 注释、`[DONE]` 哨兵与畸形行诊断（`AgUiSseDiagnostic`）；`isAgUiEvent` 校验已知事件类型。
- **运行时管道**：`createToneAgUiAdapter` 将 `TEXT_MESSAGE_CONTENT` / `TEXT_MESSAGE_CHUNK` 自动接入 `createToneStreamParser`（Markdown + 围栏 `tone-ui` GenUI），并直接同步到可选 `ToneRendererRuntime`；`consumeStream(ReadableStream<Uint8Array | string> | AsyncIterable)` 支持多字节 UTF-8 跨分片与 `AbortSignal`。
- **状态与工具调用**：`STATE_SNAPSHOT` 与 RFC 6902 `STATE_DELTA`（`applyAgUiStateDelta`）经原型污染防护后直接同步 runtime；`TOOL_CALL_ARGS` 用 `argsEmittedSoFar` 前缀去重修复 OpenAI Responses API 全量重发 bug，同时保留常规增量 delta；支持 `MESSAGES_SNAPSHOT`、`RUN_ERROR`、`TOOL_CALL_CHUNK`、`subscribe`、`reset` 与 `AGUIEventType`。
- 导出：`nsh-tone/genui` 增 `export * from "./ag-ui/index.ts"`。

### 第 5c 步：OpenUI 兼容桥（`openui/`）

`packages/tone/src/genui/openui/`（4 文件 6,128 行：`compat-bridge.ts` 4,035、`library-adapter.ts` 1,721、`types.ts` 312、`index.ts` 60）从上游移植并适配到本地零 Zod schema builder，零外部依赖（不安装 `@openuidev/*`）：

- **Layer 1 — Library Adapter**：`createToneOpenUILibrary(factory, componentsMap, options)` 通过依赖注入将 59 个 Tone 组件注册进任意 OpenUI factory（React 59 / Vue 38 core via `TONE_OPENUI_VUE_CORE_COMPONENTS`）；按拓扑层级（Tier 0 叶子 → Tier 6 Overlay）为容器 children slot 构造真实 `z.union` refs；保留 catalog schema 键序（OpenUI 位置参数），`renderNode` slot 桥接、React `createElement` / Vue `h` 注入、`onAction` 安全回调、子集/扩展 catalog 过滤；`exportToneOpenUILibraryManifest` 输出纯静态 `openui-library.json`（`$defs` + 属性 `$ref` + 签名/位置参数/分组/动作 schema）；`sanitizeOpenUIAction` / `sanitizeOpenUIRenderProps` 拦截 `javascript:`/`data:`/`vbscript:`/控制字符 URL、`OpenUrl` 步骤、禁用 prop/key（`OpenUISecurityBlockEvent`）。
- **Layer 2 — Compat Bridge**：`OPENUI_COMPONENT_COMPAT_MAP` 覆盖 50+ OpenUI 内建组件名（TextContent / MarkDownRenderer / Header / CardHeader / Table / EditableTable / Col / Row / BarChartCompiled / PieChartCompiled / FollowUpBlock / SectionBlock / ListBlock / Overlays 等）→ 59 个 Tone 组件；`fromOpenUIParseResult` / `fromOpenUIParseResultWithReport` 将 `stateDeclarations`、Cards、Tables、Charts、Forms、Tabs、Sections、FollowUps、`$state`、Overlays 转成通过 `toneCatalog.validateSpec()` 的 ToneSpec，并加固原型污染、XSS props、不安全 URL、对象循环、节点爆炸与流式 partial 节点，附转换报告。
- **NSH 零 Zod 适配**：上游 `library-adapter.ts`/`types.ts` 依赖 Zod 4（`z.registry`/`z.toJSONSchema` metadata/`.clone()`）；本地改为 `import { z, schemaToJsonSchema, type ZodObject, ... } from "../schema.ts"`，`schema.ts` 增补 `ZodTypeAny`/泛型别名、公开 `clone()`、`schemaToJsonSchema` 可选 `refFor` 与 `z.toJSONSchema` 宽松 options；`buildLibraryDefsJsonSchema` 直接按组件生成 `$defs` 并以 `refFor` 把容器 children union 分支输出为 `{ $ref: "#/$defs/<Component>" }`（签名恢复真实组件名，如 `Card(children?: (Text | Label | ... | Tabs)[])`）。
- **审计豁免**：4 个 openui 文件加入 `scripts/tone.mjs` `ENGINE_FILES`（`prompt()` 是 OpenUI library prompt API、规则文本故意点名禁用 DOM props、compat bridge 携带 OpenUI 语法 fixture），TONE-008 与 TONE-013 同步对引擎文件跳过。
- 导出：`nsh-tone/genui` 增 `export * from "./openui/index.ts"`。

## 安全模型（与上游一致）

- 模型输出仅为 JSON spec；**不执行 eval/Function/模型提供的正则**：表达式只有白名单内的 `$state`/`$bindState`/`$event`/`$template`/`$cond`/`$item`/`$index`/`$fn`，`$fn` 只允许注册表白名单函数。
- 原型污染防护：克隆/解析/补丁/表达式解析/绑定路径读写全程过滤 `__proto__`、`constructor`、`prototype`；`sanitizePlainValue` 有深度上限；`readSafeField` 只读自有属性。
- 属性/动作白名单：禁用 HTML 注入 prop（`dangerouslySetInnerHTML` 等）、内联 `on*` 处理函数、不安全 URL；动作必须由 catalog 声明并校验参数；`destructive` 动作需要显式人工审批。
- 资源上限：spec 深度 32、渲染节点 500、watch 级联 10、数组长度 10,000、流缓冲上限 2 MiB。

## 验证

### 第 5c 步（OpenUI 兼容桥）

- `tests/genui-openui.test.ts`（上游 `openui-agui.test.ts` Layer 1 + Layer 2 移植到 `node:test` + 共享 `tests/helpers/expect.ts`，增 1 个 NSH 零 Zod 适配测试）：**12/12** 通过（3 suites）——59 组件 8 分组/38 Vue core/规则；依赖注入 factory 注册 59 组件、位置参数键序（Card/Stack→children、Text→content、Button→label、KpiCard→label,value、DataTable→columns,rows）、`renderNode` slot 桥接；Vue wrapper `setup/h`；`javascript:`/`data:`/控制字符 URL、`OpenUrl` 步骤与禁用 prop/key 拦截；manifest 纯静态可 JSON 往返（59 组件、8 分组、root Card、`BarChart(` 签名、ApprovalCard category ai、`deleteResource` 动作）；React `createElement`、`onAction` 安全回调、`onlyProvidedComponents` 与扩展 DeployWidget catalog；compat map 50+ 别名；复杂 ParseResult（stateDeclarations + Cards/Tables/Charts/Forms/Tabs/Sections/FollowUps/`$state`）无损转 ToneSpec 并由 `createToneRendererRuntime` 直接消费；原型污染/XSS/不安全 URL/循环/节点爆炸/partial 加固；Header/Heading/Blockquote/InlineCode/Carousel/Steps/EntityList/RadioGroup/Chips/Overlays/图表别名映射；NSH 适配验证 `$ref` 输出（Card children 含 `#/$defs/Text`、`#/$defs/Stack`、不含自身；Dialog children 含 `#/$defs/Card`）、59 组件 `jsonSchema.type=object`、签名以组件名开头、`deleteResource` params schema。
- `tests/package.test.ts` 4/4（断言 `./openui/index.ts` 导出与 4 文件存在）；`tests/package-check` 更新 `pkg-genui` = `59,8,destructive,true,function,registry,59,ext,function-8-slack,a2ui,agui,openui`（`nsh check` + `nsh test` 1/1）；`node scripts/tone.mjs audit` 500 文件 0 MUST/SHOULD；全量 `node scripts/run-tests.ts` ALL PASS 21/21；strict gate PASS（128/222，W-14 `done`）。

### 第 5b 步（AG-UI SSE 与运行时适配器）

- `tests/genui-agui.test.ts`（上游 `openui-agui.test.ts` Layer 3 的 6 测试移植到 `node:test` + 共享 `tests/helpers/expect.ts`）：**6/6** 通过——1 字符/CRLF 拆分、heartbeat、`[DONE]` 与畸形行解析；`TEXT_MESSAGE_CONTENT` 驱动 `ToneStreamParser` 并将围栏 `tone-ui` spec 与 `STATE_SNAPSHOT`/`STATE_DELTA` 同步进 `ToneRendererRuntime`；`STATE_SNAPSHOT`/`STATE_DELTA` 原型污染拦截；OpenAI Responses API 全量重发 `TOOL_CALL_ARGS` 前缀去重（增量 delta 保留）；`ReadableStream<Uint8Array>` 多字节 UTF-8 跨分片 + `MESSAGES_SNAPSHOT`/`RUN_ERROR`；`TOOL_CALL_CHUNK`、`TEXT_MESSAGE_CHUNK`、`AsyncIterable`、`AbortSignal`、`STATE_SNAPSHOT` 删除 key、`subscribe` 与 `reset`。
- `tests/package.test.ts` 4/4（断言 `./ag-ui/index.ts` 导出与 3 文件存在）；`tests/package-check` 更新 `pkg-genui` = `59,8,destructive,true,function,registry,59,ext,function-8-slack,a2ui,agui`（`nsh check` + `nsh test` 1/1）；`node scripts/tone.mjs audit` 496 文件 0 MUST/SHOULD。

### 第 5a 步（A2UI 1.0 双向适配器）

- `tests/genui-a2ui.test.ts`（上游 vitest 6 测试移植到 `node:test` + `tests/helpers/expect.ts` 共享断言 shim）：**6/6** 通过（4 suites）——createSurface → surfaceUpdate（wrapped + explicit + flat 混合）→ dataModelUpdate（RFC 6901 + contents）→ beginRendering → deleteSurface 全生命周期与 `getSurfaceSpec` 状态；模板 repeat children 与 11 字符分块 JSONL 流；原型污染（`/__proto__/polluted`、`/constructor/prototype`、禁用 payload key）阻断；javascript/data/vbscript 与控制字符混淆 URL 在组件 prop 与 userAction 上拦截（4 条 `UNSAFE_URL` 诊断 + `A2UISecurityError`）；多 surface 并发隔离；`createToneRendererRuntime` + `buildUserActionMessage` 的 Agent → Runtime → User press → userAction → Agent 完整回环（含 `sendDataModel` 快照与 `a2uiClientDataModel` 元数据）。
- `tests/package.test.ts` 4/4（断言 `./a2ui/index.ts` 导出与 3 文件存在）；`tests/package-check` 更新 `pkg-genui` = `59,8,destructive,true,function,registry,59,ext,function-8-slack,a2ui`（`nsh check` + `nsh test` 1/1）；`tests/genui-channels.test.ts` 改用共享 `tests/helpers/expect.ts` 后 26/26；`node scripts/tone.mjs audit` 493 文件 0 MUST/SHOULD。

### 第 4 步（8 渠道编译器）

- `tests/genui-channels.test.ts`（上游 vitest 26 测试移植到 `node:test` + 断言 shim；两例防抖用 Node `t.mock.timers` 控制 setTimeout+Date）：**26/26** 通过（11 suites）——核心安全辅助（危险 URL 含控制字符绕过、HTML/Markdown 转义、58 组件/8 编译器名册）、飞书 Card 2.0 复杂 dashboard/表单/VChart/表格/折叠 + Donut/Funnel/RadialGauge/LineArea native VChart 映射、钉钉卡片、企微 4 种卡片 + 字段截断 warning、Slack Block Kit + Modal 提取 + 500ms 防抖（200+200 不触发、500 后 flush 最新帧）、Discord V2 `flags=32768` + 1200ms 防抖、Teams 1.5、Telegram 64B callback_data 编码/确定性哈希回退/转义、Email light/dark 调色板 + XSS/事件属性/URL 中和、渠道引擎完整 3 原语循环（状态更新/表单失败恢复/RFC 6902 patch/破坏性审批零 LLM + 程序化 reject/approve）、58 组件在 8 渠道全部可编译且 zh/en prompt 含渠道 id。
- `tests/package.test.ts` 4/4（断言 `./channels/index.ts` 导出与 11 个文件存在）；`tests/package-check` 更新 `pkg-genui` = `59,8,destructive,true,function,registry,59,ext,function-8-slack`（验证 `createToneChannelEngine`、8 编译器与 `getToneChannelCompiler("slack")` 从 `nsh-tone/genui` 加载）；`tests/genui-check` 9/9；`node scripts/tone.mjs audit` 490 文件 0 MUST/SHOULD、audit-cli 7/7、look-guard 3/3；全量 `node scripts/run-tests.ts` ALL PASS 21/21（11 个 node test 文件合并为 1 步 + 10 个 NSH 应用 × 2 步）。

### 第 3b 步（扩展 33 组件注册表）

- `tests/genui-check/Extended.tsx` + `Extended.test.tsx`：`nsh check` 通过，`nsh test` **4/4** 扩展测试通过（全目录 9/9）。全部 33 个扩展组件与核心组件在同一个 `ToneSpecRenderer` + `toneRegistry` surface 渲染（无 violations）：
  - 初始渲染：Form/StatusView/ColorPicker/KpiCard/DataTable/VirtualDataGrid/CodeBlock/Markdown(含引用 chip)/Timeline/ChartCard/BarChart/LineAreaChart/DonutChart/Sparkline/BreakdownBar/ComboChart/HeatmapGrid/MatrixHeatmap/FunnelChart/RadialGauge/ReasoningPanel/SourcesBar/DiffViewer/ToolTrace/ToolCallCard/AgentPlanCard/TokenMeter/ApprovalCard/ContextTray 的关键文本/数据/标签全部出现。
  - 表单与基础事件：Form 空邮箱提交显示「Please resolve 1 highlighted validation error before submitting.」且不派发；输入有效邮箱后 Submit 触发 `notify:form-submit` 且摘要消失，Reset 触发 `notify:form-reset`；StatusView primary/secondary 按钮、KpiCard press、Markdown 引用 chip 各自触发 notify。
  - 图表分析：Bar/LineArea/Combo 数据点点击触发 pointClick（notify）；ChartCard Export CSV 按钮触发 exportCsv；BreakdownBar 分段/图例点击触发 select 并更新绑定的 `/breakActive` state；MatrixHeatmap cell、FunnelChart stage 点击触发 cellClick/stageClick。
  - Overlay 与 AI：外部 `runtime.setState` 打开 Dialog/Sheet/Drawer/ConfirmDialog，关闭按钮/取消/确认分别触发 `close`/`cancel`/`confirm` 并同步 `open` 绑定状态；ReasoningPanel 触发按钮展开步骤与正文并更新 `reasoningOpen`；SourcesBar source chip + 展开详情；DiffViewer Accept/Apply all/切换 Split/切换文件 b（出现 `+ const y = 3;`）并更新绑定状态；ToolCallCard 展开日志（`test 1 passed`）、approve 事件；AgentPlanCard toggle/add/remove；TokenMeter openTray、ApprovalCard approve（`approvalStatus` → `approved`）、ContextTray toggle/remove/compact/prune 全部触发对应 notify。
- `tests/package-check`：`pkg-genui` 更新为 `59,8,destructive,true,function,registry,59,ext`（验证 `toneRegistry` 59 组件与扩展适配器可从 `nsh-tone/genui` 加载）；`tests/package.test.ts` 4/4 断言 `registry-extended.tsx` 等文件存在。`node scripts/tone.mjs audit`：479 文件 0 MUST / 0 SHOULD（扩展适配器中的 11px 字号、低透明度、颜色字面量已在提交前修正为 12pt/≥45% 透明度/主题 token）；audit-cli 7/7、look-guard 3/3；全量 `node scripts/run-tests.ts`：**ALL PASS 21/21**（node tests 10 文件 + 10 个 NSH 应用）。

### 第 3 步（NSH 渲染器核心）

- `tests/genui-check`（新建 NSH 应用，`nsh check` 通过、`nsh test` **5/5** 通过）：真实 `ToneSpecRenderer` + `toneCoreRegistry` 挂载 26 核心组件展示与交互：
  - 初始渲染：Heading/Card/Text/Badge/Button/Label/Input/Textarea/Select/SegmentedControl/Switch/Checkbox/Slider/Progress/Meter/Alert/Callout/Banner/Collapsible/Badge/Kbd/Avatar/Separator/Tabs/Accordion/Breadcrumb 与 `$repeat` 三行 `Item One #0` 等文本齐备；Tabs slot 只显示当前面板；`/open=false` 同时折叠 Collapsible 与 Callout；无 violations/actions。
  - 绑定与表单门禁：在 Input 输入 `bad` 后 Submit → 运行时 `FORM_VALIDATION_FAILED`、ToneInput 显示内置「Please enter a valid email address.」错误、handler 未执行；补全 `@example.com` 后错误消失、Submit 送出 `submit:profile:bad@example.com`；Notify 模板解析 `notify:hello bad@example.com`；Clearable Input 清除 state；内置 `toggleState` 更新绑定 Switch；SegmentedControl 更新 state。
  - 审批门禁：Delete 在 `onApprovalRequired` 返回 false 时记录 `APPROVAL_REJECTED` 且 handler 不执行；切换 Approve 后重试执行 `delete:deployment:dep-1`。
  - 交互事件：Tabs 切换 slot 面板与 `/tab`；Accordion 单开切换 `/openSections`；Collapsible 触发按钮打开 `/open` 同时展开 Callout 正文并再次关闭；Alert/Banner dismiss 触发 `notify` 动作；Breadcrumb 点击 Projects 触发 `navigate:/projects`。
  - 流式与反应式 spec：通过 `onRuntimeReady` 拿到的 runtime 执行两条 RFC 6902 `applyPatch`（新增元素 + 追加到 `page.children`）使「Streamed note」出现在树中；`spec` prop 由响应式 signal 切换后标题变为「Updated heading」。
- `tests/package-check`（NSH 应用）：`nsh check` 通过、`nsh test` 1/1 通过（`pkg-genui` 更新为 `59,8,destructive,true,function,registry`，验证 `ToneSpecRenderer` 与 `toneCoreRegistry` 从 `nsh-tone/genui` 导出）；`tests/package.test.ts` 4/4（断言 `registry.tsx`/`renderer.tsx` 文件与入口导出）。
- `node scripts/tone.mjs audit`：478 文件 0 MUST / 0 SHOULD；look-guard 3/3；`audit-cli` 7/7；全量 `node scripts/run-tests.ts`：**ALL PASS 21/21**（新增 `tests/genui-check` 为第 10 个 NSH 应用，10 个 node test 文件合并为 1 步 + 10 个应用 × 2 步）。GenUI node 测试 `tests/genui-core.test.ts` 10/10、`tests/genui-catalog.test.ts` 6/6 通过。

### 第 2 步（catalog）

- `node --test tests/genui-catalog.test.ts`：**6/6** 通过。覆盖：59 组件 / 26 核心 / 33 扩展 / 8 动作 / 7 rules / 8 组分组；本地 schema builder（primitives、链式约束、`trim`、`extend`、JSON Schema 输出、错误 issues）；`validateProps`（合法/未知组件/缺失必填/未知 key/枚举/类型/禁用 prop/内联 handler/不安全 URL/动态拒绝与允许/动态未知 key/嵌套 `Tabs` items 动态字段）；`validateActionParams`（合法、缺失参数、非法 statePath、未知动作、禁用参数、destructive/表单动作）；`validateSpec`（复杂真实 spec 含 `$template`/`$bindState`/`$fn`/`visible`/`validate`/`repeat`/`watch`；错误 spec 覆盖禁用 prop、缺失子元素、未知组件、未知动作、错误 prop 类型、未知函数、空 root、循环、`__proto__` state）；`toJsonSchema` / `toA2UICatalog`（自定义 ID 与 26 组件核心 catalog、bindable `anyOf`、events、`$defs.Component` oneOf）；`prompt`（compact ≤ 10k、≤ 0.35 verbose、verbose 全部章节与示例、`includeComponents`/`includeGroups`/并集过滤/`customRules`/chat 模式）；`extend`（add/override/remove、新增函数与 validateSpec、移除自定义函数、`replaceRules`、不改基 catalog、禁止键与未知覆盖抛错）；与 `createToneRendererRuntime` 集成（真实 Card/Input/Button/Form、`$bindState`、表单门禁、`notify`/`submitForm` 动作及非法参数拦截）。
- `node --test tests/package.test.ts tests/genui-core.test.ts`：package 4/4、genui-core 10/10；`tests/package-check`：`nsh check` 通过、`nsh test` 1/1 通过（新增 `pkg-genui` 断言运行 `toneCatalog`：`59,8,destructive,true`）。
- `node scripts/tone.mjs audit`：476 文件 0 MUST / 0 SHOULD。`packages/tone/src/genui/catalog.ts` 的 `prompt()` 是 LLM 提示词生成 API（非 `window.prompt`），其守卫文本故意点名 `dangerouslySetInnerHTML` 等禁用键 → 加入 `ENGINE_FILES` 并让 TONE-019 与 TONE-010 对引擎文件跳过；audit-cli 7/7、look-guard 3/3 通过。全量 `node scripts/run-tests.ts`：**ALL PASS 19/19**（10 个 node test 文件合并为 1 步 + 9 个 NSH 应用各 2 步 `nsh check`/`nsh test`）。

### 第 1 步（core runtime）

- `node --test tests/genui-core.test.ts`：**10/10** 通过。覆盖：常量/风险映射/守卫/sanitize；指针与 RFC 6902 补丁/校验/解析；动态表达式、模板、条件与可见性（含深度上限）；18 个内置函数、自定义 registry（extend/remove）、安全字段与原型键拦截、参数个数检查；字段规则、线性邮箱、URL 白名单（含控制字符绕过）、禁用 prop 递归扫描、`validateForm`、`validateToneSpecDocument`；事件总线统计/环形历史/用量/token 估算；流式解析（1/2/3/7/19 字符与 CRLF 分块收敛、pretty JSON、补丁数组、混合 Markdown 围栏、单行错误隔离、未闭合围栏、增量 applyPatch/reset/subscribe、字节流多字节 UTF-8 + 遥测）；自愈修复流（有效透传零修复、围栏内补丁注入位置、提示词、无围栏修复）；渲染运行时（repeat 冻结闭包/模板/可见性、流式单调、空根/缺失子节点、快照缓存与订阅；表单门禁/实时清错/绑定、slot、串行动作队列、审批拒绝/通过/未配置、未知动作；dirtyPaths 精确/父子/同前缀保护与重置、嵌套 repeat watcher、节点预算、禁用 prop/循环/未知组件、内置 toggleState 与外部状态同步）。
- `node scripts/tone.mjs audit`：473 文件 0 MUST / 0 SHOULD（`packages/tone/src/genui/core/types.ts` 因 `FORBIDDEN_PROP_KEYS` 安全白名单列出 `dangerouslySetInnerHTML`/`innerHTML` 等键名，加入审计 `ENGINE_FILES` 豁免，TONE-010 对其跳过；audit-cli 7/7、look-guard 3/3 通过）。

## 与 Tone 的差异（core + catalog 阶段）

- **零 Zod / 零 React**：上游 `core/` 已与 Zod/React 解耦；catalog 的上游 Zod 4 定义改由 `schema.ts` 手写 builder 承载，`catalog-extended.ts` 仅改 import；`defineToneCatalog` / `toA2UICatalog` / `toJsonSchema` / `prompt` / `extend` 为本地 TS 实现并保持与上游 API/语义一致（包括 prompt 过滤并集、A2UI 1.0 结构）。上游 `catalog-extended.ts` 的组件定义与 `catalog.ts` 的组件/动作/rules 声明逐字沿用，避免语义漂移。
- **A2UI 适配器**：`a2ui/` 3 文件逐文件移植（2,603 行），零源码改动；测试从 vitest 移植到 `node:test` + `tests/helpers/expect.ts`。
- **AG-UI 适配器**：`ag-ui/` 3 文件逐文件移植（1,490 行），零源码改动；测试取上游 `openui-agui.test.ts` Layer 3（6 测试）移植到 `node:test` + 共享 helper。
- **渠道编译器**：`channels/` 11 个文件逐文件移植（10,172 行），唯一源码改动是 `email.ts` 调色板 import 指向包内生成的 `src/generated/email-palettes.ts`（值来自 `theme/schema/palettes.ts`，与上游 tokens schema 一致）；测试从 vitest 改为 `node:test`，协议载荷/交互语义不变。
- **prompt 体积**：上游 compact prompt 未做 10k 约束；本地实现将组件与动作压行并缩短 `whenToUse`/`avoidWhen`，核心 catalog compact 9,725 字符（verbose 28,179，ratio 0.345），仍保留 7 条 rules 与全部动作风险提示。
- **v1.3.0 元数据**：catalog 版本沿用上游 `1.3.0` 与 `Tone UI Generative Catalog` 名称（`docs/decisions.md` 的占位命名 P-001 不影响 catalog 版本字段）。
- **OpenUI 适配器**：`openui/` 4 文件移植（6,128 行）并将上游 Zod 4 schema 构造替换为本地零 Zod `schema.ts`（见第 5c 步）；测试取上游 Layer 1 + Layer 2 并增 NSH `$ref` 适配验证。
- **未移植部分**（范围外）：`chat.tsx` / `devtools` / `webmcp` 未纳入 W-14 PLAN 范围，留待后续按需评估；NSH 版本已以 `renderer.tsx` + `registry.tsx` + `registry-extended.tsx` 替代 React 渲染器（59 组件全部映射），并保留/适配 8 渠道与 A2UI/AG-UI/OpenUI 纯变换模块。图表/Chat 渲染等轻量 NSH 组合待独立组件（charts 包 / AI 原语）落地后可替换为完整实现。

## W-14 收尾状态

- 全部计划步骤（core runtime、Tone catalog、NSH 渲染器与 59 组件注册表、8 渠道编译器、A2UI / AG-UI / OpenUI 适配）已完成，workstream 置 `done`。
- 后续未决（不在 W-14 计划范围）：`chat.tsx` / `devtools` / `webmcp` 视产品需要评估；文档站 GenUI 页面由 W-12 承接。
