---
title: Split Pane
description: "ToneSplitPane — Tone UI's resizable 2/3-pane workbench splitter on NSH `View`, `Text` and `PanResponder` (catalog \"Split Pane\" 可拖拽分栏, registry item `navigation`): a `radii.xl` 22pt continuous-corner frame (1pt `tone-border`, `surface` fill, clipped) holding two or three panes sized by ratio (default 0.42, or 0.24 with a third pane; third default 0.26) with per-pane minimum sizes (150 / 150 / 160pt), 1pt `tone-border` hairline dividers with 12pt hit slop, 14×28 / 28×14pt paper grab pills with two grip bars, drag (`PanResponder`) and double-press reset, arrow ±2% / Home / End keyboard stepping on a focusable `role=\"adjustable\"` divider, optional collapsible edges (true / first / second / both) with 20×20pt collapse buttons and a floating paper restore pill, horizontal / vertical direction, automatic vertical stacking below `stackBelow` (600pt) measured by `onLayout`, controlled or uncontrolled ratio / third ratio / collapsed pane, zh / en copy and dark tokens."
order: 168
group: core
---

# Split Pane

`ToneSplitPane` is Tone's **resizable 2/3-pane workbench splitter** (catalog "Split Pane" 可拖拽分栏, registry item `navigation`, Tone `patterns.tsx`): panes share a frame and are resized proportionally by dragging the hairline dividers, by keyboard on a focusable divider, or by collapsing an edge. `looks/split-pane.ts` holds the constants, clamps, label copy, width resolver, keyboard steps and `splitPaneLook`; `ui/split-pane.tsx` composes `View`, `Text`, `PanResponder` and signals. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root frame (`testID`) | `View` (`flexDirection: row` horizontal or `column` vertical, clipped (`overflow: hidden`), `radii.xl` 22pt continuous corners, 1pt `tone-border`, `tone-bg-surface` fill; extra `style` merged last). `onLayout` records container width / height; when `direction === "horizontal"` and width < `stackBelow` (default 600), the effective direction becomes vertical |
| Pane (`-first`, `-second`, `-third`) | `View` with flexBasis percentages (horizontal: `width: N%`; vertical: `height: N%`), `flexGrow: 0`, `flexShrink: 0`, `overflow: hidden`, per-pane minimum size from `minFirstPx` / `minSecondPx` / `minThirdPx` (150 / 150 / 160), `minWidth` / `minHeight: 0`; extra `firstStyle` / `secondStyle` / `thirdStyle` merged |
| Divider (`-divider`, `-divider-secondary`) | `View` 1pt wide (horizontal) or 1pt tall (vertical), `tone-border` fill, `alignSelf: stretch`, `flexShrink: 0`, `zIndex: 10`, `position: relative`, `overflow: visible`, focusable `role="adjustable"`, `accessibilityLabel` (`Resize split pane` / `调整分栏宽度`), `accessibilityValue { min: 0, max: 100, now, text: "N%" }` (primary = first ratio, secondary = third ratio), `focusVisibleStyle` focus ring, `cursor` matches NSH resize (horizontal `col-resize`, vertical `row-resize`), no hover recolor; `hitSlop` 5.5pt each side widens the 1pt line to the 12pt hit area (`SPLIT_PANE_DIVIDER_HIT`). `onPress` double-click (`clickCount >= 2`) resets the ratio to `defaultRatio ?? (hasThird ? 0.24 : 0.42)` / `defaultThirdRatio` (0.26) and clears `collapsed`; `PanResponder` handles drag (`panActivation` activeOffsetX/Y 1pt) |
| Handle (`-divider-handle`, `-divider-handle-secondary`) | Centred paper pill over the divider: 14×28pt horizontal (28×14pt vertical), `radii.pill` (9999), 1pt `tone-border`, `tone-bg-surface` fill, `shadowXs`, no hover recolor; two 1.5×6pt (horizontal) / 6×1.5pt (vertical) grip bars 2pt apart (`borderRadius: 999`) in `tone-ink-muted`; `accessible={false}` |
| Collapse buttons (`-collapse-first`, `-collapse-trailing`) | When `collapsible` allows: a `pointerEvents: "box-none"` column anchored `top: 8` / `left: 50%` (marginLeft −10) on the primary divider (`zIndex: 20`), holding 20×20pt paper buttons (`radii.sm`, 1pt `tone-border`, `surface` fill, `shadowXs`, hover `hover` fill + `tone-border-hover`, `role="button"`), each with a 5×5pt rotated square-outline caret (1.25pt, `muted`) instead of an icon. `-collapse-first` on the primary divider toggles `"first"` (`accessibilityLabel` `Collapse first pane` / `Restore first pane` / `折叠左侧面板` / `展开左侧面板`); `-collapse-trailing` sits on the primary divider for two panes and on the secondary divider for three panes, toggling `"second"` or `"third"` (labels `Collapse trailing pane` / `Restore trailing pane`) |
| Restore pill (`-restore-anchor`, `-restore`, `-restore-label`) | When `collapsed !== null`: a floating paper pill (height 28pt, 12pt horizontal padding, 6pt gap, `radii.pill`, 1pt `tone-border`, `surface` fill, hover `hover` fill, `shadowSm`) anchored 12pt from the matching corner (horizontal) or top/bottom edge (vertical) of the frame (`zIndex: 30`, `pointerEvents: "box-none"` anchor), `role="button"`; label = `firstLabel` / `secondLabel` / `thirdLabel` override or localized `Show left pane` / `Show right pane` / `Show inspector` (`展开左侧栏` / `展开右侧栏` zh); pressing restores `collapsed` to `null` |

## Logic and behaviour

- **Constants**: `SPLIT_PANE_DEFAULT_RATIO = 0.42`, `SPLIT_PANE_DEFAULT_RATIO_THREE = 0.24`, `SPLIT_PANE_DEFAULT_THIRD_RATIO = 0.26`, `SPLIT_PANE_STACK_BELOW = 600`, `SPLIT_PANE_MIN_RATIO = 0.1`, `SPLIT_PANE_MAX_RATIO = 0.9`, `SPLIT_PANE_MAX_RATIO_WITH_THIRD_BASE = 0.85`, `SPLIT_PANE_MIN_THIRD_RATIO = 0.12`, `SPLIT_PANE_MAX_THIRD_RATIO = 0.45`, `SPLIT_PANE_MIN_THIRD_MAX = 0.15`, `SPLIT_PANE_MAX_THIRD_BASE = 0.85`, `SPLIT_PANE_MIN_FIRST_PX = 150`, `SPLIT_PANE_MIN_SECOND_PX = 150`, `SPLIT_PANE_MIN_THIRD_PX = 160`, `SPLIT_PANE_KEY_STEP = 0.02`, `SPLIT_PANE_DIVIDER_WIDTH = 1`, `SPLIT_PANE_DIVIDER_HIT = 12`, `SPLIT_PANE_HANDLE_WIDTH = 14`, `SPLIT_PANE_HANDLE_HEIGHT = 28`, `SPLIT_PANE_GRIP_BAR_WIDTH = 1.5`, `SPLIT_PANE_GRIP_BAR_HEIGHT = 6`, `SPLIT_PANE_GRIP_GAP = 2`, `SPLIT_PANE_COLLAPSE_BUTTON_SIZE = 20`, `SPLIT_PANE_COLLAPSE_BUTTON_OFFSET = 8`, `SPLIT_PANE_RESTORE_HEIGHT = 28`, `SPLIT_PANE_RESTORE_PAD_X = 12`, `SPLIT_PANE_RESTORE_OFFSET = 12`, `SPLIT_PANE_PILL_RADIUS = 9999`.
- **Ratios**: the first pane ratio defaults to `resolveSplitPaneDefaultRatio(defaultRatio, hasThird)` (0.42 for two panes, 0.24 for three); the third ratio defaults to `defaultThirdRatio` (0.26). `splitPaneMaxFirstRatio(thirdRatio, hasThird)` is `0.9` (two panes) or `max(0.2, 0.85 − thirdRatio)`; `splitPaneMaxThirdRatio(firstRatio)` is `max(0.15, 0.85 − firstRatio)`. `clampSplitPaneRatio(value, { hasThird, thirdRatio })` clamps to `0.1 .. maxFirst`; `clampSplitPaneThirdRatio(value, firstRatio)` clamps to `0.12 .. maxThird`. `resolveSplitPaneWidths({ ratio, thirdRatio, hasThird, collapsed })` yields percentage strings for the visible panes (plus numeric `firstPct` / `secondPct` / `thirdPct`) (`collapsed: "first"` → 0 / rest, `"second"` with two panes → 100% first, `"third"` → 0 for third); `formatSplitPanePct(value)` gives `"N%"` rounded to 0.1.
- **Drag**: `PanResponder` grant records the starting ratio; move computes `start + translation / containerSize` (x horizontal, y vertical) and commits through the same `setRatio` / `setThirdRatio` (controlled `ratio` / `onRatioChange`, or internal signal). Release / terminate clears the drag. Press on the divider without drag still works through `onPress`.
- **Keyboard**: focused dividers handle arrows via `splitPaneStepForKey` (horizontal: ArrowLeft −0.02 / ArrowRight +0.02; vertical: ArrowUp / ArrowDown) and `Home` / `End` (0.1 / max); `splitPaneThirdStepForKey` steps the third ratio when the secondary divider has focus; other keys ignored.
- **Collapse**: `canCollapseSplitPaneFirst(collapsible)` is true for `true` / `"first"` / `"both"`; `canCollapseSplitPaneTrailing(collapsible, hasThird, which)` is true for `"both"` always, for `"second"` when collapsing the trailing pane (the second in a 2-pane split, the third in a 3-pane split), and for `true` only on the secondary (third-pane) divider. Collapsed panes are removed from layout (not rendered) along with the divider that would sit next to them (collapsing `"second"` in a 2-pane split removes it and the primary divider; collapsing `"first"` removes the primary divider); the restore pill floats over the frame corner.
- **Controlled / uncontrolled**: `ratio` / `thirdRatio` / `collapsed` are controlled when defined, else internal signals seeded from `default*`; `onRatioChange` / `onThirdRatioChange` / `onCollapsedChange` fire on every change. `storageKey` is accepted for Tone parity but not persisted (NSH has no `localStorage`). A controlled `collapsed` can drive show/hide from outside: `showCollapseButtons={false}` hides the collapse arrows, `showRestore={false}` hides the restore pill, `showHandle={false}` hides the grip (dividers stay draggable), and `showHandleOnHover` reveals the grip only while its divider is hovered, focused or dragged; defaults preserve the original behavior.
- **Stacking**: a horizontal split narrower than `stackBelow` stacks vertically (`resolveSplitPaneDirection(direction, containerWidth, stackBelow)`).
- **Copy**: `resolveSplitPaneLabels(locale?)` gives divider / collapse / restore strings (en: "Resize split pane", "Collapse first pane" / "Restore first pane", "Collapse trailing pane" / "Restore trailing pane", "Show left pane" / "Show right pane" / "Show inspector"; zh: `调整分栏宽度`, `折叠左侧面板` / `展开左侧面板`, `折叠右侧面板` / `展开右侧面板`, `展开左侧栏` / `展开右侧栏`).

## Accessibility

- Each divider is a focusable `role="adjustable"` slider named by its localized label with `accessibilityValue { min: 0, max: 100, now, text }` and keyboard stepping; collapse and restore controls are `role="button"` with localized labels (`firstLabel` / `secondLabel` / `thirdLabel` override the restore pill name).
- NSH deviations: `storageKey` is accepted for API parity but ratios are not persisted (no `localStorage` in NSH); the glass restore pill is an opaque paper pill (no backdrop blur); the grip and caret glyphs are drawn with `View` borders (bundled icon subset has no grip glyph); no haptic feedback.
- Panes are plain containers; the drag handle is decorative. NSH deviation: Tone's `react-resizable-panels` provides pointer capture and `ResizeObserver`; NSH uses `PanResponder` and `onLayout`.

## API — `ToneSplitPane`

| Prop | Type | Notes |
|---|---|---|
| `first` / `second` | `JSX.Element \| JSX.Element[] \| string` | Leading and main pane content |
| `third` | `JSX.Element \| JSX.Element[] \| string` | Optional third pane (3-pane workbench) |
| `direction` | `"horizontal" \| "vertical" = "horizontal"` | Split orientation |
| `stackBelow` | `number = 600` | Stack vertically below this container width (horizontal splits) |
| `defaultRatio` | `number` | Initial first ratio (0.42, or 0.24 with a third pane) |
| `ratio` | `number` | Controlled first ratio (`0.1..0.9`) |
| `onRatioChange` | `(ratio: number) => void` | Fires on drag / key / reset |
| `defaultThirdRatio` | `number = 0.26` | Initial third-pane ratio |
| `thirdRatio` | `number` | Controlled third ratio (`0.12..0.45`) |
| `onThirdRatioChange` | `(ratio: number) => void` | Fires when the secondary divider changes it |
| `storageKey` | `string` | Accepted for parity (NSH does not persist ratios) |
| `minFirstPx` / `minSecondPx` / `minThirdPx` | `number = 150 / 150 / 160` | Pane minimum sizes |
| `collapsible` | `boolean \| "first" \| "second" \| "both" = false` | Which panes may collapse (`true` = first + third-in-3-pane / trailing on the secondary divider; `"second"` collapses the trailing pane) |
| `collapsed` | `"first" \| "second" \| "third" \| null` | Controlled collapsed pane |
| `onCollapsedChange` | `(collapsed: ToneSplitPaneCollapsed) => void` | Fires on collapse / restore |
| `firstLabel` / `secondLabel` / `thirdLabel` | `string` | Restore pill labels |
| `showCollapseButtons` | `boolean = true` | Render the collapse arrow buttons on the dividers when `collapsible` allows |
| `showRestore` | `boolean = true` | Render the floating restore pill while a pane is collapsed |
| `showHandle` | `boolean = true` | Render the divider grip handles; dividers still drag / step without them |
| `showHandleOnHover` | `boolean = false` | Show each grip handle only while its divider is hovered, focused or dragged |
| `locale` | `Live<string \| undefined>` | Copy locale (`zh*` Chinese); falls back to NSH `locale()` |
| `class` / `className` | `string` | Extra classes on the root |
| `style` | `Live<ViewStyle \| undefined>` | Extra style over the root frame |
| `firstStyle` / `secondStyle` / `thirdStyle` | `Live<ViewStyle \| undefined>` | Per-pane extra styles |
| `testID` | `string` | Root id; suffixes below |

### testID suffixes

- `-first`, `-second`, `-third`, `-divider`, `-divider-secondary`, `-divider-handle`, `-divider-handle-secondary`, `-collapse-first`, `-collapse-trailing`, `-restore-anchor`, `-restore`, `-restore-label`. (No `-divider-hit` view: the hit area is `hitSlop` on the 1pt divider.)

## Look exports and pure helpers

`packages/tone/src/looks/split-pane.ts`:

- Types: `ToneSplitPaneCollapsed`, `ToneSplitPaneDirection`, `ToneSplitPaneCollapsible`, `SplitPaneLookOptions`, `ToneSplitPaneLabels`, `SplitPaneWidths`.
- Constants: `SPLIT_PANE_*` (above).
- Functions: `resolveSplitPaneLabels(locale?)`, `resolveSplitPaneRestoreLabel(collapsed, labels, names)`, `splitPaneMaxFirstRatio(thirdRatio, hasThird)`, `splitPaneMaxThirdRatio(firstRatio)`, `clampSplitPaneRatio(value, options)`, `clampSplitPaneThirdRatio(value, firstRatio)`, `resolveSplitPaneDefaultRatio(defaultRatio?, hasThird?)`, `formatSplitPanePct(value)`, `resolveSplitPaneWidths(params)`, `splitPaneStepForKey(key, direction, currentRatio, { hasThird?, thirdRatio?, step? })`, `splitPaneThirdStepForKey(key, direction, thirdRatio, firstRatio, step?)`, `canCollapseSplitPaneFirst(collapsible)`, `canCollapseSplitPaneTrailing(collapsible, hasThird?, which?)`, `resolveSplitPaneDirection(direction, containerWidth, stackBelow)`, `splitPaneIsHorizontal(direction)`, `splitPaneLook(options)`.
- Look members: `axis`, `rootStyle`, `paneStyle(size, minPx, extra?)`, `dividerStyle`, `dividerHitSlop`, `dividerHoverStyle`, `dividerFocusVisibleStyle`, `handleStyle`, `handleHoverStyle`, `gripBarStyle`, `collapseButtonAtStyle`, `collapseButtonStyle`, `collapseButtonHoverStyle`, `collapseButtonFocusVisibleStyle`, `collapseCaretStyle`, `caretRotation(side)`, `restoreAnchorStyle(collapsed)`, `restoreButtonStyle`, `restoreButtonHoverStyle`, `restoreButtonFocusVisibleStyle`, `restoreTextStyle`.
- `packages/tone/src/ui/split-pane.tsx` additionally exports `ToneSplitPane`, `ToneSplitPaneProps`, aliases `SplitPane` / `SplitPaneProps` / `SplitPaneCollapsed` and the default export, and re-exports the constants, helpers and types above.

## Verification

- Component tests `tests/components/split-pane.test.tsx` (5 NSH tests): foundation (constants, clamps, labels, widths, keyboard steps, look styles); light rendering (two/three panes, dividers, handles, accessibility, collapse buttons); drag, double-press reset and keyboard stepping; collapse / restore, vertical / narrow stacking and controlled props; zh locale copy and dark tokens.
- Screenshots: `docs/screenshots/split-pane/light.png`, `dark.png` (800×540); full gallery `docs/screenshots/gallery/{light,dark}.png` (1100×45660).
- Demo: `gallery/src/demos/split-pane.tsx` ("Split pane": two-pane workbench with collapsible edges and ratio readout, three-pane workbench with third ratio; prefix `demo-spl-`), gallery card in `gallery/App.tsx`; focused test in `gallery/App.test.tsx`.
- Docs: `docs-site/src/content/api/split-pane.{zh,en}.md`.
