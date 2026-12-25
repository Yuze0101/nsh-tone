---
title: 动效列表
description: ToneAnimatedList / ToneAnimatedItem —— Tone UI 的 popLayout 弹簧列表与动效子项（C 类：LayoutAnimation + Presence）的 NSH 适配：数据驱动列表按 key 管理行生命周期，新行从 opacity 0、+6pt、scale 0.98 以 gentle 弹簧（320/34/1）入场，移除行固定在其最后测量的纵向位置作为绝对浮层，在 110ms 内沿 exit 曲线（opacity→0、y −4、scale 0.98）退出后卸载，其余行通过 NSH `animateLayout` gentle 弹簧滑动补位；`stagger` 使用 40ms 步长且波次上限 160ms；减弱动效 120ms 仅淡入淡出且无布局动画，瞬时 0ms 直接切换，首次渲染落定；静态 children 模式保留上游组合。
order: 115
group: core
---

# 动效列表

`ToneAnimatedList` 与 `ToneAnimatedItem` 实现 Tone 的 popLayout 弹簧列表：列表项插入时以 gentle 弹簧（刚度 320 / 阻尼 34 / 质量 1）从下方 6pt、0.98 缩放淡入；移除时脱离文档流并固定在原位，在 110ms 内沿 Tone exit 曲线淡出、上移 4pt、缩至 0.98 后卸载，同时相邻行通过 NSH 布局动画滑动到新位置。首次渲染已落定（`initial={false}`），只有后续增删、重排与更新才播放动画。

Tone 的 React 版本依赖 `AnimatePresence mode="popLayout"` 与带 `key` 的子元素数组。NSH 没有虚拟 DOM 与 keyed children 保留；因此提供两种使用方式：

- **数据驱动模式**（传入 `items`，即使为空数组）：按 `keyOf` 匹配行身份，完整实现入场、退出、popLayout 固定、相邻滑动、错峰、减弱/瞬时与首屏落定。
- **静态 children 模式**（省略 `items`）：保留 `<ToneAnimatedList>{...<ToneAnimatedItem/>}</ToneAnimatedList>` 的上游组合；首波内容落定，之后挂载的 `ToneAnimatedItem` 播放入场动画。NSH 无法拦截父级发起的卸载，因此没有退出保留；需要退出动画请使用数据模式。

```tsx
// 数据驱动：children 回调接收 item / index 访问器（类似 NSH <Each>）
<ToneAnimatedList items={() => items()} keyOf={(item) => item.id} stagger style={{ gap: 6 }}>
  {(item) => (
    <ToneAnimatedItem style={{ height: 38 }}>
      <Text>{item().label}</Text>
    </ToneAnimatedItem>
  )}
</ToneAnimatedList>

// 静态 children：首波落定，后挂载项入场
<ToneAnimatedList style={{ gap: 6 }}>
  <Each of={items()} key={(item) => item.id}>
    {(item) => <ToneAnimatedItem staggerIndex={0}>{item().label}</ToneAnimatedItem>}
  </Each>
</ToneAnimatedList>
```

## 动效

| 阶段 | 完整动效 | 减弱动效（`motion="reduced"` 或系统偏好） | 瞬时（`motion="instant"`） |
|---|---|---|---|
| 入场 | opacity 0→1、translateY +6→0、scale 0.98→1，gentle 弹簧 320/34/1 | opacity 0→1，120ms out 曲线；y/scale 保持 0/1 | 直接静止值（0ms） |
| 退出 | opacity→0、translateY→−4、scale→0.98，110ms exit 曲线 | opacity→0，120ms out 曲线；无位移/缩放 | 立即卸载（0ms） |
| 相邻行 | NSH `animateLayout` 更新相位，gentle 弹簧 320/34/1 | 无布局动画，位置立即更新 | 无布局动画，位置立即更新 |
| 错峰 | `stagger` 开启时新行延迟 `min(index × 40ms, 160ms)` | 0ms | 0ms |
| 首屏 | 静止（`initial={false}`） | 静止 | 静止 |

- **曲线**：out 曲线 `cubic-bezier(0.23, 1, 0.32, 1)` 用于减弱淡入淡出；exit 曲线 `cubic-bezier(0.4, 0, 1, 1)` 用于完整模式退出。常量：`ANIMATED_LIST_EXIT_MS`（110）、`ANIMATED_LIST_REDUCED_MS`（120）、`ANIMATED_LIST_STAGGER_BASE_MS`（40）、`ANIMATED_LIST_STAGGER_TIGHT_MS`（25）、`ANIMATED_LIST_STAGGER_MAX_MS`（160）。
- **错峰**：与 Tone `toneStaggerDelay` 一致，`resolveAnimatedListStaggerMs(index, stepMs = 40, maxMs = 160)` 返回 `min(index × step, max)` 的毫秒值；index ≤ 0、步长/上限非正或非有限时为 0（Tone 的 tight 25ms 常量也导出）。Tone 由每个 `ToneAnimatedItem` 的 `staggerIndex` 显式传入；数据驱动列表以 `stagger` 开关按行在列表中的索引自动生成延迟（包括整批插入的行）。独立 `ToneAnimatedItem` 仍接受 `staggerIndex`。
- **减弱与瞬时**来自环境动效状态（`ToneThemeScope motion` / 全局配置 / NSH `reduceMotion()`）；瞬时优先，退出同步移除。

## popLayout 生命周期（数据驱动）

- **对账**：每次 `items` 变化按 `keyOf`（缺省使用原始值或对象身份，类似 NSH `<Each>`）计算匹配键与标签；保留行更新其 `itemSignal` / `indexSignal`（同一行身份不重建，内部信号保持响应），新键创建入场行，消失键创建退出行。重复键按出现次序追加后缀区分。
- **popLayout**：退出行克隆为 `exiting`，最后一个测量到的 `onLayout` 纵向偏移作为其 `position: absolute; top`（左右拉满），`pointerEvents: "none"`，并从无障碍树隐藏（`accessibilityElementsHidden` + `importantForAccessibility="no-hide-descendants"`）；随后退出动画的 `Promise.all` 落定后再从行列表移除。此时它已不占布局，相邻行在同一轮更新中让出位置。
- **相邻滑动**：完整动效下，在写入行状态前对列表根 `ViewRef` 调用 `animateLayout({ type: "spring", stiffness: 320, damping: 34, mass: 1 })`，只启用 NSH 布局动画的更新相位（新增/移除本身不参与布局动画），保留行与列表根的框架变化以 gentle 弹簧滑到新位置；重排同样生效。减弱/瞬时与首轮无布局动画。
- **错峰与取消**：入场延迟由 `setTimeout` 实现（`AnimatedValue.spring` 不接受延迟）；若行在延迟期间被移除、关闭或卸载，会取消定时器并中断通道，避免复活。
- **内容构建**：行内容不在 effect 中预先构建，而是在行渲染绑定中惰性调用 `children` 访问器回调或 `renderItem`，因此回调内部的文本绑定与主题 token 绑定保持响应（深色切换与数据更新均验证）。`renderItem` 在条目或索引变化时重建内容；`children` 访问器模式则不重建，由内部信号驱动。
- **清理**：卸载时清除全部错峰定时器并停止所有行的 opacity / translateY / scale 通道；退出完成回调检查存活标记，不会在卸载后写状态。

## 静态 children 模式

- 省略 `items` 进入静态模式（此时 `<Each>` 等动态子节点由 NSH 作为函数槽传入，列表原样渲染到相对根）。列表通过上下文记录首波：首次渲染的 `ToneAnimatedItem` 读取到首波标记并直接落定；首轮 effect 后将标记置 false，之后动态挂载的 `ToneAnimatedItem` 从入场帧开始播放 gentle 弹簧（或减弱淡入），遵守自身 `staggerIndex`。
- 静态模式下 `ToneAnimatedItem` 承载用户 `className`/`class`、`style`、`testID`、`layoutId`（映射为 NSH `sharedElement`）与绑定动画通道。父级移除行时立即卸载，无退出动画。
- 在数据驱动列表内部，`ToneAnimatedItem` 识别托管上下文并只渲染普通样式包装层（仍映射 `layoutId` → `sharedElement`），行动画完全由列表包装层负责，避免双重透明度/缩放/位移。

## API —— ToneAnimatedList

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `Live<ReadonlyArray<T> \| undefined>` | — | 行数据（响应式）；传入（含空数组）启用数据驱动模式，省略为静态 children 模式 |
| `keyOf` | `(item: T, index: number) => string \| number` | 原始值 / 对象身份 | 行匹配键；同时作为行 testID 标签 |
| `children` | `JSX.Element \| JSX.Element[] \| ((item: Accessor<T>, index: Accessor<number>) => JSX.Element)` | — | 数据模式：接收 item/index 访问器的行渲染回调；静态模式：直接子元素 |
| `renderItem` | `(item: T, index: number) => JSX.Element` | — | 数据模式便捷行渲染器（每行调用；条目/索引变化时重建）；优先级高于回调 `children` |
| `stagger` | `Live<boolean \| undefined>` | `false` | 按列表索引为入场行添加有界错峰（40ms 步长，160ms 上限） |
| `className` / `class` | `string` | — | 列表根额外 class |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到列表根（`position: relative`）的样式；行间距请放在这里（`gap`） |
| `testID` | `string` | — | 根 id；数据行包装层为 `${testID}-item-${key}` |

## API —— ToneAnimatedItem

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element \| JSX.Element[]` | — | 行内容 |
| `className` / `class` | `string` | — | 包装层额外 class |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到包装层的样式（动画通道位于其上） |
| `layoutId` | `string` | — | 共享布局标识；映射为 NSH `sharedElement` |
| `staggerIndex` | `number` | — | 有界入场错峰索引（独立/静态项生效；托管于数据列表时由列表 `stagger` 控制） |
| `testID` | `string` | — | 包装层 id |

别名：`AnimatedList`、`AnimatedItem`（`ToneAnimatedList` 同时为默认导出），类型 `AnimatedListProps<T>` / `ToneAnimatedListProps<T>`、`AnimatedItemProps` / `ToneAnimatedItemProps`、`ToneAnimatedListRow<T>`、`ToneAnimatedListKeyOf<T>`。

## testID

| 位置 | 值 |
|---|---|
| 列表根 | `testID` |
| 数据行包装层（承载 opacity/translate/scale 与退出定位） | `${testID}-item-${key}`（`key` 为 `keyOf` 返回值或原始值/索引标签） |
| 用户行内容 | 回调内自行传入的 `ToneAnimatedItem` / `View` testID |

## look 导出与纯函数

`packages/tone/src/looks/animated-list.ts`：

- **常量**：`ANIMATED_LIST_STAGGER_TIGHT_MS`（25）、`ANIMATED_LIST_STAGGER_BASE_MS`（40）、`ANIMATED_LIST_STAGGER_MAX_MS`（160）、`ANIMATED_LIST_EXIT_MS`（110）、`ANIMATED_LIST_REDUCED_MS`（120）、`ANIMATED_LIST_GENTLE_SPRING`（`{ stiffness: 320, damping: 34, mass: 1 }`）、`ANIMATED_LIST_OUT_EASING`（`[0.23, 1, 0.32, 1]`）、`ANIMATED_LIST_EXIT_EASING`（`[0.4, 0, 1, 1]`）。
- **纯函数**：`resolveAnimatedListStaggerMs`、`resolveAnimatedListMotion`、`resolveAnimatedListItemKey`、`resolveAnimatedListItemLabel`。
- **类型**：`ToneAnimatedListKeyOf`、`AnimatedListItemChannels`、`AnimatedListMotionState`、`AnimatedListMotionSpec`、`AnimatedListLookOptions`。
- `animatedListLook(options?)` 返回 `axis`、`state`、`motion(staggerIndex?)`、`layoutEnabled()`、`rootStyle`、`rowStyle(exiting, top)`。

## 测量

- `tests/components/animated-list.test.tsx` 2/2 通过：（1）常量、错峰函数（基础/紧凑/自定义步长/上限/非法输入）、完整/减弱/瞬时动效规格（端点、弹簧、时长、缓动副本、延迟）与键/标签解析（`keyOf` 类型区分、原始值、对象身份、null）；（2）渲染测试：初始两行落定（44pt 行高、6pt 间距）、顶部插入新行与相邻行滑动到 p4/glass/beta 位置、行内计数信号跨行响应、条目更新（`alpha-v2.tsx` 与 meta 更新）保留行身份、行内 × 移除后退出行卸载且相邻行补位、重排、外部移除、深色切换后已有行与新插入行文本 token 更新、批量插入错峰顺序与位置、减弱作用域淡出/淡入、瞬时作用域立即移除/插入、静态 children 模式首波落定/后挂载/即时移除、独立 `ToneAnimatedItem` 挂载/卸载。另在真实浏览器目标（`--target web` 真实动画）2/2 通过。
- 截图：`docs/screenshots/animated-list/{light,dark}.png` 760×509（web 目标；内容 676×458 + 24pt 边距，双色目检）。画廊新增 **Animated List 动效列表** 卡片并重拍 light/dark 1100×21379（`App.test.tsx` 新演示测试通过：插入/裁剪/行内移除/重置/减弱/瞬时/错峰开关）。
- look-guard 3/3、audit 460 文件 0 MUST/SHOULD、全量 `node scripts/run-tests.ts` 19/19、strict gate PASS（126/222）。

## 与 Tone 的差异

- **React keyed children / AnimatePresence → 数据驱动对账**：Tone 在 React 中把 `ToneAnimatedItem` 映射数组交给 `AnimatePresence mode="popLayout"`，由 React 保留退出子树。NSH 组件不会随父级重渲染，也不保留被移除的 JSX；因此列表接受 `items`、`keyOf` 与行回调，自行按 key 对比新旧行并持有退出行，直到退出动画完成。静态 children 模式可用于静态/仅入场列表，但移除不播放退出。
- **motion/react layout → createAnimatedValue + NSH animateLayout**：Tone 用 `motion.div layout="position"` 的布局投影让兄弟项滑动；NSH 使用每行三个 `AnimatedValue`（opacity / translateY / scale）驱动入场与退出，并用 `ViewRef.animateLayout` 的 spring 更新相位让保留行与列表根滑动。退出行以 `position: absolute; top: 最后测量 y` 弹出布局，不参与 NSH 布局动画；Tone 的 popLayout 也把它弹出布局。
- **无障碍**：Tone 的 motion.div 在退出期间仍留在无障碍树；NSH 适配将退出行标记 `pointerEvents: "none"` 并从无障碍树隐藏（与 `ToneTransitionPanel` 的退出场景一致），避免读屏重复朗读正在淡出的行；行在退出结束后卸载。
- **错峰接口**：上游由每个 `ToneAnimatedItem` 的 `staggerIndex` 控制。数据驱动列表没有逐项 JSX 属性访问，因此以列表级 `stagger` 按索引自动生成延迟；`staggerIndex` 在独立/静态 `ToneAnimatedItem` 上保留。数学公式与常量（40ms 步长、160ms 上限、25ms tight）一致。
- **`layoutId` → `sharedElement`**：NSH 无 Motion `layoutId` 共享布局投影；该属性映射到 NSH 原生 `sharedElement` 键，供支持共享元素的平台做配对转场。`ToneAnimatedList` 负责列表内位置滑动。
- **减弱/瞬时来源**：Tone 的 `useMotionMode` 读取应用模式；NSH 读取环境动效状态（`ToneThemeScope motion` / 全局配置 / `reduceMotion()`）。减弱时关闭布局动画与位移动画，仅保留 120ms 透明度淡入淡出；瞬时同步增删。
- **NSH 新增**：`items`、`keyOf`、`renderItem`、`stagger`、`children` 访问器回调、`class`、`style`、`testID`、导出的常量与纯函数；`ToneAnimatedItem` 新增 `style` / `testID`。首屏落定与上游 `AnimatePresence initial={false}` 一致；退出行在数据列表中的位置由列表所有。
