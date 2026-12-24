---
title: Card 卡片
description: ToneCard — Tone UI 卡片表面，基于 View（可按压时用基座 Button）：raised/outline/subtle/ghost 四种变体、36pt 图标表头、title/description/actions、可选分割线页脚与悬停/按压/焦点/禁用状态。
order: 20
group: core
---

# Card 卡片

`ToneCard` 是表面组合组件（bucket B：`View`，可按压时用 `nsh/base` `Button`），外观来自
`looks/surface.ts` 的卡片 look：

- **变体**
  - `raised`（默认）：`tone-bg-card`、1px `tone-border`、连续 `radii.lg`（16pt）、
    `elevation.shadowCard`。
  - `outline`：同样的纸面与发丝边，但无阴影（flat）。
  - `subtle`：凹槽纸面 `tone-bg-subtle`、发丝边、无阴影。
  - `ghost`：透明背景、无边框、无阴影（保留内边距与布局）；可按压时悬停填充 `tone-bg-hover`。
- **布局**：默认内边距 `metrics.cardP`（20pt，可用 `padding` 覆盖），纵向栈，间距
  `gapInline + 2`。
- **表头**：可选 36pt 图标块（`tone-bg-muted`、`radii.md` 10、`tone-ink` 18pt 图标）、
  `title`（15pt、600、`tone-ink`）、`description`（13pt、`tone-ink-muted`）与尾部
  `actions`，顶部对齐行、间距 10pt。
- **页脚**：可选 `footer` 行（可换行、间距 8pt），上方可选发丝线（`footerDivider`，默认 true）。
- **可按压**：提供 `onPress` 时整卡为基座 `Button`，使用 `cardLook` 状态：悬停边框变为
  `tone-border-hover` 且阴影收为 `shadowSm`（160ms 过渡）、按压缩放到 0.99、键盘焦点显示
  `shadowCard + focusRing`、`disabled` 45% 变暗并拒绝按压。

## 用法

```tsx
import { Text } from "nsh";
import { ToneBadge, ToneButton, ToneCard } from "nsh-tone";

<ToneCard
  title="Design tokens"
  description="362 classified tokens"
  icon="layers"
  actions={<ToneBadge tone="success" label="Live" />}
  footer={
    <>
      <ToneBadge tone="neutral" variant="outline" label="v1.3" />
      <ToneButton size="sm" variant="secondary" label="Open" />
    </>
  }
>
  <Text>4 canvases × 6 accents × light/dark.</Text>
</ToneCard>

<ToneCard variant="outline" title="Pressable card" onPress={open}>
  <Text>Whole card is a button</Text>
</ToneCard>
```

## Props

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `children` | `JSX.Element` | — | 表头与页脚之间的正文 |
| `variant` | `"raised" \| "outline" \| "subtle" \| "ghost"` | `"raised"` | 表面配方 |
| `padding` | `number` | `metrics.cardP`（20） | 内边距点数 |
| `title` | `string` | — | 15pt、600、`tone-ink` |
| `description` | `string` | — | 13pt、`tone-ink-muted`、normal 行高 |
| `icon` | `ToneIconName` | — | 前置 36pt 图标块 + 18pt 墨色图标 |
| `actions` | `JSX.Element` | — | 表头尾部内容（徽章、菜单、开关…） |
| `footer` | `JSX.Element` | — | 正文下方页脚行 |
| `footerDivider` | `boolean` | `true` | 页脚上方 1px `tone-border` 发丝线 |
| `onPress` | `() => void` | — | 整卡变为按钮 |
| `disabled` | `boolean` | `false` | 可按压卡 45% 变暗并拒绝按压 |
| `accessibilityLabel` | `string \| null` | — | 可按压卡的读屏名称 |
| `testID` | `string` | — | 根标识；表头 `-header`、图标 `-icon`、标题 `-title`、描述 `-description`、分割线 `-divider`、页脚 `-footer` |
| `style` / `class` | 样式 / 类名 | — | 根追加样式 / 类名 |

## 状态与 Token

| 部分 | Token / 样式 |
|---|---|
| raised | `tone-bg-card`、1px `tone-border`、连续 `radii.lg` 16、`shadowCard` |
| outline | `tone-bg-card`、1px `tone-border`、无阴影 |
| subtle | `tone-bg-subtle`、1px `tone-border`、无阴影 |
| ghost | 透明、0 边框、无阴影；可按压悬停 `tone-bg-hover` |
| 表头 | 行、`alignItems: flex-start`、`gap: 10`；图标块 36pt `tone-bg-muted` `radii.md`；标题 `tone-ink` 15/600；描述 `tone-ink-muted` 13 |
| 页脚 | 1px `tone-border` 分割线（可选）；可换行行 `gap: 8` |
| 可按压 | 悬停 `tone-border-hover` + `shadowSm`（160ms）；按压 scale 0.99；焦点 `shadowCard + focusRing`；禁用 `opacity 0.45` |

- 样式 getter 在 JSX 内读取，主题切换同时重绘表面、边框、标题与描述（light `#ffffffff` /
  `#e8e8ebff` / `#09090bff` / `#505056ff` → dark `#171719ff` / `#262629ff` / `#fafafaff` /
  `#b4b4baff`；subtle `#fafafaff` → `#121213ff`）。

## 无障碍

- 不可按压卡片是普通内容：无焦点、无按压，文本按顺序朗读。
- 提供 `onPress` 时根为基座 `Button`（`role="button"`），具备焦点与键盘激活；可访问名称默认取
  内容，`accessibilityLabel` 可覆盖。`disabled` 报告变暗并拒绝按压。
- 表头图标与分割线为装饰。

## 审计与验证

- 颜色字面量守卫：`node --test tests/look-guard.test.ts`。
- 组件测试：`tests/components/card.test.tsx`（3 个 NSH 测试，桌面 `platform: "linux"`）：
  - 表面：raised `#ffffffff` / 边 `#e8e8ebff` / 圆角 `[16,16,16,16]` 且有阴影；标题
    `#09090bff` 15pt 600、描述 `#505056ff` 13pt；36pt 图标块；表头、页脚、分割线存在；
    outline 纸面 + 边框无阴影；subtle `#fafafaff` 无阴影；ghost 无背景无边框；显式
    `padding={24}` 时标题距卡片边 25pt（1pt 边框 + 24pt 内边距）；`footerDivider={false}`
    隐藏分割线；
  - 可按压：带 `onPress` 的卡片是 `role="button"` 且名称取内容；两次按压依次记录
    `Presses: 1`、`Presses: 2`；ghost 可按压卡记录 `Presses: 12`；禁用卡报告 `disabled`、
    透明度 45%，按压抛 `ERR_NSH_TEST_DISABLED`；
  - 主题切换：raised `#ffffffff` → `#171719ff`、边 → `#262629ff`、标题 → `#fafafaff`、
    描述 → `#b4b4baff`、subtle → `#121213ff`。
- 截图：`docs/screenshots/card/light.png`、`dark.png`（760×360；raised、outline、subtle 与
  ghost 可按压卡）。
- 演示：`gallery/src/demos/card.tsx`（Surfaces & Scope 区段）；gallery 测试按压 demo 卡片并
  断言 `Pressable card presses: 1`；gallery 截图尺寸更新为 1100×3520。
