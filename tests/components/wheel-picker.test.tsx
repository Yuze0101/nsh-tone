import { expect, open, test } from "nsh/test";
import {
  findWheelPickerNextEnabledIndex,
  isWheelPickerDiscreteWheel,
  resolveWheelPickerActiveIndex,
  resolveWheelPickerCancelLabel,
  resolveWheelPickerConfirmLabel,
  resolveWheelPickerEnabledIndex,
  resolveWheelPickerItemHeight,
  resolveWheelPickerKeyTarget,
  resolveWheelPickerLabel,
  resolveWheelPickerRowVisual,
  resolveWheelPickerSurface,
  resolveWheelPickerValues,
  resolveWheelPickerVisibleCount,
  resolveWheelPickerWheelRawDelta,
  resolveWheelPickerWheelSteps,
  stepWheelPickerEnabledIndex,
  WHEEL_PICKER_CAPTURE_KEYS,
  WHEEL_PICKER_COLUMN_GAP,
  WHEEL_PICKER_DISABLED_OPACITY,
  WHEEL_PICKER_DRAG_THRESHOLD_PX,
  WHEEL_PICKER_HEADER_PADDING_X,
  WHEEL_PICKER_HEADER_PADDING_Y,
  WHEEL_PICKER_INSET,
  WHEEL_PICKER_ITEM_HEIGHT,
  WHEEL_PICKER_MASK,
  WHEEL_PICKER_ROW_OPACITY,
  WHEEL_PICKER_ROW_SCALE,
  WHEEL_PICKER_TOUCH_SETTLE_MS,
  WHEEL_PICKER_VISIBLE_COUNT,
  WHEEL_PICKER_WHEEL_NUDGE_THRESHOLD_PX,
  WHEEL_PICKER_WHEEL_SETTLE_MS,
} from "nsh-tone";

const opts = [
  { value: "a", label: "A" },
  { value: "b", label: "B" },
  { value: "c", label: "C", disabled: true },
  { value: "d", label: "D" },
  { value: "e", label: "E", disabled: true },
  { value: "f", label: "F" },
];

test("wheel-picker constants and pure helpers mirror Tone", () => {
  expect(WHEEL_PICKER_ITEM_HEIGHT).toBe(44);
  expect(WHEEL_PICKER_VISIBLE_COUNT).toBe(5);
  expect(WHEEL_PICKER_DRAG_THRESHOLD_PX).toBe(4);
  expect(WHEEL_PICKER_WHEEL_SETTLE_MS).toBe(100);
  expect(WHEEL_PICKER_WHEEL_NUDGE_THRESHOLD_PX).toBe(4);
  expect(WHEEL_PICKER_TOUCH_SETTLE_MS).toBe(120);
  expect(WHEEL_PICKER_MASK).toBe(
    "linear-gradient(to bottom, transparent 0%, black 28%, black 72%, transparent 100%)",
  );
  expect(WHEEL_PICKER_INSET).toBe(8);
  expect(WHEEL_PICKER_COLUMN_GAP).toBe(4);
  expect(WHEEL_PICKER_HEADER_PADDING_X).toBe(8);
  expect(WHEEL_PICKER_HEADER_PADDING_Y).toBe(6);
  expect(WHEEL_PICKER_DISABLED_OPACITY).toBe(0.45);
  expect(WHEEL_PICKER_ROW_OPACITY).toEqual({ selected: 1, adjacent: 0.58, far: 0.45, disabled: 0.45 });
  expect(WHEEL_PICKER_ROW_SCALE).toEqual({ selected: 1, adjacent: 0.94, far: 0.88 });
  expect([...WHEEL_PICKER_CAPTURE_KEYS]).toEqual(["up", "down", "pageup", "pagedown", "home", "end"]);

  // Item height / visible count / surface resolution with invalid fallbacks.
  expect(resolveWheelPickerItemHeight(undefined)).toBe(44);
  expect(resolveWheelPickerItemHeight(0)).toBe(44);
  expect(resolveWheelPickerItemHeight(-10)).toBe(44);
  expect(resolveWheelPickerItemHeight(Number.NaN)).toBe(44);
  expect(resolveWheelPickerItemHeight(Number.POSITIVE_INFINITY)).toBe(44);
  expect(resolveWheelPickerItemHeight(36)).toBe(36);
  expect(resolveWheelPickerVisibleCount(3)).toBe(3);
  expect(resolveWheelPickerVisibleCount(5)).toBe(5);
  expect(resolveWheelPickerVisibleCount(7)).toBe(7);
  expect(resolveWheelPickerVisibleCount(4)).toBe(5);
  expect(resolveWheelPickerVisibleCount(undefined)).toBe(5);
  expect(resolveWheelPickerSurface("transparent")).toBe("transparent");
  expect(resolveWheelPickerSurface("card")).toBe("card");
  expect(resolveWheelPickerSurface(undefined)).toBe("card");
  expect(resolveWheelPickerSurface("other")).toBe("card");

  // Localized labels.
  expect(resolveWheelPickerLabel("en-US")).toBe("Wheel picker");
  expect(resolveWheelPickerLabel(undefined)).toBe("Wheel picker");
  expect(resolveWheelPickerLabel("zh-CN")).toBe("滚轮选择器");
  expect(resolveWheelPickerLabel("zh")).toBe("滚轮选择器");
  expect(resolveWheelPickerCancelLabel("en-US")).toBe("Cancel");
  expect(resolveWheelPickerCancelLabel("zh-CN")).toBe("取消");
  expect(resolveWheelPickerCancelLabel("en-US", "Dismiss")).toBe("Dismiss");
  expect(resolveWheelPickerCancelLabel("zh-CN", "返回")).toBe("返回");
  expect(resolveWheelPickerCancelLabel("zh-CN", "")).toBe("取消");
  expect(resolveWheelPickerConfirmLabel("en-US")).toBe("Done");
  expect(resolveWheelPickerConfirmLabel("zh-CN")).toBe("确定");
  expect(resolveWheelPickerConfirmLabel("en-US", "Apply")).toBe("Apply");
  expect(resolveWheelPickerConfirmLabel("zh-CN", "完成")).toBe("完成");
  expect(resolveWheelPickerConfirmLabel("zh-CN", "")).toBe("确定");

  // Value resolution: valid enabled value kept; disabled/unknown falls back to first enabled; no enabled keeps first option.
  const columns = [
    { id: "one", options: opts },
    { id: "two", options: [{ value: "x", label: "X", disabled: true }, { value: "y", label: "Y" }] },
    { id: "empty", options: [] },
    { id: "all-off", options: [{ value: "p", label: "P", disabled: true }, { value: "q", label: "Q", disabled: true }] },
  ];
  expect(resolveWheelPickerValues(columns, ["d", "y", "z", "q"])).toEqual(["d", "y", "", "p"]);
  expect(resolveWheelPickerValues(columns, ["c", "x", "z", "q"])).toEqual(["a", "y", "", "p"]);
  expect(resolveWheelPickerValues(columns, undefined)).toEqual(["a", "y", "", "p"]);
  expect(resolveWheelPickerValues(columns, [])).toEqual(["a", "y", "", "p"]);
  expect(resolveWheelPickerValues([], ["a"])).toEqual([]);

  // Active index: found index, else 0.
  expect(resolveWheelPickerActiveIndex(opts, "a")).toBe(0);
  expect(resolveWheelPickerActiveIndex(opts, "f")).toBe(5);
  expect(resolveWheelPickerActiveIndex(opts, "missing")).toBe(0);
  expect(resolveWheelPickerActiveIndex([], "a")).toBe(0);

  // Enabled index: clamp, stay when enabled, else +offset before −offset, −1 when all disabled/empty.
  expect(resolveWheelPickerEnabledIndex([], 0)).toBe(-1);
  expect(resolveWheelPickerEnabledIndex(opts, 0)).toBe(0);
  expect(resolveWheelPickerEnabledIndex(opts, 1)).toBe(1);
  expect(resolveWheelPickerEnabledIndex(opts, 2)).toBe(3);
  expect(resolveWheelPickerEnabledIndex(opts, 4)).toBe(5);
  expect(resolveWheelPickerEnabledIndex(opts, 5)).toBe(5);
  expect(resolveWheelPickerEnabledIndex(opts, 99)).toBe(5);
  expect(resolveWheelPickerEnabledIndex(opts, -5)).toBe(0);
  expect(
    resolveWheelPickerEnabledIndex(
      [
        { value: "p", label: "P", disabled: true },
        { value: "q", label: "Q" },
      ],
      0,
    ),
  ).toBe(1);
  expect(
    resolveWheelPickerEnabledIndex(
      [
        { value: "p", label: "P" },
        { value: "q", label: "Q", disabled: true },
      ],
      1,
    ),
  ).toBe(0);
  expect(
    resolveWheelPickerEnabledIndex(
      [
        { value: "p", label: "P", disabled: true },
        { value: "q", label: "Q", disabled: true },
      ],
      0,
    ),
  ).toBe(-1);

  // Next enabled index in a direction: skips disabled, stays at edges/no enabled.
  expect(findWheelPickerNextEnabledIndex(opts, 1, 1)).toBe(3);
  expect(findWheelPickerNextEnabledIndex(opts, 3, -1)).toBe(1);
  expect(findWheelPickerNextEnabledIndex(opts, 0, 1)).toBe(1);
  expect(findWheelPickerNextEnabledIndex(opts, 5, 1)).toBe(5);
  expect(findWheelPickerNextEnabledIndex(opts, 0, -1)).toBe(0);
  expect(findWheelPickerNextEnabledIndex([{ value: "x", label: "X", disabled: true }], 0, 1)).toBe(0);

  // Stepping enabled detents.
  expect(stepWheelPickerEnabledIndex(opts, 0, 1, 2)).toBe(3);
  expect(stepWheelPickerEnabledIndex(opts, 3, 1, 2)).toBe(5);
  expect(stepWheelPickerEnabledIndex(opts, 5, 1, 3)).toBe(5);
  expect(stepWheelPickerEnabledIndex(opts, 5, -1, 2)).toBe(1);
  expect(stepWheelPickerEnabledIndex(opts, 0, -1, 2)).toBe(0);
  expect(stepWheelPickerEnabledIndex(opts, 0, 1, 0)).toBe(0);
  expect(stepWheelPickerEnabledIndex(opts, 99, 1, 1)).toBe(5);

  // Wheel delta conversion, discrete detection and steps.
  expect(resolveWheelPickerWheelRawDelta("points", 30, 44)).toBe(30);
  expect(resolveWheelPickerWheelRawDelta("lines", 3, 44)).toBe(132);
  expect(isWheelPickerDiscreteWheel("lines", 5)).toBe(true);
  expect(isWheelPickerDiscreteWheel("lines", 0)).toBe(true);
  expect(isWheelPickerDiscreteWheel("points", 120)).toBe(true);
  expect(isWheelPickerDiscreteWheel("points", -100)).toBe(true);
  expect(isWheelPickerDiscreteWheel("points", 240)).toBe(true);
  expect(isWheelPickerDiscreteWheel("points", 80)).toBe(false);
  expect(isWheelPickerDiscreteWheel("points", 90)).toBe(false);
  expect(isWheelPickerDiscreteWheel("points", 100.5)).toBe(false);
  expect(isWheelPickerDiscreteWheel("points", 20)).toBe(false);
  expect(resolveWheelPickerWheelSteps("points", 30, 30)).toBe(1);
  expect(resolveWheelPickerWheelSteps("points", 100, 100)).toBe(1);
  expect(resolveWheelPickerWheelSteps("points", 240, 240)).toBe(2);
  expect(resolveWheelPickerWheelSteps("lines", 3, 132)).toBe(1);
  expect(resolveWheelPickerWheelSteps("lines", 9, 396)).toBe(3);
  expect(resolveWheelPickerWheelSteps("lines", 0, 0)).toBe(1);

  // Key targets: arrows one enabled detent, page keys max(1, visible − 1), Home/End enabled edges.
  expect(resolveWheelPickerKeyTarget("ArrowDown", opts, 1, 5)).toBe(3);
  expect(resolveWheelPickerKeyTarget("ArrowDown", opts, 0, 5)).toBe(1);
  expect(resolveWheelPickerKeyTarget("ArrowUp", opts, 3, 5)).toBe(1);
  expect(resolveWheelPickerKeyTarget("ArrowUp", opts, 0, 5)).toBe(0);
  expect(resolveWheelPickerKeyTarget("PageDown", opts, 0, 5)).toBe(5);
  expect(resolveWheelPickerKeyTarget("PageDown", opts, 0, 7)).toBe(5);
  expect(resolveWheelPickerKeyTarget("PageDown", opts, 1, 3)).toBe(5);
  expect(resolveWheelPickerKeyTarget("PageUp", opts, 5, 5)).toBe(0);
  expect(resolveWheelPickerKeyTarget("PageUp", opts, 3, 3)).toBe(0);
  expect(resolveWheelPickerKeyTarget("PageUp", opts, 0, 5)).toBe(0);
  expect(resolveWheelPickerKeyTarget("Home", opts, 5, 5)).toBe(0);
  expect(resolveWheelPickerKeyTarget("End", opts, 0, 5)).toBe(5);
  expect(
    resolveWheelPickerKeyTarget(
      "Home",
      [{ value: "p", label: "P", disabled: true }, ...opts],
      2,
      5,
    ),
  ).toBe(1);
  expect(
    resolveWheelPickerKeyTarget(
      "End",
      [...opts, { value: "g", label: "G", disabled: true }],
      0,
      5,
    ),
  ).toBe(5);
  expect(resolveWheelPickerKeyTarget("Enter", opts, 0, 5)).toBeNull();
  expect(resolveWheelPickerKeyTarget("ArrowDown", [], 0, 5)).toBeNull();

  // Row visuals: depth opacity/scale; disabled dims and never scales; reduced/instant keep scales 1.
  expect(resolveWheelPickerRowVisual(0)).toEqual({ opacity: 1, scale: 1, selected: true });
  expect(resolveWheelPickerRowVisual(-1)).toEqual({ opacity: 0.58, scale: 0.94, selected: false });
  expect(resolveWheelPickerRowVisual(2)).toEqual({ opacity: 0.45, scale: 0.88, selected: false });
  expect(resolveWheelPickerRowVisual(5)).toEqual({ opacity: 0.45, scale: 0.88, selected: false });
  expect(resolveWheelPickerRowVisual(0, true)).toEqual({ opacity: 0.45, scale: 1, selected: true });
  expect(resolveWheelPickerRowVisual(2, true)).toEqual({ opacity: 0.45, scale: 1, selected: false });
  expect(resolveWheelPickerRowVisual(1, false, false)).toEqual({ opacity: 0.58, scale: 1, selected: false });
  expect(resolveWheelPickerRowVisual(2, false, false)).toEqual({ opacity: 0.45, scale: 1, selected: false });
});

async function boot(colorScheme: "light" | "dark" = "light") {
  const app = await open("./entries/wheel-picker.tsx", {
    colorScheme,
    width: 680,
    height: 1000,
    platform: "linux",
  });
  await app.waitFor("text:Wheel picker fixtures", { timeout: 3000 });
  return app;
}

test("ToneWheelPicker lays out columns, selection band, row depth and handles press, controlled values, disabled and dark tokens", async () => {
  const app = await boot();
  const box = (id: string) => app.layout(`id:${id}`);
  const y = (id: string) => box(id)?.y;
  const text = (id: string) => app.texts(`id:${id}`)[0] ?? "";

  // Geometry: 340pt root, 8pt horizontal inset, 4pt column gap, 44pt rows with 5 visible = 220pt body.
  const root = box("wp-basic")!;
  const band = box("wp-basic-band")!;
  const body = box("wp-basic-body")!;
  const dayCol = box("wp-basic-col-day")!;
  const slotCol = box("wp-basic-col-slot")!;
  expect(root.width).toBe(340);
  expect(body.height).toBe(220);
  expect(body.x).toBe(root.x);
  expect(band.x).toBe(root.x + 8);
  expect(band.width).toBe(340 - 16);
  expect(band.height).toBe(44);
  expect(band.y).toBe(body.y + (220 - 44) / 2);
  expect(dayCol.x).toBe(root.x + 8);
  expect(dayCol.width).toBe(160);
  expect(dayCol.height).toBe(220);
  expect(slotCol.x).toBe(dayCol.x + 160 + 4);
  expect(slotCol.width).toBe(160);
  expect(dayCol.y).toBe(body.y);
  // Initial selected options sit centered under the band (day index 0 at offset 0, slot index 2 at offset 88).
  expect(y("wp-basic-col-day-opt-0")).toBe(band.y);
  expect(y("wp-basic-col-slot-opt-2")).toBe(band.y);
  // No column labels header when none has a label; basic does have one.
  expect(box("wp-basic-header")!.width).toBe(340);
  expect(app.shows("id:wp-wheel-header")).toBe(false);

  // Card surface: rounded clipped background from the surface token, no shadow.
  const rootStyle = app.viewStyle("id:wp-basic")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.boxShadow).toBeUndefined();
  expect(rootStyle.cornerRadii?.[0]).toBeGreaterThan(0);
  // Selection band: selected fill, hairline border, concentric radius, 44pt tall.
  const bandStyle = app.viewStyle("id:wp-basic-band")!;
  expect(bandStyle.backgroundColor).toBeDefined();
  expect(bandStyle.borderWidths?.[0]).toBe(1);

  // Row depth: selected 1, adjacent 0.58, far 0.45; disabled rows stay 0.45.
  expect(app.viewStyle("id:wp-basic-col-day-opt-0")!.opacity).toBe(1);
  expect(app.viewStyle("id:wp-basic-col-day-opt-1")!.opacity).toBeCloseTo(0.58, 2);
  expect(app.viewStyle("id:wp-basic-col-day-opt-2")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.viewStyle("id:wp-basic-col-day-opt-3")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.viewStyle("id:wp-basic-col-slot-opt-2")!.opacity).toBe(1);
  expect(app.viewStyle("id:wp-basic-col-slot-opt-1")!.opacity).toBeCloseTo(0.58, 2);
  expect(app.viewStyle("id:wp-basic-col-slot-opt-3")!.opacity).toBeCloseTo(0.58, 2);
  expect(app.viewStyle("id:wp-basic-col-slot-opt-0")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.viewStyle("id:wp-basic-col-slot-opt-4")!.opacity).toBeCloseTo(0.45, 2);

  // Accessibility: group named localized "Wheel picker", labeled listboxes, options with selected/disabled.
  const group = app.accessibility("id:wp-basic")!;
  expect(group.role).toBe("group");
  expect(group.label).toBe("Wheel picker");
  const listDay = app.accessibility("id:wp-basic-col-day")!;
  expect(listDay.role).toBe("listbox");
  expect(listDay.label).toBe("Day");
  expect(app.accessibility("id:wp-basic-col-slot")!.label).toBe("Slot");
  const opt0 = app.accessibility("id:wp-basic-col-day-opt-0")!;
  expect(opt0.role).toBe("option");
  expect(opt0.selected).toBe(true);
  expect(opt0.disabled).toBe(false);
  expect(app.accessibility("id:wp-basic-col-day-opt-1")!.selected).toBe(false);
  expect(app.accessibility("id:wp-basic-col-day-opt-2")!.disabled).toBe(true);
  expect(app.accessibility("id:wp-basic-col-slot-opt-2")!.selected).toBe(true);

  // Option text: selected ink base/medium; unselected secondary caption/regular.
  const selStyle = app.spanStyle("id:wp-basic-col-day-opt-0-text >> text:Today >> nth=0")!;
  expect(selStyle.fontSize).toBe(15);
  expect(selStyle.fontWeight).toBe(500);
  expect(selStyle.color).toBe("#09090bff");
  const unselStyle = app.spanStyle("id:wp-basic-col-day-opt-1-text >> text:Tomorrow >> nth=0")!;
  expect(unselStyle.fontSize).toBe(14);
  expect(unselStyle.fontWeight).toBe(400);
  expect(unselStyle.color).not.toBe(selStyle.color);

  // Press an adjacent visible option: commits once, scrolls it under the band, and depth updates.
  await app.press("id:wp-basic-col-day-opt-1");
  await app.waitUntil(
    () =>
      text("wp-basic-status") ===
      "resolved:tomorrow,14:00 raw:tomorrow,14:00 disabled:false log:tomorrow,14:00@0;",
    { timeout: 2000 },
  );
  expect(app.accessibility("id:wp-basic-col-day-opt-1")!.selected).toBe(true);
  expect(app.accessibility("id:wp-basic-col-day-opt-0")!.selected).toBe(false);
  await app.waitUntil(() => y("wp-basic-col-day-opt-1") === band.y, { timeout: 3000 });
  expect(app.viewStyle("id:wp-basic-col-day-opt-1")!.opacity).toBe(1);
  expect(app.viewStyle("id:wp-basic-col-day-opt-2")!.opacity).toBeCloseTo(0.45, 2);
  // Now within the 5-row viewport, press Friday (index 3), still visible two rows below the selection.
  await app.press("id:wp-basic-col-day-opt-3");
  await app.waitUntil(
    () =>
      text("wp-basic-status") ===
      "resolved:fri,14:00 raw:fri,14:00 disabled:false log:tomorrow,14:00@0;fri,14:00@0;",
    { timeout: 2000 },
  );
  expect(app.accessibility("id:wp-basic-col-day-opt-3")!.selected).toBe(true);
  await app.waitUntil(() => y("wp-basic-col-day-opt-3") === band.y, { timeout: 3000 });
  expect(app.viewStyle("id:wp-basic-col-day-opt-3")!.opacity).toBe(1);
  expect(app.viewStyle("id:wp-basic-col-day-opt-4")!.opacity).toBeCloseTo(0.58, 2);
  expect(app.viewStyle("id:wp-basic-col-day-opt-1")!.opacity).toBeCloseTo(0.45, 2);
  const friStyle = app.spanStyle("id:wp-basic-col-day-opt-3-text >> text:Friday >> nth=0")!;
  expect(friStyle.fontSize).toBe(15);
  expect(friStyle.fontWeight).toBe(500);
  expect(text("wp-basic-status")).toBe(
    "resolved:fri,14:00 raw:fri,14:00 disabled:false log:tomorrow,14:00@0;fri,14:00@0;",
  );

  // External controlled update glides both columns to the new values without firing onChange.
  await app.press("id:wp-set-fri");
  await app.waitUntil(
    () =>
      text("wp-basic-status") ===
      "resolved:fri,18:00 raw:fri,18:00 disabled:false log:tomorrow,14:00@0;fri,14:00@0;",
    { timeout: 2000 },
  );
  await app.waitUntil(
    () =>
      y("wp-basic-col-day-opt-3") === band.y && y("wp-basic-col-slot-opt-3") === band.y,
    { timeout: 3000 },
  );
  expect(app.accessibility("id:wp-basic-col-slot-opt-3")!.selected).toBe(true);

  // Invalid/disabled external values resolve to the first enabled option per column.
  await app.press("id:wp-set-invalid");
  await app.waitUntil(
    () =>
      text("wp-basic-status") ===
      "resolved:today,09:00 raw:wed,bogus disabled:false log:tomorrow,14:00@0;fri,14:00@0;",
    { timeout: 2000 },
  );
  await app.waitUntil(
    () =>
      y("wp-basic-col-day-opt-0") === band.y && y("wp-basic-col-slot-opt-0") === band.y,
    { timeout: 3000 },
  );
  expect(app.accessibility("id:wp-basic-col-day-opt-0")!.selected).toBe(true);
  expect(app.accessibility("id:wp-basic-col-slot-opt-0")!.selected).toBe(true);

  // Disabled root dims to 0.45, blocks presses and marks options disabled.
  await app.press("id:wp-toggle-disabled");
  await app.waitUntil(() => Math.abs(app.viewStyle("id:wp-basic")!.opacity - 0.45) < 0.01, { timeout: 2000 });
  expect(text("wp-basic-status")).toContain("disabled:true");
  expect(app.accessibility("id:wp-basic-col-slot-opt-1")!.disabled).toBe(true);
  await expect(app.press("id:wp-basic-col-slot-opt-1")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(text("wp-basic-status")).toContain("log:tomorrow,14:00@0;fri,14:00@0;");

  // Re-enabled: presses select slot column and log the changed column index.
  await app.press("id:wp-toggle-disabled");
  await app.waitUntil(() => Math.abs(app.viewStyle("id:wp-basic")!.opacity - 1) < 0.01, { timeout: 2000 });
  const lightBg = app.viewStyle("id:wp-basic")!.backgroundColor;
  await app.press("id:wp-basic-col-slot-opt-1");
  await app.waitUntil(
    () =>
      text("wp-basic-status") ===
      "resolved:today,12:00 raw:today,12:00 disabled:false log:tomorrow,14:00@0;fri,14:00@0;today,12:00@1;",
    { timeout: 2000 },
  );
  await app.waitUntil(() => y("wp-basic-col-slot-opt-1") === band.y, { timeout: 3000 });

  // Dark scheme updates card surface and the selected ink on existing rows.
  await app.press("id:wp-toggle-scheme");
  await app.waitUntil(
    () => app.spanStyle("id:wp-basic-col-day-opt-0-text >> text:Today >> nth=0")?.color === "#fafafaff",
    { timeout: 2000 },
  );
  expect(app.viewStyle("id:wp-basic")!.backgroundColor).not.toBe(lightBg);
  expect(app.viewStyle("id:wp-basic")!.backgroundColor).toBeDefined();
  expect(app.spanStyle("id:wp-basic-col-slot-opt-1-text >> text:12:00 >> nth=0")!.color).toBe("#fafafaff");
});

test("ToneWheelPicker scrolls by wheel notches, continuous trackpad accumulation and keyboard keys, skipping disabled options", async () => {
  const app = await boot();
  const box = (id: string) => app.layout(`id:${id}`);
  const y = (id: string) => box(id)?.y;
  const text = (id: string) => app.texts(`id:${id}`)[0] ?? "";
  const wheelStatus = () => text("wp-wheel-status");
  const keyStatus = () => text("wp-key-status");
  const wheelBand = () => box("wp-wheel-band")!.y;
  const keyBand = () => box("wp-key-band")!.y;

  // Geometry of the 3-visible wheel: 108pt tall, 36pt band top, 36pt rows.
  expect(box("wp-wheel-body")!.height).toBe(108);
  expect(box("wp-wheel-band")!.height).toBe(36);
  expect(y("wp-wheel-col-w-opt-0")).toBe(wheelBand());

  // Mouse wheel input is supported headless/Windows/Android only; on web cover the keyboard paths and skip wheel.
  let wheelSupported = true;
  try {
    await app.wheel("id:wp-wheel-col-w", { y: 120 });
  } catch (error) {
    const message = String((error as { message?: string })?.message ?? error);
    if (!/unsupported/i.test(message)) throw error;
    wheelSupported = false;
  }
  if (wheelSupported) {
    // Discrete notch (120 points) steps one enabled detent: w0 -> w1, aligned under the band.
    await app.waitUntil(() => wheelStatus().startsWith("value:w1 "), { timeout: 2000 });
    expect(wheelStatus()).toBe("value:w1 log:w1@0;");
    await app.waitUntil(() => y("wp-wheel-col-w-opt-1") === wheelBand(), { timeout: 3000 });
    expect(app.accessibility("id:wp-wheel-col-w-opt-1")!.selected).toBe(true);

    // Next notch skips the disabled w2 and lands on w3.
    await app.wheel("id:wp-wheel-col-w", { y: 120 });
    await app.waitUntil(() => wheelStatus().startsWith("value:w3 "), { timeout: 2000 });
    expect(wheelStatus()).toBe("value:w3 log:w1@0;w3@0;");
    await app.waitUntil(() => y("wp-wheel-col-w-opt-3") === wheelBand(), { timeout: 3000 });

    // Negative notch steps back one enabled detent: w3 -> w1 (skipping w2).
    await app.wheel("id:wp-wheel-col-w", { y: -120 });
    await app.waitUntil(() => wheelStatus().startsWith("value:w1 "), { timeout: 2000 });
    expect(wheelStatus()).toBe("value:w1 log:w1@0;w3@0;w1@0;");
    await app.waitUntil(() => y("wp-wheel-col-w-opt-1") === wheelBand(), { timeout: 3000 });

    // 240 points is two steps: w1 -> w3 (skip w2) -> w4.
    await app.wheel("id:wp-wheel-col-w", { y: 240 });
    await app.waitUntil(() => wheelStatus().startsWith("value:w4 "), { timeout: 2000 });
    await app.waitUntil(() => y("wp-wheel-col-w-opt-4") === wheelBand(), { timeout: 3000 });

    // Continuous small travel past the nudge threshold moves to the next enabled detent (w4 -> w5).
    await app.wheel("id:wp-wheel-col-w", { y: 40 });
    await app.waitUntil(() => wheelStatus().startsWith("value:w5 "), { timeout: 2000 });
    await app.waitUntil(() => y("wp-wheel-col-w-opt-5") === wheelBand(), { timeout: 3000 });

    // A sub-threshold 2pt nudge settles back on the same detent and fires nothing new.
    const beforeSmall = wheelStatus();
    await app.wheel("id:wp-wheel-col-w", { y: 2 });
    await app.waitUntil(() => y("wp-wheel-col-w-opt-5") === wheelBand(), { timeout: 2000 });
    expect(wheelStatus()).toBe(beforeSmall);

    // Discrete back-steps: w5 -> w4 -> w3; continuous 40pt then rounds up to w4.
    await app.wheel("id:wp-wheel-col-w", { y: -120 });
    await app.waitUntil(() => wheelStatus().startsWith("value:w4 "), { timeout: 2000 });
    await app.wheel("id:wp-wheel-col-w", { y: -120 });
    await app.waitUntil(() => wheelStatus().startsWith("value:w3 "), { timeout: 2000 });
    await app.waitUntil(() => y("wp-wheel-col-w-opt-3") === wheelBand(), { timeout: 3000 });
    await app.wheel("id:wp-wheel-col-w", { y: 40 });
    await app.waitUntil(() => wheelStatus().startsWith("value:w4 "), { timeout: 2000 });
  }

  // Keyboard: Tab through day, slot, the four basic buttons, wheel and reaches the key column (8 stops).
  for (let i = 0; i < 8; i += 1) await app.keyboard.press("tab");
  expect(keyBand() + 0).toBeGreaterThan(0);

  // ArrowDown: a0 -> a1; again skips disabled d2 -> a3; ArrowUp back over d2 -> a1.
  await app.keyboard.press("down");
  await app.waitUntil(() => keyStatus().startsWith("value:a1 "), { timeout: 2000 });
  await app.waitUntil(() => y("wp-key-col-k-opt-1") === keyBand(), { timeout: 3000 });
  await app.keyboard.press("down");
  await app.waitUntil(() => keyStatus().startsWith("value:a3 "), { timeout: 2000 });
  await app.waitUntil(() => y("wp-key-col-k-opt-3") === keyBand(), { timeout: 3000 });
  await app.keyboard.press("up");
  await app.waitUntil(() => keyStatus().startsWith("value:a1 "), { timeout: 2000 });

  // PageDown with 3 visible steps max(1, 3 - 1) = 2 enabled detents: a1 -> a3 -> a4.
  await app.keyboard.press("pagedown");
  await app.waitUntil(() => keyStatus().startsWith("value:a4 "), { timeout: 2000 });
  // PageUp steps two enabled detents back: a4 -> a3 -> a1.
  await app.keyboard.press("pageup");
  await app.waitUntil(() => keyStatus().startsWith("value:a1 "), { timeout: 2000 });
  // End goes to the last option, Home to the first; both enabled.
  await app.keyboard.press("end");
  await app.waitUntil(() => keyStatus().startsWith("value:a6 "), { timeout: 2000 });
  await app.waitUntil(() => y("wp-key-col-k-opt-6") === keyBand(), { timeout: 3000 });
  await app.keyboard.press("home");
  await app.waitUntil(() => keyStatus().startsWith("value:a0 "), { timeout: 2000 });
  await app.waitUntil(() => y("wp-key-col-k-opt-0") === keyBand(), { timeout: 3000 });
  expect(keyStatus()).toBe(
    "value:a0 log:a1@0;a3@0;a1@0;a4@0;a1@0;a6@0;a0@0;",
  );
});

test("ToneWheelPicker reduced/instant scopes, transparent surface and ToneWheelPickerSheet draft, cancel, confirm and Escape", async () => {
  const app = await boot();
  const box = (id: string) => app.layout(`id:${id}`);
  const y = (id: string) => box(id)?.y;
  const text = (id: string) => app.texts(`id:${id}`)[0] ?? "";

  // Reduced scope: transparent surface, opacity falloff kept, option press jumps and scrolls at once.
  expect(app.viewStyle("id:wp-red")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:wp-red-col-r-opt-1")!.opacity).toBeCloseTo(0.58, 2);
  expect(app.viewStyle("id:wp-red-col-r-opt-2")!.opacity).toBeCloseTo(0.45, 2);
  expect(y("wp-red-col-r-opt-0")).toBe(box("wp-red-band")!.y);
  await app.press("id:wp-red-col-r-opt-1");
  await app.waitUntil(
    () => text("wp-red-status") === "value:r1 log:r1@0;",
    { timeout: 2000 },
  );
  await app.waitUntil(() => y("wp-red-col-r-opt-1") === box("wp-red-band")!.y, { timeout: 2000 });
  expect(app.accessibility("id:wp-red-col-r-opt-1")!.selected).toBe(true);
  await app.press("id:wp-red-col-r-opt-2");
  await app.waitUntil(
    () => text("wp-red-status") === "value:r2 log:r1@0;r2@0;",
    { timeout: 2000 },
  );
  await app.waitUntil(() => y("wp-red-col-r-opt-2") === box("wp-red-band")!.y, { timeout: 2000 });
  expect(app.accessibility("id:wp-red-col-r-opt-2")!.selected).toBe(true);

  // Instant scope: option press commits and jumps immediately.
  const insBand = box("wp-ins-band")!.y;
  await app.press("id:wp-ins-col-i-opt-1");
  await app.waitUntil(
    () => text("wp-ins-status") === "value:i1 log:i1@0;",
    { timeout: 2000 },
  );
  await app.waitUntil(() => y("wp-ins-col-i-opt-1") === insBand, { timeout: 2000 });

  // Sheet opens as a bottom sheet with Chinese cancel/confirm labels and localized picker name.
  expect(app.shows("id:wp-sheet-cancel")).toBe(false);
  await app.press("id:wp-sheet-open");
  await app.waitFor("id:wp-sheet-cancel", { timeout: 3000 });
  expect(text("wp-sheet-cancel")).toBe("取消");
  expect(text("wp-sheet-confirm")).toBe("确定");
  expect(text("wp-sheet-sheet-title")).toBe("Pick a time");
  expect(app.accessibility("id:wp-sheet-picker")!.label).toBe("滚轮选择器");
  expect(app.accessibility("id:wp-sheet-picker")!.role).toBe("group");
  expect(app.viewStyle("id:wp-sheet-picker")!.backgroundColor).toBeUndefined();
  expect(app.accessibility("id:wp-sheet-picker-col-day-opt-0")!.selected).toBe(true);
  expect(app.accessibility("id:wp-sheet-picker-col-slot-opt-2")!.selected).toBe(true);
  expect(app.accessibility("id:wp-sheet-picker-col-day")!.label).toBe("Day");

  // Changing draft options fires onChange before Done; confirm waits for Done.
  await app.press("id:wp-sheet-picker-col-day-opt-1");
  await app.waitUntil(
    () => app.accessibility("id:wp-sheet-picker-col-day-opt-1")!.selected === true,
    { timeout: 2000 },
  );
  expect(app.accessibility("id:wp-sheet-picker-col-day-opt-0")!.selected).toBe(false);
  await app.press("id:wp-sheet-picker-col-slot-opt-3");
  await app.waitUntil(
    () => app.accessibility("id:wp-sheet-picker-col-slot-opt-3")!.selected === true,
    { timeout: 2000 },
  );
  // Cancel closes without confirming; the draft is discarded.
  await app.press("id:wp-sheet-cancel");
  await app.waitUntil(() => !app.layout("id:wp-sheet-cancel"), { timeout: 3000 });
  const afterCancel = text("wp-sheet-status");
  expect(afterCancel).toContain("open:false confirmed: changes:2 closes:1");
  expect(afterCancel).toContain("change:tomorrow+14:00@0;");
  expect(afterCancel).toContain("change:tomorrow+18:00@1;");
  expect(afterCancel).toContain("close;");
  expect(afterCancel).not.toContain("confirm:");

  // Reopening resets the draft to the default value.
  await app.press("id:wp-sheet-open");
  await app.waitFor("id:wp-sheet-cancel", { timeout: 3000 });
  await app.waitUntil(
    () =>
      app.accessibility("id:wp-sheet-picker-col-day-opt-0")!.selected === true &&
      app.accessibility("id:wp-sheet-picker-col-slot-opt-2")!.selected === true,
    { timeout: 2000 },
  );
  await app.press("id:wp-sheet-picker-col-day-opt-1");
  await app.waitUntil(
    () => app.accessibility("id:wp-sheet-picker-col-day-opt-1")!.selected === true,
    { timeout: 2000 },
  );
  await app.press("id:wp-sheet-picker-col-slot-opt-1");
  await app.waitUntil(
    () => app.accessibility("id:wp-sheet-picker-col-slot-opt-1")!.selected === true,
    { timeout: 2000 },
  );
  // Done confirms the resolved draft and closes.
  await app.press("id:wp-sheet-confirm");
  await app.waitUntil(() => !app.layout("id:wp-sheet-confirm"), { timeout: 3000 });
  const afterDone = text("wp-sheet-status");
  expect(afterDone).toContain("open:false confirmed:tomorrow,12:00 changes:4 closes:2");
  expect(afterDone).toContain("change:tomorrow+14:00@0;");
  expect(afterDone).toContain("change:tomorrow+12:00@1;");
  expect(afterDone).toContain("confirm:tomorrow+12:00;");
  expect(afterDone).toContain("close;");

  // Escape dismisses through the sheet's cancel contract too.
  await app.press("id:wp-sheet-open");
  await app.waitFor("id:wp-sheet-cancel", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.layout("id:wp-sheet-cancel"), { timeout: 3000 });
  const afterEscape = text("wp-sheet-status");
  expect(afterEscape).toContain("open:false confirmed:tomorrow,12:00 changes:4 closes:3");
});
