/**
 * ToneChartSyncProvider / useToneChartSync — shared crosshair channels for
 * NSH Tone charts.
 *
 * Wrap several charts (with the same `syncId`) in a provider so hovering,
 * keyboard stepping or clicking a point on one moves the crosshair and
 * tooltip on the others. Each chart updates its own channel entry; the
 * provider can be uncontrolled (`defaultActiveIndex`) or controlled
 * (`activeIndex` + `onActiveIndexChange`). NSH components render once, so
 * `useToneChartSync` returns reactive accessors (`activeIndex()`,
 * `activeLabel()`) instead of snapshotted values. Channel bookkeeping lives
 * in `looks/chart-sync.ts` as pure helpers.
 */
import { context, signal, type JSX } from "nsh";
import type { ToneChartSyncState } from "../looks/chart";
import {
  chartSyncCallbackSyncId,
  chartSyncChannelKey,
  chartSyncInitialChannels,
  chartSyncStateFrom,
  updateChartSyncChannel,
  type ChartSyncChannelEntry,
  type ChartSyncChannelMap,
} from "../looks/chart-sync";

export {
  CHART_SYNC_DEFAULT_CHANNEL,
  TONE_CHART_DEFAULT_SYNC_CHANNEL,
  type ChartSyncChannelEntry,
  type ChartSyncChannelMap,
} from "../looks/chart-sync";

export interface ToneChartSyncContextValue {
  channels: () => ChartSyncChannelMap;
  controlledIndex: () => number | null | undefined;
  setChannelActive: (channelKey: string, index: number | null, label?: string) => void;
}

/** Shared chart sync context (read by `useToneChartSync`). */
export const ToneChartSyncContext = context<ToneChartSyncContextValue | null>(null);

export interface ToneChartSyncProviderProps {
  children?: JSX.Element | JSX.Element[];
  /** Initial active index on the default channel (uncontrolled). */
  defaultActiveIndex?: number | null;
  /** Controlled active index; when set (including `null`) it overrides channel entries. */
  activeIndex?: number | null;
  /** Called whenever any chart changes its channel: `(index, label, syncId)`; `syncId` is undefined for the default channel. */
  onActiveIndexChange?: (index: number | null, label?: string, syncId?: string) => void;
}

/** Provides shared chart hover/crosshair channels to descendant charts. */
export function ToneChartSyncProvider(props: ToneChartSyncProviderProps) {
  const channels = signal<ChartSyncChannelMap>(chartSyncInitialChannels(props.defaultActiveIndex));

  const setChannelActive = (channelKey: string, index: number | null, label?: string): void => {
    const prev = channels();
    const next = updateChartSyncChannel(prev, channelKey, index, label);
    if (next !== prev) channels.set(next);
    props.onActiveIndexChange?.(index, label, chartSyncCallbackSyncId(channelKey));
  };

  const value: ToneChartSyncContextValue = {
    channels,
    controlledIndex: () => props.activeIndex,
    setChannelActive,
  };

  return <ToneChartSyncContext.Provider value={value}>{props.children}</ToneChartSyncContext.Provider>;
}

/**
 * Reads the shared chart sync state for `syncId`. Outside a provider the
 * returned state has `isSynced: false` and no-ops `setActiveIndex`, so charts
 * fall back to their own hover index.
 */
export function useToneChartSync(syncId?: string): ToneChartSyncState {
  const ctx = ToneChartSyncContext();
  const channelKey = chartSyncChannelKey(syncId);
  const setActiveIndex = (index: number | null, label?: string): void => {
    ctx?.setChannelActive(channelKey, index, label);
  };
  if (!ctx) {
    return chartSyncStateFrom(() => undefined, () => ({}), channelKey, setActiveIndex, false);
  }
  return chartSyncStateFrom(ctx.controlledIndex, ctx.channels, channelKey, setActiveIndex, true);
}
