import { expect, open, test } from "nsh/test";
import {
  BREAKDOWN_BAR_DEFAULT_HEIGHT,
  BREAKDOWN_BAR_LEGEND_DIM_OPACITY,
  BREAKDOWN_BAR_SEGMENT_GAP,
  breakdownSegmentWidthPct,
  breakdownShareDecimals,
  breakdownShareRatio,
  computeBreakdownStats,
  formatBreakdownShare,
  formatBreakdownValue,
  interactiveBreakdownSegments,
  nextBreakdownIndex,
  resolveBreakdownBarCopy,
  resolveBreakdownHeight,
  resolveBreakdownSegments,
} from "nsh-tone";

const near = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) < eps;

test("breakdown bar foundation: normalization, stats, shares, keyboard and copy", () => {
  // Height resolution.
  expect(resolveBreakdownHeight(undefined)).toBe(BREAKDOWN_BAR_DEFAULT_HEIGHT);
  expect(resolveBreakdownHeight(Number.NaN)).toBe(10);
  expect(resolveBreakdownHeight(0)).toBe(10);
  expect(resolveBreakdownHeight(-4)).toBe(10);
  expect(resolveBreakdownHeight(16)).toBe(16);
  expect(BREAKDOWN_BAR_DEFAULT_HEIGHT).toBe(10);
  expect(BREAKDOWN_BAR_SEGMENT_GAP).toBe(2);
  expect(BREAKDOWN_BAR_LEGEND_DIM_OPACITY).toBe(0.55);

  // Normalization: clamped safeValue, raw value kept, colour cycle / override.
  const palette = ["#111111", "#222222", "#333333", "#444444"];
  const resolved = resolveBreakdownSegments(
    [
      { id: "a", label: "A", value: 5 },
      { id: "b", label: "B", value: -2, colorVar: "#abcdef", detail: "note" },
      { id: "c", label: "C", value: Number.NaN },
      { id: "d", label: "D", value: 0 },
    ],
    (i, o) => o ?? palette[i % palette.length]!
  );
  expect(resolved.map((s) => s.safeValue)).toEqual([5, 0, 0, 0]);
  expect(resolved.map((s) => s.value)).toEqual([5, -2, Number.NaN, 0]);
  expect(resolved.map((s) => s.color)).toEqual(["#111111", "#abcdef", "#333333", "#444444"]);
  expect(resolved[1]!.detail).toBe("note");

  // Stats: sum of safe values; milestone only when finite total > sum.
  const segs = resolveBreakdownSegments(
    [
      { id: "a", label: "A", value: 30 },
      { id: "b", label: "B", value: 20 },
      { id: "c", label: "C", value: -5 },
    ],
    () => "#111111"
  );
  expect(computeBreakdownStats(segs)).toEqual({ sum: 50, hasMilestoneTarget: false, denominator: 50 });
  expect(computeBreakdownStats(segs, 100)).toEqual({
    sum: 50,
    hasMilestoneTarget: true,
    denominator: 100,
  });
  expect(computeBreakdownStats(segs, 50).hasMilestoneTarget).toBe(false);
  expect(computeBreakdownStats(segs, 40)).toEqual({ sum: 50, hasMilestoneTarget: false, denominator: 50 });
  expect(computeBreakdownStats(segs, Number.NaN).hasMilestoneTarget).toBe(false);
  expect(computeBreakdownStats(segs, Number.POSITIVE_INFINITY).hasMilestoneTarget).toBe(false);
  expect(computeBreakdownStats([], 10)).toEqual({ sum: 0, hasMilestoneTarget: true, denominator: 10 });

  // Interactive segments: strictly positive only.
  expect(interactiveBreakdownSegments(segs).map((s) => s.id)).toEqual(["a", "b"]);
  expect(interactiveBreakdownSegments([]).length).toBe(0);

  // Widths and shares.
  expect(breakdownSegmentWidthPct(24, 40)).toBe(60);
  expect(breakdownSegmentWidthPct(4, 64)).toBe(6.25);
  expect(breakdownSegmentWidthPct(5, 0)).toBe(0);
  expect(breakdownSegmentWidthPct(5, -1)).toBe(0);
  expect(breakdownShareRatio(24, 40)).toBe(0.6);
  expect(breakdownShareRatio(5, 0)).toBe(0);
  expect(breakdownShareDecimals(0)).toBe(0);
  expect(breakdownShareDecimals(0.05)).toBe(1);
  expect(breakdownShareDecimals(0.099)).toBe(1);
  expect(breakdownShareDecimals(0.1)).toBe(0);
  expect(breakdownShareDecimals(-0.02)).toBe(0);

  // Share formatting: percent with 0 decimals, or 1 decimal for shares under 10%.
  expect(formatBreakdownShare(24, 40, "en")).toBe("60%");
  expect(formatBreakdownShare(4, 40, "en")).toBe("10%");
  expect(formatBreakdownShare(4, 64, "en")).toBe("6.3%");
  expect(formatBreakdownShare(32, 64, "zh")).toBe("50%");
  expect(formatBreakdownShare(1, 3, "en")).toBe("33%");
  expect(formatBreakdownShare(0, 40, "en")).toBe("0%");
  expect(formatBreakdownShare(5, 0, "en")).toBe("0%");

  // Value formatting: custom formatter or localized grouping.
  expect(formatBreakdownValue(1234, undefined, "en")).toBe("1,234");
  expect(formatBreakdownValue(1234, undefined, "zh")).toBe("1,234");
  expect(formatBreakdownValue(24, (v) => `${v} GB`, "en")).toBe("24 GB");

  // Keyboard stepping: wrap-around on arrows, Home/End clamp, Escape clears.
  expect(nextBreakdownIndex(0, 3, "ArrowRight")).toBe(1);
  expect(nextBreakdownIndex(2, 3, "ArrowRight")).toBe(0);
  expect(nextBreakdownIndex(1, 3, "ArrowDown")).toBe(2);
  expect(nextBreakdownIndex(0, 3, "ArrowLeft")).toBe(2);
  expect(nextBreakdownIndex(2, 3, "ArrowLeft")).toBe(1);
  expect(nextBreakdownIndex(1, 3, "ArrowUp")).toBe(0);
  expect(nextBreakdownIndex(2, 3, "Home")).toBe(0);
  expect(nextBreakdownIndex(0, 3, "End")).toBe(2);
  expect(nextBreakdownIndex(1, 3, "Escape")).toBeNull();
  expect(nextBreakdownIndex(1, 3, "Enter")).toBeUndefined();
  expect(nextBreakdownIndex(0, 0, "ArrowRight")).toBeUndefined();

  // Copy.
  expect(resolveBreakdownBarCopy("en")).toEqual({
    emptyAriaLabel: "Breakdown bar",
    trackAriaLabel: "Segmented breakdown bar",
    noData: "No data",
  });
  expect(resolveBreakdownBarCopy(undefined).noData).toBe("No data");
  expect(resolveBreakdownBarCopy("zh")).toEqual({
    emptyAriaLabel: "占比条形图",
    trackAriaLabel: "分段占比条",
    noData: "暂无数据",
  });
  expect(resolveBreakdownBarCopy("zh-TW").trackAriaLabel).toBe("分段占比条");
});

test("ToneBreakdownBar renders track, header, legend, milestone, detail, rtl and empty states", async () => {
  const app = await open("./entries/breakdown-bar.tsx", {
    colorScheme: "light",
    width: 520,
    height: 2800,
    platform: "linux",
  });
  await app.waitFor("id:bb-basic-track", { timeout: 3000 });
  await app.wait(200);

  // Basic: title + total, 400×10 track, segments 60/30/10% with 2pt gaps.
  expect(app.texts("id:bb-basic-title")).toEqual(["Usage"]);
  expect(app.texts("id:bb-basic-total")).toEqual(["40"]);
  expect(app.shows("id:bb-basic-active-label")).toBe(false);
  const track = app.layout("id:bb-basic-track")!;
  expect(track.width).toBe(400);
  expect(track.height).toBe(10);
  expect(app.viewStyle("id:bb-basic-track")!.cornerRadii!.every((r) => r === 5)).toBe(true);
  const sStore = app.layout("id:bb-basic-segment-storage")!;
  const sCompute = app.layout("id:bb-basic-segment-compute")!;
  const sNetwork = app.layout("id:bb-basic-segment-network")!;
  expect(sStore.width).toBe(240);
  expect(sCompute.width).toBe(120);
  expect(sNetwork.width).toBe(40);
  expect(Math.round(sStore.x - track.x)).toBe(0);
  expect(Math.round(sCompute.x - track.x)).toBe(242);
  expect(Math.round(sNetwork.x - track.x)).toBe(364);
  expect(sStore.height).toBe(10);
  expect(app.shows("id:bb-basic-segment-legacy")).toBe(false);
  // Track and segment colours: three distinct series colours over the muted track.
  const trackBg = app.viewStyle("id:bb-basic-track")!.backgroundColor;
  const cStore = app.viewStyle("id:bb-basic-segment-storage")!.backgroundColor!;
  const cCompute = app.viewStyle("id:bb-basic-segment-compute")!.backgroundColor!;
  const cNetwork = app.viewStyle("id:bb-basic-segment-network")!.backgroundColor!;
  expect(cStore).toBeDefined();
  expect(new Set([cStore, cCompute, cNetwork]).size).toBe(3);
  expect(new Set([cStore, cCompute, cNetwork, trackBg]).size).toBe(4);
  // First segment rounds its left corners (TL, BL); last segment rounds its right corners.
  const cornersStore = app.viewStyle("id:bb-basic-segment-storage")!.cornerRadii!;
  const cornersNetwork = app.viewStyle("id:bb-basic-segment-network")!.cornerRadii!;
  expect(cornersStore[0]).toBe(5); // top left
  expect(cornersStore[3]).toBe(5); // bottom left
  expect(cornersStore[1]).toBe(0); // top right
  expect(cornersNetwork[1]).toBe(5); // top right
  expect(cornersNetwork[2]).toBe(5); // bottom right
  expect(cornersNetwork[0]).toBe(0);

  // Legend rows: label + value + percentage (zero values included, not on track).
  expect(app.texts("id:bb-basic-legend-storage")).toEqual(["Storage2460%"]);
  expect(app.texts("id:bb-basic-legend-compute")).toEqual(["Compute1230%"]);
  expect(app.texts("id:bb-basic-legend-network")).toEqual(["Network410%"]);
  expect(app.texts("id:bb-basic-legend-legacy")).toEqual(["Legacy00%"]);
  expect(app.accessibility("id:bb-basic-track")!.role).toBe("group");
  expect(app.accessibility("id:bb-basic-track")!.label).toBe("Segmented breakdown bar");
  expect(app.accessibility("id:bb-basic-segment-storage")!.role).toBe("button");
  expect(app.accessibility("id:bb-basic-segment-storage")!.label).toBe("Storage: 24 (60%)");
  expect(app.accessibility("id:bb-basic-segment-storage")!.pressed).toBe("false");
  expect(app.accessibility("id:bb-basic-legend-legacy")!.label).toBe("Legacy: 0 0%");
  expect(app.accessibility("id:bb-basic-segment-network")!.label).toBe("Network: 4 (10%)");

  // Milestone target 100 > sum 50: total shows sum / total (share) and widths use total.
  expect(app.texts("id:bb-milestone-total")).toEqual(["50 / 100 (50%)"]);
  const mTrack = app.layout("id:bb-milestone-track")!;
  expect(app.layout("id:bb-milestone-segment-core")!.width).toBe(120);
  expect(app.layout("id:bb-milestone-segment-edge")!.width).toBe(80);
  expect(Math.round(app.layout("id:bb-milestone-segment-core")!.x - mTrack.x)).toBe(0);
  expect(app.texts("id:bb-milestone-legend-core")).toEqual(["Core3030%"]);
  expect(app.texts("id:bb-milestone-legend-edge")).toEqual(["Edge2020%"]);
  expect(app.accessibility("id:bb-milestone-segment-core")!.label).toBe("Core: 30 (30%)");

  // showLegend false hides the legend; showTotal false keeps only the title header.
  expect(app.texts("id:bb-nolegend-title")).toEqual(["Split"]);
  expect(app.texts("id:bb-nolegend-total")).toEqual(["4"]);
  expect(app.shows("id:bb-nolegend-legend")).toBe(false);
  expect(app.layout("id:bb-nolegend-segment-a")!.width).toBe(300);
  expect(app.texts("id:bb-nototal-title")).toEqual(["OnlyTitle"]);
  expect(app.shows("id:bb-nototal-total")).toBe(false);
  expect(app.shows("id:bb-nototal-header")).toBe(true);

  // detail replaces the percentage in the legend; aria label uses the detail.
  expect(app.texts("id:bb-detail-legend-alpha")).toEqual(["Alpha603.2 GB"]);
  expect(app.texts("id:bb-detail-legend-beta")).toEqual(["Beta4040%"]);
  expect(app.accessibility("id:bb-detail-legend-alpha")!.label).toBe("Alpha: 60 3.2 GB");
  expect(app.accessibility("id:bb-detail-segment-alpha")!.label).toBe("Alpha: 60 (60%)");

  // showPercent false omits the percentage text in legend and aria label.
  expect(app.texts("id:bb-nopercent-legend-a")).toEqual(["A2"]);
  expect(app.accessibility("id:bb-nopercent-legend-a")!.label).toBe("A: 2");

  // Custom formatter drives total, legend values and segment labels.
  expect(app.texts("id:bb-fmt-total")).toEqual(["40 GB"]);
  expect(app.shows("id:bb-fmt-legend")).toBe(false);
  expect(app.accessibility("id:bb-fmt-segment-storage")!.label).toBe("Storage: 24 GB (60%)");

  // Chinese copy: default track/empty aria labels, 暂无数据.
  expect(app.texts("id:bb-zh-total")).toEqual(["2"]);
  expect(app.texts("id:bb-zh-legend-a")).toEqual(["甲150%"]);
  expect(app.accessibility("id:bb-zh-track")!.label).toBe("分段占比条");
  expect(app.texts("id:bb-zh-legend-b")).toEqual(["乙150%"]);

  // Empty states: bordered subtle box minHeight 68, role image, locale/custom labels.
  expect(app.shows("id:bb-empty-track")).toBe(false);
  expect(app.texts("id:bb-empty-empty-text")).toEqual(["No data"]);
  const empty = app.layout("id:bb-empty-empty")!;
  expect(empty.width).toBe(400);
  expect(empty.height).toBe(68);
  const emptyStyle = app.viewStyle("id:bb-empty-empty")!;
  expect(emptyStyle.backgroundColor).toBe("#fafafaff");
  expect(emptyStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(emptyStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.accessibility("id:bb-empty-empty")!.role).toBe("image");
  expect(app.accessibility("id:bb-empty-empty")!.label).toBe("Breakdown bar");
  expect(app.texts("id:bb-empty-zh-empty-text")).toEqual(["暂无数据"]);
  expect(app.accessibility("id:bb-empty-zh-empty")!.label).toBe("占比条形图");
  expect(app.texts("id:bb-empty-aria-empty-text")).toEqual(["Nothing to show"]);
  expect(app.accessibility("id:bb-empty-aria-empty")!.label).toBe("Quarter mix");
  // Zero total also renders the empty state.
  expect(app.shows("id:bb-zero-total-track")).toBe(false);
  expect(app.texts("id:bb-zero-total-empty-text")).toEqual(["No data"]);

  // Negative / NaN values clamp to 0: only the positive segment is on the track.
  expect(app.texts("id:bb-bad-total")).toEqual(["10"]);
  expect(app.layout("id:bb-bad-segment-pos")!.width).toBe(400);
  expect(app.shows("id:bb-bad-segment-neg")).toBe(false);
  expect(app.shows("id:bb-bad-segment-nan")).toBe(false);
  expect(app.texts("id:bb-bad-legend-pos")).toEqual(["Pos10100%"]);
  expect(app.texts("id:bb-bad-legend-neg")).toEqual(["Neg00%"]);
  expect(app.texts("id:bb-bad-legend-nan")).toEqual(["NaN00%"]);
  expect(app.accessibility("id:bb-bad-legend-neg")!.label).toBe("Neg: 0 0%");

  // RTL swaps the pill corners; height sets the track height and pill radius.
  const rtlTrack = app.layout("id:bb-rtl-track")!;
  expect(rtlTrack.height).toBe(16);
  const rtlA = app.viewStyle("id:bb-rtl-segment-a")!.cornerRadii!;
  const rtlB = app.viewStyle("id:bb-rtl-segment-b")!.cornerRadii!;
  expect(rtlA[0]).toBe(0); // top left square
  expect(rtlA[3]).toBe(0); // bottom left square
  expect(rtlA[1]).toBe(8); // top right rounded
  expect(rtlA[2]).toBe(8); // bottom right rounded
  expect(rtlB[0]).toBe(8); // top left rounded
  expect(rtlB[3]).toBe(8); // bottom left rounded
  expect(rtlB[1]).toBe(0);
  expect(rtlB[2]).toBe(0);
  const shortTrack = app.layout("id:bb-short-track")!;
  expect(shortTrack.height).toBe(6);
  expect(app.viewStyle("id:bb-short-track")!.cornerRadii!.every((r) => r === 3)).toBe(true);
});

test("ToneBreakdownBar selection, hover, dimming, uncontrolled and controlled behavior", async () => {
  const app = await open("./entries/breakdown-bar.tsx", {
    colorScheme: "light",
    width: 520,
    height: 2800,
    platform: "linux",
  });
  await app.waitFor("id:bb-basic-track", { timeout: 3000 });
  await app.wait(200);

  // Select Storage by pressing its segment: active readout replaces total; others dim.
  await app.press("id:bb-basic-segment-storage");
  await app.waitUntil(() => app.texts("id:bb-basic-active-label")[0] === "Storage", {
    timeout: 3000,
  });
  expect(app.texts("id:bb-basic-active-value")).toEqual(["24"]);
  expect(app.texts("id:bb-basic-active-share")).toEqual(["60%"]);
  expect(app.shows("id:bb-basic-total")).toBe(false);
  expect(app.shows("id:bb-basic-active-dot")).toBe(true);
  expect(app.accessibility("id:bb-basic-segment-storage")!.pressed).toBe("true");
  expect(app.accessibility("id:bb-basic-segment-compute")!.pressed).toBe("false");
  expect(app.accessibility("id:bb-basic-legend-storage")!.pressed).toBe("true");
  expect(Math.round(app.viewStyle("id:bb-basic-segment-storage")!.opacity! * 100) / 100).toBe(1);
  expect(Math.round(app.viewStyle("id:bb-basic-segment-compute")!.opacity! * 100) / 100).toBe(0.32);
  expect(Math.round(app.viewStyle("id:bb-basic-segment-network")!.opacity! * 100) / 100).toBe(0.32);
  const selectedBg = app.viewStyle("id:bb-basic-legend-storage")!.backgroundColor;
  expect(selectedBg).toBeDefined();
  expect(Math.round(app.viewStyle("id:bb-basic-legend-compute")!.opacity! * 100) / 100).toBe(BREAKDOWN_BAR_LEGEND_DIM_OPACITY);
  expect(Math.round(app.viewStyle("id:bb-basic-legend-network")!.opacity! * 100) / 100).toBe(0.55);
  expect(Math.round(app.viewStyle("id:bb-basic-legend-legacy")!.opacity! * 100) / 100).toBe(0.55);
  expect(app.texts("id:bb-log")).toEqual(["change:storage | sel:storage:24"]);

  // Pressing the same segment again clears the selection: total returns, all full opacity.
  await app.press("id:bb-basic-segment-storage");
  await app.waitUntil(() => app.texts("id:bb-basic-total")[0] === "40", { timeout: 3000 });
  expect(app.shows("id:bb-basic-active-label")).toBe(false);
  expect(app.accessibility("id:bb-basic-segment-storage")!.pressed).toBe("false");
  expect(Math.round(app.viewStyle("id:bb-basic-segment-compute")!.opacity! * 100) / 100).toBe(1);
  expect(Math.round(app.viewStyle("id:bb-basic-legend-compute")!.opacity! * 100) / 100).toBe(1);
  expect(app.viewStyle("id:bb-basic-legend-storage")!.backgroundColor ?? undefined).toBeUndefined();
  expect(app.texts("id:bb-log")[0]).toContain("change:null");

  // Hovering a legend row highlights it without selecting; leaving the root restores the total.
  await app.hover("id:bb-basic-legend-compute");
  await app.waitUntil(() => app.texts("id:bb-basic-active-label")[0] === "Compute", {
    timeout: 3000,
  });
  expect(app.texts("id:bb-basic-active-value")).toEqual(["12"]);
  expect(app.texts("id:bb-basic-active-share")).toEqual(["30%"]);
  expect(Math.round(app.viewStyle("id:bb-basic-segment-compute")!.opacity! * 100) / 100).toBe(1);
  expect(Math.round(app.viewStyle("id:bb-basic-segment-storage")!.opacity! * 100) / 100).toBe(0.32);
  expect(Math.round(app.viewStyle("id:bb-basic-legend-storage")!.opacity! * 100) / 100).toBe(0.55);
  expect(Math.round(app.viewStyle("id:bb-basic-legend-compute")!.opacity! * 100) / 100).toBe(1);
  expect(app.accessibility("id:bb-basic-legend-compute")!.pressed).toBe("false");
  await app.hover("id:bb-title-top");
  await app.waitUntil(() => app.texts("id:bb-basic-total")[0] === "40", { timeout: 3000 });

  // Hovering the zero-value legend row shows its readout and dims every track segment.
  await app.hover("id:bb-basic-legend-legacy");
  await app.waitUntil(() => app.texts("id:bb-basic-active-label")[0] === "Legacy", {
    timeout: 3000,
  });
  expect(app.texts("id:bb-basic-active-value")).toEqual(["0"]);
  expect(app.texts("id:bb-basic-active-share")).toEqual(["0%"]);
  expect(Math.round(app.viewStyle("id:bb-basic-segment-storage")!.opacity! * 100) / 100).toBe(0.32);
  expect(Math.round(app.viewStyle("id:bb-basic-segment-compute")!.opacity! * 100) / 100).toBe(0.32);
  expect(Math.round(app.viewStyle("id:bb-basic-segment-network")!.opacity! * 100) / 100).toBe(0.32);
  await app.hover("id:bb-title-top");
  await app.waitUntil(() => app.texts("id:bb-basic-total")[0] === "40", { timeout: 3000 });

  // Pressing a legend row selects its segment; pressing again deselects.
  await app.press("id:bb-basic-legend-network");
  await app.waitUntil(() => app.texts("id:bb-basic-active-label")[0] === "Network", {
    timeout: 3000,
  });
  expect(app.texts("id:bb-basic-active-value")).toEqual(["4"]);
  expect(app.texts("id:bb-basic-active-share")).toEqual(["10%"]);
  expect(app.accessibility("id:bb-basic-legend-network")!.pressed).toBe("true");
  expect(Math.round(app.viewStyle("id:bb-basic-segment-network")!.opacity! * 100) / 100).toBe(1);
  expect(Math.round(app.viewStyle("id:bb-basic-segment-storage")!.opacity! * 100) / 100).toBe(0.32);
  // Clicking the zero-value legend selects it (track remains all dimmed).
  await app.press("id:bb-basic-legend-legacy");
  await app.waitUntil(() => app.texts("id:bb-basic-active-label")[0] === "Legacy", {
    timeout: 3000,
  });
  expect(app.accessibility("id:bb-basic-legend-legacy")!.pressed).toBe("true");
  expect(app.accessibility("id:bb-basic-legend-network")!.pressed).toBe("false");
  expect(Math.round(app.viewStyle("id:bb-basic-segment-network")!.opacity! * 100) / 100).toBe(0.32);
  await app.press("id:bb-basic-legend-legacy");
  await app.waitUntil(() => app.texts("id:bb-basic-total")[0] === "40", { timeout: 3000 });

  // Milestone core selection: 30 of 100 → 30%.
  await app.press("id:bb-milestone-segment-core");
  await app.waitUntil(() => app.texts("id:bb-milestone-active-label")[0] === "Core", {
    timeout: 3000,
  });
  expect(app.texts("id:bb-milestone-active-value")).toEqual(["30"]);
  expect(app.texts("id:bb-milestone-active-share")).toEqual(["30%"]);

  // Custom formatter in the active readout.
  await app.press("id:bb-fmt-segment-storage");
  await app.waitUntil(() => app.texts("id:bb-fmt-active-value")[0] === "24 GB", {
    timeout: 3000,
  });
  expect(app.texts("id:bb-fmt-active-share")).toEqual(["60%"]);

  // showPercent false still shows the share in the active readout.
  await app.press("id:bb-nopercent-segment-a");
  await app.waitUntil(() => app.texts("id:bb-nopercent-active-label")[0] === "A", {
    timeout: 3000,
  });
  expect(app.texts("id:bb-nopercent-active-share")).toEqual(["67%"]);

  // Controlled chart: selection follows the prop; callbacks fire on interactions.
  expect(app.texts("id:bb-ctrl-active-label")).toEqual(["Beta"]);
  expect(app.texts("id:bb-ctrl-active-value")).toEqual(["20"]);
  expect(app.texts("id:bb-ctrl-active-share")).toEqual(["67%"]);
  expect(app.shows("id:bb-ctrl-total")).toBe(false);
  expect(app.accessibility("id:bb-ctrl-legend-b")!.pressed).toBe("true");
  expect(app.viewStyle("id:bb-ctrl-legend-b")!.backgroundColor).toBeDefined();
  // Pressing the pinned Beta segment asks to clear, but the controlled prop keeps Beta active.
  await app.press("id:bb-ctrl-segment-b");
  await app.waitUntil(() => app.texts("id:bb-ctrl-log")[0]?.includes("sel:b:20") ?? false, {
    timeout: 3000,
  });
  expect(app.texts("id:bb-ctrl-log")[0]).toContain("change:null | sel:b:20");
  expect(app.texts("id:bb-ctrl-active-label")).toEqual(["Beta"]);
  expect(app.accessibility("id:bb-ctrl-segment-b")!.pressed).toBe("true");
  // Parent moves the prop to A.
  await app.press("id:bb-set-a");
  await app.waitUntil(() => app.texts("id:bb-ctrl-active-label")[0] === "Alpha", {
    timeout: 3000,
  });
  expect(app.texts("id:bb-ctrl-active-value")).toEqual(["10"]);
  expect(app.texts("id:bb-ctrl-active-share")).toEqual(["33%"]);
  expect(app.accessibility("id:bb-ctrl-legend-a")!.pressed).toBe("true");
  expect(app.accessibility("id:bb-ctrl-legend-b")!.pressed).toBe("false");
  // Pressing the legend row of the pinned selection requests null; prop wins until cleared.
  await app.press("id:bb-ctrl-legend-a");
  await app.waitUntil(() => app.texts("id:bb-ctrl-log")[0]?.includes("sel:a:10") ?? false, {
    timeout: 3000,
  });
  expect(app.texts("id:bb-ctrl-active-label")).toEqual(["Alpha"]);
  // Clear sets the prop to null: total returns and nothing is pressed.
  await app.press("id:bb-clear");
  await app.waitUntil(() => app.shows("id:bb-ctrl-total"), { timeout: 3000 });
  expect(app.texts("id:bb-ctrl-total")).toEqual(["30"]);
  expect(app.accessibility("id:bb-ctrl-legend-a")!.pressed).toBe("false");
  expect(app.texts("id:bb-ctrl-log")[0]).toContain("change:null");
  // Reset pins B again.
  await app.press("id:bb-reset");
  await app.waitUntil(() => app.texts("id:bb-ctrl-active-label")[0] === "Beta", {
    timeout: 3000,
  });
});

test("ToneBreakdownBar keyboard roving: arrows wrap, Home/End, Escape clears, Enter/Space toggle", async () => {
  const app = await open("./entries/breakdown-bar.tsx", {
    colorScheme: "light",
    width: 520,
    height: 2800,
    platform: "linux",
  });
  await app.waitFor("id:bb-basic-segment-storage", { timeout: 3000 });
  await app.wait(200);

  // First Tab focuses the first track segment → hover highlight.
  await app.keyboard.press("tab");
  await app.waitUntil(() => app.texts("id:bb-basic-active-label")[0] === "Storage", {
    timeout: 3000,
  });
  expect(app.texts("id:bb-basic-active-value")).toEqual(["24"]);
  expect(app.accessibility("id:bb-basic-segment-storage")!.pressed).toBe("false");

  // ArrowRight steps and selects Compute; ArrowDown moves to Network; ArrowRight wraps to Storage.
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:bb-basic-active-label")[0] === "Compute", {
    timeout: 3000,
  });
  expect(app.texts("id:bb-basic-active-value")).toEqual(["12"]);
  expect(app.accessibility("id:bb-basic-segment-compute")!.pressed).toBe("true");
  expect(app.accessibility("id:bb-basic-segment-storage")!.pressed).toBe("false");
  await app.keyboard.press("down");
  await app.waitUntil(() => app.texts("id:bb-basic-active-label")[0] === "Network", {
    timeout: 3000,
  });
  expect(app.accessibility("id:bb-basic-segment-network")!.pressed).toBe("true");
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:bb-basic-active-label")[0] === "Storage", {
    timeout: 3000,
  });
  expect(app.accessibility("id:bb-basic-segment-storage")!.pressed).toBe("true");

  // ArrowLeft wraps back to Network; ArrowUp goes to Compute; Home/End clamp.
  await app.keyboard.press("left");
  await app.waitUntil(() => app.texts("id:bb-basic-active-label")[0] === "Network", {
    timeout: 3000,
  });
  await app.keyboard.press("up");
  await app.waitUntil(() => app.texts("id:bb-basic-active-label")[0] === "Compute", {
    timeout: 3000,
  });
  await app.keyboard.press("home");
  await app.waitUntil(() => app.texts("id:bb-basic-active-label")[0] === "Storage", {
    timeout: 3000,
  });
  await app.keyboard.press("end");
  await app.waitUntil(() => app.texts("id:bb-basic-active-label")[0] === "Network", {
    timeout: 3000,
  });
  expect(app.accessibility("id:bb-basic-segment-network")!.pressed).toBe("true");

  // Escape clears hover and selection: total returns and nothing is pressed.
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.texts("id:bb-basic-total")[0] === "40", { timeout: 3000 });
  expect(app.accessibility("id:bb-basic-segment-network")!.pressed).toBe("false");
  expect(Math.round(app.viewStyle("id:bb-basic-segment-network")!.opacity! * 100) / 100).toBe(1);
  // ArrowRight from the still-focused Network wraps to Storage again and selects it.
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:bb-basic-active-label")[0] === "Storage", {
    timeout: 3000,
  });
  expect(app.accessibility("id:bb-basic-segment-storage")!.pressed).toBe("true");

  // Space/Enter on the focused Storage segment toggles the selection off via onPress.
  await app.keyboard.press("space");
  await app.waitUntil(
    () => app.accessibility("id:bb-basic-segment-storage")!.pressed === "false",
    { timeout: 3000 }
  );
  expect(app.texts("id:bb-basic-active-label")[0]).toBe("Storage"); // still hovered by focus
  await app.keyboard.press("enter");
  await app.waitUntil(
    () => app.accessibility("id:bb-basic-segment-storage")!.pressed === "true",
    { timeout: 3000 }
  );
  // onSelect fired for the toggles but arrow keys never select.
  expect(app.texts("id:bb-log")[0]).toContain("sel:storage:24");
});

test("ToneBreakdownBar dark scheme tokens and selected styles", async () => {
  const app = await open("./entries/breakdown-bar.tsx", {
    colorScheme: "dark",
    width: 520,
    height: 2800,
    platform: "linux",
  });
  await app.waitFor("id:bb-basic-track", { timeout: 3000 });
  await app.wait(150);

  expect(app.viewStyle("id:bb-empty-empty")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:bb-empty-empty")!.borderColors![0]).toBe("#262629ff");
  expect(app.spanStyle("id:bb-basic-title >> text:Usage")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:bb-basic-total >> text:40")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:bb-basic-legend-storage >> text:Storage")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:bb-basic-legend-storage >> text:24")!.color).toBe("#b4b4baff");

  await app.press("id:bb-basic-legend-storage");
  await app.waitUntil(() => app.texts("id:bb-basic-active-label")[0] === "Storage", {
    timeout: 3000,
  });
  expect(app.spanStyle("id:bb-basic-active-label >> text:Storage")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:bb-basic-active-value >> text:24")!.color).toBe("#b4b4baff");
  expect(app.viewStyle("id:bb-basic-legend-storage")!.backgroundColor).toBeDefined();
  expect(Math.round(app.viewStyle("id:bb-basic-segment-compute")!.opacity! * 100) / 100).toBe(0.32);
});
