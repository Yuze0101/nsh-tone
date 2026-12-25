---
title: 页面转场容器
description: TonePageTransition —— Tone UI 的路由无关空间页面转场容器（C 类：NavStack + sharedElement）：`transitionKey` 变化时播放平静的 sibling/fade 交叉淡入或克制的 14pt 前进/后退位移（进入 180ms out 曲线，退出 120ms exit 曲线；前进退至 −6pt、后退退至 +10pt；RTL 镜像方向），`mode="enter"` 立即切换而 `mode="presence"` 先退出再进入，`none`/瞬时无动画直接切换，减弱动效 120ms 仅淡入淡出无位移，首次渲染落定；`resolveToneNavDirection` 从路径名推导 forward/back/sibling；`viewTransitionName` 映射为 NSH `sharedElement`；View Transition 辅助函数（`startToneViewTransition`、`useToneViewTransition`）保留 Tone API 并同步应用更新。
order: 114
group: core
---

# 页面转场容器

`TonePageTransition` 是 Tone 的路由无关空间页面转场容器。传入 `transitionKey`（路径名或视图 id）与 `kind`：同一顶级分区内进入更深层级时以克制的 14pt 方向滑动入场并在 180ms 内落定；返回更浅层级则反向；同级路由或不同分区原地交叉淡入。它使用 NSH `createAnimatedValue` 时间通道（无 `motion/react`），支持 RTL，并提供 `enter`、`presence` 两种模式以及 `none`/瞬时直接切换。

Tone 还导出导航方向与 View Transition 辅助函数（`resolveToneNavDirection`、`startToneViewTransition`、`useToneViewTransition`）。NSH 没有浏览器 View Transitions API，因此这些辅助函数保留签名并同步应用更新（与 Tone 在缺少 `document.startViewTransition` 时的回退一致）。

## 空间方向

`splitToneNavSegments(pathname)` 去除查询/哈希，剥离一个前导区域前缀（`/zh-tw`、`/zh`、`/en`、`/ja`、`/ko`、`/fr`、`/de`、`/es`、`/pt`、`/ar`，大小写不敏感，仅当后接 `/` 或路径结尾——因此 `/arabic` 与 `/arg` 不会被剥离），按 `/` 切分并去掉空段。

`resolveToneNavDirection(fromPath, toPath)`：

| 条件 | 结果 |
|---|---|
| 任一路径没有段（`/`、`/en`、`/en/`） | `"sibling"` |
| 首段不同（如 `/system` ↔ `/components/button`） | `"sibling"` |
| 同一首段下 `to` 段数更多 | `"forward"` |
| 同一首段下 `to` 段数更少 | `"back"` |
| 深度相同 | `"sibling"` |

查询/哈希与区域前缀不影响深度（`/docs` → `/en/docs/a` 为 forward；`/en/components/a` → `/components/b` 为 sibling）。

## 动效

| 类型 | 进入位移（LTR；RTL 镜像） | 退出位移（LTR；RTL 镜像） | 进入 / 退出 |
|---|---|---|---|
| `sibling`（默认）、`fade` | 0 | 0 | 仅透明度，180ms out 曲线 / 120ms exit 曲线 |
| `forward` | +14pt → 0 | −6pt（`-round(14 × 0.45)`） | 180ms out 曲线 / 120ms exit 曲线 |
| `back` | −14pt → 0 | +10pt（`round(14 × 0.7)`） | 180ms out 曲线 / 120ms exit 曲线 |
| `none` | 0（普通容器） | 0 | 0ms 直接切换 |
| 减弱动效（除 `none` 外任意类型） | 0 | 0 | 两侧仅透明度，120ms out 曲线 |
| 瞬时动效（任意类型） | 0（普通容器） | 0 | 0ms 直接切换 |

- **曲线**：进入使用 Tone out 曲线 `cubic-bezier(0.23, 1, 0.32, 1)`；退出使用 exit 曲线 `cubic-bezier(0.4, 0, 1, 1)`；减弱两侧均用 out 曲线。时长：页面进入 `180ms`（`--tone-dur-page-enter`）、页面退出 `120ms`（`--tone-dur-page-exit`）、减弱淡入淡出 `120ms`。
- **模式**：
  - `mode="enter"`（默认）：`transitionKey` 变化时旧内容立即卸载，新场景从 `opacity 0`、`x = travel` 开始缓动到 `opacity 1`、`x 0`（高度立即采用新内容）。
  - `mode="presence"`：当前场景先退出（120ms 内 `opacity → 0`、`x → exit`）并卸载，之后新场景才挂载并进入（180ms）——对应 `AnimatePresence mode="wait"`。退出期间的键变化会更新待进入场景，退出落定后再挂载进入。
- **首次渲染**已落定（`initial={false}`）：挂载时无入场动画；仅键变化触发动画。
- **减弱动效**来自环境动效状态（`ToneThemeScope motion="reduced"` 或系统偏好）：`enter` 与 `presence` 两种模式下均为 120ms 仅透明度淡入淡出、无位移。
- **瞬时**（`ToneThemeScope motion="instant"`）与 `kind="none"` 渲染普通容器：children 原地更新，无动画也不重新挂载（0ms 直接切换）。

## 场景与布局

- **动画分支**：外层根 `View`（`testID`、`minWidth: 0`）承载已挂载场景；场景 `View` 携带用户 `class`/`style`、`sharedElement={viewTransitionName}` 以及绑定到场景 `AnimatedValue` 通道的 `opacity`/`translate`。新场景 id 递增（`-scene-<id>`）。
- **普通分支**（`kind="none"` 或瞬时）：根 `View` 自身携带 `testID`、`class`/`style` 与 `sharedElement`，直接渲染 `props.children`；不存在场景包装层，内容原地更新。
- **内容快照**：与 `ToneTransitionPanel` 相同，NSH 无 React 元素保留，因此按 `transitionKey` 变化捕获 `children`。页面变化时请更新 `transitionKey`；页面内容内部读取的信号保持响应（已在重新挂载与深色方案切换中验证）。在动画与直接切换模式之间切换时，会以静止的新快照重置场景。
- **`viewTransitionName` → `sharedElement`**：不使用 CSS `view-transition-name`，而是把名称传给页面根上的 NSH 原生 `sharedElement` 属性，使 `NavStack` 推入/弹出时可将页面与同键视图配对。
- **清理**：卸载时停止所有通道；切换到直接切换模式会使在途退出回调失效。

## View Transition 辅助函数

- **`startToneViewTransition(update, options?)`**：NSH 没有 `document.startViewTransition`。该函数同步调用 `update()`（与 Tone 在 View Transitions 不可用或 `kind` 为 `"none"` 时的回退路径一致）并返回 `null`。`options.kind` 与 `options.types` 为 API 兼容而接受。异步更新不会被等待（Tone 同样使用 `void update()`）。
- **`useToneViewTransition()`**：返回 `{ start, isSupported, reduced }`，均为响应式访问器：
  - `isSupported()` 在 NSH 上始终为 `false`；
  - `reduced()` 读取环境动效状态（`useToneMotion().state().reduced`）；
  - `start(update, options?)` 调用一次 `update()` 并返回 `null`（减弱动效下仍走提前返回路径，与 Tone 一致）。

## API —— TonePageTransition

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `transitionKey` | `string \| number` | — | 当前页面/路由标识；变化时驱动转场 |
| `kind` | `"sibling" \| "forward" \| "back" \| "fade" \| "none"` | `"sibling"` | 空间关系与位移；`"none"` 为普通 0ms 容器 |
| `mode` | `"enter" \| "presence"` | `"enter"` | 仅入场切换或先退出再入场等待 |
| `viewTransitionName` | `string` | — | 共享元素键，映射为页面根上的 NSH `sharedElement` |
| `className` / `class` | `string` | — | 动画页面/场景根额外 class |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到页面/场景根的额外样式（`minWidth: 0`） |
| `locale` | `string` | NSH `locale()` | NSH 扩展：RTL 镜像所用区域标签 |
| `testID` | `string` | — | NSH 扩展：根 id；动画场景追加 `-scene-<id>` |
| `children` | `JSX.Element \| JSX.Element[] \| null` | — | 当前键的页面内容（裸字符串请包 `<Text>`） |

别名：`PageTransition`（同时为默认导出）、`TonePageTransitionKind` / `PageTransitionKind`、`TonePageTransitionMode` / `PageTransitionMode`、`TonePageTransitionProps` / `PageTransitionProps`、`ToneViewTransitionHandle` / `PageTransitionHandle`、`ToneViewTransitionOptions`、`ToneViewTransitionApi`。

## testID

| 后缀（前缀为 `testID`） | 元素 |
|---|---|
| （根 `testID` 本身） | 动画模式下的外层根；直接切换模式下为普通容器自身 |
| `-scene-<id>` | 动画场景包装层（id 从 1 起，每次新场景递增） |

## look 导出与纯函数

`packages/tone/src/looks/page-transition.ts`：

- **常量**：`PAGE_TRANSITION_KINDS`、`PAGE_TRANSITION_TRAVEL`（14）、`PAGE_TRANSITION_FORWARD_EXIT`（−6）、`PAGE_TRANSITION_BACK_EXIT`（10）、`PAGE_TRANSITION_ENTER_MS`（180）、`PAGE_TRANSITION_EXIT_MS`（120）、`PAGE_TRANSITION_REDUCED_MS`（120）、`PAGE_TRANSITION_ENTER_EASING`、`PAGE_TRANSITION_EXIT_EASING`、`PAGE_TRANSITION_REDUCED_EASING`。
- **纯函数**：`splitToneNavSegments`、`resolveToneNavDirection`、`resolvePageTransitionKind`、`resolvePageTransitionMode`、`resolvePageTransitionDirection`、`resolvePageTransitionTravel`、`resolvePageTransitionExit`、`resolvePageTransitionMotion`。
- **类型**：`TonePageTransitionKind`、`TonePageTransitionMode`、`TonePageTransitionNavDirection`、`PageTransitionMotionState`、`PageTransitionMotionSpec`、`PageTransitionLookOptions`。
- `pageTransitionLook(options?)` 返回 `axis`、`state`、`kind`、`locale`、`dir`、`rtl`、`motion`、`travel`、`exit`、`cut`、`wrapperStyle` 与 `rootStyle`。
- **UI 辅助**（`packages/tone/src/ui/page-transition.tsx`）：`startToneViewTransition`、`useToneViewTransition`。

## 测量

- `tests/components/page-transition.test.tsx` 2/2 通过：（1）常量、路径分段（区域/查询/哈希/空段）、跨分区与深度导航方向、kind/mode/方向解析、各 kind/RTL/减弱/瞬时的位移与退出偏移、完整/减弱/瞬时/`none` 动效规格与缓动副本、`startToneViewTransition` 同步更新与 null 句柄（同步/异步回调）；（2）初始落定页面高度 100/110/90/84/76/80pt、页面内实时计数器、A→B→C→A 进入切换高度 70/90/100、kind 轮换 forward/back/fade、深色 token 在重挂载与 kind 变化后更新、presence 等待模式（sibling、forward、切换 enter 再切回）、`none` 容器、减弱 forward 进入与减弱 back presence、瞬时直接切换、`useToneViewTransition`（`supported:false`、按作用域的 `reduced`、`start` 记录 `null:1`）。另在真实浏览器目标上以实际动画通过（2/2）。
- 截图：`docs/screenshots/page-transition/{light,dark}.png` 760×461（web 目标；内容 696×411 + 24pt 边距，双色目检）。画廊在 Transition Panel 后新增 **Page Transition 页面转场容器** 卡片：画廊高度 headless footer 21778 → 21850（高 21825 → 21897）、web 20936 → 21008（1100×21008 双色重拍并裁剪卡片/底部目检）。
- look-guard 3/3、audit 456 文件 0 MUST/SHOULD、全量 `node scripts/run-tests.ts` 19/19、strict gate PASS（125/222）。

## 与 Tone 的差异

- **motion/react → 原生时间通道**：Tone 用 `motion.div` 与 `AnimatePresence mode="wait"` 实现 presence。NSH 无虚拟 DOM；容器按 `transitionKey` 将 children 快照为一个场景（presence 模式另有待进入快照），以相同时长与曲线运行 `AnimatedValue.timing`。`enter` 模式下旧场景立即卸载；`presence` 模式下旧场景先退出，退出 Promise 落定后待进入场景再进入。
- **无 View Transitions API**：Tone 的 `startToneViewTransition` 调用 `document.startViewTransition` 并在根上设置 `data-tone-nav-dir`；NSH 无 DOM，因此该辅助函数始终走同步回退（调用 `update()` 并返回 `null`）。`useToneViewTransition` 的 `isSupported()` 恒为 false，`reduced` 为响应式访问器而非布尔快照。动画导航请使用 `TonePageTransition` 或 NSH `NavStack` 页面转场。
- **`viewTransitionName` → `sharedElement`**：NSH 无 CSS `view-transition-name`，该属性作为 NSH 原生 `sharedElement` 键传给页面根。
- **`kind="none"` / 瞬时**：Tone 渲染无 key 的普通 `div`，内容原地更新。NSH 使用同样的普通分支；切回动画模式时以静止的新快照重置场景。Tone 的 `hasMounted` 状态（`initial={false}`）在 NSH 无需模拟：首个场景直接落定，只有键变化才触发动画。
- **减弱动效来源**：Tone 的 `useReducedMotion` 读取系统媒体查询；NSH 读取环境动效状态（`ToneThemeScope motion` / 全局配置 / NSH `reduceMotion()`），因此 `reduced` 也覆盖作用域覆盖。瞬时优先生效并渲染普通直接切换分支。
- **结构**：动画场景位于外层根 `View`（`testID`、`minWidth: 0`）内，用户 `class`/`style` 与 `sharedElement` 位于场景包装层；普通分支直接放在根上。
- **NSH 新增**：`locale`、`testID`（`-scene-<id>`）、`class`、`style`、导出的常量/辅助函数以及包入口上的 `startToneViewTransition` / `useToneViewTransition`。
