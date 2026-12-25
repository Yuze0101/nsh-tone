---
title: Presence 进退场容器
description: TonePresence / ToneCollapse — Tone UI 的统一进退场包装与零重排折叠原语（bucket C：NSH createMotion + AnimatedValue 通道 + Easing.bezier + 布局动画）：fade-scale（0.96/10pt，退场 0.97/-6pt）、slide-up（14pt→0，退场 -10pt）、slide-down（-14pt→0，退场 10pt）与 pop（0.9→1，退场 0.92）在 gentle 320/34/1 或 tactile 500/30/0.8 弹簧上入场、110ms exit 曲线退场，退出落定后卸载；collapse 委派 ToneCollapse（0 ↔ 自然高度，180ms 入 / 120ms 出，opacity 同步过渡）；减弱动效仅 120ms 透明度、瞬时 0ms；closed 区域 pointer-events none 并对读屏隐藏；triggerKey 等待退出后重挂载入场，exit 中再次显示可反向；初次即 show 不播放入场。
order: 104
group: core
---

# Presence 进退场容器

`TonePresence` 是 Tone 的**统一进退场包装**：按预设把子内容以弹簧或 120ms
透明度送入、送走，并在退出动画落定后卸载；`variant="collapse"` 时直接委派
`ToneCollapse`。`ToneCollapse` 是**零重排折叠原语**：外层裁剪并让高度在 `0`
与内容自然高度间变化，内部内容保持自身高度（不重排），关闭时隐藏于辅助技术
并拒绝指针事件。

NSH 没有声明式 `AnimatePresence`，因此本条目以 **NSH `createMotion` 通道 +
`AnimatedValue.timing/spring` + `Easing.bezier`** 实现进退场生命周期，以
**NSH 布局动画（`ViewRef.animateLayout`）+ opacity 样式过渡** 实现折叠（bucket
C）。

**TonePresence 动效通道**：包装 View 绑定 `createMotion()` 的 `opacity`、
`translateY`、`scale` 三个通道。每个变体定义入场起始帧、静止帧
（`{ opacity: 1, translateY: 0, scale: 1 }`）、退场帧与弹簧：

| variant | 入场起始 | 退场目标 | 入场弹簧 | 退场 |
|---|---|---|---|---|
| `fade-scale`（默认） | `opacity 0, y 10, scale 0.96` | `opacity 0, y -6, scale 0.97` | gentle `320/34/1` | 110ms exit |
| `slide-up` | `opacity 0, y 14, scale 1` | `opacity 0, y -10, scale 1` | gentle `320/34/1` | 110ms exit |
| `slide-down` | `opacity 0, y -14, scale 1` | `opacity 0, y 10, scale 1` | gentle `320/34/1` | 110ms exit |
| `pop` | `opacity 0, y 0, scale 0.9` | `opacity 0, y 0, scale 0.92` | tactile `500/30/0.8` | 110ms exit |
| `collapse` | 委派 `ToneCollapse` | — | — | — |

- **入场**：先把三通道置于起始帧，再分别 spring 到静止帧；弹簧参数与 Tone
  完全一致（gentle `{ stiffness: 320, damping: 34, mass: 1 }`，tactile
  `{ stiffness: 500, damping: 30, mass: 0.8 }`）。**退场**：三通道
  `timing` 到退场帧，110ms（`TONE_DURATIONS.micro`），ease
  `cubic-bezier(0.4, 0, 1, 1)`。
- **减弱动效**（`reduced` 或系统减弱动效）：不移动也不缩放，仅 `opacity`
  0 → 1 入场、1 → 0 退场，各 120ms ease-out。**瞬时**（`instant`）：直接置于
  静止帧或立即卸载，0ms。
- **生命周期**：`show` 为 `false` 且没有正在进行的退出时，包装 View 不在树中；
  `show` 变为 `true` 时以入场起始帧挂载并播放入场；`show` 变为 `false` 时保持
  挂载播放退场，落定后卸载。**首次渲染即 `show=true`** 时直接呈静止状态，不播
  放入场（对应 AnimatePresence `initial={false}`）。
- **打断与反向**：入场中隐藏会在当前通道值上开始退场（不跳回起点）；退场中
  以同一 key 再次显示会打断退场，从当前值 spring/淡回静止；退场中换成另一个
  `triggerKey` 则等待退出落定后再挂载新 key 进入。
- **`triggerKey`**：`show` 保持 `true` 而 key 变化时，按 `mode="wait"` 先让旧
  内容退场，落定后移除旧子树，再以新 key 重新挂载并从入场起始帧进入（内部
  状态随子树重置）。key 为 `undefined` 时使用 `"tone-presence"`。
- **`variant="collapse"`**：直接把 `show` 交给 `ToneCollapse`（不经过 motion
  通道），包装根即 collapse 根；组合进同一个包装层级。

**ToneCollapse 折叠**：根裁剪（`overflow: hidden`）并拥有高度与透明度：

| 状态 | 高度 | 透明度 | 高度动画 | 透明度过渡 |
|---|---|---|---|---|
| 展开（完整动效） | 自然高度（`height` 未设置） | 1 | 布局动画 180ms ease-out | 180ms ease-out |
| 收起（完整动效） | 0 | 0 | 布局动画 120ms ease-exit | 120ms ease-exit |
| 减弱动效 | 立即 0 / 自然高度 | 0 ↔ 1 | 无（几何瞬时） | 120ms ease-out |
| 瞬时 | 立即 0 / 自然高度 | 0 / 1 | 无 | 无 |

- 完整动效下切换高度前对根调用 `ViewRef.animateLayout({ type: "bezier",
  bezier: [0.23, 1, 0.32, 1], duration: 180 })`（展开）或
  `[0.4, 0, 1, 1], duration: 120`（收起）；根与内部子树的帧由 NSH 原生动画
  推移，内部内容保持自身高度（`flexShrink: 0`）不被压缩重排。
- 收起态根 `pointerEvents: "none"`、`accessibilityElementsHidden` 与
  `importantForAccessibility="no-hide-descendants"`；`open` 为 `false` 时立即
  对指针与读屏隐藏，而视觉折叠按过渡时长完成。
- `unmountOnExit`（默认 `false`）：关闭时子树留在树中（高度 0 裁剪），展开时
  直接显示。为 `true` 时关闭态不渲染子树；从关闭展开会先挂载（关闭帧），下一
  帧（16ms）再切换高度/透明度播放入场；收起落定后卸载子树（卸载先于
  `onTransitionDone(false)`）。
- `onTransitionDone(open)`：每次 `open` 变化在过渡落定后调用一次（展开
  180ms、收起 120ms、减弱 120ms、瞬时同步）；`open` 未变化（如仅切换
  `unmountOnExit`）不回报。
- `innerStyle` / `innerClassName` / `innerClass` 作用于内部裁剪容器（如需要
  内边距请放在这里而非根，以免根高度 0 时仍被内边距撑开）。

```tsx
import { signal } from "nsh";
import { ToneButton, ToneCollapse, TonePresence, Text, View } from "nsh";

function Notice() {
  const open = signal(true);
  const openDetails = signal(true);
  return (
    <View style={{ gap: 10 }}>
      <ToneButton size="sm" variant="secondary" label={open() ? "Hide" : "Show"} onPress={() => open.set(!open())} />
      <TonePresence show={open()} variant="fade-scale" triggerKey="notice">
        <Text>Animated presence surface</Text>
      </TonePresence>
      <ToneCollapse open={openDetails()} onTransitionDone={(v) => console.log("settled", v)}>
        <Text>Zero-reflow collapse body</Text>
      </ToneCollapse>
    </View>
  );
}
```

## API — TonePresence

`TonePresence`（别名 `Presence`；props 类型 `TonePresenceProps` /
`PresenceProps`；变体类型 `TonePresenceVariant` / `PresenceVariant`）：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `show` | `boolean` | — | 是否显示；变为 `false` 时先播放退场再卸载（必填） |
| `variant` | `"fade-scale" \| "slide-up" \| "slide-down" \| "collapse" \| "pop"` | `"fade-scale"` | 进退场预设；`collapse` 委派 `ToneCollapse` |
| `triggerKey` | `string \| number` | `"tone-presence"` | 变化时等待退出并重挂载新 key 进入 |
| `className` / `class` | `string` | — | 包装（或 collapse 根）附加类名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到包装根样式（NSH 新增） |
| `testID` | `string` | — | 包装根（或 collapse 根）testID |
| `children` | `JSX.Element \| JSX.Element[]` | — | 进退场内容；纯字符串请包在 `<Text>` 中 |

## API — ToneCollapse

`ToneCollapse`（别名 `Collapse`；props 类型 `ToneCollapseProps` /
`CollapseProps`）：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 展开或者收起（必填） |
| `innerClassName` / `innerClass` | `string` | — | 内部裁剪容器类名 |
| `unmountOnExit` | `boolean` | `false` | 收起落定后卸载子树；关闭态不渲染子树 |
| `onTransitionDone` | `(open: boolean) => void` | — | 每次 `open` 变化落定后回调一次 |
| `className` / `class` | `string` | — | 根附加类名 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根样式（NSH 新增；内边距放 `innerStyle`） |
| `innerStyle` | `Live<ViewStyle \| undefined>` | — | 内部裁剪容器样式（NSH 新增） |
| `testID` | `string` | — | 根 testID；内部裁剪容器 `${testID}-inner` |
| `children` | `JSX.Element \| JSX.Element[]` | — | 折叠内容；纯字符串请包在 `<Text>` 中 |

## testID

- `TonePresence`（非 collapse）：`testID` 即包装 View；隐藏退场并卸载后不存在。
- `TonePresence variant="collapse"`：`testID` 为 collapse 根，内部容器
  `${testID}-inner`。
- `ToneCollapse`：`testID` 为根，内部容器 `${testID}-inner`。

## look 导出与纯函数

`packages/tone/src/looks/presence.ts` 并导出：

- 常量：`PRESENCE_COLLAPSE_ENTER_MS`（180）、`PRESENCE_COLLAPSE_EXIT_MS`
  （120）、`PRESENCE_REDUCED_MS`（120）、`PRESENCE_EXIT_MS`（110）、
  `PRESENCE_PAGE_TRAVEL`（14）、`PRESENCE_ENTER_FRAME_MS`（16）、
  `PRESENCE_GENTLE_SPRING`（`{ stiffness: 320, damping: 34, mass: 1 }`）、
  `PRESENCE_TACTILE_SPRING`（`{ stiffness: 500, damping: 30, mass: 0.8 }`）、
  `PRESENCE_EASE_OUT_CSS`（`cubic-bezier(0.23, 1, 0.32, 1)`）、
  `PRESENCE_EASE_EXIT_CSS`（`cubic-bezier(0.4, 0, 1, 1)`）。
- `resolvePresenceVariant(variant?)`：已知变体原样返回，其它值回退
  `"fade-scale"`。
- `resolvePresenceMotion(variant?, state?)`：按 `{ reduced?, instant? }` 返回
  `{ variant, reduced, instant, enterFrom, animate, exitTo, spring?, enterMs,
  exitMs }`；`collapse` 变体返回 fade-scale 通道（组件层对 `collapse` 走另一
  分支）；瞬时返回全静止帧、`enterMs/exitMs: 0`；减弱返回 opacity-only
  120ms；完整返回上表通道、弹簧与 110ms 退场。
- `presenceLook(options?)`：`{ axis, state, variant, motion, rootStyle,
  collapseRootStyle(visualOpen, interactive?), collapseInnerStyle }`；
  `collapseRootStyle` 给出裁剪根（`overflow: hidden`、高度 0/自然、透明度
  1/0、`pointerEvents`、透明度过渡属性与时长/曲线，瞬时省略过渡）。

类型：`TonePresenceVariant`、`PresenceChannels`、`PresenceSpring`、
`PresenceMotion`、`PresenceLookOptions`。

## 行为与无障碍

- 颜色全部来自主题 token（折叠本身无自有表面/文字色，只组合内容；透明根与
  子内容随 `setColorScheme` 重着色）。
- `ToneCollapse` 关闭时对读屏隐藏（`accessibilityElementsHidden` +
  `importantForAccessibility="no-hide-descendants"`）并拒绝指针；`open` 为
  `true` 时恢复。
- 动效尊重 `ToneThemeScope` / 全局 `motion` 三档与系统 `reduceMotion()`；减弱
  与瞬时均以 `PRESENCE_REDUCED_MS`/0ms 区分。
- `triggerKey` 切换会真正卸载并重挂载子树；退场进行中同一 key 重新显示会从
  当前通道值反向（不卸载）。NSH 的 `children` 是响应式绑定，若父级在同一
  信号批次更新 key 与内容，退场阶段绑定的内容可能已更新为新内容，落定后旧
  子树卸载并以新 key 从入场帧进入。
- `onTransitionDone` 与卸载顺序：收起落定先卸载（`unmountOnExit`）再回调
  `onTransitionDone(false)`；展开回调在入场动画落定后。
- `inert`/`aria-hidden`/HTML 事件（`onTransitionEnd`）不适用：NSH 无 DOM 属性；
  组件不接收 HTML rest、`ref` 或 `data-*`。

## 实测

- 组件测试 `tests/components/presence.test.tsx` 4/4（入口
  `tests/components/entries/presence.tsx`，1120×900，`platform: "linux"`）：
  - 纯函数/常量：变体回退、所有通道起止值、gentle/tactile 弹簧、110/120/180ms
    与 16ms 帧、减弱 120ms opacity-only、瞬时静止与 0ms。
  - `TonePresence`：初始隐藏（无包装、无内容、无挂载日志）；打开后挂载并
    opacity 到达 1；`triggerKey` 切换记录旧卸载再新挂载（挂载 2 次、卸载 1
    次、文本 `alpha → beta`、旧解散早于新挂载）；fade-scale / slide-up /
    slide-down / pop 每个变体均可进退场；40ms 打断入场的 Race 最终卸载；退场
    40ms 后再次显示的 Reverse 保持挂载（无卸载、opacity 回到 1）。
  - `ToneCollapse`：初始高度 0 裁剪不可布局且读屏不可见但子树已挂载；展开后
    根出现、opacity 1、内容高度 >24、后随兄弟下移 >24；收起后根再次裁剪为
    null、读屏隐藏、子树未卸载、兄弟复位；`unmountOnExit` 关闭态不存在子树、
    展开挂载、收起卸载（卸载日志早于 `colu:false`）且仅挂载一次；
    `TonePresence variant="collapse"` 复用 collapse 根与 `-inner`（高度 >24），
    读屏文本出现/隐藏。
  - `ToneThemeScope motion="instant"`：presence 与 collapse 直接切换并回报
    `colinst:true/false`。
  - 减弱动效应用（`reducedMotion: true`）：presence 显隐、collapse 展开/收起
    及回调正常；深色应用与实时切换 scheme 后卡片 token 为
    `#171719ff`/`#262629ff`（由 `#ffffffff` 切换），presence 正常显示。
- 截图：`gallery/src/shots/presence.tsx` 760×244（web trim 712×191 内容底
  219，定高 244；light/dark 目检）；`gallery/src/demos/presence.tsx` 交互
  demo（variant 分段、Show/Hide、Zero-reflow collapse 与状态行）加入
  `gallery/App.tsx` 新卡片（位于 Morph Card 右侧同排，画廊高度不变：
  headless 19880 / web 19210；footer y headless 19833 / web 18974）。
- 门禁：look-guard 3/3；`node scripts/tone.mjs audit` 0 违规；strict gate
  PASS（115/222）。

## 与 Tone 差异

- **实现机制**：Tone 使用 `motion/react` 的 `AnimatePresence mode="wait"`
  与 `motion.div`，折叠用 CSS `grid-template-rows: 0fr → 1fr`；NSH 版用
  `createMotion()` 的 `opacity/translateY/scale` AnimatedValue 通道 +
  `AnimatedValue.timing/spring` + `Easing.bezier` 手动驱动生命周期，折叠用
  NSH 布局动画（`animateLayout`）驱动自然高度 + opacity 样式过渡。无 CSS
  transitionend 监听，落定由定时器与动画 Promise 判定。
- **首帧入场**：折叠新挂载子树用 16ms 定时器 (`PRESENCE_ENTER_FRAME_MS`) 代替
  双重 `requestAnimationFrame`；首次渲染即 `open=true` 直接呈展开态。
- **入口动画首渲染**：`TonePresence` 首次渲染 `show=true` 不播放入场（与
  AnimatePresence `initial={false}` 一致）；`instant` 模式直接到位。
- **折叠收起卸载时机**：Tone 以 `transitionend` 或 220ms 兜底定时器卸载；
  NSH 版以退出时长 120ms（减弱 120ms、瞬时 0ms）定时器卸载，`onTransitionDone`
  在卸载之后回调；`open` 未变化时切换 `unmountOnExit` 不触发回调。
- **隐藏语义**：Tone 用 `aria-hidden`、`inert` 与 `pointer-events-none`；NSH
  版用 `accessibilityElementsHidden` + `importantForAccessibility=
  "no-hide-descendants"` + `pointerEvents: "none"`（无 DOM `inert` 属性）。
- **DOM/React 特性**：无 HTML rest 透传、`ref`、`onTransitionEnd`、`data-*`、
  `innerClassName` 外的 HTML `className` 透传；新增 NSH 的 `class`、`style`、
  `innerClass`、`innerStyle`、`testID`（collapse 内部 `-inner`）与 `unmountOnExit`
  关闭态不渲染子树。
- **触发器键切换**：等待旧内容退场后卸载旧子树、以新 key 重新挂载并入场
  （mode wait）；退场中同一 key 重新显示会打断退场反向回弹；不同 key 在退场
  中只更新待进入 key。NSH 的 `children` 为响应式绑定，退场阶段可能已显示新
  内容（无法像 React 快照旧 JSX 子树）。
- **子内容**：NSH 中纯字符串必须包在 `<Text>` 内（组件不自动包装），字符串
  内不得含 HTML 标签（TONE-014）。
- **范围**：同文件上游还导出 `usePresence`、`useSlidingIndicator`、
  `ToneSceneReveal`、`ToneRevealItem`、`ToneAnimatedBar`、`ToneTextMorph`；
  本条目按注册表范围只实现 `TonePresence`（含 `collapse`）与 `ToneCollapse`，
  其余工具未导出。
