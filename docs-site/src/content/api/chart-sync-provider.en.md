---
title: Chart Sync Provider
description: "ToneChartSyncProvider — Tone UI's multi-chart crosshair linking pattern adapted to NSH: a render-invisible provider that owns a reactive map of named channels (`syncId` → `{ index, label }`) shared by descendant charts (ToneLineAreaChart, ToneBarChart, ToneComboChart) and hook consumers, so hovering, keyboard stepping or clicking one point moves the crosshair, tooltip and live readout on every linked chart; uncontrolled state is seeded with `defaultActiveIndex` on the default channel (`__tone_chart_default__`), a controlled `activeIndex` (anything other than `undefined`, including `null`) overrides channel indices while `activeLabel` still comes from the stored channel entry, immutable channel updates skip unchanged `(index, label)` writes, each named channel is isolated, and `onActiveIndexChange(index, label, syncId)` reports the originating channel (`undefined` for the default channel); `useToneChartSync(syncId?)` returns reactive accessors `activeIndex()`, `activeLabel()`, `setActiveIndex(index, label?)` and `isSynced`, degrading to a local no-op outside a provider."
order: 130
group: core
---

# Chart Sync Provider

`ToneChartSyncProvider` is Tone's **multi-chart linking pattern**: wrap several charts that pass the same `syncId` and their crosshairs, tooltips, active highlights and live regions follow one shared channel. The provider renders no UI of its own — it only supplies context; the chart components (`ToneLineAreaChart`, `ToneBarChart`, `ToneComboChart`) call `useToneChartSync(syncId)` and write their hover/keyboard/click index into the channel, so a click or hover on one chart drives every linked chart. The Tone demo composes two synced chart cards (Sync Throughput RPS line/area + P95 Latency bars, sharing labels 09:00–15:00 and `syncId="sync"`) plus a readout that uses the hook.

`looks/chart-sync.ts` holds the channel bookkeeping as pure helpers and constants; `ui/chart-sync.tsx` owns the NSH `context`, the provider component and the hook. Exported from `nsh-tone`, `nsh-tone/charts`, and the looks/ui barrels.

## Channel model

- **Channel key** (`chartSyncChannelKey`): `syncId ?? "__tone_chart_default__"`; `undefined`/`null` map to the default channel `TONE_CHART_DEFAULT_SYNC_CHANNEL` (alias `CHART_SYNC_DEFAULT_CHANNEL`), while any string — including `""` — is a named channel.
- **Initial map** (`chartSyncInitialChannels`): a number `defaultActiveIndex` seeds `{ [defaultChannel]: { index } }` on the default channel (0 is a valid seed); `undefined`/`null` start empty.
- **Entry** (`ChartSyncChannelEntry`): `{ index: number | null, label?: string }`. Unchanged writes (`chartSyncChannelUnchanged`: same `index` and same `label`, including both `undefined`) return the previous map reference (`updateChartSyncChannel`), so no reactive update fires; changed writes return a new map with the channel replaced.
- **Active index** (`resolveChartSyncActiveIndex`): a controlled `activeIndex` that is not `undefined` (including `null`) overrides every channel's stored index; otherwise the channel's stored index is used (`null` when absent).
- **Active label** (`resolveChartSyncActiveLabel`): always the stored channel entry's `label` (Tone semantics: a controlled index does not synthesize a label; a chart that writes `setActiveIndex(index, label)` does store one on its channel).
- **Callback syncId** (`chartSyncCallbackSyncId`): `undefined` for the default channel, otherwise the channel key — exactly what `onActiveIndexChange(index, label, syncId)` reports.
- **Isolation**: named channels are independent entries in one provider; writing channel `"a"` never changes `"b"`, the default channel, or a chart with `syncId="sync"`.
- **Outside a provider**: `useToneChartSync` returns `{ activeIndex: () => null, activeLabel: () => undefined, setActiveIndex: no-op, isSynced: false }`; charts then keep their own local hover index.

## Provider and hook

`ToneChartSyncProvider` creates an NSH signal holding the channel map and provides `{ channels, controlledIndex, setChannelActive }` through `ToneChartSyncContext`. `setChannelActive(channelKey, index, label?)` applies `updateChartSyncChannel` (writing only when changed) and then always calls `props.onActiveIndexChange?.(index, label, chartSyncCallbackSyncId(channelKey))`.

`useToneChartSync(syncId?)` resolves the channel key, builds a `setActiveIndex(index, label?)` bound to the provider's `setChannelActive`, and returns `ToneChartSyncState` accessors via `chartSyncStateFrom(controlledIndex, channels, channelKey, setActiveIndex, isSynced)`:

| Accessor | Meaning |
|---|---|
| `activeIndex()` | Controlled index when defined, else the channel entry's index, else `null` |
| `activeLabel()` | The channel entry's label, else `undefined` |
| `setActiveIndex(index, label?)` | Writes the channel entry and fires the provider callback; no-op outside a provider |
| `isSynced` | `true` inside a provider, `false` outside |

Charts only take part in sync when they pass a `syncId` inside a provider (`Boolean(syncId && sync.isSynced)`); the default channel exists for hook consumers and for charts whose `syncId` resolves to it. Keyboard stepping, pointer click/hover and focus-driven hover on synced charts all funnel through the same channel write, so linked charts show the same tooltip label and values and expose `accessibilityState.selected` while a synced index is active.

## NSH reactivity and deviations

- Tone stores channels in `React.useState` and returns snapshotted `activeIndex`/`activeLabel` values; NSH components render once, so `useToneChartSync` returns **reactive accessors** (`activeIndex()`, `activeLabel()`) read inside JSX expressions to update every linked chart.
- The provider is render-invisible in both Tone and NSH; the gallery demo composes the two chart panels with theme tokens (`surface-card`, `tone-border`, 22pt xl radius, 16pt padding, 14pt/600 ink titles) rather than shipping a styled wrapper.
- No `ToneChartSyncProvider` DOM attributes (`data-tone-*`, HTML pass-through) apply; the provider is an NSH context provider only.
- Tremor-style external store APIs do not apply; Tone's `defaultActiveIndex`/`activeIndex`/`onActiveIndexChange` contract is kept verbatim.

## API — `ToneChartSyncProvider`

| Prop | Type | Notes |
|---|---|---|
| `children` | `JSX.Element \| JSX.Element[]` | Charts and hook consumers; charts sharing a `syncId` are linked |
| `defaultActiveIndex` | `number \| null` | Seeds the default channel when a number (uncontrolled); `null`/omitted start empty |
| `activeIndex` | `number \| null` | Controlled active index; when not `undefined` (including `null`) it overrides channel entries |
| `onActiveIndexChange` | `(index: number \| null, label?: string, syncId?: string) => void` | Fires on every `setActiveIndex` (changed or not), with `syncId` `undefined` for the default channel |

## API — `useToneChartSync(syncId?)`

Returns `ToneChartSyncState`: `activeIndex: () => number | null`, `activeLabel: () => string | undefined`, `setActiveIndex: (index: number | null, label?: string) => void`, `isSynced: boolean`.

## Look exports and pure helpers

`packages/tone/src/looks/chart-sync.ts` (also exported from `nsh-tone/charts`, and `ui/chart-sync.tsx` re-exports the constant and channel types):

- Types: `ChartSyncChannelEntry`, `ChartSyncChannelMap`; state type `ToneChartSyncState` lives in `looks/chart.ts` with the shared chart foundation.
- Constants: `TONE_CHART_DEFAULT_SYNC_CHANNEL = "__tone_chart_default__"`, `CHART_SYNC_DEFAULT_CHANNEL` (alias of the same value).
- Pure functions: `chartSyncChannelKey`, `chartSyncInitialChannels`, `chartSyncChannelEntry`, `chartSyncChannelUnchanged`, `updateChartSyncChannel`, `resolveChartSyncChannelIndex`, `resolveChartSyncChannelLabel`, `resolveChartSyncActiveIndex`, `resolveChartSyncActiveLabel`, `chartSyncCallbackSyncId`, `chartSyncStateFrom`.
- `packages/tone/src/ui/chart-sync.tsx`: `ToneChartSyncContext`, `ToneChartSyncContextValue`, `ToneChartSyncProviderProps`, `ToneChartSyncProvider(props)`, `useToneChartSync(syncId?)`.
