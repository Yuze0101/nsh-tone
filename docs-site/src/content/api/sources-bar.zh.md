---
title: 引用来源条
description: ToneSourcesBar —— Tone UI 的引用来源折叠面板，适配到 NSH View、`nsh/base` Button、ToneIcon 与 `signal`：22pt 圆角的 `surface` 面板（1pt `tone-border`），全宽头部行（14×8pt 内边距、12pt 间距、透明、聚焦环、触屏最小高度 44pt）内含 13pt muted `file-text` 图标、14pt/600 tabular 墨色 `Sources (N)` / `来源 (N)` 标题、最多三个 13pt 等宽 muted 域名芯片（`subtle` 底色、6pt 圆角、6×2pt 内边距）以及展开时旋转 180° 的 13pt faint `chevron-down`；展开后由 1pt `tone-border-subtle` 顶分隔线引出 12pt 内边距的换行来源卡片网格（8pt 间距、200pt 基准宽、`radii.lg` 16 圆角、`subtle` 底色、10pt 内边距、悬停 `hover` 底色、聚焦环），每张卡片含单行 `[N] 标题` 与悬停位移的 `arrow-up-right` 图标、等宽 faint 域名和两行截断的 muted 摘要；按下卡片调用 `onSelectSource`，来源列表为空时不渲染任何内容。
order: 137
group: core
---

# 引用来源条

`ToneSourcesBar` 是 Tone 的**引用来源折叠面板**：圆角面板头部显示图标、`Sources (N)` 标题、最多三个来源域名芯片与旋转箭头；展开后以换行卡片网格展示每个来源的 `[N] 标题`、域名与两行摘要，按下卡片把来源对象交给 `onSelectSource`。Tone 使用 React 状态、条件渲染、Tailwind 工具类（`sm:grid-cols-2`、`line-clamp-2`、`sm:` 断点隐藏芯片）与弹簧旋转箭头实现；在 NSH 上，look 层承载所有纯标题 / 域名格式化、文案与令牌样式，`ui/sources-bar.tsx` 组合 `View`、`Text`、`Button`（`nsh/base`）、`ToneIcon` 与 `signal`。

`looks/sources-bar.ts` 导出类型、常量、纯函数与 `sourcesBarLook`；`ui/sources-bar.tsx` 渲染组件并重导出这些常量、函数与类型。两者均从 `nsh-tone`（以及 looks/ui barrel）导出。

## 布局与令牌几何

| 部件 | 取值 |
|---|---|
| 根面板 | `surface` 底色，1pt `tone-border` 边框，`radii.xl`（22）圆角；附加 `style` 最后合并 |
| 头部按钮 | 全宽横向（居中、两端对齐、12pt 间距），14×8pt 内边距，透明底色，聚焦环，触屏设备 `minHeight: 44`（指针设备无）；按下开关主体 |
| 头部左侧组 | 横向（居中、8pt 间距），可增可缩（`minWidth: 0`），依次容纳图标容器、标题与域名芯片 |
| 头部图标 | 13×13pt 不收缩容器（对无障碍隐藏），内含 13pt `tone-text-muted` `file-text` 图标 |
| 标题 | 无衬线 14pt/600/21 `tone-ink` tabular 不收缩 `Sources (N)` / `来源 (N)`（中文前缀与括号计数之间保留空格） |
| 域名芯片 | 最多三个 13pt/19.5 等宽 `tone-text-muted` 芯片，`subtle` 底色，`radii.sm`（6）圆角，6×2pt 内边距，4pt 间距，单行省略，可收缩（`minWidth: 0`）；芯片置于裁剪行中并 `flexShrink: 1` |
| 箭头 | 13×13pt 不收缩容器（对无障碍隐藏），内含 13pt `tone-text-faint` `chevron-down`，展开时绕 `center center` 旋转 `180deg`，收起时 `0deg`，带微动效 `transform` 过渡 |
| 主体 | 仅展开时存在：宽 100%，顶部 1pt `tone-border-subtle` 分隔线 |
| 卡片网格 | 换行横向布局，8pt 间距，12pt 内边距（`minWidth: 0`）；面板足够宽时为两列，较窄时单列占满宽度 |
| 来源卡片按钮 | 纵向按钮（stretch、flex-start、4pt 间距），`radii.lg`（16）圆角，`subtle` 底色（悬停时 `hover` 底色），10pt 内边距，`flexGrow: 1`、`flexShrink: 1`、`flexBasis: 200`、`minWidth: 0`，微动效 `background-color` 过渡，聚焦环 |
| 卡片顶行 | 两端对齐横向（居中、8pt 间距、宽 100%、`minWidth: 0`），左侧标题，右侧 12×12pt 箭头容器 |
| 卡片标题 | 无衬线 14pt/600/21 `tone-ink` tabular `[N] 标题`，单行省略，可增可缩（`minWidth: 0`） |
| 卡片箭头 | 12×12pt 不收缩容器（对无障碍隐藏），内含 12pt `arrow-up-right` 图标：常态 `tone-text-faint`，卡片悬停时变为 `tone-ink` 且 `translate(2px, -2px)`，微动效 `transform` 过渡 |
| 卡片域名 | 等宽 13pt/19.5 `tone-text-faint`，单行省略 |
| 卡片摘要 | 无衬线 14pt/23（`leading-relaxed` 1.625 × 14 取整）`tone-text-muted`，两行截断并省略 |

## 逻辑、文案与行为

- **文案**（`resolveSourcesBarCopy`、`resolveSourcesBarTitle`）：`zh*` → `来源` / `来源 (N)`；其余 `Sources` / `Sources (N)`。`locale` 默认取 NSH `locale()`。
- **卡片标题**（`formatSourcesBarSourceTitle`）：`` `[${source.index}] ${source.title}` ``，序号原样输出（不重新编号，`0`、`12` 等均可）。
- **头部域名**（`sourcesBarDomains`）：按顺序取前三个来源的 `domain`；重复域名保留（不去重），不足三个时只显示实际数量。
- **空列表**（`sourcesBarHasSources`）：`sources` 为空时渲染 `null` —— 无面板、无头部。
- **折叠状态**：非受控；`defaultExpanded` 决定初始状态（默认 `false`）。按下头部切换 `expanded` 并同步无障碍 `expanded` 标志；收起卸载主体，展开以当前 sources 重新挂载。
- **选择**：每张卡片都是 `Button`；按下调用 `onSelectSource(source)` 传入来源对象（可重复按下，选中状态由父级维护）。
- **悬停**：指针进入卡片记录悬停卡片 id，绘制 `hover` 底色并位移 / 变色其箭头；离开时仅当仍是该卡片才清除，因此卡片间移动时底色与箭头平滑转移。同时向 Button 提供 `hoverStyle` 以保持原生悬停一致。
- **布局偏差**：Tone 的 `BookOpen` 图标映射为内置的 `file-text`（NSH 图标子集不含 BookOpen）；域名芯片始终显示（不做 `sm` 断点隐藏，除前三个外无额外溢出裁切）；`sm:grid-cols-2` 网格改为 200pt flex-basis 的换行 flex 行；主体展开为即时挂载 / 卸载而非 `ToneCollapse`，箭头旋转为微动效 CSS `transform` 过渡而非弹簧；`className` / `class` / `testID` / `style` 为 NSH 新增；不适用 `data-slot` 与任意 HTML 属性。

## 无障碍

- 头部是 `Button`（`role="button"`），显式无障碍标签由标题与已显示域名拼成（如 `Sources (4) tonenote.app handbook.tonenote.app api.tonenote.app` / `来源 (2) tonenote.app handbook.tonenote.app`），`expanded` 反映主体状态；带聚焦环。
- 图标与箭头容器对无障碍隐藏（`accessibilityElementsHidden`、`importantForAccessibility="no-hide-descendants"`），因此头部只被朗读一次，不含装饰图标名。
- 每张来源卡片是 `Button`，显式无障碍标签为 `[N] 标题 域名 摘要`（即可见文本的阅读顺序：标题、域名、摘要）。箭头容器对无障碍隐藏。卡片带聚焦环；收起时主体不存在，屏幕阅读器无法触达折叠内容。
- 标题、域名芯片、卡片文本与摘要均为普通文本节点；省略号截断仅为视觉表现。

## API —— `ToneSourcesBar`

| 属性 | 类型 | 说明 |
|---|---|---|
| `sources` | `ReadonlyArray<ToneCitationSource>` | 引用来源；空数组时渲染 `null` |
| `defaultExpanded` | `boolean = false` | 摘要主体初始是否展开（非受控） |
| `onSelectSource` | `(source: ToneCitationSource) => void` | 按下来源卡片时调用 |
| `locale` | `string` | 文案 locale（`zh*` → 中文）；默认 NSH `locale()` |
| `className` / `class` | `string` | 根面板附加 class |
| `testID` | `string` | 根节点 testID；槽位后缀见下表 |
| `style` | `ViewStyle` | 根面板附加样式，最后合并 |

`ToneCitationSource`（与 citation chip 共用）：`{ id: string; index: number; title: string; domain: string; url?: string; excerpt: string; confidence?: number; publishedAt?: string }`。

### testID 后缀

- 根面板：裸 `testID`（无后缀）—— 列表为空时不渲染。
- 头部：`-header`（Button）、`-header-left`、`-header-icon`、`-title`、`-domains`、`-domain-0`、`-domain-1`、`-domain-2`（按实际显示域名，最多三个）、`-chevron`。
- 主体（展开时）：`-body`、`-grid`。
- 每张来源卡片（展开时）：`-card-${id}`（Button）、`-card-${id}-top`、`-card-${id}-title`、`-card-${id}-arrow`、`-card-${id}-domain`、`-card-${id}-excerpt`。

## Look 导出与纯函数

`packages/tone/src/looks/sources-bar.ts`：

- 类型：`ToneCitationSource`、`ToneSourcesBarCopy`、`SourcesBarLookOptions`。
- 常量：`SOURCES_BAR_MAX_DOMAIN_CHIPS = 3`、`SOURCES_BAR_HEADER_PAD_X = 14`、`SOURCES_BAR_HEADER_PAD_Y = 8`、`SOURCES_BAR_HEADER_GAP = 12`、`SOURCES_BAR_LEFT_GAP = 8`、`SOURCES_BAR_DOMAIN_GAP = 4`、`SOURCES_BAR_DOMAIN_PAD_X = 6`、`SOURCES_BAR_DOMAIN_PAD_Y = 2`、`SOURCES_BAR_TOUCH_MIN_HEIGHT = 44`、`SOURCES_BAR_ICON_SIZE = 13`、`SOURCES_BAR_CHEVRON_SIZE = 13`、`SOURCES_BAR_ARROW_SIZE = 12`、`SOURCES_BAR_BODY_PAD = 12`、`SOURCES_BAR_GRID_GAP = 8`、`SOURCES_BAR_CARD_PAD = 10`、`SOURCES_BAR_CARD_GAP = 4`、`SOURCES_BAR_CARD_BASIS = 200`、`SOURCES_BAR_EXCERPT_MAX_LINES = 2`、`SOURCES_BAR_EXCERPT_LINE_RATIO = 1.625`、`SOURCES_BAR_ARROW_HOVER_SHIFT = 2`。
- 纯函数：`resolveSourcesBarCopy`、`resolveSourcesBarTitle`、`formatSourcesBarSourceTitle`、`sourcesBarDomains`、`sourcesBarHasSources`、`sourcesBarLook(options)`（响应式 `rootStyle`、`headerButtonStyle`、`headerButtonFocusVisibleStyle`、`headerLeftStyle`、`bookIconWrapStyle`、`titleStyle`、`domainsStyle`、`domainChipStyle`、`chevronWrapStyle`、`chevronStyle(expanded)`、`chevronTint`、`bookIconTint`、`bodyStyle`、`gridStyle`、`cardButtonStyle(hovered)`、`cardHoverStyle`、`cardFocusVisibleStyle`、`cardTopRowStyle`、`cardTitleStyle`、`arrowWrapStyle`、`arrowStyle(hovered)`、`arrowTint(hovered)`、`cardDomainStyle`、`cardExcerptStyle`、`ink`、`mutedInk`、`faintInk`）。
- `packages/tone/src/ui/sources-bar.tsx` 额外导出 `ToneSourcesBar`、`ToneSourcesBarProps`、`SourcesBar` / `SourcesBarProps` 别名与默认导出，并重导出上述常量、函数与类型。
