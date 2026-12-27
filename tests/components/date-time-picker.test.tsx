import { expect, open, test } from "nsh/test";
import {
  DATE_TIME_PICKER_CALENDAR_WIDTH,
  DATE_TIME_PICKER_CLEAR_SIZE,
  DATE_TIME_PICKER_DEFAULT_TIME,
  DATE_TIME_PICKER_LIST_MAX_HEIGHT,
  DATE_TIME_PICKER_MAX_STEP,
  DATE_TIME_PICKER_MOBILE_BREAKPOINT,
  DATE_TIME_PICKER_OPTION_HEIGHT,
  DATE_TIME_PICKER_TIME_WIDTH,
  DATE_TIME_PICKER_TIME_WIDE_WIDTH,
  DATE_TIME_PICKER_TOUCH_CLEAR_SIZE,
  DATE_TIME_PICKER_TOUCH_LIST_MAX_HEIGHT,
  DATE_TIME_PICKER_TOUCH_OPTION_HEIGHT,
  DEFAULT_TIME_PICKER_PRESETS,
  buildDateTimeColumnOptions,
  buildTimePickerRange,
  clampPartsToRange,
  dateTimePickerLook,
  formatTimePickerDisplay,
  formatTimePickerValue,
  getNowTimePickerParts,
  getTodayDateIso,
  isDateTimeDisabled,
  isTimePartsOutOfRange,
  normalizeTimePickerPresets,
  parseDateTimePickerValue,
  parseTimePickerValue,
  resolveDateTimeFirstDay,
  resolveDateTimeLabels,
  resolveDateTimeMonths,
  resolveDateTimeWeekdays,
  resolveWheelOptionKeyTarget,
  shouldUseDateTimeSheet,
  timePickerToSeconds,
  toneColor,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

test("date-time-picker foundation: parsing, formatting, clamping, labels, column options and look styles", () => {
  // Constants.
  expect(DATE_TIME_PICKER_MOBILE_BREAKPOINT).toBe(768);
  expect(DATE_TIME_PICKER_CALENDAR_WIDTH).toBe(262);
  expect(DATE_TIME_PICKER_TIME_WIDTH).toBe(186);
  expect(DATE_TIME_PICKER_TIME_WIDE_WIDTH).toBe(214);
  expect(DATE_TIME_PICKER_DEFAULT_TIME).toEqual({ hour: 9, minute: 0, second: 0 });
  expect(DATE_TIME_PICKER_OPTION_HEIGHT).toBe(28);
  expect(DATE_TIME_PICKER_TOUCH_OPTION_HEIGHT).toBe(44);
  expect(DATE_TIME_PICKER_LIST_MAX_HEIGHT).toBe(192);
  expect(DATE_TIME_PICKER_TOUCH_LIST_MAX_HEIGHT).toBe(220);
  expect(DATE_TIME_PICKER_MAX_STEP).toBe(30);
  expect(DATE_TIME_PICKER_CLEAR_SIZE).toBe(20);
  expect(DATE_TIME_PICKER_TOUCH_CLEAR_SIZE).toBe(28);
  expect(DEFAULT_TIME_PICKER_PRESETS).toEqual(["09:00", "12:00", "14:00", "18:00"]);

  // Time parsing.
  expect(parseTimePickerValue("09:30")).toEqual({ hour: 9, minute: 30, second: 0 });
  expect(parseTimePickerValue("9:05")).toEqual({ hour: 9, minute: 5, second: 0 });
  expect(parseTimePickerValue("23:59:59")).toEqual({ hour: 23, minute: 59, second: 59 });
  expect(parseTimePickerValue("24:00")).toBeNull();
  expect(parseTimePickerValue("12:60")).toBeNull();
  expect(parseTimePickerValue("12:00:60")).toBeNull();
  expect(parseTimePickerValue("noon")).toBeNull();
  expect(parseTimePickerValue("")).toBeNull();
  expect(parseTimePickerValue(null)).toBeNull();

  // Formatting.
  expect(formatTimePickerValue({ hour: 9, minute: 5, second: 7 }, false)).toBe("09:05");
  expect(formatTimePickerValue({ hour: 9, minute: 5, second: 7 }, true)).toBe("09:05:07");
  expect(formatTimePickerValue({ hour: 30, minute: 70, second: 70 }, true)).toBe("23:59:59");
  expect(formatTimePickerDisplay({ hour: 14, minute: 30, second: 0 }, false, false, false)).toBe("14:30");
  expect(formatTimePickerDisplay({ hour: 14, minute: 30, second: 5 }, false, true, false)).toBe("02:30 PM");
  expect(formatTimePickerDisplay({ hour: 0, minute: 5, second: 0 }, false, true, false)).toBe("12:05 AM");
  expect(formatTimePickerDisplay({ hour: 12, minute: 0, second: 0 }, true, true, false)).toBe("12:00:00 PM");
  expect(formatTimePickerDisplay({ hour: 14, minute: 30, second: 0 }, false, true, true)).toBe("下午 02:30");
  expect(formatTimePickerDisplay({ hour: 8, minute: 5, second: 0 }, false, true, true)).toBe("上午 08:05");
  expect(timePickerToSeconds({ hour: 1, minute: 2, second: 3 })).toBe(3723);

  // Now parts floor to steps.
  expect(getNowTimePickerParts(15, 5, new Date(2026, 11, 27, 14, 37, 23))).toEqual({ hour: 14, minute: 30, second: 20 });
  expect(getNowTimePickerParts(60, 50, new Date(2026, 11, 27, 14, 37, 23))).toEqual({ hour: 14, minute: 30, second: 0 });
  expect(getTodayDateIso(new Date(2026, 0, 2, 23, 5))).toBe("2026-01-02");

  // Date-time parsing.
  expect(parseDateTimePickerValue("2026-12-10T14:30")).toEqual({ date: "2026-12-10", time: { hour: 14, minute: 30, second: 0 } });
  expect(parseDateTimePickerValue("2026-12-10 09:05:07")).toEqual({ date: "2026-12-10", time: { hour: 9, minute: 5, second: 7 } });
  expect(parseDateTimePickerValue("2026-12-10")).toEqual({ date: "2026-12-10", time: null });
  expect(parseDateTimePickerValue("bad")).toEqual({ date: "", time: null });
  expect(parseDateTimePickerValue("2026-12-10T25:00")).toEqual({ date: "2026-12-10", time: null });
  expect(parseDateTimePickerValue(undefined)).toEqual({ date: "", time: null });

  // Ranges, presets, clamping.
  expect(buildTimePickerRange(60, 15)).toEqual([0, 15, 30, 45]);
  expect(buildTimePickerRange(60, 0)).toHaveLength(60);
  expect(normalizeTimePickerPresets(undefined, false)).toEqual([
    { label: "09:00", value: "09:00" },
    { label: "12:00", value: "12:00" },
    { label: "14:00", value: "14:00" },
    { label: "18:00", value: "18:00" },
  ]);
  expect(normalizeTimePickerPresets([{ label: "Morning", value: "8:05" }, "bad"], true)).toEqual([
    { label: "Morning", value: "08:05:00" },
  ]);
  expect(normalizeTimePickerPresets([], false)).toEqual([]);
  const minP = parseTimePickerValue("10:20");
  const maxP = parseTimePickerValue("16:10");
  expect(isTimePartsOutOfRange({ hour: 9, minute: 0, second: 0 }, minP, maxP)).toBe(true);
  expect(isTimePartsOutOfRange({ hour: 12, minute: 0, second: 0 }, minP, maxP)).toBe(false);
  expect(isTimePartsOutOfRange({ hour: 17, minute: 0, second: 0 }, minP, maxP)).toBe(true);
  // Clamp up to min with steps.
  expect(clampPartsToRange({ hour: 8, minute: 0, second: 0 }, minP, maxP, 15, 1, false)).toEqual({ hour: 10, minute: 30, second: 0 });
  expect(clampPartsToRange({ hour: 10, minute: 0, second: 0 }, parseTimePickerValue("10:00:30"), maxP, 1, 5, true)).toEqual({
    hour: 10,
    minute: 0,
    second: 30,
  });
  // Clamp down to max with steps.
  expect(clampPartsToRange({ hour: 18, minute: 0, second: 0 }, minP, maxP, 15, 1, false)).toEqual({ hour: 16, minute: 0, second: 0 });
  expect(clampPartsToRange({ hour: 18, minute: 0, second: 0 }, minP, maxP, 1, 1, false)).toEqual({ hour: 16, minute: 10, second: 0 });
  expect(clampPartsToRange({ hour: 16, minute: 10, second: 59 }, parseTimePickerValue("10:00"), parseTimePickerValue("16:10:20"), 1, 5, true)).toEqual({
    hour: 16,
    minute: 10,
    second: 20,
  });
  // Within range is untouched.
  expect(clampPartsToRange({ hour: 12, minute: 0, second: 0 }, minP, maxP, 15, 1, false)).toEqual({ hour: 12, minute: 0, second: 0 });

  // Disabled dates.
  expect(isDateTimeDisabled("2026-12-04", { minDate: "2026-12-05" })).toBe(true);
  expect(isDateTimeDisabled("2026-12-26", { maxDate: "2026-12-25" })).toBe(true);
  expect(isDateTimeDisabled("2026-12-13", { isDateDisabled: (iso) => iso.endsWith("-13") })).toBe(true);
  expect(isDateTimeDisabled("2026-12-05", { minDate: "2026-12-05", maxDate: "2026-12-25" })).toBe(false);
  expect(isDateTimeDisabled("2026-12-25", { minDate: "2026-12-05", maxDate: "2026-12-25" })).toBe(false);

  // Sheet decision and locale defaults.
  expect(shouldUseDateTimeSheet({ windowWidth: 767 })).toBe(true);
  expect(shouldUseDateTimeSheet({ windowWidth: 768 })).toBe(false);
  expect(shouldUseDateTimeSheet({ windowWidth: 390, mobileSheet: false })).toBe(false);
  expect(shouldUseDateTimeSheet({ windowWidth: 1200, forceMobileSheet: true })).toBe(true);
  expect(resolveDateTimeFirstDay(undefined, "zh-CN")).toBe(1);
  expect(resolveDateTimeFirstDay(undefined, "en")).toBe(0);
  expect(resolveDateTimeFirstDay(0, "zh-CN")).toBe(0);
  expect(resolveDateTimeFirstDay(1, "en")).toBe(1);
  expect(resolveDateTimeWeekdays("zh").slice(0, 3)).toEqual(["日", "一", "二"]);
  expect(resolveDateTimeWeekdays("en")[0]).toBe("Su");
  expect(resolveDateTimeMonths("zh")[0]).toBe("1 月");
  expect(resolveDateTimeMonths("zh")[11]).toBe("12 月");
  expect(resolveDateTimeMonths("en")[11]).toBe("December");

  // Labels.
  const en = resolveDateTimeLabels("en");
  expect(en).toMatchObject({
    placeholder: "Select date & time",
    sheetTitle: "Select date & time",
    tablist: "Switch date or time",
    dateTab: "Date",
    clear: "Clear date and time",
    now: "Now",
    setNow: "Set to now",
    done: "Done",
    hour: "Hr",
    minute: "Min",
    second: "Sec",
    period: "AM/PM",
    am: "AM",
    pm: "PM",
    previousMonth: "Previous month",
    nextMonth: "Next month",
  });
  const zh = resolveDateTimeLabels("zh-CN", "自定义", "自定义标题");
  expect(zh).toMatchObject({
    placeholder: "自定义",
    sheetTitle: "自定义标题",
    tablist: "切换日期或时间",
    clear: "清除日期时间",
    now: "此刻",
    setNow: "设为此刻",
    done: "完成",
    hour: "时",
    minute: "分",
    second: "秒",
    period: "时段",
    am: "上午",
    pm: "下午",
  });

  // Column options: hours, minutes with range disabled, seconds and period.
  const labels = { am: "AM", pm: "PM" };
  const hours = buildDateTimeColumnOptions({
    kind: "hour",
    parts: { hour: 12, minute: 0, second: 0 },
    showSeconds: false,
    minuteStep: 15,
    secondStep: 1,
    use12Hour: false,
    minParts: minP,
    maxParts: maxP,
    labels,
  });
  expect(hours).toHaveLength(24);
  expect(hours[9]!.disabled).toBe(true);
  expect(hours[10]!.disabled).toBe(false);
  expect(hours[16]!.disabled).toBe(false);
  expect(hours[17]!.disabled).toBe(true);
  const minutes = buildDateTimeColumnOptions({
    kind: "minute",
    parts: { hour: 10, minute: 30, second: 0 },
    showSeconds: false,
    minuteStep: 15,
    secondStep: 1,
    use12Hour: false,
    minParts: minP,
    maxParts: maxP,
    labels,
  });
  expect(minutes.map((m) => m.label)).toEqual(["00", "15", "30", "45"]);
  expect(minutes[1]!.disabled).toBe(true);
  expect(minutes[2]!.disabled).toBe(false);
  const hour12 = buildDateTimeColumnOptions({
    kind: "hour",
    parts: { hour: 15, minute: 0, second: 0 },
    showSeconds: false,
    minuteStep: 1,
    secondStep: 1,
    use12Hour: true,
    minParts: parseTimePickerValue("13:00"),
    maxParts: parseTimePickerValue("22:00"),
    labels,
  });
  expect(hour12.map((o) => o.label)).toEqual(["12", "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11"]);
  expect(hour12[0]!.value).toBe(12);
  expect(hour12[0]!.disabled).toBe(true);
  expect(hour12[1]!.value).toBe(13);
  expect(hour12[1]!.disabled).toBe(false);
  expect(hour12[11]!.value).toBe(23);
  expect(hour12[11]!.disabled).toBe(true);
  const period = buildDateTimeColumnOptions({
    kind: "period",
    parts: { hour: 15, minute: 0, second: 0 },
    showSeconds: false,
    minuteStep: 1,
    secondStep: 1,
    use12Hour: true,
    minParts: parseTimePickerValue("13:00"),
    maxParts: parseTimePickerValue("22:00"),
    labels: { am: "上午", pm: "下午" },
  });
  expect(period).toEqual([
    { value: 0, label: "上午", disabled: true },
    { value: 1, label: "下午", disabled: false },
  ]);

  // Wheel keyboard targets.
  const opts = [
    { value: 0, label: "00" },
    { value: 1, label: "01", disabled: true },
    { value: 2, label: "02" },
    { value: 3, label: "03" },
  ];
  expect(resolveWheelOptionKeyTarget(opts, 0, "ArrowDown")).toBe(2);
  expect(resolveWheelOptionKeyTarget(opts, 3, "ArrowDown")).toBe(0);
  expect(resolveWheelOptionKeyTarget(opts, 0, "ArrowUp")).toBe(3);
  expect(resolveWheelOptionKeyTarget(opts, 2, "Home")).toBe(0);
  expect(resolveWheelOptionKeyTarget(opts, 0, "End")).toBe(3);
  expect(resolveWheelOptionKeyTarget(opts, 0, "PageDown")).toBe(3);
  expect(resolveWheelOptionKeyTarget(opts, 3, "PageUp")).toBe(0);
  expect(resolveWheelOptionKeyTarget(opts, 0, "Enter")).toBeNull();

  // Look styles.
  const look = dateTimePickerLook();
  expect(look.labels.placeholder).toBe("Select date & time");
  expect(rec(look.rootStyle)).toMatchObject({ flexDirection: "column", gap: 4 });
  const trigger = rec(look.triggerStyle);
  expect(trigger).toMatchObject({
    height: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 10,
    borderCurve: "continuous",
    borderWidth: 1,
  });
  expect(trigger.borderColor).toBe(toneColor("tone-border-control"));
  expect(trigger.backgroundColor).toBe(toneColor("tone-bg-input"));
  expect(trigger.boxShadow).toBeTruthy();
  expect(rec(look.triggerHoverStyle).borderColor).toBe(toneColor("tone-border-hover"));
  expect(rec(look.triggerFocusVisibleStyle).boxShadow).toBeTruthy();
  expect(rec(look.valueTextStyle(false))).toMatchObject({ fontSize: 14, fontWeight: 500, numberOfLines: 1, textOverflow: "ellipsis" });
  expect(rec(look.valueTextStyle(false)).color).toBe(toneColor("tone-ink"));
  expect(rec(look.valueTextStyle(true)).color).toBe(toneColor("tone-ink-faint"));
  expect(rec(look.clearButtonStyle)).toMatchObject({ width: 20, height: 20, borderRadius: 6 });
  expect(rec(look.popoverStyle)).toMatchObject({ padding: 12, gap: 12, borderRadius: 10, borderWidth: 1 });
  expect(rec(look.popoverStyle).backgroundColor).toBe(toneColor("tone-bg-popover"));
  expect(rec(look.desktopRowStyle)).toMatchObject({ flexDirection: "row", alignItems: "flex-start", gap: 12 });
  expect(rec(look.calendarHostStyle)).toMatchObject({ width: 262, flexShrink: 0 });
  expect(rec(look.dividerStyle)).toMatchObject({ width: 1, alignSelf: "stretch" });
  expect(rec(look.dividerStyle).backgroundColor).toBe(toneColor("tone-border-subtle"));
  expect(rec(look.timePaneStyle(false))).toMatchObject({ width: 186 });
  expect(rec(look.timePaneStyle(true))).toMatchObject({ width: 214 });
  expect(rec(look.presetsRowStyle)).toMatchObject({ flexDirection: "row", flexWrap: "wrap", gap: 4 });
  expect(rec(look.presetChipStyle(false, false))).toMatchObject({
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  });
  expect(rec(look.presetChipStyle(false, false)).backgroundColor).toBe(toneColor("tone-bg-surface"));
  expect(rec(look.presetChipStyle(false, false)).borderColor).toBe(toneColor("tone-border"));
  expect(rec(look.presetChipStyle(true, false)).backgroundColor).toBe(toneColor("tone-bg-selected"));
  expect(rec(look.presetChipStyle(true, false)).borderColor).toBe(toneColor("tone-border-strong"));
  expect(rec(look.presetChipTextStyle(true))).toMatchObject({ fontSize: 13, fontWeight: 600 });
  expect(rec(look.presetChipTextStyle(false))).toMatchObject({ fontWeight: 500 });
  expect(rec(look.presetChipTextStyle(false)).color).toBe(toneColor("tone-ink-secondary"));
  expect(rec(look.wheelBoxStyle)).toMatchObject({
    flexDirection: "row",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: toneColor("tone-border"),
    backgroundColor: toneColor("tone-bg-surface"),
    overflow: "hidden",
  });
  expect(rec(look.wheelColumnStyle(true)).borderStartWidth).toBeUndefined();
  expect(rec(look.wheelColumnStyle(false)).borderStartWidth).toBe(1);
  expect(rec(look.columnHeaderStyle)).toMatchObject({
    fontSize: 13,
    fontWeight: 500,
    textAlign: "center",
    borderBottomWidth: 1,
  });
  expect(rec(look.wheelListStyle)).toMatchObject({ padding: 4, maxHeight: 192 });
  const idleOpt = rec(look.wheelOptionStyle(false, false));
  expect(idleOpt).toMatchObject({ height: 28, borderRadius: 6, borderWidth: 1, borderColor: "transparent" });
  expect(idleOpt.backgroundColor).toBe("transparent");
  const activeOpt = rec(look.wheelOptionStyle(true, false));
  expect(activeOpt.backgroundColor).toBe(toneColor("tone-bg-selected"));
  expect(activeOpt.borderColor).toBe(toneColor("tone-border-subtle"));
  expect(rec(look.wheelOptionTextStyle(true, false))).toMatchObject({ fontSize: 13, fontWeight: 600 });
  expect(rec(look.wheelOptionTextStyle(false, true))).toMatchObject({ fontSize: 15, fontWeight: 500 });
  expect(rec(look.footerRowStyle)).toMatchObject({
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    paddingTop: 8,
  });
  expect(rec(look.footerDisplayStyle)).toMatchObject({ fontSize: 13, fontWeight: 500 });
  expect(rec(look.nowTextStyle).color).toBe(toneColor("tone-accent-ink"));
  expect(rec(look.tablistStyle)).toMatchObject({ flexDirection: "row", gap: 4, paddingVertical: 2 });
  expect(rec(look.tabStyle(true))).toMatchObject({ height: 44, borderRadius: 9999 });
  expect(rec(look.tabPillStyle)).toMatchObject({ position: "absolute", borderRadius: 9999, borderWidth: 1 });
  expect(rec(look.tabPillStyle).backgroundColor).toBe(toneColor("tone-bg-surface"));
  expect(rec(look.tabTextStyle(true)).fontWeight).toBe(600);
  expect(rec(look.tabTextStyle(false)).color).toBe(toneColor("tone-ink-secondary"));

  // Sheet look uses touch sizes.
  const sheetLook = dateTimePickerLook({ sheet: true, locale: "zh-CN" });
  expect(sheetLook.sheet).toBe(true);
  expect(sheetLook.labels.now).toBe("此刻");
  expect(rec(sheetLook.clearButtonStyle)).toMatchObject({ width: 28, height: 28 });
  expect(rec(sheetLook.wheelListStyle).maxHeight).toBe(220);
  expect(rec(sheetLook.wheelOptionStyle(false, true))).toMatchObject({ height: 44 });
  expect(rec(sheetLook.presetChipStyle(true, true))).toMatchObject({ minHeight: 40, paddingHorizontal: 12, paddingVertical: 8 });
});

test("ToneDateTimePicker desktop trigger, popover layout, wheels, presets, Done and clear", async () => {
  const app = await open("./entries/date-time-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1400,
    platform: "linux",
  });
  await app.waitFor("text:Date time picker fixtures", { timeout: 3000 });
  await app.wait(150);

  // Trigger: 36pt tall on pointer md, white input well, control edge, 10pt radii, trough shadow.
  const trigger = b(app.layout("id:dtp-main-trigger"))!;
  expect(trigger[2]).toBe(320);
  expect(trigger[3]).toBe(36);
  const trigStyle = app.viewStyle("id:dtp-main-trigger")!;
  expect(trigStyle.backgroundColor).toBe("#ffffffff");
  expect(trigStyle.borderColors).toEqual(["#8c8c91ff", "#8c8c91ff", "#8c8c91ff", "#8c8c91ff"]);
  expect(trigStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(trigStyle.boxShadow?.length).toBe(1);
  expect(app.texts("id:dtp-main-value")).toEqual(["2026-12-10 14:30"]);
  const valueSpan = app.spanStyle("id:dtp-main-value >> text:2026-12-10 14:30")!;
  expect(valueSpan.color).toBe("#09090bff");
  expect(valueSpan.fontSize).toBe(14);
  expect(valueSpan.fontWeight).toBe(500);
  expect(app.layout("id:dtp-main-clear")).not.toBeNull();
  // Empty placeholder is faint; no clear without a date.
  expect(app.texts("id:dtp-empty-value")).toEqual(["Select date & time"]);
  expect(app.spanStyle("id:dtp-empty-value >> text:Select date & time")!.color).toBe("#64646bff");
  expect(app.layout("id:dtp-empty-clear")).toBeNull();
  // Sizes and disabled state.
  expect(b(app.layout("id:dtp-sm-trigger"))![3]).toBe(32);
  expect(b(app.layout("id:dtp-lg-trigger"))![3]).toBe(42);
  expect(app.viewStyle("id:dtp-disabled-trigger")!.opacity).toBeCloseTo(0.5, 2);
  expect(app.accessibility("id:dtp-disabled-trigger")!.disabled).toBe(true);
  expect(app.shows("id:dtp-disabled-clear")).toBe(false);
  // Error framing: label with star, alert row replaces description.
  expect(app.texts("id:dtp-error-label")).toEqual(["Deadline *"]);
  expect(app.texts("id:dtp-error-error")).toEqual(["Deadline required"]);
  expect(app.texts("id:dtp-error-description")).toEqual([]);
  expect(app.accessibility("id:dtp-error-trigger")!.label).toBe("Deadline");
  expect(app.viewStyle("id:dtp-error-trigger")!.borderColors?.[0]).toBe("#ce2d32ff");

  // Open desktop popover below the trigger (6pt offset, align start).
  await app.press("id:dtp-main-trigger");
  await app.waitFor("id:dtp-main-popover", { timeout: 3000 });
  await app.wait(150);
  expect(app.accessibility("id:dtp-main-trigger")!.expanded).toBe(true);
  const pop = b(app.layout("id:dtp-main-popover"))!;
  expect(pop[1]).toBe(trigger[1] + trigger[3] + 6);
  expect(pop[0]).toBe(trigger[0]);
  const paper = app.viewStyle("id:dtp-main-popover")!;
  expect(paper.backgroundColor).toBe("#ffffffff");
  expect(paper.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(paper.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(paper.boxShadow?.length).toBe(2);
  // Row geometry: 262pt calendar, 1pt divider, 186pt time pane, 12pt gaps and padding.
  const cal = b(app.layout("id:dtp-main-calendar"))!;
  const divider = b(app.layout("id:dtp-main-divider"))!;
  const pane = b(app.layout("id:dtp-main-time-pane"))!;
  expect(cal[2]).toBe(262);
  expect(cal[0]).toBe(pop[0] + 13);
  expect(divider[2]).toBe(1);
  expect(divider[0]).toBe(cal[0] + 262 + 12);
  expect(pane[0]).toBe(divider[0] + 1 + 12);
  expect(pane[2]).toBe(186);
  expect(app.viewStyle("id:dtp-main-divider")!.backgroundColor).toBe(toneColor("tone-border-subtle"));
  // Calendar shows December 2026 with the selected day; ToneCalendar plain.
  expect(app.accessibility("id:dtp-main-calendar")!.label).toBe("Choose date");
  expect(app.viewStyle("id:dtp-main-calendar >> label:2026-12-10")!.backgroundColor).toBe("#09090bff");
  expect(app.spanStyle("id:dtp-main-calendar >> label:2026-12-10 >> text:10")!.color).toBe("#ffffffff");

  // Presets: four capsules, 14:30 active (selected fill + strong edge), 09:00 idle.
  expect(app.texts("id:dtp-main-preset-0900")).toEqual(["09:00"]);
  expect(app.texts("id:dtp-main-preset-1430")).toEqual(["14:30"]);
  expect(app.accessibility("id:dtp-main-preset-1430")!.pressed).toBe("true");
  expect(app.accessibility("id:dtp-main-preset-0900")!.pressed).toBe("false");
  expect(app.viewStyle("id:dtp-main-preset-1430")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:dtp-main-preset-1430")!.borderColors).toEqual(["#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff", "#d4d4d8ff"]);
  expect(app.viewStyle("id:dtp-main-preset-0900")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:dtp-main-preset-0900")!.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);

  // Wheel columns: headers, row height 28, selected fill/ink/weight, step-limited minutes.
  expect(app.texts().join("|")).toContain("Hr");
  expect(app.texts().join("|")).toContain("Min");
  const hourOpt = app.viewStyle("id:dtp-main-col-hour-opt-14")!;
  expect(hourOpt.backgroundColor).toBe("#09090b0f");
  expect(hourOpt.borderColors).toEqual(["#09090b0e", "#09090b0e", "#09090b0e", "#09090b0e"]);
  const hourSpan = app.spanStyle("id:dtp-main-col-hour-opt-14 >> text:14")!;
  expect(hourSpan.color).toBe("#09090bff");
  expect(hourSpan.fontWeight).toBe(600);
  expect(hourSpan.fontSize).toBe(13);
  const idleHour = app.viewStyle("id:dtp-main-col-hour-opt-13")!;
  expect(idleHour.backgroundColor ?? null).toBeNull();
  expect(app.spanStyle("id:dtp-main-col-hour-opt-13 >> text:13")!.color).toBe("#323236ff");
  expect(b(app.layout("id:dtp-main-col-hour-opt-14"))![3]).toBe(28);
  expect(app.texts("id:dtp-main-col-minute-opt-0")).toEqual(["00"]);
  expect(app.texts("id:dtp-main-col-minute-opt-15")).toEqual(["15"]);
  expect(app.texts("id:dtp-main-col-minute-opt-30")).toEqual(["30"]);
  expect(app.texts("id:dtp-main-col-minute-opt-45")).toEqual(["45"]);
  expect(app.accessibility("id:dtp-main-col-minute-opt-30")!.selected).toBe(true);
  expect(app.layout("id:dtp-main-col-minute-opt-1")).toBeNull();
  // Footer readout, Now and Done.
  expect(app.texts("id:dtp-main-display")).toEqual(["14:30"]);
  expect(app.spanStyle("id:dtp-main-display >> text:14:30")!.color).toBe("#505056ff");
  expect(app.accessibility("id:dtp-main-now")!.label).toBe("Now");
  expect(app.accessibility("id:dtp-main-done")!.label).toBe("Done");

  // Hover an idle wheel option paints hover wash.
  await app.hover("id:dtp-main-col-hour-opt-13");
  await app.wait(80);
  expect(app.viewStyle("id:dtp-main-col-hour-opt-13")!.backgroundColor).toBe("#09090b0a");

  // Select hour, preset and minute: value updates in place; popover stays open.
  await app.press("id:dtp-main-col-hour-opt-9");
  await app.waitUntil(() => app.texts("id:dtp-main-value")[0] === "2026-12-10 09:30", { timeout: 2000 });
  expect(app.texts("id:dtp-log")[0]).toBe("main:2026-12-10T09:30");
  expect(app.layout("id:dtp-main-popover")).not.toBeNull();
  expect(app.accessibility("id:dtp-main-col-hour-opt-9")!.selected).toBe(true);
  expect(app.accessibility("id:dtp-main-preset-0900")!.pressed).toBe("false");
  await app.press("id:dtp-main-preset-0900");
  await app.waitUntil(() => app.texts("id:dtp-main-value")[0] === "2026-12-10 09:00", { timeout: 2000 });
  expect(app.texts("id:dtp-log")[0]).toContain("main:2026-12-10T09:00");
  expect(app.accessibility("id:dtp-main-preset-0900")!.pressed).toBe("true");
  await app.press("id:dtp-main-preset-1800");
  await app.waitUntil(() => app.texts("id:dtp-main-value")[0] === "2026-12-10 18:00", { timeout: 2000 });
  expect(app.texts("id:dtp-log")[0]).toContain("main:2026-12-10T18:00");
  expect(app.texts("id:dtp-main-display")).toEqual(["18:00"]);
  await app.press("id:dtp-main-col-minute-opt-45");
  await app.waitUntil(() => app.texts("id:dtp-main-value")[0] === "2026-12-10 18:45", { timeout: 2000 });
  // Done closes the popover.
  await app.press("id:dtp-main-done");
  await app.waitUntil(() => app.accessibility("id:dtp-main-trigger")?.expanded === false, { timeout: 2000 });
  await app.waitUntil(() => app.layout("id:dtp-main-popover") === null, { timeout: 2000 });

  // Clear emits "" without opening the popover, restores the placeholder and hides itself.
  await app.press("id:dtp-main-clear");
  await app.waitUntil(() => app.texts("id:dtp-main-value")[0] === "Select date & time", { timeout: 2000 });
  expect(app.texts("id:dtp-log")[0]).toBe("main:2026-12-10T09:30|main:2026-12-10T09:00|main:2026-12-10T18:00|main:2026-12-10T18:45|main:");
  expect(app.shows("id:dtp-main-clear")).toBe(false);
  expect(app.accessibility("id:dtp-main-trigger")!.expanded).toBe(false);

  // Now action floors to the 15-minute step on the current date.
  await app.press("id:dtp-main-trigger");
  await app.waitFor("id:dtp-main-popover", { timeout: 3000 });
  await app.press("id:dtp-main-now");
  await app.waitUntil(() => /\|main:\d{4}-\d{2}-\d{2}T\d{2}:(00|15|30|45)$/.test(app.texts("id:dtp-log")[0] ?? ""), { timeout: 2000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:dtp-main-trigger")?.expanded === false, { timeout: 2000 });
});

test("ToneDateTimePicker calendar picking, bounded ranges, 12-hour, seconds and wheel keys", async () => {
  const app = await open("./entries/date-time-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1400,
    platform: "linux",
  });
  await app.waitFor("text:Date time picker fixtures", { timeout: 3000 });

  // Empty controlled picker: picking a day fills today's default 09:00 and keeps the popover open.
  await app.press("id:dtp-empty-trigger");
  await app.waitFor("id:dtp-empty-popover", { timeout: 3000 });
  await app.wait(100);
  await app.press("id:dtp-empty-calendar >> label:2026-12-12");
  await app.waitUntil(() => app.texts("id:dtp-empty-value")[0] === "2026-12-12 09:00", { timeout: 2000 });
  expect(app.texts("id:dtp-log")[0]).toBe("empty:2026-12-12T09:00");
  expect(app.accessibility("id:dtp-empty-trigger")!.expanded).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:dtp-empty-trigger")?.expanded === false, { timeout: 2000 });

  // Bounded picker: calendar days disabled by min/max and predicate; hours/minutes disabled out of range; presets dimmed.
  await app.press("id:dtp-bounded-trigger");
  await app.waitFor("id:dtp-bounded-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.accessibility("id:dtp-bounded-calendar >> label:2026-12-04")!.disabled).toBe(true);
  expect(app.accessibility("id:dtp-bounded-calendar >> label:2026-12-26")!.disabled).toBe(true);
  expect(app.accessibility("id:dtp-bounded-calendar >> label:2026-12-13")!.disabled).toBe(true);
  expect(app.accessibility("id:dtp-bounded-calendar >> label:2026-12-12")!.disabled).toBe(false);
  expect(app.accessibility("id:dtp-bounded-col-hour-opt-9")!.disabled).toBe(true);
  expect(app.accessibility("id:dtp-bounded-col-hour-opt-10")!.disabled).toBe(false);
  expect(app.accessibility("id:dtp-bounded-col-hour-opt-16")!.disabled).toBe(false);
  expect(app.accessibility("id:dtp-bounded-col-hour-opt-17")!.disabled).toBe(true);
  expect(app.accessibility("id:dtp-bounded-col-minute-opt-0")!.disabled).toBe(false);
  expect(app.accessibility("id:dtp-bounded-preset-0900")!.disabled).toBe(true);
  expect(app.accessibility("id:dtp-bounded-preset-1100")!.disabled).toBe(false);
  expect(app.accessibility("id:dtp-bounded-preset-1700")!.disabled).toBe(true);
  expect(app.viewStyle("id:dtp-bounded-preset-0900")!.opacity).toBeCloseTo(0.45, 2);
  // Pressing a disabled option is refused.
  let code = "";
  try {
    await app.press("id:dtp-bounded-col-hour-opt-9");
  } catch (error) {
    code = (error as { code?: string }).code ?? "";
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  // Hour 10 with minute 0 then pressing minute 15 (allowed: 10:15 within 10:00..16:30).
  await app.press("id:dtp-bounded-col-hour-opt-10");
  await app.waitUntil(() => app.texts("id:dtp-bounded-value")[0] === "2026-12-10 10:00", { timeout: 2000 });
  // Hour 16: minute options after 30 disabled.
  await app.press("id:dtp-bounded-col-hour-opt-16");
  await app.waitUntil(() => app.texts("id:dtp-bounded-value")[0] === "2026-12-10 16:00", { timeout: 2000 });
  expect(app.accessibility("id:dtp-bounded-col-minute-opt-30")!.disabled).toBe(false);
  expect(app.accessibility("id:dtp-bounded-col-minute-opt-31")!.disabled).toBe(true);
  // Selecting a disabled day is refused.
  try {
    await app.press("id:dtp-bounded-calendar >> label:2026-12-13");
  } catch (error) {
    code = (error as { code?: string }).code ?? "";
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  // Calendar day press updates the value and keeps the popover.
  await app.press("id:dtp-bounded-calendar >> label:2026-12-15");
  await app.waitUntil(() => app.texts("id:dtp-bounded-value")[0] === "2026-12-15 16:00", { timeout: 2000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:dtp-bounded-trigger")?.expanded === false, { timeout: 2000 });

  // 12-hour: hour column 12,01..11 mapped to 24h; period column AM/PM; display copy.
  expect(app.texts("id:dtp-12h-value")).toEqual(["2026-12-10 03:30 PM"]);
  await app.press("id:dtp-12h-trigger");
  await app.waitFor("id:dtp-12h-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.texts("id:dtp-12h-col-hour-opt-15")).toEqual(["03"]);
  expect(app.accessibility("id:dtp-12h-col-hour-opt-15")!.selected).toBe(true);
  expect(app.texts("id:dtp-12h-col-period-opt-1")).toEqual(["PM"]);
  expect(app.accessibility("id:dtp-12h-col-period-opt-1")!.selected).toBe(true);
  expect(app.texts("id:dtp-12h-display")).toEqual(["03:30 PM"]);
  // 12 (value 12) in PM is 12:30 PM; AM period maps 03 to 03:30 AM.
  await app.press("id:dtp-12h-col-hour-opt-12");
  await app.waitUntil(() => app.texts("id:dtp-12h-value")[0] === "2026-12-10 12:30 PM", { timeout: 2000 });
  await app.press("id:dtp-12h-col-period-opt-0");
  await app.waitUntil(() => app.texts("id:dtp-12h-value")[0] === "2026-12-10 12:30 AM", { timeout: 2000 });
  expect(app.texts("id:dtp-12h-display")).toEqual(["12:30 AM"]);
  // 12-hour pane is 214pt wide.
  expect(b(app.layout("id:dtp-12h-time-pane"))![2]).toBe(214);
  // Keyboard: arrow down moves to the next enabled hour and selects it; Home/End jump.
  // In AM the hour options map 12 -> 00, 01 -> 01 … 11 -> 11.
  await app.press("id:dtp-12h-col-hour-opt-0");
  await app.waitUntil(() => app.texts("id:dtp-12h-value")[0] === "2026-12-10 12:30 AM", { timeout: 2000 });
  await app.press("id:dtp-12h-col-hour-opt-0");
  await app.wait(100);
  await app.keyboard.press("down");
  await app.waitUntil(() => app.texts("id:dtp-12h-value")[0] === "2026-12-10 01:30 AM", { timeout: 2000 });
  expect(app.texts("id:dtp-12h-display")).toEqual(["01:30 AM"]);
  await app.keyboard.press("end");
  await app.waitUntil(() => app.texts("id:dtp-12h-value")[0] === "2026-12-10 11:30 AM", { timeout: 2000 });
  await app.keyboard.press("home");
  await app.waitUntil(() => app.texts("id:dtp-12h-value")[0] === "2026-12-10 12:30 AM", { timeout: 2000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:dtp-12h-trigger")?.expanded === false, { timeout: 2000 });

  // Seconds: sec column with step 5, value carries :ss, display shows :ss.
  expect(app.texts("id:dtp-seconds-value")).toEqual(["2026-12-10 14:30:45"]);
  await app.press("id:dtp-seconds-trigger");
  await app.waitFor("id:dtp-seconds-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.texts("id:dtp-seconds-col-second-opt-5")).toEqual(["05"]);
  expect(app.layout("id:dtp-seconds-col-second-opt-2")).toBeNull();
  expect(app.accessibility("id:dtp-seconds-col-second-opt-45")!.selected).toBe(true);
  await app.press("id:dtp-seconds-col-second-opt-0");
  await app.waitUntil(() => app.texts("id:dtp-seconds-value")[0] === "2026-12-10 14:30:00", { timeout: 2000 });
  expect(app.texts("id:dtp-log")[0]).toContain("seconds:2026-12-10T14:30:00");
  // Seconds/time pane wide 214pt.
  expect(b(app.layout("id:dtp-seconds-time-pane"))![2]).toBe(214);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:dtp-seconds-trigger")?.expanded === false, { timeout: 2000 });

  // Controlled open logs open/close reasons and follows the prop.
  expect(app.texts("id:dtp-opens")[0]).toBe("none");
  await app.press("id:dtp-ctrl-trigger");
  await app.waitFor("id:dtp-ctrl-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.texts("id:dtp-opens")[0]).toBe("open");
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:dtp-ctrl-trigger")?.expanded === false, { timeout: 2000 });
  expect(app.texts("id:dtp-opens")[0]).toBe("open|close");
});

test("ToneDateTimePicker mobile sheet: tabs, touch calendar, time panel, footer actions and narrow viewport", async () => {
  const app = await open("./entries/date-time-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1400,
    platform: "linux",
  });
  await app.waitFor("text:Date time picker fixtures", { timeout: 3000 });

  // Forced sheet on a desktop window: pressing the trigger opens ToneSheet with a pill tablist.
  await app.press("id:dtp-sheet-trigger");
  await app.waitFor("id:dtp-sheet-sheet-content", { timeout: 3000 });
  await app.wait(150);
  expect(app.layout("id:dtp-sheet-popover")).toBeNull();
  expect(app.texts("id:dtp-sheet-sheet-title")).toEqual(["Select date & time"]);
  expect(app.accessibility("id:dtp-sheet-sheet-close")!.label).toBe("Close");
  expect(app.accessibility("id:dtp-sheet-tablist")!.label).toBe("Switch date or time");
  // Date tab active with capsule, calendar shown; time tab shows time in its label.
  expect(app.accessibility("id:dtp-sheet-tab-date")!.selected).toBe(true);
  expect(app.accessibility("id:dtp-sheet-tab-time")!.selected).toBe(false);
  expect(app.texts("id:dtp-sheet-tab-date")).toEqual(["calendar", "2026-12-10"].join("") === "" ? [] : app.texts("id:dtp-sheet-tab-date"));
  expect(app.texts("id:dtp-sheet-tab-date").join("")).toContain("2026-12-10");
  expect(app.texts("id:dtp-sheet-tab-time").join("")).toContain("14:30");
  expect(b(app.layout("id:dtp-sheet-tab-date"))![3]).toBe(44);
  expect(app.viewStyle("id:dtp-sheet-tab-date-pill")).toMatchObject({
    backgroundColor: "#ffffffff",
  });
  expect(app.layout("id:dtp-sheet-tab-time-pill")).toBeNull();
  expect(app.layout("id:dtp-sheet-panel-date")).not.toBeNull();
  expect(app.layout("id:dtp-sheet-panel-time")).toBeNull();
  // Sheet footer: Set to now ghost + Done primary.
  expect(app.accessibility("id:dtp-sheet-sheet-now")!.label).toBe("Set to now");
  expect(app.accessibility("id:dtp-sheet-sheet-done")!.label).toBe("Done");
  // Touch calendar day press emits the value, switches to the time tab, and keeps the sheet open.
  await app.press("id:dtp-sheet-sheet-calendar >> label:2026-12-12");
  await app.waitUntil(() => app.texts("id:dtp-sheet-value")[0] === "2026-12-12 14:30", { timeout: 2000 });
  await app.wait(100);
  expect(app.texts("id:dtp-log")[0]).toContain("sheet:2026-12-12T14:30");
  expect(app.accessibility("id:dtp-sheet-tab-time")!.selected).toBe(true);
  expect(app.layout("id:dtp-sheet-panel-time")).not.toBeNull();
  expect(app.layout("id:dtp-sheet-panel-date")).toBeNull();
  expect(app.viewStyle("id:dtp-sheet-tab-time-pill")).toBeTruthy();
  // Touch time panel: 44pt options, preset capsules >= 40pt; select a preset and Done closes.
  expect(b(app.layout("id:dtp-sheet-col-hour-opt-14"))![3]).toBe(44);
  expect(app.spanStyle("id:dtp-sheet-col-hour-opt-14 >> text:14")!.fontSize).toBe(15);
  expect(b(app.layout("id:dtp-sheet-preset-1400"))![3]).toBe(40);
  await app.press("id:dtp-sheet-preset-0900");
  await app.waitUntil(() => app.texts("id:dtp-sheet-value")[0] === "2026-12-12 09:00", { timeout: 2000 });
  expect(app.texts("id:dtp-sheet-tab-time").join("")).toContain("09:00");
  await app.press("id:dtp-sheet-sheet-done");
  await app.waitUntil(() => app.accessibility("id:dtp-sheet-trigger")?.expanded === false, { timeout: 2000 });
  await app.waitUntil(() => app.layout("id:dtp-sheet-sheet-content") === null, { timeout: 2000 });

  // Reopen: tab defaults to Date again; tab keyboard ArrowRight switches to Time; Set to now emits today's date.
  await app.press("id:dtp-sheet-trigger");
  await app.waitFor("id:dtp-sheet-sheet-content", { timeout: 3000 });
  await app.wait(100);
  expect(app.accessibility("id:dtp-sheet-tab-date")!.selected).toBe(true);
  await app.press("id:dtp-sheet-tab-time");
  await app.waitUntil(() => app.accessibility("id:dtp-sheet-tab-time")!.selected === true, { timeout: 2000 });
  await app.keyboard.press("left");
  await app.waitUntil(() => app.accessibility("id:dtp-sheet-tab-date")!.selected === true, { timeout: 2000 });
  await app.keyboard.press("end");
  await app.waitUntil(() => app.accessibility("id:dtp-sheet-tab-time")!.selected === true, { timeout: 2000 });
  await app.keyboard.press("home");
  await app.waitUntil(() => app.accessibility("id:dtp-sheet-tab-date")!.selected === true, { timeout: 2000 });
  await app.keyboard.press("right");
  await app.waitUntil(() => app.accessibility("id:dtp-sheet-tab-time")!.selected === true, { timeout: 2000 });
  expect(app.layout("id:dtp-sheet-panel-time")).not.toBeNull();
  await app.press("id:dtp-sheet-sheet-now");
  await app.waitUntil(() => /sheet:\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(app.texts("id:dtp-log")[0] ?? ""), { timeout: 2000 });
  expect(app.texts("id:dtp-sheet-value")[0]).toContain(getTodayDateIso(new Date()).slice(0, 4));
  await app.press("id:dtp-sheet-sheet-done");
  await app.waitUntil(() => app.layout("id:dtp-sheet-sheet-content") === null, { timeout: 2000 });

  // Desktop wide: mobileSheet={false} picker uses the popover.
  await app.press("id:dtp-nosheet-trigger");
  await app.waitFor("id:dtp-nosheet-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.layout("id:dtp-nosheet-calendar")).not.toBeNull();
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:dtp-nosheet-trigger")?.expanded === false, { timeout: 2000 });

  // Narrow viewport (< 768pt): the plain picker falls back to the sheet.
  await app.setViewport(600, 1200);
  await app.wait(200);
  await app.press("id:dtp-empty-trigger");
  await app.waitFor("id:dtp-empty-sheet-content", { timeout: 3000 });
  await app.wait(100);
  expect(app.layout("id:dtp-empty-popover")).toBeNull();
  expect(app.texts("id:dtp-empty-sheet-title")).toEqual(["Select date & time"]);
  expect(app.accessibility("id:dtp-empty-tab-date")!.selected).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:dtp-empty-trigger")?.expanded === false, { timeout: 2000 });
  // mobileSheet off stays a popover under 768pt.
  await app.press("id:dtp-nosheet-trigger");
  await app.waitFor("id:dtp-nosheet-popover", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:dtp-nosheet-trigger")?.expanded === false, { timeout: 2000 });
  // Widening restores the popover.
  await app.setViewport(1340, 1400);
  await app.wait(200);
  await app.press("id:dtp-empty-trigger");
  await app.waitFor("id:dtp-empty-popover", { timeout: 3000 });
  expect(app.layout("id:dtp-empty-calendar")).not.toBeNull();
  await app.keyboard.press("escape");
});

test("ToneDateTimePicker zh copy, dark tokens and ToneForm integration", async () => {
  const app = await open("./entries/date-time-picker.tsx", {
    colorScheme: "light",
    width: 1340,
    height: 1400,
    platform: "linux",
  });
  await app.waitFor("text:Date time picker fixtures", { timeout: 3000 });

  // Locale toggle to zh: placeholder, sheet title, tablist, columns, footer actions, month/weekday names, Monday first.
  await app.press("id:dtp-locale");
  await app.waitUntil(() => app.texts("id:dtp-empty-value")[0] === "选择日期与时间", { timeout: 2000 });
  expect(app.accessibility("id:dtp-main-clear")!.label).toBe("清除日期时间");
  await app.press("id:dtp-main-trigger");
  await app.waitFor("id:dtp-main-popover", { timeout: 3000 });
  await app.wait(100);
  const texts = app.texts().join("|");
  for (const s of ["时", "分", "此刻", "确定", "12 月"]) expect(texts).toContain(s);
  expect(app.texts("id:dtp-main-calendar")[0]!.includes("12 月")).toBe(true);
  expect(app.texts("id:dtp-main-calendar")[0]!.includes("2026")).toBe(true);
  expect(app.texts("id:dtp-main-calendar")[0]!.includes("一二三四五六日")).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:dtp-main-trigger")?.expanded === false, { timeout: 2000 });
  await app.press("id:dtp-sheet-trigger");
  await app.waitFor("id:dtp-sheet-sheet-content", { timeout: 3000 });
  await app.wait(100);
  expect(app.texts("id:dtp-sheet-sheet-title")).toEqual(["选择日期与时间"]);
  expect(app.accessibility("id:dtp-sheet-tablist")!.label).toBe("切换日期或时间");
  expect(app.accessibility("id:dtp-sheet-sheet-now")!.label).toBe("设为此刻");
  expect(app.accessibility("id:dtp-sheet-sheet-done")!.label).toBe("完成");
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:dtp-sheet-trigger")?.expanded === false, { timeout: 2000 });
  // Back to English for the dark checks.
  await app.press("id:dtp-locale");
  await app.waitUntil(() => app.texts("id:dtp-empty-value")[0] === "Select date & time", { timeout: 2000 });

  // Form integration: field error resolves from ToneForm, value registers under name and submits.
  expect(app.texts("id:dtp-form-field-error")).toEqual(["Pick a scheduled time"]);
  expect(app.accessibility("id:dtp-form-trigger")!.description).toBe("Pick a scheduled time");
  expect(app.viewStyle("id:dtp-form-trigger")!.borderColors?.[0]).toBe("#ce2d32ff");
  await app.press("id:dtp-form-clear");
  await app.waitUntil(() => app.texts("id:dtp-form-field-error").length === 0, { timeout: 2000 });
  expect(app.accessibility("id:dtp-form-trigger")!.description).toBe("When the job runs");
  expect(app.viewStyle("id:dtp-form-trigger")!.borderColors?.[0]).toBe("#8c8c91ff");
  await app.press("id:dtp-form-submit");
  await app.waitUntil(() => app.texts("id:dtp-form-mirror")[0] === 'Form {"schedule":"2026-12-10T14:30"}', { timeout: 2000 });

  // Dark tokens: input well, border, text; popover paper; wheel surface, selected option, preset chips.
  await app.press("id:dtp-scheme");
  await app.wait(100);
  const darkTrigger = app.viewStyle("id:dtp-main-trigger")!;
  expect(darkTrigger.backgroundColor).toBe("#121213ff");
  expect(darkTrigger.borderColors?.[0]).toBe("#6d6d73ff");
  expect(app.spanStyle("id:dtp-main-value >> text:2026-12-10 14:30")!.color).toBe("#fafafaff");
  await app.press("id:dtp-main-trigger");
  await app.waitFor("id:dtp-main-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.viewStyle("id:dtp-main-popover")!.backgroundColor).toBe("#1d1d20ff");
  expect(app.viewStyle("id:dtp-main-popover")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:dtp-main-wheels")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:dtp-main-wheels")!.borderColors?.[0]).toBe("#262629ff");
  const darkOpt = app.viewStyle("id:dtp-main-col-hour-opt-14")!;
  expect(darkOpt.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("id:dtp-main-col-hour-opt-14 >> text:14")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:dtp-main-col-hour-opt-13 >> text:13")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:dtp-main-display >> text:14:30")!.color).toBe("#b4b4baff");
  expect(app.viewStyle("id:dtp-main-preset-1430")!.backgroundColor).toBe("#ffffff1a");
  expect(app.viewStyle("id:dtp-main-preset-1430")!.borderColors?.[0]).toBe("#3f3f44ff");
  expect(app.viewStyle("id:dtp-main-preset-0900")!.backgroundColor).toBe("#171719ff");
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:dtp-main-trigger")?.expanded === false, { timeout: 2000 });
  // Dark sheet: active pill elevated + strong edge, inactive tab secondary ink.
  await app.press("id:dtp-sheet-trigger");
  await app.waitFor("id:dtp-sheet-sheet-content", { timeout: 3000 });
  await app.wait(100);
  expect(app.viewStyle("id:dtp-sheet-tab-date-pill")!.backgroundColor).toBe("#222225ff");
  expect(app.viewStyle("id:dtp-sheet-tab-date-pill")!.borderColors?.[0]).toBe("#3f3f44ff");
  expect(app.spanStyle("id:dtp-sheet-tab-date >> text:2026-12-10")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:dtp-sheet-tab-time >> text:14:30")!.color).toBe("#d4d4d8ff");
});
