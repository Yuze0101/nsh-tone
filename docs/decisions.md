# decisions.md — 决策记录（ADR）

> 规则：任何范围、架构、取舍的决策都追加在这里（编号递增，不删旧条目）；推翻旧决策时新增一条并把旧条目标记 `Superseded by D-xxx`。执行中的新假设写进 `STATUS.md`「假设记录」。

## 已确认决策（2026-12-24 用户逐项确认）

> 2026-12-28 精简：D-001..D-025（基础/架构）与关键交付决策（D-120、D-124、D-174、D-182..D-187）保留全文；其余逐组件 / 分步实现条目（D-026..D-181 中未列全文者）压缩为文末索引，编号与标题仍可检索，完整历史见 git 历史与 docs-site API 文档。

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
- **已定（D-186）**：沿用名字 `nsh-tone`，仓库 `Yuze0101/nsh-tone`（P-001 由此关闭）。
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
  - `vendor/nsh` 固定上游 `longbridge/nsh@855df3a`（本地分支 `nsh-tone`）；P0 阶段不立即改 fork。**2026-12-28 已同步到上游 `0fbf258`，并去掉 `cornerExponent` 补丁（用户决定不要超椭圆、无需 fork 修改）：`nsh-tone` 现等于上游 `0fbf258`，零本地提交。**
  - **已覆盖，直接用**：IME `onCompositionChange({composing,text})`（Input 已暴露，iOS/Android/macOS/Linux/Windows/Web 实现；Windows/Linux `onChange` 只报已提交文本）；渐变文字 `backgroundClip:"text"`/`bg-clip-text`（iOS/macOS/Android/Linux/Windows/Web 渲染，GPUI 首色、Windows 顶层、TUI 逐字符降级）；渐进模糊 = 多层 `backdropFilter` + `maskImage` 官方配方（Linux/GPUI 无 backdropFilter、GPUI 无 maskImage → 实色/渐变降级）；`setTheme` 全局换肤 + 响应式 `token()`（实测可用）。
  - **库内实现，不改 fork**：`ToneThemeScope` 用 TSX `context()` 覆盖密度/字号/圆角/动效（颜色仍走 token/全局 setTheme；深浅色局部见 P-002）；`Presence` 小工具基于 `createMotion().play/stop + reduceMotion`（参考 `nsh-gallery-ui/popup.tsx` `createPresence`）；`ProgressRing` 用 `<Canvas>`（P1）；自定义通用列表优先 `Select`/`Combobox`（内部 `listbox.rs` 状态机）/`Command`，需要时再 fork 导出；模态用 `Dialog`/现有浮层自带焦点作用域与归还，不手写 FocusScope。
  - **P0 后 fork 补丁候选（W-08）**：精确 `superellipse` 指数参数（Tone 默认 1.75、胶囊 1.06、预设 1.5/1.9/2；NSH native 固定 0.6 平滑与 Tone JS squircle 同算法、web 固定 1.7，仅胶囊/预设指数表达不了）；公开 `Listbox` 原语（若多处需要）。
- **证据**：`vendor/nsh`（2026-12-28 起 pin `0fbf258`，分支 `nsh-tone`，无本地补丁）源码与文档核对；运行时 spike（`nsh check` 通过、`nsh test` 2/2 通过）实测 `setTheme` 响应式切换。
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

### D-021 fork 补效果初版：`cornerExponent`（W-08，2026-12-24）—— 2026-12-28 已撤回
- **决定**：
  - **撤回记录（2026-12-28）**：用户决定不要超椭圆（"可以去掉 没有超椭圆也没关系"），且该补丁 web-only、命名不符上游 CSS `corner-shape` 规则、胶囊 1.06 因 `fits` 判定不可达、native 忽略；`vendor/nsh` 已同步到上游 `0fbf258` 并删除补丁与备份分支/tag，文档站 wasm 改为纯上游构建；Tone 圆角走 NSH 默认（web `superellipse(1.7)`、native continuous 0.6）。以下为原补丁记录，保留可追溯：
  - 首个 fork 补丁曾落在 `vendor/nsh` 分支 `nsh-tone` 提交 `5b5c995`（曾 rebase 为 `af05d6a`，均已丢弃）：新增 view style key `cornerExponent`（number，夹 0.5–4.0，null 清除）与 Rust `Styled::corner_exponent(impl IntoReactive<f32>)`。
  - **Web**：`ViewStyle` 挂载项在 continuous 四角半径后追加第 5 值 exponent（0=默认 1.7）；`nsh.js` `op_s` 存入 `_cornerExponent`，`placeCorners` 输出 `corner-shape: superellipse(K)`，从而精确表达 Tone G² 默认 1.75、胶囊 1.06 与预设 1.5/1.9/2（支持 `corner-shape` 的 Chromium；半径不足时仍 pill 回退）。
  - **Native**：暂保持 continuous 0.6 平滑（已覆盖 Tone 默认 G² 矩形 / Tone JS squircle 同算法），`cornerExponent` 不改变 native 绘制；精确 native 指数列入 backlog（P1）。
  - 当前仓库测试仍用已安装 `nsh 0.11.0` CLI（其 `.nsh/types` 无 `cornerExponent`），looks 暂不写入该属性；改用 fork CLI 构建后为 card/button/field 等圆形表面接入 1.75 / 胶囊 1.06（记入假设）。
  - Backlog（按需，不阻塞 P0）：native 精确指数、nshm 资产导入（替换字体 base64，P1）、公开 Listbox、GPUI/Windows 渐变文字、无 backdrop 平台渐进模糊真模糊。
- **验证**：`cargo test -p nsh-core --lib corner_exponent` 1/1；`cargo test -p nsh-core --lib style::` 93/93；`cargo check -p nsh-platform-web --lib` 通过；`node --check vendor/nsh/crates/nsh-platform-web/web/nsh.js` 通过。
- **证据（已撤回）**：原 `vendor/nsh@5b5c995` 改动的 4 个文件（`crates/nsh-core/src/style.rs`、`element/style.rs`、`crates/nsh-platform-web/src/encode.rs`、`web/nsh.js`）；当前 `vendor/nsh` = 上游 `0fbf258`，无本地修改。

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
  - `audit`：24 条静态规则 `TONE-001..024`（16 MUST / 8 SHOULD），在剥离注释后的 TSX/TS 上检查类名/`style`/源码结构；默认扫描 `packages/tone/src` + `gallery`，跳过测试、`.d.ts`、隐藏/构建/生成/字体目录与 docs/docs-site。颜色/CSS 变量规则豁免主题引擎 `theme.ts`/`color.ts`/`finishes.ts`；`TONE-009`（12pt 下限）与 `TONE-014`（DOM 原语）只扫 `.tsx`。规则清单按分析整理的已知红线（TONE-001/003/007/009/011/015/019/020/023 等）+ NSH 约束重写；16 条运行时视觉 TONE-VIS 与 12 条动效 TONE-MOT 不在 W-10 范围（后续用 `nsh test`/截图/动画值断言替代 CDP）。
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

### D-120 GenUI 8 渠道编译器移植（P2 W-14 第 4 步，2026-12-25）
- **决定**：
  - 新增 `packages/tone/src/genui/channels/`（11 文件 10,172 行）：上游 `channels/{types,core,index,feishu,dingtalk,wecom,slack,discord,teams,telegram,email}.ts` 逐文件移植，严格零外部依赖，仅复用本地 `../core/`。
  - `email.ts` 的调色板 import 由 `@tone-ui/tokens` 改指仓库唯一事实源 `../../../../../theme/schema/palettes.ts`（与上游 `packages/tokens/src/schema/palettes.ts` 字节一致，`diff -q` 验证），不复制颜色常量。**W-16 修正**：该相对 import 越出 `packages/tone/` 包目录，nshm 装到 `~/.nsh/nshms` 后 `nsh check` 报 TS2307（`Cannot find module '../../../../../theme/schema/palettes.ts'`）；改为 `src/generated/email-palettes.ts`（`scripts/build-theme.ts` 生成，值取自同一 schema：sand 画布 light/dark + `TONE_DEFAULT_ACCENT_SCHEMA` + `TONE_STATUS_SCHEMA`），`email.ts` 改为 `import ... from "../../generated/email-palettes.ts"`，包内无越界 import。
  - `genui/index.ts` 增 `export * from "./channels/index.ts"`；`nsh-tone/genui` 运行时导出 91 项（含 `TONE_CHANNEL_COMPILERS`、`getToneChannelCompiler`、8 个 `*ChannelCompiler`、`compileTo*`、`validate*`、`createToneChannelEngine`、`createMemoryChannelStore`、`createChannelStreamDebouncer`、Telegram callback codec、`buildChannelPrompt` 等）。
  - 测试：新增 `tests/genui-channels.test.ts`（上游 vitest 26 测试移植为 `node:test` + 断言 shim；Slack 500ms / Discord 1200ms 防抖用 `t.mock.timers` 驱动默认 setTimeout+Date）：**26/26** 通过。`tests/package.test.ts` 增断言 channels 导出与 11 文件存在；`tests/package-check` `pkg-genui` 更新为 `59,8,destructive,true,function,registry,59,ext,function-8-slack`（`nsh check` + `nsh test` 1/1）。
  - 审计：渠道协议载荷（卡片/SVG/Email HTML）含协议颜色字面量、`prompt()` LLM 生成方法、守卫文本中的禁用 prop 名与渠道消息 emoji 标记（非 NSH UI 图标）→ 11 个渠道文件加入 `scripts/tone.mjs` `ENGINE_FILES`，并让 TONE-013 对引擎文件跳过；audit 490 文件 0 MUST / 0 SHOULD、audit-cli 7/7、look-guard 3/3。
  - W-14 仍为 `in_progress`：剩余 A2UI 1.0 / AG-UI / OpenUI 协议适配与文档站/收尾（chat/devtools/WebMCP 视需要评估）。
- **理由**：8 个 IM/Email 渠道是 GenUI「一套 spec → 任意渠道原生卡片」的核心输出面，纯 TS 零依赖可同时跑在 Node 与 NSH；逐文件移植保留协议细节与安全测试覆盖，仅替换调色板来源保持单一事实源。
- **证据**：`packages/tone/src/genui/channels/*`、`packages/tone/src/genui/index.ts`、`tests/genui-channels.test.ts`（26/26）、`tests/package.test.ts`（4/4）、`tests/package-check`（1/1）、`docs-site/src/content/pages/genui.zh.md`、`docs/registry/workstreams.tsv`。audit 490 文件 0 违规、全量 `node scripts/run-tests.ts` ALL PASS 21/21、strict gate PASS（127/222）。

### D-124 SDK behaviors 对照与保留（P2 W-15，2026-12-25）
- **决定**：
  - 对照上游 `@tone-ui/sdk/src/behaviors/` 实测全部 **14** 个 behavior 模块（上游测试标题亦为 `14 Atomic Headless Behaviors`；PLAN/分析中的「15 个」差 1，疑把 `agent.ts`/WebMCP 或 primitive 编译器计入，已在 `docs/sdk-behaviors.md` 记录）。
  - 丢弃 10 个被 `nsh/base` / `nsh/core` 覆盖的行为（controllable-state、disclosure、dismissable、focus-trap、popup、roving-focus、selection、shortcut、toast-queue、typeahead），逐项记录 nsh 模块证据（如 `popup.rs`、`roving.rs`、`listbox.rs`、`toast/manager.rs`、`collapsible.rs`、`accordion.rs`、keymap / `keys.rs` / `shortcut_input.rs`、data_table/select/combobox 选择、core focus/modal 焦点等）。
  - 保留 4 个未覆盖行为为纯 TS 工具并新增子路径 `nsh-tone/behaviors`（`packages/tone/src/behaviors/`，6 文件 1,252 行，零 DOM/零第三方依赖）：`createApprovalGate`、`createGridFocus`、`createReorder`、`createFocusRecovery`（移除回退 + 显式 capture/restore 补充）。相对上游去除 `HTMLElement`/`document`/`MutationObserver`/`PointerEvent` 依赖：grid 返回 NSH `role:"cell"`/`focusable`/`accessibilityState`/onFocus/onKeyDown 与 `onFocusCoord` 回调；reorder 由 NSH drop 调用 `setPointerOver` 并接受 NSH `KeyEvent.modifiers`；focus-recovery 使用 `ToneFocusTarget`（`focus()` + 可选 `isEnabled()`），移除了 DOM 观察器。
  - 范围外不移植：`agent.ts`（Agent/WebMCP 桥）、primitive 编译器、React/Vue/Solid/Vanilla 适配器。
  - 测试：新增 `tests/sdk-behaviors.test.ts` **8/8** 通过；`tests/package.test.ts` 增 behaviors 子路径/文件/文档断言（4/4）；`tests/package-check` 新增 `pkg-behaviors` = `function-function-function-function-4`（`nsh check` + `nsh test` 1/1）。
  - 文档：新增 `docs/sdk-behaviors.md`（范围、14 行为对照表、保留 API、NSH 适配差异、验证）；`docs/packaging.md`、`packages/tone/README.md` 同步。
  - W-15 置 `done`，进度 129/222（workstreams 13/18）；audit 506 文件 0 MUST/SHOULD；全量 `node scripts/run-tests.ts` ALL PASS 21/21；strict gate PASS。
- **理由**：避免在 NSH 上重复实现 `nsh/base` 已原生具备的焦点/选择/浮层/提示/披露/快捷键行为；仅保留 NSH 尚无等价物的审批队列、2D 网格导航、可访问列表重排与移除焦点恢复，且改写为无 DOM 的纯 TS 以适配 QuickJS/原生视图。
- **证据**：`packages/tone/src/behaviors/*`、`packages/tone/nsh.json`、`tests/sdk-behaviors.test.ts`（8/8）、`tests/package.test.ts`（4/4）、`tests/package-check`（1/1）、`docs/sdk-behaviors.md`、`docs/packaging.md`、`docs/registry/workstreams.tsv`。audit 506 文件 0 违规、全量 `node scripts/run-tests.ts` ALL PASS 21/21、strict gate PASS（129/222）。

### D-174 范围裁剪：砍掉整页 Blocks（用户决定，2026-12-27）
- **决定**：用户决定「block 部分都砍掉」——Tone 的 10 个整页 Blocks（`auth-glass-block`、`settings-workspace-block`、`ai-workspace-block`、`analytics-dashboard-block`、`editorial-portal-block`、`agent-studio-block`、`issue-workspace-block`、`billing-team-block`、`onboarding-wizard-block`、`knowledge-docs-block`，chunk `editorial-blocks`）移出交付范围，不再实现。
- **登记方式**：`docs/registry/components.tsv` 保留这 10 行以便追溯，状态置 `blocked`，notes 记 `user-cut 2026-12-27: 用户决定砍掉整页 Blocks（不在范围），保留登记以便追溯`。因此 `progress.mjs --check --strict` 仍按 222 总数报 0 违规（178/222 done）；「blocked」列表中的这 10 项即用户裁剪项，不占用后续队列（`--next` 仅列 todo/in_progress/review）。
- **影响**：`nsh-tone/blocks` 子路径继续保留为诚实的空模块（`export {}`，稳定子路径，不再承诺具体 export 计划）；`packages/tone/src/blocks/index.ts` 注释改为「reserved empty entry — full-page Blocks are cut from scope」；`PLAN.md` 的 P3 范围注记与 `docs/packaging.md`、`packages/tone/README.md` 同步说明这 10 个整页 Blocks 已裁剪。`docs/tone-cli.md` / `tests/audit-cli.test.ts` 的 204 条目与 222 总数不变（登记保留）。
- **备注**：`docs/registry/components.tsv` 中分类为 `blocks` 的已交付条目（AI 族 18 项，如 `chat-thread`、`agent-graph`、`tool-call-card` 等，chunk `ai`）不属于「整页 Blocks」，保留不动。
- **来源**：用户 2026-12-27 指示「block 部分都砍掉」。
- **追加（2026-12-28）**：用户进一步决定「她文档页的 patterns 我都不想要」「editorial-blocks 里的我都不要 都砍掉」——Tone 文档页的 88 个 pattern（P3 剩余全部 33 条：editorial 13、patterns 9、form 5、navigation 4、overlay 2、core 1、feedback 1，含进行中的 `image-compare`）以及 `editorial-blocks` chunk 全部 23 条均移出范围；`docs/registry/components.tsv` 中这些行统一置 `blocked`，notes 记 `user-cut 2026-12-28`。116 个原子 component 与 P0–P2 已交付的 chart/AI/fluid-mobile pattern（含已交付的 `cascader`、`shortcut-sheet` 等 6 个 P3 pattern）保留不动。`image-compare` 刚开始的实现准备（新增的两个 Lucide SVG `move-horizontal`/`image-off` 与重建的 `lucide-icons.ts`）已全部回滚，图标子集仍为 70 个。P3 至此无可做条目，剩余仅 P4/P5 的 5 个 workstream（W-12、W-13、W-16、W-17、W-18）。

### D-182 文档站（W-12 `docs-site/`，2026-12-28）
- **决定**：按 D-008 落地 Astro 静态文档站（中文 + 英文），实现与文档见 `docs/docs-site.md`。
  - **技术栈**：`docs-site/package.json` 仅依赖 `astro@7.5.3`（`@astrojs/markdown-remark` 在 Astro 7 已内置）；Shiki（随 Astro 安装，`shiki@4.8.2`）用于 demo 源码高亮；`bun install` / `bun run build` / `bun test tests`。`bun.lock` 曾因本地 registry 不可达改用 npmmirror 安装，已把 tarball URL 还原为 `registry.npmjs.org`。
  - **内容单一源**：`docs/registry/components.tsv` + `docs-site/src/content/api/<id>.{en,zh}.md` frontmatter → `scripts/gen-docs.mjs` 生成 `docs-site/src/generated/catalog.ts`（171 条 done；`--check` 守卫，`tests/docs-site.test.ts` 调用）；`docs-site/src/content/pages/{guide,genui}.{en,zh}.md` 为指南与 GenUI 页（`genui.zh.md` 为 GenUI 页中文正文）。
  - **页面**：`/`、`/components`（171 卡，筛选）、`/components/<id>`（171 × 2 语言；`ApiDoc.astro`：面包屑 + 页头 + `DemoPanel` + Markdown 正文 + TOC + 上/下一项；正文重复的 `# Title` 用 CSS 隐藏）、`/playground`、`/tokens`（149 色块 + 半径/尺寸表，读取 `tone.theme.json`）、`/guide`、`/genui`；中文镜像在 `/zh/…`；`astro build` 354 页（约 5 s）。
  - **Markdown 孪生 / llms**：`/components/<id>.md` 与 `/zh/components/<id>.md`（frontmatter `url/description/export/category/group/lang` + 改写为绝对 `.md` URL 的正文，`(/api/<id>)` → `/components/<id>.md`）、`/guide.md`、`/genui.md`、`/llms.txt`（按语言与分组列出全部 `.md` 并互链 `zh/llms.txt`）、`/zh/llms.txt`、`/llms-full.txt`（全部英文组件页 + guide + genui，约 2.2 MB）。
  - **Demo 运行（NSH web player）**：自有播放器 `docs-site/player/index.html` + `player.js`（`createPlayer` → `runModule("demos/<id>.js")`；`?playground` 加载 `nsh-playground.wasm`；`postMessage`：`ready` / `rendered` / `height` / `compiled` / `log` / `runtime-error`）。`scripts/build-demos.mjs` 把 `gallery/src/demos` 与 `gallery/src/assets` 复制到 `docs-site/.play-build/`，为每个 catalog 条目生成 `<ToneApp><View padding 16><XxxDemo/></View></ToneApp>` 入口并 `nsh build --release`（171 个模块，每条约 0.3–0.6 s），再组装 `docs-site/public/play/`（`nsh.js`、`browser/`、`nsh-syntaxes.bin` 来自 `~/.nsh/runtime/web`；`nsh.wasm` 取 `NSH_DOCS_BROWSER_WASM` 或 `nsh-browser.wasm`；`nsh-playground.wasm` 取 `NSH_DOCS_PLAYGROUND_WASM`；`lib/nsh-tone.js` = `export * from "nsh-tone"` 的 `nsh build` 产物；`demos.json`）。`public/play/` 与 `dist/`、`.play-build/`、`node_modules/` 均在 `docs-site/.gitignore`，不入库。
  - **Playground**：右侧 iframe `play/index.html?playground`；每次运行 `player.compile(source)`（`nsh_compile`，仅 TSX → JS，不改写说明符），成功后在编译结果前插入 `import { applyToneTheme } from "nsh-tone"; applyToneTheme();` 并以 `runModule(blobUrl, { imports: { "nsh-tone": "./lib/nsh-tone.js" } })` 运行（`lib/nsh-tone.js` 的 `from "nsh"` / `from "nsh/base"` 由运行时 facade 提供）；编译错误显示 Clang 风格消息；`console.*` / 未捕获错误回送输出面板；4 个内置示例（Button / Counter / Badges / Switch & checkbox）；700 ms 防抖、Ctrl/⌘+Enter、Tab 插入两空格、localStorage 草稿；主题随文档页切换（`applyToneTheme()` 使 Tone token 生效，`ToneApp` 背景随 `setDark`）。
  - **主题同步**：`theme-toggle.ts` 管理 `data-theme` + localStorage；无存储时跟随系统（CSS `prefers-color-scheme` 与 Base.astro 首屏脚本）；demo iframe 加载完成后收到 `{ type: "theme" }`，播放器同时设 `html` 底色（`#0f0f10` / `#ffffff`）并 `player.setDark`；demo 高度经 `postMessage` 回报，超过 `max(640, 72vh)` 封顶（可滚动 demo 显示为可滚动窗口）。
  - **环境事实 / 偏差**：
    - Astro 7 的 YAML 解析器拒绝未加引号且含 `: ` 的 `description`：`docs-site/src/content/api` 中 140 篇英文文档的 frontmatter `description` 改为 JSON 双引号字符串（内容不变，仅语法）。
    - 本机 registry.npmjs.org 直连 TLS 偶发失败；`bun install` 用 `NPM_CONFIG_REGISTRY=https://registry.npmmirror.com/`，锁文件 URL 已还原。
    - `nsh build` 要求图片资产位于应用目录内，因此 demo 构建复制 gallery 源与 assets 到 `.play-build/`。
    - `nsh_compile` 不做模块解析；Playground 的 `nsh-tone` 依赖运行期 `imports` 映射与运行时 facade。
    - 本机 `~/.nsh/runtime/web` 的 wasm 无 `nsh_compile` 导出；`nsh-playground.wasm` 由 vendor fork 用 `cargo build --profile web -p nsh-platform-web --no-default-features --features compiler --target wasm32-unknown-unknown --target-dir target/web-playground` 构建（约 3 分钟，需 wasm32 目标与 clang/llvm-ar，本机已有）。`nsh-browser.wasm` 用 feature `browser` 构建。
    - 未做：Pagefind 搜索（仅组件筛选）、组件页 Edit on GitHub / 版本切换、中文 `llms-full.txt`；`scripts/run-tests.ts` 未纳入 docs-site 构建（需 bun + Astro 依赖，另由 `tests/docs-site.test.ts`（6 项 Node 守卫）与 `docs-site/tests/docs.test.ts`（11 项 bun 测试，含构建产物）覆盖）。
    - 文档站页面实测（headless Chrome）：`/components/button/` 亮/暗切换 iframe 底色 `rgb(255,255,255)` ↔ `rgb(15,15,16)`、demo 高度 156px；`/components/data-table/` 暗色系统主题高度封顶 408px；`/zh/components/empty-state/` 中文页与 TOC；`/playground/` 编译运行 Button / Counter 并显示错误 TSX 的 Clang 风格消息；`/`、`/components/`（171 卡）、`/tokens/`（149 色块 + 150 尺寸行）、`/genui/`、`/guide/`、`/zh/`。
- **理由**：沿用 NSH 官方文档站做法（Astro 静态站 + Markdown 源 + 每页 `.md` + `llms.txt`）；自有播放器页面直接驱动 `createPlayer` 并支持 `imports` 映射，使 Playground 可导入 `nsh-tone`；demo 由 gallery 现有演示直接构建，文档与画廊保持一致。
- **证据**：`docs-site/`（`astro.config.mjs`、`package.json`、`bun.lock`、`src/`、`player/`、`tests/docs.test.ts`、`.gitignore`）、`scripts/gen-docs.mjs`、`scripts/build-demos.mjs`、`tests/docs-site.test.ts`（6/6）、`docs-site/tests/docs.test.ts`（11/11）、`docs/docs-site.md`、`docs/screenshots/docs-site/{home,components,tokens,playground,component-light,component-dark,component-zh,genui}.png`、`docs/registry/workstreams.tsv`（W-12 done）。strict gate 184/222 → **185/222**。

### D-183 Skill（W-13 `skills/nsh-tone/`，2026-12-28）
- **决定**：落地 `skills/nsh-tone/` 自包含 AI skill 包，结构与内容见 `docs/skill.md`。
  - **入口页**：`SKILL.md`（英文）+ `SKILL.zh.md`（中文）手写：frontmatter `name: nsh-tone` + 触发式 description；11 原则表（P0/P1 摘要）；三路径分流 Triage（A 用组件 `api` → 组合；B 新页面 `scaffold`/`recipe` → `audit --strict` → `nsh check/test`；C 审计对齐 `audit <paths>` → 修 MUST）；NSH 安装（`node scripts/tone.mjs init`、`nsh add --path packages/tone`、theme/tailwind/dependency、字体子路径、`ToneApp`、`ToneThemeController` / `ToneThemeScope`）；CLI 与 URL 地图（`llms.txt`、`.md` 孪生、`/guide.md`、`/genui.md`、`/tokens`、`/playground`）；references 索引；171 组件家族导览（core 40 / form 35 / overlay 14 / navigation 28 / data 35 / AI blocks 19 + GenUI + behaviors）；24 条审计红线摘要；token 速查（真实 token 名：`tone-bg-*` 表面/状态、`tone-ink-*` 文本/实面墨色）；验证与诚实条款；复制配方；范围声明（patterns 与 editorial-blocks 不在库内）。
  - **生成器 `scripts/build-skill.mjs`**（`--check` 守卫，`tests/skill.test.ts` 调用）生成 9 个文件：
    - `scripts/tone.mjs`（~1.24 MB 离线 CLI，零依赖、Node 18+、ESM）：扫描器 + 24 条规则从仓库 `scripts/tone.mjs` 原样截取（`Source scanning helpers` → `SKIP_DIRS` 之前），并嵌入 `ENGINE_FILES` 列表；`COMPONENTS`（171）、`TOKENS`（362）、`PRINCIPLES`（11）、`RULES_DATA`（24，去掉 `check` 函数）、`RECIPES`（5）、`SCAFFOLDS`（5）内联；子命令 `start / audit / principles / tokens / api / recipe / scaffold / help / --version`；`audit` 默认审计当前目录，`--strict` / `--rule` / `--json` / `--list-rules` / `--quiet`；`tokens --slice` 支持 `--family`，退出 1 于未命中；`api <id> [--lang zh] [--json]`，`code-block` 无 Props 表时回退解析 `ToneCodeBlockProps` 接口；`scaffold --out` 写文件。
    - `references/{principles,audit,components,components.zh,tokens,recipes}.md` 与 `data/{components,tokens}.json`：组件数据来自 `components.tsv`（done 行）+ 双语文档 frontmatter/用法/API 表（解析转义 `\|`）；`components.json` 每组件含 `id/export/name/nameZh/kind/category/phase/doc/description{en,zh}/usage{en,zh}/props{en,zh}`（每个 props 表为 `{section, head, rows}` 列表）；tokens 来自 `token-values.json`。
  - **token-values 生成**（`scripts/build-theme.ts` 的 `buildTokenValues()`，产物 `packages/tone/theme/token-values.json`，362 条，`light`/`dark`/`family`/`source`）：color 149（theme light/dark，`var()` 链解析）、typography 37（theme 字号/字重/字号档/行高/字距/font 栈 + display clamp 公式）、motion 34（theme 时长/按压缩放/页面位移/跑马灯 + tailwind ease `cubic-bezier()`）、glass 26（light 色的 20 + finishes 的 13 个 fill/shadow/blur/saturate/brightness/contrast… 按 glass 家族计数）、elevation 19（shadow/bevel/input-trough/specular 17 + 两个 thumb shadow）、layout 97（theme 间距/控件高/圆角/图标/bp/容器/z-index + responsive `clamp()/ch/env()` + `corner-shape`）。`TONE_THUMB_SHADOW_TOKENS`（Tone `01-tokens.generated.css` 的 `--tone-control-thumb-shadow` / `--tone-switch-thumb-checked-shadow` 两套 light/dark 值）加入 `theme/schema/semantic.ts`；`theme/schema/index.ts` 的 `export * from "./semantic.ts"` 已带出。`tone.mjs sliceTokens()` 改为读 `token-values.json` 兜底：362 token 全部有 light/dark 值（此前 73 个非 theme token 为 `undefined`），输出增加 `family`/`source`；`tokens --slice` 新增 `--family`。
  - **与仓库 CLI 的关系**：仓库 `scripts/tone.mjs` 仍是开发/仓库工具（含 `init/plan/handoff`）；skill CLI 是分发副本（不含 `init/plan/handoff`，数据内联）——两者共享扫描器/规则/principle/recipe/scaffold 源，`tests/skill.test.ts` 断言 `--list-rules --json` 完全一致、坏文件命中规则一致。
  - **偏差/说明**：
    - `tests/audit-cli.test.ts` 原断言 `handoff.next.length === 5` 在队列仅剩 4 个可做 workstream（W-13/16/17/18）时失败，改为 `> 0 && <= 5`（`da7b97b`）。
    - skill CLI 审计外部项目时不豁免引擎文件（仅当路径后缀匹配 `ENGINE_PATHS` 才豁免，用于在仓库内从任意 cwd 审计 `packages/tone/src` 时与仓库 CLI 一致）。
    - `references/components.md`（534 KB）与 `components.zh.md`（525 KB）按“按需 grep 单个标题”的方式使用，SKILL.md 明确提示不要整篇读入。
    - 未做：`npx skills add` 发布（需仓库公开托管，P-001 未决）；skill CLI 的 `init/plan/handoff`（依赖仓库 `nsh init` 与 `progress.mjs`，不属于离线 skill 范围）。
- **理由**：保留 Tone 原 `skills/tone-ui` 的“11 原则 + 三路径分流 + CLI 地图”骨架并改写成 NSH 术语；自包含 CLI 使 skill 可单独安装（`skills add`）而不要求仓库检出；生成器 + `--check` 保证内容不漂移。
- **证据**：`skills/nsh-tone/{SKILL.md,SKILL.zh.md,scripts/tone.mjs,references/*.md,data/*.json}`、`scripts/build-skill.mjs`、`scripts/build-theme.ts`、`theme/schema/semantic.ts`、`packages/tone/theme/token-values.json`、`tests/skill.test.ts`（7/7）、`docs/skill.md`、`docs/registry/workstreams.tsv`（W-13 done）。

### D-184 发布（W-16 `scripts/release.mjs` / `CHANGELOG.md` / `docs/release.md` / crates.io 存根 / Git tag，2026-12-28）
- **决定**：0.1.0 以两种来源发布同一个 TSX nshm `packages/tone/`（占位名 `nsh-tone`，MIT，`nsh >=0.11`），规则与步骤见 `docs/release.md`。
  - **版本策略**：SemVer；库版本唯一事实源 `packages/tone/nsh.json` `version`，Git tag 为 `v<version>`（附注 tag，打在只含包内容的 split 提交上，不与 monorepo 提交共用一个 tag 名）。0.x 阶段破坏性改动升 minor 并在 CHANGELOG `Changed` 写旧/新写法；已发布 tag 不移动（`tag` 检测到冲突报错）。CLI 工具版本独立（审计 CLI 1.0.0、发布助手 0.1.0）。
  - **Git 来源（完整包）**：`release/nsh-tonenote` 分支 = `git subtree split --prefix=packages/tone HEAD` 的提交（分支根即 nshm），本地已建附注 tag `v0.1.0` 并完成实测；**未推送**（仓库无 remote，P-001 精确名/owner 未定）。仓库公开后推送该分支与 tag，应用 `nsh add github:<owner>/<repo>@^0.1.0`。
  - **crates.io 来源（精简存根 crate）**：crates.io 默认 `.crate` 上传上限 10 MiB（`rust-lang/crates.io` `src/config/publish_limits.rs` 的 `upload_size = 10 * 1024 * 1024`，`cargo` 文档 `publishing.html` 同述）。实测完整 `packages/tone` 打包 44.1 MiB 压缩 / 61.2 MiB 解压（422 文件，CJK 三套字体 base64 模块占 ~43 MiB 压缩），超限 4 倍，不能原样发布。故 `scripts/release.mjs stage` 在 `dist/nsh-tone-crate/`（gitignore）生成存根 crate：受版本控制的包文件去掉 CJK 子路径（导出 `nsh-tone/fonts/{misans,harmony,oppo}` 与 6 个源文件 `src/fonts/{misans,harmony,oppo}.ts`、`src/generated/fonts/cjk-*.ts`），保留 `nsh-tone/fonts/latin`（默认字体）与 `nsh-tone/fonts/system`（无文件），加 `Cargo.toml`（name/version 与 `nsh.json` 一致、edition 2024、MIT、`keywords=["nshm",…]`、`categories=["gui"]`、`[workspace]`）与只含注释的空 `src/lib.rs`（无 `#[native_module]` → nsh 视为 TSX nshm、不链接 Rust）。实测 415 文件、1.78 MiB（1,862,175 B）压缩，`cargo package` 通过。**取舍**：crates.io 版无内置 CJK 字体子路径（`nsh-tone/fonts/system` 与拉丁三套正常）；需要 MiSans/HarmonyOS/OPPO 的应用走 Git tag 或 `--path`。后续如需可从 crates.io 单独分发 CJK 字体（独立 nshm），本版不做。`cargo publish` 未执行（需 crates.io token）。
  - **CHANGELOG**：Keep a Changelog 格式，`[Unreleased]` 在顶，`[0.1.0] - 2026-12-28` 汇总 token 管线、主题运行时、look 层、171 条组件/模式、图标、字体、GenUI、behaviors、打包、审计 CLI、文档站、skill、发布工具与 gallery，并列 Known limitations（macOS 验收与多端待 W-17、crates.io 无 CJK、占位名）。
  - **`scripts/release.mjs`**：零依赖，`check | stage [--out DIR] [--no-package] | tag [--dry-run] | --version | help`；导出 `checkSource/changelogProblems/checkTag/checkRelease/parseChangelog/escapingImports/stagePackage/packageCrate/runCli` 及 `RELEASE_BRANCH/CJK_ONLY_EXPORTS/CJK_ONLY_FILES/CRATE_UPLOAD_LIMIT/DEFAULT_STAGE_DIR`；`check` 校验清单/exports/CHANGELOG/本地 tag（附注类型、`v<version>:nsh.json` 与清单一致、分支与 tag 同一提交）/包内无越界相对 import；`tag` 拒绝 `packages/tone` 有未提交改动并校验 split 提交根目录就是包本身。
  - **随 W-16 发现并修复的 nshm 自包含缺陷**（`4776828`）：`src/genui/channels/email.ts` 原 `import … from "../../../../../theme/schema/palettes.ts"` 越出 `packages/tone/`，monorepo 内 `nsh check` 正常但装成 nshm（`~/.nsh/nshms` 或 crates.io 解包）后 `nsh check` 报 TS2307。修法：`scripts/build-theme.ts` 新增生成文件 `packages/tone/src/generated/email-palettes.ts`（10 个生成文件；从 `theme/schema/palettes.ts` 取 sand 画布 light/dark + `TONE_DEFAULT_ACCENT_SCHEMA` light/dark + `TONE_STATUS_SCHEMA`，并生成自带接口类型，无 import），`email.ts` 改指 `../../generated/email-palettes.ts`。同步更新 `docs-site/src/content/pages/genui.zh.md`、W-14 决策 D-…（追加 W-16 修正注）。
- **理由**：crates.io 10 MiB 硬上限与 CJK 字体内嵌（`registerFont` base64，D-020）冲突，无法两全；Git tag 给完整包、crates.io 给「拉丁字体 + 全部组件/GenUI/behaviors」的精简包是零分叉的可行解（同一源码、同一版本号、存根由脚本生成）。本地附注 tag + `release/nsh-tonenote` 只建本地 ref、不 push，符合协议；crates.io 发布留给仓库公开后执行。
- **验证**：`tests/release.test.ts` 7/7（源不变量、CHANGELOG 反例、包无越界 import、本地 tag/分支、CLI 版本/帮助/错误、`stage` 存根内容、`cargo package` ≤ 10 MiB 且解包检查）；`node scripts/release.mjs check` 通过；`node scripts/build-theme.ts --check` 10 文件；`tests/theme.test.ts` + `tests/genui-channels.test.ts` 33/33；`tests/package-check` `nsh check` + `nsh test` 1/1；`tests/genui-check`、`gallery` `nsh check` 通过；`node scripts/tone.mjs audit` 727 文件 0 违规；手工：完整包 44.1 MiB（超限）/ 存根 1.78 MiB，本地裸仓 `nsh add file://…` 安装 `v0.1.0` 后临时应用 `nsh check` + `nsh test` 1/1 通过，解包存根 `nsh add --path` 后同样 1/1 通过。
- **证据**：`CHANGELOG.md`、`scripts/release.mjs`、`docs/release.md`、`tests/release.test.ts`、`packages/tone/src/generated/email-palettes.ts`、`scripts/build-theme.ts`、`packages/tone/src/genui/channels/email.ts`、`docs/registry/workstreams.tsv`（W-16 done）、本地 tag `v0.1.0` 与分支 `release/nsh-tonenote`。

### D-185 多端验收（W-17：平台矩阵 / 玻璃降级 / 巡检，2026-12-28）
- **决定**：W-17 以「巡检夹具 + 真实目标矩阵 + 实底优先修正」完成；矩阵与缺口见 `docs/platforms.md`。
  - **玻璃降级修正（库内）**：
    - `packages/tone/src/looks/surface.ts` `glassSurfaceLook(kind, options)` 改为按平台分派的实底优先配方（与 Tone `03-surfaces-glass.css` 对齐）：`floating`（默认）/`pill`/`base` → 实底 `popover` 纸面（浅 `#ffffff` / 深 `#1d1d20`）+ 1pt `tone-border`（深色 `tone-border-strong`）+ 两层 `shadowPopover`，无渐变填充、无 `backdropFilter`；`bar` → 实底 `tone-bg` + 1pt `tone-rail` + `barShadow`；`pillActive` → 实底 `surface`（浅）/`elevated`（深）+ `tone-border`/`tone-border-strong` + `shadowXs`；`nested` → 实底 `surface`/`elevated` + `nested.border`/`nested.shadow`；`media` 仅在 `glassBackdropSupported()` 为真时输出 `toneGlassStyle("media", { clarity })`（磨砂 `tone-glass-media-bg`、`tone-glass-media-border`、media 阴影、`backdropFilter`），Linux/终端/GPUI 回退为实底 `popover` + `tone-border` + `shadowPopover`。原先误用 `tone-glass-floating-bg`（半透明 0.88/0.9）+ floating fill 渐变 + 24pt 模糊，违背 D-110 的 solid-first 契约并在无背景滤镜平台形成半透明无模糊表面。
    - `packages/tone/src/looks/lightbox.ts` `darkGlass()` 改为深色实底 `.tone-glass-floating` 配方（`tone-bg-popover` `#1d1d20`、`tone-border-strong` `#3f3f44`、深色 `shadowPopover`），不再用 `toneGlassStyle("floating", { polarity: "dark" })`；移除 `toneGlassStyle` 导入。
    - `packages/tone/src/looks/arc-slider.ts` 拖动镜头：有背景滤镜时保持 78% 半透明 `surface`/`elevated` + 2pt 模糊；无背景滤镜时实底 `tone-control-thumb` + 拖动边框（Tone `[data-tone-surface="solid"]` 规则），`ArcSliderPalette.dragBackdrop` 改为可选。
    - `packages/tone/src/looks/prompt-composer.ts` 补全菜单边色改为 `tone-border`（与 `glassSurfaceLook("floating")` 一致）。
    - 同步更新 8 组组件测试（`floating-bar`、`toc`、`tour`、`prompt-composer`、`index-bar`、`lightbox`、`arc-slider`、`sticky-action-bar`）的实底期望值（`#ffffffff`/`#1d1d20ff`、`#e8e8ebff`/`#3f3f44ff`、2 层 `shadowPopover`、bar `#0a0a0bff`）与 12 份 zh/en API 文档（`floating-bar`、`toc`、`tour`、`prompt-composer`、`index-bar`、`lightbox`、`arc-slider`、`sticky-action-bar`）；`docs-site` 已重建。
  - **巡检夹具** `tests/platform-check/`：`nsh.json`/`nsh.lock`/`tsconfig.json`（`nsh-tone` 路径依赖）、`App.tsx`（720×520 单屏夹具：`platform`/`glassBackdropSupported`/`progressiveBlurUsesSlices`/`colorScheme`/`locale` 文本 + `glassSurfaceLook`×5 + `glassLook({media:true})` + `ToneGlass`/`ToneGlassPill`/`ToneFloatingBar`/`ToneProgressiveBlur`/`ToneCard`/`ToneCheckbox`/`ToneSwitch`/`ToneSelect`/`ToneButton` 图标钮与带标签按钮/`ToneIcon`）、`App.test.tsx`（4 条：平台特征与 backdrop 规则；浅色实底纸面 + media 磨砂/回退 + 渐进模糊切片/回退；深色表面；控件语义 + 图标画布在终端不绘制 + 真实截图 PNG/TUI cells）、`.shots/PlatformShots.test.tsx`（隐藏截图测试，`--shots` 调用）、`tests/platform.test.ts`（5 条守卫：夹具接线、矩阵脚本渲染与目标表、`docs/platforms.md` 矩阵/降级规则/缺口、平台截图真实 PNG/TUI JSON、headless 行实跑）。
  - **矩阵脚本** `scripts/platform-matrix.mjs`：`--only <target>`、`--json`、`--write`（写回 `docs/platforms.md` 的 `<!-- MATRIX:START/END -->` 表）、`--shots`；可用目标 `headless`、`tui`、`web`、`linux`、`gpui`，不可用平台 `macos`、`windows`、`ios`、`catalyst`、`android` 统一列 `not run` 并附原因（缺 host/SDK 或未发布 linux-x86_64 运行时）。
  - **报告** `docs/platforms.md`：验收方式、脚本生成的实测矩阵、降级规则表、平台差异与已知缺口、不可运行平台说明、既有组件测试的跨目标假设说明。
  - **实测（2026-12-28，linux-x86_64，nsh 0.11.0）**：headless（`ios/ios/phone`，backdrop=true）4/4；TUI（`linux/linux/terminal`，backdrop=false，图标不绘制、`[✓] Remember`/`Pro▾`、cells 90×33 JSON）4/4；web（`web/web/desktop`，backdrop=true，PNG 26726 B）4/4；Linux GTK（`linux/linux/desktop`，backdrop=false，PNG 35879 B）4/4；GPUI（报告 `linux/linux/desktop`，backdrop=false，PNG 47496 B）4/4。截图存 `docs/screenshots/platform/{linux,gpui,web}.png` 与 `tui-cells.json`。
  - **已知缺口（如实记录，未在库内修）**：gpui 宿主 `initial_environment()` 未设 `Environment.platform`，`platform.name` 回落到 OS 名（Linux 实测 `linux`）——Linux 上因 `os==="linux"` 仍降级，macOS/Windows 的 GPUI 宿主（本机未验证）会被 `glassBackdropSupported()` 误判为 true；修复属 fork（gpui host 设 `platform: Some("gpui")`），本机 gpui 运行时为下载的预编译二进制，未重建；GPUI 不绘制 `maskImage`（`ToneMeter` 分段遮罩、`ToneWheelPicker` 遮罩被忽略）；TUI 的 `app.viewStyle` 边框色为 `undefined`；web 无头 Chrome 的 `locale()` 跟随浏览器（本机 zh-CN）。
  - **未做/留给后续**：macOS/Windows/iOS/Android 真机或模拟器验收（各平台里程碑）、688 条既有组件测试的跨目标重写（W-18 逐组件截图对照）、fork 重建 gpui host 以设 `platform`。
- **理由**：Tone 的 `.tone-glass-floating` 本来就是实底 popover 纸面（`03-surfaces-glass.css`），NSH 文档（`design-guides.md`、`linux.md`、`gpui.md`）也要求无 backdrop 的平台不画半透明表面；把 `glassSurfaceLook` 与 lightbox/arc-slider 统一到「有 backdrop 才磨砂、否则实底纸面」后，Linux/终端/GPUI 上不再出现无模糊的半透明浮层，且所有组件/文档/测试与 Tone 一致。
- **证据**：`packages/tone/src/looks/{surface,lightbox,arc-slider,prompt-composer}.ts`、`tests/platform-check/{App.tsx,App.test.tsx,.shots/PlatformShots.test.tsx,nsh.json,nsh.lock,tsconfig.json}`、`tests/platform.test.ts`、`scripts/platform-matrix.mjs`、`docs/platforms.md`、`docs/screenshots/platform/{linux.png,gpui.png,web.png,tui-cells.json}`、`docs-site/src/content/api/*`（12 文件）、`tests/components/*`（8 文件）、`tests/README.md`、`CHANGELOG.md`、`docs/decisions.md`。回归：`node --test tests/*.test.ts` 139/139（提交后含 `release.test.ts` 的 tag 干净检查），组件 `nsh test` 688/688（697 中 1 条为并发/时序抖动，单跑 5/5），`node scripts/platform-matrix.mjs` 5/5 可用目标 + 5 个 not run，`node scripts/progress.mjs --check --strict` 188/222。

### D-186 GitHub 发布：README / LICENSE / 文档站 GitHub Pages / 仓库推送（2026-12-28）
- **决定**：仓库公开到 GitHub `Yuze0101/nsh-tone`（Apache/MIT 主体 MIT），根目录补 `README.md`（英文）+ `README.zh.md`（中文）与 `LICENSE`（MIT，`Copyright (c) 2026 Yuze0101`）；文档站作为 GitHub Pages 项目站点发布在 `https://yuze0101.github.io/nsh-tone/`。
  - **命名**：P-001 此前为占位；本仓库沿用 `nsh-tone` 作为包名 / 仓库名 / 站点子路径（`nsh-glyph` 的同类命名习惯）。改名时需同步 `packages/tone/nsh.json` `name` / exports、站点 URL、安装文档。
  - **站点 URL**：`docs-site/astro.config.mjs` `site: https://yuze0101.github.io`（Astro 的 `site` 是源站；`base` 由 `PUBLIC_SITE_BASE` 提供，Pages 传 `base_path`）；`docs-site/src/lib/site.mjs` `SITE_ORIGIN` / `SITE_BASE`（`/nsh-tone/`）/ `SITE_URL` = `https://yuze0101.github.io/nsh-tone`，`abs()` 统一拼 `SITE_URL`（项目子路径下 `new URL(url(path), SITE_ORIGIN)` 会丢掉 `/nsh-tone/`，已改）；`REPO_URL` 指向本仓库，`TONE_URL` 保留指向 ToneNote；Footer `GitHub · Tone UI`。`scripts/build-skill.mjs`（生成 skill 数据与 references）、`scripts/release.mjs`（Cargo.toml homepage/documentation）、`skills/nsh-tone/SKILL*.md` 同步。
  - **GitHub Pages workflow** `.github/workflows/pages.yml`：`main` push / 手动触发；`actions/checkout@v7`（`submodules: recursive`）→ clang/llvm → rust stable + wasm32 → cargo cache（工作区 `vendor/nsh`）→ node 24 / bun 1.4.2 → `native-shell/setup-nsh@v1`（`v0.11.0`，`components: web`）→ 在 `vendor/nsh` 构建 `nsh-platform-web`（`--profile web --no-default-features --features compiler` 与 `browser`，`--target wasm32-unknown-unknown --target-dir target/web`）→ `bun install --frozen-lockfile` → `NSH_DOCS_RUNTIME` 取 setup-nsh 安装目录下的 `runtime/web`（含 `nsh.js` / `nsh-syntaxes.bin` / `nsh-dev.wasm`）→ `NSH_DOCS_BROWSER_WASM` / `NSH_DOCS_PLAYGROUND_WASM` 指向构建产物运行 `node scripts/build-demos.mjs` → `actions/configure-pages@v6` → `PUBLIC_SITE_BASE=${{ steps.pages.outputs.base_path }} bun run build` → `bun test tests` → `actions/upload-pages-artifact@v5` → `actions/deploy-pages@v5`。
  - **README 安装说明**：`nsh add github:Yuze0101/nsh-tone@^0.1.3`；主题通过 `nsh.json` `"theme"` 指向应用内 `theme.json`（复制 `packages/tone/theme/tone.theme.json`）并合并 `packages/tone/theme/tailwind.json` 到 `"tailwind"`（与 `tone.mjs init` 写的内容一致，在临时应用里 `nsh check` + `nsh test` 实测通过）；或仓库内 `node scripts/tone.mjs init my-app`。
  - **版本 0.1.3**：`fe8560a` 同步 `vendor/nsh` 到 `0fbf258` 后重新生成 `packages/tone/theme/contrast-report.{json,md}`（`nsh` pin 与 `tone-corner-shape` exclusion 文案），包内容与 `v0.1.2` tag 提交不一致；`release.mjs tag` 拒绝移动已有 tag，故按 patch 发 `0.1.3`（CHANGELOG `[0.1.3] - 2026-12-28` Changed；10 个 `nsh.lock`、`tests/package.test.ts` 同步）。`v0.1.3` 为新的 split 提交上的附注 tag。
  - **推送**：`main` = 当前 `work/p0` 分支 HEAD；`release/nsh-tonenote` 与 tags `v0.1.0`..`v0.1.3` 一并推送；Pages 构建类型设为 workflow。
- **理由**：用户要求把仓库推到 GitHub，并补项目介绍 / README / 文档页 / MIT 许可。项目主体许可为 MIT（D-006），文档站按 NSH 官方同样的 GitHub Pages 静态部署方式。
- **证据**：`README.md`、`README.zh.md`、`LICENSE`、`.github/workflows/pages.yml`、`docs-site/astro.config.mjs`、`docs-site/src/lib/site.mjs`、`docs-site/src/components/Footer.astro`、`docs-site/src/content/pages/guide.{en,zh}.md`、`docs-site/tests/docs.test.ts`、`scripts/build-skill.mjs`、`scripts/release.mjs`、`docs/docs-site.md`、`docs/release.md`、`CHANGELOG.md` `[0.1.3]`、`packages/tone/nsh.json`、GitHub 仓库 `Yuze0101/nsh-tone`。

### D-187 crates.io 发布：`nsh-tone` 0.1.3 与 `.github/workflows/release.yml`（2026-12-28）
- **决定**：用 GitHub Actions Release workflow 把存根 crate 发布到 crates.io；首个已发布版本 **`nsh-tone` 0.1.3**（<https://crates.io/crates/nsh-tone/0.1.3>，由用户配置的 `crates.io` environment secret `CARGO_REGISTRY_TOKEN` 认证）。
  - **workflow** `.github/workflows/release.yml`：触发条件 `push: tags: ["v*"]` 或 `workflow_dispatch`（输入 `tag`，缺省 `v<manifest version>`）；`environment: crates.io`；job 在 `ubuntu-latest` 上 checkout `main`（`fetch-depth: 0`）+ node 24 + rust stable，解析 tag（校验形如 `v0.1.3`、等于 `packages/tone/nsh.json` 版本、等于 `git show <tag>:nsh.json` 版本，并用 `git diff --quiet "$tag^{commit}" "HEAD:packages/tone"` 证明 tag 的包树与 `main` 的 `packages/tone` 一致——tag 在 split 分支 `release/nsh-tonenote` 上，不在 `main`）；`node scripts/release.mjs stage` 生成并校验 `dist/nsh-tone-crate/`（416 文件，1.78 MiB ≤ 10 MiB）；`cargo publish --allow-dirty` 前先查 crates.io API，已发布的版本跳过；token 只经 `env` 传入，不打印；最后轮询 `crates.io/api/v1/crates/nsh-tone/<version>` 确认上线。
  - **发布结果**：GH Actions run 52313630181（`workflow_dispatch -f tag=v0.1.3`）成功，日志 `published: v0.1.3 -> https://crates.io/crates/nsh-tone/0.1.3`；`.crate` sha256 `426c8ddf4f18b4b4387850aa7cd87fc20bf317dcff5a181e3efb27444f3f0537`，1,868,894 B；crates.io 索引 `{"name":"nsh-tone","vers":"0.1.3","deps":[],"cksum":"426c8ddf…","features":{},"yanked":false,"pubtime":"2026-12-28T14:19:18Z"}`；crate 元数据 homepage/documentation 指向 GitHub Pages 文档站，license MIT，9 个导出（省略 `nsh-tone/fonts/{misans,harmony,oppo}`）。
  - **安装实测**：临时应用（`NSH_HOME=<tmp>`）里 `nsh add nsh-tone@^0.1.3` 从 crates.io 下载并安装 `nsh-tone 0.1.3`（`nsh.json` 注册 `"nsh-tone": "^0.1.3"`；列出 9 个子路径：`nsh-tone`、`/behaviors`、`/blocks`、`/charts`、`/fonts`、`/fonts/latin`、`/fonts/system`、`/genui`、`/icons`；`src/fonts/` 只带 `index.ts`/`latin.ts`/`register.ts`/`system.ts`）；配上 `theme.json`（`tone.theme.json`）与 `tailwind` 后 `nsh check` 0 错误、`nsh test` 1/1 通过。
  - **文档同步**：`README.md`/`README.zh.md` 安装段与状态段、`docs-site/src/content/pages/guide.{en,zh}.md` 安装段（两种来源：crates.io 存根 `nsh add nsh-tone@^0.1.3` 无内置 CJK；GitHub tag 完整包）、`docs/release.md`（发布步骤 7、实测、证据）、`tests/release.test.ts` 新增 workflow 守卫（必含 environment / token / stage / publish / crates.io 校验，且不 `set -x` 不 echo token）。
- **理由**：用户已在 GitHub 的 `crates.io` environment 配置 `CARGO_REGISTRY_TOKEN` 并要求代跑发布；`cargo publish` 只能在有 token 的 CI 里执行（本地无 credentials 与环境变量）。release workflow 顺带把发版流程固定成一个可重复、带前置校验的入口，与仓库已有的 `pages.yml` 一致。
- **证据**：`.github/workflows/release.yml`、`tests/release.test.ts`、`docs/release.md`、`README.md`、`README.zh.md`、`docs-site/src/content/pages/guide.{en,zh}.md`、GH Actions run 52313630181、crates.io `nsh-tone` 0.1.3。

## 逐项决策索引（已压缩为一行）

| 编号 | 决策 |
|---|---|
| D-026 | Copy Button（P1 `copy-button`，2026-12-24） |
| D-027 | Stateful Button（P1 `stateful-button`，2026-12-24） |
| D-028 | Toggle（P1 `toggle`，2026-12-24） |
| D-029 | Toggle Group（P1 `toggle-group`，2026-12-24） |
| D-030 | Toolbar（P1 `toolbar`，2026-12-24） |
| D-031 | Scroll Area（P1 `scroll-area`，2026-12-24） |
| D-032 | Split Button（P1 `split-button`，2026-12-24） |
| D-033 | Carousel（P1 `carousel`，2026-12-24） |
| D-034 | Sound Provider（P1 `sound`，2026-12-24） |
| D-035 | Number Field（P1 `number-field`，2026-12-24） |
| D-036 | OTP Input（P1 `otp-input`，2026-12-24） |
| D-037 | Calendar（P1 `calendar`，2026-12-24） |
| D-038 | Date Picker（P1 `date-picker`，2026-12-24） |
| D-039 | Time Picker（P1 `time-picker`，2026-12-24） |
| D-040 | Color Picker（P1 `color-picker`，2026-12-24） |
| D-041 | Rich Text Editor（P1 `rich-text-editor`，2026-12-24） |
| D-042 | Confirm Dialog（P1 `confirm-dialog`，2026-12-24） |
| D-043 | Drawer（P1 `drawer`，2026-12-24） |
| D-044 | Hover Card（P1 `hover-card`，2026-12-24） |
| D-045 | Context Menu（P1 `context-menu`，2026-12-24） |
| D-046 | Command Dialog（P1 `command-dialog`，2026-12-24） |
| D-047 | Menubar（P1 `menubar`，2026-12-24） |
| D-048 | Pagination（P1 `pagination`，2026-12-24） |
| D-049 | Collapsible（P1 `collapsible`，2026-12-24） |
| D-050 | Tree View（P1 `tree-view`，2026-12-24） |
| D-051 | Meter（P1 `meter`，2026-12-24） |
| D-052 | Table（P1 `table`，2026-12-24） |
| D-053 | Data Table（P1 `data-table`，2026-12-24） |
| D-054 | Code Block（P1 `code-block`，2026-12-25） |
| D-055 | Prose（P1 `prose`，2026-12-25） |
| D-056 | Mobile Nav Stack（P1 `mobile-nav-stack`，2026-12-25） |
| D-057 | Button Group（P1 `button-group`，2026-12-25） |
| D-058 | Aspect Ratio（P1 `aspect-ratio`，2026-12-25） |
| D-059 | Inline Edit（P1 `inline-edit`，2026-12-25） |
| D-060 | Rating（P1 `rating`，2026-12-25） |
| D-061 | Brand Mark（P1 `mark`，2026-12-25） |
| D-062 | Motion Root（P1 `motion-root`，2026-12-25） |
| D-063 | Density Toggle（P1 `density-toggle`，2026-12-25） |
| D-064 | Font Size Control（P1 `font-size-control`，2026-12-25） |
| D-065 | Input Group（P1 `input-group`，2026-12-25） |
| D-066 | Checkbox Group（P1 `checkbox-group`，2026-12-25） |
| D-067 | Preset Tile（P1 `preset-tile`，2026-12-25） |
| D-068 | Tag Input（P1 `tag-input`，2026-12-25） |
| D-069 | File Dropzone（P1 `file-dropzone`，2026-12-25） |
| D-070 | Form（P1 `form`，2026-12-25） |
| D-071 | Tree Select（P1 `tree-select`，2026-12-25） |
| D-072 | Transfer（P1 `transfer`，2026-12-25） |
| D-073 | Lightbox（P1 `lightbox`，2026-12-25） |
| D-074 | Segmented Control（P1 `segmented-control`，2026-12-25） |
| D-075 | Locale Switcher（P1 `locale-switcher`，2026-12-25） |
| D-076 | Floating Bar（P1 `floating-bar`，2026-12-25） |
| D-077 | Breadcrumb（P1 `breadcrumb`，2026-12-25） |
| D-078 | Stepper（P1 `stepper`，2026-12-25） |
| D-079 | Sidebar Nav（P1 `sidebar-nav`，2026-12-25） |
| D-080 | Table of Contents（P1 `toc`，2026-12-25） |
| D-081 | Alert（P1 `alert`，2026-12-25） |
| D-082 | Banner（P1 `banner`，2026-12-25） |
| D-083 | Status View（P1 `status-view`，2026-12-25） |
| D-084 | Callout（P1 `callout`，2026-12-25） |
| D-085 | Descriptions（P1 `descriptions`，2026-12-25） |
| D-086 | KPI Card（P1 `kpi-card`，2026-12-25） |
| D-087 | Timeline（P1 `timeline`，2026-12-25） |
| D-088 | Prompt Composer（P1 `prompt-composer`，2026-12-25） |
| D-089 | Chat Message（P1 `chat-message`，2026-12-25） |
| D-090 | Tool Trace（P1 `tool-trace`，2026-12-25） |
| D-091 | Approval Card（P1 `approval-card`，2026-12-25） |
| D-092 | Model Switcher（P1 `model-switcher`，2026-12-25） |
| D-093 | Thinking Shimmer（P1 `thinking-shimmer`，2026-12-25） |
| D-094 | Mobile Search Bar（P1 `mobile-search-bar`，2026-12-25） |
| D-095 | Index Bar（P1 `index-bar`，2026-12-25） |
| D-096 | Infinite Scroll（P1 `infinite-scroll`，2026-12-25） |
| D-097 | Number Keyboard（P1 `number-keyboard`，2026-12-25） |
| D-098 | List Cell（P1 `list-cell`，2026-12-25） |
| D-099 | Sticky Action Bar（P1 `sticky-action-bar`，2026-12-25） |
| D-100 | Audio Player（P1 `audio-player`，2026-12-25） |
| D-101 | Hover Highlight（P1 `hover-highlight`，2026-12-25） |
| D-102 | Morph Card（P1 `morph-card`，2026-12-25） |
| D-103 | Presence & Collapse（P1 `presence`，2026-12-25） |
| D-104 | Arc Slider（P1 `arc-slider`，2026-12-25） |
| D-105 | Mention Input（P1 `mention-input`，2026-12-25） |
| D-106 | Signature Pad（P1 `signature-pad`，2026-12-25） |
| D-107 | Tour（P1 `tour`，2026-12-25） |
| D-108 | Navigation Menu（P1 `navigation-menu`，2026-12-25） |
| D-109 | Progress Ring（P1 `progress-ring`，2026-12-25） |
| D-110 | Rolling Number（P1 `rolling-number`，2026-12-25） |
| D-111 | QR Code（P1 `qr-code`，2026-12-25） |
| D-112 | Transition Panel（P1 `transition-panel`，2026-12-25） |
| D-113 | Page Transition（P1 `page-transition`，2026-12-25） |
| D-114 | Animated List（P1 `animated-list`，2026-12-25） |
| D-115 | Wheel Picker（P1 `wheel-picker`，2026-12-25） |
| D-116 | GenUI 核心引擎移植（P2 W-14 第 1 步，2026-12-25） |
| D-117 | GenUI Tone catalog 零 Zod 移植（P2 W-14 第 2 步，2026-12-25） |
| D-118 | NSH GenUI 渲染器与核心组件注册表（P2 W-14 第 3a 步，2026-12-25） |
| D-119 | GenUI 扩展 33 组件 NSH 注册表（P2 W-14 第 3b 步，2026-12-25） |
| D-121 | GenUI A2UI 1.0 双向适配器移植（P2 W-14 第 5a 步，2026-12-25） |
| D-122 | GenUI AG-UI SSE 与运行时适配器移植（P2 W-14 第 5b 步，2026-12-25） |
| D-123 | GenUI OpenUI 兼容桥移植与零 Zod 适配 + W-14 收尾（P2 W-14 第 5c 步，2026-12-25） |
| D-125 | Avatar 头像与头像组（P2 `avatar`，2026-12-26） |
| D-126 | Virtual Data Grid 虚拟滚动网格（P2 `virtual-data-grid`，2026-12-26） |
| D-127 | Line & Area Chart 折线面积图（P2 `line-area-chart`，2026-12-26） |
| D-128 | Bar Chart 柱状图（P2 `bar-chart`，2026-12-26） |
| D-129 | Donut Chart 环形图（P2 `donut-chart`，2026-12-26） |
| D-130 | Sparkline 迷你趋势线（P2 `sparkline`，2026-12-26） |
| D-131 | Heatmap Grid 热力矩阵图（P2 `heatmap-grid`，2026-12-26） |
| D-132 | Breakdown Bar 占比分段条（P2 `breakdown-bar`，2026-12-26） |
| D-133 | Combo Chart 柱线组合图（P2 `combo-chart`，2026-12-26） |
| D-134 | Matrix Heatmap 二维矩阵热力图（P2 `matrix-heatmap`，2026-12-26） |
| D-135 | Funnel Chart 转化漏斗图（P2 `funnel-chart`，2026-12-26） |
| D-136 | Radial Gauge 环形仪表盘（P2 `radial-gauge`，2026-12-26） |
| D-137 | Chart Card 图表卡片（P2 `chart-card`，2026-12-26） |
| D-138 | Chart Sync Provider 多图联动（P2 `chart-sync-provider`，2026-12-26） |
| D-139 | Stream Markdown 流式 Markdown（P2 `stream-markdown`，2026-12-26） |
| D-140 | Reasoning Panel 推理过程面板（P2 `reasoning-panel`，2026-12-26） |
| D-141 | Inline Review 行内修订审阅（P2 `inline-review`，2026-12-26） |
| D-142 | Diff Viewer 代码差异视图（P2 `diff-viewer`，2026-12-26） |
| D-143 | Agent Tree 多智能体执行树（P2 `agent-tree`，2026-12-26） |
| D-144 | Token Meter Token 用量条（P2 `token-meter`，2026-12-26） |
| D-145 | Sources Bar 引用来源条（P2 `sources-bar`，2026-12-26） |
| D-146 | Agent Plan Card 任务规划清单（P2 `agent-plan-card`，2026-12-26） |
| D-147 | Artifact Canvas 产物分屏画布（P2 `artifact-canvas`，2026-12-26） |
| D-148 | Chat Thread 对话流（P2 `chat-thread`，2026-12-26） |
| D-149 | Tool Call Card 工具调用卡（P2 `tool-call-card`，2026-12-26） |
| D-150 | Context Tray 上下文用量面板（P2 `context-tray`，2026-12-26） |
| D-151 | Agent Graph 智能体编排图（P2 `agent-graph`，2026-12-26） |
| D-152 | Overlay Glass 浮层玻璃（P2 `glass`，2026-12-26） |
| D-153 | Glass Pill 玻璃胶囊（P2 `glass-pill`，2026-12-26） |
| D-154 | Progressive Blur 渐进模糊（P2 `progressive-blur`，2026-12-26） |
| D-155 | Scroll Header 滚动吸顶玻璃栏（P2 `scroll-header`，2026-12-26） |
| D-156 | Fluid Tray 流体多级托盘（P2 `fluid-tray`，2026-12-26） |
| D-157 | Dynamic Pill 灵动状态胶囊（P2 `dynamic-pill`，2026-12-26） |
| D-158 | Selection Toolbar 划词悬浮工具栏（P2 `selection-toolbar`，2026-12-26） |
| D-159 | Spatial Stage 空间舞台（P2 `spatial-stage`，2026-12-26） |
| D-160 | Slide to Confirm 滑动确认（P2 `slide-to-confirm`，2026-12-26） |
| D-161 | Mobile Header 移动端导航栏（P2 `mobile-header`，2026-12-26） |
| D-162 | Bottom Tab Bar 底部标签栏（P2 `bottom-tab-bar`，2026-12-26） |
| D-163 | Floating Dock 悬浮栏（P2 `floating-dock`，2026-12-27） |
| D-164 | Action Sheet 底部操作表（P2 `action-sheet`，2026-12-27） |
| D-165 | Swipe Row 滑动操作行（P2 `swipe-row`，2026-12-27） |
| D-166 | Pull Refresh 下拉刷新（P2 `pull-refresh`，2026-12-27） |
| D-167 | Desktop Titlebar 桌面端标题栏（P2 `desktop-titlebar`，2026-12-27） |
| D-168 | Date Range Picker 日期范围选择（P3 `date-range-picker`，2026-12-27） |
| D-169 | Field Group 表单项分组（P3 `field-group`，2026-12-27） |
| D-170 | Filter Bar 条件筛选条（P3 `filter-bar`，2026-12-27） |
| D-171 | Date Time Picker 日期时间选择器（P3 `date-time-picker`，2026-12-27） |
| D-172 | Cascader 级联选择器（P3 `cascader`，2026-12-27） |
| D-173 | Shortcut Sheet 快捷键速查表（P3 `shortcut-sheet`，2026-12-27） |
| D-175 | Image Compare 图像对比滑块（P3 `image-compare`，2026-12-28） |
| D-176 | Empty State 空状态（P3 `empty-state`，2026-12-28） |
| D-177 | Split Pane 可拖拽分栏（P3 `split-pane`，2026-12-28） |
| D-178 | App Shell 应用框架（P3 `app-shell`，2026-12-28） |
| D-179 | Page Header 页头（P3 `page-header`，2026-12-28） |
| D-180 | Settings Section 设置区块（P3 `settings-section`，2026-12-28） |
| D-181 | P3 恢复批次收尾：并行子代理、简化验证与截图高度校准（2026-12-28） |

## Pending（待确认 / 待验证）

| 编号 | 事项 | 影响 | 什么时候定 |
|---|---|---|---|
| P-001 | 精确库名 / 包名 / 仓库名（NSH 生态命名下） | 清单 `name`、exports、文档标题、`nsh-tone init` 命令名 | **已定（D-186）**：沿用 `nsh-tone`，仓库 `Yuze0101/nsh-tone` |
| P-002 | `ToneThemeScope` 是否也覆盖深浅色（局部切暗色） | look 层取色方式；文档站预览框 | P0-3（W-04） |
| P-003 | fork 补效果的具体实现层面（样式引擎 vs 平台渲染） | fork 改动面、回馈上游难度 | **已判定（D-015）**：P0 不改 fork；W-08 候选为 superellipse 指数参数（样式层 + native 形状参数化） |
| P-004 | 四套 CJK 字体的 feature 组织与打包 | 应用体积、构建配置 | **已解决（D-020）**：Latin 默认、CJK 以 `nsh-tone/fonts/*` 子路径 feature 按需；base64 注册因 NSH nshm 资产缺口 |
| P-005 | 缺口实测结论（IME `isComposing` 最优先）→ 哪些进 fork、哪些库内绕过 | 组件实现方案与排期 | **已解决（D-015）**：IME/渐变文字/渐进模糊/主题作用域/环形进度/Presence 均有结论 |
