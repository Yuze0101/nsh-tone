---
title: Tabs 选项卡
description: ToneTabs — Tone UI 选项卡在 nsh/base Tabs/Tab 上的实现：segmented 凹槽轨道+凸起滑块与 underline 细线+墨条两种外观、声明式 items、受控/非受控值、可选图标、禁用项、水平/垂直方向、活动面板与无障碍语义。
order: 15
group: core
---

# Tabs 选项卡

`ToneTabs` 把 `nsh/base` `Tabs`/`Tab`（`tablist`/`tab`/`tabpanel` 角色、方向键/Home/End 与自动激活、
禁用项跳过、指示器随选中项原生弹簧移动、reduced-motion 即时）包装为声明式选项卡：

- **segmented（默认）**：`tabsListStyle` 凹槽轨道（`tone-bg-recessed`、1px `tone-border-subtle`、
  `radii.md` 10pt、`padding: 3`、`gap: 2`），`tabsIndicatorStyle` 凸起滑块（`tone-bg-surface`、
  1px `tone-border`、`radii.sm` 6pt、`shadowXs`）。
- **underline**：`underlineTabsListStyle` 细线轨道（行尾 1px `tone-border-subtle`、`gap: 4`），
  指示器使用 `bottom-0 h-0.5 rounded-full bg-foreground`（垂直方向 `right-0 w-0.5`），选中项不加
  滑块底色，仅以字重/墨色与下划线标示。
- **标签行**：`tabLook`（指针 26pt / 触摸 34pt 高、`gap: 6`、圆角 6pt、悬停 `tone-bg-hover`、按压
  `tone-bg-active`、焦点环、禁用 45% 透明、触摸 `hitSlop` 补 44pt）；标签文字 `tabLabelStyle`
  （`text.sm`、选中 600 `tone-ink`、未选 400 `tone-ink-muted`、禁用 `tone-ink-disabled`）；可选
  前置 `ToneIcon`（14pt，随状态着色）。
- **面板**：当前项提供 `content` 时渲染 `role="tabpanel"` 区域（`accessibilityLabel` 为标签名，
  `${testID}-panel`），切换时替换。

## 用法

```tsx
import { signal } from "nsh";
import { ToneTabs } from "nsh-tone";

const tab = signal("overview");
<ToneTabs
  value={tab()}
  onValueChange={(v) => tab.set(v)}
  accessibilityLabel="Sections"
  items={[
    { id: "overview", label: "Overview", icon: "layers", content: <Text>Overview panel</Text> },
    { id: "tokens", label: "Tokens", content: <Text>Tokens panel</Text> },
    { id: "audit", label: "Audit", content: <Text>Audit panel</Text> },
    { id: "locked", label: "Locked", disabled: true },
  ]}
/>

<ToneTabs variant="underline" defaultValue="plan" items={[
  { id: "plan", label: "Plan", content: <Text>Plan panel</Text> },
  { id: "usage", label: "Usage", content: <Text>Usage panel</Text> },
]} />
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneTabItem>` | 必填 | `{ id, label, icon?, disabled?, content? }` |
| `value` | `string` | — | 受控选中项 id |
| `defaultValue` | `string` | 首个未禁用项 | 非受控初始选中项 |
| `onChange` | `(e: { value: string }) => void` | — | NSH 风格变化事件 |
| `onValueChange` | `(value: string) => void` | — | 便捷回调（选中 id） |
| `variant` | `"segmented" \| "underline"` | `"segmented"` | 外观：凹槽轨道+滑块 / 细线+墨条 |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 排列与方向键 | 
| `accessibilityLabel` | `string` | — | 标签列表读屏名称（tablist） |
| `testID` | `string` | — | 根标识；标签 `${testID}-tab-${id}`，面板 `${testID}-panel` |
| `style` / `class` | 样式 / 类名 | — | 追加到标签列表样式 / 类名 |
| `contentStyle` | `ViewStyle` | — | 活动面板追加样式 |
| `indicatorStyle` | `ViewStyle` | — | 覆盖指示器样式（segmented 默认 `tabsIndicatorStyle`；underline 默认使用类） |

## 状态与 Token

| 部分 | Token / 样式 |
|---|---|
| segmented 轨道 | `tone-bg-recessed`、1px `tone-border-subtle`、`radii.md` 10、`padding: 3`、`gap: 2` |
| segmented 滑块 | `tone-bg-surface`、1px `tone-border`、`radii.sm` 6、`elevation.shadowXs` |
| underline 轨道 | 行尾/列尾 1px `tone-border-subtle`、`gap: 4` |
| underline 指示器 | 2pt（`h-0.5`/`w-0.5`）、`rounded-full`、`bg-foreground`（=`tone-ink`），`bottom-0` / `right-0` |
| 标签行 | 高 26pt（指针）/ 34pt（触摸）、`paddingHorizontal` 10 / 12、圆角 6pt |
| 标签状态 | 悬停 `tone-bg-hover`、按压 `tone-bg-active`、segmented 选中 `tone-bg-surface`、禁用 `opacity 0.45` |
| 标签文字 / 图标 | 选中 600 `tone-ink`、未选 400 `tone-ink-muted`、禁用 `tone-ink-disabled` |

- 列表、指示器、标签样式均在 JSX 响应式闭包内求值，切换主题后即时重着色（含选中滑块）。
- underline 变体不应用选中滑块底色；`vertical` 时轨道改为纵向并右对齐墨条。

## 无障碍

- `Tabs` 提供 `tablist` 语义与单一 Tab 焦点停靠（落在选中项，否则首个可用项）；方向键按 `orientation`
  在标签间循环移动并自动激活（移动即选中），Home/End 跳到首/尾，跳过禁用项；Space/Return 激活当前项。
- 选中标签 `selected`、可用状态；禁用标签 `disabled` 且忽略按压（测试按压返回 `ERR_NSH_TEST_DISABLED`）。
- 活动面板为 `role="tabpanel"`，读屏名称取标签文字；未提供 `content` 时不渲染面板区域。
- 指示器对读屏隐藏且不获取焦点，仅作视觉标记，原生弹簧移动在 reduced-motion 下瞬时到位。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/tabs.test.tsx`（3 个 NSH 测试，桌面 `platform: "linux"`）：
  - segmented light：Overview 选中、Tokens 未选、Locked 禁用；`tabpanel[Overview]` 存在且正文可见；
    轨道 `#f4f4f5ff` / 圆角 `[10,10,10,10]` / 边框 `#09090b0e` / `borderWidths [1,1,1,1]`；标签高 26、
    横向排列；选中标签 `#09090bff` 600、未选 `#505056ff`、选中滑块 `#ffffffff`；点击 Tokens 后切换
    面板、`Log: tokens`、`Changed: tokens`、选中态与颜色更新、Overview 面板移除；禁用项按压报
    `ERR_NSH_TEST_DISABLED`；
  - underline + 受控 + 垂直：Plan 默认选中、面板可见；轨道下边框 `borderWidths [0,0,1,0]`、色
    `#09090b0e`；点击 Usage 更新受控值与面板、`Log: under usage`、选中色 `#09090bff`、旧面板移除；
    垂直列表纵向排列（y 递增、x 相同），点击 Second 更新面板与 `Log: vert second`；
  - 主题切换：light 轨道 `#f4f4f5ff`、选中滑块 `#ffffffff`、选中文字 `#09090bff`、未选 `#505056ff`；
    切换深色后变为 `#0f0f10ff` / `#171719ff` / `#fafafaff` / `#b4b4baff`。
- 截图：`docs/screenshots/tabs/light.png`、`dark.png`（760×360；segmented 与 underline 两种变体）。
- 演示：`gallery/src/demos/tabs.tsx`（Tabs · Progress · Slider 区段）。
