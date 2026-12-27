import { expect, open, test } from "nsh/test";
import {
  DATE_RANGE_DAY_HEIGHT,
  DATE_RANGE_MOBILE_BREAKPOINT,
  DATE_RANGE_MOBILE_DAY_HEIGHT,
  DATE_RANGE_MONTH_GAP,
  DATE_RANGE_MONTH_WIDTH,
  DATE_RANGE_PRESET_IDS,
  DATE_RANGE_RAIL_WIDTH,
  addDateRangeDays,
  buildDateRangeMonth,
  createDateRangePresets,
  dateRangeDayRole,
  dateRangeDaySpan,
  dateRangeEquals,
  dateRangeKeyTarget,
  dateRangePickerLook,
  formatDateRangeIso,
  formatDateRangeMonthLabel,
  formatDateRangeValue,
  isDateRangeDisabled,
  normalizeDateRange,
  parseDateRangeIso,
  resolveDateRangeKeyTarget,
  resolveDateRangeLabels,
  resolveDateRangePresets,
  resolveDateRangeWeekdays,
  resolveInitialDateRange,
  shiftDateRangeIsoMonth,
  shiftDateRangeMonth,
  shouldUseDateRangeSheet,
  todayDateRangeIso,
  toneColor,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

test("date-range-picker foundation: parsing, spans, presets, months, keyboard targets and look styles", () => {
  // Constants.
  expect(DATE_RANGE_MOBILE_BREAKPOINT).toBe(768);
  expect(DATE_RANGE_RAIL_WIDTH).toBe(128);
  expect(DATE_RANGE_MONTH_WIDTH).toBe(216);
  expect(DATE_RANGE_MONTH_GAP).toBe(16);
  expect(DATE_RANGE_DAY_HEIGHT).toBe(30);
  expect(DATE_RANGE_MOBILE_DAY_HEIGHT).toBe(44);
  expect(DATE_RANGE_PRESET_IDS).toEqual(["7d", "30d", "90d", "mtd"]);

  // ISO parsing and arithmetic.
  expect(parseDateRangeIso("2026-12-15")!.toISOString()).toBe("2026-12-15T12:00:00.000Z");
  expect(parseDateRangeIso("2026-02-30")).toBeNull();
  expect(parseDateRangeIso("2026-13-01")).toBeNull();
  expect(parseDateRangeIso("2026-12-1")).toBeNull();
  expect(parseDateRangeIso(null)).toBeNull();
  expect(formatDateRangeIso(parseDateRangeIso("2026-03-05")!)).toBe("2026-03-05");
  expect(addDateRangeDays("2026-12-31", 1)).toBe("2027-01-01");
  expect(addDateRangeDays("2026-03-01", -1)).toBe("2026-02-28");
  expect(addDateRangeDays("bad", 3)).toBe("bad");
  expect(dateRangeDaySpan("2026-12-01", "2026-12-14")).toBe(14);
  expect(dateRangeDaySpan("2026-12-14", "2026-12-01")).toBe(14);
  expect(dateRangeDaySpan("2026-12-01", "2026-12-01")).toBe(1);
  expect(dateRangeDaySpan("bad", "2026-12-01")).toBe(0);
  expect(todayDateRangeIso(new Date(2026, 11, 27, 23, 30))).toBe("2026-12-27");
  expect(todayDateRangeIso(new Date(2026, 0, 2, 0, 5))).toBe("2026-01-02");

  // Presets: built-in four anchored at the reference date, zh/en labels.
  const en = createDateRangePresets("2026-12-15", "en");
  expect(en.map((p) => p.id)).toEqual(["7d", "30d", "90d", "mtd"]);
  expect(en[0]).toEqual({ id: "7d", label: "Last 7 days", range: { from: "2026-12-09", to: "2026-12-15" } });
  expect(en[1]!.range).toEqual({ from: "2026-11-16", to: "2026-12-15" });
  expect(en[2]!.range).toEqual({ from: "2026-09-17", to: "2026-12-15" });
  expect(en[3]).toEqual({ id: "mtd", label: "Month to date", range: { from: "2026-12-01", to: "2026-12-15" } });
  const zh = createDateRangePresets("2026-01-05", "zh-CN");
  expect(zh.map((p) => p.label)).toEqual(["近 7 天", "近 30 天", "近 90 天", "本月至今"]);
  expect(zh[0]!.range).toEqual({ from: "2025-12-30", to: "2026-01-05" });
  expect(zh[3]!.range).toEqual({ from: "2026-01-01", to: "2026-01-05" });
  expect(createDateRangePresets("nope")).toEqual([]);
  const custom = [{ id: "x", label: "X", range: { from: "2026-12-02", to: "2026-12-04" } }];
  expect(resolveDateRangePresets(custom, "2026-12-15", "en")).toEqual(custom);
  expect(resolveDateRangePresets(undefined, "2026-12-15", "en")[0]!.id).toBe("7d");
  expect(resolveDateRangePresets(null, undefined, "en", new Date(2026, 5, 10)).at(-1)!.range).toEqual({
    from: "2026-06-01",
    to: "2026-06-10",
  });

  // Initial range and ordering.
  expect(resolveInitialDateRange({ from: "2026-01-02", to: "2026-01-09" }, "2026-12-15")).toEqual({
    from: "2026-01-02",
    to: "2026-01-09",
  });
  expect(resolveInitialDateRange(undefined, "2026-12-15")).toEqual({ from: "2026-12-09", to: "2026-12-15" });
  expect(resolveInitialDateRange(undefined, undefined, new Date(2026, 11, 27))).toEqual({
    from: "2026-12-21",
    to: "2026-12-27",
  });
  expect(normalizeDateRange("2026-12-14", "2026-12-01")).toEqual(["2026-12-01", "2026-12-14"]);
  expect(normalizeDateRange("2026-12-01", null)).toEqual(["2026-12-01", "2026-12-01"]);
  expect(normalizeDateRange(null, null)).toEqual(["", ""]);

  // Disabled rules.
  expect(isDateRangeDisabled("2026-12-03", { minDate: "2026-12-04" })).toBe(true);
  expect(isDateRangeDisabled("2026-12-27", { maxDate: "2026-12-26" })).toBe(true);
  expect(isDateRangeDisabled("2026-12-10", { disabledDates: ["2026-12-10"] })).toBe(true);
  expect(isDateRangeDisabled("2026-12-13", { disabledDates: (iso) => iso.endsWith("-13") })).toBe(true);
  expect(isDateRangeDisabled("2026-12-05", { minDate: "2026-12-04", maxDate: "2026-12-26" })).toBe(false);
  expect(dateRangeEquals({ from: "a", to: "b" }, { from: "a", to: "b" })).toBe(true);
  expect(dateRangeEquals({ from: "a", to: "b" }, { from: "a", to: "c" })).toBe(false);

  // Month shifting and labels.
  expect(shiftDateRangeMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
  expect(shiftDateRangeMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
  expect(shiftDateRangeIsoMonth("2026-01-31", 1)).toBe("2026-02-28");
  expect(shiftDateRangeIsoMonth("2024-01-31", 1)).toBe("2024-02-29");
  expect(shiftDateRangeIsoMonth("2026-12-15", 1)).toBe("2027-01-15");
  expect(resolveDateRangeWeekdays("zh")).toEqual(["日", "一", "二", "三", "四", "五", "六"]);
  expect(resolveDateRangeWeekdays("en")).toEqual(["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]);
  expect(formatDateRangeMonthLabel(2026, 11, "zh-CN")).toBe("2026年 12月");
  expect(formatDateRangeMonthLabel(2026, 11, "en")).toBe("Dec 2026");
  expect(formatDateRangeMonthLabel(2026, 0, "en")).toBe("Jan 2026");

  // Labels and trigger copy.
  const labEn = resolveDateRangeLabels("en");
  expect(labEn).toMatchObject({
    range: "Select Date Range",
    done: "Done",
    close: "Close",
    startHint: "Select end date",
    endHint: "Click start & end dates",
    sheetHint: "Tap start & end dates",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    placeholder: "Pick date range",
  });
  expect(labEn.draft("2026-12-01")).toBe("From 2026-12-01, pick end");
  expect(labEn.days(14)).toBe("14d");
  const labZh = resolveDateRangeLabels("zh-TW", "自定义");
  expect(labZh.range).toBe("选择日期区间");
  expect(labZh.done).toBe("完成");
  expect(labZh.close).toBe("关闭");
  expect(labZh.startHint).toBe("请选择结束日期");
  expect(labZh.endHint).toBe("点击起止日期");
  expect(labZh.sheetHint).toBe("点选起止日期");
  expect(labZh.draft("2026-12-01")).toBe("2026-12-01 起，请选择结束日期");
  expect(labZh.days(14)).toBe("14 天");
  expect(labZh.placeholder).toBe("自定义");
  expect(formatDateRangeValue({ from: "2026-12-01", to: "2026-12-14" }, "Pick")).toBe("2026-12-01 – 2026-12-14");
  expect(formatDateRangeValue({ from: "", to: "" }, "Pick")).toBe("Pick");

  // Month grid: padding, roles and preview.
  const month = buildDateRangeMonth({
    year: 2026,
    month: 11,
    range: { from: "2026-12-03", to: "2026-12-08" },
    todayIso: "2026-12-15",
    locale: "en",
  });
  expect(month.label).toBe("Dec 2026");
  expect(month.weekdays[0]).toBe("Su");
  // Dec 1 2026 is a Tuesday: 2 leading blanks.
  expect(month.weeks[0]![0]).toBeNull();
  expect(month.weeks[0]![1]).toBeNull();
  const first = month.weeks[0]![2]!;
  expect(first.iso).toBe("2026-12-01");
  expect(first.day).toBe(1);
  expect(month.weeks.length).toBe(5);
  const flat = month.weeks.flat().filter((c) => c !== null);
  expect(flat.length).toBe(31);
  expect(flat.find((c) => c.iso === "2026-12-03")!.isStart).toBe(true);
  expect(flat.find((c) => c.iso === "2026-12-08")!.isEnd).toBe(true);
  expect(flat.find((c) => c.iso === "2026-12-05")!.inRange).toBe(true);
  expect(flat.find((c) => c.iso === "2026-12-15")!.today).toBe(true);
  expect(dateRangeDayRole(flat.find((c) => c.iso === "2026-12-03")!)).toBe("start");
  expect(dateRangeDayRole(flat.find((c) => c.iso === "2026-12-08")!)).toBe("end");
  expect(dateRangeDayRole(flat.find((c) => c.iso === "2026-12-05")!)).toBe("in-range");
  expect(dateRangeDayRole(flat.find((c) => c.iso === "2026-12-15")!)).toBe("today");
  expect(dateRangeDayRole(flat.find((c) => c.iso === "2026-12-20")!)).toBe("normal");
  // Draft preview highlights the hovered end (ordered when hovered before start).
  const draft = buildDateRangeMonth({
    year: 2026,
    month: 11,
    range: { from: "2026-12-01", to: "2026-12-14" },
    draftStart: "2026-12-10",
    hoverIso: "2026-12-06",
    locale: "en",
  });
  const draftFlat = draft.weeks.flat().filter((c) => c !== null);
  expect(draftFlat.find((c) => c.iso === "2026-12-06")!.isStart).toBe(true);
  expect(draftFlat.find((c) => c.iso === "2026-12-10")!.isEnd).toBe(true);
  expect(draftFlat.find((c) => c.iso === "2026-12-08")!.inRange).toBe(true);
  expect(draftFlat.find((c) => c.iso === "2026-12-14")!.isEnd).toBe(false);
  // Disabled day is never an endpoint or in range.
  const dis = buildDateRangeMonth({
    year: 2026,
    month: 11,
    range: { from: "2026-12-03", to: "2026-12-08" },
    disabledDates: ["2026-12-05"],
    minDate: "2026-12-02",
    locale: "en",
  });
  const disFlat = dis.weeks.flat().filter((c) => c !== null);
  expect(disFlat.find((c) => c.iso === "2026-12-05")!.disabled).toBe(true);
  expect(disFlat.find((c) => c.iso === "2026-12-05")!.inRange).toBe(false);
  expect(disFlat.find((c) => c.iso === "2026-12-01")!.disabled).toBe(true);
  expect(disFlat.find((c) => c.iso === "2026-12-03")!.isStart).toBe(true);

  // Keyboard targets.
  expect(dateRangeKeyTarget("2026-12-15", "ArrowLeft")).toBe("2026-12-14");
  expect(dateRangeKeyTarget("2026-12-15", "ArrowRight")).toBe("2026-12-16");
  expect(dateRangeKeyTarget("2026-12-15", "ArrowUp")).toBe("2026-12-08");
  expect(dateRangeKeyTarget("2026-12-15", "ArrowDown")).toBe("2026-12-22");
  // Dec 15 2026 is a Tuesday.
  expect(dateRangeKeyTarget("2026-12-15", "Home")).toBe("2026-12-13");
  expect(dateRangeKeyTarget("2026-12-15", "End")).toBe("2026-12-19");
  expect(dateRangeKeyTarget("2026-12-15", "PageDown")).toBe("2027-01-15");
  expect(dateRangeKeyTarget("2026-01-31", "PageDown")).toBe("2026-02-28");
  expect(dateRangeKeyTarget("2026-12-15", "PageUp")).toBe("2026-11-15");
  expect(dateRangeKeyTarget("2026-12-15", "Enter")).toBeNull();
  const skip = (iso: string) => iso === "2026-12-16" || iso === "2026-12-17";
  expect(resolveDateRangeKeyTarget("2026-12-15", "ArrowRight", skip)).toBe("2026-12-18");
  expect(resolveDateRangeKeyTarget("2026-12-15", "ArrowLeft", skip)).toBe("2026-12-14");
  expect(resolveDateRangeKeyTarget("2026-12-15", "ArrowUp", (iso) => iso === "2026-12-08")).toBe("2026-12-01");

  // Sheet decision.
  expect(shouldUseDateRangeSheet({ windowWidth: 767 })).toBe(true);
  expect(shouldUseDateRangeSheet({ windowWidth: 768 })).toBe(false);
  expect(shouldUseDateRangeSheet({ windowWidth: 390, mobileSheet: false })).toBe(false);
  expect(shouldUseDateRangeSheet({ windowWidth: 1200, forceMobile: true })).toBe(true);

  // Look styles (desktop).
  const look = dateRangePickerLook();
  expect(look.labels.range).toBe("Select Date Range");
  expect(look.sheet).toBe(false);
  expect(look.align).toBe("start");
  const trigger = rec(look.triggerStyle);
  expect(trigger).toMatchObject({
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    borderRadius: 6,
    borderCurve: "continuous",
    borderWidth: 1,
  });
  expect(trigger.height === 32 || trigger.height === 36).toBe(true);
  expect(trigger.borderColor).toBe(toneColor("tone-border-strong"));
  expect(trigger.backgroundColor).toBe(toneColor("tone-bg-surface"));
  expect(trigger.boxShadow).toBeTruthy();
  expect(rec(look.triggerHoverStyle).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(rec(look.triggerActiveStyle).scale).toBe(0.98);
  expect(rec(look.triggerFocusStyle).boxShadow).toBeTruthy();
  expect(rec(look.triggerTextStyle)).toMatchObject({
    flexGrow: 1,
    flexShrink: 1,
    fontSize: 14,
    fontWeight: 500,
    numberOfLines: 1,
    textOverflow: "ellipsis",
  });
  expect(rec(look.triggerTextStyle).color).toBe(toneColor("tone-ink"));
  expect(look.triggerIconTint).toBe(toneColor("tone-ink-muted"));
  expect(rec(look.popoverStyle)).toMatchObject({
    borderWidth: 1,
    borderRadius: 10,
    borderCurve: "continuous",
    padding: 0,
  });
  expect(rec(look.popoverStyle).backgroundColor).toBe(toneColor("tone-bg-popover"));
  expect(rec(look.popoverStyle).borderColor).toBe(toneColor("tone-border"));
  expect(rec(look.presetRailStyle)).toMatchObject({
    width: 128,
    flexShrink: 0,
    flexDirection: "column",
    gap: 4,
    padding: 10,
    borderEndWidth: 1,
  });
  expect(rec(look.presetRailStyle).borderEndColor).toBe(toneColor("tone-border"));
  expect(rec(look.presetButtonStyle)).toMatchObject({
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  });
  expect(look.presetBackground(true)).toBe(toneColor("tone-bg-selected"));
  expect(look.presetBackground(false)).toBe("transparent");
  expect(look.presetTextColor(true)).toBe(toneColor("tone-ink"));
  expect(look.presetTextColor(false)).toBe(toneColor("tone-ink-secondary"));
  expect(look.presetTextColor(false, true)).toBe(toneColor("tone-ink"));
  expect(rec(look.presetTextStyleFor(false, false)).fontSize).toBe(13);
  expect(rec(look.presetTextStyleFor(false, false)).fontWeight).toBe(500);
  expect(rec(look.presetTextStyleFor(false, false)).color).toBe(toneColor("tone-ink-secondary"));
  expect(rec(look.navButtonStyle)).toMatchObject({ width: 24, height: 24, borderRadius: 6 });
  expect(rec(look.navHintStyle).fontSize).toBe(13);
  expect(rec(look.monthsRowStyle)).toEqual({ flexDirection: "row", alignItems: "flex-start", gap: 16 });
  expect(rec(look.monthStyle)).toEqual({ width: 216, gap: 8 });
  expect(rec(look.monthLabelStyle)).toMatchObject({ fontSize: 13, fontWeight: 600, textAlign: "center" });
  expect(rec(look.weekdayStyle)).toMatchObject({ fontSize: 13, fontWeight: 500, textAlign: "center", paddingVertical: 4 });
  expect(rec(look.dayButtonStyle)).toMatchObject({ width: "100%", height: 30, alignItems: "center", justifyContent: "center" });
  const startFace = rec(look.dayFaceStyle("start", false));
  expect(startFace.height).toBe(30);
  expect(startFace.backgroundColor).toBe(toneColor("tone-accent-solid"));
  expect(startFace.borderTopLeftRadius).toBe(6);
  expect(startFace.borderBottomLeftRadius).toBe(6);
  expect(startFace.borderTopRightRadius).toBe(0);
  expect(rec(look.dayFaceStyle("end", false)).borderBottomRightRadius).toBe(6);
  expect(rec(look.dayFaceStyle("single", false)).borderRadius).toBe(6);
  const rangeFace = rec(look.dayFaceStyle("in-range", false));
  expect(rangeFace.backgroundColor).toBe(toneColor("tone-accent-soft"));
  expect(rangeFace.borderRadius).toBeUndefined();
  const todayFace = rec(look.dayFaceStyle("today", true));
  expect(todayFace.borderWidth).toBe(1);
  expect(todayFace.borderColor).toBe(toneColor("tone-border-strong"));
  // Today ring stays on in-range and disabled days; endpoints keep their own face.
  expect(rec(look.dayTodayRingStyle(true, "in-range")).borderWidth).toBe(1);
  expect(rec(look.dayTodayRingStyle(true, "disabled")).borderWidth).toBe(1);
  expect(look.dayTodayRingStyle(true, "start")).toBeUndefined();
  expect(look.dayTodayRingStyle(false, "in-range")).toBeUndefined();
  expect(rec(look.dayTextStyle("start"))).toMatchObject({ fontSize: 13, fontWeight: 600 });
  expect(rec(look.dayTextStyle("start")).color).toBe(toneColor("tone-ink-on-accent"));
  expect(rec(look.dayTextStyle("in-range")).color).toBe(toneColor("tone-accent-ink"));
  expect(rec(look.dayTextStyle("normal")).color).toBe(toneColor("tone-ink"));
  expect(rec(look.dayTextStyle("disabled"))).toMatchObject({
    color: toneColor("tone-ink-disabled"),
    textDecorationLine: "line-through",
  });
  expect(rec(look.dayTextStyle("end")).fontWeight).toBe(600);
  expect(rec(look.dayTextStyle("normal")).fontWeight).toBe(500);
  expect(look.dayHoverStyle("normal")!.backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(look.dayHoverStyle("disabled")).toBeUndefined();
  expect(look.dayHoverStyle("start")).toBeUndefined();
  expect(look.dayHoverStyle("in-range")).toBeUndefined();

  // Sheet look.
  const sheetLook = dateRangePickerLook({ sheet: true, locale: "zh-CN" });
  expect(sheetLook.sheet).toBe(true);
  expect(sheetLook.labels.done).toBe("完成");
  expect(rec(sheetLook.dayButtonStyle).height).toBe(44);
  expect(rec(sheetLook.dayTextStyle("normal")).fontSize).toBe(14);
  expect(rec(sheetLook.monthStyle).width).toBeUndefined();
  expect(rec(sheetLook.monthStyle).alignSelf).toBe("stretch");
  expect(rec(sheetLook.monthLabelStyle).fontSize).toBe(13);
  expect(rec(sheetLook.sheetPresetStyle)).toMatchObject({
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  });
  expect(rec(sheetLook.sheetPresetActiveStyle).backgroundColor).toBe(toneColor("tone-bg-selected"));
  expect(rec(sheetLook.sheetPresetActiveStyle).borderColor).toBe(toneColor("tone-border-strong"));
  expect(rec(sheetLook.sheetPresetIdleStyle).backgroundColor).toBe(toneColor("tone-bg-subtle"));
  expect(rec(sheetLook.sheetPresetIdleStyle).borderColor).toBe(toneColor("tone-border"));
  expect(rec(sheetLook.sheetPresetTextStyle).fontSize).toBe(14);
  expect(rec(sheetLook.sheetNavStyle)).toMatchObject({ width: 44, height: 44, borderRadius: 10, borderWidth: 1 });
  expect(rec(sheetLook.sheetNavStyle).borderColor).toBe(toneColor("tone-border"));
  expect(rec(sheetLook.sheetFooterTextStyle).fontSize).toBe(13);
  expect(rec(sheetLook.sheetFooterStyle).justifyContent).toBe("space-between");
});

test("ToneDateRangePicker desktop trigger, badge, popover layout and presets", async () => {
  const app = await open("./entries/date-range-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("text:Date range picker fixtures", { timeout: 3000 });
  await app.wait(150);

  // Trigger value, day badge and geometry (pointer desktop: 36 - 4 = 32pt tall).
  expect(app.texts("id:drp-main-value")).toEqual(["2026-12-01 – 2026-12-14"]);
  expect(app.texts("id:drp-main-badge")).toEqual(["14d"]);
  const trigger = b(app.layout("id:drp-main-trigger"))!;
  expect(trigger[2]).toBe(320);
  expect(trigger[3]).toBe(32);
  const trigStyle = app.viewStyle("id:drp-main-trigger")!;
  expect(trigStyle.backgroundColor).toBe("#ffffffff");
  expect(trigStyle.borderColors).toEqual(["#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff"]);
  expect(trigStyle.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(trigStyle.boxShadow?.length).toBe(1);
  const valueSpan = app.spanStyle("id:drp-main-value >> text:2026-12-01 – 2026-12-14")!;
  expect(valueSpan.color).toBe("#09090bff");
  expect(valueSpan.fontSize).toBe(14);
  expect(valueSpan.fontWeight).toBe(500);
  // Placeholder for empty controlled value, no badge.
  expect(app.texts("id:drp-empty-value")).toEqual(["Pick date range"]);
  expect(app.layout("id:drp-empty-badge")).toBeNull();
  // Custom placeholder and uncontrolled default.
  expect(app.texts("id:drp-custom-value")).toEqual(["Choose window"]);
  expect(app.texts("id:drp-free-value")).toEqual(["2026-12-03 – 2026-12-09"]);
  expect(app.texts("id:drp-free-badge")).toEqual(["7d"]);

  // Open the desktop popover (align start, 6pt below the trigger).
  await app.press("id:drp-main-trigger");
  await app.waitFor("id:drp-main-popover", { timeout: 3000 });
  await app.wait(150);
  expect(app.accessibility("id:drp-main-trigger")?.expanded).toBe(true);
  const pop = b(app.layout("id:drp-main-popover"))!;
  expect(pop[1]).toBe(trigger[1] + trigger[3] + 6);
  expect(pop[0]).toBe(trigger[0]);
  // Popover paper: popover fill, 1pt tone-border, 10pt continuous corners, shadow.
  const paper = app.viewStyle("id:drp-main-popover")!;
  expect(paper.backgroundColor).toBe("#ffffffff");
  expect(paper.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(paper.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(paper.boxShadow?.length).toBe(2);
  // 128pt preset rail with 4 buttons; 4th (MTD) active for Dec 1–15? The controlled range is Dec 1–14, so none active.
  const rail = b(app.layout("id:drp-main-presets"))!;
  expect(rail[2]).toBe(128);
  const presets = ["7d", "30d", "90d", "mtd"];
  expect(app.texts("id:drp-main-preset-7d")).toEqual(["Last 7 days"]);
  expect(app.texts("id:drp-main-preset-mtd")).toEqual(["Month to date"]);
  expect(app.accessibility("id:drp-main-preset-7d")!.pressed).toBe("false");
  expect(app.accessibility("id:drp-main-preset-mtd")!.pressed).toBe("false");
  // Rail end rule (1pt border on the right side: borderColors index 1).
  expect(app.viewStyle("id:drp-main-presets")!.borderColors![1]).toBe("#e8e8ebff");
  expect(rail[1]).toBe(pop[1] + 1);
  expect(rail[3]).toBe(pop[3] - 2);
  // Dual months: each 216pt wide, 16pt gap, label + grid.
  const monthsRow = b(app.layout("id:drp-main-months"))!;
  expect(monthsRow[2]).toBe(216 + 16 + 216);
  const m0 = b(app.layout("id:drp-main-month-0"))!;
  const m1 = b(app.layout("id:drp-main-month-1"))!;
  expect(m0[2]).toBe(216);
  expect(m1[2]).toBe(216);
  expect(m1[0]).toBe(m0[0] + 216 + 16);
  expect(app.accessibility("id:drp-main-month-0")?.name).toBe("Dec 2026");
  expect(app.accessibility("id:drp-main-month-1")?.label).toBe("Jan 2027");
  expect(app.layout("id:drp-main-month-0")).not.toBeNull();
  expect(app.texts("id:drp-main-hint")).toEqual(["Click start & end dates"]);
  // Day cell: 28×30pt; start/end accent-solid with on-accent copy; in-range accent-soft.
  const startCell = app.viewStyle("id:drp-main-day-2026-12-01")!;
  const startFrame = b(app.layout("id:drp-main-day-2026-12-01"))!;
  expect(startFrame[3]).toBe(30);
  expect(startCell.backgroundColor).toBe("#09090bff");
  expect(startCell.cornerRadii).toEqual([6, 0, 0, 6]);
  expect(app.spanStyle("id:drp-main-day-2026-12-01 >> text:1")!.color).toBe("#ffffffff");
  expect(app.spanStyle("id:drp-main-day-2026-12-01 >> text:1")!.fontWeight).toBe(600);
  const endCell = app.viewStyle("id:drp-main-day-2026-12-14")!;
  expect(endCell.backgroundColor).toBe("#09090bff");
  expect(endCell.cornerRadii).toEqual([0, 6, 6, 0]);
  const midCell = app.viewStyle("id:drp-main-day-2026-12-07")!;
  expect(midCell.backgroundColor).toBe("#f4f4f5ff");
  expect(app.spanStyle("id:drp-main-day-2026-12-07 >> text:7")!.color).toBe("#09090bff");
  // Grid semantics and day accessibility.
  expect(app.accessibility("id:drp-main-day-2026-12-05")!.label).toBe("2026-12-05");
  expect(app.accessibility("id:drp-main-day-2026-12-05")!.role).toBe("button");
  // Today (referenceDate Dec 15) carries the inset ring; not selected.
  const todayCell = app.viewStyle("id:drp-main-day-2026-12-15")!;
  expect(todayCell.borderColors).toEqual(["#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff"]);
  expect(app.accessibility("id:drp-main-day-2026-12-15")!.current).toBe("date");
  // Next month (Jan 2027) shows 31 days starting on Friday (4 blanks) and the 4th week.
  expect(app.layout("id:drp-main-day-2027-01-01")).not.toBeNull();
  expect(app.layout("id:drp-main-day-2027-01-31")).not.toBeNull();

  // Hover a normal day paints hover wash.
  await app.hover("id:drp-main-day-2026-12-20");
  await app.wait(80);
  expect(app.viewStyle("id:drp-main-day-2026-12-20")!.backgroundColor).toBe("#09090b0a");

  // Preset press commits and closes; active when reopened.
  await app.press("id:drp-main-preset-7d");
  await app.waitUntil(() => app.accessibility("id:drp-main-trigger")?.expanded === false, { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:drp-main-value")[0] === "2026-12-09 – 2026-12-15", { timeout: 2000 });
  expect(app.texts("id:drp-main-badge")).toEqual(["7d"]);
  expect(app.texts("id:drp-log")[0]).toBe("main:2026-12-09~2026-12-15");
  await app.waitUntil(() => app.layout("id:drp-main-popover") === null, { timeout: 2000 });
  await app.press("id:drp-main-trigger");
  await app.waitFor("id:drp-main-popover", { timeout: 3000 });
  await app.wait(300);
  expect(app.accessibility("id:drp-main-preset-7d")!.pressed).toBe("true");
  expect(app.viewStyle("id:drp-main-preset-7d")!.backgroundColor).toBe("#09090b0f");

  // Month nav shifts both months; hint stays; Escape closes.
  await app.press("id:drp-main-next");
  await app.waitUntil(() => app.texts().join("|").includes("Jan 2027"), { timeout: 2000 });
  await app.waitUntil(() => app.texts().join("|").includes("Feb 2027"), { timeout: 2000 });
  expect(app.texts("id:drp-main-hint")).toEqual(["Click start & end dates"]);
  await app.press("id:drp-main-prev");
  await app.waitUntil(() => app.texts().join("|").includes("Dec 2026"), { timeout: 2000 });
  await app.waitUntil(() => !app.texts().join("|").includes("Feb 2027"), { timeout: 2000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:drp-main-trigger")?.expanded === false, { timeout: 2000 });
});

test("ToneDateRangePicker two-click draft preview, ordering, disabled rules and aligned popover", async () => {
  const app = await open("./entries/date-range-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("text:Date range picker fixtures", { timeout: 3000 });

  // Uncontrolled default opens on its value's month; pick a range with draft preview.
  await app.press("id:drp-free-trigger");
  await app.waitFor("id:drp-free-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.accessibility("id:drp-free-month-0")!.label).toBe("Dec 2026");
  expect(app.texts("id:drp-free-hint")).toEqual(["Click start & end dates"]);
  await app.press("id:drp-free-day-2026-12-10");
  await app.waitUntil(() => app.texts("id:drp-free-hint")[0] === "Select end date", { timeout: 2000 });
  // Draft start is highlighted as a single start; its own day only start.
  expect(app.viewStyle("id:drp-free-day-2026-12-10")!.backgroundColor).toBe("#09090bff");
  expect(app.accessibility("id:drp-free-day-2026-12-04")!.selected).toBe(false);
  // Hovering a later day previews the span up to it.
  await app.hover("id:drp-free-day-2026-12-13");
  await app.waitUntil(() => app.viewStyle("id:drp-free-day-2026-12-12")!.backgroundColor === "#f4f4f5ff", { timeout: 2000 });
  expect(app.viewStyle("id:drp-free-day-2026-12-13")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:drp-free-day-2026-12-05")!.backgroundColor ?? null).toBeNull();
  // Hovering an earlier day reorders the preview (end = draft start, start = hovered).
  await app.hover("id:drp-free-day-2026-12-06");
  await app.waitUntil(() => app.viewStyle("id:drp-free-day-2026-12-06")!.backgroundColor === "#09090bff", { timeout: 2000 });
  expect(app.viewStyle("id:drp-free-day-2026-12-06")!.cornerRadii).toEqual([6, 0, 0, 6]);
  expect(app.viewStyle("id:drp-free-day-2026-12-10")!.cornerRadii).toEqual([0, 6, 6, 0]);
  // Second press on an earlier day commits an ordered range and closes.
  await app.press("id:drp-free-day-2026-12-05");
  await app.waitUntil(() => app.texts("id:drp-free-value")[0] === "2026-12-05 – 2026-12-10", { timeout: 2000 });
  expect(app.texts("id:drp-free-badge")).toEqual(["6d"]);
  expect(app.texts("id:drp-log")[0]).toBe("free:2026-12-05~2026-12-10");
  expect(app.accessibility("id:drp-free-trigger")?.expanded).toBe(false);

  // Closing mid-draft clears the draft: reopen starts fresh.
  await app.press("id:drp-free-trigger");
  await app.waitFor("id:drp-free-popover", { timeout: 3000 });
  await app.wait(100);
  await app.press("id:drp-free-day-2026-12-14");
  await app.waitUntil(() => app.texts("id:drp-free-hint")[0] === "Select end date", { timeout: 2000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:drp-free-trigger")?.expanded === false, { timeout: 2000 });
  await app.press("id:drp-free-trigger");
  await app.waitFor("id:drp-free-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.texts("id:drp-free-hint")).toEqual(["Click start & end dates"]);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:drp-free-trigger")?.expanded === false, { timeout: 2000 });

  // Bounded picker: min/max/list/predicate disabled, align end, today ring.
  await app.press("id:drp-bounded-trigger");
  await app.waitFor("id:drp-bounded-popover", { timeout: 3000 });
  await app.wait(100);
  const boundedTrigger = b(app.layout("id:drp-bounded-trigger"))!;
  const boundedPop = b(app.layout("id:drp-bounded-popover"))!;
  expect(boundedPop[0] + boundedPop[2]).toBe(boundedTrigger[0] + boundedTrigger[2]);
  const beforeMin = app.accessibility("id:drp-bounded-day-2026-12-03")!;
  expect(beforeMin.disabled).toBe(true);
  expect(app.spanStyle("id:drp-bounded-day-2026-12-03 >> text:3")!.color).toBe("#a1a1aaff");
  const disSpan = rec(app.spanStyle("id:drp-bounded-day-2026-12-03 >> text:3"));
  expect(disSpan.lineThrough).toBe(true);
  expect(app.accessibility("id:drp-bounded-day-2026-12-01")!.disabled).toBe(true);
  // list + predicate: Dec 17 and Dec 13 are disabled; Dec 10 too; Dec 12 normal.
  expect(app.accessibility("id:drp-bounded-day-2026-12-17")!.disabled).toBe(true);
  expect(app.accessibility("id:drp-bounded-day-2026-12-10")!.disabled).toBe(true);
  expect(app.accessibility("id:drp-bounded-day-2026-12-12")!.disabled).toBe(false);
  let code = "";
  try {
    await app.press("id:drp-bounded-day-2026-12-10");
  } catch (error) {
    code = (error as { code?: string }).code ?? "";
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  // Today with in-range ring on an in-range today? Dec 15 is today and normal.
  const todayStyle = app.viewStyle("id:drp-bounded-day-2026-12-15")!;
  expect(todayStyle.borderColors).toEqual(["#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff"]);
  // Overflow into Jan is disabled past maxDate.
  expect(app.accessibility("id:drp-bounded-day-2027-01-05")!.disabled).toBe(true);
  expect(app.accessibility("id:drp-bounded-day-2026-12-26")!.disabled).toBe(false);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:drp-bounded-trigger")?.expanded === false, { timeout: 2000 });

  // Custom presets replace the built-in four; placeholder copy; pressing commits.
  expect(app.texts("id:drp-custom-value")).toEqual(["Choose window"]);
  await app.press("id:drp-custom-trigger");
  await app.waitFor("id:drp-custom-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.texts("id:drp-custom-preset-q4")).toEqual(["Q4 sprint"]);
  expect(app.texts("id:drp-custom-preset-week")).toEqual(["Release week"]);
  expect(app.layout("id:drp-custom-preset-7d")).toBeNull();
  await app.press("id:drp-custom-preset-week");
  await app.waitUntil(() => app.texts("id:drp-custom-value")[0] === "2026-12-07 – 2026-12-13", { timeout: 2000 });
  expect(app.texts("id:drp-custom-badge")).toEqual(["7d"]);
  expect(app.texts("id:drp-log")[0]).toContain("custom:2026-12-07~2026-12-13");
  expect(app.accessibility("id:drp-custom-trigger")?.expanded).toBe(false);

  // Disabled predicate disables listed days.
  await app.press("id:drp-pred-trigger");
  await app.waitFor("id:drp-pred-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.accessibility("id:drp-pred-day-2026-12-13")!.disabled).toBe(true);
  expect(app.accessibility("id:drp-pred-day-2026-12-20")!.disabled).toBe(true);
  expect(app.accessibility("id:drp-pred-day-2026-12-14")!.disabled).toBe(false);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:drp-pred-trigger")?.expanded === false, { timeout: 2000 });
});

test("ToneDateRangePicker locale toggle, controlled open and custom placeholder states", async () => {
  const app = await open("./entries/date-range-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("text:Date range picker fixtures", { timeout: 3000 });

  // Controlled open: open log / close log; trigger expanded reflects prop.
  expect(app.texts("id:drp-opens")[0]).toBe("none");
  await app.press("id:drp-ctrl-trigger");
  await app.waitFor("id:drp-ctrl-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.texts("id:drp-opens")[0]).toBe("open");
  expect(app.accessibility("id:drp-ctrl-trigger")?.expanded).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:drp-ctrl-trigger")?.expanded === false, { timeout: 2000 });
  expect(app.texts("id:drp-opens")[0]).toBe("open|close");

  // Locale toggle to zh: labels, presets, hints, badge and sheet copy.
  await app.press("id:drp-locale");
  await app.waitUntil(() => app.texts("id:drp-empty-value")[0] === "选择日期区间", { timeout: 2000 });
  expect(app.texts("id:drp-main-badge")).toEqual(["14 天"]);
  await app.press("id:drp-empty-trigger");
  await app.waitFor("id:drp-empty-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.texts("id:drp-empty-preset-7d")).toEqual(["近 7 天"]);
  expect(app.texts("id:drp-empty-preset-30d")).toEqual(["近 30 天"]);
  expect(app.texts("id:drp-empty-preset-90d")).toEqual(["近 90 天"]);
  expect(app.texts("id:drp-empty-preset-mtd")).toEqual(["本月至今"]);
  expect(app.texts("id:drp-empty-hint")).toEqual(["点击起止日期"]);
  expect(app.accessibility("id:drp-empty-month-0")!.label).toBe("2026年 12月");
  expect(app.accessibility("id:drp-empty-month-1")!.label).toBe("2027年 1月");
  // Custom placeholder stays overridden in zh? (custom has placeholder "Choose window" → keeps it.)
  expect(app.texts("id:drp-custom-value")).toEqual(["Choose window"]);
  // Empty controlled value in zh picks days on the reference month.
  await app.press("id:drp-empty-day-2026-12-02");
  await app.waitUntil(() => app.texts("id:drp-empty-hint")[0] === "请选择结束日期", { timeout: 2000 });
  await app.press("id:drp-empty-day-2026-12-06");
  await app.waitUntil(() => app.texts("id:drp-empty-value")[0] === "2026-12-02 – 2026-12-06", { timeout: 2000 });
  expect(app.texts("id:drp-empty-badge")).toEqual(["5 天"]);
});

test("ToneDateRangePicker keyboard roving focus moves days, weeks, months and picks", async () => {
  const app = await open("./entries/date-range-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("text:Date range picker fixtures", { timeout: 3000 });
  await app.press("id:drp-main-trigger");
  await app.waitFor("id:drp-main-popover", { timeout: 3000 });
  await app.wait(150);
  const step = async (name: string, cond: () => boolean) => {
    try {
      await app.waitUntil(cond, { timeout: 2000 });
    } catch {
      throw new Error(`step failed: ${name}`);
    }
  };
  // Pressing a day makes it the roving focus stop and starts the draft.
  await app.press("id:drp-main-day-2026-12-10");
  await step("press selects draft", () => app.texts("id:drp-main-hint")[0] === "Select end date");
  // Draft preview follows keyboard movement.
  await app.keyboard.press("right");
  await step("s1", () => app.viewStyle("id:drp-main-day-2026-12-11")!.backgroundColor === "#09090bff");
  // Down = +7 days, previews through Dec 18.
  await app.keyboard.press("down");
  await step("s2", () => app.viewStyle("id:drp-main-day-2026-12-18")!.backgroundColor === "#09090bff");
  // Home = Sunday Dec 13, End = Saturday Dec 19.
  await app.keyboard.press("home");
  await step("s3", () => app.viewStyle("id:drp-main-day-2026-12-13")!.backgroundColor === "#09090bff");
  await app.keyboard.press("end");
  await step("s4", () => app.viewStyle("id:drp-main-day-2026-12-19")!.backgroundColor === "#09090bff");
  // PageDown moves to Jan 19, turning the view (second month is now Feb 2027).
  await app.keyboard.press("pagedown");
  await step("s5", () => app.texts().join("|").includes("Jan 2027") && app.texts().join("|").includes("Feb 2027"));
  expect(app.viewStyle("id:drp-main-day-2027-01-19")!.backgroundColor).toBe("#09090bff");
  // PageUp returns to Dec 19, 2026.
  await app.keyboard.press("pageup");
  await step("s6", () => app.texts().join("|").includes("Dec 2026") && !app.texts().join("|").includes("Feb 2027"));
  // ArrowUp = -7 → Dec 5? From Dec 19: -7 = Dec 12. ArrowLeft = Dec 11. Space picks end.
  await app.keyboard.press("up");
  await step("s7", () => app.viewStyle("id:drp-main-day-2026-12-12")!.backgroundColor === "#09090bff");
  await app.keyboard.press("left");
  await step("s8", () => app.viewStyle("id:drp-main-day-2026-12-11")!.backgroundColor === "#09090bff");
  await app.keyboard.press("space");
  await step("s9", () => app.texts("id:drp-main-value")[0] === "2026-12-10 – 2026-12-11");
  expect(app.texts("id:drp-main-badge")).toEqual(["2d"]);
  expect(app.texts("id:drp-log")[0]).toBe("main:2026-12-10~2026-12-11");
  expect(app.accessibility("id:drp-main-trigger")?.expanded).toBe(false);
});

test("ToneDateRangePicker mobile sheet presentation and desktop fallback when disabled", async () => {
  const app = await open("./entries/date-range-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1600,
    platform: "linux",
  });
  await app.waitFor("text:Date range picker fixtures", { timeout: 3000 });

  // forceMobile renders no popover: pressing the trigger opens the bottom sheet.
  await app.press("id:drp-sheet-trigger");
  await app.waitFor("id:drp-sheet-sheet-content", { timeout: 3000 });
  await app.wait(150);
  expect(app.layout("id:drp-sheet-popover")).toBeNull();
  expect(app.texts("id:drp-sheet-sheet-title")).toEqual(["Select Date Range"]);
  expect(app.accessibility("id:drp-sheet-sheet-close")!.label).toBe("Close");
  // Footer: range status + Done primary button.
  expect(app.texts("id:drp-sheet-footer-text")).toEqual(["2026-12-01 – 2026-12-14"]);
  expect(app.accessibility("id:drp-sheet-done")!.label).toBe("Done");
  // Horizontal preset strip with 44pt-tall buttons inside a horizontal scroll.
  const preset = b(app.layout("id:drp-sheet-preset-7d"))!;
  expect(preset[3]).toBe(44);
  expect(app.viewStyle("id:drp-sheet-preset-7d")!.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.viewStyle("id:drp-sheet-preset-7d")!.backgroundColor).toBe("#fafafaff");
  // Nav buttons are 44×44 bordered; single full-width month with 44pt day rows.
  const prev = b(app.layout("id:drp-sheet-prev"))!;
  expect([prev[2], prev[3]]).toEqual([44, 44]);
  expect(app.viewStyle("id:drp-sheet-prev")!.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.texts("id:drp-sheet-hint")).toEqual(["Tap start & end dates"]);
  expect(app.layout("id:drp-sheet-month-1")).toBeNull();
  const day = b(app.layout("id:drp-sheet-day-2026-12-07"))!;
  expect(day[3]).toBe(44);
  expect(app.spanStyle("id:drp-sheet-day-2026-12-07 >> text:7")!.fontSize).toBe(14);
  // Draft press updates the footer status with the "From … pick end" copy.
  await app.press("id:drp-sheet-day-2026-12-16");
  await app.waitUntil(() => app.texts("id:drp-sheet-footer-text")[0] === "From 2026-12-16, pick end", { timeout: 2000 });
  expect(app.texts("id:drp-sheet-hint")).toEqual(["Select end date"]);
  // Second press commits and closes.
  await app.press("id:drp-sheet-day-2026-12-18");
  await app.waitUntil(() => app.texts("id:drp-sheet-value")[0] === "2026-12-16 – 2026-12-18", { timeout: 2000 });
  expect(app.texts("id:drp-log")[0]).toContain("sheet:2026-12-16~2026-12-18");
  expect(app.accessibility("id:drp-sheet-trigger")?.expanded).toBe(false);

  // Reopen: active sheet preset styling; Done closes without changing; preset commits & closes.
  await app.press("id:drp-sheet-trigger");
  await app.waitFor("id:drp-sheet-sheet-content", { timeout: 3000 });
  await app.wait(100);
  await app.press("id:drp-sheet-preset-mtd");
  await app.waitUntil(() => app.texts("id:drp-sheet-value")[0] === "2026-12-01 – 2026-12-15", { timeout: 2000 });
  expect(app.texts("id:drp-log")[0]).toContain("sheet:2026-12-01~2026-12-15");
  expect(app.accessibility("id:drp-sheet-trigger")?.expanded).toBe(false);
  await app.press("id:drp-sheet-trigger");
  await app.waitFor("id:drp-sheet-sheet-content", { timeout: 3000 });
  await app.wait(100);
  expect(app.accessibility("id:drp-sheet-preset-mtd")!.pressed).toBe("true");
  expect(app.viewStyle("id:drp-sheet-preset-mtd")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:drp-sheet-preset-mtd")!.borderColors).toEqual(["#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff"]);
  await app.press("id:drp-sheet-done");
  await app.waitUntil(() => app.accessibility("id:drp-sheet-trigger")?.expanded === false, { timeout: 2000 });
  expect(app.texts("id:drp-sheet-value")[0]).toBe("2026-12-01 – 2026-12-15");

  // Sheet month navigation stays on one month.
  await app.press("id:drp-sheet-trigger");
  await app.waitFor("id:drp-sheet-sheet-content", { timeout: 3000 });
  await app.wait(100);
  await app.press("id:drp-sheet-next");
  await app.waitUntil(() => app.accessibility("id:drp-sheet-month-0")?.label === "Jan 2027", { timeout: 2000 });
  expect(app.layout("id:drp-sheet-month-1")).toBeNull();
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:drp-sheet-trigger")?.expanded === false, { timeout: 2000 });

  // mobileSheet={false} keeps the popover even with forceMobile.
  expect(app.layout("id:drp-nosheet-trigger")).not.toBeNull();
  await app.press("id:drp-nosheet-trigger");
  await app.waitFor("id:drp-nosheet-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.accessibility("id:drp-nosheet-month-0")!.label).toBe("Dec 2026");
  expect(app.accessibility("id:drp-nosheet-month-1")!.label).toBe("Jan 2027");
  await app.keyboard.press("escape");
});

test("ToneDateRangePicker switches to the sheet under a narrow viewport", async () => {
  const app = await open("./entries/date-range-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("text:Date range picker fixtures", { timeout: 3000 });
  // Wide first: drp-empty opens the dual-month popover.
  await app.press("id:drp-empty-trigger");
  await app.waitFor("id:drp-empty-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.layout("id:drp-empty-month-1")).not.toBeNull();
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:drp-empty-trigger")?.expanded === false, { timeout: 2000 });
  // Narrow to 600pt (< 768): the same picker falls back to the bottom sheet.
  await app.setViewport(600, 1200);
  await app.wait(200);
  await app.press("id:drp-empty-trigger");
  await app.waitFor("id:drp-empty-sheet-content", { timeout: 3000 });
  await app.wait(100);
  expect(app.layout("id:drp-empty-popover")).toBeNull();
  expect(app.texts("id:drp-empty-sheet-title")).toEqual(["Select Date Range"]);
  expect(app.layout("id:drp-empty-month-1")).toBeNull();
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:drp-empty-trigger")?.expanded === false, { timeout: 2000 });
  // mobileSheet={false} (drp-nosheet) stays a popover even under 768pt.
  await app.press("id:drp-nosheet-trigger");
  await app.waitFor("id:drp-nosheet-popover", { timeout: 3000 });
  expect(app.layout("id:drp-nosheet-month-1")).not.toBeNull();
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:drp-nosheet-trigger")?.expanded === false, { timeout: 2000 });
  // Widening back restores the dual-month popover for drp-empty.
  await app.setViewport(1340, 1200);
  await app.wait(200);
  await app.press("id:drp-empty-trigger");
  await app.waitFor("id:drp-empty-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.layout("id:drp-empty-month-1")).not.toBeNull();
  await app.keyboard.press("escape");
});

test("ToneDateRangePicker dark scheme tokens", async () => {
  const app = await open("./entries/date-range-picker.tsx", {
    colorScheme: "dark",
    width: 1340,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("text:Date range picker fixtures", { timeout: 3000 });
  const trigger = app.viewStyle("id:drp-main-trigger")!;
  expect(trigger.backgroundColor).toBe("#171719ff");
  expect(trigger.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(app.spanStyle("id:drp-main-value >> text:2026-12-01 – 2026-12-14")!.color).toBe("#fafafaff");
  await app.press("id:drp-main-trigger");
  await app.waitFor("id:drp-main-popover", { timeout: 3000 });
  await app.wait(150);
  const paper = app.viewStyle("id:drp-main-popover")!;
  expect(paper.backgroundColor).toBe("#1d1d20ff");
  expect(paper.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  // Endpoint, in-range, muted hint and selected preset in dark tokens.
  expect(app.viewStyle("id:drp-main-day-2026-12-01")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:drp-main-day-2026-12-01 >> text:1")!.color).toBe("#0a0a0bff");
  expect(app.viewStyle("id:drp-main-day-2026-12-07")!.backgroundColor).toBeTruthy();
  expect(app.viewStyle("id:drp-main-day-2026-12-07")!.backgroundColor).not.toBe("#fafafaff");
  expect(app.viewStyle("id:drp-main-presets")!.borderColors![1]).toBe("#262629ff");
  expect(app.spanStyle("id:drp-main-hint >> text:Click start & end dates")!.color).toBe("#b4b4baff");
  // Disabled day in dark: disabled fill and hover absent.
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:drp-main-trigger")?.expanded === false, { timeout: 2000 });
  await app.press("id:drp-bounded-trigger");
  await app.waitFor("id:drp-bounded-popover", { timeout: 3000 });
  await app.wait(150);
  expect(app.spanStyle("id:drp-bounded-day-2026-12-10 >> text:10")!.color).toBe("#52525bff");
  expect(app.viewStyle("id:drp-bounded-day-2026-12-05")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:drp-bounded-day-2026-12-05 >> text:5")!.color).toBe("#0a0a0bff");
});
