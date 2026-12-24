---
title: Calendar 日历
description: ToneCalendar — Tone UI 日期与范围日历，基于 nsh/base Calendar + looks/calendar.ts：纸面卡片/无框两种外壳、304pt 网格（38×36 格）、选中主色胶囊、范围软色带、今日强调点、月/年视图、禁用匹配、键盘导航、自定义月/周标签与 renderItem。
order: 38
group: core
---

# Calendar 日历

`ToneCalendar` 包装 `nsh/base` 的 `Calendar`，外观来自 `looks/calendar.ts` 的
`calendarLook`。基座负责全部日历行为与状态：受控/非受控的单个日期或日期范围、
`defaultMonth`、`numberOfMonths` 并排月份、`firstDayOfWeek`、`disabledMatcher`、
`yearRange`、显示月份与视图切换（日网格 / 十二月视图 / 二十年视图）、Previous/Next
翻月与翻页、范围首尾与悬停/键盘预览、方向键/Home/End/PageUp/PageDown/Shift+PageUp/
PageDown、Enter/Space 选择、日期 ISO 读屏标签与选中/禁用状态。Tone 层提供：

- **纸面卡片 / 无框外壳**：`variant="card"`（默认）使用 `tone-bg-card`、
  1px `tone-border`、`radii.lg`（16pt，`borderCurve: "continuous"`）、
  `shadowCard` 阴影与 12pt 内边距；`variant="plain"` 去掉背景、边框、圆角、阴影与
  padding，保留 8pt 间距，适合嵌入弹出层。默认根宽 304pt，多月份自动加宽
  （`304 + 286 × (月份数 − 1)`，双月 590pt）；`style` 可覆盖宽高。
- **网格与尺寸**：内容区 278pt = 7 列 **38×36pt** 格 + 6 道 2pt 列间距；星期标题与
  日期行同高。表头 36pt 高：Previous/Next 命中区 76pt（68pt 内容 + 左右各 4pt
  padding），单月时两枚箭头分居两端、月/年切换钮成对居中；多月时月份标题按基座
  行分布。日期文字 13pt / 500 字重 / 行高 18pt；星期 12pt / 500；
  `tone-ink-muted`。月份与年份选择视图沿用同一格配方（月视图每行 3 格、年视图
  每行 5 格），卡片高度随视图行数变化。
- **状态**：选中日（单个日期、范围首尾、当前月份/年份及打开视图的切换钮）为
  `tone-primary` 圆角 10pt 胶囊 + `tone-ink-on-primary` 文字，悬停不会盖掉选中
  主色；范围中间日为 `tone-bg-selected` 软色方块（无圆角）+ `tone-ink`；半选范围
  预览中，中间日为 `tone-bg-hover` 方块，预览末端为圆角 10pt 软色；非选中项
  `enabled:hover:bg-tone-bg-hover`、`active:bg-tone-bg-active`；禁用日
  `disabled:opacity-45` 且不响应；其他月份外溢日 `tone-ink-faint`；今日数字 600
  字重并在下方绘制 4pt `tone-accent` 圆点；键盘焦点 2pt `tone-control-accent`
  外轮廓（偏移 2pt）；颜色过渡在减少动效时关闭。
- **默认内容绘制**：Previous/Next 使用 ToneIcon `chevron-right`（上一月旋转 180°）；
  星期显示短名；日期显示数字并在今日加强调点；月/年切换与月/年视图项显示完整
  月份名或年份。`weekdays` / `months` 可替换可见标签（按索引回退英文默认），
  `renderItem` 可完全接管条目内容，同时保留 Tone 格子与全部状态样式。
- **行为（基座）**：受控 `value` + `onChange({ value })` 或非受控
  `defaultValue`，值为 ISO 日期 `"YYYY-MM-DD"`，`range` 模式为
  `[start, end]`（半选为 `[start, null]`，空为 `null`）或 `null`。`range` 时首次按
  日期开始范围并触发 `onChangeStart({ value })`，第二次按键完成并触发
  `onChange({ value })`；按更早的日期会重新开始。点击表头月/年切换钮打开月/年
  视图，选择月份/年份回到日视图（不改变已选值，仅切换显示页）；Previous/Next 在
  日视图翻月，在年视图翻 20 年一页。`disabledMatcher` 支持星期数组（0=周日…6=周六）、
  `{ before?, after? }`、`{ from?, to? }` 或 `(iso) => boolean`；禁用日不可点击或
  聚焦。`numberOfMonths` 并排显示多个月份（标题为各月名称）。`yearRange`
  `[start, end)` 限定年视图页范围（默认当年 ±50 年）。
- **无障碍**：根节点使用 `accessibilityLabel`；表头箭头默认读屏名称为
  "Previous month" / "Next month"（可覆盖），月/年切换钮与月/年视图项读屏标签为
  基座数字值（如 "10"、"2026"），多月标题为 `Header`（如 "10 2026"），日期按钮
  标签为 ISO 日期（`2026-10-15`）并暴露 selected / disabled 状态，星期标题为
  `columnheader`（数字 0–6 的基座标签）。

## 用法

```tsx
import { signal } from "nsh";
import { ToneCalendar } from "nsh-tone";

const day = signal<string | null>("2026-10-15");
const span = signal<[string | null, string | null]>(["2026-10-06", "2026-10-14"]);

<ToneCalendar
  defaultMonth="2026-10-15"
  value={day()}
  accessibilityLabel="Pick a date"
  onChange={({ value }) => day.set(value as string | null)}
/>

<ToneCalendar
  range
  defaultMonth="2026-10-15"
  value={span()}
  onChange={({ value }) => span.set(value as [string | null, string | null])}
  onChangeStart={({ value }) => span.set(value as [string | null, string | null])}
/>

<ToneCalendar
  defaultMonth="2026-10-15"
  firstDayOfWeek={1}
  disabledMatcher={[0, 6]}
  previousAccessibilityLabel="上一月"
  nextAccessibilityLabel="下一月"
  weekdays={["日", "一", "二", "三", "四", "五", "六"]}
  months={["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"]}
/>

<ToneCalendar numberOfMonths={2} defaultMonth="2026-10-15" defaultValue="2026-10-20" />
<ToneCalendar variant="plain" defaultMonth="2026-10-15" />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `CalendarValue` | — | 受控值：ISO 日期、`[start, end]`（范围）或 `null` |
| `defaultValue` | `CalendarValue` | — | 非受控初始值 |
| `defaultMonth` | `string \| null` | 当前月 | 无值时初始显示月份（任取该月一个 ISO 日期）；有值时以值的月份优先 |
| `range` | `boolean` | `false` | 范围选择：第一次按开始（`onChangeStart`），第二次完成（`onChange`） |
| `numberOfMonths` | `number` | `1` | 并排月份数（至少 1）；默认壳宽随之加宽，标题显示各月名称 |
| `firstDayOfWeek` | `number` | `0` | 一周首日：0 周日 … 6 周六 |
| `disabledMatcher` | `DateMatcher \| null` | — | 禁用日期：星期数组、`{before?, after?}`、`{from?, to?}` 或 `(iso) => boolean` |
| `yearRange` | `[number, number] \| null` | 当年 ±50 | 年视图可翻页年份 `[start, end)` |
| `variant` | `"card" \| "plain"` | `"card"` | 纸面卡片或无框（弹出层/嵌入） |
| `weekdays` | `readonly string[]` | `Su…Sa` | 从周日开始的星期短名，按索引回退英文默认 |
| `months` | `readonly string[]` | `January…December` | 1–12 月名称，按索引回退英文默认 |
| `renderItem` | `(entry: CalendarEntry) => JSX.Element` | 默认绘制 | 完全自定义条目内容；Tone 格子/状态类仍生效 |
| `previousAccessibilityLabel` | `string \| null` | `"Previous month"` | 上一页/上一月按钮读屏名称（`null` 也回退默认） |
| `nextAccessibilityLabel` | `string \| null` | `"Next month"` | 下一页/下一月按钮读屏名称（`null` 也回退默认） |
| `accessibilityLabel` | `string` | — | 日历根节点读屏名称 |
| `onChange` | `(event: { value: CalendarValue }) => void` | — | 用户完成选择（日期或范围末端） |
| `onChangeStart` | `(event: { value: CalendarValue }) => void` | — | 范围模式开始（或重新开始）范围：`[start, null]` |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根样式（可覆盖默认宽高） |
| `class` | `string` | — | 追加到根节点的类 |
| `testID` | `string` | — | 根节点 testID |

## 状态与 Token（实测）

| 项 | 规则 / 浅色 / 深色 |
|---|---|
| 卡片外壳 | `tone-bg-card` `#ffffffff` / `#171719ff`；1px `tone-border` `#e8e8ebff` / `#262629ff`；圆角 16pt；`shadowCard` 阴影 |
| 无框外壳 | 无背景/边框/圆角/阴影/内边距；宽高与内容间距保留 |
| 选中日 / 范围首尾 | `tone-primary` `#09090bff` / `#fafafaff`，圆角 10pt；文字 `tone-ink-on-primary` `#ffffffff` / `#0a0a0bff`；悬停保持主色（`aria-selected:` 高于 hover） |
| 范围中间日 | `tone-bg-selected` `#09090b0f` / `#ffffff1a`，无圆角；文字 `tone-ink` `#09090bff` / `#fafafaff` |
| 半选预览中段 / 末端 | `tone-bg-hover` `#09090b0a`（深色对应 hover token）；中段无圆角、末端 10pt 圆角 |
| 普通日 / 悬停 / 按下 | 文字 `tone-ink`；悬停 `tone-bg-hover`；按下 `tone-bg-active`；减少动效时无颜色过渡 |
| 日期文字 | 13pt / 500 / 行高 18pt；星期 12pt / 500 / `tone-ink-muted` `#505056ff` / `#b4b4baff` |
| 今日 | 数字 600 字重 + 4pt `tone-accent` 圆点（位于数字下方居中） |
| 外溢日 / 禁用 | 外溢日 `tone-ink-faint` `#64646bff` / `#94949bff`；禁用项 `opacity: 0.45` 且不可按/不可聚焦 |
| 焦点 | `focus-visible:` 2pt `tone-control-accent` 外轮廓，偏移 2pt |
| 网格 / 尺寸 | 根 304pt（双月 590pt）；内边距 12pt；7×38×36pt 格、gap 2pt；表头项高 36pt、箭头命中区 76pt；十月 2026（5 周）卡片高 296pt，plain 270pt |

## 无障碍与键盘

- 根节点由 `accessibilityLabel` 命名；星期为 `columnheader`（基座数字标签 0–6，
  可见短名为 Tone 绘制）；日期为带 ISO 标签的按钮（`2026-10-15`），暴露
  selected / disabled；表头箭头按钮默认名为 "Previous month" / "Next month"，
  可用 `previousAccessibilityLabel` / `nextAccessibilityLabel` 覆盖；月/年切换钮为
  数字标签的按钮（如 "10"、"2026"），多月月份标题为 `Header`（"10 2026"）。
- **Tab 顺序**：Previous、月切换、年切换、Next，随后是日期网格唯一停靠点（落在
  选中日，否则今日，否则首个可用日）。月/年视图各是一个 Tab 停靠点（落在当前
  月/年）。
- **日期键盘**：方向键移动一天/一周；Home / End 移到本周首尾；PageUp / PageDown
  翻一月；Shift+PageUp / PageDown 翻一年；移动越过当前显示月份会自动翻月；
  Enter / Space 选择；禁用日期被跳过且永不获得焦点。
- **月/年视图键盘**：方向键移动月份/年份/行；Home / End 移到行首尾；年视图
  PageUp / PageDown 翻 20 年页；Enter / Space 选择并回到日视图。
- **范围**：开始后移动鼠标或键盘会在范围内显示预览（中间软色、末端软色），第二次
  Enter/Space 或点击完成。

## 审计与验证

- 组件测试：`tests/components/calendar.test.tsx` 4/4（入口
  `tests/components/entries/calendar.tsx` 与
  `tests/components/entries/calendar-keyboard.tsx`）：
  - 结构/几何/标签（浅色 1100×1700）：卡片 304×296、plain 304×270 且无背景/
    圆角/边框/阴影；卡片 `#ffffffff` / 圆角 [16×4] / 1pt `#e8e8ebff` 边框 / 阴影存在；
    表头 278pt 宽、4 个 36pt 高子项、首尾箭头项各 76pt 且贴齐表头两端；42 个
    38×36pt 格子（7 列 + 5 周）首行 x 偏移 `[0,40,80,120,160,200,240]`；双月卡片
    590×296、14 个 columnheader 与 `Header` 标题 `["10 2026","11 2026"]`；中文
    自定义星期/月份标签；选中日背景 `#09090bff`、10pt 圆角、文字 `#ffffffff` /
    13pt / 500 / 行高 18；普通日 `#09090bff`、外溢日 `#64646bff`、星期 12pt/500/
    `#505056ff`；今日（当前系统日期所在月）数字 600 且恰有一个 4×4 圆点位于今日格
    下半部；禁用匹配数组 `[0,6]`、`{after}`、函数谓词、`{from,to}` 的 disabled
    状态逐日正确；自定义 `renderItem` 渲染 `<M10 2026>`、★ 与数字并保留选中主色
    和白字。
  - 交互（浅色 linux）：点击 20 日 → `single:2026-10-20`、`changes=basic:2026-10-20`，
    悬停选中日仍为主色；Next/Previous 翻月显示 2026-11 / 2026-10 且值不变；月切换
    打开 1–12 月视图（切换钮与当前月两个选中钮），选 9 月回到 `September2026` 且
    值不变；年切换打开 `2016..2035`（2026 选中钮两枚），Next 翻到
    `2036..2055`（仅头部年切换钮选中），Previous 返回，选 2027 回到
    `September2027`，再点 21 日 → `single:2027-09-21` 且 selected 样式迁移；范围：
    初始 6–14 日首尾 `#09090bff` + 圆角 10、8 日 `#09090b0f` 无圆角 + 墨色字、
    读屏 selected 6–14 为 true；按 20 日开始 → `starts` 记
    `["2026-10-20",null]`、`changes` 不变、旧范围清除；悬停 23 日显示预览（21/22
    日 `#09090b0a` 无圆角、23 日 `#09090b0a` 圆角 10、24 日无背景、预览文字墨色）；
    按 23 日完成 → `range:["2026-10-20","2026-10-23"]`，21/22 日 `#09090b0f` 无
    圆角、20/23 日主色且 23 日白字；按更早的 18 日重新开始（`starts` 追加
    `["2026-10-18",null]`、`changes` 不变），按 22 日完成
    `range:["2026-10-18","2026-10-22"]` 且 19/20/21 日软色、22 日主色；禁用日
    （周末、函数 13 日、区间 10–12 日、`after` 20 日）按压抛
    `ERR_NSH_TEST_DISABLED` 且不改值，启用日正常上报；自定义 `renderItem` 的表头
    箭头 `Next month` / `Previous month` 可翻月并切换 `M10` ⇄ `M11`，点 16 日上报
    `render:2026-10-16` 并迁移选中样式。
  - 键盘（`calendar-keyboard`，linux 700×700）：5 次 Tab 到达日期网格停靠点（15
    日）；右方向键 + Space 选中 `2026-10-16`；PageDown 显示 `November2026` 且值
    不变，Enter 选中 `2026-11-16`；Home + Space 选周日 `2026-11-15`；End + Space 选
    周六 `2026-11-21`；Shift+PageUp 跳到 `November2025` 不改值，Shift+PageDown
    返回 `November2026`。
  - 深色实时切换（浅色 linux 1100×1700 → 切换 scheme）：卡片背景变 `#171719ff`、
    边框 `#262629ff`；选中日背景 `#fafafaff`、文字 `#0a0a0bff`；普通日文字
    `#fafafaff`、星期 `#b4b4baff`、外溢日 `#94949bff`；范围首尾 `#fafafaff`、中间
    `#ffffff1a` 无圆角且文字 `#fafafaff`；悬停选中日仍保持 `#fafafaff`。
- 守卫：`node --test tests/look-guard.test.ts` 通过（`looks/calendar.ts` 仅用 token、
  finishes 与 token 类，无颜色字面量）；`node scripts/tone.mjs audit` 通过（新增文件
  0 违规；gallery demo/shot ≥12pt 且使用 helper）。
- 截图：`docs/screenshots/calendar/{light,dark}.png`（760×410；左：单日选中
  2026-10-15 的纸面卡片；右：范围 2026-10-06 至 2026-10-14，首尾主色胶囊 + 中间
  软色带；两卡均显示 2026 年 10 月、表头箭头与居中 "October 2026" 切换钮）。
- 演示：`gallery/src/demos/calendar.tsx` 置于 Fields 卡片（OTP 与 Select 之间，
  提示更新为 `Calendar · OTP · …`）：受控单日日历 + 侧栏选中值与 Oct 15 / Clear
  按钮；gallery 测试断言初始 `2026-10-15`，点 20 日更新为 `2026-10-20`，Clear 显示
  `No date`，Oct 15 重置，打开月视图选 9 月显示 `September2026` 并选 15 日更新为
  `2026-09-15`。gallery headless 高度 4640→4960，web 截图 1100×4320→4640，
  已重拍 gallery light/dark 并检查 Fields 卡片与页脚无裁切。
