---
title: Wheel Picker
description: "ToneWheelPicker / ToneWheelPickerSheet — Tone UI's iOS-style scroll-snap wheel picker and its bottom sheet adapted to NSH: each column is a native `Scroll` snapping every `itemHeight` with top/bottom spacer rows and `snapToAlignment=\"start\"` around a concentric center band; rows fade and shrink by detent distance (1 / 0.58 / 0.45 opacity, 1 / 0.94 / 0.88 scale; disabled 0.45); touch settles after 120ms on the nearest enabled option; a content-view `onWheel` owner emulates Tone's discrete-notch and continuous-trackpad model (100ms settle, 4pt nudge, disabled skipped); focused columns consume ArrowUp/Down, PageUp/PageDown and Home/End; `ToneWheelPickerSheet` wraps the picker in a bottom `ToneSheet` with a draft reset on open, Cancel and Done."
order: 116
group: core
---

# Wheel Picker

`ToneWheelPicker` is an iOS-style single- or multi-column wheel picker built on NSH `Scroll`, and `ToneWheelPickerSheet` presents it inside a bottom `ToneSheet` with a draft value. Columns are keyed definitions carrying an `id`, optional label and ordered options (`value`, `label`, optional `disabled`); values are an array of selected option values by column. The component keeps the active option centered under a concentric selection band, scales and fades rows by their distance from the selection, skips disabled options through every input path, and settles native touch scrolling on the nearest enabled detent.

```tsx
const columns: ToneWheelPickerColumn[] = [
  {
    id: "day",
    label: "Date",
    options: [
      { value: "today", label: "Today" },
      { value: "tomorrow", label: "Tomorrow" },
      { value: "fri", label: "Fri" },
    ],
  },
  {
    id: "slot",
    label: "Time",
    options: [
      { value: "10:00", label: "10:00" },
      { value: "14:00", label: "14:00" },
      { value: "19:00", label: "19:00" },
    ],
  },
];

function Booking() {
  const values = signal(["today", "14:00"]);
  const sheetOpen = signal(false);
  return (
    <View style={{ gap: 8, width: 360 }}>
      <ToneWheelPicker
        testID="time-picker"
        columns={columns}
        value={values()}
        onChange={(next) => values.set(next)}
      />
      <ToneButton label="Sheet" onPress={() => sheetOpen.set(true)} />
      <ToneWheelPickerSheet
        testID="time-sheet"
        open={sheetOpen()}
        onClose={() => sheetOpen.set(false)}
        title="Schedule"
        columns={columns}
        value={values()}
        onConfirm={(next) => values.set(next)}
      />
    </View>
  );
}
```

## Data model and value resolution

- **Columns**: `{ id, label?, options, width? }`; `widthClassName` is accepted for Tone parity and ignored. `width` (NSH extension) is a positive finite number in points; columns without one share the row equally.
- **Selection**: `value` (controlled) or `defaultValue` (initial for uncontrolled use) is an array indexed by column. A column's selected value is resolved with `resolveWheelPickerValues(columns, rawValues)`: keep the candidate when it is an enabled option's value; otherwise use the first enabled option; if every option is disabled use the first option; a column without options resolves to `""`.
- **Active index**: `resolveWheelPickerActiveIndex(options, selectedValue)` is `max(0, findIndex)`; an unknown value falls back to index 0.
- **Enabled navigation**: `resolveWheelPickerEnabledIndex(options, rawIdx)` clamps the index; when disabled it searches `+offset` first and then `−offset` (Tone's order), returning `−1` when every option is disabled. `findWheelPickerNextEnabledIndex(options, fromIdx, direction)` steps to the next enabled option and stays put at the edges or when none is enabled; `stepWheelPickerEnabledIndex` repeats that `steps` times.
- **Change dispatch**: every committed change calls `onChange(nextValues, changedColumnIndex)` with the full resolved array. In uncontrolled mode the component writes its internal value; in controlled mode the parent must update `value`. If the same option value is resolved no change is fired.

## Interaction

### Touch / native scrolling

- Each column is an NSH `Scroll` with `snapToInterval={itemHeight}`, `snapToAlignment="start"`, `scrollbar={false}`, `bounces={false}` and `scrollable={!disabled}`. Content is `pad = floor(visibleCount / 2)` spacer rows above and below the options, so scrolling to `index × itemHeight` centers that option in the viewport and under the band.
- While the column is idle, `onScroll` takes the rounded index, commits the nearest enabled option at it and restarts a 120ms touch settle timer (`WHEEL_PICKER_TOUCH_SETTLE_MS`). When the timer fires without a newer scroll, `settleNative` resolves the nearest enabled index for the current offset, commits it, and animates the column to `index × itemHeight` with `scrollTo({ animated: true })` when off by more than 1pt. `onScrollEnd` settles immediately; drag start cancels wheel/touch/programmatic timers and returns to idle.
- Programmatic scrolls (option press, keyboard, discrete wheel, external value changes) set a programmatic mode and target; scroll events and scroll-end echoes are ignored while it runs, with a 520ms fallback timer in case `onScrollEnd` never arrives. Native scrolls started during an external animation cancel the programmatic mode on drag start.

### Mouse wheel / trackpad

Wheel events over a column are received by the content `View` inside the column's `Scroll` (`onWheel`), which takes the wheel so NSH does not also scroll natively; the handler drives `scrollRef.scrollTo` itself.

- **Normalization**: `resolveWheelPickerWheelRawDelta(deltaMode, deltaY, itemHeight)` multiplies line-mode deltas by `itemHeight` and passes point-mode deltas through. Zero / non-finite deltas are ignored.
- **Discrete notch**: `isWheelPickerDiscreteWheel(deltaMode, rawDelta)` is true for every line-mode event, or a point-mode delta whose absolute value is an integer ≥ 80 divisible by 100 or 120. A notch steps `resolveWheelPickerWheelSteps`: line mode `max(1, round(|deltaY| / 3))`, point mode `max(1, round(|rawDelta| / 100))`. Positive travel steps down (`+1`), negative up (`−1`), skipping disabled options with `stepWheelPickerEnabledIndex`; the base is the previous programmatic target while animating, else the rounded wheel position of an active gesture, else the active index. The target commits and the column animates to it (or snaps back at the edges).
- **Continuous trackpad**: travel accumulates with clamping in `±2.5 × itemHeight` per event. The first event of a gesture initializes `wheelScrollPos` from the current offset and records the start index. Each event previews the clamped offset with an immediate `scrollTo({ animated: false })`, commits the enabled option at the rounded offset when it changes, and restarts the 100ms settle timer (`WHEEL_PICKER_WHEEL_SETTLE_MS`). At settle, if the rounded position is still the start index and the accumulated gesture travel is at least the 4pt nudge threshold (`WHEEL_PICKER_WHEEL_NUDGE_THRESHOLD_PX`), the target is the next enabled detent in the gesture's direction (`findWheelPickerNextEnabledIndex`); otherwise it is the enabled option nearest the rounded position (`resolveWheelPickerEnabledIndex`). The target commits and the column animates to the snapped offset.

### Keyboard

A column's `Scroll` is a focus stop (`focusable`), captures `WHEEL_PICKER_CAPTURE_KEYS` = `["up", "down", "pageup", "pagedown", "home", "end"]`, and resolves targets with `resolveWheelPickerKeyTarget(key, options, activeIndex, visibleCount)`:

| Key | Target |
|---|---|
| `ArrowDown` / `ArrowUp` | Next / previous enabled option (stays at the edges) |
| `PageDown` / `PageUp` | `max(1, visibleCount − 1)` enabled steps down / up (default 4) |
| `Home` / `End` | First / last enabled option (`resolveWheelPickerEnabledIndex(options, 0 / length − 1)`) |

- Pressing an enabled option selects it and animates the column to it; disabled options and a disabled picker ignore presses. The picker root sets `disabled` and dims to 0.45 opacity (`WHEEL_PICKER_DISABLED_OPACITY`); its columns become non-scrollable and every option is disabled.
- IME composition (`isComposing`) is ignored. Keys other than the table pass through untouched.

## Motion and scopes

- Selected transitions of the column scroll animate via NSH `Scroll.scrollTo({ animated: true })`; ambient `ToneThemeScope motion="reduced"` or `"instant"` (or platform reduced motion) makes programmatic scrolls jump immediately instead.
- Row depth scale (`1 / 0.94 / 0.88`) is applied only in full motion; reduced and instant scopes keep every row at scale 1 while keeping the opacity falloff (`1 / 0.58 / 0.45`). `resolveWheelPickerRowVisual(distance, disabled, scaleMotion)` is the pure helper.
- Option rows apply a micro colour/opacity/transform transition (`toneTransition` for `opacity, transform, color`, `TONE_DURATIONS.micro` fallback 110ms).

## Layout and look

- **Root**: `position: relative`, full width, `minWidth: 0`, `overflow: hidden`, `borderRadius` from the `xl` look radius, card surface by default or transparent when `surface="transparent"`, disabled opacity 0.45; user `style` merges last. Focused columns show the Tone focus ring through `focusVisibleStyle`.
- **Header row** (only when any column has a non-empty `label`): row, centered, 8pt horizontal / 6pt vertical padding, bottom 1pt subtle hairline. Each label cell is centered; columns without a fixed width share the row equally. Labels are 13pt/500 muted, single-line.
- **Body**: height `itemHeight × visibleCount` (44 × visibleCount by default; `visibleCount` is 3, 5 or 7, default 5), 8pt horizontal padding (`WHEEL_PICKER_INSET`).
- **Selection band**: absolute, left/right inset 8pt, height `itemHeight`, top `(bodyHeight − itemHeight) / 2` (rounded), concentric radius, 1pt border (`tone-border`), selected fill (`tone-bg-selected`), `pointerEvents: "none"`, hidden from accessibility.
- **Columns container**: row, stretch, `gap: 4` (`WHEEL_PICKER_COLUMN_GAP`), full width/height, `zIndex: 1`, masked with `linear-gradient(to bottom, transparent 0%, black 28%, black 72%, transparent 100%)` (`WHEEL_PICKER_MASK`).
- **Option rows**: full width, `itemHeight` tall, centered with 8pt horizontal padding; opacity and scale from `rowVisual(distance, disabled)`; option text is selected ink at 15pt/500 or secondary at 14pt/400, centered, single line, tabular numerals.
- **Reduced motion colours**: all colours come from Tone theme tokens, so a dark scheme switch updates header, root surface, band, option text and disabled states live.

## ToneWheelPickerSheet

`ToneWheelPickerSheet` wraps `ToneWheelPicker` in `ToneSheet` on the bottom edge with `showClose={false}`, `closeOnEscape`, `closeOnBackdropPress` and `closeOnSwipe={false}`. It replaces ToneSheet's default title bar with a custom Cancel / optional title / Done header and owns a draft value:

- The header has Cancel (left), an optional centered `title` (rendered only when provided) and Done (right). Defaults are localized: `zh` → 取消 / 确定, otherwise Cancel / Done; `cancelLabel` and `confirmLabel` override them. Cancel calls `onClose`; Done resolves the draft against the current `columns` with `resolveWheelPickerValues`, calls `onConfirm(values)` and then `onClose`.
- The inner picker is controlled by the draft signal and always uses `surface="transparent"`. Its changes update the draft and forward to `onChange(values, columnIndex)`; `onConfirm` only runs on Done.
- The draft resets to `resolveWheelPickerValues(columns, value ?? defaultValue)` whenever `open` transitions from false to true; edits are discarded by Cancel, Escape or a backdrop press (which reports closed through `ToneSheet`'s `onOpenChange`). `value` changes while open do not reset the draft.
- The sheet's accessible name is `title`, else `accessibilityLabel`, else the localized picker name. `contained` is accepted for Tone parity (NSH sheets are always modal); `haptic` and `sound` are accepted and have no effect. The inner picker receives `${testID}-picker`.

## API — ToneWheelPicker

| Prop | Type | Default | Description |
|---|---|---|---|
| `columns` | `ReadonlyArray<ToneWheelPickerColumn>` | — | Column definitions (reactive), each `{ id, label?, options, width? }` |
| `value` | `ReadonlyArray<string>` | — | Controlled selected value per column |
| `defaultValue` | `ReadonlyArray<string>` | — | Initial selected value per column when uncontrolled |
| `onChange` | `(values: string[], changedColumnIndex: number) => void` | — | Fired with the full resolved value array and the changed column |
| `itemHeight` | `number` | `44` | Row height in points; also the scroll-snap interval |
| `visibleCount` | `3 \| 5 \| 7` | `5` | Odd number of visible rows; body height `itemHeight × visibleCount` |
| `disabled` | `boolean` | `false` | Dims to 0.45 opacity, disables scrolling and every option |
| `surface` | `"card" \| "transparent"` | `"card"` | Root background: card surface or none |
| `haptic` | `boolean` | `true` (upstream) | Accepted for parity; NSH has no haptic engine |
| `sound` | `boolean` | `false` | Accepted for parity; NSH has no sound-feedback engine |
| `locale` | `string \| null` | app locale | Locale for built-in accessible labels (`Wheel picker` / `滚轮选择器`) |
| `accessibilityLabel` | `string \| null` | localized label | NSH extension: overrides the root group's accessible name |
| `className` / `class` | `string` | — | Extra classes on the root view |
| `style` | `ViewStyle` | — | Extra style merged over the root look |
| `testID` | `string` | — | Root id; see testID table |

`ToneWheelPickerOption`: `{ value: string; label: string; disabled?: boolean }`.
`ToneWheelPickerColumn`: `{ id: string; label?: string; options: ReadonlyArray<ToneWheelPickerOption>; width?: number; widthClassName?: string }`.

## API — ToneWheelPickerSheet

`ToneWheelPickerSheetProps` extends `Omit<ToneWheelPickerProps, "onChange">` and adds:

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` | `boolean` | — | Controlled sheet visibility |
| `onClose` | `() => void` | — | Dismiss request (Cancel, Done after confirm, Escape, backdrop, swipe) |
| `title` | `string` | — | Optional centered title between Cancel and Done |
| `cancelLabel` | `string` | localized Cancel / 取消 | Cancel button label |
| `confirmLabel` | `string` | localized Done / 确定 | Done button label |
| `onChange` | `(values: string[], changedColumnIndex: number) => void` | — | Draft value changes before Done |
| `onConfirm` | `(values: string[]) => void` | — | Done pressed with the resolved draft values |
| `contained` | `boolean` | — | Accepted for Tone parity; NSH sheets are modal |
| `testID` | `string` | — | Sheet root id; inner picker is `${testID}-picker` |

Aliases: `WheelPicker`, `WheelPickerSheet` (`ToneWheelPicker` is also the default export); types `WheelPickerProps`, `WheelPickerSheetProps`, `WheelPickerOption`, `WheelPickerColumn`, `WheelPickerSurface`, `WheelPickerVisibleCount`.

## testID

| Location | Value |
|---|---|
| Picker root | `testID` |
| Header row (when a column has a label) | `${testID}-header` |
| Header label for a column | `${testID}-header-${column.id}` |
| Body (holds band + columns) | `${testID}-body` |
| Selection band (a11y hidden) | `${testID}-band` |
| Columns row (masked) | `${testID}-columns` |
| Column `Scroll` (listbox) | `${testID}-col-${column.id}` |
| Column content (`onWheel` owner) | `${testID}-col-${column.id}-content` |
| Top / bottom spacer rows (a11y hidden) | `${testID}-col-${column.id}-pad-start` / `-pad-end` |
| Option row (role option) | `${testID}-col-${column.id}-opt-${index}` |
| Option label text | `${testID}-col-${column.id}-opt-${index}-text` |
| Sheet root (ToneSheet) | `${testID}` (content `${testID}-content`) |
| Sheet header / cancel / title / confirm | `${testID}-sheet-header`, `${testID}-cancel`, `${testID}-sheet-title`, `${testID}-confirm` |
| Sheet inner picker | `${testID}-picker` (its columns/options follow the picker pattern, e.g. `${testID}-picker-col-${column.id}-opt-${index}`) |

## Look exports and pure helpers

`packages/tone/src/looks/wheel-picker.ts`:

- **Constants**: `WHEEL_PICKER_ITEM_HEIGHT` (44), `WHEEL_PICKER_VISIBLE_COUNT` (5), `WHEEL_PICKER_DRAG_THRESHOLD_PX` (4), `WHEEL_PICKER_WHEEL_SETTLE_MS` (100), `WHEEL_PICKER_WHEEL_NUDGE_THRESHOLD_PX` (4), `WHEEL_PICKER_TOUCH_SETTLE_MS` (120), `WHEEL_PICKER_MASK`, `WHEEL_PICKER_INSET` (8), `WHEEL_PICKER_COLUMN_GAP` (4), `WHEEL_PICKER_HEADER_PADDING_X` (8), `WHEEL_PICKER_HEADER_PADDING_Y` (6), `WHEEL_PICKER_DISABLED_OPACITY` (0.45), `WHEEL_PICKER_ROW_OPACITY` (`{ selected: 1, adjacent: 0.58, far: 0.45, disabled: 0.45 }`), `WHEEL_PICKER_ROW_SCALE` (`{ selected: 1, adjacent: 0.94, far: 0.88 }`), `WHEEL_PICKER_CAPTURE_KEYS` (`["up", "down", "pageup", "pagedown", "home", "end"]`).
- **Pure helpers**: `resolveWheelPickerItemHeight`, `resolveWheelPickerVisibleCount`, `resolveWheelPickerSurface`, `resolveWheelPickerLabel`, `resolveWheelPickerCancelLabel`, `resolveWheelPickerConfirmLabel`, `resolveWheelPickerValues`, `resolveWheelPickerActiveIndex`, `resolveWheelPickerEnabledIndex`, `findWheelPickerNextEnabledIndex`, `stepWheelPickerEnabledIndex`, `resolveWheelPickerWheelRawDelta`, `isWheelPickerDiscreteWheel`, `resolveWheelPickerWheelSteps`, `resolveWheelPickerKeyTarget`, `resolveWheelPickerRowVisual`.
- **Types**: `ToneWheelPickerOption`, `ToneWheelPickerColumn`, `ToneWheelPickerSurface`, `ToneWheelPickerVisibleCount`, `WheelPickerRowVisual`, `WheelPickerLookOptions`.
- `wheelPickerLook(options?)` returns `axis`, `metrics`, `surface`, `isDisabled`, `rowVisual(distance, disabled?)`, `rootStyle`, `headerStyle`, `columnCellStyle(width?)`, `headerLabelStyle`, `bodyStyle(containerHeight)`, `bandStyle(containerHeight, itemHeight)`, `columnsStyle`, `columnStyle(height, width?)`, `contentStyle`, `spacerStyle(height)`, `optionStyle(itemHeight, visual)`, `optionTextStyle(selected)`, `sheetHeaderStyle`, `sheetTitleStyle`, `sheetActionStyle()`, `sheetActionTextStyle(done)`, `focusVisibleStyle`.

## Measurements

- `tests/components/wheel-picker.test.tsx` 4/4 passing headless and 4/4 on the web target (mouse wheel input is headless/Windows/Android-only in NSH tests; the web run skips those branches after confirming the unsupported error and still passes layout, press, keyboard, reduced/instant and sheet checks):
  1. Pure helpers: every constant, item height/visible count/surface/label fallbacks, value resolution (valid enabled, disabled/unknown fallback, all-disabled, empty options), active/enabled index (`+offset` before `−offset`, edges, all disabled), next/step enabled navigation, wheel raw delta, discrete detection (lines always; points 100/120/240/80/90/100.5/20), wheel steps, key targets (arrows, page keys, Home/End skipping disabled, unknown key, empty), row visual depth/disabled/scale-off.
  2. Render/layout: 340pt root, 220pt body, 8pt inset selection band height 44 at `(220 − 44) / 2`, 160pt columns with 4pt gap; card surface, hairline band; row opacities 1 / 0.58 / 0.45 including disabled; group/listbox/option accessibility and selected/disabled states; selected ink 15pt/500 vs secondary 14pt/400; adjacent option press commits once, glides the selected row under the band, updates depth and text; external controlled update glides both columns without `onChange`; invalid/disabled external values resolve to first enabled; disabled root dims to 0.45, rejects presses (`ERR_NSH_TEST_DISABLED`) and reports disabled options; re-enabled slot press logs column index 1; dark scheme updates surface and selected ink.
  3. Wheel and keyboard: 120pt discrete notch `w0→w1`, next notch skips disabled `w2` to `w3`, −120 back to `w1`, 240pt two-step to `w4`, 40pt continuous nudge to `w5`, 2pt sub-threshold settles unchanged, −120 ×2 / +40 continuous back and forward; eight Tab stops focus the keyboard column after the fixture's day/slot/wheel columns and basic buttons; ArrowDown `a0→a1`, skips disabled `d2` to `a3`, ArrowUp back, PageDown with 3 visible steps two enabled detents `a1→a4`, PageUp back to `a1`, End `a6`, Home `a0` — every step aligned under the band with the expected change log.
  4. Reduced/instant/sheet: transparent surface without background, opacity falloff kept, reduced presses jump to the selected row; instant press jumps immediately; sheet opens with Chinese 取消/确定 labels, `Pick a time` title, localized `滚轮选择器` accessible group, transparent inner picker; draft option presses select without changing confirmed values; Cancel closes and discards; reopening resets the draft to `today/14:00`; Done confirms the resolved draft (`tomorrow/12:00`) and closes; Escape closes through the cancel path.
- Captures: `docs/screenshots/wheel-picker/{light,dark}.png` 760×565 (web target; trimmed 695×514 content + 24pt margins, visually checked in both schemes). Gallery card **Wheel Picker 滚轮选择器** added; gallery light/dark recaptured at 1100×21549 (previous 21379) and `App.test.tsx` gained a demo test (option presses update both columns, Reset, sheet draft does not affect the status, Cancel discards, reopen resets, Done confirms `Tomorrow · 16:30`).
- look-guard 3/3, audit 464 files 0 MUST/SHOULD, full `node scripts/run-tests.ts` 19/19, strict gate PASS (127/222).

## Differences from Tone

- **Custom pointer-drag / inertia engine → NSH native `Scroll`**: Tone implements pointer capture, drag thresholds, velocity fling inertia and item settle in React with `scrollTop` writes. The NSH version uses native `Scroll` snapping at `itemHeight` with spacers so touch/trackpad flings and snapping are native; a 120ms quiet timer snaps to the nearest enabled detent and skips disabled options. `WHEEL_PICKER_DRAG_THRESHOLD_PX` is exported for parity, but dragging is owned by NSH.
- **Wheel emulation sits on the content view**: Tone listens for wheel events on the scroll container. NSH `onWheel` is a host view prop and a listener inside `Scroll` takes the wheel before native scrolling; the adaptation attaches `onWheel` to the column's content view and drives `ScrollRef.scrollTo` from the same discrete/continuous model. In the real browser target mouse-wheel test input is not available, so wheel branches are verified headless; web tests cover the rest.
- **No haptic or sound engine**: Tone calls `navigator.vibrate` / Web Audio and handles `haptic` / `sound`; NSH has no equivalent in this component. Both props remain accepted for source compatibility and do nothing.
- **Far-row opacity floor**: Tone's far rows use 0.34 opacity. NSH's audit enforces the 45% contrast floor (TONE-022), so far rows and disabled rows both use 0.45 (`WHEEL_PICKER_ROW_OPACITY.far = 0.45`); adjacent 0.58 and the scale steps 0.94 / 0.88 match Tone.
- **Reduced motion**: scaling is dropped under reduced and instant scopes (all rows scale 1); opacity falloff is kept. Programmatic scrolls jump in reduced/instant instead of animating.
- **`widthClassName` / Tailwind**: accepted for parity but ignored; the NSH look uses flex sizing plus the optional numeric `width` column extension.
- **Sheet implementation**: Tone composes a motion bottom sheet with full haptic/sound hooks and a draft reset keyed on `[open, columns, value, defaultValue]`. NSH wraps `ToneSheet` (modal, Escape/backdrop, no swipe), resets the draft only when `open` transitions false→true, uses `onOpenChange(false)` for Escape/backdrop, and implements the custom Cancel/title/Done header with Views (36pt tall actions with 4pt hit slop). `contained` is accepted but NSH sheets are always modal.
- **Tokens and look**: Tone's Tailwind classes (`rounded-[var(--tone-radius-xl)]`, `bg-selected`, text sizes) are expressed through Tone's look axis and theme tokens; header labels are 13pt/500, option text 15pt/500 selected / 14pt/400 otherwise, matching the surface scale. The column gradient mask (`WHEEL_PICKER_MASK`) is applied on the columns wrapper as in Tone's wheel mask.
- **Accessibility additions**: group/listbox/option roles and selected/disabled states, localized picker name and sheet labels, a11y-hidden spacers/band, and the `accessibilityLabel` extension on the picker root. Tone only labels options and the wheel group.
