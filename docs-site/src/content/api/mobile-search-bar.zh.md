---
title: Mobile Search Bar 移动端搜索栏
description: ToneMobileSearchBar — Tone UI 的移动端搜索栏（bucket B：View + `nsh/base` Input + Scroll + keymap）：40pt 药丸输入域（聚焦时表面底色、accent 描边与 3pt 聚焦光环）、15pt 搜索图标、640pt 以下 16pt 缩放安全字号 / 以上 14pt 输入、20pt 圆形清空按钮、可选取消按钮（focus/always/never），聚焦时浮出 10pt 下方最高 240pt 的面板显示最近/热门药丸或 `role="listbox"` 建议列表（44pt 行、方向键循环高亮、Enter 选择/提交、Escape 取消、IME 组合保护），中英文案与深浅色 token。
order: 95
group: core
---

# Mobile Search Bar 移动端搜索栏

`ToneMobileSearchBar` 是 Tone 的原生级移动端搜索栏，在 NSH 上由
**View + `nsh/base` Input + Scroll + keymap** 组合（bucket B）。根为
`role="search"` 容器，包含 40pt 药丸输入域（`tone-bg-subtle` 底、聚焦时切换为
`tone-bg-surface` + `tone-control-accent` 1pt 描边 + 3pt 聚焦光环）、15pt
搜索图标、输入框（窗口宽度 `< 640pt` 时 16pt 防止 iOS 缩放，以上取
`text.caption` 14pt）、查询非空且未禁用时的 20pt 圆形清空按钮，以及尾部的可选
取消按钮（`showCancel`：默认 `"focus"`，`"always"`、`"never"` 可覆盖）。聚焦
时，输入域下方 10pt 浮出圆角 22pt 的最高 240pt 面板：空查询显示「最近搜索」与
「热门搜索」药丸组（可选清空最近按钮），非空查询显示 `role="listbox"` 建议列表。

**键盘**：输入框聚焦时，Down/Up 通过聚焦作用域 keymap 绑定在建议列表中循环
高亮（从 `-1` 开始，首按 Down 到第 0 项，首按 Up 到最后一项）；Enter 由
IME 安全的 `onSubmit` 触发，有活动建议时选择该建议（触发 `onSelectSuggestion`
与 `onSubmit`），否则提交 `trim()` 后的查询并失焦；Escape 通过 `onKeyPress`
触发取消（清空、失焦、`onCancel`）。IME 组合期间忽略 Enter/Escape/方向键与
提交。

**建议行**：每项 44pt 高、行间 `tone-border-subtle` 分隔线、13pt 搜索图标、
14pt ink 单行省略；活动项底色 `tone-bg-selected`（浅色 `#09090b0f`），并暴露
`role="option"` 与 `accessibilityState.selected`。

**发现面板**：标题行 13pt/500 muted（时钟 / 趋势图标 + 标题），可选「清空最近
搜索」24pt 幽灵按钮（`tone-text-faint`，悬停显示 `tone-bg-hover` 底与 ink 图标）；
药丸流式换行、间距 6pt、圆角 pill、1pt `tone-border` 描边、`tone-bg-subtle` 底、
13pt/400 `tone-text-secondary` 文本（悬停改为 `tone-border-hover` 描边、
`tone-bg-hover` 底色与 ink 文本）；指针平台高 32pt、触屏平台 44pt。点击药丸即
选择该词（同上触发 change / pick / submit / 失焦）。

```tsx
import { ToneMobileSearchBar } from "nsh-tone";

function Search() {
  return (
    <ToneMobileSearchBar
      locale="zh-CN"
      value={query()}
      onChange={setQuery}
      onSubmit={runSearch}
      onCancel={closeSearch}
      recentSearches={recent()}
      onClearRecent={clearRecent}
      hotSearches={["降噪", "手机支架"]}
      suggestions={suggestions()}
      onSelectSuggestion={logPick}
    />
  );
}
```

## API — ToneMobileSearchBar

`ToneMobileSearchBar`（默认导出；别名 `MobileSearchBar`、
`MobileSearchBarProps`）：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string` | — | 受控查询文本 |
| `defaultValue` | `string` | `""` | 非受控初始文本 |
| `onChange` | `(value: string) => void` | — | 查询变化（输入、清空、取消、选择词） |
| `onSubmit` | `(value: string) => void` | — | 无活动建议时 Enter（`trim()` 后），或选择词时 |
| `onCancel` | `() => void` | — | 取消按钮或 Escape；同时清空并失焦 |
| `onFocusChange` | `(focused: boolean) => void` | — | 焦点进入/离开搜索栏 |
| `placeholder` | `string` | 本地化默认 | 占位与输入无障碍名称覆盖 |
| `cancelLabel` | `string` | 本地化默认 | 取消按钮文案覆盖 |
| `showCancel` | `"focus" \| "always" \| "never"` | `"focus"` | 取消按钮显示时机（`focus`：聚焦或有内容） |
| `recentSearches` | `ReadonlyArray<string>` | — | 空查询聚焦时显示的最近搜索药丸 |
| `onClearRecent` | `() => void` | — | 提供时显示清空最近按钮 |
| `hotSearches` | `ReadonlyArray<string>` | — | 空查询聚焦时显示的热门搜索药丸 |
| `suggestions` | `ReadonlyArray<string>` | — | 非空查询时显示的建议列表 |
| `onSelectSuggestion` | `(query: string) => void` | — | 选择建议/最近/热门词时回调 |
| `disabled` | `boolean` | `false` | 禁用输入（输入域 45% 不透明度） |
| `locale` | `string \| (() => string \| undefined)` | NSH `locale()` | 文案语言（`zh*` 为中文） |
| `class` / `className` | `string` | — | 根附加类 |
| `accessibilityLabel` | `string \| null` | — | 根搜索区域的无障碍名称（NSH 新增） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到相对定位根的样式（NSH 新增） |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

测试 id 后缀：`-field`、`-input`、`-clear`、`-cancel`、`-panel`、
`-panel-scroll`、`-listbox`、`-suggestion-${index}`、`-recent`、
`-recent-heading`、`-recent-clear`、`-recent-${index}`、`-hot`、
`-hot-heading`、`-hot-${index}`。

## Look 导出（`looks/mobile-search-bar.ts`）

- 类型：`MobileSearchCancelMode = "focus" | "always" | "never"`、
  `MobileSearchPanelMode = "discovery" | "suggestions" | "none"`、
  `MobileSearchBarLookOptions { focused?, disabled?, hasQuery?, style? }`。
- 纯函数：
  - `MOBILE_SEARCH_ZOOM_SAFE_FONT_SIZE = 16`；
  - `resolveMobileSearchInputFontSize(windowWidth, captionSize)` —— `< 640`
    返回 16，否则 `captionSize`；
  - `isChineseLocale(locale?)` —— 去除首尾空白并小写后以 `zh` 开头；
  - `resolveMobileSearchPlaceholder(locale?, placeholder?)` —— 覆盖优先，否则
    中文「搜索商品、内容或服务…」/ 英文 `"Search…"`；
  - `resolveMobileSearchCancelLabel(locale?, cancelLabel?)` —— 覆盖优先，否则
    中文「取消」/ 英文 `"Cancel"`；
  - `shouldShowMobileSearchCancel(mode?, focused, hasQuery)` ——
    `always`，或 `focus`（含默认）且 `focused || hasQuery`；
  - `resolveMobileSearchPanelMode(query, recentCount, hotCount, suggestionsCount)`
    —— 空查询（`trim()` 后）有最近/热门则为 `discovery`，否则 `none`；非空
    有建议则为 `suggestions`，否则 `none`；
  - `nextMobileSearchSuggestionIndex(current, length, delta)` —— 双向环绕，
    `-1` 起始：Down 到 `0`（或 `current < 0` 时 `0`），Up 从 `-1`/`0` 到最后
    一项；`length <= 0` 返回 `-1`。
- `mobileSearchBarLook(options)` 返回：`rootStyle`、`rowStyle`、`fieldStyle`
  （聚焦/禁用/查询状态响应式：底色、描边、`toneInputFocusShadow()`、45%
  不透明度与 micro 过渡）、`searchIconWrapStyle`、`inputStyle`、
  `clearButtonStyle`/`clearHoverStyle`/`clearFocusVisibleStyle`/`clearHitSlop`、
  `cancelStyle()`（触屏高 44 / 指针高 36）、`cancelFocusVisibleStyle`、
  `cancelTextStyle(hovered)`、`panelStyle`（绝对定位 top 50pt、zIndex 10、
  1pt 描边、22pt 圆角、`overflow: hidden`、`shadowCard`）、
  `panelScrollStyle(maxHeight)`（`maxHeight - 2` 抵消边框，面板总高不超过
  240pt）、`panelContentStyle`、`suggestionsListStyle`、`suggestionWrapStyle`、
  `suggestionStyle(active)`、`suggestionFocusVisibleStyle`、
  `suggestionIconWrapStyle`、`suggestionTextStyle`、`sectionStyle`、
  `sectionHeaderStyle`、`sectionTitleRowStyle`、`sectionTitleStyle`、
  `clearRecentStyle`/`clearRecentHoverStyle`/`clearRecentFocusVisibleStyle`/
  `clearRecentHitSlop`、`chipsWrapStyle`、`chipStyle()`、`chipHoverStyle`、
  `chipFocusVisibleStyle`、`chipTextStyle(hovered)`。

## 行为与无障碍

- **根区域**：`role="search"`；`accessibilityLabel` 可覆盖根名称。焦点进入/离开
  整个搜索栏子树时更新内部聚焦态并发出 `onFocusChange`（因此聚焦落在栏内药丸或
  建议按钮上时面板保持展开）。
- **清空**：点击清空按钮将值设为空并重新聚焦输入框；清空按钮仅在查询非空且未
  禁用时渲染，无障碍名称「清空搜索」/ `"Clear search"`。
- **取消**：`showCancel="focus"`（默认）在聚焦或有查询内容时显示取消按钮，
  `"always"` 始终显示，`"never"` 从不显示。触发取消会清空查询、发出
  `onFocusChange(false)`、失焦输入并调用 `onCancel`（即使原本未聚焦）。
- **发现面板**：`onClearRecent` 存在且最近列表非空时显示清空最近按钮；该按钮
  `focusable={false}`（NSH 适配），点击不会把焦点从输入框移走，因此清空最近后
  面板保持展开（仅剩热门时面板高度随之收缩）。
- **建议列表**：`onMouseEnter` 悬停行即设为活动项；点击行选择；`onSubmit`/
  Enter 与 Escape 在 IME 组合中不触发；活动索引在查询或建议数组变化时重置为
  `-1`。
- **响应式**：受控/非受控值、禁用态、列表、建议、`locale` 与文案覆盖均通过响应
  式读取；浅/深色切换时 token 实时更新（如输入域底色 `#fafafaff` →
  `#171719ff`，聚焦描边 `#09090bff` → `#fafafaff`，聚焦光环
  `#09090b29` → `#fafafa38`，面板描边 `#e8e8ebff` → `#262629ff`，面板阴影
  浅色两层 / 深色单层 `#00000052`，药丸文本 `#323236ff` → `#d4d4d8ff`）。

## 实测（390pt 视口、360pt 栏宽、linux 指针平台）

- 关闭态：根 360×40 x=16,y=16；输入域 360×40、圆角 `[9999,…]`、底色
  `#fafafaff`、描边透明；输入框 311×24 x=52,y=24（16pt 字号）；无清空/取消/
  面板。
- 聚焦（空查询）：输入域 289×40，底色 `#ffffffff`、描边 `#09090bff`、3pt
  光环 `#09090b29`；取消按钮 63×36 x=313,y=18（14pt/500、`#323236ff`）；
  面板 360×240 x=16,y=66（下方 10pt），滚动区 358×238 x=17,y=67；
  最近区 330×102 x=31,y=81，热门区 330×98 x=31,y=197；清空最近 24×24
  x=337,y=81（圆角 6）；药丸 32pt 高（如最近第一项 162×32 x=31,y=113，
  热门第一项 141×32 x=31,y=225），13pt/400、行高 19.5、`#323236ff`；悬停
  药丸底色 `#09090b0a`、描边 `#717176ff`、ink 文本 `#09090bff`。
- 建议（输入 `head`）：面板高 209pt；`listbox` label 为
  `"Search suggestions"`，4 项标签依次为 `wireless headphones`、
  `headphone stand`、`headphones case`、`headphone adapter`；建议行
  330×44 x=31,y=81，圆角 10，14pt/400 行高 21；清空按钮 20×20 x=272,y=26；
  Down/Up 环绕高亮，活动行底色 `#09090b0f`；Enter 触发
  `change:wireless headphones · pick · submit · focus:false`。
- 交互顺序：点击热门药丸 → `change/pick/submit/focus:false`；清空最近后仍保持
  面板（高度收缩为 128pt）；输入 `c` 显示 7 项建议、面板钳制 240pt，点第 3 项
  `usb-c hub` 触发 pick/submit 并关闭面板；无建议时输入 `"  xyz  "` 按 Enter
  提交 `submit:xyz`；取消按钮清空并记录 `cancel`；Escape 同样取消；非受控栏
  清空后隐藏清空按钮、保留取消按钮；`showCancel="never"` 无取消按钮；禁用栏
  输入域不透明度 0.45、无清空按钮、保留取消按钮。
- 中文（`locale="zh-CN"`）：输入无障碍名称「搜索商品、内容或服务…」，面板标题
  「最近搜索」「热门搜索」，清空最近 label「清空最近搜索」，取消文案「取消」，
  建议 label「搜索建议」，清空 label「清空搜索」；输入「耳机」显示「耳机 Pro」
  「耳机 保护套」，Down + Enter 触发 `pick:耳机 Pro · submit:耳机 Pro`。
- 深色：输入域底色 `#171719ff`、描边 `#fafafaff`、光环 `#fafafa38`；面板底色
  `#171719ff`、描边 `#262629ff`、单层阴影 `#00000052`；标题 `#b4b4baff`；
  药丸底色 `#121213ff`、描边 `#262629ff`、文本 `#d4d4d8ff`；取消文本
  `#d4d4d8ff`。

## 与 Tone 的差异

- **动效**：Tone 用 Motion 的 `AnimatePresence` 给取消按钮（弹性位移 + 淡入
  淡出）、清空按钮（缩放 + 淡入淡出）与面板（-4pt 上移 + 淡入）加入场/退场
  动画；NSH 版本直接挂载/卸载这些节点，保留悬停/聚焦过渡（micro）与面板样式，
  不播放弹入/滑出/淡出动画。
- **元素与布局**：以 `View` 行 + 输入域 View + `nsh/base` Input + 可聚焦
  `View` 按钮 + `Scroll` 面板代替 `div`/`form`/`input`/`button`；无 HTML
  `form` 提交，Enter 由输入框 `onSubmit` 触发；面板保留 `max-h-60`（240pt）并
  扣除 2pt 边框，使含边框总高不超过 240pt；面板绝对定位在输入域下方 10pt。
- **输入语义**：Tone 在显示建议时把输入设为 `role="combobox"` 并带
  `aria-expanded`/`aria-controls`/`aria-activedescendant`；NSH 的 `nsh/base`
  Input 暴露为带占位/无障碍名称的文本框（无 combobox 角色与
  `aria-controls`），建议列表仍保留 `role="listbox"`/`role="option"` 与
  `selected` 状态；活动项导航改为聚焦作用域 keymap 绑定 Down/Up，Escape 走
  `onKeyPress`、Enter 走 IME 安全的 `onSubmit`；保留 `returnKeyType="search"`
  （对应 `enterKeyHint="search"`），无 `type="search"` 的 WebKit 清除按钮。
- **图标与文本**：热门标题图标使用内置 `arrow-up-right` 代替 Lucide 的
  `TrendingUp`（图标集中无 trending-up）；其余为 `search`、`clock`、`trash`、
  `x`。取消/清空/面板出现与消失无 `AnimatePresence` 延迟。
- **属性与导出**：保留 Tone 的 `value`、`defaultValue`、`onChange`、
  `onSubmit`、`onCancel`、`onFocusChange`、`placeholder`、`cancelLabel`、
  `showCancel`、`recentSearches`、`onClearRecent`、`hotSearches`、
  `suggestions`、`onSelectSuggestion`、`disabled`、`locale`、`className`
  （`class` 为别名）；NSH 新增 `accessibilityLabel`、`style`、`testID`，不转发
  DOM ref（内部持有 `InputRef` 用于失焦/重新聚焦），无 `key` 属性与 `data-*`
  透传；导出别名 `MobileSearchBar`、`MobileSearchBarProps`。
- **语言判定**：Tone 仅匹配 `"zh"`/`"zh-tw"`；NSH `isChineseLocale` 接受任意
  `zh` 前缀（`zh`、`zh-CN`、`zh-TW` 等，与库内其它组件一致），未传 `locale`
  时回退到 NSH `locale()`。
- **清空最近按钮**：Tone 按钮可获焦；NSH 设为 `focusable={false}`，避免点击后
  输入框失焦导致面板关闭。
- **触屏尺寸**：取消按钮（44pt）与药丸（44pt）在非指针（触屏）轴上放大，与
  Tone 的 `pointer: coarse` 媒体查询对应。
