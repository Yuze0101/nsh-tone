---
name: nsh-tone
description: '用 NSH Tone 组件库（nsh-tone，Native Shell / NSH，TSX）在 Tone UI 设计体系下构建、修改、对齐、审计或评审 NSH 界面。适用于项目依赖 nsh-tone、出现 ToneApp / ToneButton / ToneCard / ToneThemeController / nsh-tone 导入，或用户要求「Tone 风格 / 对齐 Tone / 走查 / 审计 UI」的场景。覆盖 11 条设计原则、171 个已交付组件、主题 token 与轴开关、配方、starter 应用与 24 条审计规则 CLI。'
---

# NSH Tone — Tone UI v1.3 的 Native Shell 原生重建

NSH Tone（`nsh-tone`，MIT）是 Tone UI v1.3 面向 Native Shell（NSH）的原生重建。
一条主题管线（`theme/tone.theme.json`）、响应式 look 对象（`tone-*` token、
`toneFinishes()`、`toneTransitionStyle()`）与 `nsh/base` 原语组合成 Tone 设计体系，
覆盖 NSH 全部目标：iOS / Android / macOS / Windows / Linux / Web / GPUI / TUI。
本 skill **自包含**：同目录下的离线 CLI `scripts/tone.mjs` 内置原则、组件 API、
token 值、配方与审计规则，不依赖仓库检出。

> 规则：数据查询走离线 CLI；reference 页面只按需打开你要的那一节。不要把大文件
> 整体塞进上下文（`references/components.md` 约 534 KB / 171 个组件——用
> `node scripts/tone.mjs api <id>` 一次查一个，或用 grep 定位标题）。

## 0. 11 条设计原则（P0 冲突时一票否决）

「简约不简单，克制不放肆」。

| ID | 原则 | 一句话规则 |
|---|---|---|
| P0-01 | 奥卡姆剃刀 / Occam's Razor | 用最简单的方式完整解决用户任务；删除没有职责的选项与层。 |
| P0-02 | 关注点分离 / Separation of Concerns | token → look → `nsh/base` 行为 → 应用代码；每层各司其职、不越层。 |
| P0-03 | 渐进披露 / Progressive Disclosure | 先呈现常用路径；高级控件按需出现，绝不一次全部摊开。 |
| P0-04 | 留白胜装饰 / Whitespace over Decoration | 用间距与对齐建立层级；阴影、边框与颜色只用于表达含义。 |
| P0-05 | 90/9/1 单一焦点 / Single Focus | 90% 中性画布、9% 次级结构、1% 强调色——每个视图只有一个主操作。 |
| P0-06 | 直觉优先 / Intuition First | 控件外观与行为贴近平台熟悉形态；图标用 `ToneIcon` 并带 `accessibilityLabel`。 |
| P0-07 | 清晰文案 / Clear Copy | 标签说明结果，错误告知如何修复；`<动词> <对象>`，禁用 `Acme`/`Lorem`/空泛副标题。 |
| P1-08 | 习惯一致 / Consistent Habits | 相同控件含义一致；`Delete`（不可逆）与 `Remove`（解除关联）区分；外沿 `⌘K`、`Esc`。 |
| P1-09 | 即时反馈 / Immediate Feedback | 按压 90ms 内响应（按入缩放/墨色）；长任务显示进度或忙碌态。 |
| P1-10 | 可容错 / Forgiving | 尽量提供撤销；破坏性操作需确认（`ToneDialog role="alertdialog"`）；出错保留输入。 |
| P1-11 | 默认可访问 / Accessible by Default | 角色、名称、44pt 触控目标、WCAG AA 对比度、减弱动效与键盘路径默认内置。 |

完整双语文本：`references/principles.md`，或 `node scripts/tone.mjs principles [query]`。

## 1. 分流 — 选一条路径

| 路径 | 适用 | 做法 |
|---|---|---|
| **A · 用组件** | 用现有 `nsh-tone` 组件拼界面 | 先 `api <id>` 查准确 props → 用 `Tone*` 组合；不要逐个屏幕重写样式；复用变体与尺寸 |
| **B · 新页面 / 应用** | 新建 NSH 窗口、表单、设置页、对话框流程或 toast 流程 | `scaffold <kind> --out App.tsx`（或 `recipe <name>`）→ `audit --strict` → `nsh check` && `nsh test` → 截图 |
| **C · 审计 / 对齐存量代码** | 检查或修复项目里 TSX 的 Tone 对齐度 | `audit <paths>` → 修 MUST 规则（TONE-001..024）→ 复跑直到 0 MUST（`--strict` 含 SHOULD） |

NSH 应用四行起步（安装见第 2 节）：

```tsx
import { mount, signal, Text, View } from "nsh";
import { ToneApp, ToneButton, ToneCard } from "nsh-tone";

function App() {
  const saved = signal("Ready");
  return (
    <ToneApp>
      <View style={{ flex: 1, padding: 24, gap: 16 }}>
        <Text style={{ fontSize: 20, fontWeight: 600 }}>概览</Text>
        <ToneCard title="进行中的项目" description="本周">
          <Text style={{ fontSize: 25, fontWeight: 600 }}>12</Text>
        </ToneCard>
        <ToneButton label="保存更改" onPress={() => saved.set("刚刚已保存")} />
      </View>
    </ToneApp>
  );
}

mount(App);
```

## 2. 在 NSH 应用中安装

组件库本体是 `packages/tone/` 的 TSX nshm（清单 `nsh.json`，exports 含
`nsh-tone`、`nsh-tone/icons`、`nsh-tone/charts`、`nsh-tone/genui`、
`nsh-tone/behaviors`、`nsh-tone/fonts*`，保留空模块 `nsh-tone/blocks`）。

```sh
# 在仓库内：脚手架 + 配置一个新应用（写 nsh.json 的 theme/tailwind/dependency）
node scripts/tone.mjs init my-app --name "My App"

# 已有应用手动接入：
#   "theme": "../packages/tone/theme/tone.theme.json"
#   "tailwind": 合并 packages/tone/theme/tailwind.json
#   "dependencies": { "nsh-tone": { "path": "../packages/tone" } }
nsh add --path packages/tone        # 已有应用中添加本地 nshm 依赖
nsh check && nsh test
```

- `nsh.json` 的 `"theme"` 指向 `packages/tone/theme/tone.theme.json`，`"tailwind"`
  合并 `packages/tone/theme/tailwind.json`（radius / fontSize / fontWeight /
  fontFamily / tracking / leading / ease / blur / breakpoints / container）。
- 拉丁字体随库加载；CJK 字体按子路径 feature 选用：
  `import "nsh-tone/fonts/misans"`（或 `harmony`、`oppo`、`system`）。
- `ToneApp` 是根表面（铺满 `tone-bg`、设默认无衬线字体、包一层 `ToneThemeScope`），
  每个屏幕都应包在 `ToneApp` 里。
- 深浅色为全局：`setColorScheme("light" | "dark")`（来自 `nsh`）或跟随系统。
- 主题轴全局切换用 `ToneThemeController`（`setCanvas`、`setAccent`、`setDensity`、
  `setFontSize`、`setRadius`、`setFontWeight`、`setMotion`、`reset`、`set({...})`）；
  局部子树覆盖用 `<ToneThemeScope density fontSize radius fontWeight motion>`。

## 3. CLI 与 URL 地图

离线 CLI（相对本 skill 目录）：

```sh
node scripts/tone.mjs start                     # L0 路由：原则 + 路径 + 计数
node scripts/tone.mjs audit <paths...>          # 24 条静态规则 TONE-001..024（默认当前目录）
node scripts/tone.mjs audit --strict --json     # SHOULD 也失败；机器可读
node scripts/tone.mjs audit --list-rules        # 规则 ID、级别、双语标题与修法
node scripts/tone.mjs principles [query]        # 11 条原则（中英）（--json）
node scripts/tone.mjs tokens --slice <q>        # 362 个 token 的 light/dark 值
node scripts/tone.mjs tokens --family color     # color | typography | motion | elevation | glass | layout
node scripts/tone.mjs api <id> [--lang zh]      # 元数据、用法片段、props 表（--json）
node scripts/tone.mjs api --list                # 171 个已交付条目
node scripts/tone.mjs recipe [name]             # form | dialog | toast | settings | empty
node scripts/tone.mjs scaffold <kind> [--out f] # page | form | settings | dialog | toast
```

退出码：`0` 成功；`1` 用法错误或审计违规（默认仅 MUST，`--strict` 含 SHOULD）。

线上文档（`https://yuze0101.github.io/nsh-tone`，每页另有 `<url>.md`）：

| 需要 | URL |
|---|---|
| AI 索引 | `/llms.txt`（英文）、`/zh/llms.txt`（中文）、`/llms-full.txt` |
| 单个组件（完整页：props、无障碍、look） | `/components/<id>.md` 或 `/zh/components/<id>.md` |
| 指南（安装、子路径） | `/guide.md`、`/zh/guide.md` |
| GenUI 引擎（catalog、渲染器、渠道、A2UI/AG-UI/OpenUI） | `/genui.md`、`/zh/genui.md` |
| Tokens 页 | `/tokens` |
| Playground（浏览器内编译 TSX） | `/playground` |

## 4. 本 skill 的 references

| 文件 | 内容 | 何时加载 |
|---|---|---|
| `references/principles.md` | 11 条原则双语 + 强制说明 | 做布局/交互取舍或解释决策时 |
| `references/components.md` | 171 个组件：导出、描述、用法片段、props 表（英文） | 需要完整 props 表或多个组件时 |
| `references/components.zh.md` | 同上（中文） | 中文文档/文案 |
| `references/tokens.md` | token 家族、关键颜色 token 的 light/dark 值、表别名、主题开关 | 选颜色/尺寸/阴影/动效值或轴开关时 |
| `references/recipes.md` | 5 个配方 + 5 个 starter 应用（审计零违规 TSX） | 搭表单、对话框、toast、设置或空状态时 |
| `references/audit.md` | 24 条规则 TONE-001..024：级别、双语说明与修法 | 修复 `audit` 结果或评审 TSX 时 |
| `data/components.json`、`data/tokens.json` | CLI 背后的原始数据 | 程序化查询（优先用 CLI） |

## 5. 组件家族（171 个已交付条目）

- **核心（40）** — 布局与外壳：`ToneButton`、`ToneButtonGroup`、`ToneBadge`、
  `ToneCard`、`ToneSeparator`、`ToneKbd`、`ToneLabel`、`ToneCopyButton`、
  `ToneStatefulButton`、`ToneToggle`、`ToneToggleGroup`、`ToneToolbar`、
  `ToneAspectRatio`、`ToneScrollArea`、`ToneSplitButton`、`ToneInlineEdit`、
  `ToneRating`、`ToneCarousel`、`ToneAudioPlayer`、`ToneMark`、
  `ToneHoverHighlight`、`ToneMorphCard`、`ToneMotionRoot`、`TonePresence`、
  `ToneSoundProvider`、`ToneDensityToggle`、`ToneFontSizeControl`、
  `ToneImageCompare`、`ToneGlass`、`ToneGlassPill`、`ToneProgressiveBlur`、
  `ToneScrollHeader`、`ToneFluidTray`、`ToneDynamicPill`、`ToneSelectionToolbar`、
  `ToneTransitionPanel`、`TonePageTransition`、`ToneAnimatedList`、
  `ToneSpatialStage`、`ToneSlideToConfirm`。另有 `ToneApp`、`ToneThemeScope`、
  `ToneThemeController`、`applyToneTheme`、`toneColor`、`toneFinishes`、
  `toneTransitionStyle`、`ToneIcon` + 24 个具名图标从 `nsh-tone` 导出。
- **表单与输入（35）** — `ToneInput`、`ToneInputGroup`、`ToneTextarea`、
  `ToneNumberField`、`ToneCheckbox`、`ToneCheckboxGroup`、`ToneRadioGroup`、
  `ToneSwitch`、`ToneSlider`、`ToneArcSlider`、`TonePresetTile`、`ToneSelect`、
  `ToneCombobox`、`ToneOtpInput`、`ToneTagInput`、`ToneCalendar`、
  `ToneDatePicker`、`ToneDateRangePicker`、`ToneFileDropzone`、`ToneForm`、
  `ToneField`、`ToneFieldGroup`、`ToneFilterBar`、`ToneTimePicker`、
  `ToneDateTimePicker`、`ToneTreeSelect`、`ToneCascader`、`ToneMentionInput`、
  `ToneColorPicker`、`ToneRichTextEditor`、`ToneSignaturePad`、`ToneTransfer`、
  `ToneWheelPicker`、`ToneMobileSearchBar`、`ToneNumberKeyboard`。
- **浮层（14）** — `ToneDialog`、`ToneConfirmDialog`、`ToneSheet`、`ToneDrawer`、
  `TonePopover`、`ToneTooltip`、`ToneHoverCard`、`ToneDropdownMenu`、
  `ToneContextMenu`、`ToneCommandDialog`、`ToneShortcutSheet`、`ToneLightbox`、
  `ToneTour`、`ToneActionSheet`。
- **导航（28）** — `ToneTabs`、`ToneSegmentedControl`、`ToneNavigationMenu`、
  `ToneLocaleSwitcher`、`ToneFloatingBar`、`ToneMenubar`、`ToneBreadcrumb`、
  `TonePagination`、`ToneAccordion`、`ToneCollapsible`、`ToneStepper`、
  `ToneTreeView`、`ToneSidebarNav`、`ToneSplitPane`、`ToneAppShell`、
  `TonePageHeader`、`ToneSettingsSection`、`ToneToc`、`ToneMobileHeader`、
  `ToneBottomTabBar`、`ToneFloatingDock`、`ToneSwipeRow`、`TonePullRefresh`、
  `ToneDesktopTitlebar`、`ToneMobileNavStack`、`ToneIndexBar`、`ToneListCell`、
  `ToneStickyActionBar`。
- **数据与反馈（35）** — `ToneAlert`、`ToneBanner`、`ToneToaster`（`toast`、
  `updateToast`、`dismissToast`）、`ToneProgress`、`ToneMeter`、`ToneSpinner`、
  `ToneSkeleton`、`ToneEmptyState`、`ToneStatusView`、`ToneProgressRing`、
  `ToneCallout`、`ToneAvatar`、`ToneTable`、`ToneDataTable`、
  `ToneVirtualDataGrid`、`ToneDescriptions`、`ToneKpiCard`、`ToneRollingNumber`、
  `ToneTimeline`、`ToneCodeBlock`、`ToneQrCode`、`ToneProse`，以及 13 个图表
  （`ToneLineAreaChart`、`ToneBarChart`、`ToneDonutChart`、`ToneSparkline`、
  `ToneHeatmapGrid`、`ToneBreakdownBar`、`ToneComboChart`、
  `ToneMatrixHeatmap`、`ToneFunnelChart`、`ToneRadialGauge`、`ToneChartCard`、
  `ToneChartSyncProvider`、`ToneInfiniteScroll`；图表同时从 `nsh-tone/charts` 导出）。
- **AI / 流式块（19）** — `TonePromptComposer`、`ToneChatMessage`、
  `ToneStreamMarkdown`、`ToneReasoningPanel`、`ToneToolTrace`、
  `ToneInlineReview`、`ToneApprovalCard`、`ToneDiffViewer`、`ToneAgentTree`、
  `ToneTokenMeter`、`ToneSourcesBar`、`ToneAgentPlanCard`、`ToneModelSwitcher`、
  `ToneArtifactCanvas`、`ToneChatThread`、`ToneToolCallCard`、`ToneContextTray`、
  `ToneAgentGraph`、`ToneThinkingShimmer`。
- **GenUI**（`nsh-tone/genui`）：spec 运行时、零 Zod 的 59 组件 catalog、
  NSH 渲染器/注册表、8 个渠道编译器、A2UI / AG-UI / OpenUI 适配器。
- **Behaviors**（`nsh-tone/behaviors`）：`createApprovalGate`、`createGridFocus`、
  `createReorder`、`createFocusRecovery`。

组件 id 与 props 各不相同；**写 JSX 前一定用**
`node scripts/tone.mjs api <id>` 确认 props。`api --list` 给出 `id (Export)` 对照。

## 6. 应用代码里的样式红线（审计强制）

24 条静态规则（`audit`）就是不可协商的底线。应用作者最常撞上的：

- **禁颜色字面量**：禁 hex/rgb/hsl/命名色与 Tailwind 默认调色板类
  （`bg-zinc-100` → 用 `tone-` + `bg-` + `subtle` 类或 `token("…")`；
  `TONE-011`、`TONE-015`）。内置别名同样可用（`bg-background`、`text-foreground`、
  `bg-card`、`bg-primary`、`border-border`、`ring-ring`）。
- **禁 DOM 原语**：不写 `<div>`、`<span>`、`<button>`、`<input>`；用 `nsh` 的
  `View`/`Text` 与 `nsh/base` 组件（`TONE-014`）。
- **禁 `transition-all`**：只过渡明确属性或用 `toneTransitionStyle()`
  （`TONE-001`）；用 `animate-spin/pulse/ping/bounce` 时遵守 `reduceMotion()`
  （`TONE-018`），禁裸 `animationName`（`TONE-017`）。
- **字重只用 400/500/600**：禁 `font-bold`/700+（`TONE-003`）；字号下限 12pt
  （`TONE-009`）；禁字面量 `fontFamily`（`TONE-006`）。
- **阴影来自 finishes**：禁 `shadow-*` 工具类与裸 `boxShadow` 字符串
  （`TONE-004`），用 `toneFinishes().elevation` 或浮层 look。
- **玻璃只经 finishes**：禁 `backdrop-blur-*` 与内联 `backdropFilter`
  （`TONE-007`、`TONE-023`）；solid-first：卡片、栏、对话框、浮层与 toast 用实色纸面；
  只有媒体/浮动 chrome 才按需用玻璃（`toneGlassStyle`、`glassSurfaceLook`）。
- **极性**：`ink-on-primary`/`bevel-primary` 不得配彩色实面
  （`accent`/`danger`/`success`/`warning`/`info`/`ai`）；彩色面用 `ink-on-<tone>`
  + `bevel-solid`（`TONE-012`）。
- **禁卡片嵌套卡片**：`ToneCard` 内不得再放 `ToneCard`（`TONE-020`），改用 `View`
  / `ToneSeparator`。
- **禁原生弹窗**：不写 `alert()`/`confirm()`/`prompt()`（`TONE-019`），用
  `ToneDialog role="alertdialog"` / `ToneConfirmDialog` 与 `toast()`。
- **禁 fixed 定位**（`TONE-021`）：用 NSH `Overlay`/`Dialog`/`Popover` 或
  `ToneDialog`/`ToneSheet`。
- **焦点环可见**（`TONE-016`）；禁用 = 0.45 不透明度、隐藏 = 0，不出现 0–45%
  的部分透明（`TONE-022`）；不以 emoji 充当图标（`TONE-013`）——用 `ToneIcon`；
  禁任意值工具类（`TONE-005`）与 `[prop:value]`/`!important`（`TONE-008`）；
  禁 `eval`/`innerHTML`（`TONE-010`）；库代码（`packages/tone/src`）保持平台无关，
  不导入 `nsh/desktop|mobile|web`（`TONE-024`）。

完整规则：`references/audit.md` 或 `node scripts/tone.mjs audit --list-rules`。

## 7. 主题 token 速查

362 个 Tone token 都有 light/dark 值（表格见 `references/tokens.md`；任意值用
`tokens --slice` 查）：

- 表面：`tone-bg`，以及 `tone-` + `bg-` + `card` / `popover` / `surface` /
  `subtle` / `recessed`；状态层 `tone-` + `bg-` + `hover` / `selected` / `active` /
  `muted` / `disabled`；中性填充 `tone-secondary`（悬停 `tone-secondary-hover`）。
  类名 = `bg-` + token 名（如 `bg-` + `card` 类），look 中用
  `toneColor("…")`（完整名以 `references/tokens.md` 为准）。
- 文本：`tone-ink`，以及 `tone-` + `ink-` + `secondary` / `muted` / `faint` /
  `disabled`；实面上的墨色 `tone-` + `ink-` + `on-primary` / `on-accent` /
  `on-danger` / `on-success` / `on-warning` / `on-info` / `on-ai` / `on-secondary`。
- 线与控件：`tone-border`、`tone-border-strong`、`tone-border-subtle`、
  `tone-border-control`、`tone-ring`、`tone-scrim`。
- 品牌与状态：`tone-primary`（+ `hover`/`active`）、`tone-accent`、
  `tone-accent-solid`、`tone-accent-ink`、`tone-danger-solid`/`-ink`、
  `tone-success-ink`、`tone-warning-ink`、`tone-info-ink`、`tone-ai-ink`。
- 字号阶梯：`tone-text-2xs` 12 … `tone-text-base` 15、`tone-text-lg` 17、
  `tone-text-xl` 19、`tone-text-2xl` 25、`tone-text-3xl` 31（NSH 上 pt = px）。
- 动效：`TONE_DURATIONS`（pressIn 90、micro 110、control 160、pressOut 230…）、
  `toneTransitionStyle(...)`、`toneFinishes()`、`useToneMotion()`。
- 控件与布局：`tone-control-h-*`（32/36/42）、`tone-radius-*`（6/10/16/22/pill）、
  `tone-space-*`（2/4/6/8/12/16/20/24/32/40/48/64）、`tone-gap-field` 12、
  `tone-card-p` 20。

## 8. 验证与诚实

- 构建完成后：`node scripts/tone.mjs audit <app>`（0 MUST；`--strict` 含 SHOULD），
  以及应用内 `nsh check` + `nsh test`。
- 在库仓库内另有：`node scripts/tone.mjs init` 创建/更新应用；`tests/` 是 NSH 测试
  应用与截图夹具；真实目标截图在 `docs/screenshots/`。
- 如实报告验证范围：如果没能运行应用或截图，就写「未验证实际视觉」，不要声称已验证。
- 不要编造组件 props 或 token 名：用 CLI 查。
- 范围：Tone 文档站的 `patterns` 与 `editorial-blocks` 不在本库范围内；交付面就是
  上面的 171 个已文档化条目。

## 9. 可直接复制的配方

`node scripts/tone.mjs recipe form|dialog|toast|settings|empty` 输出审计零违规 TSX；
`references/recipes.md` 含全部 5 个配方与 5 个 starter 应用（`page`、`form`、
`settings`、`dialog`、`toast`）。示例 — 破坏性操作确认：

```tsx
import { signal } from "nsh";
import { ToneButton, ToneDialog } from "nsh-tone";

const open = signal(false);

export function DeleteNoteButton(props: { onDelete: () => void }) {
  return (
    <>
      <ToneButton variant="destructive" label="删除笔记" onPress={() => open.set(true)} />
      <ToneDialog
        role="alertdialog"
        size="sm"
        showClose={false}
        open={open()}
        title="删除这条笔记？"
        description="此操作无法撤销。"
        onOpenChange={(e) => open.set(e.open)}
        footer={
          <>
            <ToneButton variant="ghost" label="取消" onPress={() => open.set(false)} />
            <ToneButton
              variant="destructive"
              label="删除"
              onPress={() => {
                props.onDelete();
                open.set(false);
              }}
            />
          </>
        }
      />
    </>
  );
}
```
