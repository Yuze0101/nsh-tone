# GenUI 引擎（W-14）— `nsh-tone/genui`

Tone 的 `@tone-ui/json-render`（52.4k 行，MIT）在 NSH Tone 中作为独立纯 TS 层移植：spec → 校验 → 运行时 → 渲染/渠道。W-14 分步推进，本文件记录每一步的范围与证据；每完成一步更新本页与 `STATUS.md`。

- **当前进度**：第 1 步 **core runtime**（`packages/tone/src/genui/core/`，9 文件 6,559 行）与第 2 步 **Tone catalog**（`schema.ts` 499 + `catalog-extended.ts` 1,192 + `catalog.ts` 1,846 = 3,537 行）已完成，`nsh-tone/genui` 现共 72 个导出，零 React / 零 Zod。
- **待办**：NSH 渲染器与 59 组件映射、8 个 IM/Email 渠道编译器、A2UI / AG-UI / OpenUI 适配（以及按需的 chat / devtools / WebMCP 桥）。

## 入口与导出

`nsh-tone/genui`（`packages/tone/src/genui/index.ts`）重导出 `./core/index.ts`（60 导出）、`./catalog.ts` 与 `./schema.ts`（12 导出），合计 72 个导出。catalog 层模块：

| 模块 | 文件 | 内容 |
|---|---|---|
| 零依赖 schema builder | `schema.ts` | 499 行手写校验/JSON Schema 生成器替代 Zod 4：`Schema`（`string` / `number` / `boolean` / `null` / `literal` / `enum` / `object` / `array` / `tuple` / `record` / `union` / `unknown`；链式 `.optional()`/`.nullable()`/`.describe()`/`.min()`/`.max()`/`.int()`/`.positive()`/`.startsWith()`/`.trim()`/`.strict()`/`.union()`/`.extend()`；`safeParse` 返回 `{success,data}` 或 `{success:false,error:{issues:[{path,message}]}}`）；`schemaToJsonSchema`、`z` 门面、`schemaShape`/`schemaKindOf`/`schemaIsOptional` 与类型 `ZodType`/`ZodObject`/`ZodRawShape`/`infer` 等 |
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

## 安全模型（与上游一致）

- 模型输出仅为 JSON spec；**不执行 eval/Function/模型提供的正则**：表达式只有白名单内的 `$state`/`$bindState`/`$event`/`$template`/`$cond`/`$item`/`$index`/`$fn`，`$fn` 只允许注册表白名单函数。
- 原型污染防护：克隆/解析/补丁/表达式解析/绑定路径读写全程过滤 `__proto__`、`constructor`、`prototype`；`sanitizePlainValue` 有深度上限；`readSafeField` 只读自有属性。
- 属性/动作白名单：禁用 HTML 注入 prop（`dangerouslySetInnerHTML` 等）、内联 `on*` 处理函数、不安全 URL；动作必须由 catalog 声明并校验参数；`destructive` 动作需要显式人工审批。
- 资源上限：spec 深度 32、渲染节点 500、watch 级联 10、数组长度 10,000、流缓冲上限 2 MiB。

## 验证

### 第 2 步（catalog）

- `node --test tests/genui-catalog.test.ts`：**6/6** 通过。覆盖：59 组件 / 26 核心 / 33 扩展 / 8 动作 / 7 rules / 8 组分组；本地 schema builder（primitives、链式约束、`trim`、`extend`、JSON Schema 输出、错误 issues）；`validateProps`（合法/未知组件/缺失必填/未知 key/枚举/类型/禁用 prop/内联 handler/不安全 URL/动态拒绝与允许/动态未知 key/嵌套 `Tabs` items 动态字段）；`validateActionParams`（合法、缺失参数、非法 statePath、未知动作、禁用参数、destructive/表单动作）；`validateSpec`（复杂真实 spec 含 `$template`/`$bindState`/`$fn`/`visible`/`validate`/`repeat`/`watch`；错误 spec 覆盖禁用 prop、缺失子元素、未知组件、未知动作、错误 prop 类型、未知函数、空 root、循环、`__proto__` state）；`toJsonSchema` / `toA2UICatalog`（自定义 ID 与 26 组件核心 catalog、bindable `anyOf`、events、`$defs.Component` oneOf）；`prompt`（compact ≤ 10k、≤ 0.35 verbose、verbose 全部章节与示例、`includeComponents`/`includeGroups`/并集过滤/`customRules`/chat 模式）；`extend`（add/override/remove、新增函数与 validateSpec、移除自定义函数、`replaceRules`、不改基 catalog、禁止键与未知覆盖抛错）；与 `createToneRendererRuntime` 集成（真实 Card/Input/Button/Form、`$bindState`、表单门禁、`notify`/`submitForm` 动作及非法参数拦截）。
- `node --test tests/package.test.ts tests/genui-core.test.ts`：package 4/4、genui-core 10/10；`tests/package-check`：`nsh check` 通过、`nsh test` 1/1 通过（新增 `pkg-genui` 断言运行 `toneCatalog`：`59,8,destructive,true`）。
- `node scripts/tone.mjs audit`：476 文件 0 MUST / 0 SHOULD。`packages/tone/src/genui/catalog.ts` 的 `prompt()` 是 LLM 提示词生成 API（非 `window.prompt`），其守卫文本故意点名 `dangerouslySetInnerHTML` 等禁用键 → 加入 `ENGINE_FILES` 并让 TONE-019 与 TONE-010 对引擎文件跳过；audit-cli 7/7、look-guard 3/3 通过。全量 `node scripts/run-tests.ts`：**ALL PASS 19/19**（10 个 node test 文件合并为 1 步 + 9 个 NSH 应用各 2 步 `nsh check`/`nsh test`）。

### 第 1 步（core runtime）

- `node --test tests/genui-core.test.ts`：**10/10** 通过。覆盖：常量/风险映射/守卫/sanitize；指针与 RFC 6902 补丁/校验/解析；动态表达式、模板、条件与可见性（含深度上限）；18 个内置函数、自定义 registry（extend/remove）、安全字段与原型键拦截、参数个数检查；字段规则、线性邮箱、URL 白名单（含控制字符绕过）、禁用 prop 递归扫描、`validateForm`、`validateToneSpecDocument`；事件总线统计/环形历史/用量/token 估算；流式解析（1/2/3/7/19 字符与 CRLF 分块收敛、pretty JSON、补丁数组、混合 Markdown 围栏、单行错误隔离、未闭合围栏、增量 applyPatch/reset/subscribe、字节流多字节 UTF-8 + 遥测）；自愈修复流（有效透传零修复、围栏内补丁注入位置、提示词、无围栏修复）；渲染运行时（repeat 冻结闭包/模板/可见性、流式单调、空根/缺失子节点、快照缓存与订阅；表单门禁/实时清错/绑定、slot、串行动作队列、审批拒绝/通过/未配置、未知动作；dirtyPaths 精确/父子/同前缀保护与重置、嵌套 repeat watcher、节点预算、禁用 prop/循环/未知组件、内置 toggleState 与外部状态同步）。
- `node scripts/tone.mjs audit`：473 文件 0 MUST / 0 SHOULD（`packages/tone/src/genui/core/types.ts` 因 `FORBIDDEN_PROP_KEYS` 安全白名单列出 `dangerouslySetInnerHTML`/`innerHTML` 等键名，加入审计 `ENGINE_FILES` 豁免，TONE-010 对其跳过；audit-cli 7/7、look-guard 3/3 通过）。

## 与 Tone 的差异（core + catalog 阶段）

- **零 Zod / 零 React**：上游 `core/` 已与 Zod/React 解耦；catalog 的上游 Zod 4 定义改由 `schema.ts` 手写 builder 承载，`catalog-extended.ts` 仅改 import；`defineToneCatalog` / `toA2UICatalog` / `toJsonSchema` / `prompt` / `extend` 为本地 TS 实现并保持与上游 API/语义一致（包括 prompt 过滤并集、A2UI 1.0 结构）。上游 `catalog-extended.ts` 的组件定义与 `catalog.ts` 的组件/动作/rules 声明逐字沿用，避免语义漂移。
- **prompt 体积**：上游 compact prompt 未做 10k 约束；本地实现将组件与动作压行并缩短 `whenToUse`/`avoidWhen`，核心 catalog compact 9,725 字符（verbose 28,179，ratio 0.345），仍保留 7 条 rules 与全部动作风险提示。
- **v1.3.0 元数据**：catalog 版本沿用上游 `1.3.0` 与 `Tone UI Generative Catalog` 名称（`docs/decisions.md` 的占位命名 P-001 不影响 catalog 版本字段）。
- **未移植部分**（下一步）：React `renderer.tsx` / `registry.tsx` / `chat.tsx` / `devtools` / `webmcp`；NSH 版本改为 TSX 渲染器（NSH Tone 组件 + look/主题），并保留/适配 8 渠道与 A2UI/AG-UI/OpenUI 纯变换模块。

## 下一步（W-14 拆分）

1. **NSH 渲染器与组件注册表**：59 个 catalog 组件（26 核心 + 33 扩展）映射到 NSH Tone 组件/组合，spec → NSH 元素树 + 运行时快照/绑定/动作/审批/流式渲染，配套组件测试与 gallery demo；QuickJS 性能用 `nsh test --trace` 评估是否需下沉 Rust nshm。
2. **8 渠道编译器**：Telegram、Slack、Discord、飞书、钉钉、企业微信、Teams、Email（纯字符串/JSON 变换，附测试）。
3. **协议适配**：A2UI 1.0、AG-UI、OpenUI 兼容桥。
4. **收尾**：文档站 GenUI 页、决策记录、workstream 证据与 `done` 门禁。
