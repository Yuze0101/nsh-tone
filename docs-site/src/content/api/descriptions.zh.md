---
title: Descriptions 键值描述列表
description: ToneDescriptions — Tone UI 结构化键值元信息列表（bucket B：View/Text + ToneCopyButton）：带 1pt 细线 CSS 网格的卡片或无边距网格、可选标题/extra 表头、响应式列数（<640pt 单列，640–1023pt 至多 2 列，≥1024pt 按 1–4 列）、夹紧跨列（1–4 / full）、纵向或基线横向布局、compact/default/spacious 内边距、13pt/500 弱化标签 + 14pt/500 等宽数字 ink 值、可复制值（ghost Copy/Copied 按钮或中文 复制/已复制）、空值回退（—）、深色 token 与窄屏折行。
order: 86
group: core
---

# Descriptions 键值描述列表

`ToneDescriptions` 是 Tone 的键值元信息区块，在 NSH 上以 **View/Text + CSS
网格（`display: grid`）+ ToneCopyButton** 实现。`bordered`（默认）时根为卡片：
`tone-bg-card` 底、1pt `tone-border` 边、16pt continuous 圆角（`radii.lg`）、
卡片阴影、裁切溢出；`bordered={false}` 时为普通纵向列，网格使用 24pt 列 /
16pt 行间距且单元格无内边距与细线。

**表头**：存在 `title` 或 `extra` 时渲染可换行的 space-between 行（gap 8）：
非边框网格上方 12pt 外边距；边框卡片内左右 20 / 上下 14pt 内边距并带 1pt 底
细线。标题为 15pt/600（`text-base`）、行高 `1.5 × base`（22.5）、标题字距
`−0.015em`（−0.225）、ink 色；字符串套用样式，JSX 原样渲染。`extra` 位于尾部
不收缩的 gap 8 行。

**网格与响应式列数**：网格为 CSS grid，`gridTemplateColumns:
repeat(N, minmax(0, 1fr))`。`columns`（默认 2）为桌面列数，有效列数按窗口宽度
遵循 Tone 断点：

| `columns` | < 640pt | 640–1023pt | ≥ 1024pt |
|---|---|---|---|
| 1 | 1 | 1 | 1 |
| 2 | 1 | 2 | 2 |
| 3 | 1 | 2 | 3 |
| 4 | 1 | 2 | 4 |

边框网格以 −1pt 左上外边距（`marginLeft: -1`、`marginTop: -1`）压在表头下方，
使单元格 1pt `tone-border-subtle` 左/上细线贴合卡片边缘；单元格只有左、上边，
卡片裁切溢出负责收掉最后一行/列的边线。

**跨列**：`span`（`1 | 2 | 3 | 4 | "full"`）映射为 `gridColumn: span K`，并
夹紧到有效列数：<640pt 一律为 1；640–1023pt 时 2–4 夹紧为 `min(columns, 2)`；
≥1024pt 时夹紧为 `min(span, columns)`，`full` 占满整行。（3 列网格中的
`span: 4` 夹紧为 3，而不是 Tailwind 的隐式额外轨道。）

**单元格**：每个单元格 `minWidth: 0` 并应用有效跨列。`layout`：

- **纵向**（默认）：4pt 间距纵列 —— 标签在上、值在下。
- **横向**：基线行（space-between、gap 16）—— 标签上限为单元格 45%，值右对齐
  （`textAlign: "end"`）。

`density` 设置边框单元格内边距：`compact` 14/8pt、`default` `cardP`/12pt
（20/12）、`spacious` `cardP`/16pt（20/16）。非边框单元格无内边距。

- **标签**：13pt/500（`text-sm`）、行高 `1.5 × sm`（19.5）、弱化色
  （`tone-ink-muted`）、不收缩；横向时 `maxWidth: 45%`。字符串套样式；
  JSX 在镜像收缩与最大宽行为的 wrapper 内渲染。
- **值**：gap 6 的行（横向时右对齐）。字符串与数字渲染为 14pt/500（`caption`）、
  行高 `1.5 × caption`（21）、表格数字（`fontVariant: ["tabular-nums"]`）、
  ink 色，并在可用宽度内折行；`mono` 把字符串/数字切到等宽字体栈。JSX 值在可
  收缩 wrapper 中渲染（`mono` 与值文本样式不作用于 JSX）。
- **空值回退**：值为 `null`、`undefined` 或 `""` 时以值样式渲染 `emptyFallback`
  （默认 `"—"`，字符串或 JSX），且不显示复制按钮；`0` 不算空。
- **可复制**：`copyable` 为真且值非空时，在值后（gap 6、不收缩）渲染 ghost `sm`
  ToneCopyButton。复制文本：`copyable` 为字符串时取该字符串，否则字符串/数字值
  取 `String(value)`；显式字符串 `copyable` 可搭配任意值。`Clipboard.writeText`
  成功后标签 `Copy` → `Copied`（中文 `复制` → `已复制`）保持 1600ms；读屏名随
  标签变化。

**无障碍**：标签与值是普通 Text/View 节点；未显式指定 `accessibilityLabel` 时，
根可读名由可见表头与单元格文本拼合。复制按钮为 base Button，具备焦点、
Enter/Space 与随状态变化的读屏名；空值仍贡献回退文本。

```tsx
import { ToneDescriptions } from "nsh-tone";

function Metadata() {
  return (
    <ToneDescriptions
      title="Sync metadata"
      columns={2}
      items={[
        { label: "Version", value: "v3.4.2", mono: true, copyable: true },
        { label: "Region", value: "cn-east-1", mono: true },
        { label: "Domain", value: "handbook.tonenote.app", span: "full", mono: true, copyable: true },
      ]}
    />
  );
}
```

## 类型

```ts
export type ToneDescriptionSpan = 1 | 2 | 3 | 4 | "full";
export type ToneDescriptionsColumnCount = 1 | 2 | 3 | 4;
export type ToneDescriptionsLayout = "horizontal" | "vertical";
export type ToneDescriptionsDensity = "compact" | "default" | "spacious";

export interface ToneDescriptionItem {
  id?: string;
  label: string | JSX.Element;
  value?: string | number | JSX.Element | null;
  span?: ToneDescriptionSpan;
  mono?: boolean;
  copyable?: boolean | string;
}
```

## API — ToneDescriptions

`ToneDescriptions`（别名 `Descriptions`、`DescriptionsProps`、
`DescriptionItem`；默认导出）：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneDescriptionItem>` | 必填 | 键值对条目 |
| `title` | `string \| JSX.Element` | — | 表头标题；字符串套 15pt/600 样式 |
| `extra` | `JSX.Element` | — | 表头行尾部元素 |
| `columns` | `1 \| 2 \| 3 \| 4` | `2` | 桌面列数（<1024pt 响应式收缩） |
| `layout` | `"vertical" \| "horizontal"` | `"vertical"` | 标签在值上方或与值同一基线 |
| `density` | `"compact" \| "default" \| "spacious"` | `"default"` | 边框单元格内边距 14/8、cardP/12、cardP/16 |
| `bordered` | `boolean` | `true` | 卡片底/边/阴影 + 细线网格；`false` 为带间距的普通网格 |
| `emptyFallback` | `string \| JSX.Element` | `"—"` | null / undefined / "" 值的回退内容 |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 复制按钮文案语言（`zh*` → 复制/已复制） |
| `accessibilityLabel` | `string \| null` | — | 可读名覆盖 |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根样式 |
| `class` / `className` | `string` | — | 根附加类名 |
| `testID` | `string` | — | 根为 `testID`；表头 `-header`（`-title`、`-extra`）、网格 `-grid`、条目 `-item-${id\|index}`（`-label`、`-value`、`-copy`） |

## Look 导出（`looks/descriptions.ts`）

- `ToneDescriptionSpan`、`ToneDescriptionsColumnCount`、`ToneDescriptionsLayout`、`ToneDescriptionsDensity`、`DescriptionsLookOptions { columns?, layout?, density?, bordered?, style? }`（均 Live）
- `descriptionsLook(options)` 返回：`columns`/`layout`/`density`/`bordered`
  （解析后）；`columnCount`（当前窗口宽度的响应式列数）；`effectiveSpan(span)`
  （夹紧跨列）；`rootStyle`（普通纵向列或卡片底/边/continuous 圆角/卡片阴影/
  裁切溢出 + 合并 style）；`headerStyle`（可换行 space-between 行；边框时
  20/14 内边距 + 底细线，非边框下边距 12）；`titleStyle`（15/600、行高 22.5、
  字距 −0.225、ink）；`extraStyle`（行 gap 8、不收缩）；`gridStyle`（CSS grid
  `repeat(N, minmax(0, 1fr))`；边框 −1/−1pt 外边距；非边框 24/16pt 间距）；
  `cellStyle(span)`（跨列、纵向 gap 4 或横向基线行 gap 16、边框细线与密度
  内边距、`minWidth: 0`）；`labelStyle`（13/500、行高 19.5、弱化色、不收缩、
  横向 45% 上限）；`labelWrapStyle`；`valueRowStyle`（行 gap 6、可收缩、横向
  右对齐）；`valueTextStyle(mono?)`（14/500、行高 21、表格数字、ink、可收缩、
  等宽栈、横向右对齐）；`valueWrapStyle`；`copyStyle`（`flexShrink: 0`）；
  `valueFallbackTextStyle(mono?)`。

## 行为与无障碍

- **响应式重排**：`windowSize().width` 驱动有效列数与跨列，窗口从 900 变到
  1280 时 2 列网格切到请求的 3/4 列，无跨列的项变窄。
- **复制流程**：ToneCopyButton 使用 `Clipboard.writeText`；标签 `Copy` →
  `Copied`（中文 `复制` → `已复制`）保持 1600ms 后复位；卸载时清理计时器。
- **空值**：`null`、`undefined`、`""` 显示回退并隐藏复制按钮；`0` 正常显示并
  复制 `"0"`。
- **主题**：卡片、边、细线、标签、值与复制按钮都来自主题 token，随深浅色切换。
- **窄屏**：<640pt 每个条目均为单列；横向条目保持标签 45% 上限（折行）并让值在
  剩余宽度折行。

## 测量（900pt 桌面、平台 linux、浅色；窄屏 390×900）

- 主卡片（860pt 宽、2 列）：x=20、y=116、860×357；底 `#ffffffff`、边
  `#e8e8ebff`、圆角 `[16,16,16,16]`、双层卡片阴影。表头 858×57、x=21、
  y=117；标题 108×22、x=41、y=134；extra 77×28、x=782、y=131（Refresh 记录
  `extra refresh`）。标题 15pt/600、行高 22.5、字距 −0.225、`#09090bff`。
- 网格 859×299、x=20、y=173（−1pt 重叠）。单元格：version 430×77、x=20、
  y=173；region 429×77、x=450、y=173；domain（full）859×77、x=20、y=326；
  empty 430×69、x=20、y=403。单元格边框 `[1,0,0,1]`、色 `#09090b0e`。
- version 单元格：标签 389×20、x=41、y=186；值 47×21、x=41、y=213；复制按钮
  75×28、x=94、y=210。标签 13pt/500、行高 19.5、`#505056ff`；值 14pt/500、
  行高 21、`#09090bff`、等宽栈；复制按钮 role button、名 `Copy` → `Copied`；
  剪贴板依次收到 `v3.4.2`、显式字符串 `runtime-svc`、`handbook.tonenote.app`。
  空值显示 `—`（8×21、x=41、y=439）且无复制按钮。拼合可读名：
  `Sync metadata Refresh Version v3.4.2 Copy Region cn-east-1 Service Edge
  runtime Copy Checksum 9f2a8c47e1b0 Copy Domain handbook.tonenote.app Copy
  Empty value —`；`accessibilityLabel="Instance metadata"` 覆盖。
- 横向卡片 860×145、y=485；channel 单元格 429×46、x=450、y=537；notes 单元格
  859×46、x=20、y=583，标签 172×19、x=41、y=597，值 601×21、x=258、y=596。
- 密度：compact 卡 860×114、y=642，单元格 430×62、y=693（标签 x=35、y=702）；
  spacious 卡 860×130、y=768，单元格 430×78、y=819（标签 x=41、y=836）。
  非边框网格 860×139、y=910，无背景/边/阴影/圆角；单元格 418×45、y=944
  （x=20 与 x=462，gap 24）。非边框无标题单列网格 860×105、y=1061，无表头，
  行高 45/44、间距 16。边框单列 860×192、y=1178，单元格 859×69、y=1230。
- 响应式：900pt 下 3/4 列网格回落为 2 列（单元格宽 430；span 3/4/full 宽
  859）。1280pt 下 3 列单元格宽 286 / 287（span 3 = 859，span 2 = 573、x=306），
  4 列宽 215（span 3 = 644，span 4/full = 859）。500pt 下所有网格单列（宽
  859），跨列不会超过它。
- JSX/复制：JSX 标题/extra/标签/值原样渲染（rich 标签 389×15、x=41、y=2599；
  rich 值 77×17、y=2618）；`0` 显示并复制 `"0"`（8×21、x=471、y=2626；复制
  75×28、x=485、y=2622）；`8080` 为 31×21；显式 `copyable="explicit-copy"`
  复制该字符串（复制 75×28、x=524、y=2699）；空值可复制项隐藏复制按钮；
  自定义回退显示 `N/A` 与 JSX `None`；中文复制标签 `复制` → `已复制`。
- 深色：卡片底 `#171719ff`、边 `#262629ff`、更深卡片阴影；标题 `#fafafaff`、
  标签 `#b4b4baff`、值 `#fafafaff`；切回恢复 `#ffffffff` / `#e8e8ebff` /
  `#09090bff`。
- 窄屏（390pt）：卡片 358×275、x=16、y=16；表头 356×52、x=17、y=17；
  version 单元格 357×76、x=16、y=68，值 47×21、x=37、y=108，复制钮 75×28、
  x=90、y=104；domain 单元格 357×76、y=214；横向卡片 358×208、y=303，
  channel 单元格 357×46、y=355，notes 单元格 357×109、y=401（标签 142×39、
  x=37、y=415；值 158×84、x=195、y=414）；复制 `v3.4.2`。

## 与 Tone 的差异

- **无 `<dl>/<dt>/<dd>` 语义**：NSH 没有描述列表角色，单元格以 View/Text 渲染
  并通过可读名拼合；复制按钮保持 button 角色。
- **JSX `mono`**：Tone 把等宽字体作用于整个 `<dd>`；NSH 仅作用于字符串/数字值
  （JSX 值自行设置样式）。
- **响应式列数**：Tone 在 DOM 上用 Tailwind `sm`/`lg` 类；NSH 读取
  `windowSize().width`（640/1024 断点）并生成 CSS grid 模板；3 列网格的
  `span: 4` 夹紧为 3 条轨道。
- **复制按钮**：Tone 的 `ToneCopyButton` 使用 `value`/`label`；NSH 版使用
  `text`，渲染 ghost `sm` 按钮（带标签时 75×28），复制态保持 1600ms。
- **容器与属性**：不支持 HTML 属性透传（无 `...rest`、`ref`、`data-*`），改为
  显式 `accessibilityLabel`、`style`（Live）、`class`/`className`、`testID`
  派生；无 `key` prop。
