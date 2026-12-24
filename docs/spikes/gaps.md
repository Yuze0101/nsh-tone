# P0-1 / W-02 缺口验证 Spike 结论

- 日期：2026-12-24
- NSH 版本：fork 自主干 `longbridge/nsh@855df3a51154bd2fd6078a370d21089893879a2f`（2026-12-24），位于 `vendor/nsh`
- 运行时验证所用 CLI：`nsh 0.11.0 (02c8f4f)`（与 fork 主干同一日，仅相差少量提交）
- 运行时验证应用：`docs/spikes/app/`（`App.tsx` + `App.test.tsx` + `theme.json`）
  - `nsh check` → `✓ No type errors in .`
  - `nsh test` → `✓ 2 tests: 2 passed, 0 failed (17ms)`
  - 实测内容：`setTheme({cssVars:{theme,light,dark}})` 运行时替换后 `token("radius")` 10→22、`token("primary")` 跟随变化；`setTheme(null)` 恢复；dark 外观取 dark token；`onCompositionChange` 与 `bg-clip-text bg-linear-to-r from-sky-500 to-purple-600`、`maskImage`、`corner-squircle`、`backdrop-blur-md` 均通过类型与构建检查。
- 运行时验证未能覆盖：真实 IME 组合输入事件流（headless 无输入法）、macOS/Windows/web 真机渲染截图、GPU 平台降级——结论来自源码 + 文档 + headless 构建/类型检查；真机验收在各组件/平台里程碑补做。

## 总表

| # | 缺口 | 结论 | 处理位置 |
|---|---|---|---|
| 1 | IME `isComposing` | **NSH 已覆盖** | 直接用 `onCompositionChange` |
| 2 | Listbox | **内部有，未公开导出** | P0 用 `Select` / `Combobox`（内置同一 listbox 状态机）；自定义无样式列表用 `Command` / 自建 roving；如需通用公开原语再在 fork 导出 |
| 3 | FocusScope | **无公开原语；Dialog/Popup 内置焦点作用域** | 模态一律走 `Dialog`（含 `role="alertdialog"`）或现有浮层；自定义模态浮层 P1 再评估进 fork |
| 4 | Presence（声明式退出动画） | **无 `AnimatePresence`；`createMotion` 可手写** | 库内 `Presence` 小工具 / 复用 base 浮层自带进出场；`nsh-gallery-ui/popup.tsx` 有 `createPresence` 参考 |
| 5 | 环形 Progress | **仅线性 `Progress`** | 用 `<Canvas>`（文档明确列 progress rings 用例）做 `ProgressRing`；不进 fork |
| 6 | 局部主题作用域 | **无子树 token；`setTheme` 仅全局** | 库内 `ToneThemeScope` 用 TSX `context()`；look 从 context 取密度/字号/圆角/动效，颜色走 `token()`；全局换肤 `setTheme` |
| 7 | 自定义 superellipse 指数（1.75 / 1.06） | **部分：native 固定 0.6 平滑（= Tone JS squircle），web 固定 `superellipse(1.7)`** | P0 用 `corner-squircle` + `rounded-full`；精确指数/胶囊 1.06/presets 1.5/1.9/2 进 fork（W-08） |
| 8 | 渐进模糊 | **可组合：多层 `backdropFilter` + `maskImage`** | 库内 `ProgressiveBlur` 组件；Linux/GPUI 无 backdrop、GPUI 无 maskImage → 实色/渐变背景降级 |
| 9 | 渐变文字跨端 | **已支持 `backgroundClip:"text"`，平台有降级** | 直接写类/样式；GPUI 取首色、Windows 仅顶层、TUI 逐字符，库内 helper 保底 |

## 逐项证据与方案

### 1. IME `isComposing` → 已覆盖（不需要 fork）

- 事件：`onCompositionChange` 在所有宿主视图片上（`vendor/nsh/crates/nsh-js/src/declarations.rs:207`），载荷 `{ composing: boolean, text: string }`（`crates/nsh-js/src/host.rs:1685`）。
- 组件：`Input` 的 `onCompositionChange` 已由 `nsh/base` 透出（`crates/nsh-core/src/element/component.rs:468`，`crates/nsh-core/src/ops.rs:246`）。
- 平台实现：macOS（`nsh-platform-macos/src/text_input.rs:42,680`）、iOS（`nsh-platform-ios/src/input.rs:1818-2060`）、Linux（`nsh-platform-linux/src/text_input.rs:559`）、Windows（`nsh-platform-windows/src/text_input.rs:3010,3107`）、Web（`nsh-platform-web/src/browser/events.rs:183` 带 `isComposing`）、Android 同源共享 Rust 路径。
- 文档：`vendor/nsh/website/docs/forms-and-keyboard.md:127` 给出 Tone 需要的守卫用法（`composing` 标志，只在非组合时触发搜索/提交，Enter 不提交组合文本）。
- 差异提示：Windows/Linux/GPUI 上 `onChange` 只报已提交文本；iOS/Android/macOS/Web 会报组合中的文本。守卫逻辑按 `composing` 标志写，两端都成立。
- 库内方案：`Input`/`Textarea` 的提交、搜索、快捷键回调统一读 `onCompositionChange` 维护的 `composing` 标志；不补 fork。

### 2. Listbox → 内部已实现，未导出

- `vendor/nsh/crates/nsh-base/src/listbox.rs` 是完整的无样式 listbox 状态机：过滤/分组/typeahead/highlight/虚拟化行/键盘绑定/屏幕阅读器，供 `Select`、`Combobox` 使用（`listbox.rs:1-57`，`select.rs:4,32,63`）。
- 但 `crates/nsh-base/src/lib.rs:45` 是 `mod listbox;`（私有），公共导出里没有 `Listbox` 组件。`role="listbox"` / `option` 语义已由平台支持（`accessibility.md`）。
- P0 的 `select` / `combobox` / `dropdown-menu` 组件分别包 `nsh/base` 的 `Select`、`Combobox`、`Menu`，直接复用内部 listbox，不需要 fork。
- 后续若需要独立可选列表（非 Select/Combobox 触发），优先 `Command` 或自建 roving；若多处需要，W-08 在 fork 中导出 `Listbox`。

### 3. FocusScope → 无公开原语

- 焦点作用域存在于平台层（`nsh-platform-gpui/src/navigation.rs:1458` `focus_scope`），弹层（Dialog/Sheet/Popover/Menu）自动焦点陷阱与焦点归还（`popup.rs:318-360`, `popup.rs:923-1112`）；TSX 侧没有可组合的 `<FocusScope>`。
- 方案：P0 所有模态用 `nsh/base` 的 `Dialog`（Tone 的 `AlertDialog`/`ConfirmDialog` 用 `Dialog role="alertdialog"`），浮层用 `Popover`/`Menu`/`Sheet`/`Tooltip`，不自己造焦点陷阱。
- 自定义非 Dialog 模态（P1 的 Tour / Morph 等）届时采用 `Dialog` 嵌套或评估在 fork 增加公开 FocusScope；目前不阻塞。

### 4. Presence → 无声明式 API，`createMotion` 可手写

- `nsh/base` 的浮层（popup/sheet/toast/menu）内部自带进出场过渡（`popup.rs:914` `Presence` 为 `pub(crate)`）；应用层没有 `AnimatePresence`（分析报告 §1.2/§3 已列）。
- 动画原语足够：`createMotion()` + `play()` / `stop()`、`reduceMotion()` 自动吸附终态（`website/docs/animation.md:26-82,277,1083-1093`）；`nsh-gallery-ui/popup.tsx:88` 给出 `createPresence(side)` 的现成写法（`show()` 播入、`hide()` 停并置 opacity 0）。
- 库内方案：实现 `Presence` 小工具（受控 `present` + 退出 `play` 完成后卸载回调），供非 base 浮层/Tone 自建组件（P1 `animated-list`、`transition-panel`）使用；不进 fork。

### 5. 环形 Progress → 只有线性 Progress

- `nsh/base` `Progress` 仅线性（`crates/nsh-base/src/progress.rs:1-80`，只有 track/indicator/indeterminate，无 ring）。
- 有 `<Canvas>` 元素（`website/docs/jsx-and-components.md:25`，`website/docs/canvas.md:11` 明确举 "progress rings, gauges" 用例）；React 式 SVG 不在 NSH 内（图标用 Image 着色/Canvas 路径）。
- 方案：`ToneProgressRing`（C 类原子，P1）用 `<Canvas>` 画轨道+弧长（Tone 弧长映射照搬）+ `createAnimatedValue` 驱动；P0 的 `progress` 组件是线性条，直接包 `Progress`。不进 fork。

### 6. 局部主题作用域 → 无子树 token；改为 context 方案（符合 D-009）

- `setTheme(theme)` 是应用级全局替换（`website/docs/tailwind.md:206-210`；`nsh-js/src/env.rs:362-402`），`token()` 响应式读取；`setTheme(null)` 恢复。无 CSS 变量子树覆盖。
- 实测（`docs/spikes/app`）：`setTheme({cssVars:{theme:{radius:"22px"},light:{primary:"#ff0000"}}})` 后 `token("radius")` 立即 10→22、`token("primary")` 由 `#0071dfff` → `#ff0000ff`，`setTheme(null)` 恢复。
- TSX 有 `context(defaultValue)` / `<Ctx.Provider>`（`website/docs/reactivity.md:430-490`）。
- 方案：`ToneThemeScope` 用 TSX context 提供局部 `{density,fontSize,radius,motion,weight?}`；looks 函数读 context 值计算（18 个轴默认用全局 token，局部覆盖走 context）。深浅色局部覆盖仍待 P-002（默认不覆盖）。
- 颜色/画布/强调预设组合：运行时用 `setTheme({...base, cssVars:{...}})` 切换（实测可行）。

### 7. 自定义 superellipse 指数 → native 已匹配 Tone 的 JS 连续圆角；web 固定 1.7；精确指数需 fork

- NSH native：`borderCurve: "continuous"` (`corner-squircle`) 用固定 Figma 平滑 0.6（`crates/nsh-core/src/shape.rs:7-14`，Android `Decor.java:414-415`，macOS/iOS/Windows/Linux 同一套 `rounded_rect` 算法）。
- NSH web：`corner-shape: superellipse(1.7)` + 半径 ×1.528（`crates/nsh-platform-web/web/nsh.js:1182-1184,4684-4703`），仅 Chromium 支持，否则回退圆角。
- Tone：CSS 默认 `corner-shape: superellipse(1.75)`，胶囊 `superellipse(1.06)`，预设 1.5/1.9/2（`packages/core/src/theme-engine.ts:1657-1687`，`styles/*.css`）；但 Tone 自己的 JS 连续圆角实现 `packages/core/src/squircle.ts:69-75` 正是 `cornerSmoothing = 0.6`，与 NSH native 算法一致（同为 Figma 60% smoothing 配方）。
- 结论：矩形默认圆角在 native 与 Tone 等价；web 1.7 vs 1.75 肉眼不可辨；**胶囊 1.06 与按圆角档位切换指数（1.5/1.75/1.9/2）目前表达不了**。
- P0 方案：矩形一律 `corner-squircle`，胶囊/圆形 `rounded-full`（NSH 保证 pill 保持 pill）。
- Fork 计划（W-08）：评估增加自定义指数样式参数（web 直写 `corner-shape: superellipse(n)`；native 把 `SMOOTHING` 参数化或提供超椭圆指数→平滑映射），仅在逐项视觉对照确认差异后做。

### 8. 渐进模糊 → 可组合（多层 backdropFilter + maskImage），平台降级明确

- 官方配方：`website/docs/styling.md:426-458`，5 层加倍半径 `backdropFilter: blur(...)` + `maskImage: linear-gradient(to bottom, transparent …, black …)`；masked backdropFilter 在 iOS/macOS 上只画 blur 不带系统材质色。
- 平台限制：Linux/GPUI 不绘制 `backdropFilter`；GPUI 不绘制 `maskImage`；Chromium 在 `corner-shape` 裁剪祖先内会丢 backdrop filter/mask，NSH web 已有 `.nsh-curve-clip` 回退（`nsh.js:547-549`）；Windows 需透明窗口材质。
- 方案：库内 `ProgressiveBlur`（Tone 用到的场景：顶部/底部渐隐遮罩）按官方配方实现；导出 `progressiveBlurLayers(radius, direction)` 常量；在不支持的平台用同向 `backgroundImage` 渐变兜底（Tone solid-first 规则内）。不进 fork。

### 9. 渐变文字跨端 → NSH 已支持并逐端降级

- Tailwind：`bg-clip-text` → `backgroundClip: "text"`（`crates/nsh-core/src/tailwind/utilities.rs:2160`，`tailwind/tests.rs:756` 实测类串可解析）；spike 中 `bg-clip-text text-transparent bg-linear-to-r from-sky-500 to-purple-600` 通过 `nsh check` 与构建。
- 样式：`backgroundClip:"text"` + `backgroundImage` + 透明字色，设置于 `Text` 本身（`website/docs/styling.md:267-275`）。
- 平台：iOS/macOS/Android/Linux/Windows/web 的编码与渲染路径均有 `background_clip_text` 处理（`nsh-platform-*/src/...` grep：`ios/visual.rs:600`、`macos/visual.rs:830`、`android/encode.rs:1482`、`windows/decor.rs:225`、`linux/text.rs:5080`、`web/encode.rs:736`）；GPUI 取渐变首色且无背景（`gpui/text.rs:2743`），Windows 只取顶层渐变，TUI 逐字符取渐变位置色（文档 `styling.md:279`）。
- Tone 使用面小（`05-motion-transitions.css:118-119` 一处），库内提供 `gradientText` helper/类组合即可，GPUI 自然降级为首色。不进 fork。

## 对 P0 的直接影响

- 无需在 P0 立即修改 `vendor/nsh`；W-02 的 fork 动作 = 固定 `vendor/nsh` 到 `855df3a` 并建本地分支，后续 W-08 按组件视觉对照再打补丁（候选：自定义 superellipse 指数、公开 Listbox）。
- `ToneThemeScope`、`Presence`、`ProgressiveBlur`、`ProgressRing`、`gradientText` 均归库内实现（W-04 / W-05 / W-08 / 对应组件）。
- 决策记录见 `docs/decisions.md` D-015。
