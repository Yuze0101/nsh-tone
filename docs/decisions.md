# decisions.md — 决策记录（ADR）

> 规则：任何范围、架构、取舍的决策都追加在这里（编号递增，不删旧条目）；推翻旧决策时新增一条并把旧条目标记 `Superseded by D-xxx`。执行中的新假设写进 `STATUS.md`「假设记录」。

## 已确认决策（2026-12-24 用户逐项确认）

### D-001 目标平台：全平台
- **决定**：覆盖 NSH 全部目标（iOS / Android / macOS / Windows / Linux / GPUI / Web / TUI）。
- **影响**：look 层从第一天考虑指针/触摸两套尺寸与交互；TUI 需要单元格降级主题；玻璃/滤镜按平台降级。
- **来源**：用户回答"全平台"。

### D-002 交付边界：全套交付，不做冗余端适配
- **决定**：核心库（tokens + 116 原子）、88 模式/Blocks、GenUI（json-render 移植）、Skill / 审计 CLI / 文档站**全部**做 NSH 版。
- **不做**：Vue 38 SFC、Vanilla 运行时、SwiftUI / Compose / Flutter / React Native / ArkUI / 微信小程序 token 导出与原生 GenUI 渲染器、shadcn registry、CDP inspector——NSH 一次编写已渲染六端，这些属冗余。
- **注意**：GenUI 的 spec/catalog/安全模型保留（进 W-14）；Tone 的 `packages/sdk` 行为与 `nsh/base` 去重后保留未覆盖部分（进 W-15）。
- **来源**：用户选择"全都要，不做冗余端适配"。

### D-003 NSH 缺口策略：先 fork 定制，稳定后再回馈上游
- **决定**：fork `longbridge/nsh` 到 `vendor/nsh` 做定制（补 `nsh/base` 行为缺口与效果能力）；稳定后把改动以 PR 形式发回上游。
- **缺口清单**：Listbox、FocusScope、Presence、环形 Progress、子树主题作用域（此项改为库内方案，见 D-009）、IME `isComposing`（待实测）、自定义 superellipse 指数、渐进模糊、渐变文字跨端。
- **来源**：用户回答"我们先 fork NSH 定制，没有问题了后面稳定了再发 PR"。

### D-004 CJK 字体：四套全内置，按 feature 可加可不加
- **决定**：拉丁三套（Instrument Sans / Inter v4.1 / IBM Plex Mono）随库分发；CJK 四套（MiSans VF / HarmonyOS Sans / OPPO Sans / 系统字体）全部内置，做成可按 NSH feature 加/不加的字体包。
- **待细化**：feature 的组织与打包方式（见 Pending P-004）；各字体授权文件随包附上（MiSans / HarmonyOS Sans / OPPO Sans 为厂商免费商用许可，需按其条款分发；Inter/Instrument/IBM Plex 为 OFL）。
- **来源**：用户回答"四套都内置，可以按照 feature 加或者不加"。

### D-005 品牌命名：NSH 生态命名
- **决定**：不沿用 Tone UI 官方品牌；采用 NSH 生态命名（如 NSH Tone / `nsh-tone`），设计语言源自 Tone UI 并在致谢中标注（MIT 归属保留）。
- **待定**：精确库名、包名、仓库名（Pending P-001）。本文档暂以占位名 `nsh-tone` 指代。
- **来源**：用户选择"NSH 生态命名"。

### D-006 开源许可：MIT
- **决定**：项目主许可为 MIT（与 ToneNote 一致，便于直接复用/改写其 token schema、设计文档与文案）；保留对 Tone UI（MIT）、NSH（Apache-2.0）、Lucide（ISC）及各字体的致谢与许可声明。
- **来源**：用户选择"MIT"。

### D-007 交付形态：单 nshm + 子路径 exports + init 脚手架
- **决定**：一个 TSX nshm 包（占位名 `nsh-tone`），用 `exports` 拆子路径（`nsh-tone`、`/blocks`、`/charts`、`/genui`、`/icons` 等）；配 `init` 脚手架自动把 `theme.json` 与 `tailwind` 扩展写入应用的 `nsh.json`。
- **背景**：NSH 无组件 registry，主题需要消费方在 `nsh.json` 的 `"theme"` 指向库的 theme 文件并合并 `"tailwind"` 扩展。
- **来源**：用户选择"单 nshm + 子路径 + 脚手架"。

### D-008 文档站：Astro + NSH web player，zh/en 起步
- **决定**：沿用 NSH 官方做法——Astro 静态站（Markdown 源、每页 `.md`、`llms.txt` / `llms-full.txt`），组件 demo 用 `nsh build --release` 编成 web 模块跑在 web player 中，Playground 用 `nsh-playground.wasm`；语言先 zh/en，其余 8 语后置。
- **不选**：纯 NSH web 应用做文档站（无 SSR/SSG，SEO/首屏成本高）。
- **来源**：用户选择"Astro + web player，zh/en 起步"。

### D-009 子树级局部主题：库内 context 做局部覆盖
- **决定**：全局换肤用 `setTheme` 改 number token；库内提供 `ToneThemeScope`（context）支持在子树上覆盖密度 / 字号 / 圆角 / 动效模式；look 层从 context 取值而非只读全局 token。不改 NSH 核心。
- **待确认**：深浅色是否也要局部覆盖（Pending P-002）；默认按"全局"。
- **来源**：用户选择"库内 context 做局部覆盖"。

### D-010 仓库组织：当前目录单仓 monorepo + vendor fork
- **决定**：`/Volumes/DevData/nsh-tonenote` 为 monorepo 根，包含 `packages/tone/`（库本体与 theme）、`docs-site/`、`skills/`、`tests/`、`gallery/`、`scripts/`、`docs/`；fork 的 NSH 放同仓 `vendor/nsh/`，便于一起改与版本锁定。
- **来源**：用户选择"当前目录单仓 + vendor fork"。

### D-011 实现语言：TSX 为主，行为缺口进 fork 的 nsh-base
- **决定**：组件、look、主题运行时、模式/Block、GenUI 引擎以 TSX 为主（NSH 的 shadcn 式写法：`nsh/base` 行为底座 + TSX 包装/组合 + look 样式对象 + `theme.json` token + finishes/motion 常量）；行为缺口补在 `vendor/nsh` 的 `nsh-base`（Rust）；只有实测性能热点（如 GenUI 大 spec、大图表、大虚拟网格）才下沉 Rust nshm。
- **来源**：用户先问"NSH 的 shadcn 组件库都是怎么写的"，确认上述写法后选择"TSX 为主，行为缺口进 fork 的 nsh-base"。

### D-012 验收基准：macOS 首个验收，Web 做演示
- **决定**：macOS 桌面作为首要开发/验收平台；Web 作为文档站与演示平台；Windows / Linux / iOS / Android / GPUI / TUI 在里程碑节点验收并修降级。
- **来源**：用户选择"macOS 首个验收，Web 做演示"。

### D-013 还原度标准：极致还原，fork 里补效果
- **决定**：Tone 的特有效果在 fork 的 NSH 里补底层能力，而不是接受近似——包括 G² 自定义圆角指数 1.75 / 1.06、渐进模糊、跨端渐变文字等。
- **来源**：用户选择"极致还原，fork 里补效果"。

### D-014 第一步：P0 地基 + 首批核心原子
- **决定**：动手时先做 P0（theme 生成管线 → ThemeController → look 基础设施 → ~20–26 核心原子 → gallery + 测试骨架），跑通一条完整链路再铺量。
- **当前**：用户明确"P0 先不要开始"；启动以用户明确指令为准。
- **来源**：用户选择"P0 地基 + 首批核心原子"，随后要求"先把这些协议建好 p0 先不要开始"。

### D-015 P0-1 缺口验证结论（W-02 spike，2026-12-24）
- **决定**：
  - `vendor/nsh` 固定上游 `longbridge/nsh@855df3a`（本地分支 `nsh-tone`）；P0 阶段不立即改 fork。
  - **已覆盖，直接用**：IME `onCompositionChange({composing,text})`（Input 已暴露，iOS/Android/macOS/Linux/Windows/Web 实现；Windows/Linux `onChange` 只报已提交文本）；渐变文字 `backgroundClip:"text"`/`bg-clip-text`（iOS/macOS/Android/Linux/Windows/Web 渲染，GPUI 首色、Windows 顶层、TUI 逐字符降级）；渐进模糊 = 多层 `backdropFilter` + `maskImage` 官方配方（Linux/GPUI 无 backdropFilter、GPUI 无 maskImage → 实色/渐变降级）；`setTheme` 全局换肤 + 响应式 `token()`（实测可用）。
  - **库内实现，不改 fork**：`ToneThemeScope` 用 TSX `context()` 覆盖密度/字号/圆角/动效（颜色仍走 token/全局 setTheme；深浅色局部见 P-002）；`Presence` 小工具基于 `createMotion().play/stop + reduceMotion`（参考 `nsh-gallery-ui/popup.tsx` `createPresence`）；`ProgressRing` 用 `<Canvas>`（P1）；自定义通用列表优先 `Select`/`Combobox`（内部 `listbox.rs` 状态机）/`Command`，需要时再 fork 导出；模态用 `Dialog`/现有浮层自带焦点作用域与归还，不手写 FocusScope。
  - **P0 后 fork 补丁候选（W-08）**：精确 `superellipse` 指数参数（Tone 默认 1.75、胶囊 1.06、预设 1.5/1.9/2；NSH native 固定 0.6 平滑与 Tone JS squircle 同算法、web 固定 1.7，仅胶囊/预设指数表达不了）；公开 `Listbox` 原语（若多处需要）。
- **证据**：`docs/spikes/gaps.md`；运行时 spike `docs/spikes/app/`（`nsh check` 通过、`nsh test` 2/2 通过）。
- **来源**：P0-1 任务；解决 Pending P-003、P-005 的架构判定。

### D-016 Theme 生成管线与 token 命名（W-03，2026-12-24）
- **决定**：
  - `theme/schema/` 迁入 Tone `packages/tokens/src/schema/`（elevation/geometry/glass/motion/palettes/validate 原样，MIT 许可随附 `theme/LICENSE-tone`），另增 `semantic.ts`（Tone `build-tokens.ts` 中非 schema 的语义常量：fonts/leading/tracking/weights/text sizes/spacing/z/icon/shell/glass 数值/ durations、overlay 色、chart 色板、secondary、responsive 参考值）和 `tone-token-names.json`（362 个 `--tone-*` 名称清单，用于覆盖率守卫）。
  - 生成器 `scripts/build-theme.ts` → `packages/tone/theme/{tone.theme.json,tailwind.json,contrast-report.json,contrast-report.md}`；`--check` 校验产物不过期；`node --test tests/theme.test.ts` 7 项测试；`tests/theme-check/` 验证应用（`nsh check` 无 unknown class、`nsh test` 2/2）。
  - **命名**：NSH 内置 shadcn token 保留标准名并用 `var(--tone-*)` 引用原始 token（background←bg、foreground←ink、card←bg-card、popover←bg-popover、primary、secondary、muted←bg-muted、accent←secondary、destructive←danger-solid、border、input←border-strong、ring、chart-1..5、sidebar-*、radius）；所有 Tone 原始 token 统一加 `tone-` 前缀 1:1 保留（`--tone-bg`→`tone-bg`、`--tone-radius-md`→`tone-radius-md`）；Tone `--tone-font-*`→NSH `font-*`（NSH 只认 `font-*` 为字体 token）；NSH radius 步进 `radius(-sm/md/lg/xl/pill)` 同步输出。
  - **表达不了的 token 明确归类**（报告 `excluded`，共 44/362）：阴影/玻璃渐变/复合 shadow → `finishes.ts`（W-04，因 light/dark 不同不能放静态 tailwind 扩展）；`ease-*`/`leading-*`/`tracking-*` → `tailwind.json` 对应 scale；`text-display-*` 与 `clamp()/env()/ch` → `semantic.ts` 参考值 + W-04 helper；`corner-shape` → looks + W-08。其余 318 个 token 进 theme/tailwind。
  - 对比度：直接复用 `validate.ts`（与原版完全一致：4 个 canvas 校验通过）；生成器另做 52 条默认画布 WCAG/APCA 检查全 PASS（如 light ink/bg 19.90:1、APCA 105.9；dark 18.96:1、APCA 104.4）。
- **待确认**：`tone-*` 前缀命名如用户倾向其他方案（如短名），只需改生成器映射；记入 STATUS 假设。
- **证据**：`scripts/build-theme.ts`、`theme/schema/`、`packages/tone/theme/`、`tests/theme.test.ts`、`tests/theme-check/`。

### D-017 主题运行时与 ThemeController（W-04，2026-12-24）
- **决定**：
  - NSH `setTheme` 是整份替换、未给 token 回落到 NSH 默认主题，因此每次切换都从生成的 `BASE_TONE_THEME` + 派生覆盖合成完整 `cssVars`（`composeToneTheme`）再 `setTheme`；切换后所有 `tone-*` 与内置别名（`background`/`primary`…）即时生效。
  - `ToneThemeController`：`setCanvas`（neutral/sand/slate/paper）、`setAccent`（首批 6 个精选 preset：obsidian/terracotta/cobalt/forest/indigo/crimson，或任意 `#rrggbb` 走 OKLCH 派生）、`setDensity`（compact/default/spacious）、`setFontSize`（12–20）、`setRadius`（none/sm/md/lg/full）、`setFontWeight`（light/normal/bold）、`setMotion`（full/reduced/instant）、`set({...})`、`reset()`、`derive()`、`apply()`；配置存于名为 `configSignal` 的 NSH signal，可响应式读取（`toneThemeConfig()`）。
  - 派生逻辑移植自 Tone `theme-engine.ts` + `color.ts`（MIT）：4 画布 × 6 强调 × light/dark 的 accent/status/switch 校准与 WCAG 守卫；自定义 hex 走 OKLCH 派生（色彩夹在 C 0.06–0.18、L 钳制；单色走 mono 分支；纯度不足回落 obsidian .24/.9 区间）；status 组按 `deriveCalibratedStatusGroup` 按画布重校准（种子用 Radix 家族）；`tone-chart-4` 跟随 accent。禁用纯色字面量逻辑/预设数据由生成器写入 `packages/tone/src/generated/`，确保 nshm 自包含（文件不出包）。
  - `ToneThemeScope`（`runtime.tsx`）用 TSX `context()` 覆盖 **density / fontSize / radius / fontWeight / motion** 五轴；未设轴继承外层 scope 再回落到全局配置；深浅色仍为全局 `setColorScheme`（D-009，P-002 未决）。look 层通过 `useToneScope()` / `useToneMetrics()` / `useToneMotion()` 读取并生成 `style`（NSH 无子树 CSS 变量）。
  - `finishes.ts`：阴影/bevel/玻璃（来自 elevation/glass schema 生成的 `finishes-data.ts`）按 `colorScheme()` 取 light/dark；提供 `toneFocusShadow`/`toneInputFocusShadow`/`toneDangerFocusShadow`（把 `var()`/`color-mix()` 解析成具体 `rgba()`，因主题 token 不承载阴影）、`toneGlassStyle(kind, {clarity})`、`toneBackdropFilter`。Tone solid-first：默认表面不玻璃，仅浮层/媒体小控件用玻璃；Linux/GPUI 等降级由 look/平台层处理。
  - `motion.ts`：从 motion schema 生成 durations/easings/springs；`resolveTransition(mode, spec)`：instant→0ms linear；reduced（或系统 `reduceMotion()`）→120ms `out` 无弹簧位移；full→指定时长/缓动（默认 160ms `out`）或弹簧 `{stiffness,damping,mass}`；`toneTransitionStyle`/`toneSpringTimingFunction`。全局 motion=instant/reduced 同时改写 theme 里的 `tone-dur-*` 数值（0 / 120ms，skeleton 保留 1600）。
  - P0-4 额外：`ToneApp` 根容器（`flex-1 bg-tone-bg font-sans` + 默认 scope）。
- **验证**：`tests/runtime-check`（path 依赖 `../../packages/tone`）`nsh check` ✅、`nsh test` 4/4 ✅（4 画布、6 强调、light/dark、自定义 hex AA、五轴、嵌套 scope、finishes/motion）；`node --test tests/color.test.ts` 6/6；`node --test tests/theme.test.ts` 7/7；`build-theme --check` 通过。
- **假设**：验收所说「6 强调」取 Tone `TONE_ACCENT_PRESETS` 前六个；其余 61+ 预设与 6 个 palette family 未纳入 P0（P1 可扩展生成器）。记入 STATUS 假设。
- **证据**：`packages/tone/`（nsh.json、src/*、README.md）、`tests/runtime-check/`、`tests/color.test.ts`、`scripts/build-theme.ts`。

### D-018 look 基础设施与首批 10 个 look 家族（W-05，2026-12-24）
- **决定**：
  - `packages/tone/src/looks/` 按 nsh-gallery-ui 模式：look 函数返回可展开到 `nsh/base` 组件的响应式 getter 对象（`style`/`hoverStyle`/`activeStyle`/`focusVisibleStyle`/`disabledStyle`/`selectedStyle`/`class`/`hitSlop`）或部件样式（`trackStyle`/`indicatorStyle`/`indicatorClass`）。
  - `common.ts` 统一 `useLookAxis()`：读取最近 `ToneThemeScope` 的 `useToneMetrics()` + `useToneMotion()`、`platform` 指针/触摸（`hitSlopFor` 44pt 触摸目标）、`transitionStyle`（尊重 reduced/instant）；提供 `focusRing()`（`toneFocusShadow`）、`inputFocusRing()`、`dangerFocusRing()`、`alphaOf`。
  - 视觉取自 Tone token/配方：按钮 6 variants × xs–lg/icon（primary 用 `primary` + bevel，accent 用 `accent-solid`，destructive 用 `danger-solid`，secondary 凸起纸面，ghost/link，按压 scale 0.98）；field/input 用 `border-control`/`bg-input`/`input-trough` + accent 聚焦双环（invalid 用 danger）；listbox 选单/弹层/选项；menu 弹层/手机 Sheet/项/分隔/分组标题；overlay（backdrop 用 `scrim`，dialog/popover/sheet/toast/notice 用 popover 纸面 + elevation 阴影）；surface（card/inset/row/divider/文本角色/`glassSurfaceLook`）；choice（checkbox/radio/switch，开态用 `control-accent`、轨道 `switch-track`、thumb `neutral-0`/`switch-thumb-checked` 并平移 travel）；tabs（凹槽轨道 + 凸起 thumb + 下划线指示器）；meter（`Progress` 轨道/填充/状态色）；disclosure（触发行/面板/旋转 chevron）。
  - `glass` 保持 Tone solid-first：默认纸面不玻璃；`toneGlassStyle`/`glassSurfaceLook` 仅作 opt-in（媒体玻璃/浮层）。
  - 守卫：`tests/look-guard.test.ts` 扫描 `packages/tone/src/looks`（含未来 `src/ui`）：禁 hex/rgb/hsl/oklch/color-mix 字面量、任意色类、模板拼接、Tailwind 默认调色板类、命名 CSS 色；注释豁免；并断言 10 个 look 家族文件存在。
- **验证**：`tests/looks-check`（path 依赖）`nsh check` ✅、`nsh test` 3/3 ✅（light/dark 渲染真实 `nsh/base` Button/Input/Select/Checkbox/Switch/Tabs/Progress/Accordion + 卡片/弹层/菜单/玻璃等 `viewStyle` 颜色/圆角/边框断言、交互切换）；`node --test tests/look-guard.test.ts` 3/3；`color/theme` 测试 13/13；`runtime-check` 4/4 仍通过。
- **未覆盖**：真机截图与 hover/focus 截图待 P0-7/W-09 截图脚本与 macOS 验收；`looks/ui` 组件封装在 P0-8 进行。
- **证据**：`packages/tone/src/looks/{common,button,field,listbox,menu,overlay,surface,choice,tabs,meter,disclosure,index}.ts`、`tests/look-guard.test.ts`、`tests/looks-check/`。

### D-019 图标管线（W-06，2026-12-24）
- **决定**：
  - 来源：Tone `TONE_NATIVE_ICON_MAP`（42 个 native key，含 SF Symbol / Material 名）→ Lucide 子集 41 个 SVG（`lucide-static@1.61.0`，与 NSH gallery 生成器同版），原样存放在 `theme/icons/lucide/`（附 ISC `LICENSE`）；`theme/icons/native-icon-map.json` 记录来源与映射（Trash2→trash、CheckCircle2→circle-check、AlertTriangle→triangle-alert、AlertCircle→circle-alert、XCircle→circle-x、Link2→link-2、Sparkles→cpu）。
  - 生成器 `scripts/build-icons.ts` 解析 SVG 元素（path/circle/ellipse/rect/line/polyline/polygon）→ `packages/tone/src/generated/lucide-icons.ts`（`LUCIDE_ICONS` + `LucideName` + `LUCIDE_VERSION`）与 `icon-map.ts`（`TONE_NATIVE_ICON_MAP`、`TONE_NAMED_ICON_SUFFIXES`）；`--check` 校验产物不过期。nshm 自包含。
  - `packages/tone/src/icons.tsx`：`ToneIcon` 用 NSH `<Canvas>` + `Path2D` 原生描边绘制（24×24 网格、默认 stroke 1.5、round caps/joins、不填充）；`size` 接受数字或 `xs/sm/md/lg/xl` = 12/14/16/20/24；`tint` 缺省在 `draw` 内读 `tone-ink` token（响应主题/外观切换）；`absoluteStrokeWidth` 按 Lucide 语义保持屏幕线宽；`toneIconSvgDataUri` 供原生菜单 icon 槽；`toneIconNameFor(nativeKey)`。
  - 25 个导出：`ToneIcon` + 24 个 `ToneIcon*` 具名组件（Bell/Trash/Send/Search/Settings/Refresh/Check/Copy/Sparkles/SunMoon/Lock/Menu/Heart/Bookmark/Folder/Terminal/Download/Upload/Eye/Zap/Shield/Plus/ArrowRight/Layers），与 Tone `icons.tsx` 的 24 个具名图标一一对应。
  - 未做（后置）：Tone 的 24 个 Lucide 动画微交互（`ToneIconBell` 铃铛摆动等 `active/hovered` 动画）P0 仅静态绘制 + 主题响应；需要时 P1 用 `createAnimatedValue` + Canvas 重绘补。
- **验证**：`tests/icons-check` `nsh check` ✅、`nsh test` 3/3 ✅（12/14/16/20/24 与 token size 的 layout 尺寸、30 个 Lucide 名 + 24 个具名组件渲染、主题切换后重绘、dark）；`node --test tests/icons.test.ts` 5/5（产物不过期、41 图标数据有效、42 native key 解析、25 导出、尺寸/许可）；`looks-check` 3/3、`runtime-check` 4/4 仍绿。
- **证据**：`theme/icons/`、`scripts/build-icons.ts`、`packages/tone/src/icons.tsx`、`packages/tone/src/generated/{lucide-icons,icon-map}.ts`、`tests/icons-check/`、`tests/icons.test.ts`。

### D-020 字体包与 feature 组织（W-07，2026-12-24；解决 P-004）
- **发现**：NSH 绑定器拒绝 app 目录之外的资源导入（`the files an app imports ship with it, so move it inside`），TSX nshm 无法用 `import "../fonts/x.woff2"` 随包分发字体（`plugin.rs ship()` 要求路径在 `asset_root` 内）。这是 NSH 的 TSX nshm 资源缺口，记入假设与 W-08/fork 候选（长期应由 fork 支持 nshm 资源；当前不阻塞）。
- **决定**：
  - 字体资源：拉丁三套（Instrument Sans 变量 + 斜体、Inter Variable Latin 子集 + 斜体、IBM Plex Mono 400/500/600，共 7 文件 ~420KB，SIL OFL 1.1）；CJK 三套打包（MiSans VF 变量 150–700 11.9MB、HarmonyOS Sans SC 400/500/600/700 17.6MB、OPPO Sans 4.0 变量 100–700 13.6MB）；第四套 `system` 无文件（PingFang SC/Hiragino Sans GB/Microsoft YaHei UI/Noto Sans CJK SC）。来源与 Tone `scripts/sync-fonts.ts` 同一批（fontsource/inter-ui/@ibm/plex-mono；MiSans VF dsrkafuu/misans 官方 TTF 经 fontTools 无损转 WOFF2；HarmonyOS KincaidYang/fonts WOFF2；OPPO limon/OPPO-Sans-4.0 官方 TTF 转 WOFF2）。授权原件：`packages/tone/fonts/licenses/`（OFL×3、MiSans LICENSE+PDF、HarmonyOS、OPPO），`manifest.json` 记录每文件来源/版本/SHA-256/字节数。
  - 打包方式：`scripts/build-fonts.ts` 把 13 个 WOFF2 编成 `packages/tone/src/generated/fonts/{latin,cjk-misans,cjk-harmony,cjk-oppo}.ts`（base64）；feature 模块 `src/fonts/{register,latin,misans,harmony,oppo,system}.ts` 在导入时 `Uint8Array.fromBase64`（QuickJS 有，17ms/12MB；回退 `atob` 循环）+ `registerFont(bytes)` 注册（实测 12MB ~0.4s），导出 `TONE_*_READY` Promise 与元数据。`--check` 解码回字节校验 SHA-256/大小，`tests/fonts.test.ts` 另验 WOFF2 签名。原始 WOFF2 存本地 `theme/fonts/source/`（gitignore，43.6MB）供重建，不重复提交。
  - Feature 组织（TSX nshm 无 Cargo features）：`nsh.json` exports 增 `nsh-tone/fonts`（元数据/栈）、`nsh-tone/fonts/latin`、`nsh-tone/fonts/misans`、`nsh-tone/fonts/harmony`、`nsh-tone/fonts/oppo`、`nsh-tone/fonts/system`。主入口 `src/index.tsx` 仅副作用导入 `latin`（拉丁三套默认）；按需 `import "nsh-tone/fonts/<cjk>"` 才打入对应字体（CJK 三套互不牵连）。
  - 家族栈：`toneFontFamily(preset, role)` / `TONE_FONT_STACKS` 把所选 CJK 家族排在拉丁家族之后（Inter/Instrument/Plex 先吃拉丁，缺字回落 CJK），再系统 CJK 回退与 generic；`TONE_CJK_FONT_PRESETS` 元数据（label/模块/文件/license/bytes）。
  - 体积代价透明记录：Latin 默认 +~560KB base64；全 CJK 导入 +~58MB bundle、注册 ~1s（QuickJS）。待 fork 支持 nshm 资产后可改回文件导入并移除 base64。
- **验证**：`tests/fonts-check` `nsh check` ✅、`nsh test` 2/2 ✅（全部 4 feature 注册并等待 ready：Inter Variable/Instrument Sans/IBM Plex Mono/MiSans VF/HarmonyOS Sans SC/OPPO Sans 4.0 全部注册；`spanStyle` 家族栈、weight 600、布局尺寸、`SystemOnly.tsx` 仅系统入口 29KB bundle 不含任何字体）；`node --test tests/fonts.test.ts` 4/4（hash/WOFF2/模块隔离/许可）；`build-fonts --check` 通过；既有 runtime/looks/icons 测试仍绿。
- **证据**：`packages/tone/fonts/`、`packages/tone/src/fonts/`、`packages/tone/src/generated/fonts/`、`scripts/build-fonts.ts`、`tests/fonts-check/`、`tests/fonts.test.ts`。

### D-021 fork 补效果初版：`cornerExponent`（W-08，2026-12-24）
- **决定**：
  - 首个 fork 补丁落在 `vendor/nsh` 分支 `nsh-tone` 提交 `5b5c995`：新增 view style key `cornerExponent`（number，夹 0.5–4.0，null 清除）与 Rust `Styled::corner_exponent(impl IntoReactive<f32>)`。
  - **Web**：`ViewStyle` 挂载项在 continuous 四角半径后追加第 5 值 exponent（0=默认 1.7）；`nsh.js` `op_s` 存入 `_cornerExponent`，`placeCorners` 输出 `corner-shape: superellipse(K)`，从而精确表达 Tone G² 默认 1.75、胶囊 1.06 与预设 1.5/1.9/2（支持 `corner-shape` 的 Chromium；半径不足时仍 pill 回退）。
  - **Native**：暂保持 continuous 0.6 平滑（已覆盖 Tone 默认 G² 矩形 / Tone JS squircle 同算法），`cornerExponent` 不改变 native 绘制；精确 native 指数列入 backlog（P1）。
  - 当前仓库测试仍用已安装 `nsh 0.11.0` CLI（其 `.nsh/types` 无 `cornerExponent`），looks 暂不写入该属性；改用 fork CLI 构建后为 card/button/field 等圆形表面接入 1.75 / 胶囊 1.06（记入假设）。
  - Backlog（按需，不阻塞 P0）：native 精确指数、nshm 资产导入（替换字体 base64，P1）、公开 Listbox、GPUI/Windows 渐变文字、无 backdrop 平台渐进模糊真模糊。清单与验证见 `docs/spikes/fork-effects.md`。
- **验证**：`cargo test -p nsh-core --lib corner_exponent` 1/1；`cargo test -p nsh-core --lib style::` 93/93；`cargo check -p nsh-platform-web --lib` 通过；`node --check vendor/nsh/crates/nsh-platform-web/web/nsh.js` 通过。
- **证据**：`vendor/nsh@5b5c995`（4 文件）、`docs/spikes/fork-effects.md`。

### D-022 gallery、NSH 测试 harness 与截图脚本（W-09，2026-12-24）
- **决定**：
  - `gallery/`：NSH 应用（`nsh.json` theme 指 `../packages/tone/theme/tone.theme.json`，内嵌生成的 `tailwind`，依赖 `nsh-tone` path `../packages/tone`，`nsh.lock` 入库）。App 为两栏画廊：Buttons / Fields / Selection / Tabs & Progress / Disclosure / Overlays & Menus / Surfaces & Scope / Status & Icons，全部用 `nsh/base` 组件 + W-05 looks 复合而成；顶部实时主题工具条（Scheme/Canvas/Accent/Density/Size/Radius/Weight/Motion/Reset）与 `ToneThemeScope` compact 演示；默认导入 `nsh-tone/fonts/misans` 展示中文（bundle ~16.6MB）。`App.test.tsx` 覆盖渲染区段、主题工具条切换（画布/外观/强调/reset）与交互件（accordion/switch/tabs/progress）。
  - `tests/` harness：`scripts/run-tests.ts` 一次跑完 `tests/*.test.ts`（node --test）与所有 NSH 测试应用（`gallery`、`tests/{theme,runtime,looks,icons,fonts}-check`）的 `nsh check` + `nsh test`；`--only <substr>` 过滤；`tests/README.md` 记录命令与实测到的 NSH 测试行为（spanStyle 选择器、waitFor 精确匹配、空视图 viewStyle null、真实目标截图等）。
  - 截图脚本 `scripts/screenshot.ts`：`--target` 默认 macOS 主机用 `macos`、其余用 `web`；在真实目标上运行 `gallery/.shots/Screenshots.test.tsx`（隐藏目录不被 `nsh test` 默认发现），生成 `docs/screenshots/gallery/{light,dark}.png`（当前 Linux 主机用 `--target web` 实测 1100×1500 PNG：light 191,078 B / dark 195,033 B）。`nsh test --target linux` 本机为无显示环境（截图暗/空白），不作证据。
  - 截图限制：本机是 Linux，无 macOS 宿主；macOS light/dark 截图待 macOS 节点验收（与 D-012 对应，记入 STATUS 假设/待办），不伪造 macOS 证据；`--target web` 截图作为当前画廊视觉证据。
- **验证**：`node scripts/run-tests.ts` → ALL PASS 13/13 步骤（node tests 6 文件 + 6 个 NSH 应用 × check/test）；`node scripts/screenshot.ts --target web` → 2 tests pass + 2 PNG（1100×1500）；`gallery` `nsh check` 无类型错误；`gallery` `nsh test` 2/2。
- **证据**：`gallery/`（App.tsx、App.test.tsx、nsh.json、nsh.lock、README.md、.shots/Screenshots.test.tsx）、`scripts/run-tests.ts`、`scripts/screenshot.ts`、`tests/README.md`、`tests/gallery.test.ts`、`docs/screenshots/gallery/{light,dark}.png`。

### D-023 首批组件模式（P0-8，2026-12-24；以 `button` 为样板）
- **决定**：后续 25 个 P0 组件按 `button` 的同一模式落地：
  - **实现** `packages/tone/src/ui/<id>.tsx`：包装 `nsh/base` 行为底座 + W-05 look 层；从 `../looks` 取色/尺寸/状态，禁止颜色字面量（look-guard 扫描 `src/ui`）；子组件再导出入口 `src/ui/index.ts`。支持 `testID`、`accessibilityLabel`、`style/class` 透传；实时 prop 用 `Live<T>` + `read(...)`。
  - **测试** `tests/components/<id>.test.tsx` + 夹具 `tests/components/entries/<id>.tsx`（`mount(Window)` 展示各变体/尺寸/状态/交互）；统一 `tests/components` NSH 应用（`nsh check` + `nsh test`，由 `scripts/run-tests.ts` 自动纳入）。断言覆盖 light/dark 色值、尺寸（触摸/桌面）+ 状态（disabled/loading/selected）、交互与 accessibility 树。
  - **Demo** `gallery/src/demos/<id>.tsx`（`<id>Demo`）接入 `gallery/App.tsx` 对应区段；**截图夹具** `gallery/src/shots/<id>.tsx`（固定尺寸舞台 + `Window`），并在 `gallery/.shots/Screenshots.test.tsx` 增加 light/dark 用例；`scripts/screenshot.ts` 的 EXPECTED 列表登记 `docs/screenshots/<id>/{light,dark}.png`。
  - **文档** `docs-site/src/content/api/<id>.zh.md` 与 `<id>.en.md`（props 表、变体/tokens、状态、无障碍、审计与验证证据）。
  - **证据**：`node scripts/run-tests.ts` 全绿；look-guard 通过即 `audit=pass`（无硬编码颜色、语义来自 base、focus/disabled/loading 齐全）。
- **样板 `button`（ToneButton）**：默认 `variant="primary"`、`size="md"`；6 变体（primary/accent/secondary/ghost/destructive/link）、8 尺寸（xs/sm/md/lg + icon*）；`loading`/`busy` 同义（旋转指示器 + `aria-busy` + 拒绝按压但不变暗）；`disabled` 45% 不透明度；`selected`；前后图标 + `accessibilityLabel`；桌面高度控制高 −4、触摸取全高，触摸 44pt hitSlop；`fullWidth`。验证：`tests/components` `nsh check` 通过、`nsh test` 4/4；look-guard 等 node 测试 6 文件全过；`tests/gallery.test.ts` 校验 760×480 PNG light/dark 存在且不同；harness `ALL PASS 15/15`。
- **证据**：`packages/tone/src/ui/button.tsx`、`tests/components/{button.test.tsx,entries/button.tsx}`、`gallery/src/demos/button.tsx`、`gallery/src/shots/button.tsx`、`docs-site/src/content/api/button.{zh,en}.md`、`docs/screenshots/button/{light,dark}.png`。

### D-024 审计 CLI v1（W-10，2026-12-24）
- **决定**：
  - 位置 `scripts/tone.mjs`（零依赖、Node 18+、ESM；库内不引入 npm 依赖）；子命令 `audit / principles / tokens --slice / api / recipe / scaffold / plan / handoff`，全部支持 `--json` 或机器可读输出；退出码 1 于用法错误与审计失败（默认 MUST 失败，`--strict` 含 SHOULD）。
  - `audit`：24 条静态规则 `TONE-001..024`（16 MUST / 8 SHOULD），在剥离注释后的 TSX/TS 上检查类名/`style`/源码结构；默认扫描 `packages/tone/src` + `gallery`，跳过测试、`.d.ts`、隐藏/构建/生成/字体目录与 docs/docs-site。颜色/CSS 变量规则豁免主题引擎 `theme.ts`/`color.ts`/`finishes.ts`；`TONE-009`（12pt 下限）与 `TONE-014`（DOM 原语）只扫 `.tsx`。规则清单按 `docs/tonenote-to-nsh-analysis.md` §4.7 已知红线 + NSH 约束重写；16 条运行时视觉 TONE-VIS 与 12 条动效 TONE-MOT 不在 W-10 范围（后续用 `nsh test`/截图/动画值断言替代 CDP）。
  - `principles`：11 条原则（P0-01..P1-11）中英标题/说明；`tokens --slice`：362 token 名单 + `tone.theme.json` 的 light/dark 值，支持子串/通配/正则/limit；`api`：`components.tsv` + `docs-site/src/content/api/<id>.{en,zh}.md` 元数据与 Usage 代码块（`--full` 整篇）；`recipe`：5 个基于当前组件 API 的可复制 TSX 配方；`scaffold`：5 个可运行入口（page/form/settings/dialog/toast），默认打印、`--out` 写文件，均零审计违规并通过临时 NSH 应用 `nsh check`；`plan`/`handoff`：调用 `progress.mjs --json --strict` + `STATUS.md` 快照 + git 分支/提交生成接力简报。
  - 首次对仓库运行发现并修复真实违规：`packages/tone/src/ui/toaster.tsx` 的 `transition-all` → `transition`（TONE-001）。
- **验证**：`node scripts/tone.mjs audit` → 104 文件 24 规则 0 MUST 0 SHOULD；`node --test tests/audit-cli.test.ts` 7/7；`node scripts/run-tests.ts` ALL PASS 15/15；5 个 scaffold 在临时应用 `nsh check` 全通过。
- **证据**：`scripts/tone.mjs`、`tests/audit-cli.test.ts`、`docs/tone-cli.md`。

### D-025 nshm 打包与 init 脚手架（W-11，2026-12-24）
- **决定**：
  - `packages/tone/nsh.json` 升版本 `0.1.0`（占位包名 `nsh-tone` 不变，P-001 仍未决）；`exports` 增 `nsh-tone/icons` → `src/icons.tsx`（真实导出）、`nsh-tone/blocks` → `src/blocks/index.ts`、`nsh-tone/charts` → `src/charts/index.ts`、`nsh-tone/genui` → `src/genui/index.ts`；字体 feature 子路径保持。`blocks/charts/genui` 为**预留子路径**：注释写明归属阶段（P3/P2/W-14）+ `export {}`，当前不发明 API，测试断言零导出；`icons` 真实可用。
  - NSH 0.11 TSX nshm 无 `bin`/生命周期钩子，因此 `nsh-tone init` 作为 `scripts/tone.mjs init [DIR]` 提供（与 W-10 CLI 同一入口）。流程：目录无 `nsh.json` 时调用 `nsh init DIR --template ts [--name]` 生成标准应用；写 `theme` 为指向 `packages/tone/theme/tone.theme.json` 的相对路径；把生成 `tailwind.json` 深度合并进 `nsh.json` 的 `tailwind`（默认应用已有值优先，`--force` 让库值覆盖冲突，应用自有的 `colors` 等保留）；`dependencies["nsh-tone"]` 默认写 `{ path: <到 packages/tone 的相对路径> }`。`--force`、`--dependency <dir>`、`--no-dependency`、`--no-scaffold`、`--dry-run`、`--json`；重复运行幂等（`changed:false`），保留/覆盖决策在 warnings 与 JSON 中报告。
  - 版本变化后各测试应用与 gallery 的 `nsh.lock` 由 `nsh check/test` 重新解析为 `0.1.0` 且含新 exports（gallery、tests/components、fonts/icons/looks/runtime-check 已更新；新增 `tests/package-check` 应用同时导入全部子路径）。
- **验证**：`node --test tests/package.test.ts` 4/4；`tests/package-check` `nsh check` ✅、`nsh test` 1/1；全新 init 应用（含仓库外 `/tmp` 路径）`nsh check` 通过，换成 `scaffold page` 后亦通过；`node scripts/run-tests.ts` ALL PASS 17/17（node 8 文件 + 8 个 NSH 应用 × check/test）；`tone.mjs audit` 107 文件 0 违规。
- **证据**：`packages/tone/nsh.json`、`packages/tone/src/{icons.tsx,blocks/index.ts,charts/index.ts,genui/index.ts}`、`scripts/tone.mjs`、`tests/package.test.ts`、`tests/package-check/`、`docs/packaging.md`、`packages/tone/README.md`。

### D-026 Copy Button（P1 `copy-button`，2026-12-24）
- **决定**：
  - `ToneCopyButton`（`packages/tone/src/ui/copy-button.tsx`）按 bucket A 组合 `ToneButton` + NSH `Clipboard`，不新增 look/颜色字面量：`variant`（默认 `secondary`）/`size`（默认 `md`）透传；`text` 为 `Live<string>`；`label` 默认 "Copy"、`label={null}` 纯图标；`copiedLabel` "Copied"、`errorLabel` "Copy failed"；`icon` 默认 `copy`、`copiedIcon` 默认 `check`，错误固定 `circle-x`。
  - 写入语义：`writeText` 默认 `Clipboard.writeText`，`"written"`/`"requested"`/void 视为成功，`"failed"` 或 Promise 拒绝为失败；提供 `writeText` 覆盖用于自定义剪贴板/测试失败分支。反馈状态 `idle → copied | error`，`duration` 默认 1600ms（有限正数；否则 1600），重复成功重置计时；用 `cleanup()` 在卸载时清理 `setTimeout`。
  - 等待期间 `loading` 透传 ToneButton（转圈、refuse presses、不变暗），`onPress` 亦以 `pending()`/`disabled` 守卫；读屏名跟随可见标签（`accessibilityLabel` 覆盖时恒定），纯图标默认状态名；`onCopy/onError/onStatusChange` 回调。
- **验证**：`tests/components/copy-button.test.tsx` 2/2（测试剪贴板内容、Copied/Copy failed 状态与复位、回调顺序、禁用、`writeText` 失败/拒绝、Live text、深色 token）；gallery 3/3；look-guard 通过；audit 110 文件 0 违规；harness ALL PASS 17/17；截图 `docs/screenshots/copy-button/{light,dark}.png` 760×190。
- **证据**：`packages/tone/src/ui/copy-button.tsx`、`tests/components/{copy-button.test.tsx,entries/copy-button.tsx}`、`gallery/src/{demos,shots}/copy-button.tsx`、`docs-site/src/content/api/copy-button.{zh,en}.md`、`docs/screenshots/copy-button/{light,dark}.png`。

### D-027 Stateful Button（P1 `stateful-button`，2026-12-24）
- **决定**：
  - `ToneStatefulButton`（`packages/tone/src/ui/stateful-button.tsx`）按 bucket A 包装 `ToneButton`，不新增 look/颜色字面量。状态 `ToneButtonState = "idle" | "loading" | "success" | "error"`：非受控时按压调用 `onPress`，返回 thenable 才进入 `loading`（`loadingLabel` 默认 `"<label>…"`，ToneButton loading 转圈/busy/拒绝按压且不变暗），resolve → `success`（`successLabel` 默认 "Done"，`successIcon` 默认 `check`，`onSuccess(value)`），reject 或同步抛出 → `error`（`errorLabel` 默认 "Try again"，`errorIcon` 默认 `circle-x`，`onError(reason)`）；success/error 经 `duration`（默认 1600ms，有限正数否则默认）自动回 `idle`，新状态/按压清除旧计时器，`cleanup()` 清理并丢弃卸载后的异步续体；返回非 Promise 保持 idle（普通点击），同步抛出仍走 error。
  - 受控 `state` 传值时直接按该状态渲染，跳过内部转换、计时器与 `onStateChange`；`onPress` 照常透传但 `disabled` 或 `state === "loading"` 时拒绝（统一对非受控/受控）。
  - 外观：`variant`（默认 primary）用于 idle/loading；`successVariant`/`errorVariant` 可选覆盖成功/错误变体（默认沿用 `variant`）；空闲 `icon`；成功/错误独立图标；`size`/`fullWidth`/`disabled`/`style`/`class`/`testID` 透传；可访问名称跟随当前标签（覆盖 `accessibilityLabel` 时恒定）。
- **验证**：`tests/components/stateful-button.test.tsx` 2/2（异步 loading→success→idle 事件序列与拒绝重复按压、同步点击保持 idle、同步抛出/异步拒绝 error、自定义标签/图标/变体、受控状态切换与按压透传、禁用、深色 token）；look-guard 通过；audit 113 文件 0 违规；harness ALL PASS 17/17；截图 `docs/screenshots/stateful-button/{light,dark}.png` 760×190；gallery 3/3。
- **证据**：`packages/tone/src/ui/stateful-button.tsx`、`tests/components/{stateful-button.test.tsx,entries/stateful-button.tsx}`、`gallery/src/{demos,shots}/stateful-button.tsx`、`docs-site/src/content/api/stateful-button.{zh,en}.md`、`docs/screenshots/stateful-button/{light,dark}.png`。

### D-028 Toggle（P1 `toggle`，2026-12-24）
- **决定**：
  - 新增 look 家族 `packages/tone/src/looks/toggle.ts`（`toggleLook` / `toggleLabel` / `toggleGlyph`，全部取 token/finishes）：`ghost`（默认，关态透明，开态 `tone-bg-selected`）与 `outline`（关态 `tone-bg-surface` + `tone-border-strong` + `shadowXs`，开态 `tone-bg-selected` + `tone-border-hover`）；hover `tone-bg-hover`（开态抑制）、active `tone-bg-active` + scale 0.98、focus-visible `focusRing`、disabled 45%、`hitSlopFor` 44pt 触摸扩区。
  - 尺寸与 ToneButton 同源的 `useLookAxis` 指针/触摸差异：sm/md/lg = 指针 28/32/38、触摸 32/36/42；纯图标正方形，带标签水平内边距 8/10/14（指针）或 10/12/16（触摸）；字号 13/14/15、图标 14/15/18、圆角 sm/md `radii.sm`、lg `radii.md`、gap 指针 6 / 触摸 8；关态 muted 墨、开态 ink 墨。
  - `ToneToggle`（`packages/tone/src/ui/toggle.tsx`）包装 `nsh/base` `Toggle`：`label`/`icon`/`children` 内容；受控 `pressed` + `onChange(pressed)`（别名 `onPressedChange`，两者都调用）与非受控 `defaultPressed`；`variant`/`size`/`disabled`/`accessibilityLabel`（默认 label）/`style`/`class`/`testID` 透传；`Toggle` 本身负责 button 角色、pressed 状态、键盘激活与禁用语义。
- **验证**：`tests/components/toggle.test.tsx` 2/2（light 受控/非受控、pressed 无障碍状态、回调顺序、ghost/outline 颜色、触摸 32/36/42 与图标方形、禁用 45% + `ERR_NSH_TEST_DISABLED`；linux 指针 28/32/38 + dark token 颜色）；look-guard 通过（新 look 无色字面量）；audit 117 文件 0 违规；harness ALL PASS 17/17；截图 760×190；gallery 3/3。
- **证据**：`packages/tone/src/{ui/toggle.tsx,looks/toggle.ts}`、`tests/components/{toggle.test.tsx,entries/toggle.tsx}`、`gallery/src/{demos,shots}/toggle.tsx`、`docs-site/src/content/api/toggle.{zh,en}.md`、`docs/screenshots/toggle/{light,dark}.png`。

### D-029 Toggle Group（P1 `toggle-group`，2026-12-24）
- **决定**：
  - `looks/toggle.ts` 新增 `toggleGroupLook({ variant, orientation, style })`：`ghost`（默认）轨道 `tone-bg-muted` + 1px `tone-border`、圆角 `radii.md`（10pt）、padding 3、gap 2；`outline` 无背景/边框/内边距、gap 4；水平 row 居中 / 垂直 column 拉伸，`alignSelf: "flex-start"`，合并 `style`；全部读 token，无颜色字面量。
  - `packages/tone/src/ui/toggle-group.tsx` 的 `ToneToggleGroup` 包装 `nsh/base` `ToggleGroup`（toolbar 角色、`accessibilityLabel`、单一 Tab 停留点与方向键 `axis={orientation}`），`items` 声明式渲染 `ToneToggle`：
    - `type="single"`（默认）值为字符串；默认按当前已选项不取消也不触发回调，`collapsible` 时清空为 `""`；`type="multiple"` 值为字符串数组，任意增删、允许空数组。
    - 受控 `value` / 非受控 `defaultValue`（默认无选中 / `[]`），`onChange({ value })` 与 `onValueChange(value)` 都调用；受控父级不更新时仍发事件但保持显示父值。
    - `variant`/`size` 透传（sm/md/lg 指针 28/32/38、触摸 32/36/42），`orientation` 决定行/列与方向键轴，`disabled` 整组禁用并合并单项 `disabled`；项 `accessibilityLabel` 默认 `label`、`testID` 默认 `${testID}-item-${value}`。
- **验证**：`tests/components/toggle-group.test.tsx` 2/2（单选迁移/再按已选不发事件、outline collapsible 清空、多选增删、受控跟随与固定受控拒绝显示变化、整组/单项禁用 45% + `ERR_NSH_TEST_DISABLED`、纯图标名称与方形、触摸/指针尺寸、垂直布局、track/selected/outline/ink 浅深色 token、toolbar 角色与子项顺序）；look-guard 通过；audit 120 文件 0 违规；harness ALL PASS 17/17；截图 760×190（`docs/screenshots/toggle-group/{light,dark}.png`）；gallery 3/3（1100×3680）。
- **证据**：`packages/tone/src/{ui/toggle-group.tsx,looks/toggle.ts}`、`tests/components/{toggle-group.test.tsx,entries/toggle-group.tsx}`、`gallery/src/{demos,shots}/toggle-group.tsx`、`docs-site/src/content/api/toggle-group.{zh,en}.md`、`docs/screenshots/toggle-group/{light,dark}.png`。

### D-030 Toolbar（P1 `toolbar`，2026-12-24）
- **决定**：
  - 新 look `packages/tone/src/looks/toolbar.ts`：`toolbarLook`（`raised` 默认 = `tone-bg-surface` + 1px `tone-border` + `shadowXs`；`outline` = surface + `tone-border-strong` 无阴影；`ghost` 透明无边框；圆角 `radii.md` 10；sm/md/lg 内边距 3/4/6 与间距 2/4/6；水平 row 居中/垂直 column 拉伸；`fullWidth` alignSelf stretch、`wrap` 换行）、`toolbarGroupLook`（默认行、gap 2、可配 gap 与垂直方向）、`toolbarSeparatorLook`（`tone-border`，竖线 1×16/20/24pt、横线 1pt 拉伸，圆角 1）。
  - `packages/tone/src/ui/toolbar.tsx` 导出 `ToneToolbar` / `ToneToolbarGroup` / `ToneToolbarSeparator`，包装 `nsh/base` 同名组件：toolbar 根角色与 `accessibilityLabel`、group 角色、单 Tab 停留点与方向键/Home/End/Space 由 base 负责；`orientation` 映射 base `axis`（创建时固定）；整栏/分组 `disabled` 交给 base 自动禁用子控件（实测 ToneButton/ToneToggle 自动 45% 并拒绝按压）；分隔线方向默认 `vertical`（用于水平栏），垂直栏横线传 `horizontal`；组内控件间距默认 2pt，工具栏自身 gap 随 `size`。
- **验证**：`tests/components/toolbar.test.tsx` 2/2（浅色/触摸：栏/组/规则/状态、按键与禁用、垂直与换行、fullWidth；桌面 linux/深色：指针尺寸、深色 token、Tab/方向键跳过禁用/Home/End/Space 与垂直栏 Down 漫游、点击切换）；look-guard 通过；audit 124 文件 0 违规；harness ALL PASS 17/17；截图 760×200（`docs/screenshots/toolbar/{light,dark}.png`）；gallery 3/3（1100×3680）。
- **证据**：`packages/tone/src/{ui/toolbar.tsx,looks/toolbar.ts}`、`tests/components/{toolbar.test.tsx,entries/toolbar.tsx}`、`gallery/src/{demos,shots}/toolbar.tsx`、`docs-site/src/content/api/toolbar.{zh,en}.md`、`docs/screenshots/toolbar/{light,dark}.png`。

### D-031 Scroll Area（P1 `scroll-area`，2026-12-24）
- **决定**：
  - 新 look `packages/tone/src/looks/scroll.ts` 的 `scrollAreaLook`：根表面 `plain`（透明）/ `outline`（`tone-bg-surface` + 1px `tone-border`，`radii.md` 10pt 圆角）/ `raised`（+`shadowXs`）/ `subtle`（`tone-bg-subtle` + `tone-border`）；非 plain 带 `overflow: hidden` 裁剪；内容 `padding` 随内容滚动；覆盖滚动条轨道（绝对定位，竖 12pt 宽 / 横 12pt 高，内缩 4pt，padding 3，圆角 6，`tone-rail`）与 6pt 圆角滑块（`tone-ink-muted` 55% alpha）。
  - `packages/tone/src/ui/scroll-area.tsx` 的 `ToneScrollArea` 包装 `nsh` `Scroll`（`scrollbar={false}`，原生滚动/回弹/吸附/缩放/滚动事件透传）与 `nsh/base` `Scrollbar`（`axis` 随 `horizontal`、`mode` 默认 `scrolling`、`motion` 默认 `TONE_SCROLLBAR_MOTION={enter:160,exit:220,idle:1200}` 并在 `reduceMotion()` 时 enter/exit 归零、`minThumbLength` 36）；`scrollbar={false}` 隐藏覆盖条；`testID` 派生 `-viewport` / `-bar`；`accessibilityLabel` 命名滚动条；容器尺寸由 `style`/`flex` 约束。
- **验证**：`tests/components/scroll-area.test.tsx` 2/2（表面/轨道几何与 token、8pt/12pt padding、纵向滚轮 120 与横向 150 偏移及事件、`scrollbar=false`、深色 token 与实时亮暗切换）；look-guard 通过；audit 128 文件 0 违规（修复 gallery 11pt 字号与原始字体栈）；harness ALL PASS 17/17；截图 760×260（`docs/screenshots/scroll-area/{light,dark}.png`）；gallery 3/3（1100×3860）。
- **证据**：`packages/tone/src/{ui/scroll-area.tsx,looks/scroll.ts}`、`tests/components/{scroll-area.test.tsx,entries/scroll-area.tsx}`、`gallery/src/{demos,shots}/scroll-area.tsx`、`docs-site/src/content/api/scroll-area.{zh,en}.md`、`docs/screenshots/scroll-area/{light,dark}.png`。

### D-032 Split Button（P1 `split-button`，2026-12-24）
- **决定**：
  - 新 look `packages/tone/src/looks/split-button.ts`：`splitButtonLook`（根 row/`alignSelf`/`fullWidth`；主按钮右圆角 0 且 fullWidth 时 `flexGrow:1`；触发器左圆角 0 + `marginLeft:-1`；chevron `rotate(0/180deg)` + `transitionStyle(axis,"transform",{durationMs:160})`）与 `splitButtonIconSize` 尺寸映射；`ToneSplitButtonVariant = primary|accent|secondary|ghost|destructive`（排除 link）。
  - `packages/tone/src/ui/split-button.tsx` 由两个 `ToneButton` + 复用 `ToneDropdownMenu`（`nsh/base` `Menu`）组成：`onPress`/`onSelect`/`items`、`loading`（仅锁主按钮，菜单保持可用）、`disabled`（两半 45%）、`menuDisabled`（仅锁触发器）、受控 `open`/`defaultOpen`/`onOpenChange`；菜单默认 `placement="bottom"`、`align="end"`、`offset=4`、`margin=8`、`presentation="auto"`；`testID` 派生 `-action`/`-trigger`/`-chevron`、菜单 `-menu` 且行 `-menu-<id>`；触发器默认读屏名 `<主名> options`，暴露 `menuAccessibilityLabel`；chevron 旋转由内部 open 信号/受控 prop 驱动。
- **验证**：`tests/components/split-button.test.tsx` 2/2（几何接缝/圆角/尺寸、主按钮与菜单动作、危险/Escape/禁用/加载/checkbox+radio/受控、深色 token）；look-guard 通过；audit 132 文件 0 违规；harness ALL PASS 17/17；截图 760×320（`docs/screenshots/split-button/{light,dark}.png`）；gallery 3/3（1100×3860）。
- **证据**：`packages/tone/src/{ui/split-button.tsx,looks/split-button.ts}`、`tests/components/{split-button.test.tsx,entries/split-button.tsx}`、`gallery/src/{demos,shots}/split-button.tsx`、`docs-site/src/content/api/split-button.{zh,en}.md`、`docs/screenshots/split-button/{light,dark}.png`。

### D-033 Carousel（P1 `carousel`，2026-12-24）
- **决定**：
  - 新 look `packages/tone/src/looks/carousel.ts`：`carouselLook` 提供根 gap/alignSelf、`focusRing` 根焦点、视口 height（默认 180）、幻灯片 `subtle`/`surface`/`plain` 框（半径 `radii.md` 10、subtle/surface 边 1 `tone-border`、non-plain padding 16）、28/32pt raised 圆形箭头及其 hover/active(0.96)/focus/disabled(45%) 状态、20/28pt 分页项命中区、6pt `tone-border-strong` 圆点、12×6pt `tone-ink` 药丸 `indicatorStyle` 与左右旋转/`chevron-*` 图标尺寸（14/16）。
  - `packages/tone/src/ui/carousel.tsx` 的 `ToneCarousel` 包装 `nsh/base` 全套 Carousel 部件：声明式 `slides`、受控 `index`/`defaultIndex`、`onChange({index})` + `onIndexChange(index)`、`orientation`/`looping`（创建时固定）、`controls`/`pagination`、`height`、`slideVariant`/`slideStyle`、可访问名称覆盖（默认幻灯片 `<n> of <count>: <label>`、分页项 `label` 或 `Slide <n>`）；`autoPlay` 默认 false、`autoPlayInterval` 默认 4000 最小 300，到点前进并回卷，悬停/聚焦/拖动时暂停，卸载清理计时器；`testID` 派生整套子项 id（含 `-frame`）。
- **验证**：`tests/components/carousel.test.tsx` 3/3（触摸几何/状态/控件/点/滑动/循环/垂直/受控/plain；深色指针 token 与键盘 Right/End/Home/Left；手动时钟自动播放 4000ms 回卷与悬停暂停）；look-guard 通过；audit 136 文件 0 违规；harness ALL PASS 17/17；截图 760×350（`docs/screenshots/carousel/{light,dark}.png`）；gallery 3/3（web 截图 1100×3970，headless App 布局 4340）。
- **证据**：`packages/tone/src/{ui/carousel.tsx,looks/carousel.ts}`、`tests/components/{carousel.test.tsx,entries/carousel.tsx}`、`gallery/src/{demos,shots}/carousel.tsx`、`docs-site/src/content/api/carousel.{zh,en}.md`、`docs/screenshots/carousel/{light,dark}.png`。

### D-034 Sound Provider（P1 `sound`，2026-12-24）
- **决定**：
  - `packages/tone/src/ui/sound.tsx` 导出 `ToneSoundProvider` 与无界面共享控制器 `toneSound`（及 `useToneSound()`），无新增 look/颜色字面量。Provider 用透明 `context` provider 透传 `children`，不占布局；挂载时配置来源、回调、`enabled`/`volume` 响应式 prop，默认 `preload` 并调用 `Sound.available()` + `Sound.load`；卸载 `cleanup()` 释放全部已解码音效（`Sound.dispose` → `unload`）并复位配置（enabled=true、volume=1、回调/来源清空）。
  - 六种语义音效 `TONE_SOUND_NAMES = click|toggle|open|close|success|error` 由 `synthesizeWav` 在运行时合成为 22.05 kHz 单声道 PCM16 WAV（3ms 起音 + 指数衰减，最大 290ms，峰值增益 0.18–0.24），**不打包二进制音频资源**；`sounds` prop 可按名称覆盖为资源路径/URL/字节。
  - `toneSound.play(name, { volume?, rate? })`：已解码时同步播放并返回 true；未加载时启动加载并在完成后（仍开启时）按当时选项排队播放一次、同步返回 false；禁用/不可用/失败/未知名称/有效音量为 0 返回 false 且不调用 `Sound.play`。主音量默认 1，`setVolume` 与 provider `volume` 钳制 0–1（非有限忽略）；单次 `volume` 钳制 0–1 与主音量相乘（3 位小数），`rate` 钳制 0.5–2；`onPlay` 返回生效后的 `{ name, volume, rate }`。
  - `setEnabled(false)` 停止全部已解码音效（`Sound.stop`）；`stop(name?)` 停止单个/全部；`preload()` 检查可用性并加载未加载且未失败的音效，完成后 `ready()`=true 并每次 provider 代次最多触发一次 `onReady`（含失败/不可用）；`error()` 与 `onError` 记录 `{ name?, code, message }`（NSH 错误码或 `unknown`）。`Sound.available()` false 时标记 `unavailable()`、不加载不播放、仍完成 ready；单项加载/解码失败将名称记入失败集，本代次不重试、不重复报错，其余音效照常播放；`dispose()` 可清空并允许随后 `preload()` 重试。
  - Provider 不产生无障碍节点，不自动给其他组件挂钩播放（由调用方显式 `toneSound.play`）；附 NSH 音频能力说明（受限应用需 `capabilities.audio=true`，远程来源需 network 授权）。
- **验证**：`tests/components/sound.test.tsx` 3/3（真实 `app.audio()` 检查：6 个 `data:audio/wav` 源预加载、各音效 1/1 播放及源映射、单次/主音量与 rate 钳制、静音/零音量/未知名称跳过、6 项 stop 与单源 stop、卸载 6 项 unload/复位；`preload=false` 惰性加载排队与 options 生效、`onReady` 不触发、卸载 3 项 unload；无效 click 字节 decode 失败隔离为 `click:decode`、loaded 5、其余正常播放且失败音效不重试）；`node --test tests/look-guard.test.ts` 3/3；`node scripts/tone.mjs audit` 139 文件 0 违规；`node scripts/run-tests.ts` ALL PASS 17/17；gallery 3/3；截图 `docs/screenshots/sound/{light,dark}.png` 760×240；gallery web 截图仍 1100×3970（headless App 4340），sound 卡片与 Carousel 同排；`progress.mjs --check --strict` 0 违规 46/222。
- **证据**：`packages/tone/src/ui/sound.tsx`、`tests/components/{sound.test.tsx,entries/sound.tsx,entries/sound-lazy.tsx,entries/sound-error.tsx}`、`gallery/src/{demos,shots}/sound.tsx`、`docs-site/src/content/api/sound.{zh,en}.md`、`docs/screenshots/sound/{light,dark}.png`。

### D-035 Number Field（P1 `number-field`，2026-12-24）
- **决定**：
  - 新 look `packages/tone/src/looks/number-field.ts`：`numberFieldLook({ size, align, invalid, disabled, controlsRight, style })` 返回 `style`/`hoverStyle`/`focusWithinStyle`/`focusVisibleStyle`/`disabledStyle`/`inputStyle`/`decrementButtonStyle`/`incrementButtonStyle`/`controlsStyle`/`stepperClass`/`glyphStyle`/`affixStyle`，全部取 token/finishes。输入井沿用 field 语言：`tone-bg-input` + 1px `tone-border-control` + `radii.md` 10 + `inputTrough` 内阴影 + 过渡 + `overflow: hidden`；hover `tone-border-hover`（禁用/出错抑制）；focus-within 强调边 + 3pt `inputFocusRing`；invalid `tone-danger` + `dangerFocusRing`；disabled opacity 0.5。高度 sm/md/lg 32/36/42pt；输入字体 13pt（lg 15pt）、`tabular-nums`、默认居中、`align` start/center/end；步进按钮贴边同高，宽度指针 28/32/38、触摸 44pt，符号 `−`/`+` 14/16/18pt/500 `tone-ink-muted`，状态类 `enabled:hover:bg-tone-bg-hover active:bg-tone-bg-active disabled:opacity-45 transition-colors motion-reduce:transition-none`；`controlsRight` 右列同宽、上加下减，按钮 flex 平分高度；前后缀字符串 13pt `tone-ink-muted` + 8pt 横向内边距。
  - `packages/tone/src/ui/number-field.tsx` 的 `ToneNumberField` 包装 `nsh/base` `NumberInput` 并保持基座全部行为：受控 `value`/`defaultValue`、`min`/`max`/`step`、本地化输入（全角、句号、逗号小数）、Up/Down、Page Up/Down、Home/End 留给光标、按钮不夺焦点、失焦/回车钳制、spinbutton 语义。Tone 层补充 `label`/`required`（仅可视 ` *`）/`description`/`error`（string + `role="alert"` 错误行与 circle-alert 图标，或 `true` 仅标红）/`invalid`，错误行存在时隐藏 description；`prefix`/`suffix` 字符串渲染静音文本、JSX 原样透传；`size`/`align`/`invalid`/`disabled` 响应式；`testID` 落到 NumberInput 根并派生 `-label`/`-decrement`/`-increment`/`-error`/`-description`；`accessibilityLabel` 默认回退 `label` 再 `placeholder`，invalid 时传 `accessibilityState.invalid`。`controlsRight` 与基座一致创建时固定。不添加清除按钮或自定义小数精度（由 step/base 处理）。
- **验证**：`tests/components/number-field.test.tsx` 3/3（浅色触摸：标签/说明/错误、前后缀顺序、spinbutton 名称/数值/禁用、32/36/42 高度、触摸 44pt 步进、controlsRight 列、浅深色 token、错误/描述切换、error=true；步进边界禁用 `ERR_NSH_TEST_DISABLED`、受控外部设值/清空与 submit 钳制、小数步进 19.95→20.00、`2,5`→2.5→2.55、全角 `－１２。５`→-12.5→submit 0、非受控步进与显示 `2,5`/`3,0`、controlsRight 0.5/0.0、禁用只读拒绝；linux 指针 28/32/38 几何、聚焦环、Up/Down/PageUp/PageDown 3→2→10→1、输入 19 后 Tab 钳制 10、hover `#717176ff`、invalid 聚焦危险光环）；look-guard 3/3；audit 143 文件 0 违规；harness ALL PASS 17/17；gallery 3/3（headless 4460，web 截图 1100×4160）；截图 `docs/screenshots/number-field/{light,dark}.png` 760×290；`progress.mjs --check --strict` 0 违规 47/222。
- **证据**：`packages/tone/src/{ui/number-field.tsx,looks/number-field.ts}`、`tests/components/{number-field.test.tsx,entries/number-field.tsx}`、`gallery/src/{demos,shots}/number-field.tsx`、`docs-site/src/content/api/number-field.{zh,en}.md`、`docs/screenshots/number-field/{light,dark}.png`。

### D-036 OTP Input（P1 `otp-input`，2026-12-24）
- **决定**：
  - 新 look `packages/tone/src/looks/otp.ts`：`otpInputLook({ size, invalid, disabled, style })` 返回 `style`/`groupStyle`/`cellStyle`/`cellClass`/`caretStyle`。数字格：sm 34×40、md 40×48、lg 48×56，圆角 `radii.md`（10），格间距 6/8/10、组间距 = 格间距 +4（10/12/14），数字 19/21/25pt（`tone-ink`）、600 字重、行高=字号、`tabular-nums`，1px `borderWidth` + `inputTrough` 内阴影；底色/边色与状态通过 token 类实现：`bg-tone-bg-input border-tone-border-control data-filled:border-tone-border-strong data-filled:bg-tone-bg-subtle focus:border-tone-control-accent focus:bg-tone-bg-surface focus:outline-2 focus:outline-offset-1 focus:outline-tone-control-accent/35`；invalid 时改为 `border-tone-danger`/`focus:outline-tone-danger/45`；`transitionStyle` 过渡边框/底色/轮廓（减少动效关闭）。根 row 布局 gap 组间距、`opacity: disabled ? 0.5 : 1`；光标宽 2、高 ≈ 字号×1.05、圆角 1、`tone-control-accent`（invalid 为 `tone-danger`）。未改用基座光标闪烁与字段透明覆盖层，未新增 ref/自动提交。
  - `packages/tone/src/ui/otp-input.tsx` 的 `ToneOtpInput` 包装 `nsh/base` `OtpInput`：`length`、`groups`（默认 1，基座均分）、`validationType` numeric/alphanumeric、`value`/`defaultValue`、`masked`、`disabled`、`onChange`/`onComplete`/`onFocus`/`onBlur` 透传；Tone 层补 `label`/`required`（可视 ` *`）/`description`/`error`（非空显示 `role="alert"` 行 + circle-alert，替换 description；`true` 仅标红）/`invalid`、`size`；`accessibilityLabel ?? label ?? "Verification code"`，invalid 传 `accessibilityState`；`testID` 落 OtpInput 根并派生 `-label`/`-error`/`-description`。全角数字归一、字母数字大写、粘贴替换、Backspace、满位忽略、掩码圆点、单一读屏字段、禁用拒绝与键盘语义全部交给基座。
- **验证**：`tests/components/otp-input.test.tsx` 3/3（浅色触摸：分组坐标 md `[0,48,96,148,196,244]`、单组 `[0,48,96,144,192,240]`、sm 34×40 gap6、lg 48×56 gap10/组14；数字 span 21/600/行高21/`#09090bff`、sm 19/lg 25、切深色 `#fafafaff`；masked `••••`/值 2468/切换显示 2468/恢复；error alert/描述切换/error=true；读屏名/禁用 opacity 0.5/禁用输入拒编辑；输入 `1a2`→12、全角 `３４`→1234、Backspace→123、补全 123456 触发一次 onComplete、满位后忽略、外部设值清空无回调、粘贴 `"Your code is 123-456"`→123456 再触发、字母数字 `ab12cd`→AB12 与逐次回调；linux 聚焦/Tab 失焦/再聚焦）；look-guard 3/3；audit 147 文件 0 违规；harness ALL PASS 17/17；gallery 3/3（headless 4640，web 截图 1100×4320）；截图 `docs/screenshots/otp-input/{light,dark}.png` 760×310；`progress.mjs --check --strict` 0 违规 48/222。
- **证据**：`packages/tone/src/{ui/otp-input.tsx,looks/otp.ts}`、`tests/components/{otp-input.test.tsx,entries/otp-input.tsx}`、`gallery/src/{demos,shots}/otp-input.tsx`、`docs-site/src/content/api/otp-input.{zh,en}.md`、`docs/screenshots/otp-input/{light,dark}.png`。

### D-037 Calendar（P1 `calendar`，2026-12-24）
- **决定**：
  - 新 look `packages/tone/src/looks/calendar.ts`：`calendarLook({ variant, range, months, style })` 返回 `style`/`headerStyle`/`bodyStyle`/`monthStyle`/`rowStyle`/`itemStyle`/`itemClass`/`weekdayClass`/`todayDotClass`。外壳 `card` 默认（`tone-bg-card`、1px `tone-border`、`radii.lg` 16pt、continuous 曲线、`shadowCard`、padding 12、gap 8）；`plain` 去背景/边/圆角/阴影/padding；默认宽 `304 + 286 × (months − 1)`（双月 590），`style` 可覆盖。`itemClass` 用 token 类（圆角 `rounded-md`=10、`enabled:hover:bg-tone-bg-hover`、`active:bg-tone-bg-active`、`disabled:opacity-45`、`focus-visible:outline-2 outline-offset-2 outline-tone-control-accent`、`text-tone-ink`、`aria-selected:bg-tone-primary aria-selected:text-tone-ink-on-primary`、`data-outside:text-tone-ink-faint`）；`range` 时追加 `data-range-middle:bg-tone-bg-selected data-range-middle:text-tone-ink data-range-middle:rounded-none` 与 `data-range-preview-middle:bg-tone-bg-hover data-range-preview-middle:rounded-none data-range-preview-end:bg-tone-bg-hover`。关键取舍：NSH Tailwind 变体顺序中 `hover`/`active` 晚于 `selected`，故选中态改用更高的 `aria-selected:`（仍低于 `data-*`，让范围中段软色覆盖），实测悬停选中日保持主色；不使用任何颜色字面量。
  - `packages/tone/src/ui/calendar.tsx` 的 `ToneCalendar` 包装 `nsh/base` `Calendar`，保留基座全部行为（受控/非受控单日与范围、`defaultMonth`、`numberOfMonths`、`firstDayOfWeek`、`disabledMatcher` 数组/`{before,after}`/`{from,to}`/函数、`yearRange`、月/年视图、Previous/Next、范围预览与 `onChangeStart`/`onChange`、键盘与 ISO/selected/disabled 读屏）。Tone 层：`variant`、`weekdays`/`months` 标签（逐索引回退英文）、`renderItem` 覆盖（保留 Tone 格/状态）、`accessibilityLabel`、`previousAccessibilityLabel`/`nextAccessibilityLabel`（默认 `"Previous month"`/`"Next month"`，`null` 也回退）、`style`/`class`/`testID`。默认绘制：ToneIcon `chevron-right` 箭头（上一月旋转 180°；单月时包 68pt 内容区使箭头命中区 76pt、月/年切换成对居中；多月保持自然宽以贴近各月标题）、短星期、日期数字 + 今日 4pt `tone-accent` 圆点（`entry.today` 条件绘制 + 600 字重）、完整月名/年份。
  - 类型 `ToneCalendarVariant` 与 `ToneCalendarProps` 导出；`looks/index.ts`、`ui/index.ts` 追加导出。
- **验证**：`tests/components/calendar.test.tsx` 4/4（入口 `entries/calendar.tsx` 与 `entries/calendar-keyboard.tsx`）：卡片 304×296 / plain 304×270 / 双月 590×296、38×36 格与 42 格几何、表头箭头 76pt、浅深 token、今日点唯一且位于今日格下半部、中文标签、四类 `disabledMatcher`、自定义 `renderItem`；交互覆盖单日选中与悬停、翻月、月/年视图（20 年页 2016–2035 / 2036–2055）、范围开始/预览/完成/重开、禁用拒绝 `ERR_NSH_TEST_DISABLED`；键盘 5 Tab 进网格、方向/PageDown/Enter/Space/Home/End/Shift+PageUp/Down；深色实时切换。look-guard 3/3、audit 151 文件 0 违规、harness 17/17、`progress --check --strict` 0 违规（49/222）。
- **证据**：`packages/tone/src/{ui/calendar.tsx,looks/calendar.ts}`、`tests/components/{calendar.test.tsx,entries/calendar.tsx,entries/calendar-keyboard.tsx}`、`gallery/src/{demos,shots}/calendar.tsx`、`gallery/App.tsx`、`gallery/App.test.tsx`、`docs-site/src/content/api/calendar.{zh,en}.md`（order 38）、`docs/screenshots/calendar/{light,dark}.png`（760×410）、`docs/screenshots/gallery/{light,dark}.png`（1100×4640；演示置于 Fields 卡片，gallery headless 4640→4960，web 4320→4640）。

### D-038 Date Picker（P1 `date-picker`，2026-12-24）
- **决定**：
  - 新 look `packages/tone/src/looks/date-picker.ts`：`datePickerLook({ size, presets, popupStyle })` 返回 `triggerHeight`、`popupStyle`（`tone-bg-popover` + 1px `tone-border` + `radii.md` 10 + padding 12 + `shadowPopover`）、`contentStyle`（横排居中 gap 12）、`presetsStyle`（148pt 列 gap 2）、`presetClass`/`presetStyle`/`presetDescriptionClass`/`presetDescriptionStyle`（label 13/500 ink、desc 12/400 muted、hover/active/focus/disabled token 类）、`timeStyle`、`timeLabelClass`、`timeFieldStyle`（30pt 高凹槽井、8 圆角、`inputTrough`）、`segmentClass`/`segmentStyle`/`segmentTextClass`/`segmentTextStyle`（13/500 tabular 片段；`focus:bg-tone-primary` + `group-focus:text-tone-ink-on-primary`）、`separatorStyle`、`clearButtonStyle`/`clearButtonClass`（22pt 圆、右侧 8pt、垂直居中）。触发框复用 `pickerLook`（open/invalid/disabled/size token 样式），无颜色字面量。
  - `packages/tone/src/ui/date-picker.tsx` 的 `ToneDatePicker` 包装 `nsh/base` `DatePicker`：基座拥有触发/弹层/Sheet、日历、范围、预设、时间、清除、受控/非受控值、受控 open、Apply/Cancel 插槽、键盘与 combobox 读屏。Tone 层补充：默认触发字段（`calendar` 图标 + 可见日期文本 + 旋转 `chevron-down`；`label`/`required`/`description`/`error`/`invalid` 字段框同 Select/OTP；`size` 32/36/42）；可见值格式化 `formatToneDateValue`（`"Oct 15, 2026"`、带时间 `"Oct 15, 2026 09:30"`、范围 `"Oct 6, 2026 – Oct 14, 2026"`、半选 `"Oct 6, 2026 –"`；空值按模式占位），`formatValue` 可覆盖；`dateFormat` 仅透传读屏格式；触发读屏名回退 `label` → `"Date"`/`"Date range"`/`"Date and time"`；清除按钮默认名 `"Clear date"`（多字段建议显式命名）；时间行默认 `Time` 标签与 `"Time"` 读屏名、`renderSegment` 默认带 `${testID}-segment-${segment}` 文本（字号 13/500/行高 18/tabular 显式绘制，避免仅靠父 View 文本继承）。弹层内日历复用 `calendarLook({ variant: "plain", range, months })` 并覆写宽度 `278 + 286 × (months − 1)`（与卡片 38×36 网格一致，弹层 12pt padding 替代卡片内边距）；`toneCalendarItem`/`TONE_CALENDAR_WEEKDAYS`/`TONE_CALENDAR_MONTHS` 从 `ui/calendar.tsx` 导出共享默认条目绘制（ToneCalendar 改为调用同一 helper，行为不变）。`contentStyle` 加 `justifyContent: "center"`，时间行宽度设为日历宽度，使触发框比内容窄/宽时弹层内容稳定居中（实测 320pt 触发 → 304pt 内容居中于 320pt 弹层；预设弹层 464×296pt）。
  - 范围清除实测基座回传 `[null, null]`（单日清除为 `null`）；`hasAny` 将 `[null, null]` 视为空并显示范围占位符。范围半选时受控应用需在 `onChangeStart` 把 `[start, null]` 写回 `value` 以保持半选（演示与测试均如此）。`ToneCalendar` 共享 helper 重构后 calendar 测试 4/4 仍通过。
- **验证**：`tests/components/date-picker.test.tsx` 5/5（入口 `entries/date-picker.tsx`）：触发字段几何/墨色/清除 22pt/标签/描述/错误 alert/disabled 0.5 + 拒绝、combobox 读屏值与回退名；打开/翻月/选日/清除/非受控/自定义标签+`formatValue`+`dateFormat`；范围+预设 148×48 布局/预览/清除 `[null,null]`；分钟/秒时间编辑+h12 片段切换+受控 open/footer Apply；深色实时。look-guard 3/3、audit 155 文件 0 违规、tsc 通过、harness ALL PASS 17/17、`progress --check --strict` 0 违规（50/222）。
- **证据**：`packages/tone/src/{ui/date-picker.tsx,ui/calendar.tsx,looks/date-picker.ts}`、`tests/components/{date-picker.test.tsx,entries/date-picker.tsx}`、`gallery/src/{demos,shots}/date-picker.tsx`、`gallery/App.tsx`、`gallery/App.test.tsx`、`docs-site/src/content/api/date-picker.{zh,en}.md`（order 39）、`docs/screenshots/date-picker/{light,dark}.png`（760×470）、`docs/screenshots/gallery/{light,dark}.png`（1100×4740；gallery headless 5060）。

### D-039 Time Picker（P1 `time-picker`，2026-12-24）
- **决定**：
  - 新 look `packages/tone/src/looks/time-picker.ts`：`timePickerLook({ size, invalid, disabled, style })` 返回 `style`/`hoverStyle`/`focusWithinStyle`/`iconSize`/`iconTint`/`fieldStyle`/`segmentClass`/`segmentStyle`/`segmentTextClass`/`segmentTextStyle`/`separatorStyle`。时间井按 `size` sm/md/lg：高 `controlHSm`/`controlHMd`/`controlHLg` 32/36/42pt，水平内边距 10/12/12pt，图标 14/16/18pt，片段字号 13/14/15pt、行高 18/18/20pt、最小宽 18/22/24pt；`tone-bg-input` 底、1px `tone-border-control`、`radii.md` 10pt 圆角 + continuous、`inputTrough` 阴影、边框/阴影/底色过渡。悬停仅非 invalid/disabled 时换 `tone-border-hover`；`focusWithinStyle` 强调边框 `tone-control-accent` + 3pt `inputFocusRing`；invalid 聚焦保持 `tone-danger` + 3pt `dangerFocusRing`（浅色实测 `#ce2d322e`）；禁用 50% 不透明度写入 `style`（初版用 `disabledStyle` 挂在 View 上对子 TimeField 的 disabled 不生效，实测 opacity 1，改为显式合并进井 style 后 0.5）。`segmentClass` 用 token 类（`group`、`rounded-sm`、居中、`focus:bg-tone-primary`、`disabled:opacity-45`），默认片段文字类 `text-tone-ink group-focus:text-tone-ink-on-primary`，分隔符 `tone-ink-muted`；无颜色字面量。
  - `packages/tone/src/ui/time-picker.tsx` 的 `ToneTimePicker` 包装 `nsh/base` `TimeField`：基座拥有全部行为（逐段数字两位输入、Up/Down 回绕与 min/max 夹取、Left/Right/Tab 片段移动、a/p 时段、Backspace/Delete 重置、隐藏原生输入、受控/非受控、`precision` minute/second、`hourCycle` h23/h12、`onChange` 24 小时制值）。Tone 层补充：字段框 `label`/`required *`/`description`/`error`（字符串显示 alert 行并替换描述，`true` 仅标红）/`invalid`；默认 `renderSegment` 显式 `Text`（`${testID}-segment-${segment}`）并传 `segmentClass`/`segmentStyle`/`separatorStyle` 保证主色焦点药丸与白/暗字；`fieldStyle` 横向填满井剩余宽度；`leadingIcon` 默认 `"clock"`，`ToneIconName` 可换、`null` 隐藏（实测片段文字 x 60→301）；读屏名回退 `accessibilityLabel ?? label ?? "Time"`，`defaultValue` 默认 `"00:00"`。基座 `TimeField` 始终持合法时间、无空值/清除态（`value={null}` 回退字段自身值），故不提供 `clearable`。自定义 `renderSegment` 替换默认 `Text` 后外层药丸/焦点底仍生效，但自定义内容需自带文字 token（默认 `text-tone-ink` 仅作用于内置 Text）。导出 `ToneTimePickerProps`/`ToneTimePickerSize`/`ToneTimePicker`；`looks/index.ts`、`ui/index.ts` 追加导出。
- **验证**：`tests/components/time-picker.test.tsx` 5/5（入口 `entries/time-picker.tsx`）：字段栈/尺寸 300×36·240×32·260×42/标签 13·500/描述 12·400/错误行 20pt alert `#bf2328ff`/禁用 0.5+读屏 disabled/读屏名回退/三种无效边框 `#ce2d32ff`；受控聚焦整井 `#09090bff`+spread 3 环、小时白字、输入 `11` 记录 `basic:01:30|basic:11:30`、Down/Up/Backspace；非受控 `14:45` 步进与 `min` 阻断（Down 无回调/Up `10:00`→`11:00`）；h12 `15:30`→`16:30` 显示 `04`/`PM`、秒精度 h12 `a` 切 AM 记录 `second:03:30:45` 且分钟步进保留秒 `03:31:45`；危险聚焦环、禁用输入 `not editable`、自定义片段 700/14pt、深色实时（`#121213ff`/`#6d6d73ff`/`#fafafaff`/`#cb3c41ff`/`#ff9592ff`/聚焦 `#fafafaff`+`#0a0a0bff`）。look-guard 3/3、audit 159 文件 0 违规、harness ALL PASS 17/17、`progress --check --strict` 0 违规（51/222）。截图 760×350；gallery Fields 卡片（DatePicker/Select 之间）+ web 截图 1100×4860（headless 高度 5060→5160）。
- **证据**：`packages/tone/src/{ui/time-picker.tsx,looks/time-picker.ts}`、`tests/components/{time-picker.test.tsx,entries/time-picker.tsx}`、`gallery/src/{demos,shots}/time-picker.tsx`、`gallery/App.tsx`、`gallery/App.test.tsx`、`docs-site/src/content/api/time-picker.{zh,en}.md`（order 40）、`docs/screenshots/time-picker/{light,dark}.png`（760×350）、`docs/screenshots/gallery/{light,dark}.png`（1100×4860）。

### D-040 Color Picker（P1 `color-picker`，2026-12-24）
- **决定**：
  - 新 look `packages/tone/src/looks/color-picker.ts`：`colorPickerLook({ disabled, popupStyle })` 返回 `popupStyle`/`popupMotionStyle`/`panelStyle`/`areaStyle`/`areaPanelStyle`/`thumbStyle`/`thumbClass`/`sliderRowStyle`/`channelLabelStyle`/`sliderStyle`/`trackStyle`/`channelFieldStyle`/`colorRowStyle`/`previewStyle`/`colorFieldStyle`/`fieldHoverStyle`/`fieldFocusStyle`/`eyedropperStyle`/`eyedropperClass`/`eyedropperTint`/`presetsStyle`/`swatchStyle`/`swatchClass`/`swatchSelectedStyle`/`swatchCheckClass`/`swatchCheckStyle`/`swatchCheckTint`/`checkerboardColor` 与 `triggerSwatchStyle(size)`；触发框复用 `pickerLook`（sm/md/lg 32/36/42、凹槽井、open/focus accent 边+3pt 环、invalid 危险边+环、disabled 50%）。弹层纸面（288pt 宽、padding 12、gap 10、`tone-bg-popover`、1px `tone-border`、10pt 圆角、`shadowPopover`）直接放在面板根的 `ColorPicker` 上，基座 Popover 的 `popupStyle` 只承载 160ms 入场/退场过渡；这样面板卡片有 `testID` 可测（288×334，含 alpha+预设；无 alpha 264；含吸管无预设 300）。预设勾选依赖 `group-selected:`，实测须给 `ColorSwatch` 加 `class="group"`（初始勾选 opacity 恒 0，加后选中 1/未选 0）。无颜色字面量。
  - `packages/tone/src/ui/color-picker.tsx` 的 `ToneColorPicker` 包装 `nsh/base` `ColorPicker` 部件族（`ColorArea`/`ColorSlider`/`ColorField`/`ColorSwatch`/`ColorEyeDropper`）：受控/非受控状态（`defaultValue` 默认来自 `theme.ts` 新常量 `TONE_COLOR_PICKER_DEFAULT = "#000000"`，因 look-guard/audit 禁止 UI 字面量）；默认可见文本把不透明 hex 的 `ff` 裁为 6 位并小写（`#123456ff`→`#123456`），非受控在 `onChange` 记录基座 `formatted` 以按 `format` 显示，受控显示应用值，`formatValue` 可覆盖。触发框为 `View role="combobox"`，值文本 `accessibilityValue.text`，基座 Popover 附加 `expanded`/`hasPopup`/按 press，Tone 处理 Enter/Space/ArrowDown（非重复）打开、disabled 忽略（按压抛 `ERR_NSH_TEST_DISABLED`）；色块预览隐藏读屏、旋转 `chevron-down`；字段框 label/required/description/error alert/invalid 同族。面板内容：`ColorArea`（262×160、半径 8、18pt 拇指）、H/A 行（11/600 muted 字母标签 + `ColorSlider` hsb hue/alpha + checkerboard `tone-border` + 46×26 数值 `ColorField`）、整色行（32×32 预览 + 222×32 `ColorField` 跟随 `format` + 可选 32×32 `ColorEyeDropper` 带 `eye` 图标，平台无吸管由基座禁用）、预设行（24×24 `ColorSwatch`，选中 2pt accent 边 + 勾选）。选预设/拖动/输入均不关闭弹层；`showAlpha` 默认 true、`showEyedropper` 默认 false；`popupStyle` 合并到卡片样式（面板根），`style` 合并到触发框并最后生效；`trigger` 可完全替换（基座 Popover 仍附加按压/expanded）。默认色值被移入主题常量后 look-guard 与 audit 均恢复 0；gallery 演示/截图的预设与初始色改为 `toneColor("tone-info"|"tone-danger"|"tone-success"|"tone-warning"|"tone-ai")` 经 8 位 hex 裁 `ff` 生成，满足 TONE-015 且随主题取值。
  - 类型导出 `ColorChannel, ColorFormat, ColorSpace`、`ToneColorPickerSize/Placement/Align`、`ToneColorPickerProps`、`ToneColorPicker`/default；`looks/index.ts`、`ui/index.ts` 追加导出。
- **验证**：`tests/components/color-picker.test.tsx` 6/6（入口 `entries/color-picker.tsx`，桌面 Linux 浅色 1340×1200）：字段栈（触发 300×36/240×32/260×42、色块 16×16 x35、值 x59 14pt、标签 13/500、描述 12/400 `#505056ff`、错误 12pt `#bf2328ff` alert 并替换无效描述、invalid `#ce2d32ff`+危险环、禁用 0.5、combobox 名/值/expanded/disabled 与 `Alarm color`/`rebeccapurple`/`Color` 回退、自定义触发 28pt）；弹层（卡片 288×334 精确坐标、纸面 `#ffffffff`/`#e8e8ebff`/圆角 10/2 层阴影、区域/滑条/数值框/整色行/预设几何逐项、H/A 标签 11/600 `#505056ff`、选中色块 2pt accent 与勾选 opacity 1/0、group `"Accent picker"`、adjustable 值 `#3b82f6`/`217`/`100`）；交互（预设红日志 `basic:#ef4444ff>#ef4444` + end、触发/色块/选中迁移；整色框清空提交 `#00ff00`；hue 240 → `#0000ff`；alpha 50 → `#0000ff80` 半透明色块；hue 拖拽 40pt 多次 change + 单次 end 末值同步）；键盘（Tab 到触发焦点环、Enter/Space/ArrowDown 开关、Escape 焦点保留、Tab 进面板先区域后色相、ArrowRight `#3980f6`/`#397ef6`）；选项（oklch 字段/选中变 `oklch(63.7% 0.208 25.3)`、showAlpha=false 264 无 alpha、showEyedropper 300 按钮 Linux disabled、自定义触发 expanded 与再次按压关闭）；受控 open/无效/禁用/深色（open/triggerPress/cancel/pressOutside 日志、选预设不关闭、无效边+环、禁用抛 `ERR_NSH_TEST_DISABLED`、深色弹层 `#1d1d20ff`/`#262629ff`、触发框 `#121213ff`/`#fafafaff`+`#fafafa38`、标签 `#b4b4baff`、字段 `#121213ff`/`#6d6d73ff`、预设选中/未选边、错误 `#ff9592ff`）。look-guard 3/3、audit 163 文件 0 违规、harness ALL PASS 17/17、`progress --check --strict` 0 违规（52/222）。截图 760×520；gallery Fields 卡片演示（Token 词表）+ App 测试（初始 `Accent #2563a8 · Tint #5b5bd6`、Accent 选危险预设 `#ce2d32`、Escape；Tint 选成功预设 `rgb(26 126 100)`、Escape）；gallery headless 5160→5260、web 4860→4960，重拍并目视复查。
- **证据**：`packages/tone/src/{ui/color-picker.tsx,looks/color-picker.ts}`、`packages/tone/src/theme.ts`（默认色常量）、`tests/components/{color-picker.test.tsx,entries/color-picker.tsx}`、`gallery/src/{demos,shots}/color-picker.tsx`、`gallery/App.tsx`、`gallery/App.test.tsx`、`docs-site/src/content/api/color-picker.{zh,en}.md`（order 41）、`docs/screenshots/color-picker/{light,dark}.png`（760×520）、`docs/screenshots/gallery/{light,dark}.png`（1100×4960）。

### D-041 Rich Text Editor（P1 `rich-text-editor`，2026-12-24）
- **决定**：
  - 新 look `packages/tone/src/looks/rich-text-editor.ts`：`richTextEditorLook({ invalid, disabled, focused, minHeight, maxHeight, style })` 返回 `wrapperStyle`/`frameStyle`/`frameHoverStyle`/`toolbarStyle`/`editorStyles`。编辑框 `tone-bg-input` 底 + 1px `tone-border-control` 边 + `radii.md` 10pt continuous 圆角 + `inputTrough` 阴影 + `overflow: hidden`；聚焦（`focused` 信号，来自 `RichEditor.onFocus` 或外层 `onFocusIn`）换 `tone-control-accent` 边 + 3pt `inputFocusRing`；invalid 保持 `tone-danger` 边 + `dangerFocusRing`；disabled 显式合入 `tone-bg-disabled`/`tone-border`/opacity 0.5 到 style（延续 time-picker 经验：外层 View `disabledStyle` 对子编辑器不生效）。工具栏条 `tone-bg-subtle` 底 + 底部 1px `tone-border`、padding 6/4、gap 2、圆角 0，传入 `ToneToolbar` 时以 `style={() => look.toolbarStyle}` 活 getter 传递，确保切换深色时条带 token 实时刷新（静态对象会缓存浅色值）。`editorStyles` 覆盖 `RichEditor` 部件/节点/标记：正文 14/22 ink、段落 marginBottom 6、H1 24/32·H2 20/28·H3 16/24 字重 600（TONE-003 禁止 >600 加粗，初版 700 被 audit 拦下后统一改 600）、列表缩进 22/24 + muted 标记、引用 2pt `tone-border-strong` 竖线 + paddingLeft 12 + marginBottom 6 + `tone-ink-muted`（段落不设 color 以便继承引用色）、代码块 mono 13/20 + `tone-bg-subtle` 底 + 1px border + `radii.sm` 圆角 + padding 12/8、bold 600/italic/underline/strike/code mono 13 + subtle 底/link `tone-info-ink` 下划线、caret/gap/drop 光标 `tone-primary`、selection/selectedNode `tone-bg-selected`、placeholder `tone-ink-faint`、composition 下划线、taskCheckbox 16×16 4pt 圆角 + taskCheckmark 12pt 600、horizontalRule 间距；无颜色字面量。
  - `packages/tone/src/ui/rich-text-editor.tsx` 的 `ToneRichTextEditor` 包装 `nsh/base` `RichEditor`：自有会话用 `createRichEditor({ extensions: [StarterKit.configure()], content, format: "text"|"markdown"|"html", editable })` 并在卸载时 `dispose()`；外部 `editor` 共享会话（不释放、忽略 content/format），订阅 `revision`/`selectionUpdate` 刷新 `bump` 信号，并同步外部 `setContent`/`insertContent`。工具栏复用 `ToneToolbar`（ghost/sm/wrap/fullWidth，读屏名默认 Formatting）、`ToneToolbarGroup`（Text style / Blocks / History）、`ToneToolbarSeparator size="sm"`、`ToneToggle`（切换型动作，pressed 反映 `isActive`）与 `ToneButton`（Undo/Redo，`can()` 控禁用）；动作映射：标记 `toggleMark`、H1–H3 `toggleNode("heading","paragraph",{level})`、列表 `toggleList(list,"listItem")`、引用 `toggleWrap("blockquote")`、代码块 `command("toggleCodeBlock")`、撤销/重做核心 `undo()`/`redo()`；`canRun`/`isActive` 以 try/catch 安全降级并读取 `bump()` 保持响应式（初版 `canRun` 未读 `bump`，导致输入后 Undo 按钮仍禁用，修复后实测启用）。`onFocusIn`/`onFocusOut` 驱动焦点态；字段外壳 label/`required *`/description/error（字符串替换描述并 `role="alert"`，`error={true}`/`invalid` 仅标红保留描述）；`minHeight` 默认 120、`maxHeight` 可选；`placeholder` 默认 `"Write something…"`、`null` 隐藏；`editable={false}` 只读仍可选择复制，`disabled` 压暗并禁用。`editorStyles` 浅合并到 look 上；`editorClasses`/`editorRef`/基座回调透传。导出 `ToneRichTextEditor`/default、`TONE_RICH_TEXT_ACTIONS`、`ToneRichTextAction`、`RichTextFormat`、`ToneRichTextEditorProps`；`looks/index.ts`、`ui/index.ts` 追加导出。
- **验证**：`tests/components/rich-text-editor.test.tsx` 5/5（入口 `entries/rich-text-editor.tsx`，浅色 1600×2600 桌面 Linux，13 个状态/格式 fixtures）：渲染/排版/布局（420pt 框→418pt 编辑器，工具栏 67/97pt 随宽度换行，编辑器最小 120 / maxHeight 220，引用 x=47 vs 正文 x=33，标题/粗斜体/下划线/删除线/行内代码/链接/代码块/引用样式，label/description/error alert/flag、空占位符、HTML 与文本格式、自定义/隐藏工具栏、禁用 0.5 与只读 1.0）；交互（聚焦 accent 边+3pt 环、加粗存储标记作用于输入 X 且字重 600、onChange 修订、undo/redo 还原值、ref blur/focus 环切换、禁用按压抛 `ERR_NSH_TEST_DISABLED`、只读与禁用输入不改文档）；块动作（H1/H2 切换、无序/有序列表、引用包/解、代码块开合、已有引用与列表项 active）；外部会话（Bold/Italic/Underline/Strike/Code 与 H2/BulletList/OrderedList/Blockquote/CodeBlock 的 Markdown/状态镜像、undo/redo 深度、setContent/insertContent 回写、sel:all）；无效聚焦环 `#ce2d322e` 与深色主题全套 token。gallery `App.test.tsx` 3/3（含富文本 H1/引用/输入 `!`/修订号交互）。
- **证据**：`packages/tone/src/{ui/rich-text-editor.tsx,looks/rich-text-editor.ts}`、`tests/components/{rich-text-editor.test.tsx,entries/rich-text-editor.tsx}`、`gallery/src/{demos,shots}/rich-text-editor.tsx`、`gallery/App.tsx`、`gallery/App.test.tsx`、`docs-site/src/content/api/rich-text-editor.{zh,en}.md`（order 42）、`docs/screenshots/rich-text-editor/{light,dark}.png`（760×520）、`docs/screenshots/gallery/{light,dark}.png`（1100×5260）、`scripts/screenshot.ts`、`tests/gallery.test.ts`、`gallery/.shots/Screenshots.test.tsx`。look-guard 3/3；`node scripts/tone.mjs audit` 167 文件 0 违规；`node scripts/run-tests.ts` ALL PASS 17/17；`progress --check --strict` 0 违规。

### D-042 Confirm Dialog（P1 `confirm-dialog`，2026-12-24）
- **决定**：
  - 新 look `packages/tone/src/looks/confirm-dialog.ts`：`confirmDialogLook({ destructive, icon })` 返回 `headerStyle`（row、顶部对齐、gap 12）、`iconTileStyle`（36×36、`radii.md` 10pt 圆角、1px 边；destructive 时 `tone-danger-soft` 底 + `tone-danger-border` 边，否则 `tone-bg-subtle` + `tone-border`）、`iconTint`（`tone-danger-ink` / `tone-ink-muted`）、`copyStyle`（flexGrow 1、gap 6、有图标时 paddingTop 1）、`footerStyle`（row、右对齐、wrap、gap 8）、`bodyStyle`（gap 6）。卡片纸面/标题/描述/遮罩复用 `looks/overlay.ts` 的 `dialogCard`/`dialogTitleStyle`/`dialogTextStyle`/`backdropStyle`；无颜色字面量。
  - `packages/tone/src/ui/confirm-dialog.tsx` 的 `ToneConfirmDialog` 直接包装 `nsh/base` `Dialog`（`role="alertdialog"`，不渲染头部关闭按钮）：`title` 必填，`description` 可选并作为读屏描述，`children` 为可选详情；宽度 `sm 360`（默认）/ `md 440` / `lg 560`（`CONFIRM_WIDTHS`），`maxWidth: 100%`，外层 `margin: "auto"` + `maxWidth: "90%"`；`destructive` 决定 Confirm 变体（`destructive`/`primary`，可 `confirmVariant` 覆盖）与默认图标 `triangle-alert`（`icon` 可换任意 `ToneIconName` 或 `null` 隐藏；非危险态显式 icon 用中性块；`cancelVariant` 默认 ghost，`cancelLabel`/`confirmLabel` 默认 Cancel/Confirm，`showCancel` 默认 true）。页脚按钮用 `ToneButton size="sm"`，默认自动聚焦 Cancel（安全默认）。
  - 回调语义：Cancel 按钮调用 `onCancel`、非受控内部关闭并 `onOpenChange({open:false, reason:"cancel"})`；Confirm（非 loading/disabled）调用 `onConfirm`、非受控内部关闭并 `onOpenChange({open:false, reason:"confirm"})`；Escape/Android 返回/遮罩/下滑由基座触发 `onCancel` 尝试，允许关闭时再经 `onOpenChange` 转发（`ToneConfirmDialogReason = DialogChangeReason | "confirm"`）。默认 `closeOnEscape` true、`closeOnBackdropPress` false、`closeOnSwipe` false —— 危险确认需显式动作，误点遮罩/下滑不关闭（基座仍上报 `onCancel` 尝试但不发 `onOpenChange`；实测默认 fixture 遮罩按压日志仅 `default:cancel` 且对话框保持打开）。`loading` 传 ToneButton loading（busy+disabled 拒按），`disabled` 仅禁用 Confirm；两者都不触发 `onConfirm`、不关闭，Cancel 仍可用。导出 `ToneConfirmDialog`/default、`ToneConfirmDialogProps`、`ToneConfirmDialogSize`、`ToneConfirmDialogReason`；`looks/index.ts`、`ui/index.ts` 追加导出。
- **验证**：`tests/components/confirm-dialog.test.tsx` 5/5（入口 `entries/confirm-dialog.tsx`，浅色/深色 900×900 桌面 Linux，8 fixtures）：非受控危险 alertdialog 的读屏角色/名称/描述/按钮、无 Close、360×130 卡片坐标/16pt 圆角/纸面与阴影、36×36 危险图标块坐标与 token、标题 17/600 与描述 13pt `#323236ff`、28pt 页脚对齐/Cancel 聚焦 3 层环/Confirm `#ce2d32ff`、默认遮罩不关闭仅记录 onCancel、Cancel 关闭记录；受控中性 Archive（无图标、详情 360×158、主按钮 `#09090bff`）Cancel/Confirm 日志、无取消变体中性图标块 `#fafafaff`/`#e8e8ebff` 仅 Continue、loading（disabled+busy、拒按抛 `ERR_NSH_TEST_DISABLED`、Cancel 关闭）、disabled（disabled、busy false、拒按）；`md` 440 遮罩关闭 `backdropPress`、重复 Escape、`closeOnEscape={false}` 仅记录尝试保持打开、`lg` 560 危险带详情 Escape 默认关闭；深色初始全套 token（卡片 `#1d1d20ff`/`#262629ff`、标题 `#fafafaff`、描述 `#d4d4d8ff`、图标 `#cf2e3329`/`#e5484d57`、确认 `#c6292eff`）与实时换肤；非受控 Confirm 日志 `default:confirm|open:false:confirm`。gallery `App.test.tsx` 3/3（Archive 取消 → `Archive cancelled`；Delete 确认 → `Workspace deleted`）。
- **证据**：`packages/tone/src/{ui/confirm-dialog.tsx,looks/confirm-dialog.ts}`、`tests/components/{confirm-dialog.test.tsx,entries/confirm-dialog.tsx}`、`gallery/src/{demos,shots}/confirm-dialog.tsx`、`gallery/App.tsx`、`gallery/App.test.tsx`、`docs-site/src/content/api/confirm-dialog.{zh,en}.md`（order 43）、`docs/screenshots/confirm-dialog/{light,dark}.png`（760×440）、`docs/screenshots/gallery/{light,dark}.png`（1100×5420）、`scripts/screenshot.ts`、`tests/gallery.test.ts`、`gallery/.shots/Screenshots.test.tsx`。look-guard 3/3；`node scripts/tone.mjs audit` 171 文件 0 违规；`node scripts/run-tests.ts` ALL PASS 17/17；`progress --check --strict` 0 违规。

---

## Pending（待确认 / 待验证）

| 编号 | 事项 | 影响 | 什么时候定 |
|---|---|---|---|
| P-001 | 精确库名 / 包名 / 仓库名（NSH 生态命名下） | 清单 `name`、exports、文档标题、`nsh-tone init` 命令名 | P0-1 之前 |
| P-002 | `ToneThemeScope` 是否也覆盖深浅色（局部切暗色） | look 层取色方式；文档站预览框 | P0-3（W-04） |
| P-003 | fork 补效果的具体实现层面（样式引擎 vs 平台渲染） | fork 改动面、回馈上游难度 | **已判定（D-015）**：P0 不改 fork；W-08 候选为 superellipse 指数参数（样式层 + native 形状参数化） |
| P-004 | 四套 CJK 字体的 feature 组织与打包 | 应用体积、构建配置 | **已解决（D-020）**：Latin 默认、CJK 以 `nsh-tone/fonts/*` 子路径 feature 按需；base64 注册因 NSH nshm 资产缺口 |
| P-005 | 缺口实测结论（IME `isComposing` 最优先）→ 哪些进 fork、哪些库内绕过 | 组件实现方案与排期 | **已解决（D-015）**：IME/渐变文字/渐进模糊/主题作用域/环形进度/Presence 均有结论 |
