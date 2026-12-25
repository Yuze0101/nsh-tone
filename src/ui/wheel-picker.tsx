/**
 * ToneWheelPicker — Tone UI's iOS-style multi-column wheel picker and its
 * bottom-sheet wrapper on NSH `Scroll` (bucket B: View/Text + Scroll).
 *
 * Each column is a vertical `Scroll` snapping every `itemHeight` with
 * `snapToAlignment="start"`, padded with `floor(visibleCount / 2)` spacer rows
 * top and bottom so the selected option sits over the center band. Rows fade
 * and shrink by distance from the selection; disabled options are skipped by
 * every input path. Touch scrolling settles on the nearest enabled option
 * after 120ms of quiet; the pointer wheel over a column is taken by the
 * content view and emulated from Tone's discrete-notch / continuous-trackpad
 * model (100ms settle, 4pt nudge to the next detent). Focused columns take
 * ArrowUp/ArrowDown (one enabled detent), PageUp/PageDown (visibleCount − 1)
 * and Home/End, and option presses select and scroll. `ToneWheelPickerSheet`
 * wraps the picker in a bottom `ToneSheet` with Cancel / title / Done, a draft
 * value reset each time the sheet opens, and `onConfirm` on Done.
 */
import {
  cleanup,
  effect,
  locale as nshLocale,
  Scroll,
  signal,
  Text,
  View,
  type KeyEvent,
  type ScrollEvent,
  type ScrollRef,
  type ViewStyle,
  type WheelEvent,
  untracked,
} from "nsh";
import {
  findWheelPickerNextEnabledIndex,
  isWheelPickerDiscreteWheel,
  read,
  resolveWheelPickerActiveIndex,
  resolveWheelPickerCancelLabel,
  resolveWheelPickerConfirmLabel,
  resolveWheelPickerEnabledIndex,
  resolveWheelPickerItemHeight,
  resolveWheelPickerKeyTarget,
  resolveWheelPickerLabel,
  resolveWheelPickerValues,
  resolveWheelPickerVisibleCount,
  resolveWheelPickerWheelRawDelta,
  resolveWheelPickerWheelSteps,
  stepWheelPickerEnabledIndex,
  WHEEL_PICKER_CAPTURE_KEYS,
  WHEEL_PICKER_TOUCH_SETTLE_MS,
  WHEEL_PICKER_WHEEL_NUDGE_THRESHOLD_PX,
  WHEEL_PICKER_WHEEL_SETTLE_MS,
  wheelPickerLook,
  type ToneWheelPickerColumn,
  type ToneWheelPickerOption,
  type ToneWheelPickerSurface,
  type ToneWheelPickerVisibleCount,
} from "../looks";
import { ToneSheet } from "./sheet";

export type {
  ToneWheelPickerColumn,
  ToneWheelPickerOption,
  ToneWheelPickerSurface,
  ToneWheelPickerVisibleCount,
};

export interface ToneWheelPickerProps {
  /** Wheel columns, each with an `id` and ordered options (reactive). */
  columns: ReadonlyArray<ToneWheelPickerColumn>;
  /** Controlled selected value per column. */
  value?: ReadonlyArray<string>;
  /** Initial selected value per column when uncontrolled. */
  defaultValue?: ReadonlyArray<string>;
  /** Fired with the full value array and the column that changed. */
  onChange?: (values: string[], changedColumnIndex: number) => void;
  /** Row height in points (default 44). */
  itemHeight?: number;
  /** Odd number of visible rows: 3, 5 or 7 (default 5). */
  visibleCount?: ToneWheelPickerVisibleCount | number;
  /** Disables the whole picker (dimmed; no option can change). */
  disabled?: boolean;
  /** `"card"` (default) draws the rounded surface; `"transparent"` leaves the background clear. */
  surface?: ToneWheelPickerSurface;
  /** Accepted for Tone parity; NSH has no haptic engine. */
  haptic?: boolean;
  /** Accepted for Tone parity; NSH has no sound feedback engine. */
  sound?: boolean;
  /** Locale for built-in accessible labels; defaults to the app locale. */
  locale?: string | null;
  /** Accessible group name (default localized "Wheel picker" / "滚轮选择器"). */
  accessibilityLabel?: string | null;
  className?: string;
  class?: string;
  style?: ViewStyle;
  /** Root test id; columns `${testID}-col-<columnId>`, options `${testID}-col-<columnId>-opt-<index>`. */
  testID?: string;
}

interface WheelColumnProps {
  column: ToneWheelPickerColumn;
  columnIndex: number;
  selectedValue: string;
  itemHeight: number;
  visibleCount: ToneWheelPickerVisibleCount;
  disabled: boolean;
  testID?: string;
  onSelect: (value: string, columnIndex: number) => void;
}

/**
 * One vertical wheel column. All runtime state lives in plain variables
 * (motion mode, timers, last committed index); reads of props/signals happen
 * inside handlers and bindings so external updates stay live.
 */
function WheelColumn(props: WheelColumnProps) {
  const look = wheelPickerLook({ disabled: () => props.disabled });
  let scrollRef: ScrollRef | undefined;

  const options = (): ReadonlyArray<ToneWheelPickerOption> => {
    const column = props.column;
    return column && Array.isArray(column.options) ? column.options : [];
  };
  const itemHeight = (): number => resolveWheelPickerItemHeight(props.itemHeight);
  const visibleCount = (): ToneWheelPickerVisibleCount => resolveWheelPickerVisibleCount(props.visibleCount);
  const isDisabled = (): boolean => !!props.disabled;
  const columnWidth = (): number | undefined => {
    const width = props.column?.width;
    return typeof width === "number" && Number.isFinite(width) && width > 0 ? width : undefined;
  };
  const columnLabel = (): string => {
    const column = props.column;
    return column?.label ?? column?.id ?? "";
  };
  const id = (suffix: string): string | undefined => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const activeIndex = (): number => {
    const idx = resolveWheelPickerActiveIndex(options(), props.selectedValue);
    return Math.max(0, Math.min(Math.max(0, options().length - 1), idx));
  };

  // Plain motion bookkeeping (not signals: nothing renders from these directly).
  let mode: "idle" | "wheel" | "programmatic" = "idle";
  let programmaticTarget: number | null = null;
  let currentOffset = 0;
  let lastIndex = -1;
  let lastItemHeight = -1;
  let wheelScrollPos = 0;
  let wheelGestureDelta = 0;
  let wheelStartIdx = 0;
  let didMount = false;
  let alive = true;
  let wheelTimer: ReturnType<typeof setTimeout> | undefined;
  let touchTimer: ReturnType<typeof setTimeout> | undefined;
  let progTimer: ReturnType<typeof setTimeout> | undefined;

  const clearProgTimer = () => {
    if (progTimer !== undefined) {
      clearTimeout(progTimer);
      progTimer = undefined;
    }
  };
  const clearWheelTimer = () => {
    if (wheelTimer !== undefined) {
      clearTimeout(wheelTimer);
      wheelTimer = undefined;
    }
    wheelGestureDelta = 0;
  };
  const clearTouchTimer = () => {
    if (touchTimer !== undefined) {
      clearTimeout(touchTimer);
      touchTimer = undefined;
    }
  };
  const clearProgrammatic = () => {
    clearProgTimer();
    if (mode === "programmatic") mode = "idle";
    programmaticTarget = null;
  };
  const clearWheel = () => {
    clearWheelTimer();
    if (mode === "wheel") mode = "idle";
  };
  const clearAll = () => {
    clearProgrammatic();
    clearWheel();
    clearTouchTimer();
  };

  const clampScroll = (y: number, rowH: number, count: number): number => {
    const max = Math.max(0, (count - 1) * rowH);
    return Math.max(0, Math.min(max, y));
  };

  /** Commit a resolved enabled option at `rawIdx`; returns the chosen index or -1. */
  const commitIndex = (rawIdx: number): number => {
    const opts = options();
    const target = resolveWheelPickerEnabledIndex(opts, rawIdx);
    if (target < 0) return -1;
    const option = opts[target];
    if (!option || option.disabled) return -1;
    if (option.value !== props.selectedValue) {
      props.onSelect(option.value, props.columnIndex);
    }
    return target;
  };

  /** Scroll the column to `index` (clamped), marking the move programmatic so echo scrolls are ignored. */
  const scrollToIndex = (index: number, animated: boolean) => {
    const rowH = itemHeight();
    const y = clampScroll(index * rowH, rowH, options().length);
    clearProgrammatic();
    mode = "programmatic";
    programmaticTarget = index;
    progTimer = setTimeout(() => {
      progTimer = undefined;
      if (mode === "programmatic") {
        mode = "idle";
        programmaticTarget = null;
      }
    }, 520);
    const motion = look.axis.motion.state();
    scrollRef?.scrollTo({ y, animated: animated && !motion.reduced && !motion.instant });
  };

  const settleNative = (y: number) => {
    if (!alive || mode !== "idle") return;
    const opts = options();
    if (opts.length === 0) return;
    const rowH = itemHeight();
    const target = resolveWheelPickerEnabledIndex(opts, Math.round(y / rowH));
    if (target < 0) return;
    lastIndex = target;
    commitIndex(target);
    if (Math.abs(y - target * rowH) > 1) {
      lastIndex = target;
      scrollToIndex(target, true);
    }
  };

  const handleScroll = (e: ScrollEvent) => {
    const y = e.offset.y;
    currentOffset = y;
    if (mode === "wheel" || mode === "programmatic") return;
    const opts = options();
    if (opts.length === 0) return;
    const rowH = itemHeight();
    const approxIdx = Math.round(y / rowH);
    if (approxIdx !== lastIndex) {
      lastIndex = approxIdx;
      const resolved = commitIndex(approxIdx);
      if (resolved >= 0) lastIndex = resolved;
    }
    clearTouchTimer();
    touchTimer = setTimeout(() => {
      touchTimer = undefined;
      if (!alive || mode !== "idle") return;
      settleNative(currentOffset);
    }, WHEEL_PICKER_TOUCH_SETTLE_MS);
  };

  const handleScrollEnd = (e: { offset: { x: number; y: number } }) => {
    currentOffset = e.offset.y;
    clearTouchTimer();
    if (mode === "programmatic") {
      clearProgrammatic();
      return;
    }
    if (mode === "wheel") return;
    settleNative(e.offset.y);
  };

  const handleWheel = (e: WheelEvent) => {
    if (isDisabled()) return;
    const opts = options();
    if (opts.length === 0) return;
    const rowH = itemHeight();
    const count = opts.length;
    const rawDelta = resolveWheelPickerWheelRawDelta(e.deltaMode, e.delta.y, rowH);
    if (!Number.isFinite(rawDelta) || rawDelta === 0) return;

    const prevMode = mode;
    const prevTarget = programmaticTarget;
    if (prevMode === "programmatic") clearProgrammatic();
    clearTouchTimer();

    if (isWheelPickerDiscreteWheel(e.deltaMode, rawDelta)) {
      clearWheel();
      const baseIdx =
        prevMode === "programmatic" && prevTarget !== null
          ? prevTarget
          : prevMode === "wheel"
            ? Math.round(wheelScrollPos / rowH)
            : activeIndex();
      const steps = resolveWheelPickerWheelSteps(e.deltaMode, e.delta.y, rawDelta);
      const direction: 1 | -1 = rawDelta > 0 ? 1 : -1;
      const target = stepWheelPickerEnabledIndex(opts, baseIdx, direction, steps);
      if (target >= 0) {
        lastIndex = target;
        commitIndex(target);
        scrollToIndex(target, true);
      }
      return;
    }

    // Continuous (precise) wheel: accumulate with clamping, preview the offset,
    // and settle after 100ms of quiet.
    if (prevMode !== "wheel") {
      mode = "wheel";
      wheelScrollPos = clampScroll(currentOffset, rowH, count);
      wheelGestureDelta = 0;
      wheelStartIdx = Math.round(wheelScrollPos / rowH);
    }
    const maxDelta = 2.5 * rowH;
    const delta = Math.max(-maxDelta, Math.min(maxDelta, rawDelta));
    wheelGestureDelta += delta;
    wheelScrollPos = clampScroll(wheelScrollPos + delta, rowH, count);
    scrollRef?.scrollTo({ y: wheelScrollPos, animated: false });
    const approxIdx = Math.round(wheelScrollPos / rowH);
    if (approxIdx !== lastIndex) {
      lastIndex = approxIdx;
      const resolved = commitIndex(approxIdx);
      if (resolved >= 0) lastIndex = resolved;
    }
    clearWheelTimer();
    wheelTimer = setTimeout(() => {
      wheelTimer = undefined;
      if (!alive || mode !== "wheel") return;
      const curOpts = options();
      const curRowH = itemHeight();
      const finalPos = wheelScrollPos;
      const roundedIdx = Math.round(finalPos / curRowH);
      let target: number;
      if (roundedIdx === wheelStartIdx && Math.abs(wheelGestureDelta) >= WHEEL_PICKER_WHEEL_NUDGE_THRESHOLD_PX) {
        target = findWheelPickerNextEnabledIndex(curOpts, wheelStartIdx, wheelGestureDelta > 0 ? 1 : -1);
      } else {
        target = resolveWheelPickerEnabledIndex(curOpts, roundedIdx);
      }
      wheelGestureDelta = 0;
      mode = "idle";
      if (target >= 0) {
        lastIndex = target;
        commitIndex(target);
        lastIndex = target;
        scrollToIndex(target, true);
      }
    }, WHEEL_PICKER_WHEEL_SETTLE_MS);
  };

  const handleKeyDown = (e: KeyEvent) => {
    if (isDisabled() || e.isComposing) return;
    const opts = options();
    if (opts.length === 0) return;
    const current = resolveWheelPickerActiveIndex(opts, props.selectedValue);
    const target = resolveWheelPickerKeyTarget(e.key, opts, current, visibleCount());
    if (target === null || target < 0) return;
    clearAll();
    lastIndex = target;
    commitIndex(target);
    scrollToIndex(target, true);
  };

  const handleOptionPress = (index: number) => {
    if (isDisabled()) return;
    const opts = options();
    const option = opts[index];
    if (!option || option.disabled) return;
    clearAll();
    lastIndex = index;
    commitIndex(index);
    lastIndex = index;
    scrollToIndex(index, true);
  };

  // Keep the column aligned with the selected value: initial mount jumps
  // (no animation), external value/option/metric changes glide, and echoes of
  // the column's own scrolls or wheel gestures are left alone.
  effect(() => {
    const opts = options();
    const idx = resolveWheelPickerActiveIndex(opts, props.selectedValue);
    const rowH = itemHeight();
    const target = idx * rowH;
    if (!didMount) {
      didMount = true;
      lastIndex = idx;
      lastItemHeight = rowH;
      currentOffset = target;
      untracked(() => {
        scrollRef?.scrollTo({ y: clampScroll(target, rowH, opts.length), animated: false });
      });
      return;
    }
    if (mode === "wheel") {
      lastIndex = idx;
      lastItemHeight = rowH;
      return;
    }
    if (mode === "programmatic" && programmaticTarget === idx) {
      lastIndex = idx;
      lastItemHeight = rowH;
      return;
    }
    if (idx === lastIndex && rowH === lastItemHeight) return;
    lastIndex = idx;
    lastItemHeight = rowH;
    if (Math.abs(currentOffset - target) > 1) {
      scrollToIndex(idx, true);
    }
  });

  cleanup(() => {
    alive = false;
    if (wheelTimer !== undefined) clearTimeout(wheelTimer);
    if (touchTimer !== undefined) clearTimeout(touchTimer);
    if (progTimer !== undefined) clearTimeout(progTimer);
  });

  const containerHeight = (): number => itemHeight() * visibleCount();
  const pad = (): number => Math.floor(visibleCount() / 2) * itemHeight();
  const rowVisual = (index: number, optionDisabled: boolean) =>
    look.rowVisual(Math.abs(index - activeIndex()), optionDisabled);

  return (
    <Scroll
      ref={(node: ScrollRef) => {
        if (node) scrollRef = node;
      }}
      testID={props.testID}
      role="listbox"
      accessibilityLabel={columnLabel()}
      accessibilityState={{ disabled: isDisabled() }}
      focusable
      focusVisibleStyle={look.focusVisibleStyle}
      captureKeys={WHEEL_PICKER_CAPTURE_KEYS}
      scrollbar={false}
      bounces={false}
      scrollable={!isDisabled()}
      snapToInterval={itemHeight()}
      snapToAlignment="start"
      style={look.columnStyle(containerHeight(), columnWidth())}
      onKeyDown={handleKeyDown}
      onScroll={handleScroll}
      onScrollEnd={handleScrollEnd}
      onScrollDragStart={() => {
        clearAll();
        mode = "idle";
      }}
    >
      <View testID={id("content")} style={look.contentStyle} onWheel={handleWheel}>
        <View
          testID={id("pad-start")}
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.spacerStyle(pad())}
        />
        <Each of={options()} key={(option) => option.value}>
          {(option, index) => (
            <View
              testID={id(`opt-${index()}`)}
              role="option"
              accessibilityState={{ selected: option().value === props.selectedValue, disabled: !!option().disabled || isDisabled() }}
              disabled={!!option().disabled || isDisabled()}
              focusable={false}
              onPress={() => handleOptionPress(index())}
              style={look.optionStyle(itemHeight(), rowVisual(index(), !!option().disabled))}
            >
              <Text testID={id(`opt-${index()}-text`)} style={look.optionTextStyle(option().value === props.selectedValue)}>
                {option().label}
              </Text>
            </View>
          )}
        </Each>
        <View
          testID={id("pad-end")}
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.spacerStyle(pad())}
        />
      </View>
    </Scroll>
  );
}

export function ToneWheelPicker(props: ToneWheelPickerProps) {
  const look = wheelPickerLook({
    surface: () => props.surface,
    disabled: () => props.disabled,
    style: () => read(props.style),
  });
  const columns = (): ReadonlyArray<ToneWheelPickerColumn> => {
    const list = props.columns;
    return Array.isArray(list) ? list : [];
  };
  const locale = (): string | undefined => read(props.locale) ?? nshLocale() ?? undefined;
  const itemHeight = (): number => resolveWheelPickerItemHeight(props.itemHeight);
  const visibleCount = (): ToneWheelPickerVisibleCount => resolveWheelPickerVisibleCount(props.visibleCount);
  const isDisabled = (): boolean => !!props.disabled;
  const controlled = (): boolean => props.value !== undefined;
  const initialValues = untracked(() =>
    resolveWheelPickerValues(columns(), controlled() ? props.value : props.defaultValue),
  );
  const internalValues = signal<string[]>(initialValues);
  const activeValues = (): string[] =>
    resolveWheelPickerValues(columns(), controlled() ? props.value : internalValues());

  const handleSelect = (nextValue: string, columnIndex: number) => {
    const next = [...activeValues()];
    if (next[columnIndex] === nextValue) return;
    next[columnIndex] = nextValue;
    if (!controlled()) internalValues.set(next);
    props.onChange?.(next, columnIndex);
  };

  const base = (suffix: string): string | undefined => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const hasLabels = (): boolean => columns().some((column) => column.label !== undefined && column.label !== "");
  const containerHeight = (): number => itemHeight() * visibleCount();

  return (
    <View
      testID={props.testID}
      role="group"
      accessibilityLabel={props.accessibilityLabel ?? resolveWheelPickerLabel(locale())}
      accessibilityState={{ disabled: isDisabled() }}
      disabled={isDisabled()}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <If when={hasLabels()}>
        {() => (
          <View testID={base("header")} style={look.headerStyle}>
            <Each of={columns()} key={(column) => column.id}>
              {(column) => (
                <View style={look.columnCellStyle(columnWidthOf(column()))}>
                  <Text testID={base(`header-${column().id}`)} style={look.headerLabelStyle}>
                    {column().label ?? ""}
                  </Text>
                </View>
              )}
            </Each>
          </View>
        )}
      </If>
      <View testID={base("body")} style={look.bodyStyle(containerHeight())}>
        <View
          testID={base("band")}
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.bandStyle(containerHeight(), itemHeight())}
        />
        <View testID={base("columns")} style={look.columnsStyle}>
          <Each of={columns()} key={(column) => column.id}>
            {(column, index) => (
              <WheelColumn
                column={column()}
                columnIndex={index()}
                selectedValue={activeValues()[index()] ?? ""}
                itemHeight={itemHeight()}
                visibleCount={visibleCount()}
                disabled={isDisabled()}
                testID={base(`col-${column().id}`)}
                onSelect={handleSelect}
              />
            )}
          </Each>
        </View>
      </View>
    </View>
  );
}

function columnWidthOf(column: ToneWheelPickerColumn | undefined): number | undefined {
  const width = column?.width;
  return typeof width === "number" && Number.isFinite(width) && width > 0 ? width : undefined;
}

export interface ToneWheelPickerSheetProps extends Omit<ToneWheelPickerProps, "onChange"> {
  /** Controlled sheet visibility. */
  open: boolean;
  /** Called when the sheet is dismissed (Cancel, backdrop, Escape, swipe or Done after `onConfirm`). */
  onClose?: () => void;
  /** Optional centered title between Cancel and Done. */
  title?: string;
  /** Cancel button label (default localized "Cancel" / "取消"). */
  cancelLabel?: string;
  /** Done button label (default localized "Done" / "确定"). */
  confirmLabel?: string;
  /** Draft value change (before Done). */
  onChange?: (values: string[], changedColumnIndex: number) => void;
  /** Done pressed with the resolved draft values. */
  onConfirm?: (values: string[]) => void;
  /** Accepted for Tone parity; NSH sheets are always modal. */
  contained?: boolean;
  testID?: string;
}

export function ToneWheelPickerSheet(props: ToneWheelPickerSheetProps) {
  const look = wheelPickerLook({ disabled: () => props.disabled });
  const columns = (): ReadonlyArray<ToneWheelPickerColumn> => {
    const list = props.columns;
    return Array.isArray(list) ? list : [];
  };
  const locale = (): string | undefined => read(props.locale) ?? nshLocale() ?? undefined;
  const base = (suffix: string): string | undefined => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const draft = signal<string[]>(
    untracked(() => resolveWheelPickerValues(columns(), props.value ?? props.defaultValue)),
  );
  let prevOpen = untracked(() => !!props.open);

  effect(() => {
    const isOpen = !!props.open;
    if (isOpen && !prevOpen) {
      untracked(() => {
        draft.set(resolveWheelPickerValues(columns(), props.value ?? props.defaultValue));
      });
    }
    prevOpen = isOpen;
  });

  const cancelLabel = (): string => resolveWheelPickerCancelLabel(locale(), props.cancelLabel);
  const confirmLabel = (): string => resolveWheelPickerConfirmLabel(locale(), props.confirmLabel);
  const sheetLabel = (): string =>
    props.accessibilityLabel ?? props.title ?? resolveWheelPickerLabel(locale());

  const handleDraftChange = (values: string[], columnIndex: number) => {
    draft.set(values);
    props.onChange?.(values, columnIndex);
  };

  const handleConfirm = () => {
    const resolved = resolveWheelPickerValues(columns(), draft());
    props.onConfirm?.(resolved);
    props.onClose?.();
  };

  return (
    <ToneSheet
      open={!!props.open}
      side="bottom"
      showClose={false}
      closeOnEscape
      closeOnBackdropPress
      closeOnSwipe={false}
      accessibilityLabel={sheetLabel()}
      testID={props.testID}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      onOpenChange={(e) => {
        if (!e.open) props.onClose?.();
      }}
    >
      <View style={{ gap: 12 }}>
        <View testID={base("sheet-header")} style={look.sheetHeaderStyle}>
          <View
            testID={base("cancel")}
            role="button"
            focusable
            hitSlop={4}
            accessibilityLabel={cancelLabel()}
            onPress={() => props.onClose?.()}
            activeStyle={{ opacity: 0.6 }}
            focusVisibleStyle={look.focusVisibleStyle}
            style={look.sheetActionStyle()}
          >
            <Text style={look.sheetActionTextStyle(false)}>{cancelLabel()}</Text>
          </View>
          {props.title !== undefined ? (
            <Text testID={base("sheet-title")} style={look.sheetTitleStyle}>
              {props.title}
            </Text>
          ) : null}
          <View
            testID={base("confirm")}
            role="button"
            focusable
            hitSlop={4}
            accessibilityLabel={confirmLabel()}
            onPress={handleConfirm}
            activeStyle={{ opacity: 0.6 }}
            focusVisibleStyle={look.focusVisibleStyle}
            style={look.sheetActionStyle()}
          >
            <Text style={look.sheetActionTextStyle(true)}>{confirmLabel()}</Text>
          </View>
        </View>
        <ToneWheelPicker
          columns={columns()}
          value={draft()}
          onChange={handleDraftChange}
          itemHeight={props.itemHeight}
          visibleCount={props.visibleCount}
          disabled={props.disabled}
          surface="transparent"
          haptic={props.haptic}
          sound={props.sound}
          locale={props.locale}
          testID={base("picker")}
        />
      </View>
    </ToneSheet>
  );
}

export type WheelPickerOption = ToneWheelPickerOption;
export type WheelPickerColumn = ToneWheelPickerColumn;
export type WheelPickerSurface = ToneWheelPickerSurface;
export type WheelPickerVisibleCount = ToneWheelPickerVisibleCount;
export type WheelPickerProps = ToneWheelPickerProps;
export type WheelPickerSheetProps = ToneWheelPickerSheetProps;
export const WheelPicker = ToneWheelPicker;
export const WheelPickerSheet = ToneWheelPickerSheet;
export default ToneWheelPicker;
