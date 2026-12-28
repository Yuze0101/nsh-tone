# PLAN.md — NSH Tone 实施计划

> 目标：把 ToneNote / Tone UI v1.3（116 原子 + 88 模式/块 + GenUI + 工具链）**完整重建**为 NSH 原生组件库（NSH 生态命名，具体库名待定，MIT）。
> 范围与决策依据：`docs/decisions.md`。进度快照：`STATUS.md`。条目级状态：`docs/registry/components.tsv`（204 行）、`docs/registry/workstreams.tsv`（18 行）。

**当前状态：P4 生态与交付完成，P0–P2、P4 全部 done（188/222；33 条 blocked 为用户裁剪/推迟项）；余 P5 `W-18` 打磨（用户指示暂不打磨）。分支 `work/p0`。**

---

## 阶段总览

| 阶段 | 目标 | 状态 | 退出标准 |
|---|---|---|---|
| **P0 地基** | 跑通「token schema → theme/tailwind 生成 → look → `nsh/base` 包装 → 测试 → 截图 → 文档」完整链路，交付 26 个核心原子 | done | 26/26 P0 组件 `done`；`--check` 0 违规；macOS light/dark 截图齐全；`nsh test` 全绿；gallery 可运行；对比度校验通过 |
| **P1 原子全覆盖** | 其余 90 个原子组件；审计 CLI v1；nshm 打包 + `nsh-tone init` 脚手架 | doing | 116/116 component `done`；每组件覆盖 default/hover/active/focus-visible/disabled/loading/invalid/dark/reduced 等适用状态 |
| **P2 数据 / AI / 复杂件** | 图表 13、虚拟数据网格、AI 13、fluid-mobile 16（共 43 条）；GenUI 移植；SDK 行为对照 | todo | 43/43 pattern `done`；GenUI 引擎跑通 NSH 渲染 + 性能 trace 达标；`nsh/base` 已覆盖的 SDK behavior 去重完毕 |
| **P3 模式（已按用户决定整体裁剪）** | 原 45 条 pattern（editorial-blocks 23、patterns 9、form 5、navigation 4、overlay 2、core 1、feedback 1）已全部按用户决定砍掉，TSV 置 `blocked` 登记留痕（D-174）；已交付的 6 条 P3 pattern（cascader、shortcut-sheet、date-time-picker、filter-bar、field-group、date-range-picker）保留 | cut | 不可做条目：TSV 中 `user-cut` blocked 行即用户裁剪项 |
| **P4 生态与交付** | 文档站（Astro + web player + Playground，zh/en）、Skill、发布（nshm tag / crates.io 存根）、多端验收 | todo | `nsh add` 30 分钟内可出 Tone 风格页面；文档站上线；strict gate 0 违规 |
| **P5 打磨** | 全量截图逐项对照 Tone UI、性能 trace、a11y 实测、多端巡检、发布 checklist | todo | 发布 checklist 全绿；对照清单无未解释差异 |

---

## P0 地基（动工先从这来，但**现在不开始**）

**P0 目标**：先用一条最小但完整的链路证明架构可行，再把同构模式铺到 116 个组件。

### 任务（按依赖顺序）

| # | 工作流 | 任务 | 产出 | 验收 |
|---|---|---|---|---|
| P0-1 | W-02 | fork NSH 进 `vendor/nsh`；缺口验证 spike（IME `isComposing`、Listbox、FocusScope、Presence、环形 Progress、主题作用域、自定义 superellipse、渐进模糊、渐变文字） | `vendor/nsh`；`docs/decisions.md` D-015 | 每项给出「实测结论 + 补在 fork 的哪里 / 库内怎么绕」；决定记入 `decisions.md` |
| P0-2 | W-03 | theme 生成管线 | `theme/schema/`（从 `packages/tokens/src/schema` 迁入）→ `scripts/build-theme.*` → `packages/tone/theme/tone.theme.json`、`tailwind.json`、对比度报告 | 生成物含全部 Tone 语义 token（映射到 NSH 内置名 + 自定义 token）；WCAG/APCA 校验与原版一致；`nsh check` 不报 unknown token |
| P0-3 | W-04 | 主题运行时与 ThemeController | `packages/tone/src/theme.ts`、`finishes.ts`、`motion.ts`、`runtime.tsx` | 4 画布 × 6 强调 × light/dark 可切；OKLCH 自定义派生可用；密度/字号/圆角/动效轴可切；`ToneThemeScope` 局部覆盖可用（默认覆盖密度/字号/圆角/动效，深浅色全局） |
| P0-4 | W-06 | 图标管线 | `scripts/build-icons.*`、`packages/tone/src/icons.tsx` | Tone 用到的 Lucide 子集 + 25 个 `ToneIcon*` 可渲染、可 tint、尺寸 12/14/16/20/24 |
| P0-5 | W-07 | 字体包与 feature 组织 | 字体资源 + feature 说明 | 拉丁三套默认；CJK 四套（MiSans VF / HarmonyOS Sans / OPPO Sans / 系统）可按 feature 增减；授权文件附齐 |
| P0-6 | W-05 | look 基础设施 + 首批 look | `packages/tone/src/looks/{button,field,listbox,menu,overlay,surface,choice,tabs,meter,disclosure}.ts(x)` + 颜色字面量守卫测试 | look 从 token/finishes 取色；源码守卫测试通过 |
| P0-7 | W-09 | gallery + 测试 harness + 截图脚本 | `gallery/`、`tests/`、截图命令 | `nsh run gallery`、`nsh test`、macOS 截图 light/dark 可产出 |
| P0-8 | P0 组件 ×26 | 按下表逐个实现、测试、出 demo/文档/截图、`audit=pass` | 见下表 | `node scripts/progress.mjs --phase P0` 26/26 done；`--check` 0 违规 |
| P0-9 | W-08 | fork 补效果初版（随组件按需） | `vendor/nsh` 补丁 + 记录 | 至少覆盖 P0 组件用到的效果（如连续圆角指数）；其余进 backlog |

### P0 组件清单（26）

| id | 名称 | bucket | nsh 底座 |
|---|---|---|---|
| button | 按钮 | A | Button |
| input | 输入框 | A | Input |
| textarea | 多行输入 | A | Input (multiline) |
| field | 表单字段 | B | View + Label + Input |
| card | 卡片 | B | View |
| badge | 徽章 | B | View/Text |
| checkbox | 复选框 | A | Checkbox |
| switch | 开关 | A | Switch |
| radio-group | 单选组 | A | RadioGroup |
| tabs | 标签页 | A | Tabs/Tab |
| select | 选择器 | A | Select |
| combobox | 组合框 | A | Combobox |
| dialog | 对话框 | A | Dialog |
| sheet | 面板 | A | Sheet |
| dropdown-menu | 下拉菜单 | A | Menu |
| popover | 弹出层 | A | Popover |
| tooltip | 提示 | A | Tooltip |
| toaster | 消息提示 | A | ToastStack |
| accordion | 手风琴 | A | Accordion |
| slider | 滑块 | A | Slider |
| progress | 进度条 | A | Progress |
| skeleton | 骨架屏 | B | View (animate-pulse) |
| spinner | 加载 | B | View (animate-spin) |
| separator | 分割线 | B | View |
| kbd | 快捷键 | B | Text |
| label | 标签 | B | Text |

---

## P1 原子全覆盖

- **剩余 90 个 component**（`bucket A/B/C` 已在 `components.tsv` 标注；顺序：先 A 后 B，C 穿插）
- **W-10 审计 CLI v1**：NSH 版 `tone.mjs`——重写 24 条静态规则（扫 TSX 类名 / `style`），保留内容查询（`principles`、`tokens --slice`、`api`、`recipe`、`scaffold`、`handoff`）
- **W-11 打包与 init 脚手架**：`nsh-tone` nshm 清单 + subpath exports（`nsh-tone`、`/blocks`、`/charts`、`/genui`、`/icons`）+ `nsh-tone init` 写 `nsh.json` 的 `theme`/`tailwind`
- 退出：`components.tsv` 中 116 个 component 全部 `done`；`node scripts/progress.mjs --check` 通过（建议以 `--strict` 目标：zh/en 文档 + light/dark 截图）

## P2 数据 / AI / 复杂件

- 43 条 pattern：`data` chunk 14（13 图表 + virtual-data-grid）、`ai` chunk 13、`fluid-mobile` chunk 16
- **W-14 GenUI 移植**：`json-render` 的 catalog（59 组件）、spec engine、流式解析/修复、安全白名单、8 个渠道编译器、A2UI/AG-UI/OpenUI 适配；TSX 纯 TS 实现优先，QuickJS 性能不够再下沉 Rust nshm
- **W-15 SDK behaviors 对照**：15 个 behavior 逐个对照 `nsh/base`，已覆盖的丢弃，未覆盖的保留为 TS 工具

## P3 模式与 Blocks

- 45 条 pattern 已按用户决定整体裁剪（D-174，TSV 保留登记置 blocked）：editorial-blocks 23（13 editorial + 10 整页 Blocks）、patterns 9（Kanban / PermissionMatrix / ApiKeyList / PricingTable / PropertyInspector / MasterDetail / NotificationCenter / ActivityFeed / SplitPane）、form 5、navigation 4、overlay 2、core 1、feedback 1

## P4 生态与交付

- **W-12 文档站**：Astro 静态站 + 每页 `.md` + `llms.txt`/`llms-full.txt` + NSH web player 实时 demos + Playground（`nsh-playground.wasm`）；zh/en 起步
- **W-13 Skill**：`skills/nsh-tone/SKILL.md` + references（11 原则、组件 API、recipes、tokens 切片）
- **W-16 发布**：版本策略、Git tag、crates.io 存根 crate、CHANGELOG
- **W-17 多端验收**：Windows / Linux / iOS / Android / GPUI / TUI 的降级与巡检

## P5 打磨

- **W-18**：全量截图逐项对照 Tone UI（light/dark × desktop/mobile × 每组件状态）；`nsh test --trace` 性能；VoiceOver/TalkBack/键盘 a11y 实测；发布 checklist

---

## 完成定义（DoD）与状态流转

**状态**：`todo` → `in_progress` → `review` → `done`；任何时候可置 `blocked`（`notes` 写明原因与等待对象）。

**组件 / 模式 的 `done` 必须同时满足**（由 `node scripts/progress.mjs --check` 强制）：

| 证据列 | 含义 | 建议路径 |
|---|---|---|
| `impl` | 实现文件（可多个，`;` 分隔） | `packages/tone/src/ui/<id>.tsx`；模式 `packages/tone/src/<area>/<id>.tsx` |
| `test` | NSH 测试 / 逻辑单测 | `tests/components/<id>.test.tsx` |
| `demo` | gallery 里的可运行 demo | `gallery/src/demos/<id>.tsx` |
| `doc` | 文档页（zh、en 各一） | `docs-site/src/content/api/<id>.zh.md`、`<id>.en.md` |
| `shot` | 截图（light、dark 各一） | `docs/screenshots/<id>/light.png`、`dark.png` |
| `audit` | 审计结果 | `pass` / `fail` / `todo` |

- `--check`：`done` 条目缺任意证据 / 路径不存在 / `audit≠pass` → 失败。
- `--check --strict`：额外要求 `doc` ≥ 2（zh+en）、`shot` ≥ 2（light+dark）——用于发布门禁。
- 工作流（workstreams.tsv）的 `done` 只要求 `impl` + `doc` 存在。

**文档防漏**：`docs/registry/components.tsv` 是 204 条目的唯一清单；文档站页面与 `llms.txt` 由生成器从该清单产出（`scripts/gen-docs`，P1 建）。任何条目 `done` 却无文档 = 门禁失败。

---

## 每轮工作循环（续跑协议）

1. 读 `PLAN.md`（本节）→ `STATUS.md` → `docs/decisions.md` 最新追加 → `node scripts/progress.mjs --next 5`
2. 取当前阶段下一个未阻塞条目（`todo` 或 `in_progress`），把状态改成 `in_progress`（`node scripts/progress.mjs --set <id> in_progress`）
3. 小步实现：一次只做一个完整条目/一个工作流小项
4. 验证：`nsh check` → `nsh test` → macOS 截图（`app.screenshot`）→ 适用时审计
5. 补证据：在 TSV 对应行填 `impl/test/demo/doc/shot/audit`（`;` 分隔），`--check` 通过后置 `done`
6. 追加 `STATUS.md` 的「本轮记录」、更新顶部快照（日期、进度、下一个、阻塞）
7. `git commit`（小步提交，信息格式 `<type>(<area>): <imperative>`）；首次运行先 `git init` 并建分支，不推 main
8. 队列非空且无阻塞 → 继续下一轮；有必须用户拍板的 → 写入 `STATUS.md` 的 `NEEDS INPUT` 并暂停

## 阻塞 / 需要拍板

- 新问题先尝试按 `docs/decisions.md` 的既有决策与推荐默认推进；确有取舍的写入 `STATUS.md`「NEEDS INPUT」与 `decisions.md`「Pending」，暂停该条目（置 `blocked`），继续其它不阻塞条目。
- 任何范围变更（加减条目、改阶段、改决策）必须先经用户确认并记入 `decisions.md`。

## 已知风险 Top 5

1. `nsh/base` 缺口（IME、Listbox、FocusScope、Presence、环形 Progress）→ 进 `vendor/nsh` fork，稳定后回馈上游
2. 多轴主题 / 局部作用域 → `ToneThemeScope` context 方案，P0 定 API
3. CJK 字体体积与 feature 组织 → 四套内置按 feature 增减
4. React 依赖替代（TanStack/Ember/TipTap/dnd-kit/xyflow 等）→ P1/P2 逐项 spike
5. QuickJS 性能（GenUI 大 spec、大图表、虚拟网格）→ 实测 `nsh test --trace`，热点下沉 Rust nshm
