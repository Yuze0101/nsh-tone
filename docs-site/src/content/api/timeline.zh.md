---
title: Timeline 时间轴
description: ToneTimeline — Tone UI 按时间顺序的事件流（bucket B：View/Text + ToneIcon）：无障碍列表地标、14pt 间距列、32pt 起始内边距条目、24×24 圆形语义节点（neutral 8pt 环、success 勾选、info、warning 三角、destructive/danger 圆叉、ai cpu 或自定义图标）、终止于最后节点之前的 1pt 条目连接线、可换行基线表头（14pt/500 ink 标题、徽章、13pt 等宽弱化时间）、14pt 弱化详情（正文行高）、可选 13pt meta 槽、响应式条目更新、深色 token 与窄屏折行。
order: 88
group: core
---

# Timeline 时间轴

`ToneTimeline` 是 Tone 按时间顺序排列的事件流，在 NSH 上由 **View/Text +
ToneIcon** 组成。根为 `role="list"` 纵列（可选 `accessibilityLabel` 命名地标），
间距 14pt（`space-y-3.5`），无外边距、内边距或列表标记。

**条目**：每个事件为相对定位行，起始内边距 32pt（`ps-8`，`paddingStart: 32`）。
1pt `tone-border` 连接线位于节点中心（`left: 11.5`，即起始 12pt 减半点），从
24pt 到 −14pt（`top: 24`、`bottom: -14`）：自节点底部出发，跨过 14pt 间距抵达
下一节点；最后一项不绘制连接线。连接线与节点对读屏隐藏（装饰性）。

**节点**：起始/顶部 24×24 圆形盒（`borderRadius: 9999`），1pt 语义边框、
`tone-bg-surface` 填充，居中字形。语义色调（`tone`，默认 `neutral`；`danger`
为 `destructive` 别名）：

| `tone` | 节点边框 | 字形着色 | 默认字形 |
|---|---|---|---|
| `neutral` / 未设 | `tone-border` | `tone-ink-muted` | 8pt 环（空心圆，1.5pt 描边） |
| `success` | `tone-border` | `tone-ink-secondary` | 12pt `check` |
| `info` | `tone-border` | `tone-ink-secondary` | 12pt `info` |
| `warning` | `tone-border` | `tone-warning` | 12pt `triangle-alert` |
| `destructive` / `danger` | `tone-danger-border` | `tone-danger` | 12pt `circle-x` |
| `ai` | `tone-border` | `tone-ink-secondary` | 12pt `cpu` |

字形为 12pt `ToneIcon`（`absoluteStrokeWidth`，24 网格 1.5 描边）或 neutral 的
8×8 圆环；自定义 `icon` JSX 在居中盒内替代默认字形。自定义图标不继承节点
着色，请自行设置样式。

**内容**（自起始边缩进 32pt）：

- **表头**：可换行基线 space-between 行（gap 8）。左侧为可收缩、minWidth 0 的
  标题组（`gap: 8`、垂直居中）：标题 —— 14pt/500（`caption`）、行高
  `1.5 × caption`（21）、ink、在可用宽度内换行 —— 与可选不收缩 `badge` 槽。
  右侧 `time`：13pt（`sm`）、行高 19.5、等宽数字、弱化、不收缩。标题组过宽时
  `time` 折到下一基线行（表头高度增加 8pt 间距）。
- **详情**：`detail` 为非空字符串时，在表头下 2pt 渲染 14pt/400 弱化文本，
  行高为正文行高（`caption × leadingBody` = 22.68）。
- **Meta**：提供 `meta` 时，在详情下 6pt（`marginTop: 6`）渲染 13pt 弱化槽。
  字符串与数字套用 Text 样式；JSX 原样渲染。

**响应式条目**：`items` 在渲染子槽内读取，因此增删条目会原位更新列表 ——
连接线自动从旧最后一项移交给新最后一项。`animateOnMount` 为 API 对齐保留；
NSH 静态渲染条目（无交错入场、布局或退场动效）。

```tsx
import { ToneTimeline } from "nsh-tone";

function History() {
  return (
    <ToneTimeline
      items={[
        { id: "1", title: "Sync service 3.4.2 live", time: "Today 09:14", detail: "7d3c9b4 · cn-northwest-1", tone: "success" },
        { id: "2", title: "46 workspaces verified", time: "Today 09:08", tone: "info" },
        { id: "3", title: "Legacy archive policy enabled", time: "Yesterday 16:42", tone: "neutral" },
      ]}
    />
  );
}
```

## 类型

```ts
export type ToneTimelineTone = "neutral" | "success" | "info" | "warning" | "destructive" | "danger" | "ai";
export type ToneTimelineResolvedTone = "neutral" | "success" | "info" | "warning" | "destructive" | "ai";

export interface ToneTimelineItem {
  id: string;
  title: string;
  time: string;
  detail?: string;
  icon?: JSX.Element;
  badge?: JSX.Element;
  meta?: string | number | JSX.Element;
  tone?: ToneTimelineTone;
}
```

## API — ToneTimeline

`ToneTimeline`（默认导出）：

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneTimelineItem>` | 必填 | 按时间顺序的事件（响应式读取） |
| `animateOnMount` | `boolean` | `false` | 为对齐保留；NSH 静态渲染 |
| `accessibilityLabel` | `string \| null` | — | 列表地标无障碍名称 |
| `class` / `className` | `string` | — | 根附加类 |
| `style` | `ViewStyle` | — | 合并到根样式 |
| `testID` | `string` | — | 根 `testID`；后缀见下 |

测试 id 后缀：`-item-${id}` 加 `-connector`、`-node`（`-node-icon`、
`-node-ring`、`-node-custom`）、`-header`（`-title-group`、`-title`、
`-badge`）、`-time`、`-detail`、`-meta`（字符串/数字 meta 为 `-meta-text`）。

## Look 导出（`looks/timeline.ts`）

- 类型：`ToneTimelineTone`、`ToneTimelineResolvedTone`、
  `TimelineLookOptions { style? }`。
- 纯函数：`resolveTimelineTone(tone?)`（`danger` → `destructive`，未设 →
  `neutral`）、`timelineNodeBorder(tone?)`（destructive 用
  `tone-danger-border`，其余 `tone-border`）、`timelineNodeInk(tone?)`
  （destructive → `tone-danger`、warning → `tone-warning`、neutral →
  muted、其余 secondary）、`timelineNodeIcon(tone?)` → 内置 `ToneIconName`
  或 neutral 环的 `null`、`timelineNodeIconSize(tone?)` → 8（neutral）或 12。
- `timelineLook(options)` 返回：`rootStyle`（14pt 间距纵列、零外边距内边距 +
  合并 style）；`itemStyle`（`position: "relative"`、`paddingStart: 32`、
  `minWidth: 0`）；`connectorStyle`（绝对定位 1pt `tone-border`，`left:
  11.5`、`top: 24`、`bottom: -14`）；`nodeStyle(tone)`（24×24 圆形、1pt
  语义边、`tone-bg-surface`、居中、`zIndex: 10`）；`nodeRingStyle(tone)`
  （8×8、1.5pt 环，节点着色）；`nodeCustomStyle`；`headerStyle`；
  `titleGroupStyle`；`titleStyle`（14/500、行高 21、ink、可收缩、
  `minWidth: 0`）；`badgeWrapStyle`；`timeStyle`（13pt 等宽弱化、行高 19.5、
  不收缩）；`detailStyle`（14pt 弱化、`marginTop: 2`、行高 22.68）；
  `metaStyle`（`marginTop: 6`）；`metaTextStyle`（13pt 弱化、行高 19.5）。

## 行为与无障碍

- **列表语义**：根为 `role="list"` 的 View；组合无障碍名称按顺序包含每个事件的
  标题、徽章、时间、详情与 meta，或由 `accessibilityLabel` 覆盖。条目为普通
  View，文本各自组成读屏名。节点与连接线对辅助技术隐藏。
- **连接线移交**：连接线由 `index === items.length - 1` 派生，因此增删响应式
  条目会自动移动末尾断点，无需手动维护。
- **折行**：长标题在标题组内收缩并换行，徽章保持同行，必要时时间落到下一基线
  行；详情与 meta 在内容宽度内换行。
- **主题**：连接线、节点表面/边/字形着色、标题、时间、详情与 meta 均响应式
  读取主题 token 并跟随深浅色。

## 实测（900pt 桌面、linux、浅色；窄屏 390×900）

- 主列表（420pt 宽）：9 项时 x=20、y=116、420×449。首项 420×72 y=116；节点
  24×24 x=20,y=116；12pt 勾选图标 x=26,y=122；表头 388×22 x=52,y=116；
  标题组 251×22；标题 185×21 x=52,y=117；徽章 58×22 x=245,y=116；时间
  79×19 x=361,y=118；详情 388×23 x=52,y=140；meta 388×19 x=52,y=169；
  连接线 1×62 x=32,y=140。排版：标题 14pt/500 行高 21 `#09090bff`；时间
  13pt/400 行高 19.5 `#505056ff`；详情 14pt/400 行高 22.68 `#505056ff`；
  meta Text 13pt/400 行高 19.5。
- 第二项 420×69 y=202（表头 388×21 y=202、时间 79×19 x=361,y=204、详情
  388×23 y=225、JSX meta 388×17 y=254、连接线 1×59 x=32,y=226）。neutral
  项 420×21 y=285（8×8 环 x=28,y=293 边 `#505056ff`，时间 108×20 x=332,
  y=286，连接线 1×11 x=32,y=309）。
- warning 项 420×45 y=320（12pt 图标 x=26,y=326、边 `#e8e8ebff`、详情
  388×22 y=343、连接线 1×35 y=344）。destructive 项 420×46 y=379（12pt
  图标 x=26,y=385、边 `#f4d1d2ff`、详情 388×23 y=402、连接线 1×36
  y=403）。danger 别名项 420×21 y=439（12pt 图标 x=26,y=445、边
  `#f4d1d2ff`）。AI 项 420×21 y=474（12pt 图标 x=26,y=480）。自定义图标项
  420×21 y=509（自定义盒 7×14 x=29,y=514、无默认字形、时间 86×20 x=354,
  y=510）。空项 420×21 y=544（环 x=28,y=552、无详情/meta 槽、无连接线）。
- 折行列表 420×105 x=20,y=577。长项 420×70 y=577；表头 388×70；标题组
  388×42；标题 348×42 x=52,y=577（两行）；徽章 32×22 x=408,y=587；时间
  79×20 x=52,y=627（第二行）；连接线 1×60 x=32,y=601；最后一项无连接线。
  名称：`Workspace sync verification completed across all edge regions 46
  Today 09:08`。标签覆盖：`Release history`。
- 主列表组合名称：`ToneNote sync 3.4.2 live v3.4.2 Today 09:14 7d3c9b4 ·
  cn-northwest-1 Deployed by release-bot 46 workspaces verified Today
  09:08 1,482 docs · 37 ms P95 meta slot jsx Legacy archive policy enabled
  Yesterday 16:42 Rate limit approaching Yesterday 15:10 Workspace at 82% of
  hourly quota Sync job failed Yesterday 11:02 HTTP 500 from edge origin
  Webhook rejected Yesterday 10:58 AI summary generated Yesterday 09:40
  Manual rollback Monday 18:20 No detail or meta Monday 09:00`。
- 响应式：9 → 10 项使主列表增至 420×484，后续列表由 y=577 移到 y=612（高度
  仍 105）；旧最后一项获得连接线，新增 `Extra event` 无连接线；移除后恢复
  420×449，第二列表回到 y=577。
- 深色：节点填充 `#171719ff`、边 `#262629ff`、destructive 边 `#e5484d57`、
  连接线 `#262629ff`、标题 `#fafafaff`、时间 `#b4b4baff`、详情 `#b4b4baff`；
  切回恢复 `#ffffffff` / `#e8e8ebff` / `#09090bff`。
- 窄屏（390pt）：列表 358×218 x=16,y=45。长项 358×183 y=45；节点 24×24
  x=16,y=45；连接线 1×173 x=28,y=69；表头 326×90 x=48,y=45；标题组
  326×63；标题 260×63 x=48,y=45（三行）；徽章 58×22 x=316,y=65（右缘 374
  = 列右缘）；时间 79×19 x=48,y=116；详情 326×46 y=137（两行）；meta
  326×39 y=189（两行）。第二项 358×21 y=242（表头 326×21、标题 170×21
  x=48,y=242、时间 79×20 x=295,y=243、无连接线）。

## 与 Tone 的差异

- **列表标记**：Tone 渲染 `<ol>/<li>`；NSH 有 `role="list"` 但无 listitem 角色，
  因此根为 `role="list"` 的 View，条目为普通 View 并以组合名称表达。
- **动效**：Tone 用 Motion 做交错入场（`animateOnMount`，≤150ms）、列表布局与
  退场过渡；NSH 静态渲染，仅保留 `animateOnMount` 属性以对齐 API。
- **neutral 圆点字形**：Tone 使用 Lucide `Circle` 8pt；内置图标子集无纯圆，
  NSH 以节点着色绘制 8×8 View 圆环（样式 1.5pt 描边；NSH 报告吸附为 1pt）。
- **自定义图标**：Tone 内联 SVG 通过 CSS `currentColor` 继承节点着色；NSH 原样
  渲染自定义 JSX，需自行设置色调（如 `ToneIcon tint` 或 Text 颜色）。
- **RTL**：连接线使用固定 `left: 11.5`，条目使用 `paddingStart: 32`，RTL 下
  内边距镜像而连接线仍在左侧；Tone 通过 `rtl:` 类翻转。
- **容器与属性**：不透传 HTML 属性（`...rest`、`ref`、`data-*`）；显式
  `accessibilityLabel`、`style`、`class`/`className`、`testID` 派生；无 `key`
  属性；不导出别名（`Timeline`）。
