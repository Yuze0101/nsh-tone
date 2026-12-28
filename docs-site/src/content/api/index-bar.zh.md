---
title: Index Bar 字母索引栏
description: ToneIndexBar — Tone UI 的 A–Z / 城市 / 联系人索引列表（bucket B：View/Text + Scroll）：固定高度卡片（默认 360pt）、分组区段与可吸顶标题（position sticky）、默认 46pt 行（标签 + 可选等宽 meta、悬停填充与焦点环）或自定义 renderItem、悬浮在右侧的 24pt 索引栏（最多 20pt 高的按比例分配字母键、当前键 accent-solid / on-accent、12pt/600）、按下/拖动与方向键/Home/End（不环绕）跳转到区段顶部、滚动时自动高亮（顶部 +4pt；到底部选中末节）、550/320ms 自动隐藏的 56pt 悬浮玻璃指示气泡（polite 实时区域、禁指针）；中英文案、深浅色 token、动态增删区段。
order: 96
group: core
---

# Index Bar 字母索引栏

`ToneIndexBar` 是 Tone 的 A–Z / 城市 / 联系人索引列表，在 NSH 上由
**View/Text + Scroll** 组合（bucket B）。根为固定高度的 `.tone-card` 卡片
（默认 360pt，可传数字或 `"100%"`）：`tone-bg-card` 底色、1pt
`tone-border` 描边、16pt 连续圆角、`shadowCard` 阴影、裁剪溢出并纵向排列。
内部垂直 `Scroll` 填满卡片，内容在端侧预留 32pt 给索引栏。

**区段与标题**：每个区段是一个 `role="group"` 容器（无障碍名称取
`title ?? index`）；标题为 16pt 水平 / 6pt 垂直内边距、`tone-bg-subtle` 底色、
1pt `tone-border-subtle` 底部细线、13pt/600 muted 文本（`numberOfLines: 1`），
默认 `position: "sticky"; top: 0`（`stickyHeaders={false}` 时随列表滚走）。
Tone 的 `first:border-t-0` 对每个区段标题生效（标题是区段的第一个子节点），
因此标题只有底部细线，没有顶线；NSH 版本保持一致。

**行**：默认行最小高度 46pt、16pt 水平 / 10pt 垂直内边距、两端对齐、12pt
间距，行间 1pt `tone-border-subtle` 分隔线；标签为 caption 14pt/500 ink 单行
省略（`flexShrink: 1`、`minWidth: 0`），可选 `meta` 为 13pt muted 等宽数字
（`fontVariant: ["tabular-nums"]`、不收缩）；悬停底色 `tone-bg-hover`，焦点可见
时为 `focusRing()`，带 micro 背景过渡。提供 `onItemClick` 时行渲染为
`role="button"` 且可聚焦，否则为不可交互的纯行。传入 `renderItem` 时由自定义
渲染函数替换默认行内容，外层仍带分隔线；`item.id` 构成的测试 id 仍挂在行容器上。

**索引键**：右侧悬浮 24pt 宽药丸列（top/bottom 6pt、right 4pt、zIndex 20、
2pt 垂直内边距），键为 20pt 宽、`flex: 1`、最高 20pt 的圆角药丸，12pt/600
文本（`lineHeight: 12`）。键数少时每个键 20pt 并由列居中；26 个键时按比例
收缩到约 13pt 高以全部容纳。当前键为 `tone-accent-solid` 底色与 on-accent 文本
（「current」状态），其余键为 `tone-text-secondary`、悬停变 ink，带 micro 过渡
与 `focusRing()` 焦点环。索引栏为 `role="navigation"`，无障碍名称按 locale
取 `"字母索引栏"` / `"Index rail"`，可用 `accessibilityLabel` 覆盖；每个键为
`role="button"`，名称取区段 `title ?? index`。

**跳转与滚动**：按下/点击/拖动经过索引键时立即把列表滚动到区段顶部偏移
（`scrollTo({ y, animated: false })`）、更新当前键并在变化时触发
`onActiveChange`，同时显示指示气泡。焦点在索引键上时，ArrowDown/ArrowUp
逐键移动（到两端夹取，不环绕），Home/End 跳到首/末键，并把焦点移到新键
（roving focus：仅当前键可聚焦）。滚动列表时选区为顶部偏移 ≤ `scrollY + 4`
的最后一个区段；滚到底部时选末节。程序化跳转即使因列表末端空间不足而被
夹取，也会保留所点的键为当前项。按下拖动若被系统取消（`onPressUp`），
或指针无按键地进入/移动/离开索引栏，则结束拖动状态；索引键入口的 `onMouseUp`
也会结束拖动。

**指示气泡**：56×56pt、22pt 连续圆角、1pt `tone-border` 描边，底为
`glassSurfaceLook("floating")` 浮层纸面（实底 `popover`、`shadowPopover`、无模糊），
文本为 `uiFontSize × 1.5`（22.5pt）/600 ink；居中覆盖整卡（`pointerEvents: "none"`
层）、zIndex 30，带 `accessibilityLiveRegion="polite"`。点击/键盘跳转或选择后
550ms 自动隐藏；拖动结束（`endScrub`）后 320ms 隐藏；拖动期间不自动隐藏。

```tsx
import { ToneIndexBar, type ToneIndexSection } from "nsh-tone";

const contacts: ReadonlyArray<ToneIndexSection> = [
  {
    index: "A",
    title: "A",
    items: [
      { id: "a1", label: "Alice Chen", meta: "Design" },
      { id: "a2", label: "Aiden Park", meta: "Engineering" },
    ],
  },
  { index: "B", title: "B", items: [{ id: "b1", label: "Ben Zhao", meta: "Platform" }] },
];

function Contacts() {
  return (
    <ToneIndexBar
      sections={contacts}
      height={360}
      onItemClick={(item, section) => open(item, section)}
      onActiveChange={(index) => track(index)}
    />
  );
}
```

## API — ToneIndexBar

`ToneIndexBar`（默认导出；别名 `IndexBar`、`IndexBarProps`、`IndexItem`、
`IndexSection`）：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `sections` | `ReadonlyArray<ToneIndexSection<T>>` | 必填 | 分组区段；每段 `{ index, title?, items }`，项 `{ id, label, meta? }` |
| `height` | `number \| string` | `360` | 列表高度（数字或如 `"100%"`） |
| `stickyHeaders` | `boolean` | `true` | 滚动时区段标题吸顶 |
| `onItemClick` | `(item: T, sectionIndex: string) => void` | — | 默认行点击回调（提供时行可交互、可聚焦） |
| `renderItem` | `(item: T, sectionIndex: string) => JSX.Element` | — | 自定义行渲染函数 |
| `onActiveChange` | `(index: string) => void` | — | 当前索引键变化回调（滚动或索引栏触发） |
| `locale` | `string \| (() => string \| undefined)` | NSH `locale()` | 文案语言（`zh*` 为中文） |
| `class` / `className` | `string` | — | 根附加类 |
| `accessibilityLabel` | `string \| null` | — | 索引栏无障碍名称覆盖（NSH 新增） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到根卡片样式的覆盖（NSH 新增） |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

测试 id 后缀：`-scroll`、`-content`、`-section-${index}`、`-header-${index}`、
`-heading-${index}`、`-item-${id}`、`-item-${id}-label`、`-item-${id}-meta`、
`-rail`、`-key-${index}`、`-key-${index}-text`、`-bubble-wrap`、`-bubble`、
`-bubble-text`。

## Look 导出（`looks/index-bar.ts`）

- 常量：`INDEX_BAR_DEFAULT_HEIGHT = 360`。
- 类型：`IndexBarLookOptions { height?, stickyHeaders?, style? }`。
- 纯函数：
  - `resolveIndexBarRailLabel(locale?, accessibilityLabel?)` —— 非空
    `accessibilityLabel` 优先，否则中文「字母索引栏」/ 英文 `"Index rail"`；
  - `resolveIndexBarRailIndex(pointerY, height, count)` —— 将索引栏高度均分
    为 `count` 段，`ratio = clamp(0, 0.9999, pointerY / height)`，返回
    `min(count - 1, floor(ratio * count))`；`count <= 0`、`height <= 0` 或非有限
    `pointerY` 返回 `-1`；
  - `resolveIndexBarAtBottom(offsetY, viewportHeight, contentHeight)` ——
    内容高于视口且 `offsetY + viewportHeight >= contentHeight - 1`；
  - `resolveIndexBarActiveIndex(indices, offsets, scrollY, atBottom?)` —— 空
    列表返回 `""`；`atBottom` 返回末节；否则取偏移有限且 `<= scrollY + 4`
    的最后一节（未测量条目跳过，遇到超出阈值的条目停止扫描）；
  - `resolveIndexBarKeyTarget(currentIndex, count, key)` ——
    ArrowDown/ArrowUp 单向夹取移动、Home/End 跳端、其它键或空列表返回 `null`。
- `indexBarLook(options)` 返回：`rootStyle`（卡片表面 + 高度 + 列布局 +
  `style` 合并）、`scrollStyle`、`contentStyle`（`paddingEnd: 32`）、
  `sectionStyle`、`headerStyle()`、`headerTextStyle`、`itemWrapStyle(index)`、
  `itemStyle(index)`、`itemHoverStyle`、`itemFocusVisibleStyle`、
  `itemLabelStyle`、`itemMetaStyle`、`railStyle`、`railKeyStyle(active)`、
  `railKeyTextStyle(active, hovered)`、`railKeyFocusVisibleStyle`、
  `bubbleWrapStyle`、`bubbleStyle`、`bubbleTextStyle`。

## 行为与无障碍

- **当前键与无障碍**：`accessibilityState.current` 只在当前键为 `true`；
  索引栏为 `navigation`，每个键名称取 `title ?? index`，默认行按钮名称为
  `"<label>, <meta>"`（无 meta 时为 `label`），区段 `group` 名称为
  `title ?? index`，标题 `role="header"`。
- **动态区段**：`sections` 为响应式读取；当当前键不再存在时内部重置为首节
  （不触发 `onActiveChange`）；列表清空时索引栏为空、`activeIndex` 置空；
  使用 NSH `<Each>` 以 `index`/`id` 保持行节点身份，切换当前键不会重建键节点
  （避免按下过程中节点替换导致 press 取消）。
- **滚动联动**：滚动事件在非拖动状态下更新当前键；程序化跳转期间保留目标键，
  防止因末端夹取被立即覆盖；滚动到列表底部选中末节。
- **焦点**：仅当前键 `focusable`；键盘移动或点击后立即并 `setTimeout(0)` 再
  次聚焦目标键（与 `segmented-control` 相同），以等待 `focusable` 属性更新。
- **深浅色**：根底色 `#ffffffff` → `#171719ff`、描边 `#e8e8ebff` →
  `#262629ff`、阴影浅色两层 / 深色单层 `#00000052`；标题底 `#fafafaff` →
  `#121213ff`、底线 `#09090b0e` → `#ffffff0f`；标题/ meta `#505056ff` →
  `#b4b4baff`；标签 `#09090bff` → `#fafafaff`；行悬停 `#09090b0a` →
  `#ffffff11`；当前键底 `#09090bff` → `#fafafaff`、文本 `#ffffffff` →
  `#0a0a0bff`；未激活键文本 `#323236ff` → `#d4d4d8ff`，悬停为 ink
  `#09090bff` → `#fafafaff`；气泡底 `#ffffffff` → `#1d1d20ff`、边
  `#e8e8ebff` → `#3f3f44ff`、文本 ink。

## 实测（900pt 视口、360pt 栏宽、linux 指针平台）

- 主卡片（默认高）：根 360×360 x=16,y=16；滚动区 358×358 x=17,y=17；内容
  358×922 x=17,y=17（6 段 3/3/2/3/2/3 项）；区段宽 326（右侧预留 32）；
  区段 A 326×169 y=17、B y=186、C y=355；标题 A 326×31 x=17,y=17（文本
  294×18 x=33,y=23）；行 a1 326×46 x=17,y=48、a2 y=94（a2 顶部分隔线
  1pt `#09090b0e`）；标签 77×22 x=33,y=60（14/500、行高 22.68、
  `#09090bff`）；meta 43×22 x=284,y=60（13/400、行高 21.06、`#505056ff`）。
- 索引栏：24×346 x=347,y=23（right 4、top/bottom 6、水平内边距 2）；
  6 个键各 20×20，A x=349,y=136、B y=156；当前键底色 `#09090bff`、圆角
  `[9999,…]`；键文本 12/600、行高 12，当前 `#ffffffff`，非当前 `#323236ff`、
  悬停 `#09090bff`；索引栏无障碍名 `"Index rail"`，子键 `A..F`，仅 A
  `current: "true"`。
- 点击键 C：日志 `active:C`，列表滚到 C 顶（标题 C 326×31 x=17,y=17），
  当前键样式与 `current` 切到 C；气泡 56×56 x=168,y=168（居中），底色
  `#ffffffff`、边 1pt `#e8e8ebff`、圆角 22、popover 两层阴影；气泡文本 22.5/600、
  行高 28.13、`#09090bff`；约 550ms 后隐藏。
- 点击行 a1：日志 `click:a1:A`。
- 点击不可达的键 E：滚动夹取到 564（底部），标题 E y=83、F y=206，当前键保持
  E（不回退到可达区段）。
- 键盘：点击 C 后 ArrowDown → D、再 ArrowDown → E、ArrowUp → D、End → F、
  Home → A、A 上 ArrowUp 不触发变化。
- 滚动 200：当前键 B，标题 B 吸顶于 y=17，标题 A 被推出顶部（y=-45、
  `clipped: true`）；继续滚到底：当前键 F，标题 F y=206。
- 拖动清理：`dragAndHold` 取消按下后气泡在 320ms 定时后隐藏，随后悬停键 D/F
  不再改变当前键（无残留 scrubbing 状态）。
- 动态：点击 B 后移除 B 区段 → 索引栏子键 `A C D E F`，当前键静默回到 A，
  历史日志不变（不触发 `onActiveChange`）；重置恢复；清空后索引栏子键 `[]`。
- 自定义栏（高 260、`style={{ borderRadius: 10 }}`、`stickyHeaders={false}`、
  `locale="zh-CN"`、`renderItem`）：根圆角 `[10,…]`；索引栏名「字母索引栏」；
  自定义行 `custom-row-g1` 326×46 x=393,y=48；点击自定义键 H → 日志
  `active:H`、气泡 H；标题 G 随滚动移出（y<0、`clipped: true`，非吸顶）；
  点击自定义行 → `row:g1`。
- 深色：根 `#171719ff`、描边 `#262629ff`、单层阴影 `#00000052`；标题底
  `#121213ff`、底线 `#ffffff0f`；标签 `#fafafaff`、meta 与标题 `#b4b4baff`；
  当前键底 `#fafafaff`、文本 `#0a0a0bff`；非当前键文本 `#d4d4d8ff`、悬停
  `#fafafaff`；行悬停 `#ffffff11`；气泡底 `#1d1d20ff`、边 `#3f3f44ff`、
  文本 `#fafafaff`。

## 与 Tone 的差异

- **动效**：Tone 用 Motion 弹簧给气泡做 `scale 0.88 → 1` + 淡入与退场淡出；
  NSH 版本通过 `<If>` 直接挂载/卸载气泡与内容，没有弹簧缩放/淡入淡出，但保留
  550ms（点击/键盘）与 320ms（拖动结束）自动隐藏时长。
- **触感**：Tone 在跳转时调用 `triggerToneHaptic("selection")`；NSH 无内置
  触感引擎，未触发触感。
- **指针拖动**：Tone 在索引栏容器上使用 `setPointerCapture` + `pointerdown`/
  `pointermove`/`pointerup`，按容器内 Y 坐标连续计算区段；NSH 以每个键的
  `onPressDown`/`onPressUp`/`onPress`/`onMouseEnter`/`onMouseMove`/`onMouseLeave`/
  `onMouseUp` 以及索引栏容器的 `onMouseUp`/`onMouseLeave` 实现：按下即开始拖动
  （`scrubbing`），按住移动到其他键时按该键对应的区段跳转；按钮释放、被取消
  （`onPressUp`）或无按键进入/移动时结束拖动。NSH View 无指针捕获，拖出索引栏
  会结束拖动而不是按夹取的 Y 继续跟踪。`resolveIndexBarRailIndex` 仍提供与
  Tone 相同的 Y→区段分带算法供调用方复用。
- **滚动节流与选区**：Tone 用 `requestAnimationFrame` 合并滚动事件；NSH 依赖
  `Scroll` 自带的滚动事件节流，直接更新当前键。Tone 在末节高度不足时点击该节
  会被滚动事件回退到最后一个可达区段；NSH 版本在底部选中末节，并在程序化
  跳转期间保留所点的键为当前项。
- **布局侧**：Tone 使用逻辑属性 `end-1`（RTL 时在左侧）；NSH 将索引栏固定在
  `right: 4`（LTR），不镜像 RTL；索引栏内容预留使用 `paddingEnd: 32`。行列表
  使用 `<Each>` 按 `id`/`index` 保持节点；行未提供 `onItemClick` 时渲染为
  非交互行（无 `button` 角色与焦点），而 Tone 始终渲染 `<button>`。
- **气泡表面**：Tone 的 `.tone-glass-floating` 是实底 popover 纸面（`popover`
  底、1pt `tone-border` / 深色 `tone-border-strong`、`shadowPopover`）；NSH 直接使用
  库内 `glassSurfaceLook("floating")`（同一实底纸面配方，无 backdrop 模糊），
  圆角改用 `radius.xl`（22pt），并以 `pointerEvents: "none"` 居中层覆盖卡片。
- **属性与导出**：保留 Tone 的 `sections`、`height`、`stickyHeaders`、
  `onItemClick`、`renderItem`、`onActiveChange`、`locale`、`className`
  （`class` 为别名）与 `ToneIndexItem`/`ToneIndexSection`/`ToneIndexBarProps`；
  NSH 新增 `accessibilityLabel`（索引栏名称覆盖）、`style`（合并根卡片样式）、
  `testID` 及整套后缀 id，并提供别名 `IndexBar`、`IndexBarProps`、`IndexItem`、
  `IndexSection`。不输出 `data-slot`/`data-tone-index-bar`/`data-tone-glass-surface`
  属性，无 `key` 属性。
- **标题边框**：保留 Tone 的实际样式结果：Tone 的 `first:border-t-0` 因标题是
  各区段首个子元素而对所有标题生效，因此 NSH 标题仅有底部 1pt 细线。
