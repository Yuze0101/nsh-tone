---
title: List Cell 分组列表项
description: ToneListGroup 与 ToneListCell —— Tone UI 的 iOS Inset Grouped / 设置列表（bucket B：View + Text + base Link）：内嵌 `.tone-card`（或 plain 通栏）分组、13pt muted 标题/脚注与行间细线分隔；40/52/64pt 密度行，可选 32×32 前置图标块、15pt/500 标题 + 13pt/400 muted 描述（截断或换行）、14pt 等宽数字值、自定义右侧插槽与 15pt 箭头；可交互行铺透明绝对定位操作层（View 按钮或安全 href Link），hover/active 填充与焦点环、destructive danger-ink、45% 禁用、RTL 镜像与深浅色 token。
order: 99
group: core
---

# List Cell 分组列表项

`ToneListGroup` 与 `ToneListCell` 是 Tone 的 iOS Inset Grouped / 设置列表容器与行，
在 NSH 上由 **View/Text + 基础 `Link` + ToneIcon** 组合（bucket B）。

**`ToneListGroup`** 以 6pt 垂直节奏堆叠可选标题、条目表面与可选脚注，占满宽度且
`minWidth: 0`。标题为 13pt/500 muted，脚注为 13pt/400 muted；两者水平内缩
14pt，既可传字符串（套用 Text 样式）也可传 JSX（原样渲染在 14pt 内缩包装里）。
条目表面有两种：

- **inset（默认）**：`.tone-card` 表面 —— `tone-bg-card` 底、1pt `tone-border`
  边、16pt 连续圆角、`shadowCard` 阴影并裁剪。
- **plain**：贴边 `tone-bg-surface`，上下各 1pt `tone-border-subtle` 细线，
  无圆角。

作为 children 传入的行之间会插入 1pt `tone-border-subtle` 分隔（仅相邻兄弟之间，
首行前与末行后没有）。

**`ToneListCell`** 是相对定位的横向行，间距 12pt，按密度设置内边距与最小高度：

| 密度 | 最小高度 | 内边距（左右 / 上下） |
|---|---|---|
| `compact` | 40pt | 14pt / 6pt |
| `default` | 52pt | 16pt / 10pt |
| `spacious` | 64pt | 16pt / 14pt |

由左至右（`rtl` 时镜像）：

- **前置图标**：可选 32×32 居中图标块；`iconSurface`（默认 `true`）赋予
  `tone-bg-subtle` 底色与 10pt 圆角，设为 `false` 时透明（用于头像/单选）。
  内容为任意 JSX。
- **正文**：可伸缩列，上下 2pt 内边距。标题 15pt/500 `tone-ink`（destructive 时
  为 `tone-danger-ink`），行高 22.5pt（换行时 snug 20.63pt）；描述在标题下 2pt，
  13pt/400 muted，行高 19.5pt（换行时 relaxed 21.13pt）。未开启 `wrap` 时两者
  单行截断；开启后自由换行。字符串使用样式化 Text，JSX 原样渲染。
- **右侧簇**：不收缩的行，间距 6pt。值（value）为 14pt/400 等宽数字 muted、
  末端对齐，最大宽度 140pt（换行时 180pt），未换行时单行。自定义 `trailing`
  插槽位于其旁（指针可交互的兄弟节点，按钮/开关等控件无需嵌进操作层）。
  15pt `chevron-right` 箭头（1.5 线宽、绝对线宽）在行可交互且无 trailing 时默认
  显示（`showChevron` 可覆盖）；静止为 `tone-text-faint`，操作层悬停时变为
  `tone-text-secondary` 并向末端平移 2pt，`rtl` 下以 `scaleX(-1)` 镜像。

**可交互操作层**：当设置 `onClick` 或 `href` 经安全过滤（与
`sanitizeBreadcrumbHref` 相同：hash/query/相对/根路径以及 `http`/`https`/
`mailto`/`tel`）且未禁用时，行在内容下方铺一层透明绝对定位层，覆盖整行：
`onClick` 用 `role="button"` 的 View，安全 `href` 用 NSH 基础 `Link`
（`openWith="system"`，按下时同时调用 `onClick`）。悬停显示 `tone-bg-hover`、
按下显示 `tone-bg-active`，键盘聚焦显示双层焦点环。除自定义 `trailing` 插槽外，
内容层均对指针透明。禁用时安全 `href` 不渲染操作层；有 `onClick` 时仍渲染一个
禁用的操作层（按下以 `ERR_NSH_TEST_DISABLED` 拒绝）；不安全 href 被丢弃
（若同时有 `onClick` 则渲染按钮）。`destructive` 将标题（以及 ToneIcon 调用方
的前置图标）着为 `tone-danger-ink`；`disabled` 将整行淡化到 45% 不透明度并标记
禁用。

```tsx
import { signal } from "nsh";
import { ToneIcon, ToneListCell, ToneListGroup, toneColor } from "nsh-tone";

function Settings() {
  const deletes = signal(0);
  return (
    <ToneListGroup title="Account" footer="Changes sync instantly">
      <ToneListCell
        title="Profile"
        description="Name, photo and preferences"
        value="Ada"
        leadingIcon={<ToneIcon name="settings" size={16} tint={toneColor("tone-ink-secondary")} />}
        onClick={() => openProfile()}
      />
      <ToneListCell
        title="Notifications"
        trailing={<ToneButton label="Edit" size="xs" variant="secondary" onPress={edit} />}
        onClick={() => openNotifications()}
      />
      <ToneListCell
        title="Delete account"
        destructive
        onClick={() => deletes.update((n) => n + 1)}
      />
    </ToneListGroup>
  );
}
```

## API — ToneListGroup

`ToneListGroup`（别名 `ListGroup`，类型 `ListGroupProps`）：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | `string \| JSX.Element` | — | 条目上方标题（字符串为 13pt/500 muted） |
| `footer` | `string \| JSX.Element` | — | 条目下方脚注（字符串为 13pt/400 muted） |
| `variant` | `"inset" \| "plain"` | `"inset"` | 圆角卡片表面或贴边通栏 |
| `rtl` | `boolean` | `false` | 从右到左布局方向（NSH 新增） |
| `children` | `JSX.Element` | — | 行内容；相邻节点间自动插入 1pt 分隔线 |
| `accessibilityLabel` | `string \| null` | 字符串 title | 分组地标无障碍名称（NSH 新增） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到根堆叠样式 |
| `class` / `className` | `string` | — | 根附加类 |
| `testID` | `string` | — | 根 testID；后缀 `-title`、`-items`、`-footer`、`-divider-${index}` |

## API — ToneListCell

`ToneListCell`（模块默认导出；别名 `ListCell`，类型 `ListCellProps`）：

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `title` | `string \| JSX.Element` | 必填 | 主标题（字符串：15pt/500 ink，未换行时截断） |
| `description` | `string \| JSX.Element \| null` | — | 支持文案（字符串：13pt/400 muted）；空值/缺省隐藏 |
| `value` | `string \| number \| JSX.Element` | — | 右侧值（字符串/数字：14pt 等宽数字 muted、末端对齐、限宽） |
| `leadingIcon` | `JSX.Element` | — | 32×32 图标块中的前置图标/内容 |
| `iconSurface` | `boolean` | `true` | 前置图标块启用 subtle 底色 + 10pt 圆角 |
| `trailing` | `JSX.Element` | — | 指针可交互的自定义右侧兄弟插槽 |
| `wrap` | `boolean` | `false` | 标题/描述多行换行，并放宽值最大宽度 |
| `density` | `"compact" \| "default" \| "spacious"` | `"default"` | 行高/内边距预设（未知值回退 default） |
| `showChevron` | `boolean` | 可交互且无 trailing | 箭头显示覆盖 |
| `destructive` | `boolean` | `false` | 标题使用 danger-ink |
| `disabled` | `boolean` | `false` | 45% 不透明度并禁用操作 |
| `href` | `string` | — | 目标地址；安全 URL 渲染基础 `Link` 操作层 |
| `onClick` | `() => void` | — | 行操作回调（按钮层，或与 Link 同时触发） |
| `haptic` | `boolean` | `true` | 为兼容保留；NSH 无触觉引擎（无操作） |
| `rtl` | `boolean` | `false` | 从右到左布局并镜像箭头（NSH 新增） |
| `accessibilityLabel` | `string \| null` | 字符串 title | 操作层无障碍名称覆盖（NSH 新增） |
| `style` | `ViewStyle \| (() => ViewStyle)` | — | 合并到行样式 |
| `class` / `className` | `string` | — | 根附加类 |
| `testID` | `string` | — | 根 testID；后缀 `-action`、`-leading`、`-body`、`-title`、`-description`、`-trailing-wrap`、`-value`、`-trailing`、`-chevron` |

## Look 导出（`looks/list-cell.ts`）

- 类型：`ToneListCellDensity = "compact" | "default" | "spacious"`、
  `ToneListGroupVariant = "inset" | "plain"`、`ListCellDensityMetrics {
  minHeight, paddingHorizontal, paddingVertical }`、
  `ListGroupLookOptions { variant?, rtl?, style? }`、
  `ListCellLookOptions { density?, interactive?, disabled?, destructive?,
  wrap?, iconSurface?, rtl?, style? }`。
- 常量：`LIST_CELL_DENSITIES`（compact 40/14/6、default 52/16/10、
  spacious 64/16/14）。
- 纯函数：
  - `resolveListCellDensity(density?)` —— 已知密度，否则 `"default"`；
  - `listCellDensityMetrics(density?)` —— 返回解析后密度的度量；
  - `resolveListCellInteractive(disabled, hasAction)` ——
    `!disabled && hasAction`；
  - `shouldShowListCellChevron(showChevron, interactive, hasTrailing)` ——
    显式值优先，否则 `interactive && !hasTrailing`。
- `listGroupLook(options)` 返回：`variant`、`rtl`、`rootStyle`（全宽列、
  6pt 间距、按 `rtl` 设 `direction`、合并 `style`）、`titleStyle`（14pt 内缩、
  13/500、行高 19.5、muted）、`titleWrapStyle`、`footerStyle`（14pt 内缩、
  13/400、行高 19.5、muted）、`footerWrapStyle`、`itemsStyle`（inset 卡片
  token 或 plain 上下细线）、`dividerStyle`（1pt `tone-border-subtle`）。
- `listCellLook(options)` 返回：`density`、`metrics`、`rootStyle`（相对行、
  12pt 间距、密度内边距/最小高、`direction`、禁用 45% 不透明度、透明度过渡、
  合并 `style`）、`actionStyle`（绝对 inset 0、zIndex 0、背景色过渡）、
  `actionHoverStyle`、`actionActiveStyle`、`actionFocusVisibleStyle`、
  `leadingStyle`（32×32 图标块、zIndex 10、`pointerEvents: "none"`、可选
  subtle 底 + 10pt 圆角）、`bodyStyle`（flex 1 列、上下 2pt 内边距、
  zIndex 10、`pointerEvents: "none"`）、`titleStyle`（15/500 ink 或
  danger-ink、行高 22.5 或 snug 20.63、未换行单行）、`titleWrapStyle`、
  `descriptionStyle`（13/400 muted、marginTop 2、行高 19.5 或 relaxed
  21.13）、`descriptionWrapStyle`、`valueStyle`（14/400 行高 21 等宽数字
  muted、maxWidth 140/180、末端对齐、`pointerEvents: "none"`）、
  `valueWrapStyle`、`trailingGroupStyle`（行、6pt 间距、zIndex 10、
  `pointerEvents: "box-none"`）、`trailingSlotStyle`（`pointerEvents:
  "auto"`）、`chevronTint(hovered)`、`chevronStyle(hovered)`（悬停 2pt 位移
  用 `transform`；RTL 为 `scaleX(-1)` + 位移）。

## 行为与无障碍

- **分组**：根为 `role="group"`，`accessibilityLabel` 默认取非空字符串
  标题。标题/脚注字符串渲染为 Text；JSX 渲染在带内缩的 View 中。分隔线是独立
  1pt View 并标记 `accessibilityElementsHidden`，插在非空子节点之间。
- **操作层**：`onClick` 渲染 `<View role="button" disabled={disabled}
  onPress>`；安全 `href`（且未禁用）渲染带 `openWith="system"` 与
  `onPress={handleActivate}` 的基础 `Link`。按钮原生支持 Return/Space，Link
  暴露 link 角色。无障碍名称取非空 `accessibilityLabel` 或非空字符串标题；
  描述取非空字符串 description。JSX 标题/描述不会自动生成名称/描述，请提供
  `accessibilityLabel`。
- **右侧插槽隔离**：操作层位于 zIndex 0；前置图标/正文/值/箭头位于 zIndex 10
  且关闭指针事件，自定义 trailing 插槽位于 zIndex 10 且指针事件 auto。因此
  trailing 里的 ToneButton 收到自己的点击而不会触发行操作。
- **悬停**：操作层的 `onMouseEnter`/`onMouseLeave` 同时驱动箭头悬停着色（faint
  → secondary）与 ±2pt 位移。按下显示 `tone-bg-active`，键盘聚焦显示双层焦点环。
- **RTL**：`rtl` 会在分组与行根上设置 `direction: "rtl"`（请同时传给两者，
  组件间不会自动继承）并镜像箭头；行子项按从右到左排列（前置图标在右、
  右侧簇在左）。
- **深浅色**：inset 卡片 `#ffffffff` → `#171719ff`，边框 `#e8e8ebff` →
  `#262629ff`，卡片阴影 2 层 → 1 层；plain/分隔细线 `#e8e8ebff` /
  `#09090b0e` → `#ffffff0f`；标题 `#09090bff` → `#fafafaff`；muted
  标签/描述/值 `#505056ff` → `#b4b4baff`；destructive `#bf2328ff` →
  `#ff9592ff`；前置图标块 `#fafafaff` → `#121213ff`；操作层悬停
  `#09090b0a` → `#ffffff11`。

## 实测（900×1400 视口、380pt 列宽、linux 指针平台）

- inset 分组：根 380×503 x=20,y=51；标题 380×19；条目 380×452 y=76
  （`.tone-card` 16pt 圆角、1pt 边框、2 层阴影）；分隔线 378×1 x=21（位于 1pt
  边框内）；脚注 380×20 y=534。分组标题 13/500 行高 19.5 `#505056ff`；
  脚注 13/400 行高 19.5 `#505056ff`。
- 带描述与值的 default 行：378×68 x=21,y=77；操作层同尺寸；32×32 前置图标块
  x=37,y=95（`#fafafaff`、10pt 圆角）；标题 245×23 x=81,y=89（15/500、行高
  22.5、`#09090bff`）；描述 245×19 y=114（13/400、行高 19.5、`#505056ff`）；
  值 24×21 x=338,y=101（14/400、行高 21、`#505056ff`）；箭头 15×15
  x=368,y=104。操作按钮 label/name "Profile"、描述 "Name, photo and
  preferences"。
- trailing 行：378×68 y=146，内含 xs secondary "Edit" 按钮 55×28 x=328,y=166，
  默认无箭头。不可交互的 "Plan" 行 378×52，无操作层也无箭头。安全 href 行渲染
  link 操作层，名称 "Help center"、描述 "Opens the docs"；不安全
  `javascript:` href 不渲染操作层也不显示箭头。
- destructive 标题 `#bf2328ff`；禁用行不透明度 0.45，操作层禁用（按下
  `ERR_NSH_TEST_DISABLED`，无日志）。
- plain 分组：条目底色 `#ffffffff`，边框宽 `[1, 0, 1, 0]`，上下为
  `#09090b0e`，无圆角。compact 行 380×40 y=594；带描述/图标的 spacious 行
  380×76 y=635（内容超过 64pt 最小高）；`iconSurface=false` 图标块 32×32 无底色，
  x=352（RTL 前置图标在右），标题 232×23 x=108，值 39×21 x=57；换行行
  380×193，标题高 > 40pt、描述高 > 30pt。
- 悬停：操作层静止透明，`hover` 后 `#09090b0a`，移出清除。深色悬停
  `#ffffff11`。自定义 JSX 标题/描述/值原样渲染；`iconSurface={false}` 的头像行
  无底色，`showChevron={false}` 时不显示箭头。

## 与 Tone 的差异

- **无触觉**：`haptic` 接受（默认 `true`）但 NSH 无触觉引擎，行激活不触发反馈。
- **操作层**：Tone 渲染 HTML `<button>`/`<a>` 并用
  `aria-labelledby`/`aria-describedby`；NSH 用铺满的绝对定位
  `View role="button"` 或基础 `Link`，通过
  `accessibilityLabel`/`accessibilityDescription` 直接承载字符串标题/描述的
  名称与描述。无 `forwardRef`、DOM 其余属性透传、`data-slot`、`data-density`、
  `data-tone-list-cell` 或 `type="button"`；NSH 新增 `style`、`rtl`、
  `accessibilityLabel`、`testID` 与响应式（`Live`）密度/标志。
- **箭头悬停**：Tailwind 的 `group-has-[>[data-slot=list-cell-action]:hover]`
  改为由操作层 mouse enter/leave 驱动的 hovered 信号；2pt 位移用 `transform`
  字符串（避免不支持的 `translateX` 样式），RTL 用 `scaleX(-1)` 镜像。焦点使用
  库内 `focusRing()` 而非 Tone outline。
- **前置图标着色**：Tone 给前置包装层设颜色并让 SVG `currentColor` 继承
  （secondary / danger-ink）。NSH 自定义 JSX 不继承包装层颜色；请把 tint 直接
  传给 `ToneIcon` 或自绘字形；图标块底色/圆角仍自动。
- **RTL**：Tone 使用逻辑 `text-start`/`text-end` 与来自环境 `dir` 的组合 RTL
  选择器；NSH 在分组与行上暴露显式 `rtl` prop（需同时设置），用
  `direction: "rtl"` 与镜像箭头布局。
- **换行与 JSX**：标题/描述字符串使用 NSH `numberOfLines` 截断与显式行高
  （22.5/19.5、snug 20.63、relaxed 21.13）；JSX 标题/描述/值原样渲染
  （换行与限宽只作用于字符串路径或外层包装）。分组标题/脚注 JSX 渲染在 14pt
  内缩 View 中。
- **分隔线**：以显式 1pt View 渲染在子节点之间而非 Tailwind `divide-y`，便于检查
  且对无障碍隐藏。
