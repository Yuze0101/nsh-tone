# 审计 CLI（tone.mjs，W-10）

NSH 版离线审计与内容工具：`scripts/tone.mjs`，零依赖、Node 18+，是 Tone `skills/tone-ui/scripts/tone.mjs` 思路的 NSH 重写。它把 Tone 的 24 条静态红线（TONE-001..024）改写为 **TSX 类名 / `style` 对象 / 源码结构** 检查，并保留离线内容查询（原则、token 切片、API、配方）、starter scaffold 与 handoff。

## 快速开始

```sh
node scripts/tone.mjs help
node scripts/tone.mjs audit                 # 扫描 packages/tone/src + gallery
node scripts/tone.mjs audit --json
node scripts/tone.mjs audit --list-rules
node scripts/tone.mjs principles
node scripts/tone.mjs tokens --slice bg
node scripts/tone.mjs api button
node scripts/tone.mjs recipe form
node scripts/tone.mjs scaffold settings --out App.tsx
node scripts/tone.mjs plan --next 5
node scripts/tone.mjs handoff --out HANDOFF.md
```

退出码：`0` 成功；`1` 用法错误或审计失败（默认仅 **MUST** 违规失败，`--strict` 连 **SHOULD** 也失败）。

## audit

- 默认扫描 `packages/tone/src` 与 `gallery`；自动跳过测试文件（`*.test.*`）、`.d.ts`、隐藏目录、`node_modules`、`.nsh`、`vendor`、`target`、`dist`、`generated`、`fonts`、`.shots`、`docs`、`docs-site`。
- 可传任意文件或目录：`node scripts/tone.mjs audit path/to/File.tsx`。
- 只检查代码：注释先被剥离（保留换行与字符串），所以注释里的规则名/色值不误报。
- 颜色与 CSS 变量规则豁免主题引擎文件：`packages/tone/src/theme.ts`、`color.ts`、`finishes.ts`（token 派生与 finishes 生成处合法持有字面量）。
- `TONE-009`（12pt 下限）与 `TONE-014`（DOM 原语）只扫描 `.tsx`；`TONE-009` 检查 TSX 里的 `fontSize < 12` 与 `text-[<12px]`，紧凑字形表在 look 层由测试覆盖。
- 输出：
  - `--json`：`{ rules, files, summary: { files, must, should, total }, violations, warnings }`，每条违规含 `file, line, rule, severity, title, titleZh, message`。
  - `--rule TONE-001,TONE-015`：只跑指定规则。
  - `--strict`：SHOULD 违规也返回 1。
  - `--quiet`：只打印汇总行。
  - `--list-rules [--json]`：列出 24 条规则的严重级、双语标题、说明与修法。

### 24 条静态规则

| ID | 级别 | 规则 | NSH 含义 / 修法 |
|---|---|---|---|
| TONE-001 | MUST | No transition-all | 禁 `transition-all` / `transitionProperty: "all"`；只过渡明确属性或 `toneTransitionStyle()` |
| TONE-002 | MUST | No inline `--tone-*` CSS variables | 非引擎文件禁 `var(--tone-*)`；用 `token("tone-…")`、`toneColor()` 或 `bg-tone-*` |
| TONE-003 | MUST | No bold weights above 600 | 禁 `font-bold/extrabold/black` 与 `fontWeight ≥ 700`；上限 600 |
| TONE-004 | SHOULD | No Tailwind shadow utilities | 禁 `shadow-sm/md/lg/xl/2xl` 与裸 `boxShadow` 字符串；用 `toneFinishes().elevation` / overlay look |
| TONE-005 | SHOULD | Avoid arbitrary utility values | 禁 `w-[37px]`、`text-[…]` 等任意值类；用 token 阶梯或 look 几何 |
| TONE-006 | MUST | No raw font-family literals | 禁字面量 `fontFamily: "…"` 与 `font-[…]`；用 `font-sans/mono/kbd` 或 `toneFontFamily()` |
| TONE-007 | MUST | Glass effects only via finishes | 禁 `backdrop-blur-*` 与内联 `backdropFilter`；用 `toneGlassStyle` / `glassSurfaceLook` |
| TONE-008 | MUST | No arbitrary properties or `!important` | 禁 `[prop:value]` 与 `!utility`（NSH Tailwind 子集不支持）；写进 `style` 或 look |
| TONE-009 | MUST | 12pt text floor | TSX 内联 `fontSize < 12` 或 `text-[<12px]` 违规；用 `text-xs` / 12pt+ |
| TONE-010 | MUST | No unsafe eval or HTML injection | 禁 `eval`、`new Function`、`innerHTML`、`dangerouslySetInnerHTML` |
| TONE-011 | MUST | No default Tailwind palette classes | 禁 `bg-zinc-100`、`text-slate-900` 等默认调色板类；用 `tone-*` 或语义别名 |
| TONE-012 | MUST | Polarity | 同一类串里彩色实面（`accent/danger/success/warning/info/ai`）不得配 `ink-on-primary` / `bevel-primary` |
| TONE-013 | SHOULD | No emoji as UI icons | 字符串/JSX 文本禁 emoji 图形；用 `ToneIcon` |
| TONE-014 | MUST | No DOM/HTML primitives in TSX | 禁 `<div>/<span>/<button>/<input>/…`；用 NSH 原语与 `nsh/base` |
| TONE-015 | MUST | No hardcoded colour literals | 禁 hex/rgb/hsl/oklch/color-mix/命名色/任意色类；引擎文件豁免 |
| TONE-016 | SHOULD | Keep focus rings visible | `outline-none` 必须同串带 `focus-visible:` 替代，或使用 look 的 `focusVisibleStyle` |
| TONE-017 | MUST | No raw CSS `animationName` | 禁内联 `animationName`；用 `animate-*`、`createMotion`、`createAnimatedValue` |
| TONE-018 | MUST | Animate utilities honour reduced motion | `animate-spin/pulse/ping/bounce` 需文件内 `reduceMotion()` 守卫或 `motion-reduce:animate-none` |
| TONE-019 | MUST | No native browser alerts | 禁裸 `alert()`/`prompt()` 与 `window/globalThis.alert/confirm/prompt`；用 `ToneDialog role="alertdialog"` |
| TONE-020 | MUST | No nested cards | 同一文件内 `ToneCard` 不得嵌套 `ToneCard`（含自闭合内层）；用普通 `View`/`ToneSeparator` |
| TONE-021 | MUST | No fixed positioning | 禁 `position: "fixed"` 与类 `fixed`；用 NSH Overlay/Dialog/Popover |
| TONE-022 | SHOULD | No partial opacity below 45% | 0 < opacity < 0.45 及 `opacity-1..44` 违规；隐藏用 0，禁用用 0.45 |
| TONE-023 | MUST | No raw blur/filter stacks | 禁内联 `filter/backdropFilter` 字符串里的 `blur()/saturate()/brightness()/contrast()`；用 glass finishes |
| TONE-024 | MUST | Library code stays platform-agnostic | `packages/tone/src` 不得导入 `nsh/desktop|mobile|web|server`、`vendor/`、`gallery/`、`docs-site/` |

**来源与范围**：Tone 的 24 条静态规则源码不在本仓库内，本实现按 `docs/tonenote-to-nsh-analysis.md` §4.7 给出的已知红线条目（TONE-001/003/007/009/011/015/019/020/023 等）加上 NSH 约束（无 DOM、无任意 CSS、主题引擎豁免、平台无关库）重写，共 24 条；16 条运行时视觉（TONE-VIS）与 12 条动效（TONE-MOT）规则留待后续（用 `nsh test` + 截图 + 动画值断言替代 CDP）。

## 内容查询

- `principles [query] [--json]`：11 条原则（`P0-01..P0-07` / `P1-08..P1-11`），中英标题与说明，可按关键词过滤。
- `tokens --slice <query> [--limit N] [--json]`：从 `theme/schema/tone-token-names.json`（362 token）与 `packages/tone/theme/tone.theme.json` 输出每个 token 的 `--tone-*`、light/dark 值。查询支持子串（`bg`）、通配（`tone-bg-*`）、正则（`/^tone-accent$/`）；`--all` 列全部；无匹配退出 1。
- `api <id> [--lang en|zh] [--full] [--json]` / `api --list`：读取 `docs/registry/components.tsv` 与 `docs-site/src/content/api/<id>.*.md`，输出组件元数据、文档路径与 Usage 代码块；`--full` 打印整篇 Markdown；未知 id 退出 1 并给出相近建议。
- `recipe [name] [--json]`：5 个可直接复制的 TSX 配方（`form`、`dialog`、`toast`、`settings`、`empty`），均基于当前组件 API。

## scaffold

`scaffold <kind> [--out <file>]` 生成可运行的 NSH 应用入口（默认打印；`--out` 写文件并自动建目录）：

| kind | 内容 |
|---|---|
| `page` | `ToneApp` + 标题 + 指标卡 + 保存按钮（signal 反馈） |
| `form` | `ToneCard` + `ToneField`/`ToneInput` 必填校验 + 提交状态 |
| `settings` | `ToneSwitch` 与 `ToneRadioGroup` 受控于 signal |
| `dialog` | `ToneButton` 打开 `ToneDialog role="alertdialog"` 确认删除 |
| `toast` | 根挂载 `ToneToaster`，按钮触发 success/danger toast |

所有 scaffold 经过 `auditSource` 零违规检查，并在临时 NSH 应用里通过 `nsh check`（5/5，见测试）。

## plan / handoff

- `plan [--next N] [--json]`：调用 `progress.mjs --json` 输出进度与接下来 N 条可做项。
- `handoff [--json] [--out file]`：为接力代理生成简报：分支与最新提交、`progress --json --strict` 的进度/门禁/违规、`STATUS.md` 顶部快照、Next 5、常用命令。

## 验证

- 测试：`tests/audit-cli.test.ts`（`node --test`，7/7）：
  - 24 条规则 ID 连续且 `--list-rules` 一致；
  - 每条规则对构造的违规样本命中、干净组件零违规；注释忽略、引擎文件豁免、嵌套卡片（含箭头属性与自闭合子件）、兄弟卡片不误报、`reduceMotion`/`motion-reduce` 守卫、局部 `confirm()` 与 `window.confirm()` 区分；
  - 仓库 `audit` / `audit --strict` / `audit --json` 均为 0 违规（104 文件、24 规则），临时坏文件按规则命中级联、`--rule` 过滤、缺路径告警不崩溃；
  - 内容查询：11 原则、token 子串/通配/正则/limit、`api` 204 条目/按钮元数据/中文文档/未知 id、5 配方；
  - scaffold：5 类输出、`--out` 写文件、全部 `auditSource` 零违规、临时 NSH 应用 `nsh check` 5/5 通过；
  - plan/handoff 的 JSON 与 Markdown/`--out`、help/version/未知命令。
- 扫描本仓库时发现并修复了一处真实违规：`packages/tone/src/ui/toaster.tsx` 的 `transition-all` 改为 `transition`（TONE-001）。

## 证据

- `scripts/tone.mjs`
- `tests/audit-cli.test.ts`
- `docs/tone-cli.md`
