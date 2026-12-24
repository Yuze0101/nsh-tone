---
title: Transfer 穿梭框
description: ToneTransfer — Tone UI 的双栏穿梭框卡片在 NSH 上的实现（bucket B：两个 listbox 面板 + 复选框指示选项行 + 中间操作条）：16pt 圆角卡片与 shadowCard、≥420pt 双栏横排 / 低于阈值纵向堆叠（搜索行、带混合态与计数的全选头按钮、220pt 滚动列表、禁用 45%）、32pt 凹槽搜索井与 accent 聚焦环、32pt 纸面移动按钮与旋转 chevron、方向键/Home/End 循环跳过禁用行、Space/Enter 激活、实时目标 id 注册到 ToneForm；全部颜色来自 tone-* token。
order: 73
group: form
---

# Transfer 穿梭框

`ToneTransfer` 是 Tone 的双栏穿梭框卡片，在 NSH 上以 **两个 `role="listbox"` 面板
+ 中间操作条** 自建。根节点是 Tone 的卡片表面（`tone-bg-card` 底、1pt
`tone-border` 边、`radii.lg` 16pt 连续圆角、`shadowCard`，禁用时 45% 不透明度），
测量宽度达到 420pt 时从纵向堆叠（源面板、横向操作条、目标面板）切换为双栏横排
（源面板、纵向操作条、目标面板）——Tone 的 `@[420px]:flex-row` 容器查询；NSH 无
容器查询，因此由 `onLayout` 驱动。两个面板底为 `tone-bg-surface`，头部 38pt
（16pt 复选指示全选按钮：选中 / 半选横线 / 未选三态 + 14pt/500 标题；12pt 等宽
计数 `已勾选 / 总数`，仅当可见行有勾选时显示分子，分母始终为未过滤的面板总数），
可选的内联搜索行（1pt `tone-border-subtle` 底线包住 32pt 凹槽字段井：
`tone-border-control-soft` 边、10pt 圆角、trough，聚焦时 `tone-control-accent`
边 + 3pt 输入光环），以及 6pt 内边距滚动列表中的 `role="option"` 行（10pt 圆角、
gap 10、10/8 内边距、16pt 指示器、14pt/500 标签、12pt 弱化描述、触控 minHeight
44；选中 `tone-bg-selected`、悬停 `tone-bg-hover`、禁用 45%）。中间
`tone-bg-subtle` 操作条有两个 32×32 纸面按钮（`tone-bg-surface`、1pt
`tone-border-strong`、`shadowXs`、悬停、按下 scale 0.97、聚焦环、禁用 45%），
把**可见**且已勾选且未禁用的项移入目标或移回源；操作条的 1pt `tone-border`
在堆叠时位于上下、横排时位于左右，chevron 相应旋转 90°（堆叠）/ 180° 镜像（横排
返回）。

```tsx
import { signal } from "nsh";
import { ToneTransfer, type ToneTransferItem } from "nsh-tone";

const ITEMS: ToneTransferItem[] = [
  { id: "tokens", label: "Design Tokens", description: "Read & export" },
  { id: "deploy", label: "Production Deploy", description: "Cloudflare Pages" },
  { id: "audit", label: "Visual Audit", description: "Automated gate" },
  { id: "drafts", label: "Drafts", description: "Not ready", disabled: true },
];

function ScopePicker() {
  const target = signal<string[]>(["tokens"]);
  return (
    <ToneTransfer
      items={ITEMS}
      value={target()}
      onChange={(next) => target.set(next)}
      style={{ width: 520 }}
    />
  );
}
```

## 类型

```ts
export interface ToneTransferItem {
  id: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export type ToneTransferTitles = readonly [string, string];
```

## API — ToneTransfer

`ToneTransfer`（别名 `Transfer`、`TransferItem`、`TransferProps`；默认导出）：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneTransferItem>` | — | 可在源/目标面板间移动的所有项，顺序即展示顺序 |
| `value` | `ReadonlyArray<string>` | — | 受控的目标（右/下面板）id 列表 |
| `defaultValue` | `ReadonlyArray<string>` | `[]` | 非受控时的初始目标 id |
| `onChange` | `(nextTargetIds: string[]) => void` | — | 每次移入目标或移回后以新的目标 id 数组调用 |
| `titles` | `readonly [string, string]` | `Available` / `Selected`，或 `可选列表` / `已选列表` | `[源标题, 目标标题]`；同时用作 listbox 与全选按钮的读屏名称 |
| `searchable` | `boolean` | `true` | 两个面板都显示内联搜索框；按 label 或 description 大小写不敏感过滤 |
| `listHeight` | `number` | `220` | 列表主体高度（pt） |
| `disabled` | `boolean` | `false` | 禁用搜索框、全选按钮、选项行和移动按钮；根节点降到 45% 不透明度 |
| `locale` | `Live<string \| undefined>` | `"en"` | 默认文案与读屏文案语言（`zh*` → 中文）：标题、搜索占位/名称、`No items` / `暂无项目`、移动按钮名称 |
| `name` | `string` | — | NSH 扩展：通过 `useToneFormValue` 把实时目标 id 数组注册到最近的 `ToneForm` |
| `accessibilityLabel` / `aria-label` | `string \| null` | — | NSH 扩展：根卡片的读屏名称（不添加 role） |
| `class` / `className` | `string` | — | 根节点类名（`className` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根卡片样式之上 |
| `testID` | `string` | — | 根测试 ID；派生面板 `-source` / `-target`、头部 `-source-header` / `-target-header`、全选钮 `-source-toggle` / `-target-toggle`、全选指示 `-source-toggle-indicator` / `-target-toggle-indicator`、计数 `-source-count` / `-target-count`、搜索行 `-source-search-row` / `-target-search-row`、字段井 `-source-search-field` / `-target-search-field`、输入框 `-source-search` / `-target-search`、列表 `-source-list` / `-target-list`、滚动 `-source-scroll` / `-target-scroll`、选项 `-source-item-${id}` / `-target-item-${id}`、选项指示 `-source-item-${id}-indicator` / `-target-item-${id}-indicator`、操作钮 `-to-target` / `-to-source`、图标包裹 `-to-target-icon` / `-to-source-icon` |

## Look 导出（`looks/transfer.ts`）

- `TransferLookOptions { wide?: Live<boolean>; disabled?: Live<boolean>; style?: Live<ViewStyle> }`
- `TransferOptionState { checked: boolean; itemDisabled: boolean; rootDisabled: boolean }`
- `transferLook(options)` 返回：
  - 卡片与面板：`rootStyle`（宽 100%、minWidth 0，按 `wide` 取 column/row，
    overflow hidden，`radii.lg` 16 连续圆角，1pt `tone-border`，`tone-bg-card`，
    `shadowCard`，禁用 0.45，合并 `style`）；`paneStyle`（column、
    `tone-bg-surface`；横排时 `flexGrow 1` / `flexBasis 0`，堆叠时
    `width 100%`）。
  - 头部：`headerStyle`（row、space-between、gap 8、12/10 内边距、1pt
    `tone-border` 底线）；`headerToggleStyle`（row gap 8、minWidth 0、
    `radii.sm`）；`headerToggleFocusVisibleStyle`（`focusRing()`）；
    `headerToggleDisabledStyle`（0.45）；`headerTitleStyle`（14pt/500
    `tone-ink`，单行）；`headerCountStyle`（12pt `tone-ink-muted`，等宽数字）。
  - 搜索：`searchRowStyle`（10/8 内边距、1pt `tone-border-subtle` 底线）；
    `searchFieldStyle`（高 32pt、row gap 6、水平内边距 10、`radii.md` 10 圆角、
    1pt `tone-border-control-soft`、`tone-bg-input`、input trough、颜色与阴影
    过渡）；`searchFieldFocusWithinStyle`（`tone-control-accent` 边 +
    `inputFocusRing()`）；`searchInputStyle()`（无边框透明 Input：指针 13pt/高
    20，触控 16pt/高 22，`tone-ink` 墨色、`tone-ink-faint` 占位、
    `tone-control-accent` 光标）。
  - 列表与行：`listViewportStyle(height)`、`listScrollStyle(height)`、
    `listContentStyle`（column gap 2、padding 6）、`emptyStyle(height)` /
    `emptyTextStyle`（13pt `tone-ink-faint`、居中）、`optionStyle(state)`
    （100% row gap 10、10/8 内边距、`radii.md` 10 连续圆角、触控 minHeight 44，
    勾选 `tone-bg-selected` 否则透明，非禁用根下禁用项 0.45，颜色/透明度过渡）、
    `optionHoverStyle(state)`（可用且未勾选时 `tone-bg-hover`）、
    `optionFocusVisibleStyle`（`focusRing()`）、`optionBodyStyle`（column、
    grow/shrink、minWidth 0）、`optionLabelStyle`（14pt/500 `tone-ink` 单行）、
    `optionDescriptionStyle`（12pt `tone-ink-muted` 单行）、
    `indicatorStyle(checked)`（16×16、6pt 连续圆角、1pt 边；勾选
    `tone-accent-solid` 底/边 + `bevelSolid`；未选 `tone-bg-surface` +
    `tone-border-control` + input trough；颜色/阴影过渡）、
    `indicatorDashStyle`（8×2 横线、1pt 圆角、`tone-ink-on-accent`）。
  - 操作条：`actionBarStyle`（column 或 row、center/center、横排 gap 6 /
    堆叠 gap 12、10/8 内边距、`tone-bg-subtle`，横排左右或堆叠上下 1pt
    `tone-border`）、`actionButtonStyle`（32×32、`radii.md` 10 连续圆角、1pt
    `tone-border-strong`、`tone-bg-surface`、`shadowXs`、过渡）、
    `actionHoverStyle`（`tone-bg-hover`）、`actionActiveStyle`（scale 0.97）、
    `actionFocusVisibleStyle`（`focusRing()`）、`actionDisabledStyle`（0.45）、
    `actionIconStyle("forward" | "back")`（15×15 包裹，按布局与方向取
    `rotate(0/90/180/270deg)`，160ms transform 过渡）。

## 行为、键盘与上下文

- **目标成员关系**：目标面板按 `items` 原始顺序列出 id 在目标 id 集合中的项，
  源面板列出其余项（同样按 `items` 顺序）。移入目标把可见且启用且勾选的 id
  追加到目标 id 数组；移回则把它们过滤掉。受控 `value` 决定成员，非受控由
  `defaultValue` 初始化。每次移动后 `onChange` 收到新的目标 id 数组。
- **复选框与成员关系**：行与头部的复选框是穿梭选择态，不是成员关系——两个面板的
  行初始都未勾选，且各面板各存一组勾选 id。点击源/目标选项切换该项；头部全选钮
  在存在未全选的可见启用行时勾选全部可见启用行，否则清空它们；禁用行始终跳过。
  计数显示 `已勾选可见数 / 总项数`（分子为 0 时省略，分母不受搜索过滤影响）。
  移动后会从对应勾选集合中剔除被移走的 id；被搜索隐藏的勾选项保持勾选但不计数、
  不可移动，并在重新可见前令移动钮禁用。
- **搜索**：两个面板查询独立；去除首尾空白后按 `label` 与 `description` 大小写
  不敏感匹配。无匹配显示 `No items` / `暂无项目`；没有可见启用行时全选钮禁用。
  清空查询恢复被隐藏的行及仍勾选的项。
- **布局**：根节点用 `onLayout` 测量宽度；≥420pt 时两面板分布在纵向操作条两侧
  （操作条左右边线，前进 chevron 0°，返回 chevron 旋转 180°），低于 420pt 时
  围绕横向操作条上下堆叠（操作条上下边线，chevron 旋转 90° / 270°）。布局前的
  初始宽度为 0（先堆叠），首次布局后重排。图标使用内置 `chevron-right`（返回/
  向上由旋转实现），因为内置 Lucide 子集没有 `chevron-left`。
- **键盘**：选项行是聚焦停靠点（`focusable={!itemDisabled}`）；全选钮、搜索框与
  可用的移动钮是原生聚焦停靠点；禁用行/控件不可聚焦。`ArrowDown`/`ArrowUp` 在
  可见启用行间循环，`Home`/`End` 跳到首/末，跳过禁用行并忽略 IME 组合输入。
  `Space`/`Enter` 使用 NSH 原生按压激活：选项切换勾选、全选钮全选/清空、操作钮
  移动。键盘激活选项后在响应式列表更新完成后用 `setTimeout(0)` 恢复焦点到该行；
  指针点击不抢焦点。
- **禁用**：根 `disabled` 把卡片降到 0.45，禁用搜索框、全选钮、所有行与两个移动
  钮并报告禁用状态；按压禁用的行/全选钮/操作钮抛出 `ERR_NSH_TEST_DISABLED`。
  单个禁用项在启用根下降到 0.45，不可勾选或移动，全选与键盘导航都会跳过。
  禁用根叠加禁用控件时透明度相乘（0.45 × 0.45 ≈ 0.2025），与 Tone 的嵌套
  disabled 类一致。
- **表单上下文**：NSH 扩展——`name` 通过 `useToneFormValue` 注册实时目标 id
  数组，`ToneForm` 提交与 `onFormSubmit` 可读取。此组件未接入其它
  ToneForm/ToneField 错误与字段禁用联动。
- **无障碍**：面板暴露 `role="listbox"` 并以面板标题命名；选项暴露
  `role="option"`、label、description、`selected`（勾选）与 `disabled`；全选钮
  暴露 `role="button"`（标题为名、`pressed` 为 `true`/`false`/`mixed`、禁用态）；
  操作钮暴露 `role="button"`，名称为 `Move selected to target` /
  `Move selected back to source`（或 `移入已选列表` / `移回可选列表`）。搜索框
  命名为 `Filter ${title}` / `筛选${title}`。

## 实测

- **浅色结构（linux 指针，900×3000）**：宽 520 卡片位于 x=20, y=49，尺寸 520×309
  （横排），`#ffffffff` 底、16 圆角、1pt `#e8e8ebff` 边、阴影
  `{0,1,2,0,#09090b09}` + `{0,1,3,-1,#09090b06}`、opacity 1。源面板 232×307
  （x=21, y=50），目标面板 232×307（x=307, y=50），均 `#ffffffff`。操作钮
  32×32：移入在 x=264, y=168，移回在 x=264, y=206（相距 38pt），10 圆角、1pt
  `#d4d4d8ff` 边、`#ffffffff` 底、阴影 `{0,1,2,0,#09090b0a}`、禁用 opacity
  0.45。头部 232×38、底线 `#e8e8ebff`；全选钮 94×17（x=33, y=60），标题
  14pt/500 `#09090bff`，计数 `4` 12pt/400 `#505056ff`；未选指示 16×16
  `#ffffffff` 底、`#8c8c91ff` 边、6 圆角、trough `#09090b06`。搜索行 232×49
  （y=88），底线 `#09090b0e`；字段井 212×32（x=31, y=96），`#ffffffff` 底、
  10 圆角、`#8c8c91ff` 边、trough；输入框 171×20（x=61, y=102）。列表 232×220
  （y=137）；选项 220×47（x=27, y=143），10 圆角；标签 14pt/500 `#09090bff`、
  描述 12pt/400 `#505056ff`；指示器 16×16（x=37, y=158）；禁用 Drafts 行
  opacity 0.45；目标面板初始为未勾选的 Design Tokens（`selected=false`）。在
  搜索框输入时聚焦：边 `#09090bff`，阴影为 trough + `{0,0,0,3,#09090b29}`。
- **勾选与移动**：勾选 Production Deploy 后行底 `#09090b0f`、指示器
  `#09090bff` 加 bevel `{0,1,2,0,#09090b17}`，头部 `pressed="mixed"`、计数
  `1 / 4`，移入钮启用（opacity 1）。头部全选勾选 3 个可见启用行（跳过
  Drafts）：`pressed="true"`、计数 `3 / 4`；再按一次清空：`pressed="false"`、
  计数 `4`。移动后新面板中的行均为未勾选；`onChange` 记录
  `tokens+deploy+whatsnew`；目标顺序为 `Design Tokens`、`Production Deploy`、
  `What's New`；目标计数 `3`，源计数 `2`。
- **过滤**：源查询 `cloud` 命中描述 `Cloudflare Pages`，仅显示 Production
  Deploy；清空恢复隐藏的已勾选项；`zzz` 显示 `No items`，禁用全选钮
  （`pressed="false"`）与移入钮（被勾选项不可见）；清空后恢复。目标查询
  `read` 仅留 Design Tokens；全选只勾选它（`1 / 2`、`pressed="true"`），移回
  只移除 tokens。
- **窄堆叠（宽 360）**：卡片 360×506（x=20, y=398）；源面板 358×227（x=21,
  y=399），目标面板 358×227（x=21, y=676）；操作钮 32×32 位于 y=635，x=162
  与 x=206（相距 44pt），中间操作条高 50pt、上下边线。自定义标题 `Available` /
  `Assigned`；目标初始为未勾选的 Production Deploy；非受控移动记录
  `deploy+tokens`，目标依次显示 Design Tokens、Production Deploy。
  `searchable={false}` 时两面板均无搜索行，空目标显示 `No items`。
- **键盘（宽 520，searchable=false）**：Tab 两次到首个选项 Production Deploy；
  Space 勾选（`1 / 4`、mixed）；Down 到 Visual Audit 按 Space 勾选；Down 跳过
  禁用 Drafts 到 What's New 按 Space 勾选（`3 / 4`、pressed true）；Down 循环
  到 Deploy 按 Space 取消勾选（`2 / 4`、mixed）；Up/Up 循环回退，Home 到
  Deploy，End 到 What's New；Tab 到移入钮按 Enter 移动已勾选的 Visual Audit 与
  What's New（`tokens+audit+whatsnew`），目标列表 `Design Tokens / Visual Audit
  / What's New`，源剩 `Production Deploy / Drafts`，源计数 `2`，移入钮禁用。
- **中文与表单**：`locale="zh-CN"` 标题 `可选列表` / `已选列表`，名称
  `筛选可选列表` / `筛选已选列表`，移动钮 `移入已选列表` / `移回可选列表`，
  项目 `设计令牌` / `生产部署` / `视觉审计`，计数 `2` / `1`。`ToneForm` 中
  `name="layers"`、`defaultValue={["deploy"]}`，移入 Design Tokens 后提交得到
  `{"layers":["deploy","tokens"]}`。
- **深色 token**：卡片 `#171719ff` 底、`#262629ff` 边、阴影
  `{0,1,2,0,#00000052}`，面板 `#171719ff`；头部底线 `#262629ff`，搜索行底线
  `#ffffff0f`，搜索井 `#121213ff` 底、`#6d6d73ff` 边、内嵌 trough
  `{0,1,1.5,0,#0000003d}`；标题 14pt/500 `#fafafaff`，计数 12pt/400
  `#b4b4baff`，选项标签 `#fafafaff`，描述 12pt/400 `#b4b4baff`；未选指示
  `#171719ff` 底、`#6d6d73ff` 边、内嵌 trough；选中指示 `#fafafaff` 底/边、
  bevel `{0,1,2,0,#00000057}`；选中行 `#ffffff1a`；操作钮 `#171719ff` 底、
  `#3f3f44ff` 边、阴影 `{0,1,2,0,#00000047}`；禁用操作钮 opacity 0.45；禁用
  根 opacity 0.45；空态文字 `#94949bff`。

## 与 Tone 的差异

- **容器查询 → 宽度测量**：Tone 用 CSS `@[420px]:flex-row`；NSH 无容器查询，
  根节点通过 `onLayout` 测量宽度并在 ≥420pt 切换（布局前为 0，首帧先堆叠）。
- **不转发 DOM/ref**：Tone 扩展 `div` 属性并转发 ref；NSH 组件接受
  `class`/`className`、`style`、`accessibilityLabel`/`aria-label`、`testID`，
  使用 `View`/`Text`/`nsh/base` `Input`/`Scroll`。`titles` 为
  `readonly [string, string]`。
- **图标**：Tone 的移回按钮用 `chevron-left`；NSH 内置 Lucide 子集只有
  `chevron-right`，因此返回箭头由它旋转 180°（横排）或 270°（堆叠）得到，前进
  箭头在堆叠时旋转 90°。
- **RTL**：Tone 在 `dir="rtl"` 下翻转 chevron 与容器边线；NSH 无方向上下文，
  仅 LTR 几何。
- **复选指示器**：Tone 的 `ToneCheckboxIndicator` 由 look 自带的 16pt 指示样式
  复现（相同 token、bevel/trough、11pt check 图标与 8×2 横线），无需额外导入
  checkbox。
- **键盘/IME**：Tone 搜索仅在 IME 组合期间拦截 Enter；NSH 选项导航忽略
  `e.isComposing` 并增加 Home/End、键盘勾选后的焦点恢复与原生 Space/Enter
  激活。
- **扩展**：`name` 表单注册（`useToneFormValue`）、接受 `Live` 字符串的
  `locale`、合并到根卡片的 `style`、根 `accessibilityLabel` 以及派生
  `testID` 槽位。Tone 的 `locale`（`ToneLocale`）替换为
  `Live<string | undefined>`（`zh*` → 中文），默认文案与 Tone 的中英文一致。
- **禁用叠加**：禁用根内禁用控件保留自身 0.45 透明度（有效 ≈0.2025），与
  Tone 嵌套 `disabled:opacity-*` 类一致。
