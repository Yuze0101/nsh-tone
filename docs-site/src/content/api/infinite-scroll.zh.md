---
title: Infinite Scroll 触底无限加载
description: ToneInfiniteScroll — Tone UI 的列表底部哨兵（bucket B：List/Scroll onScroll + ToneButton + ToneSpinner）：48pt 最小高的居中状态行，四态——加载中（sm 旋转指示器 + 13pt muted 文案、polite `role="status"`）、失败（`role="alert"` 包装 + secondary sm 重试按钮、refresh 图标与错误文案）、到底（260pt 内两侧 1pt 细线夹 13pt muted 文案、polite status）、待加载（ghost sm「加载更多」按钮）；自动触发由 `scrollOffset`/`viewportHeight`（来自外层 `Scroll` 的 `onScroll`）+ 哨兵 `onLayout` 顶部偏移计算（距离视口底 ≤ threshold 默认 180pt，下一帧延迟检查），支持异步加载器内部追踪、in-flight 去重、错误锁存与手动重试、外部 `error` 覆盖、受控 `loading`、`disabled` 暂停；中英文案、深浅色 token。
order: 97
group: core
---

# Infinite Scroll 触底无限加载

`ToneInfiniteScroll` 是 Tone 的视口/容器感知无限加载哨兵，在 NSH 上由
**View/Text + ToneSpinner + ToneButton + 外层 `Scroll` 的 `onScroll`** 组合
（bucket B）。它渲染在信息流底部的 48pt 最小高、16pt 内边距居中状态行，
按状态显示：

- **加载中**：`role="status"` + `accessibilityLiveRegion="polite"` 行，8pt
  间距的 `sm` ToneSpinner（14pt 环，角色 `progressbar`、`busy: true`）与
  13pt/400 muted 文案（默认 `"Loading…"` / 「加载中…」）。
- **失败**：`role="alert"` 包装（无障碍名称即错误文案），内含 secondary `sm`
  ToneButton，带 `refresh-cw` 图标并以错误文案为标签；非空字符串错误（且不是内部
  `"__failed__"` 标记）原样显示，其它 truthy 错误使用 `retryLabel`（默认
  `"Failed · Tap to retry"` / 「加载失败，点击重试」）。点击按钮手动重试。
- **到底**（`hasMore` 为 false）：`role="status"` + polite 行，宽 100%、最大
  260pt 的居中导轨：两条 `flex: 1`、1pt 高、`tone-border-subtle` 底色细线夹着
  13pt/400 muted 且不收缩的文案（默认 `"No more items"` / 「已经到底了」）。
- **待加载**（`hasMore` 为 true 且空闲）：ghost `sm` ToneButton（默认
  `"Load more"` / 「加载更多」），可手动触发加载。

**自动触发（NSH 适配）**：NSH 没有 `IntersectionObserver`，也没有可把 DOM 节点
交给哨兵观察的 `scrollRootRef`；改为由外层 `Scroll` 的 `onScroll` 把内容滚动
偏移与视口高度接入响应式的 `scrollOffset` / `viewportHeight`，哨兵自身的
`onLayout` 提供它在滚动内容中的顶部偏移（要求放在滚动内容的最后）。当
`sentinelTop - scrollOffset <= viewportHeight + threshold` 时（`threshold`
默认 180pt、四舍五入且不小于 0）自动调用 `onLoadMore`。检查通过
`requestAnimationFrame` 延迟到下一帧，让上一页追加行后的 `onLayout` 与新滚动
指标先生效，避免用过期偏移重复加载。未接 `scrollOffset` 时按 `0`，未接
`viewportHeight` 时回退到 `windowSize().height`（整页滚动场景）；此时哨兵一
可见即会触发。`disabled` 暂停自动触发；手动「加载更多」/重试按钮仍渲染，但
在 `disabled` 时不会调用加载器（与 Tone 一致）。

**加载与错误状态**：异步加载器在内部追踪 `loading`（未传受控 `loading` 时）；
同一时刻只允许一个 in-flight 加载。加载器抛出/拒绝时锁存内部错误，自动触发
停止（不循环重试）；手动重试清除锁存并再次加载；受控 `error` 变为 `false`/
`null` 或 `hasMore` 变为 `false` 时清除锁存。外部 `error`（`true` 或字符串）
优先于内部错误。

```tsx
import { signal, View } from "nsh";
import { Scroll } from "nsh";
import { ToneInfiniteScroll } from "nsh-tone";

function Feed() {
  const offsetY = signal(0);
  const viewportH = signal(240);
  return (
    <View style={{ height: 240 }}>
      <Scroll
        style={{ width: "100%", height: "100%" }}
        onScroll={(e) => {
          offsetY.set(e.offset.y);
          viewportH.set(e.size.height);
        }}
      >
        {/* rows ... */}
        <ToneInfiniteScroll
          hasMore={hasMore()}
          scrollOffset={offsetY()}
          viewportHeight={viewportH()}
          threshold={120}
          onLoadMore={loadNextPage}
        />
      </Scroll>
    </View>
  );
}
```

## API — ToneInfiniteScroll

`ToneInfiniteScroll`（默认导出；别名 `InfiniteScroll`、`InfiniteScrollProps`）：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `hasMore` | `boolean` | 必填 | 是否仍有更多页可加载 |
| `onLoadMore` | `() => Promise<void> \| void` | 必填 | 哨兵进入触发阈值（或手动重试/加载更多）时调用 |
| `loading` | `boolean` | — | 受控加载态（覆盖内部 Promise 追踪） |
| `error` | `boolean \| string \| null` | — | 外部错误态/文案（显示内联重试按钮）；`false`/`null` 清除内部锁存错误 |
| `threshold` | `number` | `180` | 距底部多少 pt 提前触发（取整且不小于 0；非法值回退 180） |
| `scrollOffset` | `number` | `0` | 外层 Scroll 的内容滚动偏移（`e.offset.y`；替代 Tone `scrollRootRef`，NSH 新增） |
| `viewportHeight` | `number` | 窗口高度 | 外层 Scroll 视口高度（`e.size.height`；NSH 新增） |
| `loadingLabel` | `string` | 本地化 | 加载中文案覆盖 |
| `endLabel` | `string` | 本地化 | 到底文案覆盖 |
| `retryLabel` | `string` | 本地化 | 默认重试文案覆盖 |
| `loadMoreLabel` | `string` | 本地化 | 待加载按钮文案覆盖 |
| `disabled` | `boolean` | `false` | 暂停自动触发（并阻止手动加载调用） |
| `locale` | `string \| (() => string \| undefined)` | NSH `locale()` | 文案语言（`zh*` 为中文） |
| `class` / `className` | `string` | — | 根附加类 |
| `accessibilityLabel` | `string \| null` | — | 哨兵行无障碍名称（NSH 新增） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到根状态行样式（NSH 新增） |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

测试 id 后缀：`-loading`、`-spinner`、`-loading-text`、`-error`、`-retry`、
`-end`、`-end-line-start`、`-end-text`、`-end-line-end`、`-load-more`。

## Look 导出（`looks/infinite-scroll.ts`）

- 常量/类型：`InfiniteScrollLabels { loadingLabel?, endLabel?, retryLabel?,
  loadMoreLabel? }`、`ResolvedInfiniteScrollCopy { loading, end, retry,
  loadMore }`、`InfiniteScrollLookOptions { style? }`。
- 纯函数：
  - `resolveInfiniteScrollCopy(locale?, labels?)` —— 使用 `??` 合并覆盖（空
    字符串覆盖保留），zh/en 默认：`加载中…`/`Loading…`、`已经到底了`/`No more
    items`、`加载失败，点击重试`/`Failed · Tap to retry`、`加载更多`/`Load more`；
  - `resolveInfiniteScrollThreshold(threshold?)` —— 有限数字 → `max(0,
    round(threshold))`，否则 180；
  - `shouldTriggerInfiniteScroll(sentinelTop, scrollOffset, viewportHeight,
    threshold)` —— 全部有限且 `viewportHeight > 0` 时
    `sentinelTop - scrollOffset <= viewportHeight + threshold`；
  - `formatInfiniteScrollError(reason)` —— `Error` 且消息非空返回原始
    `message`，否则 `"__failed__"`；
  - `resolveInfiniteScrollDisplayError(error, retryLabel)` —— `false/null/
    undefined` 返回 `null`；非空字符串且不为 `"__failed__"` 返回该字符串；
    其它 truthy 值返回 `retryLabel`；
  - `resolveInfiniteScrollState(loading, hasError, hasMore)` ——
    `"loading"` > `"error"` > `"idle"`/`"end"`。
- `infiniteScrollLook(options)` 返回：`rootStyle`（100% 宽、最小高 48、行居中、
  16pt 水平/垂直内边距、合并 `style`）、`loadingRowStyle`（行居中 gap 8）、
  `loadingTextStyle`（13pt/400、行高 `sm × leadingBody`、muted）、
  `errorWrapStyle`（换行居中行 gap 8）、`endRowStyle`（100% 宽、maxWidth
  260、行居中 gap 12）、`endLineStyle`（`flex: 1`、高 1、底色
  `tone-border-subtle`）、`endTextStyle`（13pt/400、行高 `sm × leadingBody`、
  muted、不收缩）。

## 行为与无障碍

- **状态顺序**：加载中优先于错误，错误优先于「到底 / 待加载」；`hasError` 取
  外部 `error` 或内部锁存错误。
- **自动触发**：所有状态/指标变化后安排下一帧检查并去重（同一帧只保留一个
  `requestAnimationFrame`，卸载时取消）。`disabled`、`!hasMore`、加载中或已
  锁存错误时不触发；未锁存错误时的自动触发若处于阈值内会调用加载器，加载完成
  后如仍处于阈值内（例如内容没变）会再次触发（与 IntersectionObserver 重建
  后的行为一致）。
- **错误锁存与重试**：加载器抛出时内部错误写入 `formatInfiniteScrollError`；
  手动重试（重试按钮或待加载按钮调用 `triggerLoad(true)`）先清除内部错误再
  调用加载器；外部 `error` 为 `false`/`null` 或 `hasMore` 变 `false` 时清除
  内部错误（用 `untracked` 读取锁存值，避免错误刚写入就被清除）。
- **受控加载**：传入 `loading` 时不改写内部加载态；`loading` 为真期间阻止所有
  触发（含手动）。
- **无障碍**：加载中 `role="status"` + polite，内部 ToneSpinner 为
  `progressbar` 且 `busy: true`；失败包装 `role="alert"`，其无障碍名称=显示
  文案，子节点为同名按钮；到底 `role="status"` + polite，名称取文案内容；
  待加载为普通按钮。根可设 `accessibilityLabel` 覆盖名称。
- **深浅色**：文案/细线读取 muted 与 badge-subtle token：文案 `#505056ff` →
  `#b4b4baff`，细线 `#09090b0e` → `#ffffff0f`，ghost 按钮文本 `#323236ff` →
  `#d4d4d8ff`；加载指示器与重试按钮沿用 ToneSpinner/ToneButton 的色调。

## 实测（900pt 视口、360pt 栏宽、linux 指针平台）

- 初始（9 行 × 48pt、Scroll 视口 358×218 x=17,y=37、`threshold` 默认 180、
  `scrollOffset=0`、`viewportHeight=218`）：哨兵根 358×60 x=17,y=469（最小高
  48 含 16pt 上下内边距，按钮 28pt + 32pt = 60；位于视口外 `clipped: true`）；
  不自动加载；「Load more」按钮 91×28 x=151、13pt/500 `#323236ff`、角色
  `button`、名称 `Load more`。
- 滚到 100pt：`432 - 100 = 332 <= 218 + 180` 触发，日志 `start:1`，显示加载中：
  根高 53（spinner/text 21 + 32）、spinner 14×14、文案 58×21 gap 8、13pt/400
  行高 21.06 `#505056ff`，`role="status"` 名称 `Loading…`，子
  `progressbar` `busy: true`；约 400ms 后 13 行、`13 / 25`、日志
  `start:1 · done:13`，恢复「Load more」。
- 失败锁存：配置消息错误并再滚 220pt → `start:2` → 拒绝后日志
  `reject:Network down`，显示错误：包装 `role="alert"` 名称 `Network down`，
  重试按钮 132×28、角色 `button` 名称 `Network down`；再等 350ms 不重复触发；
  点重试 → `start:3` 加载中 → 17 行 `done:17`。
- 手动加载：点「Load more」→ `start:4` → 21 行 `done:21`；普通字符串拒绝
  → `start:5 · reject:generic` 显示默认 `Failed · Tap to retry`。
- 到底：设为 25 行后清除错误并显示导轨：文案 `No more items` 93×21、状态行
  宽 260 高 21、两侧细线；滚到底部后状态行 `clipped: false`，细线宽度 > 0。
- 受控 `loading`：切换为 true 显示 `Loading…` 与进度环，不触发加载日志；
  false 后恢复「Load more」。
- 外部错误：`error="Sync failed"` 显示同名重试；`error={true}` 显示默认
  `Failed · Tap to retry`；重试触发加载器并（由使用方）清除外部错误后恢复。
- 禁用：`disabled` 时滚到底与点「Load more」都不产生新日志；恢复后下一帧
  自动触发 `start:2` 并加载到 17 行。
- 中文/自定义：中文到底导轨根 358×53 x=393,y=17，行 260×21 x=442,y=33，
  细线 100×1 x=442 / x=602 y=43，文本「已经到底了」36×21 x=554,y=33，
  13/400 行高 21.06 `#505056ff`，`role="status"` 名称「已经到底了」；自定义
  `loadingLabel="Fetching more…"` 的加载行 spinner 14×14 x=511,y=100、文案
  101×21 x=533,y=100，状态名称 `Fetching more…`。
- 深色：文案 `#b4b4baff`、细线 `#ffffff0f`、ghost 按钮文本 `#d4d4d8ff`；根
  保持透明。

## 与 Tone 的差异

- **自动触发机制**：Tone 用 `IntersectionObserver`（`rootMargin` 为底部
  threshold、可选 `scrollRootRef` 作为 root）观察哨兵；NSH 没有
  IntersectionObserver/DOM 引用，改用外层 `Scroll` 的 `onScroll` 提供
  `scrollOffset`/`viewportHeight`，配合哨兵 `onLayout` 顶部偏移在下一帧
  （`requestAnimationFrame`）检查阈值。因此 `scrollRootRef` 不保留，替换为
  `scrollOffset` 与 `viewportHeight` 两个响应式数字；哨兵须作为滚动内容的最后
  子节点；未接线时偏移视为 0、视口回退 `windowSize().height`（整页滚动可用），
  手动「Load more」始终可用。
- **延迟与去重**：Tone 的 observer 在布局后自然看到新位置；NSH 用帧级去重避免
  同帧多次检查，并在上一页追加行后等下一帧的 `onLayout` 更新再判断，防止用过期
  偏移重复加载。`hasError` 变化时上一帧已排队的检查会在执行时重新读取最新状态。
- **错误文案**：Tone 的隐藏 `span role="alert"`（sr-only）与可见按钮分离；NSH
  把 `role="alert"` 与文案放到包裹层上，内部保留可见重试按钮（避免不可见文本
  在 NSH 布局中的尺寸问题）。字符串错误仍按原文显示，内部标记与普通拒绝仍回退
  `retryLabel`。
- **图标与组件**：复用 NSH 库内 `ToneButton`（secondary/ghost `sm`）与
  `ToneSpinner`（`sm`），重试图标使用内置 `refresh-cw` 代替 Lucide
  `RotateCw`；spinner 旋转遵循 `reduceMotion()`。Tone 的 `ToneButton` 自带
  尺寸/焦点环不变。
- **属性与导出**：保留 `hasMore`、`onLoadMore`、`loading`、`error`、
  `threshold`、`loadingLabel`、`endLabel`、`retryLabel`、`loadMoreLabel`、
  `disabled`、`locale`、`className`（`class` 别名）、`style`；不保留
  `scrollRootRef`、`forwardRef`/DOM ref 以及 `HTMLAttributes` rest 透传；NSH
  新增 `scrollOffset`、`viewportHeight`、`accessibilityLabel`、`testID`，不输出
  `data-slot`/`data-tone-infinite-scroll`/`data-state` 属性（`resolveInfiniteScrollState`
  提供同样的状态判定）。
- **语言与阈值守卫**：沿用库内 `isChineseLocale`（任意 `zh` 前缀，而非仅
  `zh`/`zh-tw`），未传 `locale` 时回退 NSH `locale()`；`threshold` 非有限值时
  回退 180（Tone 会得到 `NaN` 的 `rootMargin`）。
- **无额外动效**：Tone 与 NSH 版本在四态之间都不做进出场动画；状态切换即时，
  spinner 保持旋转。
