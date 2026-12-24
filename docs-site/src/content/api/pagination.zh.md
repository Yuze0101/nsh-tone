---
title: Pagination 分页
description: TonePagination — Tone UI 分页栏，基于 nsh/base Button + ToneSelect + looks/pagination.ts：左侧总行数与每页条数选择、右侧首页/上一页/页码胶囊（智能省略号）/下一页/末页，支持 compact 计数变体、受控页码、禁用条与桌面 32pt / 触屏 44pt 尺寸。
order: 49
group: core
---

# Pagination 分页

`TonePagination` 是 Tone 的分页导航栏：一条可换行的 `role="navigation"`
横向条，左侧信息组显示总行数（`totalItems`，如 `238 rows`）与可选的每页条数
选择器（`ToneSelect`，展示 `Rows` 标签），右侧分页器包含可选的 compact 计数
（`page / pageCount`）、首页 / 上一页 / 下一页 / 末页四个箭头按钮，以及带智能
省略号的页码胶囊。外观来自 `looks/pagination.ts` 的 `paginationLook`，交互
按钮使用基座 `Button`（提供键盘激活、禁用/选中状态与焦点环），每页选择器复用
`ToneSelect`。基座 `Pagination` 自带页码表、上一页/下一页与 landmark，但缺少
首页/末页、compact 计数、总行数与每页选择器，因此 Tone 直接用基座原语搭出
这套结构，同时保留当前页的 ARIA `current="page"` 与 `navigation` landmark。

- **导航条**：`flexWrap: "wrap"`、`justifyContent: "space-between"`、
  `gap: 12`；禁用时整条 `opacity: 0.6`。信息组 `gap: 10`，文字 13pt、
  `tone-ink-secondary`、等宽数字（`tabular-nums`）。每页选择器包装
  `minWidth: 80`，`Rows` 标签与 `ToneSelect size="sm"`（可访问名
  `Rows per page`）。
- **分页器**：右对齐、`gap: 4`、可换行。四个箭头与页码都是圆形胶囊
  （`borderRadius: 9999`、`borderWidth: 0`、透明底）：桌面 **32pt** 方形
  （`controlHSm`）、触屏 **44pt**（`TOUCH_TARGET`）。箭头字形为
  `«` `‹` `›` `»`（16pt/500、`tone-ink-secondary`、居中）；页码为 13pt
  （`text.sm`）/500 `tone-ink-secondary`，当前页 13pt/**600**
  `tone-ink` 且背景 `tone-bg-selected`（浅 `#09090b0f` / 深 `#ffffff1a`）。
  悬停非当前项 `tone-bg-hover`、按下 `tone-bg-active`、焦点 `focusRing()`
  双环阴影、单项禁用 `opacity: 0.45`。省略号位 28pt 宽 × 控件高，14pt
  `tone-ink-faint` 的 `…`，读屏隐藏（`accessibilityElementsHidden`）。
  页码容器额外 `gap: 2`、水平 `margin: 2`、垂直 `padding: 2`。
- **页码范围算法（与 Tone 一致）**：`siblingCount` 默认 1；总槽位
  `siblings * 2 + 5`，`pageCount` 不超过槽位数时显示全部页码；否则始终显示
  首页与末页，并围绕当前页显示左右各 `siblings` 个邻页。例：12 页、
  `siblingCount=1` 时第 1 页 → `1 2 3 4 5 … 12`；第 6 页 →
  `1 … 5 6 7 … 12`；第 12 页 → `1 … 8 9 10 11 12`；`siblingCount=0`
  的第 6/100 页 → `1 … 6 … 100`。
- **状态与事件**：受控 `page` 会夹取到 `1..pageCount`（`pageCount` 至少 1）；
  按首页/上一页/下一页/末页或页码时，若禁用或目标等于当前页则不触发，
  否则以夹取后的页码调用 `onPageChange(page)`。上一页在第一页禁用、下一页/
  末页在末页禁用、首页/上一页在第一页同时禁用；首页/末页在单页时也禁用。
  父组件更新 `page` 后页面立即重绘（所有派生值在响应式表达式内读取）。
- **变体**：`variant="compact"`（或 `showPageNumbers={false}`）隐藏页码胶囊，
  在箭头左侧显示 13pt/500 `tone-ink-secondary` 的计数文本
  `"{page} / {pageCount}"`（可访问名相同），例如 `6 / 12`。`siblingCount`
  同样适用于默认变体，设为 `0` 只保留当前页与省略号。`totalItems` 与每页
  选择器在两种变体中都可显示；每页选择器仅当 `pageSize`、`pageSizeOptions`
  与 `onPageSizeChange` 同时提供时出现。
- **与 Tone 的差异**：箭头使用文本字形 `« ‹ › »` 而非 Lucide 图标（图标子集
  无上下翻页箭头）；当前页胶囊为纯色 `tone-bg-selected` 而非 Tone 的玻璃
  胶囊；未实现滚动数字切换动画、本地化/复数文案（固定英文 `rows`）与
  可编辑页码输入，也未实现跨分页项的 roving 方向键（按钮可按 Tab 逐个聚焦，
  Enter/Space 由基座 `Button` 激活）；未内置“首页/末页”快捷键。

## 用法

```tsx
import { signal } from "nsh";
import { TonePagination } from "nsh-tone";

const page = signal(1);
const size = signal(10);

<TonePagination
  testID="results"
  accessibilityLabel="Results pages"
  page={page()}
  pageCount={12}
  totalItems={238}
  pageSize={size()}
  pageSizeOptions={[10, 25, 50]}
  onPageChange={(next) => page.set(next)}
  onPageSizeChange={(next) => {
    size.set(next);
    page.set(1);
  }}
/>;

// 紧凑计数（无页码）：6 / 12 + 四个箭头
<TonePagination page={page()} pageCount={12} variant="compact" onPageChange={page.set} />;

// 仅当前页与省略号
<TonePagination page={6} pageCount={100} siblingCount={0} onPageChange={(p) => console.log(p)} />;

// 整条禁用（60% 不透明度，所有项不可按）
<TonePagination page={4} pageCount={8} disabled onPageChange={(p) => console.log(p)} />;
```

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `page` | `number` | — | 当前页（从 1 起，夹取到 `1..pageCount`）。受控：在 `onPageChange` 中更新。 |
| `pageCount` | `number` | — | 总页数（至少按 1 处理）。 |
| `onPageChange` | `(page: number) => void` | — | 选择页码、上/下一页、首页或末页；选择当前页不会触发。 |
| `pageSize` | `number` | — | 当前每页条数；与 `pageSizeOptions`、`onPageSizeChange` 同时提供时显示选择器。 |
| `pageSizeOptions` | `ReadonlyArray<number>` | — | 每页选择器选项（如 `[10, 25, 50]`）。 |
| `onPageSizeChange` | `(size: number) => void` | — | 每页选择器选中新值。 |
| `totalItems` | `number` | — | 总行数，渲染为 `"{totalItems} rows"` 并加 `testID` `${testID}-total`。 |
| `variant` | `"default" \| "compact"` | `"default"` | `default` 为数字分页栏；`compact` 仅计数 + 四个箭头。 |
| `showPageNumbers` | `boolean` | `true` | 默认变体是否显示页码胶囊；`false` 时只显示计数。 |
| `siblingCount` | `number` | `1` | 当前页两侧各显示多少个邻页（≥0）。 |
| `disabled` | `boolean` | `false` | 整条禁用并降至 60% 不透明度；不响应按压/选择。 |
| `accessibilityLabel` | `string \| null` | `"Pagination"` | 导航 landmark 的可访问名。 |
| `testID` | `string` | — | 根标识；控件 `${testID}-first` / `-previous` / `-next` / `-last` / `-page-${n}` / `-counter` / `-total` / `-size`，省略号 `${testID}-ellipsis-left` / `-ellipsis-right`。 |
| `style` | `Live<ViewStyle>` | — | 追加到导航条样式（`paginationLook().navStyle` 之上）。 |
| `class` | `string` | — | 导航条类名。 |

导出：`TonePagination`（默认导出同名）、`TonePaginationProps`、
`TonePaginationVariant`。look：`looks/pagination.ts` 的 `paginationLook()`
返回 `navStyle`、`infoStyle`、`infoTextStyle`、`pageSizeRowStyle`、
`pageSizeWrapStyle`、`pagerStyle`、`pagesStyle`、`counterStyle`、
`ellipsisStyle`、`ellipsisTextStyle`、`arrowLook()` 与 `pageLook({ current })`
（各含 `style` / `hoverStyle` / `activeStyle` / `focusVisibleStyle` /
`disabledStyle`，页胶囊另有 `labelStyle`，箭头另有 `glyphStyle`），全部已从
`nsh-tone` 导出。

## 状态与 Token（实测）

| 部位 | 浅色 | 深色 |
| --- | --- | --- |
| 当前页胶囊背景 | `tone-bg-selected` `#09090b0f` | `#ffffff1a` |
| 当前页文字 | `tone-ink` `#09090bff`，13pt/600 | `#fafafaff` |
| 其他页码文字 | `tone-ink-secondary` `#323236ff`，13pt/500，透明底 | `#d4d4d8ff` |
| 箭头字形 | `tone-ink-secondary` `#323236ff`，16pt/500 | `#d4d4d8ff` |
| 省略号 `…` | `tone-ink-faint` `#64646bff`，14pt | `#94949bff` |
| 总行数 / 计数 / `Rows` | `tone-ink-secondary` `#323236ff`，13pt | `#d4d4d8ff` |
| 悬停 / 按下 / 焦点 | `tone-bg-hover` / `tone-bg-active` / `focusRing()` 双环 | 同 token 深色值 |
| 单项禁用 | `opacity: 0.45` | 同 |
| 整条禁用 | `opacity: 0.6` | 同 |

实测（900×700 桌面 Linux，主分页 `238 rows / Rows 10 / 1..5 … 12`）：导航条
位于 `(20, 56)`、宽 **860pt**、高 **36pt**；`238 rows` 位于 `(20, 66)`、
58×15pt；每页选择器 `(123, 58)`、宽 **80pt**、高 **32pt**；首页按钮
`(497, 58)` 32×**32pt**、圆角 `[9999,…]`、透明底；上一页 `(533, 58)`、
页码 1 `(571, 58)` 宽 32pt（圆角 `[9999,…]`、背景 `#09090b0f`、文字
`#09090bff`/600）、省略号位宽 **28pt** 高 **32pt**、下一页 `(812, 58)`、
末页 `(848, 58)`；未选中页码 2 为透明底、文字 `#323236ff`/500；`«` 字形
`#323236ff`、`…` 字形 `#64646bff`。深色切换（`ToneThemeController`/
`setColorScheme`）后当前页文字 `#fafafaff`、背景 `#ffffff1a`、其他页码
`#d4d4d8ff`、省略号 `#94949bff`、`«` `#d4d4d8ff`，切回浅色恢复。

## 无障碍与键盘

- 根为 `role="navigation"`，名称默认 `Pagination`（`accessibilityLabel`
  可改，实测 `role:navigation[Results pages]`）。页码是 `button`，可访问名
  `Page N`（如 `Page 1`），当前页 `current="page"`，其他页无 current；
  箭头可访问名分别为 `First page`、`Previous page`、`Next page`、
  `Last page`，位于边界时 `enabled=false` 且按压被拒绝（返回
  `ERR_NSH_TEST_DISABLED`）。省略号带 `accessibilityElementsHidden`，不会
  被读屏朗读为可操作项；compact 计数为带 `accessibilityLabel` 的文本
  （如 `6 / 12`）。每页选择器可访问名 `Rows per page`。
- 键盘/按压：按钮由基座 `Button` 提供角色、按压与键盘激活（Enter/Space），
  焦点显示 Tone 双环；按压当前页、或禁用条上的任意项都不会调用
  `onPageChange`（禁用项还拒绝按压）。整条 `disabled` 时四个箭头、所有页码
  与每页选择器均禁用（选择器 `enabled=false`），整条 60% 不透明度；单项在
  边界自动禁用并 45% 不透明度。
- 指针/触屏：桌面与触屏均通过 `onPress` 触发；触屏轴下按钮/页码/省略号高度
  提升到 **44pt**（`TOUCH_TARGET` 轴），桌面 32pt；画廊手机尺寸测试覆盖
  Next / 页码 4 与 compact Next 路径。
- 响应式与受控：父信号更新 `page`、`pageSize` 后，当前页高亮、计数、页码
  范围与选择器值立即更新（实测 Next 后 `page-2` current、按压 4 后
  `page-4` current、compact Next 后计数 `7 / 12`；越界 `page=99` 夹取到 5）。

## 审计与验证

- 组件测试：`tests/components/pagination.test.tsx` **4/4**（入口
  `tests/components/entries/pagination.tsx`，浅/深 900×700 桌面 Linux）：
  1. 主分页渲染与几何/token：`238 rows`、`Rows 10`、页码 1..5 + 右省略号 +
     12、当前页 `current="page"`/`Page 1`/背景/600 文字、未选中 2 号 500
     `#323236ff`/透明底、首/上一页禁用与下/末页可用、按钮 32×32、圆角
     9999、字形 `«` 与 `…` 颜色、省略号 28×32、左侧信息位于分页器左侧。
  2. 交互与受控：Next → page 2（current 切换、日志 `page:2`）、点击 4 →
     page 4、Last → page 12（后续/末页禁用，上一页/首页可用，范围
     `1 … 8..12`）、点当前页 12 不重复上报、First → page 1（上一页禁用并
     拒绝按压）、跳转第 6 页得到 `1 … 5 6 7 … 12`、每页选 25 上报
     `size:25` 且状态 `page:6 size:25`。
  3. compact 计数与变体：`6 / 12` 标签与箭头翻页（Next→7、Last→12、
     Previous→11、First→1）、`showPageNumbers=false` 隐藏页码保留 `3 / 4`
     计数、`siblingCount=0` 第 6/100 页为 `1 … 6 … 100`、越界 `page=99/5`
     夹取到 5、整条禁用 60% 不透明度/全部项与选择器禁用/按压拒绝且日志不变。
  4. 深色切换：当前/其他页码、当前背景、省略号与 `«` 字形 token 变化，切回
     浅色恢复。
- 画廊：`gallery/src/demos/pagination.tsx` 位于 **Navigation 导航卡片**
  （Disclosure 之后、Overlays & Menus 之前）：预览卡状态行
  `demo-pagination-status`（`Page 1 of 12 · 10 rows/page`）、主分页
  （12 页、238 行、每页 10/25/50、切换每页回到第 1 页）与 compact 示例
  （`demo-pagination-compact` + 状态行）；`gallery/App.test.tsx` **3/3**
  通过（触屏 Next → 第 2 页、点 4 → 第 4 页、compact Next → `7 / 12`）。
  画廊 headless 高度 6450→**6720**，Web 截图 1100×6200→**1100×6440**
  （页脚完整可见）。
- 截图：`docs/screenshots/pagination/{light,dark}.png`（760×300）：主分页
  显示 `238 rows`、`Rows` 选择器、当前第 6 页胶囊、两侧省略号与四个箭头，
  下方分隔线与 compact 计数 `6 / 12`；深浅色均已目视复查；
  `docs/screenshots/gallery/{light,dark}.png` 重拍并检查页脚。
- 守卫：look-guard **3/3**；`node scripts/tone.mjs audit` **195 文件 0 违规**
  （0 MUST · 0 SHOULD）；look/UI/demo/shot 无颜色字面量。全量 harness
  `node scripts/run-tests.ts` **ALL PASS 17/17**。
