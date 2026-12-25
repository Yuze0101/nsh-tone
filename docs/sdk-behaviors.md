# SDK behaviors 对照与保留（W-15）— `nsh-tone/behaviors`

Tone 的 `@tone-ui/sdk` 提供无头行为（headless behaviors）、primitive 编译器、React/Vue/Solid/Vanilla 适配器与 Agent/WebMCP 桥。NSH 自带 `nsh/base` 组件行为与 `nsh/core` 焦点/浮层/键位机制，W-15 逐个对照后：**被 `nsh/base` / `nsh/core` 覆盖的丢弃，未覆盖的保留为纯 TS 工具**（`nsh-tone/behaviors`）。

## 范围说明

- 上游 `packages/sdk/src/behaviors/` 实测有 **14 个 behavior 模块**（`index.ts` 导出 14 个 `create*`；上游测试标题为 `@tone-ui/sdk — 14 Atomic Headless Behaviors`）。`docs/tonenote-to-nsh-analysis.md` 与 PLAN 写的「15 个」多出的 1 个未在 behaviors 目录出现（疑将 `agent.ts`/WebMCP 桥或 primitive 编译器计入）。本对照覆盖全部 14 个实际 behavior，无遗漏。
- 不移植到 `nsh-tone/behaviors`（范围外）：`agent.ts`（Runtime Agent + WebMCP 桥）、`primitive.ts` / `primitives/*`（React/Vue/Vanilla primitive 编译器）、`adapters/{react,vue,solid,vanilla}`。NSH 原生渲染/响应式取代前端框架适配器；GenUI 的协议/渲染已在 W-14 完成。
- 保留工具零 DOM 依赖、零第三方依赖，可在 Node/Bun 测试与 NSH QuickJS 中直接运行。

## 14 个 behavior 对照表

| # | 上游 behavior（`@tone-ui/sdk`） | 上游能力摘要 | `nsh/base` / `nsh/core` 覆盖证据 | 结论 |
|---|---|---|---|---|
| 1 | `approval-gate` | `pending → approved \| rejected` 记录队列、可等待 Promise、`onRequest`/`onResolve`、`approveLatest`/`rejectLatest`、destroy 拒绝 | 无等价物：`nsh/base` 仅提供 `AlertDialog`/`ConfirmDialog` 呈现（`alert_dialog.rs`）；GenUI runtime 仅拦截 spec 内 `destructive` 动作（`genui/core/runtime.ts`），没有独立 Agent 动作审批队列 | **保留** `createApprovalGate` |
| 2 | `controllable-state` | 受控/非受控 `value`/`defaultValue` 与 `onChange` 统一 | `nsh/base` 组件原生受控可空 prop + 内部 signal：`popup.rs`（`open: Option<bool>` + `default_open`、`OpenState`）、`popover.rs`、`sheet.rs`、`combobox.rs`、`select.rs`、`date_picker.rs`；NSH 响应式 props/signal 已覆盖 | 丢弃 |
| 3 | `disclosure` | `open` 受控/默认、`aria-expanded`/`aria-controls` 关联 | `collapsible.rs`（`CollapsibleProps`、`follow_open`、原生 reveal/motion）、`accordion.rs`（单开/多开 `value` + `onChange` + `AccordionTrigger`/`AccordionPanel`） | 丢弃 |
| 4 | `dismissable` | 全局 LIFO 栈、Escape（IME 保护）与 pointer-outside 逐层关闭 | `popup.rs`（浮层共享：`nsh_core` overlay 上报 press outside / Escape / back button，`OpenChangeReason::{PressOutside,BackdropPress,Cancel,Swipe}`）、`alert_dialog.rs`（`close_on_escape`/`close_on_backdrop_press`）、`sheet.rs`（`dismiss_keyboard`、下滑关闭） | 丢弃 |
| 5 | `focus-recovery` | 记录 `activeElement`、关闭恢复；焦点项被移除时回退到相邻启用项/容器/fallback；`MutationObserver` 观察 | 部分覆盖：`nsh-core` 模态关闭后恢复焦点（`restoring_modal_focus`、`core/tests/focus.rs`）、`popup.rs` `note_focus_origin`/`focus_back_on_close`/`gives_focus_back` 返回 trigger；**未覆盖**：活动列表项被移除时选择下一/上一启用兄弟、容器或 fallback，以及显式 capture/restore 补充 | **保留补充** `createFocusRecovery` |
| 6 | `focus-trap` | 模态内 Tab/Shift+Tab 循环、跳过隐藏/禁用 | `nsh-core` 模态焦点生命周期：`focus_opened_modals`、`focus_chain`、模态打开自动聚焦与关闭恢复（`core/mod.rs`、`core/tests/focus.rs` 的 modal focus restoration）；原生视图无 DOM Tab 循环需求 | 丢弃 |
| 7 | `grid-focus` | 2D 网格 roving focus：方向键、Home/End、Ctrl+Home/End、PageUp/PageDown、单 Tab stop、跳过禁用、循环/换行模式 | 无通用行为：`calendar.rs`、`data_table/`、`emoji_picker/`、`color_picker/` 各自实现局部键盘导航，未暴露可复用 2D 网格行为 | **保留** `createGridFocus` |
| 8 | `popup` | 组合 dismissable + focus recovery + 视口碰撞翻转/平移定位 | `popup.rs`（受控打开、原因枚举、placement/offset/align、桌面 popup/触屏 sheet 呈现、焦点返回 trigger）、`popover.rs`、`menu.rs`、`hover_card.rs`、`tooltip.rs`、`sheet.rs`、`select.rs`、`combobox.rs`、`date_picker.rs`、`nsh-core` overlay 定位（`OverlayPosition`）与按下外部/Escape 报告 | 丢弃 |
| 9 | `reorder` | Alt+方向键（Alt+Home/End）键盘重排、指针拖拽中点命中、Escape 取消、`aria-live` 宣告、程序化 `move` | 无通用列表重排行为：`nsh-core` 有原生拖拽原语（`dragValue`/`onDrop`/`dragPreview`、`crate::drag`），`dock/`、`resizable/` 等组件内部各自处理顺序，未提供键盘重排 + 宣告 + 可复用状态机 | **保留** `createReorder` |
| 10 | `roving-focus` | 组内单 Tab stop、方向键移动并跳过禁用、Home/End、RTL 交换、自动激活 | `roving.rs`（Tabs/RadioGroup/ToggleGroup/Toolbar 组上下文、`watch_placement` 顺序、禁用跳过、RTL 左右交换、自动激活）、菜单/listbox 复用 | 丢弃 |
| 11 | `selection` | single/multiple、受控/非受控、Shift 区间、selectAll/clear/replace | `data_table/selection.rs`、`tree.rs`、`combobox.rs`（多选）、`listbox.rs`、`checkbox.rs`、`radio.rs` 各组件原生选择状态 | 丢弃 |
| 12 | `shortcut` | `Mod+K` 等组合解析、mac/other 平台标签、忽略可编辑控件与 IME | NSH keymap：`on_key`/`on_key_with`、`keymap.bind`/`keymap.label`（`KeyBinding`、`When::NotEditing`、`for_focus`）、`on_key_char` 文本输入、`shortcut_input.rs`、`keys.rs`、`key_label`（⌘/Ctrl 平台拼写） | 丢弃 |
| 13 | `toast-queue` | 有界可见数、定时暂停/恢复、溢出晋升、Undo、关闭原因 | `toast/manager.rs`（有序存储、生命周期 Starting/Present/Ending、自动隐藏、暂停、`visible(limit)` 上限、exit 时长）、`toast/stack.rs`（堆叠展开/暂停/Escape）、`toast/root.rs`/`js.rs`；Undo 属于应用 payload/动作层，无需行为工具 | 丢弃 |
| 14 | `typeahead` | 防抖前缀匹配、跳过禁用、CJK IME 保护 | `listbox.rs`（`Typeahead`、`Shown::find_typed`：1 秒内前缀、大小写不敏感、跳过禁用）、`select.rs`/`combobox.rs`/`command.rs`/`menu.rs`/`tree.rs` 复用；IME 合成由核心原生处理 | 丢弃 |

**汇总**：10 个丢弃（controllable-state、disclosure、dismissable、focus-trap、popup、roving-focus、selection、shortcut、toast-queue、typeahead），4 个保留（approval-gate、grid-focus、reorder、focus-recovery 补充）。

## 保留工具（`nsh-tone/behaviors`）

新增子路径 `nsh-tone/behaviors`（`packages/tone/src/behaviors/`，6 文件 1,252 行，纯 TS、零 DOM、零依赖）：

| 模块 | 文件 | 内容 |
|---|---|---|
| 共享 store / 键位 | `store.ts`（129） | `createToneStore`（不可变浅比较快照 + 订阅）、`createToneId`、`ToneKeyEventLike`（同时接受 NSH `KeyEvent.modifiers` 与 DOM `altKey/ctrlKey/metaKey/shiftKey`）、`isImeComposingEvent`、`keyModifiers`、`preventKeyDefault`、`ToneFocusTarget` |
| 审批闸 | `approval-gate.ts`（245） | `createApprovalGate`：`request/approve/reject/approveLatest/rejectLatest/get/getStatus/getPending/getResolved/getLatestPending/getAll/subscribe/destroy`；重复 pending id 会被新请求取代并拒绝旧 Promise；`destroy` 拒绝全部 pending 且之后请求立即拒绝；可等待 `wait()` Promise |
| 2D 网格焦点 | `grid-focus.ts`（397） | `createGridFocus`：方向键、Home/End（行）、Ctrl/Meta+Home/End（全网格）、PageUp/PageDown（列）、单 Tab stop、跳过禁用、`loopRows`/`loopCols`/`wrapRowOnHorizontalEdge`、`setDimensions`、`move`、`handleKeyDown`、`getCellState`、`getCellProps`、`subscribe`、`destroy` |
| 列表重排 | `reorder.ts`（301） | `createReorder`：`move/moveUp/moveDown`、Alt+方向键与 Alt+Home/End、禁用项保护、IME 守卫、指针拖拽会话（`startPointerDrag`→`setPointerOver`→`endPointerDrag`、`cancelDrag`）、`getItemProps`、`getLiveRegionProps`（`role="status"` + `accessibilityLiveRegion="polite"`）、`subscribe`、`destroy` |
| 焦点恢复补充 | `focus-recovery.ts`（132） | `createFocusRecovery`：`capture/restore/recoverFromRemoval/getPreviousTarget/destroy`；按「后一项 → 前一项 → 容器 → fallback」选择可聚焦目标；目标以 `ToneFocusTarget`（`focus()` + 可选 `isEnabled()`）表示 |
| 入口 | `index.ts`（48） | 重导出上述 4 个行为及其类型 |

### 相对上游的 NSH 适配差异

- **无 DOM**：移除 `HTMLElement`/`document`/`MutationObserver`/`PointerEvent`/`getBoundingClientRect` 依赖。`grid-focus` 不再注册 DOM cell、不改 `tabIndex`/`data-*`，返回 NSH `View` 可用的 `role:"cell"`、`focusable`（仅单 Tab stop）、`accessibilityState`、`onFocus`、`onKeyDown`，并可经 `onFocusCoord` 回调调用 `ViewRef.focus()`。`reorder` 由应用/NSH `onDrop` 调用 `setPointerOver(index)` 提供落点索引，不再自行监听 document 指针事件与矩形中点。
- **焦点恢复**：`focus-recovery` 使用 `ToneFocusTarget` 与 `getActiveTarget`（NSH 无 `document.activeElement`）；移除 `observeContainer`（NSH 响应式列表在移除项时直接调用 `recoverFromRemoval`）；模态/浮层关闭恢复由 `nsh-core`/`nsh-base` 处理，工具仅覆盖移除回退与显式 capture/restore 补充。
- **键位**：`handleKeyDown` 同时接受 NSH `KeyEvent`（`modifiers.alt/control/meta/shift`）与 DOM 风格字段，并容忍缺失 `preventDefault`（NSH `KeyEvent` 的 `defaultPrevented` 由 `captureKeys` 决定）。
- **无障碍**：`getLiveRegionProps` 返回 NSH 风格 `accessibilityLiveRegion` 与 `accessibilityLabel`；`getItemProps` 返回 `focusable` 与 `accessibilityState`，替代 `aria-*`/`data-*`。
- **能力保持**：审批闸状态机与 Promise 语义、网格导航（含禁用跳过/循环/换行/维度变更）、重排移动/键盘/拖拽取消与宣告文案逐项与上游一致。

## 验证

- `node --test tests/sdk-behaviors.test.ts`：**8/8** 通过——approval-gate 生命周期/钩子/重复 id 取代/destroy；grid-focus 方向键/禁用跳过/无循环与循环/换行/Home-End/Page/NSH modifiers/preventDefault/IME 守卫/维度/单元格 props/订阅/无效坐标；reorder 程序化移动/禁用保护/键盘垂直与水平/Alt+Home-End/IME/指针拖拽/取消/落点校验/item 与 live props/订阅；focus-recovery capture/restore/fallback 覆盖/移除恢复顺序（后→前→容器→fallback/previousTarget）/destroy。
- `tests/package.test.ts`：4/4（断言 `nsh-tone/behaviors` 导出、6 个 behavior 文件、测试与文档存在）。
- `tests/package-check`（NSH 应用）：`nsh check` 通过 + `nsh test` 1/1——`pkg-behaviors` 断言 `function-function-function-function-4`（4 个 `create*` 运行时导出可加载）。
- `node scripts/tone.mjs audit`：506 文件 0 MUST/SHOULD；全量 `node scripts/run-tests.ts` ALL PASS 21/21；strict gate PASS（129/222，W-15 `done`）。
