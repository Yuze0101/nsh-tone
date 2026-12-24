# STATUS.md — 进度快照

> 每次循环结束必须更新本文件顶部「快照」与「本轮记录」。机器可读进度以 `node scripts/progress.mjs` 为准。

## 快照（更新于 2026-12-24）

- **当前阶段**：P0 地基 —— **进行中**（2026-12-24 用户 /loop 指令要求按 PLAN 当前阶段持续推进，视为「开始 P0」授权；分支 `work/p0`）
- **进度**：components 0/116 component、0/88 pattern；workstreams 3/18（W-01、W-02、W-03 已完成）
- **上一个完成**：W-03（P0-2）theme 生成管线：`theme/schema/` → `packages/tone/theme/{tone.theme.json,tailwind.json,contrast-report.*}`，362/362 token 归类、52/52 对比度检查通过、`nsh check`/`nsh test` 验证通过
- **下一个**：W-04（P0-3）主题运行时与 ThemeController（`theme.ts` / `finishes.ts` / `motion.ts` / `runtime.tsx` / `ToneThemeScope`）
- **阻塞**：无
- **NEEDS INPUT**：P-001 精确库名 / 包名 / 仓库名（**非阻塞**：暂以占位名 `nsh-tone`、目录 `packages/tone/` 推进）
- **门禁**：`node scripts/progress.mjs --check` → PASS（0 违规，2/222 done）

## 已完成

| 项 | 日期 | 证据 | 说明 |
|---|---|---|---|
| 仓库分析 | 2026-12-24 | `docs/tonenote-to-nsh-analysis.md` | Tone UI 全量清点 + NSH 能力矩阵 + 116 原子分类（49 A / 51 B / 16 C）+ 依赖替换表 |
| 决策记录 | 2026-12-24 | `docs/decisions.md` | D-001..D-014（14 项决策）+ 遗留待确认项 |
| 驾驶舱协议 | 2026-12-24 | `CLAUDE.md`、`PLAN.md`、`STATUS.md`、`docs/registry/components.tsv`、`docs/registry/workstreams.tsv`、`scripts/progress.mjs` | 204 条目矩阵 + 18 工作流 + DoD 门禁 |
| W-02（P0-1） | 2026-12-24 | `vendor/nsh`、`docs/spikes/gaps.md`、`docs/spikes/app/`、`docs/decisions.md` D-015 | fork NSH（pin `855df3a`，分支 `nsh-tone`）+ 9 项缺口验证；`nsh check` PASS、`nsh test` 2/2 |
| W-03（P0-2） | 2026-12-24 | `theme/schema/`、`scripts/build-theme.ts`、`packages/tone/theme/`、`tests/theme.test.ts`、`tests/theme-check/`、D-016 | 362/362 Tone token 归类（149 色/140 数/4 字体/25 tailwind/44 排除）；52/52 WCAG+APCA 通过；node test 7/7、`nsh check` PASS、`nsh test` 2/2 |

## 进行中

- （无）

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
| 2026-12-24 | 阴影/玻璃渐变不进 `tailwind.json`（light/dark 不同），由 W-04 `finishes.ts` 提供 | NSH tailwind 扩展静态单值 | W-04 实现时确认 |

## 已知偏差 / 待复核

- `website/modules/tailwind-reference.md` 将容器查询列为不支持，但 `website/docs/tailwind.md` 与 `nsh-core` 源码已实现 `@container`；以源码与 P0-1 spike 实测为准。
- 缺口验证项：NSH `Input` 是否暴露 IME 组合输入状态（`isComposing`）尚未实测（P0-1 第一优先验证）。
