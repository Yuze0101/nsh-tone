# ToneNote → NSH 复刻分析报告

> 分析对象：`realchendahuang/tonenote`（Tone UI v1.3.0，下称 **Tone**）与 `longbridge/nsh`（Native Shell，下称 **NSH**）。
> 只做分析，未改动任何代码。分析用的浅克隆放在任务临时目录，不在本项目内。

---

## 0. 结论摘要

1. **可行，但性质是"用 NSH 原生模型重建"，不是"移植"。** Tone 的 179k 行代码里约 5,500 行是 Web CSS、约 44k 行是依赖 React 19 + Base UI + Motion + Floating UI + TanStack 等库的组件。NSH 没有 CSS、没有 DOM、没有 React/vDOM（TSX 是一次求值的信号系统，QuickJS 执行），所有样式通过原生 Tailwind 4 子集类、`style` 对象和主题 token 表达。所以逐行搬运不可能，**能且必须 100% 保留的是设计宪法（tokens、几何、动效、9 条组件家规、11 条原则、52 条审计红线）与功能清单（116 原子 + 88 模式/块 + AI 组件 + 工具链）**。
2. **NSH 的架构正好为这件事留了位置。** NSH 官方文档明确：`nsh/base` 只做无样式的行为/可访问性底座，"带样式的组件库属于应用或社区层"（等价于 GPUI 生态里的 `gpui-component`）。仓库里 `examples/nsh-gallery-ui/` 就是一套事实上的参考实现（`theme.json` + `finishes.json` + `look/*` 样式层），Tone NSH 版应当按这个模式构建，再打包成 TSX nshm（`nsh add` 可分发的库）。
3. **NSH 的承接能力远超预期**：原生 Tailwind 4 解析（含 `@container`、`data-*`/`aria-*`/`group-*`/`dark:` 变体、任意值）、shadcn `cssVars` 主题（light/dark 成对、`setTheme` 运行时换肤、宿主主题覆盖）、`oklch()`/`color-mix()`、`corner-squircle` 连续圆角、多层阴影/内阴影、线性/径向/锥形渐变、`backdrop-filter`、完整变换、`ease-spring-[k,c,m]`、`sharedElement`、`LayoutAnimation`、`nsh/base` 约 50 个无样式行为组件。
4. **主要缺口**：无自定义 CSS/样式表（伪元素、`:has`、`peer-*`、`view-transition`、`@property`、任意属性不可用）；主题只支持颜色/数字/字体三类 token，阴影/渐变/玻璃/弹簧要放在 TS 模块里（`finishes.ts` / `motion.ts`）；主题是**应用级全局**，不支持子树级 token 覆盖（Tone 的 `data-tone-density/font-size/radius/weight/clarity` 多轴需要改用 number token + `setTheme` 或组件 props 实现）；无声明式 Presence（退出动画）与通用 FocusScope 原语；无内置图标组件；`NProgressRing` 类环形进度、弧线滑杆等需 Canvas/SVG/Rust 自建；`AlertDialog` 只有原生外观（品牌化确认框要用 `Dialog role="alertdialog"`）；平台效果有降级（Linux/GPUI 无 backdrop blur、Android <12 无 blur、iOS 视图滤镜受限）。
5. **规模与取舍**：116 个原子组件中 **49** 个可直接套 `nsh/base` 行为底座、**51** 个可由 `View/Text/Input/Scroll/Image/…` 组合、**16** 个需要自建（Canvas/Rust/新逻辑）。另有 88 个模式/块、13 个图表、10 个 AI 组件、10 个整页 Block、13 个编辑部组件、10 个数据/AI 族模块、GenUI（59 组件 catalog + spec 引擎 + 8 渠道编译器，~52k 行）、10 语言 2,472 路由文档站、52 条审计 CLI。**"毫无保留"的真实成本主要在模式/Blocks/GenUI/文档站，而不在 116 个原子上。**
6. **多端产物可收敛**：Tone 的 Vue/Vanilla/SwiftUI/Compose/小程序导出在 NSH 里天然失去意义——NSH 一次编写就覆盖 iOS/Android/macOS/Windows/Linux/GPUI/Web/TUI。真正值得保留的跨端能力是 **GenUI 的 spec/catalog/安全模型**（可作为独立层运行在 NSH TSX 里，或后续下沉为 Rust nshm）。

---

## 1. 两个仓库是什么

### 1.1 ToneNote / Tone UI 全量清点

设计系统版本 **v1.3.0**，MIT。Monorepo（pnpm workspace），核心目录：

| 层 | 位置 | 体量 | 内容 |
|---|---|---|---|
| 设计系统源码 | `registry/systems/brands/tone/` | 179k LOC / 6.6 MB | token schema 编译产物、10 个 CSS 切片（5,500 行）、`modules/` 22 个共享模块（42k 行）、`modules/ui/` **116 个原子组件**（44k 行）、`DESIGN.md`(31 KB)、`SKILL.md`、`pack.json`、4 个示例页 |
| Token Schema | `packages/tokens/src/schema/` | 1,721 行 | `palettes.ts`(画布/中性/状态色/图表色)、`elevation.ts`、`glass.ts`、`geometry.ts`、`motion.ts`、`validate.ts` — 唯一事实源 |
| 纯 CSS 配方 | `packages/css/src/components/*.css` | 4,254 行 | 11 个 CSS 文件，Tone DOM Contract v1（`.tone-*` + `data-variant/size/state`），零 JS |
| 核心引擎 | `packages/core` | 26.8k 行 | 主题引擎（OKLCH 派生）、审计目录、G² 圆角路径、DTCG、6 个原生导出器（swiftui/compose/flutter/arkui/react-native/miniprogram）、web 运行时钩子 |
| Vue 适配 | `packages/vue` | 9.1k 行 | **38 个 SFC** + composables + GenUI 渲染器 |
| Vanilla 运行时 | `packages/vanilla` | 10k 行 | 渐进增强、toast、DOM 状态、**inspector.ts**（TONE-VIS 运行时检查器） |
| SDK | `packages/sdk` | 11.5k 行 | 15 个 headless behavior + 4 个组合原语 + React/Vue/Solid/Vanilla 适配 + WebMCP agent 桥 |
| GenUI | `packages/json-render` | 52.4k 行 | 59 组件 catalog（zod schema）、spec 引擎（`$state/$bindState/$event/$template/$cond/$fn/repeat`）、流式解析/修复、安全白名单、A2UI/AG-UI/OpenUI 适配、8 个 IM/Email 渠道编译器、devtools |
| 原生 AI 渲染器 | `native-swift` / `native-kotlin` / `native-miniprogram` | 34k 行 | 三端各自实现 59 组件 GenUI 渲染器 + token 文件 + Canvas 图表 |
| CLI | `packages/cli` | 10.6k 行 | `@tonenote/cli`：add/list/search/info/init/skill/genui/pack |
| Skill | `skills/tone-ui/` | SKILL.md 3.7 KB + `tone.mjs` 674 KB | 离线零依赖 CLI：plan/scaffold/tokens/css/principles/scan/audit/verify/compare/handoff/init 等 29 个子命令；**52 条审计规则**（24 静态 TONE-001..024 + 16 运行时视觉 TONE-VIS + 12 动效 TONE-MOT） |
| 文档站 | `apps/web/` | 159k 行 / 13 MB | Vite 8 + React 19 + TanStack Router + Tailwind v4；**10 语言 × ~2,472 路由**；组件目录 **204 条目（116 组件 + 88 模式/块）**；39 个 system 主题页；showcase/comparisons/ai；SSG 预渲染 |
| 测试/脚本 | `scripts/`、`apps/web/e2e`、`tests/` | 28.5k 行脚本 | 69 个单测文件 + 5 个 Playwright e2e/visual/motion 套件；`build-registry.ts`(3,003 行)、`tone-bundler.ts`(2,558)、`validate-registry.ts`(4,198)、`build-progressive-docs.ts`(3,021) 等 |

**204 个文档目录条目的构成**：116 原子（Core & Motion 30 / Forms 30 / Overlays 12 / Navigation & Layout 18 / Data & Feedback 20 / AI 6）+ 88 模式与块，后者分布在 10 个 chunk：`core, form, overlay, navigation, feedback, data, patterns, ai, fluid-mobile, editorial-blocks`。根模块提供：

- **ai.tsx** (5,070 行)：`ToneChatThread, ToneToolCallCard, ToneReasoningPanel, ToneSourcesBar, ToneDiffViewer, ToneArtifactCanvas, ToneAgentTree, ToneAgentGraph, ToneAgentPlanCard, ToneTokenMeter, ToneContextTray` 等 12 个
- **blocks.tsx** (4,423 行)：10 个整页 Block（Auth / Settings / AI Workspace / Analytics Dashboard / Editorial Portal / Agent Studio / Issue Workspace / Billing Team / Onboarding Wizard / Knowledge Docs）
- **charts.tsx** (4,810 行)：13 个图表组件（LineArea, Bar, Donut, Sparkline, HeatmapGrid, BreakdownBar, Combo, MatrixHeatmap, Funnel, RadialGauge, ChartCard, ChartSyncProvider, useToneChartSync）
- **patterns.tsx** (5,136 行)：13 个模式（DateRangePicker, FieldGroup, FilterBar, SplitPane, Shortcut*, MasterDetail, NotificationCenter, ActivityFeed, KanbanBoard, PermissionMatrix, ApiKeyList, PricingTable, PropertyInspector）
- **editorial.tsx** (2,635 行)：13 个编辑部组件；**glass.tsx** (1,204)：9 个；**mobile.tsx** (1,736)：7 个；**fluid.tsx**：3 个；**ai-stream.tsx**：3 个；**data-grid.tsx** (2,058)：虚拟数据网格；**empty-state / avatar / citation-chip / shells / format / icons / portal / runtime / visual-viewport / motion-tokens**

### 1.2 NSH 架构要点（与组件库相关的部分）

- **语言与模型**：应用用 TSX（QuickJS 执行）或 Rust 编写。TSX 组件是**只执行一次的普通函数**，无 hooks/无重渲染/无 vdom；响应式用 `signal/computed/effect/resource/context`；props 是 getter，**不能解构**；`If/Each` 全局组件；事件 `onPress/onChange/onValueChange`。
- **三层结构**：`nsh-core`（原语、样式、布局、Tailwind 解析）→ `nsh-base`（**无样式**行为组件：行为、焦点、键盘、类型查找、弹层定位、可访问性、平台自适应呈现）→ 应用/社区组件库（样式）。
- **`nsh/base` 现有约 50 个组件**：Button, Toggle/ToggleGroup, Checkbox, Switch, Radio/RadioGroup, Select, Combobox, Slider, NumberInput, OtpInput, Calendar, DatePicker, TimeField, Input, Tabs, Accordion, Collapsible, Menu/Submenu/ContextMenu/MenuButton/MenuBar, Toolbar, Table, DataTable, Dialog, AlertDialog（原生外观）, Sheet, Popover, Tooltip, HoverCard, Carousel, Toast/ToastStack/ToastManager, Progress（仅线性）, Avatar/AvatarGroup, Pagination, Command, Tree, ResizablePanelGroup, SplitView, RichEditor, Editor, DiffView, ColorPicker 部件, EmojiPicker, Plot（原生图表标记）, TextView（Markdown/HTML/代码高亮）, DockArea, Terminal, Link, ShortcutInput, TitleBar, Scrollbar, NavStack/NavPage, DragAndDrop props, Overlay。每个都接受 `class/classList` 与 `style/hoverStyle/activeStyle/focusStyle/disabledStyle/hitSlop`，**外观完全由调用方给**。
- **样式**：Tailwind 4 类**由核心原生解析**（不生成 CSS）：默认调色板、透明度修饰、任意值（`bg-[#34c759]`、受限 `calc`、`env()`）、渐变、滤镜、`backdrop-blur-*`、混合模式、变换、`transition-*`+`duration-*`+`ease-*`+`ease-spring-[k,c,m]`、`animate-spin/ping/pulse/bounce`；变体含 `active/hover/focus/focus-visible/focus-within/disabled/selected/checked/indeterminate/aria-*/data-*/group-*/first..only/placeholder:/selection:/dark:/sm..2xl/max-*/min-[..]/@container 与 @md:/portrait/landscape/ios/android/web/terminal/pointer-fine/rtl/motion-safe`。冲突规则：后者胜、变体排在普通类之后、`style` 胜 `class`，所以不需要 `tailwind-merge`。**不支持**：`peer-*`、`before:/after:` 伪元素、任意属性 `[prop:value]`、`divide-*`、`columns-*`、`float-*`、`order-*`、`transform-3d`、`overflow-auto/scroll`、`snap-*`、`scroll-*`、`touch-*`、`isolate`、`:has`。
- **主题**：`nsh.json` 的 `"theme"` 指向 shadcn `cssVars` 格式 JSON（`cssVars.theme/light/dark`）。任何名字都会成为 token：颜色/数字长度/字体族。类里写 `bg-primary`、`rounded-(--radius)`、`bg-up/30`、`text-(length:--text-body)`；TSX 用响应式 `token("name")`；Rust 用 `theme().primary`。token 自带 light/dark 两值，随外观自动切换；`setColorScheme()` 覆盖外观；`setTheme(wholeTheme)` 运行时整体替换（可做密度/字号/圆角的动态缩放——文档原话：把尺寸写成 number token，组件类里 `h-(--control-h)`，用 `setTheme` 改即可“立即重新解析所有类”）；宿主可注入 theme overrides。**阴影、渐变、模糊半径、缓动不是 token 类型**（配色/数字/字体之外需走 `"tailwind"` 扩展或 TS 常量）。**`"tailwind"` 扩展**只支持：colors, spacing, rem, breakpoints, container, fontSize, fontWeight, fontFamily, tracking, leading, radius, shadow, insetShadow, dropShadow, blur, perspective, aspect, ease。**无子树级主题/变量作用域**。
- **动效**：UI 线程 `createAnimatedValue`、timing/spring(k, damping, mass)/decay、`createMotion`（enter/exit/`play("fadeOut")` 后手动移除）、`Animate.stagger`、`LayoutAnimation.configureNext`、`sharedElement/sharedBounds/sharedResize`、`NavStack` 页面转场、`pan/pinch/rotation` 手势、`scrollValue` 滚动联动；`reduceMotion()` 与 `motion-reduce:` 变体（过渡/关键帧不会自动关闭，需要自己 guard）；无声明式 `AnimatePresence`。
- **资源**：字体 `.ttf/.otf/.woff/.woff2` 以 import 注册（导入名即 family），支持字重/斜体/fallback 列表/`fontFeatureSettings`/可变字体轴/CJK fallback；图标无内置组件——用 SVG 资源 + `<Image tintColor>`（指南推荐 Lucide 单一族）；图片/视频/WebView/音频/剪贴板/触觉（部分平台）均可用。
- **分发**：TSX nshm 是组件库的载体——一个带 `nsh.json`（`name/version/nsh/exports/dependencies`）的目录或 Git 仓库，经 `nsh add github:...@^1.0` / `--path` / crates.io 存根 crate 安装到 `~/.nsh/nshms/<pkg>/<ver>`，应用 `import { X } from "pkg"`。**目前没有 TSX nshm 注册表、没有组件 registry、没有 shadcn 式 copy-in CLI**。npm 包可在浏览器构建中被应用解析，但 nshm 自己的 npm 依赖无法解析（需应用安装并配 `resolve.alias`）。`nshpkg`/signed packages 是整包 OTA/宿主扩展，不是组件分发机制。
- **文档与 AI**：`website/` 是 Astro 静态站（不是 NSH 应用），Markdown 源 + 每页 `.md` + `llms.txt`/`llms-full.txt` + 浏览器内 Playground（`nsh-playground.wasm` 单模块编译）；`skills/nsh` + `skills/nsh-design-guides` 由站点测试强制同步。NSH 应用的 web 产物是客户端渲染（WASM+JS），**无 SSR/SSG**。
- **测试**：`nsh test` 以整个应用入口为单位（`open("./App.tsx", {width,height,platform,colorScheme,reducedMotion,...})`），类似 Jest 的断言 + `app.press/type/waitFor/layout/accessibility/viewStyle` 选择器 `id:`/`role:`/`text:`；`--target web|tui|macos|ios|...`；`app.screenshot()` 仅真实目标；无图片快照 diff 断言。`nsh check` 做 TS 类型检查与类名检查（`unknown class`）；`nsh compat` 仅对 Rust nshm。
- **设计指引**：`skills/nsh-design-guides` 规范了“先建立设计系统（`src/ui` + tokens + motion tokens + DESIGN.md）→ 每个控件包在 `nsh/base` 对应组件上 → 图标用绘制而非字形 → 平台化（触摸 44pt、指针 vs 触摸）”。仓库内 `examples/nsh-gallery-ui/`（`theme.json` + `finishes.json` + `theme.ts` + `look/*`）就是照此写的参考套件，**这就是 Tone NSH 版的样板**。

---

## 2. 不能丢的 Tone UI 内核（设计宪法 → NSH 表达）

| Tone 内核 | 具体规格 | NSH 怎么落地 |
|---|---|---|
| **11 条原则**（P0-01..07 / P1-08..11） | 奥卡姆剃刀、关注点分离、渐进披露、留白胜装饰、90/9/1 单一焦点、直觉优先、清晰文案、习惯一致、即时反馈、可容错、默认可访问 | 原则本身是文档/审计规则，与框架无关，原样保留为 `DESIGN.md` + skill + 静态审计规则 |
| **三层 Token** | T1 原语（neutral 0..950、space、dur）→ T2 语义（bg/ink/accent/border/shadow/z）→ T3 组件；10 组颜色语义 + 4-tiers ink + 5 状态组 + 8 图表色 + 4 画布预设 + 6 强调色 | 语义色/数字/字体 → `theme.json`（`cssVars` 三节）；阴影、渐变、玻璃参数、动效参数 → `finishes.ts` / `motion.ts` 常量与 getter（同 `nsh-gallery-ui`）；T1 原语仅作生成输入 |
| **Polarity 规则** | `ink-on-primary`/`bevel-primary` 不可配彩色面（accent/danger/success/warning/info/ai）；彩色面用 `ink-on-accent`/`bevel-solid` | token 命名与映射原样保留；作为审计规则检查组件源码 |
| **G² 连续圆角** | 矩形 `superellipse(1.75)`、胶囊 `superellipse(1.06)`、正圆 `round`；5 档半径（6/10/16/22 …）；同心嵌套 `R_inner = max(2, R_outer − pad)` | NSH `borderCurve:"continuous"` / `corner-squircle`（iOS/Android/macOS/Linux/Windows + Chromium web 生效；Web 其他浏览器退化为普通圆角）。**NSH 没有自定义指数（1.75/1.06），只有 continuous 开关**——需接受这一近似，或仅在文档/Web 端保留 `corner-shape`。同心半径公式在 TS 里照算 |
| **Elevation / 哑光** | 多层中性阴影 xs..lg + card/popover/input-trough + 双环 focus ring；哑光零高光（light 无 specular，dark 顶部 `inset 0 1px 0 rgba(255,255,255,.06)`） | `boxShadow` 支持多层/内阴影/spread，light/dark 由 `colorScheme()` 选择；focus ring 用 box-shadow 或 `outline` |
| **Solid-First / 媒体玻璃** | `.tone-glass-bar/floating/pill-active` 全部实色纸面；仅 `.tone-glass-media` 用于照片/地图/视频上的小控件（66%/64% alpha、blur 16、saturate 145%） | NSH `backdropFilter`/`backdrop-blur-*`（iOS/Android 12+/macOS/Windows/web；**Linux/GPUI 无**，用实色降级——本就在 Tone 规则内）；可选 `glassEffect` 映射 iOS26/Android13 Liquid Glass |
| **双语排印** | Instrument Sans(display) + Inter v4.1(sans, opsz, cv02/03/04) + IBM Plex Mono(mono, zero/ss03) + MiSans VF 默认中文（可切 HarmonyOS Sans / OPPO Sans / 系统）；400/500/600 三档；12px 地板；`−0.024em` 等 tracking；`tabular-nums` | 字体文件 import 注册（`fontFamily` 写入 theme/tailwind）；`fontFeatureSettings` 支持 `"cv02" 1`/`"zero" 1`；字号做成 `text-*` 或 number token；tracking/leading 通过 tailwind 扩展。**CJK 字体体积与授权需评估**（全量 MiSans VF 数 MB～十几 MB；NSH 应用无 `unicode-range` 切片机制，需预拆分子集或按平台选择系统字体） |
| **密度 / 字号 / 圆角 / 字重 多轴** | `[data-tone-density]`、`[data-tone-font-size="12..20"]`、`[data-tone-radius]`、`[data-tone-font-weight]`、`[data-tone-motion]`、`[data-tone-surface]`、`[data-tone-glass-clarity]`、`[data-tone-studio-isolated]` | **无属性选择器/子树变量**。方案：① 用 number token（`control-h`、`text-body`、`radius-md` 等）+ `setTheme` 全局切换（NSH 文档推荐做法）；② 组件 props + `context()` 传入局部密度/字号，组件内部用 `token()` 计算样式；③ `data-tone-motion="instant"` → 应用级 motion mode context；`prefers-reduced-motion` → `reduceMotion()` |
| **动效物理** | 时长 75/90/110/160/220/230/300/440ms；ease-out `cubic-bezier(.23,1,.32,1)`、exit、dialogSpring 等；4 个弹簧 `{k,c,m}`：snappy 520/38/0.9、tactile 500/30/0.8、fluid 420/34/0.85、gentle 320/34/1.0；reduced=0ms 位移+120ms 透明度、instant=0ms；stagger ≤160ms；按压 90ms down / 230ms release，scale .98/.95/.99 | NSH spring `{stiffness:k, damping:c, mass:m}` 一一对应；`ease-[cubic-bezier(...)]`；`ease-spring-[k,c]` 类可用；`createAnimatedValue`/`createMotion`/`LayoutAnimation`/`sharedElement` 替代 Motion/react + `layoutId`；**退出动画需手写 presence 管理**（Tone 也强调 `transitionend`/WAAPI 可中断退出，NSH 用 `motion.play("...")` await 或 overlay 自带退出） |
| **页面转场** | `view-transition-name` 持久 header/sidebar，仅 `.tone-vt-main`：sibling 180/120ms 0px、forward/back 180/120ms 14px、none 0ms | NSH `NavStack/NavPage` 原生转场 + `sharedElement`；网页端无 CSS view-transition 钩子，需用 `sharedElement`/动画值复刻 14px 位移与时长预算 |
| **可访问性与交互硬约束** | ≥12px、400/500/600、双环 `.tone-focus`、≥44px 触摸目标、移动端输入 16px、CJK IME `isComposing` Enter 守卫、`aria-modal`/Esc/焦点归还/滚动锁、禁原生 `alert/confirm/prompt`、禁嵌套边框卡片、`Delete` vs `Remove` 文案约定、`formatToneNumber` | `nsh/base` 已提供焦点/键盘/aria/弹层语义与 44pt `hitSlop`；IME 组合输入 NSH Input 是否给 `isComposing` 需验证；`AlertDialog` 用原生外观则无法遵循 Tone 视觉——改用 `Dialog role="alertdialog"`；a11y 属性与 `accessibilityState` 已齐全 |
| **52 条审计** | 24 静态（TONE-001..024）+ 16 运行时视觉 + 12 运行时动效 | 见 §4.8：静态规则大多是源码/类名规则，可重写为 NSH 版 `tone.mjs audit`（扫 TSX 类名与 `style`）；运行时规则用 `nsh test` + 真实目标截图 + 守卫单测替代 CDP inspector |

---

## 3. NSH 能力边界（映射矩阵）

### 支持良好（直接承接）

| 能力 | 说明 |
|---|---|
| Tailwind 4 类子集 | 布局/flex/grid、间距、尺寸、字体/颜色/行高/字距、边框/圆角/ring、阴影/内阴影、滤镜、变换/3D 旋转、过渡/时长/缓动/spring、`animate-*`、SVG fill/stroke、object-fit、`space-x/y`；任意值 `bg-[#..]`/`w-[72px]`/`grid-cols-[1fr_2fr]`/`rounded-[calc(...)]` |
| 变体系统 | `active/hover/focus/focus-visible/focus-within/disabled/selected/checked/indeterminate/aria-*/data-*/group-*/first..only/placeholder/selection/dark/breakpoints/max-*/min-[..]/@container 与 @md:/portrait/landscape/ios/android/web/terminal/pointer-*/rtl/motion-safe` |
| 主题 token | shadcn cssVars light/dark、自定义颜色/长度/字体 token、`token()` 响应式读取、`setTheme()` 运行时换肤、宿主 overrides、`token("x")` 类型化 |
| 颜色格式 | hex/rgb/hsl/oklch/oklab/命名色/currentColor/`color-mix()`；渐变支持多色标、插值空间、重复渐变、多层 |
| 圆角 | 逐角/逻辑角、`borderCurve:"continuous"`/`corner-squircle`、`overflow:hidden` 按圆角裁剪 |
| 阴影 | 多层、spread、inset、textShadow、过渡动画 |
| 滤镜/混合 | blur/brightness/contrast/grayscale/hue-rotate/invert/saturate/sepia/drop-shadow、`backdrop-blur-*`、`mix-blend-*`（平台有差异，见下） |
| 动效引擎 | timing/spring/decay/keyframes、`createMotion`、`LayoutAnimation`、`sharedElement/sharedBounds/sharedResize`、手势驱动 `pan/pinch/rotation`、`scrollValue`、`NavStack` |
| 字体 | 本地/远程字体 import 或 `registerFont`、字重/斜体、fallback 列表、`fontFeatureSettings`、可变字体轴、CJK fallback、`fontScale` |
| 图片/SVG | PNG/JPEG/GIF/WebP/HEIC/SVG、`tintColor` 着色、异步解码/缓存/占位 |
| 剪贴板/音频/触觉/快捷键 | `Clipboard`、`Sound/AudioPlayer`、haptics（iOS/Android30+/macOS）、`keymap.bind`（含 `mod+k`、作用域） |
| 可访问性 | 原生语义树、role/state/value/label/hint/actions、focus/focus()/autoFocus、Dialog 焦点陷阱与归还（桌面/web）、roving 由组件内置、live region |
| 测试/工具 | `nsh test`（headless/web/tui/真实目标）、`nsh check`、`nsh build/test --trace`、coverage、junit、Playground |

### 部分支持 / 需变通

| 能力 | 限制与变通 |
|---|---|
| 伪元素 `before:/after:` | 不支持 → 用真实 View 子元素或额外层；装饰线/对勾/圆点/金 glow 都改成组件 |
| `:has()` / `peer-*` | 不支持 → 组件用 `data-*`/`aria-*` 状态 + `group-*` 变体；或 JS 信号计算 |
| 自定义 CSS / `@layer` / `@keyframes` / `@apply` / `@property` | 完全没有作者 CSS → Tone 的 10 个 CSS 切片全部改写为 look 函数/样式对象/常量；自定义循环动画用 `createAnimatedValue`/`Animated.loop`/keyframes API，不能用 CSS 类名 |
| 子树作用域变量 / 多个主题轴（密度、字号、圆角、字重、玻璃清晰度） | 无 subtree token → 全局 `setTheme` 改 number token（NSH 文档已示例），或组件 props/context。Tone 的 `[data-tone-*]` 切轴需重设计为 ThemeController API |
| 主题 token 类型 | 仅颜色/长度/字体 → 阴影、玻璃、渐变、缓动、弹簧放 TS 常量；颜色预设（4 画布 × 6 强调 × light/dark）需在运行时用 `setTheme` 组装或构建期生成多份 JSON |
| 容器查询 | 文档称支持 `@container/@md:`（源码与测试有实现），但 `tailwind-reference.md` 仍列为不支持（文档陈旧）；实测时以源码为准 |
| `view-transition` 页面转场 | 无 → `NavStack` 原生转场 / `sharedElement` / 动画值复刻时长与位移预算；持久 header/sidebar 用普通固定布局 |
| 退出动画 / Presence | 无 `AnimatePresence` → 写 `Presence` 组件：`createMotion` 播放 enter/exit 后由回调移除；NSH 内置 overlay（Menu/Popover/Dialog/Sheet/Toast）自带进出场，外观层只调样式 |
| 焦点陷阱原语 | Dialog 内置；非 Dialog 的自定义浮层需要自己用 `focus()` + keymap 或等上游补 FocusScope |
| `backdrop-filter` | iOS 是系统材质近似半径、Android ≥12、macOS/web/Windows 支持；**Linux/GPUI 无**；Windows 需透明窗口原生材质。Tone 本身 solid-first，只有 media glass 依赖此效果，可接受降级 |
| 滤镜 | iOS 视图只支持 opacity/brightness≤1/drop-shadow（图片支持全部色滤镜+blur）；Android <12 受限；GPUI 仅色滤镜+drop-shadow，无混合模式。Tone 的少量 `brightness()`/`saturate()` 需按平台守卫 |
| 渐变文字 | iOS 不支持、GPUI 取首色、Windows 仅顶层、TUI 按字符着色 → Tone 的渐变文字（如有）只作 web/desktop 增强 |
| `mask-image` / 渐进模糊 | `maskImage` 在 style API 中有，但 GPUI 不绘制；`ToneProgressiveBlur` 滚动边缘羽化需 shader/Canvas 或直接省略 |
| `overlay-auto/scroll` 与滚动 | 不支持 CSS overflow 滚动 → 一律用 `Scroll`/`List`/`Scrollbar` 元素；`infinite-scroll` 用 `onScroll`/`List` |
| `line-clamp`/省略 | 支持（映射为 `numberOfLines`/`textOverflow`） |
| 单位 | 全部是 **pt**（1 spacing = 4pt = 1rem/16）；`px` 任意值即 pt，数值与 Tone 的 px 基本 1:1；但 `rem` 的缩放语义不同 |
| `AlertDialog` | 仅系统原生外观 → 品牌化确认框用 `Dialog role="alertdialog"` + Tone 样式（NSH 文档允许） |
| 环形进度 / 弧线滑杆 / 签名板 / 二维码 / 滚轮选择 / 虚拟网格 | 无 base → Canvas 绘制或 Rust 组件；`Plot` 有原生图表标记可承接部分图表 |

### 不可用 / 需要取舍

| Tone 产物/依赖 | 在 NSH 中的现实 |
|---|---|
| React 19 + Base UI + Radix 替代、`motion/react`、`@floating-ui/react`、TanStack Table/Virtual/Form、Embla、use-gesture、TipTap、Shiki、date-fns、culori、react-dropzone、number-flow、ufuzzy、dnd-kit、xyflow | 全部不存在 → 由 `nsh/base`（Dialog/Menu/Select/DataTable/Calendar/RichEditor/TextView/Plot…）或自研（dnd、xyflow 式图编辑、Kanban 拖拽、日期计算、颜色转换、模糊搜索）承接。Tone 里以这些库为内核的组件需逐个体检 |
| `@tone-ui/css`、`@tone-ui/vanilla`、`@tone-ui/vue`、CSS 桥（VitePress/Starlight/Fumadocs） | 无 DOM/CSS → 这层在 NSH 里不再存在；Vue 38 SFC、Vanilla inspector 等产物不再需要维护 |
| SwiftUI / Compose / Flutter / RN / ArkUI / WeChat 原生 token 导出与三端 GenUI 渲染器（swift/kotlin/miniprogram） | NSH 自己渲染六端，这些导出**不再是交付物**；其中唯一可保留的是 GenUI 的 spec/catalog/安全模型（见 §4.6） |
| shadcn registry（`/r/tone/*.json`）、`tone.mjs` 的 URL 生态 | NSH 无组件 registry；改为 TSX nshm（Git tag / crates.io 存根 / `--path`）+ 自建文档站/Playground；`tone.mjs` 的离线审计/脚手架可保留思路重写 |
| 10 语言 SSG 文档站（~2,472 路由） | NSH web 无 SSR/SSG → 继续用 Astro 式静态站嵌 NSH web demos（NSH 官方做法），或写 NSH web 应用但需自建路由/SEO/Markdown/搜索；`.md`/`llms.txt` 需自行生成 |
| DOM-only 便利：CDP inspector、`navigator.vibrate`、`local()` 字体覆写、`::-webkit-scrollbar`、`env(safe-area-inset-*)` CSS、`popover`/`starting-style` | 用 NSH 对应物：`nsh test --attach`/截图守卫、haptics API、字体 fallback 列表、`Scrollbar` 组件、`safeArea()` |

---

## 4. 逐层迁移方案

### 4.1 Tokens 层（`packages/tokens` → `theme/`）

- 保持 `schema/` 为唯一事实源（TypeScript），写一个生成脚本产出：
  - `theme/tone.theme.json`：shadcn `cssVars` 格式。把 Tone 语义 token 映射到 NSH 内置名：`bg→background`、`ink→foreground`、`surface→card`、`popover→popover`、`border→border`、`input→input`、`ring→ring`、`accent-solid→primary`、`on-accent→primary-foreground`、`danger→destructive`、`chart-1..8`、`sidebar-*`，并把 Tone 其余 token（`bg-subtle/stage/subtle/recessed`、`border-strong/control/hover`、`ink-secondary/muted/faint`、`primary-hover`、`success/warning/info/ai` 各 8 值、`radius-sm/md/lg/xl/pill`、`control-h-sm/md/lg`、几何数字、`font-sans/mono/display`）全部作为**自定义 token**写入（颜色进 `light/dark`，数字与字体进 `theme`）。opacity 变体 `text-muted-foreground/70` 可直接用。
  - `tailwind.config`（`nsh.json` 的 `"tailwind"` 字段）：补充 `colors`（可省略，token 已覆盖）、`fontSize`、`fontFamily`、`tracking`、`leading`、`radius`、`shadow`/`insetShadow`/`dropShadow`、`blur`、`ease`。
  - `src/finishes.ts`：`elevation.ts` + `glass.ts` 的阴影层、玻璃（tint alpha、blur、saturate、border）、bevel/specular 常量；按 `colorScheme()` 返回对应值（参考 `nsh-gallery-ui/finishes.json` 的做法，但保持 Tone schema 为准）。
  - `src/motion.ts`：`motion.ts` 的 durations、easings、4 弹簧 `{stiffness:k, damping:c, mass:m}`、press、stagger、页转场预算；提供 `resolveTransition(mode)`。
  - `src/theme.ts`：运行时 `token()` 包装、`setTheme` 组合器（4 画布预设、5 强调色、自定义 OKLCH 派生——把 `theme-engine.ts` 的 `oklchToHex`/`deriveToneOklchTheme` 用纯 TS 重写，体积很小）；ThemeController 支持切换 density/font-size/radius/weight/glass-clarity（改对应 number token 后 `setTheme`）。
- **注意**：`nsh.json` `"theme"` 只能指向一个文件；预设/衍生色走运行时 `setTheme({...base, cssVars:{light,dark}})`。`tokens.d.ts` 由构建生成，因此所有 token 名要在初始 `theme.json` 里出现。
- 对比度验证（`validate.ts` 的 WCAG/APCA 目标）保留为 Bun/Node 单测，在生成阶段拦截。

### 4.2 样式层（10 个 CSS 切片 → look 函数 / 样式对象）

| Tone CSS 切片 | 行数 | NSH 去向 |
|---|---|---|
| `00-layers.css` | 214 | 无对应（@layer 取消）；CJK `@font-face` 覆写 → `registerFont`/fallback 列表或系统字体 |
| `01-tokens.generated.css` | 881 | 大部分 → `theme.json`；spring `linear()` → NSH spring；`[data-tone-mode]` → `colorScheme`/`setColorScheme`；玻璃清晰度 → ThemeController |
| `02-base-typography.css` | 842 | app 级 `.tone-app` 重力底 → 提供 `<ToneApp>` 根组件（默认 `font-sans`、ink、字号等）；密度/字号/圆角/字重轴 → ThemeController；`corner-shape` → `corner-squircle` |
| `02b-prose.css` | 327 | 阅读排版 → `TextView` 的 Markdown 样式/部分类，或用 `prose.tsx` 组合（标题/段落/列表/引用/代码） |
| `02c-layout-utilities.css` | 203 | 滚动条 → `Scrollbar`；安全区 → `safeArea()`；44pt 触摸 → `hitSlop`；布局工具 → 普通 View/类 |
| `03-surfaces-glass.css` | 449 | 3 个实色原语 → `surface.ts` look（card/popover/pill 的 bg+border+shadow）；media glass → `backdropFilter`/`backdrop-blur`（Linux 降级实色）；渐进模糊 → 省略或 shader |
| `04-controls-tactile.css` | 453 | 按压态 → `activeStyle` + `transition-transform` + 弹簧/时长；hover → `hoverStyle`（仅指针设备）；开关/滑块水滴 → `active` scale + spring |
| `05-motion-transitions.css` | 763 | 14 个 `@keyframes` → `createAnimatedValue` 关键帧/`Animated.loop`/`animate-*`；view-transition → NavStack/sharedElement；toast stack → `ToastStack`；collapse → `Collapsible`/`Accordion` 自带 reveal 弹簧；抽屉拖拽 → `Sheet` detents + `pan` |
| `06-prose-code.css` | 258 | 滚动边缘渐隐 → `maskImage`（GPUI 无）或省略；代码面 → `TextView` code/theme `syntax` 颜色；dropzone → `file-dropzone` 组件 |
| `07-a11y-print.css` | 1,110 | reduced-motion → `reduceMotion()`+`motion-reduce:`；reduced-transparency/contrast/forced-colors/print/RTL → NSH 无对应媒体查询：RTL 用 `rtl:` 变体；其余作为设计约定（实色优先）或系统设置（`reduceMotion` 已有；透明度/对比度无 API 需验证） |

**写法**：完全采用 `nsh-gallery-ui` 的 `look/*` 模式：`buttonLook(variant,size) → { style, hoverStyle, activeStyle, focusStyle, disabledStyle, hitSlop }` 展开到 `nsh/base` 组件上；`class`/`classList` 用于静态外观，`style` 用于计算/动画值。**不要做 `cn`/`tailwind-merge`**（NSH 后者胜，调用方 `class` 追加即可）。每个模块只能从 `theme/` 读颜色，配一条源码守卫测试禁止颜色字面量（照搬 `website/tests/gallery-ui-colors.test.ts`）。

### 4.3 组件层：116 原子的 NSH 分类

**A. `nsh/base` 直接有行为底座（49）** — 只需写 look 并包装成 `ToneX`：

`accordion, button, calendar, carousel, checkbox, code-block, collapsible, color-picker, combobox, command-dialog, confirm-dialog, context-menu, copy-button, data-table, date-picker, dialog, drawer, dropdown-menu, hover-card, input, menubar, meter, mobile-nav-stack, number-field, otp-input, pagination, popover, progress, prose, radio-group, rich-text-editor, scroll-area, select, sheet, slider, sound, split-button, stateful-button, switch, table, tabs, textarea, time-picker, toaster, toggle, toggle-group, toolbar, tooltip, tree-view`

其中需注意的"半匹配"：`prose`/`code-block` → `TextView`（Markdown/代码高亮，与 prose 类语义不同）；`rich-text-editor` → `RichEditor`（自研文档 schema，不是 TipTap 插件生态）；`confirm-dialog` → `Dialog role="alertdialog"`；`drawer` → `Sheet`；`file-dropzone` 归入组合类但依赖 `DragAndDrop` 能力（`nsh/base` 提供 props）。

**B. 元素/基础组件组合（51）** — 无专属 base，用 `View/Text/Input/Image/Scroll/List` + 已有 base 组合：

`alert, approval-card, aspect-ratio, badge, banner, breadcrumb, button-group, callout, card, chat-message, checkbox-group, density-toggle, descriptions, field, file-dropzone, floating-bar, font-size-control, form, index-bar, infinite-scroll, inline-edit, input-group, kbd, kpi-card, label, lightbox, list-cell, locale-switcher, mark, mobile-search-bar, model-switcher, motion-root, number-keyboard, preset-tile, prompt-composer, rating, segmented-control, separator, sidebar-nav, skeleton, spinner, status-view, stepper, sticky-action-bar, tag-input, thinking-shimmer, timeline, toc, tool-trace, transfer, tree-select`

其中中重量的：`form`（用 signals 写表单状态/校验，无 react-hook-form）、`segmented-control`（滑动指示器用 sharedElement/动画值）、`toc`（滚动监听用 `scrollValue`）、`transfer`/`tree-select`（Tree/List + Checkbox 组合）、`tag-input`/`mention-input`、`locale-switcher`（`nsh/i18n`）。

**C. 需自建（16）** — Canvas/Rust/新逻辑或上游补能力：

| 组件 | 缺什么 | 建议 |
|---|---|---|
| `animated-list` | 无 AnimatePresence | 用 `LayoutAnimation` + 手动 presence 生命周期 |
| `arc-slider` | 无弧形滑杆 | Canvas 绘制 + `pan` 手势 + a11y 值语义 |
| `audio-player` | NSH 有 `Sound`/`AudioPlayer` 元素，需确认进度/拖动 API | 先查 `Sound` 能力；不足则 Canvas/自建 |
| `hover-highlight` | 指针跟随高亮 | 指针事件 + 光标位置渐变（移动端降级） |
| `mention-input` | 无弹出式触发/光标定位 API 文档 | 组合 Input + Popover + 键盘导航；难度高 |
| `morph-card` | 无共享元素跨列表 morph 的现成组合 | `sharedBounds` + `LayoutAnimation` |
| `navigation-menu` | MenuBar 偏桌面菜单 | MenuBar/Sheet 组合；自适应 |
| `page-transition` | 无 CSS view-transition | NavStack 原生 + sharedElement；或只对内容区做动画值位移 |
| `presence` | 无声明式 mount/unmount 动画 | 自写 `Presence`（motion + 回调） |
| `progress-ring` | `Progress` 只有线性 | Canvas/SVG 圆弧（可复刻 `ToneProgressRing` 的弧长映射） |
| `qr-code` | 无二维码生成 | 纯 TS 编码器 + Canvas/View 绘制（或 Rust） |
| `rolling-number` | 无 number-flow | 动画值 + 逐位滚动（`createAnimatedValue`/Canvas） |
| `signature-pad` | 无自由笔迹 | Canvas + `pan` 手势 + 导出点集 |
| `tour` | 无引导步骤原语 | Popover + 遮罩 View + 步骤状态机 |
| `transition-panel` | 无面板切换过渡 | `sharedElement`/动画值 + presence |
| `wheel-picker` | 无滚轮选择 | `List`/滚动吸附（NSH `Scroll` 无 snap 类，需 `scrollValue` 计算吸附） |

**88 个模式/块**的分布：10 Blocks（整页）= 高价值但纯组合工作，每个 300–700 行 React；13 patterns（Kanban/AgentGraph 等在 React 依赖 dnd-kit/xyflow 的部分最重）；13 charts（`nsh/base/plot` 可承接一部分；其余用 Canvas 复用 Tone 的 scale/布局算法）；10 AI 组件（chat thread/tool call/reasoning/sources/diff/artifact/agent tree/plan/token meter/context tray）——`ToneDiffViewer` 可直接映射 `DiffView`、`TextView` 接流式 Markdown；13 editorial；9 glass；7 mobile（action sheet→Sheet、bottom tab bar/header/floating dock/pull refresh/swipe row 自建 View+手势）；3 fluid；3 ai-stream；data-grid（→ `DataTable`）；empty-state/avatar/citation-chip/shells/format（纯函数）。

### 4.4 图标与字体

- **图标**：Tone 用 `lucide-react`（1.5px 绝对线宽，42 个 Lucide↔SF/Material 映射）+ 25 个自有 `ToneIcon*`。NSH 无图标组件 → 库内置 `ToneIcon` 组件，底层是 SVG 资源 + `<Image tintColor>` 或 Canvas 路径（`nsh-gallery-ui/icons.tsx` + `examples/gallery/lucide.ts` 有现成做法）；把用到的 Lucide 子集生成 SVG/路径数据（注意 Treeshaking 与资源打包）。
- **字体**：Instrument Sans / Inter v4.1 / IBM Plex Mono 可随库分发（OFL，体积可控）；**CJK 字体是主要风险**：MiSans VF / HarmonyOS Sans / OPPO Sans 全量文件数 MB–十几 MB，NSH 无 `unicode-range` 切片，无法按需下载；建议默认走系统 CJK 字体（或按平台选择 PingFang/HarmonyOS/MiSans 已安装字体），把打包 CJK 作为可选字体包；`cv02/cv03/cv04/zero/ss03` 用 `fontFeatureSettings`。
- **字体渲染细节**：Tone 的 `-webkit-font-smoothing`、`font-synthesis-weight`、`ascent-override` 等 Web 专属项不存在；NSH 在平台原生文本上渲染，本身已关闭合成加粗/有系统抗锯齿。

### 4.5 GenUI / SDK / 多框架产物

- **`@tone-ui/sdk`（15 behaviors，11.5k 行）**：在 NSH 里多数行为已由 `nsh/base` 原生实现（focus-trap, dismissable, roving-focus, typeahead, selection, shortcut, toast-queue, disclosure, popup, controllable-state…）。迁移时逐项对照：被 base 覆盖的丢弃；未被覆盖的（approval-gate, grid-focus, reorder, focus-recovery 补充）作为 TS 工具函数保留。agent/WebMCP 桥与 NSH 无关，可保留为可选模块。
- **`@tone-ui/json-render`（52.4k 行）**：这是"毫无保留"里最重也最可独立的一块。它不依赖 DOM（zod + 纯 TS 引擎 + 渲染器），**理论上可作为独立 TSX 层跑在 NSH 上**：59 组件 catalog（zod→NSH props 校验）、spec engine（$state/$fn/repeat…）→ 渲染 NSH Tone 组件。但 QuickJS 无 JIT，流式解析 + 增量 patch + zod 校验在 JS 侧可能慢；建议路径：先移植 `core/`（纯 TS）并裁剪，验证 `nsh test --trace` 性能；如成为瓶颈则把 spec engine 做成 Rust nshm（NSH 原生 Rust 模块，性能最好）。8 个 IM/Email 渠道编译器、A2UI/AG-UI/OpenUI 适配是纯字符串/JSON 变换，可直接复用。
- **Vue/Vanilla/原生导出**：在 NSH 统一渲染模型下删除，不再维护；文档里把"六端 token 导出"改写为"NSH 六端原生渲染"。

### 4.6 文档站

- **主路线**（照 NSH 官方）：Astro 静态站 + 每页 Markdown/`.md` + `llms.txt`/`llms-full.txt`，组件 live demo 用 `nsh build --release` 编成 web 模块跑在 `nsh` web player 里（`website/demos/*.tsx` 模式），Playground 用 `nsh-playground.wasm` 单模块编译。
- **备选**：纯 NSH web 应用自建路由 + `Head` + `Link href`——可行但工作量大且无 SSG/SEO 预渲染，不推荐。
- 内容复用：Tone `catalog-index.ts` 的 204 条目、39 个 system 主题页、11 条原则文案、DESIGN.md/SKILL.md 可原样迁移（把 Tailwind/React 代码示例换成 NSH TSX 示例）。10 语言是巨大的翻译资产，建议先 zh/en 两语，其余按需。
- 现有证据：`apps/web/src/components/docs/catalog/*` 有 33k 行 demo/缩略图实现；`docs/` 09 章设计文档、对比文档可保留。

### 4.7 Skill / CLI / 52 条审计

- **SKILL.md**：保留 11 原则 + 三路径分流 + CLI/URL 地图，改写成 NSH 术语（`nsh add`、theme.json、look、`nsh/base`）。
- **`tone.mjs` 静态审计（TONE-001..024）**：NSH 没有 CSS，规则需重定义为"TSX 类名/`style` 对象"检查器：`transition-all` 仍适用（TONE-001）；禁用 Tailwind 默认调色板与硬编码颜色（TONE-011/015，但注意 `style` 里的 `#hex` 也应禁）；禁用 `font-bold`（TONE-003）；12pt 地板（TONE-009）；玻璃/`backdrop-blur` 误用（TONE-007/023）；原生 `alert` 模式（TONE-019，NSH 里用 `ToneConfirmDialog`）；嵌套卡片/垂直居中跳变（TONE-020）；`--tone-` token 名称可保留为主题 token 前缀（如 `tone-bg` 不行，因为 token 名不能含 `--`…实际上自定义 token 名可以是 `tone-bg`，类写 `bg-tone-bg`——命名策略需在 token 生成时决定，建议保留短名如 `bg-primary` + 其余 `tone-*` 前缀，或统一 `tone-` 前缀映射）。`tokens --slice`、`css --slice`（输出 NSH 样式片段/look 代码）、`principles`、`plan`、`scaffold`、`search/api/recipe/guide` 均可保留为离线内容查询；`verify` 的 CDP 检查替换为 `nsh test`/截图；`handoff`/`compare` 可保留流程。
- **TONE-VIS（16）**：可映射为 `nsh test` 断言 + 真实目标截图 + 源码守卫（对比度、字体、12pt、嵌套卡片、44pt、溢出、深色层级、双语泄漏）；`tokens` 检查改为检查 `theme.json` 必含 token。
- **TONE-MOT（12）**：部分移入 `nsh test`（时钟暂停 `clock.fastForward`、reduced/instant 模式跑 fixture、断言 final state/布局文本），scale-from-zero/过渡属性等改为源码扫描 + 运行时动画值断言；无 CDP，不能保留原实现。

### 4.8 测试

- 参照 `examples/nsh-gallery-ui/tests`：一个独立 NSH 测试应用（`tests/nsh.json`、`tests/App.tsx`）打开各 fixture，`nsh test --target macos --target web --target tui`。
- 纯逻辑单测（Bun/Node）：token 对比度/单调性/几何/弹簧解析/数字格式化/颜色转换/圆角同心公式（对应 Tone `validate.ts`、`computeSpringMetrics`、`squircle.ts`）。
- 守卫测试：look/组件源码禁止颜色字面量、禁止 Tailwind 默认色、禁止 `transition-all`、要求每个 `nsh/base` 组件用 look 包装（对应 `gallery-ui-colors.test.ts`）。
- 视觉：真实目标 `app.screenshot()` 采集 + 人工/外部图像 diff（NSH 无内置快照 diff）；Playground 单模块内联器守卫（如有 playground）。

---

## 5. 建议的目标架构

```
tonenote-nsh/                     # 未来项目目录结构（建议）
├── nsh.json                      # TSX nshm 清单：name/version/nsh/exports（tone, tone/icons, tone/charts, tone/genui …）
├── tsconfig.json
├── theme/
│   ├── tone.theme.json           # 生成物：shadcn cssVars（light/dark/theme）——唯一给 nsh.json "theme" 指向
│   ├── tailwind.json             # 生成物：给 nsh.json "tailwind" 的扩展（fontSize/fontFamily/radius/shadow/ease/blur…）
│   └── schema/                   # 从 packages/tokens/src/schema 迁入（palettes/elevation/glass/geometry/motion/validate）
├── scripts/
│   ├── build-theme.ts            # schema → theme.json + tailwind.json + contrast 校验
│   ├── build-icons.ts            # lucide 子集 → SVG/路径数据
│   └── audit.ts                  # NSH 版 tone.mjs（静态规则 + 文档切片输出）
├── src/
│   ├── index.ts                  # 公共导出
│   ├── theme.ts                  # token() 包装、setTheme 组合、预设/OKLCH 派生、ThemeController（density/fontSize/radius/weight/motion）
│   ├── finishes.ts               # 阴影/玻璃/渐变/bevel 常量（light/dark 选择）
│   ├── motion.ts                 # 时长/缓动/弹簧/转场预算、resolveTransition
│   ├── runtime.tsx               # context：locale、motion mode、density、messages
│   ├── icons.tsx                 # ToneIcon + 子集
│   ├── lib/                      # format 数字/日期/安全 href、ime 守卫、presence、focus、floating 辅助
│   ├── looks/                    # 对应 nsh-gallery-ui/look/*：button/field/listbox/menu/overlay/tabs/choice/surface/meter/disclosure/nav/plot/…
│   ├── ui/                       # 116 个 Tone 原子（包装 nsh/base + 组合 + Canvas）
│   ├── patterns/                 # 13 patterns + 其他 88 entries
│   ├── charts/                   # 13 图表（Plot + Canvas）
│   ├── ai/                       # 10 AI 组件 + 流式 Markdown
│   ├── blocks/                   # 10 整页 Block
│   ├── editorial/ mobile/ glass/ fluid/ shells/ empty-state/ avatar/
│   └── genui/                    # 可选：json-render 移植（catalog/spec/renderer/stream/channels）
├── docs-site/                    # Astro 静态站（MD + .md + llms.txt + llms-full.txt）
│   ├── demos/                    # 实时 NSH demos（nsh build --release → web player）
│   └── playground/               # nsh-playground.wasm 内联编译
├── skills/tone-ui-nsh/           # SKILL.md + references（原则/组件 API/recipes）
├── tests/                        # NSH 测试应用 + 逻辑单测 + 守卫
└── gallery/                      # 组件画廊/验收应用（nsh run）
```

---

## 6. 分阶段路线图（粗略）

> 规模：Tone 原版 179k 行 React/CSS。NSH 版组件体量通常会小于 React 版（无 CSS 文件、无样式库），但需要自建的部分（presence、图表、拖拽、GenUI 纯 TS）会抵消一部分。以下为相对工作量，不是承诺工期。

| 阶段 | 内容 | 验收 | 相对工作量 |
|---|---|---|---|
| **P0 地基** | schema→theme.json/tailwind/finishes/motion 生成管线；ThemeController（画布/强调色/密度/字号/圆角/深色/instant）；`ToneApp` 根；`ToneIcon`；`looks/` 首批（button, field, listbox, menu, overlay, surface, choice, tabs, meter, disclosure）；约 20–25 个核心原子（Button, Input/Field, Card, Badge, Checkbox, Switch, Radio, Tabs, Select, Dialog, Sheet, DropdownMenu, Popover, Tooltip, Toast/Toaster, Accordion, Slider, Progress, Skeleton, Spinner）；NSH 测试 harness + 颜色字面量守卫 + token 对比度单测；gallery 应用骨架 | `nsh test` 通过；浅/深色 + 桌面/触摸截图齐全；`nsh check` 无 unknown class；token 对比度校验通过 | 基准 1× |
| **P1 原子全覆盖** | 剩余 49 个 base 包装 + 51 个组合组件；16 个自建里先做 presence/segmented-control/progress-ring/rolling-number/qr-code/lightbox/tour/transition-panel；表单体系（form、field、tag/mention/otp/number/color/calendar/date/time）；overlay 全套（command-dialog、drawer、sheet、confirm、context、hover-card）；nav 全套 | 116/116 原子可用；每个组件至少一个测试 fixture + 状态（default/hover/active/focus-visible/disabled/loading/invalid/dark/reduced） | 约 2.5–3× |
| **P2 数据 / AI / 复杂件** | charts 13（Plot + Canvas）、data-grid→DataTable 适配、virtual/无虚拟列表、rich-text-editor 封装、prose/TextView 排版、ai 10 组件 + ai-stream、glass 9、mobile 7、fluid 3、editorial 13、shells、empty-state；重活：signature-pad、arc-slider、wheel-picker、morph-card、page-transition、hover-highlight、animated-list | 复杂交互（手势、拖拽、滚动监听、流式）在 iOS/Android/macOS/web 至少各验一遍 | 约 2–3× |
| **P3 模式与 Blocks** | patterns 13（Kanban、PermissionMatrix、ApiKeyList、PricingTable、PropertyInspector、MasterDetail、FilterBar、NotificationCenter、ActivityFeed、SplitPane、Shortcut*、DateRangePicker、FieldGroup）；10 个整页 Block；4 个示例页 archetype | 204 文档条目全部有可运行 demo；4 类页面在 1440×900 与 390×844 无溢出/错位 | 约 1.5–2× |
| **P4 生态与交付** | Astro 文档站（zh/en 起步）、live demos + Playground、`llms.txt`；`SKILL.md` + `references`；NSH 版 `tone.mjs`（静态 24 规则 + 内容查询 + scaffold + handoff）；发布 TSX nshm（Git tag / crates.io 存根）+ 安装说明；可选：GenUI/json-render 移植（评估 QuickJS 性能，必要时 Rust nshm）、sdk 剩余行为 | 新应用 `nsh add` 后 10 分钟能出 Tone 风格页面；`audit` 0 MUST 违规；AI skill 可用 | 约 1.5–2×（不含 GenUI；GenUI 单独 1× 左右） |
| **P5 打磨** | 全平台巡检（TUI 的降级主题、Linux/GPUI 玻璃降级、Android<12、iOS 滤镜）、性能（`:trace` item 数、列表虚拟化）、a11y 实测（VoiceOver/TalkBack/键盘）、多语言（剩余 8 语）、视觉回归、迁移对照文档 | 与 Tone UI 截图逐项对照清单（light/dark × desktop/mobile × 每组件状态） | 约 1× |

**关键排序原则**：先把"Token → theme.json → look → base 包装"的管线跑通（P0），它决定后面 100 多个组件是否同构；GenUI、多语言站点、Vue/Vanilla/原生导出这类"生态层"放在最后或按需，不要阻塞组件本体。

---

## 7. 风险与需要拍板的问题

### 7.1 技术风险（按影响排序）

1. **`nsh/base` 缺口需要上游协作**：缺 Listbox 公开组件、通用 FocusScope、声明式 Presence、环形 Progress、`AnimatePresence` 等价物，且行为缺陷按 NSH 指南应提 PR 到 `longbridge/nsh`（Apache-2.0），不应在组件库里绕。**建议：尽早梳理缺口清单，评估哪些先提上游 PR、哪些用 TSX 组合绕过**（例如 `Listbox` 可先用 `Select/Combobox` 内部语义或自建 roving focus；`Presence` 可自写；环形进度走 Canvas）。
2. **多轴主题在 NSH 的模型差异**：Tone 的 8 个 root attribute 切轴在 NSH 里没有属性选择器/子树变量。用 `setTheme` 改 number token 是全局且要重建整个 theme 对象；局部密度/字号需要组件 props/context 二次实现。**建议在 P0 就定死 ThemeController API**，并确认 `setTheme` 在六端（尤其 iOS/Android 宿主）的表现。
3. **字体（尤其 CJK）体积与授权**：Inter/Instrument/IBM Plex 可随库分发；MiSans VF/HarmonyOS Sans/OPPO Sans 体积大且 NSH 无 unicode-range 按需加载。**需拍板：默认系统 CJK 还是随包分发/可选字体包**；同时核对各字体授权条款（MiSans/HarmonyOS Sans/OPPO Sans 均为免费商用但需遵守各自许可）。
4. **依赖库替代的真实工作量**：Tone 中重度依赖 TanStack Table/Virtual（data-table 1,120 行 + data-grid 2,058 行）、TipTap（rich-text-editor）、dnd-kit（Kanban/审批卡/排序）、xyflow（AgentGraph）、shiki（code-block）、date-fns/@internationalized/date（calendar/date-picker/date-range）、culori（color-picker）、number-flow、ufuzzy。NSH 的 `DataTable`、`RichEditor`、`TextView`（代码高亮）、`Plot`、`ColorPicker`、`Calendar` 能吃掉一大块，但 **Kanban/AgentGraph/拖拽排序/虚拟网格/日期范围选择** 基本要自建或简化。建议 P0 做一次"依赖替代 spike"，逐个验证 NSH base 能力边界。
5. **QuickJS 性能**：GenUI 的流式解析/校验/大 spec、data-grid 排序过滤、图表大数据量、富文本编辑在 QuickJS 无 JIT 下可能成为热点。NSH 指南：重计算放 Rust（nshm）或原生组件；`nsh test --trace` 量 item 数/耗时。
6. **平台效果降级**：玻璃（Linux/GPUI 无 blur，Android<12、iOS 系统材质近似）、滤镜（iOS 视图受限）、渐变文字（iOS 无）、阴影（Android 需背景）、`maskImage`/渐进模糊（GPUI 无）、`corner-squircle` 自定义指数（仅 continuous 开关）。Tone 是 solid-first，核心视觉（中性画布、1px 细边、哑光阴影、连续圆角）可保；**媒体玻璃、渐进模糊、渐变文字只能做"有则增强，无则实色"**。TUI 需要单独设计单元格降级主题（NSH TUI 自带语义映射）。
7. **文档站与 SEO**：NSH web 产物无 SSR/SSG，SEO 依赖 Astro 站壳；如果坚持"全 NSH 应用文档站"，SEO/首屏/搜索成本高。建议沿用 NSH 官方的 Astro + web player 模式。
8. **分发机制不成熟**：TSX nshm 无注册表、无 shadcn 式 copy-in、npm 依赖不能在 nshm 内解析；`nsh add` 需要 Git tag 或 crates.io 存根 crate（NSH ≥0.9）。主题合并需要用户手动在 `nsh.json` 的 `"theme"` 指向库的 theme.json 并复制 `"tailwind"` 扩展——体验上可以做 `tone init`（脚本写配置）来补足，但这是产品层面的额外工作。
9. **许可证/归属**：Tone MIT、NSH Apache-2.0，保留版权与致谢即可；Lucide ISC；字体 OFL/厂商许可需随分发附带。

### 7.2 需要你拍板的决策点

1. **目标平台范围**：全平台（iOS/Android/macOS/Windows/Linux/GPUI/Web/TUI）按 NSH 原生能力做适配，还是先桌面 + Web（最接近 Tone 现有体验，效果最全），移动端/TUI 后置？——影响 look 设计是否第一版就引入指针/触摸双套与降级。
2. **"毫无保留"的边界**：
   - 88 个模式/Blocks、10 个整页 Block、13 图表、GenUI（52k 行）是否都进第一版？建议核心库（tokens + 116 原子）先发布，patterns/blocks/GenUI 作为后续子包或独立 nshm（`tone/ui`、`tone/blocks`、`tone/genui`）。
   - GenUI/json-render 要不要保留？保留的话先用 TSX 纯 TS 引擎验证 QuickJS 性能，必要时 Rust nshm。
   - Vue/Vanilla/SwiftUI/Compose/小程序导出与 10 语言文档站：建议**不再复刻**（NSH 统一渲染后是冗余），文档站先 zh/en。是否同意？
3. **是否向 `longbridge/nsh` 提上游 PR**（Listbox、FocusScope、Presence、环形 Progress、Scoped Theme、`isComposing` 支持等），还是全部在外部组件库自建？上游贡献能减少长期维护，但节奏受 NSH 维护者约束（ARC 指南要求新方向先与维护者达成一致）。
4. **CJK 字体策略**：系统字体默认 + 可选字体包，还是默认打包 MiSans VF？
5. **库的命名与归属**：Tone UI for NSH / NSH Tone / 自有品牌？是否复用 `TN-BRAND-111` 品牌资产与 `tonenote.app` 参考宇宙；许可证选 MIT（与 Tone 一致）还是 Apache-2.0（与 NSH 生态一致）？
6. **交付形态**：可安装的 TSX nshm（`nsh add`）+ 独立文档站 + skill；是否也提供 `tone init` 脚手架写入 `nsh.json` 的 theme/tailwind 配置？

---

## 附录 A：React 依赖 → NSH 替代对照

| Tone 依赖 | 用途 | NSH 替代 | 风险 |
|---|---|---|---|
| `@base-ui/react`（15 个部件） | 无样式交互原语 | `nsh/base` 对应组件（Dialog, Menu, Select, Combobox, Tabs, Accordion, Checkbox, Radio, Switch, Slider, Popover, Tooltip, HoverCard, Field/Form 自建） | 低（行为已覆盖）；Field/Form 需自建 |
| `motion/react`（72 处） | 进入/退出/布局/手势动画 | 过渡类 + `createMotion` + `LayoutAnimation` + `sharedElement` + `createAnimatedValue` + `pan` | 中：无 AnimatePresence、`layoutId` 需改造 |
| `lucide-react`（79 处） | 图标 | 自建 `ToneIcon` + SVG 子集 + `Image tintColor` | 低 |
| `@floating-ui/react` | 定位/翻转/偏移 | `nsh/base` 弹层自带定位；`useFloatingPosition` 不再需要 | 低（自定义浮层需自查） |
| `clsx` + `tailwind-merge` | 类合并 | 不需要（NSH 后者胜）；保留纯函数拼接类名 | 低 |
| `@tanstack/react-table` | 无头表格 | `nsh/base` `DataTable`（虚拟、列操作、排序、选择、键盘、上下文菜单） | 中：API 不同，data-grid 功能要对齐 |
| `@tanstack/react-virtual` | 虚拟列表 | `List`/`DataTable`/`Tree`/`Command` 虚拟化 | 低 |
| `@tanstack/react-form` | 表单状态 | signals 自建表单 | 中 |
| `embla-carousel-react` | 轮播 | `nsh/base` `Carousel` | 低 |
| `@use-gesture/react` | 手势 | `pan/pinch/rotation` + 触摸事件 | 中 |
| `@tiptap/*` | 富文本 | `RichEditor`（自研 schema/插件） | 高：插件生态不可复用 |
| `shiki` | 代码高亮 | `TextView` 代码高亮 + theme `syntax` 颜色 | 低–中 |
| `date-fns` / `@internationalized/date` | 日期 | `Calendar/DatePicker/TimeField` + `nsh/i18n`；范围选择/日期工具自建 | 中 |
| `culori` | 颜色转换/OKLCH | 自写 OKLCH↔sRGB 小函数（`theme-engine` 本来就有公式） | 低 |
| `react-dropzone` | 拖放上传 | `DragAndDrop` props + 文件选择能力 | 中 |
| `@number-flow/react` | 数字滚动 | 动画值 + 自建 | 低 |
| `@leeoniya/ufuzzy` | 模糊搜索 | 自写（Command 内置过滤/搜索，fuzzy 可按需） | 低 |
| `@dnd-kit/react` | 拖拽排序 | NSH `DragAndDrop` props 或手势自建 | 高 |
| `@xyflow/react` | 节点图（AgentGraph） | Canvas 自建或简化 | 高 |
| `nanoid`/`uuid` 等 | 杂项 | `crypto` 标准模块 | 低 |

## 附录 B：关键证据文件

**Tone（tonenote）**
- `registry/systems/brands/tone/DESIGN.md` §1–§9 · `pack.json` · `SKILL.md`
- `packages/tokens/src/schema/{palettes,elevation,glass,geometry,motion,validate}.ts`
- `registry/systems/brands/tone/styles/00..07*.css`（10 个切片）· `tokens.css`（5,520 行）
- `registry/systems/brands/tone/modules/{motion-tokens,glass,runtime,portal,shells,format,mobile}.tsx|ts`
- `registry/systems/brands/tone/modules/ui/*.tsx`（116）
- `apps/web/src/components/docs/catalog-index.ts`（204 条目）· `apps/web/src/components/system/system-topics.ts`（39 主题）
- `packages/core/src/{theme-engine,audit,squircle,principles}.ts` · `packages/json-render/src/**` · `packages/sdk/src/**`
- `skills/tone-ui/scripts/tone.mjs` · `scripts/motion-audit-core/rules.ts` · `scripts/skill-cli/**`

**NSH**
- `website/docs/{tailwind,styling,animation,accessibility,fonts,jsx-and-components,reactivity,nshm,web,project-structure,design-guides,coding-guides,goals,architecture,cli,testing-and-trace}.md`（共 59 篇）
- `website/modules/tailwind-reference.md` · `website/modules/style-reference.md`
- `docs/dev/{styles,animation,components,extensions,js-modules,web,signed-packages,repository-map,tooling}.md`
- `skills/nsh/**` · `skills/nsh-design-guides/**`
- `examples/nsh-gallery-ui/README.md` · `theme.json` · `finishes.json` · `theme.ts` · `look/*` · `tests/**` · `css.js`
- `examples/gallery/{nsh.json,App.tsx,ui.tsx,lucide.ts,icons.tsx}`
- `crates/nsh-base/src/lib.rs`（导出面）· `crates/nsh-base/src/default-theme.json` · `crates/nsh-core/src/tailwind/**`
- `website/`（Astro 站、demos、playground 内联器、llms 生成）
