---
title: Stepper 步骤条
description: ToneStepper — Tone UI 的多步骤流程指示器（bucket B：View/Text + base Button）：horizontal 隐藏滚动条横向 Scroll / vertical 绝对导轨、done/active/pending/error 四态 24pt 徽章、14pt 标签 + 13pt 等宽 meta + 可选描述、1.5pt 连接线填充（done 全 / error 半 danger / 其余 0）、点击步骤与 onStepClick、aria-current="step"、状态化读屏名、45% 禁用、步骤序号/名称/元信息、中文文案与深色 token。
order: 79
group: core
---

# Stepper 步骤条

`ToneStepper` 是 Tone 的多步骤流程指示器，在 NSH 上以 **View/Text + `nsh/base`
Button + NSH `Scroll`** 组合实现。根为 `role="list"`（读屏名 `Steps` /
`步骤进度`，`ariaLabel` / `accessibilityLabel` 可覆盖）。支持两种方向：

- **horizontal**（默认）：一条 6pt 内边距的横向 `Scroll`（`scrollbar={false}`、
  `bounces={false}`），步骤之间是 1.5pt 圆角连接轨（最小 20pt、水平外边距
  10pt、上距 12pt），非末项包裹层 `flexGrow: 1` 让连接轨拉伸填满；内容不足
  时占满容器，步骤过长时横向滚动而不换行。
- **vertical**：纵向堆叠，每行底部 20pt（末行 0），左侧 x=11pt 处有绝对定位的
  1.5pt 连接轨（上 28 / 下 6pt，从徽章下方延伸到下一行上方）。

每个步骤的状态按 `step.status` 显式覆盖，否则由 `currentIndex` 推导：`idx <
currentIndex` → `done`，`idx === currentIndex` → `active`，其余 `pending`
（`error` 需显式 `status: "error"`）。徽章为 24pt 圆形：

| 状态 | 徽章 | 内容 |
|---|---|---|
| `done` | `tone-primary` 底 + 边 | `check` 图标（12pt、1.75 描边、`tone-ink-on-primary`） |
| `active` | `tone-bg-surface` 底 + `tone-primary` 边 + 3pt `tone-bg-selected` 外环 | 12pt/600 序号（`tone-ink`）；非减少动态时缩放 1.05 |
| `error` | `tone-danger-soft` 底 + `tone-danger` 边 | `circle-alert` 图标（12pt、`tone-danger-ink`） |
| `pending` | `tone-bg-surface` 底 + `tone-border-strong` 边 | 12pt/600 序号（`tone-ink-muted`） |

标签 14pt/500：`error` 为 `tone-danger-ink`，`active` / `done` 为 `tone-ink`，
`pending` 为 `tone-ink-secondary`；可点击步骤悬停时升到 `tone-ink`。标签右侧
可选 `meta`（13pt、tabular-nums、`tone-ink-muted`）；下方可选描述（14pt
`tone-ink-muted`，纵向行高 22 / 横向行高 19），字符串自动套用样式，JSX 原样
渲染。横向标签最大宽 160pt 单行截断，步骤按钮最大宽 200pt。

每一步是 base `Button`：提供 `onStepClick` 且 `step.disabled !== true` 时可点击，
按压回调 `onStepClick(index)`；否则 `disabled`（不置灰、不改变外观，仍可被读屏
读取）。`step.disabled` 时整步 45% 并拒绝按压（`ERR_NSH_TEST_DISABLED`）。激活
步骤带 `accessibilityState.current = "step"`；可点击步骤带触控 hitSlop（24pt
控件补至 44pt）与双环焦点。读屏名由状态词或序号、标签、meta 与字符串描述拼成：
`Completed Repository GitHub`、`2 Build Vite 8 Compile assets`、
`Error Deploy Retry the upload`；中文使用 `已完成` / `出错` 前缀，如
`已完成 选择仓库 GitHub`。

连接线位于前一个步骤之后，按该步骤状态决定填充：`done` 从起点缩放到 1 并填
`tone-primary`；`error` 缩放到 0.5 并填 `tone-danger`；`active` / `pending`
缩放到 0（轨道仍显示 `tone-border`）。过渡为 300ms `drawer` 曲线（减少动态 /
instant 模式立即到位），纵向用 `scaleY`、横向用 `scaleX`，原点分别在顶部 /
左侧。

```tsx
import { signal } from "nsh";
import { ToneStepper } from "nsh-tone";

function Wizard() {
  const step = signal(1);
  return (
    <ToneStepper
      currentIndex={step()}
      onStepClick={step.set}
      steps={[
        { id: "repo", label: "Repository", meta: "GitHub" },
        { id: "build", label: "Build", meta: "Vite 8", description: "Compile assets" },
        { id: "deploy", label: "Deploy", meta: "Workers" },
      ]}
    />
  );
}
```

## 类型

```ts
export type ToneStepperOrientation = "horizontal" | "vertical";
export type ToneStepperStepStatus = "pending" | "active" | "done" | "error";

export interface ToneStepperStep {
  id: string;
  label: string;
  meta?: string;
  description?: string | JSX.Element;
  status?: ToneStepperStepStatus;
  disabled?: boolean;
}
```

## API — ToneStepper

`ToneStepper`（别名 `Stepper`、`StepperProps`；默认导出）：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `steps` | `ReadonlyArray<ToneStepperStep>` | — | 步骤定义；`id` 用于 testID |
| `currentIndex` | `number` | — | 0 起始的当前步骤（响应式）；每步可用 `status` 覆盖；`-1` 全部 pending、超过末项全部 done |
| `orientation` | `ToneStepperOrientation` | `"horizontal"` | 横向滚动行或纵向堆叠 |
| `onStepClick` | `(index: number) => void` | — | 提供后步骤可点击并回传索引；`disabled` 步骤拒绝 |
| `ariaLabel` | `string` | `Steps` / `步骤进度` | 步骤列表读屏名（优先） |
| `accessibilityLabel` | `string \| null` | — | NSH 别名（`ariaLabel` 未设时生效） |
| `locale` | `Live<string \| undefined>` | NSH `locale()` | 内置文案语言；`zh*` → 中文（`步骤进度`、`已完成`、`出错`） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根列表样式 |
| `class` / `className` | `string` | — | 根列表附加类名 |
| `testID` | `string` | — | 根为 `testID`；步骤 `${testID}-step-${id}`、徽章 `-badge`、序号 `-badge-index`、图标 `-badge-icon`、标签 `-label`、meta `-meta`、描述 `-desc`、包裹层 `${testID}-item-${index}`、横向内容行 `${testID}-row`、连接线 `${testID}-connector-${index}` / `-fill` |

## Look 导出（`looks/stepper.ts`）

- `ToneStepperOrientation`、`ToneStepperStepStatus`、`StepperLookOptions { orientation?, style? }`、`StepperStepState { status, disabled?, clickable?, hovered? }`
- `stepperLook(options)` 返回：`orientation`、`rootStyle`（横向 `width/maxWidth: "100%"`；纵向列；合并 `style`）、`rowStyle`（横向内容行：6pt 内边距、`minWidth: "100%"`）、`itemWrapStyle(isLast)`（横向可增长行 / 纵向相对定位 + 下 20pt）、`stepStyle(state)`（透明行、12/8pt gap、`radii.md` 圆角、最大宽 200、禁用 0.45）、`stepFocusVisibleStyle`（双环焦点）、`hitSlop`（触控补足 44pt）、`badgeStyle(status)`（24×24 圆形、1pt 边、四态颜色与 active 外环/缩放）、`badgeTextStyle(status)`（12pt/600 等宽序号）、`badgeIconSize`（12）、`badgeIconTint(status)`、`textColumnStyle()`、`headerStyle()`（纵向两端对齐 / 横向 gap 6）、`labelStyle(state)`（14pt/500 状态色 + 悬停升墨 + 横向 160pt 单行）、`metaStyle`（13pt 等宽 muted）、`descriptionWrapStyle()`（上距 2/4pt）、`descriptionTextStyle`（14pt muted、行高 19/22）、`connectorTrackStyle()`（横向 flex 轨 / 纵向绝对轨）、`connectorFillStyle(status)`（`transform` 缩放 + 背景色 + 300ms drawer 过渡，减少动态 0ms）。

## 行为与无障碍

- **状态推导**：显式 `status` 优先于 `currentIndex`；支持任意步骤显式 `error`
  或 `done`，即使它位于 `currentIndex` 之后或之前。`currentIndex` 越界时全部
  pending（负值）或全部 done（超出长度）。
- **交互**：仅 `onStepClick` 存在且步骤未禁用时按钮启用；按压触发
  `onStepClick(index)`，不自动修改 `currentIndex`（受控由应用更新）。无
  `onStepClick` 时所有步骤为禁用按钮（不透明度保持 1，便于纯展示/纵向流程）。
  可点击步骤悬停时标签升到 ink；不可点击步骤不响应悬停。
- **键盘与焦点**：base `Button` 提供 Enter/Space 激活、焦点停止与双环焦点；
  非激活禁用步骤不占 Tab 焦点。
- **读屏**：根 `role="list"` + 名称；步骤 `role="button"`，激活步骤
  `current="step"`，禁用步骤 `disabled`；`accessibilityLabel` 拼合状态词或序号、
  标签、meta 与字符串描述（JSX 描述不进入名称）；徽章对读屏隐藏，避免重复朗读
  序号。
- **连接线**：连接线属于前一步；`done` 全填主色、`error` 半填 danger、其余
  缩放为 0 隐藏；颜色与轨道/徽章一起随主题切换。
- **禁用**：`step.disabled` 45%、读屏 disabled、按压被拒绝；点击相邻可用步骤
  不受影响。横向滚动时禁用步骤同样不响应。
- **窄屏**：横向步骤不换行、在隐藏滚动条的 `Scroll` 内横向滚动；列宽不足时
  包裹层与按钮可收缩但保持 `minWidth: 20` 的连接轨；纵向无横向溢出。

## 测量（900pt 桌面、平台 linux、浅色）

- 基础三步（currentIndex=1，Repository/Build/Deploy，meta GitHub/Vite 8/Workers）：
  根 `role="list"` 名称 `Steps`；步骤读屏名 `Completed Repository GitHub`、
  `2 Build Vite 8`、`3 Deploy Workers`；激活项 `current="step"`。
- 徽章 24×24、圆角 12：done 底/边 `#09090bff`，显示 check 图标、不显示序号；
  active 底 `#ffffffff`、边 `#09090bff`、外环 spread 3 色 `#09090b0f`、序号 `2`
  为 12pt/600 `#09090bff`；pending 底 `#ffffffff`、边 `#d4d4d8ff`、序号 `3`
  `#505056ff`。标签 14pt/500：激活/完成 `#09090bff`、pending `#323236ff`、error
  `#bf2328ff`；meta 13pt `#505056ff`。
- 连接轨底 `#e8e8ebff`、布局高 ≤2（1.5pt 样式）、宽 ≥20；done 后填充主色
  `#09090bff`；error 后填充 `#ce2d32ff`；纵向连接轨位于行 x+11、宽 ≤2、高 >20。
- 参考线：横向三项徽章同一 y、后一项在 x 方向递进；纵向三项徽章同 x、y 递进，
  描述高 22pt 位于标签下方；error 徽章底 `#fdf1f2ff`、边 `#ce2d32ff`，label
  `#bf2328ff`；描述 14pt `#505056ff`，横向行高 19 / 纵向 22。
- 交互：按压 Deploy → `index 2 · log click 2`，激活项转到 Deploy、Build 读屏名
  变 `Completed Build Vite 8`；按压 Repo → `index 0 · log click 0`；悬停可点击
  的 pending 标签 `#323236ff` → `#09090bff`，移出恢复；显式状态覆盖
  currentIndex 0（`d` 激活、`b` error）；bounds `-1` 全 pending、`+9` 全 done。
- 禁用步骤 opacity 0.45、`disabled: true`、按压 `ERR_NSH_TEST_DISABLED`，相邻
  可用步骤仍记录 `enabled 2` / `enabled 0`；无 `onStepClick` 的静态步骤
  `disabled: true`、opacity 1、悬停不变色、按压被拒绝。
- 中文：根 `步骤进度`；读屏名 `已完成 选择仓库 GitHub`、`2 构建配置 Vite 8`、
  `3 部署上线 Workers`。`ariaLabel` 压过 `accessibilityLabel`。
- 自定义 JSX 描述原样渲染在徽章右侧（`st-desc-custom` 位于徽章 x 之后）。
- 窄屏（390pt）：根宽 ≤358，内容行宽 > 根宽（横向滚动），5 个步骤同一 y，
  第 5 项 x 超出根宽；无换行。
- 深色：done 徽章底 `#fafafaff`、激活/完成标签 `#fafafaff`、pending 标签
  `#d4d4d8ff`、pending 边 `#3f3f44ff`、pending 序号 `#b4b4baff`、连接轨
  `#262629ff`、填充 `#fafafaff`；切回浅色后 done 徽章恢复 `#09090bff`、激活
  标签 `#09090bff`。

## 与 Tone 的差异

- **无 Framer Motion**：Tone 用 `AnimatePresence`/`motion` 做徽章内容（check /
  alert / 序号）的缩放切换与 spring 布局缩放；NSH Tone 直接替换内容，激活徽章
  在非减少动态下静态缩放 1.05，无进出场位移动画（减少动态时不缩放）。
- **动画实现**：连接线用 NSH 样式过渡（`transform` + 300ms `drawer` 曲线，
  `scaleX/scaleY` 与 `transformOrigin`），减少动态/instant 时 0ms；Tone 为
  Framer motion 的 `scaleX/scaleY` 动画。
- **可点击与禁用**：与 Tone 相同，未传 `onStepClick` 的步骤渲染为禁用按钮且
  不置灰；NSH 版按钮为 base `Button`（Enter/Space、焦点、禁用语义一致）。
- **读屏名**：Tone 在徽章内放 `sr-only` 文本（`Completed` / `Error`）由浏览器
  拼出名称；NSH 通过步骤 `accessibilityLabel` 显式拼合状态词/序号 + 标签 +
  meta + 字符串描述（JSX 描述不进入名称），徽章对读屏隐藏；因此名称与 DOM 文本
  不再逐字一致。
- **RTL**：Tone 纵向连接线用逻辑属性 `start-[11px]`；NSH 版固定在 left 11pt，
  横向步骤顺序不镜像（`locale` 目前只影响文案）。
- **横向容器**：Tone 为 `ol` + `overflow-x-auto` + `tone-no-scrollbar`；NSH 使用
  `Scroll horizontal`（`scrollbar={false}`、`bounces={false}`），未启用边缘渐隐。
- **其它**：新增 `ariaLabel`/`accessibilityLabel`、`style`/`class`/`className`、
  完整 `testID` 派生、`locale` 回退 NSH `locale()`；`description` 支持字符串或
  JSX；无 ref 转发、无 `key` prop。
