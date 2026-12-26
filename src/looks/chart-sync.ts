/**
 * Chart sync look: shared channel bookkeeping for `ToneChartSyncProvider`
 * and `useToneChartSync` (Tone's multi-chart crosshair linking pattern).
 *
 * The provider itself renders no UI; it owns a reactive map of named
 * channels (`syncId` → `{ index, label }`). Charts sharing a `syncId` read
 * and write the same entry so hovering, keyboard stepping or clicking one
 * point moves the crosshair and tooltip on every linked chart. Channel
 * entries are immutable updates: an unchanged `(index, label)` pair returns
 * the previous map so no reactive re-render fires. A controlled `activeIndex`
 * (anything other than `undefined`, including `null`) overrides every
 * channel's stored index, while the provider callback still reports the
 * originating `syncId` (or `undefined` for the default channel).
 */
import type { ToneChartSyncState } from "./chart";

/** Default channel key for charts/hooks that omit `syncId`. */
export const TONE_CHART_DEFAULT_SYNC_CHANNEL = "__tone_chart_default__";

/** Alias kept for lookup helpers (same value as `TONE_CHART_DEFAULT_SYNC_CHANNEL`). */
export const CHART_SYNC_DEFAULT_CHANNEL = TONE_CHART_DEFAULT_SYNC_CHANNEL;

/** One channel's active point. */
export interface ChartSyncChannelEntry {
  /** Active data index, or `null` when nothing is hovered. */
  index: number | null;
  /** X-axis label of the active point, when known. */
  label?: string;
}

/** Immutable map of channel key → active entry. */
export type ChartSyncChannelMap = Record<string, ChartSyncChannelEntry>;

/** Resolves the channel key for a chart or hook `syncId` (`undefined`/`null` → default channel). */
export function chartSyncChannelKey(syncId?: string | null): string {
  return syncId ?? TONE_CHART_DEFAULT_SYNC_CHANNEL;
}

/** Initial channel map: seeds the default channel when `defaultActiveIndex` is a number. */
export function chartSyncInitialChannels(defaultActiveIndex?: number | null): ChartSyncChannelMap {
  if (defaultActiveIndex === undefined || defaultActiveIndex === null) return {};
  return { [TONE_CHART_DEFAULT_SYNC_CHANNEL]: { index: defaultActiveIndex } };
}

/** Reads one channel entry (or `undefined`). */
export function chartSyncChannelEntry(
  channels: ChartSyncChannelMap,
  channelKey: string
): ChartSyncChannelEntry | undefined {
  return channels[channelKey];
}

/** `true` when writing `(index, label)` to a channel would not change it. */
export function chartSyncChannelUnchanged(
  current: ChartSyncChannelEntry | undefined,
  index: number | null,
  label?: string
): boolean {
  return !!current && current.index === index && current.label === label;
}

/** Returns `previous` unchanged when equal, otherwise a new map with the channel replaced. */
export function updateChartSyncChannel(
  previous: ChartSyncChannelMap,
  channelKey: string,
  index: number | null,
  label?: string
): ChartSyncChannelMap {
  if (chartSyncChannelUnchanged(previous[channelKey], index, label)) return previous;
  return { ...previous, [channelKey]: { index, label } };
}

/** Stored index of a channel (`null` when absent). */
export function resolveChartSyncChannelIndex(
  channels: ChartSyncChannelMap,
  channelKey: string
): number | null {
  return channels[channelKey]?.index ?? null;
}

/** Stored label of a channel. */
export function resolveChartSyncChannelLabel(
  channels: ChartSyncChannelMap,
  channelKey: string
): string | undefined {
  return channels[channelKey]?.label;
}

/**
 * Effective active index: a controlled index (`!== undefined`, including
 * `null`) wins over the stored channel entry; otherwise the channel's index
 * (`null` when nothing is active).
 */
export function resolveChartSyncActiveIndex(
  controlledIndex: number | null | undefined,
  channels: ChartSyncChannelMap,
  channelKey: string
): number | null {
  if (controlledIndex !== undefined) return controlledIndex;
  return resolveChartSyncChannelIndex(channels, channelKey);
}

/** Effective active label: the stored channel label for `channelKey`. */
export function resolveChartSyncActiveLabel(
  channels: ChartSyncChannelMap,
  channelKey: string
): string | undefined {
  return resolveChartSyncChannelLabel(channels, channelKey);
}

/** Second callback argument: `undefined` for the default channel, else the channel key. */
export function chartSyncCallbackSyncId(channelKey: string): string | undefined {
  return channelKey === TONE_CHART_DEFAULT_SYNC_CHANNEL ? undefined : channelKey;
}

/**
 * Reactive state reader exposed to charts: `useToneChartSync` builds the
 * accessors over the provider context; this pure helper produces the same
 * shape for a fixed context snapshot (useful in tests and custom hosts).
 */
export function chartSyncStateFrom(
  controlledIndex: () => number | null | undefined,
  channels: () => ChartSyncChannelMap,
  channelKey: string,
  setActiveIndex: (index: number | null, label?: string) => void,
  isSynced: boolean
): ToneChartSyncState {
  return {
    activeIndex: (): number | null =>
      resolveChartSyncActiveIndex(controlledIndex(), channels(), channelKey),
    activeLabel: (): string | undefined => resolveChartSyncActiveLabel(channels(), channelKey),
    setActiveIndex,
    isSynced,
  };
}
