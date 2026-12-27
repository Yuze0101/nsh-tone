---
title: Settings Section 设置区块
description: "ToneSettingsSection — Tone UI 的响应式设置行，基于 NSH `View` 与 `Text`（目录名 \"Settings Section\" 设置区块，registry item `navigation`）：768pt `md` 断点以上为两栏（左栏占三分之一：15pt/600 墨色可换行标题行，字距 −0.15pt，可带状态槽位，行内间距 6pt，下方 13pt 弱化色提示，行高 1.6；右栏占三分之二：设置面板与内容，栏间距 24pt），768pt 以下堆叠为一栏（间距 16pt）；右侧默认把 children 放进 `.tone-card` 面板（card 填充、1pt `tone-border`、16pt 连续圆角、`shadowCard`、内边距 20pt），可选面板内页脚栏（`subtle` 填充、1pt `subtle` 顶线、上下内边距 12pt），`surface={false}` 时裸渲染；`bordered` 在根上加 1pt `tone-border` 顶线与 24pt 顶内边距。"
order: 170
group: core
---

# Settings Section 设置区块

`ToneSettingsSection` 是 Tone 的 **响应式设置行**（目录名 "Settings Section" 设置区块，registry item `navigation`，Tone `shells.tsx` `ToneSettingsSection`）：标题 / 提示栏与控制栏在桌面并排、窄屏堆叠，控件放在标准卡片面板（或裸渲染）中，可选带保存操作的页脚栏。`looks/settings-section.ts` 提供常量、宽屏判断与 `settingsSectionLook`；`ui/settings-section.tsx` 组合 `View` 与 `Text`。二者均从 `nsh-tone`（及 looks/ui barrel）导出。

## 布局与 token 几何

| 部件 | 取值 |
|---|---|
| 根（`testID`） | `View`；宽屏（≥ 768pt）：行，`alignItems: flex-start`，间距 24pt；堆叠（< 768pt）：纵列，`alignItems: stretch`，间距 16pt；`width: 100%`、`minWidth: 0`；`bordered` 增加 1pt `tone-border` 顶线与 24pt 顶内边距；额外 `style` 最后合并 |
| 左列 | 宽屏：`width: "33.333%"`、`flexGrow: 0`、`flexShrink: 0`、`flexBasis: "33.333%"`；堆叠：`width: 100%`；纵列间距 6pt |
| 标题行 | 行，可换行，`alignItems: center`，间距 6pt，`minWidth: 0` |
| 标题（`-title`） | 字符串 → `Text` `role="header"` `accessibilityLevel={2}`，`fontSize` = `metrics.text.base`（15），`fontWeight: 600`，`lineHeight` = round(size × 1.4)，`letterSpacing: -0.15`，`color` `tone-ink`（浅色 `#09090bff`、深色 `#fafafaff`）；JSX → `View` |
| 状态（`-status`） | 当 `status !== undefined` 时渲染：标题旁不收缩的行槽位 |
| 提示（`-hint`） | 当 `hint !== undefined` 时渲染：字符串 → `Text` 13pt（`metrics.text.sm`），`lineHeight` = round(size × 1.6)，`tone-ink-muted`（浅色 `#505056ff`、深色 `#b4b4baff`）；JSX → `View` |
| 右列 | 宽屏：`flexGrow: 1`、`flexShrink: 1`、`flexBasis: 0`；堆叠：`width: 100%`；`minWidth: 0` |
| 面板（`-card`） | 当 `surface`（默认 true）时：`backgroundColor` `tone-bg-card`，1pt `tone-border`（浅色 `#e8e8ebff`、深色 `#262629ff`），`radii.lg` 16pt 连续圆角，`boxShadow` 为 `toneFinishes().elevation.shadowCard`，`overflow: hidden`，`width: 100%` |
| 面板内容（`-content`） | `padding: metrics.cardP`（20pt），`minWidth: 0`；应用 `contentClassName` |
| 裸内容（`-body`） | 当 `surface={false}` 时：普通 `width: 100%` `View`（无面板、无页脚），应用 `contentClassName` |
| 页脚（`-footer`） | 当面板内给出 `footer !== undefined` 时：可换行行，`justifyContent: space-between`、`alignItems: center`，间距 12pt，1pt `tone-border-subtle` 顶线，`tone-bg-subtle` 填充（浅色 `#fafafaff`、深色 `#171719ff`），左右内边距 `cardP`，上下内边距 12pt |

## 逻辑与行为

- **常量**：`SETTINGS_SECTION_MD_BREAKPOINT = 768`、`SETTINGS_SECTION_GAP = 24`、`SETTINGS_SECTION_STACK_GAP = 16`、`SETTINGS_SECTION_BORDER_PAD_TOP = 24`、`SETTINGS_SECTION_TITLE_GAP = 6`、`SETTINGS_SECTION_LEFT_GAP = 6`、`SETTINGS_SECTION_FOOTER_PAD_Y = 12`。
- **响应式断点**：`settingsSectionLook({ surface, bordered, viewportWidth, style })` 优先使用显式 `viewportWidth` 属性，否则读 `windowSize().width`；`isSettingsSectionWide(width)` 对 ≥ 768 的有限宽度为真（未定义 / 非有限按堆叠处理）。
- **面板与裸渲染**：`surface` 默认 true；面板包裹内容与可选 `footer`；`surface={false}` 时内容裸渲染在右列，`testID` 后缀为 `-body`，不渲染页脚。
- **分隔线**：`bordered`（默认 false）为根加 1pt 顶线与 24pt 顶内边距，用于连续设置区块的分隔。
- **纯展示**：无内部状态；面板内控件与页脚保存操作由调用方提供（如 `ToneButton`、`ToneSwitch`）。

## 无障碍

- 字符串标题为 `role="header"`、`accessibilityLevel={2}` 的标题，使设置分组在读屏中呈现为二级标题；提示、控件与页脚为普通节点。
- NSH 差异：`md:` 断点读 `windowSize().width` 或 `viewportWidth` 而非 CSS 媒体查询；`class` / `className`、`contentClassName`、`testID`、`style`、`viewportWidth` 为 NSH 增补。

## API — `ToneSettingsSection`

| 属性 | 类型 | 说明 |
|---|---|---|
| `title` | `JSX.Element \| JSX.Element[] \| string` | 必填分组标题（桌面在左栏，堆叠时在上方） |
| `hint` | `JSX.Element \| JSX.Element[] \| string` | 标题下方可选弱化色策略说明 |
| `status` | `JSX.Element \| JSX.Element[] \| string` | 标题旁可选状态胶囊 / 元信息 |
| `footer` | `JSX.Element \| JSX.Element[] \| string` | 面板内可选页脚栏（保存按钮 + 更新时间） |
| `surface` | `boolean = true` | 把 children 放进卡片面板 |
| `bordered` | `boolean = false` | 1pt 顶线 + 24pt 顶内边距 |
| `viewportWidth` | `number` | 覆盖 768pt `md` 断点（NSH 增补） |
| `class` / `className` | `string` | 根节点额外类名 |
| `contentClassName` | `string` | 面板内容（`-content`）或裸内容（`-body`）的额外类名 |
| `style` | `Live<ViewStyle \| undefined>` | 合并到根的额外样式 |
| `testID` | `string` | 根 id；后缀见下 |
| `children` | `JSX.Element \| JSX.Element[]` | 渲染在右列的控件 |

### testID 后缀

- `-title`、`-hint`、`-status`、`-card`、`-content`、`-body`（`surface={false}` 时）、`-footer`。

## Look 导出与纯函数

`packages/tone/src/looks/settings-section.ts`：

- 类型：`SettingsSectionLookOptions`、`Live`（再导出）。
- 常量：`SETTINGS_SECTION_*`（见上）。
- 函数：`isSettingsSectionWide(windowWidth?)`、`settingsSectionLook({ surface?, bordered?, viewportWidth?, style? })`。
- Look 成员：`axis`、`wide`、`surface`、`rootStyle`、`leftStyle`、`titleRowStyle`、`titleStyle`、`statusStyle`、`hintStyle`、`rightStyle`、`cardStyle`、`contentStyle`、`flatStyle`、`footerStyle`。
- `packages/tone/src/ui/settings-section.tsx` 另导出 `ToneSettingsSection`、`ToneSettingsSectionProps`、别名 `SettingsSection` / `SettingsSectionProps`、默认导出，并再导出上述常量、函数与类型。

## 验证

- 组件测试 `tests/components/settings-section.test.tsx`（3 个 NSH 测试）：look 辅助函数（常量、断点、样式）；响应式行、卡片面板、页脚、裸渲染与 `bordered`；`contentClassName`、`style` 与深色方案。
- 截图：`docs/screenshots/settings-section/light.png`、`dark.png`（800×360）；完整画廊 `docs/screenshots/gallery/{light,dark}.png`（1100×45660）。
- 演示：`gallery/src/demos/settings-section.tsx`（"Settings section"：带标题 / 提示 / 状态、云同步 + Wi-Fi 开关、页脚保存计数及一个裸渲染 `bordered` 区块；前缀 `demo-set-`），画廊卡片在 `gallery/App.tsx`；聚焦测试在 `gallery/App.test.tsx`。
- 文档：`docs-site/src/content/api/settings-section.{zh,en}.md`。
