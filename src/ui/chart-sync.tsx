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
 * `activeLabel()`) instead of snapshotted values.
 */
import { context, signal, type JSX } from "nsh";
import type { ToneChartSyncState } from "../looks";

interface ChartSyncChannelEntry {
  index: number | null;
  label?: string;
}

/** Default channel used when a chart omits `syncId` (and the provider has no named channel). */
export const TONE_CHART_DEFAULT_SYNC_CHANNEL = "__tone_chart_default__";

export interface ToneChartSyncContextValue {
  channels: () => Record<string, ChartSyncChannelEntry>;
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
  const initial = (): Record<string, ChartSyncChannelEntry> => {
    const out: Record<string, ChartSyncChannelEntry> = {};
    const def = props.defaultActiveIndex;
    if (def !== undefined && def !== null) {
      out[TONE_CHART_DEFAULT_SYNC_CHANNEL] = { index: def };
    }
    return out;
  };
  const channels = signal<Record<string, ChartSyncChannelEntry>>(initial());

  const setChannelActive = (channelKey: string, index: number | null, label?: string): void => {
    const prev = channels();
    const cur = prev[channelKey];
    if (!(cur && cur.index === index && cur.label === label)) {
      channels.set({ ...prev, [channelKey]: { index, label } });
    }
    props.onActiveIndexChange?.(
      index,
      label,
      channelKey === TONE_CHART_DEFAULT_SYNC_CHANNEL ? undefined : channelKey
    );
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
  const channelKey = syncId ?? TONE_CHART_DEFAULT_SYNC_CHANNEL;
  const setActiveIndex = (index: number | null, label?: string): void => {
    ctx?.setChannelActive(channelKey, index, label);
  };
  if (!ctx) {
    return {
      activeIndex: () => null,
      activeLabel: () => undefined,
      setActiveIndex,
      isSynced: false,
    };
  }
  return {
    activeIndex: (): number | null => {
      const controlled = ctx.controlledIndex();
      if (controlled !== undefined) return controlled;
      return ctx.channels()[channelKey]?.index ?? null;
    },
    activeLabel: (): string | undefined => ctx.channels()[channelKey]?.label,
    setActiveIndex,
    isSynced: true,
  };
}
