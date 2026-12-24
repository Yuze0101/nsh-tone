---
title: Locale Switcher 语言切换器
description: ToneLocaleSwitcher — Tone UI 的语言/地区切换器在 NSH 上的实现（bucket B：Dialog/Popover/Menu + 瓦片网格 + nsh/i18n）：outline / ghost / icon / glyph / segmented / inline 六种形态、dialog / popover / menu 三种浮层、10 个常用 locale 原生名称 + 单色文字字形键帽 + 可选副标题、1–3 列自动网格与方向键/Home/End 环绕跳过禁用、searchable 过滤、segmented 溢出弹出、<768pt mobileSheet 底部 Sheet、禁用 45%、双环焦点；选中时调用 NSH `setLocale` 同步 `locale()/t()/Intl` 与布局方向；全部颜色来自 tone-* token。
order: 76
group: core
---

# Locale Switcher 语言切换器

`ToneLocaleSwitcher` 是 Tone 的语言与地区切换器，在 NSH 上以 **ToneDialog /
TonePopover / ToneSheet / base `Menu` + 瓦片单选网格 + `nsh/i18n`** 组合实现。
它提供 Tone 的六种触发形态：`outline`（默认，纸面按钮 + 原生语言名 + 细线边与
`shadowXs`）、`ghost`（安静按钮 + 短代码）、`icon`（32/36pt 方形地球按钮）、
`glyph`（方形凸起文字字形键帽按钮，如 `简` / `あ` / `ß`）、`segmented`（原位
分段药丸，激活项纸面滑块，超出 `segmentedVisibleCount` 的 locale 收入
chevron 弹出层）与 `inline`（嵌入式瓦片网格）。按钮形态提供三种浮层：
`dialog`（默认居中 ToneDialog，`mobileSheet` 且窗口宽 <768pt 时改为底部
ToneSheet）、`popover`（锚定非模态 TonePopover 卡片）与 `menu`（紧凑单列
base `Menu`，`menuitemradio` 行 + 内置 typeahead）。

默认选项集 `TONE_COMMON_LOCALES` 收录 Tone 的 10 个常用 locale（en、zh、
zh-tw、ja、ko、fr、de、es、pt、ar），每项带原生名称、单色文字字形（30pt 瓦片
键帽 / 24pt 紧凑键帽）、短代码、可选副标题、htmlLang 与方向（ar 为 rtl，标签用
`writingDirection: "rtl"`）。选中瓦片为纸面凸起（`tone-bg-surface` +
`tone-border-strong` + specular/`shadowXs`），键帽翻为 `tone-primary` 底与
`bevelPrimary` 阴影，右侧显示 `tone-primary` 圆点（`showGlyph={false}` 时改为
`check` 图标）；未选中瓦片透明、悬停 `tone-bg-hover`，禁用 45%。瓦片 16pt
连续圆角，常规最小高 48pt（紧凑 40pt），1–3 列 CSS grid（`repeat(n,
minmax(0, 1fr))`），支持方向键环绕聚焦（跳过禁用选项）、`Home` / `End`，
Space/Enter 由 NSH 原生按压激活。`searchable` 在浮层或 inline 顶部加入 32pt
搜索框，按 value / label / glyph / subtitle / shortLabel / htmlLang / keywords
不区分大小写过滤，无匹配显示空态文案。浮层点击选项后关闭，再次点击当前值仍
触发回调并关闭（与 Tone 一致）。

**NSH i18n 集成**：选择 locale 时组件更新内部值（非受控）、调用
`onValueChange(next)`，并在默认 `syncLocale !== false` 时调用
`nsh/i18n` 的 `setLocale(next)`，从而同步 NSH 的 `locale()`、`t()`、`Intl`
默认区域与布局方向（选择 `ar` 可触发 RTL）。自定义选项值若不是合法 BCP-47，
`setLocale` 的 `RangeError` 被捕获并忽略。未传 `value`/`defaultValue` 时，
非受控当前值从 NSH `locale()` 匹配（先精确 value/htmlLang，再基础语言；例如
`en-US` → `en`、`zh-CN` → `zh`、`zh-Hant` → `zh-tw`），并在用户首次选择前跟随
外部 `setLocale` 变化。默认 UI 文案（Language / 语言、Filter... / 筛选语言...、
No matching language / 无匹配语言、More languages / 更多语言、关闭）由 `locale`
属性覆盖；未提供时回退到 NSH `locale()`，因此应用切到中文后对话框标题与读屏
名称自动切换为中文。

```tsx
import { signal } from "nsh";
import { ToneLocaleSwitcher } from "nsh-tone";

function LanguageMenu() {
  const value = signal("en");
  return (
    <ToneLocaleSwitcher
      variant="glyph"
      presentation="popover"
      value={value()}
      onValueChange={value.set}
      showSubtitle
      searchable
    />
  );
}
```

## 类型

```ts
export interface ToneLocaleOption {
  value: string;
  label: string;
  glyph?: string;
  subtitle?: string;
  shortLabel?: string;
  htmlLang?: string;
  dir?: "ltr" | "rtl";
  keywords?: readonly string[];
  disabled?: boolean;
}

export type ToneLocaleSwitcherVariant =
  | "outline" | "ghost" | "icon" | "glyph" | "segmented" | "inline";
export type ToneLocaleSwitcherPresentation = "dialog" | "popover" | "menu";
export type ToneLocaleTriggerDisplay = "auto" | "name" | "short" | "glyph" | "icon";
```

## API — ToneLocaleSwitcher

`ToneLocaleSwitcher`（别名 `LocaleSwitcher`、`LocaleSwitcherProps`、`LocaleOption`；
默认导出）：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `locales` | `ReadonlyArray<ToneLocaleOption>` | `TONE_COMMON_LOCALES` | 展示的 locale 清单 |
| `value` | `string` | — | 受控 locale 值 |
| `defaultValue` | `string` | — | 非受控初始值；未提供且未选择过时从 NSH `locale()` 匹配 |
| `onValueChange` | `(value: string) => void` | — | 选择变化时以新值调用 |
| `variant` | `ToneLocaleSwitcherVariant` | `"outline"` | 触发/主体形态 |
| `presentation` | `ToneLocaleSwitcherPresentation` | `"dialog"` | 按钮形态的浮层：dialog / popover / menu |
| `columns` | `"auto" \| 1 \| 2 \| 3` | `"auto"` | 网格列数；auto：≤1 项 1 列、>10 项且 dialog 3 列、≤3 项且 popover 1 列，否则 2 列 |
| `triggerDisplay` | `ToneLocaleTriggerDisplay` | `"auto"` | 触发文字：auto 按 variant 取 name / short / icon / glyph |
| `showGlyph` | `boolean` | `true` | 显示文字字形键帽；`false` 时选中项用 check 图标 |
| `showSubtitle` | `boolean` | `false` | 显示 `option.subtitle`（与 label 不同时） |
| `size` | `"sm" \| "md"` | `"sm"` | 按钮形态与分段高度 32 / 36（分段药丸 28 / 32） |
| `showChevron` | `boolean` | outline 且非 dialog 时 true | 触发尾部 chevron |
| `icon` | `ToneIconName \| JSX.Element \| false` | 自绘地球 | 触发前置图标；`false` 隐藏；默认地球由描边 View 绘制 |
| `dialogTitle` | `string` | `Language` / `语言` | dialog / sheet 标题 |
| `side` | `"top" \| "bottom"` | `"bottom"` | popover / menu / 分段溢出的首选方向 |
| `align` | `"start" \| "center" \| "end"` | `"end"` | 锚定浮层对齐 |
| `sideOffset` | `number` | `6` | 触发与锚定浮层间距 |
| `searchable` | `boolean` | `false` | 显示搜索框（dialog / popover / menu / inline；分段溢出无搜索） |
| `searchPlaceholder` | `string` | `Filter...` / `筛选语言...` | 搜索占位 |
| `emptyMessage` | `string` | `No matching language` / `无匹配语言` | 空搜索文案 |
| `mobileSheet` | `boolean` | `false` | dialog 在窗口宽 <768pt 时改为底部 ToneSheet |
| `segmentedVisibleCount` | `number` | `2` | segmented 可见药丸数（≥2）；激活项不在其中时替换最后一个 |
| `open` | `boolean` | — | 受控浮层开关 |
| `onOpenChange` | `(open: boolean) => void` | — | 浮层开关变化（关闭时清空搜索） |
| `disabled` | `boolean` | `false` | 禁用；触发/根 45% 且不渲染浮层 |
| `ariaLabel` | `string` | — | 触发/radiogroup 读屏名覆盖（默认 `Language: <endonym>` / `语言：<endonym>`） |
| `accessibilityLabel` | `string \| null` | — | NSH 别名 |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 默认 UI 文案语言（`zh*` → 中文） |
| `syncLocale` | `boolean` | `true` | NSH 扩展：选择时调用 `setLocale(next)`；`false` 只更新组件/回调 |
| `className` / `class` | `string` | — | 触发（或 inline/segmented 根）类名 |
| `contentClassName` | `string` | — | 浮层卡片附加类名 |
| `triggerDataId` | `string` | — | Tone API 对齐：无 testID 时作为触发测试 ID 回退（无 data 属性） |
| `panelDataId` | `string` | — | Tone API 对齐：无 testID 时作为面板/选项/搜索 ID 前缀回退 |
| `testID` | `string` | — | 触发 `${testID}-trigger`、面板 `${testID}-panel`、对话框 `-dialog`、Sheet `-sheet`、网格 `-grid`、搜索 `-search`、选项 `-option-${value}`（标签 `-label`、标记 `-mark`）、分段更多 `-more`、触发标签 `-trigger-label` |
| `style` | `Live<ViewStyle \| undefined>` | — | 触发（或 inline/segmented 根）附加样式 |

## Look 导出（`looks/locale-switcher.ts`）

- `ToneLocaleSwitcherVariant`、`ToneLocaleSwitcherPresentation`、`ToneLocaleTriggerDisplay`
- `LocaleSwitcherLookOptions { variant?, size?, open?, hovered?, disabled?, style? }`
- `LocaleTileState { selected, disabled, compact? }`
- `localeSwitcherLook(options)` 返回：
  - 触发：`triggerStyle(display)`（outline 纸面 32/36 + 1pt `tone-border` +
    specular/`shadowXs`；ghost 透明 + 短代码；icon 方形透明；glyph 方形纸面；
    open 时 `tone-bg-stage` 与强边）、`triggerHoverStyle`、`triggerFocusVisibleStyle`
    （双环焦点）、`triggerDisabledStyle`（0.45）、`triggerLabelStyle(display)`
    （outline 13/500 ink；short 12/500 secondary↔ink；glyph 12/600 ink）、
    `iconSize`（14 / icon 16）、`iconTint`、`chevronStyle(side)`（micro 旋转）、
    `hitSlop`（触控补足 44pt）；`globeStyle` / `globeRingStyle` /
    `globeEquatorStyle` / `globeMeridianStyle` 用描边 View 绘制 14/16pt 地球。
  - 瓦片：`keycapStyle(state)`（24/30pt、`radii.sm`/`radii.md`、选中
    `tone-primary`+`bevelPrimary`，未选 surface+边+纸面阴影，instant 75ms 过渡）、
    `keycapTextStyle`（12pt/600，选中 `tone-ink-on-primary`）、
    `tileGridStyle(columns, compact)`（grid、`repeat(n, minmax(0, 1fr))`、gap
    4/8）、`tileStyle(state)`（常规 minHeight 48 / 紧凑 40、10 圆角 16、1pt 边、
    选中纸面+强边+阴影、禁用 0.45、instant 过渡）、`tileHoverStyle`、
    `tileFocusVisibleStyle`、`tileLabelStyle`（13pt、选中 600 ink / 未选 500
    secondary、`writingDirection`）、`tileSubtitleStyle`（12pt muted + 2pt 上距）、
    `tileDotStyle`（6pt primary 圆点）、`tileEmptyStyle` / `tileEmptyTextStyle`、
    `tileTextWrapStyle`、`tileHitSlop(compact)`。
  - 浮层：`panelStyle(kind, width?)`（solid-first `tone-bg-popover` + 1pt
    `tone-border` + `shadowPopover`；popover/overflow 22pt 圆角、8pt 内边距，
    menu 16pt 圆角、6pt 内边距、minWidth 184）、`scrollStyle(maxHeight)`、
    `panelBodyStyle`、`dialogBodyStyle`（gap 12、上 4 / 下 12）、
    `inlineRootStyle`。
  - 分段：`segmentedRootStyle`（`tone-bg-subtle` 凹槽、1pt `tone-border`、10pt
    圆角、2pt 内边距、gap 2）、`segmentedItemStyle`（高 28/32、水平 10、6pt
    圆角、禁用 0.45）、`segmentedLabelStyle`（12pt/500，选中/悬停 ink，其余
    ink-muted）、`segmentedPillStyle`（绝对铺满纸面滑块 + 边 + 纸面阴影）、
    `segmentedContentStyle`、`segmentedMoreStyle`（28/32 方形）、
    `segmentedMoreHoverStyle`、`segmentedFocusVisibleStyle`、`moreChevronStyle`。
  - 菜单：`menuItemStyle`（36pt 高、8 水平、8pt 圆角、选中 `tone-bg-selected`、
    禁用 0.45）、`menuItemHoverStyle` / `menuItemActiveStyle` /
    `menuItemDisabledStyle`、`menuLabelStyle`（13pt、选中 600 ink / 未选 500
    secondary）、`menuDotStyle`。
- `resolveLocaleDirection(value)`：Tone 的 RTL 基础语言集合（ar、he、iw、fa、
  ur、ps、sd、ug、yi）→ `"rtl"`，其余 `"ltr"`。

## 行为、键盘与无障碍

- **触发**：`role="button"`、`accessibilityLabel`（默认 `Language: <endonym>` /
  `语言：<endonym>`，无激活项时为选择语言）、`accessibilityState` 的
  `expanded` 与 `disabled`；hover 时 ghost/短代码标签与 icon/glyph 颜色升到 ink，
  open 时背景 `tone-bg-stage`、glyph/outline 强边。dialog 形态由触发自身按压切换；
  popover/menu 由 base Popover/Menu 接管触发按击（触发不再另挂 `onPress`）。
- **瓦片网格**：每项 `role="radio"`、`accessibilityState.checked/disabled`、
  `accessibilityLabel` 为原生名称；键帽与标记标记为装饰不进入读屏。方向键、
  `Home`/`End` 在启用选项中围绕网格移动焦点（列数按当前浮层与过滤后数量计算；
  禁用项跳过），只移动焦点不改变选中；Space/Enter 由 NSH 原生激活并选择。
  inline 形态点击后会把焦点留在该瓦片，便于继续键盘操作。
- **分段**：根节点 `role="radiogroup"`；可见药丸 `role="radio"`、roving 焦点
  （激活项，或无启用激活项时首个启用项）；左右方向键/Home/End 直接选中并聚焦
  目标；激活项不在前 N 个可见项时替换最后一个；chevron 触发按钮
  （`role="button"`、`More languages` / `更多语言`）打开 TonePopover 溢出网格。
- **菜单**：base `Menu`（强制 popover 呈现）提供 typeahead、Escape/外部点击、
  上下移动与 Enter；每行 `MenuItem` 为 `role="menuitemradio"` + `checked`，带
  紧凑键帽、原生名称与选中点/check；`searchable` 在行上方渲染搜索框，输入时
  列表在同一浮层内实时过滤且输入框不丢焦。
- **对话框 / Sheet**：ToneDialog 提供模态焦点陷阱/归还、`role="dialog"` 名称取
  标题（Language / 语言）、关闭钮与 Escape/遮罩关闭；`mobileSheet` 在窗口宽
  <768pt 时改用 ToneSheet 底部面板。浮层关闭时清空搜索。
- **禁用**：`disabled` 时触发 45%、读屏 disabled、按压抛
  `ERR_NSH_TEST_DISABLED`，且不渲染浮层；单个 `option.disabled` 瓦片 45%、
  不可聚焦、跳过网格导航、按压被拒绝。
- **搜索**：匹配 value / label / glyph / subtitle / shortLabel / htmlLang /
  keywords 的子串（不区分大小写）；`emptyMessage` 空态在网格中占满整行。

## 测量（900pt 桌面、平台 linux、浅色）

- 触发：outline 高 32（md 36）、底 `#ffffffff`、边 `#e8e8ebff`、圆角 10、
  `shadowXs` `0 1px 2px #09090b0a`；ghost 高 32 透明，标签 `EN`；icon 32×32 方形
  无可见标签；glyph 32×32 方形纸面按钮、标签 `简`；md + short + chevron 高 36、
  标签 `FR`。
- 分段：根底 `#fafafaff`、边 `#e8e8ebff`、圆角 10；药丸高 28；激活 `EN` 标签
  `#09090bff`、非激活 `中` `#505056ff`；3 个 locale 时显示完整名称
  `English` / `简体中文` 并把第 3 个收入溢出。
- inline（宽 420，10 个 locale）：2 列，列宽 204、间距 4；首行 y 302，第二行
  y 346；瓦片最小高 40；选中项底 `#ffffffff`、边 `#d4d4d8ff`、`shadowXs`，未选
  项透明、边 `#00000000`；选中标记 dot 存在，未选无标记。
- inline 自定义（宽 480、4 个 locale、`columns=3`、`showGlyph=false`、
  `showSubtitle`）：en/zh/ja 同行，ar 第二行；选中 ar 标签 `العربية` 并显示
  `Arabic` 副标题；无 dot 标记；禁用根触发 opacity 0.45 且读屏 disabled。
- dialog：`role="dialog"` 名称 `Language`（中文文案时 `语言`）；radiogroup
  `Language: 简体中文`；默认无搜索框；选中 zh 与未选中 en 的瓦片 token 与 inline
  一致；选项点击后对话框关闭、`locale()` 镜像由 `en-US` → `ja`、触发标签换为
  `日本語` 且再次打开选中 ja 带 dot。
- 中文文案：标题 `语言`、radiogroup `语言：English`；搜索 `jap` 只剩
  `日本語`，`zzzz` 显示 `无匹配语言`；选择 zh 后 NSH `locale()` 变为 `zh`，
  下一次打开的对话框标题自动为 `语言`。
- popover：glyph 触发打开面板 `ls-glyph-panel`（非 dialog 角色）；`showSubtitle`
  显示 `Deutsch` + `German`；搜索 `deut` 只留 Deutsch；选择 de 后 `locale()`
  变 `de`、触发标签变 `ß`；Escape 关闭。受控 `value`/`open` 在 popover 中工作，
  `open` 日志 `none → open → close` 且触发 expanded 同步。
- 菜单：`role="menuitemradio"` 共 10 行；选中 `한국어` 回传 `ko`、`locale()`
  变 `ko`、ghost 标签变 `KO`；可搜索菜单输入 `deut` 后仅 1 行 Deutsch 并可选。
- inline 键盘：点击 fr 后选中并聚焦；→ 聚焦 de（焦点环 3 层，选中仍 fr）；↓
  聚焦 pt；Home → en；End → ar；Space 选择 ar、`locale()` 变 `ar`；另一网格中
  → 跳过禁用 fr 聚焦 ja。
- segmented：点击 zh 后 `locale()` 变 `zh`；→ 环绕 en、← 回 zh、Home en、End
  zh；溢出面板列出 ja/ko/fr 等，选择 ja 后可见药丸变 `EN` / `JA`（标签短代码）、
  zh 退出可见行、`locale()` 变 `ja`；3 个 locale 时分段显示完整名称并可从溢出选
  `繁體中文`。
- 窄屏（430pt，`mobileSheet`）：触发后为 ToneSheet 对话框（标题 Language），
  选择 zh 后关闭并更新触发为 `简体中文`。
- `syncLocale={false}`：选择 ja 触发回调并更新标签，但 `locale()` 保持
  `en-US`。
- 深色：根底 `#0a0a0bff`；outline 触发底 `#171719ff`、边 `#262629ff`、标签
  `#fafafaff`；segmented 根底 `#121213ff`、边 `#262629ff`；inline 选中瓦片底
  `#171719ff`、边 `#3f3f44ff`、未选标签 `#d4d4d8ff`；popover 面板底
  `#1d1d20ff`、边 `#262629ff`；切回浅色 token 实时恢复。

## 与 Tone 的差异

- **表面材质**：Tone 的 popover/overflow/menu 使用 `.tone-glass-floating` 玻璃
  浮层（22/16pt 圆角）；NSH Tone 遵循 solid-first 决策，使用 `tone-bg-popover` +
  1pt `tone-border` + `shadowPopover` 的纸面卡片，dialog/sheet 复用 ToneDialog /
  ToneSheet，布局与圆角层级保持一致。
- **地球图标**：41 图标子集没有 Lucide `Globe`，默认前置图标改用描边 View 自绘
  14/16pt 地球（`globeRing` + `equator` + `meridian`）；`icon` 仍可传内置图标名
  或任意 JSX，`false` 隐藏。
- **NSH i18n 直连**：选中默认调用 `nsh/i18n` 的 `setLocale(next)`（非受控时还
  从 NSH `locale()` 匹配初始值并跟随外部切换），Tone 则只通过 provider/回调由
  应用自行切换语言；`syncLocale={false}` 可关闭该副作用。默认 UI 文案在未传
  `locale` 时回退 NSH `locale()`。
- **菜单实现**：Tone 使用 Base UI `Menu.RadioGroup`；NSH 版使用 base `Menu` +
  `MenuItem role="menuitemradio"`（含 typeahead、越界/搜索输入保留字母），
  `searchable` 时搜索框作为菜单首行并实时过滤列表；始终以锚定 popover 呈现
  （不因触摸自动切 sheet），与 Tone 的锚定菜单一致。
- **`ref` / `title` / data 属性**：不转发 DOM ref，不设置 HTML `title` 或
  `data-*` 属性；`triggerDataId` / `panelDataId` 保留为测试 ID 回退，真实测试
  请用 `testID` 派生的 ID。
- **搜索与网格键盘**：Tone 网格方向键不跳过禁用项；NSH 版跳过禁用项并在
  inline 形态点击后保留焦点；Space/Enter 由 NSH 原生按压激活。禁用根完全不渲染
  浮层（受控 `open` 在禁用时也不展示）。
- **NSH 扩展**：`accessibilityLabel`、`class`、`testID`、`style`、`syncLocale`、
  `Live` 的 `locale` 属性，以及 `tileHitSlop` 对紧凑 40pt 瓦片补足 44pt 触控
  高度。
