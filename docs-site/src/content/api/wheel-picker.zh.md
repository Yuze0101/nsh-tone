---
title: 滚轮选择器
description: ToneWheelPicker / ToneWheelPickerSheet —— Tone UI 的 iOS 风格滚动吸附滚轮选择器及其底部弹层的 NSH 适配：每列是原生 `Scroll`，按 `itemHeight` 吸附并设置 `snapToAlignment="start"`，上下用占位行使选项对齐同心圆角中心选择带；行透明度/缩放随与选中项的刻度距离递减（1 / 0.58 / 0.45 透明度、1 / 0.94 / 0.88 缩放；禁用 0.45）；触摸滚动 120ms 后吸附到最近可用选项；内容 View 的 `onWheel` 负责模拟 Tone 的离散滚轮档与连续触控板模型（100ms 落定、4pt 微推阈值、跳过禁用项）；聚焦列消费 ArrowUp/Down、PageUp/PageDown 与 Home/End；`ToneWheelPickerSheet` 以底部 `ToneSheet` 包裹选择器，带草稿值、打开时重置、取消与确定。
order: 116
group: core
---

# 滚轮选择器

`ToneWheelPicker` 是基于 NSH `Scroll` 的 iOS 风格单列/多列滚轮选择器；`ToneWheelPickerSheet` 把它放进底部 `ToneSheet` 并提供草稿值。列定义为带 `id`、可选标签与有序选项（`value`、`label`、可选 `disabled`）的键控对象；值是按列索引排列的选中选项值数组。组件让选中项居中落在同心圆角选择带下，按与选中项的距离缩放、淡化行，在所有输入路径上跳过禁用项，并让原生触摸滚动最终停靠到最近的可用刻度。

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

## 数据模型与取值解析

- **列**：`{ id, label?, options, width? }`；`widthClassName` 为兼容 Tone API 而接受但忽略。`width`（NSH 扩展）为正有限数值（pt）；未设置时各列等分宽度。
- **选中值**：`value`（受控）或 `defaultValue`（非受控初始值）是按列索引的数组。每列选中值由 `resolveWheelPickerValues(columns, rawValues)` 解析：候选值存在且对应未禁用选项则保留；否则取第一个可用选项；全部禁用时取第一个选项；无选项列为 `""`。
- **选中索引**：`resolveWheelPickerActiveIndex(options, selectedValue)` 为 `max(0, findIndex)`；未知值回退到索引 0。
- **可用项导航**：`resolveWheelPickerEnabledIndex(options, rawIdx)` 先夹取索引；若该索引禁用则先 `+offset` 再 `−offset` 查找（与 Tone 顺序一致），全部禁用返回 `−1`。`findWheelPickerNextEnabledIndex(options, fromIdx, direction)` 沿方向找下一个可用项，到边或没有可用项时原地不动；`stepWheelPickerEnabledIndex` 重复 `steps` 次。
- **变更派发**：每次提交变更调用 `onChange(nextValues, changedColumnIndex)`，传入完整解析后数组。非受控模式写入内部值；受控模式需父级更新 `value`。解析出的值未变化时不触发。

## 交互

### 触摸 / 原生滚动

- 每列是 NSH `Scroll`：`snapToInterval={itemHeight}`、`snapToAlignment="start"`、`scrollbar={false}`、`bounces={false}`、`scrollable={!disabled}`。内容上下各放置 `pad = floor(visibleCount / 2)` 个占位行，使滚动到 `index × itemHeight` 时该选项居中并落在选择带下。
- 列处于空闲模式时，`onScroll` 取四舍五入索引，提交该索引处最近的可用选项，并重启 120ms 触摸落定定时器（`WHEEL_PICKER_TOUCH_SETTLE_MS`）。定时器触发且没有新的滚动时，`settleNative` 对当前偏移取最近可用索引、提交，并在偏差超过 1pt 时以 `scrollTo({ animated: true })` 滚动到 `index × itemHeight`。`onScrollEnd` 立即执行落定；开始拖动会清除滚轮/触摸/编程滚动定时器并回到空闲。
- 编程滚动（点按选项、键盘、离散滚轮、外部值变化）会设置编程模式与目标索引；期间忽略回显的滚动与滚动结束事件，并用 520ms 兜底定时器防止 `onScrollEnd` 缺失。外部滚动动画期间用户开始拖动会取消编程模式。

### 鼠标滚轮 / 触控板

列内内容 `View`（`Scroll` 内部）通过 `onWheel` 接收滚轮事件；该监听器优先接管滚轮，NSH 不会再执行原生滚动，由处理函数驱动 `scrollRef.scrollTo`。

- **归一化**：`resolveWheelPickerWheelRawDelta(deltaMode, deltaY, itemHeight)` 将行模式的 delta 乘以 `itemHeight`，点模式原样返回。零值或非有限值忽略。
- **离散档位**：`isWheelPickerDiscreteWheel(deltaMode, rawDelta)` 对所有行模式事件为真；点模式则要求绝对值为 ≥ 80 的整数且能被 100 或 120 整除。档位步数由 `resolveWheelPickerWheelSteps` 计算：行模式 `max(1, round(|deltaY| / 3))`，点模式 `max(1, round(|rawDelta| / 100))`。正方向向下（`+1`）、负方向向上（`−1`），用 `stepWheelPickerEnabledIndex` 跳过禁用项；基准索引为动画未结束前的编程目标，否则为滚轮手势中当前四舍五入位置，否则为当前选中索引。目标提交并滚动过去（到边则回弹原位）。
- **连续触控板**：每次事件把行程累加并限制在 `±2.5 × itemHeight`。手势首个事件用当前偏移初始化 `wheelScrollPos` 并记录起始索引。每个事件以 `scrollTo({ animated: false })` 立即预览夹取后的偏移，四舍五入索引变化时提交对应可用选项，并重启 100ms 落定定时器（`WHEEL_PICKER_WHEEL_SETTLE_MS`）。落定时，若四舍五入位置仍是起始索引且累计手势行程达到 4pt 微推阈值（`WHEEL_PICKER_WHEEL_NUDGE_THRESHOLD_PX`），目标为手势方向上的下一个可用刻度（`findWheelPickerNextEnabledIndex`）；否则为四舍五入位置最近的可用选项（`resolveWheelPickerEnabledIndex`）。目标提交并以动画吸附到该索引偏移。

### 键盘

列的 `Scroll` 是焦点停靠点（`focusable`），捕获 `WHEEL_PICKER_CAPTURE_KEYS` = `["up", "down", "pageup", "pagedown", "home", "end"]`，并由 `resolveWheelPickerKeyTarget(key, options, activeIndex, visibleCount)` 计算目标：

| 按键 | 目标 |
|---|---|
| `ArrowDown` / `ArrowUp` | 下一个 / 上一个可用选项（到边保持） |
| `PageDown` / `PageUp` | 向下 / 向上 `max(1, visibleCount − 1)` 个可用步长（默认 4） |
| `Home` / `End` | 第一个 / 最后一个可用选项（`resolveWheelPickerEnabledIndex(options, 0 / length − 1)`） |

- 点击可用选项会选中它并动画滚动过去；禁用选项与整体禁用时忽略点击。根节点设置 `disabled` 并以 0.45 透明度变暗（`WHEEL_PICKER_DISABLED_OPACITY`）；各列不可滚动，所有选项禁用。
- 输入法组合期间（`isComposing`）忽略按键；表格之外的按键不处理、直接透传。

## 动效与作用域

- 列选中切换的滚动通过 NSH `Scroll.scrollTo({ animated: true })` 播放；环境 `ToneThemeScope motion="reduced"` / `"instant"`（或平台减弱动效）下，编程滚动立即跳转。
- 行深度缩放（`1 / 0.94 / 0.88`）仅在完整动效下生效；减弱与瞬时作用域所有行缩放为 1，但保留透明度递减（`1 / 0.58 / 0.45`）。纯函数为 `resolveWheelPickerRowVisual(distance, disabled, scaleMotion)`。
- 选项行带轻微的颜色/透明度/变换过渡（`opacity, transform, color`，时长 `TONE_DURATIONS.micro`，兜底 110ms）。

## 布局与外观

- **根**：`position: relative`、全宽、`minWidth: 0`、`overflow: hidden`、圆角取外观 `xl` 半径；默认卡片表面，`surface="transparent"` 时透明；禁用时透明度 0.45；用户 `style` 最后合并。聚焦列通过 `focusVisibleStyle` 显示 Tone 焦点环。
- **表头行**（仅当存在非空 `label` 的列）：横向居中排布，左右 8pt / 上下 6pt 内边距，底部 1pt 细微分割线。每个标签单元居中；未指定固定宽度的列等分宽度。标签为 13pt/500 弱化色，单行。
- **主体**：高度 `itemHeight × visibleCount`（默认 44 × visibleCount；`visibleCount` 为 3、5 或 7，默认 5），左右 8pt 内边距（`WHEEL_PICKER_INSET`）。
- **选择带**：绝对定位，左右内缩 8pt，高 `itemHeight`，top 为 `(bodyHeight − itemHeight) / 2`（取整），同心圆角半径，1pt 边框（`tone-border`），`selected` 填充（`tone-bg-selected`），`pointerEvents: "none"`，并从无障碍树隐藏。
- **列容器**：横向拉伸、`gap: 4`（`WHEEL_PICKER_COLUMN_GAP`）、铺满宽高、`zIndex: 1`，并使用 `linear-gradient(to bottom, transparent 0%, black 28%, black 72%, transparent 100%)`（`WHEEL_PICKER_MASK`）遮罩。
- **选项行**：全宽、高 `itemHeight`、居中、左右 8pt 内边距；透明度与缩放来自 `rowVisual(distance, disabled)`；选项文字在选中时为 ink、15pt/500，其余为 secondary、14pt/400，居中单行、等宽数字。
- **主题响应**：所有颜色来自 Tone 主题 token，深色方案切换会实时更新表头、根表面、选择带、选项文字与禁用状态。

## ToneWheelPickerSheet

`ToneWheelPickerSheet` 将 `ToneWheelPicker` 包进底部 `ToneSheet`（`showClose={false}`、`closeOnEscape`、`closeOnBackdropPress`、`closeOnSwipe={false}`），以自定义的 取消 / 可选标题 / 确定 头部替换 ToneSheet 默认标题栏，并维护草稿值：

- 头部依次为取消（左）、可选居中 `title`（仅传入时显示）、确定（右）。默认标签本地化：`zh` 为 取消 / 确定，其余为 Cancel / Done；`cancelLabel` 与 `confirmLabel` 可覆盖。取消调用 `onClose`；确定用当前 `columns` 通过 `resolveWheelPickerValues` 解析草稿，调用 `onConfirm(values)` 后调用 `onClose`。
- 内部选择器由草稿信号受控，始终使用 `surface="transparent"`。其变更更新草稿并转发 `onChange(values, columnIndex)`；`onConfirm` 只在确定时触发。
- 每当 `open` 由 false 变为 true，草稿重置为 `resolveWheelPickerValues(columns, value ?? defaultValue)`；取消、Escape 或点击遮罩丢弃编辑（通过 `ToneSheet` 的 `onOpenChange` 报告关闭）。打开期间外部更新 `value` 不会重置草稿。
- 弹层无障碍名称为 `title`，否则 `accessibilityLabel`，否则本地化的选择器名称。`contained` 为兼容 Tone API 而接受（NSH 弹层始终为模态）；`haptic` 与 `sound` 接受但无效果。内部选择器接收 `${testID}-picker`。

## API — ToneWheelPicker

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `columns` | `ReadonlyArray<ToneWheelPickerColumn>` | — | 列定义（响应式），每列为 `{ id, label?, options, width? }` |
| `value` | `ReadonlyArray<string>` | — | 按列索引的受控选中值 |
| `defaultValue` | `ReadonlyArray<string>` | — | 非受控时的初始选中值 |
| `onChange` | `(values: string[], changedColumnIndex: number) => void` | — | 传入完整解析值数组与发生变更的列索引 |
| `itemHeight` | `number` | `44` | 行高（pt），同时是滚动吸附间隔 |
| `visibleCount` | `3 \| 5 \| 7` | `5` | 可见奇数行数；主体高度为 `itemHeight × visibleCount` |
| `disabled` | `boolean` | `false` | 0.45 透明度变暗，禁用滚动与所有选项 |
| `surface` | `"card" \| "transparent"` | `"card"` | 根背景：卡片表面或透明 |
| `haptic` | `boolean` | 上游默认 `true` | 兼容保留；NSH 无触觉引擎 |
| `sound` | `boolean` | `false` | 兼容保留；NSH 无声音反馈引擎 |
| `locale` | `string \| null` | 应用区域 | 内置无障碍标签语言（`Wheel picker` / `滚轮选择器`） |
| `accessibilityLabel` | `string \| null` | 本地化标签 | NSH 扩展：覆盖根分组无障碍名称 |
| `className` / `class` | `string` | — | 根视图额外类名 |
| `style` | `ViewStyle` | — | 最后合并到根外观的额外样式 |
| `testID` | `string` | — | 根 id，见 testID 表 |

`ToneWheelPickerOption`：`{ value: string; label: string; disabled?: boolean }`。
`ToneWheelPickerColumn`：`{ id: string; label?: string; options: ReadonlyArray<ToneWheelPickerOption>; width?: number; widthClassName?: string }`。

## API — ToneWheelPickerSheet

`ToneWheelPickerSheetProps` 继承 `Omit<ToneWheelPickerProps, "onChange">` 并增加：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 受控弹层可见性 |
| `onClose` | `() => void` | — | 关闭请求（取消、确定后、Escape、遮罩、滑动） |
| `title` | `string` | — | 取消与确定之间的可选居中标题 |
| `cancelLabel` | `string` | 本地化 Cancel / 取消 | 取消按钮文字 |
| `confirmLabel` | `string` | 本地化 Done / 确定 | 确定按钮文字 |
| `onChange` | `(values: string[], changedColumnIndex: number) => void` | — | 确定前的草稿变更 |
| `onConfirm` | `(values: string[]) => void` | — | 按下确定时收到解析后的草稿值 |
| `contained` | `boolean` | — | 兼容 Tone API；NSH 弹层始终模态 |
| `testID` | `string` | — | 弹层根 id；内部选择器为 `${testID}-picker` |

别名：`WheelPicker`、`WheelPickerSheet`（`ToneWheelPicker` 同时为默认导出）；类型 `WheelPickerProps`、`WheelPickerSheetProps`、`WheelPickerOption`、`WheelPickerColumn`、`WheelPickerSurface`、`WheelPickerVisibleCount`。

## testID

| 位置 | 值 |
|---|---|
| 选择器根 | `testID` |
| 表头行（任一列有 label 时） | `${testID}-header` |
| 某列表头标签 | `${testID}-header-${column.id}` |
| 主体（含选择带与列） | `${testID}-body` |
| 选择带（无障碍隐藏） | `${testID}-band` |
| 列容器行（带遮罩） | `${testID}-columns` |
| 列 `Scroll`（listbox） | `${testID}-col-${column.id}` |
| 列内容（`onWheel` 持有者） | `${testID}-col-${column.id}-content` |
| 上 / 下占位行（无障碍隐藏） | `${testID}-col-${column.id}-pad-start` / `-pad-end` |
| 选项行（role option） | `${testID}-col-${column.id}-opt-${index}` |
| 选项文字 | `${testID}-col-${column.id}-opt-${index}-text` |
| 弹层根（ToneSheet） | `${testID}`（内容 `${testID}-content`） |
| 弹层头部 / 取消 / 标题 / 确定 | `${testID}-sheet-header`、`${testID}-cancel`、`${testID}-sheet-title`、`${testID}-confirm` |
| 弹层内选择器 | `${testID}-picker`（其列与选项沿用选择器规则，例如 `${testID}-picker-col-${column.id}-opt-${index}`） |

## look 导出与纯函数

`packages/tone/src/looks/wheel-picker.ts`：

- **常量**：`WHEEL_PICKER_ITEM_HEIGHT`（44）、`WHEEL_PICKER_VISIBLE_COUNT`（5）、`WHEEL_PICKER_DRAG_THRESHOLD_PX`（4）、`WHEEL_PICKER_WHEEL_SETTLE_MS`（100）、`WHEEL_PICKER_WHEEL_NUDGE_THRESHOLD_PX`（4）、`WHEEL_PICKER_TOUCH_SETTLE_MS`（120）、`WHEEL_PICKER_MASK`、`WHEEL_PICKER_INSET`（8）、`WHEEL_PICKER_COLUMN_GAP`（4）、`WHEEL_PICKER_HEADER_PADDING_X`（8）、`WHEEL_PICKER_HEADER_PADDING_Y`（6）、`WHEEL_PICKER_DISABLED_OPACITY`（0.45）、`WHEEL_PICKER_ROW_OPACITY`（`{ selected: 1, adjacent: 0.58, far: 0.45, disabled: 0.45 }`）、`WHEEL_PICKER_ROW_SCALE`（`{ selected: 1, adjacent: 0.94, far: 0.88 }`）、`WHEEL_PICKER_CAPTURE_KEYS`（`["up", "down", "pageup", "pagedown", "home", "end"]`）。
- **纯函数**：`resolveWheelPickerItemHeight`、`resolveWheelPickerVisibleCount`、`resolveWheelPickerSurface`、`resolveWheelPickerLabel`、`resolveWheelPickerCancelLabel`、`resolveWheelPickerConfirmLabel`、`resolveWheelPickerValues`、`resolveWheelPickerActiveIndex`、`resolveWheelPickerEnabledIndex`、`findWheelPickerNextEnabledIndex`、`stepWheelPickerEnabledIndex`、`resolveWheelPickerWheelRawDelta`、`isWheelPickerDiscreteWheel`、`resolveWheelPickerWheelSteps`、`resolveWheelPickerKeyTarget`、`resolveWheelPickerRowVisual`。
- **类型**：`ToneWheelPickerOption`、`ToneWheelPickerColumn`、`ToneWheelPickerSurface`、`ToneWheelPickerVisibleCount`、`WheelPickerRowVisual`、`WheelPickerLookOptions`。
- `wheelPickerLook(options?)` 返回 `axis`、`metrics`、`surface`、`isDisabled`、`rowVisual(distance, disabled?)`、`rootStyle`、`headerStyle`、`columnCellStyle(width?)`、`headerLabelStyle`、`bodyStyle(containerHeight)`、`bandStyle(containerHeight, itemHeight)`、`columnsStyle`、`columnStyle(height, width?)`、`contentStyle`、`spacerStyle(height)`、`optionStyle(itemHeight, visual)`、`optionTextStyle(selected)`、`sheetHeaderStyle`、`sheetTitleStyle`、`sheetActionStyle()`、`sheetActionTextStyle(done)`、`focusVisibleStyle`。

## 测量

- `tests/components/wheel-picker.test.tsx` 无头 4/4 通过、web 目标 4/4 通过（NSH 测试的鼠标滚轮输入目前仅无头/Windows/Android 支持；web 运行在确认 unsupported 错误后跳过滚轮分支，布局、点击、键盘、减弱/瞬时与弹层仍全部验证）：
  1. 纯函数：全部常量；行高/可见行数/表面/标签回退；取值解析（有效可用、禁用/未知回退、全部禁用、空选项）；选中/可用索引（先 `+offset` 后 `−offset`、边界、全部禁用）；下一个/步进可用导航；滚轮原始 delta；离散判定（行模式恒真；点模式 100/120/240/80/90/100.5/20）；滚轮步数；按键目标（方向键、翻页、Home/End 跳过禁用、未知键、空选项）；行视觉（深度、禁用、关闭缩放）。
  2. 布局/交互：340pt 根、220pt 主体、左右内缩 8pt 的选择带高 44 且位于 `(220 − 44) / 2`，列宽 160pt 间距 4pt；卡片表面、细线选择带；行透明度 1 / 0.58 / 0.45（含禁用）；group/listbox/option 无障碍与选中/禁用状态；选中 ink 15pt/500 对比 secondary 14pt/400；连点相邻选项只提交一次、滚动到选择带下并更新深度与文字；外部受控更新使两列滑动且不触发 `onChange`；非法/禁用外部值解析到首个可用项；整体禁用变暗 0.45、拒绝点击（`ERR_NSH_TEST_DISABLED`）且选项报告禁用；重新启用后点击时段列记录列索引 1；深色方案更新表面与选中 ink。
  3. 滚轮与键盘：120pt 离散档 `w0→w1`，下一档跳过禁用的 `w2` 到 `w3`，−120 回 `w1`，240pt 两步到 `w4`，连续 40pt 微推到 `w5`，2pt 低于阈值落回原位不触发变更，−120 ×2 / +40 连续回退与前进；8 次 Tab 在演示页的日期/时段/滚轮列与基础按钮之后聚焦键盘列；ArrowDown `a0→a1`、跳过禁用 `d2` 到 `a3`、ArrowUp 返回，3 可见行下 PageDown 走两个可用刻度 `a1→a4`、PageUp 回到 `a1`，End `a6`，Home `a0` —— 每步都对齐到选择带下并记录预期变更日志。
  4. 减弱/瞬时/弹层：透明表面无背景、保留透明度递减、减弱点击直接跳到选中行；瞬时点击立即跳转；弹层打开显示中文 取消/确定、`Pick a time` 标题、本地化 `滚轮选择器` 无障碍分组、内部选择器透明；草稿点击只改变选中状态不改已确认值；取消关闭并丢弃；重新打开草稿重置为 `today/14:00`；确定后确认解析草稿（`tomorrow/12:00`）并关闭；Escape 通过取消路径关闭。
- 截图：`docs/screenshots/wheel-picker/{light,dark}.png` 760×565（web 目标；裁剪内容 695×514 + 24pt 边距，双色目检）。画廊新增 **Wheel Picker 滚轮选择器** 卡片并重拍 light/dark 1100×21549（原 21379）；`App.test.tsx` 新增演示测试（点击选项更新两列、重置、弹层草稿不影响状态、取消丢弃、重开重置、确定确认 `Tomorrow · 16:30`）。
- look-guard 3/3、audit 464 文件 0 MUST/SHOULD、全量 `node scripts/run-tests.ts` 19/19、strict gate PASS（127/222）。

## 与 Tone 的差异

- **自定义指针拖动/惯性引擎 → NSH 原生 `Scroll`**：Tone 用 React 实现指针捕获、拖动阈值、速度惯性与停靠，直接写 `scrollTop`。NSH 版本改用原生 `Scroll` 按 `itemHeight` 吸附，并通过占位行让选项居中；触摸/触控板甩动与吸附由原生负责，120ms 静默定时器再吸附到最近可用刻度并跳过禁用项。`WHEEL_PICKER_DRAG_THRESHOLD_PX` 仅为兼容导出，拖动由 NSH 接管。
- **滚轮模拟挂在内容视图**：Tone 在滚动容器上监听滚轮。NSH 的 `onWheel` 是宿主视图属性，且 `Scroll` 内部的监听器会先接管滚轮而阻止原生滚动；因此把 `onWheel` 挂在列内内容视图，并由同一套离散/连续模型驱动 `ScrollRef.scrollTo`。真实浏览器目标不支持测试用鼠标滚轮注入，所以滚轮分支在无头验证，web 测试覆盖其余部分。
- **无触觉与声音引擎**：Tone 使用 `navigator.vibrate` / Web Audio 并处理 `haptic` / `sound`；NSH 当前组件没有对应能力。两个属性仍接受以保持源码兼容，但不产生效果。
- **远端行透明度下限**：Tone 远端行透明度为 0.34；NSH 审计强制 45% 对比度下限（TONE-022），因此远端行与禁用行都使用 0.45（`WHEEL_PICKER_ROW_OPACITY.far = 0.45`）；相邻 0.58 与缩放 0.94 / 0.88 与 Tone 一致。
- **减弱动效**：减弱与瞬时作用域下取消缩放（所有行缩放 1），保留透明度递减；编程滚动在减弱/瞬时下直接跳转而非动画。
- **`widthClassName` / Tailwind**：为兼容而接受但忽略；NSH 外观使用弹性布局与可选数值列宽扩展 `width`。
- **弹层实现**：Tone 组合 motion 底部弹层并带完整触觉/声音钩子，草稿在 `[open, columns, value, defaultValue]` 变化时重置。NSH 包裹 `ToneSheet`（模态、Escape/遮罩、不支持滑动），草稿仅在 `open` 由 false→true 时重置，Escape/遮罩关闭通过 `onOpenChange(false)` 转成 `onClose`，自定义 取消/标题/确定 头部用 View 实现（按钮高 36pt、`hitSlop` 4pt）。`contained` 接受但 NSH 弹层始终模态。
- **token 与外观**：Tone 的 Tailwind 类（`rounded-[var(--tone-radius-xl)]`、`bg-selected`、文字尺寸）改用 Tone 外观轴与主题 token 表达；表头标签 13pt/500，选项文字选中 15pt/500、其余 14pt/400，与表面层级一致。列遮罩渐变（`WHEEL_PICKER_MASK`）按 Tone 滚轮遮罩应用于列容器。
- **无障碍增强**：补充 group/listbox/option 角色与选中/禁用状态、本地化选择器名称与弹层标签、无障碍隐藏的占位行与选择带，以及选择器根的 `accessibilityLabel` 扩展。Tone 仅标注选项与滚轮分组。
