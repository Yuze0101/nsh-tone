# CLAUDE.md — NSH Tone 项目续跑协议

本项目把 **ToneNote / Tone UI v1.3** 全量重建为 NSH 原生组件库（NSH 生态命名，`nsh-tone`，MIT；仓库 `github.com/Yuze0101/nsh-tone`，文档站 `https://yuze0101.github.io/nsh-tone/`）。任何新会话/新上下文，按下面顺序读档即可续跑。

## 当前状态（每次开工先看 `STATUS.md` 顶部）

- **P4 完成、P5 待定**：188/222 done（P0/P1/P2/P4 全部 done；33 条 blocked 为用户裁剪 / 推迟项）；仅余 P5 `W-18` 打磨（用户指示暂不打磨）。进度与最近记录以 `STATUS.md` 为准。
- 协议：`PLAN.md`、`STATUS.md`、`docs/decisions.md`（D-001..D-025 与关键交付决策全文，其余条目压缩为文末索引）、`docs/registry/{components,workstreams}.tsv`、`scripts/progress.mjs`；`vendor/nsh` 为 fork（上游 `0fbf258`，分支 `nsh-tone`，2026-12-28 起无本地补丁 = 纯上游）。GitHub 远端 `origin` 已建；文档站由 `.github/workflows/pages.yml` 部署到 GitHub Pages。

## 读档顺序

1. `PLAN.md` — 路线图、P0–P5 任务与退出标准、DoD
2. `STATUS.md` — 进度快照、本轮记录（近两日全文 + 归档索引）、NEEDS INPUT、假设
3. `docs/decisions.md` — 已确认决策全文（基础架构与关键交付）+ 压缩索引 + Pending
4. `node scripts/progress.mjs --next 5` — 机器算出的下一批条目
5. 组件级细节读 `docs-site/src/content/api/<id>.{zh,en}.md` 与 `docs/*.md`（docs-site / tone-cli / skill / packaging / release / platforms / sdk-behaviors）

## 常用命令

```sh
node scripts/progress.mjs                # 进度仪表盘
node scripts/progress.mjs --check        # DoD 门禁（done 必须有 impl/test/demo/doc/shot/audit=pass）
node scripts/progress.mjs --check --strict   # 发布门禁（另要求 doc>=2 zh+en、shot>=2 light+dark）
node scripts/progress.mjs --next 5       # 下一批可做条目
node scripts/progress.mjs --phase P0     # 按阶段看
node scripts/progress.mjs --json         # 机器可读
node scripts/progress.mjs --set <id> in_progress   # 改某条状态（todo|in_progress|blocked|review|done）
```

## 关键约束（来自 `docs/decisions.md`，摘要）

| 主题 | 决策 |
|---|---|
| 平台 | 全平台（iOS/Android/macOS/Windows/Linux/GPUI/Web/TUI） |
| 范围 | 全套：116 原子 + 88 模式/Blocks + GenUI + Skill/审计 CLI/文档站；不做 Vue/Vanilla/原生导出等冗余端适配 |
| NSH 缺口 | 先 fork `longbridge/nsh` 到 `vendor/nsh` 定制，稳定后再发上游 PR |
| 字体 | 拉丁三套随库；CJK 四套（MiSans VF / HarmonyOS Sans / OPPO Sans / 系统）全内置，按 feature 可加可不加 |
| 命名 / 许可 | NSH 生态命名（精确名待定，P-001）；MIT |
| 交付 | 单 nshm + 子路径 exports + `init` 脚手架写 `nsh.json` 的 theme/tailwind |
| 文档站 | Astro + NSH web player + Playground，zh/en 起步 |
| 局部主题 | 库内 `ToneThemeScope` context 覆盖密度/字号/圆角/动效；全局换肤用 `setTheme` |
| 实现语言 | TSX 为主（`nsh/base` 包装 + look 对象 + `theme.json` token + finishes/motion 常量）；行为缺口进 fork 的 `nsh-base`（Rust）；性能热点才下沉 Rust nshm |
| 验收 | macOS 首个验收，Web 做演示；其余平台里程碑节点验收 |
| 还原度 | 极致还原，Tone 特有 CSS 效果在 fork 里补（自定义 superellipse 指纹、渐进模糊、渐变文字等） |
| 第一步 | P0 地基 + 首批 26 个核心原子 |

## 工作循环（每轮严格照做）

1. 读 `STATUS.md` + `docs/decisions.md` 最新条目 + `node scripts/progress.mjs --next 5`
2. 取当前阶段下一个未阻塞条目，`--set <id> in_progress`
3. 小步实现（一个条目/一个工作流小项为一轮，不批量铺开）
4. 验证：`nsh check` → `nsh test` → macOS 截图 → 适用时审计
5. 在 TSV 对应行填 `impl/test/demo/doc/shot/audit`（`;` 分隔，仓库相对路径），`--check` 通过后 `--set <id> done`
6. 更新 `STATUS.md`（顶部快照 + 本轮记录）
7. `git commit`（小步提交，`<type>(<area>): <imperative>`；工作目录尚未 `git init`，首次动工时初始化并建分支；不推 main / 不 force-push）
8. 队列非空且无阻塞 → 下一轮；需要用户拍板 → 写入 `STATUS.md`「NEEDS INPUT」与 `decisions.md` Pending，条目置 `blocked` 并跳过

## 完成定义（DoD）

- 条目状态：`todo → in_progress → review → done`（可随时 `blocked` + notes 写原因）
- component / pattern 的 `done` 必须同时有：`impl`、`test`、`demo`、`doc`、`shot` 且路径存在，`audit=pass`（由 `--check` 强制）；`--strict` 另要求 doc≥2（zh+en）、shot≥2（light+dark）
- workstream 的 `done` 要求 `impl` + `doc` 存在
- 文档由清单生成 + 门禁强制，**没有证据不算完成**

## 目录布局（P0 建骨架时按此，微调需同步更新 `STATUS.md` 假设与矩阵路径）

```
CLAUDE.md PLAN.md STATUS.md
docs/decisions.md docs/registry/*.tsv docs/screenshots/ docs/{docs-site,tone-cli,skill,packaging,release,platforms,sdk-behaviors}.md
scripts/            progress.mjs、build-theme、build-icons、gen-docs、audit…
theme/schema/       Tone token schema 迁入（唯一事实源）
packages/tone/      单 nshm 库本体（nsh.json、src/{ui,looks,patterns,charts,ai,blocks,genui,…}、theme/）
gallery/            组件画廊/验收应用
tests/              NSH 测试 harness + 逻辑单测 + 守卫
docs-site/          Astro 文档站 + demos + playground
skills/nsh-tone/    SKILL.md + references
vendor/nsh/         fork 的 NSH
```

## 参考

- Tone 原仓库：`https://github.com/realchendahuang/tonenote`（MIT；设计宪法 `registry/systems/brands/tone/DESIGN.md`，token 唯一源 `packages/tokens/src/schema/`，目录清单 `apps/web/src/components/docs/catalog-index.ts`）
- NSH：`https://github.com/longbridge/nsh`（Apache-2.0；`website/docs/*`、`website/modules/tailwind-reference.md`、`examples/nsh-gallery-ui/` 是 shadcn 式样板的参考）
- 分析用克隆只在临时目录（不随项目保存），需要时重新 clone。
