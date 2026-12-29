import { expect, open, test } from "nsh/test";
import {
  TOKEN_METER_ACTIVE_OPACITY,
  TOKEN_METER_BAR_HEIGHT,
  TOKEN_METER_BODY_GAP,
  TOKEN_METER_COST_PAD_START,
  TOKEN_METER_DANGER_PCT,
  TOKEN_METER_DOT_SIZE,
  TOKEN_METER_FILES_RATIO,
  TOKEN_METER_FILES_TOKEN,
  TOKEN_METER_HISTORY_RATIO,
  TOKEN_METER_HISTORY_TOKEN,
  TOKEN_METER_OUTPUT_TOKEN,
  TOKEN_METER_POPOVER_PAD,
  TOKEN_METER_POPOVER_WIDTH,
  TOKEN_METER_RING_RADIUS,
  TOKEN_METER_RING_SIZE,
  TOKEN_METER_RING_STROKE,
  TOKEN_METER_ROW_GAP,
  TOKEN_METER_SECTION_PAD_TOP,
  TOKEN_METER_SYSTEM_RATIO,
  TOKEN_METER_SYSTEM_TOKEN,
  TOKEN_METER_TRIGGER_GAP,
  TOKEN_METER_TRIGGER_PAD_X,
  TOKEN_METER_TRIGGER_PAD_Y,
  TOKEN_METER_TRIGGER_RADIUS,
  TOKEN_METER_WARNING_PCT,
  formatCompactTokens,
  formatTokenMeterCost,
  formatTokenMeterSpeed,
  hasTokenMeterTelemetry,
  normalizeTokenMeterPct,
  resolveTokenMeterBreakdown,
  resolveTokenMeterCopy,
  resolveTokenMeterPct,
  resolveTokenMeterRingColorToken,
  resolveTokenMeterRingTone,
  resolveTokenMeterSegments,
  safeTokenMeterMax,
  tokenMeterLook,
  tokenMeterTriggerAriaLabel,
  toneColor,
} from "nsh-tone";
import type { ToneTokenBreakdown } from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;

const MAIN_BREAKDOWN: ToneTokenBreakdown = { system: 4200, history: 18400, files: 21000, output: 4600 };
const ZH_BREAKDOWN: ToneTokenBreakdown = { system: 10000, history: 40000, files: 30000, output: 10000 };

test("token meter foundation: constants, copy, percent, compact counts, segments and look styles", () => {
  // Constants.
  expect(TOKEN_METER_RING_RADIUS).toBe(6.5);
  expect(TOKEN_METER_RING_STROKE).toBe(2.2);
  expect(TOKEN_METER_RING_SIZE).toBe(16);
  expect(TOKEN_METER_WARNING_PCT).toBe(68);
  expect(TOKEN_METER_DANGER_PCT).toBe(85);
  expect(TOKEN_METER_POPOVER_WIDTH).toBe(288);
  expect(TOKEN_METER_POPOVER_PAD).toBe(14);
  expect(TOKEN_METER_BODY_GAP).toBe(12);
  expect(TOKEN_METER_ROW_GAP).toBe(6);
  expect(TOKEN_METER_SECTION_PAD_TOP).toBe(10);
  expect(TOKEN_METER_BAR_HEIGHT).toBe(8);
  expect(TOKEN_METER_DOT_SIZE).toBe(8);
  expect(TOKEN_METER_TRIGGER_PAD_X).toBe(10);
  expect(TOKEN_METER_TRIGGER_PAD_Y).toBe(4);
  expect(TOKEN_METER_TRIGGER_GAP).toBe(8);
  expect(TOKEN_METER_TRIGGER_RADIUS).toBe(10);
  expect(TOKEN_METER_COST_PAD_START).toBe(8);
  expect(TOKEN_METER_ACTIVE_OPACITY).toBe(0.86);
  expect(TOKEN_METER_SYSTEM_RATIO).toBe(0.14);
  expect(TOKEN_METER_HISTORY_RATIO).toBe(0.32);
  expect(TOKEN_METER_FILES_RATIO).toBe(0.42);
  expect(TOKEN_METER_SYSTEM_TOKEN).toBe("tone-chart-1");
  expect(TOKEN_METER_HISTORY_TOKEN).toBe("tone-chart-2");
  expect(TOKEN_METER_FILES_TOKEN).toBe("tone-chart-4");
  expect(TOKEN_METER_OUTPUT_TOKEN).toBe("tone-chart-3");

  // Copy.
  expect(resolveTokenMeterCopy()).toEqual({
    title: "Context Usage",
    system: "System",
    history: "History",
    files: "Files",
    output: "Output",
    cache: "Cache",
    cost: "Cost",
    speed: "Speed",
    manageBudget: "Manage context budget",
  });
  expect(resolveTokenMeterCopy("en")).toEqual(resolveTokenMeterCopy());
  expect(resolveTokenMeterCopy("zh")).toEqual({
    title: "上下文用量",
    system: "系统提示",
    history: "对话历史",
    files: "上下文文件",
    output: "模型输出",
    cache: "缓存命中",
    cost: "预估费用",
    speed: "吞吐",
    manageBudget: "管理上下文预算",
  });
  expect(resolveTokenMeterCopy("zh-CN").title).toBe("上下文用量");
  expect(resolveTokenMeterCopy("ZH-TW").cache).toBe("缓存命中");

  // Percent helpers.
  expect(safeTokenMeterMax(128000)).toBe(128000);
  expect(safeTokenMeterMax(0)).toBe(1);
  expect(safeTokenMeterMax(-5)).toBe(1);
  expect(safeTokenMeterMax(Number.NaN)).toBe(1);
  expect(safeTokenMeterMax(Number.POSITIVE_INFINITY)).toBe(1);
  expect(resolveTokenMeterPct(48200, 128000)).toBe(38);
  expect(resolveTokenMeterPct(90000, 128000)).toBe(70);
  expect(resolveTokenMeterPct(120000, 128000)).toBe(94);
  expect(resolveTokenMeterPct(0, 0)).toBe(0);
  expect(resolveTokenMeterPct(1, 0)).toBe(100);
  expect(resolveTokenMeterPct(999, 100)).toBe(100);
  expect(resolveTokenMeterPct(-50, 100)).toBe(0);
  expect(resolveTokenMeterPct(Number.NaN, 100)).toBe(0);
  expect(resolveTokenMeterPct(48200, Number.NaN)).toBe(100);
  expect(resolveTokenMeterPct(48200, -10)).toBe(100);
  expect(normalizeTokenMeterPct(0.78)).toBe(78);
  expect(normalizeTokenMeterPct(0.5)).toBe(50);
  expect(normalizeTokenMeterPct(1)).toBe(100);
  expect(normalizeTokenMeterPct(0)).toBe(0);
  expect(normalizeTokenMeterPct(78)).toBe(78);
  expect(normalizeTokenMeterPct(95)).toBe(95);
  expect(normalizeTokenMeterPct(120)).toBe(100);
  expect(normalizeTokenMeterPct(-0.2)).toBe(0);
  expect(normalizeTokenMeterPct(Number.NaN)).toBe(0);
  expect(normalizeTokenMeterPct(Number.POSITIVE_INFINITY)).toBe(0);

  // Ring thresholds.
  expect(resolveTokenMeterRingTone(0)).toBe("neutral");
  expect(resolveTokenMeterRingTone(67)).toBe("neutral");
  expect(resolveTokenMeterRingTone(68)).toBe("warning");
  expect(resolveTokenMeterRingTone(84)).toBe("warning");
  expect(resolveTokenMeterRingTone(85)).toBe("destructive");
  expect(resolveTokenMeterRingTone(100)).toBe("destructive");
  expect(resolveTokenMeterRingColorToken(0)).toBe("tone-chart-1");
  expect(resolveTokenMeterRingColorToken(67)).toBe("tone-chart-1");
  expect(resolveTokenMeterRingColorToken(68)).toBe("tone-warning");
  expect(resolveTokenMeterRingColorToken(84)).toBe("tone-warning");
  expect(resolveTokenMeterRingColorToken(85)).toBe("tone-danger");
  expect(resolveTokenMeterRingColorToken(100)).toBe("tone-danger");

  // Compact counts.
  expect(formatCompactTokens(0)).toBe("0");
  expect(formatCompactTokens(999)).toBe("999");
  expect(formatCompactTokens(1000)).toBe("1.0k");
  expect(formatCompactTokens(1500)).toBe("1.5k");
  expect(formatCompactTokens(48200)).toBe("48.2k");
  expect(formatCompactTokens(99949)).toBe("99.9k");
  expect(formatCompactTokens(100000)).toBe("100k");
  expect(formatCompactTokens(128000)).toBe("128k");
  expect(formatCompactTokens(1000000)).toBe("1.0M");
  expect(formatCompactTokens(2500000)).toBe("2.5M");

  // Default / explicit breakdown.
  expect(resolveTokenMeterBreakdown(48200)).toEqual({
    system: 6748,
    history: 15424,
    files: 20244,
    output: 5784,
  });
  expect(resolveTokenMeterBreakdown(100)).toEqual({ system: 14, history: 32, files: 42, output: 12 });
  expect(resolveTokenMeterBreakdown(0)).toEqual({ system: 0, history: 0, files: 0, output: 0 });
  expect(resolveTokenMeterBreakdown(Number.NaN)).toEqual({ system: 0, history: 0, files: 0, output: 0 });
  expect(resolveTokenMeterBreakdown(48200, MAIN_BREAKDOWN)).toBe(MAIN_BREAKDOWN);

  // Segments: explicit breakdown, locale labels and cumulative placement.
  const mainSegs = resolveTokenMeterSegments(48200, 128000, MAIN_BREAKDOWN, "en");
  expect(mainSegs.map((s) => s.id)).toEqual(["system", "history", "files", "output"]);
  expect(mainSegs.map((s) => s.label)).toEqual(["System", "History", "Files", "Output"]);
  expect(mainSegs.map((s) => s.tokens)).toEqual([4200, 18400, 21000, 4600]);
  expect(mainSegs.map((s) => s.colorToken)).toEqual([
    "tone-chart-1",
    "tone-chart-2",
    "tone-chart-4",
    "tone-chart-3",
  ]);
  expect(mainSegs[0]!.leftPct).toBeCloseTo(0, 8);
  expect(mainSegs[0]!.widthPct).toBeCloseTo(3.28125, 8);
  expect(mainSegs[1]!.leftPct).toBeCloseTo(3.28125, 8);
  expect(mainSegs[1]!.widthPct).toBeCloseTo(14.375, 8);
  expect(mainSegs[2]!.leftPct).toBeCloseTo(17.65625, 8);
  expect(mainSegs[2]!.widthPct).toBeCloseTo(16.40625, 8);
  expect(mainSegs[3]!.leftPct).toBeCloseTo(34.0625, 8);
  expect(mainSegs[3]!.widthPct).toBeCloseTo(3.59375, 8);

  const zhSegs = resolveTokenMeterSegments(90000, 128000, ZH_BREAKDOWN, "zh-CN");
  expect(zhSegs.map((s) => s.label)).toEqual(["系统提示", "对话历史", "上下文文件", "模型输出"]);
  expect(zhSegs[0]!.leftPct).toBeCloseTo(0, 8);
  expect(zhSegs[0]!.widthPct).toBeCloseTo(7.8125, 8);
  expect(zhSegs[3]!.leftPct + zhSegs[3]!.widthPct).toBeCloseTo(70.3125, 8);

  // Default breakdown sum matches used tokens.
  const defaultSegs = resolveTokenMeterSegments(48200, 128000, undefined, "en");
  expect(defaultSegs.map((s) => s.tokens)).toEqual([6748, 15424, 20244, 5784]);
  expect(defaultSegs.reduce((sum, s) => sum + s.widthPct, 0)).toBeCloseTo(37.65625, 8);

  // Clamping at 100%, zero/negative tokens and degenerate scales.
  const clamped = resolveTokenMeterSegments(
    160000,
    128000,
    { system: 100000, history: 50000, files: 10000, output: 0 },
    "en",
  );
  expect(clamped[0]!.widthPct).toBeCloseTo(78.125, 8);
  expect(clamped[1]!.leftPct).toBeCloseTo(78.125, 8);
  expect(clamped[1]!.widthPct).toBeCloseTo(21.875, 8);
  expect(clamped[2]!.leftPct).toBeCloseTo(100, 8);
  expect(clamped[2]!.widthPct).toBe(0);
  expect(clamped[3]!.widthPct).toBe(0);
  const degenerate = resolveTokenMeterSegments(
    1,
    0,
    { system: 1, history: 0, files: 0, output: 0 },
    "en",
  );
  expect(degenerate[0]!.widthPct).toBe(100);
  expect(degenerate[1]!.widthPct).toBe(0);
  const negative = resolveTokenMeterSegments(
    0,
    100,
    { system: -100, history: 100, files: 0, output: 0 },
    "en",
  );
  expect(negative[0]!.widthPct).toBe(0);
  expect(negative[1]!.leftPct).toBe(0);
  expect(negative[1]!.widthPct).toBe(100);

  // Cost, speed, telemetry and aria label.
  expect(formatTokenMeterCost(0.14)).toBe("$0.140");
  expect(formatTokenMeterCost(0.5)).toBe("$0.500");
  expect(formatTokenMeterCost(0)).toBe("$0.000");
  expect(formatTokenMeterCost(1.2)).toBe("$1.200");
  expect(formatTokenMeterCost(Number.NaN)).toBe("$0.000");
  expect(formatTokenMeterSpeed(92)).toBe("92 t/s");
  expect(formatTokenMeterSpeed(0)).toBe("0 t/s");
  expect(formatTokenMeterSpeed(42.5)).toBe("42.5 t/s");
  expect(formatTokenMeterSpeed(Number.NaN)).toBe("0 t/s");
  expect(hasTokenMeterTelemetry({})).toBe(false);
  expect(hasTokenMeterTelemetry({ cacheHitRate: 0 })).toBe(true);
  expect(hasTokenMeterTelemetry({ estimatedCostUsd: 0 })).toBe(true);
  expect(hasTokenMeterTelemetry({ tokensPerSec: 0 })).toBe(true);
  expect(tokenMeterTriggerAriaLabel(48200, 128000, 38)).toBe("38% 48.2k / 128k");
  expect(tokenMeterTriggerAriaLabel(48200, 128000, 38, 0.14)).toBe("38% 48.2k / 128k $0.140");

  // Look styles (light tokens).
  const look = tokenMeterLook({ style: { marginTop: 2 } });
  const trigger = rec(look.triggerStyle);
  expect(trigger.flexDirection).toBe("row");
  expect(trigger.alignItems).toBe("center");
  expect(trigger.gap).toBe(8);
  expect(trigger.paddingHorizontal).toBe(10);
  expect(trigger.paddingVertical).toBe(4);
  expect(trigger.borderRadius).toBe(10);
  expect(trigger.borderWidth).toBe(1);
  expect(trigger.borderColor).toBe("#e8e8ebff");
  expect(trigger.backgroundColor).toBe("#ffffffff");
  expect(trigger.transitionProperty).toBe("border-color");
  expect(trigger.marginTop).toBe(2);
  expect(rec(look.triggerHoverStyle).borderColor).toBe(toneColor("tone-border-hover"));
  expect(String(rec(look.triggerFocusVisibleStyle).boxShadow)).toContain("0 0");
  expect(rec(look.triggerActiveStyle).opacity).toBe(0.86);
  const ringWrap = rec(look.ringWrapStyle);
  expect(ringWrap.width).toBe(16);
  expect(ringWrap.height).toBe(16);
  expect(ringWrap.alignItems).toBe("center");
  expect(ringWrap.justifyContent).toBe("center");
  const pctStyle = rec(look.triggerPctStyle);
  expect(pctStyle.fontSize).toBe(13);
  expect(pctStyle.lineHeight).toBe(19.5);
  expect(pctStyle.fontWeight).toBe(600);
  expect(pctStyle.color).toBe("#09090bff");
  expect(pctStyle.fontVariant).toEqual(["tabular-nums"]);
  const countsStyle = rec(look.triggerCountsStyle);
  expect(countsStyle.fontSize).toBe(13);
  expect(countsStyle.lineHeight).toBe(19.5);
  expect(countsStyle.color).toBe("#4c4c52ff");
  expect(countsStyle.fontVariant).toEqual(["tabular-nums"]);
  const costStyle = rec(look.triggerCostStyle);
  expect(costStyle.fontSize).toBe(13);
  expect(costStyle.color).toBe("#5e5e65ff");
  expect(costStyle.fontVariant).toEqual(["tabular-nums"]);
  expect(costStyle.borderLeftWidth).toBe(1);
  expect(costStyle.borderLeftColor).toBe("#e8e8ebff");
  expect(costStyle.paddingLeft).toBe(8);
  expect(rec(look.popoverStyle).padding).toBe(14);
  const body = rec(look.bodyStyle);
  expect(body.flexDirection).toBe("column");
  expect(body.gap).toBe(12);
  expect(body.minWidth).toBe(0);
  const header = rec(look.headerStyle);
  expect(header.flexDirection).toBe("row");
  expect(header.alignItems).toBe("center");
  expect(header.justifyContent).toBe("space-between");
  expect(header.gap).toBe(8);
  const title = rec(look.titleStyle);
  expect(title.fontSize).toBe(14);
  expect(title.lineHeight).toBe(21);
  expect(title.fontWeight).toBe(600);
  expect(title.color).toBe("#09090bff");
  const model = rec(look.modelStyle);
  expect(model.fontFamily).toContain("ui-monospace");
  expect(model.fontSize).toBe(13);
  expect(model.lineHeight).toBe(19.5);
  expect(model.color).toBe("#323236ff");
  expect(model.backgroundColor).toBe(toneColor("tone-bg-muted"));
  expect(model.borderRadius).toBe(6);
  expect(model.paddingHorizontal).toBe(6);
  expect(model.paddingVertical).toBe(2);
  const bar = rec(look.barStyle);
  expect(bar.position).toBe("relative");
  expect(bar.height).toBe(8);
  expect(bar.width).toBe("100%");
  expect(bar.borderRadius).toBe(9999);
  expect(bar.overflow).toBe("hidden");
  expect(bar.backgroundColor).toBe(toneColor("tone-bg-muted"));
  const layer = rec(look.barLayerStyle({ colorToken: "tone-chart-4", leftPct: 0, widthPct: 37.65625 }));
  expect(layer.position).toBe("absolute");
  expect(layer.top).toBe(0);
  expect(layer.bottom).toBe(0);
  expect(layer.left).toBe(0);
  expect(layer.right).toBe(0);
  expect(layer.backgroundColor).toBe(toneColor("tone-chart-4"));
  expect(layer.transform).toBe("scaleX(0.3765625)");
  expect(layer.transformOrigin).toBe("left center");
  expect(layer.transitionProperty).toBe("transform");
  const layerMid = rec(look.barLayerStyle({ colorToken: "tone-chart-1", leftPct: 3.28125, widthPct: 14.375 }));
  expect(layerMid.transform).toBe("scaleX(0.1765625)");
  const breakdown = rec(look.breakdownStyle);
  expect(breakdown.flexDirection).toBe("column");
  expect(breakdown.gap).toBe(6);
  const row = rec(look.breakdownRowStyle);
  expect(row.flexDirection).toBe("row");
  expect(row.alignItems).toBe("center");
  expect(row.justifyContent).toBe("space-between");
  expect(row.gap).toBe(8);
  const rowLeft = rec(look.breakdownLeftStyle);
  expect(rowLeft.flexDirection).toBe("row");
  expect(rowLeft.alignItems).toBe("center");
  expect(rowLeft.gap).toBe(8);
  const dot = rec(look.breakdownDotStyle("tone-chart-4"));
  expect(dot.width).toBe(8);
  expect(dot.height).toBe(8);
  expect(dot.borderRadius).toBe(4);
  expect(dot.backgroundColor).toBe(toneColor("tone-chart-4"));
  const label = rec(look.breakdownLabelStyle);
  expect(label.fontSize).toBe(13);
  expect(label.lineHeight).toBe(19.5);
  expect(label.color).toBe("#323236ff");
  expect(label.fontVariant).toEqual(["tabular-nums"]);
  const value = rec(look.breakdownValueStyle);
  expect(value.fontSize).toBe(13);
  expect(value.lineHeight).toBe(19.5);
  expect(value.fontWeight).toBe(500);
  expect(value.color).toBe("#09090bff");
  expect(value.fontVariant).toEqual(["tabular-nums"]);
  const telemetry = rec(look.telemetryStyle);
  expect(telemetry.flexDirection).toBe("row");
  expect(telemetry.gap).toBe(8);
  expect(telemetry.borderTopWidth).toBe(1);
  expect(telemetry.borderTopColor).toBe("#e8e8ebff");
  expect(telemetry.paddingTop).toBe(10);
  const cell = rec(look.telemetryCellStyle);
  expect(cell.flexDirection).toBe("column");
  expect(cell.alignItems).toBe("center");
  expect(cell.flexGrow).toBe(1);
  expect(cell.flexShrink).toBe(1);
  expect(cell.flexBasis).toBe(0);
  expect(cell.minWidth).toBe(0);
  const tLabel = rec(look.telemetryLabelStyle);
  expect(tLabel.fontSize).toBe(13);
  expect(tLabel.lineHeight).toBe(19.5);
  expect(tLabel.color).toBe("#5e5e65ff");
  expect(tLabel.textAlign).toBe("center");
  const tValue = rec(look.telemetryValueStyle);
  expect(tValue.fontSize).toBe(14);
  expect(tValue.lineHeight).toBe(21);
  expect(tValue.fontWeight).toBe(600);
  expect(tValue.color).toBe("#09090bff");
  expect(tValue.fontVariant).toEqual(["tabular-nums"]);
  expect(tValue.textAlign).toBe("center");
  const tray = rec(look.trayStyle);
  expect(tray.borderTopWidth).toBe(1);
  expect(tray.borderTopColor).toBe("#e8e8ebff");
  expect(tray.paddingTop).toBe(10);
  expect(rec(look.trayButtonStyle).width).toBe("100%");
  expect(look.barTrackToken).toBe(toneColor("tone-bg-muted"));
  expect(look.ink).toBe("#09090bff");
  expect(look.secondaryInk).toBe("#323236ff");
  expect(look.mutedInk).toBe("#4c4c52ff");
  expect(look.faintInk).toBe("#5e5e65ff");
});

test("ToneTokenMeter renders triggers, opens a localized breakdown popover and exposes telemetry", async () => {
  const app = await open("./entries/token-meter.tsx", { colorScheme: "light", width: 720, height: 1500, platform: "linux" });
  await app.waitFor("id:tk-main-trigger", { timeout: 3000 });
  await app.wait(250);

  // Triggers: percent, compact counts, optional cost chip, ring box and accessible names.
  expect(app.layout("id:tk-main-trigger")).toMatchObject({ x: 354, y: 16, width: 222, height: 30 });
  const mainTriggerStyle = app.viewStyle("id:tk-main-trigger")!;
  expect(mainTriggerStyle.backgroundColor).toBe("#ffffffff");
  expect(mainTriggerStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(mainTriggerStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(mainTriggerStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.layout("id:tk-main-ring")).toMatchObject({ x: 365, y: 23, width: 16, height: 16 });
  expect(app.texts("id:tk-main-pct")).toEqual(["38%"]);
  expect(app.texts("id:tk-main-counts")).toEqual(["48.2k / 128k"]);
  expect(app.layout("id:tk-main-trigger-cost")).toMatchObject({ x: 513, y: 21, width: 52, height: 20 });
  expect(app.texts("id:tk-main-trigger-cost")).toEqual(["$0.140"]);
  const pctSpan = app.spanStyle("id:tk-main-pct >> text:38%")!;
  expect(pctSpan.color).toBe("#09090bff");
  expect(pctSpan.fontSize).toBe(13);
  expect(pctSpan.fontWeight).toBe(600);
  expect(pctSpan.lineHeight).toBe(19.5);
  const countsSpan = app.spanStyle("id:tk-main-counts >> text:48.2k / 128k")!;
  expect(countsSpan.color).toBe("#4c4c52ff");
  expect(countsSpan.fontSize).toBe(13);
  expect(countsSpan.lineHeight).toBe(19.5);
  expect(app.spanStyle("id:tk-main-trigger-cost >> text:$0.140")!.color).toBe("#5e5e65ff");
  const mainAcc = app.accessibility("id:tk-main-trigger")!;
  expect(mainAcc.role).toBe("button");
  expect(mainAcc.label).toBe("38% 48.2k / 128k $0.140");

  expect(app.layout("id:tk-default-trigger")).toMatchObject({ x: 16, y: 86, width: 162, height: 29 });
  expect(app.layout("id:tk-default-ring")).toMatchObject({ x: 27, y: 93, width: 16, height: 16 });
  expect(app.texts("id:tk-default-pct")).toEqual(["38%"]);
  expect(app.texts("id:tk-default-counts")).toEqual(["48.2k / 128k"]);
  expect(app.shows("id:tk-default-trigger-cost")).toBe(false);
  expect(app.accessibility("id:tk-default-trigger")!.label).toBe("38% 48.2k / 128k");

  expect(app.layout("id:tk-zh-trigger")).toMatchObject({ x: 354, y: 135, width: 222, height: 30 });
  expect(app.texts("id:tk-zh-pct")).toEqual(["70%"]);
  expect(app.texts("id:tk-zh-counts")).toEqual(["90.0k / 128k"]);
  expect(app.texts("id:tk-zh-trigger-cost")).toEqual(["$0.500"]);
  expect(app.accessibility("id:tk-zh-trigger")!.label).toBe("70% 90.0k / 128k $0.500");

  expect(app.layout("id:tk-danger-trigger")).toMatchObject({ x: 16, y: 205, width: 155, height: 30 });
  expect(app.texts("id:tk-danger-pct")).toEqual(["94%"]);
  expect(app.texts("id:tk-danger-counts")).toEqual(["120k / 128k"]);
  expect(app.shows("id:tk-danger-trigger-cost")).toBe(false);
  expect(app.accessibility("id:tk-danger-trigger")!.label).toBe("94% 120k / 128k");

  expect(app.layout("id:tk-zero-trigger")).toMatchObject({ x: 16, y: 255, width: 105, height: 29 });
  expect(app.texts("id:tk-zero-pct")).toEqual(["0%"]);
  expect(app.texts("id:tk-zero-counts")).toEqual(["0 / 0"]);
  expect(app.texts("id:tk-main-log")).toEqual(["tray:0 | none"]);
  expect(app.shows("id:tk-main-popover")).toBe(false);

  // Open main popover: 288×296 card aligned to the trigger's end edge.
  await app.press("id:tk-main-trigger");
  await app.waitUntil(() => app.shows("id:tk-main-popover"), { timeout: 3000 });
  await app.wait(350);
  expect(app.layout("id:tk-main-popover")).toMatchObject({ x: 288, y: 54, width: 288, height: 296 });
  const popoverStyle = app.viewStyle("id:tk-main-popover")!;
  expect(popoverStyle.backgroundColor).toBe("#ffffffff");
  expect(popoverStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(popoverStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.layout("id:tk-main-body")).toMatchObject({ x: 303, y: 69, width: 258, height: 266 });
  expect(app.layout("id:tk-main-header")).toMatchObject({ x: 303, y: 69, width: 258, height: 24 });
  expect(app.layout("id:tk-main-title")).toMatchObject({ x: 303, y: 70, width: 101, height: 21 });
  expect(app.texts("id:tk-main-title")).toEqual(["Context Usage"]);
  const titleSpan = app.spanStyle("id:tk-main-title >> text:Context Usage")!;
  expect(titleSpan.fontSize).toBe(14);
  expect(titleSpan.fontWeight).toBe(600);
  expect(titleSpan.lineHeight).toBe(21);
  expect(titleSpan.color).toBe("#09090bff");
  expect(app.layout("id:tk-main-model")).toMatchObject({ x: 427, y: 69, width: 134, height: 24 });
  expect(app.texts("id:tk-main-model")).toEqual(["claude-sonnet-4.5"]);
  const modelStyle = app.viewStyle("id:tk-main-model")!;
  expect(modelStyle.backgroundColor).toBe("#09090b0b");
  expect(modelStyle.cornerRadii).toEqual([6, 6, 6, 6]);
  const modelSpan = app.spanStyle("id:tk-main-model >> text:claude-sonnet-4.5")!;
  expect(modelSpan.color).toBe("#323236ff");
  expect(modelSpan.fontSize).toBe(13);
  expect(modelSpan.lineHeight).toBe(19.5);
  expect(modelSpan.fontFamily).toContain("ui-monospace");

  // Segmented bar: 258×8 track on muted fill, four full-size absolute layers in segment colours.
  expect(app.layout("id:tk-main-bar")).toMatchObject({ x: 303, y: 105, width: 258, height: 8 });
  const barStyle = app.viewStyle("id:tk-main-bar")!;
  expect(barStyle.backgroundColor).toBe("#09090b0b");
  expect(barStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  for (const [id, color] of [
    ["system", "#09090bff"],
    ["history", "#52525bff"],
    ["files", "#e54d2eff"],
    ["output", "#8c8c91ff"],
  ] as const) {
    expect(app.layout(`id:tk-main-bar-${id}`)).toMatchObject({ x: 303, y: 105, width: 258, height: 8 });
    expect(app.viewStyle(`id:tk-main-bar-${id}`)!.backgroundColor).toBe(color);
  }

  // Breakdown: four rows, coloured dots and compact token counts.
  expect(app.layout("id:tk-main-breakdown")).toMatchObject({ x: 303, y: 125, width: 258, height: 96 });
  expect(app.layout("id:tk-main-row-system")).toMatchObject({ x: 303, y: 125, width: 258, height: 19 });
  expect(app.layout("id:tk-main-row-system-dot")).toMatchObject({ x: 303, y: 130, width: 8, height: 8 });
  expect(app.viewStyle("id:tk-main-row-system-dot")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:tk-main-row-history-dot")!.backgroundColor).toBe("#52525bff");
  expect(app.viewStyle("id:tk-main-row-files-dot")!.backgroundColor).toBe("#e54d2eff");
  expect(app.viewStyle("id:tk-main-row-output-dot")!.backgroundColor).toBe("#8c8c91ff");
  expect(app.layout("id:tk-main-row-system-label")).toMatchObject({ x: 319, y: 125, width: 43, height: 19 });
  expect(app.layout("id:tk-main-row-system-tokens")).toMatchObject({ x: 532, y: 125, width: 29, height: 19 });
  expect(app.texts("id:tk-main-row-system-label")).toEqual(["System"]);
  expect(app.texts("id:tk-main-row-system-tokens")).toEqual(["4.2k"]);
  expect(app.texts("id:tk-main-row-history-label")).toEqual(["History"]);
  expect(app.texts("id:tk-main-row-history-tokens")).toEqual(["18.4k"]);
  expect(app.texts("id:tk-main-row-files-label")).toEqual(["Files"]);
  expect(app.texts("id:tk-main-row-files-tokens")).toEqual(["21.0k"]);
  expect(app.texts("id:tk-main-row-output-label")).toEqual(["Output"]);
  expect(app.texts("id:tk-main-row-output-tokens")).toEqual(["4.6k"]);
  const labelSpan = app.spanStyle("id:tk-main-row-system-label >> text:System")!;
  expect(labelSpan.color).toBe("#323236ff");
  expect(labelSpan.fontSize).toBe(13);
  expect(labelSpan.lineHeight).toBe(19.5);
  const valueSpan = app.spanStyle("id:tk-main-row-system-tokens >> text:4.2k")!;
  expect(valueSpan.color).toBe("#09090bff");
  expect(valueSpan.fontSize).toBe(13);
  expect(valueSpan.fontWeight).toBe(500);
  expect(valueSpan.lineHeight).toBe(19.5);

  // Telemetry strip: three equal cells with labels over values.
  expect(app.layout("id:tk-main-telemetry")).toMatchObject({ x: 303, y: 233, width: 258, height: 51 });
  expect(app.layout("id:tk-main-stat-cache")).toMatchObject({ x: 303, y: 244, width: 81, height: 40 });
  expect(app.layout("id:tk-main-stat-cost")).toMatchObject({ x: 392, y: 244, width: 80, height: 40 });
  expect(app.layout("id:tk-main-stat-speed")).toMatchObject({ x: 480, y: 244, width: 81, height: 40 });
  expect(app.layout("id:tk-main-stat-cache-label")).toMatchObject({ x: 325, y: 244, width: 36, height: 19 });
  expect(app.layout("id:tk-main-stat-cache-value")).toMatchObject({ x: 331, y: 263, width: 24, height: 21 });
  expect(app.texts("id:tk-main-stat-cache-label")).toEqual(["Cache"]);
  expect(app.texts("id:tk-main-stat-cache-value")).toEqual(["78%"]);
  expect(app.texts("id:tk-main-stat-cost-label")).toEqual(["Cost"]);
  expect(app.texts("id:tk-main-stat-cost-value")).toEqual(["$0.140"]);
  expect(app.texts("id:tk-main-stat-speed-label")).toEqual(["Speed"]);
  expect(app.texts("id:tk-main-stat-speed-value")).toEqual(["92 t/s"]);
  const cacheLabelSpan = app.spanStyle("id:tk-main-stat-cache-label >> text:Cache")!;
  expect(cacheLabelSpan.color).toBe("#5e5e65ff");
  expect(cacheLabelSpan.fontSize).toBe(13);
  expect(cacheLabelSpan.lineHeight).toBe(19.5);
  const cacheValueSpan = app.spanStyle("id:tk-main-stat-cache-value >> text:78%")!;
  expect(cacheValueSpan.color).toBe("#09090bff");
  expect(cacheValueSpan.fontSize).toBe(14);
  expect(cacheValueSpan.fontWeight).toBe(600);
  expect(cacheValueSpan.lineHeight).toBe(21);

  // Tray button: full-width sm secondary button with icon and reader label.
  expect(app.layout("id:tk-main-tray")).toMatchObject({ x: 303, y: 296, width: 258, height: 39 });
  expect(app.layout("id:tk-main-open-tray")).toMatchObject({ x: 303, y: 307, width: 258, height: 28 });
  expect(app.texts("id:tk-main-open-tray")).toEqual(["Manage context budget"]);
  expect(app.accessibility("id:tk-main-open-tray")!.label).toBe("Manage context budget");
});

test("ToneTokenMeter tray callback, default breakdown, zh copy, partial telemetry and zero state", async () => {
  const app = await open("./entries/token-meter.tsx", { colorScheme: "light", width: 720, height: 1500, platform: "linux" });
  await app.waitFor("id:tk-main-trigger", { timeout: 3000 });

  // Main tray button calls onOpenTray and leaves the popover open; trigger toggles closed.
  await app.press("id:tk-main-trigger");
  await app.waitUntil(() => app.shows("id:tk-main-popover"), { timeout: 3000 });
  await app.press("id:tk-main-open-tray");
  await app.waitUntil(() => app.texts("id:tk-main-log")[0] === "tray:1 | tray:1", { timeout: 2000 });
  expect(app.shows("id:tk-main-popover")).toBe(true);
  await app.press("id:tk-main-trigger");
  await app.waitUntil(() => !app.shows("id:tk-main-popover"), { timeout: 3000 });
  expect(app.shows("id:tk-main-popover")).toBe(false);

  // Default breakdown (no telemetry, model or tray): 14/32/42/remainder of 48,200.
  await app.press("id:tk-default-trigger");
  await app.waitUntil(() => app.shows("id:tk-default-popover"), { timeout: 3000 });
  await app.wait(250);
  expect(app.layout("id:tk-default-popover")).toMatchObject({ x: 16, y: 123, width: 288, height: 179 });
  expect(app.texts("id:tk-default-title")).toEqual(["Context Usage"]);
  expect(app.shows("id:tk-default-model")).toBe(false);
  expect(app.shows("id:tk-default-telemetry")).toBe(false);
  expect(app.shows("id:tk-default-tray")).toBe(false);
  expect(app.texts("id:tk-default-row-system-label")).toEqual(["System"]);
  expect(app.texts("id:tk-default-row-system-tokens")).toEqual(["6.7k"]);
  expect(app.texts("id:tk-default-row-history-label")).toEqual(["History"]);
  expect(app.texts("id:tk-default-row-history-tokens")).toEqual(["15.4k"]);
  expect(app.texts("id:tk-default-row-files-label")).toEqual(["Files"]);
  expect(app.texts("id:tk-default-row-files-tokens")).toEqual(["20.2k"]);
  expect(app.texts("id:tk-default-row-output-label")).toEqual(["Output"]);
  expect(app.texts("id:tk-default-row-output-tokens")).toEqual(["5.8k"]);
  expect(app.layout("id:tk-default-bar")).toMatchObject({ x: 31, y: 171, width: 258, height: 8 });
  await app.press("id:tk-default-trigger");
  await app.waitUntil(() => !app.shows("id:tk-default-popover"), { timeout: 3000 });

  // Chinese popover: localized title, model chip, rows, telemetry labels and tray button.
  await app.press("id:tk-zh-trigger");
  await app.waitUntil(() => app.shows("id:tk-zh-popover"), { timeout: 3000 });
  await app.wait(250);
  expect(app.layout("id:tk-zh-popover")).toMatchObject({ x: 288, y: 173, width: 288, height: 296 });
  expect(app.layout("id:tk-zh-body")).toMatchObject({ x: 303, y: 188, width: 258, height: 266 });
  expect(app.layout("id:tk-zh-header")).toMatchObject({ x: 303, y: 188, width: 258, height: 24 });
  expect(app.layout("id:tk-zh-title")).toMatchObject({ x: 303, y: 189, width: 39, height: 21 });
  expect(app.layout("id:tk-zh-model")).toMatchObject({ x: 491, y: 188, width: 70, height: 24 });
  expect(app.texts("id:tk-zh-title")).toEqual(["上下文用量"]);
  expect(app.texts("id:tk-zh-model")).toEqual(["tone-pro"]);
  const zhRows = [
    ["system", "系统提示", "10.0k"],
    ["history", "对话历史", "40.0k"],
    ["files", "上下文文件", "30.0k"],
    ["output", "模型输出", "10.0k"],
  ] as const;
  for (const [id, label, tokens] of zhRows) {
    expect(app.texts(`id:tk-zh-row-${id}-label`)).toEqual([label]);
    expect(app.texts(`id:tk-zh-row-${id}-tokens`)).toEqual([tokens]);
    expect(app.viewStyle(`id:tk-zh-row-${id}-dot`)!.backgroundColor).toBe(
      { system: "#09090bff", history: "#52525bff", files: "#e54d2eff", output: "#8c8c91ff" }[id],
    );
  }
  expect(app.texts("id:tk-zh-stat-cache-label")).toEqual(["缓存命中"]);
  expect(app.texts("id:tk-zh-stat-cache-value")).toEqual(["95%"]);
  expect(app.texts("id:tk-zh-stat-cost-label")).toEqual(["预估费用"]);
  expect(app.texts("id:tk-zh-stat-cost-value")).toEqual(["$0.500"]);
  expect(app.texts("id:tk-zh-stat-speed-label")).toEqual(["吞吐"]);
  expect(app.texts("id:tk-zh-stat-speed-value")).toEqual(["42 t/s"]);
  expect(app.layout("id:tk-zh-telemetry")).toMatchObject({ x: 303, y: 352, width: 258, height: 51 });
  expect(app.layout("id:tk-zh-stat-cost")).toMatchObject({ x: 392, y: 363, width: 80, height: 40 });
  expect(app.layout("id:tk-zh-stat-speed")).toMatchObject({ x: 480, y: 363, width: 81, height: 40 });
  expect(app.texts("id:tk-zh-open-tray")).toEqual(["管理上下文预算"]);
  expect(app.layout("id:tk-zh-open-tray")).toMatchObject({ x: 303, y: 426, width: 258, height: 28 });
  expect(app.accessibility("id:tk-zh-open-tray")!.label).toBe("管理上下文预算");
  await app.press("id:tk-zh-open-tray");
  await app.waitUntil(() => app.texts("id:tk-zh-log")[0] === "tray:1 | tray:1", { timeout: 2000 });
  await app.press("id:tk-zh-trigger");
  await app.waitUntil(() => !app.shows("id:tk-zh-popover"), { timeout: 3000 });

  // Partial telemetry: only the cache cell renders content; cost / speed slots stay empty.
  await app.press("id:tk-danger-trigger");
  await app.waitUntil(() => app.shows("id:tk-danger-popover"), { timeout: 3000 });
  await app.wait(250);
  expect(app.layout("id:tk-danger-popover")).toMatchObject({ x: 16, y: 243, width: 288, height: 243 });
  expect(app.texts("id:tk-danger-title")).toEqual(["Context Usage"]);
  expect(app.shows("id:tk-danger-model")).toBe(false);
  expect(app.shows("id:tk-danger-tray")).toBe(false);
  expect(app.layout("id:tk-danger-telemetry")).toMatchObject({ x: 31, y: 419, width: 258 });
  expect(app.layout("id:tk-danger-stat-cache")).toMatchObject({ x: 31, y: 430, width: 81, height: 41 });
  expect(app.layout("id:tk-danger-stat-cost")).toMatchObject({ x: 120, y: 430, width: 80, height: 41 });
  expect(app.layout("id:tk-danger-stat-speed")).toMatchObject({ x: 208, y: 430, width: 81, height: 41 });
  expect(app.texts("id:tk-danger-stat-cache")).toEqual(["Cache50%"]);
  expect(app.texts("id:tk-danger-stat-cost")).toEqual([""]);
  expect(app.texts("id:tk-danger-stat-speed")).toEqual([""]);
  expect(app.shows("id:tk-danger-stat-cost-label")).toBe(false);
  expect(app.shows("id:tk-danger-stat-speed-label")).toBe(false);
  await app.press("id:tk-danger-trigger");
  await app.waitUntil(() => !app.shows("id:tk-danger-popover"), { timeout: 3000 });

  // Zero / zero: clamped 0% and all-zero default breakdown rows.
  await app.press("id:tk-zero-trigger");
  await app.waitUntil(() => app.shows("id:tk-zero-popover"), { timeout: 3000 });
  await app.wait(250);
  expect(app.texts("id:tk-zero-pct")).toEqual(["0%"]);
  expect(app.layout("id:tk-zero-bar")).toMatchObject({ x: 31, y: 340, width: 258, height: 8 });
  for (const [id, label] of [
    ["system", "System"],
    ["history", "History"],
    ["files", "Files"],
    ["output", "Output"],
  ] as const) {
    expect(app.texts(`id:tk-zero-row-${id}-label`)).toEqual([label]);
    expect(app.texts(`id:tk-zero-row-${id}-tokens`)).toEqual(["0"]);
  }
});

test("ToneTokenMeter resolves dark-theme tokens", async () => {
  const app = await open("./entries/token-meter.tsx", { colorScheme: "dark", width: 720, height: 1500, platform: "linux" });
  await app.waitFor("id:tk-main-trigger", { timeout: 3000 });
  await app.wait(250);

  const triggerStyle = app.viewStyle("id:tk-main-trigger")!;
  expect(triggerStyle.backgroundColor).toBe("#171719ff");
  expect(triggerStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(triggerStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.spanStyle("id:tk-main-pct >> text:38%")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:tk-main-counts >> text:48.2k / 128k")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:tk-main-trigger-cost >> text:$0.140")!.color).toBe("#94949bff");

  await app.press("id:tk-main-trigger");
  await app.waitUntil(() => app.shows("id:tk-main-popover"), { timeout: 3000 });
  await app.wait(350);
  const popoverStyle = app.viewStyle("id:tk-main-popover")!;
  expect(popoverStyle.backgroundColor).toBe("#1d1d20ff");
  expect(popoverStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(popoverStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.spanStyle("id:tk-main-title >> text:Context Usage")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:tk-main-model >> text:claude-sonnet-4.5")!.color).toBe("#d4d4d8ff");
  const barStyle = app.viewStyle("id:tk-main-bar")!;
  expect(barStyle.backgroundColor).toBe("#ffffff13");
  expect(barStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  for (const [id, color] of [
    ["system", "#fafafaff"],
    ["history", "#a1a1aaff"],
    ["files", "#e54d2eff"],
    ["output", "#71717aff"],
  ] as const) {
    expect(app.viewStyle(`id:tk-main-bar-${id}`)!.backgroundColor).toBe(color);
    expect(app.viewStyle(`id:tk-main-row-${id}-dot`)!.backgroundColor).toBe(color);
  }
  expect(app.spanStyle("id:tk-main-row-system-label >> text:System")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:tk-main-row-system-tokens >> text:4.2k")!.color).toBe("#fafafaff");
  const telemetryStyle = app.viewStyle("id:tk-main-telemetry")!;
  expect(telemetryStyle.borderWidths).toEqual([1, 0, 0, 0]);
  expect(telemetryStyle.borderColors![0]).toBe("#262629ff");
  expect(app.spanStyle("id:tk-main-stat-cache-label >> text:Cache")!.color).toBe("#94949bff");
  expect(app.spanStyle("id:tk-main-stat-cache-value >> text:78%")!.color).toBe("#fafafaff");
  const trayStyle = app.viewStyle("id:tk-main-open-tray")!;
  expect(trayStyle.backgroundColor).toBe("#171719ff");
  expect(trayStyle.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(trayStyle.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
});
