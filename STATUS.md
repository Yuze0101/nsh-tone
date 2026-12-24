# STATUS.md — 进度快照

> 每次循环结束必须更新本文件顶部「快照」与「本轮记录」。机器可读进度以 `node scripts/progress.mjs` 为准。

## 快照（更新于 2026-12-24）

- **当前阶段**：P1 原子全覆盖 —— **进行中**（P0 地基 35/35 条目已完成；2026-12-24 用户 /loop 指令要求按 PLAN 当前阶段持续推进；沿用分支 `work/p0`）
- **进度**：components 35/116 component、0/88 pattern；workstreams 11/18（W-01..W-11 已完成）；P0 35/35 已完成，P1 完成 11/92 条目，总完成 46/222
- **上一个完成**：`sound`（ToneSoundProvider）—— 无界面 NSH `Sound` 提供者 + 共享 `toneSound` 控制器：运行时内存合成六种语义音效（click/toggle/open/close/success/error，22.05 kHz 16-bit 单声道 WAV，零二进制资源）；`preload` 默认并行加载 / `preload={false}` 首次播放惰性加载并在解码后按当时选项排队播放一次；主音量与单次 `volume`（0–1 相乘）和 `rate`（0.5–2）钳制、`onPlay` 报告生效值；`enabled=false` 停止全部已解码音效；`Sound.available()` false 降级、解码失败仅记录 `{name,code,message}` 并将该音效本次生命周期标为失败不再重试，其余照常；卸载 `dispose` 全部并复位配置；实测 3/3（`app.audio()` 验证 load/play/stop/unload、惰性队列、decode 失败隔离）；test 3/3、demo、双语文档、760×240 light/dark 截图、audit pass
- **下一个**：`number-field`（数字步进框 ToneNumberField，P1 原子，bucket A NumberInput）
- **阻塞**：无
- **NEEDS INPUT**：P-001 精确库名 / 包名 / 仓库名（**非阻塞**：暂以占位名 `nsh-tone`、目录 `packages/tone/` 推进）
- **门禁**：`node scripts/progress.mjs --check --strict` → PASS（0 违规，46/222 done）

## 已完成

| 项 | 日期 | 证据 | 说明 |
|---|---|---|---|
| 仓库分析 | 2026-12-24 | `docs/tonenote-to-nsh-analysis.md` | Tone UI 全量清点 + NSH 能力矩阵 + 116 原子分类（49 A / 51 B / 16 C）+ 依赖替换表 |
| 决策记录 | 2026-12-24 | `docs/decisions.md` | D-001..D-014（14 项决策）+ 遗留待确认项 |
| 驾驶舱协议 | 2026-12-24 | `CLAUDE.md`、`PLAN.md`、`STATUS.md`、`docs/registry/components.tsv`、`docs/registry/workstreams.tsv`、`scripts/progress.mjs` | 204 条目矩阵 + 18 工作流 + DoD 门禁 |
| W-02（P0-1） | 2026-12-24 | `vendor/nsh`、`docs/spikes/gaps.md`、`docs/spikes/app/`、`docs/decisions.md` D-015 | fork NSH（pin `855df3a`，分支 `nsh-tone`）+ 9 项缺口验证；`nsh check` PASS、`nsh test` 2/2 |
| W-03（P0-2） | 2026-12-24 | `theme/schema/`、`scripts/build-theme.ts`、`packages/tone/theme/`、`tests/theme.test.ts`、`tests/theme-check/`、D-016 | 362/362 Tone token 归类（149 色/140 数/4 字体/25 tailwind/44 排除）；52/52 WCAG+APCA 通过；node test 7/7、`nsh check` PASS、`nsh test` 2/2 |
| W-04（P0-3） | 2026-12-24 | `packages/tone/`（nsh.json + src + README）、`tests/runtime-check/`、`tests/color.test.ts`、D-017 | 4 画布 × 6 强调 × light/dark、OKLCH hex AA 派生、density/fontSize/radius/weight/motion 轴、`ToneThemeScope` 嵌套；nsh test 4/4、node test 13/13 |
| W-05 | 2026-12-24 | `packages/tone/src/looks/`（11 文件）、`tests/look-guard.test.ts`、`tests/looks-check/`、D-018 | 10 look 家族；守卫禁色字面量；`nsh check` ✅、looks `nsh test` 3/3、node test 16/16 |
| W-06 | 2026-12-24 | `theme/icons/`、`scripts/build-icons.ts`、`packages/tone/src/icons.tsx`、`tests/icons-check/`、`tests/icons.test.ts`、D-019 | 41 Lucide SVG（ISC）+ 42 native key；25 个 ToneIcon 导出；尺寸 12/14/16/20/24；nsh test 3/3、node test 5/5 |
| W-07 | 2026-12-24 | `packages/tone/src/fonts/`、`packages/tone/fonts/{manifest.json,licenses,README.md}`、`packages/tone/src/generated/fonts/`、`scripts/build-fonts.ts`、`tests/fonts-check/`、`tests/fonts.test.ts`、D-020 | Latin 3 默认；CJK 4 套 feature 子路径可增减；13 字体嵌入 WOFF2+registerFont；授权附齐；nsh test 2/2、node test 4/4 |
| W-08 | 2026-12-24 | `vendor/nsh@5b5c995`（`crates/nsh-core/src/style.rs`、`element/style.rs`、`crates/nsh-platform-web/src/encode.rs`、`web/nsh.js`）、`docs/spikes/fork-effects.md`、D-021 | `cornerExponent` 0.5–4 + web `superellipse(K)` 精确渲染；native 0.6 近似；backlog 列明；cargo test 94/94、web check、JS check |
| W-09 | 2026-12-24 | `gallery/`（App.tsx + tests + README + .shots）、`scripts/run-tests.ts`、`scripts/screenshot.ts`、`tests/README.md`、`tests/gallery.test.ts`、`docs/screenshots/gallery/{light,dark}.png`、D-022 | gallery 8 区段 + 实时主题工具条；harness ALL PASS 13/13；web 截图 light/dark 1100×1500 实测；gallery test 2/2 |
| button | 2026-12-24 | `packages/tone/src/ui/button.tsx`、`tests/components/{button.test.tsx,entries/button.tsx}`、`gallery/src/demos/button.tsx`、`gallery/src/shots/button.tsx`、`docs-site/src/content/api/button.{zh,en}.md`、`docs/screenshots/button/{light,dark}.png`、D-023 | 6 变体 × 8 尺寸，loading/selected/disabled/icon/a11y；nsh test 4/4；截图 760×480 light/dark；harness 15/15；audit pass |
| input | 2026-12-24 | `packages/tone/src/ui/input.tsx`、`packages/tone/src/looks/field.ts`、`tests/components/{input.test.tsx,entries/input.tsx}`、`gallery/src/demos/input.tsx`、`gallery/src/shots/input.tsx`、`docs-site/src/content/api/input.{zh,en}.md`、`docs/screenshots/input/{light,dark}.png` | 凹槽/ghost、label/desc/error、clear、password toggle、图标/装饰、IME 守卫、sm/md/lg；nsh test 4/4；760×620 截图；harness 15/15；audit pass |
| textarea | 2026-12-24 | `packages/tone/src/ui/textarea.tsx`、`packages/tone/src/looks/field.ts`、`tests/components/{textarea.test.tsx,entries/textarea.tsx}`、`gallery/src/demos/textarea.tsx`、`gallery/src/shots/textarea.tsx`、`docs-site/src/content/api/textarea.{zh,en}.md`、`docs/screenshots/textarea/{light,dark}.png` | showCount 红/黄/灰、auto-grow 60→160 clamp、68/84/108、error/ghost、IME；nsh test 4/4；760×520 截图；harness 15/15；audit pass |
| checkbox | 2026-12-24 | `packages/tone/src/ui/checkbox.tsx`、`packages/tone/src/looks/choice.ts`、`tests/components/{checkbox.test.tsx,entries/checkbox.tsx}`、`gallery/src/demos/checkbox.tsx`、`gallery/src/shots/checkbox.tsx`、`docs-site/src/content/api/checkbox.{zh,en}.md`、`docs/screenshots/checkbox/{light,dark}.png` | controlled/uncontrolled/indeterminate、accent-solid/bevel、invalid danger、check 图标/dash、14/16/20、44pt 行、a11y；nsh test 3/3；760×420 截图；harness 15/15；audit pass |
| radio-group | 2026-12-24 | `packages/tone/src/ui/radio-group.tsx`、`tests/components/{radio-group.test.tsx,entries/radio-group.tsx}`、`gallery/src/demos/radio-group.tsx`、`gallery/src/shots/radio-group.tsx`、`docs-site/src/content/api/radio-group.{zh,en}.md`、`docs/screenshots/radio-group/{light,dark}.png` | ToneRadio + ToneRadioGroup；accent 环/点、invalid、list/cards/horizontal、受控/非受控、meta/icon、44pt、a11y；nsh test 3/3；760×620 截图；harness 15/15；audit pass |
| switch | 2026-12-24 | `packages/tone/src/ui/switch.tsx`、`packages/tone/src/looks/choice.ts`、`tests/components/{switch.test.tsx,entries/switch.tsx}`、`gallery/src/demos/switch.tsx`、`gallery/src/shots/switch.tsx`、`docs-site/src/content/api/switch.{zh,en}.md`、`docs/screenshots/switch/{light,dark}.png` | 34×18/40×22/48×26、accent/primary 色调、translation 16/18/22、label start/end、受控/非受控、44pt hitSlop、a11y；nsh test 3/3；760×480 截图；harness 15/15；audit pass |
| slider | 2026-12-24 | `packages/tone/src/ui/slider.tsx`、`packages/tone/src/looks/meter.ts`、`tests/components/{slider.test.tsx,entries/slider.tsx}`、`gallery/src/demos/slider.tsx`、`gallery/src/shots/slider.tsx`、`docs-site/src/content/api/slider.{zh,en}.md`、`docs/screenshots/slider/{light,dark}.png` | 6pt rail、28/44pt 触控区、accent/primary/danger 填充、18pt thumb、单值/区间、label/marks/error/disabled；实测拖拽 40→60、区间 70→80；nsh test 3/3；760×620 截图；harness 15/15；audit pass |
| select | 2026-12-24 | `packages/tone/src/ui/select.tsx`、`tests/components/{select.test.tsx,entries/select.tsx}`、`gallery/src/demos/select.tsx`、`gallery/src/shots/select.tsx`、`docs-site/src/content/api/select.{zh,en}.md`、`docs/screenshots/select/{light,dark}.png` | 凹槽触发器+chevron+清除、searchable/分组/描述/图标、label/error、受控/非受控、invalid/disabled；实测打开/搜索过滤/选择/清空；nsh test 3/3；760×560 截图；harness 15/15；audit pass |
| combobox | 2026-12-24 | `packages/tone/src/ui/combobox.tsx`、`tests/components/{combobox.test.tsx,entries/combobox.tsx}`、`gallery/src/demos/combobox.tsx`、`gallery/src/shots/combobox.tsx`、`docs-site/src/content/api/combobox.{zh,en}.md`、`docs/screenshots/combobox/{light,dark}.png` | 可编辑过滤/keywords、单选+多选 chips `+N`、clearable、远程搜索 `shouldFilter=false`、分组/描述/图标/check、label/error、受控/非受控、invalid/disabled；实测过滤选 Vue/清除/多选保持展开/远程 query/sheet back 后清除；nsh test 3/3；760×400 + gallery 1100×3200；harness 15/15；audit pass |
| dialog | 2026-12-24 | `packages/tone/src/ui/dialog.tsx`、`tests/components/{dialog.test.tsx,entries/dialog.tsx}`、`gallery/src/demos/dialog.tsx`、`gallery/src/shots/dialog.tsx`、`docs-site/src/content/api/dialog.{zh,en}.md`、`docs/screenshots/dialog/{light,dark}.png` | 居中纸面卡片+scrim、title/description/body/footer、ghost 关闭钮、360/440/560、受控/defaultOpen、Escape/遮罩/下滑/alertdialog；修复主题切换卡片不重着色；实测关闭/取消/遮罩/禁用 Escape/主题切换；nsh test 4/4；760×560 截图；harness 15/15；audit pass |
| sheet | 2026-12-24 | `packages/tone/src/ui/sheet.tsx`、`packages/tone/src/looks/overlay.ts`、`tests/components/{sheet.test.tsx,entries/sheet.tsx}`、`gallery/src/demos/sheet.tsx`、`gallery/src/shots/sheet.tsx`、`docs-site/src/content/api/sheet.{zh,en}.md`、`docs/screenshots/sheet/{light,dark}.png` | 底/顶/左/右边缘面板、纸面内圆角+scrim、grabber 药丸 adjustable、title/description/footer 固定底、ghost 关闭钮、受控/defaultOpen、Escape/遮罩/下滑、detents、侧宽 360/自定义；实测取消/右面板 320/禁用 Escape/detents large/主题切换；nsh test 3/3；760×560 截图；harness 15/15；audit pass |
| popover | 2026-12-24 | `packages/tone/src/ui/popover.tsx`、`packages/tone/src/looks/overlay.ts`、`tests/components/{popover.test.tsx,entries/popover.tsx}`、`gallery/src/demos/popover.tsx`、`gallery/src/shots/popover.tsx`、`docs-site/src/content/api/popover.{zh,en}.md`、`docs/screenshots/popover/{light,dark}.png` | 锚定纸面卡片、title/description/showClose/footer、placement/align/offset/margin/width/compact、受控/defaultOpen、Escape/外部点击/关闭钮、onPosition、fade+scale；实测展开/定位 200pt/右侧 12pt/外部点击/主题切换；nsh test 3/3；760×420 截图 + gallery 1100×3300；harness 15/15；audit pass |
| tooltip | 2026-12-24 | `packages/tone/src/ui/tooltip.tsx`、`tests/components/{tooltip.test.tsx,entries/tooltip.tsx}`、`gallery/src/demos/tooltip.tsx`、`gallery/src/shots/tooltip.tsx`、`docs-site/src/content/api/tooltip.{zh,en}.md`、`docs/screenshots/tooltip/{light,dark}.png` | 触发器收缩包装 + 基座 Tooltip、纸面气泡、label+shortcut/富内容、placement/offset/delay/disabled/rich、受控/非受控、悬停与键盘焦点即显、120ms opacity；实测悬停定位/富内容/禁用/焦点切换/受控/主题切换；nsh test 3/3；760×220 截图；harness 15/15；audit pass |
| dropdown-menu | 2026-12-24 | `packages/tone/src/ui/dropdown-menu.tsx`、`tests/components/{dropdown-menu.test.tsx,entries/dropdown-menu.tsx}`、`gallery/src/demos/dropdown-menu.tsx`、`gallery/src/shots/dropdown-menu.tsx`、`docs-site/src/content/api/dropdown-menu.{zh,en}.md`、`docs/screenshots/dropdown-menu/{light,dark}.png` | 声明式 items 菜单、图标/快捷键/危险/禁用、纸面弹层 fade+scale、勾选/圆点指示器、keepOpen 实时刷新、单选关闭、Escape/外部点击；实测选择/危险/复选/单选/外部点击/主题切换；nsh test 3/3；760×420 截图；harness 15/15；audit pass |
| tabs | 2026-12-24 | `packages/tone/src/ui/tabs.tsx`、`packages/tone/src/looks/tabs.ts`、`tests/components/{tabs.test.tsx,entries/tabs.tsx}`、`gallery/src/demos/tabs.tsx`、`gallery/src/shots/tabs.tsx`、`docs-site/src/content/api/tabs.{zh,en}.md`、`docs/screenshots/tabs/{light,dark}.png` | segmented 凹槽轨道+滑块、underline 细线+墨条、声明式 items/图标/禁用/受控/defaultValue、水平/垂直、tabpanel、onChange/onValueChange；实测切换/禁用/受控/垂直/主题切换；nsh test 3/3；760×360 截图 + gallery 1100×3400；harness 15/15；audit pass |
| accordion | 2026-12-24 | `packages/tone/src/ui/accordion.tsx`、`tests/components/{accordion.test.tsx,entries/accordion.tsx}`、`gallery/src/demos/accordion.tsx`、`gallery/src/shots/accordion.tsx`、`docs-site/src/content/api/accordion.{zh,en}.md`、`docs/screenshots/accordion/{light,dark}.png` | 声明式 items（title/content/hint/icon/disabled）、disclosure looks（36/44pt、悬停/按压/焦点环、45% 禁用、200ms 箭头旋转）、单开/多开、collapsible、reveal/keepMounted、受控/defaultValue、onChange/onValueChange、根禁用；实测单开切换/多开/不可折叠/受控/根禁用/主题切换；nsh test 3/3；760×500 截图 + gallery 1100×3400；harness 15/15；audit pass |
| toaster | 2026-12-24 | `packages/tone/src/ui/toaster.tsx`、`packages/tone/src/looks/overlay.ts`、`tests/components/{toaster.test.tsx,entries/toaster.tsx}`、`gallery/src/demos/toaster.tsx`、`gallery/src/shots/toaster.tsx`、`docs-site/src/content/api/toaster.{zh,en}.md`、`docs/screenshots/toaster/{light,dark}.png` | nsh/base ToastManager/ToastStack/Toast 包装：单挂载 ToneToaster + toast/updateToast/dismissToast/dismissAllToasts；纸面卡片 toastLook、六类图标/语义色 toastKindTint（loading 旋转+reduceMotion）、action/close、时长/Infinity/onDismiss、200ms 进出场、桌面右下 340 / 触摸底部全宽、Escape/滑动/展开暂停；实测 action/close/dismiss-all/更新/自动消失/Escape/主题切换；nsh test 3/3；760×300 截图 + gallery 1100×3400；harness 15/15；audit pass |
| progress | 2026-12-24 | `packages/tone/src/ui/progress.tsx`、`packages/tone/src/looks/meter.ts`、`tests/components/{progress.test.tsx,entries/progress.tsx}`、`gallery/src/demos/progress.tsx`、`gallery/src/shots/progress.tsx`、`docs-site/src/content/api/progress.{zh,en}.md`、`docs/screenshots/progress/{light,dark}.png` | nsh/base Progress 包装：progressLook 药丸轨道/七色语义填充、sm/md/lg 4/6/10pt + height 覆盖、label/value 表头、max 换算与 0–100 夹取、valueLabel/showValue、indeterminate 呼吸段（look 扩展 motion-reduce）、progressbar 角色；实测尺寸/夹取/自定义值/不确定/响应式 +10/主题切换；nsh test 2/2；760×420 截图 + gallery 1100×3400；harness 15/15；audit pass |
| badge | 2026-12-24 | `packages/tone/src/ui/badge.tsx`、`packages/tone/src/looks/badge.ts`、`tests/components/{badge.test.tsx,entries/badge.tsx}`、`gallery/src/demos/badge.tsx`、`gallery/src/shots/badge.tsx`、`docs-site/src/content/api/badge.{zh,en}.md`、`docs/screenshots/badge/{light,dark}.png` | View/Text 组合（bucket B）+ looks/badge.ts：soft/solid/outline × 七色（neutral/accent/success/warning/danger/info/ai）、sm/md/lg 18/22/26pt、pill/rounded、dot/icon/count（max 溢出 99+）/children；实测填充/边框/圆角/高度/字号/计数/dot/主题切换；nsh test 3/3；760×360 截图 + gallery 1100×3400；harness 15/15；audit pass |
| card | 2026-12-24 | `packages/tone/src/ui/card.tsx`、`packages/tone/src/looks/surface.ts`、`tests/components/{card.test.tsx,entries/card.tsx}`、`gallery/src/demos/card.tsx`、`gallery/src/shots/card.tsx`、`docs-site/src/content/api/card.{zh,en}.md`、`docs/screenshots/card/{light,dark}.png` | View/Button 组合（bucket B）+ surface 扩展：raised/outline/subtle/ghost 四表面、padding 覆盖、36pt 图标块/标题/描述/actions 表头、可选分割线 footer、onPress 整卡 Button（悬停边+shadowSm、按压 0.99、focus halo、45% disabled）；实测表面/阴影/表头/页脚/内边距/按压/禁用/主题切换；nsh test 3/3；760×360 截图 + gallery 1100×3520；harness 15/15；audit pass |
| separator | 2026-12-24 | `packages/tone/src/ui/separator.tsx`、`packages/tone/src/looks/surface.ts`、`tests/components/{separator.test.tsx,entries/separator.tsx}`、`gallery/src/demos/separator.tsx`、`gallery/src/shots/separator.tsx`、`docs-site/src/content/api/separator.{zh,en}.md`、`docs/screenshots/separator/{light,dark}.png` | View 组合（bucket B）+ separatorLook：subtle/default/strong 三权重、thickness 可调+style 覆盖、水平/居中标签两侧等宽线/垂直 100% 填充；实测宽度/高度/厚度/标签居中/垂直拉伸/主题切换；nsh test 2/2；760×240 截图 + gallery 1100×3520；harness 15/15；audit pass |
| kbd | 2026-12-24 | `packages/tone/src/ui/kbd.tsx`、`packages/tone/src/looks/kbd.ts`、`tests/components/{kbd.test.tsx,entries/kbd.tsx}`、`gallery/src/demos/kbd.tsx`、`gallery/src/shots/kbd.tsx`、`docs-site/src/content/api/kbd.{zh,en}.md`、`docs/screenshots/kbd/{light,dark}.png` | View/Text 组合（bucket B）+ kbdLook：keycap/outline/flat 三变体、sm/md/lg 18/22/26pt、font-kbd 字体、500 等宽数字、keys 多键帽+separator、label/children、分组 accessible 标签；实测键帽色/边框/圆角/阴影/字体/布局/分隔符/读屏标签/变体/尺寸/主题切换；nsh test 2/2；760×180 截图 + gallery 1100×3520；harness 15/15；audit pass |
| label | 2026-12-24 | `packages/tone/src/ui/label.tsx`、`packages/tone/src/looks/label.ts`、`tests/components/{label.test.tsx,entries/label.tsx}`、`gallery/src/demos/label.tsx`、`gallery/src/shots/label.tsx`、`docs-site/src/content/api/label.{zh,en}.md`、`docs/screenshots/label/{light,dark}.png` | View/Text 组合（bucket B）+ labelLook：sm/md/lg 12/13/15（500/500/600）、default/muted/invalid/disabled 墨色、必填星号 `tone-danger`、可选注释、required 优先、children、分组 accessible 名称；实测尺寸/颜色/星号/可选/禁用/非法/读屏名称/主题切换；nsh test 2/2；760×190 截图 + gallery 1100×3520；harness 15/15；audit pass |
| field | 2026-12-24 | `packages/tone/src/ui/field.tsx`、`tests/components/{field.test.tsx,entries/field.tsx}`、`gallery/src/demos/field.tsx`、`gallery/src/shots/field.tsx`、`docs-site/src/content/api/field.{zh,en}.md`、`docs/screenshots/field/{light,dark}.png` | View + ToneLabel 组合（bucket B）：标签行（required/optional/invalid/disabled/trailing）、控件、非空 error 的 alert 行（circle-alert 12 + fieldErrorStyle）替换描述、error=true 仅标非法、无标签回退；实测 y 次序/星号/读屏名称/错误告警与描述隐藏/禁用/尾部/主题切换；nsh test 2/2；760×270 截图 + gallery 1100×3680；harness 15/15；audit pass |
| spinner | 2026-12-24 | `packages/tone/src/ui/spinner.tsx`、`packages/tone/src/looks/spinner.ts`、`tests/components/{spinner.test.tsx,entries/spinner.tsx}`、`gallery/src/demos/spinner.tsx`、`gallery/src/shots/spinner.tsx`、`docs-site/src/content/api/spinner.{zh,en}.md`、`docs/screenshots/spinner/{light,dark}.png` | View 组合（bucket B）+ spinnerLook：圆环直径/边框（14/18/24/显式 32；max(2,round(d/8))）、22% 轨道 + borderTopColor 实弧、八色调、animate-spin（reduceMotion 关闭）、label 右侧/下方与字号梯度、progressbar + busy + 默认 Loading；实测尺寸/边框/标签布局/读屏/色调/主题切换；nsh test 2/2；760×230 截图 + gallery 1100×3680；harness 15/15；audit pass |
| W-10 | 2026-12-24 | `scripts/tone.mjs`、`tests/audit-cli.test.ts`、`docs/tone-cli.md`、D-024 | 零依赖离线 CLI：24 条静态规则 TONE-001..024（16 MUST/8 SHOULD，TSX 类/style/结构，引擎豁免）+ principles/tokens --slice/api/recipe/scaffold/plan/handoff；仓库 audit 0 违规（104 文件）并修复 toaster transition-all；test 7/7；5 scaffold nsh check 通过；harness 15/15 |
| W-11 | 2026-12-24 | `packages/tone/nsh.json`、`packages/tone/src/{blocks,charts,genui}/index.ts`、`scripts/tone.mjs`、`tests/package.test.ts`、`tests/package-check/`、`docs/packaging.md`、D-025 | nshm 0.1.0 + exports 增 icons/blocks/charts/genui（后三预留 `export {}`）+ fonts；`tone.mjs init`：`nsh init --template ts` → theme/tailwind 深度合并/dependency，`--force/--dependency/--no-dependency/--no-scaffold/--dry-run/--json`，幂等；package test 4/4、package-check 1/1、nsh.lock 更新、harness 17/17 |
| copy-button | 2026-12-24 | `packages/tone/src/ui/copy-button.tsx`、`tests/components/{copy-button.test.tsx,entries/copy-button.tsx}`、`gallery/src/demos/copy-button.tsx`、`gallery/src/shots/copy-button.tsx`、`docs-site/src/content/api/copy-button.{zh,en}.md`、`docs/screenshots/copy-button/{light,dark}.png` | ToneButton + Clipboard（bucket A）：成功/失败/拒绝三路、Copied+check / Copy failed+circle-x、duration 1600ms 重置与 cleanup、pending loading、纯图标状态读屏名、onCopy/onError/onStatusChange、writeText 覆盖、variant/size 透传；实测剪贴板/标签/回调/禁用/失败/拒绝/Live text/深色 token；nsh test 2/2；760×190 截图 + gallery 1100×3680；harness 17/17；audit pass |
| stateful-button | 2026-12-24 | `packages/tone/src/ui/stateful-button.tsx`、`tests/components/{stateful-button.test.tsx,entries/stateful-button.tsx}`、`gallery/src/demos/stateful-button.tsx`、`gallery/src/shots/stateful-button.tsx`、`docs-site/src/content/api/stateful-button.{zh,en}.md`、`docs/screenshots/stateful-button/{light,dark}.png` | ToneButton 组合（bucket A）：非受控异步 onPress 走 idle→loading→success/error（默认 loadingLabel label…、Done/check、Try again/circle-x，onSuccess/onError/onStateChange，duration 1600ms 复位 + cleanup）；同步点击保持 idle、同步抛出 error；受控 state 直接渲染；successVariant/errorVariant/icon；实测标签/事件顺序/禁用/拒绝/受控/深色 token；nsh test 2/2；760×190 截图 + gallery 1100×3680；harness 17/17；audit pass |
| toggle | 2026-12-24 | `packages/tone/src/ui/toggle.tsx`、`packages/tone/src/looks/toggle.ts`、`tests/components/{toggle.test.tsx,entries/toggle.tsx}`、`gallery/src/demos/toggle.tsx`、`gallery/src/shots/toggle.tsx`、`docs-site/src/content/api/toggle.{zh,en}.md`、`docs/screenshots/toggle/{light,dark}.png` | nsh/base Toggle + 新 look toggleLook/toggleLabel/toggleGlyph：ghost/outline、关 muted/开 ink、开态 tone-bg-selected（outline + border-hover）、sm/md/lg 指针 28/32/38 与触摸 32/36/42、纯图标方形/文本内边距、字 13/14/15·500、图标 14/15/18、hover/active 0.98/focus 双环/45% disabled/44pt hitSlop、受控 pressed+onChange/onPressedChange 与非受控 defaultPressed、图标+标签/纯图标；实测 pressed 状态/回调/变体/尺寸/禁用/深色 token；nsh test 2/2；760×190 截图 + gallery 1100×3680；harness 17/17；audit pass |
| skeleton | 2026-12-24 | `packages/tone/src/ui/skeleton.tsx`、`packages/tone/src/looks/skeleton.ts`、`tests/components/{skeleton.test.tsx,entries/skeleton.tsx}`、`gallery/src/demos/skeleton.tsx`、`gallery/src/shots/skeleton.tsx`、`docs-site/src/content/api/skeleton.{zh,en}.md`、`docs/screenshots/skeleton/{light,dark}.png` | View 占位块（bucket B，无基座）+ skeletonLook：tone-bg-muted 填充 + 105° tone-skeleton-shimmer 微光、text（1–12 行末行 60%）/rect/rounded/circle、尺寸/行高/间距/圆角（sm/md/lg/pill 或点数）、animate-pulse（reduceMotion 移除）、animation=none、装饰性默认/accessibilityLabel 为 busy progressbar；实测布局/圆角/颜色/切主题；nsh test 2/2；760×290 截图 + gallery 1100×3680；harness 15/15；audit pass |
| toggle-group | 2026-12-24 | `packages/tone/src/ui/toggle-group.tsx`、`packages/tone/src/looks/toggle.ts`、`tests/components/{toggle-group.test.tsx,entries/toggle-group.tsx}`、`gallery/src/demos/toggle-group.tsx`、`gallery/src/shots/toggle-group.tsx`、`docs-site/src/content/api/toggle-group.{zh,en}.md`、`docs/screenshots/toggle-group/{light,dark}.png` | nsh/base ToggleGroup + toggleGroupLook/ToneToggle：items 声明式、single（默认，collapsible 清空 ""）/multiple、受控 value/非受控 defaultValue、onChange({value})+onValueChange、ghost 凹槽轨（tone-bg-muted+tone-border、圆角 10、padding 3、gap 2）/outline（无轨 gap 4）、variant/size 透传、orientation 水平/垂直、整组/单项禁用 45%、toolbar 角色与方向键、项 testID；实测单选/清空/多选/受控/固定受控/禁用/图标/尺寸/垂直/深色/指针；nsh test 2/2；760×190 截图 + gallery 1100×3680；harness 17/17；audit pass |
| toolbar | 2026-12-24 | `packages/tone/src/ui/toolbar.tsx`、`packages/tone/src/looks/toolbar.ts`、`tests/components/{toolbar.test.tsx,entries/toolbar.tsx}`、`gallery/src/demos/toolbar.tsx`、`gallery/src/shots/toolbar.tsx`、`docs-site/src/content/api/toolbar.{zh,en}.md`、`docs/screenshots/toolbar/{light,dark}.png` | nsh/base Toolbar/ToolbarGroup/ToolbarSeparator + toolbarLook/toolbarGroupLook/toolbarSeparatorLook：raised/outline/ghost、圆角 10、sm/md/lg 内边距 3/4/6 与间距 2/4/6、竖线 16/20/24、水平/垂直、fullWidth/wrap、命名分组、整栏/分组禁用 45%、toolbar 角色与键盘漫游；实测点击/禁用/垂直/换行/桌面键盘/深色；nsh test 2/2；760×200 截图 + gallery 1100×3680；harness 17/17；audit pass |
| scroll-area | 2026-12-24 | `packages/tone/src/ui/scroll-area.tsx`、`packages/tone/src/looks/scroll.ts`、`tests/components/{scroll-area.test.tsx,entries/scroll-area.tsx}`、`gallery/src/demos/scroll-area.tsx`、`gallery/src/shots/scroll-area.tsx`、`docs-site/src/content/api/scroll-area.{zh,en}.md`、`docs/screenshots/scroll-area/{light,dark}.png` | nsh Scroll + nsh/base Scrollbar + scrollAreaLook：plain/outline/raised/subtle、内容 padding；覆盖滚动条 12pt tone-rail 轨道（内缩 4/padding 3/圆角 6）+ 6pt muted 55% 滑块、垂直/水平；mode scrolling/hover/always、motion 默认（reduceMotion 即时）、minThumbLength 36、scrollbar=false；原生滚轮/吸附/事件透传；实测纵向 120/横向 150 偏移、轨道几何、浅深色与实时切换；nsh test 2/2；760×260 截图 + gallery 1100×3860；harness 17/17；audit pass |
| split-button | 2026-12-24 | `packages/tone/src/ui/split-button.tsx`、`packages/tone/src/looks/split-button.ts`、`tests/components/{split-button.test.tsx,entries/split-button.tsx}`、`gallery/src/demos/split-button.tsx`、`gallery/src/shots/split-button.tsx`、`docs-site/src/content/api/split-button.{zh,en}.md`、`docs/screenshots/split-button/{light,dark}.png` | 双 ToneButton 拼接 + ToneDropdownMenu/nsh/base Menu + splitButtonLook：主右/触发器左圆角 0 + -1pt 重叠；5 变体（无 link）× xs/sm/md/lg（触发器 icon 尺寸同高方形）；chevron 旋转 180° 160ms；onPress/onSelect/items、bottom+end、auto/popover/sheet、受控 open/onOpenChange；disabled 两半 45%、menuDisabled、loading 主按钮忙碌且菜单可用；实测点击/选择/危险/禁用/Escape/加载/checkbox+radio/受控/深色；nsh test 2/2；760×320 截图；gallery 1100×3860；audit pass |
| carousel | 2026-12-24 | `packages/tone/src/ui/carousel.tsx`、`packages/tone/src/looks/carousel.ts`、`tests/components/{carousel.test.tsx,entries/carousel.tsx}`、`gallery/src/demos/carousel.tsx`、`gallery/src/shots/carousel.tsx`、`docs-site/src/content/api/carousel.{zh,en}.md`、`docs/screenshots/carousel/{light,dark}.png` | nsh/base Carousel 全家族 + carouselLook：slides 声明式、subtle/surface/plain 框、raised 圆形箭头 28/32pt、分页点 20/28pt 命中区 + 6pt 点 + 12×6pt 药丸指示器；horizontal/vertical、looping、受控 index、onChange+onIndexChange；原生滑动/滚轮/键盘/边界禁用；autoPlay（4000ms、回卷、悬停暂停）；实测 3/3；760×350 截图 + gallery 1100×3970；harness 17/17；audit pass |
| sound | 2026-12-24 | `packages/tone/src/ui/sound.tsx`、`tests/components/{sound.test.tsx,entries/sound.tsx,entries/sound-lazy.tsx,entries/sound-error.tsx}`、`gallery/src/demos/sound.tsx`、`gallery/src/shots/sound.tsx`、`docs-site/src/content/api/sound.{zh,en}.md`、`docs/screenshots/sound/{light,dark}.png` | 无界面 ToneSoundProvider + toneSound + useToneSound：六种语义音效运行时合成 22.05kHz PCM16 单声道 WAV（零资源）；默认并行 preload / 惰性首次播放排队；主音量 × 单次 volume 钳制 0–1、rate 0.5–2、onPlay 生效值；enabled 关闭停止全部；Sound.available false 降级、单项 decode 失败隔离不重试、其余照常；卸载 dispose 全部并复位；onReady 每代一次；实测 3/3（app.audio 检查 load/play/stop/unload、惰性队列、decode 失败隔离）；760×240 截图 + gallery 卡片与 Carousel 同排（1100×3970）；harness 17/17；audit pass |

## 进行中

- `number-field`（ToneNumberField，2026-12-24 起）：P1 原子，bucket A NumberInput；读档后基于 nsh/base NumberInput 能力实现数字步进框（数值解析/步进/边界/格式/受控与校验）+ 测试 + demo/截图/双语文档

## 下一步队列（P0 顺序）

1. `W-02`（P0-1）fork NSH → `vendor/nsh`；缺口验证 spike（IME isComposing / Listbox / FocusScope / Presence / 环形 Progress / 主题作用域 / 自定义 superellipse / 渐进模糊 / 渐变文字）→ `docs/spikes/gaps.md`
2. `W-03`（P0-2）theme 生成管线：`theme/schema/` → `tone.theme.json` + `tailwind.json` + 对比度校验
3. `W-04`（P0-3）主题运行时与 ThemeController（`theme.ts` / `finishes.ts` / `motion.ts` / `runtime.tsx` / `ToneThemeScope`）
4. `W-06`（P0-4）图标管线（ToneIcon + Lucide 子集）
5. `W-07`（P0-5）字体包与 feature 组织（拉丁三套 + CJK 四套）
6. `W-05`（P0-6）look 基础设施 + 首批 look + 颜色字面量守卫
7. `W-09`（P0-7）gallery 应用 + NSH 测试 harness + 截图脚本
8. `P0 组件 ×26`（P0-8）逐项 `done`（清单见 `PLAN.md`）
9. `W-08`（P0-9）fork 补效果初版（随组件按需）

## 本轮记录（最新在上）

### 2026-12-24 · P1 组件 #35：`sound`（ToneSoundProvider）

- 实现：`packages/tone/src/ui/sound.tsx`（无新增 look；`ui/index.ts` 导出 `ToneSoundProvider`/`toneSound`/`useToneSound` 与类型/`TONE_SOUND_NAMES`）。无界面 `context` provider 透传 children；`toneSound` 为响应式信号控制器（`enabled`/`volume`/`ready`/`unavailable`/`loadedCount`/`error`）。六种语义音效 `click`/`toggle`/`open`/`close`/`success`/`error` 由 `synthesizeWav` 合成 22.05kHz 单声道 PCM16 WAV（时长 48/58/92/92/290/249ms、3ms 起音 + 指数衰减、峰值增益 0.18–0.24），不打包二进制资源；`sounds` 可按名称覆盖为路径/URL/字节。默认 `preload` 调用 `Sound.available()` 并并行 `Sound.load` 六种；`preload={false}` 首次 `play` 同步返回 false 启动加载并在解码后按当时选项排队播放一次；主音量与单次 `volume` 钳制 0–1 相乘（3 位小数）、`rate` 钳制 0.5–2；`onPlay` 报告生效值；`setEnabled(false)` 停止全部已解码音效；`error()`/`onError` 记录 `{name?,code,message}`，单项失败加入失败集不重试（其余可用），`Sound.available()===false` 时 `unavailable` 降级（仍完成 ready/onReady）；provider 卸载 `cleanup()` 调 `Sound.dispose` 释放全部（unload）并复位配置；`dispose()` 可手动清空以便重载重试。注意 NSH 应用若声明 `capabilities` 需 `audio: true`，独立应用默认不限；`Sound.stop` 对非播放中句柄也会调用；新增 av 调用全部通过 `app.audio()` 断言
- 测试：`tests/components/sound.test.tsx` 3/3 + 三个入口（`entries/sound.tsx`、`sound-lazy.tsx`、`sound-error.tsx`）。主流程（light 800×640）：预加载状态与 6 个互不相同的 `data:audio/wav` 源、无 play；六按钮依次播放 6 次 play（volume 1/rate 1，源集合一致，onPlay 逐项记录）；单次 0.5/1.5、4/9→1/2、0.25/0.1→0.25/0.5；volume -1 与非法名返回 false 无音频；主音量 0.5 时 click 0.5/1、mid 0.25/1.5；provider volume 2→1、-1→0（0 时不播放），恢复 1 后 1/1；关闭开关发 6 次 stop 且静音，重新开启恢复；stop("click") 精确 1 次 stop 对应 click 源、stop() 6 次 stop；卸载 provider 6 次 unload 并复位 enabled/volume/ready/loaded；惰性（800×520，`preload={false}`）：挂载 0 音频，首次 success 返回 false 后 load+play(1/1)，再次返回 true 仅 play；toggle 带 0.4/1.25 排队播放、再次复用；click 加载播放；3 次 unload；onReady 恒 0；失败（800×480，click 覆盖无效字节）：ready true/loaded 5/onReady 1/unavailable false、`click:decode` 写入 error 与 onError、消息非空、无 play；播放失败 click 返回 false 不重试不新增音频；success 仍 1/1 正常播放且错误保持
- Demo/截图：`gallery/src/demos/sound.tsx`（独立 `Sound 微声效` 卡片：六个带图标音效按钮、Sound feedback 开关、Master volume 滑杆、Loaded/Master/On 与 Played 状态；provider 在卡片内默认预加载）；`gallery/App.tsx` 加在 Carousel 后并排显示，不增加总高度；`gallery/App.test.tsx` 断言区块、`Loaded 6 / 6 · Master 70% · On`、Click→`Played: click`、Success→`Played: success`、开关 `Muted`/`On`；`gallery/src/shots/sound.tsx`（760×240 light/dark，视觉复查：六个音效按钮、开关、音量滑杆、状态行均完整无溢出）→ `docs/screenshots/sound/{light,dark}.png`；gallery web light/dark 重拍仍 1100×3970（headless App 4340），gallery 3/3
- 文档：`docs-site/src/content/api/sound.{zh,en}.md`（order 35；组件 API、合成表、能力/配额、音频策略、3 项测试、截图/演示与审计）
- 审计/门禁：`node --test tests/look-guard.test.ts` 3/3；`node scripts/tone.mjs audit` 139 文件 0 违规；`node scripts/run-tests.ts` ALL PASS 17/17；`progress.mjs --check --strict` 0 违规 46/222；TSV `audit=pass`；决策 D-034

### 2026-12-24 · P1 组件 #34：`carousel`（ToneCarousel）

- 实现：新 look `packages/tone/src/looks/carousel.ts`（`carouselLook`，`looks/index.ts` 导出）+ `packages/tone/src/ui/carousel.tsx`（`ui/index.ts` 导出）。包装 `nsh/base` `Carousel`/`CarouselContent`/`CarouselItem`/`CarouselPrevious`/`CarouselNext`/`CarouselPagination`/`CarouselPaginationItem`：`slides` 声明式（id/label/accessibilityLabel/content/testID）；subtle（`tone-bg-subtle`+`tone-border`）/surface（`tone-bg-surface`+`tone-border`）/plain 幻灯片框（圆角 10、padding 16）；raised 圆形箭头 28/32pt（`tone-bg-surface`+`tone-border-strong`+`shadowXs`，hover `tone-bg-hover`/`tone-border-hover`，active `tone-bg-active`+scale 0.96，focus 双环，disabled 45%，图标 14/16 水平 `chevron-right`（上一张旋转 180°）/垂直 `chevron-down`）；分页项 20/28pt 命中区 + 6pt `tone-border-strong` 圆点 + 12×6pt `tone-ink` 药丸指示器（`indicatorStyle` 原生滑动）；`orientation` 水平/垂直、`looping`、`height`（默认 180）、`controls`/`pagination` 开关、受控 `index`/`defaultIndex`、`onChange({index})`+`onIndexChange`、可访问名称覆盖；`autoPlay`（默认关闭，间隔默认 4000 最小 300，末尾回卷，悬停/聚焦/拖动暂停，卸载 cleanup）；`testID` 派生 `-content`/`-prev`/`-next`/`-dots`/`-slide-i`/`-slide-i-frame`/`-dot-<id|i>`
- 测试：`tests/components/carousel.test.tsx` 3/3（浅色触摸：region/"Featured slides" 与 7 个子项顺序、320×150 视口、subtle 框 `#fafafaff`/`#e8e8ebff`/边 1/圆角 10/标题 x=框+17、32×32 箭头 `prev.x=content.x` 与 `next` 右对齐/`#ffffffff`/`#d4d4d8ff`/圆角 16/阴影/禁用 45%、分页组与四项 selected/28×28 命中区；Next→basic:1、dot-theme 选中、slide1 x=content.x、Prev→0 事件 `basic:1|basic:0`、点 Gallery→2/Tokens→3 后 Next 禁用 45% 且抛 `ERR_NSH_TEST_DISABLED`、滑动回 2 再滑 3；looping 2→0→2 箭头始终可用；垂直 260×150 slide1.y=content.y+150/slide2 clipped/Next 后 vertical:1 且 slide1 到 content.y；minimal 隐藏箭头分页、plain 框无底无边、滑动得 minimal:1；受控 c-ctl Next 记 `ctl:1`+`ctlIndex:1`、外部 Go 2 后 `ctl:2`/dot-c 选中/Next 禁用/surface 框 `#ffffffff`；深色 linux：箭头 28×28 圆角 14/点 20×20、subtle `#121213ff`/`#262629ff`、surface `#171719ff`/`#262629ff`、箭头 `#171719ff`/`#3f3f44ff`/阴影/禁用 45%、Tab×2 后 Right→1/End→3/Home→0/Left 停 0；手动时钟+linux 自动播放：auto:2 过 3900ms 不动、4000ms 回卷 auto:0 并记录、再 4100ms 到 1、悬停内容 9000ms 保持 1、移到外部 4100ms 到 2）；look-guard 通过
- Demo/截图：`gallery/src/demos/carousel.tsx`（独立 Carousel 卡片：4 张 Tone 特性幻灯片 + looping + 状态行）与 `gallery/App.test.tsx` 断言（region/"Tone features"、初始 `Slide 1 / 4 · Design tokens`、Next `Slide 2 / 4 · Theme pipeline`、点 Gallery `Slide 4 / 4 · Gallery shell`、再 Next 回 `Slide 1 / 4 · Design tokens`）；`gallery/src/shots/carousel.tsx`（默认第 2 页、四点上第二项墨色药丸、左右 raised 箭头）→ `docs/screenshots/carousel/{light,dark}.png`（760×350，视觉复查）；gallery web 截图高度调为 **1100×3970**（headless App 测试布局 4340 确保全部卡片可见；两者分别写入 `gallery/.shots/Screenshots.test.tsx`、`tests/gallery.test.ts` 与 `gallery/App.test.tsx`）；gallery light/dark 重拍；gallery 3/3
- 文档：`docs-site/src/content/api/carousel.{zh,en}.md`（order 34）
- 审计/门禁：`node scripts/tone.mjs audit` 136 文件 0 违规；`node scripts/run-tests.ts` ALL PASS 17/17；`progress.mjs --check --strict` 0 违规 45/222；TSV `audit=pass`；决策 D-033

### 2026-12-24 · P1 组件 #33：`split-button`（ToneSplitButton）

- 实现：新 look `packages/tone/src/looks/split-button.ts`（`splitButtonLook` + `splitButtonIconSize`，`looks/index.ts` 导出）+ `packages/tone/src/ui/split-button.tsx`（`ui/index.ts` 导出）。主操作/触发器为两个 `ToneButton`，菜单复用 `ToneDropdownMenu`（`nsh/base` `Menu`）：主按钮右圆角 0、触发器左圆角 0 + `marginLeft:-1` 覆盖 1pt 接缝；变体 primary（默认）/accent/secondary/ghost/destructive × 尺寸 xs/sm/md/lg（触发器映射 icon-xs/icon-sm/icon/icon-lg 同高方形）；`loading` 主按钮 busy 拒绝按压但触发器仍可开菜单；`disabled` 锁两半 45%，`menuDisabled` 仅锁触发器；`open`/`defaultOpen`/`onOpenChange` 受控与内部信号同步 chevron 旋转（`transform: rotate(180deg)` + `transitionStyle` 160ms）；菜单默认 `bottom`/`align="end"`/`offset 4`/`margin 8`，`presentation` 透传；`onPress`/`onSelect`/`items`/`menuStyle` 等；`testID` 派生 `-action`/`-trigger`/`-chevron`/`-menu` 行 `-menu-<id>`；触发器读屏名默认 `<主导航名> options`（`menuAccessibilityLabel` 可覆盖）
- 测试：`tests/components/split-button.test.tsx` 2/2（浅色 linux：md 高 32、触发器 32×32、`trigger.x=action.x+width-1`、根宽=两半宽−1、圆角 `[6,0,0,6]`/`[0,6,6,0]`、primary `#09090bff`/标签 `#ffffffff`；主按钮 press；触发器名 "Save changes options"、expanded false→true，菜单行/分隔/危险 `#bf2328ff`/禁用 Archive；选 Save 关闭并记录 `open:true:triggerPress|select:save|open:false:select`；Delete 选中关闭；Escape `open:false:cancel`；secondary sm 28×28 `#ffffffff`/边 `#d4d4d8ff`、accent lg 38 圆角 `[10,0,0,10]`、ghost xs 无底、destructive `#ce2d32ff` 且主按钮事件 export/publish/more/delete；loading 主按钮 busy+disabled 触发器选 Retry deploy；disabled 两半 45% 均抛 `ERR_NSH_TEST_DISABLED`；menuDisabled 主按钮 action、触发器抛错；View 菜单 checkbox 切换 Sidebar false 保持展开、radio 选 Date modified 关闭并 `Sidebar false Sort date`；受控 open 经外部按钮打开、选 Alpha 记 `false:select` 关闭；深色 linux：primary `#fafafaff`/标签 `#0a0a0bff`、secondary `#171719ff`/边 `#3f3f44ff`、destructive `#c6292eff`、菜单 `#fafafaff`/`#ff9592ff`/`#52525bff`、选 Download 后 expanded false、禁用 45%）；look-guard 通过
- Demo/截图：`gallery/src/demos/split-button.tsx`（Save changes 主/次 Publish 分段按钮 + 状态文字）接入 Buttons 卡片与 `gallery/App.test.tsx` 断言（`Pressed: Save changes`、选 Save 得 `Menu: Save`、选 Delete draft 得 `Menu: Delete draft` 且关闭）；`gallery/src/shots/split-button.tsx`（左侧 `defaultOpen` 浮层菜单 + 旋转 chevron，右侧变体/尺寸/禁用/加载）→ `docs/screenshots/split-button/{light,dark}.png`（760×320，视觉复查并裁高）；gallery light/dark 重拍（1100×3860）；gallery 3/3
- 文档：`docs-site/src/content/api/split-button.{zh,en}.md`（order 33）
- 审计/门禁：`node scripts/tone.mjs audit` 132 文件 0 违规；`node scripts/run-tests.ts` ALL PASS 17/17；`progress.mjs --check --strict` 0 违规 44/222；TSV `audit=pass`；决策 D-032

### 2026-12-24 · P1 组件 #32：`scroll-area`（ToneScrollArea）

- 实现：新 look `packages/tone/src/looks/scroll.ts`（`scrollAreaLook`，`looks/index.ts` 导出，全部 token）+ `packages/tone/src/ui/scroll-area.tsx`（`ui/index.ts` 导出，`TONE_SCROLLBAR_MOTION` 常量 + `ToneScrollArea`）。包装 `nsh` `Scroll` 与 `nsh/base` `Scrollbar`：4 种表面（plain 透明 / outline `tone-bg-surface`+`tone-border` 10pt 圆角 / raised + `shadowXs` / subtle `tone-bg-subtle`+`tone-border`），非 plain 圆角裁剪；`padding` 作用于随内容滚动的 content；覆盖滚动条竖向宽 12/横向高 12、内缩 4、`tone-rail` 轨道、padding 3、圆角 6、6pt `tone-ink-muted` 55% 滑块；`mode` scrolling/hover/always、`motion` 默认 `{enter:160,exit:220,idle:1200}`（`reduceMotion()` 时 enter/exit 0）、`minThumbLength` 36；`scrollbar=false` 隐藏；`fadingEdgeLength`/`bounces`/`smoothWheel`/`pagingEnabled`/`snapTo*`/`contentInset`/`contentOffset` 与 6 个滚动事件透传；`accessibilityLabel` 命名滚动条；`testID` 生成 `-viewport` 与 `-bar`
- 测试：`tests/components/scroll-area.test.tsx` 2/2（浅色/触摸：220×180 plain 透明无边框阴影、视口同尺寸、8pt padding 首行 (根+8,根+8) 宽 204 行距 28；覆盖条 12×172、右边/上边内缩 4、`#09090b11`、圆角 6、读屏名 "Rows"；outline `#ffffffff`/边 `#e8e8ebff`/圆角 10/无阴影/首行 x=根+13 宽 174/条内缩边框+4；raised 有 `shadowXs`；subtle `#fafafaff` 且 `scrollbar=false` 无 `-bar`；滚轮 y=120 → 状态 `y:120`、事件 `scroll:120`、首行上移 120 且 clipped；水平轨道高 12/宽 350/贴底内缩、滚轮 x=150 → `x:150`、首列左移 150；深色/linux：outline/raised `#171719ff`、边 `#262629ff`、subtle `#121213ff`、条 `#ffffff14`；滚轮 y=90 与悬停条；实时切亮色回 `#ffffffff`/`#fafafaff`/`#09090b11`/边 `#e8e8ebff` 再切回深色）；look-guard 通过
- Demo/截图：`gallery/src/demos/scroll-area.tsx`（outline 收件箱、subtle 构建日志、outline 水平最近文件 + 偏移状态）接入 Buttons 卡片与 `gallery/App.test.tsx` 断言（滚动条名 "Inbox"、初始 `Inbox 0 · Recent 0`、滚轮 y=96 与 x=120 后状态变化）；`gallery/src/shots/scroll-area.tsx`（outline 收件箱 / subtle 日志 / raised 水平卡片）→ `docs/screenshots/scroll-area/{light,dark}.png`（760×260，视觉复查并裁高）；gallery light/dark 重拍并因内容增高调为 **1100×3860**（同步 `gallery/App.test.tsx`、`gallery/.shots/Screenshots.test.tsx`、`tests/gallery.test.ts`）；修复 audit 报告的 fontSize 11 与原始 fontFamily → 12pt 与 `toneFontFamily("system","mono")`；gallery 3/3
- 文档：`docs-site/src/content/api/scroll-area.{zh,en}.md`（order 32）
- 审计/门禁：`node scripts/tone.mjs audit` 128 文件 0 违规；`node scripts/run-tests.ts` ALL PASS 17/17；`progress.mjs --check --strict` 0 违规 43/222；TSV `audit=pass`；决策 D-031

### 2026-12-24 · P1 组件 #31：`toolbar`（ToneToolbar / ToneToolbarGroup / ToneToolbarSeparator）

- 实现：新 look `packages/tone/src/looks/toolbar.ts`（`toolbarLook`/`toolbarGroupLook`/`toolbarSeparatorLook`，`looks/index.ts` 导出，全部 token/finishes）+ `packages/tone/src/ui/toolbar.tsx`（`ui/index.ts` 导出）。包装 `nsh/base` `Toolbar`/`ToolbarGroup`/`ToolbarSeparator`（toolbar 角色与名称、group 角色、单 Tab 停留点与方向键/Home/End、子项禁用传播）：`raised` 纸面 `tone-bg-surface`+1px `tone-border`+`shadowXs`、`outline` 纸面+`tone-border-strong` 无阴影、`ghost` 透明无边框，圆角 `radii.md` 10；sm/md/lg 内边距 3/4/6 与间距 2/4/6；`orientation` 水平 row 居中 / 垂直 column 拉伸；`fullWidth` alignSelf stretch、`wrap` 换行；分组默认 gap 2 并随 `orientation`；分隔线 `tone-border`，竖线 1×16/20/24、横线 1pt 拉伸；`disabled` 整栏/分组时子控件自动 45% 且拒绝按压
- 测试：`tests/components/toolbar.test.tsx` 2/2（浅色/触摸：根 toolbar 角色/名称、分组 History/Marks/Alignment、Redo 禁用、Bold 按下；raised `#ffffffff`/`#e8e8ebff`/圆角 10/有阴影/栏高 42/按钮 32；竖线 `#e8e8ebff` 宽 1 高 20 与 sm 高 16 位置；Undo/Italic/Underline 交互与事件、禁用 Redo 抛 `ERR_NSH_TEST_DISABLED`、Center 单选且重复静默；sm outline `#d4d4d8ff` 无阴影高 40；lg ghost 无背景/边框/阴影高 54 字号 15；整栏禁用时子项 disabled/45%/拒绝/无事件；垂直栏图标项等宽纵排、横线宽等于分组且位于 Lock 与 Clear 间、Lock/Clear 交互；160pt 列 fullWidth+wrap 宽 160 且 Gamma 换行；桌面 linux/深色：raised `#171719ff`/边 `#262629ff`/阴影、指针高度 38/28、sm outline 边 `#3f3f44ff` 高 36、lg ghost 高 50、分隔线与垂直栏边 `#262629ff`、选中 `#ffffff1a`/ink `#fafafaff`/禁用 45%；Tab 进入 Undo → Right 跳过 Redo 到 Bold → Space 关；Right/Space 开 Italic/Underline；Home+Space Undo；End+Space 选 Center；三次 Tab 进垂直栏 Down+Space 选 Lock、Down+Space 触发 Clear；点击 sm 切换按钮得 `#ffffff1a`）；look-guard 通过
- Demo/截图：`gallery/src/demos/toolbar.tsx`（格式化栏、垂直工具面板、outline 栏与状态文字）接入 Buttons 卡片与 `gallery/App.test.tsx` 断言（toolbar 角色/名称、按 Italic 状态 `Marks bold,italic · Align left · Tool bookmark`、按 Lock 后 `... Tool lock`）；`gallery/src/shots/toolbar.tsx`（raised 格式化栏、outline 图标栏、ghost lg 栏）→ `docs/screenshots/toolbar/{light,dark}.png`（760×200，视觉复查并裁高）；gallery light/dark 重拍（1100×3680）；gallery 3/3
- 文档：`docs-site/src/content/api/toolbar.{zh,en}.md`（order 31）
- 审计/门禁：`node scripts/tone.mjs audit` 124 文件 0 违规；`node scripts/run-tests.ts` ALL PASS 17/17；`progress.mjs --check --strict` 0 违规 42/222；TSV `audit=pass`；决策 D-030

### 2026-12-24 · P1 组件 #30：`toggle-group`（ToneToggleGroup）

- 实现：`packages/tone/src/looks/toggle.ts` 新增 `toggleGroupLook`（ghost 轨道 `tone-bg-muted`+1px `tone-border`、`radii.md` 10、padding 3、gap 2；outline 无轨道 gap 4；水平 row 居中/垂直 column 拉伸；合并 `style`）+ `packages/tone/src/ui/toggle-group.tsx`（`ui/index.ts` 导出）。包装 `nsh/base` `ToggleGroup`（toolbar 角色、单一 Tab 停留点与方向键），`items` 声明式渲染 `ToneToggle`：single（默认，字符串；`collapsible` 再按清空 `""`，否则保持且不发事件）/ multiple（字符串数组，可清空）；受控 `value`/非受控 `defaultValue`，`onChange({ value })` 与 `onValueChange(value)` 都调用；受控未更新时保持显示父值但照常发事件；`variant`/`size` 透传（sm/md/lg），`orientation` 水平/垂直，`disabled` 整组禁用并合并单项；项 `accessibilityLabel` 默认 `label`，testID 默认 `${testID}-item-${value}`
- 测试：`tests/components/toggle-group.test.tsx` 2/2（浅色/触摸：根 toolbar 角色 + `accessibilityLabel` "Text alignment"、子项 Left/Center/Right/Justify；轨道 `#09090b0b`/边框 `#e8e8ebff`/圆角 10/组高 44/md 按钮 36；单选默认 Center，按 Right 迁移并 `right|v:right`，再按已选不发事件，禁用 Justify 抛 `ERR_NSH_TEST_DISABLED`；outline `collapsible` 按 Bold 清空 `""`、按 Italic 选中 `italic`、无轨道背景；多选依次增删得到 `["bold","italic"]`/`["bold","italic","underline"]`/`["italic","underline"]`/`["underline"]`；受控 Day→Week→Month；固定受控按 Two 发事件但 One 保持；整组禁用 45% 且拒绝；纯图标 outline 方形、名称 Bookmark/Favorite、可切换选中；触摸 sm 32/lg 42、轨道更高、水平 x 递增、垂直 y 递增；linux/深色：指针 sm 28/lg 38、图标 32×32，深色轨道 `#ffffff13`、选中 `#ffffff1a`、ink `#fafafaff`/muted `#b4b4baff`、outline `#171719ff`/`#3f3f44ff`，按压 Left 选中填充 `#ffffff1a`，多选 Italic 得 `["bold","italic"]`，禁用 45%）；look-guard 通过
- Demo/截图：`gallery/src/demos/toggle-group.tsx`（受控对齐单选、格式多选、outline 图标组、可清空强调组与状态文字）接入 Buttons 卡片与 `gallery/App.test.tsx` 断言（Center 选中、按 Right 状态更新、按书签 Pinned bookmark）；`gallery/src/shots/toggle-group.tsx`（ghost 单选/多选/禁用组 + outline 图标/可清空/尺寸行）→ `docs/screenshots/toggle-group/{light,dark}.png`（760×190，视觉复查并裁高）；gallery light/dark 重拍（1100×3680）；gallery 3/3
- 文档：`docs-site/src/content/api/toggle-group.{zh,en}.md`（order 30）
- 审计/门禁：`node scripts/tone.mjs audit` 120 文件 0 违规；`node scripts/run-tests.ts` ALL PASS 17/17；`progress.mjs --check --strict` 0 违规 41/222；TSV `audit=pass`；决策 D-029

### 2026-12-24 · P1 组件 #29：`toggle`（ToneToggle）

- 实现：新 look `packages/tone/src/looks/toggle.ts`（`toggleLook`/`toggleLabel`/`toggleGlyph`，`looks/index.ts` 导出，全部 token/finishes）+ `packages/tone/src/ui/toggle.tsx`（`ui/index.ts` 导出）。`nsh/base` `Toggle` 包装（button 角色/pressed 状态/键盘激活/禁用）；`ghost` 关态透明/开态 `tone-bg-selected`，`outline` 关态 `tone-bg-surface`+`tone-border-strong`+`shadowXs`、开态 selected+`tone-border-hover`；hover `tone-bg-hover`（开态抑制）/active `tone-bg-active`+scale 0.98/焦点双环/禁用 45%/触摸 hitSlop 44pt；sm/md/lg 指针 28/32/38、触摸 32/36/42，纯图标正方形，文本内边距 8/10/14（指针）或 10/12/16（触摸），字号 13/14/15、500 字重，图标 14/15/18，圆角 sm/md 6/lg 10；关态 muted 墨色、开态 ink 墨色；受控 `pressed` + `onChange`/`onPressedChange`（都调用）与非受控 `defaultPressed`；`label`/`icon`/`children` 内容；`accessibilityLabel` 默认 label（纯图标需设置）
- 测试：`tests/components/toggle.test.tsx` 2/2（受控 Bold 初始 pressed:"false"、muted `#505056ff`、透明底；按压 → pressed:"true"、事件 `bold:true|bold2:true`、选中 `#09090b0f`、ink `#09090bff`；再按复原；defaultPressed 图标+标签初始开；Favorite 记录 fav:false；outline 关 `#ffffffff`/`#d4d4d8ff`、开 `#09090b0f`/`#717176ff`；触摸高 32/36/42、图标方形、文本宽>高、字号 13/14/15、500；纯图标名称 Bookmark/Lock；禁用 45% + `ERR_NSH_TEST_DISABLED` 无回调；linux 指针高 28/32/38、图标 32×32；深色 muted `#b4b4baff`、outline `#171719ff`/`#3f3f44ff`、开 `#ffffff1a`/`#86868dff`、Bold 按压后 `#ffffff1a`/`#fafafaff`）；look-guard 通过
- Demo/截图：`gallery/src/demos/toggle.tsx`（受控 Bold/Italic/Underline/Preview + outline/纯图标）接入 Buttons 卡片与 `gallery/App.test.tsx` 断言；`gallery/src/shots/toggle.tsx`（ghost/outline 行 + 纯图标/标签尺寸行）→ `docs/screenshots/toggle/{light,dark}.png`（760×190，视觉复查）；gallery light/dark 重拍（1100×3680）；gallery 3/3
- 文档：`docs-site/src/content/api/toggle.{zh,en}.md`（order 29）
- 审计/门禁：`node scripts/tone.mjs audit` 117 文件 0 违规；`node scripts/run-tests.ts` ALL PASS 17/17；`progress.mjs --check --strict` 0 违规 40/222；TSV `audit=pass`；决策 D-028

### 2026-12-24 · P1 组件 #28：`stateful-button`（ToneStatefulButton）

- 实现 `packages/tone/src/ui/stateful-button.tsx`（`ui/index.ts` 导出）：`ToneButton` 组合（bucket A，无新 look/颜色字面量）。非受控：`onPress` 返回 thenable 才进入 `loading`（`loadingLabel` 默认 `<label>…`，loading 走 ToneButton spinner/busy/拒绝按压且不变暗），resolve → `success`（`successLabel` 默认 "Done"、`successIcon` 默认 `check`、`onSuccess(value)`），reject 或同步抛出 → `error`（`errorLabel` 默认 "Try again"、`errorIcon` 默认 `circle-x`、`onError(reason)`）；成功/错误经 `duration` 默认 1600ms 自动复位，新状态清旧计时器，`cleanup()` 清理并丢弃卸载后异步续体；同步返回保持 idle（普通点击）；受控 `state` 直接渲染，跳过内部转换/计时/`onStateChange`，按压照常透传但 `disabled`/`state==="loading"` 拒绝；`variant` 默认 primary、`successVariant`/`errorVariant` 可选覆盖、`icon`、`size`/`fullWidth`/`disabled`/`style`/`class`/`testID` 透传；读屏名跟随当前标签（覆盖恒定时不变）
- 测试：`tests/components/stateful-button.test.tsx` 2/2（静态受控默认标签 Idle/Load…/Done/Try again 与 busy/disabled；异步保存 Save…→Saved→Save 与事件顺序 `press:save|state:loading|state:success|success:saved`、拒绝重复按压、`ERR_NSH_TEST_DISABLED`；同步点击保持 Sync 计数 1；同步抛出 Sync failed + error:sync-boom；拒绝 Request failed + reject-error:rejected；publish Publish…→Publish failed（destructive #ce2d32ff）→复位 primary；upload Uploading…→Uploaded（secondary #ffffffff）→复位；受控 live 切换标签/变体、loading 拒绝、error 按压透传仍保持 Controlled error、secondary Controlled done、回 Controlled；disabled 按压不触发；深色 primary/secondary/destructive/secondary 标签色）；look-guard 通过
- Demo/截图：新增 `gallery/src/demos/stateful-button.tsx` 接入 Buttons 卡片（异步保存 + 受控状态药丸）与 `gallery/App.test.tsx` 断言；`gallery/src/shots/stateful-button.tsx`（idle/loading/success/error 行 + 变体/尺寸行）→ `docs/screenshots/stateful-button/{light,dark}.png`（760×190，已视觉复查）；gallery light/dark 重拍（1100×3680，页脚完整）；gallery 3/3
- 文档：`docs-site/src/content/api/stateful-button.{zh,en}.md`（order 28）
- 审计/门禁：`node scripts/tone.mjs audit` 113 文件 0 违规；`node scripts/run-tests.ts` ALL PASS 17/17；`progress.mjs --check --strict` 0 违规 39/222；TSV `audit=pass`；决策 D-027

### 2026-12-24 · P1 组件 #27：`copy-button`（ToneCopyButton）

- 实现 `packages/tone/src/ui/copy-button.tsx`（`ui/index.ts` 导出）：`ToneButton` + NSH `Clipboard`（bucket A，复用现有 look，无颜色字面量）；`text: Live<string>`；`label` 默认 "Copy" 且 `label={null}` 纯图标；`copiedLabel` "Copied" / `errorLabel` "Copy failed"；`icon` 默认 `copy` / `copiedIcon` 默认 `check` / 错误固定 `circle-x`；`variant` 默认 `secondary`、`size` 默认 `md` 透传；`duration` 默认 1600ms（非正/非有限回退），成功/错误状态经 `setTimeout` 自动复位并在重复按压时重置，`cleanup()` 清理；`writeText` 默认 `Clipboard.writeText`（`"written"`/`"requested"`/void 成功，`"failed"` 或拒绝失败），可覆盖用于自定义/测试；等待中 `loading`（转圈、拒绝按压、不变暗）；`onCopy(text)` / `onError(reason)` / `onStatusChange(status)`；`accessibilityLabel` 默认跟随可见标签或纯图标状态名；`accessibilityHint`、`disabled`、`fullWidth`、`style`/`class`、`testID`
- 测试：`tests/components/copy-button.test.tsx` 2/2（默认按压后 `app.clipboardItem()?.text` 为文本、标签/读屏名 Copied、事件顺序与复位；自定义 ghost 标签；纯图标无文字 + `Copy token` 且仍复制；禁用 `ERR_NSH_TEST_DISABLED` 不改剪贴板；`writeText` 返回 "failed" → `Clipboard blocked` + onError；拒绝 → `Copy failed` + 原因；Live text 复制 `first-value`/`second-value`；主题切换 secondary/ghost/primary 色值且深色可复制）；look-guard 通过
- Demo/截图：新增 `gallery/src/demos/copy-button.tsx` 接入 Buttons 卡片（利用左栏空白，不增高）与 `gallery/App.test.tsx` 断言；`gallery/src/shots/copy-button.tsx`（截图前按默认按钮展示 Copied 状态 + 变体/尺寸两行）→ `docs/screenshots/copy-button/{light,dark}.png`（760×190，视觉复查）；gallery light/dark 重拍（1100×3680）；gallery 3/3
- 文档：`docs-site/src/content/api/copy-button.{zh,en}.md`（order 27）；`scripts/tone.mjs` audit 检查
- 审计/门禁：`node scripts/tone.mjs audit` 110 文件 0 违规；`node scripts/run-tests.ts` ALL PASS 17/17；`progress.mjs --check --strict` 0 违规 38/222；TSV `audit=pass`；决策 D-026

### 2026-12-24 · P1 W-11：nshm 打包与 init 脚手架

- 打包：`packages/tone/nsh.json` 版本 `0.0.0 → 0.1.0`；exports 增 `nsh-tone/icons`（`src/icons.tsx`，真实导出）、`nsh-tone/blocks`（`src/blocks/index.ts`）、`nsh-tone/charts`（`src/charts/index.ts`）、`nsh-tone/genui`（`src/genui/index.ts`），后三者是预留空模块（注释归属 P3/P2/W-14 + `export {}`，不提前发明 API）；字体子路径保持。新增 `tests/package-check` NSH 应用同时导入全部子路径并渲染断言（41 图标名、尺寸 12/14/16/20/24、预留 0 导出、4 CJK preset + 3 Latin、主题 token、ToneButton 交互）→ `nsh check` ✅、`nsh test` 1/1。版本升级后 gallery 与 tests/{components,fonts,icons,looks,runtime}-check 的 `nsh.lock` 更新为 0.1.0 及新 exports。
- init：`scripts/tone.mjs` 新增 `initApp()` + `init [DIR]` 子命令：目录无 `nsh.json` 时调用 `nsh init DIR --template ts [--name]`；`theme` 写为指向 `packages/tone/theme/tone.theme.json` 的相对路径（已有不同 theme 默认保留 + warning，`--force` 替换）；`tailwind` 与生成 `tailwind.json` 深度合并（默认保留应用已有值、只补缺失键，`--force` 库值覆盖冲突，应用自有键保留）；`dependencies["nsh-tone"]` 添加路径依赖（已有保留，`--force`/`--dependency <dir>` 更新，`--no-dependency` 跳过）；`--no-scaffold`、`--dry-run`、`--json`；重复运行幂等（`changed:false`，manifest 字节不变）
- 文档：`docs/packaging.md`（exports 表、init 流程/选项、验证证据）；`packages/tone/README.md` 与 `tests/README.md` 更新
- 验证：`node --test tests/package.test.ts` 4/4（manifest 完整性/预留模块约束；全新应用 init 幂等 + 换 `scaffold page` 后 `nsh check` 通过；已有应用合并/保留/`--force`/`--dependency`/`--no-dependency`/`--dry-run`/`--no-scaffold`；help）；仓库外 `/tmp` 应用 init 后 `nsh check` 通过；`node scripts/run-tests.ts` ALL PASS 17/17（node 8 文件 + 8 NSH 应用）；`tone.mjs audit` 107 文件 0 违规；`progress.mjs --check --strict` 0 违规 37/222；决策 D-025

### 2026-12-24 · P1 W-10：审计 CLI v1（`tone.mjs`）

- 实现 `scripts/tone.mjs`（零依赖 ESM CLI）+ 文档 `docs/tone-cli.md` + 测试 `tests/audit-cli.test.ts`：
  - `audit [paths...]`：24 条静态规则 TONE-001..024（16 MUST / 8 SHOULD）在剥离注释后的 TSX/TS 上检查类名、`style`、源码结构（TONE-020 嵌套卡片解析箭头属性/自闭合子件、TONE-018 动画减弱动效守卫、TONE-022 0<opacity<0.45、TONE-024 库分层）；默认扫描 `packages/tone/src` + `gallery`，跳过测试/生成/字体/隐藏/构建目录；颜色与 `var(--tone-*)` 规则豁免 `theme.ts`/`color.ts`/`finishes.ts`；`TONE-009`（12pt 下限）与 `TONE-014`（DOM 原语）限 `.tsx`；支持 `--json`、`--strict`、`--rule`、`--quiet`、`--list-rules`
  - 内容查询：`principles`（11 原则 P0-01..P1-11 中英）；`tokens --slice`（362 token + light/dark，子串/通配/正则/limit）；`api`（204 条目元数据、zh/en 文档路径、Usage 代码块、`--full`）；`recipe`（form/dialog/toast/settings/empty 5 个 TSX 配方）
  - `scaffold`（page/form/settings/dialog/toast 5 个可运行入口，`--out` 写文件）；`plan`/`handoff`（调 `progress.mjs --json --strict` + STATUS 快照 + git 分支/提交，`--json`/`--out`）
- 首次运行 `node scripts/tone.mjs audit` 命中真实违规 `packages/tone/src/ui/toaster.tsx:248 transition-all`（TONE-001），改为 `transition`；修复后仓库 104 文件 0 MUST 0 SHOULD；`--strict` 亦通过。修复 scaffold/recipe 的 `ToneRadioGroup onChange={setDensity}` → `(v) => density.set(v)`，5 个 scaffold 在临时 NSH 应用 `nsh check` 全通过。
- 验证：`node --test tests/audit-cli.test.ts` 7/7（24 规则逐条命中 + 干净组件/注释/引擎豁免/嵌套卡片/守卫/局部 confirm 边界；仓库 audit JSON；principles/tokens/api/recipe；scaffold `--out` + 审计零违规 + `nsh check` 5/5；plan/handoff；help/错误）；`node scripts/run-tests.ts` ALL PASS 15/15（node 7 文件 + 全部 NSH 应用）；`progress.mjs --check --strict` 0 违规 36/222；workstreams TSV W-10 `done`（impl/test/doc 证据齐全，audit pass）
- 决策：D-024（Tone 原始 24 条规则源码不在仓内，按分析 §4.7 已知红线 + NSH 约束重写；运行时 VIS/MOT 不在 W-10）

### 2026-12-24 · P0-8 组件 #26：`skeleton`（ToneSkeleton）

- 实现 `packages/tone/src/ui/skeleton.tsx` + 新 look `packages/tone/src/looks/skeleton.ts`（`looks/index.ts` 导出）：`View` 组合（bucket B，无基座 Skeleton）；`skeletonLook`：每块 `tone-bg-muted` 填充 + `105deg` 线性渐变微光（`tone-skeleton-shimmer` 50% 峰值）、`flexShrink: 0`；四形状 `text`（默认，`height`/`lineHeight` 默认 12pt）/`rect`（默认高 48）/`rounded`（48，圆角 `radii.md` 10）/`circle`（`size` 默认 40，圆角 `size/2`）；`lines` 1–12 夹取（非有限/0→1、>12→12），多行根为列布局 gap 默认 8，末行 60%（数值 width ×0.6 或 "60%"），子项 testID `-line-0…n`；单行及非文本根即块体；`width` 默认 "100%"（`number | "${number}%" | "auto"`）；`radius` 点数或 sm/md/lg/pill(9999) 覆盖；`animation` pulse（默认，`reduceMotion()` 开启时省略 `animate-pulse`）/none；a11y 默认 `accessible={false}` 装饰，传 `accessibilityLabel` 时根为 `role="progressbar"` + busy + 名称
- 测试：`tests/components/skeleton.test.tsx` 2/2（默认文本 `#09090b0b` 圆角 `[6,6,6,6]` 高 12；三行高 52 末行 180/300；自定义行高 10 gap 6 高 58 末行 144/240；lines=0 夹到 1；rect 180×48 圆角 6、rounded 120×32 圆角 10、circle 40×40 圆角 20、circle size 24 圆角 12、pill 9999；lines=99 夹到 12 高 140；装饰根无角色 busy false；带标签根 progressbar 名称 "Loading inbox" busy true；主题切换文本/圆形/行块为 `#ffffff13`）；look-guard 通过
- Demo/截图：新增 `gallery/src/demos/skeleton.tsx`（多行文本、rounded 卡片块、circle 44、rect 28 覆盖 md 圆角）接入 Status & Icons 卡片（剩余空间足够，gallery 保持 1100×3680）；`gallery/App.test.tsx` 断言 `demo-skeleton-lines-line-0`；`gallery/src/shots/skeleton.tsx`（文本/头像行、rect/rounded/pill 与圆形梯度）→ `docs/screenshots/skeleton/{light,dark}.png`（760×290，已视觉复查）；gallery light/dark 截图重拍并复查；gallery 测试 3/3
- 文档：`docs-site/src/content/api/skeleton.{zh,en}.md`（order 26）
- 审计/门禁：`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check --strict` 0 违规 35/222；TSV `audit=pass`

### 2026-12-24 · P0-8 组件 #25：`spinner`（ToneSpinner）

- 实现 `packages/tone/src/ui/spinner.tsx` + 新 look `packages/tone/src/looks/spinner.ts`（`looks/index.ts` 导出）：`View` 组合（bucket B，无基座 Spinner）；`spinnerLook`：直径 sm 14 / md 18（默认）/ lg 24 或显式 `size` 数（有限正数取 `max(8, size)`，否则回退 18）；边框厚 `max(2, round(d/8))`（14/18→2、24→3、32→4）；`ringStyle` 圆形 `borderRadius d/2`、`borderColor alphaOf(tint, 0.22)`、`borderTopColor tint`；色调 primary `tone-ink`、accent `tone-accent-solid`、muted `tone-ink-muted`、语义 `tone-<tone>-ink`；`labelStyle` 12（≤14）/13（≤20）/15pt，500，muted；`labelGap` 6（≤14）/8；圆环类 `reduceMotion() ? "" : "animate-spin"`；根按 label 与 `labelPlacement`（end 行居中 gap / bottom 列居中 gap 6）布局，`alignSelf: flex-start`；无 label 仅圆环；根 `role="progressbar"` + `accessible` + `accessibilityState={{busy:true}}`，名称 `accessibilityLabel ?? label ?? "Loading"`；`testID` 派生 `-ring`/`-label`
- 测试：`tests/components/spinner.test.tsx` 2/2（md 18×18 边 `[2,2,2,2]`、sm 14、lg 24 边 `[3,3,3,3]`、显式 32 边 `[4,4,4,4]`；标签字号 12/13/15、`#505056ff` 500；end 标签位于环右且垂直居中、bottom 标签在环下且根更高；`id:spin-labeled` 节点 role progressbar、label `Loading…`、busy true；覆盖 `Fetching data`；无标签默认 `Loading`；light 环 borderColors 含 success `#156f57ff`、danger `#bf2328ff`、AI `#524ec2ff`、muted `#505056ff`；主题切换环含 `#fafafaff`、success `#1fd8a4ff`、danger `#ff9592ff`、AI `#b1a9ffff`，标签 `#b4b4baff`）；组件套件 73/73（25 文件）
- Demo/截图：新增 `gallery/src/demos/spinner.tsx`（sm Loading…、accent Syncing、lg success Saving、danger Retrying、muted 无标签）接入 Status & Icons 卡片（状态卡仍有空间，不增高）；`gallery/App.test.tsx` 断言 `demo-spinner-sm-ring`；`gallery/src/shots/spinner.tsx`（尺寸行、八色调行、bottom/override 行）→ `docs/screenshots/spinner/{light,dark}.png`（760×230，已视觉复查并从 260 收紧）；gallery 截图重拍（1100×3680，页脚完整）；gallery 测试 3/3
- 文档：`docs-site/src/content/api/spinner.{zh,en}.md`（order 25）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check --strict` 0 违规 34/222；TSV `audit=pass`

### 2026-12-24 · P0-8 组件 #24：`field`（ToneField）

- 实现 `packages/tone/src/ui/field.tsx`（复用 `looks/field.ts` 的 `fieldDescriptionStyle`/`fieldErrorStyle`、`ToneLabel`、`ToneIcon`）：`View` + ToneLabel 组合（bucket B，无基座 Field）；根列 `alignSelf: stretch`、gap 6；标签行（有 label 或 trailing 时渲染，行居中对齐 space-between gap 8）：ToneLabel（md 13/500；`invalid` 派生自 props.invalid / `error===true` / 非空 error 字符串；`required`/`optional`/`optionalLabel`/`disabled` 透传）+ 尾部 `trailing`（`flexShrink: 0`，无 label 时前置 `flexGrow` 占位）；children 控件；非空字符串 error 显示 `role="alert"` 行（gap 6，`circle-alert` 12pt 着 `tone-danger-ink` + `fieldErrorStyle` xs danger-ink），否则有 description 时显示 `fieldDescriptionStyle` xs muted；`error=true` 无错误行仅标非法、描述保留；无 label/trailing 不渲染标签行；`testID` 派生 `-label-row`/`-label`/`-error`/`-description`；`style`/`class`；文档说明 NSH 无 label/for 关联，控件保留自身可访问名称，ToneField 不重复分组
- 测试：`tests/components/field.test.tsx` 2/2（Email `#09090bff` 13/500、描述 `#505056ff` 12、y 次序 label<input<desc；星号 `#ce2d32ff` + `label:API key required`；错误行在输入下方、`role:alert[Enter a valid email]`、消息 `#bf2328ff`、Email 标签非法 `#bf2328ff`、描述隐藏；`error={true}` Name `#bf2328ff` 无错误行且描述保留；可选 `可选` `#505056ff` + `label:Website 可选`；禁用 Locked 与星号 `#a1a1aaff`；trailing 位于标签右侧；无标签字段无标签行；主题切换 label `#fafafaff`、desc `#b4b4baff`、error `#ff9592ff`、disabled `#52525bff`、star `#cb3c41ff`）；组件套件 71/71（24 文件）
- Demo/截图：新增 `gallery/src/demos/field.tsx`（Work email required + Help + 描述；API key required + error 替换描述）接入 `gallery/App.tsx` Fields 区段顶部并更新 hint，`gallery/App.test.tsx` 断言 `demo-field-email-input`；Fields 增高使 gallery 内容超过 3600：截图画布 3520→3680（`Screenshots.test.tsx`/`tests/gallery.test.ts` 同步）、`App.test.tsx` 视口 3600→3680 并重拍 gallery 截图（1100×3680，页脚完整）；`gallery/src/shots/field.tsx`（required/描述/尾部、error、optional、disabled）→ `docs/screenshots/field/{light,dark}.png`（760×270，已视觉复查并从 300 收紧）；gallery 测试 3/3
- 文档：`docs-site/src/content/api/field.{zh,en}.md`（order 24）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check --strict` 0 违规 33/222；TSV `audit=pass`

### 2026-12-24 · P0-8 组件 #23：`label`（ToneLabel）

- 实现 `packages/tone/src/ui/label.tsx` + 新 look `packages/tone/src/looks/label.ts`（`looks/index.ts` 导出）：`View`/`Text` 组合（bucket B，无基座 Label）；`labelLook` 尺寸 sm 12/500、md 13/500（默认）、lg 15/600；墨色优先级 disabled `tone-ink-disabled` > invalid `tone-danger-ink` > muted `tone-ink-muted` > default `tone-ink`；根行基线对齐、`alignSelf: flex-start`、`maxWidth: 100%`、gap 2；`required` 追加 `*`（`tone-danger`，禁用转 `tone-ink-disabled`，500）；`optional` 追加可选注释（默认 "Optional"，400 muted，禁用转 disabled；`required` 优先）；`children` 自定义内容替换 label；`label`+required/optional 自动分组 `accessible` 名称 `"Label required"` / `"Label <optionalLabel>"`，`accessibilityLabel` 覆盖；`testID` 派生 `-text`/`-required`/`-optional`；`style`/`class`
- 测试：`tests/components/label.test.tsx` 2/2（light：default `#09090bff` 13/500；星号 `#ce2d32ff`；`label:Email required`；Optional `#505056ff` 400 + `label:Website Optional`；可选自定义 `可选` + `label:备注 可选`；required+optional 仅渲染星号；muted `#505056ff`；invalid API key `#bf2328ff`；disabled Locked / Locked hint `#a1a1aaff`、禁用星号 `#a1a1aaff`；Small 12/500、Large 15/600；`accessibilityLabel` 覆盖 `Password (required)`；自定义子内容 18pt；style marginLeft 12 偏移；主题切换 default `#fafafaff`、muted `#b4b4baff`、invalid `#ff9592ff`、disabled `#52525bff`、星号 `#cb3c41ff`、可选注 `#b4b4baff`）；组件套件 69/69（23 文件）
- Demo/截图：新增 `gallery/src/demos/label.tsx`（Email required、Website optional、API key invalid required、Locked disabled、Muted lg）接入 Status & Icons 卡片（状态卡仍有空余，不增高）；`gallery/App.test.tsx` 断言 `demo-label-email`；`gallery/src/shots/label.tsx`（三尺寸、状态行、自定义可选）→ `docs/screenshots/label/{light,dark}.png`（760×190，已视觉复查并从 220 收紧）；gallery 截图重拍（1100×3520，页脚完整）；gallery 测试 3/3
- 文档：`docs-site/src/content/api/label.{zh,en}.md`（order 23）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check --strict` 0 违规 32/222；TSV `audit=pass`

### 2026-12-24 · P0-8 组件 #22：`kbd`（ToneKbd）

- 实现 `packages/tone/src/ui/kbd.tsx` + 新 look `packages/tone/src/looks/kbd.ts`（`looks/index.ts` 导出）：`View`/`Text` 组合（bucket B，无基座 Kbd）；`kbdLook` 三变体：keycap（`tone-bg-card`、1px `tone-border`、连续 `radii.sm` 6、`shadowXs`、文字 `tone-ink-secondary`）、outline（透明、1px `tone-border-strong`、无阴影）、flat（`tone-bg-muted`、无边框/阴影、文字 `tone-ink-muted`）；`sm`/`md`/`lg` 18/22/26pt（minWidth 18/22/26、内边距 5/6/8、字号 11/12/13、间隙 3/4）；内部 Text 使用 `font-kbd` 类 + 500 + tabular-nums；`KbdCap` 键帽（根行 `flex-start`、gap）；单 `label`/`children`（`-cap-0`）；`keys` 逐键帽（`-cap-${i}`）+ 可选 `separator` 文本（`-sep-${i}`、11pt 500 muted、font-kbd）；`keys` 行自动分组 `accessible`，标签为 keys 空格连接或 `accessibilityLabel` 覆盖；`testID` 根 / caps / sep；`style`/`class`
- 测试：`tests/components/kbd.test.tsx` 2/2（keycap `#ffffffff`/边 `#e8e8ebff` `[1,1,1,1]`/圆角 `[6,6,6,6]`/阴影/高 22、文字 `#323236ff` 12pt 500、fontFamily 含 `Tone Sans`；组合键双帽顺序布局、根标签 `⌘ K`；CTRL 行 `+` 分隔符 `#505056ff`、根名称 `Command Shift K`；outline 无背景/边 `#d4d4d8ff`/无阴影；flat 背景 `#09090b0b` 无边框、文字 `#505056ff`；尺寸 18/26 与字号 11/13；主题切换 keycap 背景 `#171719ff`、边 `#262629ff`、文字 `#d4d4d8ff`、flat 文字 `#b4b4baff`、outline 边 `#3f3f44ff`）；组件套件 67/67（22 文件）
- Demo/截图：新增 `gallery/src/demos/kbd.tsx`（⌘K、Ctrl+Shift+P 带分隔符 outline sm、Esc flat、Enter lg）接入 Status & Icons 卡片；`gallery/App.test.tsx` 断言 `demo-kbd-cmd-cap-0`；`gallery/src/shots/kbd.tsx`（组合键行、尺寸行、变体行）→ `docs/screenshots/kbd/{light,dark}.png`（760×180，已视觉复查并从 220 收紧）；gallery 截图重拍（1100×3520，页脚完整）；gallery 测试 3/3
- 文档：`docs-site/src/content/api/kbd.{zh,en}.md`（order 22）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check --strict` 0 违规 31/222；TSV `audit=pass`

### 2026-12-24 · P0-8 组件 #21：`separator`（ToneSeparator）

- 实现 `packages/tone/src/ui/separator.tsx` + `looks/surface.ts` 新增 `ToneSeparatorOrientation`/`ToneSeparatorTone`/`SeparatorLookOptions`/`separatorLook`（`standaloneStyle`：水平 `alignSelf: stretch` 高 thickness、垂直宽 thickness + `height: "100%"` + `alignSelf: stretch`；`lineStyle`：带标签行两侧 `flexGrow:1/flexShrink:1` 细线；`labelStyle`：xs 12pt 500 muted；颜色 subtle/default/strong → `tone-border-subtle`/`tone-border`/`tone-border-strong`，圆角 thickness/2，非正/非有限 thickness 回退 1）；组件 `View` 组合（无基座 Separator，NSH 无 separator 角色）：水平独立线、带 `label` 时根为居中行 gap 10 + 两侧线 + 中央标签、垂直忽略 label；`accessibilityLabel` 时 `accessible` 分组；`style` 在 look 后合并可覆盖高度；`testID` 派生 `-line-start`/`-label`/`-line-end`
- 测试：`tests/components/separator.test.tsx` 2/2（default `#e8e8ebff` 300×1、subtle `#09090b0e`、strong `#d4d4d8ff`、thickness 2 高 2、style height 7 覆盖；带标签：前线在标签前结束、标签在后线前结束、两线宽差 ≤1、标签 `#505056ff` 12pt 500、线色/粗；垂直 64 高×1 宽、加粗 3 宽×64、色 `#d4d4d8ff`、24pt 容器 24 高、垂直 label 不渲染；主题切换 default → `#262629ff`、strong → `#3f3f44ff`、标签 → `#b4b4baff`、垂直 → `#262629ff`）；组件套件 65/65（21 文件）
- Demo/截图：新增 `gallery/src/demos/separator.tsx`（Default/Strong/Vertical 行 + 带标签行）接入 Status & Icons 卡片（不增高底部行）；`gallery/App.test.tsx` 断言 `or continue with 或` 与 `demo-sep-default`；`gallery/src/shots/separator.tsx`（三权重三列 + 标签行 + 垂直分隔行）→ `docs/screenshots/separator/{light,dark}.png`（760×240，已视觉复查并从 260 收紧）；gallery 截图重拍（1100×3520，页脚完整）；gallery 测试 3/3
- 文档：`docs-site/src/content/api/separator.{zh,en}.md`（order 21）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check --strict` 0 违规 30/222；TSV `audit=pass`

### 2026-12-24 · P0-8 组件 #20：`card`（ToneCard）

- 实现 `packages/tone/src/ui/card.tsx` + 扩展 `looks/surface.ts`：`ToneCardVariant`（raised/outline/subtle/ghost）加入 `CardLookOptions` 与 `cardStyle`（ghost 透明/无边框/无阴影，outline/subtle flat 无阴影，raised 保留 shadowCard，连续 `radii.lg` 16、`gapInline+2`、`padding` 默认 `cardP` 20）；`cardLook` 交互态保留既有 hover（边 `tone-border-hover` + `shadowSm` + 160ms）并新增 ghost 交互 hover `tone-bg-hover`，active scale 0.99、focus `shadowCard + focusRing`、disabled 0.45；新增 `cardTitleStyle`（15pt/600/ink）、`cardDescriptionStyle`（13pt/muted）、`cardHeaderStyle`（行/顶部对齐/gap 10）、`cardIconTileStyle`（36pt、`tone-bg-muted`、`radii.md`）、`cardFooterStyle`（wrap 行/gap 8）；组件 `View` 或基座 `Button`（有 `onPress` 时）：36pt 图标块（18pt ink 图标）、`title`/`description`/`actions` 表头、正文、可选分割线（`dividerStyle`）+ `footer`（`footerDivider` 默认 true）；`testID` 派生 `-header/-icon/-title/-description/-divider/-footer`；`style`/`class`
- 测试：`tests/components/card.test.tsx` 3/3（raised `#ffffffff`/边 `#e8e8ebff`/圆角 `[16,16,16,16]`/有阴影、标题 `#09090bff` 15pt 600、描述 `#505056ff` 13pt、图标块 36pt、header/footer/divider；outline 无阴影；subtle `#fafafaff` 无阴影；ghost 无背景无边框；`padding=24` 标题偏移 25pt（1 边框+24）、`footerDivider=false` 隐藏分割线；可按压卡 `id:card-press` 角色 button 名称含内容、两次按压 1/2、ghost 可按压 12；禁用卡 disabled+45%+`ERR_NSH_TEST_DISABLED`；主题切换 raised `#171719ff`/边 `#262629ff`/标题 `#fafafaff`/描述 `#b4b4baff`/subtle `#121213ff`）；组件套件 63/63（20 文件）
- Demo/截图：新增 `gallery/src/demos/card.tsx`（raised Design tokens + outline Pressable card + 计数）接入 `gallery/App.tsx` SurfaceScopeSection，`gallery/App.test.tsx` 按压 `demo-card-press` 断言 `Pressable card presses: 1`；`gallery/src/shots/card.tsx`（raised/outline/subtle/ghost 四卡）→ `docs/screenshots/card/{light,dark}.png`（760×360，已视觉复查并从 400 收紧）；CardDemo 增高底部行，gallery 截图画布 3400→3520（`Screenshots.test.tsx`/`tests/gallery.test.ts` 同步，页脚完整）；gallery 测试 3/3
- 文档：`docs-site/src/content/api/card.{zh,en}.md`（order 20）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check --strict` 0 违规 29/222；TSV `audit=pass`

### 2026-12-24 · P0-8 组件 #19：`badge`（ToneBadge）

- 实现 `packages/tone/src/ui/badge.tsx` + 新 look 家族 `packages/tone/src/looks/badge.ts`（`looks/index.ts` 导出）：`View`/`Text` 组合（bucket B，无基座 Badge）；`badgeLook` 三变体（soft：neutral `tone-bg-muted`、accent `alphaOf(tone-accent-solid,0.12)`、语义色 `alphaOf(tone-<tone>-ink,0.12)` + 1px `tone-*-border` 发丝边；solid：`tone-primary`/`tone-accent-solid`/`tone-<tone>-solid` + `tone-ink-on-*` 反色无边框；outline：透明底 + 同 soft 文字/边框）；七色系；`sm`/`md`/`lg` 18/22/26pt（内边距 6/8/10、字号 11/12/13、圆点 5/6/6、图标 12/14/16）；`pill` 9999 / `rounded` `radii.sm` 6；`dot`、`icon`（ToneIcon 随 ink 着色）、`count` 经 `formatBadgeCount(count, max)`（默认 99 → `99+`）、`children` 优先；文字 600 等宽数字；`accessibilityLabel` 时 `accessible` 分组；`testID` + 圆点 `${testID}-dot`；`style`/`class`
- 测试：`tests/components/badge.test.tsx` 3/3（soft success `#156f571f`/边 `#cde8dbff`/圆角 `[9999×4]`/文字 `#156f57ff` 600 12pt；neutral `#09090b0b`/`#e8e8ebff`/`#323236ff`；AI `#524ec2ff`；solid success `#1a7e64ff` 无边框 + `#ffffffff`；solid warning `#ffc53dff`/`#09090bff`；solid neutral `#09090bff`/`#ffffffff`；outline 无背景/边 `#cde8dbff` `[1,1,1,1]`；高度 18/22/26、字号 11/13；rounded `[6,6,6,6]`；style 覆盖 `[2,2,2,2]`；dot 背景 `#156f57ff` 宽 6、dot-only `label:Offline`；计数 7/`99+`/`4+`；自定义 `v1.3`；主题切换 soft `#1fd8a4ff`/`#1fd8a41f`、solid `#17785eff`、warning 文字 `#0a0a0bff`）；组件套件 60/60（19 文件）
- Demo/截图：新增 `gallery/src/demos/badge.tsx`（Active/Draft/New/Pending/3/Beta/AI/99+）接入 `gallery/App.tsx` Status & Icons 卡片顶部，`gallery/App.test.tsx` 断言徽章节点与 `99+`；`gallery/src/shots/badge.tsx`（soft/solid/outline 三行七色 + 尺寸/形状/指示 + demo）→ `docs/screenshots/badge/{light,dark}.png`（760×360，已视觉复查并从 400 收紧）；gallery 截图重拍（1100×3400，页脚完整）；gallery 测试 3/3
- 文档：`docs-site/src/content/api/badge.{zh,en}.md`（order 19）
- 审计/门禁：look-guard 通过（新增 look 家族全 token）；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check --strict` 0 违规 28/222；TSV `audit=pass`

### 2026-12-24 · P0-8 组件 #18：`progress`（ToneProgress）

- 实现 `packages/tone/src/ui/progress.tsx` 包装 `nsh/base` `Progress`：复用 `looks/meter.ts` `progressLook`（轨道 `tone-bg-muted`、圆角随高、裁剪；填充按 tone：primary `tone-primary`、accent `tone-accent-solid`、success/warning/danger/info/ai `tone-<tone>-solid`，180ms 背景色过渡）；`size` sm/md/lg → 4/6/10pt，`height` 显式覆盖；`max` 刻度换算与 0–100 夹取（非正/非有限 max 回退 100、非有限 value 归 0）；`label`/`valueLabel`/`showValue` 表头（`meterLabelStyle` 左、`meterValueStyle` 右，默认确定进度且有 label 时显示百分比，indeterminate 只显示 label，强制 `showValue` 显示 `…`）；`indeterminate` 透传基座并在 `progressLook` 将 `indicatorClass` 扩展为 `w-1/3 animate-pulse motion-reduce:animate-none`；`accessibilityLabel` 默认 label；根 `testID` + 基座 `${testID}-bar`；`style`/`class`
- 测试：`tests/components/progress.test.tsx` 2/2（`role:progressbar[Import budget]` + 68% 表头/标签 `#505056ff`/数值 `#09090bff`；sm/md/lg/显式高 = 4/6/10/14；max=10 value=3 → 30%；150 夹到 100%；`valueLabel` 12 of 16 MB；`showValue=false` 仅 label；indeterminate 仅 label / 自定义 `…`；+10 更新 78% 并移除 68%；主题切换标签 `#505056ff`→`#b4b4baff`、数值 `#09090bff`→`#fafafaff`）；组件套件 57/57（18 文件）
- Demo/截图：新增 `gallery/src/demos/progress.tsx`（预算 68%、success 42%、indeterminate accent、+10% 触发，保留 `gallery-progress-actions` 与 78% 断言）替换 `gallery/App.tsx` TabsMeterSection 的手写 base Progress（移除 base Progress/progressLook 导入）；`gallery/src/shots/progress.tsx`（demo + 七种色系双列 + sm/md/lg 三尺寸）→ `docs/screenshots/progress/{light,dark}.png`（760×420，已视觉复查并从 560 收紧）；gallery 截图重拍（1100×3400，页脚完整）；gallery 测试 3/3
- 文档：`docs-site/src/content/api/progress.{zh,en}.md`（order 18）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check --strict` 0 违规 27/222；TSV `audit=pass`

### 2026-12-24 · P0-8 组件 #17：`toaster`（ToneToaster）

- 实现 `packages/tone/src/ui/toaster.tsx`（`looks/overlay.ts` 新增 `ToneToastKind`/`toastIconBoxStyle`/`toastKindTint`）：基于 `nsh/base` `ToastManager`/`ToastStack`/`Toast`，模块级 manager/contents/shown/expanded + 50ms tick（展开暂停、removed 回调 onDismiss、空队列停表）；导出 `toast(options)`（id/title/description/kind/icon/duration/action/dismissible/dismissLabel/role/onDismiss）、`updateToast`（原地更新，duration 推入时固定）、`dismissToast(id?)`、`dismissAllToasts`；`ToneToaster` 挂 `Overlay`（`pointerEvents:"box-none"`，安全区 + offset 16，桌面右下 340 / 触摸底部全宽 max 480，支持 8 个 placement）与 `ToastStack`（`Each` 按 id 保留行、Escape 关最新、`onExpandedChange` 暂停、`onCancel`），`ToastItem` 用 `toastLook` 卡片、`toastKindTint` 六类图标（check/circle-x/triangle-alert/info/bell/refresh-cw，loading `animate-spin` 受 `reduceMotion` 保护）、`toastTitle`/`toastText`、`ToneButton` link 操作与 ghost `icon-sm` 关闭、Tailwind 进出场类与指针/触摸滑动方向
- 测试：`tests/components/toaster.test.tsx` 3/3（success 卡片 `#ffffffff`/边 `#e8e8ebff`/圆角 `[16,16,16,16]`/宽 340/图标槽 18、标题 `#09090bff` 600、描述 `#505056ff`、`role:status[...]`；Undo 回调+离开日志；danger `role:alert[...]` + 关闭钮；loading 无关闭钮 + dismiss-all；updateToast 替换标题/描述；主题切换 card `#1d1d20ff`/border `#262629ff`/title `#fafafaff`/text `#b4b4baff`；300ms 自动消失+onDismiss；Escape 关闭常驻 info）；组件套件 55/55（17 文件）
- Demo/截图：新增 `gallery/src/demos/toaster.tsx`（Saved/Undo/Error 按钮 + 挂载 `ToneToaster`）替换 `gallery/App.tsx` OverlaySection 的静态 toast 卡；`gallery/src/shots/toaster.tsx`（模块级 push danger+带 Undo 的 success，再挂 `ToneToaster`）→ `docs/screenshots/toaster/{light,dark}.png`（760×300，截图前悬停展开，已视觉复查）；gallery 截图重拍（1100×3400，页脚完整）；`gallery/App.test.tsx` 增加显示并关闭 toast（用 toast 节点 id 断言，避免与按钮文案冲突）；gallery 测试 3/3
- 文档：`docs-site/src/content/api/toaster.{zh,en}.md`（order 17）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check --strict` 0 违规 26/222；TSV `audit=pass`

### 2026-12-24 · P0-8 组件 #16：`accordion`（ToneAccordion）

- 实现 `packages/tone/src/ui/accordion.tsx` 包装 `nsh/base` `Accordion`/`AccordionItem`/`AccordionHeader`/`AccordionTrigger`/`AccordionPanel`：声明式 `ToneAccordionItem`（id/title/content/hint?/icon?/disabled?）；复用 `looks/disclosure.ts` 的 `disclosureTriggerLook`（36pt 指针/44pt 触摸、8pt 内边距、圆角 6、悬停/按压/焦点环、45% 禁用）、`disclosureLabelStyle`、`disclosureChevronStyle`（展开 180°、200ms 过渡）、`disclosurePanelStyle`；单开/`multiple` 多开、`collapsible`（单开时允许再按收起，默认 true）、`reveal`（默认 true）/`keepMounted`、受控 `value`/`defaultValue`、`onChange`/`onValueChange`、根 `disabled`、`itemStyle`；条目/触发器/箭头/面板标识 `${testID}-{item,trigger,chevron,panel}-${id}`；`AccordionTrigger` 不接收 `hitSlop`（基座自有语义），chevron 旋转通过闭包内 `value().includes(id)` 实时计算
- 测试：`tests/components/accordion.test.tsx` 3/3（单开：tokens 默认开、圆角 `[6,6,6,6]`、高度 ≥36、标题 `#09090bff` 500、点 motion 切换面板与 `expanded`+回调、再按压收起记录空、禁用行 `ERR_NSH_TEST_DISABLED`；多开/不可折叠：两项同时展开、`collapsible=false` 按压保持展开；受控/根禁用/主题：点 Controlled B 更新面板与日志、根禁用 disabled+45%+拒绝按压、标题 `#09090bff`→`#fafafaff`）；组件套件 52/52（16 文件）
- Demo/截图：新增 `gallery/src/demos/accordion.tsx` 替换 `gallery/App.tsx` DisclosureSection 的手写 Accordion（移除 base Accordion 与 disclosure helpers 导入）；`gallery/src/shots/accordion.tsx` → `docs/screenshots/accordion/{light,dark}.png`（760×500，单开+多开，已视觉复查并收紧高度）；gallery 截图重拍（1100×3400，Disclosure 卡片显示新组件、页脚完整），gallery 测试 3/3
- 文档：`docs-site/src/content/api/accordion.{zh,en}.md`（order 16）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check --strict` 0 违规 25/222；TSV `audit=pass`

### 2026-12-24 · P0-8 组件 #15：`tabs`（ToneTabs）

- 实现 `packages/tone/src/ui/tabs.tsx` 包装 `nsh/base` `Tabs`/`Tab`：声明式 `ToneTabItem`（id/label/icon/disabled/content）；`variant` segmented（`tabsListStyle` 凹槽轨道 + `tabsIndicatorStyle` 凸起滑块）与 underline（新增 `looks/tabs.ts` `underlineTabsListStyle(orientation)`；指示器用 `indicatorClass="bottom-0 h-0.5 rounded-full bg-foreground"`，垂直 `right-0 w-0.5`，且 `tabLook({ underline: true })` 不渲染选中滑块底）；受控 `value`/`defaultValue`（默认首个未禁用项）、`onChange`/`onValueChange`、`orientation` 水平/垂直、`tabpanel` 活动内容（`role="tabpanel"`，`${testID}-panel`）、图标/标签随状态着色；`${testID}-tab-${id}`
- 测试：`tests/components/tabs.test.tsx` 3/3（segmented light：轨道 `#f4f4f5ff`/圆角 10/边 `#09090b0e`/高度 26/横向；选中标签 `#09090bff` 600、未选 `#505056ff`、滑块 `#ffffffff`；点 Tokens 切换面板与回调、选中态更新、禁用项按压 `ERR_NSH_TEST_DISABLED`；underline+受控+垂直：下边框 `[0,0,1,0]`、点 Usage 面板/日志/选中色更新、垂直布局 y 递增、点 Second 更新；主题切换 light→dark 轨道/滑块/文字全部重着色）；组件套件 49/49（15 文件）
- Demo/截图：`gallery/src/demos/tabs.tsx` 替换 Tabs · Progress · Slider 区段的手写 Tabs；`gallery/src/shots/tabs.tsx` → `docs/screenshots/tabs/{light,dark}.png`（760×360，segmented + underline，已视觉复查并修复 underline 墨条显示）；gallery 内容增高，截图画布 3300→3400（`Screenshots.test.tsx`/`tests/gallery.test.ts` 同步）并确认页脚完整；`gallery/App.test.tsx` 改用 `id:demo-tabs-tab-tokens` 并验证面板 3/3
- 文档：`docs-site/src/content/api/tabs.{zh,en}.md`（order 15）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check` 0 违规 24/222

### 2026-12-24 · P0-8 组件 #14：`dropdown-menu`（ToneDropdownMenu）

- 实现 `packages/tone/src/ui/dropdown-menu.tsx` 包装 `nsh/base` `Menu`/`MenuItem`/`MenuSeparator`：声明式 `ToneMenuItem`（`type`: item/checkbox/radio/separator/label，`id/label/icon/shortcut/disabled/destructive/checked/keepOpen/onSelect`）；弹层 `menuPopupLook({style})` + 160ms `opacity`+`scale(0.96)`；行 `menuItemLook` + `menuItemGlyph` + `menuItemLabel` + `menuItemNote` + `menuSeparator`/`menuLabelStyle`；勾选/单选 `MenuMark`（`indicatorClass="group"`，`group-checked:opacity-100 group-checked:scale-100` 150ms，check 图标 / 6pt 圆点 accent）；`keepOpen` 走 `closeOnSelect={!keepOpen}`；`onSelect` 菜单级 + 行级回调；`presentation/placement/align/offset/margin/closeOnPressOutside`、`open/defaultOpen`、`onOpenChange/onOpen/onClose/onCancel/onPosition`；`backdropStyle` 补 `tone-scrim`；`${testID}-${item.id}` 行标识与 `-separator-N`。修复声明式子节点在 `keepOpen` 勾选后不刷新：Menu children 改为响应式闭包 `{() => props.items.map(renderItem)}`，实测勾选状态实时更新
- 测试：`tests/components/dropdown-menu.test.tsx` 3/3（light File 菜单：文本/分隔线/触发器 expanded/角色与禁用/危险；行圆角 [6,6,6,6]/高度 30/标签色 `#09090bff`/`#bf2328ff`/`#a1a1aaff`；选 New 关闭并回报 `Picked: new`/`file false select`；选 Delete；Escape 不改已选。View 菜单：sidebar `menuitemcheckbox` checked true→false 保持展开且实时更新、minimap→true、分组标题、radio 选 Date 关闭并回报、重开 checked 切换、Escape；外部点击关闭 File 并回报 `file false pressOutside` + 外部按钮 1 次。主题切换：dark `#fafafaff`/`#ff9592ff`/`#52525bff`）；组件套件 46/46（14 文件）
- Demo/截图：`gallery/src/demos/dropdown-menu.tsx`（Overlays & Menus 区段追加 Actions 触发器、11 行菜单与状态）；`gallery/src/shots/dropdown-menu.tsx` → `docs/screenshots/dropdown-menu/{light,dark}.png`（760×420，已视觉复查）；gallery 1100×3300 页脚仍完整；`gallery/App.test.tsx` 追加 dropdown 勾选/选择交互 3/3
- 文档：`docs-site/src/content/api/dropdown-menu.{zh,en}.md`（order 14）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check` 0 违规 23/222

### 2026-12-24 · P0-8 组件 #13：`tooltip`（ToneTooltip）

- 实现 `packages/tone/src/ui/tooltip.tsx` 包装 `nsh/base` `Tooltip`：外层收缩视图（`alignSelf: "flex-start"`，`wrapperStyle` 可覆盖）把 `tooltip` 属性挂到基座 Tooltip；气泡 `tooltipLook({rich})`（`tone-bg-popover`/`tone-border`/radii.sm 6/1px/shadowMd/横 8 纵 4），`label`（`tooltipText`）+ `shortcut`（`tooltipNote`）或富 `content`；`placement` 默认 top、`align` center、`offset` 6、`margin` 8、`delay` 500、`disabled`、`rich`、受控 `open`/`defaultOpen`、`onOpenChange/onOpen/onClose`；基座宿主 120ms opacity 过渡与 `startingStyle/endingStyle` `opacity:0`；`${testID}-trigger` 包装、`${testID}` 气泡、`${testID}-label`
- 测试：`tests/components/tooltip.test.tsx` 3/3（桌面 linux：悬停 `Copy` 显示 `Copy link`+`⌘C`，气泡 `#ffffffff`/`#e8e8ebff`/圆角 [6,6,6,6]，位于触发器上方；`Delete` `placement=bottom offset=10` 间距 10；`Order` 富内容两行；禁用悬停 250ms 不显示；Tab 聚焦即显并随焦点切换；受控 `toggle-pin` 与应用 `open`、悬停 `pin true/false hover`；light→dark 切换后气泡 `#1d1d20ff`/`#262629ff`/文本 `#fafafaff`）；组件套件 43/43（13 文件）
- Demo/截图：`gallery/src/demos/tooltip.tsx`（Overlays & Menus 区段替换静态 Tooltip 预览：Hover · ⌘K 触发 + Pin tooltip + 状态）；`gallery/src/shots/tooltip.tsx` → `docs/screenshots/tooltip/{light,dark}.png`（760×220，已视觉复查）；gallery 截图 1100×3300 页脚完整、`App.test` 视口高度 3300→3600（headless 字体更高）并追加 tooltip 交互 3/3
- 文档：`docs-site/src/content/api/tooltip.{zh,en}.md`（order 13）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check` 0 违规 22/222

### 2026-12-24 · P0-8 组件 #12：`popover`（TonePopover）

- 实现 `packages/tone/src/ui/popover.tsx` 包装 `nsh/base` `Popover`：卡片 `popoverLook`（`tone-bg-popover`/`tone-border`/`radii.md` 10/`shadowPopover`/padding 14·16/`compact` 12+4/`width`）、新增 `looks/overlay.ts` `popoverTitleStyle`（`text.sm` 600）与 `popoverDescriptionStyle`（`text.xs` muted）；可选 header（title/description）+ `showClose` ghost `icon-xs` 关闭钮 + `footer` 右对齐行；`placement/align/offset/margin`、受控 `open`/`defaultOpen`、`closeOnEscape/closeOnPressOutside`、`onOpen/onClose/onCancel/onOpenChange/onPosition`；弹出层 160ms `opacity`+`scale(0.96)`（起始/结束样式）；`${testID}-title/-description/-close/-footer`
- 测试：`tests/components/popover.test.tsx` 3/3（light：初始不渲染，点击触发后卡片 token/圆角/位于触发器下方且在视口内，trigger expanded true，Done 关闭后 expanded false 并记录 done；桌面 `platform:linux`：Escape→`basic false cancel`+onCancel 计数，外部点击→`plain false pressOutside` 且外部按钮收到 1 次按压，关闭钮→`close false cancel`，`placement=right align=start offset=12 width=200` 落到触发器右侧 12pt 且 `Position: right`，Escape 关闭；light→dark 切换后重新打开卡片 `#1d1d20ff`/`#262629ff`/标题 `#fafafaff`）；组件套件 40/40（12 文件）
- Demo/截图：`gallery/src/demos/popover.tsx`（Overlays & Menus 区段追加 Dimensions 触发器+状态）；`gallery/src/shots/popover.tsx` → `docs/screenshots/popover/{light,dark}.png`（760×420，已视觉复查）；gallery 内容增高，截图画布 3200→3300（`Screenshots.test.tsx`/`tests/gallery.test.ts` 同步），复跑 gallery light/dark 并确认页脚完整；`gallery/App.test.tsx` 追加 popover 开/关交互 3/3
- 文档：`docs-site/src/content/api/popover.{zh,en}.md`（order 12）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check` 0 违规 21/222

### 2026-12-24 · P0-8 组件 #11：`sheet`（ToneSheet）

- 实现 `packages/tone/src/ui/sheet.tsx` 包装 `nsh/base` `Sheet`：面板 `sheetPanelStyle`（`tone-bg-popover`/`tone-border`/`radius-lg` 内侧圆角/`shadowPopover`/padding 16/gap 12），左右面板默认 360（`width` 可调，`min(width, max(240, windowWidth−48))` + `maxWidth: 90%`）；`tone-scrim` 遮罩；底部默认 grabber（新增 `looks/overlay.ts` `sheetGrabberStyle` 36×5 药丸 + `sheetGrabberHitStyle` 触控区，基座 `grabber` 提供 adjustable 语义，`grabberLabel` 默认 `Sheet handle`）；标题/描述（`dialogTitleStyle`/`dialogTextStyle`）+ ghost `icon-sm` 关闭按钮；`footer` 走基座固定页脚（右对齐 gap 8）；受控 `open`/`defaultOpen`、side bottom/top/left/right、Escape/返回/遮罩/下滑取消、`detents/detent/defaultDetent/onDetentChange`、`autoFocus`、`onOpenChange` 透传；`${testID}-content/-title/-description/-close/-footer`
- 测试：`tests/components/sheet.test.tsx` 3/3（light defaultOpen：role dialog/标题/正文/页脚/Close/抓取条 adjustable、内容 x=17 宽 866 贴底、关闭回报 `default false cancel`；受控：底部 Escape→onCancel+reason cancel、页脚 Cancel/Apply、右侧宽 320（内容 x=597 宽 286）无抓取条、Done、`closeOnEscape=false` 拒绝 Escape 仍计 onCancel 并由关闭钮关闭、detents 抓取条按压切到 `large`；dark 标题 #fafafaff、切回 light 打开底部标题 #09090bff）；组件套件 37/37（11 文件）
- Demo/截图：`gallery/src/demos/sheet.tsx`（Overlays & Menus 区段追加 Filters 底部面板 + Details 右侧面板触发与状态）；`gallery/src/shots/sheet.tsx` → `docs/screenshots/sheet/{light,dark}.png`（760×560，已视觉复查）；gallery 复跑 1100×3200 页脚仍完整；`gallery/App.test.tsx` 追加 sheet 打开/应用/关闭交互 3/3
- 文档：`docs-site/src/content/api/sheet.{zh,en}.md`（order 11）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check` 0 违规 20/222

### 2026-12-24 · P0-8 组件 #10：`dialog`（ToneDialog）

- 实现 `packages/tone/src/ui/dialog.tsx` 包装 `nsh/base` `Dialog`：`dialogCard` 卡片（`tone-bg-popover`/`tone-border`/`radius-lg` 16/`tone-card-p`/`gapField`/`shadowLg`，宽 sm/md/lg 360/440/560，`maxWidth: 100%`）、弹出层 `margin: auto` 居中 + `maxWidth: 90%`、`tone-scrim` 遮罩、标题/描述（`dialogTitleStyle`/`dialogTextStyle`）+ `ToneButton` ghost `icon-sm` 关闭按钮（`x`，`Close`）、`children`/`footer`（右对齐 gap 8）、受控 `open` 与 `defaultOpen` 内部状态、`onOpen`/`onClose`/`onCancel`/`onOpenChange` 透传、`role` dialog/alertdialog、`closeOnEscape/BackdropPress/Swipe`、`autoFocus`、`animation`（默认 fade）、`presentation`、`${testID}-card/-title/-description/-close/-footer`。修复卡片样式在函数体提前求值导致主题切换/首帧后不重着色：改为 JSX 内 `card()` 求值（web 暗色截图验证 #1d1d20）
- 测试：`tests/components/dialog.test.tsx` 4/4（light defaultOpen 卡片 token/宽 440/关闭回报；受控 Cancel、Escape onCancel+reason cancel、alertdialog 描述/无关闭钮/宽 360/遮罩边缘 backdropPress、Delete、wide 560 + closeOnEscape=false 拒绝 Escape 仍计 onCancel、Close 关闭；dark token；light→toggle dark→重新打开验证卡片重着色）；组件套件 34/34（10 文件）
- Demo/截图：`gallery/src/demos/dialog.tsx`（预览卡 + Edit profile/Delete note 触发，受控编辑对话框含 ToneInput 与页脚、alertdialog 确认框）替换 Overlays & Menus 静态预览；`gallery/src/shots/dialog.tsx` → `docs/screenshots/dialog/{light,dark}.png`（760×560，已视觉复查）；gallery 复跑 light/dark 1100×3200；`gallery/App.test.tsx` 新增对话框打开/取消/删除交互 3/3
- 文档：`docs-site/src/content/api/dialog.{zh,en}.md`（order 10）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check` 0 违规 19/222

### 2026-12-24 · P0-8 组件 #9：`combobox`（ToneCombobox）

- 实现 `packages/tone/src/ui/combobox.tsx` 包装 `nsh/base` `Combobox`：凹槽组合框（`tone-bg-input`/`tone-border-control`/`inputTrough`/radius 10/高度 32-36-42）、可编辑输入过滤 + `keywords`、多选 chips（`tone-accent-soft`、`maxVisibleTags` 折叠 `+N`）、清除按钮 + 旋转 chevron 触发器按钮、`renderItem`（描述/图标/选中 check）与 `renderGroup`、`listboxPopupLook` + 幕布、label/description/error(alert)/required/invalid/disabled、受控/非受控 value/query/open、`shouldFilter`/`onSearch`/`loading` 远程搜索、`onConfirm`、prefix/suffix/footer、`${testID}-input/-toggle`。修复 `normalizeValue("")` 误把空串当已选项导致清除按钮常驻的问题（空串规范化为 `[]`）；entry 使用 `clearable`/`shouldFilter` 命名
- 测试：`tests/components/combobox.test.tsx` 3/3（light 文本/chips/a11y combobox value 与 expanded/alert/禁用/Clear 计数/根视图 token 与高度 36、32、42；交互：输入 `vu` 过滤选 Vue、清除恢复占位符、非受控选 Gamma、多选切换保持展开且 `+1`、禁用项、`app.back()` 关 sheet 后 Clear 清空、分组过滤 `car` 选 Carrot、远程搜索保留全部项并回报 query、禁用按压 ERR_NSH_TEST_DISABLED；dark token/标签色）；组件套件 30/30（9 文件）
- Demo/截图：`gallery/src/demos/combobox.tsx` 追加到 Fields 卡片（Input + Select + Combobox）；`gallery/src/shots/combobox.tsx` → `docs/screenshots/combobox/{light,dark}.png`（760×400，已视觉复查）；gallery 内容增高，截图画布 1100×3000→1100×3200（`Screenshots.test.tsx`/`tests/gallery.test.ts` 同步），重新生成 gallery light/dark 并复查页脚完整
- 文档：`docs-site/src/content/api/combobox.{zh,en}.md`（order 9）
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；`progress.mjs --check` 0 违规 18/222

### 2026-12-24 · P0-8 组件 #8：`select`（ToneSelect）

- 实现 `packages/tone/src/ui/select.tsx` 包装 `nsh/base` `Select`：自定义触发器（`pickerLook` 凹槽面 + 选中 label/placeholder + 前置图标 + 旋转 chevron + `cleanable` 清除按钮绝对定位）、`listboxPopupLook` 弹层 + `listboxSearchStyle` 搜索框 + `renderItem`（label/description/icon/选中 check）+ `renderGroup`（分组标题）+ `itemClass`（focus/selected/disabled token 类）；label/description/error（alert 行）/required/invalid/disabled；受控/非受控 value（内部 signal）；size sm/md/lg 32/36/42；`open`/`onOpenChange`、`presentation/placement/align/offset/margin`；`searchTestID`、`${testID}-trigger/-label/-search`
- 测试：`tests/components/select.test.tsx` 3/3（light 文本/触发器 token/高度/a11y combobox 角色与 value/expanded/alert/Clear/Locked；交互：打开 Plan 选 Basic、非受控选 Beta、搜索输入 `car` 过滤选 Carrot、Clear 清空为 null 恢复占位符、禁用按压 ERR_NSH_TEST_DISABLED；dark 触发器底/边/标签色）；`tests/components` 共 27/27
- Demo/截图：`gallery/src/demos/select.tsx` 追加到 Fields 卡片（InputDemo + SelectDemo）；`gallery/src/shots/select.tsx` → `docs/screenshots/select/{light,dark}.png`（760×560，已视觉复查）；gallery 视口 1100×3000 完整显示，App.test 2/2
- 文档：`docs-site/src/content/api/select.{zh,en}.md`
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；gallery.test 校验 18 张 PNG（含 select）

### 2026-12-24 · P0-8 组件 #7：`slider`（ToneSlider）

- 新增 `looks/meter.ts` `sliderLook`：trackStyle（28pt 指针/44pt 触摸触控区）、indicatorStyle（6pt rail、`tone-switch-track`、inputTrough；去掉 overflow hidden 修复拨钮被裁切）、rangeStyle（accent/primary/danger-solid、110ms 过渡）、thumbStyle（18pt、`tone-neutral-0`、1pt、shadow-xs、230ms）、thumbClass（`border-tone-border-control hover:border-tone-border-hover focus-visible:border-tone-control-accent data-dragging:scale-[1.15]`）、disabled/focus
- 实现 `packages/tone/src/ui/slider.tsx`：包装 `nsh/base` Slider；受控/非受控（内部 signal 同步显示与数值，修复非受控显示不更新）；单值/区间 `[number, number]`；`onChange/onValueChange/onChangeEnd/onValueCommitted`；label/description/error/invalid/disabled；`showValue`/`formatValue`/`marks`（绝对百分比刻度）；区间 `startAccessibilityLabel`/`accessibilityLabel` 默认 `${label} min/max`；垂直方向 `length` 支持
- 测试：`tests/components/slider.test.tsx` 3/3（light 文本/数值/marks/error/禁用/预览 token/垂直高度；读屏树 `adjustable` 值 40/min20/max70/Locked disabled/alert Out of range；拖拽单一 40→60、非受控 50→29、区间 max 70→80、禁用按压 ERR_NSH_TEST_DISABLED 且值不变；dark 切换）；`tests/components` 共 24/24
- Demo/截图：`gallery/src/demos/slider.tsx` 追加到 Tabs · Progress · Slider 卡片（标题更新，10 卡布局保持）；`gallery/src/shots/slider.tsx` → `docs/screenshots/slider/{light,dark}.png`（760×620，修复拨钮裁切后已视觉复查）；gallery 视口 1100×2700，App.test 2/2
- 文档：`docs-site/src/content/api/slider.{zh,en}.md`
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；gallery.test 校验 16 张 PNG（含 slider）

### 2026-12-24 · P0-8 组件 #6：`switch`（ToneSwitch）

- look 扩展：`looks/choice.ts` `switchLook` 支持 `size`（sm 34×18/thumb14/travel16、md 40×22/18/18、lg 48×26/22/22）与 `tone`（accent 用 `tone-control-accent` + `tone-switch-thumb-checked`；primary 用 `tone-primary` + `tone-ink-on-primary`）；轨道/拨钮平移与过渡 token 化
- 实现 `packages/tone/src/ui/switch.tsx` 包装 `nsh/base` `Switch`：`checked/defaultChecked` 受控/非受控、`onChange({checked})` + `onCheckedChange`；label/description/children（整行可按压，触摸标签行 minHeight 44，独立开关 hitSlop 补 44）；`labelPosition="start"` 用 `row-reverse`；`tone`、`size`、`disabled`、`invalid`、`required`；a11y label 默认 label、description→accessibilityDescription
- 测试：`tests/components/switch.test.tsx` 3/3（light 尺寸/圆角/轨道与拨钮 token/label 颜色、cobalt 强调色切换区分 accent vs primary；受控+非受控切换与禁用拒绝；dark 切换）；`tests/components` 共 21/21
- Demo/截图：`gallery/src/demos/switch.tsx` 接入 Selection 区段（替换原 base Switch 行）；`gallery/src/shots/switch.tsx` → `docs/screenshots/switch/{light,dark}.png`（760×480）；gallery 截图 1100×2550 完整显示，App.test 改按 `demo-switch-notifications` 并 2/2
- 文档：`docs-site/src/content/api/switch.{zh,en}.md`
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；gallery.test 校验 14 张 PNG（含 switch）
- 未做（backlog）：Tone Web 的拨钮按压水滴放大与拖拽切换交互（当前基座按压 + 弹簧行程）

### 2026-12-24 · P0-8 组件 #5：`radio-group`（ToneRadio / ToneRadioGroup）

- 实现 `packages/tone/src/ui/radio-group.tsx`：
  - `ToneRadio` 包装 `nsh/base` `Radio`（children 自绘圆环+圆点+标签列）：`radioLook` 环 14/16/20、accent-solid 选边、invalid danger、`radioDotStyle` 5/6/8、按压/禁用/焦点环；label/description/meta/icon；受控/非受控；独立触摸 `hitSlop` 14（无标签非卡片）；testID 派生 `-indicator`/`-dot`
  - `ToneRadioGroup` 包装 `RadioGroup`（`axis` 随 orientation、`accessibilityLabel`、invalid）：`value/defaultValue` + `onChange/onValueChange`；options 数组（label/description/meta/icon/disabled/testID）；label/description/error（alert 行）/required；`variant=list|cards`（卡片 accent 边 + accent-soft 底）与 vertical/horizontal 布局；触摸行 minHeight 44
- 测试：`tests/components/radio-group.test.tsx` 3/3（light 色值/尺寸/a11y/卡片 token、受控/非受控/卡片/独立单选交互与禁用拒绝、dark）；`tests/components` 共 18/18
- Demo/截图：`gallery/src/demos/radio-group.tsx` 独立 Radio 区段（Gallery 改为 10 卡成对：Buttons/Fields、Textarea/Radio、Selection/Tabs、Disclosure/Overlays、Surfaces/Status）；`gallery/src/shots/radio-group.tsx` → `docs/screenshots/radio-group/{light,dark}.png`（760×620）；gallery 截图视口 1100×2400、App.test 2600，已视觉复查完整显示
- 文档：`docs-site/src/content/api/radio-group.zh.md` + `.en.md`
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；gallery.test 现校验 gallery + button/input/textarea/checkbox/radio-group 共 12 张 PNG

### 2026-12-24 · P0-8 组件 #4：`checkbox`（ToneCheckbox）

- look 升级：`looks/choice.ts` 的 `checkboxLook`/`radioLook` 改用 `tone-accent-solid`/`tone-ink-on-accent`（invalid 用 danger-solid/ink-on-danger）、`sm/md/lg` 盒子 14/16/20、选中用 `bevel-solid`、按压 scale 0.97、`checkboxMarkStyle` 随 invalid/size；为 radio-group 复用
- 实现 `packages/tone/src/ui/checkbox.tsx`：`checked: boolean | "indeterminate"` 受控 + `defaultChecked` 非受控 signal；`onChange({checked})` + `onCheckedChange`；label/description/children；`size`、`invalid`、`required`、`disabled`；check 使用 `ToneIcon name="check"`（stroke 2.4），indeterminate 横线 View；根行 row gap 10、触摸 minHeight 44、独立盒子触摸 hitSlop 14；`accessibilityLabel` 默认 `label`、`description` 写 `accessibilityDescription`、invalid/disabled 语义由基座上报
- 测试：`tests/components/checkbox.test.tsx` 3/3（light 色值/尺寸/a11y/预览 token、受控+混合+非受控按压切换+禁用拒绝、dark 切换）；`tests/components` 共 15/15
- Demo/截图：`gallery/src/demos/checkbox.tsx` 接入 Selection 区段（替换原内联 checkbox 示例）；`gallery/src/shots/checkbox.tsx` → `docs/screenshots/checkbox/{light,dark}.png`（760×420）；gallery 截图 1100×2100 完整显示 9 卡 + Status + footer（已视觉复查）；App.test 因 “Email” 文本重复改选 `Password`
- 文档：`docs-site/src/content/api/checkbox.zh.md` + `.en.md`
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；gallery.test 校验 6 组件/画廊共 10 张 PNG（text/checkbox 已纳入）

### 2026-12-24 · P0-8 组件 #3：`textarea`（ToneTextarea）

- 实现 `packages/tone/src/ui/textarea.tsx`：`nsh/base` `Input` multiline + `inputLook({ multiline:true, minHeight, verticalPad, startPad/endPad })`；受控/非受控、label/description/error（alert 行）、showCount（`${len} / ${max}`，90% warning / 达上限 danger+500）、autoResize（`onContentSizeChange` → height clamp `[minHeight,maxHeight]`，KEEP `maxHeight`；关闭则固定）、`TONE_TEXTAREA_MIN_HEIGHTS` 68/84/108pt、ghost/default、disabled/readonly、IME 组合守卫、a11y 透传
- `looks/field.ts`：`InputLookOptions` 增 `verticalPad`、`minHeight`；multiline 使用 `paddingTop/Bottom` 与覆盖后的 minHeight
- 测试：`tests/components/textarea.test.tsx` 4/4（含实测 auto-grow 60→160 夹止、计数三色、IME 组合流）；`tests/components` 共 12/12
- Demo/截图：`gallery/src/demos/textarea.tsx` 新 Textarea 区段；`gallery/src/shots/textarea.tsx` → `docs/screenshots/textarea/{light,dark}.png`（760×520）；gallery 卡片增为 9 个并把 Status 卡加宽 1040、截图视口调为 1100×2100、InputDemo 尺寸列 flex 修溢出；App.test 视口 2100 仍 2/2
- 文档：`docs-site/src/content/api/textarea.zh.md` + `.en.md`
- 审计/门禁：look-guard 通过；`node scripts/run-tests.ts` ALL PASS 15/15；gallery.test 校验 gallery/button/input/textarea 共 8 张 PNG 尺寸与明暗差异

### 2026-12-24 · P0-8 组件 #2：`input`（ToneInput）

- 实现 `packages/tone/src/ui/input.tsx`：包装 `nsh/base` `Input`；`inputLook` 扩展 `surface: default|ghost`、`startPad/endPad`、`InputLookOptions`；受控/非受控 signal、label/description/error（role=alert + circle-alert + danger-ink）、required 星号、leading/trailing 图标与装饰、clear（调用 onClear 否则 onChange("")；非受控自行清空）、togglePassword（Show/Hide password，eye 图标；masked 单独可用）、disabled/readonly、透传键盘/自动填充/长度/只读/autoFocus 等 base props、accessibilityLabel/Hint/Description/invalid state、IME `onCompositionChange` 跟踪 + `onSubmit` 组合期间守卫
- 测试：`tests/components/input.test.tsx` 4/4（含 `app.compose` 组合流 true:teng → false: → submit 1）；既有 button 4/4；`tests/components` 共 8/8
- Demo/截图：`gallery/src/demos/input.tsx` 接入 Fields 区段（替换原 base Input 示例）；`gallery/src/shots/input.tsx` → `docs/screenshots/input/{light,dark}.png`（760×620，33KB，已视觉复查）；screenshot 脚本 6 张全出；gallery 测试更新选择器后 2/2
- 文档：`docs-site/src/content/api/input.zh.md` + `input.en.md`
- 审计：look-guard 扫描 `src/ui/input.tsx` 无色字面量（audit=pass）；`node scripts/run-tests.ts` ALL PASS 15/15
- 备注：headless `app.type` 对 disabled Input 仍写入文本（驱动行为），改测 `enabled()`/a11y disabled + 值不变；`app.compose` 的 `submit` 会先结束组合，IME 守卫按真实组合流（compose 非空→空→submit）验证

### 2026-12-24 · P0-8 组件 #1：`button`（ToneButton）

- `packages/tone/src/ui/button.tsx`：`ToneButton` 包装 `nsh/base` `Button` + `buttonLook/buttonLabel/buttonGlyph`；默认 primary/md；`loading`/`busy` 同义（旋转指示器、`aria-busy`、拒绝按压、不变暗）、`disabled` 45%、`selected`、`icon/trailingIcon`（ToneIcon）、`fullWidth`、`accessibilityLabel` 默认 `label`；实时 prop 用 `Live` + `read()`，样式表达式放在 JSX 保持主题响应
- 测试：`tests/components` NSH 应用（`entries/button.tsx` 夹具 + `button.test.tsx` 4/4）：light 全部变体色值、触摸 32/36/42 与桌面 28/32/38 尺寸、图标按钮正方形、按压计数、disabled/loading/busy 拒绝按压、a11y（button 角色/label/busy/disabled/selected）、明暗切换 token 跟随
- Demo/截图：`gallery/src/demos/button.tsx` 接入 gallery Buttons 区段；`gallery/src/shots/button.tsx` → `docs/screenshots/button/{light,dark}.png`（760×480，web 目标，28KB/28KB，已视觉复查）；`scripts/screenshot.ts` 4 张截图全出
- 文档：`docs-site/src/content/api/button.zh.md` + `button.en.md`
- 审计：look-guard 扫描 `src/ui/button.tsx` 无颜色字面量（audit=pass）；`node scripts/run-tests.ts` → ALL PASS 15/15（新增 tests/components）；node tests 6 文件（gallery.test 含 button PNG 校验）
- 模式沉淀：D-023（后续 25 个组件按同构流程：ui + tests/components 夹具 + demo + shot fixture + zh/en 文档）

### 2026-12-24 · W-09（P0-7）gallery + NSH 测试 harness + 截图脚本

- `gallery/`：nsh.json（theme/tailwind/path dep `nsh-tone` + lock）、App.tsx（两栏 8 区段覆盖全部 look 家族 + 主题工具条 + ToneThemeScope demo + 引入 MiSans 展示中文）、App.test.tsx 2/2、README、`.shots/Screenshots.test.tsx`
- `scripts/run-tests.ts`：node tests 6 文件 + 6 个 NSH 应用 `nsh check`/`nsh test`；本轮输出 `ALL PASS 13/13`；`tests/README.md` 记录实测注意事项
- `scripts/screenshot.ts`：真实目标截图（macOS 主机默认 macos，其余 web）；本轮 Linux 主机 `--target web` 出 `docs/screenshots/gallery/light.png`（191KB）/ `dark.png`（195KB），1100×1500，视觉复查无裁切
- 发现：`nsh test --target linux` 在本无显示环境出暗/空白图（不采用）；截图需真实目标（headless 不绘制）；gallery-ready 哨兵需独立 Text 才能用精确 `text:` waitFor；顶层读取 controller config 非响应式，工具条改为 getter 读取
- 未决：macOS 宿主截图待后续 macOS 节点（不伪造）；COMPONENT 组件 demo 随 P0-8 接入 `gallery/src/demos/`

### 2026-12-24 · W-08（P0-9）fork 补效果初版

- `vendor/nsh` 分支 `nsh-tone` 提交 `5b5c995`（基于 `855df3a`）：`cornerExponent` style key（clamp 0.5–4，`OptNumber` + `Number` 应用路径）、`Styled::corner_exponent`、web encode 追加第 5 个角值、`nsh.js` `placeCorners` 用 `superellipse(K)`；core 单测 `corner_exponent_parses_clamps_and_applies`
- 验证：`cargo test -p nsh-core --lib corner_exponent` 通过；`cargo test -p nsh-core --lib style::` 93/93；`cargo check -p nsh-platform-web --lib` 通过；`node --check .../nsh.js` 通过
- 记录：`docs/spikes/fork-effects.md`（补丁位置、web/native 语义边界、backlog 表：native 精确指数、nshm 资产导入、公开 Listbox、GPUI/Windows 渐变文字、无 backdrop 渐进模糊）
- 备注：仓库测试用系统 `nsh 0.11.0`，类型无 `cornerExponent`，looks 暂未写入；换 fork CLI 后给圆角接 1.75 / 胶囊 1.06（假设表）
- 下一大项：W-09 gallery + 测试 harness + 截图脚本（随后 P0 26 原子组件）

### 2026-12-24 · W-07（P0-5）字体包与 feature 组织

- 发现 NSH TSX nshm 资源缺口：绑定器拒绝 app 目录外资源导入（D-020/假设），改用 WOFF2 base64 嵌入 + `registerFont(Uint8Array)` 注册（`Uint8Array.fromBase64` 实测 17ms/12MB，QuickJS 注册 ~0.4s）
- 资源：Latin 7 文件（Instrument Sans 变量+斜体、Inter Variable 子集+斜体、IBM Plex Mono 400/500/600，~420KB）；CJK MiSans VF 11.9MB、HarmonyOS Sans SC ×4 17.6MB、OPPO Sans 4.0 13.6MB（fontTools 无损转 WOFF2）；licenses/ 7 文件（OFL/MiSans txt+pdf/HarmonyOS/OPPO）；manifest.json 记录来源+SHA-256
- 管线：`scripts/build-fonts.ts` → `packages/tone/src/generated/fonts/{latin,cjk-misans,cjk-harmony,cjk-oppo}.ts`；`--check` 解码回验 hash；原文件在 `theme/fonts/source/`（gitignore）不重复提交
- Feature：`nsh.json` exports 增 `nsh-tone/fonts{,/latin,/misans,/harmony,/oppo,/system}`；主入口默认只带 Latin；CJK 按子路径导入互不牵连（`SystemOnly` 入口 bundle 29KB 确认）
- 验证：`tests/fonts-check` `nsh check` ✅、`nsh test` 2/2（4 feature 全部注册 ready、`spanStyle` 家族栈、600 字重、布局、系统-only）；`node --test tests/fonts.test.ts` 4/4；既存 runtime/looks/icons 测试通过
- 代价/未决：全 CJK 导入 +58MB bundle、注册 ~1s；fork 若支持 nshm 资产导入可改回文件导入（W-08/P1）；真机字体渲染截图待后续

### 2026-12-24 · W-06（P0-4）图标管线

- 拉取 `lucide-static@1.61.0` 41 个 SVG 到 `theme/icons/lucide/`（附 ISC LICENSE），`theme/icons/native-icon-map.json` 存 Tone 42 native key 映射（含 SF/Material 名）
- `scripts/build-icons.ts` → `packages/tone/src/generated/{lucide-icons,icon-map}.ts`；`--check` 通过
- `packages/tone/src/icons.tsx`：`ToneIcon`（Canvas + Path2D，stroke 1.5、tint 默认 `tone-ink` 响应式、`absoluteStrokeWidth`、`toneIconSvgDataUri`、`toneIconNameFor`）+ 24 个具名 `ToneIcon*`（共 25 导出）；尺寸 12/14/16/20/24
- 验证：`tests/icons-check` `nsh check` ✅、`nsh test` 3/3 ✅（布局尺寸、41 图标渲染、24 具名、主题切换、dark）；`node --test tests/icons.test.ts` 5/5；runtime/looks 测试仍绿
- 未做：Tone 的 24 个图标微交互动画（active/hovered）——P0 静态 + 主题响应，P1 可补 Canvas 动画

### 2026-12-24 · W-05 look 基础设施与 10 个 look 家族

- 新增 `packages/tone/src/looks/`：`common.ts`（`useLookAxis`/`read`/`focusRing`/`inputFocusRing`/`hitSlopFor`/`pressTransition`）+ `button/field/listbox/menu/overlay/surface/choice/tabs/meter/disclosure/index`
- 全部颜色取自 `token("tone-*")`/finishes/motion；响应式 getter；支持 `ToneThemeScope` 五轴与 reduced/instant 动效
- 守卫：`tests/look-guard.test.ts` 3/3（色字面量/默认调色板/任意色类/拼接/命名色；注释豁免；10 家族存在；扫描含未来 `src/ui`）
- 验证：`tests/looks-check`（path 依赖 `../../packages/tone`）`nsh check` ✅、`nsh test` 3/3（真实 `nsh/base` 组件 + viewStyle/spanStyle 断言 light/dark + 交互）；`tests/runtime-check` 4/4 仍绿；`node --test` 16/16
- 注意：NSH `viewStyle` 仅暴露 backgroundColor/opacity/cornerRadii/borderWidths/borderColors；空 View 无尺寸时返回 null（玻璃/backdrop 测试视图需给尺寸）；`spanStyle` 对重复文本用 `text:X >> nth=0`
- 未覆盖：hover/focus 截图与真机截图待 W-09 截图脚本；`src/ui/` 组件封装归 P0-8

### 2026-12-24 · W-04（P0-3）主题运行时与 ThemeController

- 建立 `packages/tone` TSX nshm（`nsh.json` 导出 `nsh-tone` → `src/index.tsx`）：`color.ts`、`theme.ts`、`finishes.ts`、`motion.ts`、`runtime.tsx` + 生成数据 `src/generated/{base-theme,theme-presets,finishes-data,motion-data}.ts`
- `scripts/build-theme.ts` 增出 4 个运行期数据文件（nshm 自包含，不引包外文件）；仍 362/362 token 归类、52/52 对比度
- API：`ToneThemeController.{set,reset,derive,apply,setCanvas,setAccent,setDensity,setFontSize,setRadius,setFontWeight,setMotion}`、`composeToneTheme`、`ToneThemeScope`、`ToneApp`、`useToneScope/useToneMetrics/useToneMotion`、`toneFinishes/toneFocusShadow/toneGlassStyle`、`resolveTransition`
- 验证：`tests/runtime-check`（`nsh add --path ../../packages/tone`）`nsh check` ✅、`nsh test` 4/4 ✅；`node --test tests/color.test.ts` 6/6；`tests/theme.test.ts` 7/7
- 备注：一次 NSH 测试因窗口高 900 裁剪了下半部分 scope 探针文本，改为 2400 高后确认嵌套 scope 生效（非运行时问题）
- 假设：6 强调 = Tone 前 6 个精选 preset（obsidian/terracotta/cobalt/forest/indigo/crimson）；其余预设后置 P1
- 未决：P-002 局部深浅色（当前全局，D-009 默认）；P-001 库名占位 `nsh-tone`

### 2026-12-24 · W-03（P0-2）theme 生成管线

- 迁入 `theme/schema/`（7 个 schema 文件原样 + `semantic.ts` + `tone-token-names.json` + `LICENSE-tone`）
- `scripts/build-theme.ts` 生成 `tone.theme.json`（181 色 × light/dark、146 数字、4 字体）、`tailwind.json`（10 个 scale）、`contrast-report.{json,md}`
- 命名（D-016）：NSH 内置名保留并引用 `var(--tone-*)`；Tone 原始 token 一律 `tone-*`；字体归 `font-*`；`radius*` 步进
- 验证：`node --test tests/theme.test.ts` 7/7；`node scripts/build-theme.ts --check` up to date；`tests/theme-check` `nsh check` ✅、`nsh test` 2/2 ✅（含 dark 与 token() 解析）
- 对比度：Tone `validate.ts` 4 canvas 通过 + 52 条默认画布 WCAG/APCA 全过
- 未决：token 前缀方案（`tone-*`）属默认选择，用户可改（只动生成器映射）；`finishes.ts` 承接 32 个阴影/玻璃渐变 token（W-04）

### 2026-12-24 · W-02（P0-1）fork NSH + 缺口验证 spike

- fork：`vendor/nsh` = `longbridge/nsh@855df3a`（浅克隆，本地分支 `nsh-tone`）；`.gitmodules` 记录来源；父仓以 gitlink 固定
- 结论（D-015，详见 `docs/spikes/gaps.md`）：
  - 已覆盖：IME `onCompositionChange({composing,text})`；渐变文字 `bg-clip-text`；渐进模糊多层 `backdropFilter`+`maskImage`；`setTheme`+`token()` 实测响应式（`docs/spikes/app` `nsh check` ✅、`nsh test` 2/2 ✅）
  - 库内：`ToneThemeScope` 用 TSX `context()`；`Presence` 用 `createMotion`；`ProgressRing` 用 `<Canvas>`；模态走 `Dialog`/现有浮层焦点作用域
  - fork 候选（W-08）：精确 superellipse 指数（1.75/1.06/预设）、按需公开 `Listbox`
- 未实测：真实 IME 事件流、真机渲染截图（已写入 gaps.md 风险区）

### 2026-12-24 · 建立协议与驾驶舱（未开始 P0）

- 产出：`CLAUDE.md`、`PLAN.md`、`STATUS.md`、`docs/decisions.md`、`docs/registry/components.tsv`（204 行）、`docs/registry/workstreams.tsv`（18 行）、`scripts/progress.mjs`、`docs/tonenote-to-nsh-analysis.md`
- 从 Tone `apps/web/src/components/docs/catalog-index.ts` 抽取 204 条目（116 component + 88 pattern），已核对与 `modules/ui` 文件名一一对应
- 校验：`node scripts/progress.mjs` 显示 0%；`--check` PASS
- 说明：用户明确要求 **P0 先不要开始**

## NEEDS INPUT

- **P-001 精确库名 / 包名 / 仓库名**：P0-1 前原计划确认；当前不阻塞（用占位 `nsh-tone` / `packages/tone/` 推进，改名时统一替换）。请随时拍板。

## 假设记录（Assumptions）

| 日期 | 假设 | 依据 | 何时验证 |
|---|---|---|---|
| 2026-12-24 | 精确库名/包名待定，暂以项目目录 `nsh-tonenote` 指代（`nsh-tone` 为占位示意名） | D-005 选 NSH 生态命名，未定具体名 | P0-1 前请用户确认 |
| 2026-12-24 | 局部主题作用域默认覆盖密度/字号/圆角/动效模式；深浅色暂按全局 | D-009 | P0-3（W-04）设计 ToneThemeScope 时确认 |
| 2026-12-24 | 建议目录布局：`packages/tone/`（库本体）、`gallery/`、`tests/`、`docs-site/`、`skills/`、`theme/`、`scripts/`、`vendor/nsh/`；矩阵文档路径按此给出 | 分析报告 §5 | P0 启动建骨架时可微调，如调整同步更新本表与矩阵路径 |
| 2026-12-24 | GenUI 先 TSX 纯 TS 引擎，QuickJS 性能不够再下沉 Rust nshm | D-011 | P2（W-14）spike |
| 2026-12-24 | 分析用的两个仓库浅克隆在任务临时目录，不随项目保存；需要时重新 clone | 避免污染工作目录 | 需要复核仓库时 |
| 2026-12-24 | Tone 原始 token 统一 `tone-*` 前缀，NSH 内置 shadcn 名保留并 alias 到原 token（D-016） | 避免 `accent` 等命名冲突，1:1 可追溯 | 若用户偏好其他前缀，改 `scripts/build-theme.ts` 映射即可 |
| 2026-12-24 | 阴影/玻璃渐变不进 `tailwind.json`（light/dark 不同），由 W-04 `finishes.ts` 提供 | NSH tailwind 扩展静态单值 | 已实现（D-017） |
| 2026-12-24 | 「6 个强调色」取 Tone `TONE_ACCENT_PRESETS` 前六个（obsidian/terracotta/cobalt/forest/indigo/crimson）；其余精选与 6 个 palette 家族 P1 扩展 | PLAN 写 6 强调，Tone 全集 70+ | P1 扩展主题库时确认 |
| 2026-12-24 | 自定义 hex accent 的 OKLCH 派生与 status 重校准移植自 Tone `theme-engine.ts`；非精选家族的 status 种子用 Radix 家族 | 与 Tone 自定义 hex 行为一致 | 若需全家族逐项对照，P1 补 |
| 2026-12-24 | 字体以 base64 嵌进生成 TS + 运行时 `registerFont`（替代 import .woff2），因 NSH 拒绝 app 目录外资产导入；原始 WOFF2 仅保存在 gitignored `theme/fonts/source/` 供重建 | NSH `plugin.rs ship()` 限制；nshm 无资产导入机制 | fork 支持 nshm 资产后改回文件导入（W-08/P1） |
| 2026-12-24 | `cornerExponent` 的 native 渲染保持 continuous 0.6 近似；精确 native 指数后置 backlog。TSX looks 暂不设置 `cornerExponent`（当前测试用系统 `nsh 0.11.0` 类型无此键），换 fork CLI 后接入 1.75 / 胶囊 1.06 | W-08 fork 初版范围 | P0 组件验收前若用 fork CLI 构建则补上 |
| 2026-12-24 | 当前截图证据用 `nsh test --target web`（真实 web 运行时，1100×1500 PNG）；macOS light/dark 截图在 macOS 节点补拍；Linux `--target linux` 在无显示环境不可用 | 本机为 Linux 无 macOS 宿主，D-012 规定 macOS 首个验收 | macOS 可用时运行 `node scripts/screenshot.ts`（默认 macos） |

## 已知偏差 / 待复核

- `website/modules/tailwind-reference.md` 将容器查询列为不支持，但 `website/docs/tailwind.md` 与 `nsh-core` 源码已实现 `@container`；以源码与 P0-1 spike 实测为准。
- 缺口验证项：NSH `Input` 是否暴露 IME 组合输入状态（`isComposing`）尚未实测（P0-1 第一优先验证）。
