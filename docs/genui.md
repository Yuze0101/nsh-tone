# GenUI 引擎（W-14）— `nsh-tone/genui`

Tone 的 `@tone-ui/json-render`（52.4k 行，MIT）在 NSH Tone 中作为独立纯 TS 层移植：spec → 校验 → 运行时 → 渲染/渠道。W-14 分步推进，本文件记录每一步的范围与证据；每完成一步更新本页与 `STATUS.md`。

- **当前进度**：第 1 步完成 —— **core runtime 移植**（`packages/tone/src/genui/core/`，9 文件 6,559 行，零 React / 零 Zod）。
- **待办**：catalog（组件/动作/函数白名单 + 校验器）、NSH 渲染器与 59 组件映射、8 个 IM/Email 渠道编译器、A2UI / AG-UI / OpenUI 适配（以及按需的 chat / devtools / WebMCP 桥）。

## 入口与导出

`nsh-tone/genui`（`packages/tone/src/genui/index.ts`）当前重导出 `./core/index.ts`（60 个导出）：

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

## 本轮验证（第 1 步）

- `node --test tests/genui-core.test.ts`：**10/10** 通过。覆盖：常量/风险映射/守卫/sanitize；指针与 RFC 6902 补丁/校验/解析；动态表达式、模板、条件与可见性（含深度上限）；18 个内置函数、自定义 registry（extend/remove）、安全字段与原型键拦截、参数个数检查；字段规则、线性邮箱、URL 白名单（含控制字符绕过）、禁用 prop 递归扫描、`validateForm`、`validateToneSpecDocument`；事件总线统计/环形历史/用量/token 估算；流式解析（1/2/3/7/19 字符与 CRLF 分块收敛、pretty JSON、补丁数组、混合 Markdown 围栏、单行错误隔离、未闭合围栏、增量 applyPatch/reset/subscribe、字节流多字节 UTF-8 + 遥测）；自愈修复流（有效透传零修复、围栏内补丁注入位置、提示词、无围栏修复）；渲染运行时（repeat 冻结闭包/模板/可见性、流式单调、空根/缺失子节点、快照缓存与订阅；表单门禁/实时清错/绑定、slot、串行动作队列、审批拒绝/通过/未配置、未知动作；dirtyPaths 精确/父子/同前缀保护与重置、嵌套 repeat watcher、节点预算、禁用 prop/循环/未知组件、内置 toggleState 与外部状态同步）。
- `node --test tests/package.test.ts`：4/4 通过（genui 入口不再为空，断言 `export * from "./core/index.ts"` 与 8 个核心文件存在）。
- `tests/package-check`（NSH 应用）：`nsh check` 通过、`nsh test` 1/1 通过（导入 `nsh-tone/genui` 并验证 `createToneStreamParser` 为 function 且导出数 > 50）。
- `node scripts/tone.mjs audit`：473 文件 0 MUST / 0 SHOULD（`packages/tone/src/genui/core/types.ts` 因 `FORBIDDEN_PROP_KEYS` 安全白名单列出 `dangerouslySetInnerHTML`/`innerHTML` 等键名，加入审计 `ENGINE_FILES` 豁免，TONE-010 对其跳过；测试 `tests/audit-cli.test.ts` 17/17 通过）；全量 `node scripts/run-tests.ts`：**ALL PASS 19/19**（含 node tests 9 文件、gallery、components、各 `*-check`）。

## 与 Tone 的差异（core 阶段）

- **零 Zod**：上游 `core/` 本身已与 Zod/React 解耦（`ToneCatalogLike` 接口），本移植直接保留纯 TS 核心；catalog 阶段将以手写 TS schema/验证器实现 `ToneCatalogLike`，不引入 zod/React 依赖。
- **模块路径**：文件保持上游 `.ts` 相对导入，Node 26 类型剥离可直接运行 `node --test`，NSH 编译器/类型检查（`nsh check`）同样接受。
- **未移植部分**（下一步）：`catalog.ts` / `catalog-extended.ts`（59 组件 zod schema + 默认 catalog + `defineToneCatalog` + prompt 编译器）、React `renderer.tsx` / `registry.tsx` / `chat.tsx` / `devtools` / `webmcp`；NSH 版本改为 TSX 渲染器（NSH Tone 组件 + look/主题），并保留/适配 8 渠道与 A2UI/AG-UI/OpenUI 纯变换模块。
- **API 兼容**：core 导出名、语义、错误码与限制与上游一致；新增的 NSH 部分将在后续步骤追加，不影响已导出的 core API。

## 下一步（W-14 拆分）

1. **Catalog + NSH 渲染器**：59 组件（或按实际 Tone 清单）声明式 schema/白名单、动作/函数表、`defineToneCatalog` 风格扩展、spec → NSH Tone 组件树渲染与测试/demo；QuickJS 性能用 `nsh test --trace` 评估是否需下沉 Rust nshm。
2. **8 渠道编译器**：Telegram、Slack、Discord、飞书、钉钉、企业微信、Teams、Email（纯字符串/JSON 变换，附测试）。
3. **协议适配**：A2UI 1.0、AG-UI、OpenUI 兼容桥。
4. **收尾**：文档站 GenUI 页、决策记录、workstream 证据与 `done` 门禁。
