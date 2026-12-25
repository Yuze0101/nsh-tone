---
title: KPI Card 指标卡片
description: ToneKpiCard — Tone UI 指标读数卡片（bucket B：View/Text + Canvas + ToneSkeleton）：raised/subtle 卡片表面、14pt/500 弱化标签与 status/icon/箭头尾部组、25pt/600 等宽数字值（本地化数字格式化）或轻量 hero 遥测数字、语义趋势 delta（success/destructive/neutral + 方向箭头或横杠）、对比副标题、96×28 Canvas 迷你趋势图（折线 + 渐变面积 + 描边端点）、目标读数与 4pt 进度条、次要指标行与页脚、忙碌加载骨架、可点击按钮与净化链接、深色 token 与窄屏布局。
order: 87
group: core
---

# KPI Card 指标卡片

`ToneKpiCard` 是 Tone 的仪表盘指标磁贴，在 NSH 上由 **View/Text + Canvas（2D
迷你趋势图）+ ToneSkeleton + `nsh/base` Button/Link** 组成。根节点为 Tone 卡片
表面：`tone-bg-card` 底、1pt `tone-border` 边、16pt continuous 圆角
（`radii.lg`）、两层卡片阴影与 `cardP`（20pt）内边距，默认无 gap —— 子块以显式
外边距堆叠。`variant="subtle"` 切换为 `tone-bg-subtle` 底、1pt
`tone-border-subtle` 边且无阴影；`outline`、`ghost` 透传卡片配方。

**表头**：space-between 行（gap 8）：左侧标签为 14pt/500（`caption`）、行高
`1.5 × caption`（21）、`tone-ink-muted`、单行截断；右侧可选不收缩
尾部组（gap 6、垂直居中）：`status` 槽（JSX，如 `ToneBadge`）、`icon`（内置
图标名以 16pt `tone-ink-faint` 绘制，或自定义 JSX 放在 shrink-0 容器）
以及交互卡片的 13pt `arrow-up-right`（`tone-ink-faint`；悬停变
`tone-ink` 并向右上轻移 2pt，减少动效时不动）。

**数值行**（表头下 8pt，等宽数字）：`minWidth: 0` 的可收缩左列与右对齐的
迷你趋势图。数值为 `tone-text-2xl`（25pt）/ 600 / 行高 1 / ink，显示字距
−0.024em（中文 −0.004em；25pt 时为 −0.6pt / −0.1pt）。`appearance="hero"`
切换为 Tone 轻量遥测数字：字重 300（`weights.light`）、字距 −0.04em、行高
0.96，以及按 `windowSize().width` 计算的流式字号
`clamp(2.25rem, 1.9rem + 1.4vw, 3.25rem)`（36–52pt）—— 900pt 时 43pt，
390pt 时 36pt。

**格式化**：数字按千分位分组，固定 `decimals`（`0–20`），默认最多 3 位小数；
非零负值使用 U+2212（`−`）；非有限值（`NaN`、`±Infinity`）输出 `"—"`；四舍五入
为零的负值不保留负号。`prefix` / `suffix` 同时包裹数字与字符串值。对应
`formatKpiNumber` / `formatKpiValue`（不依赖 Intl 的确定性移植，覆盖 Tone
`formatToneNumber` 的 KPI 选项）。

**Delta**（存在 `delta` 或 `comparison`）：左列内 gap 8 的可换行行。`delta` 为
13pt/500 等宽、行高 13，带 13pt 图标（gap 2）：去空白后以 `-` 或 `−` 开头用
`arrow-down-right`，以 `+` 开头用 `arrow-up-right`，否则按 tone（destructive →
下箭头、neutral → 9×1.5pt 横杠、success → 上箭头）。颜色：

| `deltaTone` | 文字 | 图标 |
|---|---|---|
| `success`（默认） | `tone-ink-secondary` | `tone-ink-secondary` |
| `destructive` / `danger` | `tone-danger-ink` | `tone-danger` |
| `neutral` | `tone-ink-muted` | `tone-ink-faint` |

`comparison` 为同一行的 13pt 弱化副标题（`1.5 × sm` = 19.5）。

**迷你趋势图**：`sparkline` 至少 2 个值才绘制 96×28 Canvas（2pt 内边距、右对齐、
不收缩；更短数组隐藏）。几何在 96×28 viewBox 上计算，平线居中；Canvas 绘制带
垂直渐变（`alphaOf(stroke, 0.24)` → 0）的面积路径、1.6pt 圆头圆角折线，再绘制
2.2pt 端点圆（填充描边色）与 1.2pt 衬底描边（`tone-bg-card`，subtle 卡片为
`tone-bg-subtle`）。描边色：destructive → `tone-danger`，neutral →
`tone-ink-muted`，success → `tone-ink`。token 在 `draw` 内读取，
主题切换会自动重绘。

**目标**：数值行下 12pt，6pt 间距纵列：13pt 等宽读数行（space-between、gap 8）
与 4pt 药丸轨道。`current` 非有限按 0；`goal` 非有限或 ≤0 按 0（0%）。左侧为
`target.label` 或默认 `current / goal`（不定小数格式化）。有 label 时右侧在百分比
前加弱化比例（500，右外边距 6pt）。百分比为 `Math.round(rawPct)%` —— 不夹紧，
超额显示 `120%` —— 当 `current >= goal`（且 `goal > 0`）时显示 12pt `check`
图标（`tone-ink-secondary`）；`showPercent` 默认 true。轨道
`tone-bg-muted`，`tone-primary` 填充自左缩放（`scaleX`、
`transformOrigin: "left center"`、`transform` 过渡 220ms，减少动效时取消）。

**次要指标与页脚**：上一块下 12pt，均为 1pt `tone-border-subtle` 顶细线 + 10pt
内边距。`secondaryMetric` 为基线 space-between 行（gap 8）：13pt 弱化截断标签
与不收缩的 13pt/500 等宽 `tone-ink-secondary` 值（字符串、数字或
JSX）。`footer` 为 13pt 弱化文本（字符串/数字）或 `-footer` 内的自定义 JSX。

**加载**：`loading` 用 12pt 间距骨架列替代主体：表头行（96×14 标签 + 16×16
图标）、数值行（112×28 数值 + 56×20 delta）、设置 `target` 时全宽 4pt 药丸
轨道、设置 `secondaryMetric` 或 `footer` 时 75% 宽 14pt 块，均为
`ToneSkeleton` rect、`tone-radius-sm`（脉动，减少动效时停止）。普通根节点变为
`role="status"`、`accessibilityState.busy = true`，无障碍名称 `Loading <label>`
（中文 `<label> 加载中`）。加载状态可响应式切换。

**交互**：`onClick` 将根渲染为 `nsh/base` Button（role `button`；悬停边
`tone-border-hover` + `shadowSm`、0.99 按压缩放、焦点环）并显示表头箭头。安全的
`href`（`#`、`?`、`./`、`../`、除 `//` 与 `/\` 外的 `/`，或 `http:`、`https:`、
`mailto:`、`tel:`）渲染为 `nsh/base` Link（role `link`，由系统处理器打开；
`onClick` 同时触发）。不安全协议（`javascript:`、`//host`、`data:`…）被丢弃：
有 `onClick` 时降级为 Button，无 `onClick` 时为普通卡片但仍显示箭头（与 Tone
一致）。

**无障碍**：标签、数值、delta、读数与槽位均为普通 Text/View，组合成根无障碍
名称（或由 `accessibilityLabel` 覆盖）。目标轨道为 `role="progressbar"`，
`accessibilityValue { min: 0, max: 100, now: round(clampedPct), text:
"<now>%" }`，标签为 `target.label ?? "<label> progress"`（中文
`"<label> 进度"`）。加载状态暴露 busy 状态与本地化名称。

```tsx
import { ToneKpiCard } from "nsh-tone";

function Metrics() {
  return (
    <ToneKpiCard
      label="Active Docs"
      value={1482}
      delta="+1.83%"
      deltaTone="success"
      comparison="vs last 30d"
      icon="file-text"
      sparkline={[12, 15, 13, 18, 17, 22, 20, 26]}
      target={{ current: 1482, goal: 2000, label: "Quarterly goal" }}
      secondaryMetric={{ label: "Weekly growth", value: "6.4%" }}
      footer="Updated 2 min ago"
    />
  );
}
```

## 类型

```ts
export type ToneKpiCardDeltaTone = "success" | "destructive" | "danger" | "neutral";
export type ToneKpiCardAppearance = "default" | "hero";
export type ToneKpiCardVariant = "default" | "raised" | "outline" | "subtle" | "ghost";
export type ToneKpiCardDeltaIcon = "up" | "down" | "flat";

export interface ToneKpiCardTarget {
  current: number;
  goal: number;
  label?: string;
  showPercent?: boolean;
}

export interface ToneKpiCardSecondaryMetric {
  label: string;
  value: string | number | JSX.Element;
}
```

## API — ToneKpiCard

`ToneKpiCard`（默认导出）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` | `string` | 必填 | 指标名称（14pt/500 弱化） |
| `value` | `number \| string` | 必填 | 核心数值；数字格式化，字符串原样输出 |
| `prefix` / `suffix` | `string` | — | 值前后缀 |
| `decimals` | `number` | — | 固定小数位（0–20）；默认最多 3 位 |
| `delta` | `string` | — | 趋势变化标签 |
| `deltaTone` | `"success" \| "destructive" \| "danger" \| "neutral"` | `"success"` | Delta 颜色与默认箭头方向（`danger` 为 `destructive` 别名） |
| `comparison` | `string` | — | delta 旁对比副标题 |
| `sparkline` | `ReadonlyArray<number>` | — | 趋势样本；长度 ≥ 2 时绘制 |
| `sparklineAnimate` | `boolean` | `false` | 为对齐保留；NSH 直接绘制最终图形 |
| `icon` | `ToneIconName \| JSX.Element` | — | 表头图标（内置名 → 16pt faint；JSX 原样） |
| `status` | `JSX.Element` | — | 表头右上角状态槽（如 ToneBadge） |
| `target` | `ToneKpiCardTarget` | — | 目标读数 + 4pt 进度条 |
| `secondaryMetric` | `ToneKpiCardSecondaryMetric` | — | 细线下次要指标行 |
| `footer` | `string \| number \| JSX.Element` | — | 细线下页脚槽 |
| `onClick` | `() => void` | — | 卡片变为可按压按钮 |
| `href` | `string` | — | 卡片变为净化链接 |
| `appearance` | `"default" \| "hero"` | `"default"` | 25pt/600 展示体或轻量流式遥测数字 |
| `variant` | `ToneKpiCardVariant` | `"default"` | `default` → raised；`subtle` → 内凹底；`outline`/`ghost` 透传 |
| `animateNumber` | `boolean` | `true` | 为对齐保留；NSH 静态渲染 |
| `loading` | `boolean` | `false` | 忙碌状态 + 骨架行 |
| `locale` | `string` | NSH `locale()` | 加载/进度标签文案（`zh*` → 中文）与中文显示字距 |
| `accessibilityLabel` | `string \| null` | — | 无障碍名称覆盖 |
| `class` / `className` | `string` | — | 根附加类 |
| `style` | `ViewStyle` | — | 合并到根样式 |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

测试 id 后缀：`-header`、`-label`、`-trailing`、`-status`、`-icon`、`-arrow`
（`-arrow-glyph`）、`-value-row`、`-value-block`、`-value`、`-delta-row`、
`-delta`（`-delta-icon`、`-delta-glyph` / `-delta-bar`、`-delta-text`）、
`-comparison`、`-sparkline`、`-target`（`-target-row`、`-target-label`、
`-target-value`、`-target-ratio`、`-target-percent`、`-target-check`、
`-target-percent-text`、`-target-bar`、`-target-fill`）、`-secondary`
（`-secondary-label`、`-secondary-value`）、`-footer`（`-footer-text`）、
`-loading-header`、`-loading-value`、`-skeleton-label`、`-skeleton-icon`、
`-skeleton-value`、`-skeleton-delta`、`-skeleton-target`、`-skeleton-extra`。

## Look 导出（`looks/kpi-card.ts`）

- 类型：`ToneKpiCardDeltaTone`、`ToneKpiCardAppearance`、`ToneKpiCardVariant`、
  `ToneKpiCardDeltaIcon`、`KpiSparklineGeometry`、`KpiNumberOptions`、
  `KpiCardLookOptions { appearance?, variant?, deltaTone?, interactive?,
  loading?, zh?, style? }`（适用项均为 Live）。
- 纯函数：`formatKpiNumber(value, { decimals?, locale?, fallback? })`、
  `formatKpiValue(value, { prefix?, suffix?, ... })`、
  `kpiDeltaIcon(delta?, tone?)` → `"up" | "down" | "flat"`、
  `kpiSparklineGeometry(values)` → `{ width, height, linePath, areaPath,
  last }` 或 null、`kpiHeroFontSize(viewportWidth)`，常量
  `KPI_SPARKLINE_WIDTH = 96`、`KPI_SPARKLINE_HEIGHT = 28`。
- `kpiCardLook(options)` 返回：`isSubtle`；`rootStyle`（卡片表面 + 纵列，
  加载时 gap 12 否则 0，subtle 边覆盖，合并 style）；`hoverStyle`、
  `activeStyle`、`focusVisibleStyle`、`disabledStyle`；`headerStyle`、
  `labelStyle`、`trailingStyle`、`iconWrapStyle`、`arrowStyle(hovered)`；
  `valueRowStyle`、`valueBlockStyle`、`valueTextStyle`（hero 或展示字号）；
  `deltaRowStyle`、`deltaStyle`、`deltaTextStyle`、`deltaIconTint`、
  `deltaIconBoxStyle`、`deltaBarStyle`、`comparisonStyle`；
  `sparklineStyle`；`targetStyle`、`targetRowStyle`、`targetLabelStyle`、
  `targetValueStyle`、`targetRatioStyle`、`targetPercentStyle`、
  `targetPercentTextStyle`、`trackStyle`、`fillStyle(ratio)`；
  `secondaryStyle`、`secondaryLabelStyle`、`secondaryValueStyle`、
  `secondaryValueWrapStyle`；`footerStyle`、`footerTextStyle`；
  `loadingHeaderStyle`、`loadingValueStyle`。

## 行为与无障碍

- **数字格式**：确定性千分位分组（不依赖 `Intl`）、U+2212 负号、`decimals`
  夹紧 0–20、非有限 → 回退 `"—"`。
- **响应式属性**：`loading`、`value`、`delta`、`sparkline`、`target` 均为响应式
  读取；切换 loading 会原位替换内容与 status 角色/名称，画廊演示的范围切换会
  实时更新数值、delta、趋势图与目标进度。
- **目标夹紧**：百分比显示不夹紧（`120%`），而进度条与 `progressbar` 的 `now`
  夹紧到 0–100；达标时附加勾选图标。
- **悬停/焦点**：交互卡片使用卡片悬停边 + `shadowSm`；箭头在非减少动效下向右上
  位移 2pt；按压缩放 0.99。
- **深色主题**：卡片、subtle 底、细线、文字、delta 颜色、条轨道/填充与趋势图
  描边均在绘制时读取 token。

## 实测（900pt 桌面、linux、浅色；窄屏 390×900）

- 主卡片（420pt 宽）：x=20、y=116、420×251；底 `#ffffffff`、边 `#e8e8ebff`、
  圆角 `[16,16,16,16]`、两层阴影。表头 378×22 x=41,y=137；标签 303×21
  x=41,y=138；尾部组 67×22 x=352,y=137（徽章 45×22，图标 16×16
  x=403,y=140）。数值行 378×53 x=41,y=167；数值 145×25；delta 行 145×20
  y=200（delta 58×13 y=203：图标 13×13、文字 43×13 x=56）；对比 79×20
  x=107,y=200；趋势图 96×28 x=323,y=192。目标 378×29 y=232：读数行 378×19、
  标签 348×19、百分比 22×19 x=397、轨道与填充 378×4 y=257（圆角 9999、填充
  `#09090bff`）。次要行 378×31 y=273（标签 93×20、值 29×20 x=390,y=284）；
  页脚 378×30 y=316（文字 378×19 y=327）。细线 `#09090b0e`。标签 14/500
  行高 21 `#505056ff`；数值 25/600 行高 25 字距 −0.6 `#09090bff`；delta
  13/500 行高 13 `#323236ff`；对比 13 行高 19.5 `#505056ff`；目标标签弱化、
  百分比 13/600 `#09090bff`；次要值 13/500 `#323236ff`；页脚 13 弱化。
  组合名称：`Active Docs Live 1,482 +1.83% vs last 30d 1,482 / 2,000 74%
  Weekly growth 6.4% Updated 2 min ago`；进度条 role `progressbar`、标签
  `Active Docs progress`、值 `74%`。
- 格式卡片位置/高度：`$1,234.50 USD` 420×117、`1,234.568` 420×96、
  `−12.3 ms` 420×96、`—` 420×96、`12ms` 420×96、`0` 420×96、`37 ms`
  420×124、`0.42%` 420×117。destructive delta `#bf2328ff`，neutral
  `#505056ff` 配 9×1.5pt 横杠 `#64646bff`；单点趋势图隐藏。
- subtle 卡片：420×99 y=1722，底 `#fafafaff`、边 `#09090b0e`、无阴影。hero
  卡片：420×133 y=1577，数值 119×41 x=41,y=1627，delta 行 y=1676；43pt/300、
  行高 41.28、字距 −1.72。
- 目标：带标签 420×138 y=1833（读数行 378×19、标签 249×20 x=41、比例 93×20
  x=298、百分比 22×20 x=397、轨道 y=1946）；达标 420×137 y=1983（标签
  325×19、值 45×19 x=374、勾选 12×12 x=374,y=2074、百分比 29×19 x=390，
  进度条值 `100%`、文本 `120%`）；隐藏百分比 420×138 y=2132（比例 51×20、
  无百分比）；goal 为 0 420×137 y=2282（`5 / 0`、`0%`、进度条 `0%`）。
- 加载：420×140 y=3185（表头 378×16 y=3206、标签骨架 96×14 y=3207、图标骨架
  16×16 x=403,y=3206；数值行 y=3234，数值骨架 112×28、delta 骨架 56×20
  x=363,y=3242；目标骨架 378×4 y=3274；附加骨架 284×14 y=3290，填充
  `#09090b0b`）；无文本节点，role `status`、busy true、名称 `Loading Active
  Docs`。中文加载 420×98（`活跃文档 加载中`，无目标/附加骨架）。切换卡片在
  420×138 ↔ 420×114 间响应式变化。
- 中文卡片：420×158 y=3597，数值字距 −0.1，进度条标签 `活跃文档 进度`、值
  `64%`。极简卡片：420×96 y=3767，无 delta/目标/次要/页脚节点。
- 交互：点击卡片 420×117 y=2431，箭头 13×13 x=406,y=2456，标签 357×21
  x=41；悬停边 `#717176ff` + blur 10 阴影层；按下累加 opens。链接卡片
  420×96 role `link`；不安全的 `javascript:` 卡片 420×98 无 role 但有箭头；
  不安全的 `//` + onClick 为按钮。JSX 槽：图标字形 8×17 x=411,y=2907；次要
  值徽章 58×22 x=361,y=3090；页脚 378×28 y=3124，文字 y=3135。
- 深色：卡片 `#171719ff` / 边 `#262629ff`；subtle `#121213ff` / `#ffffff0f`；
  标签 `#b4b4baff`、数值 `#fafafaff`、delta `#d4d4d8ff`、destructive
  `#ff9592ff`、neutral `#b4b4baff`、次要值 `#d4d4d8ff`；切回恢复浅色 token。
- 窄屏（390pt）：卡片 358×269 x=16,y=45；表头/标签 316×21 x=37,y=66；数值行
  316×52 y=95，值块 202×52，趋势图 96×28 x=257,y=119；delta 行 202×19
  y=128；目标 316×30 y=159（标签截断至 129×20；比例+百分比 179×20 x=174；
  轨道 316×4 y=185）；次要行 316×30 y=201（标签 151×19、值 72×19
  x=281,y=212）；页脚 316×50 y=243（文字换行 316×39 y=254）；hero 358×127
  y=326，数值 99×35 x=37,y=376 —— 36pt/300、行高 34.56、字距 −1.44。

## 与 Tone 的差异

- **`animateNumber` 为静态**：Tone 用 `ToneRollingNumber`（NumberFlow）做数字
  滚动；NSH 暂无滚动数字原语，因此直接以 Text 渲染最终值，保留 `animateNumber`
  属性以对齐 API。
- **`sparklineAnimate` 为静态**：NSH 直接绘制最终趋势图（面积、折线与端点），
  不做可选的 ≤220ms 路径描入动画。
- **Canvas 替代内联 SVG**：趋势图由 NSH `Canvas` + `Path2D`/渐变绘制，token 在
  `draw` 内读取；端点衬底以描边绘制；neutral 横杠使用 9×1.5pt View（内置图标
  子集不含 `minus`）。
- **箭头着色动效**：箭头通过 `transform` 过渡位移，着色从 faint 到 ink 为 Canvas
  重绘（非 CSS 颜色过渡）。
- **目标进度值**：`accessibilityValue` 额外提供 `text: "<now>%"`，使 NSH 将夹紧
  百分比作为进度条可读值暴露；Tone 仅依赖 `aria-valuenow`。
- **区域字距**：Tone 通过 `[lang="zh"]` token 将显示字距收窄到 −0.004em；NSH
  读取 `locale` 属性 / NSH `locale()`。
- **容器与属性**：不透传 HTML 属性（`...rest`、`ref`、`data-*`）；显式
  `accessibilityLabel`、`style`、`class`/`className`、`testID` 派生；无 `key`
  属性；不额外导出别名（`KpiCard`）。
