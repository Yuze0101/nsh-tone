---
title: Field Group 表单项分组
description: "ToneFieldGroup — Tone UI 的表单项分组，基于 NSH `View`、`Text` 与 `ToneFieldsetContext`（B 类组合件，目录名 \"Field Group\" 表单项分组）：无边框、无内边距的满宽 `role=\"group\"` 分组；仅在提供 `legend` 或 `description` 时绘制的带底线标题区（2pt 间距，15pt/600 `tone-ink` 标题在 14pt `muted` 说明之上，10pt 底部内边距与 1pt `tone-border` 底线，文案可为字符串或 JSX）；主体在 `columns={1}` 时为 16pt 间距纵向列，在 `columns={2}` 时从 640pt `sm` 窗口宽度起变为 `minmax(0, 1fr)` 两等分响应式网格；`disabled` 时降为 45% 不透明度，并通过 `ToneFieldsetContext` 禁用嵌套的 `ToneField` / `ToneInput` / `ToneButton`。"
order: 161
group: form
---

# Field Group 表单项分组

`ToneFieldGroup` 是 Tone 的**表单项分组**（目录名 "Field Group" 表单项分组，导出 `ToneFieldGroup`，registry 条目类型 `pattern`，源模块 `patterns.tsx`）：无边框分组容器，在可选的带底线标题下组织相关表单字段，单列或以响应式两列网格排布。Tone 中为 `<fieldset className="min-w-0 space-y-4 border-0 p-0">`，标题区为包含 `<legend>` / `<p>` 的块（`space-y-0.5 border-b border-[var(--tone-border)] pb-2.5`），主体在单列时为 `space-y-4`，两列时为 `grid grid-cols-1 gap-4 sm:grid-cols-2`。在 NSH 上，`looks/field-group.ts` 提供常量、响应式列数解析与 `fieldGroupLook`；`ui/field-group.tsx` 用 `View`、`Text`、`ToneFieldsetContext` 与 signal 组合实现。

`looks/field-group.ts` 导出类型、辅助函数与 `fieldGroupLook`；`ui/field-group.tsx` 渲染组件并重新导出这些内容。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与 token 几何

| 部件 | 取值 |
|---|---|
| 根（`testID`） | `View`（`role="group"`、`accessibilityState.disabled`）：纵向，`alignItems: "stretch"`，标题与主体之间间距 16pt，`width: "100%"`，`minWidth: 0`，外边距/内边距/边框宽度均为 0，无背景；`disabled` 时 `opacity: 0.45`；`style` 最后合并 |
| 标题区（`-header`） | 仅在 `legend` 或 `description` 可渲染（非 `undefined` / `null` / `""`）时显示：纵向，间距 2pt（`space-y-0.5`），底部内边距 10pt（`pb-2.5`），1pt `tone-border` 底线 |
| 标题（`-legend`） | 15pt/600 `tone-ink`（`text-base` semibold），行高 `15 × leadingBody`（约 24.3pt）；字符串渲染为 `Text`，JSX 原样放入 `View` |
| 说明（`-description`） | 14pt/400 `tone-ink-muted`（`text-caption`），行高 `14 × leadingBody`（约 22.68pt）；字符串渲染为 `Text`，JSX 原样放入 `View` |
| 主体（`-body`） | `columns = 1`：纵向，`alignItems: "stretch"`，间距 16pt。`columns = 2` 且窗口宽度 ≥ 640pt：CSS 网格（`display: "grid"`），`gridTemplateColumns: "repeat(2, minmax(0, 1fr))"`，列间距与行间距均 16pt；低于 640pt 时回退为单列 |

## 逻辑与行为

- **常量**：`FIELD_GROUP_SM_BREAKPOINT = 640`（Tailwind `sm`）、`FIELD_GROUP_GAP = 16`（根间距与网格间距）、`FIELD_GROUP_HEADER_GAP = 2`（标题到说明的间距）、`FIELD_GROUP_HEADER_PAD_BOTTOM = 10`（底线上方内边距）。
- **响应式列数**：`resolveFieldGroupColumns(columns, windowWidth)` 除 `columns === 2` 且 `windowWidth` 为有限数值并 ≥ 640 外均返回 `1`。窗口宽度取 `viewportWidth`（若传入），否则取 `windowSize().width`（响应式，窗口缩放跨越 640pt 时网格自动重排）。
- **标题区**：只有当 `legend` 或 `description` 可渲染时才存在标题块与底线；裸分组的根直接是主体。仅有说明时绘制底线而不显示标题。JSX 标题/说明原样放入对应的 `-legend` / `-description` 包裹 `View`（样式由调用方提供）。
- **命名**：分组的读屏名称取 `accessibleLabel ?? accessibilityLabel ?? "aria-label"`，否则回退为字符串 `legend`；JSX 标题不提供默认名称。
- **禁用上下文**：`ToneFieldGroup` 向子级提供 `ToneFieldsetContext`，其 `disabled: () => ownDisabled || inheritedDisabled`，因此嵌套的 `ToneField`、`ToneInput`、`ToneTextarea`、`ToneButton` 等读取上下文的控件随之禁用（按压以 `ERR_NSH_TEST_DISABLED` 拒绝）。分组根节点仅在自身 `disabled` 时降为 45% 不透明度并在无障碍状态中报告 `disabled`。分组写入自己的上下文，因此启用 `ToneFieldset` 内带 `disabled` 的分组切换后可恢复编辑，而禁用 `ToneFieldset` 内的分组继承其锁定（整个子树由 fieldset 变暗）。
- **JSX 属性**：`columns`、`disabled`、`style` 接受普通值或响应式 thunk（`Live<T>`），求值时通过 NSH signal 读取。
- **NSH 差异**：`sm:` 断点读取 `windowSize().width`（或 `viewportWidth` 属性，NSH 增补）而非 CSS 媒体查询；以 `role="group"` 加 `accessibilityLabel` 代替 HTML `<fieldset>` / `<legend>`（NSH 无 fieldset 角色与 legend 关联）；`disabled`、`accessibleLabel` / `accessibilityLabel` / `aria-label`、`viewportWidth`、`class` / `className`、`testID`、`style` 为 NSH 增补（Tone 无 `disabled` 属性）；两列网格用 NSH `display: "grid"` 轨道而非 Tailwind `grid-cols-2`；Tone 中 `legend`/`description` 使用固定类名，这里字符串套用上述 token 样式，JSX 原样渲染。

## 无障碍

- 根节点为 `role="group"`，名称取 `accessibleLabel`（或别名），否则取字符串 `legend`；`accessibilityState.disabled` 反映分组自身的 `disabled` 属性。
- 禁用分组内的嵌套控件通过 `ToneFieldsetContext` 在各自无障碍状态中带 `disabled`，读屏会朗读为不可用，测试按压会被拒绝。
- JSX `legend` 不会自动作为分组名称；需要读屏名称时请同时传入 `accessibleLabel`。

## API — `ToneFieldGroup`

| 属性 | 类型 | 说明 |
|---|---|---|
| `legend` | `string \| JSX.Element` | 分组标题：字符串渲染为 15pt/600 标题，JSX 原样渲染 |
| `description` | `string \| JSX.Element` | 标题下的辅助说明（字符串为 14pt muted） |
| `columns` | `Live<1 \| 2> = 1` | `2` 从 640pt 起为响应式两列网格，低于 640pt 为单列 |
| `disabled` | `Live<boolean> = false` | 分组降为 45% 不透明度，无障碍状态 `disabled`，并通过 `ToneFieldsetContext` 禁用嵌套控件（NSH 增补） |
| `accessibleLabel` / `accessibilityLabel` / `"aria-label"` | `string \| null` | 分组读屏名称，覆盖字符串 `legend`（NSH 增补） |
| `viewportWidth` | `number` | 代替 `windowSize().width` 的 640pt 断点窗口宽度（NSH 增补；便于测试与嵌入布局确定性） |
| `class` / `className` | `string` | 根节点额外类名 |
| `testID` | `string` | 前缀；后缀见下 |
| `style` | `Live<ViewStyle>` | 最后合并的根节点额外样式 |
| `children` | `JSX.Element \| JSX.Element[]` | 由主体排布的字段 / 控件 |

### testID 后缀

- `-header`（仅在提供 `legend` 或 `description` 时）含 `-legend`（提供标题时）与 `-description`（提供说明时）；
- `-body` 包裹子级，采用单列或网格布局。

## Look 导出与纯函数

`packages/tone/src/looks/field-group.ts`：

- 类型：`ToneFieldGroupColumns`、`FieldGroupLookOptions`、`FieldGroupLook`。
- 常量：`FIELD_GROUP_SM_BREAKPOINT`、`FIELD_GROUP_GAP`、`FIELD_GROUP_HEADER_GAP`、`FIELD_GROUP_HEADER_PAD_BOTTOM`。
- 函数：`resolveFieldGroupColumns(columns, windowWidth)`、`fieldGroupLook(options)`。
- Look 选项：`columns`、`viewportWidth`、`disabled`、`style`（均为响应式 `Live`）。
- Look 成员：响应式 `columns`（请求值）、`columnCount`（当前宽度下的生效值）、`rootStyle`、`headerStyle`、`legendStyle`、`descriptionStyle`、`bodyStyle`。
- `packages/tone/src/ui/field-group.tsx` 额外导出 `ToneFieldGroup`、`ToneFieldGroupProps`、`ToneFieldGroupContent`，别名 `FieldGroup` / `FieldGroupProps` / `FieldGroupColumns` / `FieldGroupContent` 与默认导出，并重新导出上述常量、函数与类型。

## 验证

- 组件测试 `tests/components/field-group.test.tsx`（4 个 NSH 测试）：基础（常量、`resolveFieldGroupColumns` 在 900 / 640 / 500 / 缺失宽度下的结果、默认样式——根无边框无背景、标题 2pt 间距 / 10pt 底部内边距 / 1pt `tone-border` 底线、标题 15/600 ink 按正文行高、说明 14/400 muted、单列主体——900 / 640 两列网格与 500 回退单列、自定义样式合并、禁用 0.45 不透明度）；带底线标题区与几何（640 宽根、group 角色与名称、标题/说明 token、底线颜色、标题→说明 2pt、说明→标题底 11pt（10 内边距 + 1 边框）、标题→主体 16pt、两列等宽轨道间距 16pt 且宽度之和等于根宽、单列堆叠、裸分组无标题、仅说明时保留底线、JSX 标题与说明、JSX 无默认名称、`viewportWidth={500}` 强制单列、禁用切换降为 45% 且禁用嵌套输入与按钮并返回 `ERR_NSH_TEST_DISABLED`、禁用 `ToneFieldset` 经继承上下文锁定内部分组、列数切换重排）；通过 `setViewport(500)` 与还原验证 640pt 断点窗口响应；深色 token（标题、说明、标题区底线、透明根与 JSX 内容 token）。
- 截图：`docs/screenshots/field-group/light.png`、`dark.png`（800×760）。
- 演示：`gallery/src/demos/field-group.tsx`（两列 "Billing profile" 带底线标题、单列 "Shipping address"、可锁定的 "Archived contact" 分组、列数 `ToneToggleGroup` 2 / 1 与锁定 `ToneSwitch`、实时状态与操作日志；前缀 `demo-fg-`），卡片位于 `gallery/App.tsx`；`gallery/App.test.tsx` 中两条聚焦测试（浅色交互与深色 token）；完整画廊 `docs/screenshots/gallery/{light,dark}.png`（1100×41500）。
- 文档：`docs-site/src/content/api/field-group.{zh,en}.md`。
