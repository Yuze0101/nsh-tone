---
title: 动效切换容器
description: ToneTransitionPanel —— Tone UI 的键控视图切换容器（C 类：sharedElement + presence）：`activeKey` 变化时新场景从 14pt（`--tone-page-travel`）以 gentle 弹簧（320/34/1）滑入并淡入，旧场景滑向 −offset × 0.65 并在 110ms 内沿 exit 曲线淡出；退出场景脱离布局成为不接收指针且对辅助技术隐藏的绝对覆盖层；RTL 区域镜像位移方向；减弱动效两侧 120ms 仅淡入淡出、瞬时动效无动画直接切换、首次渲染已落定；根裁剪位移。
order: 113
group: core
---

# 动效切换容器

`ToneTransitionPanel` 是 Tone 的组合器安全（compositor-safe）键控视图切换容器：传入 `activeKey` 与当前场景内容，键变化时旧场景退出、新场景按方向感知的滑动 + 透明度交叉淡入。它用 NSH 场景快照与原生 `createAnimatedValue` 通道替代 `motion/react` 的 `AnimatePresence`（`mode="popLayout"`、`initial={false}`）与 `motion.div layout="position"`。

## 方向与位移

- **位移距离**：`14pt`（`TONE_PAGE_TRAVEL_PX` 下的 `--tone-page-travel`，与 Tone 的 `TONE_PAGE_TRAVEL` 相同）。
- **前进 / 后退**：`direction >= 0`（默认 `1`）向前位移 `+14pt`；负 `direction` 使用 `−14pt`。`0` 视为前进、`NaN` 视为后退，与 Tone 的 `direction >= 0` 判断一致。
- **RTL 镜像**：区域的书写方向把位移乘以 `-1`。RTL 基础前缀：`ar`、`he`、`iw`、`fa`、`ur`、`ps`、`sd`、`ug`、`yi`（`resolveTransitionPanelDirection`）。区域默认取 NSH 区域，或使用组件的 `locale` 属性（NSH 扩展）。
- **退出目标**：`-offset × 0.65`——向前进入（+14pt）时旧场景向 −9.1pt 离开。

## 动效

| 状态 | 进入 | 退出 |
|---|---|---|
| 完整 | gentle 弹簧（stiffness 320、damping 34、mass 1；约 370ms 落定）上 `opacity 0 → 1`、`x offset → 0` | 110ms 内沿 exit 曲线 `cubic-bezier(0.4, 0, 1, 1)` 到 `opacity 0`、`x = -offset × 0.65` |
| 减弱 | `opacity 0 → 1`，无位移，120ms out 曲线 `cubic-bezier(0.23, 1, 0.32, 1)` | `opacity → 0`，无位移，120ms out 曲线 |
| 瞬时 | 无动画：新场景直接落定（`opacity 1`、`x 0`），退出场景立即移除 | 0ms |
| 首次渲染 | 无入场动画直接落定（`initial={false}`）：场景 1 为静止的当前场景 | — |

- 动效状态取自 `useLookAxis().motion.state()`：NSH 减弱动态偏好会把 `"full"` 收窄为 `"reduced"`，`ToneThemeScope motion="reduced" | "instant"` 可为子树覆盖（见画廊演示与测试）。
- 进入与退出同时进行；每个场景拥有自己的 `opacity` 与 `translate` `AnimatedValue` 通道，由 `AnimatedValue.spring` / `.timing` 在 UI 线程动画（无 JS 帧循环）。

## 场景与布局

- **根**：相对定位视图，`overflow: "hidden"`，用户 `style` 最后合并。它裁剪横向位移，使滑动不会撑宽布局或产生滚动条。
- **轨道**：全宽纵向列（`width: "100%"`）承载已挂载的场景。
- **场景生命周期**：每个已挂载场景包裹其键生效时对 `children` 的快照。场景 id 从 `1` 开始，每次键变化递增。
  - 当前/进入场景位于正常流（`width: "100%"`）；键变化时新场景进入文档流，面板高度跟随新内容。
  - 退出场景脱离布局：`position: "absolute"`、`top: 0`、`left: 0`、`right: 0`、`pointerEvents: "none"`；退出期间覆盖显示，退出动画完成（瞬时立即、完整/减弱 110ms/120ms 后）后卸载。
  - 快速连续换键：所有非退出场景变为退出并从当前值开始动画；已在退出的场景继续其退出；过期回调不会错误标记或移除场景。复用旧键的新场景会获得新的场景 id（挂载列表中不会键冲突）。
- **内容快照**：NSH 没有 React 元素保留机制，因此面板按 `activeKey` 捕获 `props.children`。内容变化时请同时更新 `activeKey` 以触发切换。场景挂载期间其内部读取的信号仍持续响应（已验证：快照场景内的计数器保持实时，经历重新挂载后仍更新）。
- **卸载清理**：移除面板会停止所有场景的动画。

## 无障碍与区域

- 退出场景对辅助技术隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`）并忽略指针；进入/当前场景正常暴露。
- `locale`（NSH 扩展）仅用于 RTL 方向解析；默认取 NSH 区域（`nshLocale()`）。Tone 通过 `useToneLocale()` 读取运行时区域。
- `className` / `class` 作用于根（两者以空格连接）。

## API —— ToneTransitionPanel

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `activeKey` | `string \| number` | — | 当前场景标识；变化时旧场景退出、新场景进入 |
| `direction` | `number` | `1` | 前进（`>= 0`）或后退（`< 0`）位移；RTL 区域镜像 |
| `className` / `class` | `string` | — | 根额外 class |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到相对裁剪根的额外样式 |
| `locale` | `string` | NSH `locale()` | NSH 扩展：RTL 方向解析所用区域标签 |
| `testID` | `string` | — | 根 id；后缀 `-track` 与 `-scene-<id>` |
| `children` | `JSX.Element \| JSX.Element[] \| null` | — | 当前场景内容（裸字符串请包 `<Text>`） |

别名：`TransitionPanel`（同时为默认导出）、`ToneTransitionPanelProps` / `TransitionPanelProps`。

## testID

| 后缀（前缀为 `testID`） | 元素 |
|---|---|
| `-track` | 全宽场景容器 |
| `-scene-<id>` | 每个已挂载场景包装层（id 从 1 起；退出动画落定前进入/当前与退出场景同时存在） |

## look 导出与纯函数

`packages/tone/src/looks/transition-panel.ts`：

- **常量**：`TRANSITION_PANEL_RTL_PREFIXES`、`TRANSITION_PANEL_TRAVEL`（14）、`TRANSITION_PANEL_EXIT_RATIO`（0.65）、`TRANSITION_PANEL_EXIT_MS`（110）、`TRANSITION_PANEL_REDUCED_MS`（120）、`TRANSITION_PANEL_GENTLE_SPRING`（`{ stiffness: 320, damping: 34, mass: 1 }`）、`TRANSITION_PANEL_OUT_EASING`（`[0.23, 1, 0.32, 1]`）、`TRANSITION_PANEL_EXIT_EASING`（`[0.4, 0, 1, 1]`）。
- **纯函数**：`resolveTransitionPanelDirection(locale?)`、`resolveTransitionPanelOffset(direction?, locale?)`、`resolveTransitionPanelExitOffset(direction?, locale?)`、`resolveTransitionPanelMotion(state?, direction?, locale?)`。
- **类型**：`TransitionPanelDirection`（`"ltr" \| "rtl"`）、`TransitionPanelMotionState`、`TransitionPanelMotionSpec`、`TransitionPanelLookOptions`。
- `transitionPanelLook(options?)` 返回 `axis`、`state`、`direction`、`locale`、`dir`、`offset`、`exitOffset`、`motion`、`rtl`、`isReduced`、`isInstant`、`rootStyle`、`trackStyle` 与 `sceneStyle(exiting)`。

## 测量

- `tests/components/transition-panel.test.tsx` 2/2 通过：（1）常量、多区域标签/后缀的方向判定、前进/后退/0/NaN 位移、RTL 镜像、退出位移 ×0.65、完整/减弱/瞬时动效规格与缓动副本；（2）初始场景落定于 120pt 高、A→B→C→A 切换（场景 id 2/3/4，高度 72/96/120，旧场景从树与文本中移除）、快照场景内计数器实时更新、后退方向、RTL 区域、重新挂载前后的深色文字 token、独立 RTL 面板（280×60）、减弱作用域（高度 100→60）与瞬时作用域（90→50）。另在真实浏览器目标上以实际动画运行通过（2/2）。
- 截图：`docs/screenshots/transition-panel/{light,dark}.png` 760×394（web 目标；内容 691×344 + 24pt 边距，双色目检）。画廊在 QR Code 后新增 **Transition Panel 动效切换容器** 卡片：画廊高度 headless footer 21457 → 21778（高 21504 → 21825）、web 20615 → 20936（1100×20936 双色重拍并裁剪底部/卡片目检）。
- look-guard 3/3、audit 452 文件 0 MUST/SHOULD、全量 `node scripts/run-tests.ts` 19/19、strict gate PASS（124/222）。

## 与 Tone 的差异

- **AnimatePresence → 场景快照**：Tone 使用 `motion/react`（`AnimatePresence mode="popLayout"`、`initial={false}`、`motion.div`）。NSH 没有虚拟 DOM 与 AnimatePresence，面板维护快照场景列表，每个场景拥有等价生命周期（`entering → current → exiting → 卸载`）与 `createAnimatedValue` 弹簧/时间通道。内容按 `activeKey` 捕获；不改变 key 仅改变 children 不会触发切换（Tone 的键控 presence 同理；NSH 中 children 内部信号仍保持响应）。
- **无布局投影**：Tone 的 `layout={reduced ? false : "position"}` 通过 motion 布局引擎投影位置变化并避免逐帧动画 CSS 高度。NSH 没有 CSS 投影；新场景位于正常流中，面板高度直接切到新内容，旧场景作为绝对覆盖层；面板高度不做弹簧缩放。
- **`overflow-x-clip` → `overflow: hidden`**：NSH 样式只支持单一 `overflow: hidden | visible`，因此重叠期间根也会裁剪纵向（比新场景更高的旧覆盖层会被面板边界裁掉）。
- **瞬时退出**：Tone 将瞬时退出解析为 0ms 动画；NSH 在键变化时停止通道并同步移除旧场景，新场景直接落定。
- **减弱退出**：Tone 的减弱退出两侧均用 `TONE_REDUCED_TRANSITION`（120ms `easeOut`）；NSH 退出同样使用 120ms out 曲线。减弱模式下退出场景同样脱离布局（对应 Tone 的 popLayout）。
- **无障碍**：Tone 在退出结束前把新旧场景都留在 DOM（与无障碍树）中；NSH 在退出期间将退出场景对辅助技术隐藏并禁用其指针事件。
- **NSH 新增**：`locale` 属性（无需 Provider 即可使用 RTL 方向）、`testID`（`-track`、`-scene-<id>`），以及上述导出的常量/辅助函数。
