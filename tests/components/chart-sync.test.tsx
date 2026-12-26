import { expect, open, test } from "nsh/test";
import {
  CHART_SYNC_DEFAULT_CHANNEL,
  TONE_CHART_DEFAULT_SYNC_CHANNEL,
  chartSyncCallbackSyncId,
  chartSyncChannelEntry,
  chartSyncChannelKey,
  chartSyncChannelUnchanged,
  chartSyncInitialChannels,
  chartSyncStateFrom,
  resolveChartSyncActiveIndex,
  resolveChartSyncActiveLabel,
  resolveChartSyncChannelIndex,
  resolveChartSyncChannelLabel,
  updateChartSyncChannel,
  type ChartSyncChannelMap,
} from "nsh-tone";

test("chart sync foundation: channel keys, initial map, immutable updates and active resolution", () => {
  // Constants and channel keys.
  expect(TONE_CHART_DEFAULT_SYNC_CHANNEL).toBe("__tone_chart_default__");
  expect(CHART_SYNC_DEFAULT_CHANNEL).toBe(TONE_CHART_DEFAULT_SYNC_CHANNEL);
  expect(chartSyncChannelKey()).toBe(TONE_CHART_DEFAULT_SYNC_CHANNEL);
  expect(chartSyncChannelKey(undefined)).toBe(TONE_CHART_DEFAULT_SYNC_CHANNEL);
  expect(chartSyncChannelKey(null)).toBe(TONE_CHART_DEFAULT_SYNC_CHANNEL);
  expect(chartSyncChannelKey("sync")).toBe("sync");
  expect(chartSyncChannelKey("")).toBe("");

  // Initial channels seed only the default channel, and accept 0.
  expect(chartSyncInitialChannels()).toEqual({});
  expect(chartSyncInitialChannels(null)).toEqual({});
  expect(chartSyncInitialChannels(2)).toEqual({
    [TONE_CHART_DEFAULT_SYNC_CHANNEL]: { index: 2 },
  });
  expect(chartSyncInitialChannels(0)).toEqual({
    [TONE_CHART_DEFAULT_SYNC_CHANNEL]: { index: 0 },
  });

  // Entry lookup / index / label.
  const seeded: ChartSyncChannelMap = { a: { index: 3, label: "04" } };
  expect(chartSyncChannelEntry(seeded, "a")).toEqual({ index: 3, label: "04" });
  expect(chartSyncChannelEntry(seeded, "b")).toBeUndefined();
  expect(resolveChartSyncChannelIndex(seeded, "a")).toBe(3);
  expect(resolveChartSyncChannelIndex(seeded, "b")).toBeNull();
  expect(resolveChartSyncChannelLabel(seeded, "a")).toBe("04");
  expect(resolveChartSyncChannelLabel(seeded, "b")).toBeUndefined();

  // Unchanged detection covers index and label.
  expect(chartSyncChannelUnchanged(undefined, 1)).toBe(false);
  expect(chartSyncChannelUnchanged({ index: 1 }, 1)).toBe(true);
  expect(chartSyncChannelUnchanged({ index: 1 }, 1, undefined)).toBe(true);
  expect(chartSyncChannelUnchanged({ index: 1, label: "L" }, 1, "L")).toBe(true);
  expect(chartSyncChannelUnchanged({ index: 1, label: "L" }, 1, "M")).toBe(false);
  expect(chartSyncChannelUnchanged({ index: 1, label: "L" }, 2, "L")).toBe(false);

  // Updates are immutable: unchanged writes return the exact same map.
  expect(updateChartSyncChannel(seeded, "a", 3, "04")).toBe(seeded);
  const added = updateChartSyncChannel(seeded, "b", 1, "L1");
  expect(added).not.toBe(seeded);
  expect(seeded).toEqual({ a: { index: 3, label: "04" } });
  expect(added).toEqual({
    a: { index: 3, label: "04" },
    b: { index: 1, label: "L1" },
  });
  const cleared = updateChartSyncChannel(added, "a", null);
  expect(cleared.a).toEqual({ index: null, label: undefined });
  expect(cleared.b).toEqual({ index: 1, label: "L1" });
  expect(updateChartSyncChannel(cleared, "a", null)).toBe(cleared);

  // Active resolution: controlled index (including null) overrides channel entries.
  const channels: ChartSyncChannelMap = { sync: { index: 2, label: "03" } };
  expect(resolveChartSyncActiveIndex(undefined, channels, "sync")).toBe(2);
  expect(resolveChartSyncActiveIndex(undefined, channels, "absent")).toBeNull();
  expect(resolveChartSyncActiveIndex(4, channels, "sync")).toBe(4);
  expect(resolveChartSyncActiveIndex(null, channels, "sync")).toBeNull();
  expect(resolveChartSyncActiveIndex(0, channels, "sync")).toBe(0);
  // Active label always comes from the stored channel entry.
  expect(resolveChartSyncActiveLabel(channels, "sync")).toBe("03");
  expect(resolveChartSyncActiveLabel(channels, "absent")).toBeUndefined();

  // Callback syncId: default channel reports undefined, named channels keep their key.
  expect(chartSyncCallbackSyncId(TONE_CHART_DEFAULT_SYNC_CHANNEL)).toBeUndefined();
  expect(chartSyncCallbackSyncId("sync")).toBe("sync");
  expect(chartSyncCallbackSyncId("")).toBe("");

  // State builder over reactive closures.
  let controlled: number | null | undefined = undefined;
  let map: ChartSyncChannelMap = { sync: { index: 1, label: "02" } };
  const writes: Array<{ index: number | null; label?: string }> = [];
  const state = chartSyncStateFrom(
    () => controlled,
    () => map,
    "sync",
    (index, label) => {
      writes.push({ index, label });
    },
    true
  );
  expect(state.isSynced).toBe(true);
  expect(state.activeIndex()).toBe(1);
  expect(state.activeLabel()).toBe("02");
  controlled = 4;
  expect(state.activeIndex()).toBe(4);
  controlled = undefined;
  map = { sync: { index: null } };
  expect(state.activeIndex()).toBeNull();
  expect(state.activeLabel()).toBeUndefined();
  state.setActiveIndex(null, "x");
  expect(writes).toEqual([{ index: null, label: "x" }]);
});

test("ToneChartSyncProvider links line and bar charts, isolates channels and honours controlled state", async () => {
  const app = await open("./entries/chart-sync.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 1500,
    platform: "linux",
  });
  await app.waitFor("id:cs-line-plot", { timeout: 10000 });
  await app.waitFor("id:cs-bar-plot", { timeout: 10000 });
  await app.wait(150);

  // Initial readouts: synced channels empty, default channel seeded, outside is local.
  expect(app.texts("id:cs-readout")).toEqual(["synced · none · -"]);
  expect(app.texts("id:cs-other")).toEqual(["synced · none · -"]);
  expect(app.texts("id:cs-default")).toEqual(["synced · 3 · -"]);
  expect(app.texts("id:cs-chan-a")).toEqual(["synced · none · -"]);
  expect(app.texts("id:cs-chan-b")).toEqual(["synced · none · -"]);
  expect(app.texts("id:cs-outside")).toEqual(["local · none · -"]);
  expect(app.texts("id:cs-ctrl")).toEqual(["synced · none · -"]);
  expect(app.texts("id:cs-log")[0] ?? "").toBe("");
  expect(app.shows("id:cs-line-tooltip")).toBe(false);
  expect(app.shows("id:cs-bar-tooltip")).toBe(false);

  // Pressing the line plot at index 2 moves the bar chart and both readouts.
  const linePlot = app.layout("id:cs-line-plot")!;
  const barPlot = app.layout("id:cs-bar-plot")!;
  expect(linePlot.width).toBe(366);
  expect(barPlot.width).toBe(366);
  await app.press("id:cs-line-plot", { position: { x: 183, y: 60 } });
  await app.waitUntil(() => app.texts("id:cs-readout")[0] === "synced · 2 · 03", {
    timeout: 3000,
  });
  expect(app.texts("id:cs-line-tooltip-label")).toEqual(["03"]);
  expect(app.texts("id:cs-line-tooltip-value-rps")).toEqual(["30"]);
  expect(app.texts("id:cs-bar-tooltip-label")).toEqual(["03"]);
  expect(app.texts("id:cs-bar-tooltip-value-p95")).toEqual(["33ms"]);
  expect(app.texts("id:cs-other")).toEqual(["synced · none · -"]);
  expect(app.texts("id:cs-log")[0]).toBe("2:03:sync");

  // Pressing the bar chart at index 1 drives the line chart back.
  await app.press("id:cs-bar-plot", { position: { x: 109.8, y: 60 } });
  await app.waitUntil(() => app.texts("id:cs-readout")[0] === "synced · 1 · 02", {
    timeout: 3000,
  });
  expect(app.texts("id:cs-line-tooltip-label")).toEqual(["02"]);
  expect(app.texts("id:cs-line-tooltip-value-rps")).toEqual(["20"]);
  expect(app.texts("id:cs-bar-tooltip-label")).toEqual(["02"]);
  expect(app.texts("id:cs-bar-tooltip-value-p95")).toEqual(["22ms"]);
  expect(app.texts("id:cs-log")[0]).toBe("2:03:sync | 1:02:sync");

  // Clearing the shared channel hides both tooltips and logs a null change.
  await app.press("id:cs-readout-clear");
  await app.waitUntil(() => app.texts("id:cs-readout")[0] === "synced · none · -", {
    timeout: 3000,
  });
  expect(app.shows("id:cs-line-tooltip")).toBe(false);
  expect(app.shows("id:cs-bar-tooltip")).toBe(false);
  expect(app.texts("id:cs-log")[0]).toBe("2:03:sync | 1:02:sync | null:-:sync");

  // A second named channel on the same provider stays isolated.
  await app.press("id:cs-other-set");
  await app.waitUntil(() => app.texts("id:cs-other")[0] === "synced · 1 · L1", { timeout: 3000 });
  expect(app.texts("id:cs-readout")).toEqual(["synced · none · -"]);
  expect(app.texts("id:cs-log")[0]).toBe(
    "2:03:sync | 1:02:sync | null:-:sync | 1:L1:other"
  );
  await app.press("id:cs-other-clear");
  await app.waitUntil(() => app.texts("id:cs-other")[0] === "synced · none · -", { timeout: 3000 });

  // Default channel seeded by defaultActiveIndex=3; hook buttons update it.
  await app.press("id:cs-default-set");
  await app.waitUntil(() => app.texts("id:cs-default")[0] === "synced · 1 · L1", { timeout: 3000 });
  await app.press("id:cs-default-clear");
  await app.waitUntil(() => app.texts("id:cs-default")[0] === "synced · none · -", { timeout: 3000 });

  // Named channels a/b are independent of each other.
  await app.press("id:cs-chan-a-set");
  await app.waitUntil(() => app.texts("id:cs-chan-a")[0] === "synced · 1 · L1", { timeout: 3000 });
  expect(app.texts("id:cs-chan-b")).toEqual(["synced · none · -"]);
  await app.press("id:cs-chan-b-set");
  await app.waitUntil(() => app.texts("id:cs-chan-b")[0] === "synced · 1 · L1", { timeout: 3000 });
  await app.press("id:cs-chan-a-clear");
  await app.waitUntil(() => app.texts("id:cs-chan-a")[0] === "synced · none · -", { timeout: 3000 });
  expect(app.texts("id:cs-chan-b")).toEqual(["synced · 1 · L1"]);
  await app.press("id:cs-chan-b-clear");
  await app.waitUntil(() => app.texts("id:cs-chan-b")[0] === "synced · none · -", { timeout: 3000 });

  // Outside a provider the state is local and the setter is a no-op.
  await app.press("id:cs-outside-set");
  await app.wait(150);
  expect(app.texts("id:cs-outside")).toEqual(["local · none · -"]);
  await app.press("id:cs-outside-clear");
  await app.wait(150);
  expect(app.texts("id:cs-outside")).toEqual(["local · none · -"]);

  // Controlled provider: pin sets index 3, chart interaction updates the pin via callback.
  await app.press("id:cs-ctrl-pin");
  await app.waitUntil(() => app.texts("id:cs-ctrl")[0] === "synced · 3 · -", { timeout: 3000 });
  expect(app.texts("id:cs-ctrl-line-tooltip-label")).toEqual(["04"]);
  expect(app.texts("id:cs-ctrl-log")[0] ?? "").toBe("");
  await app.press("id:cs-ctrl-line-plot", { position: { x: 91.5, y: 60 } });
  await app.waitUntil(() => app.texts("id:cs-ctrl")[0] === "synced · 1 · 02", { timeout: 3000 });
  expect(app.texts("id:cs-ctrl-line-tooltip-label")).toEqual(["02"]);
  expect(app.texts("id:cs-ctrl-log")[0]).toBe("1:02:ctl");
  await app.press("id:cs-ctrl-pin");
  await app.waitUntil(() => app.texts("id:cs-ctrl")[0] === "synced · 3 · 02", { timeout: 3000 });
  expect(app.texts("id:cs-ctrl-line-tooltip-label")).toEqual(["04"]);
  await app.press("id:cs-ctrl-reset");
  await app.waitUntil(() => app.texts("id:cs-ctrl")[0] === "synced · none · 02", { timeout: 3000 });
  expect(app.shows("id:cs-ctrl-line-tooltip")).toBe(false);
});
