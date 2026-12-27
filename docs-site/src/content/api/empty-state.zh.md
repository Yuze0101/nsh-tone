---
title: Empty State 空状态
description: "ToneEmptyState — Tone UI 的轻量无边框空状态卡片，基于 NSH `View`、`Text`、`Canvas` 与 `ToneIcon`（目录名 \"Empty State\" 空状态，registry item `feedback`）：`tone-bg-subtle` 填充的居中列，`radii.lg` 16pt 连续圆角、无边框（内边距 24/40pt，`compact` 16/24pt），40×40 图标盒（1pt `tone-border`、`surface` 填充、`radii.md` 10pt、`shadowXs`、18pt 次级墨色字形）或八种 96×64 `Canvas` 建筑线稿插画（empty、search、error、inbox、offline、forbidden、not-found、rate-limited，全部取自主题 token），15pt/600 带字距墨色标题，可选 14pt 弱化色描述（最大 384pt、居中），以及居中的可换行操作行（上方 16pt、间距 8pt），含主操作与次操作；`role` 可为 status / alert / region / none，支持 `compact`，操作按钮由调用方提供。"
order: 167
group: core
---

# Empty State 空状态

`ToneEmptyState` 是 Tone 的 **轻量无边框空状态卡片**（目录名 "Empty State" 空状态，registry item `feedback`，Tone `primitives.tsx`）：用于列表、面板或卡片无内容可展示时的 `.tone-empty-well` 卡片——插画或图标、短标题、描述与最多两个操作。`looks/empty-state.ts` 提供常量、八种插画变体、`Canvas`/`Path2D` 绘制函数与 `emptyStateLook`；`ui/empty-state.tsx` 渲染 `View`、`Text`、`Canvas` 与 `ToneIcon`。二者均从 `nsh-tone`（及 looks/ui barrel）导出。

## 布局与 token 几何

| 部件 | 取值 |
|---|---|
| 根卡片（`testID`） | `View`（`width: "100%"`、居中列、`paddingHorizontal` 24 / `paddingVertical` 40；`compact` 16 / 24），`radii.lg` 16pt 连续圆角，无边框（`borderWidth: 0`），填充 `tone-bg-subtle`（浅色 `#fafafaff`、深色 `#121213ff`）；`role` 来自属性（默认 `"status"`，`"none"` 时省略）；额外 `style` 最后合并 |
| 插画（`-illustration-wrap`、`-illustration`） | 未给 `icon` 时：96×64 `Canvas`（`EMPTY_STATE_ILLUSTRATION_WIDTH/HEIGHT`），以实时 token 调色板（`surface`、`border`、`borderStrong`、`muted`、`accent`、`accentSoft`、`success` / `successSoft` / `successInk` 等）通过 `Path2D` 绘制 `illustration` 变体；距顶部 12pt（`EMPTY_STATE_TOP_GAP`）。未知变体回退为 `"empty"` |
| 图标盒（`-icon`） | `icon` 为内置 Lucide 名称（或自定义元素）时：40×40（`EMPTY_STATE_ICON_BOX_SIZE`），`radii.md` 10pt 连续圆角，1pt `tone-border`（浅色 `#e8e8ebff`、深色 `#262629ff`），填充 `tone-bg-surface`（浅色 `#ffffffff`、深色 `#171719ff`），`boxShadow` 为 `tone-shadow-xs`，18pt `tone-ink-secondary` 字形，下方 12pt |
| 标题（`-title`） | 15pt（`EMPTY_STATE_TITLE_SIZE`）/ 600，`tone-ink`（浅色 `#09090bff`、深色 `#fafafaff`），字距 −0.225pt，居中；`headingAs` 为 Tone 对齐而接受（NSH 渲染 `Text`） |
| 描述（`-description`） | 14pt / 400 `tone-ink-muted`（浅色 `#505056ff`、深色 `#b4b4baff`），`lineHeight` ≈ 22.68（caption × leading body），`maxWidth: 384`，居中，位于标题下方 6pt |
| 操作行（`-actions`） | 给出 `action` / `secondaryAction` 时：内容下方 16pt 的居中可换行行，间距 8pt，主操作在前；调用方提供 `ToneButton` 或任意 JSX |

## 逻辑与行为

- **常量**：`EMPTY_STATE_ILLUSTRATION_WIDTH = 96`、`EMPTY_STATE_ILLUSTRATION_HEIGHT = 64`、`EMPTY_STATE_ICON_BOX_SIZE = 40`、`EMPTY_STATE_ICON_SIZE = 18`、`EMPTY_STATE_PADDING_X = 24`、`EMPTY_STATE_PADDING_Y = 40`、`EMPTY_STATE_COMPACT_PADDING_X = 16`、`EMPTY_STATE_COMPACT_PADDING_Y = 24`、`EMPTY_STATE_TITLE_SIZE = 15`、`EMPTY_STATE_DESCRIPTION_SIZE = 14`、`EMPTY_STATE_TOP_GAP = 12`、`EMPTY_STATE_DESCRIPTION_MARGIN = 6`、`EMPTY_STATE_DESCRIPTION_MAX_WIDTH = 384`、`EMPTY_STATE_ACTIONS_MARGIN = 16`、`EMPTY_STATE_ACTIONS_GAP = 8`。
- **插画变体**：`EMPTY_STATE_VARIANTS = ["empty", "search", "error", "inbox", "offline", "forbidden", "not-found", "rate-limited"]`；`resolveEmptyStateIllustration(variant)` 已知时原样返回，否则 `"empty"`。
- **绘制**：`emptyStateIllustrationPalette()` 在绘制时读取主题 token；`drawEmptyStateIllustration(ctx, variant, palette?, width = 96, height = 64)` 把 96×64 viewBox 缩放到画布（`ctx.save(); ctx.scale(width / 96, height / 64)`），以 `Path2D` / `Stroke` / `Fill` 调用绘制 Tone 几何：`empty` = 叠放卡片（顶部虚线卡 + accent 圆点）；`search` = 虚线面板 + 放大镜；`error` = 面板 + 警示三角；`inbox` = 收件托盘 + success 对勾；`offline` = 断开的信号标记；`forbidden` = 锁 / 盾；`not-found` = 面板 + 问号徽章；`rate-limited` = 仪表 / 沙漏。主题切换时因绘制内读取 token 而重绘。
- **图标与插画**：给出 `icon` 时图标盒替代插画；否则绘制插画变体（默认 `"empty"`）。
- **紧凑模式**：`compact` 只替换根内边距（16 / 24），内部间距不变。
- **操作**：纯展示；`action` 渲染在 `secondaryAction` 之前，位于可换行行中；按压处理由调用方接入。

## 无障碍

- 根携带 `role`（默认 `"status"`，还可 `"alert"`、`"region"`，或 `"none"` 省略），使空状态出现时由辅助技术朗读。
- 插画 `Canvas` 与图标盒对无障碍隐藏（`accessibilityElementsHidden` / `accessible={false}`）；标题与描述为普通 `Text` 节点。
- NSH 差异：Tone 的 `headingAs` 选择 HTML 标题标签，NSH 渲染 `Text`（属性仅为对齐而接受）；`icon` 接受内置 Lucide 名称或 JSX；`class` / `className`、`style`、`testID`、`locale` 为 NSH 增补（`locale` 仅为对齐接受；Tone 无内置文案）。

## API — `ToneEmptyState`

| 属性 | 类型 | 说明 |
|---|---|---|
| `icon` | `ToneIconName \| JSX.Element` | 40×40 盒内的 18pt 字形；替代插画 |
| `illustration` | `"empty" \| "search" \| "error" \| "inbox" \| "offline" \| "forbidden" \| "not-found" \| "rate-limited" = "empty"` | 未给 `icon` 时的 Canvas 插画 |
| `headingAs` | `"div" \| "h2" \| "h3" \| "h4"` | 为 Tone 对齐接受（NSH 渲染 `Text`） |
| `title` | `string` | 必填；15pt/600 带字距墨色 |
| `description` | `string` | 14pt 弱化色，最大 384pt，居中 |
| `action` | `JSX.Element` | 主操作（行内第一个） |
| `secondaryAction` | `JSX.Element` | 次操作（主操作之后） |
| `compact` | `boolean = false` | 内边距 16/24 替代 24/40 |
| `role` | `"status" \| "alert" \| "region" \| "none" = "status"` | 卡片无障碍角色 |
| `locale` | `Live<string \| undefined>` | 对齐属性（Tone 无内置文案） |
| `style` | `Live<ViewStyle>` | 根卡片附加样式 |
| `class` / `className` | `string` | 根附加类名 |
| `testID` | `string` | 根 id；后缀见下 |

### testID 后缀

- `-illustration-wrap`、`-illustration`、`-icon`、`-title`、`-description`、`-actions`。

## Look 导出与纯函数

`packages/tone/src/looks/empty-state.ts`：

- 类型：`ToneEmptyIllustrationVariant`、`EmptyStateIllustrationPalette`、`EmptyStateLookOptions`。
- 常量：`EMPTY_STATE_*`（见上）与 `EMPTY_STATE_VARIANTS`。
- 函数：`resolveEmptyStateIllustration(variant)`、`emptyStateIllustrationPalette()`、`drawEmptyStateIllustration(ctx, variant, palette?, width?, height?)`、`emptyStateLook(options)`。
- Look 成员：`compact`、`rootStyle`、`illustrationWrapStyle`、`illustrationStyle`、`iconBoxStyle`、`iconSize`、`iconTint`、`titleStyle`、`descriptionStyle`、`actionsStyle`。
- `packages/tone/src/ui/empty-state.tsx` 另导出 `ToneEmptyState`、`ToneEmptyStateProps`、`ToneEmptyStateRole`、`ToneEmptyStateHeadingAs`，别名 `EmptyState` / `EmptyStateProps` / `EmptyStateRole` / `EmptyStateHeadingAs` 与默认导出，并再导出上述常量、辅助函数与类型。

## 验证

- 组件测试 `tests/components/empty-state.test.tsx`（4 个 NSH 测试）：基础（常量、变体与回退、浅色 / 紧凑 look 样式、以记录式 mock 画布上下文绘制 8 种变体、回退几何一致）；浅色渲染（560pt 卡片 `#fafafaff`、16pt 圆角、无边框，96×64 插画位于 x=252，标题 15/600 `#09090bff`，描述行高 22.68 / 最大 384 / 弱化色，操作行高 28pt 主操作在前，紧凑高度 147，图标盒 40×40 `#ffffffff` / 边框 `#e8e8ebff` / 圆角 10 / 阴影，全部变体 96×64，中文文案，接受 `headingAs`）；交互（主 / 次 / 中文操作记录按压，状态 / 警告 / 区域角色与 none → undefined，省略描述 / 操作）；深色（根 `#121213ff`、标题 `#fafafaff`、描述 `#b4b4baff`、图标盒 `#171719ff` / 边框 `#262629ff`，切回恢复浅色）。
- 截图：`docs/screenshots/empty-state/light.png`、`dark.png`（800×560）；完整画廊 `docs/screenshots/gallery/{light,dark}.png`（1100×45660）。
- 演示：`gallery/src/demos/empty-state.tsx`（"空状态"：收件箱空状态带操作、紧凑搜索与图标盒、区域切换、紧凑切换、变体数与最近动作状态行；前缀 `demo-ems-`），画廊卡片在 `gallery/App.tsx`；`gallery/App.test.tsx` 聚焦测试。
- 文档：`docs-site/src/content/api/empty-state.{zh,en}.md`。
