---
title: 多图联动
description: ToneChartSyncProvider —— Tone UI 的多图准星联动模式适配到 NSH：一个不渲染 UI 的 Provider 维护响应式命名通道表（`syncId` → `{ index, label }`），供后代图表（ToneLineAreaChart、ToneBarChart、ToneComboChart）与 Hook 消费者共享，使悬停、键盘步进或点击任一点时所有联动图表的准星、提示与读屏读数同步移动；非受控状态由 `defaultActiveIndex` 注入默认通道（`__tone_chart_default__`），受控 `activeIndex`（任意非 `undefined` 值，含 `null`）覆盖所有通道索引而 `activeLabel` 仍取存储通道条目，不可变更新跳过未变化的 `(index, label)` 写入，各命名通道彼此隔离，`onActiveIndexChange(index, label, syncId)` 报告来源通道（默认通道为 `undefined`）；`useToneChartSync(syncId?)` 返回响应式访问器 `activeIndex()`、`activeLabel()`、`setActiveIndex(index, label?)` 与 `isSynced`，在 Provider 外退化为本地空操作。
order: 130
group: core
---

# 多图联动

`ToneChartSyncProvider` 是 Tone 的**多图联动模式**：包裹多张传入相同 `syncId` 的图表后，它们的准星、提示、活动高亮与实时区域共享同一通道。Provider 自身不渲染任何 UI，只提供上下文；图表组件（`ToneLineAreaChart`、`ToneBarChart`、`ToneComboChart`）调用 `useToneChartSync(syncId)` 把悬停/键盘/点击索引写入通道，从而在任一张图上悬停或点击都会驱动所有联动图表。Tone 演示组合两张联动图表卡片（Sync Throughput RPS 折线面积 + P95 Latency 柱状，共享 09:00–15:00 标签与 `syncId="sync"`）以及一个使用 Hook 的读数行。

`looks/chart-sync.ts` 以纯函数与常量承载通道簿记；`ui/chart-sync.tsx` 拥有 NSH `context`、Provider 组件与 Hook。导出自 `nsh-tone`、`nsh-tone/charts` 以及 looks/ui barrel。

## 通道模型

- **通道键**（`chartSyncChannelKey`）：`syncId ?? "__tone_chart_default__"`；`undefined`/`null` 映射到默认通道 `TONE_CHART_DEFAULT_SYNC_CHANNEL`（别名 `CHART_SYNC_DEFAULT_CHANNEL`），任何字符串——包括 `""`——都是命名通道。
- **初始表**（`chartSyncInitialChannels`）：数字 `defaultActiveIndex` 在默认通道注入 `{ [defaultChannel]: { index } }`（0 也是有效种子）；`undefined`/`null` 初始为空。
- **条目**（`ChartSyncChannelEntry`）：`{ index: number | null, label?: string }`。未变化的写入（`chartSyncChannelUnchanged`：`index` 与 `label` 均相同，含两者皆 `undefined`）由 `updateChartSyncChannel` 返回原表引用，不触发响应式更新；变化时返回替换该通道的新表。
- **活动索引**（`resolveChartSyncActiveIndex`）：非 `undefined` 的受控 `activeIndex`（含 `null`）覆盖所有通道存储索引；否则使用通道存储索引（缺失为 `null`）。
- **活动标签**（`resolveChartSyncActiveLabel`）：始终取存储通道条目的 `label`（Tone 语义：受控索引不会合成标签；写入过 `setActiveIndex(index, label)` 的图表会在其通道存储标签）。
- **回调 syncId**（`chartSyncCallbackSyncId`）：默认通道为 `undefined`，其余为通道键——与 `onActiveIndexChange(index, label, syncId)` 上报一致。
- **隔离**：命名通道是同一 Provider 内彼此独立的条目；写入通道 `"a"` 不会影响 `"b"`、默认通道或 `syncId="sync"` 的图表。
- **Provider 之外**：`useToneChartSync` 返回 `{ activeIndex: () => null, activeLabel: () => undefined, setActiveIndex: 空操作, isSynced: false }`；图表保持各自本地悬停索引。

## Provider 与 Hook

`ToneChartSyncProvider` 创建保存通道表的 NSH signal，并通过 `ToneChartSyncContext` 提供 `{ channels, controlledIndex, setChannelActive }`。`setChannelActive(channelKey, index, label?)` 通过 `updateChartSyncChannel` 更新（仅变化时写入），随后始终调用 `props.onActiveIndexChange?.(index, label, chartSyncCallbackSyncId(channelKey))`。

`useToneChartSync(syncId?)` 解析通道键，构造绑定到 Provider `setChannelActive` 的 `setActiveIndex(index, label?)`，并经 `chartSyncStateFrom(controlledIndex, channels, channelKey, setActiveIndex, isSynced)` 返回 `ToneChartSyncState` 访问器：

| 访问器 | 含义 |
|---|---|
| `activeIndex()` | 受控索引已定义时取受控值，否则取通道条目索引，否则 `null` |
| `activeLabel()` | 通道条目标签，否则 `undefined` |
| `setActiveIndex(index, label?)` | 写入通道条目并触发 Provider 回调；Provider 外为空操作 |
| `isSynced` | Provider 内为 `true`，外为 `false` |

图表只有在 Provider 内且传入 `syncId` 时才参与联动（`Boolean(syncId && sync.isSynced)`）；默认通道服务于 Hook 消费者以及 `syncId` 解析到默认通道的图表。联动图表上的键盘步进、指针点击/悬停与聚焦悬停都汇聚到同一通道写入，因此联动图表显示相同的提示标签与数值，并在联动索引激活时暴露 `accessibilityState.selected`。

## NSH 响应式与偏差

- Tone 用 `React.useState` 保存通道并返回快照式 `activeIndex`/`activeLabel`；NSH 组件只渲染一次，因此 `useToneChartSync` 返回**响应式访问器**（`activeIndex()`、`activeLabel()`），在 JSX 表达式中读取即可驱动所有联动图表更新。
- Provider 在 Tone 与 NSH 中都不渲染 UI；gallery 演示用主题令牌（`surface-card`、`tone-border`、22pt xl 圆角、16pt 内边距、14pt/600 墨色标题）自行组合两张图表面板，而非提供带样式的包裹组件。
- 不适用 `data-tone-*`、HTML 透传等 DOM 属性；Provider 仅作为 NSH 上下文提供者。
- 不涉及 Tremor 风格外部 store API；原样保留 Tone 的 `defaultActiveIndex`/`activeIndex`/`onActiveIndexChange` 契约。

## API —— `ToneChartSyncProvider`

| 属性 | 类型 | 说明 |
|---|---|---|
| `children` | `JSX.Element \| JSX.Element[]` | 图表与 Hook 消费者；共享 `syncId` 的图表彼此联动 |
| `defaultActiveIndex` | `number \| null` | 为数字时向默认通道注入初值（非受控）；`null`/省略则初始为空 |
| `activeIndex` | `number \| null` | 受控活动索引；非 `undefined`（含 `null`）时覆盖通道条目 |
| `onActiveIndexChange` | `(index: number \| null, label?: string, syncId?: string) => void` | 每次 `setActiveIndex`（无论是否变化）触发，默认通道的 `syncId` 为 `undefined` |

## API —— `useToneChartSync(syncId?)`

返回 `ToneChartSyncState`：`activeIndex: () => number | null`、`activeLabel: () => string | undefined`、`setActiveIndex: (index: number | null, label?: string) => void`、`isSynced: boolean`。

## Look 导出与纯函数

`packages/tone/src/looks/chart-sync.ts`（同时导出自 `nsh-tone/charts`，`ui/chart-sync.tsx` 再导出常量与通道类型）：

- 类型：`ChartSyncChannelEntry`、`ChartSyncChannelMap`；状态类型 `ToneChartSyncState` 位于 `looks/chart.ts` 共享图表基础中。
- 常量：`TONE_CHART_DEFAULT_SYNC_CHANNEL = "__tone_chart_default__"`、`CHART_SYNC_DEFAULT_CHANNEL`（同值别名）。
- 纯函数：`chartSyncChannelKey`、`chartSyncInitialChannels`、`chartSyncChannelEntry`、`chartSyncChannelUnchanged`、`updateChartSyncChannel`、`resolveChartSyncChannelIndex`、`resolveChartSyncChannelLabel`、`resolveChartSyncActiveIndex`、`resolveChartSyncActiveLabel`、`chartSyncCallbackSyncId`、`chartSyncStateFrom`。
- `packages/tone/src/ui/chart-sync.tsx`：`ToneChartSyncContext`、`ToneChartSyncContextValue`、`ToneChartSyncProviderProps`、`ToneChartSyncProvider(props)`、`useToneChartSync(syncId?)`。
