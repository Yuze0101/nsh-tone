---
title: Mobile Nav Stack 移动端导航栈
description: ToneMobileNavStack — Tone UI 移动端导航栈，基于 NSH createNavStack / NavStack / NavPage 与 looks/mobile-nav-stack.ts mobileNavStackLook：受控 stack 页面数组（key/title/render）、原生推入/弹出、页面保活、slide 过渡、前台页抬升阴影、返回键/浏览器返回/系统侧滑返回与 onPop、tone-bg 表面、contained 受限容器与 locale 无障碍标签。
order: 57
group: core
---

# Mobile Nav Stack 移动端导航栈

`ToneMobileNavStack` 是 Tone 的移动端导航栈：调用方传入受控的页面
数组（自栈底到栈顶，最后一项是当前前台页），Tone 在 Web 上用自定义
`motion` 视差与 Pointer 边缘拖拽实现推入/弹出。NSH 自带原生导航栈
（iOS `UINavigationController`、Android 预测式返回、桌面/Web 页面栈、
返回键与浏览器返回），因此本组件把 Tone 的 `stack` / `onPop` 模型映射到
`nsh/base` 的 `createNavStack` / `NavStack` / `NavPage`，由 NSH 原生
负责页面保活、推入/弹出过渡、返回键与系统侧滑返回，`looks/mobile-nav-stack.ts`
的 `mobileNavStackLook` 负责表面样式（全部 `tone-*` token，无颜色字面量，
随 `setColorScheme` / `ToneThemeScope` 实时切换）。

- **Stack 模型**：`stack: ToneMobileNavEntry[]`，每项
  `{ key, title?, render }`，自栈底到栈顶排列；`key` 在栈内唯一（路由对象
  按 key 复用，页面保活与状态保留依赖它）。`render()` 渲染整页内容（包括
  应用自己的页面头部，与 Tone 在 entry 内渲染 `ToneMobileHeader` 的用法
  一致）；`title` 用于 iOS/Android 系统导航栏标题与页面无障碍标签。
  `stack` 为空时只渲染带标签的空根容器（不挂载页面），与 Tone 返回
  `null` 的占位语义对应。
- **受控同步**：组件内部用 `createNavStack` 持有路由，并在 `effect` 中
  响应 `stack` 属性变化：key 序列变化时调用 `nav.setRoutes` 同步路由
  （复用同 key 的路由对象，保留已有页面与状态）；属性驱动的 push / pop /
  jump 只更新视图，**不会**触发 `onPop`。`render` 与 `title` 通过内部
  `entries` signal 保持最新。
- **推入/弹出与过渡**：`NavPage` 使用 `animation="slide"`：桌面/Web 也
  以滑动进入/离开（替代 Tone 的 `motion` 推入 300ms / 弹出 220ms 曲线），
  NSH 原生遵循系统减弱动效设置。只有栈顶页面在前台可见；被覆盖页面由
  NSH 保活但不在屏幕/无障碍树中（实测桌面端只显示栈顶页）。`depth > 1`
  时前台页面带 `toneFinishes().elevation.shadowLg` 抬升阴影（实测两层
  阴影），栈底页面无阴影。
- **返回与 `onPop`**：桌面/Web 的返回键（Escape、Alt+Left、鼠标返回
  键）、浏览器返回，以及系统的 `app.back()` 都由 NSH 原生弹出栈顶页面并
  回调 `NavStack` 的 `onChange`；组件检测到路由 key 序列变化且不是属性
  同步引起时调用 `onPop()`，由父层把 `stack` 更新为新的栈。受控改变
  `stack` 属性（父层 push/pop/跳回根页）不会调用 `onPop`。缺少 `onPop`
  时原生返回键仍会弹出内部路由（受控属性随后可重新同步），但系统侧滑
  返回关闭（与 Tone `canSwipeBack` 需 `onPop` 一致）。
- **侧滑返回（`edgeSwipeBack`）**：默认 `true`。`edgeSwipeBack !== false`
  **且** 栈深 > 1 **且** 提供 `onPop` 时 `NavPage` 开启
  `popOnSwipe`，即 iOS 侧滑返回 / Android 预测式返回；`edgeSwipeBack={false}`
  只关闭手势，返回键与 `app.back()` 仍可弹出（实测：`edgeSwipeBack=false`
  时 `onPop` 仍被调用）。`edgeWidth`（默认 28）与 `popThreshold`
  （默认 0.35）为 Tone API 对齐保留；NSH 原生手势自管触发边缘与阈值，
  这两个值当前不转发。
- **表面与布局（`contained`）**：`contained` 默认 `true`（与 Tone 源码
  一致）：根容器 `width: "100%"`、`minWidth: 0`、`overflow: "hidden"`、
  `height: "100%"`、`backgroundColor: tone-bg`、`position: "relative"`；
  `contained={false}` 时改为 `flex: 1` + `minHeight: windowSize().height`
  （近似 Tone 的 `min-h-dvh`，实测 800 高窗口下根高 800，在 100pt 的父
  容器中被裁剪）。`NavStack` 填充剩余高度（`flex: 1`、`width: "100%"`、
  `minHeight: 0`），`NavPage` 与页面 body 均为 `flex: 1`、`minWidth: 0`、
  `minHeight: 0`、`backgroundColor: tone-bg`，页面内容 `entry.render()`
  获得完整页面空间。实测 340×360 预览框（1pt 边框）内根与页面均为
  338×358。浅色 `tone-bg` `#ffffffff`，深色 `#0a0a0bff`。
- **无障碍与本地化**：根 View 的 `accessibilityLabel` 默认为
  `"Mobile navigation stack"`，`locale` 以 `zh` 开头时为
  `"移动端导航栈"`（可被 `accessibilityLabel` 覆盖；`locale` 变化响应式
  更新，实测切换）；每页 body 的 `accessibilityLabel` 为 entry 的
  `title`（实测 `Explore` / `Route Detail`）。`entry.title` 同时传给
  `NavPage title` 作为 iOS/Android 系统标题。`class` / `className` 合并
  到根，`style` 经 look options 最后合并；`testID` 暴露根
  `${testID}`，派生 `${testID}-stack`、`${testID}-page-${key}`、
  `${testID}-body-${key}`。
- **页面头部**：Tone 的 `ToneMobileNavStack` 不绘制头部，由 entry 内的
  `ToneMobileHeader` 提供；NSH 版保持同样分工——桌面/Web 上
  `entry.render()` 自己绘制头部（例如画廊 demo 的 52pt 头部，返回按钮
  使用 `‹` 字形 + 无障碍名 `Back`），iOS/Android 可用系统导航栏标题
  并省略自绘头部。`ToneMobileHeader` 属于独立的移动端组件条目。
- **与 Tone 的差异**：
  - 无自研 `motion`/`AnimatePresence` 视差：不渲染底层页面视差
    （-26%）与 scrim、不自绘前景页面跟手位移；推入/弹出由 NSH 原生
    `NavPage animation="slide"`（移动端为系统过渡/手势）完成。
  - 无 Pointer 边缘拖拽（Tone 在 Web 自实现）：Web/桌面的边缘拖拽返回
    不可用，改用返回键、鼠标返回键、浏览器返回与 `app.back()`；iOS/Android
    使用 NSH 原生侧滑/预测式返回。
  - `edgeWidth` / `popThreshold` 仅保留 API 形态；无 `triggerToneHaptic`
    触感反馈、无 RTL 专用偏移（交给 NSH 布局方向）。
  - 返回键/浏览器返回在缺少 `onPop` 时仍会弹出内部路由（Tone 的栈完全
    由外部控制；此处为 NSH 原生行为）。
  - entry 的 `key` 必须唯一；不支持的重复 key 页面栈。Tone 的
    `onPop` 也可由手势触发，这里统一由原生返回后的路由变化回调。

## 用法

```tsx
import { signal } from "nsh";
import { ToneMobileNavStack, type ToneMobileNavEntry } from "nsh-tone";

const depth = signal(1);
const stack = (): ToneMobileNavEntry[] => [
  {
    key: "root",
    title: "Explore",
    render: () => <ExploreScreen onOpen={() => depth.set(2)} />,
  },
  ...(depth() >= 2
    ? [{ key: "detail", title: "Route Detail", render: () => <DetailScreen /> }]
    : []),
];

<ToneMobileNavStack
  stack={stack()}
  onPop={() => depth.set(Math.max(1, depth() - 1))}
  edgeSwipeBack
  locale="zh"
/>;
```

## Props 速查

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `stack` | `ReadonlyArray<ToneMobileNavEntry>` | — | 栈底到栈顶的页面；末项为前台页；key 唯一 |
| `onPop` | `() => void` | — | 用户原生返回（返回键、浏览器返回、侧滑返回）弹出后调用；父层需同步 `stack` |
| `edgeSwipeBack` | `boolean` | `true` | 开启原生侧滑/预测式返回（需栈深 > 1 且有 `onPop`） |
| `edgeWidth` | `number` | `28` | Tone API 对齐保留；原生手势自管边缘区 |
| `popThreshold` | `number` | `0.35` | Tone API 对齐保留；原生手势自管阈值 |
| `contained` | `boolean` | `true` | `true` 填满容器（`height: "100%"`）；`false` `flex: 1` + 最小窗口高 |
| `locale` | `string` | — | `zh*` 根默认无障碍标签为中文 |
| `class` / `className` / `style` / `testID` / `accessibilityLabel` | — | — | 根样式、测试与无障碍定位 |

`ToneMobileNavEntry`: `{ key: string; title?: string; render: () => JSX.Element }`。

## 验证记录

- 组件测试 `tests/components/mobile-nav-stack.test.tsx` **2/2**，入口
  `entries/mobile-nav-stack.tsx`（840×900）、`mobile-nav-stack-edge.tsx`、
  `mobile-nav-stack-nopop.tsx`、`mobile-nav-stack-variants.tsx`：340×360
  预览框内根/页面 338×358、浅色 `#ffffffff` 与深色 `#0a0a0bff` 根/页面
  表面、根标签 `Mobile navigation stack` / 切 locale 后 `移动端导航栈`、
  页面标签 `Explore` / `Route Detail`；推入 detail（根隐藏、detail 可见、
  `boxShadow` 2 层、日志 `push:detail · pops 0`）、推入 checkout（detail
  隐藏、2 层阴影、`push:checkout · pops 0`）；程序化 `program:detail` 与
  `program:root` 同步路由且不调用 `onPop`；原生 `app.back()` 弹出并回调
  `onPop`（`pop:2->1 · pops 1`）；外部 `ext:detail` / `ext:root` 同步；
  locale 与深浅色切换响应式恢复；`edgeSwipeBack=false` + `edgeWidth: 36`
  + `popThreshold: 0.5` 时 `app.back()` 仍弹出并记 `pop`；无 `onPop`
  时 `app.back()` 仍弹出到根；空栈根 300×80 仅渲染带标签容器；中文根
  标签；`contained={false}` 根高等于窗口 800 且被 100pt 父框裁剪。
- 画廊 `gallery/src/demos/mobile-nav-stack.tsx` 位于末尾 **Mobile Nav
  Stack 移动端导航栈 卡片**（Prose 之后）：340×320 预览框、Explore →
  Route Detail → Confirm 三页与返回按钮、状态行 `demo-mnav-status`
  `页面 · pops N`；`gallery/App.test.tsx` **3/3**（区段扫描；推入
  Route Detail → Book → Confirm `¥68.00`；返回按钮回到 Route Detail /
  Explore，状态行同步）。新增卡片后 gallery headless 高度 9380→**9890**
  （footer 实测底部 9863），Web 截图 1100×8860→**1100×9350**（footer
  实测底部 9328）。
- 截图：`docs/screenshots/mobile-nav-stack/{light,dark}.png`（760×530）
  目检 Explore 页头部、分区标题、两条路由行、圆角预览框与阴影；浅/深
  两套正常；`docs/screenshots/gallery/{light,dark}.png` 重拍。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` 全仓 227 文件
  **0 违规**（0 MUST · 0 SHOULD）；完整 `node scripts/run-tests.ts` ALL
  PASS 17/17；strict 门禁 0 违规。
