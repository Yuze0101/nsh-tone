/**
 * ToneDateRangePicker — Tone UI's two-click date range picker on NSH
 * `View`, `Text`, `Scroll`, `TonePopover` and `ToneSheet` (catalog "Date
 * Range Picker" 日期范围选择, registry item `patterns`, source module
 * `patterns.tsx`, bucket B composite).
 *
 * A secondary-tone trigger (`-trigger`): 14pt `calendar` icon in
 * `tone-ink-muted`, tabular 14pt/500 `tone-ink` copy (`from – to`
 * or the placeholder, ellipsis) and, when both ends are set, a neutral
 * `ToneBadge` with the inclusive day span (`N 天` / `Nd`). Pressing it opens:
 *
 * Desktop (window width >= 768pt, or `mobileSheet={false}`): a `TonePopover`
 * (align `start` by default, 6pt offset) holding a 128pt preset rail (7d /
 * 30d / 90d / month-to-date, or custom `presets`, `tone-nav-item-active`
 * selected fill) beside a dual-month calendar — a nav row (24×24pt month
 * arrows, hint copy) above two 216pt months (16pt gap) of 28×30pt day cells
 * in a `role="grid"` of `role="row"` / `role="columnheader"` / `role="cell"`
 * rows with a focusable `role="button"` day each.
 *
 * Narrow (under 768pt, or `forceMobile`, with `mobileSheet` default true): a
 * bottom `ToneSheet` titled `选择日期区间` / `Select Date Range` with a
 * horizontally scrolling strip of 44pt presets, 44×44pt month arrows and a
 * single full-width month of 44pt day rows, and a footer with the draft /
 * range status and a primary `完成` / `Done` button.
 *
 * First press on an enabled day sets the draft start; hovering or focusing
 * another day previews the range (ordered), and the second press commits the
 * ordered `{ from, to }`, calls `onChange` and closes. A preset commits its
 * range and closes. Closing clears the draft. Days before `minDate`, after
 * `maxDate`, in `disabledDates` or rejected by its predicate are disabled
 * (`tone-ink-disabled`, struck through, refuse presses). Keyboard on
 * a focused day: ArrowLeft/Right ±1 day, ArrowUp/Down ±7, Home/End the week
 * ends, PageUp/PageDown ±1 month, skipping disabled days (roving focus, the
 * months turn when the target is outside them); Enter/Space pick.
 *
 * NSH deviations: the calendar grid is built from focusable `View`s
 * (`role="cell"` + inner `role="button"` day) instead of HTML buttons and
 * `data-tone-iso`; overlays use `TonePopover` / `ToneSheet` instead of
 * Radix; the tablet/mobile width comes from `windowSize().width` rather than
 * a CSS media query; `open` / `defaultOpen` / `onOpenChange`, `locale` falling
 * back to NSH `locale()`, `class` / `className`, `testID` and `style` are NSH
 * additions; without `referenceDate` the "today" anchor and default range are
 * resolved at mount (no SSR hydration gap).
 */
import {
  computed,
  effect,
  locale as nshLocale,
  Scroll,
  signal,
  Text,
  View,
  windowSize,
  type JSX,
  type KeyEvent,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import {
  buildDateRangeMonth,
  createDateRangePresets,
  dateRangeDayRole,
  dateRangeDaySpan,
  dateRangeEquals,
  DATE_RANGE_MOBILE_BREAKPOINT,
  dateRangePickerLook,
  formatDateRangeValue,
  isDateRangeDisabled,
  normalizeDateRange,
  parseDateRangeIso,
  resolveDateRangeKeyTarget,
  resolveInitialDateRange,
  shiftDateRangeMonth,
  shouldUseDateRangeSheet,
  todayDateRangeIso,
  type DateRangeDayRole,
  type ToneDateRange,
  type ToneDateRangeCalendarCell,
  type ToneDateRangeDisabled,
  type ToneDateRangeMonth,
  type ToneDateRangePreset,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";
import { ToneBadge } from "./badge";
import { ToneButton } from "./button";
import { TonePopover } from "./popover";
import { ToneSheet } from "./sheet";

export {
  DATE_RANGE_DAY_HEIGHT,
  DATE_RANGE_MOBILE_BREAKPOINT,
  DATE_RANGE_MOBILE_DAY_HEIGHT,
  DATE_RANGE_MONTH_GAP,
  DATE_RANGE_MONTH_LABEL_GAP,
  DATE_RANGE_MONTH_WIDTH,
  DATE_RANGE_PRESET_IDS,
  DATE_RANGE_PRESET_PAD_X,
  DATE_RANGE_PRESET_PAD_Y,
  DATE_RANGE_RAIL_WIDTH,
  DATE_RANGE_WEEK_GAP,
  addDateRangeDays,
  buildDateRangeMonth,
  createDateRangePresets,
  dateRangeDayRole,
  dateRangeDaySpan,
  dateRangeEquals,
  dateRangeKeyDirection,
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
} from "../looks";
export type {
  DateRangeDayRole,
  DateRangePickerLook,
  DateRangePickerLookOptions,
  ToneDateRange,
  ToneDateRangeCalendarCell,
  ToneDateRangeDisabled,
  ToneDateRangeLabels,
  ToneDateRangeMonth,
  ToneDateRangePreset,
} from "../looks";

export type ToneDateRangeAlign = "start" | "center" | "end";

export interface ToneDateRangePickerProps {
  /** Controlled range (`from` / `to` ISO dates). Without it the picker keeps its own. */
  value?: ToneDateRange;
  /** Initial range when uncontrolled (default: the 7-day range anchored at `referenceDate` or today). */
  defaultValue?: ToneDateRange;
  /** A new range is committed (preset press or the second day press). */
  onChange?: (range: ToneDateRange) => void;
  /** Earliest selectable ISO date (`YYYY-MM-DD`). */
  minDate?: string;
  /** Latest selectable ISO date (`YYYY-MM-DD`). */
  maxDate?: string;
  /** Explicit disabled ISO dates or a predicate `(iso) => boolean`. */
  disabledDates?: ToneDateRangeDisabled;
  /** Custom preset ranges replacing the built-in 7d / 30d / 90d / MTD. */
  presets?: ReadonlyArray<ToneDateRangePreset>;
  /** Deterministic anchor date (`YYYY-MM-DD`) for the default range, the presets, "today" and the initial month. */
  referenceDate?: string;
  /** Copy locale (`zh*` Chinese, otherwise English); falls back to NSH `locale()`. */
  locale?: string;
  /** Popover alignment along the trigger's bottom edge (default `"start"`). */
  align?: ToneDateRangeAlign;
  /** Placeholder while no complete range is set (default `选择日期区间` / `Pick date range`). */
  placeholder?: string;
  /** Render in a bottom `ToneSheet` on narrow windows (default true; `false` keeps the popover). */
  mobileSheet?: boolean;
  /** Force the bottom-sheet presentation regardless of window width. */
  forceMobile?: boolean;
  /** Controlled overlay visibility (NSH addition). */
  open?: boolean;
  /** Open at first while `open` is not set (NSH addition; for screenshots and tests). */
  defaultOpen?: boolean;
  /** The overlay opened or closed (NSH addition). */
  onOpenChange?: (open: boolean) => void;
  /** Reader name override for the trigger (NSH addition; default: its value copy). */
  accessibilityLabel?: string;
  /** Extra classes on the trigger. */
  className?: string;
  /** Extra classes on the trigger (alias). */
  class?: string;
  /** Test ID prefix; see the docs for the suffixes. */
  testID?: string;
  /** Extra trigger style merged last. */
  style?: ViewStyle;
}

const TONE_ICON_SIZE = 14;
const SHEET_NAV_ICON_SIZE = 16;

/** ToneDateRangePicker: two-click range picker with presets, desktop popover or mobile sheet. */
export function ToneDateRangePicker(props: ToneDateRangePickerProps): JSX.Element {
  const mountToday = todayDateRangeIso();
  const anchorToday = (): string =>
    parseDateRangeIso(props.referenceDate) ? (props.referenceDate as string) : mountToday;
  const locale = (): string => props.locale ?? nshLocale();
  const useSheet = (): boolean =>
    shouldUseDateRangeSheet({
      forceMobile: props.forceMobile,
      mobileSheet: props.mobileSheet ?? true,
      windowWidth: windowSize().width,
    });

  const initialRange = resolveInitialDateRange(props.defaultValue, props.referenceDate ?? mountToday);
  const internalRange = signal<ToneDateRange>(initialRange);
  const range = (): ToneDateRange => props.value ?? internalRange();
  const controlledOpen = (): boolean | undefined => props.open;
  const internalOpen = signal(props.defaultOpen === true);
  const open = (): boolean => (controlledOpen() !== undefined ? controlledOpen() === true : internalOpen());

  const draftStart = signal<string | null>(null);
  const hoverIso = signal<string | null>(null);
  const focusIso = signal<string | null>(null);
  const hoveredPreset = signal<string | null>(null);
  const hoveredPrev = signal(false);
  const hoveredNext = signal(false);
  const dayRefs = new Map<string, ViewRef>();

  const initialMonthDt =
    parseDateRangeIso(props.value?.from ?? props.defaultValue?.from ?? props.referenceDate ?? "") ??
    parseDateRangeIso(initialRange.from) ??
    parseDateRangeIso(mountToday);
  const view = signal<{ year: number; month: number }>(
    initialMonthDt
      ? { year: initialMonthDt.getUTCFullYear(), month: initialMonthDt.getUTCMonth() }
      : { year: 2026, month: 0 }
  );

  const look = dateRangePickerLook({
    locale,
    placeholder: () => props.placeholder,
    align: () => props.align,
    sheet: useSheet,
    style: () => props.style,
  });

  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;

  const isDisabled = (iso: string): boolean =>
    isDateRangeDisabled(iso, {
      minDate: props.minDate,
      maxDate: props.maxDate,
      disabledDates: props.disabledDates,
    });

  const presets = computed<ToneDateRangePreset[]>(() => {
    const custom = props.presets;
    if (custom && custom.length > 0) return custom.map((p) => ({ ...p, range: { ...p.range } }));
    return createDateRangePresets(anchorToday(), locale());
  });

  // Day span of the current range (inclusive; 0 until both ends are set).
  const span = (): number => {
    const r = range();
    if (!r.from || !r.to) return 0;
    return dateRangeDaySpan(r.from, r.to);
  };

  const valueText = (): string => formatDateRangeValue(range(), look.labels.placeholder);

  const presetActive = (p: ToneDateRangePreset): boolean =>
    !draftStart() && dateRangeEquals(range(), p.range);

  const shownViewMonths = (): Array<{ year: number; month: number }> => {
    const v = view();
    if (useSheet()) return [v];
    const second = shiftDateRangeMonth(v.year, v.month, 1);
    return [v, second];
  };

  const monthShown = (iso: string): boolean => {
    const dt = parseDateRangeIso(iso);
    if (!dt) return false;
    return shownViewMonths().some((m) => m.year === dt.getUTCFullYear() && m.month === dt.getUTCMonth());
  };

  const months = computed<ToneDateRangeMonth[]>(() => {
    const opts = {
      range: range(),
      draftStart: draftStart(),
      hoverIso: hoverIso(),
      todayIso: anchorToday(),
      locale: locale(),
      minDate: props.minDate,
      maxDate: props.maxDate,
      disabledDates: props.disabledDates,
    };
    return shownViewMonths().map((m) =>
      buildDateRangeMonth({ ...opts, year: m.year, month: m.month })
    );
  });

  /** The single day button that takes Tab (roving focus): the focused day, else the range start, else the first enabled day shown. */
  const stopIso = computed<string | null>(() => {
    const f = focusIso();
    if (f && monthShown(f) && !isDisabled(f)) return f;
    const from = range().from;
    if (from && monthShown(from) && !isDisabled(from)) return from;
    for (const m of months()) {
      for (const week of m.weeks) {
        for (const cell of week) {
          if (cell && !cell.disabled) return cell.iso;
        }
      }
    }
    return null;
  });

  // The view follows the range start (opening on the value's month, preset and commit jumps).
  let lastFrom = initialRange.from;
  effect(() => {
    const from = range().from;
    if (from === lastFrom) return;
    lastFrom = from;
    const dt = parseDateRangeIso(from);
    if (dt) view.set({ year: dt.getUTCFullYear(), month: dt.getUTCMonth() });
  });

  const commitRange = (next: ToneDateRange): void => {
    if (props.value === undefined) internalRange.set(next);
    props.onChange?.(next);
  };

  const handleOpenChange = (next: boolean): void => {
    if (props.open === undefined && internalOpen() !== next) internalOpen.set(next);
    props.onOpenChange?.(next);
    if (!next) {
      draftStart.set(null);
      hoverIso.set(null);
      hoveredPreset.set(null);
      dayRefs.clear();
    }
  };

  const close = (): void => handleOpenChange(false);

  const shiftView = (delta: number): void => {
    const v = view();
    const next = shiftDateRangeMonth(v.year, v.month, delta);
    view.set(next);
  };

  const focusDay = (iso: string): void => {
    const run = (): void => dayRefs.get(iso)?.focus();
    run();
    setTimeout(run, 0);
    setTimeout(run, 24);
    setTimeout(run, 72);
  };

  const handleDayPress = (cell: ToneDateRangeCalendarCell): void => {
    if (cell.disabled) return;
    if (focusIso() !== cell.iso) focusIso.set(cell.iso);
    focusDay(cell.iso);
    const draft = draftStart();
    if (!draft) {
      draftStart.set(cell.iso);
      hoverIso.set(cell.iso);
      return;
    }
    const [from, to] = normalizeDateRange(draft, cell.iso);
    commitRange({ from, to });
    draftStart.set(null);
    hoverIso.set(null);
    close();
  };

  const handleDayEnter = (cell: ToneDateRangeCalendarCell): void => {
    if (!draftStart() || cell.disabled) return;
    if (hoverIso() !== cell.iso) hoverIso.set(cell.iso);
  };

  const handleDayFocus = (cell: ToneDateRangeCalendarCell): void => {
    if (focusIso() !== cell.iso) focusIso.set(cell.iso);
    if (draftStart() && !cell.disabled && hoverIso() !== cell.iso) hoverIso.set(cell.iso);
  };

  const handleDayKeyDown = (e: KeyEvent, iso: string): void => {
    if (e.isComposing) return;
    const target = resolveDateRangeKeyTarget(iso, e.key, isDisabled);
    if (!target) return;
    const draft = draftStart();
    if (draft && !isDisabled(target) && hoverIso() !== target) hoverIso.set(target);
    const dt = parseDateRangeIso(target);
    if (!dt) return;
    // PageUp/PageDown always turn the shown months by one (Tone's shiftMonth);
    // other moves follow the target when it left the shown months.
    if (e.key === "PageUp" || e.key === "PageDown") {
      shiftView(e.key === "PageDown" ? 1 : -1);
    } else if (!monthShown(target)) {
      view.set({ year: dt.getUTCFullYear(), month: dt.getUTCMonth() });
    }
    focusIso.set(target);
    focusDay(target);
  };

  const pickPreset = (p: ToneDateRangePreset): void => {
    commitRange({ from: p.range.from, to: p.range.to });
    draftStart.set(null);
    hoverIso.set(null);
    close();
  };

  const presetTextStyle = (active: boolean, hovered: boolean) => {
    if (useSheet()) {
      return {
        ...look.sheetPresetTextStyle,
        color: look.sheetPresetTextColor(active || hovered),
      };
    }
    return look.presetTextStyleFor(active, hovered);
  };
  const presetOuterStyle = (active: boolean): ViewStyle => {
    if (useSheet()) {
      return {
        ...look.sheetPresetStyle,
        ...(active ? look.sheetPresetActiveStyle : look.sheetPresetIdleStyle),
      };
    }
    return { ...look.presetButtonStyle, backgroundColor: look.presetBackground(active) };
  };

  const hintText = (): string =>
    draftStart()
      ? look.labels.startHint
      : useSheet()
        ? look.labels.sheetHint
        : look.labels.endHint;

  const sheetStatusText = (): string => {
    const draft = draftStart();
    if (draft) return look.labels.draft(draft);
    return formatDateRangeValue(range(), look.labels.placeholder);
  };

  const triggerButton = (interactive: boolean): JSX.Element => (
    <View
      testID={base("trigger")}
      role="button"
      focusable
      accessibilityLabel={props.accessibilityLabel ?? undefined}
      accessibilityState={interactive ? ({ expanded: open(), hasPopup: true } as never) : undefined}
      hitSlop={useSheet() ? 4 : undefined}
      onPress={interactive ? () => handleOpenChange(!open()) : undefined}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.triggerStyle}
      hoverStyle={look.triggerHoverStyle}
      activeStyle={look.triggerActiveStyle}
      focusVisibleStyle={look.triggerFocusStyle}
    >
      <View style={look.triggerLeadingStyle}>
        <ToneIcon
          name="calendar"
          size={TONE_ICON_SIZE}
          strokeWidth={TONE_ICON_STROKE}
          absoluteStrokeWidth
          tint={look.triggerIconTint}
        />
        <Text testID={base("value")} style={look.triggerTextStyle}>
          {valueText()}
        </Text>
      </View>
      <If when={span() > 0}>
        {() => (
          <ToneBadge
            testID={base("badge")}
            tone="neutral"
            label={look.labels.days(span())}
            style={look.triggerBadgeStyle}
          />
        )}
      </If>
    </View>
  );

  const navButton = (kind: "prev" | "next"): JSX.Element => {
    const label = kind === "prev" ? look.labels.previousMonth : look.labels.nextMonth;
    const hovered = kind === "prev" ? hoveredPrev : hoveredNext;
    return (
      <View
        testID={base(kind)}
        role="button"
        focusable
        accessibilityLabel={label}
        onPress={() => shiftView(kind === "prev" ? -1 : 1)}
        onMouseEnter={() => hovered.set(true)}
        onMouseLeave={() => hovered.set(false)}
        style={useSheet() ? look.sheetNavStyle : look.navButtonStyle}
        hoverStyle={look.navHoverStyle}
        focusVisibleStyle={look.navFocusStyle}
      >
        <ToneIcon
          name={kind === "prev" ? "chevron-left" : "chevron-right"}
          size={useSheet() ? SHEET_NAV_ICON_SIZE : TONE_ICON_SIZE}
          strokeWidth={TONE_ICON_STROKE}
          absoluteStrokeWidth
          tint={hovered() ? look.navIconTintHover : look.navIconTint}
        />
      </View>
    );
  };

  const presetButton = (getPreset: () => ToneDateRangePreset): JSX.Element => {
    const id = getPreset().id;
    const active = (): boolean => presetActive(getPreset());
    const hovered = (): boolean => hoveredPreset() === id;
    return (
      <View
        testID={base(`preset-${id}`)}
        role="button"
        focusable
        accessibilityState={{ pressed: active() }}
        onMouseEnter={() => hoveredPreset.set(id)}
        onMouseLeave={() => {
          if (hoveredPreset() === id) hoveredPreset.set(null);
        }}
        onPress={() => pickPreset(getPreset())}
        style={presetOuterStyle(active())}
        hoverStyle={active() ? undefined : useSheet() ? look.sheetPresetHoverStyle : look.presetHoverStyle}
        focusVisibleStyle={useSheet() ? look.sheetPresetFocusStyle : look.presetFocusStyle}
      >
        <Text style={presetTextStyle(active(), hovered())}>{getPreset().label}</Text>
      </View>
    );
  };

  const dayCell = (cell: () => ToneDateRangeCalendarCell | null): JSX.Element => {
    const current = (): ToneDateRangeCalendarCell => cell() as ToneDateRangeCalendarCell;
    const iso = current().iso;
    const role = (): DateRangeDayRole => dateRangeDayRole(current());
    return (
      <View
        testID={base(`cell-${iso}`)}
        role="cell"
        accessibilityState={{ selected: current().isStart || current().isEnd || current().inRange }}
        style={look.dayCellStyle}
      >
        <View
          testID={base(`day-${iso}`)}
          role="button"
          focusable={!current().disabled && current().iso === stopIso()}
          disabled={current().disabled}
          accessibilityLabel={current().iso}
          accessibilityState={{
            current: current().today ? "date" : undefined,
            disabled: current().disabled,
          }}
          ref={(nodeRef: unknown) => {
            if (nodeRef) dayRefs.set(iso, nodeRef as ViewRef);
            else dayRefs.delete(iso);
          }}
          onMouseEnter={() => handleDayEnter(current())}
          onFocus={() => handleDayFocus(current())}
          onPress={() => handleDayPress(current())}
          onKeyDown={(e: KeyEvent) => handleDayKeyDown(e, iso)}
          style={look.dayFaceStyle(role(), current().today)}
          hoverStyle={look.dayHoverStyle(role())}
          focusVisibleStyle={look.dayFocusStyle}
        >
          <Text style={look.dayTextStyle(role())}>{String(current().day)}</Text>
        </View>
      </View>
    );
  };

  const monthGrid = (m: () => ToneDateRangeMonth, testId: string | undefined): JSX.Element => (
    <View testID={testId} role="group" accessibilityLabel={m().label} style={look.monthStyle}>
      <Text style={look.monthLabelStyle}>{m().label}</Text>
      <View role="grid" accessibilityLabel={m().label} style={look.weeksStyle}>
        <View role="row" style={look.weekRowStyle}>
          <Each of={m().weekdays} key={(w) => w}>
            {(w) => (
              <Text role="columnheader" style={look.weekdayStyle}>
                {w()}
              </Text>
            )}
          </Each>
        </View>
        <Each
          of={m().weeks}
          key={(week) => {
            const first = week.find((c) => c !== null);
            return first ? first.iso : null;
          }}
        >
          {(week) => (
            <View role="row" style={look.weekRowStyle}>
              <Each of={week()} key={(cell, ci) => (cell ? cell.iso : `pad-${ci}`)}>
                {(cell) => (
                  <>
                    <If when={cell() === null}>
                      {() => (
                        <View
                          role="cell"
                          accessibilityElementsHidden
                          importantForAccessibility="no-hide-descendants"
                          style={look.dayCellStyle}
                        />
                      )}
                    </If>
                    <If when={cell() !== null}>
                      {() => dayCell(cell as () => ToneDateRangeCalendarCell | null)}
                    </If>
                  </>
                )}
              </Each>
            </View>
          )}
        </Each>
      </View>
    </View>
  );

  const navRow = (sheetNav: boolean): JSX.Element => (
    <View style={sheetNav ? look.sheetNavRowStyle : look.navRowStyle}>
      {navButton("prev")}
      <Text testID={base("hint")} style={look.navHintStyle}>
        {hintText()}
      </Text>
      {navButton("next")}
    </View>
  );

  const popoverBody = (): JSX.Element => (
    <View style={look.popoverContentStyle}>
      <If when={presets().length > 0}>
        {() => (
          <View testID={base("presets")} style={look.presetRailStyle}>
            <Each of={presets()} key={(p) => p.id}>
              {(p) => presetButton(p)}
            </Each>
          </View>
        )}
      </If>
      <View testID={base("calendar")} style={look.popoverCalendarStyle}>
        {navRow(false)}
        <View testID={base("months")} style={look.monthsRowStyle}>
          <Each of={months()} key={(m) => `${m.year}-${m.month}`}>
            {(m, idx) => monthGrid(m, base(`month-${idx()}`))}
          </Each>
        </View>
      </View>
    </View>
  );

  const sheetBody = (): JSX.Element => (
    <View testID={base("sheet-body")} style={look.sheetBodyStyle}>
      <If when={presets().length > 0}>
        {() => (
          <Scroll testID={base("presets")} horizontal scrollbar={false} style={look.sheetPresetScrollStyle}>
            <View style={look.sheetPresetRowStyle}>
              <Each of={presets()} key={(p) => p.id}>
                {(p) => presetButton(p)}
              </Each>
            </View>
          </Scroll>
        )}
      </If>
      {navRow(true)}
      <Each of={months()} key={(m) => `${m.year}-${m.month}`}>
        {(m) => monthGrid(m, base("month-0"))}
      </Each>
    </View>
  );

  const sheetFooter = (): JSX.Element => (
    <View style={look.sheetFooterStyle}>
      <Text testID={base("footer-text")} style={look.sheetFooterTextStyle}>
        {sheetStatusText()}
      </Text>
      <ToneButton
        testID={base("done")}
        variant="primary"
        size="sm"
        label={look.labels.done}
        onPress={close}
      />
    </View>
  );

  const desktopBranch = (): JSX.Element => (
    <TonePopover
      testID={base("popover")}
      trigger={triggerButton(false)}
      open={open()}
      onOpenChange={(e) => handleOpenChange(e.open)}
      placement="bottom"
      align={look.align}
      offset={6}
      margin={8}
      style={() => look.popoverStyle}
    >
      {popoverBody()}
    </TonePopover>
  );

  const sheetBranch = (): JSX.Element => (
    <>
      {triggerButton(true)}
      <ToneSheet
        testID={base("sheet")}
        open={open()}
        onOpenChange={(e) => handleOpenChange(e.open)}
        side="bottom"
        title={look.labels.range}
        closeLabel={look.labels.close}
        footer={sheetFooter()}
      >
        {sheetBody()}
      </ToneSheet>
    </>
  );

  return (
    <>
      <If when={useSheet()}>{() => sheetBranch()}</If>
      <If when={!useSheet()}>{() => desktopBranch()}</If>
    </>
  );
}

export const DateRangePicker = ToneDateRangePicker;
export type DateRangePickerProps = ToneDateRangePickerProps;
export type DateRangePickerAlign = ToneDateRangeAlign;
/** Width under which the picker falls back to the bottom sheet (`md` breakpoint − 1). */
export const DATE_RANGE_PICKER_BREAKPOINT = DATE_RANGE_MOBILE_BREAKPOINT;
export default ToneDateRangePicker;
