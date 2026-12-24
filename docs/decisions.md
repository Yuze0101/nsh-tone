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

---

## Pending（待确认 / 待验证）

| 编号 | 事项 | 影响 | 什么时候定 |
|---|---|---|---|
| P-001 | 精确库名 / 包名 / 仓库名（NSH 生态命名下） | 清单 `name`、exports、文档标题、`nsh-tone init` 命令名 | P0-1 之前 |
| P-002 | `ToneThemeScope` 是否也覆盖深浅色（局部切暗色） | look 层取色方式；文档站预览框 | P0-3（W-04） |
| P-003 | fork 补效果的具体实现层面（样式引擎 vs 平台渲染） | fork 改动面、回馈上游难度 | P0-1 spike |
| P-004 | 四套 CJK 字体的 feature 组织与打包 | 应用体积、构建配置 | P0-5（W-07） |
| P-005 | 缺口实测结论（IME `isComposing` 最优先）→ 哪些进 fork、哪些库内绕过 | 组件实现方案与排期 | P0-1（W-02） |
