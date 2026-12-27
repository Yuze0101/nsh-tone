# Skill（W-13）— `skills/nsh-tone/`

`skills/nsh-tone/` 是 NSH Tone 的 AI skill 包：`SKILL.md`（英文）+ `SKILL.zh.md`（中文）入口页，一组**自包含**的 references 与数据文件，以及一个离线零依赖 CLI `scripts/tone.mjs`。任何 agent 只要拿到这个目录（例如经 `npx skills add` / 复制到项目的 `.claude/skills/`），不需要仓库检出就能查询原则、组件 API、token 值、配方、starter 应用并审计 TSX。内容以仓库为唯一事实源，由 `scripts/build-skill.mjs` 生成（`--check` 守卫）。

## 目录

| 路径 | 内容 | 生成方式 |
|---|---|---|
| `SKILL.md` | 英文入口页：frontmatter（`name: nsh-tone` + description 触发说明）、11 原则、三路径分流（Triage）、安装、CLI/URL 地图、references 索引、171 组件家族导览、审计红线、token 速查、验证与诚实条款、复制配方 | 手写（长期维护） |
| `SKILL.zh.md` | 中文入口页（同样的结构与内容） | 手写 |
| `scripts/tone.mjs` | 离线 CLI（约 1.2 MB，内置全部数据；零依赖、Node 18+、ESM） | `scripts/build-skill.mjs` 生成：扫描器 + 24 条规则从 `scripts/tone.mjs` 原样拷入，`COMPONENTS`/`TOKENS`/`PRINCIPLES`/`RULES_DATA`/`RECIPES`/`SCAFFOLDS` 内联 |
| `references/principles.md` | 11 条原则（P0-01..P1-11）中英标题、说明、强制方式 | 生成自 `PRINCIPLES` |
| `references/audit.md` | 24 条静态规则 TONE-001..024：级别、中英说明、修法 | 生成自 `RULES` |
| `references/components.md` | 171 个已交付组件：导出、描述、用法片段、Props/API 表（英文） | 生成自 `docs/registry/components.tsv` + `docs-site/src/content/api/*.en.md` |
| `references/components.zh.md` | 同上（中文） | 生成自 `*.zh.md` |
| `references/tokens.md` | token 六大类说明、关键颜色 token 的 light/dark 表、表别名、主题开关 | 生成自 `packages/tone/theme/token-values.json` |
| `references/recipes.md` | 5 个配方 + 5 个 starter 应用（完整 TSX） | 生成自 `RECIPES` / `SCAFFOLDS` |
| `data/components.json` | 171 组件的完整结构化数据（元数据、双语描述、用法、Props 表） | 生成 |
| `data/tokens.json` | 362 token 的 `light`/`dark`/`family`/`source` | 生成自 `token-values.json` |
| `tests/skill.test.ts` | Node 守卫：入口页、生成物不漂移、数据覆盖、离线 CLI 与仓库 CLI 一致、自包含检查 | 手写测试 |

## 离线 CLI（`skills/nsh-tone/scripts/tone.mjs`）

与仓库 CLI（`scripts/tone.mjs`）同源的扫描器与 24 条规则，但数据全部内联、不读仓库文件、不派生子进程，可在任意目录运行：

```sh
node scripts/tone.mjs start                     # L0 路由：11 原则 + 三路径 + 计数
node scripts/tone.mjs audit <paths...>          # 24 条规则（默认审计当前目录 .）
node scripts/tone.mjs audit --strict --json     # SHOULD 也失败；机器可读
node scripts/tone.mjs audit --list-rules        # 规则 ID / 级别 / 双语标题 / 修法
node scripts/tone.mjs principles [query]        # 11 原则（--json）
node scripts/tone.mjs tokens --slice <q>        # 362 token 签名与解析值
node scripts/tone.mjs tokens --family color     # color | typography | motion | elevation | glass | layout
node scripts/tone.mjs api <id> [--lang zh]      # 元数据、用法、Props 表（--json）
node scripts/tone.mjs api --list                # 171 个 id (Export)
node scripts/tone.mjs recipe [name]             # form | dialog | toast | settings | empty
node scripts/tone.mjs scaffold <kind> [--out f] # page | form | settings | dialog | toast
node scripts/tone.mjs help | --version
```

- `audit` 引擎文件豁免：仓库 CLI 的 `ENGINE_FILES` 列表（主题引擎、GenUI 协议适配器等合法持有颜色/协议字面量的文件）由生成器原样嵌入；审计仓库 `packages/tone/src` + `gallery` 时与仓库 CLI 结果一致（727 文件 0 违规）。在仓库内审计时按绝对路径后缀匹配引擎文件；在外部项目审计时无豁免（应用代码不应有这些文件）。
- `api <id>`：优先取文档 `## Props` / `## API` / `## * props` 等小节里的 Markdown 表（含转义 `\|` 处理）；对没有 Props 表的 `code-block`，回退到解析 `packages/tone/src/ui/code-block.tsx` 的 `ToneCodeBlockProps` 接口（生成时已写入数据）。
- `tokens`：输出 `name / cssVar / light / dark / family / source`；`--family` 在匹配后过滤；`--slice` 支持子串、通配、`/regex/` 与 `--all`、`--limit`。
- 数据来源变化后跑 `node scripts/build-skill.mjs` 重新生成；`--check` 校验 9 个生成文件与仓库源一致（`tests/skill.test.ts` 调用）。

## 生成器（`scripts/build-skill.mjs`）

- 读 `docs/registry/components.tsv`（仅 `status=done` 的 171 行）、双语文档 frontmatter/用法/Props 表、`packages/tone/theme/token-values.json`，以及 `scripts/tone.mjs` 的 `PRINCIPLES`、`RULES`、`RECIPES`、`SCAFFOLDS` 与扫描器源码（从 `scripts/tone.mjs` 的两个节标记之间截取，并在生成 CLI 中嵌入 `ENGINE_FILES`）。
- `token-values` 生成步骤：`scripts/build-theme.ts` 新增 `buildTokenValues()`，为 `theme/schema/tone-token-names.json` 的全部 362 个 token 解析 `light`/`dark` 具体值与 `family`（color 149 / typography 37 / motion 34 / glass 26 / elevation 19 / layout 97）及 `source`（theme color/value/font、tailwind ease/leading/tracking、responsive display formula、responsive reference、radius preset、elevation finishes、glass finishes、thumb shadow finishes）；所有非 theme 值来自 `theme/schema` 的 schema 与 `TONE_THUMB_SHADOW_TOKENS`（Tone 的 `--tone-control-thumb-shadow` / `--tone-switch-thumb-checked-shadow` 原始值，新增在 `theme/schema/semantic.ts`）。`tone.mjs tokens --slice` 同时改读该文件，全部 362 token 都有 light/dark 值（此前 73 个非 theme token 为 `undefined`）。
- 校验：`node scripts/build-theme.ts --check` 与 `node scripts/build-skill.mjs --check`。

## 验证

- `node --test tests/skill.test.ts` **7/7**：双语入口页 frontmatter/内容/引用路径/真实 token 名；生成物 `--check`；`components.json` 覆盖全部 171 条（导出、双语描述、双语 Props 表、文档链接）、两个 components reference 均含每条 `## ToneXxx — id`、`tokens.json` 362 条全有值且家族合法；离线 CLI `audit --list-rules --json` 与仓库 CLI 完全一致，在 `/tmp` 对仓库 `packages/tone/src` + `gallery` `--strict` 审计 727 文件 0 违规，坏文件命中规则与仓库 `auditSource` 完全一致；`start`/`principles`/`tokens`（含 `--family`、elevation、motion、未命中退出 1）/`api`（含中文、`code-block` 回退、未知 id）/`recipe`/`scaffold`（与仓库 `SCAFFOLDS` 字节一致且 audit 零违规、`--out` 写文件）/`help`/`--version`/未知命令；CLI 不含仓库相对路径读取与子进程；仓库 `tokens` 命令现可解析非 theme token。
- `node --test tests/theme.test.ts` 7/7（新增 `token-values.json` 为 `buildTheme()` 产物，磁盘与内存一致）。
- `node --test tests/audit-cli.test.ts` 7/7（修一处断言：`handoff.next.length` 在队列少于 5 条时不再要求恰好 5）。
- `node scripts/tone.mjs audit`：727 文件 24 规则 0 MUST/0 SHOULD。
- 相关 Node 套件合并运行：`node --test tests/skill.test.ts tests/theme.test.ts tests/audit-cli.test.ts tests/look-guard.test.ts tests/docs-site.test.ts tests/package.test.ts tests/gallery.test.ts tests/icons.test.ts` → 43/43；`node scripts/run-tests.ts` 全量 harness 见 STATUS 本轮记录。

## 证据

- `skills/nsh-tone/{SKILL.md,SKILL.zh.md}`、`skills/nsh-tone/scripts/tone.mjs`、`skills/nsh-tone/references/{principles,audit,components,components.zh,tokens,recipes}.md`、`skills/nsh-tone/data/{components,tokens}.json`
- `scripts/build-skill.mjs`、`scripts/build-theme.ts`（`buildTokenValues`）、`theme/schema/semantic.ts`（`TONE_THUMB_SHADOW_TOKENS`）、`packages/tone/theme/token-values.json`、`scripts/tone.mjs`（`sliceTokens` 读 token-values）
- `tests/skill.test.ts`、`tests/theme.test.ts`、`tests/audit-cli.test.ts`
